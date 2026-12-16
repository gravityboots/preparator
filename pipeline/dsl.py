"""Build a prep book from a compact text source (the line DSL in content/*/*.txt; see CLAUDE.md)."""
import re, html, sys
import common as C
from common import FONTS, widget
def esc(s): return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
MATH=re.compile(r'\\\(.+?\\\)|\\\[.+?\\\]')
def fmt(s):
    """Inline markup → html. TeX spans (\\( … \\) and \\[ … \\], rendered by KaTeX in the browser) are kept out of the inline rules."""
    keep=[]
    def hide(m): keep.append(esc(m.group())); return '\x00%d\x00'%(len(keep)-1)
    s=esc(MATH.sub(hide,s))
    s=re.sub(r'`([^`]+)`',r'<code>\1</code>',s)
    s=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s)
    s=re.sub(r'\^\(([^)]*)\)',r'<sup>\1</sup>',s); s=re.sub(r'_\(([^)]*)\)',r'<sub>\1</sub>',s)
    s=re.sub(r'\[\[(.+?)\]\]',r'<span class="pill">\1</span>',s)
    return re.sub(r'\x00(\d+)\x00',lambda m:keep[int(m.group(1))],s)
def tex(lines):
    """Display TeX lines (t: / $ ) → html: one <div class="tx-m">\\[ … \\]</div> per formula. A line continues the previous
    one while that one has an unclosed \\begin{…} or ends with \\\\ (so a matrix can be typed over several lines)."""
    out=[]; cur=[]
    for ln in lines:
        cur.append(ln); j='\n'.join(cur)
        if j.count('\\begin{')>j.count('\\end{') or ln.rstrip().endswith('\\\\'): continue
        out.append(j); cur=[]
    if cur: out.append('\n'.join(cur))
    return ''.join('<div class="tx-m">\\[%s\\]</div>'%esc(x) for x in out)
def attr(s): return html.escape(s,quote=True)
def vizdiv(spec,wide=False):
    name,_,arg=spec.strip().partition(' ')
    vid='v-'+name+('-'+re.sub(r'[^a-z0-9]+','-',arg.lower()).strip('-') if arg else '')   # unique when a widget repeats with other args
    return '<div class="viz%s" data-v="%s"%s%s></div>'%(' wide' if wide else '',name,' id="%s"'%vid if wide else '',' data-a="%s"'%attr(arg) if arg else '')
def build(src,out):
    L=open(src,encoding='utf8').read().split('\n')
    meta={}; body=[]; rail=[]; i=0
    state={'cards':False,'facts':False,'table':False,'ul':False,'sec':None,'card':None}
    def close(to=None):
        if state['card'] is not None: flush_card()
        if state['cards'] and to!='card': body.append('</div>'); state['cards']=False
        if state['facts'] and to!='facts': body.append('</table></div>'); state['facts']=False
        if state['table'] and to!='table': body.append('</table></div>'); state['table']=False
    def flush_card():
        c=state['card']; state['card']=None
        v=c['viz']; b='<div>'+('<ul>'+''.join('<li>%s</li>'%fmt(x) for x in c['b'])+'</ul>' if c['b'] else '')+''.join(c['x'])+'</div>' if (c['b'] or c['x']) else '<div></div>'
        body.append('<details class="card tk%s"><summary><h5>%s</h5>%s%s<span class="one">%s</span></summary><div class="tkb%s">%s%s</div></details>'%(
            ' esa' if c.get('esa') else '',fmt(c['t']),'<span class="when">%s</span>'%fmt(c['w']) if c['w'] else '','<span class="vz">interactive</span>' if v else '',fmt(c['o']),' hv' if v and (c['b'] or c['x']) else '',b,vizdiv(v) if v else ''))
    def endsec():
        close()
        if state['sec']:
            body.append('</section>'); state['sec']=None
    while i<len(L):
        ln=L[i]; i+=1
        if not ln.strip(): 
            continue
        m=re.match(r'^([A-Z0-9]+): (.*)$',ln)
        if m and not state['sec'] and not body:
            meta[m.group(1)]=m.group(2); continue
        if ln.startswith('=== '):
            endsec(); p=[x.strip() for x in ln[4:].split('|')]
            body.append('<div class="unitbar" id="%s"><h2>%s</h2><p>%s</p></div>'%(p[0],fmt(p[1]),fmt(p[2]) if len(p)>2 else ''))
            rail.append(('grp',p[1])); continue
        if ln.startswith('## '):
            endsec(); p=[x.strip() for x in ln[3:].split('|')]
            state['sec']=p[0]
            body.append('<section id="%s"><div class="sec-head"><h3>%s</h3><span class="tag">%s</span></div>'%(p[0],fmt(p[1]),fmt(p[2]) if len(p)>2 else ''))
            rail.append(('a',p[0],p[3] if len(p)>3 else p[1])); continue
        if ln.startswith('### '):
            close(); body.append('<h4 class="sub">%s</h4>'%fmt(ln[4:])); continue
        if ln.startswith('@ ') or ln.startswith('@* '):   # @* = a card on a topic the ESA guidelines name (green outline)
            close('card'); esa=ln.startswith('@* '); p=[x.strip() for x in ln[2+esa:].split('|')]
            if not state['cards']: body.append('<div class="cards">'); state['cards']=True
            state['card']={'esa':esa,'t':p[0],'w':p[1] if len(p)>1 else '','o':p[2] if len(p)>2 else '','viz':'|'.join(p[3:]).strip() if len(p)>3 else '','b':[],'x':[]}; continue
        if ln.startswith('- ') and state['card'] is not None:
            state['card']['b'].append(ln[2:]); continue
        if ln.startswith('+| ') and state['card'] is not None:   # table inside a card: first `+|` row is the header
            cells=[c.strip() for c in ln[2:].split(' | ')]; x=state['card']['x']
            if not (x and x[-1].startswith('<div class="tbl">')): x.append('<div class="tbl"><table><tr>'+''.join('<th>%s</th>'%fmt(c) for c in cells)+'</tr></table></div>')
            else: x[-1]=x[-1][:-len('</table></div>')]+'<tr>'+''.join('<td>%s</td>'%fmt(c) for c in cells)+'</tr></table></div>'
            continue
        if ln.startswith('+ ') and state['card'] is not None:   # extra html inside card (formula/code)
            state['card']['x'].append('<div class="fx">%s</div>'%fmt(ln[2:])); continue
        if ln.startswith(':: '):
            close('facts'); p=ln[3:].split(' :: ',1)
            if not state['facts']: body.append('<div class="tbl"><table class="facts"><tr><th>Topic</th><th>Remember</th></tr>'); state['facts']=True
            body.append('<tr><td>%s</td><td>%s</td></tr>'%(fmt(p[0]),fmt(p[1]))); continue
        if ln.startswith('| '):
            close('table'); cells=[c.strip() for c in ln[2:].split(' | ')]
            if not state['table']: body.append('<div class="tbl"><table><tr>'+''.join('<th>%s</th>'%fmt(c) for c in cells)+'</tr>'); state['table']=True
            else: body.append('<tr>'+''.join('<td>%s</td>'%fmt(c) for c in cells)+'</tr>')
            continue
        if ln.startswith('> '): close(); body.append('<p class="lead">%s</p>'%fmt(ln[2:])); continue
        if ln.startswith('$ '):
            close(); p=ln[2:].split(' | ',1); body.append('<div class="fx"><span class="lbl">%s</span>%s</div>'%(fmt(p[0]),fmt(p[1]).replace(' ;; ','<br>'))); continue
        if ln.startswith('!! '): close(); body.append('<div class="warnbox">%s</div>'%fmt(ln[3:])); continue
        if ln.startswith('! '): close(); body.append('<p class="note">%s</p>'%fmt(ln[2:])); continue
        if ln.startswith('~ '):
            close(); p=ln[2:].split(' | ')
            if len(p)==3:   # `~ viz args | Title | one-liner`: a big helper in its own collapsed, green-bordered card
                body.append('<details class="card tk vbig"><summary><h5>%s</h5><span class="vz">interactive</span><span class="one">%s</span></summary><div class="tkb">%s</div></details>'%(fmt(p[1]),fmt(p[2]),vizdiv(p[0],True)))
            else: body.append(vizdiv(ln[2:],True))
            continue
        if ln.startswith('% '): close(); body.append(ln[2:]); continue
        if ln.startswith('```+') and state['card'] is not None:   # fenced block inside the open card
            code=[]
            while i<len(L) and not L[i].startswith('```'): code.append(L[i]); i+=1
            i+=1; state['card']['x'].append('<pre class="m">%s</pre>'%esc('\n'.join(code))); continue
        if ln.startswith('```'):
            close(); t=ln[3:].strip(); code=[]
            while i<len(L) and not L[i].startswith('```'): code.append(L[i]); i+=1
            i+=1
            if t: body.append('<p class="file">%s</p>'%fmt(t))
            c=esc('\n'.join(code)); c=re.sub(r'(//[^\n]*|/\*.*?\*/|(?m:^#(?!include|define)[^\n]*))',r'<span class="c">\1</span>',c)
            body.append('<pre class="m">%s</pre>'%c); continue
        close(); body.append('<p>%s</p>'%fmt(ln))
    endsec()
    # rail
    r=[]; open_=False
    for it in rail:
        if it[0]=='grp':
            if open_: r.append('</nav></div>')
            r.append('<div class="grp"><h2>%s</h2><nav>'%fmt(it[1])); open_=True
        else:
            r.append('<a href="#%s">%s</a>'%(it[1],fmt(it[2])))
    if open_: r.append('</nav></div>')
    split=''.join('<div><b>%s</b><span>%s</span></div>'%tuple(fmt(y.strip()) for y in x.split(' | ',1)) for x in meta.get('SPLIT','').split(' ;; ') if x.strip())
    tools='<button class="btn" id="openAll" type="button">Open all</button><button class="btn" id="closeAll" type="button">Close all</button>'
    js=[f.strip() for f in meta.get('JS','').split(',') if f.strip()]
    files=['vcore.js']+[widget(f) for f in js]+['book.js']
    # shared files linked from ../assets/; the <style> stays for per-book CSS (dsacode.py appends to it)
    css=C.link_css('base.css')+C.link_css('vcore.css')+'<style>'+meta.get('CSS','')
    scripts='\n'.join(C.link_js(f) for f in files)
    bid=re.sub(r'\W+','-',out.split('/')[-1].replace('.html',''))
    doc=('<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>%s</title>\n%s\n%s</style>\n</head>\n<body data-book="%s">\n<div class="shell">\n<aside class="rail">%s</aside>\n<main>\n'
         '<header class="hero"><p class="course">%s</p><h1>%s</h1><p>%s</p><div class="split">%s</div></header>\n'
         '<div class="tools"><input id="find" type="search" placeholder="%s" aria-label="Filter the book">%s<span class="count" id="count"></span></div>\n%s\n<footer><p>%s</p></footer>\n</main></div>\n'
         '%s\n</body>\n</html>')%(
        esc(meta['TITLE']),FONTS,css,bid,''.join(r),fmt(meta.get('COURSE','')),meta.get('H1',''),fmt(meta.get('INTRO','')),split,
        attr(meta.get('FILTER','Filter…')),tools,'\n'.join(body),fmt(meta.get('FOOT','')),scripts)
    open(out,'w',encoding='utf8').write(doc)
    print(out,len(doc),'cards',doc.count('class="card tk"'),'viz',doc.count('data-v='))
if __name__=='__main__': build(sys.argv[1],sys.argv[2])
