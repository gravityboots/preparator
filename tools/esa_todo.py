"""List ESA questions that have no solution yet (deduplicated by content), for solving in batches.

    python3 tools/esa_todo.py <subj> [start] [count]     → '## <qkey>' blocks with marks, paper, full text, images
    python3 tools/esa_todo.py <subj> --count             → just the number left

Solutions go in content/<subj>/esa_ans.txt under the same '## <qkey>' (format in pipeline/esa.py: load_answers).
"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'pipeline')); sys.dont_write_bytecode = True
import esa

def todo(sid):
    papers = esa.parse(os.path.join(ROOT, 'content', sid, 'esa.txt'))
    done = esa.load_answers(os.path.join(ROOT, 'content', sid, 'esa_ans.txt'))
    seen, out = set(), []
    for P in papers:
        for Q in P['qs']:
            k = esa.qkey(Q)
            if k in done or k in seen: continue
            seen.add(k); out.append((k, P, Q))
    return out

if __name__ == '__main__':
    sid = sys.argv[1]; items = todo(sid)
    if '--count' in sys.argv: print(len(items)); sys.exit()
    a = int(sys.argv[2]) if len(sys.argv) > 2 else 0; n = int(sys.argv[3]) if len(sys.argv) > 3 else 20
    for k, P, Q in items[a:a + n]:
        print('## %s  [%s · %s · %s marks]' % (k, P['title'], Q['label'], Q['marks'] or '?'))
        if Q['first'] not in ('(see figure)', ''): print(Q['first'])
        for t, v in Q['body']:
            print(('    ' + v) if t == 'pre' else ('IMG content/%s/%s' % (sid, v)) if t == 'img' else v)
        print()
    print('# %d left in %s' % (len(items), sid), file=sys.stderr)
