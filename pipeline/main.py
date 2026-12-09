"""Build the Preparator from content/ + web/ into dist/ (what Cloudflare Pages serves).

    python3 pipeline/main.py

1. the ten two-unit books are built as before into .build/books/<id>.html (dsl.py / patch.py / mfds.py / dsacode.py)
2. site.py cuts them into dist/<subj>/u1…u4.html (+ mfds/cwp.html); quiz.py and esa.py build the question pages
3. dist/index.html is the landing page; dist/assets/ is a copy of web/
"""
import sys, os, re, shutil, runpy, html, json
sys.dont_write_bytecode = True
from common import P, CONTENT, WEB, WORK
import dsl, patch, mfds, dsacode, favicon, pages as site, quiz, esa
from bs4 import BeautifulSoup

CFG = runpy.run_path(os.path.join(CONTENT, 'books.py'))
BOOKS, SUBJECTS, EXTRAS = CFG['BOOKS'], CFG['SUBJECTS'], CFG.get('EXTRAS', {})
BYID = {b['id']: b for b in BOOKS}
DIST = P('dist')

def build_book(b, out):
    src = os.path.join(CONTENT, b['src'])
    if b['kind'] == 'dsl': dsl.build(src, out)
    elif b['kind'] == 'patch': patch.patch(src, out, b['title'], **runpy.run_path(os.path.join(CONTENT, b['spec']))['BOOK'])
    elif b['kind'] == 'mfds': mfds.make(src, out)
    else: raise SystemExit('unknown kind %r for %s' % (b['kind'], b['id']))
    if b.get('code'): dsacode.inject(out, os.path.join(CONTENT, b['code']))

def write(rel, text):
    f = os.path.join(DIST, rel); os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, 'w', encoding='utf8').write(text)

def ids_in(els):
    out = set()
    for el in els:
        if el.get('id'): out.add(el['id'])
        out.update(x['id'] for x in el.find_all(id=True))
    return out

def subject_pages(S, books):
    """books: [split of the 1–2 book, split of the 3–4 book] → {page: (book, [elements], rail groups, hero html)}"""
    pages = {}
    for u in range(1, len(S['units']) + 1):
        B = next((b for b in books if ('unit', u) in b['parts']), books[min((u - 1) // 2, len(books) - 1)])
        els = list(B['parts'].get(('unit', u), []))
        by = ''
        if els and els[0].name == 'div' and 'unitbar' in els[0].get('class', []) and re.match(r'^(unit|u)%d$' % u, els[0].get('id', '')):
            ub = els.pop(0); p = ub.find('p')                      # the unit's own bar repeats the hero; keep its byline
            by = p.decode_contents() if p else ''
        extras = site.unit_extras(B, u, els)
        here = ids_in(els)
        content = []                                                   # the unit's rail links that still point into its content
        for _, links in B['rail'].get(('unit', u), []):
            for l in links:
                if re.search(r'href="#([^"]+)"', l).group(1) in here and l not in content: content.append(l)
        groups = [('Content', content)]
        if extras:
            names = [B['labels'].get(e['id']) or e.select_one('.sec-head h3').get_text(' ', strip=True) for e in extras]
            names = [e.select_one('.sec-head h3').get_text(' ', strip=True) if e.get('id') in B['spec'] and B['spec'][e['id']].get('title') else n
                     for e, n in zip(extras, names)]
            bar = BeautifulSoup('<div class="unitbar" id="extras"><h2>Extras</h2><p></p></div>', 'html.parser').div
            bar.p.string = ' · '.join(BeautifulSoup(n, 'html.parser').get_text() for n in names)
            els += [bar] + extras
            groups.append(('Extras', ['<a href="#%s">%s</a>' % (e['id'], n) for e, n in zip(extras, names)]))
        h = site.hero(B['course'], html.escape(S['units'][u - 1]), B['blurbs'].get(u, ''), 'Unit %d' % u, by)
        pages['u%d' % u] = (B, els, groups, h)
    cw = [(u, b) for u in range(1, len(S['units']) + 1) for b in books if ('cwp', u) in b['parts']]
    if cw:
        B = cw[0][1]
        els = [e for u, Bk in cw for e in Bk['parts'][('cwp', u)]]
        groups = [g for u, Bk in cw for g in Bk['rail'].get(('cwp', u), [])]
        h1, blurb, kick = S.get('cwp', ('Every class-work problem, worked', 'All four units of class-work problems with their worked solutions, in the order of the sheets. Open a problem to see its solution.', 'Class-work problems'))
        h = site.hero(B['course'], h1, blurb, kick)
        pages['cwp'] = (B, els, groups, h)
    return pages

def render_subject(S):
    books = [site.split_book(os.path.join(WORK, 'books', bid + '.html'), 1 + 2 * i, EXTRAS.get(bid)) for i, bid in enumerate(S['books'])]
    pages = subject_pages(S, books)
    where = {}
    for p, (B, els, _, _) in pages.items():
        for i in ids_in(els): where.setdefault(i, p)
    for p, (B, els, groups, h) in pages.items():
        here = ids_in(els)
        body = '\n'.join(str(e) for e in els)
        body = site.fix_links(body, here, where)
        main = h + site.tools(B['placeholder']) + body + ('<footer class="src">%s</footer>' % B['foot'] if B['foot'].strip() else '')
        side = site.rail_html(groups)
        style = '\n'.join(B['styles'])
        scripts = B['legacy_js'] + B['js'] + ['book.js']
        write('%s/%s.html' % (S['id'], p), site.page(SUBJECTS, title='%s %s · Preparator 9000' % (S['label'], 'Unit ' + p[1] if p.startswith('u') else dict((e[0], e[1]) for e in S.get('extras', ())).get(p, 'CWPs')),
              cur_s=S['id'], cur_p=p, side=side, main=main,
              pre_style=style if B['legacy'] else '', inline_style='' if B['legacy'] else style,
              scripts=scripts, bid='%s-%s' % (S['id'], p)))
    return pages

SRC_NAMES = {'PREP': 'already in the Preparator', 'MCQ': 'the official MCQs', 'PRAC': 'archived practice MCQs', 'CW': 'class work', 'NUM': 'worked numericals',
             'QA': 'the Q&A banks', 'QB': 'the question banks', 'AS': 'assignments', 'FAQ': 'the official FAQs', 'SL': 'the slides',
             'NT': 'the notes', 'SLW': 'MCQs written from the slides', 'SE': 'the self-evaluations', 'SP': 'the sample paper'}

def sources_html(srcs):
    """The quiz page's Sources list: every source file (grouped by its #! src: label) with its question count."""
    by = {}
    for sl in srcs: by.setdefault(sl['label'], []).append(sl)
    rows = []
    for lab, ss in by.items():
        fs = list(dict.fromkeys(f for sl in ss for f in sl['files']))
        notes = list(dict.fromkeys(sl['note'] for sl in ss if sl['note']))
        rows.append('<li><b>%s</b> <small>%d</small><span>%s</span>%s</li>' % (html.escape(lab), sum(sl['n'] for sl in ss),
                    '<br>'.join(html.escape(f) for f in fs), '<em>%s</em>' % html.escape('; '.join(notes)) if notes else ''))
    return ('<details class="qz-src"><summary>Sources <small>%d files</small></summary><p>Questions taken from official files (Q&amp;A, question banks, '
            'assignments, FAQs, MCQ sheets, slides and notes) are copied as given, not modified; each topic in the topic lists names its source. '
            'Answers come from the file where it has them; MCQs marked “written from the slides” were written here from the slide content.</p><ul>%s</ul></details>') % (
            sum(len(set(f for sl in ss for f in sl['files'])) for ss in by.values()), ''.join(rows))

def quiz_pages(S):
    course = site.split_book(os.path.join(WORK, 'books', S['books'][0] + '.html'), 1)['course']
    files = quiz.subject_files(CONTENT, S['id'])
    img = os.path.join(CONTENT, S['id'], 'img')
    if os.path.isdir(img): shutil.copytree(img, os.path.join(DIST, S['id'], 'img'), dirs_exist_ok=True)
    sets = [('quiz', files)]
    if any(p == 'mcq' for p, _, _ in site.nav_items(S)): sets.append(('mcq', [f for f in files if f.endswith('mcq.txt')]))
    for p, fs in sets:
        data, files_src = quiz.finish(quiz.load(S['id'], os.path.join(WORK, 'books'), fs), quiz.load_pins(CONTENT, S['id']))
        qs = data['q']; hp = sum(1 for q in qs if q.get('hp')); of = sum(1 for q in qs if q.get('of'))
        by = {}
        for q in qs: by[q['s']] = by.get(q['s'], 0) + 1
        srcs = ', '.join('%d from %s' % (n, SRC_NAMES.get(k, k or 'other')) for k, n in sorted(by.items(), key=lambda x: -x[1]))
        if p == 'quiz':
            h = site.hero(course, 'Quiz', '%d questions across %d units, %d of them high priority%s. Pick units and topics, filter by priority, difficulty and type, then practise or sit it as an exam. %s.' % (
                len(qs), len({q['u'] for q in qs}), hp, ' and %d official' % of if of else '', srcs[0].upper() + srcs[1:] if srcs else ''), S['label'])
            if S.get('quiz_note'): h = h.replace('</header>', '<p class="qz-note">%s</p></header>' % S['quiz_note'], 1)
        else:
            h = site.hero(course, 'Official MCQs', '%d MCQs from the %d official PESU Academy quizzes for Units 1–4, all solved and explained. Where an unofficial compiled answer key disagreed, the explanation says so. All high priority; your answers count in the DSA quiz too.' % (len(qs), len(data['topics'])), S['label'])
        main = h + sources_html(files_src) + quiz.app_html(data, 'prep-quiz-' + S['id'], p)
        write('%s/%s.html' % (S['id'], p), site.page(SUBJECTS, title='%s %s · Preparator 9000' % (S['label'], 'Quiz' if p == 'quiz' else 'Official MCQs'),
              cur_s=S['id'], cur_p=p, side='', main=main, scripts=['quiz.js'], bid='%s-%s' % (S['id'], p)))
        print('%s/%s: %d questions, %d hp, %d official, %s' % (S['id'], p, len(qs), hp, of, by))

def esa_page(S):
    course = site.split_book(os.path.join(WORK, 'books', S['books'][0] + '.html'), 1)['course']
    src = os.path.join(CONTENT, S['id'], 'esa.txt')
    papers = esa.parse(src) if os.path.exists(src) else []
    mock = os.path.join(CONTENT, S['id'], 'esa_mock.txt')   # hand-written mock papers (not touched by tools/esax.py), shown first
    if os.path.exists(mock): papers = esa.parse(mock) + papers
    tags = esa.load_tags(os.path.join(CONTENT, S['id'], 'esa_tags.txt'))
    body, rail, n, solved, uf = esa.render(papers, esa.load_answers(os.path.join(CONTENT, S['id'], 'esa_ans.txt')), os.path.join(CONTENT, S['id']), tags)
    h = site.hero(course, 'End-semester papers', '%d questions from %d ESA papers (a mock paper first, then past papers, newest batch last). Every question is shown in full with its unit and topic; open it for a worked solution. Click a figure to enlarge it.' % (
        n, sum(1 for p in papers if p['qs'])), S['label'])
    main = h + site.tools('Filter the papers — try a topic, an algorithm, a year…') + uf + body
    write('%s/esa.html' % S['id'], site.page(SUBJECTS, title='%s ESA PYQs · Preparator 9000' % S['label'], cur_s=S['id'], cur_p='esa',
          side=rail, main=main, scripts=['book.js'], bid='%s-esa' % S['id']))
    untagged = sum(1 for p in papers for q in p['qs'] if esa.qkey(q) not in tags[0])
    print('%s/esa: %d questions, %d solved, %d missing%s' % (S['id'], n, solved, n - solved, ', %d without a unit tag (tools/esatag.py)' % untagged if untagged else ''))

OLD = {'os12': 'os/u1', 'os34': 'os/u3', 'dsa12': 'dsa/u1', 'dsa34': 'dsa/u3', 'cn12': 'cn/u1', 'cn34': 'cn/u3',
       'dlcd12': 'dlcd/u1', 'dlcd34': 'dlcd/u3', 'mfds12': 'mfds/u1', 'mfds34': 'mfds/u3'}

def landing():
    cards = []
    for S in SUBJECTS:
        links = ''.join('<a href="%s/%s.html"><b>%s</b><span>%s</span></a>' % (S['id'], p, lab, html.escape(sm)) for p, lab, sm in site.nav_items(S))
        cards.append('<div class="lcp-subcard"><h2><span>%s</span>%s</h2><nav>%s</nav></div>' % (S['label'], html.escape(S['name']), links))
    main = ('<header class="hero home"><p class="course">PES University · B.Tech CSE · Semester 3</p><h1>Pick a subject.</h1>'
            '<p>One-line takeaways that open into detail and interactive visuals, cheatsheets, worked class-work problems and official FAQs, a quiz built from the course question banks, slides and notes, and every end-semester paper.</p>'
            '<p class="lcp-cont" hidden><a id="lcp-continue" href="#">Continue where you left off →</a></p></header>'
            '<div class="lcp-subgrid">%s</div>' % ''.join(cards))
    redirect = '<script>(function(){var M=%s,h=location.hash.slice(1);if(M[h])location.replace(M[h]+".html")})();</script>' % json.dumps(OLD)
    write('index.html', site.page(SUBJECTS, title=site.SITE_TITLE, cur_s='', cur_p='home', side=None, main=main, root='', head_scripts=redirect))

def build():
    if os.path.isdir(DIST): shutil.rmtree(DIST)
    shutil.copytree(WEB, os.path.join(DIST, 'assets'), ignore=shutil.ignore_patterns('favicon'))
    lp, _, svg, _ = favicon.favicon()
    open(os.path.join(DIST, 'favicon.png'), 'wb').write(lp); write('favicon.svg', svg)
    bdir = os.path.join(WORK, 'books'); os.makedirs(bdir, exist_ok=True)
    for b in BOOKS: build_book(b, os.path.join(bdir, b['id'] + '.html'))
    for S in SUBJECTS:
        render_subject(S)
        quiz_pages(S)
        if S.get('esa', True): esa_page(S)
    landing()

if __name__ == '__main__':
    build()
