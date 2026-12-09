"""DSA Units 1–2: patch spec for u12.legacy.html (applied by pipeline/patch.py).
ones = one-liner per card title · viz = card title → widget spec · BOOK = keyword args for patch()."""
ones={
"Functions and parameter passing":"C passes everything by value; to change the caller's variable, pass its address.",
"Recursion":"A function that calls itself needs a base case; every call gets its own stack frame.",
"Interface vs implementation, and make":"The .h file is the interface, the .c file the implementation; make rebuilds only what changed.",
"Arrays and pointer arithmetic":"An array name decays to a pointer to element 0, and <code>a[i]</code> is <code>*(a + i)</code>.",
"Two-dimensional arrays":"Stored row by row; <code>a[i][j]</code> is <code>*(*(a + i) + j)</code>, and the column count must be known.",
"Structures and typedef":"A struct groups fields; use <code>.</code> on a variable and <code>-&gt;</code> through a pointer.",
"Dynamic memory":"<code>malloc</code> returns heap memory that lives until you <code>free</code> it: one free per malloc.",
"Type, ADT and data structure":"An ADT (abstract data type) says what the operations do; a data structure is one way of implementing them.",
"Linked lists":"Nodes hold a key and a link; inserting at the front is two assignments, everything else walks.",
"Header node":"A dummy first node means no insert or delete ever has to change <code>head</code>.",
"Stack ADT":"LIFO (last in, first out): push and pop happen at the same end, the top.",
"Bracket matching":"Push every opener; each closer must match the top; the stack must be empty at the end.",
"Postfix evaluation":"Push operands; an operator pops the right operand, then the left, and pushes the result.",
"Infix to postfix":"Operands go straight out; an operator first pops everything of higher or equal precedence.",
"Polynomial as a list":"A polynomial is an ordered list of (coeff, expo) terms, highest exponent first.",
"Josephus problem":"n people in a circle, every k-th removed until one is left: a circular list problem.",
"Round-robin scheduling":"Jobs on a circular DLL each get one time slice in turn; a finished job is deleted.",
"Skiplist":"A sorted list with express lanes: move right while you can, otherwise drop a level.",
"Multilist":"Each node sits on several lists at once, such as a sparse matrix's row list and column list.",
"Circular linked list":"The last node links back to the first, so holding the tail reaches both ends in one step.",
"Doubly linked list":"Each node has <code>prev</code> and <code>next</code>: inserting in the middle changes four links.",
"Queue ADT":"FIFO (first in, first out): add at the rear, remove at the front, nothing leaves from the middle.",
"Queue on a linked list":"Link from front towards rear; when the last node leaves, set rear to NULL too.",
"Queue on a circular array":"Wrap indices with <code>% MAXSIZE</code> and waste one slot so full and empty look different.",
"Priority queue ADT":"Dequeue removes the highest priority, not the oldest; ties are served FIFO.",
"Unordered list or array":"Enqueue is a few steps; dequeue scans everything for the maximum.",
"Ordered list or array":"Enqueue searches for the right spot; dequeue takes from one end in a few steps.",
"Trees":"Non-linear, one-to-many: a root plus subtrees; depth counts edges down from the root.",
"Binary trees and BSTs":"At most two children; in a BST (binary search tree) smaller keys go left, so an inorder walk is sorted.",
"Deque and composition":"A deque adds and removes at both ends; build a stack or queue by wrapping one, not editing it.",
}
viz={
"Recursion":"recur","Arrays and pointer arithmetic":"ptr","Two-dimensional arrays":"ptr 2d","Linked lists":"llist","Stack ADT":"stack",
"Bracket matching":"brackets","Postfix evaluation":"postfix","Infix to postfix":"in2post","Skiplist":"skip","Circular linked list":"cll",
"Doubly linked list":"flow temp->prev = cur->prev::The new node first learns its left neighbour. Nothing in the list has changed yet.|temp->next = cur::Then its right neighbour. Still nothing in the list has changed.|cur->prev->next = temp::The left neighbour now points forward to temp. This must happen before cur->prev is overwritten.|cur->prev = temp::Finally cur points back to temp. Four links changed in total.",
"Queue on a circular array":"cqueue","Unordered list or array":"pq","Binary trees and BSTs":"bst",
"Dynamic memory":"flow malloc(sizeof(node_t))::Ask for heap memory; the result may be NULL.|use p->key::The memory stays valid across function calls, unlike a local variable.|free(p)::Hand it back. p still holds the old address: a dangling pointer.|p = NULL::Ground the pointer so a later use fails loudly, not silently.",
}
BOOK=dict(ones=ones,viz=viz,js=('dsa.js',),
 remove=('#projbar','#proj'),
 repl=[('''  <div class="grp">
    <h2>Your project</h2>
    <nav>
      <a href="#proj">Josephus on cll</a>
    </nav>
  </div>
''',''),
 ('<div><b>Your project</b><span>cll.h, cll.c, client.c and makefile: Josephus solved on a tail-pointer circular list.</span></div>','<div><b>How to use it</b><span>Each takeaway is one line. Click it for the detail and, where it helps, a structure you can push, pop, insert into or step through.</span></div>'),
 ("then the Unit 1 code rewritten in your project's style.","then the Unit 1 code in your naming style."),
 ("Built from the Unit 1 and Unit 2 combined notes, the two MCQ practice sheets, and your Josephus project. Code in the reference sections is the course code rewritten in your project's naming, and the snippets were compiled and run to check them.","Built from the Unit 1 and Unit 2 combined notes and the two MCQ practice sheets. Code in the reference sections is the course code rewritten in your naming, and the snippets were compiled and run to check them."),
 ("Session takeaways and a cheatsheet for each unit first","One-line takeaways that open into detail and interactive structures, and a cheatsheet for each unit"),
 ])
