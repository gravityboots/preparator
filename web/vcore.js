/* shared visual toolkit: lazy-initialised interactive diagrams */
var V=(function(){
var NS='http://www.w3.org/2000/svg',V={r:{}};
V.S=function(t,a,k){var e=document.createElementNS(NS,t);for(var x in a)e.setAttribute(x,a[x]);(k||[]).forEach(function(c){e.appendChild(typeof c==='object'?c:document.createTextNode(c))});return e};
V.H=function(t,a,h){var e=document.createElement(t);for(var x in a)e.setAttribute(x,a[x]);if(h!=null)e.innerHTML=h;return e};
V.esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')};
V.svg=function(el,w,h){var s=V.S('svg',{class:'vsvg'}),sa=s.setAttribute;s.setAttribute=function(k,v){sa.call(s,k,v);if(k==='viewBox')s.style.maxWidth=String(v).split(/\s+/)[2]+'px'};s.setAttribute('viewBox','0 0 '+w+' '+h);el.appendChild(s);return s};
V.box=function(s,x,y,w,h,label,cls,sub){var g=V.S('g',{class:'g '+(cls||'')},[V.S('rect',{x:x,y:y,width:w,height:h,rx:4,class:'b'}),V.S('text',{x:x+w/2,y:y+h/2+(sub?-2:4),'text-anchor':'middle',class:'t'},[label])]);if(sub)g.appendChild(V.S('text',{x:x+w/2,y:y+h/2+12,'text-anchor':'middle',class:'t s'},[sub]));s.appendChild(g);return g};
V.txt=function(s,x,y,str,cls,anc){var t=V.S('text',{x:x,y:y,'text-anchor':anc||'middle',class:'t '+(cls||'')},[String(str)]);s.appendChild(t);return t};
V.edge=function(s,x1,y1,x2,y2,trim,cls,q){var dx=x2-x1,dy=y2-y1,L=Math.sqrt(dx*dx+dy*dy)||1,t=trim||0,a=x1+dx/L*t,b=y1+dy/L*t,c=x2-dx/L*t,d=y2-dy/L*t,p;
 if(q){var mx=(a+c)/2-dy/L*q,my=(b+d)/2+dx/L*q;p=V.S('path',{d:'M'+a+','+b+' Q'+mx+','+my+' '+c+','+d,class:'ln '+(cls||''),'marker-end':'url(#var)'})}
 else p=V.S('path',{d:'M'+a+','+b+' L'+c+','+d,class:'ln '+(cls||''),'marker-end':'url(#var)'});s.appendChild(p);return p};
V.ctl=function(el){var d=V.H('div',{class:'vc'});el.appendChild(d);return d};
V.btn=function(p,l,f){var b=V.H('button',{type:'button'},l);b.addEventListener('click',f);p.appendChild(b);return b};
V.inp=function(p,l,v,w,f){var L=V.H('label',{},l+' '),i=V.H('input',{value:v,size:w||6,'aria-label':l});L.appendChild(i);p.appendChild(L);if(f)i.addEventListener('input',f);return i};
V.sel=function(p,l,o,f){var L=V.H('label',{},l?l+' ':''),s=V.H('select',{'aria-label':l||'option'});o.forEach(function(x){var a=x.split('='),op=V.H('option',{value:a[0]},a[1]||a[0]);s.appendChild(op)});L.appendChild(s);p.appendChild(L);if(f)s.addEventListener('change',f);return s};
V.cap=function(el){var c=V.H('div',{class:'cap'});el.appendChild(c);return c};
V.out=function(el){var c=V.H('div',{class:'vo'});el.appendChild(c);return c};
V.nums=function(s){return String(s).split(/[\s,;]+/).filter(function(x){return x!==''}).map(Number).filter(function(x){return !isNaN(x)})};
V.fx=function(x,d){if(!isFinite(x))return String(x);var p=Math.pow(10,d==null?3:d);return String(Math.round(x*p)/p)};
/* stepper: draw(i) returns caption html */
V.step=function(el,n,draw,ms){var i=0,t=null,c=V.ctl(el),cap=V.cap(el),st={n:n,ctl:c,cap:cap};
 function stop(){if(t){clearInterval(t);t=null;pb.textContent='Play'}}
 st.go=function(k){i=Math.max(0,Math.min(st.n-1,k));var s=draw(i);cap.innerHTML='<b>'+(i+1)+'/'+st.n+'</b> '+(s||'')};
 V.btn(c,'⏮',function(){stop();st.go(0)});V.btn(c,'◀ Back',function(){stop();st.go(i-1)});V.btn(c,'Next ▶',function(){stop();st.go(i+1)});
 var pb=V.btn(c,'Play',function(){if(t){stop();return}if(i>=st.n-1)st.go(0);pb.textContent='Pause';t=setInterval(function(){if(i>=st.n-1)stop();else st.go(i+1)},ms||1100)});
 st.stop=stop;return st};
/* generic formula calculator */
V.calc=function(el,fields,fn){var c=V.ctl(el),o=V.out(el),ins=fields.map(function(f){var a=f.split('=');return V.inp(c,a[0],a[1],a[2]||6,run)});
 function run(){try{o.innerHTML=fn(ins.map(function(i){return i.value}))}catch(e){o.innerHTML='<span class="bad">Check the inputs.</span>'}}run();return{run:run,ctl:c,out:o,ins:ins}};
/* binary tree layout + draw. node:{k,l,r,c(lass),s(ub)} */
V.tree=function(s,root,o){o=o||{};var dx=o.dx||38,dy=o.dy||46,n=0,ns=[],md=0;
 (function w(t,d){if(!t)return;w(t.l,d+1);t._x=20+dx*n++;t._y=24+dy*d;if(d>md)md=d;ns.push(t);w(t.r,d+1)})(root,0);
 var W=Math.max(o.minw||200,40+dx*Math.max(n-1,0)),Hh=48+dy*md+(o.pad||0);s.setAttribute('viewBox','0 0 '+W+' '+Hh);s.innerHTML='';
 var off=(W-(40+dx*Math.max(n-1,0)))/2;ns.forEach(function(t){t._x+=off});
 ns.forEach(function(t){[t.l,t.r].forEach(function(c){if(c){var L=Math.sqrt(Math.pow(c._x-t._x,2)+Math.pow(c._y-t._y,2))||1,rr=(o.r||15),ux=(c._x-t._x)/L*rr,uy=(c._y-t._y)/L*rr;s.appendChild(V.S('line',{x1:t._x+ux,y1:t._y+uy,x2:c._x-ux,y2:c._y-uy,class:'ln '+(c.e||'')}))}})});
 ns.forEach(function(t){var g=V.S('g',{class:'g '+(t.c||'')},[V.S('circle',{cx:t._x,cy:t._y,r:o.r||15,class:'b'}),V.S('text',{x:t._x,y:t._y+4,'text-anchor':'middle',class:'t'},[String(t.k)])]);if(t.s!=null)g.appendChild(V.S('text',{x:t._x+(o.r||15)+3,y:t._y-9,class:'t s g2'},[String(t.s)]));s.appendChild(g)});
 return{w:W,h:Hh,nodes:ns}};
/* row of cells */
V.arr=function(s,x,y,vals,o){o=o||{};var w=o.w||34,h=o.h||28;vals.forEach(function(v,i){V.box(s,x+i*w,y,w,h,v==null?'':v,(o.hi&&o.hi[i])||'');if(o.idx)V.txt(s,x+i*w+w/2,y+h+13,o.idx===true?i:o.idx[i],'s dim')});return x+vals.length*w};
/* ---- generic widgets ---- */
V.r.flow=function(el,a){var st=a.split('|').map(function(x){return x.split('::')}),w=V.H('div',{class:'flow'});el.appendChild(w);
 var bs=st.map(function(x,i){if(i)w.appendChild(V.H('span',{class:'fa'},'→'));var b=V.H('span',{class:'fb'},V.esc(x[0]));w.appendChild(b);return b});
 V.step(el,st.length,function(i){bs.forEach(function(b,j){b.className='fb'+(j===i?' on':j<i?' done':'')});return V.esc(st[i][1]||st[i][0])}).go(0)};
V.r.seq=function(el,a){var p=a.split('|'),who=p[0].split(','),ms=p.slice(1).map(function(m){var x=m.split('::'),h=x[0].match(/^(\d)([<>])(\d):?(.*)$/);return{f:+h[1],t:+h[3],l:h[4],c:x[1]||''}}),
 W=520,H=58+ms.length*34,s=V.svg(el,W,H),xs=who.map(function(_,i){return 70+i*(W-140)/Math.max(1,who.length-1)});
 who.forEach(function(n,i){V.box(s,xs[i]-58,6,116,26,n,'h2');s.appendChild(V.S('line',{x1:xs[i],y1:32,x2:xs[i],y2:H-6,class:'ln dash'}))});
 var gs=ms.map(function(m,i){var y=58+i*34,g=V.S('g',{class:'g'});s.appendChild(g);if(m.f===m.t){g.appendChild(V.S('text',{x:xs[m.f]+8,y:y+4,class:'t'},[m.l]))}else{var d=m.t>m.f?1:-1;g.appendChild(V.S('path',{d:'M'+(xs[m.f]+4*d)+','+y+' L'+(xs[m.t]-6*d)+','+y,class:'ln','marker-end':'url(#var)'}));g.appendChild(V.S('text',{x:(xs[m.f]+xs[m.t])/2,y:y-6,'text-anchor':'middle',class:'t'},[m.l]))}return g});
 V.step(el,ms.length,function(i){gs.forEach(function(g,j){g.setAttribute('class','g '+(j===i?'hi':j<i?'':'off'))});return V.esc(ms[i].c||ms[i].l)}).go(0)};
V.r.trace=function(el,a){var rows=a.split('|').map(function(r){return r.split('~')}),caps=[],t=V.H('table',{class:'vt'});el.appendChild(t);
 var trs=rows.map(function(r,i){var c=r[r.length-1].split('::');r[r.length-1]=c[0];caps.push(c[1]||'');var tr=V.H('tr',{},r.map(function(x){return(i?'<td>':'<th>')+V.esc(x)+(i?'</td>':'</th>')}).join(''));t.appendChild(tr);return tr});
 V.step(el,rows.length-1,function(i){trs.forEach(function(tr,j){if(j)tr.className=j-1===i?'on':j-1<i?'':'off'});return V.esc(caps[i+1])}).go(0)};
V.init=function(root){(root||document).querySelectorAll('.viz[data-v]').forEach(function(el){if(el._v||el.offsetParent===null)return;var f=V.r[el.getAttribute('data-v')];
 if(!f){if(!el.querySelector('.cap'))el.appendChild(V.H('div',{class:'cap'},'This visual did not load. Reload the page (Ctrl+Shift+R).'));return}   /* its widget script is missing: say so, retry on the next open */
 el.textContent='';el._v=1;
 try{f(el,el.getAttribute('data-a')||'')}catch(e){el.appendChild(V.H('div',{class:'cap'},'Visual failed to load.'));if(window.console)console.error('viz',el.getAttribute('data-v'),e)}})};
document.addEventListener('toggle',function(e){if(e.target.open)V.init(e.target)},true);
document.addEventListener('DOMContentLoaded',function(){var d=V.S('svg',{width:0,height:0,style:'position:absolute'},[V.S('defs',{},[V.S('marker',{id:'var',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'},[V.S('path',{d:'M0,1L10,5L0,9z',class:'arh'})])])]);document.body.appendChild(d);V.init(document)});
window.addEventListener('load',function(){V.init(document)});
return V})();
