(function(){var S=V.S,H=V.H;
/* header / frame layout: "32|Name:bits:desc|..."  (0 = one proportional row) */
V.r.fields=function(el,a){var p=a.split('|'),W=+p[0],fs=p.slice(1).map(function(x){var y=x.split(':');return{n:y[0],b:+y[1],d:y.slice(2).join(':')}}),s=V.svg(el,520,10),cap=V.cap(el),gs=[],x=0,y=8,unit=W?'bits':'bytes';
 if(!W){var tot=fs.reduce(function(t,f){return t+Math.max(46,Math.min(120,f.n.length*7.5+14))},0);fs.forEach(function(f){var w=Math.max(46,Math.min(120,f.n.length*7.5+14))*504/tot;gs.push(V.box(s,8+x,y,w,40,f.n,'',f.b?String(f.b):''));x+=w});y+=40}
 else{fs.forEach(function(f){var left=f.b;while(left>0){var take=Math.min(left,W-x),w=take*504/W;gs.push(V.box(s,8+x*504/W,y,w,34,take*504/W>f.n.length*6.4?f.n:f.n.slice(0,Math.max(2,Math.floor(w/7))),'',take>=4&&f.b<=32?String(f.b):''));gs[gs.length-1]._f=f;left-=take;x+=take;if(x>=W){x=0;y+=34}}});if(x)y+=34}
 s.setAttribute('viewBox','0 0 520 '+(y+8));var k=0;gs.forEach(function(g,i){var f=g._f||fs[i];g.style.cursor='pointer';g.addEventListener('click',function(){gs.forEach(function(h){h.setAttribute('class','g '+((h._f||fs[gs.indexOf(h)])===f?'hi':''))});cap.innerHTML='<b>'+V.esc(f.n)+'</b>'+(f.b?' · '+f.b+' '+unit:'')+' — '+V.esc(f.d)})});
 cap.innerHTML='Click a field. Small numbers are sizes in '+unit+'.'};
})();
