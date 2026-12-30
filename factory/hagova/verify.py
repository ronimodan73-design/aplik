# אימות עצמאי של כל התשובות
import sympy as s
x,m,a,k=s.symbols('x m a k',real=True)
R=lambda e:sorted(set(s.Poly(e,x).nroots(n=12)),key=lambda z:(s.re(z)))
real=lambda e:[r for r in s.roots(s.Poly(e,x),multiple=False)] 
def cnt(e): return len([r for r in set(s.real_roots(s.Poly(e,x)))])
g=(x**3-12*x)/4; f=(x**4-8*x**2)/4
print('g=2',cnt(g-2),'g=4',cnt(g-4),'g=3.9',cnt(g-s.Rational(39,10)),'g=-4',cnt(g+4),'g=5',cnt(g-5))
print('f=-3',cnt(f+3),'f=-4',cnt(f+4),'f=0',cnt(f),'f=-1',cnt(f+1),'f=1',cnt(f-1))
for n,e in dict(W=x**4/4-2*x**2+1,wing=x**2*(x-3),wave=(x**3-7*x)/2,lift=x**3/4+1,trap=(x**3+x**2-4*x)/2).items():
    q=s.expand(e.subs(x,-x)); print(n,'even' if q==s.expand(e) else 'odd' if q==s.expand(-e) else 'neither',[e.subs(x,v) for v in(1,-1,2,-2)])
hA=(-7*x**2+19*x)/6; hB=-s.Rational(3,2)*x**2+s.Rational(9,2)*x-1
print('hA',hA.subs(x,1),hA.subs(x,3),'hB',hB.subs(x,2),hB.subs(x,3))
F=(x+1)**2*(x-2); print('F',[F.subs(x,v) for v in(-2,-1,0,1,2,3,10)]); print('H',[((x-1)**2*(x+2)).subs(x,v) for v in(-2,-1,0,1,2)])
print('p4>0',s.solve_univariate_inequality((x+1)*(x-2)**2>0,x)); print('F>0',s.solve_univariate_inequality(F>0,x),'F<0',s.solve_univariate_inequality(F<0,x))
print('int',s.solve(x**2-6*x+5-(x-1),x),s.solve(x**2-2*x-3-(x+1),x), s.solve_univariate_inequality(x**2-6*x+5<x-1,x))
for e in(x**2-7*a*x+10*a**2,x**2-(m+5)*x+4*m+4,k*x**2-(k+2)*x+2,x**2-(m+4)*x+3*m+3,x**2-5*m*x+6*m**2): print(e,s.solve(e,x))
print(s.expand((m+4)**2-4*(3*m+3)),s.expand((m+5)**2-4*(4*m+4)),s.factor((k+2)**2-8*k)); print('q3 lead',s.LC(s.Poly(-(x+2)*(x-1)**2*(x-3)/4,x)),'abs q5 at1',(x*(x-2)*(x+2)).subs(x,1))
