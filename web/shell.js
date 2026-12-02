/* bar height → layout offsets, subject dropdowns that grow out of the bar, contents column on small screens, last page */
(function(){
var bar=document.getElementById('lcp-bar');if(!bar)return;
var row=bar.querySelector('.lcp-row'),dd=document.getElementById('lcp-dd'),root=document.documentElement;
function setH(){root.style.setProperty('--barh',row.offsetHeight+'px')}
setH();if(window.ResizeObserver)new ResizeObserver(setH).observe(row);else window.addEventListener('resize',setH);

var btns=[].slice.call(bar.querySelectorAll('.lcp-s')),menus={},cur=null,t=null;
[].forEach.call(bar.querySelectorAll('.lcp-menu'),function(m){menus[m.dataset.s]=m});
function place(b,m){var bl=b.getBoundingClientRect().left-bar.getBoundingClientRect().left-12,w=m.offsetWidth,W=bar.clientWidth;
  m.style.setProperty('--mx',Math.max(10,Math.min(bl,W-w-10))+'px')}
function open(s){clearTimeout(t);if(cur===s)return;cur=s;
  btns.forEach(function(b){b.setAttribute('aria-expanded',b.dataset.s===s?'true':'false')});
  for(var k in menus)menus[k].classList.toggle('on',k===s);
  var b=btns.filter(function(x){return x.dataset.s===s})[0];if(window.innerWidth>640)place(b,menus[s]);else menus[s].style.removeProperty('--mx');
  dd.classList.add('open')}
function close(){clearTimeout(t);if(!cur)return;cur=null;dd.classList.remove('open');btns.forEach(function(b){b.setAttribute('aria-expanded','false')});
  setTimeout(function(){if(!cur)for(var k in menus)menus[k].classList.remove('on')},240)}
var hover=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
btns.forEach(function(b){
  b.addEventListener('click',function(){cur===b.dataset.s?close():open(b.dataset.s)});
  if(hover)b.addEventListener('mouseenter',function(){t=setTimeout(function(){open(b.dataset.s)},cur?0:90)});
  b.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();open(b.dataset.s);var a=menus[b.dataset.s].querySelector('a');if(a)a.focus()}});
});
if(hover){bar.addEventListener('mouseleave',function(){clearTimeout(t);t=setTimeout(close,260)});bar.addEventListener('mouseenter',function(){if(cur)clearTimeout(t)})}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur){var s=cur;close();btns.forEach(function(b){if(b.dataset.s===s)b.focus()})}});
document.addEventListener('click',function(e){if(cur&&!bar.contains(e.target))close()});
bar.addEventListener('focusout',function(e){if(cur&&!bar.contains(e.relatedTarget))t=setTimeout(close,120)});

var brand=bar.querySelector('.lcp-brand');   /* title hover (theme.css .sw): how far the rest of the title moves left */
brand.addEventListener('mouseenter',function(){brand.style.setProperty('--sw',brand.querySelector('.sw-a').offsetWidth-brand.querySelector('.sw-b').offsetWidth+'px')});
var th=document.getElementById('lcp-th');
if(th)th.addEventListener('click',function(){var n=root.dataset.theme==='light'?'dark':'light';root.dataset.theme=n;
  document.querySelector('meta[name=color-scheme]').content=n;try{localStorage.setItem('lcp-theme',n)}catch(e){}});

var toc=document.querySelector('.lcp-toc');
if(toc&&window.matchMedia&&matchMedia('(max-width:900px)').matches)toc.open=false;

var pg=document.body.getAttribute('data-page')||'';
try{if(/^[a-z]+\/[a-z0-9]+$/.test(pg)&&pg.indexOf('home')<0)localStorage.setItem('lcp-last',pg);
  var c=document.getElementById('lcp-continue'),l=localStorage.getItem('lcp-last');
  if(c&&l){c.href=l+'.html';c.parentNode.hidden=false}}catch(e){}
})();
(function(){var m=document.querySelector('main.lcp-main');if(m&&window.innerWidth>900)try{m.focus({preventScroll:true})}catch(e){}})();
/* figure lightbox: clicking a thumbnail (even inside a card's summary) enlarges it instead of toggling the card */
document.addEventListener('click',function(e){var im=e.target.closest&&e.target.closest('img.thumb,details.esa>summary img.fig');if(!im)return;
  e.preventDefault();e.stopPropagation();var o=document.createElement('div');o.className='lcp-lb';o.setAttribute('role','dialog');o.setAttribute('aria-label','Enlarged figure');
  o.innerHTML='<img alt="">';o.firstChild.src=im.src;o.firstChild.alt=im.alt;document.body.appendChild(o);
  function close(){o.remove();document.removeEventListener('keydown',k)}function k(ev){if(ev.key==='Escape')close()}
  o.addEventListener('click',close);document.addEventListener('keydown',k)},true);
