/* CIE (EIE-1) widgets: Business Model Canvas, Value Proposition Canvas, break-even, dilution, startup metrics */
(function(){var S=V.S,H=V.H;
function inr(x){return '₹'+Math.round(x).toLocaleString('en-IN')}
function lines(s,x,y,arr,cls){arr.forEach(function(t,i){V.txt(s,x,y+i*14-(arr.length-1)*7,t,cls)})}

/* ---- Business Model Canvas (M7): click a block; lenses show desirability / feasibility / viability ---- */
var BMC={
 kp:['Key Partners','Who do you rely on outside the company?','Kinds: strategic co-operation, joint venture, buyer–supplier, partnering with competitors. Reasons: economy of scale, resources you lack, less risk.','Zepto partners for the brands it sells, its buildings and the payment rails.'],
 ka:['Key Activities','What must you do well? Crucial, not merely useful.','Families: production, problem solving (one client at a time), platform or network (matching two sides).','Swiggy: dispatch, which rider takes which order on which route.'],
 kr:['Key Resources','Which assets does the model need?','Types: physical, intellectual (brand, patents, data), human, financial. Test: remove it, does the value proposition still stand?','Amul: plants and cold chain (physical) plus a trusted brand (intellectual).'],
 vp:['Value Propositions','What are you offering, and what does it get done for them?','Sources: newness, performance, customisation, getting the job done, design, brand/status, price, cost reduction, risk reduction, accessibility, convenience. Pick one or two.','Zepto: same products, no lower price; the proposition is convenience, ten minutes.'],
 cr:['Customer Relationships','What relationship do you set up with each segment?','Get, keep, upsell. Types from hands-on to scalable: personal assistance, dedicated assistant, self service, automated, communities, co-creation.','Swiggy One: a paid membership that keeps you ordering (keep).'],
 ch:['Channels','How does each segment want to be reached?','Five phases: awareness → evaluation → purchase → delivery → after sales. Direct or indirect, owned or partner.','Flipkart owns its app, warehouses and Ekart: more control, more fixed cost.'],
 cs:['Customer Segments','Which customers are you serving, and what jobs do they want done?','Shapes: mass, niche, segmented, diversified market.','Zomato: diners and restaurants, two segments, each with its own value proposition.'],
 co:['Cost Structure','What does running the model cost?','Stance: cost driven or value driven. Then fixed vs variable costs, economies of scale and scope.','Zepto: dark-store rent is fixed, rider payouts are variable.'],
 rs:['Revenue Streams','What will customers pay for, and how?','Mechanisms: product sale, usage fee, subscription, lending/renting, licensing, commission. Transaction or recurring.','Zomato: commission, advertising and membership fees.']};
var LENS={d:['Desirability: do people want it? The customer-facing right side.',['vp','cr','ch','cs']],f:['Feasibility: can we deliver it? The operational left side.',['kp','ka','kr']],v:['Viability: is it sustainable? The money in the bottom row.',['co','rs']]};
V.r.bmc=function(el){var W=488,s=V.svg(el,W,290),c=92,g=4,x0=6,top=6,h1=200,h2=76,G={};
 function blk(k,x,y,w,h,lab){var gr=S('g',{class:'g','data-k':k,style:'cursor:pointer'},[S('rect',{x:x,y:y,width:w,height:h,rx:4,class:'b'})]);s.appendChild(gr);
  lab.forEach(function(t,i){gr.appendChild(S('text',{x:x+w/2,y:y+h/2+4+(i-(lab.length-1)/2)*14,'text-anchor':'middle',class:'t'},[t]))});G[k]=gr;gr.addEventListener('click',function(){pick(k)})}
 var X=function(i){return x0+i*(c+g)},hh=(h1-g)/2;
 blk('kp',X(0),top,c,h1,['Key','Partners']);blk('ka',X(1),top,c,hh,['Key','Activities']);blk('kr',X(1),top+hh+g,c,hh,['Key','Resources']);
 blk('vp',X(2),top,c,h1,['Value','Propositions']);blk('cr',X(3),top,c,hh,['Customer','Relationships']);blk('ch',X(3),top+hh+g,c,hh,['Channels']);
 blk('cs',X(4),top,c,h1,['Customer','Segments']);var bw=(5*c+4*g-g)/2;blk('co',x0,top+h1+g,bw,h2,['Cost Structure']);blk('rs',x0+bw+g,top+h1+g,bw,h2,['Revenue Streams']);
 var ctl=V.ctl(el),cap=V.cap(el),bs={};
 [['d','Desirability'],['f','Feasibility'],['v','Viability']].forEach(function(l){bs[l[0]]=V.btn(ctl,l[1],function(){lens(l[0])})});
 function clear(){for(var k in G)G[k].setAttribute('class','g');for(var b in bs)bs[b].className=''}
 function pick(k){clear();G[k].setAttribute('class','g hi');var d=BMC[k];cap.innerHTML='<b>'+d[0]+'</b> '+d[1]+'<br>'+d[2]+'<br><i>Example:</i> '+d[3]}
 function lens(l){clear();bs[l].className='on';LENS[l][1].forEach(function(k){G[k].setAttribute('class','g hi')});for(var k in G)if(LENS[l][1].indexOf(k)<0)G[k].setAttribute('class','g off');
  cap.innerHTML='<b>'+LENS[l][0].split(':')[0]+'</b>'+LENS[l][0].slice(LENS[l][0].indexOf(':'))}
 cap.innerHTML='Click a block to see what it holds. Read a canvas right side, then left side, then the bottom row.'};

/* ---- Value Proposition Canvas (M6): value map (square) fits customer profile (circle); Namma Blend Cafe ---- */
var VPC={
 ps:['Products and services','What you offer, built on your value proposition; helps customers do functional, social or emotional jobs.','South Indian staples, continental options, cozy seating with Wi-Fi and charging, takeaway.','jo'],
 gc:['Gain creators','How your offer creates the gains customers want: outcomes, benefits, savings, positive emotions.','Wi-Fi and charging for work and study; vibe, music and decor; menu variety; friendly staff.','ga'],
 pr:['Pain relievers','How your offer removes or reduces customer pains. Focus on the key pains, not every pain.','Affordable combos (expensive cafes), clean food (hygiene), faster service (long waits), balanced menu (monotony).','pa'],
 jo:['Customer jobs','What customers are trying to get done, in their own words: functional, social, personal, emotional.','Quick affordable meals; a cozy place to hang out or meet; comfort food with some variety.','ps'],
 ga:['Gains','The outcomes and benefits customers want.','Affordable good-quality food; familiar and experimental dishes; a cozy vibe; Wi-Fi and clean washrooms; quick, consistent service.','gc'],
 pa:['Pains','Problems, bad outcomes, risks and obstacles around those jobs. Be specific.','Long waits; menus that are only South Indian or only continental; pricey premium cafes; hygiene worries; noise.','pr']};
V.r.vpc=function(el){var s=V.svg(el,476,232),G={},cx=370,cy=116,r=100;
 function part(k,node,lab,lx,ly){var gr=S('g',{class:'g','data-k':k,style:'cursor:pointer'},[node]);s.appendChild(gr);lab.forEach(function(t,i){gr.appendChild(S('text',{x:lx,y:ly+i*14,'text-anchor':'middle',class:'t'},[t]))});G[k]=gr;gr.addEventListener('click',function(){pick(k)})}
 part('ps',S('rect',{x:10,y:16,width:100,height:200,rx:4,class:'b'}),['Products &','services'],60,112);
 part('gc',S('rect',{x:110,y:16,width:100,height:100,rx:0,class:'b'}),['Gain','creators'],160,62);
 part('pr',S('rect',{x:110,y:116,width:100,height:100,rx:0,class:'b'}),['Pain','relievers'],160,162);
 part('jo',S('path',{d:'M'+cx+','+(cy-r)+' A'+r+','+r+' 0 0 1 '+cx+','+(cy+r)+' L'+cx+','+cy+' Z',class:'b'}),['Customer','jobs'],cx+50,cy-3);
 part('ga',S('path',{d:'M'+(cx-r)+','+cy+' A'+r+','+r+' 0 0 1 '+cx+','+(cy-r)+' L'+cx+','+cy+' Z',class:'b'}),['Gains'],cx-42,cy-36);
 part('pa',S('path',{d:'M'+cx+','+(cy+r)+' A'+r+','+r+' 0 0 1 '+(cx-r)+','+cy+' L'+cx+','+cy+' Z',class:'b'}),['Pains'],cx-42,cy+46);
 V.txt(s,110,11,'Value map','s dim');V.txt(s,cx,11,'Customer profile','s dim');
 V.edge(s,214,cy,266,cy,0,'dash');V.edge(s,266,cy,214,cy,0,'dash');V.txt(s,240,cy-6,'fit','s dim');
 var ctl=V.ctl(el),cap=V.cap(el),fb;
 function clear(){for(var k in G)G[k].setAttribute('class','g')}
 function pick(k){clear();var d=VPC[k];G[k].setAttribute('class','g hi');G[d[3]].setAttribute('class','g h2');
  cap.innerHTML='<b>'+d[0]+'</b> '+d[1]+'<br><i>Namma Blend Cafe:</i> '+d[2]+'<br><span class="dim">Fits with: '+VPC[d[3]][0]+' (blue).</span>'}
 var order=['jo','pa','ga','ps','pr','gc'],i=-1;
 V.btn(ctl,'Fill order ▶',function(){i=(i+1)%order.length;pick(order[i]);cap.innerHTML='<b>Step '+(i+1)+'/6</b> '+(i<3?'Right side first: describe the customer with no mention of the product. ':'Then design the left side against it. ')+cap.innerHTML});
 cap.innerHTML='Click any part. Fill the circle (customer profile) first, then the square (value map); fit means every left item points at a right item.'};

/* ---- break-even (M9, Stufone) ---- */
V.r.bep=function(el){var c=V.ctl(el),o=V.out(el),s=V.svg(el,400,206),ins=[['Fixed costs ₹','800000',8],['Price/unit ₹','12000',6],['Cost/unit ₹','10000',6],['Units sold','1000',5]].map(function(f){return V.inp(c,f[0],f[1],f[2],run)});
 function run(){var F=+ins[0].value,P=+ins[1].value,C=+ins[2].value,N=+ins[3].value;s.innerHTML='';
  if(!(F>=0&&P>0&&C>=0&&N>=0)){o.innerHTML='<span class="bad">Enter non-negative numbers.</span>';return}
  if(P<=C){o.innerHTML='<span class="bad">Price must exceed the cost per unit, or every sale adds to the loss: no break-even.</span>';return}
  var m=P-C,be=F/m,B=Math.ceil(be),pr=N*m-F,X=Math.max(N,B*2,1)*1.05,Y=Math.max(P*X,F+C*X);
  var L=40,R=392,T=10,Bt=180,px=function(x){return L+(R-L)*x/X},py=function(y){return Bt-(Bt-T)*y/Y};
  s.appendChild(S('line',{x1:L,y1:Bt,x2:R,y2:Bt,class:'ln'}));s.appendChild(S('line',{x1:L,y1:T,x2:L,y2:Bt,class:'ln'}));
  s.appendChild(S('path',{d:'M'+px(0)+','+py(F+0)+' L'+px(X)+','+py(F+C*X),class:'ln bad'}));
  s.appendChild(S('path',{d:'M'+px(0)+','+py(0)+' L'+px(X)+','+py(P*X),class:'ln hi'}));
  s.appendChild(S('line',{x1:px(be),y1:py(P*be),x2:px(be),y2:Bt,class:'ln dash'}));s.appendChild(S('circle',{cx:px(be),cy:py(P*be),r:3.5,fill:'var(--green)'}));
  if(N>0)s.appendChild(S('line',{x1:px(N),y1:T,x2:px(N),y2:Bt,class:'ln h2'}));
  V.txt(s,px(be),Bt+14,'BEP '+B,'s gr');V.txt(s,L-4,py(F)+4,'fixed','s dim','end');
  var xl=X*0.72,up=P*xl>=F+C*xl;                       /* line labels at 72% of the width: the higher line's label above it, the lower one's below */
  V.txt(s,px(xl),py(P*xl)+(up?-7:15),'revenue','s gr','end');V.txt(s,px(xl)+6,py(F+C*xl)+(up?15:-7),'total cost','s rd','start');V.txt(s,L+2,Bt+14,'0','s dim','start');
  if(N>0&&Math.abs(px(N)-px(be))>56)V.txt(s,px(N),Bt+14,'sold '+N,'s g2',px(N)>R-30?'end':'middle');
  o.innerHTML='Contribution per unit = '+inr(P)+' − '+inr(C)+' = <b>'+inr(m)+'</b><br>Break-even units = '+inr(F).slice(1)+' ÷ '+inr(m).slice(1)+' = <b>'+V.fx(be,2)+'</b>'+(B!==be?' → '+B+' units':' units')+
   '<br>At '+N+' units: '+N+' × '+inr(m)+' − '+inr(F)+' = <b>'+(pr<0?'−'+inr(-pr):inr(pr))+'</b> '+(pr<0?'loss':'profit')+' after fixed costs'}
 run()};

/* ---- dilution (M10): every new round scales existing stakes by (1 − new stake) ---- */
V.r.dil=function(el){var c=V.ctl(el),s=V.svg(el,480,150),o=V.out(el),ins=[['Founders','2',2],['Round 1 %','20',3],['Round 2 %','25',3],['Round 3 %','0',3],['Round 1 ₹','1000000',8]].map(function(f){return V.inp(c,f[0],f[1],f[2],run)});
 var cls=['hi','h2','am','bad'];
 function run(){s.innerHTML='';var n=Math.round(+ins[0].value),rs=[+ins[1].value,+ins[2].value,+ins[3].value];
  if(!(n>=1&&n<=4)||rs.some(function(r){return !(r>=0&&r<100)})){o.innerHTML='<span class="bad">1–4 founders; each round 0–99 %.</span>';return}
  var who=[],st=[];for(var i=0;i<n;i++)who.push('Founder '+'ABCD'[i]);var cur=who.map(function(){return 100/n});st.push(['Start',cur.slice()]);
  rs.forEach(function(r,k){if(!r)return;cur=cur.map(function(x){return x*(1-r/100)});cur.push(r);who.push('Investor '+(k+1));st.push(['After R'+(k+1),cur.slice()])});
  var L=70,Wd=400,bh=22;s.setAttribute('viewBox','0 0 480 '+(st.length*(bh+12)+8));
  st.forEach(function(row,j){var y=6+j*(bh+12),x=L;V.txt(s,L-6,y+bh/2+4,row[0],'s','end');
   row[1].forEach(function(p,i){var w=Wd*p/100,g=S('g',{class:'g '+(i<n?'hi':cls[(i-n+1)%4])},[S('rect',{x:x,y:y,width:Math.max(w,0),height:bh,class:'b'})]);s.appendChild(g);
    if(w>34)g.appendChild(S('text',{x:x+w/2,y:y+bh/2+4,'text-anchor':'middle',class:'t s'},[V.fx(p,1)+'%']));x+=w})});
  var h='<div style="overflow-x:auto"><table><tr><th>Holder</th>'+st.map(function(r){return '<th>'+r[0].replace('After ','')+'</th>'}).join('')+'</tr>';
  who.forEach(function(w,i){h+='<tr><td>'+w+'</td>'+st.map(function(r){return '<td>'+(r[1][i]==null?'–':V.fx(r[1][i],2)+'%')+'</td>'}).join('')+'</tr>'});
  var r1=+ins[1].value,a=+ins[4].value;h+='</table></div>Each round multiplies every existing stake by (1 − new stake): founders together '+st.map(function(r){return V.fx(r[1].slice(0,n).reduce(function(x,y){return x+y},0),1)+'%'}).join(' → ')+'.';
  if(r1>0&&a>0)h+='<br>Round 1: '+inr(a)+' for '+r1+'% implies the company is valued at '+inr(a)+' ÷ '+r1+'% = <b>'+inr(a/(r1/100))+'</b> (post-money).';
  o.innerHTML=h}
 run()};

/* ---- startup metrics (M10) ---- */
var MET={
 cac:['CAC',[['Marketing spend ₹','100000'],['New customers','1000']],function(v){return 'CAC = spend ÷ new customers = '+inr(v[0])+' ÷ '+v[1]+' = <b>'+inr(v[0]/v[1])+'</b> per customer'}],
 ltv:['LTV',[['Revenue/month ₹','200'],['Months/year','12'],['Years','2']],function(v){return 'LTV = '+inr(v[0])+' × '+v[1]+' × '+v[2]+' = <b>'+inr(v[0]*v[1]*v[2])+'</b> per customer'}],
 ratio:['LTV : CAC',[['LTV ₹','4800'],['CAC ₹','100']],function(v){var r=v[0]/v[1];return 'LTV ÷ CAC = <b>'+V.fx(r,2)+' : 1</b> · '+(r>=3?'healthy (3 : 1 or more)':'below 3 : 1, customers cost too much to win')}],
 ret:['Retention / churn',[['Customers at start','100'],['Customers at end','85']],function(v){var r=v[1]/v[0]*100;return 'Retention = '+v[1]+' ÷ '+v[0]+' × 100 = <b>'+V.fx(r,2)+'%</b> · churn = 100% − retention = <b>'+V.fx(100-r,2)+'%</b>'}],
 conv:['Conversion',[['Conversions','50'],['Visitors','1000']],function(v){return 'Conversion = '+v[0]+' ÷ '+v[1]+' × 100 = <b>'+V.fx(v[0]/v[1]*100,2)+'%</b>'}],
 run:['Burn and runway',[['Monthly expenses ₹','1500000'],['Monthly revenue ₹','500000'],['Cash in bank ₹','6000000']],function(v){var b=v[0]-v[1];return 'Burn = '+inr(v[0])+' − '+inr(v[1])+' = <b>'+inr(b)+'</b>/month<br>'+(b>0?'Runway = '+inr(v[2])+' ÷ '+inr(b)+' = <b>'+V.fx(v[2]/b,2)+' months</b>':'Revenue covers expenses: no burn, runway unlimited')}],
 nps:['NPS',[['% promoters (9–10)','50'],['% passives (7–8)','30'],['% detractors (0–6)','20']],function(v){return 'NPS = % promoters − % detractors = '+v[0]+' − '+v[2]+' = <b>'+(v[0]-v[2]>0?'+':'')+(v[0]-v[2])+'</b> (passives don\'t count)'}]};
V.r.met=function(el){var c=V.ctl(el),f=H('div',{class:'vc'}),o=V.out(el),ins=[];el.insertBefore(f,o);
 var sel=V.sel(c,'Metric',Object.keys(MET).map(function(k){return k+'='+MET[k][0]}),build);
 function build(){f.innerHTML='';var m=MET[sel.value];ins=m[1].map(function(x){return V.inp(f,x[0],x[1],8,run)});run()}
 function run(){var v=ins.map(function(i){return +i.value});if(v.some(function(x){return !isFinite(x)})||v.some(function(x){return x<0})){o.innerHTML='<span class="bad">Check the inputs.</span>';return}o.innerHTML=MET[sel.value][2](v)}
 build()};

/* ---- Venn diagrams (M1 Ikigai, M1 C.O.P., M5 three circles): click a circle or an overlap ---- */
var VENN={
 ikigai:{c:[['Love','What you love'],['Good at','What you are good at'],['World needs','What the world needs'],['Paid for','What you can be paid for']],
  r:[['Passion',[0,1],'= love + good at. Missing: what the world needs and what pays.'],['Mission',[0,2],'= love + what the world needs. Missing: your skill and an income.'],
     ['Vocation',[2,3],'= what the world needs + what pays. Missing: love and skill.'],['Profession',[1,3],'= good at + what pays. Missing: love and a need it serves.'],
     ['Ikigai',[0,1,2,3],'= all four at once: your reason for being (a Japanese idea). A lifetime compass that joins passion with value and joy.']],
  hint:'Each pair of neighbouring circles names one overlap; only the centre has all four.'},
 cop:{c:[['Capabilities','what you are good at'],['Opportunities','real problems you spotted'],['Passion','caring enough to keep going']],
  r:[['Start here',[0,1,2],'Where capabilities, opportunities and passion overlap you have somewhere real to start. An opportunity alone is not enough (M3).']],
  hint:'C.O.P.: Capabilities, Opportunities, Passion.'},
 dfv:{c:[['Desirability','user: do they want it?'],['Feasibility','tech: can we build it?'],['Viability','business: does it pay?']],
  r:[['Innovation',[0,1,2],'Innovation sits where all three meet. Start with desirability (the user), then check feasibility and viability.']],
  hint:'The three circles of design thinking (IDEO). On the BMC: desirability = right side, feasibility = left, viability = bottom row.'}};
V.r.venn=function(el,a){var D=VENN[a]||VENN.ikigai,n=D.c.length,s,C=[],r,cx,cy,G=[],cap,ctl=V.ctl(el),bs=[];
 if(n===4){s=V.svg(el,320,300);cx=160;cy=150;var d=58;r=84;C=[[cx,cy-d],[cx-d,cy],[cx+d,cy],[cx,cy+d]];
  var L=[[cx,cy-d-50],[cx-d-44,cy+4],[cx+d+44,cy+4],[cx,cy+d+56]],R=[[cx-44,cy-40],[cx+44,cy-40],[cx+44,cy+50],[cx-44,cy+50],[cx,cy+4]]}
 else{s=V.svg(el,300,256);cx=150;cy=140;var d=46,k=94;r=82;C=[[cx,cy-d],[cx-.866*d,cy+d/2],[cx+.866*d,cy+d/2]];
  var L=[[cx,cy-k],[cx-.866*k,cy+k/2],[cx+.866*k,cy+k/2]],R=[[cx,cy+4]]}
 C.forEach(function(p,i){var g=S('g',{class:'g',style:'cursor:pointer'},[S('circle',{cx:p[0],cy:p[1],r:r,class:'b',style:'fill-opacity:.55'})]);s.appendChild(g);G.push(g);g.addEventListener('click',function(){circ(i)})});
 C.forEach(function(p,i){var w=D.c[i][0].split(' '),t=w.length>1&&w.join(' ').length>8?w:[w.join(' ')];
  t.forEach(function(x,j){var e=V.txt(s,L[i][0],L[i][1]+j*14-(t.length-1)*7,x,'s dim');e.style.cursor='pointer';e.addEventListener('click',function(){circ(i)})})});
 D.r.forEach(function(x,i){var e=V.txt(s,R[i][0],R[i][1],x[0],i===D.r.length-1&&n===4||n===3?'gr':'');e.style.cursor='pointer';e.addEventListener('click',function(){reg(i)});bs.push(V.btn(ctl,x[0],function(){reg(i)}))});
 cap=V.cap(el);
 function clear(){G.forEach(function(g){g.setAttribute('class','g')});bs.forEach(function(b){b.className=''})}
 function circ(i){clear();G[i].setAttribute('class','g hi');cap.innerHTML='<b>'+D.c[i][0]+'</b>: '+D.c[i][1]+(/[?.]$/.test(D.c[i][1])?'':'.')}
 function reg(i){clear();bs[i].className='on';D.r[i][1].forEach(function(j){G[j].setAttribute('class','g hi')});cap.innerHTML='<b>'+D.r[i][0]+'</b> '+D.r[i][2]}
 cap.innerHTML=D.hint+' Click a circle or a name.'};

/* ---- 2×2 grids: prediction vs control (M5), scale quadrants (M3), DISC (M4) ---- */
var QUAD={
 pc:{rows:['High control','Low control'],cols:['Low prediction','High prediction'],
  q:[['Co-create','effectuation','Shape the future by acting on what you control (the entrepreneur).'],['Visionary','','High control and high prediction: set a bold vision and drive to it.'],
     ['Adapt','','Low control and low prediction: stay flexible and react.'],['Plan','causal','Predict the future, then plan to it (the manager).']],
  hint:'Wiltbank and Sarasvathy. Effectuation lives top-left: control so you need not predict.'},
 scale:{rows:['High growth','Low growth'],cols:['Unvalidated','Market validated'],
  q:[['D Startup','scalable, unproven','A scalable idea, not yet validated: where every startup begins.'],['B Scaleup','validated, scaling','Validated and scaling fast: where a startup wants to end up.'],
     ['C No-Go','neither','Not scalable and not proven.'],['A Small business','validated, small','Validated, but stays small (an SME).']],
  hint:'M3: a Startup (D) validates its model, then grows into a Scaleup (B).'},
 disc:{rows:['Outgoing','Reserved'],cols:['Task-focused','People-focused'],
  q:[['D Dominance','direct','Direct, results-driven, decisive.'],['I Influence','outgoing','Outgoing, enthusiastic, people-focused.'],
     ['C Conscientiousness','precise','Precise, analytical, careful.'],['S Steadiness','patient','Patient, supportive, steady.']],
  hint:'The usual DISC wheel layout (the axes are not on the slides; the four traits are). Older bank wording: Dominance, Influence, Stabilize, Cautious.'}};
V.r.quad=function(el,a){var D=QUAD[a]||QUAD.pc,s=V.svg(el,380,236),L=84,T=6,w=146,h=96,G=[],cap;
 D.q.forEach(function(q,i){var x=L+(i%2)*(w+4),y=T+Math.floor(i/2)*(h+4),g=S('g',{class:'g',style:'cursor:pointer'},[S('rect',{x:x,y:y,width:w,height:h,rx:4,class:'b'})]);s.appendChild(g);G.push(g);
  var t=q[0].length>16?q[0].split(' '):[q[0]];t.forEach(function(z,j){g.appendChild(S('text',{x:x+w/2,y:y+h/2+(q[1]?-4:4)+j*14-(t.length-1)*7,'text-anchor':'middle',class:'t'},[z]))});
  if(q[1])g.appendChild(S('text',{x:x+w/2,y:y+h/2+12+(t.length-1)*7,'text-anchor':'middle',class:'t s dim'},[q[1]]));g.addEventListener('click',function(){pick(i)})});
 D.rows.forEach(function(r,i){var p=r.split(' ');V.txt(s,L-8,T+i*(h+4)+h/2-3,p[0],'s','end');V.txt(s,L-8,T+i*(h+4)+h/2+11,p.slice(1).join(' '),'s dim','end')});
 D.cols.forEach(function(c,i){V.txt(s,L+i*(w+4)+w/2,T+2*h+4+18,c,'s')});
 cap=V.cap(el);function pick(i){G.forEach(function(g,j){g.setAttribute('class','g'+(j===i?' hi':''))});cap.innerHTML='<b>'+D.q[i][0]+'</b> '+D.q[i][2]}
 cap.innerHTML=D.hint+' Click a box.'};

/* ---- step chains: click a step or step through ---- */
var CHAIN={
 invention:{loop:1,s:[['Imagination','Envisioning things that do not exist (Musk imagining desirable EVs, Ray-Ban Meta glasses).'],['Creativity','Applying imagination to a real challenge; constraints make it stronger (Toyota "Upside-Down" ad, YKK zipper road).'],
  ['Innovation','Applying creativity to produce a genuinely new, useful solution.'],['Entrepreneurship','Applying innovation: taking it to market with people and money, which inspires others\' imagination, so the cycle restarts.']],t:'Tina Seelig\'s Invention Cycle.'},
 tuckman:{s:[['Forming','Polite, getting to know each other; roles unclear.'],['Storming','Friction: ideas and personalities clash. Normal, not failure.'],['Norming','Trust, shared process and agreed roles.'],['Performing','Flow: the team delivers.'],['Adjourning','The project ends; wrap up and part.']],t:'Tuckman\'s stages of team development.'},
 dmodes:{loop:1,s:[['Empathize','Watch and talk to real users: needs, pain points, emotions. The first stage.'],['Define','Turn what you learned into one clear problem statement.'],['Ideate','Many solutions before judging any (brainstorming rules).'],['Prototype','Quick, rough, cheap models to think with.'],['Test','Put prototypes in front of users; feedback sends you back to any earlier mode.']],t:'Stanford d.school\'s five modes; a loop, not a line.'},
 ideo:{loop:1,s:[['Discovery','I have a challenge: how do I approach it?'],['Interpretation','I learned something: how do I interpret it?'],['Ideation','I see an opportunity: what do I create?'],['Experimentation','I have an idea: how do I build it?'],['Evolution','I tried something new: how do I evolve it?']],t:'IDEO\'s five stages.'},
 idea2mkt:{s:[['Ideating','Explore problems and ideas; find a real need worth solving. Focus: problem / solution fit.'],['Concepting','Define the mission, vision and strategy; build the initial concept. Focus: vision / founders fit.'],['Committing','Form the team, align on vision, roles and plan, commit resources. Focus: founders / team fit.'],['Validating','Build a simple version (MVP, Minimum Viable Product), test with real users, iterate. Focus: product / market fit.'],['Scaling','Grow user base, revenue and market share; watch key metrics. Focus: business model / market fit.'],['Establishing','Strong, sustainable growth; a lasting business. Focus: sustainable business fit.']],t:'Idea to market (startupcommons.org), with continuous learning across all stages.'},
 spiral:{s:[['Pressure','The push to win and survive.'],['Bend small rules','Overselling, small shortcuts.'],['Rationalize','Excuses for bigger compromises.'],['Cover up','Hiding what went wrong.'],['Collapse','Enron, Theranos.']],t:'The ethical downward spiral (M3).'},
 effcycle:{loop:1,s:[['Start: your means','Who you are, what you know, whom you know (bird-in-hand).'],['Act','What can you do? Take a step you can afford to lose (affordable loss).'],['Ask','Interact with the people you know and invite them in (crazy quilt).'],['New means, new goals','Those who commit bring new means and change the goals; loop it enough times and a venture or market takes shape.']],t:'The effectual cycle (Sarasvathy): the engine runs on commitments, not forecasts.'},
 channels:{s:[['Awareness','How do customers hear about us?'],['Evaluation','How do they judge our value proposition?'],['Purchase','How do they buy?'],['Delivery','How do we deliver it?'],['After sales','How do we support them afterwards?']],t:'The five channel phases (M7); a gap in any phase leaks customers.'},
 deck:{s:[['Motivation','Why this matters (to you).'],['Problem','The pain, concretely.'],['Solution','What you do about it.'],['Traction','Numbers or proof people want it.'],['Market','Customers, size, competitors.'],['Revenue model','How you make money.'],['Team','Why you are the people to do it.'],['Call to action','What the audience should do next.']],t:'The eight pitch-deck elements (M8).'},
 eap:{s:[['1 Opportunity','Identify an opportunity where passions, skills and demand meet (M1, M3).'],['2 Audience','Understand your audience with empathy (M5, M6).'],['3 Brainstorm','Brainstorm and refine by feasibility, desirability, viability (M2 mindset; effectuation, filed under M3 on the slide).'],['4 Validate','Prototypes, surveys or interviews (M8: idea to market, pitching for feedback).'],['5 Business model','Create, deliver, capture value on a BMC (M7); protect IP (M6 on the slide).'],
  ['6 Team','Diverse, complementary skills, clear roles (M4).'],['7 Finance','Costs, revenue potential, funding needs (M9, M10).'],['8 Technology','AI, digital tools, unique features (M11).'],['9 Pitch','A compelling story for different audiences (M8).'],['10 EAP','Compile it: a structured plan with goals and timelines (M12).']],t:'The ten EAP steps and the module each one draws on.'},
 mind:{s:[['0 Self-discovery','COP canvas (capability, opportunity, passion) and a failure resume.'],['1 Problem','TIPSC + DFV; segment by demographics, psychographics, behaviour.'],['2 Solution','NABC + napkin pitch, 2–3 essential features, VPC.'],['3 Discovery','10–15 customer interviews: pains, alternatives, willingness to pay.'],['4 MVP','Low-fidelity (paper, Figma, WhatsApp flows, landing page) in 1–2 weeks.'],
  ['5 Metrics','60–70% confirm the problem; interest in trying the MVP; ease of use; adoption intent.'],['6 Timeline','Six weeks: interviews → synthesis → MVP plan → MVP + testing → viability → final pitch (NABC + BMC).'],['7 Resources','Figma, Canva, Google Forms.'],['8 Roles','Hacker, hustler, designer + DISC.'],['9 Risks','Weak problem → broaden interviews; poor feedback → iterate fast.'],['10 Outcomes','What you learned.']],t:'The EAP mind map for students (M12).'}};
V.r.chain=function(el,a){var D=CHAIN[a]||CHAIN.tuckman,c=V.ctl(el),bs=[],cur=-1,cap;
 D.s.forEach(function(x,i){if(i)c.appendChild(V.H('span',{class:'dim'},'→'));bs.push(V.btn(c,x[0],function(){go(i)}))});
 if(D.loop)c.appendChild(V.H('span',{class:'dim',title:'repeats'},'↺'));
 var nx=V.H('div',{class:'vc'});el.appendChild(nx);V.btn(nx,'Next ▶',function(){go((cur+1)%D.s.length)});cap=V.cap(el);
 function go(i){cur=i;bs.forEach(function(b,j){b.className=j===i?'on':''});cap.innerHTML='<b>'+(/^\d/.test(D.s[i][0])?'':(i+1)+'/'+D.s.length+' ')+D.s[i][0]+'</b> '+D.s[i][1]}
 cap.innerHTML=D.t+(D.loop?' It loops back to the start.':'')+' Click a step or press Next.'};

/* ---- TAM / SAM / SOM rings (M8, Campus Bubbles) ---- */
V.r.rings=function(el){var s=V.svg(el,250,238),B=232,cx=125,R=[[112,'TAM','₹300 Cr','Total addressable market: all revenue at 100% share, no competition. Campus Bubbles: 10 lakh students × ₹3,000 a year = ₹300 Cr.'],
  [72,'SAM','₹15 Cr','Serviceable addressable market: the part your model, product and geography can serve. 5 campuses, 50,000 students × ₹3,000 = ₹15 Cr.'],
  [36,'SOM','₹1.08 Cr','Serviceable obtainable (target) market: what you can realistically win soon. 12,000 × 20% × 30 cups × ₹150 = ₹1.08 Cr.']],G=[],cap;
 R.forEach(function(x,i){var g=S('g',{class:'g',style:'cursor:pointer'},[S('circle',{cx:cx,cy:B-x[0],r:x[0],class:'b'})]);s.appendChild(g);G.push(g);
  var ty=i<2?B-2*x[0]+20:B-x[0]+1;g.appendChild(S('text',{x:cx,y:ty,'text-anchor':'middle',class:'t'},[x[1]]));g.appendChild(S('text',{x:cx,y:ty+13,'text-anchor':'middle',class:'t s dim'},[x[2]]));
  g.addEventListener('click',function(e){e.stopPropagation();G.forEach(function(h,j){h.setAttribute('class','g'+(j===i?' hi':''))});cap.innerHTML='<b>'+x[1]+'</b> '+x[3]})});
 cap=V.cap(el);cap.innerHTML='Each ring sits inside the last: TAM ⊃ SAM ⊃ SOM. Click a ring.'};

/* ---- funding vs stage curve with the valley of death (M10) ---- */
V.r.fund=function(el){var s=V.svg(el,480,232),Z=96,G=[],cap,B=[[40,190,'Seed','angels, F&F','Seed capital from angels and friends and family (F&F) carries you through the <b>valley of death</b>: spending before revenue covers costs.'],
  [190,300,'Early','VCs: Series A, B','<b>Early stage</b>: venture capital (VC) rounds, Series A then B, once there is traction.'],
  [300,400,'Later','Series C, M&A','<b>Later stage</b>: Series C and beyond, mezzanine finance (part debt, part equity, just before an IPO), mergers and acquisitions (M&A), strategic alliances.'],
  [400,470,'IPO','public','<b>IPO</b> (Initial Public Offering): shares sold on the public stock market; later sales are secondary offers.']];
 B.forEach(function(b,i){var g=S('g',{class:'g',style:'cursor:pointer'},[S('rect',{x:b[0],y:8,width:b[1]-b[0]-2,height:186,rx:4,class:'b',style:'fill-opacity:.45'})]);s.appendChild(g);G.push(g);
  g.appendChild(S('text',{x:(b[0]+b[1])/2,y:210,'text-anchor':'middle',class:'t'},[b[2]]));g.appendChild(S('text',{x:(b[0]+b[1])/2,y:224,'text-anchor':'middle',class:'t s dim'},[b[3]]));
  g.addEventListener('click',function(){G.forEach(function(h,j){h.setAttribute('class','g'+(j===i?' hi':''))});cap.innerHTML=b[4]})});
 s.appendChild(S('line',{x1:40,y1:Z,x2:470,y2:Z,class:'ln dash'}));V.txt(s,44,Z-6,'break-even','s dim','start');V.txt(s,44,22,'revenue','s dim','start');
 s.appendChild(S('path',{d:'M40,'+Z+' C70,176 150,182 190,'+Z+' C300,84 400,60 466,16',class:'ln hi'}));V.txt(s,115,186,'valley of death','s rd');
 cap=V.cap(el);cap.innerHTML='Losses first, then break-even, then growth. Click a stage.'};

/* ---- income statement waterfall (M9) ---- */
V.r.pl=function(el){var c=V.ctl(el),s=V.svg(el,420,196),o=V.out(el),ins=[['Revenue ₹','40000'],['COGS ₹','20000'],['OPEX ₹','8000']].map(function(f){return V.inp(c,f[0],f[1],7,run)});
 function run(){s.innerHTML='';var R=+ins[0].value,Cg=+ins[1].value,Op=+ins[2].value;if(!(R>0&&Cg>=0&&Op>=0)){o.innerHTML='<span class="bad">Revenue above 0, costs 0 or more.</span>';return}
  var g=R-Cg,op=g-Op,M=R,Bt=156,H=128,y=function(v){return Bt-H*v/M},bars=[['Revenue',0,R,'hi'],['− COGS',g,R,'bad'],['Gross profit',0,g,'h2'],['− OPEX',op,g,'bad'],['Operating',0,op,op<0?'bad':'hi']];
  s.appendChild(S('line',{x1:6,y1:Bt,x2:414,y2:Bt,class:'ln'}));
  bars.forEach(function(b,i){var x=14+i*80,lo=Math.min(b[1],b[2]),hi=Math.max(b[1],b[2]),yt=y(Math.max(hi,0)),yb=y(Math.max(lo,Math.min(hi,0)));
   s.appendChild(S('g',{class:'g '+b[3]},[S('rect',{x:x,y:Math.min(yt,yb,Bt),width:64,height:Math.max(Math.abs(yb-yt),1),rx:3,class:'b'})]));
   var v=b[2]-b[1];V.txt(s,x+32,Math.min(yt,Bt)-5,(i%2||v<0?'−':'')+inr(Math.abs(v)),'s');V.txt(s,x+32,Bt+16,b[0],'s');
   if(i<4)s.appendChild(S('line',{x1:x+64,y1:y([R,g,g,op][i]),x2:x+80,y2:y([R,g,g,op][i]),class:'ln dash'}))});
  o.innerHTML='Gross profit = '+inr(R)+' − '+inr(Cg)+' = <b>'+inr(g)+'</b> · Operating profit = '+inr(g)+' − '+inr(Op)+' = <b>'+(op<0?'−'+inr(-op):inr(op))+'</b><br>Operating margin = '+V.fx(op,0)+' ÷ '+V.fx(R,0)+' = <b>'+V.fx(op/R*100,1)+'%</b>. Then interest and tax come off to reach net income.'}
 run()};

/* ---- NPS scale (M10) ---- */
V.r.nps=function(el){var s=V.svg(el,400,84),cap;for(var i=0;i<=10;i++){var x=13+i*34,k=i<7?'bad':i<9?'':'hi';
  s.appendChild(S('g',{class:'g '+k},[S('rect',{x:x+1,y:6,width:32,height:30,rx:4,class:'b'}),S('text',{x:x+17,y:25,'text-anchor':'middle',class:'t'},[String(i)])]))}
 V.txt(s,13+3.5*34,54,'detractors 0–6','s rd');V.txt(s,13+8*34,54,'passives','s dim');V.txt(s,13+10*34,54,'promoters','s gr');
 V.txt(s,13+3.5*34,70,'subtracted','s dim');V.txt(s,13+8*34,70,'ignored','s dim');V.txt(s,13+10*34,70,'added','s dim');
 cap=V.cap(el);cap.innerHTML='"How likely are you to recommend us?" NPS = % promoters − % detractors, from −100 to +100.'};
})();
