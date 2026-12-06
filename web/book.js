/* filter (text, and on ESA pages unit + topic), open/close all, show/hide topic tags, outline highlight */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var items=$$('main .card, main details.q, table.facts tr:not(:first-child)'),find=$('#find'),count=$('#count');
/* unit chips with topic dropdowns (pipeline/esa.py unit_filter): cards carry data-u (unit) and data-t (topic index) */
var uf=$('#ufilt'),units=uf?$$('.qz-chip[data-u]',uf).map(function(b){return b.dataset.u}):[],on=units.slice(),off=[];
function byUnit(el){if(!uf)return true;var u=el.dataset.u;if(u===undefined)return on.length===units.length&&!off.length;return on.indexOf(u)>=0&&off.indexOf(el.dataset.t)<0}
function filt(){var term=find?find.value.trim().toLowerCase():'',shown=0;items.forEach(function(el){var hit=(!term||el.textContent.toLowerCase().indexOf(term)!==-1)&&byUnit(el);el.classList.toggle('hidden',!hit);if(hit)shown++});
 $$('table.facts').forEach(function(t){var any=t.querySelector('tr:not(:first-child):not(.hidden)'),w=t.closest('.tbl');w.classList.toggle('hidden',!any);var h=w.previousElementSibling;if(h&&h.classList.contains('sub'))h.classList.toggle('hidden',!any)});
 if(uf)$$('main section').forEach(function(s){var qs=$$('details.q',s);if(!qs.length)return;var none=!qs.some(function(q){return !q.classList.contains('hidden')});s.classList.toggle('hidden',none);
  if(s.id)$$('.rail a[href="#'+s.id+'"]').forEach(function(a){a.classList.toggle('hidden',none)})});
 var narrowed=term||(uf&&(on.length<units.length||off.length));
 if(count)count.textContent=narrowed?shown+' match'+(shown===1?'':'es'):items.length+(uf?' questions':' cards and facts')}
if(find)find.addEventListener('input',filt);
if(uf){
 var close=function(){$$('.qz-tops',uf).forEach(function(x){x.hidden=true});$$('.qz-tbtn',uf).forEach(function(x){x.setAttribute('aria-expanded','false')})};
 uf.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
  if(d.u!==undefined){var i=on.indexOf(d.u);if(i>=0){if(on.length>1)on.splice(i,1)}else on.push(d.u);
   $$('.qz-chip[data-u]',uf).forEach(function(c){var x=on.indexOf(c.dataset.u)>=0;c.classList.toggle('on',x);c.setAttribute('aria-pressed',x?'true':'false')});filt()}
  else if(d.tu!==undefined){var box=$('.qz-tops[data-for="'+d.tu+'"]',uf),open=box.hidden;close();box.hidden=!open;b.setAttribute('aria-expanded',open?'true':'false')}
  else if(d.all!==undefined||d.none!==undefined){$$('.qz-tops[data-for="'+(d.all||d.none)+'"] input',uf).forEach(function(c){c.checked=d.all!==undefined;sync(c)});filt()}});
 var sync=function(c){var t=c.dataset.t,k=off.indexOf(t);if(c.checked&&k>=0)off.splice(k,1);if(!c.checked&&k<0)off.push(t)};
 uf.addEventListener('change',function(e){if(e.target.dataset.t!==undefined){sync(e.target);filt()}});
 document.addEventListener('click',function(e){if(!e.target.closest('.qz-unit'))close()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
}
filt();
var oa=$('#openAll'),ca=$('#closeAll');
if(oa)oa.addEventListener('click',function(){$$('details.tk, details.q').forEach(function(d){if(!d.classList.contains('hidden'))d.open=true})});
if(ca)ca.addEventListener('click',function(){$$('details.tk, details.q').forEach(function(d){d.open=false})});
/* "Unit N · topic" tags on question cards (ESA, CWPs): a button beside Open/Close all hides them, remembered in localStorage lcp-ctop */
var tools=$('.tools');
if(tools&&$('main .ctop')){
 var tb=document.createElement('button'),hide=false;tb.type='button';tb.className='btn';tb.id='ctopT';
 try{hide=localStorage.getItem('lcp-ctop')==='0'}catch(e){}
 var set=function(){document.body.classList.toggle('noctop',hide);tb.textContent=hide?'Show topics':'Hide topics';tb.setAttribute('aria-pressed',hide?'true':'false')};
 tb.addEventListener('click',function(){hide=!hide;try{localStorage.setItem('lcp-ctop',hide?'0':'1')}catch(e){}set()});
 tools.insertBefore(tb,count||null);set();
}
var links=$$('.rail a');if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})})},{rootMargin:'-10% 0px -80% 0px'});$$('main section[id]').forEach(function(s){io.observe(s)})}
})();
