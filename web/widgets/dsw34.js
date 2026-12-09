/* DSA Units 3–4 walkthroughs (engine: dsv.js; helpers D.u and D.bstSims from dsw12.js, loaded first).
   Each process mirrors the course code of its card (#op-<card>) step for step. */
(function(){
var D=DSV,k=D.k,E=D.err,U=D.u,q=U.q,nums=U.nums,one=U.one,num=U.num,tbuild=U.tbuild;
function words(s,lo){var w=String(s).split(/[\s,]+/).filter(function(x){return x});if(lo&&w.length<lo)E('Give at least '+lo+' word.');if(w.length>8)E('Keep it to 8 words.');w.forEach(function(x){if(x.length>10)E('Keep words to 10 letters.')});return w}
function L(v){return String.fromCharCode(65+v)}

/* ================= BST ================= */
var B=D.bstSims({ins:'bst-ins',insS:[1,2,3,4,5],ino:'bst-trav',inoS:[3,3,3],cnt:'bst-count',cntS:[1,2,3,4],del:'bst-deinit',delS:1});
function tv(root,ptrs,cls,o){o=o||{};o.ptrs=ptrs;o.cls=cls;return D.tree(root,o)}
function trav(order){return {label:order[0].toUpperCase()+order.slice(1)+'order',card:'bst-trav',in:[['tree (inserted in this order)','50 30 70 20 40 60 80',22]],run:function(v,T){
 var root=tbuild(nums(v[0],1,14)),cur,done=[],st={pre:2,'in':3,post:4}[order];
 T.view=function(){return [tv(root,{temp:cur},function(n){return n===cur?'hi':done.indexOf(n)>=0?'pa':''})]};
 function visit(t){T.p(t.key+' ');done.push(t);cur=t;T.s(st,'Print '+q(t.key,'temp->key')+'.')}
 function rec(t,d){T.d=d;cur=t;if(!t){T.s(1,q(null,'temp')+': return.');return}
  if(order==='pre'){T.s(st,'At '+q(t.key,'temp')+': print first.');visit(t);rec(t.left,d+1);rec(t.right,d+1)}
  else if(order==='in'){T.s(st,'At '+q(t.key,'temp')+': left subtree first.');rec(t.left,d+1);T.d=d;visit(t);rec(t.right,d+1)}
  else{T.s(st,'At '+q(t.key,'temp')+': both subtrees first.');rec(t.left,d+1);rec(t.right,d+1);T.d=d;visit(t)}}
 rec(root,0);T.d=0;cur=undefined;T.s(st,order==='in'?'Sorted, as inorder of a BST always is.':order==='pre'?'The root came first.':'The root came last.')}}}
D.def('bst',{procs:[B[0],trav('pre'),trav('in'),trav('post'),B[2],
 {label:'Search',card:'bst-search',in:[['tree (inserted in this order)','50 30 70 20 40 60 80',22],['key','60',4]],run:function(v,T){
  var root=tbuild(nums(v[0],0,14)),key=one(v[1],'key'),cur,path=[];T.view=function(){return [tv(root,{root:cur},function(n){return n===cur?'hi':path.indexOf(n)>=0?'pa':''})]};T.vars=function(){return [['key',key]]};
  (function rec(r){cur=r;T.d=path.length;if(!r){T.s(1,q(null,'root')+': not found, return NULL.');return}path.push(r);
   if(key===r.key){T.s(2,q(r.key,'root->key')+' = '+q(key,'key')+': found, return root.');return}
   if(key<r.key){T.s(3,q(key,'key')+' < '+q(r.key,'root->key')+': search the left subtree.');rec(r.left)}else{T.s(4,q(key,'key')+' > '+q(r.key,'root->key')+': search the right subtree.');rec(r.right)}})(root);T.d=0}},
 {label:'Delete',card:'bst-del',in:[['tree (inserted in this order)','50 30 70 20 40 60 80 65',24],['key','50',4]],run:function(v,T){
  var p={root:tbuild(nums(v[0],1,14))},key=one(v[1],'key'),cur,temp,path=[];
  T.view=function(){return [tv(p.root,{root:cur,temp:temp},function(n){return n===cur?'hi':n===temp?'h2':path.indexOf(n)>=0?'pa':''})]};
  function rec(r,kk,d){T.d=d;cur=r;if(!r){T.s(1,q(null,'root')+': '+kk+' is not in the tree.');return null}path.push(r);
   if(kk<r.key){T.s(2,q(kk,'key')+' < '+q(r.key,'root->key')+': delete from the left subtree.');r.left=rec(r.left,kk,d+1);cur=r;T.d=d;path.pop();T.s(7,'Back at '+q(r.key,'root')+': root->left = '+q(k(r.left),'returned')+', return root.');return r}
   if(kk>r.key){T.s(2,q(kk,'key')+' > '+q(r.key,'root->key')+': delete from the right subtree.');r.right=rec(r.right,kk,d+1);cur=r;T.d=d;path.pop();T.s(7,'Back at '+q(r.key,'root')+': root->right = '+q(k(r.right),'returned')+', return root.');return r}
   path.pop();
   if(!r.left&&!r.right){r.freed=1;T.s(3,'Found '+q(r.key,'root')+': a leaf. free it, return NULL.');return null}
   if(!r.left||!r.right){var c=r.left||r.right;temp=c;T.s(4,'Found '+q(r.key,'root')+' with only a '+(r.left?'left':'right')+' child: '+q(c.key,'temp')+' takes its place.');r.freed=1;temp=undefined;return c}
   T.s(5,'Found '+q(r.key,'root')+' with two children: find the inorder successor, the leftmost node of the right subtree.');
   temp=r.right;T.s(5,q(temp.key,'temp')+' = root->right.');while(temp.left){temp=temp.left;T.s(5,'Go left: '+q(temp.key,'temp')+'.')}
   var old=r.key;r.key=temp.key;T.s(6,'Copy it up: '+q(r.key,'root->key')+' (was '+old+'). Now delete '+temp.key+' from the right subtree.');var sk=temp.key;temp=undefined;
   path.push(r);r.right=rec(r.right,sk,d+1);cur=r;T.d=d;path.pop();T.s(7,'Back at '+q(r.key,'root')+': root->right relinked, return root.');return r}
  p.root=rec(p.root,key,0);T.d=0;cur=undefined;T.s(7,'p->root = '+q(k(p.root),'returned')+'. Inorder is still sorted.')}},
 {label:'Copy',card:'bst-copy',in:[['tree (inserted in this order)','50 30 70 20 40',22]],run:function(v,T){
  var src=tbuild(nums(v[0],1,12)),dst=null,cur,temp;
  T.view=function(){return [tv(src,{src:cur},function(n){return n===cur?'hi':''},{title:'source'}),tv(dst,{temp:temp},function(n){return n===temp?'h2':''},{title:'copy',empty:'dst->root = NULL so far'})]};
  function rec(s,d,attach){T.d=d;cur=s;if(!s){T.s(1,q(null,'src')+': return NULL.');return null}
   var t={key:s.key,left:null,right:null};if(!dst)dst=t;else attach(t);temp=t;T.s(2,'New node '+q(t.key,'temp->key')+' = src->key.');
   rec(s.left,d+1,function(x){t.left=x});cur=s;T.d=d;rec(s.right,d+1,function(x){t.right=x});cur=s;temp=t;T.d=d;T.s(3,'Both children of '+t.key+' copied: return temp.');return t}
  rec(src,0,null);T.d=0;cur=temp=undefined;T.s(4,'dst->root = the copy: same shape, same keys.')}},
 {label:'Same?',card:'bst-same',in:[['tree 1','50 30 70',16],['tree 2','50 70 30',16]],run:function(v,T){
  var r1=tbuild(nums(v[0],0,10)),r2=tbuild(nums(v[1],0,10)),a,b;
  T.view=function(){return [tv(r1,{root1:a},function(n){return n===a?'hi':''},{title:'tree 1'}),tv(r2,{root2:b},function(n){return n===b?'hi':''},{title:'tree 2'})]};
  function rec(x,y,d){a=x;b=y;T.d=d;if(!x&&!y){T.s(1,'Both NULL: same, 1.');return 1}if(!x||!y){T.s(2,'One NULL, the other not: different, 0.');return 0}
   if(x.key!==y.key){T.s(3,q(x.key,'root1->key')+' ≠ '+q(y.key,'root2->key')+': 0 (&& stops here).');return 0}
   T.s(3,'Keys equal ('+x.key+'): compare the left subtrees, then the right.');var r=rec(x.left,y.left,d+1)&&rec(x.right,y.right,d+1);a=x;b=y;T.d=d;return r}
  var r=rec(r1,r2,0);T.d=0;a=b=undefined;T.s(3,'are_same = '+q(r,'result')+'.')}},
 B[3]]});

/* ================= array BST ================= */
D.def('abst',{procs:[
 {label:'Insert',card:'abst-ins',in:[['tree (inserted in this order)','50 30 70 20',20],['key','40',4]],run:function(v,T){
  var a=nums(v[0],0,10),key=one(v[1],'key'),el=[],root=-1,count=0,cur,tmp;
  function ins(x){var t=count++;el[t]={key:x,left:-1,right:-1};if(root===-1){root=t;return}var c=root;for(;;){if(el[c].key>x){if(el[c].left===-1){el[c].left=t;break}c=el[c].left}else{if(el[c].right===-1){el[c].right=t;break}c=el[c].right}}}
  a.forEach(ins);
  function nodeOf(i){var m={};function mk(j){if(j===-1)return null;if(m[j])return m[j];var n={key:el[j].key,i:j};m[j]=n;n.left=mk(el[j].left);n.right=mk(el[j].right);return n}return mk(i)}
  T.view=function(){return [D.mat({title:'elem[ ]',rl:el.map(function(_,i){return String(i)}),cl:['key','left','right'],a:el.map(function(e){return [e.key,e.left,e.right]}),cls:function(i){return i===cur?'hi':i===tmp?'h2':''}}),
   D.tree(nodeOf(root),{sub:function(n){return n.i},cls:function(n){return n.i===cur?'hi':n.i===tmp?'h2':''}})]};
  T.vars=function(){return [['root',root],['count',count]].concat(cur!=null?[['root (in the call)',cur]]:[])};
  T.s(1,q(count,'count')+' < TSIZE: room.');tmp=count++;el[tmp]={key:key,left:-1,right:-1};T.s(2,q(tmp,'temp')+' = count++; elem['+tmp+'] = {'+key+', −1, −1}.');
  T.s(3,'p->root = ainsert_recursive(elem, '+q(root,'root')+', '+tmp+').');
  if(root===-1){root=tmp;T.s(4,q(-1,'root')+': attach here, root = '+tmp+'.');return}
  var c=root;for(;;){cur=c;var go=el[c].key>key?'left':'right';T.s(5,q(el[c].key,'elem[root].key')+(go==='left'?' > ':' ≤ ')+q(key,'key')+': go '+go+' ('+q(el[c][go],'elem[root].'+go)+').');
   if(el[c][go]===-1){el[c][go]=tmp;T.s(4,'That link is −1: the call returns '+q(tmp,'temp')+', so elem['+c+'].'+go+' = '+tmp+'.');break}c=el[c][go]}
  cur=undefined;T.s(5,'Every call returns its root back up; the node sits in row '+tmp+', linked by index.')}},
 {label:'Inorder',card:'abst-trav',in:[['tree (inserted in this order)','50 30 70 20 40',20]],run:function(v,T){
  var a=nums(v[0],1,10),el=[],root=-1,cur;a.forEach(function(x,t){el[t]={key:x,left:-1,right:-1};if(root===-1){root=t;return}var c=root;for(;;){if(el[c].key>x){if(el[c].left===-1){el[c].left=t;break}c=el[c].left}else{if(el[c].right===-1){el[c].right=t;break}c=el[c].right}}});
  T.view=function(){return [D.mat({title:'elem[ ]',rl:el.map(function(_,i){return String(i)}),cl:['key','left','right'],a:el.map(function(e){return [e.key,e.left,e.right]}),cls:function(i){return i===cur?'hi':''}})]};
  (function rec(t,d){T.d=d;cur=t;if(t===-1){T.s(1,q(-1,'temp')+': return.');return}T.s(2,'At index '+q(t,'temp')+': left first, '+q(el[t].left,'elem[temp].left')+'.');rec(el[t].left,d+1);cur=t;T.d=d;T.p(el[t].key+' ');T.s(2,'Print '+q(el[t].key,'elem[temp].key')+'; then '+q(el[t].right,'elem[temp].right')+'.');rec(el[t].right,d+1)})(root,0);T.d=0;cur=undefined;T.s(2,'Sorted, as for the pointer tree.')}}
]});

/* ================= threaded BST ================= */
function tins(root,key){var t={key:key,left:null,right:null,lthread:1,rthread:1};if(!root)return t;var par,c=root;
 for(;;){par=c;if(key<c.key){if(!c.lthread)c=c.left;else break}else{if(!c.rthread)c=c.right;else break}}
 if(key<par.key){t.left=par.left;t.right=par;par.left=t;par.lthread=0}else{t.right=par.right;t.left=par;par.right=t;par.rthread=0}return root}
function thv(root,ptrs,cls){return [D.tree(root,{thr:true,ptrs:ptrs,cls:cls}),D.note('Dashed blue arrows are threads (flag 1): left to the inorder predecessor, right to the successor.')]}
D.def('thr',{procs:[
 {label:'Insert',card:'thr-ins',in:[['tree (inserted in this order)','40 20 60 10',20],['key','30',4]],run:function(v,T){
  var root=null;nums(v[0],0,10).forEach(function(x){root=tins(root,x)});var key=one(v[1],'key'),temp,par,cur;
  T.view=function(){return thv(root,{parent:par,cur:cur,temp:temp},function(n){return n===temp?'h2':n===cur?'hi':''})};T.vars=function(){return [['key',key]]};
  temp={key:key,left:null,right:null,lthread:1,rthread:1};T.s(1,'temp = create_tnode('+key+'): both links NULL, both flags 1.');
  if(!root){root=temp;T.s(1,'Empty tree: temp is the root.');return}
  cur=root;for(;;){par=cur;var lt=key<cur.key;T.s(2,q(cur.key,'parent')+': '+q(key,'key')+(lt?' < ':' ≥ ')+cur.key+', need the '+(lt?'left':'right')+' link, '+((lt?cur.lthread:cur.rthread)?'a thread: stop here.':'a child: go down.'));
   if(lt?cur.lthread:cur.rthread)break;cur=lt?cur.left:cur.right}
  cur=undefined;
  if(key<par.key){temp.left=par.left;temp.right=par;T.s(3,'As left child: '+q(k(temp.left),'temp->left')+' = parent->left (the predecessor), '+q(par.key,'temp->right')+' = parent.');par.left=temp;par.lthread=0;T.s(4,q(key,'parent->left')+' = temp, '+q(0,'parent->lthread')+'.')}
  else{temp.right=par.right;temp.left=par;par.right=temp;par.rthread=0;T.s(5,'As right child: '+q(k(temp.right),'temp->right')+' = parent->right (the successor), '+q(par.key,'temp->left')+' = parent; '+q(key,'parent->right')+', '+q(0,'parent->rthread')+'.')}
  temp=par=undefined;T.s(5,'Threads are aimed; no NULL links except the two ends.')}},
 {label:'Inorder',card:'thr-ino',in:[['tree (inserted in this order)','40 20 60 10 30 50 70',20]],run:function(v,T){
  var root=null;nums(v[0],1,12).forEach(function(x){root=tins(root,x)});var temp,done=[];
  T.view=function(){return thv(root,{temp:temp},function(n){return n===temp?'hi':done.indexOf(n)>=0?'pa':''})};
  function lm(t){T.s(1,'leftmost: start at '+q(k(t),'temp')+'.');while(t&&!t.lthread){t=t.left;temp=t;T.s(1,'lthread is 0: go left to '+q(t.key,'temp')+'.')}return t}
  temp=root;temp=lm(root);T.s(2,'Start at the leftmost node, '+q(k(temp),'temp')+'.');
  while(temp){T.p(temp.key+' ');done.push(temp);T.s(3,'Print '+q(temp.key,'temp->key')+'.');
   if(temp.rthread){var a=temp.key;temp=temp.right;T.s(4,'rthread is 1: follow the thread from '+a+' to '+q(k(temp),'temp')+'.')}
   else{var b=temp.key;temp=temp.right;T.s(5,'rthread is 0: one step right from '+b+' to '+q(temp.key,'temp')+', then leftmost.');temp=lm(temp)}}
  T.s(6,q(null,'temp')+' (the last node\'s right thread): done, with no stack.')}}
]});

/* ================= expression tree ================= */
function etoks(s){var t=String(s).replace(/\s+/g,'').split('');if(!t.length)E('Type a postfix expression.');if(t.length>15)E('Keep it to 15 symbols.');return t}
function isop(c){return '+-*/'.indexOf(c)>=0}
function ebuild(t){var st=[];t.forEach(function(c){var n={key:c,left:null,right:null};if(isop(c)){if(st.length<2)E('Malformed postfix: '+c+' has too few operands.');n.right=st.pop();n.left=st.pop()}st.push(n)});if(st.length!==1)E('Malformed postfix: '+st.length+' trees left on the stack.');return st[0]}
D.def('expr',{procs:[
 {label:'Build from postfix',card:'expr-build',in:[['postfix (single-character operands)','a b + c d - *',22]],run:function(v,T){
  var t=etoks(v[0]),st=[],temp,i=-1;
  T.view=function(){var c={};if(i>=0&&i<t.length)c[i]='h2';return [D.arr({name:'s',a:t,ptrs:i>=0&&i<t.length?{ch:i}:{},cls:c}),D.arr({name:'stack',a:st.length?st.map(function(n){return n.key}):[''],ptrs:{top:st.length-1},dim:st.length?{}:{0:1}}),D.tree(null,{extra:st.concat(temp&&st.indexOf(temp)<0?[temp]:[]),ptrs:{temp:temp},cls:function(n){return n===temp?'h2':''},empty:'no nodes yet'})]};
  T.s(1,'An empty stack of node pointers.');
  for(i=0;i<t.length;i++){var c=t[i];temp={key:c,left:null,right:null};
   if(!isop(c)){st.push(temp);T.s(2,q(c,'ch')+' is an operand: push_operand makes a leaf and pushes it.')}
   else{if(st.length<2)E('Malformed postfix: '+c+' has too few operands.');T.s(3,q(c,'ch')+' is an operator: push_operator makes a node.');temp.right=st.pop();T.s(3,'First pop is the right child: '+q(temp.right.key,'temp->right')+'.');temp.left=st.pop();T.s(4,'Second pop is the left child: '+q(temp.left.key,'temp->left')+'.');st.push(temp);T.s(4,'Push the new subtree '+q(c,'temp')+'.')}
   temp=undefined}
  i=-1;if(st.length!==1)E('Malformed postfix: '+st.length+' trees left on the stack.');T.s(5,'One node left on the stack: the root, '+q(st[0].key,'root')+'.')}},
 {label:'Evaluate',card:'expr-eval',in:[['postfix (single digits)','3 4 + 2 *',22]],run:function(v,T){
  var t=etoks(v[0]);t.forEach(function(c){if(!isop(c)&&!/\d/.test(c))E('Use single digits to evaluate.')});var root=ebuild(t),cur,val=new Map();
  T.view=function(){return [D.tree(root,{ptrs:{root:cur},sub:function(n){return val.has(n)?'='+val.get(n):null},cls:function(n){return n===cur?'hi':val.has(n)?'pa':''}})]};
  T.s(1,'eval pops the one node: the root, '+q(root.key,'root')+'.');
  (function rec(n,d){T.d=d;cur=n;if(!n.left&&!n.right){val.set(n,+n.key);T.s(2,'Leaf '+q(n.key,'root->ch')+': return '+n.key+'.');return +n.key}
   T.s(3,'Operator '+q(n.key,'root->ch')+': evaluate the left subtree, then the right.');var l=rec(n.left,d+1),r=rec(n.right,d+1);cur=n;T.d=d;
   if(n.key==='/'&&r===0)E('Division by zero.');var x=n.key==='+'?l+r:n.key==='-'?l-r:n.key==='*'?l*r:Math.trunc(l/r);val.set(n,x);T.s(4,q(l,'left')+' '+n.key+' '+q(r,'right')+' = '+q(x,'returned')+'.');return x})(root,0);
  T.d=0;cur=undefined;T.s(4,'Value of the expression: '+q(val.get(root),'eval')+'.')}}
]});

/* ================= heap ================= */
function hview(a,n,o){o=o||{};var arr=[],c={},dm={};for(var i=1;i<=Math.max(n,o.len||0);i++){arr.push(a[i]==null?'':a[i]);if(i>n)dm[i-1]=1}
 Object.keys(o.cls||{}).forEach(function(x){c[x-1]=o.cls[x]});var pt={};Object.keys(o.ptrs||{}).forEach(function(x){if(o.ptrs[x]>=1)pt[x]=o.ptrs[x]-1});
 return [D.arr({name:'key',a:arr.length?arr:[''],base:1,ptrs:pt,cls:c,dim:dm}),D.heapTree(a,n,{ptrs:o.ptrs,cls:o.cls})]}
function heapify(a,n,pos,T,cmp,lab){cmp=cmp||function(x,y){return x>y};var i=pos,j=2*i,val=a[i],is=0,H='heapify:';
 T.st={i:i,j:j,val:val};T.s(H+1,'heapify from '+q(pos,'pos')+': hold '+q(val,'val')+', '+q(j,'j')+' (left child).');
 while(j<=n&&!is){if(j+1<=n&&cmp(a[j+1],a[j])){j++;T.st.j=j;T.s(H+2,'The right child '+q(a[j],'a[j+1]')+' wins over the left: '+q(j,'j')+'.')}else T.s(H+2,'Larger child: '+q(a[j],'a[j]')+' at '+q(j,'j')+'.');
  if(cmp(a[j],val)){a[i]=a[j];var oi=i;i=j;j=2*i;T.st.i=i;T.st.j=j;T.s(H+3,q(a[i],'a[j]')+(lab||' > ')+q(val,'val')+': it moves up into the hole at '+oi+'; '+q(i,'i')+', '+q(j,'j')+'.')}
  else{is=1;T.s(H+4,q(a[j],'a[j]')+' is not '+(lab?'better than':'bigger than')+' '+q(val,'val')+': is_heap = 1, stop.')}}
 a[i]=val;T.s(H+5,'Drop '+q(val,'val')+' into a['+i+'].')}
function heapArr(s){var a=nums(s,1,12);return [null].concat(a)}
D.def('heap',{procs:[
 {label:'Build (bottom-up)',card:'heap-build',in:[['array a[1..n]','20 10 40 30 15 25 35',22]],run:function(v,T){
  var a=heapArr(v[0]),n=a.length-1;T.st={};T.view=function(){var c={},p={};if(T.st.i)c[T.st.i]='hi';if(T.st.j<=n)p.j=T.st.j;if(T.st.i)p.i=T.st.i;return hview(a,n,{cls:c,ptrs:p})};T.vars=function(){return T.st.val!=null?[['val',T.st.val],['n',n]]:[['n',n]]};
  T.s(1,'Copy a[1..'+n+'] into p->key, '+q(n,'p->n')+'.');
  for(var i=Math.floor(n/2);i>=1;i--){T.st={i:i};T.s(2,'heapify the parent at '+q(i,'i')+' ('+a[i]+'). Positions after '+Math.floor(n/2)+' are leaves.');heapify(a,n,i,T)}
  T.st={};T.s(2,'Max-heap: '+a.slice(1).join(' ')+'.')}},
 {label:'Insert (sift up)',card:'heap-ins',in:[['heap built by inserting','40 30 35 10 15',22],['key','50',4]],run:function(v,T){
  var a=[null],n=0;nums(v[0],0,11).forEach(function(x){var p=++n;a[p]=x;while(p>1&&a[p]>a[p>>1]){var t=a[p];a[p]=a[p>>1];a[p>>1]=t;p>>=1}});
  var key=one(v[1],'key'),pos;T.view=function(){var c={};if(pos)c[pos]='hi';if(pos>1)c[pos>>1]='h2';return hview(a,n,{cls:c,ptrs:pos?{pos:pos}:{}})};
  pos=++n;a[pos]=key;T.s(1,'pos = ++n = '+q(pos,'pos')+'; key['+pos+'] = '+q(key,'key')+': the new last leaf.');
  while(pos>1&&a[pos]>a[pos>>1]){var pp=pos>>1;T.s(2,q(a[pos],'key[pos]')+' > '+q(a[pp],'key[pos/2]')+': swap with the parent.');var t=a[pos];a[pos]=a[pp];a[pp]=t;pos=pp;T.s(3,'Move up: '+q(pos,'pos')+'.')}
  T.s(2,pos===1?'Reached the root: stop.':q(a[pos],'key[pos]')+' ≤ '+q(a[pos>>1],'key[pos/2]')+': stop.')}},
 {label:'Delete max',card:'heap-del',in:[['heap built by inserting','40 30 35 10 15 25 20',22]],run:function(v,T){
  var a=[null],n=0;nums(v[0],1,12).forEach(function(x){var p=++n;a[p]=x;while(p>1&&a[p]>a[p>>1]){var t=a[p];a[p]=a[p>>1];a[p>>1]=t;p>>=1}});
  T.st={};T.view=function(){var c={},p={};if(T.st.i)c[T.st.i]='hi';if(T.st.i)p.i=T.st.i;if(T.st.j<=n)p.j=T.st.j;return hview(a,n,{cls:c,ptrs:p,len:a.length-1})};
  var res=a[1];T.s(1,'Save the max, '+q(res,'res')+' = key[1].');a[1]=a[n];a[n]=null;T.s(2,'Move the last leaf up: '+q(a[1],'key[1]')+' = key[n].');n--;
  heapify(a,n,1,T);T.st={};T.s(3,'Return '+q(res,'res')+'; the heap has '+n+' keys.')}},
 {label:'Heapsort',card:'heapsort',in:[['array a[1..n]','5 2 9 1 7 3',22]],run:function(v,T){
  var a=heapArr(v[0]),n=a.length-1,last=n;T.st={};
  T.view=function(){var c={},p={};for(var x=last+1;x<=n;x++)c[x]='pa';if(T.st.i)c[T.st.i]='hi';if(T.st.i)p.i=T.st.i;return [D.arr({name:'a',a:a.slice(1),base:1,cls:(function(){var cc={};for(var y in c)cc[y-1]=c[y];return cc})(),ptrs:last<n?{last:last-1}:{}}),D.heapTree(a,last,{cls:c})]};
  T.s('heapsort:1','Build a max-heap of a[1..'+n+'] first.');for(var i=Math.floor(n/2);i>=1;i--){T.st={i:i};heapify(a,n,i,T)}T.st={};T.s('heapsort:1','Max-heap: '+a.slice(1).join(' ')+'.');
  for(last=n;last>1;){var t=a[1];a[1]=a[last];a[last]=t;T.s('heapsort:2','Swap the max '+q(t,'a[1]')+' with '+q(a[1],'a[last]')+': '+t+' is now final at position '+last+'.');last--;T.s('heapsort:3','Shrink the heap to '+q(last,'last')+' and heapify the root.');heapify(a,last,1,T);T.st={}}
  T.s('heapsort:4','Sorted: '+a.slice(1).join(' ')+'.')}}
]});

/* ================= callbacks and running median ================= */
var MAPS={square:function(x){return x*x},'double':function(x){return 2*x},'digit sum':function(x){var s=0;x=Math.abs(x);while(x){s+=x%10;x=Math.floor(x/10)}return s},reverse:function(x){return +String(Math.abs(x)).split('').reverse().join('')*(x<0?-1:1)}};
var FILTS={odd:function(x){return Math.abs(x)%2===1},even:function(x){return x%2===0},prime:function(x){if(x<2)return 0;for(var d=2;d*d<=x;d++)if(x%d===0)return 0;return 1}};
function pick(o,s,what){s=String(s).trim().toLowerCase();if(!o[s])E(what+' must be one of: '+Object.keys(o).join(', ')+'.');return s}
function cins(h,x,cmp,T,card,nm){var p=++h.n;h.a[p]=x;if(T)T.s(card,nm+': insert '+q(x,'key')+' at '+q(p,'pos')+'.');while(p>1&&cmp(h.a[p],h.a[p>>1])){var t=h.a[p];h.a[p]=h.a[p>>1];h.a[p>>1]=t;p>>=1}if(T)T.s(card,nm+': sift up while compare(key[pos], key[pos/2]) is true; it settles at '+p+'.')}
function cdel(h,cmp){var r=h.a[1];h.a[1]=h.a[h.n];h.a[h.n]=null;h.n--;var i=1,j=2,val=h.a[1];if(h.n<1)return r;while(j<=h.n){if(j+1<=h.n&&cmp(h.a[j+1],h.a[j]))j++;if(cmp(h.a[j],val)){h.a[i]=h.a[j];i=j;j=2*i}else break}h.a[i]=val;return r}
var MX=function(x,y){return x>y},MN=function(x,y){return x<y};
D.def('median',{procs:[
 {label:'mymap',card:'cb-map',in:[['a','12 7 305 40',16],['op (square, double, digit sum, reverse)','digit sum',10]],run:function(v,T){var a=nums(v[0],1,10),op=pick(MAPS,v[1],'op'),b=[],i;
  T.view=function(){var c={};if(i!=null&&i<a.length)c[i]='hi';return [D.arr({name:'a',a:a,cls:c,ptrs:i!=null&&i<a.length?{i:i}:{}}),D.arr({name:'b',a:a.map(function(_,j){return b[j]==null?'':b[j]}),cls:c})]};
  T.s(1,'op points at the '+op+' function: mymap doesn\'t know which, it just calls it.');for(i=0;i<a.length;i++){b[i]=MAPS[op](a[i]);T.s(2,q(b[i],'b['+i+']')+' = op('+q(a[i],'a['+i+']')+').')}i=null}},
 {label:'myfilter',card:'cb-filter',in:[['a','3 4 7 9 10 13',16],['op (odd, even, prime)','prime',8]],run:function(v,T){var a=nums(v[0],1,10),op=pick(FILTS,v[1],'op'),b=[],m=0,i;
  T.view=function(){var c={};if(i!=null&&i<a.length)c[i]='hi';return [D.arr({name:'a',a:a,cls:c,ptrs:i!=null&&i<a.length?{i:i}:{}}),D.arr({name:'b',a:b.length?b:[''],ptrs:{'*ptr_m':m}})]};T.vars=function(){return [['*ptr_m',m]]};
  T.s(1,q(0,'*ptr_m')+'.');for(i=0;i<a.length;i++){if(FILTS[op](a[i])){b[m++]=a[i];T.s(1,'op('+a[i]+') is true: '+q(a[i],'b['+(m-1)+']')+', '+q(m,'*ptr_m')+'.')}else T.s(1,'op('+a[i]+') is false: skip.')}i=null;T.s(2,'The caller reads the length from '+q(m,'*ptr_m')+'.')}},
 {label:'myreduce',card:'cb-filter',in:[['a','1 2 3 4 5',16],['op (sum, product)','sum',8]],run:function(v,T){var a=nums(v[0],1,10),op=String(v[1]).trim().toLowerCase();if(op!=='sum'&&op!=='product')E('op is sum or product.');var init=op==='sum'?0:1,i;
  T.view=function(){var c={};if(i!=null&&i<a.length)c[i]='hi';return [D.arr({name:'a',a:a,cls:c,ptrs:i!=null&&i<a.length?{i:i}:{}})]};T.vars=function(){return [['init',init]]};
  T.s(3,'Start with '+q(init,'init')+'.');for(i=0;i<a.length;i++){var o=init;init=op==='sum'?init+a[i]:init*a[i];T.s(3,q(init,'init')+' = op('+o+', '+a[i]+').')}i=null;T.s(4,'Return '+q(init,'init')+'.')}},
 {label:'Min-heap by callback',card:'cb-heap',in:[['insert','30 10 50 20 5',16]],run:function(v,T){var h={a:[null],n:0};
  T.view=function(){return [D.heapTree(h.a,h.n,{}),D.arr({name:'key',a:h.n?h.a.slice(1,h.n+1):[''],base:1})]};
  T.s(1,'init(&h, min): compare(x, y) is x < y, so "wins" means smaller.');nums(v[0],1,10).forEach(function(x){cins(h,x,MN,T,3,'min-heap')});T.s(3,'The root is the minimum, '+q(h.a[1],'key[1]')+'; the same code with max gives a max-heap.')}},
 {label:'Running median',card:'median',in:[['stream','10 30 20 15 5 2 40 60 50 3',26]],run:function(v,T){var a=nums(v[0],1,12),L2={a:[null],n:0},R2={a:[null],n:0},meds=[];
  T.view=function(){return [D.heapTree(L2.a,L2.n,{title:'left: max-heap (smaller half)',sub:false}),D.heapTree(R2.a,R2.n,{title:'right: min-heap (larger half)',sub:false}),D.kv([['medians',meds.join(' ')||'none yet']])]};
  T.s(1,'left is a max-heap, right a min-heap; both empty.');
  a.forEach(function(x){if(L2.n===0||x<=L2.a[1]){cins(L2,x,MX);T.s(2,q(x,'key')+(L2.n===1?': left is empty':' ≤ root(left) '+L2.a[1])+', insert into left.')}else{cins(R2,x,MN);T.s(2,q(x,'key')+' > root(left) '+L2.a[1]+': insert into right.')}
   if(L2.n>R2.n+1){var y=cdel(L2,MX);cins(R2,y,MN);T.s(3,'left has '+(L2.n+1)+' > right + 1: move left\'s root '+y+' to right.')}else if(R2.n>L2.n){var z=cdel(R2,MN);cins(L2,z,MX);T.s(4,'right has more than left: move right\'s root '+z+' to left.')}
   var md=L2.n>R2.n?L2.a[1]:(L2.a[1]+R2.a[1])/2;meds.push(md);T.s(5,(L2.n>R2.n?'Odd count: median = root(left) = ':'Even count: median = ('+L2.a[1]+' + '+R2.a[1]+') / 2 = ')+q(md,'median')+'.')})}}
]});

/* ================= AVL (algorithm only) ================= */
function ht(n){return n?n.h:0}function fix(n){n.h=1+Math.max(ht(n.left),ht(n.right))}function bal(n){return ht(n.left)-ht(n.right)}
function rr(y){var x=y.left;y.left=x.right;x.right=y;fix(y);fix(x);return x}function rl(x){var y=x.right;x.right=y.left;y.left=x;fix(x);fix(y);return y}
D.def('avl',{procs:[{label:'Insert keys',card:'avl-ins',in:[['insert in this order','10 20 30 40 50 25',24]],run:function(v,T){
 var keys=nums(v[0],1,12),root=null,cur,nw;
 T.view=function(){return [D.tree(root,{ptrs:{x:cur},sub:function(n){var b=bal(n);return (b>0?'+':'')+b},cls:function(n){var b=bal(n);return n===nw?'h2':Math.abs(b)>1?'bad':n===cur?'hi':''}}),D.note('Grey numbers: balance factor = height(left) − height(right).')]};
 keys.forEach(function(key){var path=[];nw={key:key,left:null,right:null,h:1};
  if(!root)root=nw;else{var c=root;for(;;){path.push(c);if(key<c.key){if(!c.left){c.left=nw;break}c=c.left}else{if(!c.right){c.right=nw;break}c=c.right}}}
  T.s(1,'BST insert '+q(key,'key')+': it lands as a leaf.');
  var fixed=false;for(var i=path.length-1;i>=0;i--){var n=path[i];fix(n);cur=n;var b=bal(n);
   if(Math.abs(b)<=1){T.s(2,'Back up at '+q(n.key,'node')+': height '+n.h+', balance '+q(b,'bf')+': fine.');continue}
   T.s(3,q(n.key,'node')+' has balance '+q(b,'bf')+': the lowest unbalanced ancestor. Fix it here.');
   var cs=b>1?(key<n.left.key?'LL':'LR'):(key>=n.right.key?'RR':'RL'),sub;
   if(cs==='LL'){T.s('avl-rot:2','LL: '+key+' went left of the left child '+n.left.key+'. Right rotation at '+n.key+'.');sub=rr(n)}
   else if(cs==='RR'){T.s('avl-rot:3','RR: '+key+' went right of the right child '+n.right.key+'. Left rotation at '+n.key+'.');sub=rl(n)}
   else if(cs==='LR'){T.s('avl-rot:4','LR: '+key+' went right of the left child '+n.left.key+'. Left rotation at '+n.left.key+' first…');n.left=rl(n.left);cur=n;T.s('avl-rot:4','…then a right rotation at '+n.key+'.');sub=rr(n)}
   else{T.s('avl-rot:5','RL: '+key+' went left of the right child '+n.right.key+'. Right rotation at '+n.right.key+' first…');n.right=rr(n.right);cur=n;T.s('avl-rot:5','…then a left rotation at '+n.key+'.');sub=rl(n)}
   if(i===0)root=sub;else{var par=path[i-1];if(par.left===n)par.left=sub;else par.right=sub}
   for(var j=i-1;j>=0;j--)fix(path[j]);cur=sub;T.s(4,q(sub.key,'new subtree root')+'. Inorder order is unchanged.');T.s(5,'The subtree is as tall as before the insert, so the ancestors above are balanced again.');fixed=true;break}
  if(!fixed&&path.length)T.s(2,'No node reached ±2: no rotation.');cur=nw=undefined});
 T.s(5,'Final height '+root.h+' for '+keys.length+' keys.')}}]});

/* ================= splay (algorithm only) ================= */
D.def('splay',{procs:[{label:'Search and splay',card:'splay',in:[['tree (inserted in this order)','50 30 70 20 40 10 60 80',24],['search','10',4]],run:function(v,T){
 var keys=nums(v[0],1,14),root=null,x,key=one(v[1],'search');keys.forEach(function(kk){var n={key:kk,left:null,right:null,parent:null};if(!root){root=n;return}var c=root;for(;;){if(kk<c.key){if(!c.left){c.left=n;n.parent=c;break}c=c.left}else{if(!c.right){c.right=n;n.parent=c;break}c=c.right}}});
 T.view=function(){return [D.tree(root,{ptrs:{x:x,parent:x&&x.parent?x.parent:undefined},cls:function(n){return n===x?'hi':''}})]};
 function rot(n){var p=n.parent,g=p.parent;if(p.left===n){p.left=n.right;if(n.right)n.right.parent=p;n.right=p}else{p.right=n.left;if(n.left)n.left.parent=p;n.left=p}p.parent=n;n.parent=g;if(g){if(g.left===p)g.left=n;else g.right=n}else root=n}
 var c=root;x=c;while(c){x=c;if(key===c.key)break;c=key<c.key?c.left:c.right}
 T.s(1,x.key===key?'BST search finds '+q(key,'x')+'.':'No '+key+' in the tree: splay the last node reached, '+q(x.key,'x')+'.');
 while(x.parent){var p=x.parent,g=p.parent,xl=p.left===x;
  if(!g){T.s(2,'Zig: the parent '+p.key+' is the root. One '+(xl?'right':'left')+' rotation.');rot(x);T.s(2,q(x.key,'x')+' is the root.')}
  else if((g.left===p)===xl){T.s(3,'Zig-zig: '+x.key+' and '+p.key+' are both '+(xl?'left':'right')+' children. Rotate the grandparent '+g.key+' first…');rot(p);T.s(3,'…then the parent.');rot(x);T.s(3,q(x.key,'x')+' rose two levels.')}
  else{T.s(4,'Zig-zag: '+x.key+' is a '+(xl?'left':'right')+' child of a '+(xl?'right':'left')+' child. Rotate at the parent '+p.key+'…');rot(x);T.s(4,'…then at the grandparent '+g.key+'.');rot(x);T.s(4,q(x.key,'x')+' rose two levels.')}}
 T.s(5,q(x.key,'x')+' is the root: the next access to it costs one step.')}}]});

/* ================= graphs ================= */
function gin(nv,ev,dir){var n=one(nv,'n');if(n<2||n>10)E('n between 2 and 10.');var e=[];String(ev).split(/[\s,;]+/).filter(function(x){return x}).forEach(function(t){var m=t.match(/^(\d+)-(\d+)$/);if(!m)E('Edges look like 0-1 2-3.');var a=+m[1],b=+m[2];if(a>=n||b>=n)E('Vertices are 0 … '+(n-1)+'.');if(a===b)E('No self-loops.');e.push([a,b])});
 if(e.length>20)E('Keep it to 20 edges.');var M=[];for(var i=0;i<n;i++){M.push([]);for(var j=0;j<n;j++)M[i].push(0)}e.forEach(function(x){M[x[0]][x[1]]=1;if(!dir)M[x[1]][x[0]]=1});return {n:n,e:e,M:M}}
function gview(G,st,o){o=o||{};var lab=[];for(var i=0;i<G.n;i++)lab.push(L(i));
 var ps=[D.graph({n:G.n,edges:G.e,dir:o.dir,lab:lab,ptrs:o.ptrs,cls:function(v){return v===st.u?'hi':(st.vis&&st.vis[v])?'pa':(st.inq&&st.inq.indexOf(v)>=0)?'h2':''},ecls:function(a,b){return st.te&&(st.te[a+','+b]||st.te[b+','+a])?'hi':''}})];
 if(o.mat)ps.push(D.mat({title:'adj_mat',rl:lab,cl:lab,a:G.M,cls:function(r,c){return r===st.u&&c===st.i?'hi':r===st.u?'h2':G.M[r][c]?'':'dim'}}));
 if(st.vis)ps.push(D.arr({name:'visited',a:st.vis.map(function(x){return x?1:0}),cls:(function(){var c={};st.vis.forEach(function(x,j){if(x)c[j]='pa'});return c})()}));
 if(st.q)ps.push(D.arr({name:'queue',a:st.q.length?st.q.map(L):[''],ptrs:st.q.length?{front:0,rear:st.q.length-1}:{},dim:st.q.length?{}:{0:1}}));
 if(st.stk)ps.push(D.arr({name:'calls',a:st.stk.length?st.stk.map(L):[''],ptrs:st.stk.length?{top:st.stk.length-1}:{},dim:st.stk.length?{}:{0:1}}));
 return ps}
function alists(G){var a=[];for(var i=0;i<G.n;i++)a.push({head:null,tail:null});G.e.forEach(function(x){[[x[0],x[1]],[x[1],x[0]]].forEach(function(p){var t={key:L(p[1]),v:p[1],next:null};var l=a[p[0]];if(!l.head)l.head=t;else l.tail.next=t;l.tail=t})});return a}
function lview(A,temp){return D.list({rows:A.map(function(l,i){return {lab:'adj_list['+L(i)+']',h:l.head,slot:true}}),ptrs:{temp:temp},cls:[[temp,'hi']]})}
var GDEF=['8','0-1 0-2 1-4 2-3 3-4 3-5 5-6 6-7'];
function dfsSim(list){return function(v,T){var G=gin(v[0],v[1]),s=one(v[2],'start'),A=list?alists(G):null,st={vis:G.M.map(function(){return 0}),stk:[],te:{}},temp,C=list?'gl-dfs':'gm-dfs';if(s<0||s>=G.n)E('start is 0 … '+(G.n-1)+'.');
 T.view=function(){var p=gview(G,st,{mat:!list,ptrs:{u:st.u}});if(list)p.splice(1,0,lview(A,temp));return p};
 T.s(1,'dfs('+L(s)+'): clear visited[], call dfs_recursive('+q(L(s),'u')+').');
 (function rec(u,d){st.stk.push(u);st.u=u;st.vis[u]=1;T.d=d;T.p(L(u)+' ');T.s(2,'visited['+L(u)+'] = 1, print '+q(L(u),'u')+'.');
  if(list){for(temp=A[u].head;temp;temp=temp.next){var w=temp.v;st.u=u;T.d=d;if(st.vis[w]){T.s(3,'On '+L(u)+'\'s list: '+q(L(w),'temp->vertex')+' is already visited, skip.');continue}T.s(3,'On '+L(u)+'\'s list: '+q(L(w),'temp->vertex')+' is unvisited: recurse.');st.te[u+','+w]=1;var sv=temp;rec(w,d+1);temp=sv;st.u=u;T.d=d}temp=undefined}
  else for(var i=0;i<G.n;i++){if(!G.M[u][i])continue;st.u=u;st.i=i;T.d=d;if(st.vis[i]){T.s(3,'a['+L(u)+']['+L(i)+'] = 1 but '+q(L(i),'i')+' is visited: skip.');continue}T.s(3,'a['+L(u)+']['+L(i)+'] = 1 and '+q(L(i),'i')+' unvisited: recurse.');st.te[u+','+i]=1;rec(i,d+1);st.u=u}
  st.i=undefined;st.stk.pop();T.d=d;T.s(4,'All of '+L(u)+'\'s neighbours tried: return (backtrack'+(st.stk.length?' to '+L(st.stk[st.stk.length-1]):'')+').')})(s,0);
 st.u=undefined;T.d=0;T.s(4,'DFS order: '+T.out.trim()+'. Green edges form the DFS tree.')}}
function bfsSim(list){return function(v,T){var G=gin(v[0],v[1]),s=one(v[2],'start'),A=list?alists(G):null,st={vis:G.M.map(function(){return 0}),q:[],te:{}},temp,C=list?'gl-bfs':'gm-bfs';if(s<0||s>=G.n)E('start is 0 … '+(G.n-1)+'.');
 T.view=function(){st.inq=st.q;var p=gview(G,st,{mat:!list,ptrs:{v:st.u}});if(list)p.splice(1,0,lview(A,temp));return p};
 st.vis[s]=1;st.q.push(s);T.s(1,'Mark '+q(L(s),'u')+' and enqueue it.');
 while(st.q.length){var u=st.q.shift();st.u=u;T.p(L(u)+' ');T.s(2,'dequeue '+q(L(u),list?'u':'v')+', print it.');
  if(list){for(temp=A[u].head;temp;temp=temp.next){var w=temp.v;if(st.vis[w]){T.s(3,q(L(w),'v')+' already visited: skip.');continue}st.vis[w]=1;st.q.push(w);st.te[u+','+w]=1;T.s(3,q(L(w),'v')+' unvisited: mark it, then enqueue.')}temp=undefined}
  else for(var i=0;i<G.n;i++){if(!G.M[u][i])continue;st.i=i;if(st.vis[i]){T.s(3,'adj_mat['+L(u)+']['+L(i)+'] = 1, '+q(L(i),'i')+' already visited.');continue}st.vis[i]=1;st.q.push(i);st.te[u+','+i]=1;T.s(3,'adj_mat['+L(u)+']['+L(i)+'] = 1, '+q(L(i),'i')+' unvisited: mark, enqueue.')}
  st.i=undefined}
 st.u=undefined;T.s(4,'Queue empty. BFS order: '+T.out.trim()+' (by distance from '+L(s)+').')}}
D.def('gmat',{procs:[
 {label:'DFS',card:'gm-dfs',in:[['n','8',3],['edges','0-1 0-2 1-4 2-3 3-4 3-5 5-6 6-7',30],['start','0',3]],note:'vertices print as letters (0 = A), as in the course',run:dfsSim(false)},
 {label:'BFS',card:'gm-bfs',in:[['n','8',3],['edges','0-1 0-2 1-4 2-3 3-4 3-5 5-6 6-7',30],['start','0',3]],run:bfsSim(false)},
 {label:'Euler test',card:'euler',in:[['n','4',3],['edges','0-1 1-2 2-3 3-0 0-2',30],['directed (0/1)','0',3]],run:function(v,T){var dir=one(v[2],'directed')===1,G=gin(v[0],v[1],dir),st={},deg=[],ok=1,i,j;
  T.view=function(){var p=gview(G,st,{mat:true,dir:dir});p.push(D.arr({name:dir?'out − in':'degree',a:deg.length?deg:[''],cls:(function(){var c={};deg.forEach(function(d,x){c[x]=(dir?d!==0:d%2)?'bad':'pa'});return c})()}));return p};
  for(i=0;i<G.n;i++){st.u=i;var o=0,inn=0;for(j=0;j<G.n;j++){o+=G.M[i][j];inn+=G.M[j][i]}
   if(!dir){deg.push(o);T.s(o%2?2:1,'Row '+L(i)+' has '+q(o,'degree')+' ones: '+(o%2?'**odd**.':'even.'));if(o%2)ok=0}
   else{deg.push(o-inn);T.s(3,L(i)+': '+q(o,'out (row sum)')+', '+q(inn,'in (column sum)')+(o!==inn?': **mismatch**.':': equal.'));if(o!==inn)ok=0}}
  st.u=undefined;var con=(function(){var seen=[],act=[];G.e.forEach(function(x){act[x[0]]=act[x[1]]=1});var s=act.indexOf(1);if(s<0)return 1;var stk=[s];seen[s]=1;while(stk.length){var u=stk.pop();for(var w=0;w<G.n;w++)if((G.M[u][w]||G.M[w][u])&&!seen[w]){seen[w]=1;stk.push(w)}}return act.every(function(x,y){return !x||seen[y]})})();
  T.s(4,ok&&con?'Every vertex passes and the edges are connected: **Eulerian**.':!ok?'A vertex failed: **not Eulerian**.':'Degrees pass but the edges are in separate pieces: not Eulerian.')}}
]});
D.def('glist',{procs:[
 {label:'Build the lists',card:'gl-init',in:[['n','5',3],['edges','0-1 0-2 1-3 2-3 3-4',30]],run:function(v,T){var G=gin(v[0],v[1]),A=[],i;for(i=0;i<G.n;i++)A.push({head:null,tail:null});var temp;
  T.view=function(){return [lview(A,temp)]};T.s(1,'init_graph: '+G.n+' empty lists.');
  G.e.forEach(function(x){[[x[0],x[1]],[x[1],x[0]]].forEach(function(p,w){temp={key:L(p[1]),v:p[1],next:null};var l=A[p[0]];if(!l.head)l.head=temp;else l.tail.next=temp;l.tail=temp;T.s(w?3:2,'add_edge('+L(x[0])+', '+L(x[1])+'): append '+q(L(p[1]),'v')+' to adj_list['+L(p[0])+'] at its tail.')})});temp=undefined;T.s(3,'Each undirected edge appears twice: 2 × '+G.e.length+' = '+(2*G.e.length)+' nodes.')}},
 {label:'DFS',card:'gl-dfs',in:[['n','8',3],['edges','0-1 0-2 1-4 2-3 3-4 3-5 5-6 6-7',30],['start','0',3]],run:dfsSim(true)},
 {label:'BFS',card:'gl-bfs',in:[['n','8',3],['edges','0-1 0-2 1-4 2-3 3-4 3-5 5-6 6-7',30],['start','0',3]],run:bfsSim(true)},
 {label:'Components',card:'gl-cc',in:[['n','9',3],['edges','0-1 1-2 3-4 4-5 5-3 6-7',30]],run:function(v,T){var G=gin(v[0],v[1]),A=alists(G),st={vis:G.M.map(function(){return 0}),te:{}},count=0,comp=G.M.map(function(){return ''});
  T.view=function(){var p=gview(G,st,{ptrs:{u:st.u}});p[0].c=p[0].c.map(function(c,i){return c||(comp[i]!==''?'pa':'')});p.push(D.arr({name:'component',a:comp.map(function(x){return x===''?'':x})}));return p};T.vars=function(){return [['count',count]]};
  T.s(1,'One visited[] for the whole graph, all 0; '+q(0,'count')+'.');
  for(;;){var u=st.vis.indexOf(0);st.u=u<0?undefined:u;T.s(u<0?4:2,'to_visit returns '+q(u<0?-1:L(u),'u')+(u<0?': every vertex is visited.':': the first unvisited vertex.'));if(u<0)break;count++;T.s(3,q(count,'count')+': a new component starts at '+L(u)+'. Traverse from it with the same visited[].');
   (function rec(x){st.vis[x]=1;comp[x]=count;for(var t=A[x].head;t;t=t.next)if(!st.vis[t.v]){st.te[x+','+t.v]=1;rec(t.v)}})(u);T.s(3,'dfs_recursive marked component '+count+': '+comp.map(function(c,i){return c===count?L(i):''}).join(' ').trim()+'.')}
  T.s(4,'Number of connected components: '+q(count,'count')+'.')}}
]});
D.def('path',{procs:[
 {label:'DFS path (backtracking)',card:'path-dfs',in:[['n','7',3],['edges','0-1 1-2 2-3 3-4 4-5 5-6 0-6 1-3',30],['from','0',3],['to','5',3]],run:function(v,T){var G=gin(v[0],v[1]),f=one(v[2],'from'),to=one(v[3],'to'),st={vis:G.M.map(function(){return 0}),stk:[],te:{}},path=[];if(f>=G.n||to>=G.n||f<0||to<0)E('Vertices are 0 … '+(G.n-1)+'.');
  T.view=function(){var p=gview(G,st,{ptrs:{from:st.u}});p.push(D.arr({name:'path',a:path.length?path.map(L):[''],ptrs:{'*ptr_len':path.length},dim:path.length?{}:{0:1}}));return p};
  path.push(f);T.s(1,'path[0] = '+q(L(f),'from')+', '+q(1,'*ptr_len')+'.');
  var ok=(function rec(u,d){st.u=u;st.vis[u]=1;T.d=d;if(u===to){T.s(2,q(L(u),'from')+' == '+q(L(to),'to')+': return 1.');return 1}T.s(2,'visited['+L(u)+'] = 1; not the destination yet.');
   for(var i=0;i<G.n;i++){if(!G.M[u][i]||st.vis[i])continue;path.push(i);st.te[u+','+i]=1;st.u=u;T.d=d;T.s(3,'Try '+q(L(i),'i')+': path['+(path.length-1)+'] = '+L(i)+', recurse.');if(rec(i,d+1))return 1;path.pop();delete st.te[u+','+i];st.u=u;T.d=d;T.s(4,'Dead end through '+L(i)+': --(*ptr_len) takes it back off.')}
   T.s(5,'No neighbour of '+L(u)+' leads to '+L(to)+': return 0.');return 0})(f,0);
  T.d=0;st.u=undefined;T.s(ok?2:5,ok?'Path found: '+path.map(L).join(' → ')+' (a path, not necessarily the shortest).':'No path from '+L(f)+' to '+L(to)+'.')}},
 {label:'BFS path (parent array)',card:'path-bfs',in:[['n','7',3],['edges','0-1 1-2 2-3 3-4 4-5 5-6 0-6 1-3',30],['from','0',3],['to','5',3]],run:function(v,T){var G=gin(v[0],v[1]),f=one(v[2],'from'),to=one(v[3],'to'),A=alists(G),st={vis:G.M.map(function(){return 0}),q:[],te:{}},par=G.M.map(function(){return -1}),path=[],found=0;if(f>=G.n||to>=G.n||f<0||to<0)E('Vertices are 0 … '+(G.n-1)+'.');
  T.view=function(){st.inq=st.q;var p=gview(G,st,{ptrs:{u:st.u}});p.push(D.arr({name:'parent',a:par.map(function(x){return x<0?-1:L(x)})}));if(path.length)p.push(D.arr({name:'path',a:path.map(L)}));return p};
  st.vis[f]=1;st.q.push(f);T.s(1,'parent[] = −1 everywhere; mark and enqueue '+q(L(f),'from')+'.');
  out:while(st.q.length){var u=st.q.shift();st.u=u;T.s(2,'dequeue '+q(L(u),'u')+'.');for(var t=A[u].head;t;t=t.next){var w=t.v;if(st.vis[w])continue;st.vis[w]=1;par[w]=u;st.te[u+','+w]=1;T.s(2,q(L(w),'v')+' unvisited: mark it, '+q(L(u),'parent['+L(w)+']')+'.');if(w===to){found=1;T.s(3,q(L(w),'v')+' == to: found, return 1.');break out}st.q.push(w);T.s(3,'enqueue '+L(w)+'.')}}
  st.u=undefined;if(!found){T.s(3,'Queue empty: no path.');return}
  var x=to;while(par[x]!==-1){path.push(x);T.s(4,'fill_path: append '+q(L(x),'to')+', then to = '+q(L(par[x]),'parent[to]')+'.');x=par[x]}path.push(x);T.s(4,'parent['+L(x)+'] is −1: that is the start; append it.');
  path.reverse();T.s(5,'reverse: '+path.map(L).join(' → ')+', the fewest edges ('+(path.length-1)+').')}}
]});

/* ================= hashing ================= */
function hk(s){var a=nums(s,1,14);return a}
function ts(s,lo,hi){var t=one(s,'TABLESIZE');if(t<lo||t>hi)E('TABLESIZE between '+lo+' and '+hi+'.');return t}
D.def('hchain',{procs:[
 {label:'Insert',card:'hc-ins',in:[['TABLESIZE','7',3],['keys','40 21 9 2 16 7',22]],run:function(v,T){var N=ts(v[0],2,13),keys=hk(v[1]),head=[],temp,i;for(i=0;i<N;i++)head.push(null);
  T.view=function(){return [D.list({rows:head.map(function(h,j){return {lab:String(j),h:h,slot:true}}),ptrs:{temp:temp},cls:[[temp,'h2']]})]};
  keys.forEach(function(x){temp={key:x,next:null};T.s(1,'temp = make_node('+q(x,'key')+').');var ix=((x%N)+N)%N;T.s(2,q(ix,'index')+' = '+x+' % '+N+'.');temp.next=head[ix];T.s(3,q(k(head[ix]),'temp->next')+' = head['+ix+'].');head[ix]=temp;temp=undefined;T.s(3,'head['+ix+'] = temp: on the front of chain '+ix+'.')});
  T.s(3,'The table can\'t fill: collisions only lengthen chains (course size: 19).')}},
 {label:'Search',card:'hc-search',in:[['TABLESIZE','7',3],['keys','40 21 9 2 16 7',22],['search','9',4]],run:function(v,T){var N=ts(v[0],2,13),keys=hk(v[1]),head=[],temp,key=one(v[2],'key'),i;for(i=0;i<N;i++)head.push(null);keys.forEach(function(x){var ix=((x%N)+N)%N;head[ix]={key:x,next:head[ix]}});
  T.view=function(){return [D.list({rows:head.map(function(h,j){return {lab:String(j),h:h,slot:true}}),ptrs:{temp:temp},cls:[[temp,'hi']]})]};var ix=((key%N)+N)%N;
  temp=head[ix];T.s(1,'Only chain '+q(ix,'key % TABLESIZE')+' can hold it: '+q(k(temp),'temp')+'.');while(temp&&temp.key!==key){temp=temp.next;T.s(2,'Not it: '+q(k(temp),'temp')+' = temp->next.')}
  T.s(3,temp?'Found '+q(key,'temp->key')+'.':'End of the chain: not found, return "".')}},
 {label:'Delete',card:'hc-del',in:[['TABLESIZE','7',3],['keys','40 21 9 2 16 7',22],['delete','9',4]],run:function(v,T){var N=ts(v[0],2,13),keys=hk(v[1]),head=[],cur,prev,key=one(v[2],'key'),i;for(i=0;i<N;i++)head.push(null);keys.forEach(function(x){var ix=((x%N)+N)%N;head[ix]={key:x,next:head[ix]}});
  T.view=function(){return [D.list({rows:head.map(function(h,j){return {lab:String(j),h:h,slot:true}}),ptrs:{prev:prev,cur:cur},cls:[[cur,'hi']]})]};var ix=((key%N)+N)%N;
  cur=head[ix];prev=null;T.s(1,q(ix,'index')+'; '+q(k(cur),'cur')+' = head['+ix+'], '+q(null,'prev')+'.');while(cur&&cur.key!==key){prev=cur;cur=cur.next;T.s(2,'prev = cur, '+q(k(cur),'cur')+'.')}
  if(!cur){T.s(2,'Not in its chain: "key not found to delete".');return}
  if(!prev){head[ix]=cur.next;T.s(3,'First in its chain: '+q(k(cur.next),'head['+ix+']')+' = cur->next.')}else{prev.next=cur.next;T.s(3,q(k(cur.next),'prev->next')+' = cur->next.')}cur.freed=1;T.s(4,'free(cur).');cur=prev=undefined;T.s(4,'Deleted '+key+'.')}}
]});
function oview(el,N,o){var a=[],c={},dm={};for(var i=0;i<N;i++){a.push(el[i]?el[i].key:'');if(!el[i])dm[i]=1}if(o.home!=null)c[o.home]='h2';if(o.idx!=null)c[o.idx]=o.bad?'bad':'hi';(o.done||[]).forEach(function(x){if(c[x]==null)c[x]='pa'});
 return [D.arr({name:'elem',a:a,cls:c,dim:dm,ptrs:o.idx!=null?{index:o.idx}:{}})]}
function oins(kind){return function(v,T){var N=ts(v[0],3,23),keys=hk(v[1]),el=[],count=0,st={};T.view=function(){return oview(el,N,st)};T.vars=function(){return [['count',count]].concat(st.i!=null?[['i',st.i]]:[])};
 var card={lin:'ho-lin',quad:'ho-quad',dbl:'ho-dbl'}[kind];
 keys.forEach(function(x){st={};if(count===N){T.s(card+':1','insert '+x+': '+q(count,'count')+' == TABLESIZE: table full (overflow).');return}
  var home=((x%N)+N)%N,ix=home,i=0,h2=kind==='dbl'?7-x%7:0;st.home=home;st.idx=ix;st.i=i;T.s(card+':'+(kind==='lin'?2:kind==='quad'?1:2),'insert '+q(x,'key')+': home '+q(home,'index')+' = '+x+' % '+N+(kind==='dbl'?'; step '+q(h2,'hash_fn(key)')+' = 7 − '+x+' % 7':'')+'.');
  while(el[ix]&&(kind==='lin'||i<N)){st.bad=1;T.s(card+':'+(kind==='lin'?3:kind==='quad'?2:3),'Slot '+ix+' is in use ('+el[ix].key+').');st.bad=0;i++;st.i=i;
   ix=kind==='lin'?(ix+1)%N:kind==='quad'?(home+i*i)%N:(home+i*h2)%N;st.idx=ix;
   T.s(card+':'+(kind==='lin'?3:kind==='quad'?2:3),kind==='lin'?'Next: '+q(ix,'index')+' = (index + 1) % '+N+'.':kind==='quad'?'Next: '+q(ix,'index')+' = ('+home+' + '+i+'²) % '+N+'.':'Next: '+q(ix,'index')+' = ('+home+' + '+i+' · '+h2+') % '+N+'.')
   if(kind!=='lin'&&i>=N)break}
  if(kind!=='lin'&&i>=N){T.s(card+':'+(kind==='quad'?3:4),q(i,'i')+' == TABLESIZE: no free slot reached, insertion fails (although count < TABLESIZE).');return}
  el[ix]={key:x};count++;st.done=[ix];T.s(card+':'+(kind==='lin'?4:kind==='quad'?4:4),'Free: store '+x+' at '+q(ix,'index')+', in_use = 1, ++count.')});st={};T.s(card+':'+(kind==='lin'?4:4),'Table: '+el.map(function(e,j){return e?j+':'+e.key:''}).filter(function(x){return x}).join('  ')+'.')}}
D.def('hopen',{procs:[
 {label:'Linear probing',card:'ho-lin',in:[['TABLESIZE','19',3],['keys','40 21 59 2 3',22]],run:oins('lin')},
 {label:'Linear: search after delete',card:'ho-lfind',in:[['TABLESIZE','19',3],['keys','40 21 59',22],['delete','21',4],['search','59',4]],run:function(v,T){var N=ts(v[0],3,23),keys=hk(v[1]),el=[],count=0,st={};
  keys.forEach(function(x){if(count===N)return;var ix=((x%N)+N)%N;while(el[ix])ix=(ix+1)%N;el[ix]={key:x};count++});T.view=function(){return oview(el,N,st)};T.vars=function(){return [['count',count]].concat(st.i!=null?[['i (used seen)',st.i]]:[])};
  function find(key,tag){var ix=((key%N)+N)%N,i=0;st={home:ix,idx:ix,i:0};T.s(1,tag+' '+q(key,'key')+': start at home '+q(ix,'index')+', '+q(0,'i')+'.');
   while(i<count){if(el[ix]){i++;st.i=i;if(el[ix].key===key){st.idx=ix;T.s(2,'Slot '+ix+' in use and holds '+key+': found at '+q(ix,'index')+'.');return ix}T.s(2,'Slot '+ix+' in use ('+el[ix].key+'): '+q(i,'i')+' used slots seen.')}else T.s(2,'Slot '+ix+' is free: keep going (no early stop).');ix=(ix+1)%N;st.idx=ix;if(i<count)T.s(3,'Next '+q(ix,'index')+'.')}
   T.s(3,'Seen all '+q(count,'count')+' used slots without a match: −1.');return -1}
  var dk=one(v[2],'delete'),sk=one(v[3],'search'),d=find(dk,'delete');if(d>=0){el[d]=null;count--;st={idx:d};T.s(4,'Delete: in_use = 0 at '+d+', '+q(count,'count')+'.')}else T.s(4,'Not found: "key not found".');find(sk,'search')}},
 {label:'Quadratic probing',card:'ho-quad',in:[['TABLESIZE','19',3],['keys','40 21 59 2 78',22]],run:oins('quad')},
 {label:'Double hashing',card:'ho-dbl',in:[['TABLESIZE','19',3],['keys','40 21 59 2 78',22]],run:oins('dbl')}
]});

/* ================= trie ================= */
function tnode(){return {child:{},is_word_end:0}}
function tadd(root,w){var c=root;for(var i=0;i<w.length;i++){if(!c.child[w[i]])c.child[w[i]]=tnode();c=c.child[w[i]]}c.is_word_end=1}
function trv(root,ptrs,cls){return D.trie(root,{ptrs:ptrs,cls:cls})}
D.def('trie',{procs:[
 {label:'Insert',card:'trie-ins',in:[['words already in','cat dog do',20],['insert','car',8]],run:function(v,T){var root=tnode();words(v[0]).forEach(function(w){tadd(root,w)});var w=words(v[1],1)[0],cur,nw=[];
  T.view=function(){return [trv(root,{cur:cur},function(n){return n===cur?'hi':nw.indexOf(n)>=0?'h2':''})]};T.vars=function(){return [['s',w]]};
  cur=root;T.s(1,'cur = the root (the empty prefix).');for(var i=0;i<w.length;i++){var ch=w[i];if(!cur.child[ch]){cur.child[ch]=tnode();nw.push(cur.child[ch]);T.s(2,q(ch,'ch')+': child[\''+ch+'\'] is NULL, create it.')}else T.s(2,q(ch,'ch')+': child[\''+ch+'\'] exists, reuse it.');cur=cur.child[ch];T.s(3,'cur = cur->child[\''+ch+'\'].')}
  cur.is_word_end=1;T.s(4,'is_word_end = 1 on the last node (double ring).'+(nw.length?'':' No new node: '+w+' was already a prefix.'))}},
 {label:'Search',card:'trie-search',in:[['words','cat car cart dog',20],['search','ca',8]],run:function(v,T){var root=tnode();words(v[0]).forEach(function(w){tadd(root,w)});var w=words(v[1],1)[0],cur=root,path=[];
  T.view=function(){return [trv(root,{cur:cur},function(n){return n===cur?'hi':path.indexOf(n)>=0?'pa':''})]};
  for(var i=0;i<w.length;i++){var ch=w[i];if(!cur.child[ch]){T.s(1,q(ch,'ch')+': child is NULL, the path breaks: prefix returns NULL, not found.');cur=null;break}path.push(cur);cur=cur.child[ch];T.s(2,q(ch,'ch')+': move down.')}
  if(cur)T.s(3,'Reached the node for "'+w+'": '+q(cur.is_word_end,'is_word_end')+(cur.is_word_end?': **found** as a word.':': only a prefix, not a word.'));}},
 {label:'Display (sorted)',card:'trie-disp',in:[['words','cat car cart dog do',20]],run:function(v,T){var root=tnode();words(v[0],1).forEach(function(w){tadd(root,w)});var buf='',cur;
  T.view=function(){return [trv(root,{cur:cur},function(n){return n===cur?'hi':''}),D.kv([['word[0..len)',buf||'""']])]};
  (function rec(n,d){Object.keys(n.child).sort().forEach(function(ch){var c=n.child[ch];buf+=ch;cur=c;T.d=d;T.s(1,'Child \''+ch+'\': append it, '+q(buf,'word')+'.');if(c.is_word_end){T.p(buf+' ');T.s(2,'is_word_end: print '+q(buf,'word')+'.')}rec(c,d+1);buf=buf.slice(0,-1);cur=n;T.d=d;T.s(4,'Back from \''+ch+'\': --len, '+q(buf||'""','word')+'.')})})(root,0);
  T.d=0;cur=undefined;T.s(4,'Children were tried in character order, so the words came out sorted.')}},
 {label:'Delete',card:'trie-del',in:[['words','cat car cart dog',20],['delete','cart',8]],run:function(v,T){var root=tnode();words(v[0]).forEach(function(w){tadd(root,w)});var w=words(v[1],1)[0],cur=root,st=[],par;
  T.view=function(){return [trv(root,{cur:cur,parent:par},function(n){return n===cur?'hi':st.indexOf(n)>=0?'pa':''}),D.arr({name:'stack',a:st.length?st.map(function(n){return n===root?'root':(function(){for(var x in nodeCh)if(nodeCh[x]===n)return x})()||'?'}):[''],ptrs:{top:st.length-1},dim:st.length?{}:{0:1}})]};
  var nodeCh={};(function lab(n,p){Object.keys(n.child).forEach(function(c){nodeCh[p+c]=n.child[c];lab(n.child[c],p+c)})})(root,'');
  for(var i=0;i<w.length;i++){var ch=w[i];if(!cur.child[ch]){T.s(1,q(ch,'ch')+': missing child, "word does not exist".');return}st.push(cur);cur=cur.child[ch];T.s(1,'Push the parent, move down on '+q(ch,'ch')+'.')}
  if(!cur.is_word_end){T.s(2,'is_word_end is 0: "word does not exist".');return}cur.is_word_end=0;T.s(2,'Clear is_word_end.');
  if(Object.keys(cur.child).length){T.s(3,'The node still has children: '+w+' was a prefix of another word. Done.');return}
  while(st.length){par=st.pop();var c=Object.keys(par.child).filter(function(x){return par.child[x]===cur})[0];delete par.child[c];cur=null;T.s(4,'Pop the parent, unlink child \''+c+'\' and free it.');
   if(Object.keys(par.child).length||par.is_word_end){cur=par;T.s(5,'The parent '+(par.is_word_end?'ends another word':'has other children')+': stop.');return}cur=par;T.s(5,'The parent is now useless: prune it too.')}
  par=undefined;T.s(5,'Pruned up to the root.')}}
]});

/* ================= suffix trie (algorithm only) ================= */
D.def('suffix',{procs:[{label:'Build and search',card:'suffix',in:[['T','banana',10],['append $ (0/1)','1',3],['search','ana',8]],run:function(v,T){
 var t=String(v[0]).trim();if(!t||t.length>8)E('T: 1 to 8 characters.');if(one(v[1],'append')===1)t+='$';var P=String(v[2]).trim(),root=tnode(),cur,path=[],sfx=[];
 T.view=function(){return [D.trie(root,{ptrs:{cur:cur},cls:function(n){return n===cur?'hi':path.indexOf(n)>=0?'pa':''},lab:function(n){return n.leaf!=null?n.leaf:null}}),D.kv([['suffixes inserted',sfx.join(' ')||'none']])]};
 T.s(1,'Suffixes of '+q(t,'T')+': '+t.split('').map(function(_,i){return t.slice(i)}).join(', ')+'.');
 for(var i=0;i<t.length;i++){var s=t.slice(i),c=root;path=[];for(var j=0;j<s.length;j++){if(!c.child[s[j]])c.child[s[j]]=tnode();path.push(c);c=c.child[s[j]]}c.is_word_end=1;if(!Object.keys(c.child).length)c.leaf=i;cur=c;sfx.push(s);T.s(2,'Insert suffix '+i+', '+q(s,'T['+i+'..]')+', like any trie word.')}
 var n=0;(function cnt(x){n++;Object.keys(x.child).forEach(function(y){cnt(x.child[y])})})(root);path=[];cur=root;T.s(2,'The suffix trie has '+(n-1)+' nodes for '+t.length+' characters (∝ n²).');
 if(!P){cur=undefined;return}c=root;for(j=0;j<P.length;j++){if(!c.child[P[j]]){T.s(4,'No edge for '+q(P[j],'ch')+': '+q(P,'P')+' is **not** a substring.');cur=undefined;return}path.push(c);c=c.child[P[j]];cur=c;T.s(3,'Follow '+q(P[j],'ch')+'.')}
 T.s(4,'All of '+q(P,'P')+' matched: it **is** a substring (a prefix of some suffix).');T.s(5,'A suffix tree would merge each chain of single-child nodes into one labelled edge: ∝ n space.')}}]});
})();
