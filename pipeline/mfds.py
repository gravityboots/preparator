"""MFDS books: expand the class-work placeholders in content/mfds/u12.txt / u34.txt, then build with dsl.py.
  %%OLD:cw1%%   Unit 1–2 CW questions imported from content/mfds/la.legacy.html (+ cw12_extra.py)
  %%TYPED:u3%%  Unit 3 CW, from content/mfds/cw_u3.txt   } typed format: #T topic, #Q n | question, then p:/m:/t:/a:/n: lines
  %%TYPED:u4%%  Unit 4 CW, from content/mfds/cw_u4.txt   } (b: excluded puts a badge on the question)
  %%CW:<file>:<unit>%%  class work typed in the same format as cw_u4.txt (used by DLCD: content/dlcd/cw_uN.txt), with extras:
                 q: question paragraph (raw html) · qm: question monospace line · qt: question TeX line · i: img/x.png | alt (figure beside the question)
                 f: img/x.png | alt (figure in the solution) · h: raw html in the solution
  Maths: \( … \) inline anywhere; t: lines (consecutive ones join) are one display formula; KaTeX renders both in the browser.
  %%FAQ:<file>:<unit>%%  the unit's official FAQs, solved here, in the same typed format.
DLCD: one section per topic (## cwN-<slug> | topic | Qa–Qb). MFDS (Official Questions page): one section per unit and kind,
cwN-cwp (class work) and cwN-faq (FAQs). Every card (MFDS and DLCD) carries "Unit N · topic" as a tag (.ctop) and its topic as
data-topic (used by the quiz import).
"""
import re, os, html, runpy
from bs4 import BeautifulSoup
from dsl import build, tex
from common import CONTENT, WORK
M = os.path.join(CONTENT, 'mfds')
NEW = runpy.run_path(os.path.join(M, 'cw12_extra.py'))['NEW']
def old(prefix):
    sp=BeautifulSoup(open(os.path.join(M,'la.legacy.html'),encoding='utf8').read(),'html.parser'); out=[]; labs=[]; u=int(prefix[2])
    for sec in sp.select('section'):
        if not sec.get('id','').startswith(prefix): continue
        h=sec.select_one('.sec-head h3').get_text(' ',strip=True)
        for d in sec.select('details.q'):
            qid=d.select_one('.qid').get_text(strip=True)
            if qid in NEW:
                b=d.select_one('.body'); b.clear(); b.append(BeautifulSoup(NEW[qid]+'<p class="note">Worked here: the official key has no solution for this question.</p>','html.parser'))
            if qid=='7b': d.select_one('.qid').string='7 (ii)'
            d['class']=['q','tx']; d['data-topic']=h
            tg=sp.new_tag('span',attrs={'class':'ctop'}); tg.string='Unit %d · %s'%(u,h); d.summary.select_one('.qid').insert_before(tg)
            labs.append(d.select_one('.qid').get_text(strip=True))
            out.append('% '+str(d).replace('\n','&#10;'))
    return '\n'.join([head(u,'cwp',labs)]+out)
CWP=dict(cwp=('Class-work problems','CWPs'),faq=('FAQs','FAQs'))
def head(unit,kind,labs):
    """The one DSL section line of a flat MFDS unit block: ## cwN-cwp | Class-work problems | Q1–Q31 | CWPs."""
    t,rail=CWP[kind]; p='Q' if kind=='cwp' else 'FAQ '
    n=[re.match(r'\d+',x).group() for x in labs if re.match(r'\d+',x)]
    return '## cw%d-%s | %s | %s | %s'%(unit,kind,t,'%s%s–%s'%(p,n[0],n[-1]) if n else '',rail)

def qhtml(lab,q,body,badge='',cls='',topic='',unit=0):
    """one question card; the .ctop line (Unit N · topic) sits above the label, data-topic is what the quiz import reads"""
    dt=' data-topic="%s"'%html.escape(topic,quote=True) if topic else ''
    tg='<span class="ctop">%s%s</span>'%('Unit %d · '%unit if unit else '',html.escape(topic,quote=False)) if topic else ''
    return '%% <details class="q tx%s"%s><summary>%s<span class="qid">%s</span>%s%s</summary><div class="body">%s</div></details>'%(' '+cls if cls else '',dt,tg,lab,q.replace('\n','&#10;'),badge,body.replace('\n','&#10;'))
def fig(t,cls='thumb'):
    src,_,alt=t.partition(' | ')
    return '<img class="%s" loading="lazy" alt="%s (click to enlarge)" src="%s">'%(cls,html.escape(alt or 'figure',quote=True),html.escape(src.strip(),quote=True))
def blocks(items):
    out=[];pre=[];tx=[]
    def fl():
        if pre: out.append('<pre class="m">%s</pre>'%html.escape('\n'.join(pre),quote=False)); pre.clear()
        if tx: out.append(tex(tx)); tx.clear()
    for k,t in items:
        if k=='m':
            if tx: fl()
            pre.append(t)
        elif k=='t':
            if pre: fl()
            tx.append(t)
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
    """#T topic, #Q label | question, then question lines (q:/qm:/qt:/i:/b: badge) and solution lines (p:/m:/t:/a:/n:/f:/h:)."""
    topics=[];cur=None
    def done():
        if not cur: return
        lab,q,qx,sol=cur; parts=[];pre=[];tx=[]
        badge=''.join('<span class="xb">%s</span>'%html.escape(t,quote=False) for k,t in qx if k=='b')
        for k,t in qx+[('q',None)]:
            if k!='qm' and pre: parts.append('<pre class="m">%s</pre>'%html.escape('\n'.join(pre),quote=False)); pre.clear()
            if k!='qt' and tx: parts.append(tex(tx)); tx.clear()
            if k=='qm': pre.append(t)
            elif k=='qt': tx.append(t)
            elif k=='q' and t is not None: parts.append('<p>%s</p>'%t)
        figs=[fig(t) for k,t in qx if k=='i']
        if parts or figs:
            q='<span class="cw-q"><p>%s</p>%s</span>%s'%(q,''.join(parts),'<span class="cw-figs">%s</span>'%''.join(figs) if figs else '')
        topics[-1][1].append((lab,qhtml(lab,q,blocks(sol),badge,cls=cls,topic=topics[-1][0],unit=unit)))
    for ln in open(path,encoding='utf8').read().split('\n'):
        if ln.startswith('#T '): done(); cur=None; topics.append((ln[3:].strip(),[]))
        elif ln.startswith('#Q '):
            done(); n,q=ln[3:].split(' | ',1); cur=[n.strip(),html.escape(q,quote=False),[],[]]
        elif ln[:3] in('qm:','qt:'): cur[2].append((ln[:2],ln[4:]))
        elif ln[:2] in('q:','i:','b:'): cur[2].append((ln[0],ln[3:]))
        elif ln[:2] in('p:','m:','a:','n:','f:','h:','t:'): cur[3].append((ln[0],ln[3:]))
    done()
    return sections(unit,topics,prefix,flat)
def typed_u4(): return typed(os.path.join(M,'cw_u4.txt'),4,flat='cwp')
def typed_u3(): return typed(os.path.join(M,'cw_u3.txt'),3,flat='cwp')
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
