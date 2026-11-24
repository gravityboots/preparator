"""MFDS books: expand the class-work placeholders in content/mfds/u12.txt / u34.txt, then build with dsl.py.
  %%OLD:cw1%%   Unit 1–2 CW questions imported from content/mfds/la.legacy.html (+ cw12_extra.py)
  %%TYPED:u3%%  Unit 3 CW, from content/mfds/cw_u3.txt (text extracted once from the solutions PDF)
  %%TYPED:u4%%  Unit 4 CW, from content/mfds/cw_u4.txt (hand-typed: #T topic, #Q n | question, then p:/m:/a:/n: lines)
Both emit one section per topic (## cwN-<slug> | topic | Qa–Qb), like the Unit 1–2 CW pages.
"""
import re, os, html, runpy
from bs4 import BeautifulSoup
from dsl import build
from common import CONTENT, WORK
M = os.path.join(CONTENT, 'mfds')
NEW = runpy.run_path(os.path.join(M, 'cw12_extra.py'))['NEW']
def old(prefix):
    sp=BeautifulSoup(open(os.path.join(M,'la.legacy.html'),encoding='utf8').read(),'html.parser'); out=[]
    for sec in sp.select('section'):
        if not sec.get('id','').startswith(prefix): continue
        h=sec.select_one('.sec-head h3').get_text(' ',strip=True); tag=sec.select_one('.sec-head .tag').get_text(' ',strip=True)
        out.append('## %s | %s | %s'%(sec['id'],h,tag))
        for d in sec.select('details.q'):
            qid=d.select_one('.qid').get_text(strip=True)
            if qid in NEW:
                b=d.select_one('.body'); b.clear(); b.append(BeautifulSoup(NEW[qid]+'<p class="note">Worked here: the official key has no solution for this question.</p>','html.parser'))
            if qid=='7b': d.select_one('.qid').string='7 (ii)'
            d['class']=['q','tx']
            out.append('% '+str(d).replace('\n','&#10;'))
    return '\n'.join(out)

def qhtml(lab,q,body,badge=''):
    return '%% <details class="q tx"><summary><span class="qid">%s</span>%s%s</summary><div class="body">%s</div></details>'%(lab,q,badge,body.replace('\n','&#10;'))
def blocks(items):
    out=[];pre=[]
    def fl():
        if pre: out.append('<pre class="m">%s</pre>'%html.escape('\n'.join(pre),quote=False)); pre.clear()
    for k,t in items:
        if k=='m': pre.append(t)
        else:
            fl()
            if k=='a': out.append('<div class="ans"><b>Answer</b> %s</div>'%t)
            elif k=='n': out.append('<p class="note">%s</p>'%t)
            else: out.append('<p>%s</p>'%t)
    fl(); return ''.join(out)
def sections(unit, topics):
    """topics = [(title, [(n, question html line)])] → one DSL section per topic, tagged with its question range."""
    out=[]; used=set()
    for title,qs in topics:
        if not qs: continue
        slug=re.sub(r'[^a-z0-9]+','-',title.lower()).strip('-').split('-')
        slug='-'.join(slug[:3]); s=slug; k=2
        while s in used: s='%s-%d'%(slug,k); k+=1
        used.add(s); a,b=qs[0][0],qs[-1][0]
        out.append('## cw%d-%s | %s | %s'%(unit,s,title,'Q%d'%a if a==b else 'Q%d–Q%d'%(a,b)))
        out+=[h for _,h in qs]
    return '\n'.join(out)
def typed_u4():
    topics=[];cur=None
    def done():
        if cur: topics[-1][1].append((int(cur[0]),qhtml(cur[0],cur[1],blocks(cur[2]))))
    for ln in open(os.path.join(M,'cw_u4.txt'),encoding='utf8').read().split('\n'):
        if ln.startswith('#T '): done(); cur=None; topics.append((ln[3:].strip(),[]))
        elif ln.startswith('#Q '):
            done(); n,q=ln[3:].split(' | ',1); cur=[n,html.escape(q,quote=False),[]]
        elif ln[:2] in('p:','m:','a:','n:'): cur[2].append((ln[0],ln[3:]))
    done()
    return sections(4,topics)
FIX3={5:('Z = (0.50−0.51)/0.0724','Z = (0.50−0.66)/0.0724','The printed key writes 0.51 in this line; the mean is 0.66, and the value −2.2095 is what 0.66 gives.'),
      28:('according to E=1/√n','because E is proportional to 1/√n',None)}
TOP3={'Sample, Population, Types of Population':'Samples, populations & their types','Sampling Methods (Random Sampling)':'Sampling methods',
      'The Central Limit Theorem and Its Applications':'Central limit theorem & applications','Principles of Point Estimation and Introduction to MSE':'Point estimation & MSE',
      'Mean Squared Error for Normal':'Mean squared error (normal)','MLE - Maximum Likelihood Estimate for Normal':'Maximum likelihood estimate (normal)',
      'Introduction to Multivariate Normal Distribution, MAP Distribution':'Multivariate normal & MAP','Introduction to Confidence Interval':'Confidence intervals',
      'Interval Estimates for Large Sample Confidence Intervals for Population Mean':'Large-sample confidence intervals for the mean',
      "Interval Estimates for Small Samples - Student's t Distribution":"Small-sample intervals: Student's t",'Factors Affecting Margin of Error':'Factors affecting the margin of error'}
def typed_u3():
    L=[x.strip() for x in open(os.path.join(M,'cw_u3.txt'),encoding='utf8').read().split('\n') if x.strip()]
    topics=[];cur=None
    def done():
        if not cur: return
        n,q,sol=cur; items=[];note=None
        for ln in sol:
            if n in FIX3 and FIX3[n][0] in ln: ln=ln.replace(FIX3[n][0],FIX3[n][1]); note=FIX3[n][2]
            m=re.match(r'^(Final answer|Answer):\s*(.*)$',ln)
            if m: items.append(['a',html.escape(m.group(2),quote=False)]); continue
            prose=(len(ln.split())>=7 and not re.search(r'[=≈<>]\s*-?[\d(√]',ln)) or re.match(r'^Step \d+:',ln)
            esc=html.escape(ln,quote=False)
            esc=re.sub(r'^(Step \d+:|\([a-e]\))',r'<strong>\1</strong>',esc) if prose else ln
            if prose:
                if items and items[-1][0] in('p','a') and not re.search(r'[.:]$',items[-1][1]) and not re.match(r'^(<strong>|Step|\([a-e]\))',esc): items[-1][1]+=' '+esc
                else: items.append(['p',esc])
            else:
                if items and items[-1][0]=='a' and not items[-1][1].endswith('.'): items[-1][1]+=' '+html.escape(ln,quote=False)
                else: items.append(['m',ln])
        if note: items.append(['n',note])
        badge='<span class="xb">excluded</span>' if 13<=n<=22 else ''
        topics[-1][1].append((n,qhtml(str(n),html.escape(' '.join(q),quote=False),blocks(items),badge)))
    mode=None
    for ln in L:
        m=re.match(r'^Problem (\d+)',ln)
        if m: done(); cur=[int(m.group(1)),[],[]]; mode='q'; continue
        if re.match(r'^Topic \d+:',ln) or ln.startswith('Formula Summary'):
            done(); cur=None; mode=None
            if ln.startswith('Topic'):
                t=re.sub(r'^Topic \d+:\s*','',ln); t=TOP3.get(t,t)
                if not topics or topics[-1][0]!=t: topics.append((t,[]))
            continue
        if cur is None: continue
        if re.match(r'^Solution:?$',ln): mode='s'; continue
        cur[1 if mode=='q' else 2].append(ln)
    done()
    return sections(3,topics)
def make(src, out):
    """src = content/mfds/u12.txt or u34.txt; out = path of the finished book (its basename is the book id)."""
    s=open(src,encoding='utf8').read()
    s=s.replace('%%TYPED:u3%%',typed_u3() if '%%TYPED:u3%%' in s else '').replace('%%TYPED:u4%%',typed_u4() if '%%TYPED:u4%%' in s else '')
    s=re.sub(r'%%OLD:(\w+)%%',lambda m:old(m.group(1)+'-'),s)
    os.makedirs(WORK,exist_ok=True)
    tmp=os.path.join(WORK,'_'+os.path.basename(out).replace('.html','.txt'))   # expanded DSL, kept for debugging
    open(tmp,'w',encoding='utf8').write(s)
    build(tmp,out)
