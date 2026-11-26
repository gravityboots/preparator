"""Turn the built two-unit books into the site's pages and render the page shell.

Each book in .build/books/<id>.html is cut by its unit bars:
  start / unitN / uN / practice  → unit pages. A unit page = Content (its unit's sections) + Extras (that unit's share of
                                   the book's "start" sections, its practice numericals and cheatsheet; see EXTRAS in books.py)
  cwN                            → the subject's CWP page (MFDS)
  quiz* / qN*                    → dropped here (their questions live in content/<subj>/quiz/ and the quiz pages)
"""
import hashlib, re, os, html, json, copy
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
    def v(name):            # asset URL with a content hash, so browsers and the CDN never pair new HTML with stale CSS/JS
        f = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'web', name)
        return '%s%s?v=%s' % (A, name, hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]) if os.path.isfile(f) else A + name
    css = '<link rel="stylesheet" href="%s">' % v('base.css')
    if pre_style: css += '<style>%s</style>' % pre_style
    css += '<link rel="stylesheet" href="%s">' % v('vcore.css')
    if inline_style: css += '<style>%s</style>' % inline_style
    css += '<link rel="stylesheet" href="%s">' % v('theme.css')
    js = ''.join(s if s.startswith('<script') else '<script src="%s"></script>' % v(s) for s in scripts)
    js += '<script src="%s"></script>' % v('shell.js')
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
    if bar_id == 'practice': return ('extra', first_unit)
    if bar_id.startswith('quiz'): return ('quiz', None)
    raise SystemExit('unknown unit bar #%s' % bar_id)

LEGACY_CUT = ('// ---------- quiz ----------', '// ---------- filter, open/close ----------')
# A unit page carries only its own unit's calculators, so the legacy wiring must skip calculators that aren't on it.
LEGACY_FIX = (
    ("function watch(ids, fn) { ids.forEach(",                                   # CN 1–2: one watch() per calculator
     "function watch(ids, fn) { if (!ids.every(function (id) { return $(id); })) return; ids.forEach("),
    ("var tab = document.getElementById('ptab');",                               # OS 1–2: scheduling calculator (Unit 1)
     "var tab = document.getElementById('ptab'); if (!tab) return;"),
)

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
        for a, b in LEGACY_FIX: t = t.replace(a, b)
        out.append('<script>%s</script>' % t)
    return out

def split_book(path, first_unit, spec=None):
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
        if cur[0] in ('unit', 'extra') and el.get('id'):
            m = re.search(r'(?:^|-)u(\d)(?:-|$)', el['id'])
            if m: key = (cur[0], int(m.group(1)))
            if key[0] == 'unit' and (spec or {}).get('extra_ids') and re.match(spec['extra_ids'], el['id']): key = ('extra', key[1])
        parts.setdefault(key, []).append(el)
        if el.get('id'): place[el['id']] = key
    # rail: groups and links, each link assigned to the bucket of its target section
    rail, labels = {}, {}
    for g in s.select('.rail .grp'):
        name = g.find('h2').get_text(' ', strip=True)
        for a in g.find_all('a'):
            tid = a['href'][1:]
            tgt = s.find(id=tid); sec = tgt if tgt is None or tgt.name == 'section' else tgt.find_parent('section')
            key = place.get(sec['id']) if sec is not None and sec.get('id') else None
            if key is None: continue
            for sp in a.select('.sc'): sp.decompose()
            labels.setdefault(tid, a.decode_contents().strip())
            lst = rail.setdefault(key, [])
            if not lst or lst[-1][0] != name: lst.append((name, []))
            lst[-1][1].append('<a href="#%s">%s</a>' % (tid, a.decode_contents().strip()))
    hero_ = s.select_one('.hero')
    return dict(course=hero_.select_one('.course').decode_contents(), title=s.title.get_text(), legacy=legacy,
                placeholder=(s.select_one('#find') or {}).get('placeholder', 'Filter…'),
                foot=(main.find('footer', recursive=False) or s.new_tag('p')).decode_contents(),
                styles=styles, js=js, legacy_js=legacy_scripts(s) if legacy else [], parts=parts, rail=rail, blurbs=blurbs,
                labels=labels, spec=spec or {})

# ---------------------------------------------------------------- extras

def item_key(el):
    if el.get('data-v'): return 'v:%s%s' % (el['data-v'], ':' + el['data-a'] if el.get('data-a') else '')
    if 'fx' in el.get('class', []):
        t = el.find(recursive=False); return 'f:' + (t.get_text(' ', strip=True) if t else '')
    if el.get('id'): return '#' + el['id']
    return '.' + el['class'][0] if el.get('class') else ''

def unit_of(key, rules):
    if key in rules: return rules[key]
    if key.startswith('v:') and key.count(':') == 2 and key.rsplit(':', 1)[0] in rules: return rules[key.rsplit(':', 1)[0]]
    if key.startswith('f:'):
        for k, u in rules.items():
            if k.startswith('f:') and key.startswith(k): return u
    return None

def keyed(el):
    """items that must be assigned a unit explicitly (a widget or a formula row)"""
    return bool(el.get('data-v')) or 'fx' in el.get('class', [])

def split_section(sec, u, rules, where):
    """copy of a shared section holding only unit u's items (None if it has none). Intro items (heading, a lead before the
    first unit item) stay; an "h4 Unit N: …" subheading assigns what follows to unit N."""
    out = copy.copy(sec); kids = [c for c in out.find_all(recursive=False)]
    cur, mine = None, 0
    for c in kids:
        if 'sec-head' in c.get('class', []): continue
        m = re.match(r'Unit (\d)\b', c.get_text(' ', strip=True)) if c.name == 'h4' else None
        k = item_key(c); v = unit_of(k, rules)
        if m: cur = int(m.group(1)); v = cur
        elif v is None and any(unit_of(item_key(g), rules) is not None for g in c.find_all(recursive=False)):
            for g in c.find_all(recursive=False):                    # a container of assigned items (CN 1–2 calculators)
                gv = unit_of(item_key(g), rules)
                if gv is None and keyed(g): raise SystemExit('extras: no unit for %s in #%s (%s)' % (item_key(g), sec.get('id'), where))
                if gv not in (None, u): g.decompose()
                elif gv == u: mine += 1
            if not c.find_all(recursive=False): c.decompose()
            continue
        elif v is None and keyed(c): raise SystemExit('extras: no unit for %s in #%s (%s)' % (k, sec.get('id'), where))
        elif v is not None: cur = v
        else: v = cur                                                  # follows the last unit item (None: intro, kept)
        if v is None: continue
        if v != u: c.decompose()
        else: mine += 1
    return out if mine else None

def unit_extras(B, u, content):
    """→ list of extras sections for unit u (copies; elements named in spec['move'] are pulled out of `content`)"""
    spec, out = B['spec'], []
    for sec in B['parts'].get(('both', None), []):
        if sec.name != 'section': continue
        rules = spec.get(sec.get('id'), {})
        part = split_section(sec, u, {k: v for k, v in rules.items() if k not in ('title', 'lead')}, '%s unit %d' % (B['title'], u))
        moved = [(i, t) for i, (mu, t) in spec.get('move', {}).items() if mu == u and t == sec.get('id')]
        if part is None and moved: part = copy.copy(sec); [c.decompose() for c in part.find_all(recursive=False) if 'sec-head' not in c.get('class', [])]
        if part is None: continue
        for i, _ in moved:
            el = next((x for e in content for x in ([e] if e.get('id') == i else e.find_all(id=i))), None)
            if el is None: raise SystemExit('extras: #%s not found in unit %d' % (i, u))
            part.append(el.extract())
        if rules.get('title'): part.select_one('.sec-head h3').string = rules['title']
        if u in rules.get('lead', {}):
            lead = part.find('p', class_='lead', recursive=False)
            if lead is None: lead = BeautifulSoup('<p class="lead"></p>', 'html.parser').p; part.select_one('.sec-head').insert_after(lead)
            lead.string = rules['lead'][u]
        tag = part.select_one('.sec-head .tag')
        if tag and tag.string and 'both units' in tag.string: tag.string = tag.string.replace('both units', 'Unit %d' % u)
        out.append(part)
    out += B['parts'].get(('extra', u), [])
    order = lambda e: 0 if e.get('id') == 'facts' else 1 if e.get('id') in ('formulas',) or (e.get('id') or '').endswith('-sheet') else 2 if (e.get('id') or '').startswith('n-') else 3
    return sorted([e for e in out if not (e.name == 'div' and 'unitbar' in e.get('class', []))], key=order)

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
