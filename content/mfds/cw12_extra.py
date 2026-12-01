"""Worked solutions for MFDS Unit 1–2 class-work questions whose official key has none.
Keyed by question id in la.legacy.html; pipeline/mfds.py swaps them in (with a note). Maths is TeX (KaTeX renders it)."""
NEW={
'6.1':r"""<p>For a 2 × 2 symmetric matrix \(\begin{bmatrix}a&b\\b&c\end{bmatrix}\) the complete test is \(a \gt 0\) <em>and</em> \(ac - b^2 \gt 0\), and the form is \(f = ax^2 + 2bxy + cy^2\).</p>
<div class="tx-m">\[\text{(a) } \begin{bmatrix}1&3\\3&5\end{bmatrix}\qquad a = 1 \gt 0,\ ac - b^2 = 5 - 9 = -4 \lt 0\qquad f = x^2 + 6xy + 5y^2\qquad \Rightarrow \text{indefinite}\]</div>
<div class="tx-m">\[\text{(b) } \begin{bmatrix}1&-1\\-1&1\end{bmatrix}\qquad a = 1 \gt 0,\ ac - b^2 = 1 - 1 = 0\qquad f = x^2 - 2xy + y^2 = (x - y)^2\qquad \Rightarrow \text{semidefinite}\]</div>
<div class="tx-m">\[\text{(c) } \begin{bmatrix}2&3\\3&5\end{bmatrix}\qquad a = 2 \gt 0,\ ac - b^2 = 10 - 9 = 1 \gt 0\qquad f = 2x^2 + 6xy + 5y^2\qquad \Rightarrow \text{positive definite}\]</div>
<div class="tx-m">\[\text{(d) } \begin{bmatrix}-1&2\\2&-8\end{bmatrix}\qquad a = -1 \lt 0,\ ac - b^2 = 8 - 4 = 4 \gt 0\qquad f = -x^2 + 4xy - 8y^2\qquad \Rightarrow \text{negative definite}\]</div>
<p>(b) is zero along \(x = y\), so it is not strictly positive. In (d), \(-A\) passes the test, so \(A\) is negative definite.</p>
<div class="ans"><b>Answer</b> Only (c) is positive definite.</div>""",
'6.2':r"""<div class="tx-m">\[A^{-1} = \frac{1}{ac - b^2}\begin{bmatrix}c&-b\\-b&a\end{bmatrix}\quad\Rightarrow\quad p = \frac{c}{ac - b^2},\ q = \frac{-b}{ac - b^2},\ r = \frac{a}{ac - b^2}\]</div>
<p>\(A\) positive definite means \(a \gt 0\) and \(ac - b^2 \gt 0\); then \(c \gt b^2/a \ge 0\) as well.</p>
<div class="tx-m">\[\text{first test: } p = \frac{c}{ac - b^2} \gt 0\ \checkmark\qquad \text{second test: } pr - q^2 = \frac{ac - b^2}{(ac - b^2)^2} = \frac{1}{ac - b^2} \gt 0\ \checkmark\]</div>
<p>Quicker: the eigenvalues of \(A^{-1}\) are \(1/\lambda\), and reciprocals of positive numbers are positive.</p>
<div class="ans"><b>Answer</b> \(A^{-1}\) is positive definite whenever \(A\) is.</div>""",
'6.3':r"""<p>Two positive eigenvalues ⟺ determinant \(\gt 0\) (same sign) and trace \(\gt 0\) (both positive).</p>
<div class="tx-m">\[\begin{array}{lll}
A_2 = \begin{bmatrix}-1&-2\\-2&-5\end{bmatrix} & \det = 5 - 4 = 1 \gt 0,\ \operatorname{trace} = -6 \lt 0 & \text{two negative eigenvalues}\\[6pt]
A_3 = \begin{bmatrix}1&10\\10&100\end{bmatrix} & \det = 100 - 100 = 0 & \text{eigenvalues } 0 \text{ and } 101\\[6pt]
A_4 = \begin{bmatrix}1&10\\10&101\end{bmatrix} & \det = 101 - 100 = 1 \gt 0,\ \operatorname{trace} = 102 \gt 0 & \text{two positive eigenvalues}
\end{array}\]</div>
<div class="ans"><b>Answer</b> Only \(A_4\). \(A_2\) is negative definite and \(A_3\) is only semidefinite.</div>""",
'6.4':r"""<p>\(x^TA^TAx = \lVert Ax\rVert^2 \ge 0\) always, and it is zero only when \(Ax = 0\). So \(A^TA\) is positive definite exactly when \(A\) has independent columns.</p>
<div class="tx-m">\[A = \begin{bmatrix}1&1\\1&2\\2&1\end{bmatrix}:\quad A^TA = \begin{bmatrix}6&5\\5&6\end{bmatrix},\quad 6 \gt 0,\ \det = 36 - 25 = 11 \gt 0\quad\text{positive definite}\]</div>
<div class="tx-m">\[A = \begin{bmatrix}1&1&2\\1&2&1\end{bmatrix}:\quad A^TA = \begin{bmatrix}2&3&3\\3&5&4\\3&4&5\end{bmatrix},\quad D_1 = 2,\ D_2 = 1,\ D_3 = 0\quad\text{semidefinite only}\]</div>
<p>In the second case three columns in \(\R^2\) must be dependent, so the rank is 2 and \(\det(A^TA) = 0\).</p>
<div class="ans"><b>Answer</b> First: positive definite (independent columns). Second: positive semidefinite, not definite.</div>""",
'6.5':r"""<div class="tx-m">\[A:\ D_1 = 2,\ D_2 = 4 - 1 = 3,\ D_3 = 0\quad (\text{every row sums to } 0, \text{ so } A(1,1,1) = 0)\]</div>
<div class="tx-m">\[\text{eigenvalues } 0, 3, 3 \Rightarrow \text{positive semidefinite, not definite}\]</div>
<div class="tx-m">\[B:\ D_1 = 2,\ D_2 = 3,\quad D_3 = 2(4 - 1) + 1(-2 + 1) - 1(-1 + 2) = 6 - 1 - 1 = 4 \gt 0 \Rightarrow \text{positive definite}\]</div>
<div class="tx-m">\[C:\ C = M^2,\ M = \begin{bmatrix}0&1&2\\1&0&1\\2&1&0\end{bmatrix} \text{ symmetric, so } C = M^TM,\quad x^TCx = \lVert Mx\rVert^2\]</div>
<div class="tx-m">\[\det M = 0 - 1(0 - 2) + 2(1 - 0) = 4 \ne 0,\quad \text{so } Mx = 0 \text{ only for } x = 0 \Rightarrow \text{positive definite}\]</div>
<p>\(M\) itself is indefinite (zero diagonal), but squaring squares the eigenvalues.</p>
<div class="ans"><b>Answer</b> \(A\): no (semidefinite). \(B\): yes. \(C\): yes.</div>""",
'6.6':r"""<div class="tx-m">\[A = \begin{bmatrix}a&2&2\\2&a&2\\2&2&a\end{bmatrix}:\quad \begin{aligned}D_1 &= a \gt 0\\ D_2 &= a^2 - 4 \gt 0 \;\Rightarrow\; a \gt 2\\ D_3 &= (a - 2)^2(a + 4) \gt 0 \;\Rightarrow\; a \gt -4,\ a \ne 2\end{aligned}\qquad\text{together: } a \gt 2\]</div>
<p>(The eigenvalues are \(a - 2,\ a - 2,\ a + 4\).)</p>
<div class="tx-m">\[B = \begin{bmatrix}1&2&4\\2&b&8\\4&8&7\end{bmatrix}:\quad \begin{aligned}D_1 &= 1 \gt 0\\ D_2 &= b - 4 \gt 0 \;\Rightarrow\; b \gt 4\\ D_3 &= 1(7b - 64) - 2(14 - 32) + 4(16 - 4b) = 36 - 9b \gt 0 \;\Rightarrow\; b \lt 4\end{aligned}\]</div>
<p>The last two conditions on \(b\) contradict each other.</p>
<div class="ans"><b>Answer</b> \(A\) is positive definite for \(a \gt 2\). \(B\) is never positive definite, for any \(b\).</div>"""}
