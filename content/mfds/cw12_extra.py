"""Worked solutions for MFDS Unit 1–2 class-work questions whose official key has none.
Keyed by question id in la.legacy.html; pipeline/mfds.py swaps them in (with a note)."""
NEW={
'6.1':"""<p>For a 2 × 2 symmetric matrix [a b ; b c] the complete test is a &gt; 0 <em>and</em> ac − b² &gt; 0, and the form is f = ax² + 2bxy + cy².</p>
<pre class="m">(a) [1 3 ; 3 5]    a = 1 > 0,  ac - b² = 5 - 9 = -4 < 0     f = x² + 6xy + 5y²     indefinite
(b) [1 -1 ; -1 1]  a = 1 > 0,  ac - b² = 1 - 1 =  0         f = x² - 2xy + y² = (x - y)²   semidefinite
(c) [2 3 ; 3 5]    a = 2 > 0,  ac - b² = 10 - 9 = 1 > 0     f = 2x² + 6xy + 5y²    positive definite
(d) [-1 2 ; 2 -8]  a = -1 < 0, ac - b² = 8 - 4 =  4 > 0     f = -x² + 4xy - 8y²    negative definite</pre>
<p>(b) is zero along x = y, so it is not strictly positive. In (d), −A passes the test, so A is negative definite.</p>
<div class="ans"><b>Answer</b> Only (c) is positive definite.</div>""",
'6.2':"""<pre class="m">A⁻¹ = 1/(ac - b²) · [ c  -b ]      so  p = c/(ac - b²),  q = -b/(ac - b²),  r = a/(ac - b²)
                    [ -b  a ]</pre>
<p>A positive definite means a &gt; 0 and ac − b² &gt; 0; then c &gt; b²/a ≥ 0 as well.</p>
<pre class="m">first test:   p = c/(ac - b²) > 0                       ✓
second test:  pr - q² = (ac - b²)/(ac - b²)² = 1/(ac - b²) > 0   ✓</pre>
<p>Quicker: the eigenvalues of A⁻¹ are 1/λ, and reciprocals of positive numbers are positive.</p>
<div class="ans"><b>Answer</b> A⁻¹ is positive definite whenever A is.</div>""",
'6.3':"""<p>Two positive eigenvalues ⟺ determinant &gt; 0 (same sign) and trace &gt; 0 (both positive).</p>
<pre class="m">A2 = [-1 -2 ; -2 -5]    det = 5 - 4 = 1 > 0,   trace = -6 < 0     two NEGATIVE eigenvalues
A3 = [1 10 ; 10 100]    det = 100 - 100 = 0                        eigenvalues 0 and 101
A4 = [1 10 ; 10 101]    det = 101 - 100 = 1 > 0,  trace = 102 > 0  two positive eigenvalues</pre>
<div class="ans"><b>Answer</b> Only A₄. A₂ is negative definite and A₃ is only semidefinite.</div>""",
'6.4':"""<p>xᵀAᵀAx = ‖Ax‖² ≥ 0 always, and it is zero only when Ax = 0. So AᵀA is positive definite exactly when A has independent columns.</p>
<pre class="m">A = [1 1 ; 1 2 ; 2 1]      AᵀA = [ 6 5 ]     6 > 0,  det = 36 - 25 = 11 > 0    positive definite
                                 [ 5 6 ]

A = [1 1 2 ; 1 2 1]        AᵀA = [ 2 3 3 ]   three columns in R² must be dependent,
                                 [ 3 5 4 ]   so rank 2 and det(AᵀA) = 0
                                 [ 3 4 5 ]   D1 = 2, D2 = 1, D3 = 0            semidefinite only</pre>
<div class="ans"><b>Answer</b> First: positive definite (independent columns). Second: positive semidefinite, not definite.</div>""",
'6.5':"""<pre class="m">A:  D1 = 2,  D2 = 4 - 1 = 3,  D3 = 0  (every row sums to 0, so A(1,1,1) = 0)
    eigenvalues 0, 3, 3   ->  positive SEMIdefinite, not definite

B:  D1 = 2,  D2 = 3,  D3 = 2(4 - 1) + 1(-2 + 1) - 1(-1 + 2) = 6 - 1 - 1 = 4 > 0
    all three positive  ->  positive definite

C = M² with M = [0 1 2 ; 1 0 1 ; 2 1 0] symmetric, so C = MᵀM and xᵀCx = ‖Mx‖²
    det M = 0 - 1(0 - 2) + 2(1 - 0) = 4 ≠ 0, so Mx = 0 only for x = 0  ->  positive definite</pre>
<p>M itself is indefinite (zero diagonal), but squaring squares the eigenvalues.</p>
<div class="ans"><b>Answer</b> A: no (semidefinite). B: yes. C: yes.</div>""",
'6.6':"""<pre class="m">A = [a 2 2 ; 2 a 2 ; 2 2 a]
D1 = a > 0
D2 = a² - 4 > 0            =>  a > 2
D3 = (a - 2)²(a + 4) > 0   =>  a > -4, a ≠ 2        together:  a > 2
(eigenvalues are a - 2, a - 2, a + 4)

B = [1 2 4 ; 2 b 8 ; 4 8 7]
D1 = 1 > 0
D2 = b - 4 > 0             =>  b > 4
D3 = 1(7b - 64) - 2(14 - 32) + 4(16 - 4b) = 36 - 9b > 0   =>  b < 4</pre>
<p>The last two conditions on b contradict each other.</p>
<div class="ans"><b>Answer</b> A is positive definite for a &gt; 2. B is never positive definite, for any b.</div>"""}
