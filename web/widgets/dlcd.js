/* DLCD widgets */
(function(){var S=V.S,H=V.H;
function redo(el,fields,fn,sels){var c=V.ctl(el),d=H('div',{}),ins,ss;el.appendChild(d);
 function run(){d.innerHTML='';try{fn(d,ins.map(function(i){return i.value}),(ss||[]).map(function(x){return x.value}))}catch(e){d.innerHTML='<div class="cap"><span class="bad">Check the input.</span></div>'}}
 ins=fields.map(function(f){var a=f.split('=');return V.inp(c,a[0],a[1],a[2]||6,run)});ss=(sels||[]).map(function(o){return V.sel(c,o[0],o.slice(1),run)});run()}
function bin(n,w){var s=(n>>>0).toString(2);while(s.length<w)s='0'+s;return s.slice(-w)}
function hex(n,w){var s=(n>>>0).toString(16).toUpperCase();while(s.length<(w||8))s='0'+s;return '0x'+s}
function num(s){s=String(s).trim().replace(/_/g,'');var neg=s[0]==='-';if(neg)s=s.slice(1);var v=/^0x/i.test(s)?parseInt(s,16):/^0b/i.test(s)?parseInt(s.slice(2),2):parseInt(s,10);if(isNaN(v))throw 0;return neg?-v:v}
/* ---------- gate-level diagrams (Units 1–2): click an input box to flip it; a wire at 1 is green, Z dashed, X red ---------- */
function LP(p){return 'M'+p.map(function(q){return q[0]+','+q[1]}).join(' L')}
function Ltx(par,x,y,t,cls,anc){var q=String(t).split('_'),e=V.S('text',{x:x,y:y,class:cls||'lb','text-anchor':anc||'start'},[q[0]]);if(q[1])e.appendChild(V.S('tspan',{dy:3,class:'sb'},[q[1]]));par.appendChild(e);return e}
function Lwire(par,pts,dots){var g=V.S('g',{class:'w'});g.appendChild(V.S('path',{d:LP(pts),class:'wl'}));(dots||[]).forEach(function(d){g.appendChild(V.S('circle',{cx:d[0],cy:d[1],r:2.6,class:'dt'}))});par.appendChild(g);return g}
function Lval(g,x){g.setAttribute('class','w'+(x===1?' on':x==='z'?' z':x==='x'?' x':''))}
function Lpoly(p){return V.S('polygon',{points:p.map(function(q){return q.join(',')}).join(' '),class:'bx'})}
function Lrect(x,y,w,h,rx){return V.S('rect',{x:x,y:y,width:w,height:h,rx:rx||3,class:'bx'})}
function Lctl(par,pts){var g=V.S('g',{class:'c'});g.appendChild(V.S('path',{d:LP(pts),class:'cwl'}));par.appendChild(g);return g}
function Lsv(par,w,h){var s=V.svg(par,w,h);s.classList.add('scd');return s}
/* gate pointing right, centred on y; returns its group, output point o and input pins i */
function Lgate(par,t,x,y,n,w,h){var tri=/^(not|notl|buf)$/.test(t),bub=/^(nand|nor|xnor|not|notl)$/.test(t),g=V.S('g',{class:'gt'}),d,ox,ins=[],i,c,top,r;
 n=n||2;w=w||(tri?24:34);h=h||(tri?22:Math.max(28,n*14));top=y-h/2;c=w*.28;
 if(t==='notl'){g.appendChild(V.S('path',{d:'M'+(x+w)+','+top+' L'+(x+6)+','+y+' L'+(x+w)+','+(top+h)+' Z',class:'bx'}));g.appendChild(V.S('circle',{cx:x+3,cy:y,r:3,class:'bx'}));par.appendChild(g);return{g:g,o:[x,y],i:[[x+w,y]]}}
 if(tri){ox=x+w-(bub?6:0);d='M'+x+','+top+' L'+ox+','+y+' L'+x+','+(top+h)+' Z';ins=[[x,y]]}
 else if(/or/.test(t)){ox=x+w;d='M'+x+','+top+' Q'+(x+w*.6)+','+top+' '+ox+','+y+' Q'+(x+w*.6)+','+(top+h)+' '+x+','+(top+h)+' Q'+(x+c)+','+y+' '+x+','+top+' Z';
  for(i=0;i<n;i++){var s=(i+.5)/n;ins.push([x+(t.charAt(0)==='x'?-6:0)+2*s*(1-s)*c,top+h*s])}}
 else{r=h/2;ox=x+w;d='M'+x+','+top+' H'+(ox-r)+' A'+r+','+r+' 0 0 1 '+(ox-r)+','+(top+h)+' H'+x+' Z';for(i=0;i<n;i++)ins.push([x,top+h*(i+.5)/n])}
 g.appendChild(V.S('path',{d:d,class:'bx'}));if(t.charAt(0)==='x')g.appendChild(V.S('path',{d:'M'+(x-6)+','+top+' Q'+(x-6+c)+','+y+' '+(x-6)+','+(top+h),class:'ckl'}));
 if(bub){g.appendChild(V.S('circle',{cx:ox+3,cy:y,r:3,class:'bx'}));ox+=6}par.appendChild(g);return{g:g,o:[ox,y],i:ins}}
/* 2:1 mux pointing right: input 0 above, 1 below, select from underneath */
function Lmux(par,x,y,h){var g=V.S('g',{class:'gt'});g.appendChild(Lpoly([[x,y-h/2],[x+24,y-h/2+8],[x+24,y+h/2-8],[x,y+h/2]]));Ltx(g,x+4,y-h/4-3,'0','bt');Ltx(g,x+4,y+h/4+10,'1','bt');
 var mi=[y-h/4,y+h/4].map(function(yy){var p=V.S('path',{d:LP([[x,yy],[x+24,y]]),class:'mi'});g.appendChild(p);return p});par.appendChild(g);return{g:g,o:[x+24,y],i:[[x,y-h/4],[x,y+h/4],[x+12,y+h/2-4]],mi:mi}}
/* block with named left pins (">" draws a clock wedge) and one output */
function Lbox(par,x,y,w,h,sp){var g=V.S('g',{class:'gt'});g.appendChild(Lrect(x,y,w,h,4));
 var ins=sp.p.map(function(p){var yy=y+p[1];if(p[0]==='>')g.appendChild(V.S('path',{d:'M'+x+','+(yy-5)+' l7,5 l-7,5',class:'ckl'}));else Ltx(g,x+5,yy+4,p[0],'bt');return[x,yy]});
 Ltx(g,x+w-5,y+sp.q[1]+4,sp.q[0],'bt','end');if(sp.l)Ltx(g,x+w/2,y+h/2+(sp.s?0:4),sp.l,'bn','middle');if(sp.s)Ltx(g,x+w/2,y+h/2+14,sp.s,'bt','middle');par.appendChild(g);return{g:g,o:[x+w,y+sp.q[1]],i:ins}}
/* click-to-flip input box centred on (x,y), label left (default), 't' above or 'r' right */
function Lin(par,x,y,lab,fn,lp){var g=V.S('g',{class:'blk lin',tabindex:'0',role:'button','aria-label':'flip '+lab.replace('_','')}),t;g.appendChild(Lrect(x-11,y-9,22,18,4));t=Ltx(g,x,y+4,'0','bn','middle');par.appendChild(g);
 Ltx(par,lp==='t'?x:lp==='r'?x+16:x-16,lp==='t'?y-14:y+4,lab,'lb',lp==='t'?'middle':lp==='r'?'start':'end');
 g.addEventListener('click',fn);g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}});
 return function(v){t.textContent=v;g.setAttribute('class','blk lin'+(v===1?' sel':''))}}
function Lout(par,x,y,lab){var g=V.S('g',{class:'gt'}),t;g.appendChild(Lrect(x-11,y-9,22,18,4));t=Ltx(g,x,y+4,'','bn','middle');par.appendChild(g);if(lab)Ltx(par,x+16,y+4,lab,'lb');
 return function(v){t.textContent=v===1||v===0?v:String(v).toUpperCase();g.setAttribute('class','gt'+(v===1?' sel':v==='x'?' bad':''))}}
/* a netlist drawn and simulated: o.in [[name,x,y,label,'t'|'r'|'fix']], o.g [[id,type,x,y,[sources],w,h,fn(values,prev),boxspec]],
   o.w [[signal,[points: [x,y] | 'input' | 'gate' (its output) | 'gate.k' (input pin k) | number (vertical jog at that x)],dots]],
   o.out [[signal,x,y,label]], o.lab [[x,y,text,cls,anchor]], o.v start values, o.pre(v) before each settle, o.key(id,v) gates to outline, o.cap(v), o.flip(name) */
function Lckt(par,o){var v=o.v||{},G={},I={},W=[],IN=[],OU=[],gw=V.S('g',{}),gg=V.S('g',{});par.appendChild(gw);par.appendChild(gg);
 o.g.forEach(function(d){var t=d[1],r=t==='mux'?Lmux(gg,d[2],d[3],d[6]||56):t==='box'?Lbox(gg,d[2],d[3],d[5],d[6],d[8]):t==='none'?{o:[d[2],d[3]],i:[]}:Lgate(gg,t,d[2],d[3],d[4].length,d[5],d[6]);G[d[0]]=r;if(!(d[0]in v))v[d[0]]=0});
 o.in.forEach(function(d){var nm=d[0],fix=d[4]==='fix';I[nm]=[d[1]+(fix?14:11),d[2]];if(!(nm in v))v[nm]=0;
  if(fix)Ltx(gg,d[1]+11,d[2]+4,d[3]||nm,'lb','end');else IN.push([nm,Lin(gg,d[1],d[2],d[3]||nm,function(){if(o.flip)o.flip(nm);else{v[nm]=1-v[nm];draw()}},d[4])])});
 function pt(s){var k=s.split('.');return k.length>1?G[k[0]].i[+k[1]]:G[s]?G[s].o:I[s]}
 o.w.forEach(function(d){var a=d[1],r=[];a.forEach(function(p,k){var q=typeof p==='string'?pt(p):p;if(typeof q==='number'){var nx=a[k+1];nx=typeof nx==='string'?pt(nx):nx;r.push([q,r[r.length-1][1]],[q,nx[1]])}else r.push(q)});W.push([d[0],Lwire(gw,r,d[2])])});
 (o.out||[]).forEach(function(d){OU.push([d[0],Lout(gg,d[1],d[2],d[3])])});
 (o.lab||[]).forEach(function(d){Ltx(gg,d[0],d[1],d[2],d[3]||'bt',d[4]||'middle')});
 function gv(d,a,prev){if(d[7])return d[7](a,prev);var t=d[1];if(t==='mux')return a[2]===1?a[1]:a[0];a=a.map(function(x){return x===1});
  var b=t.replace(/^n(?=and|or)/,'').replace(/^xn/,'x').replace('notl','not'),r=b==='and'?a.every(Boolean):b==='or'?a.some(Boolean):b==='xor'?a.filter(Boolean).length%2===1:b==='not'?!a[0]:a[0];
  if(/^(nand|nor|xnor)$/.test(t))r=!r;return r?1:0}
 function draw(){if(o.pre)o.pre(v);for(var it=0;it<16;it++){var ch=0;o.g.forEach(function(d){var r=gv(d,d[4].map(function(s){return v[s]}),v[d[0]]);if(r!==v[d[0]]){v[d[0]]=r;ch=1}});if(!ch)break}
  W.forEach(function(w){Lval(w[1],v[w[0]])});IN.forEach(function(x){x[1](v[x[0]])});OU.forEach(function(x){x[1](v[x[0]])});
  o.g.forEach(function(d){var r=G[d[0]];if(r.mi)r.mi.forEach(function(p,i){p.setAttribute('class','mi'+((v[d[4][2]]===1?1:0)===i?' on':''))});if(r.g)r.g.setAttribute('class','gt'+(o.key&&o.key(d[0],v)?' key':''))});
  if(o.cap)o.cap(v)}
 draw();return{v:v,draw:draw}}
/* the ALU of the Unit 4 processors (slides' Fig. 5.15), shared by the U2 ALU card and the single-cycle widget's ALU tab;
   s = {A, B, bb, sum, y, zero} already formatted for display */
function aluSvg(F,s){var d=V.H('div',{}),sv=Lsv(d,440,322),f=F&3,inv=F>>2,R={};
 [['a0',[[150,22],[150,150]],[[150,150]]],['aad',[[150,150],[150,170]]],['ah1',[[150,150],[287,150]],[[287,150]]],['ado',[[287,150],[287,170]]],['ah2',[[287,150],[347,150],[347,170]]],
  ['b0',[[300,22],[300,40]],[[300,40]]],['bs',[[300,40],[300,100]]],['bi',[[300,40],[260,40],[260,56]]],['bi2',[[260,84],[260,100]]],['bb',[[280,118],[280,140]],[[280,140]]],
  ['bad',[[280,140],[210,140],[210,170]]],['bh1',[[280,140],[303,140]],[[303,140]]],['bdo',[[303,140],[303,170]]],['bh2',[[303,140],[363,140],[363,170]]],
  ['s',[[180,200],[180,250]],[[180,216]]],['slt',[[180,216],[130,216],[130,224]]],['slt2',[[130,242],[130,250]]],['yo',[[295,202],[295,250]]],['ya',[[355,201],[355,250]]],['y',[[245,270],[245,300]]]].forEach(function(w){R[w[0]]=Lwire(sv,w[1],w[2])});
 var on={a0:1,b0:1,bb:1,y:1};on[inv?'bi':'bs']=1;if(inv)on.bi2=1;if(f>=2){on.aad=on.bad=on.s=1;if(f===3)on.slt=on.slt2=1}else{on.ah1=on.bh1=1;if(f===1)on.ado=on.bdo=1;else on.ah2=on.bh2=1}
 for(var k in R)R[k].setAttribute('class','w'+(on[k]?' on':''));
 function gb(shape,lab,used){var g=V.S('g',{class:'blk'+(used?'':' dim2')});g.appendChild(shape);sv.appendChild(g);if(lab)Ltx(g,lab[0],lab[1],lab[2],lab[3]||'bn','middle');return g}
 gb(Lpoly([[250,56],[270,56],[260,76]]),0,inv);gb(V.S('circle',{cx:260,cy:80,r:4,class:'bx'}),0,inv);
 var m2=gb(Lpoly([[245,100],[315,100],[305,118],[255,118]]),0,1);Ltx(m2,260,112,'1','bt','middle');Ltx(m2,300,112,'0','bt','middle');m2.appendChild(V.S('path',{d:LP([[inv?260:300,100],[280,118]]),class:'mi on'}));
 gb(Lpoly([[130,170],[175,170],[180,178],[185,170],[230,170],[215,200],[145,200]]),[180,193,'+'],f>=2);
 gb(V.S('path',{d:'M280,170 Q295,178 310,170 Q310,190 295,202 Q280,190 280,170 Z',class:'bx'}),0,f===1);
 gb(V.S('path',{d:'M340,170 H370 V186 A15,15 0 0 1 340,186 Z',class:'bx'}),0,f===0);
 gb(Lrect(116,224,28,18),[130,237,'ZE','bt'],f===3);
 var m4=gb(Lpoly([[110,250],[380,250],[366,270],[124,270]]),0,1),X=[355,295,180,130];[3,2,1,0].forEach(function(i){Ltx(m4,X[i],263,String(i),'bt','middle')});m4.appendChild(V.S('path',{d:LP([[X[f],250],[245,270]]),class:'mi on'}));
 Lctl(sv,[[310,109],[392,109]]).setAttribute('class','c'+(inv?' on':''));Ltx(sv,396,113,'F_2','cl');Ltx(sv,396,128,String(inv),'cv');
 Lctl(sv,[[230,185],[244,185]]).setAttribute('class','c'+(inv?' on':''));Ltx(sv,248,189,'C_in','cl');
 Lctl(sv,[[373,260],[400,260]]).setAttribute('class','c on');Ltx(sv,404,264,'F_1:0','cl');Ltx(sv,404,280,bin(f,2),'cv');
 [[150,14,s.la||'A = SrcA'],[300,14,s.lb||'B = SrcB']].forEach(function(l){Ltx(sv,l[0],l[1],l[2],'lb','middle')});Ltx(sv,136,212,'[31]','bt');Ltx(sv,186,233,'S','lb');
 Ltx(sv,156,64,s.A,'vl');Ltx(sv,inv?266:306,inv?36:72,s.B,'vl');Ltx(sv,286,134,s.bb,'vl');if(f>=2)Ltx(sv,186,246,s.sum,'vl');Ltx(sv,251,296,(s.ly||'Y = ALUResult')+' = '+s.y,'vl');
 Ltx(sv,251,314,'Zero = (Y == 0) = '+s.zero,'cl');return d}
/* ---------- Quine-McCluskey + K-map ---------- */
function qm(n,ones,dcs){if(!ones.length)return{t:[],s:'0'};var cur={},pis={},k;ones.concat(dcs).forEach(function(v){cur[v+':0']={v:v,m:0}});
 while(Object.keys(cur).length){var keys=Object.keys(cur),used={},nx={};for(var i=0;i<keys.length;i++)for(var j=i+1;j<keys.length;j++){var a=cur[keys[i]],b=cur[keys[j]];if(a.m!==b.m)continue;var d=a.v^b.v;if(d&&!(d&(d-1))){used[keys[i]]=used[keys[j]]=1;var t={v:a.v&~d,m:a.m|d};nx[t.v+':'+t.m]=t}}
  keys.forEach(function(q){if(!used[q])pis[q]=cur[q]});cur=nx}
 var P=Object.keys(pis).map(function(q){return pis[q]}).filter(function(p){return ones.some(function(o){return(o&~p.m)===p.v})});
 function cov(set){return ones.every(function(o){return set.some(function(p){return(o&~p.m)===p.v})})}function lits(set){return set.reduce(function(t,p){var c=0;for(var i=0;i<n;i++)if(!(p.m>>i&1))c++;return t+c},0)}
 var best=null;if(P.length<=14){for(var sz=1;sz<=P.length&&!best;sz++){(function rec(st,set){if(set.length===sz){if(cov(set)&&(!best||lits(set)<lits(best)))best=set.slice();return}for(var i=st;i<P.length;i++){set.push(P[i]);rec(i+1,set);set.pop()}})(0,[])}}
 else{best=[];var left=ones.slice();while(left.length){var bp=P[0],bc=-1;P.forEach(function(p){var c=left.filter(function(o){return(o&~p.m)===p.v}).length;if(c>bc){bc=c;bp=p}});best.push(bp);left=left.filter(function(o){return(o&~bp.m)!==bp.v})}}
 function str(p){var s='';for(var i=n-1;i>=0;i--)if(!(p.m>>i&1))s+='ABCD'[n-1-i]+((p.v>>i&1)?'':'′');return s||'1'}
 return{t:best,s:best.map(str).join(' + '),str:str,pis:P}}
V.r.kmap=function(el,a){var n=+a||4,cells=[],c=V.ctl(el),o=V.out(el),cap=V.cap(el),G2=[0,1,3,2],G1=[0,1],mi,di,sel;
 sel=V.sel(c,'variables',['4','3','2'],function(e){n=+e.target.value;cells=[];for(var i=0;i<1<<n;i++)cells.push(0);draw()});sel.value=String(n);
 mi=V.inp(c,'Σm',n===4?'0,2,5,7,8,10,13,15':'2,3,5,7',20,function(){parse()});di=V.inp(c,'don\'t cares','',8,function(){parse()});
 function parse(){cells=[];for(var i=0;i<1<<n;i++)cells.push(0);V.nums(mi.value).forEach(function(x){if(x<1<<n)cells[x]=1});V.nums(di.value).forEach(function(x){if(x<1<<n)cells[x]=2});draw(true)}
 function draw(keep){var ones=[],dcs=[];cells.forEach(function(v,i){if(v===1)ones.push(i);if(v===2)dcs.push(i)});if(!keep){mi.value=ones.join(',');di.value=dcs.join(',')}
  var rb=n===4?2:1,cb=n-rb,rows=rb===2?G2:G1,cols=cb===2?G2:G1,r=qm(n,ones,dcs),names='ABCD'.slice(0,n),h='<table><tr><th>'+names.slice(0,rb)+' \\ '+names.slice(rb)+'</th>'+cols.map(function(x){return '<th>'+bin(x,cb)+'</th>'}).join('')+'</tr>';
  rows.forEach(function(ri){h+='<tr><th>'+bin(ri,rb)+'</th>'+cols.map(function(ci){var m=(ri<<cb)|ci,v=cells[m];return '<td data-m="'+m+'" style="cursor:pointer;min-width:44px;height:36px;font-size:15px" class="'+(v===1?'hi':v===2?'am':'')+'">'+(v===2?'X':v)+'<sub style="opacity:.5;font-size:9px"> '+m+'</sub></td>'}).join('')+'</tr>'});
  var zs=[];cells.forEach(function(v,i){if(v===0)zs.push(i)});
  o.innerHTML=h+'</table><div style="margin-top:8px">Minimal SOP: <b style="font-family:var(--mono);font-size:15px">Y = '+r.s+'</b></div>'+(r.t.length?'<div style="margin-top:4px">'+r.t.map(function(p){var cv=[];for(var i=0;i<1<<n;i++)if((i&~p.m)===p.v)cv.push(i);return '<span class="chip hi">'+r.str(p)+' covers '+cv.join(',')+'</span>'}).join('')+'</div>':'');
  cap.innerHTML='Click a cell to cycle 0 → 1 → X. Rows and columns are in <b>Gray code</b> (00, 01, 11, 10), so neighbours differ in one variable and the edges wrap around. Each group is a power of two in size; a group of 2^k cells drops k variables. Canonical forms: Σm('+ones.join(',')+')'+(zs.length&&zs.length<12?' = ΠM('+zs.join(',')+')':'')+'. '+(r.pis?r.pis.length+' prime implicant(s); '+r.t.length+' used.':'')}
 o.addEventListener('click',function(e){var t=e.target.closest?e.target.closest('td[data-m]'):null;if(t){var m=+t.getAttribute('data-m');cells[m]=(cells[m]+1)%3;draw()}});parse()};
/* ---------- gates ---------- */
V.r.gates=function(el){var G={AND:function(a,b){return a&b},OR:function(a,b){return a|b},NAND:function(a,b){return 1-(a&b)},NOR:function(a,b){return 1-(a|b)},XOR:function(a,b){return a^b},XNOR:function(a,b){return 1-(a^b)},NOT:function(a){return 1-a},BUF:function(a){return a}},
 E={AND:'AB',OR:'A + B',NAND:'(AB)′',NOR:'(A + B)′',XOR:'A ⊕ B',XNOR:'(A ⊕ B)′',NOT:'A′',BUF:'A'},N={AND:'1 only when all inputs are 1.',OR:'1 when any input is 1.',NAND:'0 only when all inputs are 1. Universal gate.',NOR:'1 only when all inputs are 0. Universal gate.',XOR:'1 when the inputs differ: an odd number of 1s (parity).',XNOR:'1 when the inputs are equal.',NOT:'Inverts.',BUF:'Logically nothing; restores signal strength.'},
 g='AND',A=0,B=0,c=V.ctl(el),o=V.out(el),cap=V.cap(el);V.sel(c,'gate',Object.keys(G),function(e){g=e.target.value;draw()});var ba=V.btn(c,'A = 0',function(){A=1-A;draw()}),bb=V.btn(c,'B = 0',function(){B=1-B;draw()});
 function draw(){var one=g==='NOT'||g==='BUF';ba.textContent='A = '+A;bb.textContent='B = '+B;bb.style.display=one?'none':'';var h='<table><tr><th>A</th>'+(one?'':'<th>B</th>')+'<th>Y = '+E[g]+'</th></tr>';
  (one?[[0],[1]]:[[0,0],[0,1],[1,0],[1,1]]).forEach(function(r){var on=r[0]===A&&(one||r[1]===B);h+='<tr><td class="'+(on?'hi':'')+'">'+r[0]+'</td>'+(one?'':'<td class="'+(on?'hi':'')+'">'+r[1]+'</td>')+'<td class="'+(on?'hi':'')+'"><b>'+G[g](r[0],r[1])+'</b></td></tr>'});o.innerHTML=h+'</table>';cap.innerHTML='<b>'+g+'</b>: '+N[g]}draw()};
/* ---------- mux / decoder: gate level (select lines and their inverses run down as rails) + truth table ---------- */
V.r.mux=function(el,a){var dec=a==='dec',S1=dec?'A1':'S1',S0=dec?'A0':'S0',sv,o,cap,v={},R={},k,
 sig={150:S1,170:'n1',190:S0,210:'n0'},ins=[[S1,40,22,S1.charAt(0)+'_1'],[S0,40,74,S0.charAt(0)+'_0']],g=[['n1','not',92,44,[S1]],['n0','not',92,96,[S0]]],out=[],
 w=[[S1,[S1,[150,22]],[[80,22]]],[S1,[[80,22],[80,44],'n1.0']],['n1',['n1',[170,44]]],[S0,[S0,[190,74]],[[80,74]]],[S0,[[80,74],[80,96],'n0.0']],['n0',['n0',[210,96]]]];
 el.classList.add('scp','lgd');sv=Lsv(el,dec?380:450,dec?275:320);o=V.out(el);cap=V.cap(el);
 function tap(x,y,pin){(R[x]=R[x]||[]).push(y);w.push([sig[x],[[x,y],pin]])}
 for(k=0;k<4;k++){var c=dec?130+40*k:140+50*k,x1=k>>1?150:170,x0=k&1?190:210,id='a'+k;
  if(dec){g.push([id,'and',250,c,[sig[x1],sig[x0]]]);tap(x1,c-7,id+'.0');tap(x0,c+7,id+'.1');w.push([id,[id,[309,c]]]);out.push([id,320,c,'Y_'+k])}
  else{ins.push(['D'+k,40,c-14,'D_'+k]);v['D'+k]=[0,1,1,0][k];g.push([id,'and',250,c,['D'+k,sig[x1],sig[x0]],34,42]);w.push(['D'+k,['D'+k,id+'.0']]);tap(x1,c,id+'.1');tap(x0,c+14,id+'.2');w.push([id,[id,[312,298,298,312][k],'y.'+k]])}}
 if(!dec){g.push(['y','or',330,215,['a0','a1','a2','a3'],34,56]);w.push(['y',['y',[401,215]]]);out.push(['y',412,215,'Y'])}
 [[150,22],[170,44],[190,74],[210,96]].forEach(function(p){var ys=R[p[0]].sort(function(x,y){return x-y});w.push([sig[p[0]],[p,[p[0],ys[ys.length-1]]],ys.slice(0,-1).map(function(y){return[p[0],y]})])});
 Lckt(sv,{in:ins,g:g,w:w,out:out,v:v,key:function(id,v){return id==='a'+(2*v[S1]+v[S0])},cap:function(v){var k=2*v[S1]+v[S0];
  if(dec){o.innerHTML='<table><tr><th>A1</th><th>A0</th><th>Y3</th><th>Y2</th><th>Y1</th><th>Y0</th></tr>'+[0,1,2,3].map(function(r){return '<tr>'+[r>>1,r&1,r===3?1:0,r===2?1:0,r===1?1:0,r===0?1:0].map(function(x){return '<td class="'+(r===k?'hi':'')+'">'+x+'</td>'}).join('')+'</tr>'}).join('')+'</table>';
   cap.innerHTML='Click A1 or A0. Input '+v[S1]+v[S0]+' → only <b>Y'+k+'</b> is 1 (one-hot): each AND gate checks for one input pattern, so each output is one <b>minterm</b> and OR-ing outputs builds any function. An N-input decoder has 2^N outputs.'}
  else{o.innerHTML='<table><tr><th>S1 S0</th><th>Y</th></tr>'+[0,1,2,3].map(function(r){return '<tr><td class="'+(r===k?'hi':'')+'">'+bin(r,2)+'</td><td class="'+(r===k?'hi':'')+'">D'+r+' = '+v['D'+r]+'</td></tr>'}).join('')+'</table>';
   cap.innerHTML='Click any input box. Select = '+v[S1]+v[S0]+' opens only the <b>blue AND gate</b>, so Y = D'+k+' = <b>'+v['D'+k]+'</b>: Y = D0·S1′S0′ + D1·S1′S0 + D2·S1S0′ + D3·S1S0. N:1 needs log₂N select lines; with the truth-table column on D0–D3 it implements any 2-input function (a lookup table).'}}})};
/* ---------- encoders ---------- */
V.r.enc=function(el){var c=V.ctl(el),box=V.H('div',{}),cap,pri=true,v={Y3:0,Y2:1,Y1:1,Y0:0};el.classList.add('scp','lgd');el.appendChild(box);cap=V.cap(el);
 V.sel(c,'',['pri=priority encoder','plain=plain 4:2 encoder'],function(e){pri=e.target.value==='pri';build()});
 function build(){box.innerHTML='';var sv=Lsv(box,430,pri?325:240),ins=[['Y3',40,24,'Y_3'],['Y2',40,58,'Y_2'],['Y1',40,92,'Y_1'],['Y0',40,126,'Y_0']],out=[['a1',390,160,'A_1'],['a0',390,210,'A_0']],
  g=[['a1','or',310,160,['Y3','Y2']]],w=[['a1',['a1',[379,160]]],['a0',['a0',[379,210]]],['Y3',[[120,153],'a1.0']],['Y3',[[120,203],'a0.0']],['Y2',[[140,167],'a1.1']]];
  if(pri){g.push(['n2','not',196,222,['Y2']],['p','and',240,229,['n2','Y1']],['a0','or',310,210,['Y3','p']],['vv','or',310,290,['Y3','Y2','Y1','Y0'],34,56]);out.push(['vv',390,290,'V']);
   w.push(['Y3',['Y3',[120,24],[120,269]],[[120,153],[120,203]]],['Y3',[[120,269],'vv.0']],['Y2',['Y2',[140,58],[140,283]],[[140,167],[140,222]]],['Y2',[[140,222],'n2.0']],['Y2',[[140,283],'vv.1']],
    ['Y1',['Y1',[160,92],[160,297]],[[160,250]]],['Y1',[[160,250],[232,250],[232,236],'p.1']],['Y1',[[160,297],'vv.2']],['Y0',['Y0',[180,126],[180,311]]],['Y0',[[180,311],'vv.3']],['n2',['n2','p.0']],['p',['p',290,'a0.1']],['vv',['vv',[379,290]]])}
  else{g.push(['a0','or',310,210,['Y3','Y1']]);w.push(['Y3',['Y3',[120,24],[120,203]],[[120,153]]],['Y2',['Y2',[140,58],[140,167]]],['Y1',['Y1',[160,92],[160,217]]],['Y1',[[160,217],'a0.1']])}
  Lckt(sv,{in:ins,g:g,w:w,out:out,v:v,cap:function(v){var on=[3,2,1,0].filter(function(i){return v['Y'+i]}),A=''+v.a1+v.a0;
   cap.innerHTML=pri?(on.length?'Highest active input: <b>Y'+on[0]+'</b> → A1A0 = <b>'+A+'</b>, V = 1. '+(on.length>1?'The lower ones are ignored: Y2′ blocks Y1 from A0 whenever Y2 is 1. ':''):'No input is active: <b>V = 0</b> marks A1A0 = 00 as meaningless. ')+'A1 = Y3 + Y2, A0 = Y3 + Y2′Y1, V = Y3 + Y2 + Y1 + Y0.'
    :'A1 = Y3 + Y2, A0 = Y3 + Y1 (Y0 needs no gate: its code is 00). '+(on.length>1?'<span class="bad">'+on.length+' inputs are 1</span>: A1A0 = '+A+' is the OR of their codes, which is nonsense. A priority encoder fixes that.':on.length?'One-hot input Y'+on[0]+' → A1A0 = <b>'+A+'</b>.':'All inputs 0 gives 00, the same as Y0 = 1.')}})}
 build()};
/* ---------- tristate buffers on a shared bus ---------- */
V.r.tri=function(el){el.classList.add('scp','lgd');var sv=Lsv(el,380,140),cap;cap=V.cap(el);
 function drv(a){return a[1]===1?a[0]:'z'}
 Lckt(sv,{in:[['EA',40,14,'EN_A'],['A',40,50],['EB',40,84,'EN_B'],['B',40,120]],v:{A:1,EA:1,B:0,EB:0},
  g:[['ya','buf',150,50,['A','EA'],30,22,drv],['yb','buf',150,120,['B','EB'],30,22,drv],['y','none',260,85,['ya','yb'],0,0,function(a){return a[0]==='z'?a[1]:a[1]==='z'?a[0]:a[0]===a[1]?a[0]:'x'}]],
  w:[['A',['A','ya.0']],['EA',['EA',[165,14],[165,44.5]]],['B',['B','yb.0']],['EB',['EB',[165,84],[165,114.5]]],['ya',['ya',[260,50],[260,85]]],['yb',['yb',[260,120],[260,85]]],['y',[[260,85],[319,85]],[[260,85]]]],
  out:[['y',330,85,'Y']],cap:function(v){cap.innerHTML=(v.y==='z'?'No driver is enabled: the bus <b>floats (Z)</b>, driven by nothing.':v.y==='x'?'<span class="bad">Contention</span>: both drivers are on and disagree, so Y is <b>X</b> (wasted power, maybe damage).':'Y = <b>'+v.y+'</b>, from '+(v.ya!=='z'&&v.yb!=='z'?'both drivers (they agree)':v.ya!=='z'?'driver A':'driver B')+'.')+' A tristate buffer passes its input when enabled and outputs Z (dashed) when not, so several drivers can share one bus as long as only one is on.'}})};
/* ---------- 4-bit register: four D flip-flops on one clock ---------- */
V.r.reg4=function(el){el.classList.add('scp','lgd');var c=V.ctl(el),sv=Lsv(el,440,168),cap=V.cap(el),d=[1,0,1,1],q=[0,0,0,0],X=[70,160,250,340],gw=V.S('g',{}),gg=V.S('g',{}),CK=[],sD=[],sQ=[],wD=[],wQ=[],fl=0;
 sv.appendChild(gw);sv.appendChild(gg);Ltx(gg,30,128,'CLK','lb','end');CK.push(Lwire(gw,[[34,124],[X[3]-12,124]],X.slice(0,3).map(function(x){return[x-12,124]})));
 X.forEach(function(x,r){var b=V.S('g',{class:'gt'});CK.push(Lwire(gw,[[x-12,124],[x-12,92],[x,92]]));b.appendChild(Lrect(x,56,60,50,4));Ltx(b,x+30,72,'D','bt','middle');Ltx(b,x+30,101,'Q','bt','middle');b.appendChild(V.S('path',{d:'M'+x+',87 l7,5 l-7,5',class:'ckl'}));gg.appendChild(b);
  wD[r]=Lwire(gw,[[x+30,39],[x+30,56]]);sD[r]=Lin(gg,x+30,30,'D_'+(3-r),function(){d[r]=1-d[r];draw()},'t');wQ[r]=Lwire(gw,[[x+30,106],[x+30,141]]);sQ[r]=Lout(gg,x+30,150,'Q_'+(3-r))});
 function draw(m){X.forEach(function(x,r){sD[r](d[r]);Lval(wD[r],d[r]);sQ[r](q[r]);Lval(wQ[r],q[r])});CK.forEach(function(w){Lval(w,fl)});
  cap.innerHTML=(m||'Click the D boxes, then press <b>Clock ↑</b>.')+' Q = <b>'+q.join('')+'</b>. A register is N flip-flops sharing one clock: all N bits load together at the rising edge and hold until the next one.'}
 V.btn(c,'Clock ↑',function(){var o=q.join('');q=d.slice();fl=1;draw('Rising edge: every flip-flop copied its D at once ('+o+' → '+q.join('')+').');setTimeout(function(){fl=0;draw('Rising edge: every flip-flop copied its D at once ('+o+' → '+q.join('')+').')},350)});
 V.btn(c,'Reset',function(){q=[0,0,0,0];draw('Reset: all four cleared.')});draw()};
/* ---------- latch / flip-flop schematics, driven by V.r.latch ---------- */
function latchSch(ty,fq){var sr=ty==='sr',tp=sr?'R':'S′',bt=sr?'S':'R′',gt=sr?'nor':'nand',ff={p:[['D',35],['>',55]],q:['Q',35],l:'DFF'};
 return {sr:1,srn:1}[ty]?{W:340,H:170,in:[[tp,40,43],[bt,40,137]],g:[['q',gt,150,50,[tp,'qb']],['qb',gt,150,130,['q',bt]]],
  w:[[tp,[tp,'q.0']],[bt,[bt,'qb.1']],['q',['q',[289,50]],[[215,50]]],['q',[[215,50],[215,72],[125,108],[125,123],'qb.0']],['qb',['qb',[289,130]],[[215,130]]],['qb',[[215,130],[215,108],[135,72],[135,57],'q.1']]],
  out:[['q',300,50,'Q'],['qb',300,130,'Q̄']]}
 :ty==='dl'?{W:420,H:165,in:[['D',40,43],['CLK',40,90]],g:[['nd','not',100,43,['D']],['r','and',170,50,['nd','CLK']],['s','and',170,130,['CLK','D']],['q','nor',250,50,['r','qb']],['qb','nor',250,130,['q','s']]],
  w:[['D',['D','nd.0'],[[80,43]]],['D',[[80,43],[80,137],'s.1']],['nd',['nd','r.0']],['CLK',['CLK',[140,90]],[[140,90]]],['CLK',[[140,90],[140,57],'r.1']],['CLK',[[140,90],[140,123],'s.0']],
   ['r',['r',225,'q.0']],['s',['s',225,'qb.1']],['q',['q',[369,50]],[[315,50]]],['q',[[315,50],[315,72],[244,108],[244,123],'qb.0']],['qb',['qb',[369,130]],[[315,130]]],['qb',[[315,130],[315,108],[238,72],[238,57],'q.1']]],
  out:[['q',380,50,'Q'],['qb',380,130,'Q̄']],lab:[[214,44,'R'],[214,146,'S']]}
 :ty==='dff'?{W:490,H:155,in:[['D',40,50],['CLK',40,120,'CLK','fix']],g:[['nc','not',100,120,['CLK']],['m','box',150,25,['D','nc'],100,70,function(a,p){return a[1]===1?a[0]:p},{p:[['D',25],['CLK',55]],q:['Q',25],l:'D latch',s:'master'}],
   ['q','box',310,25,['m','CLK'],100,70,fq,{p:[['D',25],['CLK',55]],q:['Q',25],l:'D latch',s:'slave'}]],
  w:[['D',['D','m.0']],['CLK',['CLK','nc.0'],[[80,120]]],['CLK',[[80,120],[80,142],[285,142],[285,80],'q.1']],['nc',['nc',135,'m.1']],['m',['m','q.0']],['q',['q',[439,50]]]],out:[['q',450,50,'Q']],lab:[[280,44,'N1']]}
 :ty==='en'?{W:460,H:150,in:[['D',40,74],['EN',40,130]],g:[['m','mux',180,60,['q','D','EN'],24,56],['q','box',270,25,['m'],70,70,fq,ff]],
  w:[['D',['D','m.1']],['EN',['EN',[192,130],'m.2']],['m',['m','q.0']],['q',['q',[409,60]],[[365,60]]],['q',[[365,60],[365,14],[160,14],[160,46],'m.0']]],out:[['q',420,60,'Q']]}
 :ty==='rst'?{W:460,H:130,in:[['D',64,53],['RESET',64,110]],g:[['nr','not',110,110,['RESET']],['a','and',170,60,['D','nr']],['q','box',270,25,['a'],70,70,fq,ff]],
  w:[['D',['D','a.0']],['RESET',['RESET','nr.0']],['nr',['nr',150,'a.1']],['a',['a','q.0']],['q',['q',[409,60]]]],out:[['q',420,60,'Q']]}
 :ty==='t'?{W:460,H:130,in:[['T',40,53]],g:[['x','xor',170,60,['T','q']],['q','box',270,25,['x'],70,70,fq,ff]],
  w:[['T',['T','x.0']],['x',['x','q.0']],['q',['q',[409,60]],[[365,60]]],['q',[[365,60],[365,115],[150,115],[150,67],'x.1']]],out:[['q',420,60,'Q']],lab:[[237,52,'T ⊕ Q']]}
 :{W:470,H:145,in:[['J',40,38],['K',40,88]],g:[['nk','not',100,88,['K']],['nq','notl',300,12,['q']],['a1','and',170,45,['J','nq']],['a2','and',170,95,['nk','q']],['o','or',230,70,['a1','a2']],['q','box',290,35,['o'],70,70,fq,ff]],
  w:[['J',['J','a1.0']],['K',['K','nk.0']],['nk',['nk','a2.0']],['a1',['a1',215,'o.0']],['a2',['a2',215,'o.1']],['o',['o','q.0']],['q',['q',[419,70]],[[385,70]]],['q',[[385,70],[385,12],'nq.0']],['nq',['nq',[150,12],[150,52],'a1.1']],['q',[[385,70],[385,130],[150,130],[150,102],'a2.1']]],
  out:[['q',430,70,'Q']],lab:[[230,26,'Q′']]}}
/* ---------- half and full adder ---------- */
V.r.fa=function(el){var c=V.ctl(el),box=V.H('div',{}),cap,full=true,v={A:1,B:1,Cin:0};el.classList.add('scp','lgd');el.appendChild(box);cap=V.cap(el);
 V.sel(c,'',['full=full adder','half=half adder'],function(e){full=e.target.value==='full';build()});
 function build(){box.innerHTML='';var sv=Lsv(box,430,full?185:160);
  Lckt(sv,full?{in:[['A',40,30],['B',40,70],['Cin',40,117,'C_in']],v:v,g:[['p','xor',140,50,['A','B'],34,40],['s','xor',260,60,['p','Cin'],34,40],['g1','and',140,157,['A','B']],['t','and',230,110,['p','Cin']],['co','or',300,135,['t','g1']]],
   w:[['A',['A',120,'p.0'],[[90,30]]],['A',[[90,30],[90,150],'g1.0']],['B',['B',120,'p.1'],[[100,70]]],['B',[[100,70],[100,164],'g1.1']],['p',['p','s.0'],[[200,50]]],['p',[[200,50],[200,103],'t.0']],['Cin',['Cin','t.1'],[[215,117]]],['Cin',[[215,117],[215,70],'s.1']],
    ['t',['t',282,'co.0']],['g1',['g1',270,'co.1']],['s',['s',[369,60]]],['co',['co',[369,135]]]],out:[['s',380,60,'S'],['co',380,135,'C_out']],lab:[[218,43,'A ⊕ B']],
   cap:function(v){cap.innerHTML='A + B + C<sub>in</sub> = '+v.A+' + '+v.B+' + '+v.Cin+' = '+(v.A+v.B+v.Cin)+' = binary <b>'+v.co+v.s+'</b>. S = A ⊕ B ⊕ C<sub>in</sub> (odd number of 1s); C<sub>out</sub> = AB + (A ⊕ B)C<sub>in</sub>, which equals the majority AB + AC<sub>in</sub> + BC<sub>in</sub>. Two half adders and an OR.'}}
  :{in:[['A',40,30],['B',40,70]],v:v,g:[['s','xor',140,50,['A','B'],34,40],['co','and',140,130,['A','B']]],
   w:[['A',['A',120,'s.0'],[[90,30]]],['A',[[90,30],[90,123],'co.0']],['B',['B',120,'s.1'],[[100,70]]],['B',[[100,70],[100,137],'co.1']],['s',['s',[249,50]]],['co',['co',[249,130]]]],out:[['s',260,50,'S'],['co',260,130,'C_out']],
   cap:function(v){cap.innerHTML='A + B = '+v.A+' + '+v.B+' = binary <b>'+v.co+v.s+'</b>. S = A ⊕ B, C<sub>out</sub> = AB. No carry-in, so it can only be the first bit of an adder.'}})}
 build()};
/* ---------- 4-bit equality comparator ---------- */
V.r.eqc=function(el){el.classList.add('scp','lgd');var sv=Lsv(el,420,230),cap=V.cap(el),ins=[],g=[],w=[],v={A3:1,A2:0,A1:1,A0:1,B3:1,B2:0,B1:0,B0:1};
 for(var r=0;r<4;r++){var k=3-r,c=32+56*r;ins.push(['A'+k,40,c-11,'A_'+k],['B'+k,40,c+11,'B_'+k]);g.push(['x'+k,'xnor',140,c,['A'+k,'B'+k],34,44]);w.push(['A'+k,['A'+k,'x'+k+'.0']],['B'+k,['B'+k,'x'+k+'.1']],['x'+k,['x'+k,[235,220,220,235][r],'eq.'+r]])}
 g.push(['eq','and',270,116,['x3','x2','x1','x0'],34,56]);w.push(['eq',['eq',[369,116]]]);
 Lckt(sv,{in:ins,g:g,w:w,out:[['eq',380,116,'Eq']],v:v,cap:function(v){var a=0,b=0;for(var k=0;k<4;k++){a|=v['A'+k]<<k;b|=v['B'+k]<<k}
  cap.innerHTML='A = '+bin(a,4)+' ('+a+'), B = '+bin(b,4)+' ('+b+'): Eq = <b>'+v.eq+'</b>. Each XNOR is 1 when its pair of bits match; the AND needs all four. For A &lt; B there is no shortcut: subtract and look at the sign of A − B (what the ALU\'s SLT does).'}})};
/* ---------- 4-bit barrel shifter (left): one layer of 2:1 muxes per bit of the shift amount ---------- */
function barrel(el){var box=V.H('div',{}),a=[1,1,0,1],sh=[1,0],sv,cap,gw=V.S('g',{}),gg=V.S('g',{}),wA=[],wL=[],wY=[],sA=[],sY=[],M1=[],M2=[],C=[];el.appendChild(box);sv=Lsv(box,460,200);cap=V.cap(box);sv.appendChild(gw);sv.appendChild(gg);
 function xi(i){return 60+(3-i)*84}
 function mux(x,y){var g=V.S('g',{class:'gt'});g.appendChild(Lpoly([[x-20,y],[x+20,y],[x+12,y+20],[x-12,y+20]]));Ltx(g,x-10,y+12,'0','bt','middle');Ltx(g,x+10,y+12,'1','bt','middle');
  var mi=[-10,10].map(function(dx){var p=V.S('path',{d:LP([[x+dx,y],[x,y+20]]),class:'mi'});g.appendChild(p);return p});gg.appendChild(g);return mi}
 C[0]=Lctl(gw,[[373,82],[40,82]]);C[1]=Lctl(gw,[[373,142],[40,142]]);
 for(var i=0;i<4;i++){var x=xi(i);(function(i){sA[i]=Lin(gg,x,30,'A_'+i,function(){a[i]=1-a[i];draw()},'t')})(i);
  wA[i]=[Lwire(gw,[[x,39],[x,50],[x-10,50],[x-10,72]],i<3?[[x,50]]:[])];if(i<3)wA[i].push(Lwire(gw,[[x,50],[x-74,64],[x-74,72]]));
  if(i===0)Ltx(gg,x+10,68,'0','bt','middle');M1[i]=mux(x,72);
  wL[i]=[Lwire(gw,[[x,92],[x,100],[x-10,100],[x-10,132]],i<2?[[x,100]]:[])];if(i<2)wL[i].push(Lwire(gw,[[x,100],[x-158,124],[x-158,132]]));
  if(i<2)Ltx(gg,x+10,128,'0','bt','middle');M2[i]=mux(x,132);wY[i]=Lwire(gw,[[x,152],[x,171]]);sY[i]=Lout(gg,x,180,'Y_'+i)}
 var s0=Lin(gg,384,82,'shift 1',function(){sh[1]=1-sh[1];draw()},'r'),s1=Lin(gg,384,142,'shift 2',function(){sh[0]=1-sh[0];draw()},'r');
 function draw(){var L=[],Y=[],k=sh[0]*2+sh[1],i;for(i=0;i<4;i++)L[i]=sh[1]?(i>=1?a[i-1]:0):a[i];for(i=0;i<4;i++)Y[i]=sh[0]?(i>=2?L[i-2]:0):L[i];
  for(i=0;i<4;i++){sA[i](a[i]);wA[i].forEach(function(w){Lval(w,a[i])});wL[i].forEach(function(w){Lval(w,L[i])});Lval(wY[i],Y[i]);sY[i](Y[i]);
   M1[i].forEach(function(p,j){p.setAttribute('class','mi'+(j===sh[1]?' on':''))});M2[i].forEach(function(p,j){p.setAttribute('class','mi'+(j===sh[0]?' on':''))})}
  s0(sh[1]);s1(sh[0]);C[0].setAttribute('class','c'+(sh[1]?' on':''));C[1].setAttribute('class','c'+(sh[0]?' on':''));
  cap.innerHTML='Shift amount '+sh[0]+sh[1]+' = '+k+': A = '+a.slice().reverse().join('')+' → Y = A &lt;&lt; '+k+' = <b>'+Y.slice().reverse().join('')+'</b>. Each layer of 2:1 muxes either passes its bits straight down (0) or takes them from 2^layer places to the right (1), filling with 0. log₂N layers give any shift in one step. A right shifter takes from the left instead (the sign bit for arithmetic); a rotator feeds the bits that fall off back in.'}
 draw()}
/* ---------- latches and flip-flops with waveforms ---------- */
V.r.latch=function(el,a){var T={sr:{n:'SR latch (NOR)',i:['S','R'],d:[0,0]},srn:{n:'S′R′ latch (NAND)',i:['S′','R′'],d:[1,1]},dl:{n:'D latch',i:['CLK','D'],d:[0,0]},dff:{n:'D flip-flop',i:['D'],d:[0],ck:1},en:{n:'Enabled D flip-flop',i:['EN','D'],d:[1,0],ck:1},rst:{n:'Resettable D flip-flop',i:['RESET','D'],d:[0,1],ck:1},t:{n:'T flip-flop',i:['T'],d:[1],ck:1},jk:{n:'JK flip-flop',i:['J','K'],d:[1,1],ck:1}},
 ty=T[a]?a:'sr',q=0,inv=false,inp,hist,ck,c=V.ctl(el),sch=V.H('div',{}),c2=V.ctl(el),s=V.svg(el,520,150),cap=V.cap(el),sel=V.sel(c,'',Object.keys(T).map(function(k){return k+'='+T[k].n}),function(e){ty=e.target.value;setup()});sel.value=ty;
 function rec(clk){var r={Q:q};T[ty].i.forEach(function(n,i){r[n]=inp[i]});if(T[ty].ck)r.CLK=clk;hist.push(r);if(hist.length>18)hist.shift()}
 function level(){var m='';inv=false;if(ty==='sr'){if(inp[0]&&inp[1]){q=0;inv=true;m='<span class="bad">S = R = 1 is invalid</span>: both outputs are forced to 0, so Q̄ is no longer the complement of Q.'}else if(inp[0]){q=1;m='S = 1 <b>sets</b> Q to 1.'}else if(inp[1]){q=0;m='R = 1 <b>resets</b> Q to 0.'}else m='S = R = 0: the latch <b>remembers</b>. Q stays '+q+'.'}
  if(ty==='srn'){if(!inp[0]&&!inp[1]){q=1;inv=true;m='<span class="bad">S′ = R′ = 0 is invalid</span>: both outputs go to 1.'}else if(!inp[0]){q=1;m='S′ = 0 (active low) <b>sets</b> Q.'}else if(!inp[1]){q=0;m='R′ = 0 (active low) <b>resets</b> Q.'}else m='Both inputs 1: <b>hold</b>. Inputs are active-low, the reverse of the NOR latch.'}
  if(ty==='dl'){if(inp[0]){q=inp[1];m='CLK = 1: <b>transparent</b>, Q follows D.'}else m='CLK = 0: <b>opaque</b>, Q holds '+q+' whatever D does.'}return m}
 function edge(){var m;if(ty==='dff'){q=inp[0];m='Rising edge: Q takes the value D had <b>at the edge</b>. Changes to D between edges are ignored.'}if(ty==='en'){if(inp[0]){q=inp[1];m='EN = 1: Q ← D.'}else m='EN = 0: the clock edge is ignored, Q holds.'}if(ty==='rst'){if(inp[0]){q=0;m='RESET = 1 at the edge: Q ← 0 (synchronous reset).'}else{q=inp[1];m='RESET = 0: behaves as a D flip-flop.'}}
  if(ty==='t'){if(inp[0]){q=1-q;m='T = 1: Q <b>toggles</b>. A T flip-flop with T = 1 divides the clock frequency by 2.'}else m='T = 0: hold.'}if(ty==='jk'){var j=inp[0],k=inp[1];if(j&&k){q=1-q;m='J = K = 1: <b>toggle</b> (the case the SR latch forbids).'}else if(j){q=1;m='J = 1, K = 0: set.'}else if(k){q=0;m='J = 0, K = 1: reset.'}else m='J = K = 0: hold.'}return m}
 function draw(m){bs.forEach(function(b){b.textContent=b._l()});ck.draw();s.innerHTML='';var names=(T[ty].ck?['CLK']:[]).concat(T[ty].i,['Q']),w=440/18;s.setAttribute('viewBox','0 0 520 '+(names.length*30+10));
  names.forEach(function(n,r){var y0=10+r*30,p='';V.txt(s,6,y0+16,n,'s '+(n==='Q'?'gr':'dim'),'start');hist.forEach(function(h,i){var y=y0+(h[n]?4:20),x=60+i*w;p+=(i?'L'+x+','+y:'M'+x+','+y)+' L'+(x+w)+','+y+' '});s.appendChild(S('path',{d:p,class:'ln '+(n==='Q'?'hi':''),fill:'none','stroke-width':n==='Q'?2.2:1.5}))});
  cap.innerHTML=(m||'')+' <b>Q = '+q+'</b>, Q̄ = '+(inv?q:1-q)+'.'}
 el.classList.add('scp','lgd');el.insertBefore(sch,c2);
 var bs=[];function setup(){c2.innerHTML='';bs=[];inp=T[ty].d.slice();q=0;hist=[];sch.innerHTML='';var sp=latchSch(ty,function(){return q});
  sp.v={};sp.flip=function(n){var i=T[ty].i.indexOf(n);if(i>=0)bs[i].click()};sp.pre=function(v){T[ty].i.forEach(function(n,i){v[n]=inp[i]});if(!T[ty].ck){v.q=q;v.qb=inv?q:1-q}};ck=Lckt(Lsv(sch,sp.W,sp.H),sp);
 T[ty].i.forEach(function(n,i){var b=V.btn(c2,'',function(){inp[i]=1-inp[i];var m=T[ty].ck?'Input changed; nothing happens until the clock edge.':level();rec(0);draw(m)});b._l=function(){return n+' = '+inp[i]};bs.push(b)});
  if(T[ty].ck){var b=V.btn(c2,'Clock ↑',function(){var m=edge();rec(1);rec(0);draw(m)});b._l=function(){return 'Clock ↑'};bs.push(b)}var m=T[ty].ck?'Edge-triggered: set the inputs, then press <b>Clock ↑</b>.':level();rec(0);rec(0);draw(m)}setup()};
/* ---------- FSMs ---------- */
V.r.traffic=function(el){var st=0,TA=1,TB=0,P=[[120,50],[340,50],[340,160],[120,160]],N=['S0','S1','S2','S3'],O=[['green','red'],['yellow','red'],['red','green'],['red','yellow']],s=V.svg(el,460,210),c=V.ctl(el),cap=V.cap(el),g=[],e=[],ba,bb;
 e.push(V.edge(s,P[0][0],P[0][1],P[1][0],P[1][1],62));e.push(V.edge(s,P[1][0],P[1][1],P[2][0],P[2][1],28));e.push(V.edge(s,P[2][0],P[2][1],P[3][0],P[3][1],62));e.push(V.edge(s,P[3][0],P[3][1],P[0][0],P[0][1],28));
 V.txt(s,230,42,'TA = 0','s dim');V.txt(s,230,176,'TB = 0','s dim');V.txt(s,30,54,'TA=1 ↺','s dim');V.txt(s,430,164,'↺ TB=1','s dim');
 P.forEach(function(p,i){g.push(V.box(s,p[0]-58,p[1]-22,116,44,N[i],'','A '+O[i][0]+' · B '+O[i][1]))});
 function draw(m){g.forEach(function(x,i){x.setAttribute('class','g '+(i===st?'hi':''))});ba.textContent='TA = '+TA;bb.textContent='TB = '+TB;cap.innerHTML=(m||'Moore machine: the lights depend only on the state. TA / TB = traffic present on Academic Ave / Bravado Blvd.')+' Now in <b>'+N[st]+'</b> (encoding '+bin(st,2)+'): Academic <b>'+O[st][0]+'</b>, Bravado <b>'+O[st][1]+'</b>.'}
 ba=V.btn(c,'',function(){TA=1-TA;draw('Inputs change the next state, not the output.')});bb=V.btn(c,'',function(){TB=1-TB;draw('Inputs change the next state, not the output.')});
 V.btn(c,'Clock ↑',function(){var o=st,m;if(st===0){if(TA)m='TA = 1: traffic still on Academic, stay in S0.';else{st=1;m='TA = 0: Academic is empty → S1 (yellow).'}}else if(st===1){st=2;m='Yellow lasts one cycle → S2 unconditionally.'}else if(st===2){if(TB)m='TB = 1: stay in S2.';else{st=3;m='TB = 0 → S3 (yellow).'}}else{st=0;m='Yellow lasts one cycle → back to S0.'}draw(m)});V.btn(c,'Reset',function(){st=0;draw('Reset → S0.')});draw()};
V.r.seqdet=function(el){redo(el,['Input bits=0110100=12'],function(d,v){var b=v[0].replace(/[^01]/g,'').split('').map(Number);if(!b.length)throw 0;var ms=0,es=0,h='<table><tr><th>cycle</th><th>input A</th><th>Moore state (after edge)</th><th>Moore Y</th><th>Mealy state (before edge)</th><th>Mealy Y (same cycle)</th></tr>',cm=0,ce=0;
  b.forEach(function(x,i){var ey=es===1&&x===1?1:0,eb=es;es=x===0?1:0;ms=x===0?1:(ms===1?2:0);var my=ms===2?1:0;cm+=my;ce+=ey;h+='<tr><td>'+(i+1)+'</td><td>'+x+'</td><td>S'+ms+'</td><td class="'+(my?'hi':'')+'">'+my+'</td><td>S'+eb+'</td><td class="'+(ey?'hi':'')+'">'+ey+'</td></tr>'});
  V.out(d).innerHTML=h+'</table>';V.cap(d).innerHTML='Detecting the pattern <b>01</b>. <b>Moore</b>: 3 states (S0 nothing, S1 seen 0, S2 seen 01), output is a property of the state, so Y rises <b>one clock edge after</b> the 1 arrives. <b>Mealy</b>: 2 states, output = (state S1 AND input 1), so Y rises <b>in the same cycle</b>. Both report '+cm+' match(es). Mealy: fewer states, faster, but its output can glitch with the input.'})};
/* ---------- arithmetic ---------- */
V.r.adder=function(el){el.classList.add('scp','lgd');redo(el,['A=1011=6','B=0110=6','Bits=4=2'],function(d,v,sv){var n=Math.max(2,Math.min(8,+v[2]|0)),p=function(x){x=x.trim();return /^[01]+$/.test(x)&&x.length>1?parseInt(x,2):num(x)},A=p(v[0])&((1<<n)-1),B=p(v[1])&((1<<n)-1),sub=sv[0]==='sub',Bx=sub?(~B)&((1<<n)-1):B,cy=[sub?1:0],sm=[];
  for(var i=0;i<n;i++){var a=A>>i&1,b=Bx>>i&1,ci=cy[i];sm.push(a^b^ci);cy.push((a&b)|(a&ci)|(b&ci))}var S_=sm.reduce(function(t,x,i){return t|x<<i},0),ov=cy[n]!==cy[n-1],sg=function(x){return x>=1<<(n-1)?x-(1<<n):x};
  var W=110+n*70+80,sg_=Lsv(V.H('div',{}),W,128),gw=V.S('g',{}),gg=V.S('g',{});d.appendChild(sg_.parentNode);sg_.appendChild(gw);sg_.appendChild(gg);
  for(var j=0;j<n;j++){var x=110+(n-1-j)*70,aj=A>>j&1,bj=Bx>>j&1,fb=V.S('g',{class:'gt'});Ltx(gg,x+13,12,'A'+j,'bt','middle');Ltx(gg,x+33,12,(sub?'B′':'B')+j,'bt','middle');Ltx(gg,x+13,28,aj,'vl','middle');Ltx(gg,x+33,28,bj,'vl','middle');
   Lval(Lwire(gw,[[x+13,32],[x+13,46]]),aj);Lval(Lwire(gw,[[x+33,32],[x+33,46]]),bj);fb.appendChild(Lrect(x,46,46,44,4));Ltx(fb,x+23,72,'FA','bn','middle');gg.appendChild(fb);
   Lval(Lwire(gw,[[x+23,90],[x+23,106]]),sm[j]);Ltx(gg,x+23,121,'S'+j+' = '+sm[j],'lb','middle');Lval(Lwire(gw,[[x+46,68],[x+(j?70:76),68]]),cy[j]);if(j)Ltx(gg,x+58,63,cy[j],'vl','middle')}
  Ltx(gg,110+(n-1)*70+80,72,'Cin = '+cy[0],'lb');Lval(Lwire(gw,[[110,68],[80,68]]),cy[n]);Ltx(gg,76,72,'Cout = '+cy[n],'lb','end');
  function row(l,f){var h='<tr><td>'+l+'</td>';for(var i=n;i>=0;i--)h+='<td>'+f(i)+'</td>';return h+'</tr>'}
  d.appendChild(V.H('div',{class:'vo'}));d.lastChild.innerHTML='<table>'+row('bit',function(i){return i===n?'':i})+row('carry in',function(i){return '<span class="'+(cy[i]?'bad':'dim')+'">'+cy[i]+'</span>'})+row('A',function(i){return i===n?'':A>>i&1})+row(sub?'B′ (inverted)':'B',function(i){return i===n?'':Bx>>i&1})+row('<b>sum</b>',function(i){return i===n?'':'<b>'+sm[i]+'</b>'})+'</table>';
  V.cap(d).innerHTML='Each full adder: S = A ⊕ B ⊕ Cin, Cout = AB + ACin + BCin. The carry <b>ripples</b> from bit 0 upward, so delay = N × t<sub>FA</sub>. '+(sub?'Subtraction = A + B′ + 1 (carry-in 1): two\'s complement. ':'')+'Result '+bin(S_,n)+': unsigned '+S_+(cy[n]&&!sub?' with carry out (unsigned overflow)':'')+'; two\'s complement '+sg(A)+(sub?' − ':' + ')+sg(B)+' = '+sg(S_)+(ov?' <span class="bad">signed overflow</span> (carry into the sign bit ≠ carry out)':'')+'.'},[['','add=A + B','sub=A − B']])};
V.r.shift=function(el){el.classList.add('scp','lgd');barrel(el);V.calc(el,['Value (binary)=11001=10','Shift amount=2=2'],function(v){var s=v[0].replace(/[^01]/g,''),n=s.length,k=+v[1]|0;if(!n||k<0||k>n)throw 0;var z='0'.repeat(k),sg=s[0].repeat(k),u=parseInt(s,2),sv=u>=1<<(n-1)?u-(1<<n):u;
 function r(l,x,note){return '<tr><td>'+l+'</td><td class="hi"><code>'+x+'</code></td><td>'+note+'</td></tr>'}
 return '<table>'+r('Logical left  &lt;&lt;',s.slice(k)+z,'fill with 0s; × 2^'+k+' (if nothing overflows)')+r('Logical right  &gt;&gt;',z+s.slice(0,n-k),'fill with 0s; unsigned ÷ 2^'+k+': '+u+' → '+(u>>k))+r('Arithmetic right  &gt;&gt;&gt;',sg+s.slice(0,n-k),'fill with the <b>sign bit</b>; signed ÷ 2^'+k+': '+sv+' → '+(sv>>k))+r('Rotate left  ROL',s.slice(k)+s.slice(0,k),'bits leaving the left re-enter on the right')+r('Rotate right  ROR',s.slice(n-k)+s.slice(0,n-k),'bits leaving the right re-enter on the left')+'</table>An N-bit shifter is built from N N:1 multiplexers. Arithmetic left shift is the same as logical left.'})};
V.r.alu=function(el){el.classList.add('scp','lgd');redo(el,['A=25=8','B=32=8'],function(d,v,sv){var A=num(v[0])|0,B=num(v[1])|0,F=+sv[0],bb=(F&4)?~B:B,sum=(A+bb+((F&4)?1:0))|0,y,ex;
  switch(F&3){case 0:y=A&bb;ex='AND';break;case 1:y=A|bb;ex='OR';break;case 2:y=sum;ex=(F&4)?'A + B′ + 1':'A + B';break;default:y=(sum>>>31);ex='zero-extended sign bit of A − B'}
  d.appendChild(aluSvg(F,{A:A,B:B,bb:bb|0,sum:sum,y:y|0,zero:y===0?1:0,la:'A',lb:'B',ly:'Y'}));
  d.appendChild(V.H('div',{class:'vo'}));d.lastChild.innerHTML='<table><tr><td>A</td><td><code>'+bin(A,32)+'</code></td><td>'+A+'</td></tr><tr><td>'+((F&4)?'B′':'B')+'</td><td><code>'+bin(bb,32)+'</code></td><td>'+bb+'</td></tr><tr><td><b>Y</b></td><td class="hi"><code>'+bin(y,32)+'</code></td><td><b>'+y+'</b></td></tr></table>';
  V.cap(d).innerHTML='F<sub>2:0</sub> = '+bin(F,3)+'. <b>F<sub>2</sub> = '+(F>>2)+'</b> '+((F&4)?'inverts B and feeds a carry-in of 1':'passes B unchanged')+'; F<sub>1:0</sub> = '+bin(F&3,2)+' picks mux input '+(F&3)+': '+ex+'. Green = the path in use, faded = blocks whose result the mux throws away. '+((F&7)===7?'SLT: A − B = '+sum+'; its sign bit is '+(sum>>>31)+', so Y = '+y+' ('+A+(y?' &lt; ':' ≥ ')+B+'). ':'')+'Zero = '+(y===0?1:0)+'. This is the same ALU as in the Unit 4 processors, where F is the ALU decoder\'s ALUControl.'},[['F','2=010  A + B','6=110  A − B','0=000  A AND B','1=001  A OR B','4=100  A AND B′','5=101  A OR B′','7=111  SLT']])};
V.r.mult=function(el){el.classList.add('scp','lgd');V.calc(el,['A (multiplicand)=0101=6','B (multiplier)=0111=6'],function(v){var a=v[0].replace(/[^01]/g,''),b=v[1].replace(/[^01]/g,'');if(!a||!b||a.length>6||b.length>6)throw 0;var A=parseInt(a,2),n=b.length,w=a.length+n,rows='';
 for(var i=0;i<n;i++){var bit=+b[n-1-i],pp=bit?A<<i:0;rows+='<tr><td>B'+i+' = '+bit+'</td><td><code>'+bin(pp,w).replace(/^0+(?=.)/,function(m){return ' '.repeat(m.length)})+'</code></td><td>A AND B'+i+', shifted left '+i+'</td></tr>'}
 var P=A*parseInt(b,2),m=a.length,cols=m+n,tmp=V.H('div',{}),W=40+cols*34+112,yb=26+n*30,sv=Lsv(tmp,W,yb+64),i,j,k;
 function cx(k){return 40+(cols-1-k)*34+17}
 for(k=0;k<cols;k++)Ltx(sv,cx(k),12,'2^'+k,'bt','middle');
 for(i=0;i<n;i++){var bi=+b[n-1-i],y=34+i*30;for(j=0;j<m;j++){var bit=(A>>j&1)&bi,g=Lgate(sv,'and',cx(i+j)-12,y,2,24,20);g.g.setAttribute('class','gt'+(bit?' sel':''));Ltx(sv,cx(i+j)-3,y+4,bit,bit?'bn':'bt','middle')}
  Ltx(sv,cx(0)+24,y+4,'B'+i+' = '+bi+' → '+(bi?'A':'0')+(i?' ≪ '+i:''),'bt')}
 sv.appendChild(Lrect(cx(cols-1)-15,yb,cols*34-4,20,4));Ltx(sv,(cx(cols-1)+cx(0))/2,yb+14,'adders sum each column, carries move left','bt','middle');
 for(k=0;k<cols;k++){var pk=P>>k&1;Lval(Lwire(sv,[[cx(k),yb+20],[cx(k),yb+32]]),pk);Lout(sv,cx(k),yb+42,'')(pk)}Ltx(sv,cx(0)+24,yb+46,'P','lb');
 return tmp.innerHTML+'<table>'+rows+'<tr><td><b>P</b></td><td class="hi"><code>'+bin(P,w)+'</code></td><td>'+A+' × '+parseInt(b,2)+' = <b>'+P+'</b></td></tr></table>Each partial product is an AND of A with one bit of B; the rows are summed by adders. An N × N multiplier gives a <b>2N-bit</b> product and needs N² AND gates.'})};
V.r.numsys=function(el){V.calc(el,['Decimal value=-6=6','Bits=4=2'],function(v){var x=+v[0]|0,n=+v[1]|0;if(!(n>=2&&n<=16))throw 0;var M=1<<n,ok=function(lo,hi){return x>=lo&&x<=hi},a=Math.abs(x);
 function r(l,val,rng){return '<tr><td>'+l+'</td><td class="'+(val?'hi':'')+'"><code>'+(val||'not representable')+'</code></td><td>'+rng+'</td></tr>'}
 return '<table><tr><th>system</th><th>'+n+'-bit pattern</th><th>range</th></tr>'+r('Unsigned',ok(0,M-1)?bin(x,n):'','0 … '+(M-1))+r('Sign / magnitude',ok(-(M/2-1),M/2-1)?(x<0?'1':'0')+bin(a,n-1):'',(-(M/2-1))+' … '+(M/2-1)+' (two zeros)')+r('Two\'s complement',ok(-M/2,M/2-1)?bin(x<0?M+x:x,n):'',(-M/2)+' … '+(M/2-1))+'</table>'+(ok(-M/2,M/2-1)?'Hex: <code>'+hex(x<0?M+x:x,Math.ceil(n/4))+'</code>. '+(x<0?'Two\'s complement of a negative number: write '+a+' = '+bin(a,n)+', invert → '+bin(~a,n)+', add 1 → <b>'+bin(M+x,n)+'</b>. ':'')+'Sign-extended to '+(n*2)+' bits: <code>'+(x<0?'1':'0').repeat(n)+bin(x<0?M+x:x,n)+'</code>. The MSB has weight −2^'+(n-1)+'.':'')})};
V.r.ieee=function(el){V.calc(el,['Decimal value=-58.25=10'],function(v){var x=parseFloat(v[0]);if(isNaN(x))throw 0;var f=new Float32Array([x]),u=new Uint32Array(f.buffer)[0],s=u>>>31,e=(u>>>23)&255,fr=u&0x7fffff,ax=Math.abs(x),ip=Math.floor(ax),fp=ax-ip,fb='';for(var i=0;i<10&&fp>0;i++){fp*=2;fb+=fp>=1?'1':'0';if(fp>=1)fp-=1}
 return 'Binary: '+(s?'−':'')+ip.toString(2)+(fb?'.'+fb+(fp>0?'…':''):'')+(e>0&&e<255?' = '+(s?'−':'')+'1.'+(bin(fr,23).replace(/0+$/,'')||'0')+' × 2^'+(e-127):'')+'<table><tr><th>sign (1)</th><th>exponent (8), biased by 127</th><th>fraction (23)</th></tr><tr><td class="hi"><code>'+s+'</code></td><td class="hi"><code>'+bin(e,8)+'</code> = '+(e-127)+' + 127 = '+e+'</td><td class="hi"><code>'+bin(fr,23)+'</code></td></tr></table>Hex: <b><code>'+hex(u)+'</code></b>. The leading 1 of the mantissa is <b>implicit</b>, not stored. Special cases: exponent 0 → zero; exponent 255 → ±∞ (fraction 0) or NaN.'})};
V.r.counter=function(el){var n=4,v=0,up=1,c=V.ctl(el),s=V.svg(el,420,150),cap=V.cap(el),hist=[0],bu;
 function draw(m){s.innerHTML='';for(var i=0;i<n;i++){var b=v>>(n-1-i)&1;V.box(s,24+i*46,8,40,34,b,b?'hi':'','Q'+(n-1-i))}V.txt(s,236,30,'= '+v+'  ('+hex(v,1)+')','','start');
  for(var r=0;r<n;r++){var p='',y0=58+r*22;V.txt(s,4,y0+14,'Q'+r,'s dim','start');hist.forEach(function(h,i){var y=y0+((h>>r&1)?2:16),x=30+i*24;p+=(i?'L'+x+','+y:'M'+x+','+y)+' L'+(x+24)+','+y+' '});s.appendChild(S('path',{d:p,class:'ln '+(r===0?'hi':''),fill:'none','stroke-width':1.6}))}
  bu.textContent=up?'Counting up':'Counting down';cap.innerHTML=m||'A 4-bit synchronous counter: an adder (+1) feeding a register. Q0 toggles every clock; each higher bit toggles at half the rate of the one below, so Q<sub>k</sub> divides the clock by 2^(k+1).'}
 V.btn(c,'Clock ↑',function(){var o=v;v=(v+(up?1:15))&15;hist.push(v);if(hist.length>16)hist.shift();var ch=[];for(var i=0;i<4;i++)if((o^v)>>i&1)ch.push('Q'+i);draw(bin(o,4)+' → <b>'+bin(v,4)+'</b>. Toggled: '+ch.join(', ')+'. '+(up?'Counting up, bit i toggles when all lower bits are 1.':'Counting down, bit i toggles when all lower bits are 0.')+(v===(up?0:15)?' <b>Wrapped around</b> (modulo 16).':''))});
 bu=V.btn(c,'',function(){up=1-up;draw()});V.btn(c,'Reset',function(){v=0;hist=[0];draw('Reset: all flip-flops cleared.')});draw()};
V.r.shiftreg=function(el){var q=[0,0,0,0],sin=1,c=V.ctl(el),s=V.svg(el,420,70),cap=V.cap(el),bi;
 function draw(m){s.innerHTML='';V.txt(s,26,38,'Sin='+sin,'s gr');V.edge(s,50,34,74,34,0);q.forEach(function(b,i){V.box(s,76+i*74,16,52,36,b,b?'hi':'','Q'+i);if(i<3)V.edge(s,128+i*74,34,150+i*74,34,0)});V.edge(s,350,34,378,34,0);V.txt(s,398,38,'Sout','s dim');bi.textContent='Sin = '+sin;cap.innerHTML=m||'A chain of D flip-flops on one clock. Each edge moves every bit one place along: serial-in, serial-out; reading all Q at once makes it a serial-to-parallel converter.'}
 bi=V.btn(c,'',function(){sin=1-sin;draw()});V.btn(c,'Clock ↑',function(){var out=q[3];q=[sin].concat(q.slice(0,3));draw('Shifted: Sin entered Q0, the old Q3 (<b>'+out+'</b>) left on Sout. N bits take N clocks to load.')});V.btn(c,'Parallel load 1011',function(){q=[1,0,1,1];draw('Load = 1: all four flip-flops take D<sub>3:0</sub> at once. Shifting now sends the bits out one per clock (parallel-to-serial).')});draw()};
/* ---------- calculators ---------- */
V.r.dcalc=function(el,a){var F={
 addt:[['N (bits)=32','t_FA (ps)=300','t_pg (ps)=100','t_pg_block (ps)=600','t_AND_OR (ps)=200','k (block size)=4','t_pg_prefix (ps)=200','t_XOR (ps)=100'],function(v){var n=v.map(Number),N=n[0],rc=N*n[1],cla=n[2]+n[3]+(N/n[5]-1)*n[4]+n[5]*n[1],pa=n[2]+Math.log(N)/Math.LN2*n[6]+n[7];
  return '<table><tr><th>adder</th><th>delay</th><th></th></tr><tr><td>Ripple-carry</td><td>N·t_FA = '+N+' × '+n[1]+'</td><td class="hi">'+V.fx(rc/1000,2)+' ns</td></tr><tr><td>Carry-lookahead</td><td>t_pg + t_pg_block + (N/k − 1)·t_AND_OR + k·t_FA = '+n[2]+' + '+n[3]+' + '+(N/n[5]-1)+' × '+n[4]+' + '+n[5]+' × '+n[1]+'</td><td class="hi">'+V.fx(cla/1000,2)+' ns</td></tr><tr><td>Prefix</td><td>t_pg + log₂N·t_pg_prefix + t_XOR = '+n[2]+' + '+V.fx(Math.log(N)/Math.LN2,2)+' × '+n[6]+' + '+n[7]+'</td><td class="hi">'+V.fx(pa/1000,2)+' ns</td></tr></table>Ripple grows with N, lookahead with N/k, prefix with log₂N: speed is bought with hardware.'}],
 seq:[['t_pcq (ps)=80','t_ccq (ps)=30','t_setup (ps)=50','t_hold (ps)=60','Logic t_pd (ps)=250','Logic t_cd (ps)=25','Clock skew (ps)=0'],function(v){var n=v.map(Number),tc=n[0]+n[4]+n[2]+n[6],hold=n[1]+n[5]>=n[3]+n[6];
  return '<b>Setup</b>: T_c ≥ t_pcq + t_pd + t_setup'+(n[6]?' + t_skew':'')+' = '+n[0]+' + '+n[4]+' + '+n[2]+(n[6]?' + '+n[6]:'')+' = <b>'+tc+' ps</b> → f_max = <b>'+V.fx(1e6/tc,2)+' MHz</b> ('+V.fx(1e3/tc,3)+' GHz)<br><b>Hold</b>: t_ccq + t_cd ≥ t_hold'+(n[6]?' + t_skew':'')+' → '+n[1]+' + '+n[5]+' = '+(n[1]+n[5])+(hold?' ≥ ':' &lt; ')+(n[3]+n[6])+': '+(hold?'<b>met</b>.':'<span class="bad">violated</span>. Slowing the clock does <b>not</b> help; add buffers to the short path (needs '+(n[3]+n[6]-n[1]-n[5])+' ps more).')+'<br><span class="dim">Setup limits the longest path and the clock period; hold limits the shortest path and is independent of the period.</span>'}],
 path:[['Critical path gate delays t_pd (ps)=100,100,100=16','Short path gate delays t_cd (ps)=60=10'],function(v){var a=V.nums(v[0]),b=V.nums(v[1]),s=function(x){return x.reduce(function(t,y){return t+y},0)};return 'Propagation delay = sum along the <b>longest</b> (critical) path = '+a.join(' + ')+' = <b>'+s(a)+' ps</b>: the time until the output is guaranteed final.<br>Contamination delay = sum along the <b>shortest</b> path = '+b.join(' + ')+' = <b>'+s(b)+' ps</b>: the earliest the output can start to change.'}],
 mem:[['Address bits N=10','Data bits M=32'],function(v){var N=+v[0],M=+v[1],w=Math.pow(2,N),b=w*M;return 'Depth = 2^'+N+' = <b>'+w.toLocaleString()+' words</b> (rows); width = '+M+' bits (columns).<br>Array size = '+w.toLocaleString()+' × '+M+' = <b>'+b.toLocaleString()+' bits</b> = '+V.fx(b/8/1024,2)+' KB.<br>The address goes through an N:2^N <b>decoder</b> that raises exactly one <b>wordline</b>; the selected row drives the <b>bitlines</b>.'}],
 states:[['Number of states=5'],function(v){var n=+v[0]|0;if(n<1)throw 0;var b=Math.max(1,Math.ceil(Math.log(n)/Math.LN2));return 'Binary encoding: ⌈log₂'+n+'⌉ = <b>'+b+'</b> flip-flop(s); '+(Math.pow(2,b)-n)+' unused code(s).<br>One-hot encoding: <b>'+n+'</b> flip-flops, exactly one is 1; simpler next-state and output logic.<br>k flip-flops give at most 2^k states.'}]
 }[a];V.calc(el,F[0],F[1])};
/* ---------- MIPS ---------- */
var RN=['$0','$at','$v0','$v1','$a0','$a1','$a2','$a3','$t0','$t1','$t2','$t3','$t4','$t5','$t6','$t7','$s0','$s1','$s2','$s3','$s4','$s5','$s6','$s7','$t8','$t9','$k0','$k1','$gp','$sp','$fp','$ra'],
 FN={add:32,addu:33,sub:34,subu:35,and:36,or:37,xor:38,nor:39,slt:42,sll:0,srl:2,sra:3,sllv:4,srlv:6,srav:7,jr:8,mult:24,div:26,mfhi:16,mflo:18},OP={addi:8,addiu:9,slti:10,andi:12,ori:13,xori:14,lui:15,lw:35,sw:43,lb:32,sb:40,beq:4,bne:5,j:2,jal:3};
function reg(s){s=s.trim().toLowerCase();if(s==='$zero')return 0;var i=RN.indexOf(s);if(i<0&&/^\$\d+$/.test(s))i=+s.slice(1);if(!(i>=0&&i<32))throw 0;return i}
function enc(t){var m=t.trim().toLowerCase().match(/^(\w+)\s*(.*)$/),op=m[1],a=m[2].split(/[,()\s]+/).filter(Boolean),w,f;
 if(FN[op]!=null){var rs=0,rt=0,rd=0,sh=0;if(/^(sll|srl|sra)$/.test(op)){rd=reg(a[0]);rt=reg(a[1]);sh=num(a[2])&31}else if(/v$/.test(op)&&op.length===4){rd=reg(a[0]);rt=reg(a[1]);rs=reg(a[2])}else if(op==='jr')rs=reg(a[0]);else if(/^(mult|div)$/.test(op)){rs=reg(a[0]);rt=reg(a[1])}else if(/^mf/.test(op))rd=reg(a[0]);else{rd=reg(a[0]);rs=reg(a[1]);rt=reg(a[2])}
  w=(rs<<21|rt<<16|rd<<11|sh<<6|FN[op])>>>0;f=[['op',6,0],['rs',5,rs],['rt',5,rt],['rd',5,rd],['shamt',5,sh],['funct',6,FN[op]]];return{w:w,f:f,ty:'R'}}
 if(OP[op]==null)throw 0;if(op==='j'||op==='jal'){var ad=(num(a[0])>>>2)&0x3ffffff;w=(OP[op]*67108864+ad)>>>0;return{w:w,f:[['op',6,OP[op]],['addr',26,ad]],ty:'J'}}
 var s=0,r=0,im=0;if(/^(lw|sw|lb|sb)$/.test(op)){r=reg(a[0]);im=num(a[1]);s=reg(a[2])}else if(op==='lui'){r=reg(a[0]);im=num(a[1])}else if(/^b/.test(op)){s=reg(a[0]);r=reg(a[1]);im=num(a[2])}else{r=reg(a[0]);s=reg(a[1]);im=num(a[2])}
 w=(OP[op]*67108864+(s<<21|r<<16|(im&0xffff)))>>>0;return{w:w,f:[['op',6,OP[op]],['rs',5,s],['rt',5,r],['imm',16,im&0xffff]],ty:'I'}}
function dec(w){var op=w>>>26,rs=w>>>21&31,rt=w>>>16&31,rd=w>>>11&31,sh=w>>>6&31,fu=w&63,im=w&0xffff,si=im>=32768?im-65536:im,k;
 function nm(tab,val){for(var x in tab)if(tab[x]===val)return x;return null}
 if(op===0){k=nm(FN,fu);if(!k)throw 0;if(/^(sll|srl|sra)$/.test(k))return k+' '+RN[rd]+', '+RN[rt]+', '+sh;if(k.length===4&&/v$/.test(k))return k+' '+RN[rd]+', '+RN[rt]+', '+RN[rs];if(k==='jr')return 'jr '+RN[rs];return k+' '+RN[rd]+', '+RN[rs]+', '+RN[rt]}
 k=nm(OP,op);if(!k)throw 0;if(k==='j'||k==='jal')return k+' '+hex((w&0x3ffffff)*4)+'  (with the top 4 bits of PC + 4)';if(/^(lw|sw|lb|sb)$/.test(k))return k+' '+RN[rt]+', '+si+'('+RN[rs]+')';if(k==='lui')return 'lui '+RN[rt]+', '+hex(im,4);if(/^b/.test(k))return k+' '+RN[rs]+', '+RN[rt]+', '+si+'  (offset in instructions)';return k+' '+RN[rt]+', '+RN[rs]+', '+(/^(andi|ori|xori)$/.test(k)?hex(im,4):si)}
function showf(e){return '<table><tr>'+e.f.map(function(x){return '<th>'+x[0]+' ('+x[1]+')</th>'}).join('')+'</tr><tr>'+e.f.map(function(x){return '<td>'+(x[0]==='rs'||x[0]==='rt'||x[0]==='rd'?x[2]+' '+RN[x[2]]:x[0]==='imm'||x[0]==='addr'?hex(x[2],x[1]===16?4:7):x[2])+'</td>'}).join('')+'</tr><tr>'+e.f.map(function(x){return '<td class="hi"><code>'+bin(x[2],x[1])+'</code></td>'}).join('')+'</tr></table>'}
V.r.mips=function(el){var c=V.ctl(el),o=V.out(el),c2=V.ctl(el),o2=V.out(el),cap=V.cap(el),a=V.inp(c,'Assembly','add $s0, $s1, $s2',24,r1),h=V.inp(c2,'Machine code (hex)','0x8C0A0020',12,r2);
 V.sel(c,'examples',['add $s0, $s1, $s2','addi $s0, $s1, 5','lw $t2, 32($0)','sw $s1, 4($t1)','beq $t0, $0, 3','sll $t0, $s1, 2','j 0x004000A0','jr $ra','ori $s0, $s0, 0x8001'],function(e){a.value=e.target.value;r1()});
 function r1(){try{var e=enc(a.value);o.innerHTML='<b>'+e.ty+'-type</b>'+showf(e)+'Machine code: <b><code>'+hex(e.w)+'</code></b>'}catch(x){o.innerHTML='<span class="bad">Not recognised. Try: add, sub, and, or, slt, sll, addi, andi, ori, lw, sw, beq, bne, j, jal, jr.</span>'}}
 function r2(){try{var w=num(h.value)>>>0,asm=dec(w),e=enc(asm.split('  ')[0].replace(/0x0*([0-9A-F]+)$/,'0x$1'));o2.innerHTML=showf(e)+'<code>'+bin(w,32).replace(/(.{4})(?=.)/g,'$1 ')+'</code><br>Assembly: <b><code>'+asm+'</code></b>'}catch(x){o2.innerHTML='<span class="bad">Not a supported instruction.</span>'}}
 r1();r2();cap.innerHTML='Read the <b>opcode</b> first: 0 → R-type, then <b>funct</b> names the operation; 2 or 3 → J-type; anything else → I-type. In R-type assembly the destination comes first, but in machine code rd is the third register field.'};
V.r.mcalc=function(el,a){var F={
 bta:[['Address of the branch=0x00400020=12','imm field (instructions)=3=6'],function(v){var pc=num(v[0]),im=num(v[1]);return 'BTA = PC + 4 + (SignImm × 4) = '+hex(pc)+' + 4 + ('+im+' × 4) = <b>'+hex(pc+4+im*4)+'</b><br>The offset counts <b>instructions from the one after the branch</b>. A backward branch has a negative imm, stored as 16-bit two\'s complement: <code>'+hex(im&0xffff,4)+'</code>.'}],
 off:[['Address of the branch=0x00400020=12','Target address=0x00400030=12'],function(v){var pc=num(v[0]),t=num(v[1]),im=(t-pc-4)/4;return 'imm = (target − (PC + 4)) ÷ 4 = ('+hex(t)+' − '+hex(pc+4)+') ÷ 4 = <b>'+im+'</b> → 16-bit field <code>'+hex(im&0xffff,4)+'</code>'+(im!==Math.floor(im)?' <span class="bad">not word aligned</span>':'')+'. Reach: ±2^15 instructions.'}],
 jta:[['Address of the jump=0x0040005C=12','Target address=0x004000A0=12'],function(v){var pc=num(v[0]),t=num(v[1]),f=(t>>>2)&0x3ffffff,w=(2*67108864+f)>>>0;return '26-bit addr field = target[27:2] = target ÷ 4 = <b>'+hex(f,7)+'</b><br>Machine code for <code>j</code>: 000010 | '+bin(f,26)+' = <b>'+hex(w)+'</b><br>At run time: JTA = { (PC + 4)[31:28], addr, 00 } = { '+hex(((pc+4)>>>28),1)+', '+hex(f,7)+', 00 } = <b>'+hex((((pc+4)&0xf0000000)|(f<<2))>>>0)+'</b>. Only the top 4 bits come from the PC: pseudo-direct.'}],
 base:[['Base register value=0x10007000=12','Offset=24=6'],function(v){var b=num(v[0]),o=num(v[1]);return 'Effective address = base + sign-extended offset = '+hex(b)+' + '+o+' = <b>'+hex((b+o)>>>0)+'</b><br>Word '+(o/4)+' of an array starting at the base (offset = index × 4, because memory is byte-addressed and a word is 4 bytes).'}],
 ext:[['16-bit immediate (hex)=0x8001=8'],function(v){var x=num(v[0])&0xffff;return 'Sign-extended (addi, lw, sw, beq, slti): copy bit 15 into the upper 16 bits → <b>'+hex((x&0x8000?0xffff0000:0)+x)+'</b> = '+((x&0x8000)?x-65536:x)+'<br>Zero-extended (andi, ori, xori): upper 16 bits are 0 → <b>'+hex(x)+'</b> = '+x}],
 li:[['32-bit constant=0x6D5E4F3C=12'],function(v){var x=num(v[0])>>>0;return 'A 32-bit constant doesn\'t fit a 16-bit immediate, so load it in two halves:<br><code>lui $s0, '+hex(x>>>16,4)+'</code> → $s0 = '+hex((x>>>16)*65536)+'<br><code>ori $s0, $s0, '+hex(x&0xffff,4)+'</code> → $s0 = <b>'+hex(x)+'</b><br>ori (zero-extends) is used, not addi (sign-extends).'}],
 endian:[['Word=0x12345678=12','Stored at address=0=6'],function(v){var w=num(v[0])>>>0,a=num(v[1]),b=[w>>>24,w>>>16&255,w>>>8&255,w&255].map(function(x){return hex(x,2).slice(2)});return '<table><tr><th>address</th>'+[0,1,2,3].map(function(i){return '<th>'+(a+i)+'</th>'}).join('')+'</tr><tr><td>Big-endian</td>'+b.map(function(x){return '<td>'+x+'</td>'}).join('')+'</tr><tr><td>Little-endian</td>'+b.slice().reverse().map(function(x){return '<td>'+x+'</td>'}).join('')+'</tr></table>Big-endian puts the <b>most</b> significant byte at the lowest address; little-endian the <b>least</b>. The word\'s address is the same either way.'}],
 perf:[['Instructions (billions)=100','CPI=1','T_c (ps)=925'],function(v){var n=+v[0],c=+v[1],t=+v[2];return 'Execution time = #instructions × CPI × T_c = '+n+' × 10⁹ × '+c+' × '+t+' × 10⁻¹² s = <b>'+V.fx(n*c*t/1000,2)+' s</b>'}],
 tc1:[['t_pcq_PC=30','t_mem=250','t_RFread=150','t_ALU=200','t_mux=25','t_RFsetup=20'],function(v){var n=v.map(Number),t=n[0]+2*n[1]+n[2]+n[3]+n[4]+n[5];return 'Single-cycle critical path is <b>lw</b>: T_c = t_pcq_PC + 2·t_mem + t_RFread + t_ALU + t_mux + t_RFsetup = '+n[0]+' + '+2*n[1]+' + '+n[2]+' + '+n[3]+' + '+n[4]+' + '+n[5]+' = <b>'+t+' ps</b><br>Every instruction pays for the slowest one. 100 billion instructions × 1 × '+t+' ps = <b>'+V.fx(t/10,1)+' s</b>.'}],
 tc2:[['t_pcq=30','t_mux=25','t_ALU=200','t_mem=250','t_setup=20','% lw=25','% sw=10','% R-type=52','% beq=11','% j=2'],function(v){var n=v.map(Number),t=n[0]+n[1]+Math.max(n[2]+n[1],n[3])+n[4],cpi=(n[5]*5+n[6]*4+n[7]*4+n[8]*3+n[9]*3)/100;return 'Multicycle T_c = t_pcq + t_mux + max(t_ALU + t_mux, t_mem) + t_setup = '+n[0]+' + '+n[1]+' + '+Math.max(n[2]+n[1],n[3])+' + '+n[4]+' = <b>'+t+' ps</b><br>Average CPI = Σ fraction × cycles (lw 5, sw 4, R 4, beq 3, j 3) = <b>'+V.fx(cpi,2)+'</b><br>100 billion instructions: 100 × 10⁹ × '+V.fx(cpi,2)+' × '+t+' ps = <b>'+V.fx(cpi*t/10,1)+' s</b>. Shorter cycle, but more cycles and register overhead in each: it can still lose to single-cycle (92.5 s).'}]
 }[a];V.calc(el,F[0],F[1])};
V.r.memmap=function(el){var s=V.svg(el,400,236),L=[['Reserved','0x80000000 – 0xFFFFFFFC','OS and I/O',''],['Stack ↓','top: $sp = 0x7FFFFFFC','grows down; locals, saved registers','h2'],['Dynamic data: heap ↑','from 0x10010000','grows up; malloc / new','h2'],['Global data','0x10000000; $gp = 0x10008000','globals, reached by offset from $gp','hi'],['Text','0x00400000','the program\'s machine code','hi'],['Reserved','0x00000000','','']];
 L.forEach(function(l,i){V.box(s,8,8+i*37,150,33,l[0],l[3]);V.txt(s,168,24+i*37,l[1],'s','start');V.txt(s,168,37+i*37,l[2],'s dim','start')});V.cap(el).innerHTML='The MIPS memory map. Text and globals are fixed at load time; the heap and stack grow toward each other. 2 GB of user space, 2 GB reserved.'};
/* larger view: move a widget into a full-window overlay and back (Esc or the backdrop closes it); returns a function that adds its button */
function bigview(el,lab){var ov=null,hold=null,b;function esc(e){if(e.key==='Escape')go(0)}
 function go(on){if(on){hold=document.createComment('big');el.parentNode.insertBefore(hold,el);ov=V.H('div',{class:'scp-ov',role:'dialog','aria-modal':'true','aria-label':lab});
   ov.addEventListener('click',function(e){if(e.target===ov)go(0)});ov.appendChild(el);document.body.appendChild(ov);document.documentElement.style.overflow='hidden';document.addEventListener('keydown',esc);b.textContent='✕ Close'}
  else if(ov){hold.parentNode.insertBefore(el,hold);hold.remove();ov.remove();ov=null;document.documentElement.style.overflow='';document.removeEventListener('keydown',esc);b.textContent='⤢ Larger view'}}
 return function(p){b=V.btn(p,'⤢ Larger view',function(){go(!ov)});return b}}
/* ---------- single-cycle MIPS processor: the slides' full datapath + control unit (without j) ---------- */
V.r.sc=function(el){
 var REG={8:3,9:0,16:0x10010000,17:12,18:5,19:7},MEM={0x10010008:42},PC0=0x00400010,
  EX=['add $s0, $s1, $s2','sub $t0, $s1, $s2','and $t1, $s1, $s2','or $s3, $s1, $s2','slt $t2, $s2, $s1','lw $t0, 8($s0)','sw $s1, 12($s0)','addi $t1, $s1, -4','beq $s1, $s2, 3','beq $t1, $0, 3'],
  /* main decoder (slides' table): name, RegWrite, RegDst, ALUSrc, Branch, MemWrite, MemtoReg, ALUOp */
  MD={0:['R-type',1,1,0,0,0,0,'10'],35:['lw',1,0,1,0,0,1,'00'],43:['sw',0,'X',1,0,1,'X','00'],4:['beq',0,'X',0,1,0,'X','01'],8:['addi',1,0,1,0,0,0,'00']},MO=[0,35,43,4,8],
  SN=['RegWrite','RegDst','ALUSrc','Branch','MemWrite','MemtoReg','ALUOp'],FU={32:['add',2],34:['sub',6],36:['and',0],37:['or',1],42:['slt',7]},
  FT=['A AND B','A OR B','A + B','not used','A AND B′','A OR B′','A − B','SLT'],
  S,ph=0,tab='ins',WI={},CL={},BL={},MX={},VL=[],s,hv,pc,tb={};
 function rv(r){return r?(REG[r]|0):0}
 function fm(v){v=v|0;return v>-65536&&v<65536?String(v):hex(v)}
 function alu(F,A,B){var bb=F&4?~B:B,sum=(A+bb+(F&4?1:0))|0,y;switch(F&3){case 0:y=A&bb;break;case 1:y=A|bb;break;case 2:y=sum;break;default:y=sum>>>31}return{y:y|0,bb:bb|0,sum:sum}}
 function sim(w){var op=w>>>26,fn=w&63,m=MD[op],im=w&0xffff;if(!m||(op===0&&!FU[fn]))throw 0;
  var x={w:w,op:op,rs:w>>>21&31,rt:w>>>16&31,rd:w>>>11&31,fn:fn,im:im,si:im>=32768?im-65536:im,k:m[0],c:m.slice(1)};
  x.F=m[7]==='00'?2:m[7]==='01'?6:FU[fn][1];x.A=rv(x.rs);x.rd2=rv(x.rt);x.B=m[3]?x.si:x.rd2;var r=alu(x.F,x.A,x.B);x.y=r.y;x.bb=r.bb;x.sum=r.sum;x.zero=x.y===0?1:0;
  x.pcsrc=m[4]&&x.zero?1:0;x.pc=PC0;x.pp4=PC0+4;x.pcb=(PC0+4+x.si*4)>>>0;x.pcn=x.pcsrc?x.pcb:x.pp4;x.rdata=MEM[x.y>>>0]||0;x.wreg=m[2]===1?x.rd:x.rt;x.result=m[6]===1?x.rdata:x.y;return x}
 /* ---- svg helpers ---- */
 function P(p){return 'M'+p.map(function(q){return q[0]+','+q[1]}).join(' L')}
 function tx(par,x,y,t,cls,anc){var q=String(t).split('_'),e=V.S('text',{x:x,y:y,class:cls||'lb','text-anchor':anc||'start'},[q[0]]);if(q[1])e.appendChild(V.S('tspan',{dy:3,class:'sb'},[q[1]]));par.appendChild(e);return e}
 function wire(sv,reg,id,phs,pts,dots){var g=V.S('g',{class:'w'});g.appendChild(V.S('path',{d:P(pts),class:'wl'}));(dots||[]).forEach(function(d){g.appendChild(V.S('circle',{cx:d[0],cy:d[1],r:2.6,class:'dt'}))});
  sv.appendChild(g);if(reg)reg[id]={g:g,ph:phs};if(reg===WI){var h=V.S('path',{d:P(pts),class:'hit'});g.appendChild(h);h.addEventListener('mouseenter',function(){hv.innerHTML=desc(id)});h.addEventListener('mouseleave',info);h.addEventListener('click',function(){hv.innerHTML=desc(id)})}return g}
 function ctl(sv,pts){var g=V.S('g',{class:'c'});g.appendChild(V.S('path',{d:P(pts),class:'cwl'}));sv.appendChild(g);return g}
 function rect(x,y,w,h,rx){return V.S('rect',{x:x,y:y,width:w,height:h,rx:rx||3,class:'bx'})}
 function poly(p){return V.S('polygon',{points:p.map(function(q){return q.join(',')}).join(' '),class:'bx'})}
 function muxp(x,y,h){return poly([[x,y],[x+14,y+8],[x+14,y+h-8],[x,y+h]])}
 function addp(x,y,w,h){return poly([[x,y],[x+w,y+h*.25],[x+w,y+h*.75],[x,y+h],[x,y+h*.58],[x+w*.22,y+h*.5],[x,y+h*.42]])}
 function ck(x,y){return V.S('path',{d:'M'+x+','+y+' l6,8 l6,-8',class:'ck'})}
 function blk(id,shape,labs,key){var g=V.S('g',{class:'blk'});g.appendChild(shape);s.appendChild(g);(labs||[]).forEach(function(l){tx(g,l[0],l[1],l[2],l[3]||'bn',l[4]||'middle')});BL[id]={g:g,key:key};
  g.addEventListener('click',function(){if(id==='cu'||id==='alu'){tab=id;draw()}else hv.innerHTML=binfo(id)});return g}
 function mux(id,x,ins,out){var g=BL[id].g;MX[id]=ins.map(function(y){var p=V.S('path',{d:P([[x,y],[x+14,out]]),class:'mi'});g.appendChild(p);return p})}
 /* ---- controls ---- */
 el.classList.add('scp');
 var c1=V.ctl(el),c2=V.ctl(el),es=V.sel(c1,'example',EX,function(){inp.value=es.value;run()}),inp=V.inp(c1,'or type','add $s0, $s1, $s2',19,run),fb=bigview(el,'Single-cycle MIPS processor')(c1),
  PB=['Whole cycle','1 Fetch','2 Decode','3 Execute','4 Memory','5 Write back'].map(function(l,i){return V.btn(c2,l,function(){ph=i;draw()})}),
  bd=V.H('div',{class:'scp-b'}),fg=V.H('div',{class:'scp-f'}),pn=V.H('div',{class:'scp-p'});el.appendChild(bd);bd.appendChild(fg);bd.appendChild(pn);
 s=V.svg(fg,1070,590);s.classList.add('scd');s.classList.add('scm');hv=V.H('div',{class:'scp-hv'});fg.appendChild(hv);
 var c3=V.ctl(pn);[['ins','Instruction & signals'],['cu','Control unit'],['alu','ALU']].forEach(function(t){tb[t[0]]=V.btn(c3,t[1],function(){tab=t[0];draw()})});pc=V.H('div',{class:'vo'});pn.appendChild(pc);
 /* ---- datapath wires (id, phase, points, junction dots) ---- */
 var TAP={t_op:95,t_fn:118,t_rs:258,t_rt:300,t_rtd:390,t_rd:412,t_imm:470},BUS=[[95,118],[118,258],[258,300],[300,390],[390,412],[412,470]];
 [['pc',1,[[166,258],[200,258]],[[180,258]]],['pca',1,[[180,258],[180,416],[200,416]]],['four',1,[[190,466],[200,466]]],['ins',1,[[300,258],[380,258]]],
  ['pp4',1,[[240,442],[270,442],[270,514]],[[270,514]]],['pp4b',3,[[270,514],[780,514]]],['pp4m',5,[[270,514],[270,556],[92,556],[92,246],[104,246]]],
  ['pcb',5,[[820,490],[840,490],[840,578],[80,578],[80,270],[104,270]]],['pcn',5,[[118,258],[146,258]]],
  ['t_op',2,[[380,95],[420,95]]],['t_fn',2,[[380,118],[420,118]],[[380,118]]],['t_rs',2,[[380,258],[440,258]],[[380,258]]],['t_rt',2,[[380,300],[440,300]],[[380,300]]],
  ['t_rtd',2,[[380,390],[590,390]],[[380,390]]],['t_rd',2,[[380,412],[590,412]],[[380,412]]],['t_imm',2,[[380,470],[440,470]]],
  ['rd1',2,[[560,258],[720,258]]],['rd2',2,[[560,300],[630,300]],[[630,300]]],['rd2b',3,[[630,300],[660,300]]],['wd',4,[[630,300],[630,352],[850,352]]],
  ['si',2,[[560,470],[648,470]],[[648,470]]],['si_b',3,[[648,470],[648,330],[660,330]]],['si_s',3,[[648,470],[684,470]]],['sh',3,[[724,470],[780,470]]],
  ['srcb',3,[[674,316],[720,316]]],['ar',3,[[770,300],[815,300]],[[815,300]]],['arm',4,[[815,300],[850,300]]],['arr',5,[[815,300],[815,214],[1002,214],[1002,290],[1016,290]]],
  ['z',3,[[770,268],[800,268],[800,84],[846,84]]],['rdd',4,[[950,320],[1016,320]]],['res',5,[[1030,305],[1046,305],[1046,540],[366,540],[366,356],[440,356]]],
  ['wreg',5,[[604,401],[616,401],[616,436],[410,436],[410,334],[440,334]]]].forEach(function(d){wire(s,WI,d[0],d[1],d[2],d[3])});
 BUS.forEach(function(b,i){wire(s,WI,'bus'+i,2,[[380,b[0]],[380,b[1]]])});
 /* control lines: name, points, value position */
 [['MemtoReg',[[490,36],[1023,36],[1023,280]],[1028,272]],['MemWrite',[[490,56],[920,56],[920,236]],[925,229]],['Branch',[[490,76],[846,76]],[840,71,'end']],
  ['ALUControl',[[490,96],[745,96],[745,245]],[750,237]],['ALUSrc',[[490,116],[667,116],[667,290]],[672,282]],['RegDst',[[490,136],[597,136],[597,384]],[602,377]],
  ['RegWrite',[[490,156],[500,156],[500,236]],[505,229]],['PCSrc',[[868,80],[890,80],[890,12],[111,12],[111,236]],[116,228]]].forEach(function(d,i){
  var g=ctl(s,d[1]);if(i<7)tx(s,494,d[1][0][1]-6,d[0]==='ALUControl'?'ALUControl_2:0':d[0],'cl');CL[d[0]]={g:g,t:tx(s,d[2][0],d[2][1],'','cv',d[2][2])}});
 CL.Zero={g:{setAttribute:function(){}},t:tx(s,840,99,'','cv','end')};tx(s,895,84,'PCSrc','cl');
 /* blocks */
 blk('mpc',muxp(104,232,52),[[108,250,'0','bt'],[108,274,'1','bt']]);mux('mpc',104,[246,270],258);
 blk('pc',rect(146,236,20,44)).appendChild(ck(150,236));
 blk('im',rect(200,236,100,114),[[206,262,'A','lb','start'],[294,262,'RD','lb','end'],[250,302,'Instruction'],[250,318,'Memory']]);
 blk('add4',addp(200,398,40,88),[[224,446,'+']]);
 blk('cu',rect(420,24,70,148,10),[[455,52,'Control'],[455,67,'Unit'],[426,99,'Op','lb','start'],[426,122,'Funct','lb','start']],1);
 blk('rf',rect(440,236,120,136),[[446,262,'A1','lb','start'],[446,304,'A2','lb','start'],[446,338,'A3','lb','start'],[446,360,'WD3','lb','start'],[554,262,'RD1','lb','end'],[554,304,'RD2','lb','end'],[500,252,'WE3','lb'],[505,282,'Register'],[505,296,'File']]).appendChild(ck(446,236));
 blk('se',poly([[440,460],[560,448],[560,492],[440,480]]),[[500,474,'Sign Extend']]);
 blk('mdst',muxp(590,380,44),[[594,394,'0','bt'],[594,416,'1','bt']]);mux('mdst',590,[390,412],401);
 blk('msrc',muxp(660,286,60),[[664,304,'0','bt'],[664,334,'1','bt']]);mux('msrc',660,[300,330],316);
 blk('alu',addp(720,232,50,106),[[753,289,'ALU']],1);
 blk('sl2',rect(684,458,40,24),[[704,474,'<<2']]);
 blk('addb',addp(780,446,40,88),[[804,494,'+']]);
 blk('and',V.S('path',{d:'M846,68 H856 A12,12 0 0 1 856,92 H846 Z',class:'bx'}));
 blk('dm',rect(850,236,100,136),[[856,304,'A','lb','start'],[856,356,'WD','lb','start'],[944,324,'RD','lb','end'],[920,252,'WE','lb'],[900,280,'Data'],[900,294,'Memory']]).appendChild(ck(856,236));
 blk('mres',muxp(1016,276,58),[[1020,294,'0','bt'],[1020,324,'1','bt']]);mux('mres',1016,[290,320],305);
 /* static labels */
 [[122,252,'PC′'],[170,252,'PC'],[318,252,'Instr'],[684,252,'SrcA'],[686,310,'SrcB'],[776,323,'ALUResult'],[774,262,'Zero'],[955,314,'ReadData'],[656,346,'WriteData'],
  [568,464,'SignImm'],[276,460,'PCPlus4'],[846,494,'PCBranch'],[1040,534,'Result','lb','end'],[470,431,'WriteReg_4:0'],[156,224,'CLK','lb','middle'],[452,224,'CLK','lb','middle'],[862,224,'CLK','lb','middle'],[186,470,'4','lb','end'],
  [384,91,'31:26','bt'],[384,114,'5:0','bt'],[384,254,'25:21','bt'],[384,296,'20:16','bt'],[384,386,'20:16','bt'],[384,408,'15:11','bt'],[384,466,'15:0','bt']].forEach(function(l){tx(s,l[0],l[1],l[2],l[3]||'lb',l[4])});
 [[156,228,156,236],[452,228,452,236],[862,228,862,236]].forEach(function(l){s.appendChild(V.S('path',{d:P([[l[0],l[1]],[l[2],l[3]]]),class:'ckl'}))});
 /* live values on wires: position, wire that must be on, value */
 VL=[[122,300,'pc',function(){return hex(S.pc)}],[304,274,'ins',function(){return hex(S.w)}],[467,262,'t_rs',function(){return RN[S.rs]}],[467,304,'t_rt',function(){return RN[S.rt]}],
  [467,338,'wreg',function(){return RN[S.wreg]}],[475,360,'res',function(){return fm(S.result)}],[604,252,'rd1',function(){return fm(S.A)}],[566,294,'rd2',function(){return fm(S.rd2)}],
  [678,331,'srcb',function(){return fm(S.B)}],[568,486,'si',function(){return fm(S.si)}],[728,462,'sh',function(){return fm(S.si*4)}],[776,337,'ar',function(){return fm(S.y)}],
  [955,336,'rdd',function(){return fm(S.rdata)}],[656,366,'wd',function(){return fm(S.rd2)}],[1040,554,'res',function(){return fm(S.result)},'end'],
  [276,474,'pp4',function(){return hex(S.pp4)}],[846,508,'pcb',function(){return hex(S.pcb)}]].map(function(v){return{t:tx(s,v[0],v[1],'','vl',v[4]),w:v[2],f:v[3]}});
 /* ---- which wires, blocks and mux inputs an instruction uses ---- */
 function act(){var w={pc:1,ins:1,pca:1,four:1,pp4:1,pcn:1,t_op:1},b={pc:1,im:1,add4:1,cu:1,rf:1,alu:1,mpc:1,msrc:1},m={mpc:S.pcsrc},k=S.k;
  function on(l){l.split(' ').forEach(function(x){w[x]=1})}function bo(l){l.split(' ').forEach(function(x){b[x]=1})}
  if(S.c[6]==='10')w.t_fn=1;
  if(k==='R-type'){on('t_rs t_rt t_rd rd1 rd2 rd2b srcb ar arr res wreg');bo('mdst mres');m.msrc=0;m.mdst=1;m.mres=0}
  else if(k==='lw'){on('t_rs t_rtd t_imm rd1 si si_b srcb ar arm rdd res wreg');bo('se dm mdst mres');m.msrc=1;m.mdst=0;m.mres=1}
  else if(k==='sw'){on('t_rs t_rt t_imm rd1 rd2 wd si si_b srcb ar arm');bo('se dm');m.msrc=1}
  else if(k==='addi'){on('t_rs t_rtd t_imm rd1 si si_b srcb ar arr res wreg');bo('se mdst mres');m.msrc=1;m.mdst=0;m.mres=0}
  else{on('t_rs t_rt t_imm rd1 rd2 rd2b srcb z si si_s sh pp4b');bo('se sl2 addb and');m.msrc=0}
  on(S.pcsrc?'pcb':'pp4m');
  BUS.forEach(function(r,i){for(var t in TAP)if(w[t]&&((r[1]<=258&&TAP[t]<=r[0])||(r[0]>=258&&TAP[t]>=r[1])))w['bus'+i]=1});return{w:w,b:b,m:m}}
 function vis(p){return !ph||p<=ph}
 function lit(reg,a){for(var k in reg){var o=reg[k],on=a[k]&&vis(o.ph);o.g.setAttribute('class','w'+(on?' on'+(ph&&o.ph<ph?' past':''):''))}}
 /* ---- text: steps, hover info, block info ---- */
 function opx(){var A=fm(S.A),B=fm(S.B);return S.F===7?'is '+A+' &lt; '+B+'? → '+S.y:S.F===6?A+' − '+B+' = '+fm(S.y):S.F===2?A+' + '+B+' = '+fm(S.y):S.F===1?A+' OR '+B+' = '+fm(S.y):A+' AND '+B+' = '+fm(S.y)}
 function steps(){var k=S.k,c=S.c,r=RN,o=[];
  o[1]='<b>Fetch</b>: PC = '+hex(S.pc)+' → instruction memory → Instr = '+hex(S.w)+'. The PC + 4 adder already gives '+hex(S.pp4)+'.';
  o[2]='<b>Decode</b>: op = '+bin(S.op,6)+' → main decoder picks the <b>'+k+'</b> row'+(c[6]==='10'?'; funct = '+bin(S.fn,6)+' ('+FU[S.fn][0]+') goes to the ALU decoder':'')+'. Read rs = '+r[S.rs]+' → RD1 = '+fm(S.A)+(k==='R-type'||k==='sw'||k==='beq'?', rt = '+r[S.rt]+' → RD2 = '+fm(S.rd2):'')+(k!=='R-type'?'; SignImm = '+fm(S.si):'')+'.';
  o[3]='<b>Execute</b>: ALUSrc = '+c[2]+' → SrcB = '+(c[2]?'SignImm':'RD2')+'; ALUControl = '+bin(S.F,3)+' ('+FT[S.F]+'): '+opx()+'.'+(k==='beq'?' Zero = '+S.zero+'; the branch adder gives PCBranch = '+hex(S.pp4)+' + '+fm(S.si)+' × 4 = '+hex(S.pcb)+'.':'');
  o[4]='<b>Memory</b>: '+(k==='lw'?'read address '+hex(S.y)+' → ReadData = '+fm(S.rdata)+'.':k==='sw'?'MemWrite = 1: write '+fm(S.rd2)+' (rt = '+r[S.rt]+') to address '+hex(S.y)+' at the clock edge.':'not used (MemWrite = 0'+(c[0]?'; MemtoReg = 0 ignores ReadData':'')+').');
  o[5]='<b>Write back</b>: '+(c[0]?'Result = '+(c[5]?'ReadData':'ALUResult')+' = '+fm(S.result)+' → '+r[S.wreg]+' ('+(c[1]?'rd':'rt')+', RegDst = '+c[1]+') at the clock edge':'nothing (RegWrite = 0)')+'. PC ← '+(S.pcsrc?'PCBranch':'PC + 4')+' = '+hex(S.pcn)+(k==='beq'?' (PCSrc = Branch AND Zero = 1 AND '+S.zero+' = '+S.pcsrc+')':'')+'.';
  o[0]='<b>One clock cycle</b> does it all: green wires carry this instruction, blue lines are control. Pick a step above to build the path up in order.';return o}
 function info(){hv.innerHTML=steps()[ph]}
 function desc(k){var r=RN,t={pc:['PC',hex(S.pc)],ins:['Instr',hex(S.w)],pca:['PC → PC + 4 adder',hex(S.pc)],four:['constant','4'],pp4:['PCPlus4',hex(S.pp4)],pp4b:['PCPlus4 → branch adder',hex(S.pp4)],
  pp4m:['PCPlus4 → PC′ mux input 0',hex(S.pp4)],pcb:['PCBranch → PC′ mux input 1',hex(S.pcb)],pcn:['PC′, loaded into PC at the clock edge',hex(S.pcn)],
  t_op:['Instr<sub>31:26</sub> → Op',bin(S.op,6)],t_fn:['Instr<sub>5:0</sub> → Funct',bin(S.fn,6)],t_rs:['Instr<sub>25:21</sub> = rs → A1',S.rs+' = '+r[S.rs]],t_rt:['Instr<sub>20:16</sub> = rt → A2',S.rt+' = '+r[S.rt]],
  t_rtd:['Instr<sub>20:16</sub> = rt → RegDst mux input 0',S.rt+' = '+r[S.rt]],t_rd:['Instr<sub>15:11</sub> = rd → RegDst mux input 1',S.rd+' = '+r[S.rd]],t_imm:['Instr<sub>15:0</sub> = imm → Sign Extend',hex(S.im,4)],
  rd1:['RD1 = SrcA',r[S.rs]+' = '+fm(S.A)],rd2:['RD2',r[S.rt]+' = '+fm(S.rd2)],rd2b:['RD2 → ALUSrc mux input 0',fm(S.rd2)],wd:['WriteData (RD2) → data memory WD',fm(S.rd2)],
  si:['SignImm',fm(S.si)+' = '+hex(S.si)],si_b:['SignImm → ALUSrc mux input 1',fm(S.si)],si_s:['SignImm → shift left 2',fm(S.si)],sh:['SignImm << 2',fm(S.si*4)],srcb:['SrcB',fm(S.B)],
  ar:['ALUResult',fm(S.y)],arm:['ALUResult → data memory address',hex(S.y)],arr:['ALUResult → MemtoReg mux input 0',fm(S.y)],z:['Zero',S.zero],rdd:['ReadData',fm(S.rdata)],
  res:['Result → WD3',fm(S.result)],wreg:['WriteReg → A3',S.wreg+' = '+r[S.wreg]]}[k]||['Instr bus',hex(S.w)],a=act();
  return '<b>'+t[0]+'</b> = <code>'+t[1]+'</code>'+(a.w[k]?'':' <span class="dim">(computed, but not used by this instruction)</span>')}
 function binfo(id){var c=S.c;return {pc:'<b>PC register</b>: holds the address of this instruction ('+hex(S.pc)+') and loads PC′ = '+hex(S.pcn)+' at the next rising clock edge.',
  im:'<b>Instruction memory</b>: A = PC → RD = Instr = '+hex(S.w)+'. Read only, combinational.',add4:'<b>PC + 4 adder</b>: instructions are 4 bytes, so the next one is at '+hex(S.pp4)+'.',
  rf:'<b>Register file</b>: reads A1 → RD1 and A2 → RD2 combinationally; writes WD3 into register A3 at the clock edge only when WE3 = RegWrite = 1 (now '+c[0]+').',
  se:'<b>Sign extend</b>: copies Instr<sub>15</sub> into bits 31:16. imm = '+hex(S.im,4)+' → SignImm = '+hex(S.si)+' ('+fm(S.si)+').',
  mdst:'<b>RegDst mux</b>: WriteReg = rt (0, I-type) or rd (1, R-type). RegDst = '+c[1]+'.',msrc:'<b>ALUSrc mux</b>: SrcB = RD2 (0) or SignImm (1). ALUSrc = '+c[2]+'.',
  mres:'<b>MemtoReg mux</b>: Result = ALUResult (0) or ReadData (1). MemtoReg = '+c[5]+'.',mpc:'<b>PC′ mux</b>: PCPlus4 (0) or PCBranch (1), chosen by PCSrc = Branch AND Zero = '+S.pcsrc+'.',
  sl2:'<b>Shift left 2</b>: turns the word offset into a byte offset (× 4): '+fm(S.si)+' → '+fm(S.si*4)+'.',addb:'<b>Branch adder</b>: PCBranch = PCPlus4 + (SignImm << 2) = '+hex(S.pcb)+'.',
  and:'<b>AND gate</b>: PCSrc = Branch AND Zero = '+c[3]+' AND '+S.zero+' = '+S.pcsrc+'.',
  dm:'<b>Data memory</b>: A = ALUResult; RD is read every cycle; WD is written at the clock edge only when WE = MemWrite = 1 (now '+c[4]+').'}[id]}
 /* ---- detail panels ---- */
 function row(cells,hi){return '<tr>'+cells.map(function(x){return '<td class="'+(hi?'hi':'')+'">'+x+'</td>'}).join('')+'</tr>'}
 function insTab(){var e=enc(inp.value),c=S.c;
  return showf(e)+'Machine code <b><code>'+hex(S.w)+'</code></b> · '+S.k+(S.k==='R-type'?' ('+FU[S.fn][0]+')':'')+
   '<table><tr>'+SN.map(function(n){return '<th>'+n+'</th>'}).join('')+'<th>ALUControl</th><th>PCSrc</th></tr>'+row(c.concat([bin(S.F,3),S.pcsrc]).map(function(v){return v==='X'?'<span class="dim">X</span>':v}),1)+'</table>'+
   '<ol class="scp-st">'+steps().slice(1).map(function(x){return '<li>'+x+'</li>'}).join('')+'</ol>'+
   '<div class="dim" style="font-size:12px">Registers before: $s0 = 0x10010000, $s1 = 12, $s2 = 5, $s3 = 7, $t0 = 3, $t1 = 0, the rest 0; memory[0x10010008] = 42; PC = '+hex(PC0)+'.</div>'}
 function cuTab(){var c=S.c,d=V.H('div',{}),sv=V.svg(d,470,250),fu=c[6]==='10';sv.classList.add('scd');
  sv.appendChild(V.S('rect',{x:8,y:6,width:454,height:238,rx:10,class:'dash'}));tx(sv,20,26,'Control Unit','cl');
  wire(sv,0,0,0,[[106,95],[150,95]]).setAttribute('class','w on');tx(sv,14,91,'Opcode_5:0');tx(sv,14,110,bin(S.op,6),'vl');
  wire(sv,0,0,0,[[106,205],[150,205]]).setAttribute('class','w'+(fu?' on':''));tx(sv,14,201,'Funct_5:0');tx(sv,14,220,bin(S.fn,6)+(fu?'':' (ignored)'),'vl');
  var g=V.S('g',{class:'blk'});g.appendChild(rect(150,36,90,118,8));sv.appendChild(g);tx(g,195,90,'Main','bn','middle');tx(g,195,106,'Decoder','bn','middle');
  g=V.S('g',{class:'blk'+(fu?'':' dim2')});g.appendChild(rect(150,182,90,46,8));sv.appendChild(g);tx(g,195,201,'ALU','bn','middle');tx(g,195,217,'Decoder','bn','middle');
  [['MemtoReg',5],['MemWrite',4],['Branch',3],['ALUSrc',2],['RegDst',1],['RegWrite',0]].forEach(function(o,i){var y=48+i*20,v=c[o[1]];ctl(sv,[[240,y],[262,y]]).setAttribute('class','c'+(v===1?' on':v==='X'?' x':''));var t=tx(sv,266,y+4,o[0],'cl');t.appendChild(V.S('tspan',{class:'cv'},[' = '+v]))});
  ctl(sv,[[195,154],[195,182]]).setAttribute('class','c on');var t=tx(sv,203,173,'ALUOp_1:0','cl');t.appendChild(V.S('tspan',{class:'cv',dy:-3},[' = '+c[6]]));
  ctl(sv,[[240,205],[262,205]]).setAttribute('class','c on');t=tx(sv,266,209,'ALUControl_2:0','cl');t.appendChild(V.S('tspan',{class:'cv',dy:-3},[' = '+bin(S.F,3)]));
  var AD=[['00','X','010 (add)'],['X1','X','110 (subtract)'],['1X','100000 (add)','010'],['1X','100010 (sub)','110'],['1X','100100 (and)','000'],['1X','100101 (or)','001'],['1X','101010 (slt)','111']],
   ai=c[6]==='00'?0:c[6]==='01'?1:{32:2,34:3,36:4,37:5,42:6}[S.fn];
  return [d,'<b>Main decoder</b> (opcode → control signals and ALUOp)<table><tr><th>Instruction</th><th>Op<sub>5:0</sub></th>'+SN.map(function(n){return '<th>'+n+'</th>'}).join('')+'</tr>'+
   MO.map(function(o){return row([MD[o][0],bin(o,6)].concat(MD[o].slice(1)),o===S.op)}).join('')+'</table><b>ALU decoder</b> (ALUOp and funct → ALUControl)<table><tr><th>ALUOp<sub>1:0</sub></th><th>Funct</th><th>ALUControl<sub>2:0</sub></th></tr>'+
   AD.map(function(r,i){return row(r,i===ai)}).join('')+'</table><div class="cap">op = '+bin(S.op,6)+' → <b>'+S.k+'</b> row → ALUOp = '+c[6]+(fu?' (look at funct) → funct = '+bin(S.fn,6)+' ('+FU[S.fn][0]+')':c[6]==='00'?' (add)':' (subtract)')+' → ALUControl = <b>'+bin(S.F,3)+'</b>. ALUOp is never 11, so the table can use X1 and 1X; R-type funct always starts 10, so those two bits are ignored.</div>']}
 function aluTab(){var F=S.F,f=F&3,inv=F>>2,A=fm(S.A),d=aluSvg(F,{A:A,B:fm(S.B),bb:fm(S.bb),sum:fm(S.sum),y:fm(S.y),zero:S.zero});
  return [d,'<table><tr><td>A</td><td><code>'+bin(S.A,32)+'</code></td><td>'+A+'</td></tr><tr><td>'+(inv?'B′':'B')+'</td><td><code>'+bin(S.bb,32)+'</code></td><td>'+fm(S.bb)+'</td></tr><tr><td><b>Y</b></td><td class="hi"><code>'+bin(S.y,32)+'</code></td><td><b>'+fm(S.y)+'</b></td></tr></table>'+
   '<div class="cap">ALUControl = F<sub>2:0</sub> = <b>'+bin(F,3)+'</b>. F<sub>2</sub> = '+inv+(inv?' inverts B and sets the adder\'s carry-in, so the adder gives A + B′ + 1 = A − B':' passes B unchanged')+'; F<sub>1:0</sub> = '+bin(f,2)+' picks mux input '+f+' ('+['AND','OR','adder','SLT: the adder\'s sign bit, zero-extended'][f]+'): '+opx()+'. Zero = '+S.zero+(S.k==='beq'?(S.zero?': equal, so beq branches.':': not equal, so beq falls through.'):'.')+'</div>'+
   '<table><tr><th>F<sub>2:0</sub></th><th>Function</th></tr>'+FT.map(function(n,i){return row([bin(i,3),n],i===F)}).join('')+'</table>']}
 /* ---- redraw ---- */
 function draw(){var a=act(),c=S.c,k;lit(WI,a.w);
  for(k in MX)MX[k].forEach(function(p,i){p.setAttribute('class','mi'+(a.m[k]===i&&vis(k==='msrc'?3:5)?' on':''))});
  var cv={RegWrite:c[0],RegDst:c[1],ALUSrc:c[2],Branch:c[3],MemWrite:c[4],MemtoReg:c[5],ALUControl:bin(S.F,3),PCSrc:S.pcsrc,Zero:S.zero};
  for(k in CL){var v=cv[k],show=ph!==1;CL[k].g.setAttribute('class','c'+(!show?' hid':v==='X'?' x':/1/.test(String(v))?' on':''));CL[k].t.textContent=show?(k==='Zero'?'Zero '+v:String(v)):''}
  for(k in BL)BL[k].g.setAttribute('class','blk'+(a.b[k]?'':' dim')+(BL[k].key?' key':'')+(k===tab?' sel':''));
  VL.forEach(function(v){v.t.textContent=a.w[v.w]&&vis(WI[v.w].ph)?v.f():''});
  PB.forEach(function(b,i){b.classList.toggle('on',i===ph)});for(k in tb)tb[k].classList.toggle('on',k===tab);info();
  pc.innerHTML='';var r=tab==='cu'?cuTab():tab==='alu'?aluTab():[null,insTab()];if(r[0])pc.appendChild(r[0]);pc.insertAdjacentHTML('beforeend',r[1])}
 function run(){try{var e=enc(inp.value);S=sim(e.w);inp.classList.remove('bad');draw()}catch(x){inp.classList.add('bad');hv.innerHTML='<span class="bad">This datapath runs add, sub, and, or, slt, lw, sw, beq and addi (j is left out).</span>'}}
 run()};
/* ---------- multicycle control FSM: the slides' Figure 7.39 (S0–S8) + addi and j (S9–S11, H&H Fig. 7.42), every control signal in every state ---------- */
V.r.mfsm=function(el){
 var REG={8:3,9:0,16:0x10010000,17:12,18:5,19:7},MEM={0x10010008:42},PC0=0x00400010,
  EX=['lw $t0, 8($s0)','sw $s1, 12($s0)','add $s0, $s1, $s2','or $s3, $s1, $s2','beq $t1, $0, 3','beq $s1, $s2, 3','addi $t1, $s1, -4','j 0x00400040'],
  SEL=['IorD','ALUSrcA','ALUSrcB','ALUOp','PCSrc','RegDst','MemtoReg'],ENS=['IRWrite','PCWrite','Branch','MemWrite','RegWrite'],
  FU={32:['add',2],34:['sub',6],36:['and',0],37:['or',1],42:['slt',7]},
  /* name, title, cx, cy, rx, ry, signals (selects that matter, asserted enables), bubble lines as on the slides, addi/j extension */
  ST=[['S0','Fetch',165,90,118,50,{IorD:0,ALUSrcA:0,ALUSrcB:'01',ALUOp:'00',PCSrc:0,IRWrite:1,PCWrite:1},['IorD = 0, PCSrc = {0}','ALUSrcA = 0','ALUSrcB = 01, ALUOp = 00','IRWrite, PCWrite']],
   ['S1','Decode',520,90,88,42,{ALUSrcA:0,ALUSrcB:'11',ALUOp:'00'},['ALUSrcA = 0','ALUSrcB = 11','ALUOp = 00']],
   ['S2','MemAdr',250,255,84,40,{ALUSrcA:1,ALUSrcB:'10',ALUOp:'00'},['ALUSrcA = 1','ALUSrcB = 10','ALUOp = 00']],
   ['S3','MemRead',80,420,66,28,{IorD:1},['IorD = 1']],
   ['S4','MemWriteback',262,420,84,46,{RegDst:0,MemtoReg:1,RegWrite:1},['RegDst = 0','MemtoReg = 1','RegWrite']],
   ['S5','MemWrite',440,420,70,34,{IorD:1,MemWrite:1},['IorD = 1','MemWrite']],
   ['S6','Execute',610,255,82,40,{ALUSrcA:1,ALUSrcB:'00',ALUOp:'10'},['ALUSrcA = 1','ALUSrcB = 00','ALUOp = 10']],
   ['S7','ALUWriteback',610,420,82,42,{RegDst:1,MemtoReg:0,RegWrite:1},['RegDst = 1','MemtoReg = 0','RegWrite']],
   ['S8','Branch',880,90,90,52,{ALUSrcA:1,ALUSrcB:'00',ALUOp:'01',PCSrc:1,Branch:1},['ALUSrcA = 1','ALUSrcB = 00','ALUOp = 01','PCSrc = {1}','Branch']],
   ['S9','ADDIExecute',800,255,82,40,{ALUSrcA:1,ALUSrcB:'10',ALUOp:'00'},['ALUSrcA = 1','ALUSrcB = 10','ALUOp = 00'],1],
   ['S10','ADDIWriteback',800,420,88,42,{RegDst:0,MemtoReg:0,RegWrite:1},['RegDst = 0','MemtoReg = 0','RegWrite'],1],
   ['S11','Jump',975,255,66,30,{PCSrc:2,PCWrite:1},['PCSrc = 10','PCWrite'],1]],
  NX=['S1','S2 (lw, sw) · S6 (R-type) · S8 (beq)','S3 (lw) · S5 (sw)','S4','S0','S0','S7','S0','S0','S10','S0','S0'],
  DO=['Read memory at the PC (IorD = 0) into IR (IRWrite). The idle ALU adds PC + 4 (ALUSrcA = 0, ALUSrcB = 01, ALUOp = 00) and the PC takes it (PCSrc picks ALUResult, PCWrite).',
   'The register file reads rs and rt into A and B and the immediate is sign-extended; the opcode picks the next state. The free ALU computes the branch target PC + 4 + SignImm × 4 into ALUOut (ALUSrcA = 0, ALUSrcB = 11, ALUOp = 00).',
   'lw and sw: the ALU adds base A and SignImm (ALUSrcA = 1, ALUSrcB = 10, ALUOp = 00); the address goes into ALUOut.',
   'IorD = 1 sends ALUOut to the memory address; the word read lands in the Data register.',
   'Write Data into rt: RegDst = 0, MemtoReg = 1, RegWrite.',
   'IorD = 1 addresses memory with ALUOut and MemWrite stores B (the rt value).',
   'The ALU computes A funct B (ALUSrcA = 1, ALUSrcB = 00, ALUOp = 10, so the ALU decoder reads funct); the result goes into ALUOut.',
   'Write ALUOut into rd: RegDst = 1, MemtoReg = 0, RegWrite.',
   'The ALU subtracts A − B (ALUOp = 01). PCSrc offers ALUOut (the target from S1) as PC′ and Branch loads it only if Zero: PCEn = PCWrite + Branch · Zero.',
   'addi: the ALU adds A and SignImm (ALUSrcA = 1, ALUSrcB = 10, ALUOp = 00) into ALUOut.',
   'Write ALUOut into rt: RegDst = 0, MemtoReg = 0, RegWrite.',
   'PCSrc = 10 picks the jump target {PC[31:28], addr, 00} and PCWrite loads it.'],
  ED=[[0,1,[[283,90],[432,90]]],[1,8,[[608,90],[790,90]],'Op = BEQ',699,82,'middle'],[1,2,[[452,116],[300,222]],'Op = LW or SW',368,160,'end'],[1,6,[[560,127],[600,215]],'Op = R-type',566,180,'end'],
   [1,9,[[590,118],[760,222]],'Op = ADDI',670,198,'end'],[1,11,[[603,105],[930,226]],'Op = J',838,182,'start'],[2,3,[[195,284],[115,393]],'Op = LW',146,345,'end'],[2,5,[[300,284],[410,394]],'Op = SW',366,330,'start'],
   [3,4,[[146,420],[178,420]]],[6,7,[[610,295],[610,378]]],[9,10,[[800,295],[800,378]]]],
  RET={4:[[262,466],[262,490]],5:[[440,454],[440,490]],7:[[610,462],[610,490]],10:[[800,462],[800,490]],8:[[970,90],[1055,90],[1055,490]],11:[[1041,255],[1055,255],[1055,490]]},
  PATH={lw:[0,1,2,3,4],sw:[0,1,2,5],R:[0,1,6,7],beq:[0,1,8],addi:[0,1,9,10],j:[0,1,11]},
  ext=1,X,path=[0],snap=[],i=0,tm=null,G=[],E=[],RG={},uid='mf'+Math.random().toString(36).slice(2,7),s,hv,pn;
 function rv(r){return r?(REG[r]|0):0}
 function fm(v){v=v|0;return v>-65536&&v<65536?String(v):hex(v)}
 function alu(F,A,B){var bb=F&4?~B:B,sum=(A+bb+(F&4?1:0))|0;return [A&bb,A|bb,sum,sum>>>31][F&3]|0}
 function P(p){return 'M'+p.map(function(q){return q[0]+','+q[1]}).join(' L')}
 function tx(par,x,y,t,cls,anc){var q=String(t).split('_'),e=V.S('text',{x:x,y:y,class:cls||'lb','text-anchor':anc||'start'},[q[0]]);if(q[1])e.appendChild(V.S('tspan',{dy:3,class:'sb'},[q[1]]));par.appendChild(e);return e}
 function pcs(v){return ext?bin(v,2):String(v)}
 function sig(k,n){var v=ST[k][6][n];if(v==null)return SEL.indexOf(n)>=0?'X':0;return n==='PCSrc'?pcs(v):v}
 /* ---- controls ---- */
 el.classList.add('scp');
 var c1=V.ctl(el),c2=V.ctl(el),es=V.sel(c1,'example',EX,function(){inp.value=es.value;load()}),inp=V.inp(c1,'or type','lw $t0, 8($s0)',19,load),
  xl=V.H('label',{},''),xb=V.H('input',{type:'checkbox','aria-label':'addi and j'});xb.checked=true;xl.appendChild(xb);xl.appendChild(document.createTextNode(' addi and j (S9–S11)'));c1.appendChild(xl);
 xb.addEventListener('change',function(){ext=xb.checked;load()});bigview(el,'Multicycle control FSM')(c1);
 function stop(){if(tm){clearInterval(tm);tm=null;pb.textContent='Play'}}
 V.btn(c2,'⏮',function(){stop();go(0)});V.btn(c2,'◀ Back',function(){stop();go(i-1)});V.btn(c2,'Next ▶',function(){stop();go(i+1)});
 var pb=V.btn(c2,'Play',function(){if(tm){stop();return}if(i>=path.length)go(0);pb.textContent='Pause';tm=setInterval(function(){if(i>=path.length)stop();else go(i+1)},1400)});
 var bd=V.H('div',{class:'scp-b'}),fg=V.H('div',{class:'scp-f'});pn=V.H('div',{class:'scp-p vo'});el.appendChild(bd);bd.appendChild(fg);bd.appendChild(pn);
 /* ---- multicycle datapath + control unit (slides' Fig. 7.27; PCJump input only with addi and j), driven by the same steps ---- */
 var d=V.svg(fg,1090,600),DW={},DC={},DB={},DM={},DV=[],capt='';d.classList.add('scd');d.classList.add('scm');
 function dw(id,pts,dots){var g=V.S('g',{class:'w'});g.appendChild(V.S('path',{d:P(pts),class:'wl'}));(dots||[]).forEach(function(q){g.appendChild(V.S('circle',{cx:q[0],cy:q[1],r:2.6,class:'dt'}))});
  var h=V.S('path',{d:P(pts),class:'hit'});g.appendChild(h);d.appendChild(g);DW[id]=g;h.addEventListener('mouseenter',function(){hv.innerHTML=ddesc(id)});h.addEventListener('mouseleave',function(){hv.innerHTML=capt});h.addEventListener('click',function(){hv.innerHTML=ddesc(id)})}
 function rect(x,y,w,h,rx){return V.S('rect',{x:x,y:y,width:w,height:h,rx:rx||3,class:'bx'})}
 function poly(p){return V.S('polygon',{points:p.map(function(q){return q.join(',')}).join(' '),class:'bx'})}
 function muxp(x,y,w,h){return poly([[x,y],[x+w,y+8],[x+w,y+h-8],[x,y+h]])}
 function ck(x,y){return V.S('path',{d:'M'+x+','+y+' l5,7 l5,-7',class:'ck'})}
 function db(id,shape,labs,clk){var g=V.S('g',{class:'blk'});g.appendChild(shape);if(clk)g.appendChild(ck(clk[0],clk[1]));d.appendChild(g);(labs||[]).forEach(function(l){tx(g,l[0],l[1],l[2],l[3]||'bn',l[4]||'middle')});DB[id]=g;
  g.addEventListener('click',function(){hv.innerHTML=dinfo(id);if(id==='cu')s.scrollIntoView({behavior:'smooth',block:'center'})});return g}
 function dmux(id,x,w,ins,out){DM[id]=ins.map(function(y){var p=V.S('path',{d:P([[x,y],[x+w,out]]),class:'mi'});DB[id].appendChild(p);return p})}
 var DT={t_op:160,t_fn:185,t_rs:314,t_rt:340,t_rtd:380,t_rd:402,t_imm:520},DBUS=[[160,185],[185,314],[314,340],[340,380],[380,402],[402,520]];
 [['pc',[[60,314],[90,314]],[[70,314]]],['pcA',[[70,314],[70,245],[632,245],[632,294],[640,294]]],['adr',[[104,326],[130,326]]],['rd',[[220,314],[240,314]],[[230,314]]],['rdd',[[230,314],[230,455],[240,455]]],
  ['ins',[[258,314],[300,314]],[[300,314]]],['t_op',[[300,160],[330,160]]],['t_fn',[[300,185],[330,185]],[[300,185]]],['t_rs',[[300,314],[420,314]]],['t_rt',[[300,340],[420,340]],[[300,340]]],
  ['t_rtd',[[300,380],[330,380]],[[300,380]]],['t_rd',[[300,402],[330,402]],[[300,402]]],['t_imm',[[300,520],[420,520]]],['wreg',[[344,391],[420,391]]],['wd3',[[384,443],[420,443]]],['datr',[[258,455],[370,455]]],
  ['rd1',[[540,314],[560,314]]],['rd2',[[540,345],[560,345]]],['a',[[578,314],[640,314]]],['b',[[578,345],[690,345]],[[600,345]]],['bwd',[[600,345],[600,545],[118,545],[118,410],[130,410]]],
  ['si',[[540,520],[660,520]],[[634,520]]],['si10',[[660,520],[660,391],[690,391]]],['sis',[[634,520],[634,426]]],['sh',[[652,414],[690,414]]],['four',[[676,368],[690,368]]],
  ['srca',[[654,305],[740,305]]],['srcb',[[708,380],[740,380]]],['ar',[[790,350],[850,350]],[[850,350]]],['arO',[[850,350],[880,350]]],['ar0',[[850,350],[850,318],[930,318],[930,340],[940,340]]],
  ['z',[[790,316],[815,316],[815,78],[860,78]]],['ao',[[898,350],[912,350]],[[912,350]]],['ao1',[[912,350],[912,362],[940,362]]],['aoL1',[[912,350],[912,565],[358,565]],[[358,565]]],
  ['aoL2',[[358,565],[80,565],[80,338],[90,338]]],['aoM',[[358,565],[358,432],[370,432]]],['pj',[[925,422],[925,384],[940,384]]],['pcn',[[954,362],[970,362],[970,590],[15,590],[15,314],[40,314]]]].forEach(function(w){dw(w[0],w[1],w[2])});
 DBUS.forEach(function(r,k){dw('bus'+k,[[300,r[0]],[300,r[1]]])});
 /* control lines: name, points, value position, label position (null = none), rotate */
 [['IorD',[[330,70],[97,70],[97,304]],[101,297],[326,66,'end']],['MemWrite',[[330,95],[185,95],[185,290]],[189,286],[326,91,'end']],['IRWrite',[[330,120],[253,120],[253,290]],[257,286],[326,116,'end']],
  ['PCWrite',[[400,48],[903,48]],[897,44,'end'],[404,42]],['Branch',[[400,68],[860,68]],[856,64,'end'],[404,62]],['PCSrc',[[400,96],[947,96],[947,334]],[951,328],[404,90]],
  ['ALUControl',[[400,116],[765,116],[765,292]],[769,288],[404,110,0,'ALUControl_2:0']],['ALUSrcB',[[400,136],[699,136],[699,335]],[703,329],[404,130,0,'ALUSrcB_1:0']],['ALUSrcA',[[400,156],[647,156],[647,284]],[651,280],[404,150]],
  ['RegWrite',[[400,176],[480,176],[480,290]],[484,286],[404,170]],['RegDst',[[337,215],[337,374]],[341,366],[341,222,'rot']],['MemtoReg',[[377,215],[377,426]],[381,418],[381,222,'rot']],
  ['PCEn',[[934,57],[960,57],[960,12],[55,12],[55,290]],[59,286],[964,62]]].forEach(function(c){var g=V.S('g',{class:'c'});g.appendChild(V.S('path',{d:P(c[1]),class:'cwl'}));d.appendChild(g);
  var L=c[3];if(L){var t=tx(d,L[0],L[1],L[3]||c[0],'cl',L[2]==='end'?'end':'start');if(L[2]==='rot')t.setAttribute('transform','rotate(90 '+L[0]+' '+L[1]+')')}DC[c[0]]={g:g,t:tx(d,c[2][0],c[2][1],'','cv',c[2][2])}});
 DC.Zero={g:null,t:tx(d,820,300,'','cv')};tx(d,795,310,'Zero','lb');
 /* blocks */
 db('pc',rect(40,290,20,48),0,[41,290]);db('iord',muxp(90,300,14,52),[[93,318,'0','bt','start'],[93,342,'1','bt','start']]);dmux('iord',90,14,[314,338],326);
 db('mem',rect(130,290,90,140),[[136,330,'A','lb','start'],[214,318,'RD','lb','end'],[136,414,'WD','lb','start'],[185,306,'WE','lb'],[175,362,'Instr / Data'],[175,377,'Memory']],[134,290]);
 db('ir',rect(240,290,18,48),0,[241,290]);db('data',rect(240,435,18,40),0,[241,435]);
 db('cu',rect(330,40,70,175,10),[[365,90,'Control'],[365,105,'Unit'],[336,164,'Op','lb','start'],[336,189,'Funct','lb','start']],[360,40]);
 db('mdst',muxp(330,370,14,42),[[333,384,'0','bt','start'],[333,406,'1','bt','start']]);dmux('mdst',330,14,[380,402],391);
 db('mreg',muxp(370,422,14,43),[[373,436,'0','bt','start'],[373,459,'1','bt','start']]);dmux('mreg',370,14,[432,455],443);
 db('rf',rect(420,290,120,180),[[426,318,'A1','lb','start'],[426,344,'A2','lb','start'],[426,395,'A3','lb','start'],[426,447,'WD3','lb','start'],[534,318,'RD1','lb','end'],[534,349,'RD2','lb','end'],[480,306,'WE3','lb'],[480,410,'Register'],[480,424,'File']],[424,290]);
 db('se',poly([[420,510],[540,498],[540,542],[420,530]]),[[480,524,'Sign Extend']]);
 db('ra',rect(560,298,18,32),0,[564,298]);db('rb',rect(560,331,18,28),0,[564,331]);
 db('msa',muxp(640,280,14,50),[[643,298,'0','bt','start'],[643,318,'1','bt','start']]);dmux('msa',640,14,[294,314],305);
 db('msb',muxp(690,330,18,100),[[692,349,'00','bt','start'],[692,372,'01','bt','start'],[692,395,'10','bt','start'],[692,418,'11','bt','start']]);dmux('msb',690,18,[345,368,391,414],380);
 db('sl2',rect(616,402,36,24),[[634,418,'<<2']]);
 db('alu',poly([[740,280],[790,310],[790,370],[740,400],[740,349.6],[751,340],[740,330.4]]),[[772,345,'ALU']]);
 db('rao',rect(880,332,18,36),0,[884,332]);db('mpc',muxp(940,330,14,65),[[943,344,'0','bt','start'],[943,366,'1','bt','start']]);dmux('mpc',940,14,[340,362,384],362);
 var pj2=tx(DB.mpc,943,388,'2','bt','start');
 db('and',V.S('path',{d:'M860,60 H870 A12,12 0 0 1 870,84 H860 Z',class:'bx'}));db('or',V.S('path',{d:'M900,40 Q910,57 900,74 Q922,74 934,57 Q922,40 900,40 Z',class:'bx'}));
 var andor=V.S('g',{class:'w'});andor.appendChild(V.S('path',{d:P([[882,72],[892,72],[892,66],[904,66]]),class:'wl'}));d.appendChild(andor);
 [[22,308,'PC′'],[62,308,'PC'],[106,322,'Adr'],[262,308,'Instr'],[262,449,'Data'],[584,309,'A'],[584,341,'B'],[660,299,'SrcA'],[712,374,'SrcB'],[796,364,'ALUResult'],[868,388,'ALUOut'],[550,514,'SignImm'],[668,372,'4','lb','end'],
  [925,436,'PCJump','lb','middle'],[304,156,'31:26','bt'],[304,181,'5:0','bt'],[304,310,'25:21','bt'],[304,336,'20:16','bt'],[304,376,'20:16','bt'],[304,398,'15:11','bt'],[304,516,'15:0','bt']].forEach(function(l){var t=tx(d,l[0],l[1],l[2],l[3]||'lb',l[4]);if(l[2]==='PCJump')DB.pjl=t});
 /* live values: position, wire */
 DV=[[110,240,'pcA'],[234,356,'rd'],[584,330,'a'],[584,362,'b'],[550,534,'si'],[712,394,'srcb'],[796,378,'ar'],[868,402,'ao'],[262,470,'datr'],[976,420,'pcn'],[175,397,'adr','middle'],[438,330,'t_rs'],[438,356,'t_rt'],[438,382,'wreg'],[438,460,'wd3']].map(function(v){return{t:tx(d,v[0],v[1],'','vl',v[3]),w:v[2]}});
 /* what each state puts on the wires (keys = the wires it uses) */
 function dvals(st){var A=rv(X.rs),B=rv(X.rt),si=X.si,p4=PC0+4,bt=(p4+si*4)>>>0,ad=(A+si)|0,dd=MEM[ad>>>0]||0,r=alu(X.F,A,B),h4=hex(X.w&0xffff,4);
  return [{pc:hex(PC0),adr:hex(PC0),rd:hex(X.w),pcA:hex(PC0),srca:hex(PC0),four:'4',srcb:'4',ar:hex(p4),ar0:hex(p4),pcn:hex(p4)},
   {ins:hex(X.w),t_op:bin(X.op,6),t_rs:RN[X.rs],t_rt:RN[X.rt],rd1:fm(A),rd2:fm(B),t_imm:h4,si:fm(si),sis:fm(si),sh:fm(si*4),pcA:hex(p4),srca:hex(p4),srcb:fm(si*4),ar:hex(bt),arO:hex(bt)},
   {ins:hex(X.w),t_op:bin(X.op,6),a:fm(A),srca:fm(A),t_imm:h4,si:fm(si),si10:fm(si),srcb:fm(si),ar:fm(ad),arO:fm(ad)},
   {ao:hex(ad),aoL1:hex(ad),aoL2:hex(ad),adr:hex(ad),rd:fm(dd),rdd:fm(dd)},
   {datr:fm(dd),wd3:fm(dd),ins:hex(X.w),t_rtd:RN[X.rt],wreg:RN[X.rt]},
   {ao:hex(ad),aoL1:hex(ad),aoL2:hex(ad),adr:hex(ad),b:fm(B),bwd:fm(B)},
   {ins:hex(X.w),t_fn:bin(X.fn,6),a:fm(A),b:fm(B),srca:fm(A),srcb:fm(B),ar:fm(r),arO:fm(r)},
   {ao:fm(r),aoL1:fm(r),aoM:fm(r),wd3:fm(r),ins:hex(X.w),t_rd:RN[X.rd],wreg:RN[X.rd]},
   {a:fm(A),b:fm(B),srca:fm(A),srcb:fm(B),ar:fm(A-B),z:A===B?1:0,ao:hex(bt),ao1:hex(bt),pcn:hex(bt)},
   {ins:hex(X.w),a:fm(A),srca:fm(A),t_imm:h4,si:fm(si),si10:fm(si),srcb:fm(si),ar:fm(ad),arO:fm(ad)},
   {ao:fm(ad),aoL1:fm(ad),aoM:fm(ad),wd3:fm(ad),ins:hex(X.w),t_rtd:RN[X.rt],wreg:RN[X.rt]},
   {pj:hex(((p4&0xF0000000)|((X.w&0x3ffffff)<<2))>>>0),pcn:hex(((p4&0xF0000000)|((X.w&0x3ffffff)<<2))>>>0)}][st]}
 var WR=[['ir','pc'],['ra','rb','rao'],['rao'],['data'],['rf'],['mem'],['rao'],['rf'],[],['rao'],['rf'],['pc']],
  DN={pc:'PC → IorD mux 0',pcA:'PC → ALUSrcA mux 0',adr:'Adr (memory address)',rd:'RD (memory output)',rdd:'RD → Data register',ins:'Instr (IR output)',t_op:'Instr<sub>31:26</sub> → Op',t_fn:'Instr<sub>5:0</sub> → Funct',
   t_rs:'Instr<sub>25:21</sub> = rs → A1',t_rt:'Instr<sub>20:16</sub> = rt → A2',t_rtd:'Instr<sub>20:16</sub> = rt → RegDst mux 0',t_rd:'Instr<sub>15:11</sub> = rd → RegDst mux 1',t_imm:'Instr<sub>15:0</sub> → Sign Extend',wreg:'A3 (write register)',
   wd3:'WD3 (write data)',datr:'Data register → MemtoReg mux 1',rd1:'RD1 → A',rd2:'RD2 → B',a:'A → ALUSrcA mux 1',b:'B → ALUSrcB mux 00',bwd:'B → memory WD',si:'SignImm',si10:'SignImm → ALUSrcB mux 10',sis:'SignImm → shift left 2',
   sh:'SignImm × 4 → ALUSrcB mux 11',four:'constant 4 → ALUSrcB mux 01',srca:'SrcA',srcb:'SrcB',ar:'ALUResult',arO:'ALUResult → ALUOut register',ar0:'ALUResult → PCSrc mux 0',z:'Zero',ao:'ALUOut',ao1:'ALUOut → PCSrc mux 1',
   aoL1:'ALUOut',aoL2:'ALUOut → IorD mux 1',aoM:'ALUOut → MemtoReg mux 0',pj:'PCJump {PC[31:28], addr, 00} → PCSrc mux 10',pcn:'PC′ → PC'};
 function ddesc(id){var cur=path[i],v=cur==null?null:dvals(cur),nm=DN[id]||'Instr bus';if(/^bus/.test(id))return '<b>Instr bus</b>: IR bits fanned out to the register file, sign extend and control unit.';
  return '<b>'+nm+'</b>'+(v&&v[id]!=null?' = <code>'+v[id]+'</code>':' <span class="dim">(not used this cycle)</span>')}
 function dinfo(id){return {pc:'<b>PC</b>: loads PC′ only when PCEn = PCWrite + Branch · Zero is 1.',iord:'<b>IorD mux</b>: the one memory is addressed by PC (0, fetch) or ALUOut (1, data).',
  mem:'<b>Instruction / data memory</b>: one memory for both; reads RD every cycle, writes WD when MemWrite = 1.',ir:'<b>Instruction register (IR)</b>: holds the instruction for the rest of its cycles; loads only when IRWrite = 1 (S0).',
  data:'<b>Data register</b>: holds the word read in S3 for the write back in S4.',cu:'<b>Control unit</b> = the main controller FSM (drawn below; it scrolls into view) + the unchanged ALU decoder. It has a state register, hence the clock.',
  mdst:'<b>RegDst mux</b>: write register = rt (0) or rd (1).',mreg:'<b>MemtoReg mux</b>: WD3 = ALUOut (0) or Data (1).',rf:'<b>Register file</b>: reads rs and rt every cycle; writes WD3 into A3 when RegWrite = 1.',
  se:'<b>Sign extend</b>: Instr<sub>15:0</sub> → 32-bit SignImm.',ra:'<b>A register</b>: holds RD1 (rs) for the next cycle.',rb:'<b>B register</b>: holds RD2 (rt) for the next cycle.',
  msa:'<b>ALUSrcA mux</b>: SrcA = PC (0) or A (1).',msb:'<b>ALUSrcB mux</b>: SrcB = B (00), 4 (01), SignImm (10) or SignImm × 4 (11).',sl2:'<b>Shift left 2</b>: word offset → byte offset.',
  alu:'<b>ALU</b>: one ALU does everything: PC + 4 (S0), the branch target (S1), addresses, R-type work and the beq compare.',rao:'<b>ALUOut register</b>: holds the ALU result for the next cycle.',
  mpc:'<b>PCSrc mux</b>: PC′ = ALUResult (0, PC + 4 in S0) or ALUOut (1, branch target in S8)'+(ext?' or PCJump (10, S11)':'')+'.',and:'<b>AND</b>: Branch · Zero.',or:'<b>OR</b>: PCEn = PCWrite + Branch · Zero.'}[id]}
 function dgo(cur){var v=cur==null?{}:dvals(cur),on={},k;for(k in v)on[k]=1;if(on.t_rs||on.t_rt||on.t_rtd||on.t_rd||on.t_imm||on.t_op||on.t_fn)on.ins=1;
  DBUS.forEach(function(r,j){for(var t in DT)if(on[t]&&((r[1]<=314&&DT[t]<=r[0])||(r[0]>=314&&DT[t]>=r[1])))on['bus'+j]=1});
  for(k in DW)DW[k].setAttribute('class','w'+(on[k]?' on':''));DW.pj.style.display=ext?'':'none';DB.pjl.style.display=pj2.style.display=ext?'':'none';
  var g=function(n){return cur==null?'X':sig(cur,n)},cv={IorD:g('IorD'),MemWrite:g('MemWrite'),IRWrite:g('IRWrite'),PCWrite:g('PCWrite'),Branch:g('Branch'),PCSrc:g('PCSrc'),ALUSrcB:g('ALUSrcB'),ALUSrcA:g('ALUSrcA'),RegWrite:g('RegWrite'),RegDst:g('RegDst'),MemtoReg:g('MemtoReg')},
   op=g('ALUOp');cv.ALUControl=op==='00'?'010':op==='01'?'110':op==='10'?bin(X.F,3):'X';var z=v.z!=null?v.z:'';cv.PCEn=cur==null?'':(cv.PCWrite||(cv.Branch&&v.z)?1:0);
  if(cur==null)for(k in cv)cv[k]='';
  for(k in DC){var x=k==='Zero'?z:cv[k];if(DC[k].g)DC[k].g.setAttribute('class','c'+(x==='X'?' x':/1/.test(String(x))?' on':''));DC[k].t.textContent=String(x)}
  andor.setAttribute('class','w'+(cv.Branch?' on':''));
  var sel={iord:cv.IorD,mdst:cv.RegDst,mreg:cv.MemtoReg,msa:cv.ALUSrcA,msb:cv.ALUSrcB,mpc:cv.PCSrc};
  for(k in DM){var n=sel[k]===''||sel[k]==='X'?-1:parseInt(String(sel[k]),ext&&k==='mpc'||k==='msb'?2:10);DM[k].forEach(function(p,j){p.setAttribute('class','mi'+(j===n?' on':''))})}
  var wr=cur==null?[]:WR[cur].filter(function(b){return !(cur===8&&b==='pc'&&!v.z)});if(cur===8&&v.z)wr=['pc'];
  for(k in DB)if(DB[k].setAttribute&&k!=='pjl')DB[k].setAttribute('class','blk'+(wr.indexOf(k)>=0?' sel':'')+(k==='cu'?' key':''));
  DV.forEach(function(x){x.t.textContent=v[x.w]!=null?v[x.w]:''})}
 s=V.svg(fg,1070,505);s.classList.add('scd');s.classList.add('scm');s.classList.add('fsm');hv=V.H('div',{class:'scp-hv'});fg.appendChild(hv);fg.insertBefore(hv,s);
 s.appendChild(V.S('defs',{},[['a','mfa'],['g','mfg']].map(function(m){return V.S('marker',{id:uid+m[0],viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'},[V.S('path',{d:'M0,1L10,5L0,9z',class:m[1]})])})));
 /* ---- drawing: return bus, edges, states ---- */
 var base=V.S('g',{class:'w'});s.appendChild(base);
 base.appendChild(V.S('path',{d:P([[1055,490],[18,490],[18,90],[47,90]]),class:'wl','marker-end':'url(#'+uid+'a)'}));
 for(var k in RET)RG[k]={b:V.S('path',{d:P(RET[k]),class:'wl'}),h:V.S('path',{d:P(RET[k].concat([[18,490],[18,90],[47,90]])),class:'wl hl','marker-end':'url(#'+uid+'g)'})};
 for(k in RET)base.appendChild(RG[k].b);for(k in RET)s.appendChild(RG[k].h);
 tx(s,30,30,'Reset','lb');var rs=V.S('g',{class:'w'});rs.appendChild(V.S('path',{d:P([[60,36],[96,58]]),class:'wl','marker-end':'url(#'+uid+'a)'}));s.appendChild(rs);
 E=ED.map(function(d){var g=V.S('g',{class:'w'}),p=V.S('path',{d:P(d[2]),class:'wl','marker-end':'url(#'+uid+'a)'});g.appendChild(p);s.appendChild(g);if(d[3])tx(g,d[4],d[5],d[3],'lb',d[6]);return{g:g,p:p,f:d[0],t:d[1]}});
 G=ST.map(function(st,k){var g=V.S('g',{class:'blk'});g.appendChild(V.S('ellipse',{cx:st[2],cy:st[3],rx:st[4],ry:st[5],class:'bx'}));s.appendChild(g);
  var n=st[7].length+1,o=-(n-1)*7.5;tx(g,st[2],st[3]+o+4,st[0]+': '+st[1],'stt','middle');var L=st[7].map(function(l,j){return tx(g,st[2],st[3]+o+15*(j+1)+4,l,'lb','middle')});
  g.addEventListener('click',function(){var at=path.indexOf(k);if(at>=0){stop();go(at)}else hv.innerHTML='<b>'+st[0]+' '+st[1]+'</b>: '+DO[k]+' <span class="dim">Not on this instruction\'s path.</span>'});return{g:g,L:L}});
 /* ---- run the instruction through its states, recording the registers after each clock edge ---- */
 function load(){stop();try{var e=enc(inp.value),w=e.w,op=w>>>26,fn=w&63,k=op===0&&FU[fn]?'R':{35:'lw',43:'sw',4:'beq',8:'addi',2:'j'}[op];if(!k)throw 0;
   if(!ext&&(k==='addi'||k==='j')){inp.classList.add('bad');hv.innerHTML='<span class="bad">Tick “addi and j” to run '+k+' (S9–S11 are not in the slides\' Figure 7.39).</span>';return}
   X={w:w,k:k,op:op,fn:fn,rs:w>>>21&31,rt:w>>>16&31,rd:w>>>11&31,si:((w&0xffff)<<16)>>16};X.F=k==='R'?FU[fn][1]:k==='beq'?6:2;path=PATH[k];sim();inp.classList.remove('bad');go(0)}
  catch(x){inp.classList.add('bad');hv.innerHTML='<span class="bad">The FSM runs add, sub, and, or, slt, lw, sw, beq, addi and j.</span>'}}
 function sim(){var R={PC:hex(PC0),IR:'—',A:'—',B:'—',ALUOut:'—',Data:'—'},pc=PC0,A=rv(X.rs),B=rv(X.rt),si=X.si,ao=0,d=0,bt=0,r;snap=[];
  path.forEach(function(st){var ch={},rtl='',wr='',z=null;
   if(st===0){R.IR=hex(X.w);pc=PC0+4;R.PC=hex(pc);ch={IR:1,PC:1};rtl='IR ← Mem[PC] = '+hex(X.w)+'; ALUResult = PC + 4 = '+hex(pc)+' → PC'}
   else if(st===1){bt=(pc+si*4)>>>0;ao=bt;R.A=fm(A);R.B=fm(B);R.ALUOut=hex(bt);ch={A:1,B:1,ALUOut:1};rtl='A ← '+RN[X.rs]+' = '+fm(A)+', B ← '+RN[X.rt]+' = '+fm(B)+'; ALUOut ← PC + SignImm × 4 = '+hex(pc)+' + '+si+' × 4 = '+hex(bt)+(X.k==='beq'?' (the branch target)':' (unused unless beq: harmless)')}
   else if(st===2||st===9){ao=(A+si)|0;R.ALUOut=fm(ao);ch={ALUOut:1};rtl='ALUOut ← A + SignImm = '+fm(A)+' + '+si+' = '+fm(ao)}
   else if(st===3){d=MEM[ao>>>0]||0;R.Data=fm(d);ch={Data:1};rtl='Data ← Mem[ALUOut] = Mem['+hex(ao)+'] = '+fm(d)}
   else if(st===4){wr=RN[X.rt]+' ← '+fm(d);rtl='R['+RN[X.rt]+'] ← Data = '+fm(d)}
   else if(st===5){wr='Mem['+hex(ao)+'] ← '+fm(B);rtl='Mem['+hex(ao)+'] ← B = '+fm(B)}
   else if(st===6){ao=alu(X.F,A,B);R.ALUOut=fm(ao);ch={ALUOut:1};rtl='ALUOut ← A '+FU[X.fn][0]+' B = '+fm(A)+' '+FU[X.fn][0]+' '+fm(B)+' = '+fm(ao)}
   else if(st===7){wr=RN[X.rd]+' ← '+fm(ao);rtl='R['+RN[X.rd]+'] ← ALUOut = '+fm(ao)}
   else if(st===8){r=alu(6,A,B);z=r===0?1:0;if(z){pc=bt;R.PC=hex(pc);ch={PC:1}}rtl='ALUResult = A − B = '+fm(r)+' → Zero = '+z+'; PCEn = PCWrite + Branch · Zero = 0 + 1 · '+z+' = '+z+(z?' → PC ← ALUOut = '+hex(bt):' → PC stays '+hex(pc)+' (falls through)')}
   else if(st===10){wr=RN[X.rt]+' ← '+fm(ao);rtl='R['+RN[X.rt]+'] ← ALUOut = '+fm(ao)}
   else if(st===11){pc=((pc&0xF0000000)|((X.w&0x3ffffff)<<2))>>>0;R.PC=hex(pc);ch={PC:1};rtl='PC ← {PC[31:28], addr, 00} = '+hex(pc)}
   snap.push({R:JSON.parse(JSON.stringify(R)),ch:ch,rtl:rtl,wr:wr,z:z})})}
 /* ---- show step i (i = path.length: back to S0) ---- */
 function go(n){i=Math.max(0,Math.min(path.length,n));var cur=path[i],back=i===path.length,last=path[path.length-1];
  G.forEach(function(g,k){var st=ST[k],at=path.indexOf(k);g.g.style.display=st[8]&&!ext?'none':'';
   g.g.setAttribute('class','blk'+(st[8]?' ext':'')+(k===cur||(back&&k===0)?' sel':at>=0&&at<i?' vis':at>=0?'':' dim'));
   st[7].forEach(function(l,j){g.L[j].textContent=l.replace('{0}',pcs(0)).replace('{1}',pcs(1))})});
  E.forEach(function(e){var a=path.indexOf(e.f),on=a>=0&&path[a+1]===e.t&&a+1<=i,hide=(ST[e.f][8]||ST[e.t][8])&&!ext;e.g.style.display=hide?'none':'';e.g.setAttribute('class','w'+(on?' on':''));e.p.setAttribute('marker-end','url(#'+uid+(on?'g':'a')+')')});
  for(var k in RG){RG[k].b.style.display=ST[k][8]&&!ext?'none':'';RG[k].h.style.display=back&&+k===last?'':'none'}
  var c=back?null:snap[i],F=cur==null?0:sig(cur,'ALUOp'),ac=F==='00'?'010 (add)':F==='01'?'110 (subtract)':F==='10'?bin(X.F,3)+' ('+FU[X.fn][0]+', from funct)':'X',pe=back?0:(sig(cur,'PCWrite')||(sig(cur,'Branch')&&c.z)?1:0);
  hv.innerHTML=back?'<b>Back to S0</b>: '+(X.k==='R'?'R-type':X.k)+' took <b>'+path.length+' cycles</b> ('+path.map(function(p){return ST[p][0]}).join(' → ')+'); the next clock edge fetches the next instruction.':
   '<b>Cycle '+(i+1)+' of '+path.length+' · '+ST[cur][0]+' '+ST[cur][1]+'</b>: '+DO[cur];capt=hv.innerHTML;dgo(back?null:cur);
  var rows=ST.filter(function(st){return ext||!st[8]}).map(function(st){var k=ST.indexOf(st),on=path.indexOf(k)>=0;
   return '<tr><td class="'+(k===cur?'hi':on?'h2':'')+'">'+st[0]+' '+st[1]+'</td><td class="dim">'+bin(k,4)+'</td>'+SEL.concat(ENS).map(function(n){var v=sig(k,n);return '<td class="'+(k===cur?'hi':v==='X'||v===0&&ENS.indexOf(n)>=0?'dim':'')+'">'+v+'</td>'}).join('')+'<td class="'+(k===cur?'hi':'dim')+'">'+NX[k].replace(/ · S9.*/,'')+(k===1&&ext?' · S9 (addi) · S11 (j)':'')+'</td></tr>'}).join('');
  var regs=['PC','IR','A','B','ALUOut','Data'],sn=back?snap[snap.length-1]:c;
  pn.innerHTML=(back?'':'<div class="scp-rt"><b>'+ST[cur][0]+'</b> '+c.rtl+'.</div><div class="cap">ALUControl = <b>'+ac+'</b> · PCEn = PCWrite + Branch · Zero = <b>'+pe+'</b> · state register = <b>'+bin(cur,4)+'</b> · next: '+(i+1<path.length?ST[path[i+1]][0]:'S0')+'</div>')+
   '<b>Registers after '+(back?'the last':'this')+' clock edge</b> (non-architectural: IR, A, B, ALUOut, Data)<table><tr>'+regs.map(function(r){return '<th>'+r+'</th>'}).join('')+'<th>written</th></tr><tr>'+regs.map(function(r){return '<td class="'+(!back&&sn.ch[r]?'hi':'')+'">'+sn.R[r]+'</td>'}).join('')+'<td class="'+(!back&&c.wr?'hi':'')+'">'+(back?'—':c.wr||'—')+'</td></tr></table>'+
   '<b>Every control signal in every state</b> (selects: X = don\'t care; enables: 0 unless asserted)<table><tr><th>State</th><th>S<sub>3:0</sub></th>'+SEL.concat(ENS).map(function(n){return '<th>'+n+'</th>'}).join('')+'<th>Next state</th></tr>'+rows+'</table>'+
   '<div class="dim" style="font-size:12px">Registers before: $s0 = 0x10010000, $s1 = 12, $s2 = 5, $t0 = 3, $t1 = 0; memory[0x10010008] = 42; PC = '+hex(PC0)+'. Blue rows: this instruction\'s states.'+(ext?' PCSrc is 2 bits once j is added: 00 ALUResult, 01 ALUOut, 10 jump target.':' PCSrc: 0 = ALUResult, 1 = ALUOut.')+'</div>'}
 load()};
/* ---------- pipeline diagram: step through the cycles of a scenario (ideal, fwd, stall, branch) ---------- */
V.r.pipe=function(el,arg){var NM={F:'IF',D:'ID',E:'EX',M:'MEM',W:'WB'},
 SC={ideal:{r:[['lw $s2, 40($0)','F D E M W'],['add $s3, $s9, $s10','. F D E M W'],['sub $s4, $t1, $s5','. . F D E M W'],['and $s5, $t5, $t6','. . . F D E M W'],['sw $s6, 20($s1)','. . . . F D E M W']],a:[],
   n:{1:'lw is fetched.',2:'lw is decoded while add is fetched.',5:'The pipeline is full: five instructions in five stages at once.',9:'Five instructions in 9 cycles; once full, one instruction finishes every cycle.'}},
  fwd:{r:[['add $s0, $s2, $s3','F D E M W'],['and $t0, $s0, $s1','. F D E M W'],['or $t1, $s4, $s0','. . F D E M W'],['sub $t2, $s0, $s5','. . . F D E M W']],a:[[0,4,1],[0,5,2]],
   n:{3:'and reads $s0 in Decode, but add has only just computed it: the register file still holds the old value.',4:'Forward: add’s result, now in the Memory stage, goes straight into and’s Execute.',5:'Forward from Writeback into or. sub reads $s0 from the register file: written in the first half of the cycle, read in the second.',8:'No stalls: forwarding hides the dependence completely.'}},
  stall:{r:[['lw $s0, 40($0)','F D E M W'],['and $t0, $s0, $s1','. F D D* E M W'],['or $t1, $s4, $s0','. . F F* D E M W'],['sub $t2, $s0, $s5','. . . . F D E M W']],a:[[0,5,1]],
   n:{3:'and will need $s0 in Execute in cycle 4, but lw reads memory only in cycle 4.',4:'Stall: and stays in Decode, or stays in Fetch, and a bubble (all controls 0) enters Execute.',5:'lw’s loaded value is forwarded from Writeback into and. or reads $s0 from the register file.',9:'One stall cycle: 9 cycles instead of 8.'}},
  branch:{r:[['20 beq $t1, $t2, L','F D E M W'],['24 sub $t8, $s0, $s1','. F D E x'],['28 or $t9, $s6, $s7','. . F D x'],['2C slt $t3, $s2, $s3','. . . F x'],['64 L: add $s2, $s3, $s4','. . . . F D E M W']],a:[],
   n:{1:'beq is fetched. The processor predicts not taken and keeps fetching in order.',4:'beq is decided in the Memory stage: taken. The three instructions behind it are on the wrong path.',5:'They are flushed (their pipeline registers cleared) and fetching restarts at the target L = 0x64.',9:'Misprediction penalty: 3 cycles. Comparing the registers in Decode cuts it to 1.'}}},
 S0=SC[arg]||SC.ideal,R=S0.r.map(function(x){return [x[0],x[1].split(' ')]}),C=Math.max.apply(null,R.map(function(x){return x[1].length})),
 LW=150,P=50,s=V.svg(el,LW+C*P+4,26+R.length*32),cells=[],arrs=[];
 for(var c=1;c<=C;c++)V.txt(s,LW+(c-1)*P+23,14,c,'s dim');
 R.forEach(function(x,r){var y=22+r*32;V.txt(s,4,y+16,x[0],'',  'start');x[1].forEach(function(k,c){if(k==='.')return;var st=k[0]==='x'?'×':NM[k[0]],b=V.box(s,LW+c*P,y,46,24,st);cells.push({b:b,c:c+1,k:k})})});
 (S0.a||[]).forEach(function(a){var x=LW+(a[1]-1)*P+42,y1=22+a[0]*32+14,y2=22+a[2]*32+12;var e=V.edge(s,x,y1,x,y2,0,'hi',a[2]-a[0]>1?-12:0);arrs.push({e:e,c:a[1]})});
 V.step(el,C,function(i){var cy=i+1,now=[];cells.forEach(function(o){var stall=o.k.length>1,fl=o.k==='x',cls=o.c>cy?'off':fl?'bad':stall?'bad':o.c===cy?'hi':'';o.b.setAttribute('class','g '+cls)});
  arrs.forEach(function(a){a.e.style.opacity=a.c<=cy?1:0});
  R.forEach(function(x){var k=x[1][cy-1];if(k&&k!=='.')now.push((k==='x'?'flushed':NM[k[0]]+(k.length>1?' (stalled)':''))+': '+x[0])});
  return '<b>Cycle '+cy+'</b>'+(S0.n[cy]?' — '+S0.n[cy]:'')+'<br><span class="dim">'+(now.join(' · ')||'pipeline empty')+'</span>'},1400)};
})();
