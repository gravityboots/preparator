/* TeX on a page (MFDS): \( … \) inline, \[ … \] display, typeset by KaTeX (loaded before this file by pages.py).
   Everything outside closed <details> renders now; a closed card's body renders the first time it opens.
   A display formula (.tx-m) is cut at its top-level \qquad and before each top-level \xrightarrow, and the pieces wrap
   like words. A piece that still overflows its box (a phone) is cut again at \quad and before ⇒ / ≈; if that is not enough,
   before the second and later = of a chain. Whatever still overflows (a wide matrix) is scaled down to fit, so no box scrolls. */
(function(){
if(!window.renderMathInElement)return;
var opt={delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false,ignoredClasses:['m-wait']};
/* split t at depth 0 (outside braces, environments and \left…\right): drop = commands removed at the cut, keep = commands that start the next piece */
function cut(t,drop,keep,rel){var out=[],d=0,env=0,last=0,i=0,m,eq=0;
  function at(j,skip){if(t.slice(last,j).trim())out.push(t.slice(last,j));last=j+skip}
  while(i<t.length){var c=t[i];
    if(c==='\\'){m=/^\\([a-zA-Z]+)/.exec(t.slice(i));if(!m){i+=2;continue}var w=m[1];
      if(w==='begin'||w==='left')env++;else if(w==='end'||w==='right')env--;
      else if(!d&&!env){if(drop.indexOf(w)>=0)at(i,m[0].length);else if(keep.indexOf(w)>=0)at(i,0)}
      i+=m[0].length;continue}
    if(c==='{')d++;else if(c==='}')d--;else if(rel&&c==='='&&!d&&!env){if(eq++)at(i,0)}
    i++}
  if(t.slice(last).trim())out.push(t.slice(last));return out}
function piece(x,s){var sp=document.createElement('span');sp.dataset.t=s;sp.textContent='\\['+s+'\\]';x.appendChild(sp)}
function split(el){[].forEach.call(el.querySelectorAll('.tx-m:not([data-cut])'),function(x){x.setAttribute('data-cut','');
  var t=x.textContent.trim();if(t.slice(0,2)!=='\\['||t.slice(-2)!=='\\]')return;
  x.textContent='';cut(t.slice(2,-2),['qquad'],['xrightarrow']).forEach(function(s){piece(x,s)})})}
function over(sp){var k=sp.querySelector('.katex-display');return k&&k.clientWidth&&k.scrollWidth>k.clientWidth+2}
function refit(el){[].forEach.call(el.querySelectorAll('.tx-m span[data-t]'),function(sp){if(!over(sp))return;
  var lv=sp.dataset.l?2:1,p=lv===1?cut(sp.dataset.t,['quad'],['Rightarrow','approx']):[];
  if(p.length<2){lv=2;p=cut(sp.dataset.t,[],[],true)}
  if(p.length<2)return;
  var box=document.createElement('span');box.className='tx-c';
  p.forEach(function(s){piece(box,s);if(lv===2)delete box.lastChild.dataset.t;else box.lastChild.dataset.l=2});
  sp.replaceWith(box);renderMathInElement(box,opt);if(lv===1)refit(box)})}
/* shrink a display formula that is wider than its box (down to 55%), measured again on resize */
function fit(el){[].forEach.call(el.querySelectorAll('.katex-display'),function(k){var x=k.firstElementChild;if(!x)return;
  x.style.fontSize='';k.style.overflowX='';
  for(var n=0;n<3;n++){var c=k.clientWidth,w=k.scrollWidth;if(!c||w<=c)return;
    if(w-c<=4){k.style.overflowX='hidden';return}   /* KaTeX's sub-pixel spill: clip it, nothing visible is lost */
    var r=parseFloat(getComputedStyle(x).fontSize)/parseFloat(getComputedStyle(k).fontSize);
    x.style.fontSize=Math.max(.55,Math.min(r,r*(c-4)/w))+'em'}})}
window.mathify=function(el){if(el){split(el);renderMathInElement(el,opt);refit(el);fit(el)}};
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){[].forEach.call(document.querySelectorAll('.katex-display>.katex'),function(x){x.style.fontSize=''});refit(document.body);fit(document.body)},150)});
var main=document.querySelector('main');if(!main)return;
[].forEach.call(main.querySelectorAll('details:not([open])>:not(summary)'),function(el){el.classList.add('m-wait')});
mathify(main);
document.addEventListener('toggle',function(e){var d=e.target;if(!d.open||d.tagName!=='DETAILS')return;
  [].forEach.call(d.querySelectorAll(':scope>.m-wait'),function(el){el.classList.remove('m-wait');
    [].forEach.call(el.querySelectorAll('details:not([open])>:not(summary)'),function(x){x.classList.add('m-wait')});mathify(el)})},true);
})();
