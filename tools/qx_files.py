"""Per-file settings for tools/qx.py: (subject, path under materials/, unit, source tag, options).
options: q = question-start pattern (Q | num | qnum | prob | table), topic = topic-heading regex (group 1 = name),
mcq = False to never read A–D lines as options, no_answers, level (topic carries LEVEL n → difficulty),
start / stop = regex of the first / after-last line to read, noise = extra regexes of lines to drop."""
OSQA = 'OS/QA/UE25CS242A_Unit_%s_Merged_QA.pdf'
OSQB = 'OS/QB/UE25CS242A_Unit_%s_Merged_QB.pdf'
U1, U2, U3, U4 = '1___Introduction_and_Process_Management', '2___IPC,_Threads_and_Concurrency', '3__Memory_Management', '4___File_Management,_Storage_Management_and_Security'
LECT = r'^\s*\**\s*Lecture[s]?\s*[\d&,\s–-]*[–:-]\s*(.*)$'
CNP = 'CN/%s/UE25CS243A_Unit_%s_Merged_%s.pdf'
C1, C2, C3, C4 = ('1__Computer_Networks_and_the_Internet,_Application_Layer', '2__Application_Layer,_Transport_Layer_-_UDP,_TCP',
                  '3__Transport_Layer_-_TCP,_Network_Layer_and_Internet_Protocol', '4__Network_Layer_and_Internet_Protocol,_Link_Layer_and_WLAN')
DL = 'DLCD/%s/UE25CS251A_%s_Merged_%s.pdf'
D1, D2, D3, D4 = 'Combinational_and_Sequential_Logic_Design', 'Digital_Building_Blocks', 'Architecture', 'Microarchitecture'
MF = 'MFDS/%s/UE25MA242A_Unit_%d_Merged_%s.pdf'

FILES = [
    ('os', OSQA % U1, 1, 'QA', dict(q='Q', topic=LECT)),
    ('os', OSQA % U2, 2, 'QA', dict(q='Q', topic=LECT)),
    ('os', OSQA % U3, 3, 'QA', dict(q='Q', topic=r'^\s*Part\s+[A-Z]\s*[—–-]\s*(.*)$')),
    ('os', OSQA % U4, 4, 'QA', dict(q='Q', topic=r'^\s*(?:\d+\.​?\s*)?((?:File|Directory|Disk|RAID|Security|Protection|Access|Free|Allocation|Mass|Program|System|Network)[A-Za-z ,&-]{2,60})$')),
    ('os', OSQB % U1, 1, 'QB', dict(q='num', topic=LECT)),
    ('os', OSQB % U2, 2, 'QB', dict(q='num', topic=LECT)),
    ('os', OSQB % U3, 3, 'QB', dict(q='qnum', topic=r'^\s*(?:Lecture[s]?\s*[\d&,\s–-]*[–:-]\s*(.*)|(SECTION\s+[A-C]))$')),
    ('os', OSQB % U4, 4, 'QB', dict(q='Q', topic=r'^\s*\d+\.​?\s*([A-Z][A-Za-z ,&/()-]{2,60})\s*$')),
    ('os', 'OS/Assignments/UE25CS242A_Unit_%s_Merged_Assignments.pdf' % U1, 1, 'AS', dict(q='table', topic=r'^\s*(Part [A-Z].*)$', no_answers=True)),
    ('os', 'OS/Assignments/UE25CS242A_Unit_%s_Merged_Assignments.pdf' % U2, 2, 'AS', dict(q='table', topic=r'^\s*(Part [A-Z].*)$', no_answers=True)),
]

CHAP = r'^\s*(?:Chapter\s*\d+\s*[:.-]\s*(.*)|Topic\s*[:.-]\s*(.*)|(Section\s+[A-D]\b.*))$'
FILES += [
    ('cn', CNP % ('QA', C1, 'QA'), 1, 'QA', dict(q='Q', topic=CHAP)),
    ('cn', CNP % ('QA', C2, 'QA'), 2, 'QA', dict(q='Q', topic=CHAP)),
    ('cn', CNP % ('QA', C3, 'QA'), 3, 'QA', dict(q='Q', topic=r'^\s*(\d\s*Marks?\s*Questions.*)$', optlower=True)),
    ('cn', CNP % ('QA', C4, 'QA'), 4, 'QA', dict(q='Q', topic=r'^\s*(SECTION\s+[A-D].*)$', optlower=True, stop=r'(?i)^\s*(consolidated )?answer key\b')),
    ('cn', CNP % ('QB', C1, 'QB'), 1, 'QB', dict(q='num', topic=CHAP)),
    ('cn', CNP % ('QB', C2, 'QB'), 2, 'QB', dict(q='num', topic=CHAP)),
    ('cn', CNP % ('QB', C3, 'QB'), 3, 'QB', dict(q='unnum', topic=r'^\s*((?:Transmission|Chapter|Network|Internet|IP|Router|Generalized|SDN|Data)[A-Za-z ():,-]{3,60})$', stop=r'^\s*SECTION A')),
    ('cn', CNP % ('QB', C3, 'QB'), 3, 'QB', dict(q='Q', topic=r'^\s*(SECTION\s+[A-D]\b.*|EASY|MEDIUM|HARD)\b.*$', start=r'^\s*SECTION A', noise=[r'^\s+\d+\s+\d+M\s+(Easy|Medium|Hard)'])),
    ('cn', CNP % ('QB', C4, 'QB'), 4, 'QB', dict(q='Q', topic=r'^\s*(Section\s+[A-D]\s*[—–-].*)$')),
]

NUMHEAD = r'^\s*\d{1,2}\.\s+([A-Z][A-Za-z ()&,/-]{2,60})\s*$'
MARKHEAD = r'^\s*(\d+\s*Marks?\s*Questions?)\s*$'
FILES += [
    ('dlcd', DL % ('QA', D1, 'QA'), 1, 'QA', dict(q='Q', topic=NUMHEAD)),
    ('dlcd', DL % ('QA', D2, 'QA'), 2, 'QA', dict(q='num', topic=r'^\s*((?:MCQs? on|Part|Section)\b.*)$')),
    ('dlcd', DL % ('QA', D3, 'QA'), 3, 'QA', dict(q='Q', topic=NUMHEAD)),
    ('dlcd', DL % ('QA', D4, 'QA'), 4, 'QA', dict(q='num', topic=MARKHEAD)),
    ('dlcd', DL % ('QB', D1, 'QB'), 1, 'QB', dict(q='num', topic=r'^\s*((?:Section|Part|Topic)\b.*)$')),
    ('dlcd', DL % ('QB', D2, 'QB'), 2, 'QB', dict(q='num', topic=r'^\s*(MCQs? on .*)$')),
    ('dlcd', DL % ('QB', D3, 'QB'), 3, 'QB', dict(q='Q', topic=NUMHEAD)),
    ('dlcd', DL % ('QB', D4, 'QB'), 4, 'QB', dict(q='num', topic=MARKHEAD)),
    ('dlcd', 'DLCD/Assignments/UE25CS251A_%s_Merged_Assignments.pdf' % D1, 2, 'AS', dict(q='prob', topic=r'^\s*(Problem Statement)s?:?\s*$', start=r'^\s*Problem\s*1', mcq=False, no_answers=True)),
]

LEVEL = r'^\s*(LEVEL\s*\d.*?)\s*$'
FILES += [
    ('mfds', MF % ('QA', 1, 'QA'), 1, 'QA', dict(q='num', topic=r'^\s*(?:\d\s{2,}|Topic\s*:\s*)([A-Z][A-Za-z ,&()-]{3,60})\s*$', ans_ref='MFDS Unit 1 Q&A PDF', mcq=False, noise=[r'Comprehensive Step-by-Step'])),
    ('mfds', MF % ('QA', 2, 'QA'), 2, 'QA', dict(q='inum', topic=r'^\s*\d\s{2,}([A-Z][A-Za-z ,&()–-]{3,60})\s*$', ans_ref='MFDS Unit 2 Q&A PDF', noise=[r'Comprehensive Step-by-Step'])),
    ('mfds', MF % ('QA', 3, 'QA'), 3, 'QA', dict(q='question', topic=LEVEL, level=True, mcq=False)),
    ('mfds', MF % ('QB', 1, 'QB'), 1, 'QB', dict(q='num', topic=LEVEL, level=True)),
    ('mfds', MF % ('QB', 2, 'QB'), 2, 'QB', dict(q='inum', topic=r'^\s{0,1}\d\.\s+([A-Z][A-Za-z ,&()–-]{3,50})\s*$')),
    ('mfds', MF % ('QB', 3, 'QB'), 3, 'QB', dict(q='qnum', topic=LEVEL, level=True, mcq=False)),
] + [('mfds', MF % ('Assignments', u, 'Assignments'), u, 'AS', dict(q='qnum', topic=r'^\s*Unit\s*-\s*\d\s+(L\d+\s*[:-]?\s*.*)$', no_answers=True, mcq=False)) for u in (1, 2, 3, 4)]
