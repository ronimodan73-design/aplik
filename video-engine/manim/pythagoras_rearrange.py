from manim import *
A, B = 1.65, 2.2  # 3:4 ratio
PINK, GREEN, BLUE, GOLD_ = "#ff5fa2", "#3ddc84", "#4ea8ff", "#ffd166"
class Pyth(Scene):
    def construct(self):
        self.camera.background_color = "#0b1020"
        S = A + B
        sq = Square(S, color=WHITE, stroke_width=4).shift(LEFT*3.1+UP*0.55)
        o = sq.get_corner(DL)
        def tri(p, q, r): return Polygon(p, q, r, color=WHITE, stroke_width=3, fill_color="#f4efe2", fill_opacity=0.9)
        # layout 1: four triangles around tilted c^2 square
        P = lambda x, y: o + RIGHT*x + UP*y
        t1 = tri(P(0,0), P(A,0), P(0,B)); t2 = tri(P(S,0), P(S,A), P(A,0))
        t3 = tri(P(S,S), P(B,S), P(S,A)); t4 = tri(P(0,S), P(0,B), P(B,S))
        c2 = Polygon(P(A,0), P(S,A), P(B,S), P(0,B), color=BLUE, fill_color=BLUE, fill_opacity=0.55, stroke_width=0)
        self.play(Create(sq), run_time=0.8)
        self.play(LaggedStart(*[FadeIn(t, shift=0.3*UP) for t in (t1, t2, t3, t4)], lag_ratio=0.25), run_time=1.6)
        self.play(FadeIn(c2), run_time=0.6)
        lc = MathTex("c^2", color=BLUE, font_size=72).move_to(c2)
        self.play(Write(lc))
        self.wait(0.6)
        # copy square to the right: rearranged
        sq2 = sq.copy().shift(RIGHT*6.2)
        o2 = sq2.get_corner(DL); Q = lambda x, y: o2 + RIGHT*x + UP*y
        u1 = tri(Q(0,0), Q(A,0), Q(0,B)); u2 = tri(Q(A,B), Q(0,B), Q(A,0))
        u3 = tri(Q(A,B), Q(S,B), Q(A,S)); u4 = tri(Q(S,S), Q(A,S), Q(S,B))
        a2 = Polygon(Q(0,B), Q(A,B), Q(A,S), Q(0,S), color=PINK, fill_color=PINK, fill_opacity=0.6, stroke_width=0)
        b2 = Polygon(Q(A,0), Q(S,0), Q(S,B), Q(A,B), color=GREEN, fill_color=GREEN, fill_opacity=0.6, stroke_width=0)
        self.play(Create(sq2), run_time=0.6)
        self.play(*[ReplacementTransform(s.copy(), d) for s, d in zip((t1, t2, t3, t4), (u1, u2, u3, u4))], run_time=2.2)
        self.play(FadeIn(a2), FadeIn(b2), run_time=0.6)
        la = MathTex("a^2", color=PINK, font_size=60).move_to(a2); lb = MathTex("b^2", color=GREEN, font_size=60).move_to(b2)
        self.play(Write(la), Write(lb))
        self.wait(0.5)
        eq = MathTex("a^2", "+", "b^2", "=", "c^2", font_size=84).to_edge(DOWN, buff=0.25)
        eq[0].set_color(PINK); eq[2].set_color(GREEN); eq[4].set_color(BLUE)
        self.play(TransformFromCopy(la, eq[0]), TransformFromCopy(lb, eq[2]), TransformFromCopy(lc, eq[4]), FadeIn(eq[1]), FadeIn(eq[3]), run_time=1.5)
        self.play(Circumscribe(eq, color=GOLD_), run_time=1.2)
        self.wait(1.5)
