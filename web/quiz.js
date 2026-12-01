/* Quiz engine: pick units/topics, priority, difficulty, type and count; practice (instant feedback) or exam mode
   (feedback on submit); written questions are self-marked; progress, ratings and "my mistakes" live in localStorage. */
(function(){
var root=document.getElementById('qz');if(!root)return;
var D=JSON.parse(document.getElementById('qdata').textContent),Q=D.q,T=D.topics,KEY=root.dataset.key,MODE=root.dataset.mode;
var BY={};Q.forEach(function(q){BY[q.id]=q});
var HASOF=Q.some(function(q){return q.of});
var UNITS=[];Q.forEach(function(q){if(UNITS.indexOf(q.u)<0)UNITS.push(q.u)});UNITS.sort();
var DN={e:'Easy',m:'Medium',h:'Hard'},SRC={PREP:'Preparator',MCQ:'Official MCQ',PRAC:'Practice (archived)',CW:'Class work',QA:'Q&A',QB:'Question bank',AS:'Assignment',NUM:'Numerical',FAQ:'Official FAQ',SL:'Slides',NT:'Notes',SLW:'Written from the slides',SE:'Self-evaluation',SP:'Sample paper'},L='ABCDEFGH';
function $(s,r){return (r||document).querySelector(s)}function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

/* one store per subject (shared by its quiz and Official MCQs pages); settings and the open round are per page */
var SK=MODE==='mcq'?'mcq':'quiz',st={r:{},rt:{},set:{},ses:{}},all=null;
try{all=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
if(all&&typeof all==='object'){st.r=all.r||{};st.rt=all.rt||{};st.set=all.set||{};st.ses=all.ses||{}}
var S=st.set[SK]=st.set[SK]||{};
Object.defineProperty(st,'cur',{get:function(){return st.ses[SK]||null},set:function(v){st.ses[SK]=v}});
function save(){try{localStorage.setItem(KEY,JSON.stringify({r:st.r,rt:st.rt,set:st.set,ses:st.ses}))}catch(e){}}
function dflt(k,v){if(S[k]===undefined)S[k]=v}
dflt('units',UNITS.slice());dflt('off',[]);dflt('hp',0);dflt('d',['e','m','h']);dflt('ty',['mcq','wr']);dflt('show','all');dflt('n',20);dflt('exam',0);dflt('hpf',1);
if(MODE==='mcq')S.ty=['mcq','wr'];
if(S.hp===2&&!HASOF)S.hp=0;
S.units=S.units.filter(function(u){return UNITS.indexOf(u)>=0});if(!S.units.length)S.units=UNITS.slice();
function diff(q){return st.rt[q.id]||q.d}
function isMcq(q){return !!q.o}
function wrong(id){var r=st.r[id];return r&&r.l==='w'}
function pool(ignoreShow){return Q.filter(function(q){
  if(S.units.indexOf(q.u)<0||S.off.indexOf(q.t)>=0)return false;
  if(S.hp===1&&!q.hp)return false;if(S.hp===2&&!q.of)return false;if(S.d.indexOf(diff(q))<0)return false;
  if(S.ty.indexOf(isMcq(q)?'mcq':'wr')<0)return false;
  if(!ignoreShow){if(S.show==='new'&&st.r[q.id])return false;if(S.show==='wrong'&&!wrong(q.id))return false}
  return true})}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

/* ---------- layout ---------- */
if(!Q.length){root.innerHTML='<p class="lead">No questions here yet.</p>';return}
root.innerHTML='<section class="qz-setup" id="qz-setup"></section><section class="qz-run" id="qz-run" hidden></section>';
var setup=$('#qz-setup'),run=$('#qz-run'),side=$('.lcp-side .rail');

function chip(lab,on,attrs){return '<button type="button" class="qz-chip'+(on?' on':'')+'" aria-pressed="'+(on?'true':'false')+'" '+(attrs||'')+'>'+lab+'</button>'}
function renderSetup(){
  var h='<h2 class="qz-h">Set up a round</h2><div class="qz-grid">';
  h+='<div class="qz-lab">Units</div><div class="qz-units">';
  UNITS.forEach(function(u){
    var n=Q.filter(function(q){return q.u===u}).length,tops=[];T.forEach(function(t,i){if(t[0]===u)tops.push(i)});
    h+='<div class="qz-unit">'+chip('Unit '+u+' <small>'+n+'</small>',S.units.indexOf(u)>=0,'data-u="'+u+'"')+
      '<button type="button" class="qz-tbtn" data-tu="'+u+'" aria-expanded="false" aria-label="Topics in unit '+u+'">▾</button>'+
      '<div class="qz-tops" data-for="'+u+'" hidden><div class="qz-tall"><button type="button" data-all="'+u+'">all</button><button type="button" data-none="'+u+'">none</button></div>'+
      tops.map(function(i){var c=Q.filter(function(q){return q.t===i}).length;
        return '<label><input type="checkbox" data-t="'+i+'"'+(S.off.indexOf(i)<0?' checked':'')+'> <span>'+esc(T[i][1])+(T[i][2]?' <em>'+esc(T[i][2])+'</em>':'')+'</span> <small>'+c+'</small></label>'}).join('')+'</div></div>'});
  h+='</div>';
  h+='<div class="qz-lab">Priority</div><div class="qz-seg">'+chip('All questions',!S.hp,'data-hp="0"')+chip('<span class="qz-star">★</span> High priority only',S.hp===1,'data-hp="1"')+(HASOF?chip('Official only',S.hp===2,'data-hp="2"'):'')+'</div>';
  h+='<div class="qz-lab">Difficulty</div><div class="qz-seg">'+['e','m','h'].map(function(d){return chip('<i class="qz-dot d-'+d+'"></i>'+DN[d],S.d.indexOf(d)>=0,'data-d="'+d+'"')}).join('')+'</div>';
  if(MODE!=='mcq')h+='<div class="qz-lab">Type</div><div class="qz-seg">'+chip('MCQ',S.ty.indexOf('mcq')>=0,'data-ty="mcq"')+chip('Written',S.ty.indexOf('wr')>=0,'data-ty="wr"')+'</div>';
  h+='<div class="qz-lab">Show</div><div class="qz-seg">'+[['all','Everything'],['new','Not answered yet'],['wrong','My mistakes']].map(function(s){return chip(s[1],S.show===s[0],'data-show="'+s[0]+'"')}).join('')+'</div>';
  h+='<div class="qz-lab">Questions</div><div class="qz-seg qz-num"><input type="number" min="1" id="qz-n" value="'+S.n+'" aria-label="Number of questions">'+
    [10,20,50].map(function(n){return chip(n,S.n===n,'data-n="'+n+'"')}).join('')+chip('All',S.n===9999,'data-n="9999"')+'</div>';
  h+='<div class="qz-lab">Mode</div><div class="qz-seg">'+chip('Practice <small>feedback at once</small>',!S.exam,'data-exam="0"')+chip('Exam <small>feedback on submit</small>',!!S.exam,'data-exam="1"')+
    '<label class="qz-tick"><input type="checkbox" id="qz-hpf"'+(S.hpf?' checked':'')+'> high priority first</label></div>';
  h+='</div><div class="qz-go"><button type="button" class="btn pri" id="qz-start"></button><span class="qz-match" id="qz-match"></span></div>';
  setup.innerHTML=h;count()}
function count(){var p=pool(),n=Math.min(S.n,p.length);var b=$('#qz-start');b.textContent=p.length?'Start '+n+' question'+(n===1?'':'s'):'Nothing matches';b.disabled=!p.length;
  $('#qz-match').textContent=p.length+' match · '+p.filter(function(q){return q.hp}).length+' high priority'+(HASOF?' · '+p.filter(function(q){return q.of}).length+' official':'')}
function toggle(arr,v){var i=arr.indexOf(v);if(i<0)arr.push(v);else arr.splice(i,1)}
setup.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.u){toggle(S.units,+d.u);if(!S.units.length)S.units.push(+d.u)}
  else if(d.tu){var box=$('.qz-tops[data-for="'+d.tu+'"]',setup),open=box.hidden;$$('.qz-tops',setup).forEach(function(x){x.hidden=true});$$('.qz-tbtn',setup).forEach(function(x){x.setAttribute('aria-expanded','false')});
    box.hidden=!open;b.setAttribute('aria-expanded',open?'true':'false');return}
  else if(d.all||d.none){var u=+(d.all||d.none);T.forEach(function(t,i){if(t[0]!==u)return;var k=S.off.indexOf(i);if(d.all&&k>=0)S.off.splice(k,1);if(d.none&&k<0)S.off.push(i)});
    $$('.qz-tops[data-for="'+u+'"] input',setup).forEach(function(c){c.checked=!!d.all});save();count();return}
  else if(d.hp)S.hp=+d.hp;else if(d.d){toggle(S.d,d.d);if(!S.d.length)S.d.push(d.d)}else if(d.ty){toggle(S.ty,d.ty);if(!S.ty.length)S.ty.push(d.ty)}
  else if(d.show)S.show=d.show;else if(d.n)S.n=+d.n;else if(d.exam)S.exam=+d.exam;
  else if(b.id==='qz-start'){start();return}else return;
  save();renderSetup()});
setup.addEventListener('change',function(e){var t=e.target;
  if(t.dataset.t){var i=+t.dataset.t,k=S.off.indexOf(i);if(t.checked&&k>=0)S.off.splice(k,1);if(!t.checked&&k<0)S.off.push(i);save();count()}
  else if(t.id==='qz-n'){S.n=Math.max(1,parseInt(t.value,10)||1);save();renderSetup()}else if(t.id==='qz-hpf'){S.hpf=t.checked?1:0;save()}});
document.addEventListener('click',function(e){if(!e.target.closest('.qz-unit'))$$('.qz-tops',setup).forEach(function(x){x.hidden=true})});

/* ---------- a round ---------- */
function start(ids,exam){
  if(!ids){var p=shuffle(pool());if(S.hpf)p.sort(function(a,b){return (b.hp||0)-(a.hp||0)});ids=p.slice(0,S.n).map(function(q){return q.id})}
  st.cur={ids:ids,exam:exam===undefined?S.exam:exam,ans:{},done:0};save();renderRun();run.scrollIntoView({behavior:'smooth',block:'start'})}
function pills(q,i){var d=diff(q),h='<div class="qz-pills"><span class="qz-n">'+(i+1)+'</span>';
  h+='<span class="qp d-'+d+'" title="'+(st.rt[q.id]?'your rating':q.de?'estimated difficulty':'difficulty from the source')+'">'+DN[d]+(st.rt[q.id]?' · you':'')+'</span>';
  if(q.hp)h+='<span class="qp hp">★ High priority</span>';else if(q.of)h+='<span class="qp">Official</span>';
  h+='<span class="qp">U'+q.u+' · '+esc(T[q.t][1])+'</span>';if(q.s)h+='<span class="qp src">'+(SRC[q.s]||q.s)+'</span>';if(q.m)h+='<span class="qp">'+q.m+' mark'+(q.m==1?'':'s')+'</span>';
  var r=st.r[q.id];if(r)h+='<span class="qp last '+r.l+'">'+(r.l==='r'?'last: right':'last: wrong')+'</span>';
  return h+'</div>'}
function card(q,i){var h='<article class="qz-q mcq'+(q.hp?' is-hp':'')+'" data-id="'+q.id+'">'+pills(q,i)+'<div class="stem">'+q.q+'</div>';
  if(q.c)h+='<pre class="m">'+esc(q.c)+'</pre>';
  (q.img||[]).forEach(function(src){h+='<img class="fig" loading="lazy" alt="Figure for this question" src="'+esc(src)+'">'});
  if(isMcq(q)){h+='<div class="opts">'+q.o.map(function(o,k){return '<button type="button" class="opt" data-k="'+k+'"><span class="l">'+L[k]+'</span><span>'+o+'</span></button>'}).join('')+'</div><div class="exp hidden"></div>'}
  else h+='<div class="qz-wa"><button type="button" class="btn qz-show">Show answer</button><div class="qz-ans hidden">'+(q.ans||'<p class="qz-none">No answer in the source. Check it against your notes, then mark yourself.</p>')+'</div>'+
    '<div class="qz-self hidden"><span>How did you do?</span><button type="button" class="btn" data-self="r">Got it</button><button type="button" class="btn" data-self="w">Missed it</button></div></div>';
  h+='<div class="qz-rate"><span>Rate difficulty</span>'+['e','m','h'].map(function(d){return '<button type="button" data-rate="'+d+'" class="'+(st.rt[q.id]===d?'on':'')+'">'+DN[d]+'</button>'}).join('')+'</div>';
  return h+'</article>'}
function M(el){if(window.mathify)mathify(el)}
function record(id,ok){var r=st.r[id]||{n:0,c:0};r.n++;if(ok)r.c++;r.l=ok?'r':'w';r.t=Date.now();st.r[id]=r}
function paint(el){var id=el.dataset.id,q=BY[id],ses=st.cur,a=ses.ans[id],show=!ses.exam||ses.done;
  if(isMcq(q)){var os=$$('.opt',el),ex=$('.exp',el);el.classList.remove('done','right','wrong');os.forEach(function(o){o.classList.remove('is-right','is-wrong','sel')});ex.classList.add('hidden');
    if(a===undefined)return;
    if(!show){os[a].classList.add('sel');return}
    el.classList.add('done');if(q.a!==null&&q.a!==undefined){os[q.a].classList.add('is-right');if(a!==q.a&&a>=0)os[a].classList.add('is-wrong');el.classList.add(a===q.a?'right':'wrong')}
    else if(a>=0)os[a].classList.add('sel');
    var v=q.a===null||q.a===undefined?'No key in the source':a===q.a?'Correct':a<0?'Answer '+L[q.a]:'Answer '+L[q.a];
    ex.innerHTML='<b>'+v+'</b>'+(q.e||'');M(ex);ex.classList.remove('hidden')}
  else{var ans=$('.qz-ans',el),self=$('.qz-self',el),btn=$('.qz-show',el);el.classList.remove('right','wrong','done');
    var open=a==='shown'||a==='r'||a==='w';btn.hidden=open||(ses.exam&&!ses.done);ans.classList.toggle('hidden',!(open&&show)&&!(ses.exam&&ses.done));
    if(ses.exam&&ses.done){ans.classList.remove('hidden');btn.hidden=true}
    self.classList.toggle('hidden',!(show&&(open||ses.done))||a==='r'||a==='w');
    if(a==='r'||a==='w'){el.classList.add('done',a==='r'?'right':'wrong')}}}
function head(){var ses=st.cur,ids=ses.ids,ans=0,right=0,wr=0,pend=0;
  ids.forEach(function(id){var a=ses.ans[id],q=BY[id];if(a===undefined||a==='shown'){if(!isMcq(q)&&ses.done)pend++;return}ans++;
    if(isMcq(q)){if(!ses.exam||ses.done){if(q.a!==null&&q.a!==undefined&&a===q.a)right++;else if(q.a!==null&&q.a!==undefined)wr++}}else{if(a==='r')right++;if(a==='w')wr++}});
  var h='<div class="qz-hl"><b>'+(ses.exam?(ses.done?'Exam round, submitted':'Exam round'):'Practice round')+'</b> <span>'+ans+' of '+ids.length+' answered'+((!ses.exam||ses.done)?' · '+right+' right · '+wr+' wrong':'')+(pend?' · '+pend+' written to self-mark':'')+'</span></div>'+
    '<div class="qz-bar"><i style="width:'+(ids.length?Math.round(ans/ids.length*100):0)+'%"></i></div><div class="qz-hb">'+
    (ses.exam&&!ses.done?'<button type="button" class="btn pri" id="qz-submit">Submit</button>':'')+'<button type="button" class="btn" id="qz-new">New round</button>'+
    (Object.keys(st.r).some(wrong)?'<button type="button" class="btn" id="qz-redo">Retry my mistakes</button>':'')+'</div>';
  if(ses.exam&&ses.done){var gr=ids.filter(function(id){var q=BY[id];return isMcq(q)&&q.a!==null&&q.a!==undefined}).length;
    h+='<p class="qz-score"><span class="big">'+right+' / '+(gr+ids.filter(function(id){return !isMcq(BY[id])}).length)+'</span> MCQs are marked; open each written answer and mark yourself.</p>'}
  $('.qz-head',run).innerHTML=h;renderSide()}
function renderRun(){var ses=st.cur;if(!ses){run.hidden=true;renderSide();return}run.hidden=false;
  run.innerHTML='<div class="qz-head"></div><div class="qz-list">'+ses.ids.filter(function(id){return BY[id]}).map(function(id,i){return card(BY[id],i)}).join('')+'</div>'+
    (ses.exam&&!ses.done?'<div class="qz-go"><button type="button" class="btn pri" id="qz-submit2">Submit answers</button></div>':'');
  $$('.qz-q',run).forEach(paint);M($('.qz-list',run));head()}
run.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var ses=st.cur,el=b.closest('.qz-q');
  if(b.id==='qz-new'){st.cur=null;save();run.hidden=true;renderSide();setup.scrollIntoView({behavior:'smooth'});return}
  if(b.id==='qz-redo'){start(Q.filter(function(q){return wrong(q.id)}).map(function(q){return q.id}),0);return}
  if(b.id==='qz-submit'||b.id==='qz-submit2'){ses.ids.forEach(function(id){var q=BY[id],a=ses.ans[id];if(isMcq(q)&&q.a!==null&&q.a!==undefined&&a!==undefined)record(id,a===q.a)});
    ses.done=1;save();renderRun();run.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(!el)return;var id=el.dataset.id,q=BY[id];
  if(b.dataset.rate){st.rt[id]=st.rt[id]===b.dataset.rate?undefined:b.dataset.rate;if(!st.rt[id])delete st.rt[id];save();
    var i=ses.ids.indexOf(id);$('.qz-pills',el).outerHTML=pills(q,i);$$('.qz-rate button',el).forEach(function(x){x.classList.toggle('on',x.dataset.rate===st.rt[id])});return}
  if(b.classList.contains('opt')){var k=+b.dataset.k;
    if(ses.exam&&!ses.done){ses.ans[id]=k}
    else{if(ses.ans[id]!==undefined)return;ses.ans[id]=k;if(q.a!==null&&q.a!==undefined)record(id,k===q.a)}
    save();paint(el);head();return}
  if(b.classList.contains('qz-show')){ses.ans[id]='shown';save();paint(el);head();return}
  if(b.dataset.self){ses.ans[id]=b.dataset.self;record(id,b.dataset.self==='r');save();paint(el);head();return}});

/* ---------- side: progress and mistakes ---------- */
function renderSide(){if(!side)return;
  var nm=Q.filter(function(q){return wrong(q.id)}).length,h='<div class="grp"><h2>'+(MODE==='mcq'?'Official MCQs':'Quiz')+'</h2><nav><a href="#qz-setup">Set up a round</a>'+
    (st.cur?'<a href="#qz-run">Current round</a>':'')+'<a href="#" data-act="mistakes">My mistakes <span class="sc">'+nm+'</span></a></nav></div><div class="grp"><h2>Progress</h2><div class="qz-prog">';
  UNITS.forEach(function(u){var qs=Q.filter(function(q){return q.u===u}),a=0,r=0,hp=0,hpa=0;qs.forEach(function(q){var x=st.r[q.id];if(q.hp)hp++;if(x){a++;if(x.l==='r')r++;if(q.hp)hpa++}});
    h+='<div class="qz-pu"><div><b>Unit '+u+'</b><span>'+a+' / '+qs.length+(a?' · '+Math.round(r/a*100)+'% right':'')+'</span></div><div class="qz-bar"><i style="width:'+Math.round(a/qs.length*100)+'%"></i></div>'+
      (hp&&hp<qs.length?'<small>★ '+hpa+' / '+hp+' high priority done</small>':'')+'</div>'});
  h+='</div></div><div class="grp"><nav><a href="#" data-act="reset" class="qz-reset">Reset progress</a></nav></div>';
  side.innerHTML=h}
if(side)side.addEventListener('click',function(e){var a=e.target.closest('a[data-act]');if(!a)return;e.preventDefault();
  if(a.dataset.act==='mistakes'){var ids=Q.filter(function(q){return wrong(q.id)}).map(function(q){return q.id});
    if(!ids.length){alert('No mistakes recorded yet.');return}start(ids,0)}
  if(a.dataset.act==='reset'&&confirm('Clear every answer, rating and round for this subject?')){st.r={};st.rt={};st.cur=null;save();renderSetup();renderRun()}});
renderSetup();renderRun();
})();
