/* filter, open/close all, outline highlight */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var items=$$('main .card, main details.q, table.facts tr:not(:first-child)'),find=$('#find'),count=$('#count');
function filt(){var term=find?find.value.trim().toLowerCase():'',shown=0;items.forEach(function(el){var hit=!term||el.textContent.toLowerCase().indexOf(term)!==-1;el.classList.toggle('hidden',!hit);if(hit)shown++});
 $$('table.facts').forEach(function(t){var any=t.querySelector('tr:not(:first-child):not(.hidden)'),w=t.closest('.tbl');w.classList.toggle('hidden',!any);var h=w.previousElementSibling;if(h&&h.classList.contains('sub'))h.classList.toggle('hidden',!any)});
 if(count)count.textContent=term?shown+' match'+(shown===1?'':'es'):items.length+' cards and facts'}
if(find)find.addEventListener('input',filt);
filt();
var oa=$('#openAll'),ca=$('#closeAll');
if(oa)oa.addEventListener('click',function(){$$('details.tk, details.q').forEach(function(d){if(!d.classList.contains('hidden'))d.open=true})});
if(ca)ca.addEventListener('click',function(){$$('details.tk, details.q').forEach(function(d){d.open=false})});
var links=$$('.rail a');if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})})},{rootMargin:'-10% 0px -80% 0px'});$$('main section[id]').forEach(function(s){io.observe(s)})}
})();
