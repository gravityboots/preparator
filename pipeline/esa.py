"""content/<subj>/esa.txt (written by tools/esax.py, hand-editable) → the ESA PYQs page: one section per paper,
one question card per question part (summary = label, marks and the start of the question; open it for all of it)."""
import re, os, html, hashlib, struct
from dsl import fmt, esc, tex

IMGROOT = ''   # content/<subj>, set by render(): crops are 150 dpi, shown at 0.6x so their text matches the page text

def width(src):
    """display width (px) of a cropped figure, from its PNG header"""
    try:
        with open(os.path.join(IMGROOT, src), 'rb') as f: w = struct.unpack('>I', f.read(24)[16:20])[0]
        return ' style="width:%dpx"' % round(w * 0.6)
    except OSError: return ''

def parse(path):
    papers, P, Q = [], None, None
    for n, ln in enumerate(open(path, encoding='utf8').read().split('\n'), 1):
        if not ln.strip() or ln.startswith('# '): continue
        if ln.startswith('=== '):
            pid, title, sub = (x.strip() for x in (ln[4:].split(' | ') + ['', ''])[:3])
            P = dict(id=pid, title=title, sub=sub, qs=[]); papers.append(P); Q = None; continue
        if ln.startswith('@ '):
            lab, mk, first = (x.strip() for x in (ln[2:].split(' | ', 2) + ['', ''])[:3])
            Q = dict(label=lab, marks=mk, first=first, body=[]); P['qs'].append(Q); continue
        if Q is None: raise SystemExit('%s:%d: line outside a question' % (path, n))
        if ln.startswith('    '): Q['body'].append(('pre', ln[4:]))
        elif ln.startswith('+ '): Q['body'].append(('p', ln[2:]))
        elif ln.startswith('! '): Q['body'].append(('img', ln[2:].strip()))
        else: raise SystemExit('%s:%d: bad ESA line: %s' % (path, n, ln))
    return papers

def qkey(Q):
    """Stable id of a question's content: repeats across papers share it (and so share one solution)."""
    txt = ' '.join([Q['first']] + [v for k, v in Q['body'] if k != 'img'])
    norm = ' '.join(re.findall(r'[a-z0-9]+', txt.lower()))
    if Q['first'] in ('(see figure)', ''): norm += ' ' + ' '.join(v for k, v in Q['body'] if k == 'img')
    return hashlib.sha1(norm.encode()).hexdigest()[:10]

def load_answers(path):
    """esa_ans.txt: '## <qkey> [<qkey> …]  # note' then '> para', '- bullet', 4-space pre, '$ tex' (display formula; consecutive lines join), '= final answer', '>> raw html'. → {qkey: html}"""
    out, key, keys, parts, pre, ul, tx = {}, None, [], [], [], [], []
    def flush_inner():
        if pre: parts.append('<pre class="m">%s</pre>' % esc('\n'.join(pre))); pre.clear()
        if tx: parts.append(tex(tx)); tx.clear()
        if ul: parts.append('<ul>%s</ul>' % ''.join('<li>%s</li>' % x for x in ul)); ul.clear()
    def flush():
        flush_inner()
        for k in keys: out[k] = ''.join(parts)
        parts.clear()
    if not os.path.exists(path): return out
    for n, ln in enumerate(open(path, encoding='utf8').read().split('\n'), 1):
        if ln.startswith('## '): flush(); keys = re.findall(r'\b[0-9a-f]{10}\b', ln.split('#', 3)[2] if ln.count('#') > 2 else ln[3:]); key = keys[0] if keys else None; continue
        if not ln.strip() or ln.startswith('# '): continue
        if key is None: raise SystemExit('%s:%d: text before the first ## key' % (path, n))
        if ln.startswith('    '):
            if ul or tx: flush_inner()
            pre.append(ln[4:]); continue
        if ln.startswith('$ ') or ln == '$':
            if pre or ul: flush_inner()
            tx.append(ln[2:]); continue
        if ln.startswith('- '):
            if pre or tx: flush_inner()
            ul.append(fmt(ln[2:])); continue
        flush_inner()
        if ln.startswith('= '): parts.append('<div class="ans"><b>Answer</b> %s</div>' % fmt(ln[2:]))
        elif ln.startswith('>> '): parts.append(ln[3:])
        elif ln.startswith('> '): parts.append('<p>%s</p>' % fmt(ln[2:]))
        else: raise SystemExit('%s:%d: bad answer line: %s' % (path, n, ln))
    flush()
    return out

def card(Q, sol):
    first = Q['first']
    image_only = first in ('(see figure)', '')
    q, pre, figs = [], [], []
    def fp():
        if pre: q.append('<pre class="m">%s</pre>' % esc('\n'.join(pre))); pre.clear()
    if not image_only: q.append('<p>%s</p>' % fmt(first))
    for k, v in Q['body']:
        if k == 'pre': pre.append(v); continue
        fp()
        alt = 'Figure for question %s' % html.escape(Q['label'])
        if k == 'p': q.append('<p>%s</p>' % fmt(v))
        elif image_only: q.append('<img class="fig" loading="lazy" alt="Question %s as printed" src="%s"%s>' % (html.escape(Q['label']), html.escape(v), width(v)))
        else: figs.append('<img class="thumb" loading="lazy" alt="%s (click to enlarge)" src="%s">' % (alt, html.escape(v)))
    fp()
    marks = '<span class="esa-m">%s mark%s</span>' % (Q['marks'], '' if Q['marks'] == '1' else 's') if Q['marks'] else ''
    top = '<span class="esa-top"><span class="qid">%s</span>%s</span>' % (html.escape(Q['label']), marks)
    side = '<span class="esa-figs">%s</span>' % ''.join(figs) if figs else ''
    body = ('<p class="sol-h">Solution</p>' + sol) if sol else '<p class="nosol">Not solved yet.</p>'
    return ('<details class="q tx esa" data-k="%s"><summary><span class="esa-q">%s%s</span>%s<span class="esa-open">%s</span></summary><div class="body">%s</div></details>'
            % (qkey(Q), top, ''.join(q), side, 'solution ▾' if sol else 'no solution yet', body))

def render(papers, answers, imgroot=''):
    """→ (main html, rail html, number of questions, number solved)"""
    global IMGROOT; IMGROOT = imgroot
    secs, groups, n, solved = [], {}, 0, 0
    seen = {}
    for P in papers:
        if not P['qs']: continue
        seen[P['title']] = seen.get(P['title'], 0) + 1
        title = P['title'] + (' (%d)' % seen[P['title']] if seen[P['title']] > 1 else '')
        tot = sum(float(q['marks']) for q in P['qs'] if re.fullmatch(r'\d+(\.\d+)?', q['marks'] or ''))
        tag = '%d questions%s' % (len(P['qs']), ' · %g marks' % tot if tot else '')
        secs.append('<section id="%s"><div class="sec-head"><h3>%s</h3><span class="tag">%s</span></div><p class="lead">%s</p>%s</section>' % (
            P['id'], html.escape(title), tag, html.escape(P['sub']), ''.join(card(q, answers.get(qkey(q), '')) for q in P['qs'])))
        solved += sum(1 for q in P['qs'] if qkey(q) in answers)
        b = re.search(r'(20\d\d) batch', P['sub']); g = '%s batch papers' % b.group(1) if b else 'Papers'
        groups.setdefault(g, []).append('<a href="#%s">%s</a>' % (P['id'], html.escape(title)))
        n += len(P['qs'])
    rail = ''.join('<div class="grp"><h2>%s</h2><nav>%s</nav></div>' % (g, ''.join(v)) for g, v in groups.items())
    return '\n'.join(secs), rail, n, solved
