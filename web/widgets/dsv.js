/* DSA walkthroughs: `~ name | Title | one-liner` in content/dsa/code*.txt → <div class="viz" data-v="dsv" data-a="name">.
   A walkthrough (registered with DSV.def in dsw12.js / dsw34.js) has processes; each runs the course algorithm in JS on an example
   the reader can edit and records frames: T.s(step, text) snapshots T.view() (the drawing) and T.vars() (variable chips).
   `step` is the number of the step in the matching algorithm card (#op-<card>), so the Code tab lights the same lines as the card.
   Text markup: {value|name} = the value with its variable name in grey; `code`.
   Drawings: DSV.list / arr / tree / graph / mat / trie / kv / note build panel specs from live JS objects (copied at once). */
(function(){
var S=V.S,H=V.H,esc=V.esc,CW=7.3;
var DSV=window.DSV={reg:{}};
DSV.def=function(n,o){DSV.reg[n]=o};
DSV.k=function(n){return n?n.key:'NULL'};
DSV.nums=function(s){var a=V.nums(s);return a};
DSV.err=function(m){var e=new Error(m);e.user=1;throw e};
function tx(s){return esc(String(s)).replace(/\{([^{}|]*)\|([^{}]*)\}/g,'<span class="dv"><b>$1</b><i>$2</i></span>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')}
DSV.tx=tx;
function clsOf(o){if(typeof o.cls==='function')return o.cls;var m=new Map();(o.cls||[]).forEach(function(p){if(p&&p[0])m.set(p[0],p[1])});return function(n){return m.get(n)||''}}
function W(s){return String(s).length*CW}

/* ---------------- recorder ---------------- */
function Rec(card){this.f=[];this.card=card;this.view=null;this.vars=null;this.out='';this.d=0}
Rec.prototype.s=function(st,t){if(this.f.length>800)DSV.err('The example is too big to step through: make it smaller.');var card=this.card;
 if(typeof st==='string'){var p=st.split(':');card=p[0];st=+p[1]}
 this.f.push({st:st,card:card,t:t,d:this.d,p:this.view?this.view():[],v:this.vars?this.vars():[],out:this.out})};
Rec.prototype.p=function(s){this.out+=s};

/* ---------------- panel specs ---------------- */
DSV.list=function(o){var ids=new Map(),nodes=[],rows=[],det=[],f=o.f||function(n){return n.key},cl=clsOf(o);
 function id(n){if(!ids.has(n)){ids.set(n,nodes.length);nodes.push(n)}return ids.get(n)}
 (o.rows||[{lab:o.lab==null?'head':o.lab,h:o.head}]).forEach(function(r){var ch=[],seen=new Set(),c=r.h;
  while(c&&!seen.has(c)&&!ids.has(c)&&ch.length<40){seen.add(c);ch.push(id(c));c=c.next}
  rows.push({lab:r.lab,slot:!!r.slot,ch:ch,circ:!!(c&&c===r.h&&ch.length)})});
 function add(n){var g=0;while(n&&!ids.has(n)&&g++<10){det.push(id(n));n=n.next}}
 var pk=Object.keys(o.ptrs||{}).filter(function(k){return o.ptrs[k]!==undefined});pk.forEach(function(k){add(o.ptrs[k])});(o.extra||[]).forEach(add);
 return {k:'list',title:o.title,dbl:!!o.dbl,rows:rows,det:det,
  N:nodes.map(function(n){return {lab:String(f(n)),nx:n.next?(ids.has(n.next)?ids.get(n.next):-2):-1,pv:o.dbl?(n.prev?(ids.has(n.prev)?ids.get(n.prev):-2):-1):-1,c:(n.freed?'off ':'')+cl(n)}}),
  ptrs:pk.map(function(k){var n=o.ptrs[k];return [k,n?ids.get(n):-1]}).filter(function(p){return p[1]!==undefined})}};
DSV.arr=function(o){return {k:'arr',title:o.title,name:o.name||'',a:o.a.map(function(x){return x==null?'':String(x)}),ptrs:Object.keys(o.ptrs||{}).map(function(k){return [k,o.ptrs[k]]}).filter(function(p){return p[1]!=null&&!isNaN(p[1])}),
 cls:o.cls||{},base:o.base||0,idx:o.idx!==false,dim:o.dim||{},cw:o.cw}};
DSV.tree=function(root,o){o=o||{};var ids=new Map(),nodes=[],L=o.L||'left',R=o.R||'right',f=o.f||function(n){return n.key},cl=clsOf(o),roots=[];
 function real(n,side){if(!o.thr)return n[side];return n[side==='left'?'lthread':'rthread']?null:n[side]}
 function walk(n,g){if(!n||ids.has(n)||g>30)return;ids.set(n,nodes.length);nodes.push(n);walk(real(n,L),g+1);walk(real(n,R),g+1)}
 if(root){walk(root,0);roots.push(0)}
 var pk=Object.keys(o.ptrs||{}).filter(function(k){return o.ptrs[k]!==undefined});(o.extra||[]).concat(pk.map(function(k){return o.ptrs[k]})).forEach(function(n){if(n&&!ids.has(n)){roots.push(nodes.length);walk(n,0)}});
 var gi=function(n){return n&&ids.has(n)?ids.get(n):-1};
 return {k:'tree',title:o.title,roots:roots,empty:o.empty||'root = NULL',N:nodes.map(function(n){var l=real(n,L),r=real(n,R);
   return {lab:String(f(n)),l:gi(l),r:gi(r),lt:o.thr&&n.lthread?gi(n[L]):-1,rt:o.thr&&n.rthread?gi(n[R]):-1,c:(n.freed?'off ':'')+cl(n),sub:o.sub?o.sub(n):null}}),
  ptrs:pk.map(function(k){return [k,gi(o.ptrs[k])]})}};
/* complete binary tree of a[base..n] (heaps): nodes carry their array index i */
DSV.heapTree=function(a,n,o){o=o||{};var b=o.base==null?1:o.base,ns=[];for(var i=b;i<b+n;i++)ns[i]={key:a[i],i:i};
 for(i=b;i<b+n;i++){var l=b?2*i:2*i+1,r=l+1;ns[i].left=l<b+n?ns[l]:null;ns[i].right=r<b+n?ns[r]:null}
 var ptrs={};Object.keys(o.ptrs||{}).forEach(function(k){var j=o.ptrs[k];if(j>=b&&j<b+n)ptrs[k]=ns[j]});
 return DSV.tree(n?ns[b]:null,{title:o.title,ptrs:ptrs,cls:function(x){return (o.cls||{})[x.i]||''},sub:function(x){return o.sub===false?null:x.i},empty:'heap is empty'})};
DSV.graph=function(o){return {k:'graph',title:o.title,n:o.n,E:o.edges.map(function(e){return [e[0],e[1],o.ecls?o.ecls(e[0],e[1])||'':'']}),dir:!!o.dir,
 c:Array.apply(null,{length:o.n}).map(function(_,v){return o.cls?o.cls(v)||'':''}),ptrs:Object.keys(o.ptrs||{}).map(function(k){return [k,o.ptrs[k]]}).filter(function(p){return p[1]!=null&&p[1]>=0}),lab:o.lab}};
DSV.mat=function(o){return {k:'mat',title:o.title,a:o.a.map(function(r){return r.slice()}),rl:o.rl,cl:o.cl,
 cls:o.a.map(function(r,i){return r.map(function(_,j){return o.cls?o.cls(i,j)||'':''})})}};
DSV.trie=function(root,o){o=o||{};var nodes=[],ids=new Map(),cl=clsOf(o);
 function kids(n){var out=[];if(!n)return out;var c=n.child;Object.keys(c).sort(function(a,b){return a.charCodeAt(0)-b.charCodeAt(0)}).forEach(function(ch){if(c[ch])out.push([ch,c[ch]])});return out}
 function walk(n,ch){ids.set(n,nodes.length);var me={ch:ch,end:!!n.is_word_end,c:cl(n),k:[],lab:o.lab?o.lab(n):null};nodes.push(me);kids(n).forEach(function(p){me.k.push(walk(p[1],p[0]))});return ids.get(n)}
 if(root)walk(root,'');
 return {k:'trie',title:o.title,N:nodes,ptrs:Object.keys(o.ptrs||{}).filter(function(k){return o.ptrs[k]!==undefined}).map(function(k){var n=o.ptrs[k];return [k,n&&ids.has(n)?ids.get(n):-1]})}};
DSV.kv=function(items,title){return {k:'kv',title:title,items:items}};
DSV.note=function(h,title){return {k:'note',title:title,h:h}};

/* ---------------- renderers ---------------- */
var R={};
function lab(s,x,y,t,cls,anc){return V.txt(s,x,y,t,cls,anc)}
function arrowDown(s,x,y1,y2,cls){s.appendChild(S('path',{d:'M'+x+','+y1+' L'+x+','+y2,class:'ln '+(cls||'pt'),'marker-end':'url(#var)'}))}
function fit(s,w,h){s.setAttribute('viewBox','0 0 '+Math.ceil(w)+' '+Math.ceil(h));s.style.maxWidth='100%';s.style.width=Math.ceil(w)+'px'}
function stack(ptrs){var m={};ptrs.forEach(function(p){(m[p[1]]=m[p[1]]||[]).push(p[0])});return m}

R.list=function(P,el){var s=V.svg(el,10,10),pc=14,dbl=P.dbl,gap=34,N=P.N,X=[],Y=[],Wd=[],pm=stack(P.ptrs);
 var heads=P.rows.map(function(r){return r.slot?null:r.lab}).filter(function(x){return x}),maxSt=1;
 Object.keys(pm).forEach(function(k){maxSt=Math.max(maxSt,pm[k].length+(heads.length?1:0))});
 var hr=10+13*maxSt,slotW=0;P.rows.forEach(function(r){if(r.slot)slotW=Math.max(slotW,W(r.lab)+14)});
 var x0=8+(slotW?slotW+gap:0),y=hr,maxX=x0+60,nw=function(i){return (dbl?pc:0)+Math.max(26,W(N[i].lab)+12)+pc},nullAt=[];
 P.rows.forEach(function(r,ri){var x=x0;r.y=y;r.ch.forEach(function(i){X[i]=x;Y[i]=y;Wd[i]=nw(i);x+=Wd[i]+gap});
  r.end=x;nullAt[ri]=[r.ch.length?x+14:x0+14,y];maxX=Math.max(maxX,x+(r.ch.length?50:60));y+=30+(r.circ?26:16)+hr});
 var dy=y,dx=x0;P.det.forEach(function(i){var w=nw(i),x=null,t=N[i].nx;
  if(t>=0&&X[t]!=null&&Y[t]<dy)x=X[t]-w/2-gap/2;else if(t>=0&&X[t]!=null)x=X[t]+Wd[t]+gap;
  if(x==null||x<dx)x=dx;X[i]=x;Y[i]=dy;Wd[i]=w;dx=x+w+gap;maxX=Math.max(maxX,x+w+30)});
 var H0=P.det.length?dy+30+12+13*maxSt:y-hr+4;
 /* nodes */
 N.forEach(function(n,i){if(X[i]==null)return;var x=X[i],yy=Y[i],kw=Wd[i]-pc-(dbl?pc:0),g=S('g',{class:'g dvn '+n.c});
  g.appendChild(S('rect',{x:x,y:yy,width:Wd[i],height:30,rx:4,class:'b'}));
  if(dbl)g.appendChild(S('line',{x1:x+pc,y1:yy,x2:x+pc,y2:yy+30,class:'ln sep'}));
  g.appendChild(S('line',{x1:x+Wd[i]-pc,y1:yy,x2:x+Wd[i]-pc,y2:yy+30,class:'ln sep'}));
  g.appendChild(S('text',{x:x+(dbl?pc:0)+kw/2,y:yy+19,'text-anchor':'middle',class:'t'},[n.lab]));
  if(/off/.test(n.c))g.appendChild(S('text',{x:x+Wd[i]/2,y:yy+44,'text-anchor':'middle',class:'t s rd'},['freed']));
  s.appendChild(g)});
 /* links */
 function cell(i,which){return which==='n'?[X[i]+Wd[i]-pc/2,Y[i]+(dbl?11:15)]:[X[i]+pc/2,Y[i]+19]}
 function path(d,cls){s.appendChild(S('path',{d:d,class:'ln '+(cls||''),'marker-end':'url(#var)'}))}
 P.rows.forEach(function(r){r.ch.forEach(function(i,j){var n=N[i];
  if(n.nx===-1&&!r.circ&&j===r.ch.length-1){var c=cell(i,'n');path('M'+c[0]+','+c[1]+' L'+(c[0]+gap-2+pc/2)+','+c[1]);lab(s,c[0]+gap+pc/2+14,c[1]+4,'NULL','s dim');}
 })});
 N.forEach(function(n,i){if(X[i]==null)return;var c,t;
  [['n',n.nx],['p',n.pv]].forEach(function(q){t=q[1];if(t<0||X[t]==null)return;c=cell(i,q[0]);
   var sameRow=Y[t]===Y[i],tx2,ty2,yb;
   if(q[0]==='n'){
    if(sameRow&&X[t]>X[i]&&X[t]-(X[i]+Wd[i])<=gap+1){path('M'+c[0]+','+c[1]+' L'+(X[t]-1)+','+c[1]);return}
    if(sameRow&&X[t]<X[i]){yb=Y[i]+30+10;path('M'+c[0]+','+c[1]+' L'+(c[0])+','+yb+' L'+(X[t]-10)+','+yb+' L'+(X[t]-10)+','+(Y[t]+15)+' L'+(X[t]-1)+','+(Y[t]+15));return}
   }else{
    if(sameRow&&X[t]<X[i]&&X[i]-(X[t]+Wd[t])<=gap+1){path('M'+c[0]+','+c[1]+' L'+(X[t]+Wd[t]+1)+','+c[1]);return}
    if(sameRow&&X[t]>X[i]){yb=Y[i]+30+18;path('M'+c[0]+','+c[1]+' L'+c[0]+','+yb+' L'+(X[t]+Wd[t]+8)+','+yb+' L'+(X[t]+Wd[t]+8)+','+(Y[t]+19)+' L'+(X[t]+Wd[t]+1)+','+(Y[t]+19));return}
   }
   if(Y[t]>Y[i]){tx2=X[t]+Wd[t]/2+(q[0]==='p'?6:-6);ty2=Y[t]-1;path('M'+c[0]+','+c[1]+' C'+c[0]+','+(c[1]+40)+' '+tx2+','+(ty2-30)+' '+tx2+','+ty2,q[0]==='p'?'h2':'')}
   else if(Y[t]<Y[i]){tx2=X[t]+Wd[t]/2+(q[0]==='p'?6:-6);ty2=Y[t]+31;path('M'+c[0]+','+Y[i]+' C'+c[0]+','+(Y[i]-30)+' '+tx2+','+(ty2+30)+' '+tx2+','+ty2,q[0]==='p'?'h2':'')}
   else{tx2=q[0]==='n'?X[t]-1:X[t]+Wd[t]+1;ty2=Y[t]+15;path('M'+c[0]+','+c[1]+' C'+(c[0]+(q[0]==='n'?30:-30))+','+(c[1]-36)+' '+(tx2+(q[0]==='n'?-30:30))+','+(ty2-36)+' '+tx2+','+ty2)}})});
 N.forEach(function(n,i){if(X[i]==null)return;var last=P.rows.some(function(r){return !r.circ&&r.ch[r.ch.length-1]===i});
  if(n.nx===-1&&!last)s.appendChild(S('line',{x1:X[i]+Wd[i]-pc+3,y1:Y[i]+26,x2:X[i]+Wd[i]-3,y2:Y[i]+4,class:'ln'}));
  if(dbl&&n.pv===-1)s.appendChild(S('line',{x1:X[i]+3,y1:Y[i]+26,x2:X[i]+pc-3,y2:Y[i]+4,class:'ln'}))});
 /* slots, head labels, pointers */
 P.rows.forEach(function(r,ri){var yy=r.y;
  if(r.slot){var g=S('g',{class:'g'});g.appendChild(S('rect',{x:8,y:yy,width:slotW,height:30,rx:4,class:'b slot'}));g.appendChild(S('text',{x:8+slotW/2,y:yy+19,'text-anchor':'middle',class:'t s'},[r.lab]));s.appendChild(g);
   if(r.ch.length)path('M'+(8+slotW-6)+','+(yy+15)+' L'+(X[r.ch[0]]-1)+','+(yy+15));else lab(s,8+slotW+10,yy+19,'NULL','s dim','start')}
 });
 var at={};P.rows.forEach(function(r,ri){if(!r.slot){if(r.ch.length)(at[r.ch[0]]=at[r.ch[0]]||[]).push(r.lab);else (at['n'+ri]=at['n'+ri]||[]).push(r.lab)}});
 P.ptrs.forEach(function(p){var k=p[1]<0?'n0':p[1];(at[k]=at[k]||[]).push(p[0])});
 Object.keys(at).forEach(function(k){var names=at[k],cx,yy,below=false;
  if(k.charAt(0)==='n'){var ri=+k.slice(1),r=P.rows[ri]||P.rows[0],na=nullAt[ri]||[x0,hr];cx=na[0];yy=r.y;if(!r.ch.length)lab(s,cx,yy+19,'NULL','s dim')}
  else{var i=+k;cx=X[i]+Wd[i]/2-(dbl?0:pc/2);yy=Y[i];below=P.det.indexOf(i)>=0}
  if(below){arrowDown(s,cx,yy+30+13,yy+31);names.forEach(function(nm,j){lab(s,cx,yy+30+24+12*j,nm,'s gr pl')})}
  else{arrowDown(s,cx,yy-13,yy-1);names.forEach(function(nm,j){lab(s,cx,yy-17-12*j,nm,'s gr pl')})}});
 fit(s,maxX,H0)};

R.arr=function(P,el){var s=V.svg(el,10,10),a=P.a,cw=P.cw||Math.max(28,Math.max.apply(null,a.map(function(x){return W(x)}).concat([0]))+10),lo=0,hi=a.length-1,pm=stack(P.ptrs);
 P.ptrs.forEach(function(p){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])});if(hi<lo)hi=lo;
 var nw=P.name?W(P.name)+12:0,maxSt=0;Object.keys(pm).forEach(function(k){maxSt=Math.max(maxSt,pm[k].length)});
 var top=maxSt?14+12*maxSt:6,x0=6+nw-lo*cw;
 if(P.name)lab(s,nw,top+18,P.name,'s dim','end');
 for(var i=lo;i<=hi;i++){var inb=i>=0&&i<a.length,x=x0+i*cw,g=S('g',{class:'g '+(inb?(P.cls[i]||''):'ph')+(P.dim[i]?' dimc':'')});
  g.appendChild(S('rect',{x:x,y:top,width:cw,height:26,class:'b'+(inb?'':' dash')}));
  if(inb)g.appendChild(S('text',{x:x+cw/2,y:top+17,'text-anchor':'middle',class:'t'},[a[i]]));
  if(P.idx)g.appendChild(S('text',{x:x+cw/2,y:top+39,'text-anchor':'middle',class:'t s dim'},[String(i+P.base)]));s.appendChild(g)}
 Object.keys(pm).forEach(function(k){var cx=x0+(+k)*cw+cw/2;arrowDown(s,cx,top-12,top-1);pm[k].forEach(function(nm,j){lab(s,cx,top-16-12*j,nm,'s gr pl')})});
 fit(s,x0+(hi+1)*cw+6,top+(P.idx?44:32))};

R.tree=function(P,el){var s=V.svg(el,10,10),N=P.N,X=[],Yd=[],k=0,maxd=0,r=15,dx=Math.max(36,Math.max.apply(null,N.map(function(n){return W(n.lab)}).concat([0]))+14),dy=50;
 if(!N.length){lab(s,8,20,P.empty,'s dim','start');fit(s,160,30);return}
 var pm=stack(P.ptrs),top=16+(Object.keys(pm).some(function(i){return +i===P.roots[0]})?12*(pm[P.roots[0]]||[]).length:0);
 var sw=Math.max.apply(null,N.map(function(n){return n.sub!=null?W(n.sub)+4:0}).concat([0]));
 P.roots.forEach(function(rt,ri){if(ri)k+=0.6;(function w(i,d){if(i<0)return;w(N[i].l,d+1);X[i]=r+6+sw+dx*k++;Yd[i]=d;if(d>maxd)maxd=d;w(N[i].r,d+1)})(rt,0)});
 var Y=function(i){return top+r+Yd[i]*dy};
 N.forEach(function(n,i){[n.l,n.r].forEach(function(c){if(c<0)return;var x1=X[i],y1=Y(i),x2=X[c],y2=Y(c),L=Math.sqrt((x2-x1)*(x2-x1)+(y2-y1)*(y2-y1))||1;
  s.appendChild(S('line',{x1:x1+(x2-x1)/L*r,y1:y1+(y2-y1)/L*r,x2:x2-(x2-x1)/L*r,y2:y2-(y2-y1)/L*r,class:'ln'+(/hi|pa/.test(N[c].c)&&/hi|pa/.test(n.c)?' hi':'')}))});
  [[n.lt,-1],[n.rt,1]].forEach(function(q){var t=q[0];if(t<0)return;var x1=X[i]+q[1]*r*0.7,y1=Y(i)+r*0.7,x2=X[t],y2=Y(t)+(Y(t)>Y(i)?-r:r);
   s.appendChild(S('path',{d:'M'+x1+','+y1+' Q'+((x1+x2)/2+q[1]*18)+','+(Math.max(y1,y2)+28)+' '+x2+','+y2,class:'ln dash thr','marker-end':'url(#var)'}))})});
 N.forEach(function(n,i){var g=S('g',{class:'g dvn '+n.c}),w=Math.max(2*r,W(n.lab)+12);
  g.appendChild(w>2*r?S('rect',{x:X[i]-w/2,y:Y(i)-r,width:w,height:2*r,rx:r,class:'b'}):S('circle',{cx:X[i],cy:Y(i),r:r,class:'b'}));
  g.appendChild(S('text',{x:X[i],y:Y(i)+4,'text-anchor':'middle',class:'t'},[n.lab]));
  if(n.sub!=null)g.appendChild(S('text',{x:X[i]-w/2-2,y:Y(i)-r+2,'text-anchor':'end',class:'t s g2'},[String(n.sub)]));s.appendChild(g)});
 var nul=[];Object.keys(pm).forEach(function(i){if(+i<0){nul=nul.concat(pm[i]);return}var w=Math.max(2*r,W(N[i].lab)+12);pm[i].forEach(function(nm,j){lab(s,X[i]+w/2+2,Y(i)-r-1-11*j,nm,'s gr pl','start')})});
 var Wd=r+6+sw+dx*(k-1)+r+40,Hh=top+2*r+maxd*dy+8;
 if(nul.length){lab(s,4,Hh+6,nul.join(', ')+' = NULL','s dim','start');Hh+=14}
 fit(s,Math.max(Wd,120),Hh)};

R.graph=function(P,el){var n=P.n,s=V.svg(el,10,10),Rr=Math.max(56,n*13),cx=Rr+34,cy=Rr+26,pos=[],r=14;
 for(var v=0;v<n;v++){var t=-Math.PI/2+2*Math.PI*v/n;pos.push([cx+Rr*Math.cos(t),cy+Rr*Math.sin(t)])}
 var pair={};P.E.forEach(function(e){pair[e[0]+','+e[1]]=1});
 P.E.forEach(function(e){var a=pos[e[0]],b=pos[e[1]],both=P.dir&&pair[e[1]+','+e[0]];if(!P.dir&&e[0]>e[1]&&pair[e[1]+','+e[0]])return;
  V.edge(s,a[0],a[1],b[0],b[1],r+1,e[2]+(P.dir?'':' nd'),both?10:0)});
 if(!P.dir)[].forEach.call(s.querySelectorAll('.nd'),function(p){p.removeAttribute('marker-end')});
 for(v=0;v<n;v++){var g=S('g',{class:'g dvn '+P.c[v]});g.appendChild(S('circle',{cx:pos[v][0],cy:pos[v][1],r:r,class:'b'}));
  g.appendChild(S('text',{x:pos[v][0],y:pos[v][1]+4,'text-anchor':'middle',class:'t'},[P.lab?P.lab[v]:String(v)]));s.appendChild(g)}
 var pm=stack(P.ptrs);Object.keys(pm).forEach(function(v){var p=pos[v],up=p[1]<=cy;lab(s,p[0]+r+2,p[1]+(up?-r:r+8),pm[v].join(', '),'s gr pl','start')});
 fit(s,2*cx+20,2*cy-6)};

R.trie=function(P,el){var s=V.svg(el,10,10),N=P.N,X=[],D=[],k=0,maxd=0,dx=30,dy=40,r=10,pm=stack(P.ptrs);
 if(!N.length){lab(s,8,20,'empty','s dim','start');fit(s,100,30);return}
 (function w(i,d){D[i]=d;if(d>maxd)maxd=d;if(!N[i].k.length){X[i]=16+dx*k++;return}N[i].k.forEach(function(c){w(c,d+1)});X[i]=(X[N[i].k[0]]+X[N[i].k[N[i].k.length-1]])/2})(0,0);
 var Y=function(i){return 22+D[i]*dy};
 N.forEach(function(n,i){n.k.forEach(function(c){s.appendChild(S('line',{x1:X[i],y1:Y(i)+r,x2:X[c],y2:Y(c)-r,class:'ln'+(/hi|pa/.test(N[c].c)?' hi':'')}))})});
 N.forEach(function(n,i){var g=S('g',{class:'g dvn '+n.c+(n.end?' we':'')});g.appendChild(S('circle',{cx:X[i],cy:Y(i),r:r,class:'b'}));
  if(n.end)g.appendChild(S('circle',{cx:X[i],cy:Y(i),r:r-3,class:'b we2'}));
  g.appendChild(S('text',{x:X[i],y:Y(i)+4,'text-anchor':'middle',class:'t'},[i?n.ch:'•']));
  if(n.lab!=null)g.appendChild(S('text',{x:X[i],y:Y(i)+r+11,'text-anchor':'middle',class:'t s g2'},[n.lab]));s.appendChild(g)});
 var nul=[];Object.keys(pm).forEach(function(i){if(+i<0){nul=nul.concat(pm[i]);return}lab(s,X[i]+r+2,Y(i)-r+2,pm[i].join(', '),'s gr pl','start')});
 var Hh=22+maxd*dy+r+(N.some(function(n){return n.lab!=null})?16:6);if(nul.length){lab(s,4,Hh+8,nul.join(', ')+' = NULL','s dim','start');Hh+=14}
 fit(s,Math.max(16+dx*(k-1)+60,120),Hh)};

R.mat=function(P,el){var t=H('table',{class:'vt dv-mat'}),h='<tr><th></th>'+P.cl.map(function(c){return '<th>'+esc(c)+'</th>'}).join('')+'</tr>';
 P.a.forEach(function(r,i){h+='<tr><th>'+esc(P.rl[i])+'</th>'+r.map(function(v,j){return '<td class="'+P.cls[i][j]+'">'+esc(v)+'</td>'}).join('')+'</tr>'});t.innerHTML=h;el.appendChild(t)};
R.kv=function(P,el){var d=H('div',{class:'dv-kv'});d.innerHTML=P.items.map(function(x){return '<span class="dv '+(x[2]||'')+'"><b>'+esc(x[1])+'</b><i>'+esc(x[0])+'</i></span>'}).join(' ');el.appendChild(d)};
R.note=function(P,el){el.appendChild(H('div',{class:'dv-note'},tx(P.h)))};

function panels(ps,el){el.innerHTML='';ps.forEach(function(P){if(!P)return;var d=H('div',{class:'dv-p dv-'+P.k});if(P.title)d.appendChild(H('div',{class:'dv-pt'},tx(P.title)));R[P.k](P,d);el.appendChild(d)})}
DSV.panels=panels;

/* ---------------- the widget ---------------- */
function cardStep(card,st){var c=document.getElementById('op-'+card),li=c&&c.querySelector('.al-steps>li[data-s="'+st+'"] span');return li?li.innerHTML:''}
V.r.dsv=function(el,name){var D=DSV.reg[name];if(!D){el.appendChild(H('div',{class:'cap'},'Walkthrough '+esc(name)+' is missing.'));return}
 el.classList.add('dsv');var procs=D.procs,pi=0,fr=[],fi=0,timer=null,tab='d',vals=procs.map(function(p){return (p.in||[]).map(function(x){return x[1]})}),deb=null;
 var pr=H('div',{class:'dv-procs'}),ins=H('div',{class:'vc dv-ins'}),ctl=H('div',{class:'vc dv-ctl'}),now=H('div',{class:'dv-now','aria-live':'polite'}),tb=H('div',{class:'dv-tabs',role:'tablist'}),
  bd=H('div',{class:'dv-body'}),pd=H('div',{class:'dv-d'}),pa=H('div',{class:'dv-a',hidden:''}),pcd=H('div',{class:'dv-c',hidden:''});
 [pr,ins,ctl,now,tb,bd].forEach(function(x){el.appendChild(x)});[pd,pa,pcd].forEach(function(x){bd.appendChild(x)});
 var dpan=H('div',{class:'dv-pans'}),dvars=H('div',{class:'dv-kv dv-vars'}),dout=H('div',{class:'dv-out'});[dpan,dvars,dout].forEach(function(x){pd.appendChild(x)});
 var ahead=H('div',{class:'dv-gen'}),alog=H('ol',{class:'dv-log'}),chead=H('div',{class:'dv-gen'}),cbox=H('div',{class:'dv-code'});pa.appendChild(ahead);pa.appendChild(alog);pcd.appendChild(chead);pcd.appendChild(cbox);
 var pbs=procs.map(function(p,i){var b=V.btn(pr,p.label,function(){pick(i)});return b});if(procs.length<2)pr.hidden=true;
 var cnt=H('span',{class:'dv-cnt'});
 V.btn(ctl,'⏮',function(){stop();go(0)}).setAttribute('aria-label','First step');
 V.btn(ctl,'◀',function(){stop();go(fi-1)}).setAttribute('aria-label','Previous step');
 V.btn(ctl,'▶',function(){stop();go(fi+1)}).setAttribute('aria-label','Next step');
 V.btn(ctl,'⏭',function(){stop();go(fr.length-1)}).setAttribute('aria-label','Last step');
 var pb=V.btn(ctl,'Play',function(){if(timer){stop();return}if(fi>=fr.length-1)go(0);pb.textContent='Pause';timer=setInterval(function(){if(fi>=fr.length-1)stop();else go(fi+1)},1200)});
 ctl.appendChild(cnt);
 var tabs=[['d','Diagram'],['a','Algorithm'],['c','Code']].map(function(t){var b=H('button',{type:'button',role:'tab'},t[1]);b.addEventListener('click',function(){tab=t[0];showTab()});tb.appendChild(b);return [t[0],b]});
 function showTab(){tabs.forEach(function(t){t[1].classList.toggle('on',t[0]===tab);t[1].setAttribute('aria-selected',t[0]===tab?'true':'false')});pd.hidden=tab!=='d';pa.hidden=tab!=='a';pcd.hidden=tab!=='c';draw()}
 function stop(){if(timer){clearInterval(timer);timer=null;pb.textContent='Play'}}
 function pick(i){stop();pi=i;pbs.forEach(function(b,j){b.classList.toggle('on',j===i)});ins.innerHTML='';var p=procs[i];
  (p.in||[]).forEach(function(x,j){var inp=V.inp(ins,x[0],vals[i][j],x[2]||Math.max(6,String(vals[i][j]).length+2),function(){vals[i][j]=inp.value;clearTimeout(deb);deb=setTimeout(run,350)})});
  if(p.card)ins.appendChild(H('a',{class:'dv-link',href:'#op-'+p.card},'algorithm card ↑'));
  if(p.note)ins.appendChild(H('span',{class:'dv-pn'},tx(p.note)));
  run()}
 var codeFor=null;
 function run(){var p=procs[pi],T=new Rec(p.card);try{p.run(vals[pi].slice(),T);fr=T.f;if(!fr.length)DSV.err('Nothing to show.');now.classList.remove('bad')}
  catch(e){fr=[];now.classList.add('bad');now.innerHTML=e.user?esc(e.message):'Check the example: '+esc(e.message);dpan.innerHTML='';alog.innerHTML='';cnt.textContent='';if(!e.user&&window.console)console.error(e);return}
  alog.innerHTML='';fr.forEach(function(f,i){var li=H('li',{style:'padding-left:'+(f.d*14)+'px'},'<span class="dv-st">'+f.st+'</span>'+tx(f.t));li.addEventListener('click',function(){stop();go(i)});alog.appendChild(li)});
  codeFor=null;go(0)}
 function draw(){var f=fr[fi];if(!f)return;
  if(tab==='d'){panels(f.p,dpan);dvars.innerHTML=f.v.map(function(x){return '<span class="dv"><b>'+esc(String(x[1]))+'</b><i>'+esc(x[0])+'</i></span>'}).join(' ');dvars.hidden=!f.v.length;
   dout.innerHTML=f.out?'<span class="dv-ol">output</span> <code>'+esc(f.out)+'</code>':'';dout.hidden=!f.out}
  var g=cardStep(f.card,f.st),gh=g?'<span class="dv-st">'+f.st+'</span><span class="dv-gt">'+g+'</span>':'';
  if(tab==='a'){ahead.innerHTML=gh;[].forEach.call(alog.children,function(li,i){li.className=i===fi?'on':i<fi?'':'fut'});var li=alog.children[fi];
   if(li){var t=li.offsetTop-alog.offsetTop,b=t+li.offsetHeight;if(t<alog.scrollTop+20)alog.scrollTop=Math.max(0,t-40);else if(b>alog.scrollTop+alog.clientHeight-20)alog.scrollTop=b-alog.clientHeight+40}}
  if(tab==='c'){chead.innerHTML=gh;if(codeFor!==f.card){codeFor=f.card;cbox.innerHTML='';var c=document.getElementById('op-'+f.card);
    var pres=c?c.querySelectorAll('pre.al-code'):[];if(!pres.length)cbox.innerHTML='<p class="cap">No course code for this one (algorithm only).</p>';[].forEach.call(pres,function(p){cbox.appendChild(p.cloneNode(true))})}
   var first=null;[].forEach.call(cbox.querySelectorAll('.cl'),function(l){var on=!!l.dataset.s&&(' '+l.dataset.s+' ').indexOf(' '+f.st+' ')>=0;l.classList.toggle('on',on);if(on&&!first)first=l})}}
 function go(i){if(!fr.length)return;fi=Math.max(0,Math.min(fr.length-1,i));var f=fr[fi];
  now.innerHTML='<span class="dv-st" title="step '+f.st+' of the algorithm card">'+f.st+'</span>'+tx(f.t);cnt.textContent=(fi+1)+' / '+fr.length;draw()}
 el.addEventListener('mouseenter',function(){el._hv=1});el.addEventListener('mouseleave',function(){el._hv=0});
 document.addEventListener('keydown',function(e){if(!el._hv||!fr.length)return;var t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;
  if(e.key==='ArrowRight'){e.preventDefault();stop();go(fi+1)}else if(e.key==='ArrowLeft'){e.preventDefault();stop();go(fi-1)}});
 showTab();pick(0)};
})();
