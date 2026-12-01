"""Quiz question sources → JSON for web/quiz.js.

Files: content/<subj>/quiz/*.txt (unit = the N in uN.txt unless set by `=== N`), and content/dsa/mcq.txt (Official MCQs).

    === 3                                   switch unit
    ## Topic name                           topic for the questions that follow
    ? Question text {hp easy QA 5m}         new question; trailing {meta}: hp · of (official) · easy|medium|hard · source tag · marks (5m)
    + more question text                    another paragraph of the question
        indented (4 spaces) lines           code / table block (in the answer once an answer line has been seen)
    a) option   *b) correct option          MCQ options (* marks the key; none starred = no key in the source)
    = explanation                           MCQ explanation
    > answer paragraph                      written answer (one paragraph per line)
    >> <raw html>                           answer as HTML
    ! img/name.png                          figure (content/<subj>/img/, copied to dist/<subj>/img/)
    %import <book> <section-glob> {meta}    every worked question (details.q) in those sections of a built book
    #! src: Label | file; file | note       where this file's questions come from (shown beside each topic and in the
                                            quiz page's Sources list); a later #! src: line starts a new source
    # comment

Source tags: PREP (already in the Preparator), MCQ (official PESU MCQ quizzes), PRAC (archived practice MCQs), CW (class work), QA, QB, AS (assignment), NUM,
FAQ (official FAQ sheets, solved on the CWP page), SL (slides), NT (notes), SLW (MCQs written here from the slides and notes),
SE (CIE self-evaluation quizzes from the course website), SP (sample question paper).
`of` marks an official question: a subject with any gets an "Official only" chip beside "High priority" in the quiz.
"""
import re, os, json, hashlib, fnmatch, html, glob
from bs4 import BeautifulSoup
from dsl import fmt, esc, tex

DIFF = {'easy': 'e', 'medium': 'm', 'hard': 'h', 'e': 'e', 'm': 'm', 'h': 'h'}

def qid(text, opts):
    norm = re.sub(r'\W+', ' ', (text + ' ' + ' '.join(opts)).lower()).strip()
    return hashlib.sha1(norm.encode()).hexdigest()[:10]

def meta(line):
    m = re.search(r'\s*\{([^{}]*)\}\s*$', line)
    if not m: return line, {}
    d = {}
    for tok in m.group(1).split():
        tl = tok.lower()
        if tl == 'hp': d['hp'] = 1
        elif tl == 'of': d['of'] = 1
        elif tl in DIFF: d['d'] = DIFF[tl]
        elif re.fullmatch(r'\d+(\.\d+)?m', tl): d['m'] = float(tl[:-1]) if '.' in tl else int(tl[:-1])
        elif re.fullmatch(r'[A-Z]{2,5}', tok): d['s'] = tok
        else: return line, {}          # not a meta block (e.g. a set {1, 2} at the end of a question)
    return line[:m.start()], d

class Src:
    def __init__(self, books_dir): self.books, self.cache = books_dir, {}
    def soup(self, b):
        if b not in self.cache: self.cache[b] = BeautifulSoup(open(os.path.join(self.books, b + '.html'), encoding='utf8').read(), 'html.parser')
        return self.cache[b]

def imported(src, book, pat, md):
    s = src.soup(book); out = []
    for sec in s.select('section[id]'):
        if not fnmatch.fnmatch(sec['id'], pat): continue
        title = sec.select_one('.sec-head h3').get_text(' ', strip=True)
        topic = title
        for el in sec.find_all(['h4', 'details']):
            if el.name == 'h4': topic = el.get_text(' ', strip=True); continue
            if 'q' not in el.get('class', []): continue
            sm = el.find('summary'); body = el.find('div', class_='body') or el.find('div')
            label = sm.select_one('.qid'); lab = label.get_text(strip=True) if label else ''
            if label: label.extract()
            k = sm.select_one('.k'); kt = k.get_text(' ', strip=True) if k else ''
            if k: k.extract()
            for x in sm.select('.ctop'): x.extract()
            for x in sm.select('.t'): x.unwrap()
            q = sm.decode_contents().strip()
            if lab: q = '<span class="qn">%s</span> %s' % (html.escape(lab), q)
            out.append(dict(topic=el.get('data-topic') or topic, q=q, ans=body.decode_contents().strip() if body else '', **md))
    if not out: raise SystemExit('%%import %s %s matched nothing' % (book, pat))
    return out

def parse(path, unit, src):
    """→ list of question dicts (unit, topic, q, c, o, a, e, ans, img, meta)."""
    qs, topic, cur, sl = [], 'General', None, None
    lines = open(path, encoding='utf8').read().split('\n')
    def flush():
        nonlocal cur
        if cur:
            close_apre()
            if cur['code']: cur['c'] = '\n'.join(cur['code'])
            qs.append(cur)
        cur = None
    def close_apre():
        if cur and cur['apre']: cur['ans_parts'].append('<pre class="m">%s</pre>' % esc('\n'.join(cur['apre']))); cur['apre'] = []
        if cur and cur['tx']:
            t = tex(cur['tx']); cur['tx'] = []
            if cur['seen_ans']: cur['ans_parts'].append(t)
            else: cur['q'] += t
    for n, ln in enumerate(lines, 1):
        if ln.startswith('#! src:'):
            flush(); p = [x.strip() for x in ln[7:].split('|')]
            sl = dict(label=p[0], files=[f.strip() for f in p[1].split(';')] if len(p) > 1 and p[1] else [], note=p[2] if len(p) > 2 else '', path=os.path.basename(path)); continue
        if not ln.strip() or ln.startswith('# ') or ln == '#': continue
        if ln.startswith('=== '): flush(); unit = int(ln[4:].split()[0]); continue
        if ln.startswith('## '): flush(); topic = ln[3:].strip(); continue
        if ln.startswith('%import '):
            flush(); body, md = meta(ln[8:]); book, pat = body.split()
            for q in imported(src, book, pat, md): q.update(unit=unit, src=sl); qs.append(q)
            continue
        if ln.startswith('? '):
            flush(); text, md = meta(ln[2:])
            cur = dict(unit=unit, topic=topic, q=fmt(text.strip()), code=[], o=[], a=None, e='', ans_parts=[], apre=[], tx=[], img=[], seen_ans=False, src=sl, **md)
            continue
        if cur is None: raise SystemExit('%s:%d: line outside a question: %s' % (path, n, ln))
        if ln.startswith('$ ') or ln == '$':
            if cur['apre']: close_apre()
            cur['tx'].append(ln[2:]); continue
        if ln.startswith('    '):
            if cur['tx']: close_apre()
            (cur['apre'] if cur['seen_ans'] else cur['code']).append(ln[4:]); continue
        close_apre()
        if ln.startswith('+ '): cur['q'] += '<br>' + fmt(ln[2:]); continue
        m = re.match(r'^(\*?)([a-h])\) (.*)$', ln)
        if m and not cur['seen_ans']:
            if m.group(1): cur['a'] = len(cur['o'])
            cur['o'].append(fmt(m.group(3))); continue
        if ln.startswith('= '): cur['e'] = fmt(ln[2:]); continue
        if ln.startswith('>> '): cur['seen_ans'] = True; cur['ans_parts'].append(ln[3:]); continue
        if ln.startswith('> ') or ln == '>': cur['seen_ans'] = True; cur['ans_parts'].append('<p>%s</p>' % fmt(ln[2:])); continue
        if ln.startswith('! '): cur['img'].append(ln[2:].strip()); continue
        raise SystemExit('%s:%d: bad quiz line: %s' % (path, n, ln))
    flush()
    for q in qs:
        if 'ans_parts' in q: q['ans'] = ''.join(q.pop('ans_parts'))
        for k in ('code', 'apre', 'tx', 'seen_ans'): q.pop(k, None)
    return qs

def guess_diff(q):
    if q.get('m'):
        return 'e' if q['m'] <= 2 else 'm' if q['m'] <= 6 else 'h'
    n = len(re.sub(r'<[^>]+>', '', q['q'])) + (len(q.get('c', '')) // 2)
    if q.get('o'): return 'e' if n < 110 else 'm' if n < 260 else 'h'
    return 'e' if n < 80 else 'm' if n < 200 else 'h'

def finish(qs, pins=None):
    """Assign ids, topics index, default difficulty. Every question is kept, so counts match the sources exactly;
    a repeat of an earlier question gets its own id (hash + occurrence number), the first copy keeps the plain hash.
    pins = {new id: old id} (content/<subj>/quiz/pins.json, written by tools/pin.py) keeps saved progress across rewordings."""
    pins = pins or {}
    seen, out, topics, srcs = {}, [], [], []
    for q in qs:
        sl = q.get('src')
        if sl is None: raise SystemExit('a question in topic %r has no #! src: line above it' % q['topic'])
        if sl not in srcs: srcs.append(sl)
        i = qid(re.sub(r'<[^>]+>', ' ', q['q']), [re.sub(r'<[^>]+>', ' ', o) for o in q.get('o', [])])
        k = seen.get(i, 0); seen[i] = k + 1
        if k: i = hashlib.sha1(('%s#%d' % (i, k)).encode()).hexdigest()[:10]
        i = pins.get(i, i)
        key = (q['unit'], q['topic'], sl['label'])
        if key not in topics: topics.append(key)
        d = dict(id=i, u=q['unit'], t=topics.index(key), q=q['q'])
        if q.get('c'): d['c'] = q['c']
        if q.get('o'): d['o'] = q['o']; d['a'] = q['a']
        if q.get('e'): d['e'] = q['e']
        if q.get('ans'): d['ans'] = q['ans']
        if q.get('img'): d['img'] = q['img']
        if q.get('hp'): d['hp'] = 1
        if q.get('of'): d['of'] = 1
        d['s'] = q.get('s', '')
        if q.get('m'): d['m'] = q['m']
        if q.get('d'): d['d'] = q['d']
        else: d['d'] = guess_diff(q); d['de'] = 1
        out.append(d)
    for sl in srcs: sl['n'] = sum(1 for q in qs if q.get('src') is sl)
    return dict(topics=[[u, t, l] for u, t, l in topics], q=out), srcs

def load(subj_dir, books_dir, files):
    src = Src(books_dir); qs = []
    for f in files:
        m = re.match(r'u(\d)\.', os.path.basename(f))
        qs += parse(f, int(m.group(1)) if m else 1, src)
    return qs

def load_pins(content, sid):
    p = os.path.join(content, sid, 'quiz', 'pins.json')
    return json.load(open(p, encoding='utf8')) if os.path.exists(p) else {}

def subject_files(content, sid):
    fs = sorted(glob.glob(os.path.join(content, sid, 'quiz', '*.txt')))
    mcq = os.path.join(content, sid, 'mcq.txt')
    return ([mcq] if os.path.exists(mcq) else []) + fs

APP = '''<div id="qz" class="qz" data-key="%s" data-mode="%s"><noscript>The quiz needs JavaScript.</noscript></div>
<script type="application/json" id="qdata">%s</script>'''

def app_html(data, key, mode):
    return APP % (key, mode, json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c'))
