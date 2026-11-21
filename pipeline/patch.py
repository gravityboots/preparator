"""Rewrite an existing prep book: new type, one-line expandable cards, interactive visuals."""
import re, html
from bs4 import BeautifulSoup, NavigableString
import common as C
from common import FONTS, rd, widget
def auto_one(card):
    li=card.find('li')
    t=li.get_text(' ',strip=True) if li else ''
    t=re.split(r'(?<=[.:;])\s',t)[0].rstrip(':;')
    return t if len(t)<=130 else t[:127].rsplit(' ',1)[0]+'…'
def vizdiv(soup,spec,wide=False):
    name,_,arg=spec.partition(' ')
    d=soup.new_tag('div'); d['class']=['viz']+(['wide'] if wide else []); d['data-v']=name
    if wide: d['id']=name
    if arg: d['data-a']=arg
    return d
def patch(src,out,title,ones,viz,inserts=(),js=(),remove=(),repl=(),rail=()):
    s=open(src,encoding='utf8').read()
    for a,b in repl:
        assert a in s, ('missing replace target',a[:60]); s=s.replace(a,b)
    soup=BeautifulSoup(s,'html.parser')
    for sel in remove:
        for e in soup.select(sel): e.decompose()
    soup.title.string=title
    soup.head.append(BeautifulSoup(FONTS,'html.parser'))
    soup.head.append(BeautifulSoup(C.link_css('vcore.css'),'html.parser'))
    used=set(); miss=[]
    for card in soup.select('div.card'):
        h5=card.find('h5'); 
        if not h5 or not card.find('ul'): continue
        t=h5.get_text(' ',strip=True)
        if t in remove: card.decompose(); continue
        d=soup.new_tag('details'); d['class']=['card','tk']
        sm=soup.new_tag('summary'); sm.append(h5.extract())
        w=card.find('p',class_='when')
        if w:
            sp=soup.new_tag('span'); sp['class']='when'; sp.string=w.get_text(' ',strip=True); w.decompose(); sm.append(sp)
        v=viz.get(t)
        if v:
            bd=soup.new_tag('span'); bd['class']='vz'; bd.string='interactive'; sm.append(bd); used.add(t)
        one=soup.new_tag('span'); one['class']='one'
        if t in ones: one.append(BeautifulSoup(ones[t],'html.parser'))
        else: one.string=auto_one(card); miss.append(t)
        sm.append(one); d.append(sm)
        body=soup.new_tag('div'); body['class']=['tkb']+(['hv'] if v else [])
        left=soup.new_tag('div')
        for ch in list(card.children): left.append(ch.extract())
        body.append(left)
        if v: body.append(vizdiv(soup,v))
        d.append(body); card.replace_with(d)
    for sel,how,spec in inserts:
        tg=soup.select_one(sel); assert tg is not None,('insert target',sel)
        frag=BeautifulSoup(spec,'html.parser') if spec.lstrip().startswith('<') else vizdiv(soup,spec,True)
        {'after':tg.insert_after,'before':tg.insert_before,'append':tg.append}[how](frag)
    for sel,htmlfrag in rail:
        tg=soup.select_one(sel); assert tg is not None,('rail',sel); tg.append(BeautifulSoup(htmlfrag,'html.parser'))
    files=['vcore.js']+[widget(f) for f in js]
    soup.body.append(BeautifulSoup(''.join(C.link_js(f) for f in files),'html.parser'))
    o=str(soup)
    o=o.replace("querySelectorAll('details.q')","querySelectorAll('details.q, details.tk')")
    open(out,'w',encoding='utf8').write(o)
    print(out,len(o),'cards without a written one-liner:',miss,'unused viz:',set(viz)-used)
