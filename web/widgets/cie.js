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
})();
