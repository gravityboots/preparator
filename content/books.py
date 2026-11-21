"""Every book in the Preparator, in tab order. This is the only place the book list lives.

id      output name (dist/books/<id>.html) and quiz-progress key in localStorage — don't rename casually
kind    dsl   → content/<src> (line DSL) compiled by pipeline/dsl.py
        patch → content/<src> (an earlier hand-made book) rewritten by pipeline/patch.py with the spec in content/<spec>
        mfds  → content/<src> with class-work placeholders expanded by pipeline/mfds.py, then dsl.py
code    optional DSA "Codes & algorithms" source injected after the build (pipeline/dsacode.py)
"""
BOOKS = [
    dict(id='os12',   subject='OS',   units='Units 1–2', kind='patch', src='os/u12.legacy.html',  spec='os/u12.py',  title='OS Prep Book Units 1–2'),
    dict(id='os34',   subject='OS',   units='Units 3–4', kind='dsl',   src='os/u34.txt'),
    dict(id='dsa12',  subject='DSA',  units='Units 1–2', kind='patch', src='dsa/u12.legacy.html', spec='dsa/u12.py', title='DSA Prep Book Units 1–2', code='dsa/code12.txt'),
    dict(id='dsa34',  subject='DSA',  units='Units 3–4', kind='dsl',   src='dsa/u34.txt', code='dsa/code34.txt'),
    dict(id='cn12',   subject='CN',   units='Units 1–2', kind='patch', src='cn/u12.legacy.html',  spec='cn/u12.py',  title='CN Prep Book Units 1–2'),
    dict(id='cn34',   subject='CN',   units='Units 3–4', kind='dsl',   src='cn/u34.txt'),
    dict(id='dlcd12', subject='DLCD', units='Units 1–2', kind='dsl',   src='dlcd/u12.txt'),
    dict(id='dlcd34', subject='DLCD', units='Units 3–4', kind='dsl',   src='dlcd/u34.txt'),
    dict(id='mfds12', subject='MFDS', units='Units 1–2', kind='mfds',  src='mfds/u12.txt'),
    dict(id='mfds34', subject='MFDS', units='Units 3–4', kind='mfds',  src='mfds/u34.txt'),
]

# The site: one dropdown per subject → Unit 1–4, extras, Quiz, ESA PYQs. Unit names show in the dropdown and page heroes.
# extras: (page id, label, short description) shown after the units.
SUBJECTS = [
    dict(id='os', label='OS', name='Operating Systems', books=('os12', 'os34'),
         units=('Introduction and process management', 'IPC, threads and concurrency', 'Memory management', 'File, storage management and security')),
    dict(id='dsa', label='DSA', name='Data Structures and Applications', books=('dsa12', 'dsa34'),
         units=('Linked lists and stacks', 'Queues and trees', 'Applications of trees, intro to graphs', 'Graphs, suffix trees and hashing'),
         extras=(('mcq', 'Main MCQs', 'the given MCQ sheets'),)),
    dict(id='cn', label='CN', name='Computer Networks', books=('cn12', 'cn34'),
         units=('The Internet and the application layer', 'Application layer, UDP and TCP', 'TCP, network layer and IP', 'Network control plane, link layer and WLAN')),
    dict(id='dlcd', label='DLCD', name='Digital Logic and Computer Design', books=('dlcd12', 'dlcd34'),
         units=('Combinational and sequential logic design', 'Finite state machines and building blocks', 'Architecture: the MIPS ISA', 'Microarchitecture')),
    dict(id='mfds', label='MFDS', name='Mathematical Foundation for AI and Data Science', books=('mfds12', 'mfds34'),
         units=('Linear systems and vector spaces', 'Orthogonality and matrix decompositions', 'Probability and statistical modelling', 'Hypothesis testing and regression'),
         extras=(('cwp', 'CWPs', 'class-work problems'),)),
]
