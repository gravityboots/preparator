"""MFDS books: expand the class-work placeholders in content/mfds/u12.txt / u34.txt, then build with dsl.py.
  %%OLD:cw1%%   Unit 1–2 CW questions imported from content/mfds/la.legacy.html (+ cw12_extra.py)
  %%TYPED:u3%%  Unit 3 CW, from content/mfds/cw_u3.txt (text extracted once from the solutions PDF)
  %%TYPED:u4%%  Unit 4 CW, from content/mfds/cw_u4.txt (hand-typed: #T topic, #Q n | question, then p:/m:/a:/n: lines)
  %%CW:<file>:<unit>%%  class work typed in the same format as cw_u4.txt (used by DLCD: content/dlcd/cw_uN.txt), with extras:
                 q: question paragraph (raw html) · qm: question monospace line · i: img/x.png | alt (figure beside the question)
                 f: img/x.png | alt (figure in the solution) · h: raw html in the solution
  %%FAQ:<file>:<unit>%%  the unit's official FAQs, solved here, in the same typed format.
DLCD: one section per topic (## cwN-<slug> | topic | Qa–Qb). MFDS (Official Questions page): one section per unit and kind,
cwN-cwp (class work) and cwN-faq (FAQs); each card carries its topic as a tag (.ctop) and data-topic (used by the quiz import).
"""
import re, os, html, runpy
from bs4 import BeautifulSoup
from dsl import build
from common import CONTENT, WORK
M = os.path.join(CONTENT, 'mfds')
NEW = runpy.run_path(os.path.join(M, 'cw12_extra.py'))['NEW']
def old(prefix):
    sp=BeautifulSoup(open(os.path.join(M,'la.legacy.html'),encoding='utf8').read(),'html.parser'); out=[]; labs=[]
    for sec in sp.select('section'):
        if not sec.get('id','').startswith(prefix): continue
        h=sec.select_one('.sec-head h3').get_text(' ',strip=True)
        for d in sec.select('details.q'):
            qid=d.select_one('.qid').get_text(strip=True)
            if qid in NEW:
                b=d.select_one('.body'); b.clear(); b.append(BeautifulSoup(NEW[qid]+'<p class="note">Worked here: the official key has no solution for this question.</p>','html.parser'))
            if qid=='7b': d.select_one('.qid').string='7 (ii)'
            d['class']=['q','tx']; d['data-topic']=h
            tg=sp.new_tag('span',attrs={'class':'ctop'}); tg.string=h; d.summary.select_one('.qid').insert_before(tg)
            labs.append(d.select_one('.qid').get_text(strip=True))
            out.append('% '+str(d).replace('\n','&#10;'))
    u=int(prefix[2])
    return '\n'.join([head(u,'cwp',labs)]+out)
CWP=dict(cwp=('Class-work problems','CWPs'),faq=('FAQs','FAQs'))
def head(unit,kind,labs):
    """The one DSL section line of a flat MFDS unit block: ## cwN-cwp | Class-work problems | Q1–Q31 | CWPs."""
    t,rail=CWP[kind]; p='Q' if kind=='cwp' else 'FAQ '
    n=[re.match(r'\d+',x).group() for x in labs if re.match(r'\d+',x)]
    return '## cw%d-%s | %s | %s | %s'%(unit,kind,t,'%s%s–%s'%(p,n[0],n[-1]) if n else '',rail)

def qhtml(lab,q,body,badge='',cls='',topic=''):
    dt=' data-topic="%s"'%html.escape(topic,quote=True) if topic else ''
    tg='<span class="ctop">%s</span>'%html.escape(topic,quote=False) if topic else ''
    return '%% <details class="q tx%s"%s><summary>%s<span class="qid">%s</span>%s%s</summary><div class="body">%s</div></details>'%(' '+cls if cls else '',dt,tg,lab,q.replace('\n','&#10;'),badge,body.replace('\n','&#10;'))
def fig(t,cls='thumb'):
    src,_,alt=t.partition(' | ')
    return '<img class="%s" loading="lazy" alt="%s (click to enlarge)" src="%s">'%(cls,html.escape(alt or 'figure',quote=True),html.escape(src.strip(),quote=True))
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
            elif k=='f': out.append('<p class="cw-fig">%s</p>'%fig(t))
            elif k=='h': out.append(t)
            else: out.append('<p>%s</p>'%t)
    fl(); return ''.join(out)
def sections(unit, topics, prefix='Q', flat=None):
    """topics = [(title, [(n, question html line)])] → one DSL section per topic, tagged with its question range;
    flat='cwp'/'faq' → one section for the whole unit (the cards already carry their topic)."""
    if flat: return '\n'.join([head(unit,flat,[str(n) for _,qs in topics for n,_ in qs])]+[h for _,qs in topics for _,h in qs])
    out=[]; used=set()
    for title,qs in topics:
        if not qs: continue
        slug=re.sub(r'[^a-z0-9]+','-',title.lower()).strip('-').split('-')
        slug='-'.join(slug[:3]); s=slug; k=2
        while s in used: s='%s-%d'%(slug,k); k+=1
        used.add(s); a,b=qs[0][0],qs[-1][0]
        out.append('## cw%d-%s | %s | %s'%(unit,s,title,'%s%s'%(prefix,a) if a==b else '%s%s–%s%s'%(prefix,a,prefix if prefix=='Q' else '',b)))
        out+=[h for _,h in qs]
    return '\n'.join(out)
def typed(path, unit, prefix='Q', cls='', flat=None):
    """#T topic, #Q label | question, then question lines (q:/qm:/i:) and solution lines (p:/m:/a:/n:/f:/h:)."""
    topics=[];cur=None
    def done():
        if not cur: return
        lab,q,qx,sol=cur; parts=[];pre=[]
        for k,t in qx+[('q',None)]:
            if k!='qm' and pre: parts.append('<pre class="m">%s</pre>'%html.escape('\n'.join(pre),quote=False)); pre.clear()
            if k=='qm': pre.append(t)
            elif k=='q' and t is not None: parts.append('<p>%s</p>'%t)
        figs=[fig(t) for k,t in qx if k=='i']
        if parts or figs:
            q='<span class="cw-q"><p>%s</p>%s</span>%s'%(q,''.join(parts),'<span class="cw-figs">%s</span>'%''.join(figs) if figs else '')
        topics[-1][1].append((lab,qhtml(lab,q,blocks(sol),cls=cls,topic=topics[-1][0] if flat else '')))
    for ln in open(path,encoding='utf8').read().split('\n'):
        if ln.startswith('#T '): done(); cur=None; topics.append((ln[3:].strip(),[]))
        elif ln.startswith('#Q '):
            done(); n,q=ln[3:].split(' | ',1); cur=[n.strip(),html.escape(q,quote=False),[],[]]
        elif ln.startswith('qm:'): cur[2].append(('qm',ln[4:]))
        elif ln[:2] in('q:','i:'): cur[2].append((ln[0],ln[3:]))
        elif ln[:2] in('p:','m:','a:','n:','f:','h:'): cur[3].append((ln[0],ln[3:]))
    done()
    return sections(unit,topics,prefix,flat)
def typed_u4(): return typed(os.path.join(M,'cw_u4.txt'),4,flat='cwp')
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
        topics[-1][1].append((n,qhtml(str(n),html.escape(' '.join(q),quote=False),blocks(items),badge,topic=topics[-1][0])))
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
    return sections(3,topics,flat='cwp')
def make(src, out):
    """src = content/mfds/u12.txt or u34.txt; out = path of the finished book (its basename is the book id)."""
    s=open(src,encoding='utf8').read()
    s=s.replace('%%TYPED:u3%%',typed_u3() if '%%TYPED:u3%%' in s else '').replace('%%TYPED:u4%%',typed_u4() if '%%TYPED:u4%%' in s else '')
    s=re.sub(r'%%OLD:(\w+)%%',lambda m:old(m.group(1)+'-'),s)
    s=re.sub(r'%%FAQ:([\w/.]+):(\d)%%',lambda m:typed(os.path.join(CONTENT,m.group(1)),int(m.group(2)),'FAQ ',flat='faq'),s)
    s=re.sub(r'%%CW:([\w/.]+):(\d)%%',lambda m:typed(os.path.join(CONTENT,m.group(1)),int(m.group(2)),'Ex ','dcw'),s)
    os.makedirs(WORK,exist_ok=True)
    tmp=os.path.join(WORK,'_'+os.path.basename(out).replace('.html','.txt'))   # expanded DSL, kept for debugging
    open(tmp,'w',encoding='utf8').write(s)
    build(tmp,out)
