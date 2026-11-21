"""Turn the built two-unit books into the site's pages and render the page shell.

Each book in .build/books/<id>.html is cut by its unit bars:
  start / unitN / uN / practice  → unit pages (start = "both units", shown on both unit pages of the book)
  cwN                            → the subject's CWP page (MFDS)
  quiz* / qN*                    → dropped here (their questions live in content/<subj>/quiz/ and the quiz pages)
"""
import re, os, html, json
from bs4 import BeautifulSoup
import common as C
from common import FONTS

SITE_TITLE = 'The Low Cholesterol Preparator 9000™'

# ---------------------------------------------------------------- shell

def nav_items(S):
    """Dropdown entries for a subject: (page id, label, small text)."""
    it = [('u%d' % (i + 1), 'Unit %d' % (i + 1), n) for i, n in enumerate(S['units'])]
    it += [(e[0], e[1], e[2]) for e in S.get('extras', ())]
    it += [('quiz', 'Quiz', 'practice by unit and topic'), ('esa', 'ESA PYQs', 'end-semester papers')]
    return it

def bar(subjects, cur_s, cur_p, root):
    btns, menus = [], []
    for S in subjects:
        on = ' aria-current="true"' if S['id'] == cur_s else ''
        btns.append('<button type="button" class="lcp-s" data-s="%s" aria-expanded="false" aria-controls="lcp-dd"%s>%s</button>' % (S['id'], on, S['label']))
        links = ''.join('<a href="%s%s/%s.html"%s><b>%s</b><span>%s</span></a>' % (
            root, S['id'], p, ' aria-current="page"' if (S['id'], p) == (cur_s, cur_p) else '', lab, html.escape(sm))
            for p, lab, sm in nav_items(S))
        menus.append('<div class="lcp-menu" data-s="%s" aria-label="%s"><p class="lcp-mh">%s</p><div class="lcp-mi">%s</div></div>' % (S['id'], S['label'], html.escape(S['name']), links))
    return ('<header class="lcp-bar" id="lcp-bar"><div class="lcp-row"><a class="lcp-brand" href="%sindex.html">The Low Cholesterol Preparator 9000<sup>™</sup></a>'
            '<nav class="lcp-subj" aria-label="Subjects">%s</nav></div><div class="lcp-dd" id="lcp-dd"><div class="lcp-ddi">%s</div></div></header>'
            % (root, ''.join(btns), ''.join(menus)))

CREDIT = '<p class="lcp-credit">bowl icon by Ameya SK · Noun Project</p>'

def page(subjects, *, title, cur_s, cur_p, body_attrs='', side, main, pre_style='', inline_style='', scripts=(), head_scripts='', root='../', bid=''):
    """Full HTML page. scripts: asset paths under assets/ or literal <script> tags. pre_style: CSS before vcore.css
    (an original book's own stylesheet), inline_style: CSS after it (per-book DSL CSS); theme.css always comes last."""
    A = root + 'assets/'
    css = '<link rel="stylesheet" href="%sbase.css">' % A
    if pre_style: css += '<style>%s</style>' % pre_style
    css += '<link rel="stylesheet" href="%svcore.css">' % A
    if inline_style: css += '<style>%s</style>' % inline_style
    css += '<link rel="stylesheet" href="%stheme.css">' % A
    js = ''.join(s if s.startswith('<script') else '<script src="%s%s"></script>' % (A, s) for s in scripts)
    js += '<script src="%sshell.js"></script>' % A
    side_html = ('<aside class="lcp-side"><details class="lcp-toc" open><summary>Contents</summary><div class="rail">%s</div></details>%s</aside>' % (side, CREDIT)) if side is not None else ''
    return ('<!DOCTYPE html>\n<html lang="en" data-theme="dark">\n<head>\n<meta name="color-scheme" content="dark">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<title>%s</title>\n<link rel="icon" type="image/png" sizes="64x64" href="%sfavicon.png"><link rel="icon" type="image/svg+xml" href="%sfavicon.svg">\n'
            '%s\n%s\n%s</head>\n<body class="lcp%s" data-book="%s" data-page="%s/%s"%s>\n%s\n'
            '<div class="lcp-wrap">%s<main class="lcp-main" tabindex="-1">\n%s\n</main></div>\n%s\n</body>\n</html>\n') % (
        html.escape(title), root, root, FONTS, css, head_scripts, '' if side is not None else ' lcp-noside', bid, cur_s, cur_p, body_attrs,
        bar(subjects, cur_s, cur_p, root), side_html, main, js)

def tools(placeholder):
    return ('<div class="tools"><input id="find" type="search" placeholder="%s" aria-label="Filter this page">'
            '<button class="btn" id="openAll" type="button">Open all</button><button class="btn" id="closeAll" type="button">Close all</button>'
            '<span class="count" id="count"></span></div>' % html.escape(placeholder, quote=True))

def hero(course, h1, p, kicker='', by=''):
    return '<header class="hero"><p class="course">%s</p>%s<h1>%s</h1>%s%s</header>' % (
        course, '<p class="kick">%s</p>' % kicker if kicker else '', h1, '<p>%s</p>' % p if p else '', '<p class="by">%s</p>' % by if by else '')

# ---------------------------------------------------------------- splitting books

def bucket_of(bar_id, first_unit):
    if bar_id == 'start': return ('both', None)
    m = re.match(r'^(?:unit|u)(\d)$', bar_id)
    if m: return ('unit', int(m.group(1)))
    m = re.match(r'^cw(\d)$', bar_id)
    if m: return ('cwp', int(m.group(1)))
    if bar_id == 'practice': return ('unit', first_unit)
    if bar_id.startswith('quiz'): return ('quiz', None)
    raise SystemExit('unknown unit bar #%s' % bar_id)

LEGACY_CUT = ('// ---------- quiz ----------', '// ---------- filter, open/close ----------')

def legacy_scripts(soup):
    """Inline scripts of an original hand-made book that drive its calculators, minus its quiz data, quiz and filter code."""
    out = []
    for sc in soup.find_all('script'):
        if sc.get('src'): continue
        t = sc.get_text()
        if not t.strip() or 'scrollIntoView' in t or re.match(r'\s*var QUIZ\s*=', t) or re.match(r'\s*(//[^\n]*\n)?\s*var QB\s*=', t): continue
        if "getElementById('revealAll')" in t and 'SECS' in t: continue          # dsa12: quiz engine only
        cut = min([t.index(m) for m in LEGACY_CUT if m in t] or [None]) if any(m in t for m in LEGACY_CUT) else None
        if cut is not None: t = t[:cut] + '})();\n'
        out.append('<script>%s</script>' % t)
    return out

def split_book(path, first_unit):
    """→ dict: course, placeholder, foot, styles(list of css text), legacy(bool), js(list), parts{key:[html…]}, rail{key:[(group,[links])]}, split{unit:blurb}"""
    s = BeautifulSoup(open(path, encoding='utf8').read(), 'html.parser')
    main = s.find('main')
    legacy = s.find('script', src=re.compile(r'book\.js')) is None
    styles = [st.get_text() for st in s.find_all('style')]
    js = [os.path.relpath(x['src'], '../assets') if x['src'].startswith('../assets/') else x['src'] for x in s.find_all('script', src=True)]
    js = [j for j in js if j != 'book.js']
    blurbs = {}
    for d in s.select('.split > div'):
        b = d.find('b'); m = re.match(r'Unit (\d)', b.get_text(strip=True)) if b else None
        if m: blurbs[int(m.group(1))] = d.find('span').decode_contents()
    parts, place, cur = {}, {}, ('both', None)
    for el in main.find_all(recursive=False):
        if el.name == 'div' and 'unitbar' in el.get('class', []):
            cur = bucket_of(el['id'], first_unit); parts.setdefault(cur, []).append(el); continue
        if el.name in ('header', 'footer') or (el.name == 'div' and 'tools' in el.get('class', [])): continue
        key = cur
        if cur[0] == 'unit' and el.get('id'):
            m = re.search(r'(?:^|-)u(\d)(?:-|$)', el['id'])
            if m: key = ('unit', int(m.group(1)))
        parts.setdefault(key, []).append(el)
        if el.get('id'): place[el['id']] = key
    # rail: groups and links, each link assigned to the bucket of its target section
    rail = {}
    for g in s.select('.rail .grp'):
        name = g.find('h2').get_text(' ', strip=True)
        for a in g.find_all('a'):
            tid = a['href'][1:]
            tgt = s.find(id=tid); sec = tgt if tgt is None or tgt.name == 'section' else tgt.find_parent('section')
            key = place.get(sec['id']) if sec is not None and sec.get('id') else None
            if key is None: continue
            for sp in a.select('.sc'): sp.decompose()
            lst = rail.setdefault(key, [])
            if not lst or lst[-1][0] != name: lst.append((name, []))
            lst[-1][1].append('<a href="#%s">%s</a>' % (tid, a.decode_contents().strip()))
    hero_ = s.select_one('.hero')
    return dict(course=hero_.select_one('.course').decode_contents(), title=s.title.get_text(), legacy=legacy,
                placeholder=(s.select_one('#find') or {}).get('placeholder', 'Filter…'),
                foot=(main.find('footer', recursive=False) or s.new_tag('p')).decode_contents(),
                styles=styles, js=js, legacy_js=legacy_scripts(s) if legacy else [], parts=parts, rail=rail, blurbs=blurbs)

def rail_html(groups, rename=None):
    out = []
    for name, links in groups:
        if rename: name = rename(name)
        out.append('<div class="grp"><h2>%s</h2><nav>%s</nav></div>' % (html.escape(name), ''.join(links)))
    return ''.join(out)

def fix_links(htm, here_ids, where):
    """href="#id" pointing at a section on another page of the subject → that page."""
    def rep(m):
        i = m.group(1)
        if i in here_ids or i not in where: return m.group(0)
        return 'href="%s.html#%s"' % (where[i], i)
    return re.sub(r'href="#([^"]+)"', rep, htm)
