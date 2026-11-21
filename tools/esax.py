"""One-off extractor: ESA past papers (materials/<SUBJ>/PYQs/*.pdf) → content/<subj>/esa.txt + figure crops in content/<subj>/img/.
Needs PyMuPDF + Pillow (pip install pymupdf pillow, e.g. into .build/venv). Not part of the build.

    .build/venv/bin/python tools/esax.py <subject|all>

esa.txt format (compiled by pipeline/esa.py):
    === <paper id> | <title> | <subtitle>        one exam paper
    @ <label> | <marks> | <first line of the question>
    + paragraph                                   more question text
        preformatted line (table)                 4-space indent
    ! img/<file>.png                              figure / equation image
"""
import re, os, sys, glob, io
import fitz
from PIL import Image, ImageOps
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUBJ = {'os': 'OS', 'dsa': 'DSA', 'cn': 'CN', 'dlcd': 'DLCD', 'mfds': 'MFDS'}
NOISE = [r'^\d+/\d+/\d+,\s*\d', r'(?i)ESA.{0,80}\(\s*g?set\s*-?\s*\d+\s*\)\s*$', r'about:blank', r'^\d+/\d+$', r'^PES University', r'Established under', r'^Total Marks',
         r'^END SEMESTER ASSESSMENT', r'^\s*$', r'^Page \d']
LABEL = re.compile(r'^\s*(\d{1,2})\s*\.\s*([a-h])\s*[.)]\s*')
MARKS = re.compile(r'\(\s*(\d+(?:\.\d+)?)\s*Marks?\s*\)', re.I)
MON = {m: i for i, m in enumerate(['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], 1)}

def line_text(line):
    """Spans placed at approximate character columns so tables keep their columns."""
    out = ''
    for sp in line['spans']:
        t = sp['text']
        if not t.strip(): continue
        col = int(sp['bbox'][0] / 5.2)
        if len(out) < col - 1: out += ' ' * (col - len(out))
        elif out and not out.endswith(' '): out += ' '
        out += t
    return out.rstrip()

def items(doc):
    """Reading-order stream per page: ('t', text, page, y) and ('i', rect, page, y)."""
    repeated = {}
    for page in doc:
        for im in page.get_image_info(hashes=True): repeated[im['digest']] = repeated.get(im['digest'], 0) + 1
    for pno, page in enumerate(doc):
        seq = []
        d = page.get_text('dict')
        for b in d['blocks']:
            if b['type'] != 0: continue
            for ln in b['lines']:
                t = line_text(ln)
                if t.strip(): seq.append(('t', t, pno, ln['bbox'][1], ln['bbox'][0]))
        for im in page.get_image_info(hashes=True):
            r = fitz.Rect(im['bbox'])
            if repeated.get(im['digest'], 0) >= 2 and r.width < 200: continue   # logo: the same image on every paper of a file
            if r.width < 12 or r.height < 12: continue                       # icons, rules (small matrices/vectors stay)
            seq.append(('i', r, pno, (r.y0 + r.y1) / 2, r.x0))   # centre: a tall matrix starts above its own label
        seq.sort(key=lambda x: (round(x[3] / 3), x[4]))
        yield from seq

FUNC = {'the', 'and', 'of', 'to', 'is', 'a', 'in', 'for', 'with', 'that', 'which', 'can', 'are', 'be', 'an', 'it', 'how', 'what', 'will'}

def prose(l):
    """a line with wide gaps that is really a sentence (spaced-out bold words), not a table row"""
    w = re.findall(r'[A-Za-z]+', l)
    return not re.search(r'\d', l) and len(w) >= 4 and any(x.lower() in FUNC for x in w)

def grow(Q, pno, y0, y1):
    """remember where a question's lines sit (for cropping questions whose text extraction is unusable)"""
    Q['span'].setdefault('ys', []).append((pno, y0, y1))

def regions(Q):
    """per-page (y0, y1) of the question, stopping at the first big gap (the answer space before the next label)"""
    out = {}; last = None
    for pno, y0, y1 in sorted(Q['span'].get('ys', [])):
        if last and pno == last[0] and y0 - last[1] > 60: break
        a, b = out.get(pno, (y0, y1)); out[pno] = (min(a, y0), max(b, y1)); last = (pno, max(b, y1))
    return out

def paper_meta(header, course, date=''):
    m = re.search(r'([A-Za-z]{3,})[A-Za-z]*\s*-?\s*(\d{4})', date) or re.search(r'ESA\s*-\s*([A-Za-z]+)\s*-?\s*(\d{4})', header)
    mon, yr = (m.group(1)[:3].lower(), int(m.group(2))) if m else ('', 0)
    st = re.search(r'set\s*-?\s*(\d+)', header, re.I)
    code = re.search(r'(UE\d{2}[A-Z]{2}\d{3}[A-Z]?)', header + ' ' + course)
    return mon, yr, st.group(1) if st else '', code.group(1) if code else ''

def run(sid):
    S = SUBJ[sid]; out = []; imgdir = os.path.join(ROOT, 'content', sid, 'img'); os.makedirs(imgdir, exist_ok=True)
    for old in glob.glob(os.path.join(imgdir, 'esa-*.png')): os.remove(old)
    papers, nimg, nq = [], 0, 0
    for f in sorted(glob.glob(os.path.join(ROOT, 'materials', S, 'PYQs', '*.pdf'))):
        batch = re.search(r'(20\d\d)', os.path.basename(f)).group(1)
        part = 'Statistics' if 'Statistics' in f else 'Linear Algebra' if 'Linear Algebra' in f else ''
        doc = fitz.open(f); P = None; Q = None; course = ''; recent = []
        def new():
            nonlocal P, Q
            P = dict(hdr='', date='', course='', batch=batch, part=part, qs=[]); papers.append(P); Q = None
        for it in items(doc):
            if it[0] == 't':
                t = it[1].strip()
                m = re.search(r'END SEMESTER ASSESSMENT\s*\(ESA\)\s*-\s*(.*)$', t)
                if m:
                    if P is None or P['qs']: new()
                    P['date'] = m.group(1); continue
                if re.search(r'(^|\s)ESA\s*-\s*\S', t) and (re.search(r'\d+/\d+/\d+,', t) or t.startswith('ESA')):
                    if P is None: new()
                    if not P['hdr']: P['hdr'] = re.sub(r'^.*?(ESA\s*-)', r'\1', t)
                    continue
                if re.match(r'^UE\d{2}[A-Z]{2}\d{3}[A-Z]?\s*-\s*\S', t):
                    course = t
                    if P is not None and not P['course']: P['course'] = t
                    continue
                if any(re.search(n, t) for n in NOISE): continue
                if P is None: new()
                m = LABEL.match(it[1])
                if m and m.group(1) == '1' and m.group(2) == 'a' and any(q['label'] == '1.a' for q in P['qs']): new()
                if m:
                    # lines printed just above the label and to its right (a multi-line equation centred on the
                    # label, or the marks) belong to this question, not to the previous one / the paper header
                    above = []
                    while recent and recent[-1][1] == it[2] and recent[-1][2] >= it[3] - 14 and recent[-1][3] > it[4] + 30:
                        above.insert(0, recent.pop())
                    for ln in above:
                        if ln[4] is not None and ln[0] in ln[4]['lines']: ln[4]['lines'].remove(ln[0])
                    Q = dict(label='%s.%s' % (m.group(1), m.group(2)), lines=[it[1][m.end():]] + [ln[0] for ln in above], imgs=[], marks='',
                             doc=doc, name='esa-%s-%d-%s' % (batch, len(papers), '%s%s' % (m.group(1), m.group(2))), span={})
                    for y in [it[3]] + [ln[2] for ln in above]: grow(Q, it[2], y, y + 14)
                    P['qs'].append(Q); nq += 1; recent = []
                    continue
                recent.append((it[1], it[2], it[3], it[4], Q))
                if Q: Q['lines'].append(it[1]); grow(Q, it[2], it[3], it[3] + 14)
            else:
                if not Q: continue
                r, pno = it[1], it[2]
                grow(Q, pno, r.y0, r.y1)
                if r.height < 30: Q['inline'] = True     # a formula set inside a sentence
                pix = doc[pno].get_pixmap(clip=r + (-2, -2, 2, 2), dpi=150)
                im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('L')
                im = im.quantize(colors=8, dither=Image.Dither.NONE)
                name = 'esa-%s-%d-%s-%d.png' % (batch, len(papers), Q['label'].replace('.', ''), len(Q['imgs']) + 1)
                im.save(os.path.join(imgdir, name), optimize=True); Q['imgs'].append(name); nimg += 1
    # write
    for k, P in enumerate(papers):
        if not P['qs']: continue
        mon, yr, st, code = paper_meta(P['hdr'], P['course'], P['date'])
        if not P['course']: P['course'] = next((x['course'] for x in papers[k + 1:] if x['course']), '')
        name = re.sub(r'^UE\d{2}[A-Z]{2}\d{3}[A-Z]?\s*-\s*', '', P['course']).strip() if P['course'] else ''
        title = ('%s %s' % (mon.title(), yr)).strip() + (' · set %s' % st if st else '') + (' · %s' % P['part'] if P['part'] else '')
        pid = 'esa-%s-%s-%s-%d' % (yr, mon or 'x', st or '0', k + 1)
        sub = ' · '.join(x for x in (code, name, '%s batch papers' % P['batch']) if x)
        out.append('=== %s | %s | %s' % (pid, title or P['hdr'] or 'Paper %d' % (k + 1), sub))
        for Q, Q2 in zip(P['qs'], P['qs'][1:]):   # '(n Marks)' printed above the next label: two tokens here, none there
            if len(MARKS.findall('\n'.join(Q['lines']))) >= 2 and not MARKS.search('\n'.join(Q2['lines'])):
                for i in range(len(Q['lines']) - 1, -1, -1):
                    if MARKS.fullmatch(Q['lines'][i].strip()): Q2['lines'].append(Q['lines'].pop(i)); break
        for Q in P['qs']:
            txt = '\n'.join(Q['lines'])
            mk = MARKS.findall(txt); marks = mk[-1].rstrip('0').rstrip('.') if mk else ''
            if re.search('[⎡⎢⎣⎤⎥⎦⎧⎨⎩⎫⎬⎭⎪⎮⎛⎜⎝⎞⎟⎠]', txt) or Q.get('inline'):   # bracket-glyph matrices or inline formula images: text alone is unreadable, crop the question
                Q['imgs'] = []
                for n, (pno, (y0, y1)) in enumerate(sorted(regions(Q).items()), 1):
                    page = Q['doc'][pno]
                    pix = page.get_pixmap(clip=fitz.Rect(36, y0 - 4, page.rect.width - 36, y1 + 4), dpi=150)
                    im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('L')
                    box = ImageOps.invert(im).point(lambda v: 255 if v > 40 else 0).getbbox()
                    if box: im = im.crop((max(box[0] - 6, 0), max(box[1] - 6, 0), min(box[2] + 6, im.width), min(box[3] + 6, im.height)))
                    im = im.quantize(colors=8, dither=Image.Dither.NONE)
                    name = '%s-q%d.png' % (Q['name'], n); im.save(os.path.join(imgdir, name), optimize=True); Q['imgs'].append(name); nimg += 1
                out.append('@ %s | %s | (see figure)' % (Q['label'], marks)); out += ['! img/' + i for i in Q['imgs']]
                continue
            txt = MARKS.sub('', txt)
            lines = [l.rstrip() for l in txt.split('\n')]
            paras, buf = [], []
            ind = min([len(l) - len(l.lstrip()) for l in lines if l.strip()] or [0])
            def fb():
                if buf: paras.append('+ ' + re.sub(r'\s+', ' ', ' '.join(buf)).strip()); buf.clear()
            for l in lines:
                if not l.strip(): fb(); continue
                if (len(re.findall(r'\S\s{3,}\S', l.strip())) >= 2 and not prose(l)) or re.search(r'[;{}]\s*(//.*)?$|^\s*#\s*(include|define)\b|^\s*(int|void|char|float|struct|pid_t|typedef)\s+\**\w+\s*[\[(=;,]|^\s*(if|else if|for|while|switch)\s*\(|^\s*(else|do)\s*$|^\s*(return|printf|scanf|fork|exit)\s*\(', l):
                    fb(); paras.append('    ' + l[ind:]); continue
                buf.append(l.strip())
                if re.search(r'[.?:]$', l.strip()) and len(l.strip()) < 60: fb()
            fb()
            first = paras[0][2:] if paras and paras[0].startswith('+ ') else (paras[0].strip() if paras else '(see figure)')
            out.append('@ %s | %s | %s' % (Q['label'], marks, first.replace('|', '∣')))
            out += [p.replace('|', '∣') if p.startswith('+ ') else p for p in paras[1:]]
            out += ['! img/' + i for i in Q['imgs']]
        out.append('')
    open(os.path.join(ROOT, 'content', sid, 'esa.txt'), 'w', encoding='utf8').write(
        '# %s ESA past papers, transcribed by tools/esax.py from materials/%s/PYQs (figures cropped into img/). Solutions live in esa_ans.txt.\n\n' % (S, S) + '\n'.join(out).rstrip() + '\n')
    used = set(re.findall(r'^! img/(\S+)', '\n'.join(out), re.M))
    for f in glob.glob(os.path.join(imgdir, 'esa-*.png')):
        if os.path.basename(f) not in used: os.remove(f); nimg -= 1          # figures inside a cropped question
    print(sid, 'papers', sum(1 for P in papers if P['qs']), 'questions', nq, 'images', nimg)

if __name__ == '__main__':
    for s in (SUBJ if sys.argv[1] == 'all' else [sys.argv[1]]): run(s)
