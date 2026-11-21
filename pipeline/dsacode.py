"""Code & algorithms sections for the DSA books.
usage: python3 pipeline/dsacode.py check content/dsa/code12.txt      (compile + run every group; needs gcc)
       python3 pipeline/dsacode.py inject <book.html> content/dsa/code12.txt   (done by pipeline/main.py)
"""
import re, sys, os, subprocess, tempfile, html
from bs4 import BeautifulSoup
from dsl import fmt, esc

HDR = '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n'

def parse(src):
    L = open(src, encoding='utf8').read().split('\n')
    secs = []; i = 0
    while i < len(L):
        ln = L[i]; i += 1
        if not ln.strip(): continue
        if ln.startswith('=== '):
            p = [x.strip() for x in ln[4:].split('|')]
            secs.append({'id': p[0], 'title': p[1], 'tag': p[2], 'rail': p[3], 'lead': '', 'groups': []}); continue
        S = secs[-1]
        if ln.startswith('> '): S['lead'] = ln[2:]; continue
        if ln.startswith('### '):
            S['groups'].append({'h': ln[4:], 'cards': [], 'hide': [], 'test': None}); continue
        G = S['groups'][-1]
        if ln.startswith('@ '):
            p = [x.strip() for x in ln[2:].split('|')]
            G['cards'].append({'t': p[0], 'f': p[1], 'o': p[2], 'b': [], 'code': []}); continue
        if ln.startswith('- '): G['cards'][-1]['b'].append(ln[2:]); continue
        if ln.startswith('```'):
            kind = ln[3:].strip(); code = []
            while not L[i].startswith('```'): code.append(L[i]); i += 1
            i += 1; c = '\n'.join(code)
            if kind == 'c': G['cards'][-1]['code'].append(c)
            elif kind == 'hide': G['hide'].append(c)
            elif kind == 'test': G['test'] = c
            else: raise SystemExit('bad fence ' + kind)
            continue
        raise SystemExit('bad line %d: %s' % (i, ln))
    return secs

def check(src):
    bad = 0
    for S in parse(src):
        for G in S['groups']:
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

def render(S):
    o = ['<section id="%s" class="codesec"><div class="sec-head"><h3>%s</h3><span class="tag">%s</span></div>' % (S['id'], fmt(S['title']), fmt(S['tag']))]
    if S['lead']: o.append('<p class="lead">%s</p>' % fmt(S['lead']))
    n = sum(len(G['cards']) for G in S['groups'])
    o.append('<p class="note">%d operations in %d groups. The search box above filters these too, so typing <code>delete</code> shows every delete.</p>' % (n, len(S['groups'])))
    for G in S['groups']:
        o.append('<h4 class="sub">%s</h4><div class="cards code">' % fmt(G['h']))
        for k in G['cards']:
            ul = '<ul>' + ''.join('<li>%s</li>' % fmt(b) for b in k['b']) + '</ul>'
            pre = ''.join('<pre class="m">%s</pre>' % hl(c) for c in k['code'])
            o.append('<details class="card tk op"><summary><h5>%s</h5><span class="when">%s</span><span class="one">%s</span></summary><div class="tkb hv"><div>%s</div><div>%s</div></div></details>' % (fmt(k['t']), fmt(k['f']), fmt(k['o']), ul, pre))
        o.append('</div>')
    o.append('</section>')
    return '\n'.join(o)

CSS = '''
.cards.code{grid-template-columns:minmax(0,1fr)}
details.op .tkb.hv{grid-template-columns:minmax(0,1fr);gap:4px}
details.op pre.m{font-size:12.5px;line-height:1.5;margin:0 0 10px}
details.op .tkb ul{font-size:13.5px;max-width:760px}
@media (min-width:1500px){details.op .tkb.hv{grid-template-columns:minmax(0,4fr) minmax(0,7fr);gap:16px}}
'''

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
    st.string = re.sub(r'\n\.cards\.code\{.*\Z', '', st.string or '', flags=re.S) + CSS
    open(book, 'w', encoding='utf8').write(str(s))
    print(book, 'ops', len(s.select('details.op')), 'pre left in sheets', sum(len(x.find_all('pre')) for x in s.select('section[id$=-sheet]')))

if __name__ == '__main__':
    if sys.argv[1] == 'check': check(sys.argv[2])
    else: inject(sys.argv[2], sys.argv[3])
