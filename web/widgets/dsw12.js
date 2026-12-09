/* DSA Units 1–2 walkthroughs (engine: dsv.js). Each process mirrors the course code of its card (#op-<card>) step for step:
   T.s(step, text) records a frame; T.s('card:step', text) points at another card on the same page. */
(function(){
var D=DSV,k=D.k,E=D.err;
function q(v,n){return '{'+(v==null?'NULL':v)+'|'+n+'}'}
function num(a,b){return a-b}
function nums(s,lo,hi){var a=D.nums(s);if(lo!=null&&a.length<lo)E('Give at least '+lo+' number'+(lo>1?'s':'')+'.');if(a.length>(hi||12))E('Keep it to '+(hi||12)+' values or fewer.');return a}
function one(s,name){var x=D.nums(s);if(x.length!==1)E(name+' must be one number.');return x[0]}
function build(a,f){var h=null,t=null;a.forEach(function(x){var n=f?f(x):{key:x,next:null};if(!h)h=n;else t.next=n;t=n});return h}
function keys(h,circ){var o=[],c=h,g=0;while(c&&g++<60){o.push(c.key);c=c.next;if(circ&&c===h)break}return o}
function ops(s,allowed){var out=[];String(s).split(/[,;]+/).forEach(function(x){x=x.trim();if(!x)return;var m=x.match(/^([a-z_]+)\s*(\S*)$/i);
 if(!m||allowed.indexOf(m[1].toLowerCase())<0)E('Unknown operation "'+x+'". Use '+allowed.join(', ')+'.');out.push([m[1].toLowerCase(),m[2]])});if(out.length>16)E('Keep it to 16 operations.');return out}
D.u={q:q,num:num,nums:nums,one:one,build:build,keys:keys,ops:ops};

/* ---------- ordered singly linked list ---------- */
D.def('sll',{procs:[
 {label:'Insert in order',card:'sll-ins',in:[['list (sorted for you)','10 20 30 40',16],['key','25',4]],run:function(v,T){
  var p={head:build(nums(v[0]).sort(num))},key=one(v[1],'key'),temp,prev,cur;
  T.view=function(){return [D.list({head:p.head,lab:'p->head',ptrs:{prev:prev,cur:cur,temp:temp},cls:[[temp,'h2'],[cur,'hi']]})]};
  T.vars=function(){return [['key',key]]};
  temp={key:key,next:null};T.s(1,'Make the new node: '+q(key,'temp->key')+', '+q(null,'temp->next')+'.');
  if(!p.head){p.head=temp;T.s(2,'The list is empty, so '+q(key,'p->head')+' points at temp. Done.');return}
  T.s(2,'Not empty ('+q(p.head.key,'p->head->key')+'): find the place.');
  prev=null;cur=p.head;T.s(3,'Start: '+q(null,'prev')+', '+q(cur.key,'cur')+'.');
  while(cur&&cur.key<key){var c=cur.key;prev=cur;cur=cur.next;T.s(4,q(c,'cur->key')+' < '+q(key,'key')+', so move on: '+q(prev.key,'prev')+', '+q(k(cur),'cur')+'.')}
  T.s(4,cur?q(cur.key,'cur->key')+' is not smaller than '+q(key,'key')+': stop.':q(null,'cur')+': reached the end, stop.');
  temp.next=cur;T.s(5,q(k(cur),'temp->next')+' = cur.');
  if(!prev){p.head=temp;T.s(6,q(null,'prev')+', so temp goes first: '+q(key,'p->head')+'.')}
  else{prev.next=temp;T.s(6,q(key,'prev->next')+' = temp: linked after '+q(prev.key,'prev')+'. Done.')}}},
 {label:'Delete a key',card:'sll-del',in:[['list (sorted for you)','10 20 30 40',16],['key','30',4]],run:function(v,T){
  var p={head:build(nums(v[0],1).sort(num))},key=one(v[1],'key'),prev,cur;
  T.view=function(){return [D.list({head:p.head,lab:'p->head',ptrs:{prev:prev,cur:cur},cls:[[cur,'hi']]})]};
  T.vars=function(){return [['key',key]]};
  prev=null;cur=p.head;T.s(1,'Start: '+q(null,'prev')+', '+q(k(cur),'cur')+'.');
  while(cur&&cur.key<key){var c=cur.key;prev=cur;cur=cur.next;T.s(2,q(c,'cur->key')+' < '+q(key,'key')+': '+q(prev.key,'prev')+', '+q(k(cur),'cur')+'.')}
  if(!cur||cur.key!==key){T.s(3,(cur?q(cur.key,'cur->key')+' ≠ '+q(key,'key'):q(null,'cur'))+': key not found. Nothing changes.');return}
  T.s(3,q(cur.key,'cur->key')+' = '+q(key,'key')+': found.');
  if(!prev){p.head=cur.next;T.s(4,'It is the first node: '+q(k(cur.next),'p->head')+' = cur->next.')}
  else{prev.next=cur.next;T.s(4,'Bypass it: '+q(k(cur.next),'prev->next')+' = cur->next.')}
  cur.freed=1;T.s(5,'free(cur): the node holding '+q(key,'key')+' is gone.');cur=undefined;prev=undefined;T.s(5,'The list now: '+(keys(p.head).join(' → ')||'empty')+'.')}},
 {label:'Display',card:'sll-disp',in:[['list','10 20 30',16]],run:function(v,T){
  var p={head:build(nums(v[0]))},cur;
  T.view=function(){return [D.list({head:p.head,lab:'p->head',ptrs:{cur:cur},cls:[[cur,'hi']]})]};
  cur=p.head;T.s(1,'disp_(p->head): '+q(k(cur),'cur')+'.');
  while(cur){T.p(cur.key+' ');var c=cur.key;cur=cur.next;T.s(1,'Print '+q(c,'cur->key')+', then '+q(k(cur),'cur')+' = cur->next.')}
  T.s(1,q(null,'cur')+': the loop ends.')}},
 {label:'Free',card:'sll-disp',in:[['list','10 20 30',16]],run:function(v,T){
  var p={head:build(nums(v[0]))},cur,temp;
  T.view=function(){return [D.list({head:p.head,lab:'p->head',ptrs:{cur:cur,temp:temp},cls:[[cur,'hi']]})]};
  cur=p.head;T.s(2,'free_list_(p->head): '+q(k(cur),'cur')+'.');
  while(cur){temp=cur.next;T.s(2,'Save the link first: '+q(k(temp),'temp')+' = cur->next.');cur.freed=1;var c=cur.key;T.s(3,'free(cur): '+c+' is freed (p->head still holds its old address).');cur=temp;T.s(3,q(k(cur),'cur')+' = temp.')}
  p.head=null;temp=undefined;T.s(4,q(null,'p->head')+': the list is empty again.')}}
]});

/* ---------- header-node list ---------- */
function hdrList(a){var h={key:'H',next:build(a),hdr:1};return h}
function hv(p,ptrs){return [D.list({head:p.head,lab:'p->head',ptrs:ptrs,f:function(n){return n.hdr?'hdr':n.key},cls:[[p.head,'dimc am'],[ptrs.cur,'hi'],[ptrs.temp,'h2']]})]}
D.def('hdr',{procs:[
 {label:'Insert in order',card:'hdr-ins',in:[['list (sorted for you)','10 30',16],['key','5',4]],run:function(v,T){
  var p={head:hdrList(nums(v[0]).sort(num))},key=one(v[1],'key'),temp,prev,cur;
  T.view=function(){return hv(p,{prev:prev,cur:cur,temp:temp})};T.vars=function(){return [['key',key]]};
  temp={key:key,next:null};T.s(1,'Make '+q(key,'temp->key')+', '+q(null,'temp->next')+'.');
  prev=p.head;cur=p.head.next;T.s(2,q('hdr','prev')+' = the header (never NULL), '+q(k(cur),'cur')+' = p->head->next.');
  while(cur&&cur.key<key){var c=cur.key;prev=cur;cur=cur.next;T.s(3,q(c,'cur->key')+' < '+q(key,'key')+': '+q(prev.key,'prev')+', '+q(k(cur),'cur')+'.')}
  T.s(3,cur?q(cur.key,'cur->key')+' is not smaller: stop.':q(null,'cur')+': end of the list, stop.');
  temp.next=cur;T.s(4,q(k(cur),'temp->next')+' = cur.');prev.next=temp;T.s(4,q(key,'prev->next')+' = temp. No head case: even the first position has the header as prev.')}},
 {label:'Init',card:'hdr-init',in:[],run:function(v,T){var p={head:null};
  T.view=function(){return p.head?hv(p,{}):[D.note('p->head is not set yet.')]};
  p.head={key:'H',next:null,hdr:1};T.s(1,'malloc the header node: p->head points at it.');T.s(2,q(null,'p->head->next')+': the list is empty.')}},
 {label:'Display',card:'hdr-disp',in:[['list','10 20 30',16]],run:function(v,T){var p={head:hdrList(nums(v[0]))},cur;
  T.view=function(){return hv(p,{cur:cur})};
  cur=p.head.next;T.s(1,'disp_(p->head->next): skip the header, '+q(k(cur),'cur')+'.');
  while(cur){T.p(cur.key+' ');var c=cur.key;cur=cur.next;T.s(1,'Print '+q(c,'cur->key')+'; '+q(k(cur),'cur')+'.')}}},
 {label:'Free',card:'hdr-disp',in:[['list','10 20',16]],run:function(v,T){var p={head:hdrList(nums(v[0]))},cur,temp;
  T.view=function(){return hv(p,{cur:cur,temp:temp})};
  cur=p.head.next;T.s(2,'free_list_(p->head->next): '+q(k(cur),'cur')+'.');
  while(cur){temp=cur.next;cur.freed=1;T.s(2,'Save '+q(k(temp),'temp')+' = cur->next, free(cur) ('+cur.key+').');cur=temp}
  p.head.next=null;temp=undefined;cur=undefined;T.s(3,q(null,'p->head->next')+': empty again, the header stays.')}}
]});

/* ---------- stack on an array ---------- */
D.def('sta',{procs:[{label:'Push / pop / peek',card:'sta-push',in:[['MAXSIZE','4',3],['operations','push a, push b, push c, pop, peek, push d, push e, push f',40]],run:function(v,T){
 var M=one(v[0],'MAXSIZE');if(M<1||M>10)E('MAXSIZE between 1 and 10.');var o=ops(v[1],['push','pop','peek']),key=[],top=-1,cur='';
 T.view=function(){var a=[],dm={};for(var i=0;i<M;i++){a.push(key[i]==null?'':key[i]);if(i>top)dm[i]=1}
  return [D.arr({name:'key',a:a,ptrs:{top:top},dim:dm,cls:top>=0?(function(){var c={};c[top]='hi';return c})():{}})]};
 T.vars=function(){return [['top',top],['MAXSIZE',M]].concat(cur?[['operation',cur]]:[])};
 T.s('sta-push:1','Empty stack: '+q(-1,'top')+'.');
 o.forEach(function(x){cur=x[0]+(x[1]?' '+x[1]:'');
  if(x[0]==='push'){var c=x[1]||'?';if(top+1===M){T.s('sta-push:1','push('+c+'): '+q(top,'top')+' + 1 == '+q(M,'MAXSIZE')+': full, "stack full; cannot push". Nothing changes.');return}
   T.s('sta-push:1','push('+c+'): '+q(top,'top')+' + 1 < '+q(M,'MAXSIZE')+': not full.');top++;key[top]=c;T.s('sta-push:2','key[++top]: top moves to '+q(top,'top')+', then '+q(c,'key[top]')+' is stored.')}
  else{if(top===-1){T.s('sta-pop:1',x[0]+'(): '+q(-1,'top')+': empty, prints and returns \'\\0\'.');return}
   if(x[0]==='pop'){var r=key[top];top--;T.s('sta-pop:2','pop() returns '+q(r,'key[top]')+', then top moves down to '+q(top,'top')+'. The value stays in the array, greyed out.')}
   else T.s('sta-pop:3','peek() returns '+q(key[top],'key[top]')+'; '+q(top,'top')+' doesn\'t move.')}})}}]});

/* ---------- stack on a list ---------- */
D.def('stl',{procs:[{label:'Push / pop',card:'stl-push',in:[['operations','push a, push b, push c, pop, push d, pop, pop, pop, pop',40]],run:function(v,T){
 var o=ops(v[0],['push','pop']),p={top:null},temp;
 T.view=function(){return [D.list({head:p.top,lab:'p->top',ptrs:{temp:temp},cls:[[temp,'h2']]})]};
 T.s('stl-push:1','Empty stack: '+q(null,'p->top')+'.');
 o.forEach(function(x){if(x[0]==='push'){var c=x[1]||'?';T.s('stl-push:1','push('+c+'): is_full tries a malloc; it works, so not full.');
   temp={key:c,next:null};T.s('stl-push:2','temp = malloc, '+q(c,'temp->key')+'.');temp.next=p.top;T.s('stl-push:3',q(k(p.top),'temp->next')+' = p->top: link to the old top first.');
   p.top=temp;T.s('stl-push:4',q(c,'p->top')+' = temp.');temp=undefined}
  else{if(!p.top){T.s('stl-pop:1','pop(): '+q(null,'p->top')+': empty, prints and returns \'\\0\'.');return}
   temp=p.top;var r=temp.key;T.s('stl-pop:2','pop(): temp = p->top, copy '+q(r,'key')+' first.');p.top=temp.next;T.s('stl-pop:3',q(k(p.top),'p->top')+' = temp->next.');
   temp.freed=1;T.s('stl-pop:4','free(temp), return '+q(r,'key')+'.');temp=undefined}})}}]});

/* ---------- stack applications ---------- */
function chars(s){return String(s).split('')}
function stV(st,name,hiTop){var c={};if(st.length)c[st.length-1]='hi';return D.arr({name:name||'stack',a:st.length?st:[''],ptrs:{top:st.length-1},cls:c,dim:st.length?{}:{0:1}})}
function inV(s,i,nm){var c={};if(i>=0&&i<s.length)c[i]='h2';return D.arr({name:nm||'s',a:s.map(function(x){return x===' '?'␣':x}),ptrs:i>=0&&i<s.length?{ch:i}:{},cls:c})}
D.def('stackapp',{procs:[
 {label:'Simple parentheses',card:'par-simple',in:[['expression','(()())(',24]],run:function(v,T){
  var s=chars(v[0]),st=[],i=-1,ok=1;if(!s.length)E('Type an expression.');if(s.length>24)E('Keep it to 24 characters.');
  T.view=function(){return [inV(s,i),stV(st,'st')]};T.vars=function(){return [['is_valid',ok]]};
  T.s(1,'init_stack, '+q(1,'is_valid')+'.');
  for(i=0;i<s.length&&ok;i++){var ch=s[i];
   if(ch==='('){st.push('x');T.s(3,q(ch,'ch')+' is an opener: push a marker.')}
   else if(ch===')'){if(st.length){st.pop();T.s(4,q(ch,'ch')+': the stack isn\'t empty, pop.')}else{ok=0;T.s(4,q(ch,'ch')+' but the stack is empty: a closer with nothing open, '+q(0,'is_valid')+'.')}}
   else T.s(2,q(ch,'ch')+' isn\'t a bracket: skipped.')}
  i=-1;ok=ok&&!st.length?1:0;T.s(5,'Loop over. '+(st.length?'The stack still holds '+st.length+' opener(s): never closed. ':'')+'Result '+q(ok,'is_valid')+': '+(ok?'well formed.':'not well formed.'))}},
 {label:'All three bracket types',card:'par-all',in:[['expression','{[()]}(',24]],run:function(v,T){
  var s=chars(v[0]),st=[],i=-1,ok=1,P={'(':')','[':']','{':'}'};if(!s.length)E('Type an expression.');if(s.length>24)E('Keep it to 24 characters.');
  T.view=function(){return [inV(s,i),stV(st,'st')]};T.vars=function(){return [['is_valid',ok]]};
  T.s(1,'init_stack, '+q(1,'is_valid')+'.');
  for(i=0;i<s.length&&ok;i++){var ch=s[i];
   if(P[ch]){st.push(P[ch]);T.s(2,q(ch,'ch')+' opens: push the closer it expects, '+q(P[ch],'pushed')+'.')}
   else if(')]}'.indexOf(ch)>=0){if(!st.length){ok=0;T.s(3,q(ch,'ch')+' with an empty stack: invalid.')}else{var t=st.pop();if(t!==ch){ok=0;T.s(3,q(ch,'ch')+' ≠ '+q(t,'pop()')+': wrong type, invalid.')}else T.s(3,q(ch,'ch')+' = '+q(t,'pop()')+': matches.')}}
   else T.s(1,q(ch,'ch')+' isn\'t a bracket: skipped.')}
  i=-1;ok=ok&&!st.length?1:0;T.s(4,'Loop over. '+(st.length?st.length+' expected closer(s) left on the stack. ':'')+q(ok,'is_valid')+': '+(ok?'well formed.':'not well formed.'))}},
 {label:'Evaluate postfix',card:'post-eval',in:[['postfix (spaces between tokens)','6 2 3 + - 3 8 2 / + *',30]],run:function(v,T){
  var s=chars(v[0]),st=[],i=-1,val=0,is_num=0,val1,val2;if(s.length>40)E('Keep it to 40 characters.');
  T.view=function(){return [inV(s,i),stV(st,'st (int)')]};T.vars=function(){return [['val',val],['is_num',is_num]].concat(val1!=null?[['val1',val1],['val2',val2]]:[])};
  T.s(1,'An empty int stack; '+q(0,'val')+', '+q(0,'is_num')+'.');
  for(i=0;i<s.length;i++){var ch=s[i];
   if('+-*/'.indexOf(ch)>=0){if(st.length<2)E('Not enough operands before '+ch+' (each number must be followed by a space before the next token).');
    val1=st.pop();val2=st.pop();T.s(2,q(ch,'ch')+': pop '+q(val1,'val1')+' (right), then '+q(val2,'val2')+' (left).');
    var r=ch==='+'?val2+val1:ch==='-'?val2-val1:ch==='*'?val2*val1:(val1===0?E('Division by zero.'):Math.trunc(val2/val1));st.push(r);
    T.s(3,'Push '+q(val2,'val2')+' '+ch+' '+q(val1,'val1')+' = '+q(r,'result')+'.')}
   else if(ch>='0'&&ch<='9'){is_num=1;val=val*10+(+ch);T.s(4,q(ch,'ch')+' is a digit: '+q(val,'val')+' = val·10 + '+ch+'.')}
   else if(ch===' '&&is_num){st.push(val);T.s(5,'Space ends the number: push '+q(val,'val')+', reset val and is_num.');val=0;is_num=0}
   else T.s(1,q(ch==' '?'␣':ch,'ch')+': nothing to do.')}
  if(is_num){T.s(5,'The string ended right after a number: the course code never pushes '+q(val,'val')+' (it waits for a space).')}
  i=-1;if(!st.length)E('Nothing on the stack at the end.');var res=st.pop();T.s(6,'End: pop the answer, '+q(res,'result')+(st.length?' (but '+st.length+' value(s) are still left: the expression was malformed).':'.'))}},
 {label:'Infix to postfix',card:'in2post',in:[['infix','a+b*(c-d)/e',24]],run:function(v,T){
  var s=chars(v[0]),st=[],i=-1,out='',ps={'(':3,'*':2,'/':2,'+':1,'-':1},pk={'(':0,'*':2,'/':2,'+':1,'-':1};if(s.length>24)E('Keep it to 24 characters.');
  T.view=function(){return [inV(s,i),stV(st,'st'),D.kv([['out',out||'""']],'output so far')]};
  T.s(1,'An empty operator stack, empty output.');
  for(i=0;i<s.length;i++){var ch=s[i];
   if(ch===')'){T.s(2,q(ch,'ch')+': pop to the output until (.');for(;;){if(!st.length)E('Unbalanced ): no ( on the stack.');var c1=st.pop();if(c1==='('){T.s(2,'Popped '+q('(','ch1')+': discard it.');break}out+=' '+c1;T.s(2,'Pop '+q(c1,'ch1')+' to the output.')}}
   else if(ps[ch]){while(st.length&&ps[ch]<=pk[st[st.length-1]]){var t=st[st.length-1];T.s(3,q(ps[ch],'prec_in_str('+ch+')')+' ≤ '+q(pk[t],'prec_in_stack('+t+')')+': pop '+t+' to the output.');out+=' '+st.pop()}
    T.s(3,st.length?q(ps[ch],'prec_in_str('+ch+')')+' > '+q(pk[st[st.length-1]],'prec_in_stack('+st[st.length-1]+')')+': stop popping.':'The stack is empty: nothing to pop.');
    st.push(ch);T.s(4,'Push '+q(ch,'ch')+'.')}
   else{out+=ch;T.s(5,q(ch,'ch')+' is an operand: straight to the output.')}}
  i=-1;while(st.length){var t2=st.pop();out+=' '+t2;T.s(6,'End of input: pop '+q(t2,'ch')+' to the output.')}
  T.s(6,'Postfix: '+q(out,'out')+'.')}}
]});

/* ---------- polynomial ---------- */
function terms(s){var t=String(s).split(/[,;]+/).map(function(x){return D.nums(x)}).filter(function(x){return x.length});if(!t.length)E('Give terms as "coeff expo, coeff expo, …".');
 t.forEach(function(x){if(x.length!==2)E('Each term is two numbers: coeff expo.')});if(t.length>8)E('Keep it to 8 terms.');return t}
function tn(c,e){return {term:{coeff:c,expo:e},next:null}}
function tl(n){return n.term.coeff+'x^'+n.term.expo}
function pins(p,c,e,T,show){var temp=tn(c,e),prev,cur;if(show)T.view=function(){return [D.list({head:p.head,lab:'p->head',f:tl,ptrs:{prev:prev,cur:cur,temp:temp},cls:[[temp,'h2'],[cur,'hi']]})]};
 if(show)T.s(1,'Make '+q(tl(temp),'temp->term')+'.');
 if(!p.head){p.head=temp;if(show)T.s(2,'Empty polynomial: '+q(tl(temp),'p->head')+'.');return}
 prev=null;cur=p.head;if(show)T.s(3,'Start '+q(null,'prev')+', '+q(tl(cur),'cur')+'.');
 while(cur&&cur.term.expo-temp.term.expo>0){prev=cur;cur=cur.next;if(show)T.s(3,'compare_exponents > 0 (cur has the higher power): move on, '+q(prev?tl(prev):null,'prev')+', '+q(cur?tl(cur):null,'cur')+'.')}
 if(show)T.s(3,cur?q(cur.term.expo,'cur->term.expo')+' is not above '+q(e,'temp->term.expo')+': stop.':'Reached the end.');
 if(!prev){p.head=temp;if(show)T.s(4,'prev is NULL: highest power so far, '+q(tl(temp),'p->head')+'.')}else{prev.next=temp;if(show)T.s(4,q(tl(temp),'prev->next')+' = temp.')}
 temp.next=cur;if(show)T.s(5,q(cur?tl(cur):null,'temp->next')+' = cur.')}
function pbuild(t){var p={head:null};t.forEach(function(x){pins(p,x[0],x[1],null,false)});return p}
D.def('poly',{procs:[
 {label:'Construct',card:'poly-ins',in:[['terms (coeff expo, …)','5 2, 4 6, 3 0, 2 4',24],['insert','1 8',6]],run:function(v,T){
  var p=pbuild(terms(v[0])),t=D.nums(v[1]);if(t.length!==2)E('The term to insert is: coeff expo.');T.vars=function(){return [['coeff',t[0]],['expo',t[1]]]};pins(p,t[0],t[1],T,true)}},
 {label:'Evaluate',card:'poly-eval',in:[['terms (coeff expo, …)','1 8, 4 6, 2 4, 5 2, 3 0',24],['x','2',3]],run:function(v,T){
  var p=pbuild(terms(v[0])),x=one(v[1],'x'),res=0,cur;T.view=function(){return [D.list({head:p.head,lab:'p->head',f:tl,ptrs:{cur:cur},cls:[[cur,'hi']]})]};T.vars=function(){return [['x',x],['res',res]]};
  T.s(1,q(0,'res')+'.');for(cur=p.head;cur;cur=cur.next){var vv=cur.term.coeff*Math.pow(x,cur.term.expo);res+=vv;T.s(2,'val('+tl(cur)+', '+x+') = '+cur.term.coeff+' · '+x+'^'+cur.term.expo+' = '+q(vv,'val')+'; '+q(res,'res')+'.')}
  T.s(3,'Return '+q(res,'res')+'.')}},
 {label:'Copy',card:'poly-copy',in:[['terms (coeff expo, …)','4 6, 2 4, 3 0',24]],run:function(v,T){
  var p=pbuild(terms(v[0])),pn={head:null},cur,cur_new,temp;
  T.view=function(){return [D.list({rows:[{lab:'p->head',h:p.head},{lab:'p_new->head',h:pn.head}],f:tl,ptrs:{cur:cur,cur_new:cur_new,temp:temp},cls:[[cur,'hi'],[temp,'h2']]})]};
  cur=p.head;cur_new=null;T.s(1,q(tl(cur),'cur')+' on the source, '+q(null,'cur_new')+'.');
  pn.head=cur_new=tn(cur.term.coeff,cur.term.expo);T.s(2,'First node: '+q(tl(cur_new),'p_new->head')+' = cur_new = create_node(…).');cur=cur.next;T.s(2,q(cur?tl(cur):null,'cur')+' = cur->next.');
  while(cur){temp=tn(cur.term.coeff,cur.term.expo);T.s(3,'temp = create_node('+tl(cur)+').');cur_new.next=temp;cur_new=temp;temp=undefined;T.s(4,'Append: cur_new->next = temp, '+q(tl(cur_new),'cur_new')+' = temp.');cur=cur.next;T.s(4,q(cur?tl(cur):null,'cur')+'.')}}},
 {label:'Differentiate',card:'poly-diff',in:[['terms (coeff expo, …)','4 6, 2 4, 3 0',24]],run:function(v,T){
  var p=pbuild(terms(v[0])),pn={head:null},cur,cur_new,temp;
  T.view=function(){return [D.list({rows:[{lab:'p->head',h:p.head},{lab:'p_new->head',h:pn.head}],f:tl,ptrs:{cur:cur,cur_new:cur_new,temp:temp},cls:[[cur,'hi'],[temp,'h2']]})]};
  cur=p.head;T.s(1,q(tl(cur),'cur')+', '+q(null,'cur_new')+'.');
  pn.head=cur_new=tn(cur.term.coeff*cur.term.expo,cur.term.expo-1);T.s(2,'d/dx '+tl(cur)+' = '+q(tl(cur_new),'p_new->head')+' (coeff·expo, expo − 1).');cur=cur.next;
  while(cur){temp=tn(cur.term.coeff*cur.term.expo,cur.term.expo-1);cur_new.next=temp;cur_new=temp;temp=undefined;T.s(3,'d/dx '+tl(cur)+' = '+q(tl(cur_new),'cur_new')+', appended.'+(cur.term.expo===0?' (A constant gives 0x^-1: the course code keeps it.)':''));cur=cur.next}}}
]});

/* ---------- skiplist search ---------- */
D.def('skip',{procs:[{label:'Search',card:'skip',in:[['level 0','10 20 30 40 50 60 70 80 90 100',30],['level 1','10 20 40 50 70 100',22],['level 2','10 40 70 100',16],['search','90',4]],run:function(v,T){
 var L0=nums(v[1-1],2,14).sort(num),L=[L0,nums(v[1]).sort(num),nums(v[2]).sort(num)],x=one(v[3],'search'),lev=2,pos=0;
 L.forEach(function(l,i){l.forEach(function(y){if(L0.indexOf(y)<0)E('Level '+i+' has '+y+', which is not on level 0.')});if(l[0]!==L0[0])E('Every level starts with the first key, '+L0[0]+'.')});
 var cw=Math.max(28,String(L0[L0.length-1]).length*7.3+10);
 T.view=function(){return [2,1,0].map(function(l){var a=L0.map(function(y){return L[l].indexOf(y)>=0?y:''}),c={},dm={};L0.forEach(function(y,i){if(L[l].indexOf(y)<0)dm[i]=1});
   var i=L0.indexOf(pos);if(l===lev)c[i]='hi';return D.arr({name:'level '+l,a:a,idx:false,cls:c,dim:dm,ptrs:l===lev?{cur:i}:{},cw:cw})})};
 pos=L0[0];T.s(1,'Start at '+q(pos,'cur')+' on the top level, '+q(2,'level')+'.');
 for(;;){var l=L[lev],j=l.indexOf(pos),nx=l[j+1];
  if(nx!=null&&nx<=x){pos=nx;T.s(2,'Next on level '+lev+' is '+q(nx,'next')+' ≤ '+q(x,'search')+': move right.');continue}
  if(lev===0)break;T.s(3,(nx==null?'No next node':'Next is '+q(nx,'next')+' > '+q(x,'search'))+': drop from level '+lev+' to '+(lev-1)+' at '+q(pos,'cur')+'.');lev--}
 T.s(4,pos===x?'Level 0 reached at '+q(pos,'cur')+': **found**.':'Level 0: the next key is past '+x+', so '+q(x,'search')+' is **not** in the list.')}}]});

/* ---------- circular list ---------- */
function cbuild(a){var p={head:null};a.forEach(function(x){var t={key:x,next:null};if(!p.head){t.next=t;p.head=t}else{t.next=p.head.next;p.head.next=t}});return p}
D.def('cll',{procs:[
 {label:'Insert after head',card:'cll-ins',in:[['insert in turn','10 20 30',16],['then insert','40',4]],run:function(v,T){
  var p=cbuild(nums(v[0],0,10)),key=one(v[1],'key'),temp;T.view=function(){return [D.list({head:p.head,lab:'p->head',ptrs:{temp:temp},cls:[[temp,'h2']]})]};
  T.s(1,'The circle so far (built by the same insert): '+(keys(p.head,1).join(' → ')||'empty')+'.');
  temp={key:key,next:null};T.s(1,'temp = create_node('+q(key,'key')+').');
  if(!p.head){temp.next=temp;T.s(2,'Empty: '+q(key,'temp->next')+' = temp, it points to itself.');p.head=temp;temp=undefined;T.s(2,q(key,'p->head')+' = temp.');return}
  temp.next=p.head.next;T.s(3,q(temp.next.key,'temp->next')+' = p->head->next.');p.head.next=temp;T.s(4,q(key,'p->head->next')+' = temp. head never moves.');temp=undefined;T.s(4,'Display order now: '+keys(p.head,1).join(' ')+'.')}},
 {label:'Display (do-while)',card:'cll-disp',in:[['insert in turn','10 20 30',16]],run:function(v,T){
  var p=cbuild(nums(v[0],0,10)),temp,start;T.view=function(){return [D.list({head:p.head,lab:'p->head',ptrs:{start:start,temp:temp},cls:[[temp,'hi']]})]};
  start=p.head;if(!start){T.s(1,'p->head is NULL: "List is empty".');return}T.s(1,q(start.key,'start')+' = p->head: not empty.');
  temp=start;T.s(2,q(temp.key,'temp')+' = start.');
  do{T.p(temp.key+' ');var c=temp.key;temp=temp.next;T.s(3,'Print '+q(c,'temp->key')+', '+q(temp.key,'temp')+' = temp->next. '+(temp===start?'Back at start: stop.':'Not start yet: go on.'))}while(temp!==start)}},
 {label:'Free',card:'cll-free',in:[['insert in turn','10 20 30',16]],run:function(v,T){
  var p=cbuild(nums(v[0],1,10)),cur,temp;T.view=function(){return [D.list({head:p.head,lab:'p->head',ptrs:{cur:cur,temp:temp},cls:[[cur,'hi']]})]};
  T.s(1,'Not empty.');cur=p.head.next;T.s(2,q(cur.key,'cur')+' = p->head->next.');p.head.next=null;T.s(2,'Break the circle: '+q(null,'p->head->next')+'.');
  while(cur){temp=cur.next;cur.freed=1;T.s(3,'Save '+q(k(temp),'temp')+', free(cur) ('+cur.key+').');cur=temp}
  p.head=null;temp=undefined;T.s(4,q(null,'p->head')+'.')}},
 {label:'Josephus',card:'josephus',in:[['n','7',3],['k','3',3]],run:function(v,T){
  var n=one(v[0],'n'),K=one(v[1],'k');if(n<1||n>12)E('n between 1 and 12.');if(K<1||K>20)E('k between 1 and 20.');
  var ps=[],i,out=[];for(i=1;i<=n;i++)ps.push({key:i,next:null});ps.forEach(function(x,j){x.next=ps[(j+1)%n]});
  var cur=ps[0],prev=ps[n-1],first=function(){for(var j=0;j<n;j++)if(!ps[j].freed)return ps[j]};
  T.view=function(){return [D.list({rows:[{lab:'circle',h:first()}],ptrs:{prev:prev,cur:cur},cls:[[cur,'hi']]}),D.kv([['eliminated',out.join(', ')||'none yet']])]};
  T.s(1,'People 1 … '+n+' in a circle; counting starts at '+q(1,'cur')+'.');
  while(cur.next!==cur){for(i=1;i<K;i++){prev=cur;cur=cur.next;T.s(2,'Count '+i+' → skip; move to '+q(cur.key,'cur')+'.')}
   T.s(2,'Count '+K+': '+q(cur.key,'cur')+' is the k-th person.');
   var gone=cur.key;prev.next=cur.next;cur.freed=1;out.push(gone);cur=prev.next;T.s(3,'Eliminate '+gone+': '+q(prev.key,'prev')+'->next = '+cur.key+'. Counting restarts at '+q(cur.key,'cur')+'.');T.s(4,(n-out.length)+' left: repeat.')}
  T.s(5,'Only '+q(cur.key,'survivor')+' is left: the answer.')}}
]});

/* ---------- doubly linked list ---------- */
function dbuild(a){var p={head:null,tail:null};a.forEach(function(x){var t={key:x,prev:p.tail,next:null};if(!p.head)p.head=t;else p.tail.next=t;p.tail=t});return p}
function dv(p,ptrs){var o={'p->tail':p.tail};for(var x in ptrs)o[x]=ptrs[x];return [D.list({head:p.head,lab:'p->head',dbl:true,ptrs:o,cls:[[ptrs.temp,'h2'],[ptrs.cur,'hi']]})]}
D.def('dll',{procs:[
 {label:'Insert at beginning',card:'dll-ib',in:[['list','20 30',16],['key','10',4]],run:function(v,T){var p=dbuild(nums(v[0],0,8)),key=one(v[1],'key'),temp;T.view=function(){return dv(p,{temp:temp})};
  temp={key:key,prev:null,next:null};temp.next=p.head;T.s(1,'temp = create_node('+key+'); '+q(k(p.head),'temp->next')+' = p->head, '+q(null,'temp->prev')+'.');
  if(!p.head){p.tail=temp;T.s(2,'Empty list: '+q(key,'p->tail')+' = temp too.')}else{p.head.prev=temp;T.s(2,q(key,'p->head->prev')+' = temp: the old head points back.')}
  p.head=temp;temp=undefined;T.s(3,q(key,'p->head')+' = temp.')}},
 {label:'Insert at end',card:'dll-ie',in:[['list','10 20',16],['key','30',4]],run:function(v,T){var p=dbuild(nums(v[0],0,8)),key=one(v[1],'key'),temp;T.view=function(){return dv(p,{temp:temp})};
  temp={key:key,prev:p.tail,next:null};T.s(1,'temp = create_node('+key+'); '+q(null,'temp->next')+', '+q(k(p.tail),'temp->prev')+' = p->tail.');
  if(!p.tail){p.head=temp;T.s(2,'Empty list: '+q(key,'p->head')+' = temp too.')}else{p.tail.next=temp;T.s(2,q(key,'p->tail->next')+' = temp.')}
  p.tail=temp;temp=undefined;T.s(3,q(key,'p->tail')+' = temp.')}},
 {label:'Insert after',card:'dll-ia',in:[['list','10 20 40',16],['key1','20',4],['key2','30',4]],run:function(v,T){var p=dbuild(nums(v[0],0,8)),k1=one(v[1],'key1'),k2=one(v[2],'key2'),cur,temp;
  T.view=function(){return dv(p,{cur:cur,temp:temp})};T.vars=function(){return [['key1',k1],['key2',k2]]};
  cur=p.head;T.s(1,q(k(cur),'cur')+' = p->head.');while(cur&&cur.key!==k1){cur=cur.next;T.s(1,'Not '+k1+': '+q(k(cur),'cur')+' = cur->next.')}
  if(!cur){T.s(2,q(null,'cur')+': key1 not found, "Key not found".');return}T.s(1,q(cur.key,'cur->key')+' = '+q(k1,'key1')+': found.');
  temp={key:k2,prev:null,next:null};temp.next=cur.next;temp.prev=cur;T.s(3,'temp = create_node('+k2+'); '+q(k(temp.next),'temp->next')+' = cur->next, '+q(cur.key,'temp->prev')+' = cur.');
  if(!cur.next){p.tail=temp;T.s(4,'cur was the last node: '+q(k2,'p->tail')+' = temp.')}else{cur.next.prev=temp;T.s(4,q(k2,'cur->next->prev')+' = temp.')}
  cur.next=temp;T.s(5,'Last: '+q(k2,'cur->next')+' = temp.');cur=temp=undefined;T.s(5,'Forward: '+keys(p.head).join(' ⇄ ')+'.')}},
 {label:'Delete beginning',card:'dll-db',in:[['list','10 20 30',16]],run:function(v,T){var p=dbuild(nums(v[0],0,8)),temp;T.view=function(){return dv(p,{temp:temp})};
  temp=p.head;if(!temp){T.s(1,q(null,'p->head')+': "List is empty".');return}T.s(1,q(temp.key,'temp')+' = p->head.');
  p.head=temp.next;T.s(2,q(k(p.head),'p->head')+' = temp->next.');
  if(!p.head){p.tail=null;T.s(3,'The list is now empty: '+q(null,'p->tail')+' too.')}else{p.head.prev=null;T.s(3,q(null,'p->head->prev')+'.')}
  temp.freed=1;T.s(4,'free(temp).');temp=undefined;T.s(4,'Done.')}},
 {label:'Delete end',card:'dll-de',in:[['list','10 20 30',16]],run:function(v,T){var p=dbuild(nums(v[0],0,8)),temp;T.view=function(){return dv(p,{temp:temp})};
  temp=p.tail;if(!temp){T.s(1,q(null,'p->tail')+': "List is empty".');return}T.s(1,q(temp.key,'temp')+' = p->tail.');
  p.tail=temp.prev;T.s(2,q(k(p.tail),'p->tail')+' = temp->prev.');
  if(!p.tail){p.head=null;T.s(3,'Now empty: '+q(null,'p->head')+' too.')}else{p.tail.next=null;T.s(3,q(null,'p->tail->next')+'.')}
  temp.freed=1;T.s(4,'free(temp).');temp=undefined;T.s(4,'Done.')}},
 {label:'Delete value',card:'dll-dv',in:[['list','10 20 30',16],['key','20',4]],run:function(v,T){var p=dbuild(nums(v[0],0,8)),key=one(v[1],'key'),temp;T.view=function(){return dv(p,{temp:temp})};
  temp=p.head;T.s(1,q(k(temp),'temp')+' = p->head.');while(temp&&temp.key!==key){temp=temp.next;T.s(1,q(k(temp),'temp')+' = temp->next.')}
  if(!temp){T.s(1,'Not found: "Value not found".');return}
  if(temp.prev){temp.prev.next=temp.next;T.s(2,'Left neighbour exists: '+q(k(temp.next),'temp->prev->next')+' = temp->next.')}else{p.head=temp.next;T.s(2,'No left neighbour (first node): '+q(k(temp.next),'p->head')+' = temp->next.')}
  if(temp.next){temp.next.prev=temp.prev;T.s(3,'Right neighbour exists: '+q(k(temp.prev),'temp->next->prev')+' = temp->prev.')}else{p.tail=temp.prev;T.s(3,'No right neighbour (last node): '+q(k(temp.prev),'p->tail')+' = temp->prev.')}
  temp.freed=1;T.s(4,'free(temp).');temp=undefined;T.s(4,'Forward: '+(keys(p.head).join(' ⇄ ')||'empty')+'.')}},
 {label:'Display both ways',card:'dll-disp',in:[['list','10 20 30',16]],run:function(v,T){var p=dbuild(nums(v[0],0,8)),temp;T.view=function(){return dv(p,{temp:temp})};
  for(temp=p.head;temp;temp=temp.next){T.p(temp.key+' ');T.s(1,'Forward: print '+q(temp.key,'temp->key')+', then temp->next.')}
  T.p('| ');for(temp=p.tail;temp;temp=temp.prev){T.p(temp.key+' ');T.s(2,'Backward from the tail: print '+q(temp.key,'temp->key')+', then temp->prev.')}temp=undefined;T.s(2,'Both walks end at NULL.')}}
]});

/* ---------- queue on a list ---------- */
D.def('ql',{procs:[{label:'Enqueue / dequeue',card:'ql-enq',in:[['operations','enqueue 10, enqueue 20, enqueue 30, dequeue, dequeue, dequeue, enqueue 40',40]],run:function(v,T){
 var o=ops(v[0],['enqueue','dequeue']),p={front:null,rear:null},temp;
 T.view=function(){return [D.list({head:p.front,lab:'p->front',ptrs:{'p->rear':p.rear,temp:temp},cls:[[temp,'h2']]})]};
 T.s('ql-enq:1','Empty queue: front = rear = NULL.');
 o.forEach(function(x){if(x[0]==='enqueue'){var key=+x[1];if(isNaN(key))E('enqueue needs a number.');T.s('ql-enq:1','enqueue('+key+'): not full.');
   temp={key:key,next:null};T.s('ql-enq:2','temp = malloc, '+q(key,'temp->key')+', '+q(null,'temp->next')+'.');
   if(!p.rear){p.front=temp;T.s('ql-enq:3',q(null,'p->rear')+': empty, so '+q(key,'p->front')+' = temp too.')}else{p.rear.next=temp;T.s('ql-enq:3',q(key,'p->rear->next')+' = temp.')}
   p.rear=temp;temp=undefined;T.s('ql-enq:4',q(key,'p->rear')+' = temp.')}
  else{if(!p.front){T.s('ql-deq:1','dequeue(): empty, "queue empty; cannot pop".');return}
   temp=p.front;var key2=temp.key;T.s('ql-deq:2','dequeue(): temp = p->front, '+q(key2,'key')+'.');p.front=temp.next;T.s('ql-deq:3',q(k(p.front),'p->front')+' = temp->next.');
   if(!p.front){p.rear=null;T.s('ql-deq:4','front is NULL: '+q(null,'p->rear')+' too, or it would dangle.')}
   temp.freed=1;T.s('ql-deq:5','free(temp), return '+q(key2,'key')+'.');temp=undefined}})}}]});

/* ---------- circular array queue ---------- */
D.def('cq',{procs:[{label:'enque / deque',card:'cq-enq',in:[['MAXSIZE','5',3],['operations','enque 1, enque 2, enque 3, enque 4, enque 5, deque, deque, enque 6, enque 7, deque',44]],run:function(v,T){
 var M=one(v[0],'MAXSIZE');if(M<2||M>10)E('MAXSIZE between 2 and 10.');var o=ops(v[1],['enque','deque']),key=[],front=0,rear=0;
 T.view=function(){var a=[],dm={},c={},i;for(i=0;i<M;i++){a.push(key[i]==null?'':key[i]);dm[i]=1}for(i=(front+1)%M;front!==rear;i=(i+1)%M){delete dm[i];c[i]='hi';if(i===rear)break}
  var pt=front===rear?{'front = rear':front}:{front:front,rear:rear};
  return [D.arr({name:'key',a:a,ptrs:pt,cls:c,dim:dm})]};
 T.vars=function(){return [['front',front],['rear',rear]]};
 T.s('cq-enq:1','init: '+q(0,'front')+' = '+q(0,'rear')+': empty. Capacity is MAXSIZE − 1 = '+(M-1)+'.');
 o.forEach(function(x){if(x[0]==='enque'){var key1=+x[1];if(isNaN(key1))E('enque needs a number.');var old=rear;rear=(rear+1)%M;T.s('cq-enq:1','enque('+key1+'): '+q(rear,'rear')+' = ('+old+' + 1) % '+M+'.');
   if(rear!==front){key[rear]=key1;T.s('cq-enq:2','rear ≠ front: not full, '+q(key1,'key[rear]')+'.')}
   else{rear=(rear-1+M)%M;T.s('cq-enq:3','rear landed on '+q(front,'front')+': full. Undo: '+q(rear,'rear')+' = (rear − 1 + '+M+') % '+M+'.')}}
  else{if(front===rear){T.s('cq-deq:1','deque(): front == rear: empty.');return}var old2=front;front=(front+1)%M;T.s('cq-deq:2','deque(): '+q(front,'front')+' = ('+old2+' + 1) % '+M+'.');T.s('cq-deq:3','Return '+q(key[front],'key[front]')+'.')}})}}]});

/* ---------- priority queue, four containers ---------- */
function jobs(s){var a=nums(s,1,8);return a.map(function(x,i){return {job_no:i+1,priority:x}})}
function jl(j){return 'J'+j.job_no+'·'+j.priority}
function pqRun(kind){return function(v,T){var J=jobs(v[0]),nd=one(v[1],'dequeues'),out=[];if(nd<0||nd>J.length)E('dequeues between 0 and the number of jobs.');
 var card={ul:'pq-ul',ol:'pq-ol',ua:'pq-ua',oa:'pq-oa'}[kind];T.vars=function(){return [['dequeued',out.join(' ')||'none']]};
 if(kind==='ul'||kind==='ol'){var p={front:null,rear:null},temp,prev,cur,mp,mc,mpr;
  T.view=function(){return [D.list({head:p.front,lab:'p->front',f:function(n){return jl(n.job)},ptrs:{'p->rear':p.rear,temp:temp,prev:prev,cur:cur,max_prev:mp,max_cur:mc},cls:[[temp,'h2'],[mc,'am'],[cur,'hi']]})]};
  J.forEach(function(j){temp={job:j,next:null};
   if(kind==='ul'){if(!p.rear)p.front=temp;else p.rear.next=temp;p.rear=temp;T.s(card+':1','enque '+q(jl(j),'job')+': append at rear.');temp=undefined;return}
   if(!p.rear){p.front=p.rear=temp;T.s(card+':1','enque '+q(jl(j),'job')+': empty, front = rear = temp.');temp=undefined;return}
   prev=null;cur=p.front;T.s(card+':2','enque '+q(jl(j),'job')+': walk from the front.');
   while(cur&&cur.job.priority>=j.priority){prev=cur;cur=cur.next;T.s(card+':2',q(prev.job.priority,'priority')+' ≥ '+q(j.priority,'new')+': move past it.')}
   if(!prev){p.front=temp;T.s(card+':3','Highest so far: '+q(jl(j),'p->front')+'.')}else{prev.next=temp;if(!cur)p.rear=temp;T.s(card+':3',q(jl(j),'prev->next')+' = temp'+(cur?'':', and it is the last node: p->rear = temp')+'.')}
   temp.next=cur;T.s(card+':4',q(cur?jl(cur.job):null,'temp->next')+' = cur.');temp=prev=cur=undefined});
  for(var d=0;d<nd;d++){if(kind==='ol'){temp=p.front;p.front=temp.next;if(!p.front)p.rear=null;temp.freed=1;out.push('J'+temp.job.job_no);T.s(card+':5','deque: the front is the highest, '+q(jl(temp.job),'job')+'.');temp=undefined;continue}
   prev=null;cur=p.front;mp=null;mc=cur;mpr=cur.job.priority;T.s(card+':2','deque: start with '+q(jl(mc.job),'max_cur')+', '+q(mpr,'max_priority')+'.');
   while(cur){if(cur.job.priority>mpr){mpr=cur.job.priority;mp=prev;mc=cur;T.s(card+':3',q(cur.job.priority,'priority')+' > max: new best '+q(jl(mc.job),'max_cur')+'.')}else T.s(card+':3',q(jl(cur.job),'cur')+': not strictly greater, keep '+q(jl(mc.job),'max_cur')+'.');prev=cur;cur=cur.next}
   cur=prev=undefined;T.s(card+':4','Copy out '+q(jl(mc.job),'job')+'.');
   if(!mp){p.front=mc.next;if(!p.front)p.rear=null;T.s(card+':5','It was the front: '+q(p.front?jl(p.front.job):null,'p->front')+' = max_cur->next.')}else{mp.next=mc.next;if(!mc.next)p.rear=mp;T.s(card+':5',q(mc.next?jl(mc.next.job):null,'max_prev->next')+' = max_cur->next'+(mc.next?'':'; it was last, rear = max_prev')+'.')}
   mc.freed=1;out.push('J'+mc.job.job_no);T.s(card+':6','free, return '+q(jl(mc.job),'job')+'.');mc=mp=undefined}}
 else{var a=[],n=0,i,mpos,hl={};
  T.view=function(){var c={},dm={};for(var x in hl)c[x]=hl[x];for(var y=n;y<J.length;y++)dm[y]=1;return [D.arr({name:'key',a:a.map(function(j,y){return j&&y<n?jl(j):''}).concat(n===0&&!a.length?['']:[]),ptrs:i!=null?{i:i,n:n}:{n:n},cls:c,dim:dm})]};
  J.forEach(function(j){hl={};if(kind==='ua'){a[n++]=j;hl[n-1]='h2';T.s(card+':1','enque '+q(jl(j),'job')+': key[n++].');return}
   i=n-1;T.s(card+':1','enque '+q(jl(j),'job')+': '+q(i,'i')+' = n − 1.');
   while(i>=0&&a[i].priority>=j.priority){a[i+1]=a[i];hl={};hl[i+1]='am';T.s(card+':2',q(a[i].priority,'key[i].priority')+' ≥ '+q(j.priority,'priority')+': shift key['+i+'] right.');i--}
   a[i+1]=j;n++;hl={};hl[i+1]='h2';T.s(card+':3','Drop it in at key['+(i+1)+'], ++n.');i=null});
  for(var d2=0;d2<nd;d2++){hl={};if(kind==='oa'){n--;out.push('J'+a[n].job_no);hl[n]='hi';T.s(card+':4','deque: return key[--n] = '+q(jl(a[n]),'job')+' (the highest sits at the end).');continue}
   mpos=0;hl={0:'hi'};T.s(card+':2','deque: '+q(0,'max_pos')+'.');for(i=1;i<n;i++){if(a[i].priority>a[mpos].priority)mpos=i;hl={};hl[mpos]='hi';T.s(card+':2','i = '+i+': '+(mpos===i?'greater, ':'not greater, ')+q(mpos,'max_pos')+'.')}
   var jb=a[mpos];T.s(card+':3','job = '+q(jl(jb),'key[max_pos]')+'.');for(i=mpos;i<n-1;i++)a[i]=a[i+1];n--;i=null;hl={};out.push('J'+jb.job_no);T.s(card+':4','Shift everything after it one place left, --n.')}}}}
D.def('pq',{procs:[
 {label:'Unordered list',card:'pq-ul',in:[['priorities (jobs 1, 2, … in arrival order)','2 5 1 5 3',14],['dequeues','3',3]],run:pqRun('ul')},
 {label:'Ordered list',card:'pq-ol',in:[['priorities (jobs 1, 2, … in arrival order)','2 5 1 5 3',14],['dequeues','3',3]],run:pqRun('ol')},
 {label:'Unordered array',card:'pq-ua',in:[['priorities (jobs 1, 2, … in arrival order)','2 5 1 5 3',14],['dequeues','3',3]],run:pqRun('ua')},
 {label:'Ordered array',card:'pq-oa',in:[['priorities (jobs 1, 2, … in arrival order)','2 5 1 5 3',14],['dequeues','3',3]],run:pqRun('oa')}
]});

/* ---------- deque and stack by composition ---------- */
function deq(v,T,stack){var o=ops(v[0],stack?['push','pop']:['add_in_begin','add_at_end','remove_in_begin','remove_at_end']),p={head:null,tail:null},temp,out=[];
 T.view=function(){return [D.list({head:p.head,lab:stack?'p->list.head':'p->head',dbl:true,ptrs:(function(){var o2={};o2[stack?'p->list.tail':'p->tail']=p.tail;o2.temp=temp;return o2})(),cls:[[temp,'h2']]})]};
 T.vars=function(){return [['returned',out.join(' ')||'none']]};
 o.forEach(function(x){var op=x[0],key=+x[1];if(stack){T.s('dq-stack:2',op+(op==='push'?'('+key+') → add_in_begin(&p->list, '+key+')':'() → remove_in_begin(&p->list)')+'.');op=op==='push'?'add_in_begin':'remove_in_begin'}
  if(op.indexOf('add')===0){if(isNaN(key))E(x[0]+' needs a number.');temp={key:key,prev:null,next:null};
   if(op==='add_in_begin'){temp.next=p.head;if(!p.head)p.tail=temp;else p.head.prev=temp;p.head=temp;T.s('dq-dll:1','add_in_begin('+key+'): link to the old head, '+q(key,'head')+' = temp.')}
   else{temp.prev=p.tail;if(!p.head)p.head=temp;else p.tail.next=temp;p.tail=temp;T.s('dq-dll:2','add_at_end('+key+'): link after the old tail, '+q(key,'tail')+' = temp.')}temp=undefined}
  else{var beg=op==='remove_in_begin',st=beg?3:5;if(!p.head){T.s('dq-dll:'+st,op+'(): empty, "cannot delete; list empty".');return}
   temp=beg?p.head:p.tail;var r=temp.key;T.s('dq-dll:'+st,op+'(): temp = '+(beg?'head':'tail')+', '+q(r,'res')+'.');
   if(p.head===p.tail){p.head=p.tail=null;T.s('dq-dll:'+(beg?4:5),'Single node: head = tail = NULL.')}else if(beg){p.head=p.head.next;p.head.prev=null;T.s('dq-dll:4',q(p.head.key,'head')+' = head->next, '+q(null,'head->prev')+'.')}else{p.tail=p.tail.prev;p.tail.next=null;T.s('dq-dll:5',q(p.tail.key,'tail')+' = tail->prev, '+q(null,'tail->next')+'.')}
   temp.freed=1;out.push(r);T.s('dq-dll:'+(beg?4:5),'free(temp), return '+q(r,'res')+'.');temp=undefined}})}
D.def('dq',{procs:[
 {label:'Deque operations',card:'dq-dll',in:[['operations','add_at_end 1, add_at_end 2, add_in_begin 0, remove_at_end, remove_in_begin, remove_at_end, remove_at_end',50]],run:function(v,T){deq(v,T,false)}},
 {label:'Stack by composition',card:'dq-stack',in:[['operations','push 10, push 20, push 30, pop, pop',40]],run:function(v,T){deq(v,T,true)}}
]});

/* ---------- round robin ---------- */
D.def('rr',{procs:[{label:'Schedule',card:'rr-proc',in:[['time to run per job','25 10 40',14],['time_slice','10',3]],run:function(v,T){
 var t=nums(v[0],1,6),sl=one(v[1],'time_slice');if(sl<1)E('time_slice must be positive.');var p={current:null},temp,done=[],turns=0;
 T.view=function(){var h=p.current;return [D.list({rows:[{lab:'p->current',h:h}],dbl:true,f:function(n){return 'J'+n.job.job_no+' '+n.job.time_so_far+'/'+n.job.time_to_run},ptrs:{temp:temp},cls:[[p.current,'hi'],[temp,'h2']]}),D.kv([['finished',done.join(' ')||'none']])]};
 T.vars=function(){return [['time_slice',sl]]};
 t.forEach(function(x,i){var j={job_no:i+1,time_to_run:x,time_so_far:0};temp={job:j,next:null,prev:null};T.s('rr-dllc:1','Add job '+(i+1)+' needing '+q(x,'time_to_run')+': temp = create_node(job).');
  if(!p.current){temp.next=temp.prev=temp;p.current=temp;T.s('rr-dllc:2','Empty: temp points to itself both ways, current = temp.')}
  else{temp.next=p.current;temp.prev=p.current.prev;temp.next.prev=temp;temp.prev.next=temp;T.s('rr-dllc:4','Just before current: the end of the round.')}temp=undefined});
 while(p.current&&turns++<60){var c=p.current,j=c.job;j.time_so_far+=sl;T.s('rr-job:1','process_job: J'+j.job_no+' gets a slice, '+q(j.time_so_far,'time_so_far')+'.');
  if(j.time_so_far>=j.time_to_run){j.time_so_far=j.time_to_run;T.s('rr-job:2',q(j.time_so_far,'time_so_far')+' ≥ '+q(j.time_to_run,'time_to_run')+': completed.');
   if(c===c.next)p.current=null;else{p.current=c.next;c.next.prev=c.prev;c.prev.next=c.next}c.freed=1;done.push('J'+j.job_no);T.s('rr-proc:3','delete_current: J'+j.job_no+' leaves; current is already the next job'+(p.current?' (J'+p.current.job.job_no+')':'')+'.')}
  else{p.current=c.next;T.s('rr-proc:4','Not done ('+j.time_so_far+' < '+j.time_to_run+'): '+q('J'+p.current.job.job_no,'current')+' = current->next.')}}
 T.s('rr-proc:5','All jobs finished in the order '+done.join(', ')+'.')}}]});

/* ---------- BST (shared with Unit 3: D.bstSims) ---------- */
function bins(root,key){var t={key:key,left:null,right:null};if(!root)return t;var c=root;for(;;){if(c.key>key){if(!c.left){c.left=t;break}c=c.left}else{if(!c.right){c.right=t;break}c=c.right}}return root}
function tbuild(a){var r=null;a.forEach(function(x){r=bins(r,x)});return r}
D.u.bins=bins;D.u.tbuild=tbuild;
D.bstSims=function(C){var P=[];
 P.push({label:'Insert',card:C.ins,in:[['tree (inserted in this order)','50 30 70 20 40 60',20],['key','45',4]],run:function(v,T){
  var p={root:tbuild(nums(v[0],0,14))},key=one(v[1],'key'),temp,root,path=[];
  T.view=function(){return [D.tree(p.root,{ptrs:{root:root,temp:temp},cls:function(n){return n===temp?'h2':n===root?'hi':path.indexOf(n)>=0?'pa':''}})]};
  temp={key:key,left:null,right:null};T.s(C.insS[0],'temp = new node '+q(key,'temp->key')+'; call insert_recursive('+q(k(p.root),'root')+', temp).');
  function rec(r){root=r;T.d=path.length;
   if(!r){T.s(C.insS[1],q(null,'root')+': empty spot. Return temp, so the caller links it in.');return temp}
   path.push(r);
   if(r.key>key){T.s(C.insS[2],q(r.key,'root->key')+' > '+q(key,'temp->key')+': go left.');r.left=rec(r.left);root=r;T.d=path.length-1;T.s(C.insS[4],'Back at '+q(r.key,'root')+': root->left = '+q(r.left.key,'returned')+'; return root.')}
   else{T.s(C.insS[3],q(r.key,'root->key')+' ≤ '+q(key,'temp->key')+': go right.');r.right=rec(r.right);root=r;T.d=path.length-1;T.s(C.insS[4],'Back at '+q(r.key,'root')+': root->right = '+q(r.right.key,'returned')+'; return root.')}
   path.pop();return r}
  p.root=rec(p.root);root=undefined;temp=undefined;T.d=0;T.s(C.insS[0],'p->root = '+q(p.root.key,'returned root')+'. The new key is a leaf.')}});
 P.push({label:'Inorder',card:C.ino,in:[['tree (inserted in this order)','50 30 70 20 40 60',20]],run:function(v,T){
  var p={root:tbuild(nums(v[0],0,14))},cur,done=[];
  T.view=function(){return [D.tree(p.root,{ptrs:{temp:cur},cls:function(n){return n===cur?'hi':done.indexOf(n)>=0?'pa':''}})]};
  function rec(t,d){T.d=d;cur=t;if(!t){T.s(C.inoS[0],q(null,'temp')+': return.');return}
   T.s(C.inoS[0],'At '+q(t.key,'temp')+': go left first.');rec(t.left,d+1);cur=t;T.d=d;T.p(t.key+' ');done.push(t);T.s(C.inoS[1],'Print '+q(t.key,'temp->key')+'.');
   T.s(C.inoS[2],'Now the right subtree of '+t.key+'.');rec(t.right,d+1)}
  rec(p.root,0);cur=undefined;T.d=0;T.s(C.inoS[2],'Done: the keys came out sorted.')}});
 P.push({label:'Count nodes and leaves',card:C.cnt,in:[['tree (inserted in this order)','50 30 70 20 40 60',20]],run:function(v,T){
  var p={root:tbuild(nums(v[0],0,14))},cur,res=new Map(),mode='n';
  T.view=function(){return [D.tree(p.root,{ptrs:{temp:cur},sub:function(n){return res.has(n)?res.get(n):null},cls:function(n){return n===cur?'hi':res.has(n)?'pa':''}})]};
  function nodes(t,d){T.d=d;cur=t;if(!t){T.s(C.cntS[0],q(null,'temp')+': 0.');return 0}T.s(C.cntS[1],'At '+q(t.key,'temp')+': 1 + nodes(left) + nodes(right).');
   var a=nodes(t.left,d+1),b=nodes(t.right,d+1);cur=t;T.d=d;res.set(t,1+a+b);T.s(C.cntS[1],'nodes('+t.key+') = 1 + '+a+' + '+b+' = '+q(1+a+b,'returned')+'.');return 1+a+b}
  function leaves(t,d){T.d=d;cur=t;if(!t){T.s(C.cntS[2],q(null,'temp')+': 0.');return 0}if(!t.left&&!t.right){res.set(t,1);T.s(C.cntS[2],q(t.key,'temp')+' has no children: a leaf, 1.');return 1}
   T.s(C.cntS[3],'At '+q(t.key,'temp')+': leaves(left) + leaves(right).');var a=leaves(t.left,d+1),b=leaves(t.right,d+1);cur=t;T.d=d;res.set(t,a+b);T.s(C.cntS[3],'leaves('+t.key+') = '+a+' + '+b+' = '+q(a+b,'returned')+'.');return a+b}
  var n=nodes(p.root,0);T.d=0;cur=undefined;T.s(C.cntS[1],'number_of_nodes = '+q(n,'n')+'. The grey numbers are each subtree\'s count.');res=new Map();var l=leaves(p.root,0);T.d=0;cur=undefined;T.s(C.cntS[3],'number_of_leaves = '+q(l,'leaves')+'.')}});
 P.push({label:'Deinit',card:C.del,in:[['tree (inserted in this order)','50 30 70 20',20]],run:function(v,T){
  var p={root:tbuild(nums(v[0],0,14))},cur;T.view=function(){return [D.tree(p.root,{ptrs:{root:cur},cls:function(n){return n===cur?'hi':''}})]};
  function rec(t,d){if(!t)return;T.d=d;cur=t;T.s(C.delS,'At '+q(t.key,'root')+': free both subtrees first.');rec(t.left,d+1);rec(t.right,d+1);cur=t;T.d=d;t.freed=1;T.s(C.delS,'Both children done: free('+t.key+').')}
  rec(p.root,0);cur=undefined;T.d=0;p.root=null;T.s(C.delS,q(null,'p->root')+'. Postorder: every child was freed before its parent.')}});
 return P};

})();
