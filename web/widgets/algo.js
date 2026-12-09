/* DSA "Codes & algorithms" cards (pipeline/dsacode.py): numbered steps on the left, the code on the right; the current step's
   lines light up. ◀ ▶, arrow keys (while the pointer is over the open card or focus is inside it), a click on a step or on a code line. */
(function(){
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function wire(b){if(b._al)return;b._al=1;
 var li=$$('.al-steps>li',b),ln=$$('.cl',b),now=b.querySelector('.al-now'),n=li.length,cur=1;
 if(!n)return;
 function go(k){cur=Math.max(1,Math.min(n,k));
  li.forEach(function(x,i){x.classList.toggle('on',i+1===cur);x.classList.toggle('done',i+1<cur)});
  var hit=[];ln.forEach(function(x){var on=!!x.dataset.s&&(' '+x.dataset.s+' ').indexOf(' '+cur+' ')>=0;x.classList.toggle('on',on);if(on)hit.push(x)});
  if(now)now.innerHTML='<b>'+cur+'/'+n+'</b> '+li[cur-1].querySelector('span').innerHTML;
  b.querySelector('.al-p').disabled=cur===1;b.querySelector('.al-x').disabled=cur===n}
 b.querySelector('.al-p').addEventListener('click',function(){go(cur-1)});
 b.querySelector('.al-x').addEventListener('click',function(){go(cur+1)});
 li.forEach(function(x,i){x.addEventListener('click',function(){go(i+1)})});
 ln.forEach(function(x){if(x.dataset.s)x.addEventListener('click',function(){var s=x.dataset.s.split(' ').map(Number),j=s.indexOf(cur);go(j>=0&&j<s.length-1?s[j+1]:s[0])})});
 b._go=go;b._cur=function(){return cur};go(1)}
var hover=null;
document.addEventListener('mouseover',function(e){var b=e.target.closest&&e.target.closest('.tkb.alg');hover=b&&b.parentNode.open?b:null});
document.addEventListener('keydown',function(e){if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
 var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'))return;
 var b=(t&&t.closest&&t.closest('.tkb.alg'))||hover;if(!b||!b._go||!b.parentNode.open)return;
 e.preventDefault();b._go(b._cur()+(e.key==='ArrowRight'?1:-1))});
document.addEventListener('toggle',function(e){if(e.target.open)$$('.tkb.alg',e.target).forEach(wire)},true);
window.ALGO={wire:wire};
})();
