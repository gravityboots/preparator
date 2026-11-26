"""One-off extractor: course QA / QB / assignment PDFs → quiz source files (content/<subj>/quiz/uN.<src>.txt).
Not part of the build. Re-running overwrites those generated files, so hand fixes belong in a later pass or in uN.txt.

    python3 tools/qx.py <subject|all> [--dry]

Each FILES entry: (subject, materials path, unit, source tag, options). The text is split into question blocks by a
question-start pattern; inside a block, A–D option lines make an MCQ, an "Answer:" line starts the answer, tabular
lines (runs of 3+ spaces) are kept as preformatted blocks. Near-duplicates of questions already in the quiz are dropped.
"""
import re, os, sys, subprocess, unicodedata, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = os.path.join(ROOT, 'materials')

Q_PATTERNS = {
    'Q': r'^\s*Q\.?\s*(\d+)\s*[.:)]?\s*(?=\S)',              # Q1. / Q.1 / Q1)
    'num': r'^\s{0,6}(\d{1,3})\s*[.)]\s+(?=\S)',              # 1. / 1)
    'qnum': r'^\s*(?:Q\.?\s*)?(\d{1,3})\s*[.):]\s*(?=\S)',    # either
    'prob': r'^\s*Problem\s*(\d+)\s*[.:]?\s*',
    'table': r'^\s{0,3}(\d{1,2})\s{2,}(?=\S)',
    'question': r'^\s*Question\s+(\d+)\b[^\n]*?(?:\)|$)\s*',
    'inum': r'^\s{1,6}(\d{1,3})\s*[.)]\s+(?=\S)',                # assignment tables: "1     question …"
}
ANS = r'^\s*(?:A\d+\.\s*)?(?:Correct\s+)?(?:Model Answer|Answer|Ans|Solution|Sol)\b(?:[^:\n]{0,40}?[:.\-–]\s*|\s*$)'
OPT = r'^\s*\(?([A-D])[.)]\s+(.*\S)'
OPTL = r'^\s*\(?([A-Da-d])[.)]\s+(.*\S)'
TOPIC = r'^\s*(?:Lecture|Topic|Chapter|Section|LEVEL|Level|Part|Unit)\b[\s\d:–—\-.]*(.*)$'
NOISE = [r'^\s*\d{1,3}\s*$', r'about:blank', r'^\s*\d+/\d+/\d+,', r'PES University', r'UE25[A-Z]{2}\d{3}', r'Department of',
         r'Ring Road', r'^\s*(Question Bank|Questions? and Answers?|QUESTIONS AND ANSWERS)\s*$', r'Session:', r'^\s*Page \d+',
         r'Students must answer', r'^\s*Q\.?\s+Question\s+Marks\s*$', r'^\s*No\.\s*$', r'Marks-\s*\d+', r'^\s*[.​  ]*$']

def text(path, layout=True):
    if path.endswith('.txt'): return open(path, encoding='utf8', errors='replace').read()
    return subprocess.run(['pdftotext'] + (['-layout'] if layout else []) + [path, '-'], capture_output=True, text=True).stdout

def clean(s):
    s = unicodedata.normalize('NFKC', s)
    s = s.replace('​', '').replace('­', '').replace('﻿', '').replace(' ', ' ').replace(' ', ' ').replace('\t', '    ')
    s = re.sub(r'[●•▪◦]', '•', s)
    return s

def tabular(ln): return bool(re.search('[\u23a1-\u23ad\u2502]', ln)) or len(re.findall(r'\S\s{3,}\S', ln.strip())) >= 2

def paras(lines):
    """Wrapped lines → DSL lines: '> para' / '    pre'. Tables stay preformatted."""
    out, buf, pre = [], [], []
    ind = min([len(l) - len(l.lstrip()) for l in lines if l.strip()] or [0])
    def fb():
        if buf: out.append(re.sub(r'\s+', ' ', ' '.join(buf)).strip()); buf.clear()
    def fp():
        if pre: out.extend('    ' + p for p in pre); pre.clear()
    for l in lines:
        if not l.strip(): fb(); fp(); continue
        if tabular(l): fb(); pre.append(l[ind:].rstrip()); continue
        fp()
        t = l.strip()
        if re.match(r'^(•|o |-|\(?[a-z]\)|\(?[ivx]+[.)]|\d+[.)]|Step \d|[A-Z][a-z]+:)', t) and buf: fb()
        buf.append(t)
        if re.search(r'[.:?]$', t) and len(t) < 70: fb()
    fb(); fp()
    return out

def norm(s): return set(re.findall(r'[a-z0-9]+', re.sub(r'<[^>]+>', ' ', s.lower()))) - {'the', 'a', 'an', 'of', 'is', 'in', 'to', 'and', 'what', 'which', 'following', 'for', 'be', 'are'}
def similar(a, b):
    if not a or not b: return False
    return len(a & b) / len(a | b) >= 0.85

def segment(raw, opt):
    qre = re.compile(Q_PATTERNS.get(opt.get('q', 'Q'), Q_PATTERNS['Q']), re.M)
    noise = [re.compile(p) for p in NOISE + opt.get('noise', [])]
    lines = [l for l in clean(raw).split('\n') if not any(n.search(l) for n in noise)]
    if opt.get('start'):
        i = next((k for k, l in enumerate(lines) if re.search(opt['start'], l)), 0); lines = lines[i:]
    if opt.get('stop'):
        i = next((k for k, l in enumerate(lines) if re.search(opt['stop'], l)), len(lines)); lines = lines[:i]
    blocks, topic, cur = [], opt.get('topic0', 'General'), None
    trex = re.compile(opt.get('topic', TOPIC))
    for l in lines:
        m = trex.match(l)
        if m and not qre.match(l) and len(l.strip()) < 110:
            t = (next((g for g in m.groups() if g), '') or l).strip(' -–—:.*') or l.strip()
            if not opt.get('keep_topic_in_q'):
                topic = re.sub(r'\s+', ' ', t)[:80]
                if cur: blocks.append(cur); cur = None
                continue
        if opt.get('q') == 'unnum':             # unnumbered MCQs: a stem starts after an answer line or a full set of options
            st_ = cur and cur.get('st', 'q')
            if re.match(OPT, l):
                if cur: cur['st'] = 'o'; cur['no'] = cur.get('no', 0) + 1
            elif re.match(ANS, l, re.I):
                if cur: cur['st'] = 'done'
            elif l.strip() and (cur is None or st_ == 'done' or (st_ == 'o' and cur.get('no', 0) >= 4)):
                if cur: blocks.append(cur)
                cur = dict(topic=topic, n='', lines=[l]); continue
            if cur: cur['lines'].append(l)
            continue
        m = qre.match(l)
        if m:
            if cur: blocks.append(cur)
            cur = dict(topic=topic, n=m.group(1), lines=[' ' * m.end() + l[m.end():]])
            continue
        if cur: cur['lines'].append(l)
    if cur: blocks.append(cur)
    return blocks

def to_dsl(b, opt):
    L = b['lines']; q, opts, ans, expl, key, mode = [], [], [], [], None, 'q'
    for l in L:
        t = l.strip()
        m = re.match(OPTL if opt.get('optlower') else OPT, l)
        if mode in ('q', 'o') and m and opt.get('mcq', True) and not re.match(r'^\s*\(?[A-D][.)]\s*\[\d+M\]', l):
            opts.append(m.group(2)); mode = 'o'; continue
        m = re.match(ANS, l, re.I)
        if m:
            rest = l[m.end():].strip()
            km = re.match(r'^(?:Option\s*)?\(?([A-Da-d])\)?(?:[.)]|\s|$)\s*(.*)$', rest) if opts else None
            if km: key = 'abcd'.index(km.group(1).lower()); rest = ''
            mode = 'a'
            if rest: ans.append(' ' * 4 + rest) if not opts else expl.append(rest)
            continue
        if re.match(r'^\s*Explanation\s*[:.]', l, re.I): mode = 'e'; r = re.sub(r'^\s*Explanation\s*[:.]\s*', '', l); r and expl.append(r); continue
        if mode == 'o' and opts and t and not re.match(OPT, l) and re.search(r'(?:^|\s)\(?[B-D][.)]\s', t):
            parts = re.split(r'(?:^|\s)\(?[A-D][.)]\s', t)
            if parts[0]: opts[-1] += ' ' + parts[0]
            opts += [p for p in parts[1:] if p.strip()]; continue
        if mode == 'o' and opts and t and not re.match(OPT, l):
            if len(opts) < 4: opts[-1] += ' ' + t; continue
            mode = 'a' if opt.get('ans_after_opts') else 'q2'
        if mode in ('q', 'q2'): q.append(l)
        elif mode == 'a': (expl if opts else ans).append(l)
        elif mode == 'e': expl.append(l)
    if not opts and opt.get('mcq', True):     # options written on one or two lines: "… A) x B) y C) z D) w"
        j = re.sub(r'\s+', ' ', ' '.join(x.strip() for x in q))
        mm = re.search(r'\s\(?A[.)]\s(.+?)\s\(?B[.)]\s(.+?)\s\(?C[.)]\s(.+?)\s\(?D[.)]\s(.+)$', j)
        if mm: q = [j[:mm.start()]]; opts = [mm.group(k) for k in range(1, 5)]
    tm = None
    if opt.get('q') == 'table' and q:          # assignment tables: the marks column ends the first line of a row
        mm = re.search(r'\s+(\d{1,2})\s*$', q[0])
        if mm: tm = mm.group(1); q[0] = q[0][:mm.start()]
    qp = paras(q)
    if not qp: return None
    first = qp[0]
    if opt.get('optlower') and re.search(r'\s\(a\)\s', first) and not opts:
        mm = re.search(r'\s\(a\)\s(.+?)\s\(b\)\s(.+?)\s\(c\)\s(.+?)\s\(d\)\s(.+)$', first)
        if mm: opts = [mm.group(k) for k in range(1, 5)]; first = first[:mm.start()]
    if first.startswith('    '): first = first.strip()
    head = ' '.join(qp[:2])
    marks = re.search(r'[\[(|]\s*(\d+(?:\.\d+)?)\s*(?:M|Marks?|marks?)\b', head)
    diff = re.search(r'\[[^\]]*\b(Easy|Medium|Hard)\b[^\]]*\]', head, re.I)
    TAG = r'\s*\[[^\]]*\b(?:Marks?|Easy|Medium|Hard|Level)\b[^\]]*\]'
    qp = [re.sub(TAG, '', p, flags=re.I) for p in qp]
    qp = [p for p in qp if p.strip()]
    while qp and len(re.sub(r'\W', '', qp[0])) < 3: qp.pop(0)
    if not qp: return None
    first = qp[0] if not qp[0].startswith('    ') else qp[0].strip()
    if opt.get('q') == 'unnum' and len(opts) < 2: return None
    first = re.sub(r'^\s*•\s*|\s*•\s*$', '', first); opts = [re.sub(r'^\s*•\s*|\s*•\s*$', '', o) for o in opts]
    if len(re.findall(r'[A-Za-z]{2,}', first)) < 3 and not opts and len(qp) < 2: return None
    first = re.sub(r'\s*\[\s*\d+\s*Marks?\s*\|\s*(Easy|Medium|Hard)\s*\]', '', first, flags=re.I)
    first = re.sub(r'^[\[(]\s*\d+(\.\d+)?\s*(M|Marks?)\s*[\])]\s*', '', first, flags=re.I)
    first = re.sub(r'\s*[\[(]\s*\d+(\.\d+)?\s*(M|Marks?)\s*[\])]\s*$', '', first, flags=re.I)
    meta = [opt['src']]
    if opt.get('hp'): meta.insert(0, 'hp')
    if diff: meta.append(diff.group(1).lower())
    elif opt.get('level') and b['topic']:
        lv = re.search(r'(\d)', b['topic']); lv and meta.append({'1': 'easy', '2': 'medium', '3': 'hard'}.get(lv.group(1), ''))
    if marks: meta.append(marks.group(1).rstrip('0').rstrip('.') + 'm')
    elif tm: meta.append(tm + 'm')
    out = ['? %s {%s}' % (first.replace('{', '(').replace('}', ')'), ' '.join(x for x in meta if x))]
    for p in qp[1:]:
        out.append(p if p.startswith('    ') else '+ ' + p)
    if len(opts) >= 2:
        for i, o in enumerate(opts): out.append('%s%s) %s' % ('*' if key == i else '', 'abcdefgh'[i], re.sub(r'\s+', ' ', o)))
        e = ' '.join(x.strip() for x in expl if x.strip())
        if e: out.append('= ' + re.sub(r'\s+', ' ', e))
    else:
        if opts:  # a lone "A)" line was a sub-part, not an option
            out += ['+ ' + o for o in opts]
        if ans and opt.get('ans_ref'):
            out.append('> Worked solution: %s, question %s. Its matrices do not survive text extraction, so it is not copied here.' % (opt['ans_ref'], b['n']))
        elif ans and not opt.get('no_answers') and opt.get('ans_pre'):
            ind = min(len(x) - len(x.lstrip()) for x in ans if x.strip())
            out.append('> Worked solution, as laid out in the source:')
            out += ['    ' + x[ind:].rstrip() for x in ans if x.strip()]
        elif ans and not opt.get('no_answers'):
            for p in paras(ans):
                out.append(p if p.startswith('    ') else '> ' + p)
            # a preformatted answer block needs a '>' line before it so it lands in the answer, not the question
            if out and out[-1].startswith('    ') and not any(x.startswith('> ') for x in out): out.insert(len(out) - sum(1 for x in reversed(out) if x.startswith('    ')), '> Worked answer:')
    return out, norm(' '.join(qp) + ' ' + ' '.join(opts))

def existing(subj):
    """Normalised word sets of questions already in the quiz (hand / migrated files only)."""
    sets = []
    for f in glob.glob(os.path.join(ROOT, 'content', subj, 'quiz', 'u[0-9].txt')) + glob.glob(os.path.join(ROOT, 'content', subj, 'mcq.txt')):
        for l in open(f, encoding='utf8'):
            if l.startswith('? '): sets.append(norm(re.sub(r'\{[^}]*\}\s*$', '', l[2:])))
    return sets

def run(subj, files, dry=False):
    seen = existing(subj); per = {}; srcf = {}; stats = []
    for s, rel, unit, src, opt in files:
        if s != subj: continue
        opt = dict(opt, src=src)
        raw = text(os.path.join(M, rel), opt.get('layout', True))
        blocks = segment(raw, opt); n = dup = 0; topic = None
        out = per.setdefault((unit, src), [])
        srcf.setdefault((unit, src), []).append(rel.split('/')[-1])
        for b in blocks:
            r = to_dsl(b, opt)
            if not r: continue
            lines, key = r
            if len(key) < 3: continue
            if any(similar(key, k) for k in seen): dup += 1; continue
            seen.append(key); n += 1
            if b['topic'] != topic: topic = b['topic']; out.append('## ' + topic)
            out += lines + ['']
        stats.append((rel.split('/')[-1][:60], unit, src, len(blocks), n, dup))
    for (unit, src), lines in per.items():
        f = os.path.join(ROOT, 'content', subj, 'quiz', 'u%d.%s.txt' % (unit, src.lower()))
        hdr = ['# Generated by tools/qx.py from the %s %s (unit %d). Questions transcribed, not solved.' % (subj.upper(), src, unit),
               '#! src: %s | %s | %s' % (LABEL[src], '; '.join(dict.fromkeys(srcf[(unit, src)])), NOTE), '']
        if not dry:
            os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'w', encoding='utf8').write('\n'.join(hdr + lines).rstrip() + '\n')
    for s in stats: print('%-60s u%d %-3s blocks %4d kept %4d dup %3d' % s)

LABEL = {'QA': 'Q&A', 'QB': 'Question bank', 'AS': 'Assignments'}
NOTE = 'questions copied unmodified; answers only where the file gives them'
from qx_files import FILES  # noqa: E402  (per-file settings live next to this script)

if __name__ == '__main__':
    subs = ['os', 'cn', 'dlcd', 'dsa', 'mfds'] if sys.argv[1] == 'all' else [sys.argv[1]]
    for s in subs: run(s, FILES, '--dry' in sys.argv)
