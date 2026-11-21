/* filter, open/close, rail highlight, quiz engine */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function fmt(s){return esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')}
var QZ=window.QUIZ||[],KEY='prep-'+(document.body.getAttribute('data-book')||'x'),state={};
try{state=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){state={}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
var L='ABCDE',nodes={};
QZ.forEach(function(q,qi){var host=$('.quiz[data-sec="'+q.s+'"]');if(!host)return;var k=q.s+'-'+q.n,a=document.createElement('article');a.className='mcq';a.id='q-'+k;
 var h='<p class="stem"><span class="qid">Q'+q.n+'</span>'+fmt(q.q)+'</p>'+(q.c?'<pre class="m">'+esc(q.c)+'</pre>':'')+'<div class="opts">';
 q.o.forEach(function(o,i){h+='<button type="button" class="opt" data-i="'+i+'"><span class="l">'+L[i]+'</span><span>'+fmt(o)+'</span></button>'});
 a.innerHTML=h+'</div><div class="exp hidden"></div>';host.appendChild(a);nodes[k]={q:q,el:a};
 a.addEventListener('click',function(e){var b=e.target.closest('.opt');if(!b||state[k]!==undefined)return;state[k]=+b.getAttribute('data-i');save();paint(k);tally()})});
function paint(k){var n=nodes[k];if(!n)return;var q=n.q,el=n.el,p=state[k],os=$$('.opt',el),ex=$('.exp',el);el.classList.remove('done','right','wrong');os.forEach(function(o){o.classList.remove('is-right','is-wrong')});
 if(p===undefined){ex.classList.add('hidden');return}el.classList.add('done');os[q.a].classList.add('is-right');var v='Answer '+L[q.a];
 if(p>=0){if(p===q.a){el.classList.add('right');v='Correct'}else{os[p].classList.add('is-wrong');el.classList.add('wrong')}}
 ex.innerHTML='<b>'+v+'</b>'+fmt(q.e||'');ex.classList.remove('hidden')}
var count=$('#count');
function tally(){var secs={},ta=0,tr=0;QZ.forEach(function(q){var s=secs[q.s]=secs[q.s]||{a:0,r:0,n:0},p=state[q.s+'-'+q.n];s.n++;if(p!==undefined&&p>=0){s.a++;ta++;if(p===q.a){s.r++;tr++}}});
 for(var id in secs){var t=$('[data-sc="'+id+'"]');if(t)t.textContent=secs[id].a?secs[id].r+'/'+secs[id].a:secs[id].n+' Q';var g=$('[data-tag="'+id+'"]');if(g)g.textContent=secs[id].n+' questions'+(secs[id].a?' · '+secs[id].r+' right of '+secs[id].a+' answered':'')}
 window._score=QZ.length?(ta?tr+' / '+ta+' correct · '+(QZ.length-ta)+' left':QZ.length+' MCQs'):'';filt()}
var items=$$('main .card, main details.q, table.facts tr:not(:first-child), main .mcq'),find=$('#find');
function filt(){var term=find?find.value.trim().toLowerCase():'',shown=0;items.forEach(function(el){var hit=!term||el.textContent.toLowerCase().indexOf(term)!==-1;el.classList.toggle('hidden',!hit);if(hit)shown++});
 $$('table.facts').forEach(function(t){var any=t.querySelector('tr:not(:first-child):not(.hidden)'),w=t.closest('.tbl');w.classList.toggle('hidden',!any);var h=w.previousElementSibling;if(h&&h.classList.contains('sub'))h.classList.toggle('hidden',!any)});
 if(count)count.textContent=term?shown+' match'+(shown===1?'':'es'):(window._score||items.length+' cards and facts')}
if(find)find.addEventListener('input',filt);
Object.keys(nodes).forEach(paint);tally();
var oa=$('#openAll'),ca=$('#closeAll'),ra=$('#revealAll'),rs=$('#resetAll');
if(oa)oa.addEventListener('click',function(){$$('details.tk, details.q').forEach(function(d){if(!d.classList.contains('hidden'))d.open=true})});
if(ca)ca.addEventListener('click',function(){$$('details.tk, details.q').forEach(function(d){d.open=false})});
if(ra)ra.addEventListener('click',function(){Object.keys(nodes).forEach(function(k){if(state[k]===undefined){state[k]=-1;paint(k)}});save();tally()});
if(rs)rs.addEventListener('click',function(){state={};save();Object.keys(nodes).forEach(paint);tally()});
var links=$$('.rail a');if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})})},{rootMargin:'-10% 0px -80% 0px'});$$('main section[id]').forEach(function(s){io.observe(s)})}
})();
