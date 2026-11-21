"""Slice a solutions PDF into one cropped PNG per question → JSON [{n, sec, title, txt, w, h, b64}].
Not part of the build (its old outputs for MFDS CW were superseded by typed text). Kept for image-only PDFs, e.g. ESA papers.
usage: python3 -I tools/cw.py <file.pdf> <Question|Problem|u2> <out.json>     (needs poppler-utils + Pillow)"""
import re, sys, subprocess, base64, io, json, html, os
from PIL import Image, ImageOps
def words(pdf):
    out=subprocess.run(['pdftotext','-bbox',pdf,'-'],capture_output=True,text=True).stdout
    pages=[]
    for pg in re.split(r'<page ',out)[1:]:
        h=float(re.search(r'height="([\d.]+)"',pg).group(1))
        ws=[(float(a),float(b),float(c),float(d),html.unescape(t)) for a,b,c,d,t in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>',pg)]
        lines={}
        for w in ws: lines.setdefault(round(w[1]/3),[]).append(w)
        L=[sorted(v) for k,v in sorted(lines.items())]
        pages.append((h,L))
    return pages
def heads(pages,mode):
    H=[]
    for pi,(h,L) in enumerate(pages):
        for li,ln in enumerate(L):
            t=[w[4] for w in ln]; x=ln[0][0]; y=min(w[1] for w in ln)
            if mode=='u2' and t[0]=='Question' and len(t)>1 and re.match(r'^\d+[.:]?$',t[1]) and x<135:
                H.append((pi,y,int(re.sub(r'\D','',t[1])),' '.join(t[:2])))
            elif mode in('Question','Problem'):
                if t[0]==mode and len(t)>1 and re.match(r'^\d+[.:]?$',t[1]) and x<135:
                    H.append((pi,y,int(re.sub(r'\D','',t[1])),' '.join(t[:6])))
            elif mode=='u2':
                if re.match(r'^\d+\.$',t[0]) and x<80 and len(t)>1:
                    nxt=[l for l in L[li+1:li+7] if l[0][4].startswith('Question')]
                    if nxt: H.append((pi,y,int(t[0][:-1]),' '.join(t)))
                elif re.match(r'^\d+$',t[0]) and x<80 and len(t)>1 and (ln[0][3]-ln[0][1])>11.5 and t[1][0].isupper():
                    H.append((pi,y,0,'§ '+' '.join(t[1:])))
    return H
def text_after(pages,pi,y,n=170):
    s=[]
    for ln in pages[pi][1]:
        if min(w[1] for w in ln)>=y-1: s+= [w[4] for w in ln]
        if len(' '.join(s))>n+60: break
    return ' '.join(s)
def run(pdf,mode,out,skip=()):
    tag=os.path.splitext(os.path.basename(out))[0]
    pages=words(pdf); H=heads(pages,mode); dpi=105; sc=dpi/72
    subprocess.run(['pdftoppm','-gray','-r',str(dpi),'-png',pdf,'/tmp/cw_'+tag],check=True)
    imgs=[Image.open(f'/tmp/{f}').convert('L') for f in sorted(x for x in os.listdir('/tmp') if x.startswith('cw_'+tag+'-') and x.endswith('.png'))]
    assert len(imgs)==len(pages),(len(imgs),len(pages))
    items=[]; sec=''
    for k,(pi,y,num,title) in enumerate(H):
        if title.startswith('§'): sec=title[2:]; continue
        end=H[k+1][:2] if k+1<len(H) else (len(pages)-1,pages[-1][0])
        if num in skip: continue
        parts=[]
        for p in range(pi,end[0]+1):
            y0=(y-5 if p==pi else 40); y1=(end[1]-4 if p==end[0] else pages[p][0]-62)
            if y1-y0<8: continue
            parts.append(imgs[p].crop((0,int(y0*sc),imgs[p].width,int(y1*sc))))
        # trim white
        tr=[]
        for im in parts:
            bb=ImageOps.invert(im).point(lambda v:255 if v>40 else 0).getbbox()
            if bb: tr.append(im.crop((0,max(0,bb[1]-4),im.width,min(im.height,bb[3]+4))))
        if not tr: continue
        W=tr[0].width; Ht=sum(i.height for i in tr)
        full=Image.new('L',(W,Ht),255); yy=0
        for i in tr: full.paste(i,(0,yy)); yy+=i.height
        bb=ImageOps.invert(full).point(lambda v:255 if v>40 else 0).getbbox()
        full=full.crop((max(0,bb[0]-8),0,min(W,bb[2]+8),Ht))
        q=full.quantize(8,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
        buf=io.BytesIO(); q.save(buf,'PNG',optimize=True)
        txt=text_after(pages,pi,y)
        txt=re.sub(r'\s+',' ',txt)[:170]
        items.append({'n':num,'sec':sec,'title':title,'txt':txt,'w':full.width,'h':full.height,'b64':base64.b64encode(buf.getvalue()).decode()})
    json.dump(items,open(out,'w'))
    print(tag,'headings',len(H),'items',len(items),'kB',sum(len(i['b64']) for i in items)//1024,[ (i['n'],i['h']) for i in items][:60])
if __name__=='__main__':
    run(sys.argv[1],sys.argv[2],sys.argv[3])
