# -*- coding: utf-8 -*-
from common import *

POS = {'UR': lambda t: (0, t), 'UL': lambda t: (t, 180), 'LL': lambda t: (180, 180 + t), 'LR': lambda t: (180 + t, 360)}


class Para:
    def __init__(self, theta, P=(430, 250), Yb=470, xl=50, xr=640, ext=85):
        self.t = theta
        self.P = P
        self.Q = (P[0] - (Yb - P[1]) / math.tan(math.radians(theta)), Yb)
        self.xl, self.xr = xl, xr
        top = ray_pt(P, theta, ext)
        bot = ray_pt(self.Q, 180 + theta, ext)
        self.lines = [('line', (xl, P[1]), (xr, P[1]), CHALK, 5), ('line', (xl, Yb), (xr, Yb), CHALK, 5)]
        self.marks = []
        for y in (P[1], Yb):
            x = xr - 40
            self.marks.append(('polyline', [(x - 10, y - 11), (x + 4, y), (x - 10, y + 11)], CHALK, 4))
        self.trans = [('line', top, bot, CHALK, 5)]

    def pt(self, which):
        return self.P if which == 'P' else self.Q

    def arc(self, which, pos, col, r=40, lw=6, c=None):
        a1, a2 = POS[pos](self.t)
        return ('arc', c or self.pt(which), r, a1, a2, col, lw)

    def wedge(self, which, pos, col, r=40):
        a1, a2 = POS[pos](self.t)
        return ('pie', self.pt(which), r, a1, a2, col + (70,))

    def lab(self, which, pos, txt, col=CHALK, size=32):
        a1, a2 = POS[pos](self.t)
        wd = a2 - a1
        R = 78 if wd < 60 else 70
        x, y = ray_pt(self.pt(which), (a1 + a2) / 2, R)
        return Label(txt, x, y, size, col)

    def base_shape(self):
        return Shape(self.lines + self.marks + self.trans)


def nonpara():
    """bottom line horizontal, transversal up-ray at 106°, top line tilted 34°: corresponding angles 106° (bottom) and 72° (top)."""
    Q = (390, 500)
    L = 230
    P = ray_pt(Q, 106, L)
    ops = [('line', (60, Q[1]), (640, Q[1]), CHALK, 5)]
    a = ray_pt(P, 34, 260); b = ray_pt(P, 214, 270)
    ops.append(('line', b, a, CHALK, 5))
    ops.append(('line', ray_pt(Q, 286, 80), ray_pt(P, 106, 70), CHALK, 5))
    arcs = [('arc', Q, 42, 0, 106, BLUE, 6), ('arc', P, 42, 34, 106, LAV, 6)]
    labs = [Label('[106°]', *ray_pt(Q, 53, 82), 32), Label('[72°]', *ray_pt(P, 70, 84), 32)]
    return Shape(ops), Shape(arcs), labs


def build():
    S = []
    S.append(title_screen('זוויות בין ישרים מקבילים'))

    # 2 idea
    s = Screen('הרעיון')
    f = Para(50)
    s.par(f.base_shape(), dur=1.4)
    s.add(Text('החותך חוצה שני ישרים מקבילים', RX, 150, 40), dur=1.0, gap=0.4)
    s.par(Shape([f.wedge('P', 'UR', BLUE, r=42), f.arc('P', 'UR', BLUE, r=42), f.wedge('P', 'LL', BLUE, r=42), f.arc('P', 'LL', BLUE, r=42)]), dur=0.7)
    s.par(Shape([f.arc('P', 'UL', LAV, r=28), f.arc('P', 'LR', LAV, r=28)]), dur=0.7, delay=0.4)
    s.par(f.lab('P', 'UR', '[50°]'), dur=0.4, delay=0.8)
    s.par(f.lab('P', 'LL', '[50°]'), dur=0.4, delay=0.8)
    qa = s.par(f.lab('P', 'UL', '?'), dur=0.4, delay=1.0)
    qb = s.par(f.lab('P', 'LR', '?'), dur=0.4, delay=1.0)
    s.wait(0.6)
    s.add(Text('החדות: [50°]. כמה הקהות?', RX, 215, 40), dur=1.0, gap=0.3)
    s.countdown(6)
    s.set_end(qa, s.t + 0.5); s.set_end(qb, s.t + 0.5)
    s.add(Text('[180° − 50° = *130°*]', RX, 290, 42), dur=1.0, gap=0.2)
    s.par(f.lab('P', 'UL', '*[130°]*'), dur=0.5)
    s.par(f.lab('P', 'LR', '*[130°]*'), dur=0.5)
    s.add(Text('למה? צמודות – ביחד [180°]', RX, 350, 34, DIM), dur=0.9, gap=0.9)
    s.add(Text('אותו שיפוע בשני הישרים...', RX, 430, 40), dur=1.0, gap=0.2)

    def slide(p, f=f):
        q = smooth(p)
        c = (f.P[0] + (f.Q[0] - f.P[0]) * q, f.P[1] + (f.Q[1] - f.P[1]) * q)
        ops = [('pie', c, 42, 0, 50, BLUE + (70,)), ('pie', c, 42, 180, 230, BLUE + (70,)),
               f.arc('P', 'UR', BLUE, r=42, c=c), f.arc('P', 'LL', BLUE, r=42, c=c), f.arc('P', 'UL', LAV, r=28, c=c), f.arc('P', 'LR', LAV, r=28, c=c)]
        return Shape(ops + [('line', (40, 120), (40, 121), (0, 0, 0, 0), 1), ('line', (650, 560), (650, 561), (0, 0, 0, 0), 1)]).final()
    s.add(Anim(slide), dur=2.4, gap=0.2)
    s.add(Text('אילו זוויות יש למטה?', RX, 495, 40), dur=0.9, gap=0.3)
    s.countdown(6)
    s.add(Text('*אותן זוויות בדיוק!*', RX, 560, 40), dur=1.0, gap=0.2)
    for k, (pos, tx) in enumerate((('UR', '[50°]'), ('LL', '[50°]'), ('UL', '[130°]'), ('LR', '[130°]'))):
        s.par(f.lab('Q', pos, tx), dur=0.4, delay=-1.0 + 0.2 * k)
    S.append(s.hold(3.5))

    # 3 names
    s = Screen('4 שמות – 2 כללים')
    f = Para(50)
    s.par(f.base_shape(), dur=0.9)
    pairs = [
        ('מתאימות – *שוות*', 'אותו מקום בשני הצמתים', [('P', 'UR'), ('Q', 'UR')]),
        ('מתחלפות – *שוות*', 'בין הישרים, משני צדי החותך', [('P', 'LL'), ('Q', 'UR')]),
        ('קודקודיות – *שוות*', 'זו מול זו באותו צומת', [('P', 'UR'), ('P', 'LL')]),
        ('צמודות – ביחד *[180°]*', 'זו ליד זו, על אותו ישר', [('P', 'UR'), ('P', 'UL')]),
    ]
    y = 150
    hl = []
    for i, (a, b, pr) in enumerate(pairs):
        col = BLUE if i < 3 else LAV
        ops = []
        for w, pos in pr:
            ops += [f.wedge(w, pos, col, r=44), f.arc(w, pos, col, r=44, lw=6)]
        hl.append(s.par(Shape(ops), dur=0.7, delay=0.3))
        s.add(Text(a, RX, y, 42), dur=0.9, gap=0.1)
        s.add(Text(b, RX, y + 48, 31, DIM), dur=0.8, gap=1.5)
        y += 118
    for k in range(3):
        s.set_end(hl[k], [it[0] for it in s.items if it[2] is hl[k + 1]][0])
    s.set_end(hl[3], s.t + 0.2)
    S.append(s.hold(3.0))

    # 3b quick check (the child names a pair)
    s = Screen('בדיקה קטנה')
    f = Para(50)
    s.par(f.base_shape(), dur=0.9)
    s.par(Shape([f.wedge('P', 'LR', LAV, r=46), f.arc('P', 'LR', LAV, r=46), f.wedge('Q', 'UR', BLUE, r=46), f.arc('Q', 'UR', BLUE, r=46)]), dur=0.7, delay=0.6)
    s.add(Text('שתי הזוויות הצבועות:', RX, 160, 40), dur=0.9)
    s.add(Text('שוות או ביחד [180°]?', RX, 220, 40), dur=0.9, gap=0.3)
    s.countdown(6)
    s.add(Text('*ביחד [180°]*', RX, 300, 42), dur=1.0, gap=0.3)
    s.add(Text('למה? אחת חדה ואחת קהה', RX, 360, 34, DIM), dur=0.9, gap=0.3)
    s.add(Text('[50° + 130° = 180°]', RX, 420, 38), dur=0.9)
    s.par(f.lab('P', 'LR', '[130°]'), dur=0.5, delay=-1.0)
    s.par(f.lab('Q', 'UR', '[50°]'), dur=0.5, delay=-1.0)
    S.append(s.hold(3.5))

    # 4 example
    s = Screen('דוגמה')
    f = Para(50)
    s.par(f.base_shape(), dur=0.9)
    s.par(Shape([f.arc('P', 'LL', CHALK)]), dur=0.5, delay=0.9)
    s.par(f.lab('P', 'LL', '[50°]'), dur=0.4, delay=1.2)
    s.par(Shape([f.arc('Q', 'UR', BLUE), f.arc('Q', 'LR', LAV, r=46)]), dur=0.6, delay=1.6)
    s.par(f.lab('Q', 'UR', '[x]', BLUE), dur=0.4, delay=2.0)
    s.par(f.lab('Q', 'LR', '[y]', LAV), dur=0.4, delay=2.0)
    s.add(Text('נתון: ישרים מקבילים, זווית [50°]', RX, 140, 38), dur=1.0)
    s.add(Text('מבקשים: [x] ו־[y]', RX, 200, 38), dur=0.9, gap=0.6)
    T = Table2(s, RX, 270, w1=230, w2=360, rh=76, rows=2)
    T.row('[x = *50°*]', 'מתחלפות בין מקבילים', gap=0.8)
    s.add(Text('ועכשיו: כמה [y]?', RX, 500, 38), dur=0.9, gap=0.2)
    s.countdown(6)
    T.row('[y = *130°*]', 'צמודה ל־x: [180° − 50°]', gap=0.3)
    S.append(s.hold(3.8))

    # 5 trap
    s = Screen('~מוקש~')
    f = Para(50)
    s.par(f.base_shape(), dur=0.8)
    s.par(Shape([f.arc('Q', 'UR', BLUE), f.arc('Q', 'LR', LAV, r=46)]), dur=0.6, delay=0.7)
    s.par(f.lab('Q', 'UR', '[50°]'), dur=0.4, delay=1.1)
    s.par(f.lab('Q', 'LR', '[y]', LAV), dur=0.4, delay=1.1)
    s.add(Text('פתרון שגוי:', RX, 145, 38, DIM), dur=0.7, gap=0.2)
    s.add(Text('תשובה: [y = 50°], כי הזוויות שוות', RX, 205, 40), dur=1.0, gap=0.4)
    s.add(Text('איפה הטעות?', RX, 270, 40), dur=0.7, gap=0.2)
    s.countdown(6)
    s.add(Text('~הזווית [y] קהה, [50°] חדה – לא שוות!~', RX, 350, 40), dur=1.1, gap=0.4)
    s.add(Text('שוות: חדה = חדה, קהה = קהה', RX, 420, 38), dur=1.0, gap=0.4)
    s.add(Text('~צמודות – ביחד [180°], לא שוות~', RX, 490, 38), dur=1.0, gap=0.3)
    S.append(s.hold(3.8))

    # 6 Q1 easy
    s = q_screen(1)
    f = Para(65)
    s.par(f.base_shape(), dur=0.9)
    s.par(Shape([f.arc('P', 'UR', CHALK)]), dur=0.4, delay=0.9)
    s.par(f.lab('P', 'UR', '[65°]'), dur=0.4, delay=1.1)
    s.par(Shape([f.arc('Q', 'UR', BLUE)]), dur=0.4, delay=1.4)
    s.par(f.lab('Q', 'UR', '[a]', BLUE), dur=0.4, delay=1.6)
    s.add(Text('הישרים מקבילים.', RX, 150, 40), dur=0.8)
    s.add(Text('כמה [∢a]? כתבו גם נימוק.', RX, 210, 40), dur=1.0, gap=0.3)
    s.countdown(6)
    T = Table2(s, RX, 300, w1=230, w2=360, rh=76, rows=1)
    T.row('[∢a = *65°*]', 'מתאימות בין מקבילים')
    S.append(s.hold(3.5))

    # 7 Q2 medium
    s = q_screen(2)
    f = Para(40, P=(470, 250))
    s.par(f.base_shape(), dur=0.9)
    s.par(Shape([f.arc('P', 'UL', CHALK, r=46)]), dur=0.4, delay=0.9)
    s.par(f.lab('P', 'UL', '[140°]'), dur=0.4, delay=1.1)
    s.par(Shape([f.arc('Q', 'UR', BLUE, r=50)]), dur=0.4, delay=1.4)
    s.par(f.lab('Q', 'UR', '[b]', BLUE), dur=0.4, delay=1.6)
    s.add(Text('הישרים מקבילים.', RX, 150, 40), dur=0.8)
    s.add(Text('כמה [∢b]? כתבו גם נימוק.', RX, 210, 40), dur=1.0, gap=0.3)
    s.countdown(6)
    T = Table2(s, RX, 300, w1=250, w2=340, rh=80, rows=2)
    s.par(Shape([f.arc('P', 'UR', BLUE, r=50)]), dur=0.5, delay=1.0)
    s.par(f.lab('P', 'UR', '[40°]', BLUE), dur=0.4, delay=1.4)
    T.row('[180° − 140° = 40°]', 'צמודה ל־[140°]', csize=32)
    T.row('[∢b = *40°*]', 'מתאימה לה, בין מקבילים')
    S.append(s.hold(3.8))

    # 8 Q3 hard
    s = q_screen(3)
    f = Para(80, P=(380, 250))
    s.par(f.base_shape(), dur=0.9)
    s.par(Shape([f.arc('P', 'UR', BLUE), f.arc('P', 'UL', LAV, r=46)]), dur=0.5, delay=0.9)
    s.par(Label('[x]', *ray_pt(f.P, 40, 80), 34, BLUE), dur=0.4, delay=1.3)
    s.par(Label('[x + 20°]', *ray_pt(f.P, 150, 112), 32, LAV), dur=0.4, delay=1.3)
    s.add(Text('שתי הזוויות צמודות.', RX, 150, 40), dur=0.9)
    s.add(Text('מצאו את [x].', RX, 210, 40), dur=0.8, gap=0.3)
    s.countdown(8)
    T = Table2(s, RX, 290, w1=260, w2=370, rh=82, rows=3)
    T.row('[x + x + 20° = 180°]', 'צמודות – ביחד [180°]', csize=32, rsize=30)
    T.row('[2x = 160°]', 'מחסרים [20°] משני האגפים', csize=34, rsize=28)
    T.row('[x = {160°|2} = *80°*]', 'מחלקים ב־2', csize=34, rsize=30)
    S.append(s.hold(4.0))

    # 9 Q4 thinking
    s = q_screen(4)
    lines_, arcs, labs = nonpara()
    s.par(lines_, dur=1.0)
    s.par(arcs, dur=0.6, delay=1.0)
    for l in labs:
        s.par(l, dur=0.4, delay=1.4)
    s.add(Text('זווית אחת [72°].', RX, 150, 40), dur=0.9)
    s.add(Text('הזווית המתאימה לה [106°].', RX, 210, 40), dur=1.0)
    s.add(Text('האם הישרים מקבילים?', RX, 270, 40), dur=0.9, gap=0.3)
    s.countdown(8)
    T = Table2(s, RX, 350, w1=230, w2=360, rh=80, rows=2)
    T.row('*לא מקבילים*', 'בין מקבילים מתאימות שוות', csize=36, rsize=30)
    T.row('[72° ≠ 106°]', 'כאן הן לא שוות', csize=36)
    S.append(s.hold(4.0))

    S.append(end_screen(['מתאימות, מתחלפות, קודקודיות – שוות', 'צמודות – ביחד [180°]', 'חדה = חדה, קהה = קהה']))
    return S


NAME = 'n-parallel'
