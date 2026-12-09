"""Code & algorithms sections for the DSA books.
usage: python3 pipeline/dsacode.py check content/dsa/code12.txt      (compile + run every group; needs gcc)
       python3 pipeline/dsacode.py inject <book.html> content/dsa/code12.txt   (done by pipeline/main.py)

Format (content/dsa/code12.txt, code34.txt):
  === id | title | tag | rail label          section (id uN-code, inserted after uN-sheet)
  > lead                                     section lead
  ### Group · course files                   group heading
  @ Op title | course file | one-liner | id  card (id: short slug, the card is #op-<id>; walkthroughs point at it)
  1. step text                               numbered algorithm step (plain English, the code's own variable names)
  ! remember                                 key detail worth memorising (shown under the steps)
  - note                                     plain bullet (structure cards, background)
  ```c … ```                                 code; a line ending in  //@2  or  //@2,4  or  //@2-4  belongs to those steps
  ```hide / ```test                          per group: hidden deps / a main() (compiled with ASan by `check`)
  ~ name | Title | one-liner                 the group's walkthrough (web/widgets/dsv.js), a green-bordered card after its cards
"""
import re, sys, os, subprocess, tempfile, html
from bs4 import BeautifulSoup
from dsl import fmt, esc

HDR = '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n'
MARK = re.compile(r'\s*//@([\d,\- ]+)\s*$')

def parse(src):
    L = open(src, encoding='utf8').read().split('\n')
    secs = []; i = 0; ids = set()
    while i < len(L):
        ln = L[i]; i += 1
        if not ln.strip() or ln.startswith('#!'): continue
        if ln.startswith('=== '):
            p = [x.strip() for x in ln[4:].split('|')]
            secs.append({'id': p[0], 'title': p[1], 'tag': p[2], 'rail': p[3], 'lead': '', 'groups': []}); continue
        S = secs[-1]
        if ln.startswith('> '):
            if S['groups']: S['groups'][-1]['note'] = ln[2:]      # a note under a group heading ([text](#id) links allowed)
            else: S['lead'] = ln[2:]
            continue
        if ln.startswith('### '):
            S['groups'].append({'h': ln[4:], 'cards': [], 'hide': [], 'test': None, 'viz': [], 'note': ''}); continue
        G = S['groups'][-1]
        if ln.startswith('~ '):
            G['viz'].append([x.strip() for x in ln[2:].split('|')]); continue
        if ln.startswith('@ '):
            p = [x.strip() for x in ln[2:].split('|')]
            cid = p[3] if len(p) > 3 else re.sub(r'[^a-z0-9]+', '-', (G['h'].split('·')[0] + ' ' + p[0]).lower()).strip('-')
            if cid in ids: raise SystemExit('duplicate card id ' + cid)
            ids.add(cid)
            G['cards'].append({'t': p[0], 'f': p[1], 'o': p[2], 'id': cid, 'b': [], 'st': [], 'rem': [], 'code': []}); continue
        K = G['cards'][-1]
        m = re.match(r'^(\d+)\. (.*)$', ln)
        if m:
            if int(m.group(1)) != len(K['st']) + 1: raise SystemExit('%s: step %s out of order in %s' % (src, m.group(1), K['t']))
            K['st'].append(m.group(2)); continue
        if ln.startswith('! '): K['rem'].append(ln[2:]); continue
        if ln.startswith('- '): K['b'].append(ln[2:]); continue
        if ln.startswith('```'):
            kind = ln[3:].strip(); code = []
            while not L[i].startswith('```'): code.append(L[i]); i += 1
            i += 1; c = '\n'.join(code)
            if kind == 'c': K['code'].append(c)
            elif kind == 'hide': G['hide'].append(c)
            elif kind == 'test': G['test'] = c
            else: raise SystemExit('bad fence ' + kind)
            continue
        raise SystemExit('bad line %d: %s' % (i, ln))
    return secs

def steps_of(spec):
    out = []
    for part in spec.replace(' ', '').split(','):
        if not part: continue
        if '-' in part:
            a, b = part.split('-'); out += range(int(a), int(b) + 1)
        else: out.append(int(part))
    return out

def check(src):
    bad = 0
    for S in parse(src):
        for G in S['groups']:
            for K in G['cards']:   # every marker must name an existing step, every step should own a line (unless there is no code)
                used = set()
                for c in K['code']:
                    for ln in c.split('\n'):
                        m = MARK.search(ln)
                        if m: used.update(steps_of(m.group(1)))
                n = len(K['st'])
                if any(s < 1 or s > n for s in used): bad += 1; print('BAD MARK', K['id'], sorted(used), 'steps', n)
                if K['code'] and n and len(used) < n: print('   note: %s steps without code lines: %s' % (K['id'], sorted(set(range(1, n + 1)) - used)))
            if not any(K['code'] for K in G['cards']): continue
            body = HDR + '\n'.join(G['hide']) + '\n' + '\n'.join(c for k in G['cards'] for c in k['code']) + '\n' + (G['test'] or '')
            d = tempfile.mkdtemp(); f = os.path.join(d, 'g.c')
            open(f, 'w').write(body)
            flags = ['gcc', '-std=gnu11', '-Wall', '-Wno-unused-function', '-fsanitize=address,undefined', f, '-o', f[:-2]] if G['test'] else ['gcc', '-std=gnu11', '-Wall', '-c', f, '-o', f[:-2] + '.o']
            r = subprocess.run(flags, capture_output=True, text=True)
            out = ''
            if r.returncode == 0 and G['test']:
                rr = subprocess.run([f[:-2]], capture_output=True, text=True, timeout=10, env=dict(os.environ, ASAN_OPTIONS='detect_leaks=0'))
                out = (rr.stdout + rr.stderr).strip().replace('\n', ' | ')
                if rr.returncode: bad += 1; out = 'RUNTIME FAIL ' + out
            warn = r.stderr.strip()
            if r.returncode: bad += 1
            print('%-4s %s :: %s' % ('OK' if r.returncode == 0 else 'FAIL', G['h'][:60], out[:400]))
            if warn: print('   ' + warn[:1500].replace('\n', '\n   '))
    print('failures', bad)

def hl(c):
    c = esc(c)
    return re.sub(r'(//[^\n]*|/\*.*?\*/)', r'<span class="c">\1</span>', c, flags=re.S)

def code_html(c):
    """one <span class="cl" data-s="2 4"> per line; markers stripped, comments greyed (a /* */ comment never spans lines here)"""
    o = []
    for ln in c.split('\n'):
        m = MARK.search(ln); s = ''
        if m: s = ' '.join(map(str, steps_of(m.group(1)))); ln = ln[:m.start()]
        o.append('<span class="cl"%s>%s</span>' % (' data-s="%s"' % s if s else '', hl(ln) or ' '))
    return '<pre class="m al-code">%s</pre>' % ''.join(o)

def card(k):
    notes = '<ul class="al-n">' + ''.join('<li>%s</li>' % fmt(b) for b in k['b']) + '</ul>' if k['b'] else ''
    rem = '<div class="al-rem"><b>Remember</b><ul>' + ''.join('<li>%s</li>' % fmt(b) for b in k['rem']) + '</ul></div>' if k['rem'] else ''
    code = ''.join(code_html(c) for c in k['code'])
    if k['st']:
        ol = '<ol class="al-steps">' + ''.join('<li data-s="%d"><span>%s</span></li>' % (i + 1, fmt(s)) for i, s in enumerate(k['st'])) + '</ol>'
        bar = ('<div class="al-bar"><button type="button" class="al-p" aria-label="Previous step">◀</button>'
               '<span class="al-now" aria-live="polite"></span><button type="button" class="al-x" aria-label="Next step">▶</button></div>')
        left = '<div class="al-s">%s%s%s</div>' % (ol, rem, notes)
        right = '<div class="al-c">%s%s</div>' % (bar, code) if code else '<div class="al-c al-only">%s<p class="al-nocode">No course code for this one: learn the steps.</p></div>' % bar
        body = '<div class="tkb alg%s">%s%s</div>' % ('' if code else ' nocode', left, right)
    else:
        body = '<div class="tkb alg plain"><div class="al-s">%s%s</div><div class="al-c">%s</div></div>' % (notes, rem, code)
    return ('<details class="card tk op" id="op-%s"><summary><h5>%s</h5><span class="when">%s</span>%s<span class="one">%s</span></summary>%s</details>'
            % (k['id'], fmt(k['t']), fmt(k['f']), '<span class="vz">%d steps</span>' % len(k['st']) if k['st'] else '', fmt(k['o']), body))

def render(S):
    o = ['<section id="%s" class="codesec"><div class="sec-head"><h3>%s</h3><span class="tag">%s</span></div>' % (S['id'], fmt(S['title']), fmt(S['tag']))]
    if S['lead']: o.append('<p class="lead">%s</p>' % fmt(S['lead']))
    gs = [G for G in S['groups'] if G['cards']]
    n = sum(len(G['cards']) for G in S['groups']); nv = sum(len(G['viz']) for G in S['groups'])
    o.append('<p class="note">%d operations in %d groups, %d walkthroughs. Open a card and step through it with ◀ ▶ (or the arrow keys, or click a step or a code line): the lines of that step light up. '
             'Each group ends with a green walkthrough that runs the same code on an example you can change. The search box above filters these too.</p>' % (n, len(gs), nv))
    for G in S['groups']:
        o.append('<h4 class="sub">%s</h4>' % fmt(G['h']))
        if G['note']: o.append('<p class="note">%s</p>' % re.sub(r'\[([^\]]+)\]\((#[\w-]+)\)', r'<a href="\2">\1</a>', fmt(G['note'])))
        if not G['cards']: continue
        o.append('<div class="cards code">')
        for k in G['cards']: o.append(card(k))
        o.append('</div>')
        for v in G['viz']:
            o.append('<details class="card tk vbig dsv-card"><summary><h5>%s</h5><span class="vz">walkthrough</span><span class="one">%s</span></summary>'
                     '<div class="tkb"><div class="viz wide" data-v="dsv" data-a="%s" id="v-dsv-%s"></div></div></details>'
                     % (fmt(v[1]), fmt(v[2]), html.escape(v[0], quote=True), re.sub(r'[^a-z0-9]+', '-', v[0].lower())))
    o.append('</section>')
    return '\n'.join(o)

def inject(book, src):
    s = BeautifulSoup(open(book, encoding='utf8').read(), 'html.parser')
    for old in s.select('section.codesec'): old.decompose()
    for a in s.select('.rail a.codelink'): a.decompose()
    for S in parse(src):
        unit = S['id'].split('-')[0]
        sheet = s.find('section', id=unit + '-sheet')
        # strip code from the cheatsheet
        for el in sheet.find_all(['pre']): el.decompose()
        for el in sheet.select('p.file'): el.decompose()
        sheet.find('h3').string = 'Cheatsheet'
        tag = sheet.select_one('.sec-head .tag')
        if tag: tag.string = 'quick facts'
        lead = sheet.select_one('p.lead')
        if lead and 'code' in lead.get_text():
            lead.string = re.sub(r',? then the Unit \d code.*$', '.', lead.get_text()).replace('..', '.')
        new = BeautifulSoup(render(S), 'html.parser')
        sheet.insert_after(new)
        link = s.select_one('.rail a[href="#%s-sheet"]' % unit)
        link.string = 'Cheatsheet'
        na = s.new_tag('a', href='#' + S['id']); na['class'] = 'codelink'; na.string = S['rail']
        link.insert_after(na)
    st = s.find('style')
    st.string = re.sub(r'\n\.cards\.code\{.*\Z', '', st.string or '', flags=re.S) + '\n.cards.code{grid-template-columns:minmax(0,1fr)}\n'
    # the stepper (algo.js) and the walkthroughs (dsv.js) load after the book's widget scripts
    last = s.find_all('script', src=re.compile(r'widgets/'))[-1]
    for name in ('dsv.js', 'dsw12.js', 'dsw34.js', 'algo.js'):   # dsw34 reuses dsw12's helpers (BST sims)
        if not s.find('script', src=re.compile(name)):
            t = s.new_tag('script', src=last['src'].rsplit('/', 1)[0] + '/' + name); last.insert_after(t); last = t
    open(book, 'w', encoding='utf8').write(str(s))
    print(book, 'ops', len(s.select('details.op')), 'walkthroughs', len(s.select('.dsv-card')), 'pre left in sheets', sum(len(x.find_all('pre')) for x in s.select('section[id$=-sheet]')))

if __name__ == '__main__':
    if sys.argv[1] == 'check': check(sys.argv[2])
    else: inject(sys.argv[2], sys.argv[3])
