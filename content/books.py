"""Every book in the Preparator, in tab order. This is the only place the book list lives.

id      output name (dist/books/<id>.html) and quiz-progress key in localStorage — don't rename casually
kind    dsl   → content/<src> (line DSL) compiled by pipeline/dsl.py
        patch → content/<src> (an earlier hand-made book) rewritten by pipeline/patch.py with the spec in content/<spec>
        mfds  → content/<src> with class-work placeholders expanded by pipeline/mfds.py, then dsl.py
                (MFDS, and DLCD whose CWPs come from content/dlcd/cw_uN.txt via %%CW:file:unit%%)
code    optional DSA "Codes & algorithms" source injected after the build (pipeline/dsacode.py)
"""
BOOKS = [
    dict(id='os12',   subject='OS',   units='Units 1–2', kind='patch', src='os/u12.legacy.html',  spec='os/u12.py',  title='OS Prep Book Units 1–2'),
    dict(id='os34',   subject='OS',   units='Units 3–4', kind='dsl',   src='os/u34.txt'),
    dict(id='dsa12',  subject='DSA',  units='Units 1–2', kind='patch', src='dsa/u12.legacy.html', spec='dsa/u12.py', title='DSA Prep Book Units 1–2', code='dsa/code12.txt'),
    dict(id='dsa34',  subject='DSA',  units='Units 3–4', kind='dsl',   src='dsa/u34.txt', code='dsa/code34.txt'),
    dict(id='cn12',   subject='CN',   units='Units 1–2', kind='patch', src='cn/u12.legacy.html',  spec='cn/u12.py',  title='CN Prep Book Units 1–2'),
    dict(id='cn34',   subject='CN',   units='Units 3–4', kind='dsl',   src='cn/u34.txt'),
    dict(id='dlcd12', subject='DLCD', units='Units 1–2', kind='mfds',  src='dlcd/u12.txt'),
    dict(id='dlcd34', subject='DLCD', units='Units 3–4', kind='mfds',  src='dlcd/u34.txt'),
    dict(id='mfds12', subject='MFDS', units='Units 1–2', kind='mfds',  src='mfds/u12.txt'),
    dict(id='mfds34', subject='MFDS', units='Units 3–4', kind='mfds',  src='mfds/u34.txt'),
    dict(id='cie12',  subject='CIE',  units='Units 1–2', kind='dsl',   src='cie/u12.txt'),
    dict(id='cie34',  subject='CIE',  units='Units 3–4', kind='dsl',   src='cie/u34.txt'),
    dict(id='cie5',   subject='CIE',  units='Unit 5',    kind='dsl',   src='cie/u5.txt'),
]

# The site: one dropdown per subject → Unit 1–4, extras, Quiz, ESA PYQs. Unit names show in the dropdown and page heroes.
# extras: (page id, label, short description) shown after the units.
SUBJECTS = [
    dict(id='os', label='OS', name='Operating Systems', books=('os12', 'os34'),
         units=('Introduction and process management', 'IPC, threads and concurrency', 'Memory management', 'File, storage management and security')),
    dict(id='dsa', label='DSA', name='Data Structures and Applications', books=('dsa12', 'dsa34'),
         units=('Linked lists and stacks', 'Queues and trees', 'Applications of trees, intro to graphs', 'Graphs, suffix trees and hashing'),
         extras=(('mcq', 'Official MCQs', 'the PESU MCQ quizzes'),)),
    dict(id='cn', label='CN', name='Computer Networks', books=('cn12', 'cn34'),
         units=('The Internet and the application layer', 'Application layer, UDP and TCP', 'TCP, network layer and IP', 'Network control plane, link layer and WLAN')),
    dict(id='dlcd', label='DLCD', name='Digital Logic and Computer Design', books=('dlcd12', 'dlcd34'),
         units=('Combinational and sequential logic design', 'FSMs, arithmetic circuits and number systems', 'Sequential blocks, memory and the MIPS ISA', 'Microarchitecture'),
         extras=(('cwp', 'CWPs', 'class-work problems'),)),
    dict(id='mfds', label='MFDS', name='Mathematical Foundation for AI and Data Science', books=('mfds12', 'mfds34'),
         units=('Linear systems and vector spaces', 'Orthogonality and matrix decompositions', 'Probability and statistical modelling', 'Hypothesis testing and regression'),
         extras=(('cwp', 'Official Questions', 'CWPs & FAQs'),), cwp=('Official questions, worked', 'Every class-work problem (CWP) and every official FAQ for Units 1–4, each with a worked solution. Each unit has its CWPs, then its FAQs; a tag on each question names its topic. Open a question to see its solution.', 'CWPs & FAQs')),
    # CIE: five units (one book per two units, the fifth on its own), no ESA papers
    dict(id='cie', label='CIE', name='Essentials of Innovation and Entrepreneurship I', books=('cie12', 'cie34', 'cie5'), esa=False,
         units=('Entrepreneurship, mindset, opportunity and ethics', 'Teams and human-centred innovation', 'Value proposition, business model and pitching', 'Finance for startups', 'AI for innovation and the action plan'),
         quiz_note='Some questions were written here from the module slides; some are from the professors\' Unit 1–2 question banks and the sample paper (official, not high priority); the high-priority ones are the course website\'s self-evaluations, all 180 (12 modules × 15; M9 and M10 share one pool, so 165 distinct). Each module\'s quiz was reloaded until 15 loads in a row showed nothing new, so the chance a question was missed is about (1/3)<sup>15</sup>, roughly 1 in 14 million per module.'),
]

# Unit pages show two groups: Content (the unit's sections) and Extras (revision sheets, formula sheets, practice
# numericals, calculators). A book's "start" sections are written once for both of its units; here each item in them
# is assigned to one unit, so every page gets only its own unit's extras (pipeline/pages.py: unit_extras).
#   key → unit       keys: 'v:name' / 'v:name:args' for a widget, 'f:title' for a formula row, '#id' for any element.
#                    An "h4 Unit N: …" subheading (last-minute sheets) assigns everything after it to unit N.
#   'title'          rename the section (the rail label follows)
#   'lead'           {unit: text} replaces the section's lead paragraph on that unit's page
#   'move'           {element id: (unit, section)} pulls an element out of the unit content into that extras section
# 'extra_ids': regex for sections inside a unit that belong in its extras (DSA/MFDS cheatsheets);
# a book's "practice" bar (CN worked numericals) also goes to extras.
EXTRAS = {
    'os12': {'calc': {'title': 'Calculators', '.calc': 1,
                      'lead': {2: "Run the Banker's safety check on your own matrices: it shows Need, the work vector and a safe sequence."}},
             'move': {'bankers': (2, 'calc')}},
    'os34': {'tools': {'v:paging': 3, 'v:eat': 3, 'v:pagerep': 3, 'v:seg': 3, 'v:alloc': 3,
                       'v:falloc': 4, 'v:disk': 4, 'v:raid': 4}},
    'cn12': {'formulas': {'f:Delay at one node': 1, 'f:Many links, one packet': 1, 'f:Queuing': 1, 'f:Throughput': 1,
                          'f:Pipe and bits': 1, 'f:Switching': 1, 'f:HTTP and caching': 1,
                          'f:P2P file distribution': 2, 'f:Transport': 2},
             'calc': {'#cDelay': 1, '#cQueue': 1, '#cUtil': 2, '#cSum': 2, '#cP2P': 2}},
    'cn34': {'formulas': {'f:TCP sending limit': 3, 'f:Slow start': 3, 'f:CUBIC': 3, 'f:Fragmentation': 3, 'f:Subnetting': 3,
                          'f:Buffer sizing': 3, 'f:Oversubscription': 3, 'f:Address and port sizes': 3,
                          'f:Bellman-Ford': 4, 'f:CRC': 4, 'f:Ethernet backoff': 4, 'f:Link-layer and IPv6 sizes': 4},
             'calc': {'v:cwnd': 3, 'v:frag': 3, 'v:subnet': 3, 'v:vlsm': 3, 'v:lpm': 3,
                      'v:dijkstra': 4, 'v:crc': 4, 'v:parity2d': 4, 'v:backoff': 4}},
    'dlcd12': {'helpers': {'v:kmap': 1, 'v:dcalc:path': 1, 'v:numsys': 2, 'v:ieee': 2, 'v:dcalc:seq': 2, 'v:dcalc:addt': 2}},
    'dlcd34': {'helpers': {'v:mips': 3, 'v:mcalc:bta': 3, 'v:mcalc:jta': 3, 'v:mcalc:ext': 3, 'v:mcalc:li': 3,
                           'v:mcalc:perf': 4, 'v:mcalc:tc1': 4, 'v:mcalc:tc2': 4}},
    'dsa12': {'extra_ids': r'^u\d-sheet$'}, 'dsa34': {'extra_ids': r'^u\d-sheet$'},
    'mfds12': {'extra_ids': r'^u\d-sheet$'}, 'mfds34': {'extra_ids': r'^u\d-sheet$'},
    'cie34': {'extra_ids': r'^u\d-sheet$'},
}
