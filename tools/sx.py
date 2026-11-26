"""Questions printed in the course slides → content/<subj>/quiz/uN.sl.txt (transcribed, not modified).

    .build/venv/bin/python tools/sx.py dsa|dlcd [--dry]      (needs pymupdf / python-pptx)

DSA: the merged slides carry "Quiz N: topic" slides, each shown twice; on the second copy the correct option is
coloured (orange), which gives the key. DLCD: the MCQ slides of the 2026 decks (materials/DLCD/Extras/…/*.pptx), keyed by
"Correct Answer X" on the slide or by the deck's "Answer Key" slide. Other subjects' slide/notes questions are few and were transcribed by hand
into uN.sl.txt / uN.nt.txt (see their #! src: headers).
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DSA = 'materials/DSA/Slides/UE25CS252A_Unit_%d__%s_Merged_Slides.pdf'
DSAU = {1: 'Linked_List_and_Stacks', 2: 'Queues_and_Trees', 3: 'Application_of_Trees_and_Introduction_to_Graphs'}
NOISE = re.compile(r'^\s*©\s*20\d\d\s*$|^\s*\d+\s*/\s*\d+\s*$|B\.TECH »|© Confidential|^\s*AND POINTERS »|» CLASS \d|^\s*\d+\s*$|DEPARTMENT OF COMPUTER SCIENCE|^\s*UE25CS252A|DATA STRUCTURES AND ITS APPLICATIONS|^\s*[A-Z ,&-]+» ')
OPT = re.compile(r'^\s*\(?([a-dA-D])[).]\s*(.*)$')
# slides whose answer copy has no highlighted option: (start of question, key, explanation), worked out here
KEYS = [('temp->next_ = p->next_; temp->prev_ = p; p->next_ = temp;', 'a', 'The node after temp must point back to temp; written in this order it is temp->next_->prev_ = temp (the same node as the old p->next_).'),
        ('Which statement best describes deque in a priority queue implemented using an', 'a', 'In an unordered list the highest-priority element can be anywhere, so every deque scans all n elements.'),
        ('Deque in an unordered array implementation of priority queue requires', 'a', 'After the maximum is taken from position i, the elements to its right move one place left to close the gap.'),
        ('The number of edges in a tree having n nodes', 'b', 'Every node except the root has exactly one edge to its parent: n − 1 edges.')]
DEFAULT = {0x333333, 0x000000, 0x404040, 0x262626, 0x595959, 0x3f3f3f, 0xffffff}

def page_lines(p):
    """[(text, coloured?)] for one slide, in reading order."""
    out = []
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            t = re.sub(r'\s+(\d+ / \d+|© 20\d\d)\s*$', '', ''.join(s['text'] for s in l['spans']))
            if not t.strip() or NOISE.search(t): continue
            col = any(s['color'] not in DEFAULT and s['text'].strip() for s in l['spans'])
            out.append((t.rstrip(), col, round(l['bbox'][0])))
    return out

def dsa_quizzes(path):
    import pymupdf
    d = pymupdf.open(os.path.join(ROOT, path)); groups = []
    for p in d:
        L = page_lines(p)
        qi = next((i for i, (t, _, _) in enumerate(L) if re.match(r'^\s*Quiz\b', t)), None)
        if qi is None: continue
        title = re.sub(r'^\s*Quiz\s*\d*\s*:?\s*', '', L[qi][0]).strip() or 'Quiz'
        body = L[qi + 1:]
        key = tuple(t for t, _, _ in body)
        if groups and groups[-1]['key'] == key: groups[-1]['pages'].append(body); continue
        groups.append(dict(key=key, title=title, pages=[body]))
    return groups

def to_dsl(g):
    body = g['pages'][0]; lines = [t for t, _, _ in body]
    ans = None
    for pg in g['pages']:
        for t, col, _ in pg:
            m = OPT.match(t)
            if col and m: ans = m.group(1).lower()
    q, code, opts = [], [], []
    xs = [x for _, _, x in body]; base = min(xs) if xs else 0
    for (t, _, x) in body:
        m = OPT.match(t)
        if m and len(opts) < 4 and m.group(1).lower() == 'abcd'[len(opts)]:
            opts.append(m.group(2).strip()); continue
        if opts: opts[-1] += ' ' + t.strip(); continue
        s = re.sub(r'^\s*\d+\.\s*', '', t) if not q and not code else t
        if not s.strip(): continue
        if not q: q.append(s.strip()); continue
        if re.search(r'[;{}=]|^\s*(int|char|void|struct|for|while|if|else|return|printf|#include)\b|^\s*[{}]', s): code.append((x, s.strip()))
        else: q.append(s.strip())
    if not q: return None
    out = ['? %s {SL}' % q[0].replace('|', '∣')] + ['+ ' + x.replace('|', '∣') for x in q[1:] if x]
    if code:
        c0 = min(x for x, _ in code)
        out += ['    ' + ' ' * min(16, round((x - c0) / 6)) + c for x, c in code]
    if len(opts) >= 2:
        out += ['%s%s) %s' % ('*' if 'abcd'[i] == ans else '', 'abcd'[i], o.replace('|', '∣')) for i, o in enumerate(opts)]
        fx = next((k for k in KEYS if q[0].startswith(k[0][:40])), None)
        if not ans and fx: ans = fx[1]; out[len(out) - len(opts):] = ['%s%s) %s' % ('*' if 'abcd'[i] == ans else '', 'abcd'[i], o.replace('|', '∣')) for i, o in enumerate(opts)]; out.append('= Key worked out here (the slide marks none): ' + fx[2])
        elif ans: out.append('= Key: the option highlighted on the slide\'s answer copy.')
    return out, ans

DLX = 'materials/DLCD/Extras'
DLHEAD = re.compile(r'^(COMBINATIONAL AND SEQUENTIAL LOGIC DESIGN|DIGITAL LOGIC (&|AND) COMPUTER DESIGN|Circuits|Think About it\??|MCQs?( \d+)?|©.*|Boolean Equations|Karnaugh Maps.*|Combinational Building Blocks|Number Systems|Finite State Machines?|Sequential Building Blocks|Memory Arrays|Introduction|Parallelism)$', re.I)
DLOPT = re.compile(r'^\s*\(?([A-Da-d])\s*[).:]\s*(.+)$')
DLANS = re.compile(r'(?:Correct\s+)?Answer(?!\s*Key)\s*(?:Option)?\s*[:\-]?\s*\(?([A-D])\b', re.I)

def coloured_runs(sl):
    """Texts of runs drawn in an accent colour (how the answer copy of a slide marks the correct option)."""
    out = []
    for sh in sl.shapes:
        if not sh.has_text_frame: continue
        for para in sh.text_frame.paragraphs:
            txt = ''.join(r.text for r in para.runs).strip()
            for r in para.runs:
                try:
                    c = r.font.color
                    col = str(c.rgb) if c is not None and c.type == 1 else (str(c.theme_color) if c is not None and c.type is not None else '')
                except Exception: col = ''
                if r.text.strip() and (col in ('C55911', 'ED7D31') or 'ACCENT_2' in col) and not re.match(r'^MCQs?', r.text.strip()):
                    out.append(txt); break
    return out

def pptx_slides(path):
    from pptx import Presentation
    for i, sl in enumerate(Presentation(path).slides, 1):
        parts = []
        for sh in sl.shapes:
            if sh.has_text_frame:
                t = sh.text_frame.text.strip()
                if t: parts.append(t)
            if getattr(sh, 'has_table', False) and sh.has_table:
                parts.append('\n'.join(' ∣ '.join(c.text.strip() for c in r.cells) for r in sh.table.rows))
        yield i, '\n'.join(parts), coloured_runs(sl)

def dlcd_questions(path):
    """→ [dict(q=[lines], opts=[...], key, exp=[...])] from one deck, keys from 'Correct Answer X' or a later 'Answer Key' slide."""
    qs = []; pend = []                       # pend: questions waiting for an Answer Key slide, by number
    for i, t, col in pptx_slides(path):
        n0 = len(qs)
        if not re.search(r'\bMCQs?\b|Answer\s*:|Correct Answer|Answer Key|^Questions$', t, re.M | re.I): continue
        # options run together on one line ("A) x B) y C) z D) w") and questions run on with their options
        t = re.sub(r'\s+(?=(?:[B-D])[).]\s)', '\n', t)
        t = re.sub(r'(?<=[?:.])\s+(?=A[).]\s)', '\n', t)
        t = re.sub(r'\s*(?=\b(?:Correct\s+)?Answer\s*:|\bExplanation\s*:)', '\n', t)
        if re.search(r'Answer Key', t, re.I):
            for n, k in re.findall(r'Q\s*(\d+)\s*[:.-]\s*([A-D])\b', t):
                for q in pend:
                    if q['n'] == int(n) and q['key'] is None: q['key'] = k.lower()
            pend = []
            continue
        L = [re.sub(r'^[•●]\s*', '', x).strip() for x in t.split('\n')]
        L = [x for x in L if x and not DLHEAD.match(x)]
        ans = DLANS.search(t); cur = None; mode = 'q'
        for x in L:
            m = re.match(r'^Q?\s*(\d{1,2})\s*[.):]\s*(.+)$', x)
            if m and (cur is None or cur['opts'] or mode == 'e'):
                cur = dict(n=int(m.group(1)), q=[m.group(2)], opts=[], key=None, exp=[], unl=[]); qs.append(cur); pend.append(cur); mode = 'q'; continue
            if DLANS.search(x) or re.match(r'^(Correct )?Answer\s*:?', x, re.I):
                if cur is not None:
                    a = DLANS.search(x); cur['key'] = a.group(1).lower() if a else cur['key']
                    rest = DLANS.sub('', x).strip(' :-')
                    if rest and not re.match(r'^[A-D]$', rest): cur['exp'].append(rest)
                mode = 'e'; continue
            if re.match(r'^Explanation\s*:?', x, re.I):
                mode = 'e'; r = re.sub(r'^Explanation\s*:?\s*', '', x, flags=re.I)
                if r and cur is not None: cur['exp'].append(r)
                continue
            if cur is None:
                cur = dict(n=0, q=[x], opts=[], key=None, exp=[], unl=[]); qs.append(cur); pend.append(cur); continue
            if mode == 'e': cur['exp'].append(x); continue
            o = DLOPT.match(x)
            if o and len(cur['opts']) < 4 and o.group(1).lower() == 'abcd'[len(cur['opts'])]: cur['opts'].append(o.group(2).strip()); continue
            if cur['opts']: cur['exp'].append(x) if len(cur['opts']) == 4 else cur['opts'].__setitem__(-1, cur['opts'][-1] + ' ' + x); continue
            cur['q'].append(x)
        if ans and qs and qs[-1]['key'] is None: qs[-1]['key'] = ans.group(1).lower()
        for q in qs[n0:]:                    # an option drawn in the accent colour is the key
            for c in col:
                c2 = re.sub(r'^\(?[A-D][).]\s*', '', c).strip()
                for j, o in enumerate(q['opts']):
                    if c2 and len(c2) > 1 and (o.startswith(c2[:30]) or c2.startswith(o[:30])) and q['key'] is None: q['key'] = 'abcd'[j]
    for q in qs:                            # unlettered options: the last four lines of the question
        if not q['opts'] and len(q['q']) >= 5: q['opts'] = q['q'][-4:]; q['q'] = q['q'][:-4]
        q['q'] = [x for x in q['q'] if not re.match(r'^[A-Z ,&-]{6,}$', x)]   # deck headers like LATCHES, FLIP-FLOPS
    out = []                                # question slide + answer copy → one question with the key
    for q in qs:
        if out and out[-1]['q'] == q['q'] and out[-1]['opts'] == q['opts']:
            out[-1]['key'] = out[-1]['key'] or q['key']; out[-1]['exp'] = out[-1]['exp'] or q['exp']; continue
        out.append(q)
    return out

DLJUNK = ('What are the different types of Carry propagator adders', 'Machine Code Decoding Strategy', 'Advantages, Limitations & Applications')
# keys for MCQ slides that carry none (s = from the deck's own answer slides, h = worked out here)
DLKEYS = [('A 4:1 Multiplexer requires how many select lines', 'b', 's', 'An N:1 multiplexer needs log₂N select lines: log₂4 = 2.'),
          ('In a sequential logic circuit with an unresolved race condition', 'c', 'h', 'With a race the result depends on which signal wins, not on a single settled value.'),
          ('Which of the following is NOT a representation for signed fixed-point', 'c', 's', 'The slides list sign/magnitude and two\'s complement as signed fixed-point forms; excess-127 is the floating-point exponent bias.'),
          ('In IEEE 754 single-precision floating-point format, how many bits', 'b', 's', '1 sign bit, 8 exponent bits, 23 fraction bits.'),
          ('Which IEEE 754 representation corresponds to NaN', 'c', 's', 'NaN: all-ones exponent with a non-zero fraction (all-ones with zero fraction is ±∞).'),
          ('During floating-point addition, what is the first operation performed after extracting', 'c', 's', 'After extracting the fields the hidden leading 1 is restored to form the mantissa; then the exponents are compared.'),
          ('Which segment does the MIPS j instruction rely on', 'b', 'h', 'j forms its target from PC+4\'s top 4 bits and a 26-bit field; text addresses (0x00400000–0x0FFFFFFC) all have top 4 bits 0000.'),
          ('What is the value of $gp at program start', 'c', 'h', '$gp starts at 0x10008000, the middle of the 64 KB global data segment, so ±32 KB offsets reach all of it.'),
          ('Why can any global variable be reached efficiently using $gp', 'b', 'h', None),
          ('Which statement about the dynamic data segment is correct', 'b', 'h', None),
          ('What does the assembler do on its first pass', 'c', 'h', 'Pass 1 assigns addresses and builds the symbol table; pass 2 produces the machine code.'),
          ('In the example, sw $a0, 0x8000($gp) stores to which address', 'b', 'h', 'The 16-bit offset 0x8000 is sign-extended to 0xFFFF8000 (−32768): 0x10008000 − 0x8000 = 0x10000000.'),
          ('Which is the correct order of the steps that translate and start a program', 'c', 'h', None)]

def dlcd(dry):
    import glob
    for u in (1, 2, 3):                     # the Unit 4 decks have no MCQ slides
        decks = sorted(glob.glob(os.path.join(ROOT, DLX, '*Unit %d Slides' % u, '*.pptx')))
        decks = [d for d in decks if 'Classwork' not in d and 'Class Work' not in d and 'Course Introduction' not in d]
        out = ['# Generated by tools/sx.py from the DLCD 2026 Unit %d slide decks (MCQ slides). Questions transcribed as given.' % u,
               '#! src: Slides | %s | MCQ slides copied unmodified; keys from the slides (Correct Answer / Answer Key slides)' % '; '.join(os.path.basename(d) for d in decks), '']
        n = k = 0; seen = set()
        for d in decks:
            qs = [q for q in dlcd_questions(d) if len(q['opts']) == 4]
            if not qs: continue
            head = ('## Slides: ' + re.sub(r'^(UE25CS251A_DLCD_U\d_L\d_|\d+\.?\s*(V2\s*)?|updated\s*)', '', os.path.basename(d)[:-5]).replace('_', ' ').replace('-', ' ').strip())
            for q in qs:
                q['q'] = [y for y in (re.sub(r'^(?:DIGITAL BUILDING BLOCKS\s*MCQs\s*)?(?:\d+\.\s*)?', '', x).strip() for x in q['q']) if y]
                q['exp'] = [x for x in q['exp'] if not re.search(r'[A-Z]{4,} [A-Z]{3,} [A-Z]{3,}', x)]
                text = ' '.join(q['q'])
                if any(text.startswith(j) for j in DLJUNK): continue
                fx = next((k for k in DLKEYS if text.startswith(k[0])), None)
                if fx and q['key'] is None:
                    q['key'] = fx[1]
                    q['exp'] = ([fx[3]] if fx[3] else []) + ['(Key %s.)' % ('from the deck\'s answer slide' if fx[2] == 's' else 'worked out here; the slide marks none')]
                sig = re.sub(r'\W+', '', (' '.join(q['q']) + ''.join(q['opts'])).lower())
                if sig in seen: continue
                seen.add(sig); n += 1; k += q['key'] is not None
                if head: out.append(head); head = None
                text = text.replace('|', '∣')
                out.append('? %s {SL}' % text)
                out += ['%s%s) %s' % ('*' if 'abcd'[i] == q['key'] else '', 'abcd'[i], o.replace('|', '∣')) for i, o in enumerate(q['opts'])]
                if q['exp']: out.append('= ' + ' '.join(q['exp']).replace('|', '∣'))
                out.append('')
        print('dlcd u%d: %d slide MCQs, %d keyed' % (u, n, k))
        if not dry and n: open(os.path.join(ROOT, 'content', 'dlcd', 'quiz', 'u%d.sl.txt' % u), 'w', encoding='utf8').write('\n'.join(out).rstrip() + '\n')

def run(dry):
    for u, name in DSAU.items():
        rel = DSA % (u, name)
        out = ['# Generated by tools/sx.py from the DSA Unit %d merged slides (quiz slides). Questions transcribed as given.' % u,
               '#! src: Slides | %s | quiz slides copied unmodified; key = the option highlighted on the answer slide' % os.path.basename(rel), '']
        topic = None; n = k = 0; seen = set()
        for g in dsa_quizzes(rel):
            r = to_dsl(g)
            if not r: continue
            L, ans = r
            sig = re.sub(r'\W+', '', ' '.join(L).lower())
            if sig in seen: continue
            seen.add(sig); n += 1; k += bool(ans)
            t = 'Slides: ' + g['title']
            if t != topic: topic = t; out.append('## ' + t)
            out += L + ['']
        print('dsa u%d: %d quiz questions, %d keyed' % (u, n, k))
        if not dry: open(os.path.join(ROOT, 'content', 'dsa', 'quiz', 'u%d.sl.txt' % u), 'w', encoding='utf8').write('\n'.join(out).rstrip() + '\n')

if __name__ == '__main__':
    if sys.argv[1] == 'dsa': run('--dry' in sys.argv)
    if sys.argv[1] == 'dlcd': dlcd('--dry' in sys.argv)
