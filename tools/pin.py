"""Keep saved quiz progress and ESA solutions attached when question text is rewritten (e.g. Unicode maths → TeX).
  python3 tools/pin.py snapshot <subj>   before the rewrite (after a build): records every quiz id by (page, source file, ordinal)
                                         and every ESA question key by (paper, label) in .build/pin-<subj>.json
  python3 tools/pin.py apply <subj>      after the rewrite (after a build): writes content/<subj>/quiz/pins.json = {new id: old id}
                                         (quiz.py maps ids through it) and appends each changed ESA key to its `##` line in esa_ans.txt.
Fails, writing nothing, if a source file or paper now has a different number of questions
(apply --grow accepts sources that gained questions at the end: the new ones simply have no old id)."""
import sys, os, re, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pipeline'))
import quiz, esa
from common import CONTENT, WORK

def quiz_ids(sid, pinned):
    files = quiz.subject_files(CONTENT, sid); out = []
    pins = quiz.load_pins(CONTENT, sid) if pinned else {}
    for page, fs in (('quiz', files), ('mcq', [f for f in files if f.endswith('mcq.txt')])):
        if not fs: continue
        qs = quiz.load(sid, os.path.join(WORK, 'books'), fs)
        data, _ = quiz.finish(qs, pins)
        n = {}
        for q, d in zip(qs, data['q']):
            k = (page, q['src']['path']); n[k] = n.get(k, 0) + 1
            out.append(['%s|%s|%d' % (page, q['src']['path'], n[k]), d['id']])
    return out

def textalign(sid, path, old, new):
    """A source whose question count changed (questions merged or split): match old and new questions by their text
    (the committed file, git HEAD, against the working copy) and return {new ordinal key: old id} for the matches."""
    import subprocess, tempfile, difflib
    f = os.path.join(CONTENT, sid, 'quiz', path)
    head = subprocess.run(['git', 'show', 'HEAD:' + os.path.relpath(f, os.path.join(CONTENT, '..'))], capture_output=True, text=True).stdout
    with tempfile.TemporaryDirectory() as d:
        t = os.path.join(d, path); open(t, 'w', encoding='utf8').write(head)
        a = quiz.parse(t, 1, quiz.Src(os.path.join(WORK, 'books')))
    b = quiz.parse(f, 1, quiz.Src(os.path.join(WORK, 'books')))
    norm = lambda q: re.sub(r'\\\(|\\\)|\\[a-zA-Z]+|[^a-z0-9]+', ' ', re.sub(r'<[^>]+>', ' ', q['q']).lower()).split()
    A, B = [norm(q) for q in a], [norm(q) for q in b]
    oldk = [k for k, _ in old if k.startswith('quiz|' + path + '|')]; O = dict(old)
    out = {}
    for i, x in enumerate(B):
        best = max(range(len(A)), key=lambda j: difflib.SequenceMatcher(None, A[j], x).ratio())
        if difflib.SequenceMatcher(None, A[best], x).ratio() > 0.6: out['quiz|%s|%d' % (path, i + 1)] = O[oldk[best]]
    print('realigned %s: %d of %d questions matched by text' % (path, len(out), len(B)))
    return out

def esa_keys(sid):
    src = os.path.join(CONTENT, sid, 'esa.txt')
    if not os.path.exists(src): return []
    out = []
    for i, P in enumerate(esa.parse(src)):
        for j, Q in enumerate(P['qs']): out.append(['%d|%s|%d' % (i, Q['label'], j), esa.qkey(Q)])
    return out

def main(cmd, sid, grow=False):
    snap = os.path.join(WORK, 'pin-%s.json' % sid)
    if cmd == 'snapshot':
        json.dump(dict(quiz=quiz_ids(sid, True), esa=esa_keys(sid)), open(snap, 'w'), indent=0)
        print('snapshot:', snap); return
    old = json.load(open(snap)); realign = []
    for kind, new in (('quiz', quiz_ids(sid, False)), ('esa', esa_keys(sid))):
        a = [k.rsplit('|', 1)[0] for k, _ in old[kind]]; b = [k.rsplit('|', 1)[0] for k, _ in new]
        bad = sorted({x for x in set(a) | set(b) if a.count(x) != b.count(x)})
        if grow: bad = [x for x in bad if b.count(x) < a.count(x)]   # --grow: questions appended at the end of a source are new
        if kind == 'quiz': realign = [x for x in bad if x.startswith('quiz|')]; bad = [x for x in bad if not x.startswith(('quiz|', 'mcq|'))]
        if bad: raise SystemExit('%s: question counts changed in %s; nothing written' % (kind, ', '.join(bad)))
    O = dict(old['quiz']); pins = quiz.load_pins(CONTENT, sid); add = 0
    new = quiz_ids(sid, False)
    for src in realign: O.update(textalign(sid, src.split('|', 1)[1], old['quiz'], new))
    for k, i in new:
        if k in O and O[k] != i and pins.get(i) != O[k]: pins[i] = O[k]; add += 1
    pins = {k: v for k, v in pins.items() if k != v}
    p = os.path.join(CONTENT, sid, 'quiz', 'pins.json')
    if pins: json.dump(pins, open(p, 'w'), indent=0, sort_keys=True)
    print('quiz: %d new pins, %d total -> %s' % (add, len(pins), p))
    O = dict(old['esa']); chg = [(O[k], i) for k, i in esa_keys(sid) if k in O and O[k] != i]
    ap = os.path.join(CONTENT, sid, 'esa_ans.txt')
    if chg and os.path.exists(ap):
        L = open(ap, encoding='utf8').read().split('\n'); n = 0
        for o, i in chg:
            for j, ln in enumerate(L):
                keys = ln.split('#', 3)[2] if ln.count('#') > 2 else ln[3:]   # same split as esa.load_answers
                if ln.startswith('## ') and o in keys.split() and i not in ln:
                    at = ln.index(keys) + len(keys.rstrip()); L[j] = ln[:at] + ' ' + i + ln[at:]; n += 1; break
        open(ap, 'w', encoding='utf8').write('\n'.join(L)); print('esa: %d changed keys, %d solutions re-keyed' % (len(chg), n))
    else: print('esa: %d changed keys' % len(chg))

if __name__ == '__main__': main(sys.argv[1], sys.argv[2], '--grow' in sys.argv)
