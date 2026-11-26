"""Official MFDS question sheets (materials/MFDS/Extras: MCQs with keys, question banks, Q&A) → content/mfds/quiz/uN.<kind>.txt.

    python3 tools/mfx.py [--dry]

Per file: question-start pattern, topic headings, source tag. Text is copied as given (pdftotext -layout); only the
math-italic letters (𝑥 → x) are normalised. Lines laid out in columns (matrices, fractions) stay as a monospace block.
MCQ keys and explanations come from the sheet ("Answer: B", "Explanation: …"); Q&A solutions are kept as laid out.
The FAQ sheets are not read here: they are solved by hand in content/mfds/faq_uN.txt (Official Questions page).
"""
import os, re, sys, subprocess, unicodedata, difflib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
X = os.path.join(ROOT, 'materials', 'MFDS', 'Extras')
Q12 = 'Unit 1 & Unit 2 QB/'
NOTE = 'questions copied unmodified; answers and explanations as given in the file'
LVL = r'^\s*(?:LEVEL|Level)\s*(\d)\b'
# (unit, kind, label, tag, hp, [files], options)
SETS = [
    (1, 'mcq', 'Official MCQs', 'MCQ', True, [Q12 + 'UE25MA242A_Unit1_MCQs.pdf'], dict(q=r'^\s{0,3}(\d{1,3})\.\s+\S', sub=True)),
    (2, 'mcq', 'Official MCQs', 'MCQ', True, [Q12 + 'u2 mcqs_topic_wise.pdf', Q12 + 'unit_2_mcq_levelwise.pdf'],
     dict(q=r'^\s{0,4}(\d{1,3})\.\s+\S', topic=r'^(\d{1,2})\.\s+([A-Z][A-Za-z ,&()/–-]{3,60})\s*$', mu=True)),
    (3, 'mcq', 'Official MCQs', 'MCQ', True, ['UNIT-3/MCQ.pdf'], dict(q=r'^\s{0,16}(\d{1,3})\s?[.)]\s*(?![A-D][).]\s)[A-Z]', once=True)),
    (4, 'mcq', 'Official MCQs', 'MCQ', True, ['UNIT-4 /MCQs_updated_pdf.pdf'], dict(q=r'^\s*MCQ\s+(\d+)\s*$', head=True)),
    (1, 'qb', 'Question bank', 'QB', False, [Q12 + 'MFAD_Unit1_QB.pdf'], dict(q=r'^\s{0,3}(\d{1,3})\.\s+\S', sub=True)),
    (2, 'qb', 'Question bank', 'QB', False, [Q12 + 'u2 qb_topic_wise.pdf', Q12 + 'unit_2_qb_levelwise.pdf'],
     dict(q=r'^\s{0,4}(\d{1,3})\.\s+\S', topic=r'^([A-Z][A-Za-z ,&()/–-]{3,60})\s*$', notopic=r'^Part [A-Z]', mu=True)),
    (3, 'qb', 'Question bank', 'QB', False, ['UNIT-3/QUESTION BANK.pdf'], dict(q=r'^\s{0,3}(\d{1,3})\)\s+\S')),
    (4, 'qb', 'Question bank', 'QB', False, ['UNIT-4 /Question_Bank_pdf.pdf'], dict(q=r'^\s*Question\s+(\d+)\s*$', head=True)),
    (3, 'qa', 'Q&A', 'QA', False, ['UNIT-3/QUESTION AND ANSWERS.pdf'], dict(q=r'^\s*Question\s+(\d+)\s*\(.*\)\s*$', head=True, sol=True)),
    (4, 'qa', 'Q&A', 'QA', False, ['UNIT-4 /Question and Answers_updated_pdf.pdf'], dict(q=r'^\s*L\d-S(\d+)\s*\(.*\)\s*$', head=True, sol=True)),
]
NOISE = [r'^\s*\d{1,3}\s*$', r'PES UNIVERSITY', r'100-ft Ring Road', r'Department of Computer Science', r'^\s*Session:', r'UE25MA2\d*A:',
         r'^\s*(QUESTION AND ANSWERS|QUESTION BANK|MCQs|FAQS)\s*$', r'Unit 3- (MCQ|Question Bank|Questions and Answers)', r'MATHEMATICAL FOUNDATIONS FOR AI',
         r'UNIT 1 — (QUESTION BANK|MCQ QUESTION BANK)', r'Unit 2: Matrix Decomposition', r'^\s*Unit 2 QB\s*$', r'^\s*Part [A-Z] — ']
OPT = re.compile(r'^\s*(?:[●•]\s*|\d\.\s+)?([A-Da-d])[).](?:\s+(.*))?$')
SUB = re.compile(r'^\s*(?:\(?[a-h]\)|[a-h]\.\s|\(?(?:i|ii|iii|iv|v|vi)\)|(?:i|ii|iii|iv)\.\s|Step \d)')
ANS = re.compile(r'^\s*(?:Correct\s+)?Answer\s*:\s*(.*)$')
EXP = re.compile(r'^\s*Explanation\s*:\s*(.*)$')

def mathfix(s):
    return ''.join(unicodedata.normalize('NFKC', c) if 0x1D400 <= ord(c) <= 0x1D7FF else c for c in s).replace('​', '')

def text(rel):
    out = subprocess.run(['pdftotext', '-layout', os.path.join(X, rel), '-'], capture_output=True, text=True).stdout
    return [mathfix(l.rstrip()) for l in out.replace('\f', '\n').split('\n')]

NUM = r'[−-]?(?:\d+(?:\.\d+)?(?:/\d+)?|√\d+|\d*√\d+)'

def matrix(cells, rows):
    n = len(cells); rows = rows if rows and n % rows == 0 else (3 if n in (6, 9) else 2 if n % 2 == 0 else 1)
    k = n // rows
    return '[' + ', '.join('[' + ', '.join(cells[r * k:(r + 1) * k]) + ']' for r in range(rows)) + ']'

def text_mu(rel):
    """pymupdf text (matrix entries come out in row order between delimiter glyphs) with each matrix collapsed to
    [[a, b], [c, d]] — for the LaTeX/Word-made Unit 2 sheets whose matrices pdftotext -layout scatters over lines."""
    import pymupdf
    t = mathfix(''.join(p.get_text() for p in pymupdf.open(os.path.join(X, rel))))
    def big(m):
        body = m.group(2); cells = re.findall(NUM, body)
        rows = 2 if m.group(1) == '\x14' else (3 if len(cells) in (6, 9) else 2)
        return ' ' + matrix(cells, rows) + ' '
    t = re.sub(r'(\x14|\uf8ee)((?:\s|' + NUM + r'|[\uf8ef\uf8f0\uf8f9\uf8fa])*?)(?:\x15|\uf8fb)', big, t)
    t = re.sub(r'\[\s*((?:' + NUM + r'\s*\n\s*)+' + NUM + r')\s*\]', lambda m: matrix(re.findall(NUM, m.group(1)), None), t)
    return [l.rstrip() for l in t.replace('\f', '\n').split('\n')]

def layout(l):
    """A line set out in columns (matrix rows, stacked fractions) rather than prose."""
    s = l.strip()
    return bool(s) and (re.search(r'\S {3,}\S', s) or re.search(r'[⎡⎢⎣⎤⎥⎦⎧⎨⎩]', s) or (len(l) - len(l.lstrip()) > 18 and len(s) < 40))

def clean(s): return re.sub(r'\s+', ' ', s).strip().replace('|', '∣')

def title(s):
    """Title Case heading ('Least Squares Approximation', 'Eigenvalues & Diagonalization'), not a question."""
    return all(w[:1].isupper() or w in ('&', 'and', 'of', 'the', '-', '–', 'in', 'for') for w in s.split())

def blocks(lines, opt):
    """→ [(topic, level, [raw lines of one question])]."""
    qre = re.compile(opt['q']); out = []; level = 0; topic = None; cur = None; pend = []
    started = False
    for i, l in enumerate(lines):
        if any(re.search(n, l) for n in NOISE) or not l.strip():
            if not l.strip() and cur and opt.get('sol'): cur[2].append('')
            continue
        m = re.match(LVL, l)
        if m and len(l.strip()) < 60:
            if opt.get('once') and int(m.group(1)) < level: break     # the MCQ sheet repeats its written questions after Level 3
            level = int(m.group(1)); started = True; cur = None; pend = []
            if not opt.get('topic') and not opt.get('sub'): topic = 'Level %d' % level
            continue
        tm = opt.get('topic') and re.match(opt['topic'], l)
        if tm and not (opt.get('notopic') and re.match(opt['notopic'], l)) and title(tm.group(tm.lastindex)):
            topic = tm.group(tm.lastindex).strip(); started = True; cur = None; pend = []; continue
        if opt.get('sub') and not qre.match(l) and re.match(r'^[A-Z][A-Za-z ,&()/–-]{3,70}$', l) and not re.search(r'[.?:]$', l) \
                and not OPT.match(l) and not (cur and cur[2] and not re.search(r'[.?)]\s*$', cur[2][-1])):
            topic = l.strip(); cur = None; pend = []; continue
        if qre.match(l):
            started = True
            cur = [topic or ('Level %d' % level if level else 'General'), level, pend + ([] if opt.get('head') else [l])]; pend = []
            out.append(cur); continue
        if not started: continue
        if cur and cur[2] and ANS.match(cur[2][-1]) and not EXP.match(l) and layout(l) and not opt.get('sol'):
            pend.append(l); continue                 # matrix row printed above the next question's number
        if cur: cur[2].append(l)
    return out

def to_dsl(b, tag, hp, opt):
    topic, level, raw = b
    qtext, code, opts, key, exp, sol, mode = [], [], [], None, [], [], 'q'
    qre = re.compile(opt['q'])
    for l in raw:
        if mode == 'q' and not opt.get('head') and qre.match(l) and not qtext:
            l = re.sub(r'^\s*(?:\d{1,3}\s?[.)]|Q\d+\.)\s*', '', l, count=1)
            qtext.append(l.strip()); continue
        if opt.get('sol') and re.match(r'^\s*Solution\s*:?\s*$', l): mode = 's'; continue
        if mode == 's': sol.append(l); continue
        m = ANS.match(l)
        if m:
            a = m.group(1).strip(); k = re.match(r'^\(?([A-Da-d])(?:[).]|\s|$)', a)
            if k: key = k.group(1).lower()
            else: key = a
            mode = 'a'; continue
        m = EXP.match(l)
        if m: exp.append(m.group(1)); mode = 'e'; continue
        if mode == 'e':
            if l.strip(): exp.append(l.strip())
            continue
        if mode == 'a': continue                        # answer text wrapped onto a second line
        m = OPT.match(l) if opt.get('mcq', True) else None
        if m and (opts or qtext or code) and len(opts) < 8 and m.group(1).lower() not in [x[0] for x in opts]:
            opts.append([m.group(1).lower(), (m.group(2) or '').strip()]); continue
        if opts and not layout(l) and l.strip(): opts[-1][1] += ' ' + l.strip(); continue
        if layout(l) and not opt.get('mu'): code.append(l)
        elif l.strip():
            if qtext and not SUB.match(l): qtext[-1] += ' ' + l.strip()   # wrapped line
            else: qtext.append(l.strip())
    if not qtext and not code: return None
    if not qtext: qtext = ['(see below)']
    diff = {1: 'easy', 2: 'medium', 3: 'hard'}.get(level, '')
    meta = ' '.join(x for x in ('hp' if hp else '', diff, tag) if x)
    L = ['? %s {%s}' % (clean(qtext[0]), meta)] + ['+ ' + clean(x) for x in qtext[1:] if clean(x)]
    if code:
        ind = min(len(x) - len(x.lstrip()) for x in code if x.strip())
        L += ['    ' + x[ind:] for x in code]
    letters = ''.join(x[0] for x in opts)
    if len(opts) >= 2 and 'abcdefgh'.startswith(letters):
        L += ['%s%s) %s' % ('*' if c == key else '', c, clean(o)) for c, o in opts]
        if isinstance(key, str) and len(key) > 1: L.append('= Answer as given: ' + clean(key) + (' ' + clean(' '.join(exp)) if exp else ''))
        elif exp: L.append('= ' + clean(' '.join(exp)))
    elif opts or key:      # the sheet lost some options: keep it as a written question with the sheet's answer
        L += ['+ %s) %s' % (c.upper(), clean(o)) for c, o in opts]
        a = dict(opts).get(key, key) if key else ''
        L.append('> Answer as given in the sheet: %s%s' % (clean(a), ' (some options are missing in the source sheet)' if opts else ''))
        if exp: L.append('> ' + clean(' '.join(exp)))
    while sol and not sol[-1].strip(): sol.pop()
    while sol and not sol[0].strip(): sol.pop(0)
    if sol:
        ind = min(len(x) - len(x.lstrip()) for x in sol if x.strip())
        L += ['> Solution, as given in the official Q&A:'] + ['    ' + x[ind:] for x in sol]
    return L, re.sub(r'\W+', '', qtext[0].lower())[:60]

# keys the extraction loses (answer line split across a page break in the sheet), checked against the PDF
KEYFIX = {'If the smallest eigenvalues of a covariance matrix are close to zero': 'b'}

def run(dry):
    for unit, kind, label, tag, hp, files, opt in SETS:
        if kind != 'mcq': opt = dict(opt, mcq=False)
        out = ['# Generated by tools/mfx.py from the official MFDS Unit %d %s. Questions transcribed as given.' % (unit, label),
               '#! src: %s | %s | %s' % (label, '; '.join(os.path.basename(f) for f in files), NOTE), '']
        seen = set(); n = dup = 0; topic = None; nk = 0
        for f in files:
            for b in blocks((text_mu if opt.get('mu') else text)(f), opt):
                r = to_dsl(b, tag, hp, opt)
                if not r: continue
                L, k = r
                fx = next((v for q, v in KEYFIX.items() if L[0][2:].startswith(q)), None)
                if fx and not any(x.startswith('*') for x in L): L = [('*' + x) if x.startswith(fx + ') ') else x for x in L]
                if k in seen or any(difflib.SequenceMatcher(None, k, x).ratio() > 0.85 for x in seen): dup += 1; continue
                seen.add(k); n += 1; nk += any(x.startswith('*') for x in L)
                if b[0] != topic: topic = b[0]; out.append('## ' + topic)
                out += L + ['']
        p = os.path.join(ROOT, 'content', 'mfds', 'quiz', 'u%d.%s.txt' % (unit, kind))
        print('u%d.%-4s %4d questions (%d keyed), %d duplicates dropped' % (unit, kind, n, nk, dup))
        if not dry: open(p, 'w', encoding='utf8').write('\n'.join(out).rstrip() + '\n')

if __name__ == '__main__':
    run('--dry' in sys.argv)
