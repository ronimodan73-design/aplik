# -*- coding: utf-8 -*-
from common import *

NAME = 'n-percent'

assert 160 * 25 / 100 == 40 and 160 / 4 == 40 and 160 * 25 == 4000
assert 240 * 15 / 100 == 36 and 240 * 15 == 3600 and 240 - 36 == 204
assert 350 * 10 / 100 == 35
assert 80 * 25 / 100 == 20 and 80 - 20 == 60 and 80 * 25 == 2000
assert 18 / 3 == 6 and 6 * 10 == 60 and 60 * 30 / 100 == 18
assert 100 - 20 == 80 and 80 * 10 / 100 == 8 and 80 - 8 == 72 and 100 - 72 == 28

GX, GY, SQ = 70, 160, 34   # 10x10 grid, 340 px


def sq_rect(k):
    """k-th square, filled right-to-left, top-to-bottom."""
    r, c = divmod(k, 10)
    x1 = GX + 10 * SQ - c * SQ
    y0 = GY + r * SQ
    return (x1 - SQ + 3, y0 + 3, x1 - 3, y0 + SQ - 3)


def grid100():
    ops = [('rrect', sq_rect(k), (120, 150, 132), 1.5, 3) for k in range(100)]
    return Shape(ops)


def fill(k0, k1, col):
    def fn(p):
        n = k0 + int(round((k1 - k0) * smooth(p)))
        ops = [('frect', sq_rect(k), col + (200,)) for k in range(k0, max(n, k0 + 1))]
        ops += [('line', (GX - 5, GY - 5), (GX - 4, GY - 4), (0, 0, 0, 0), 1), ('line', (GX + 10 * SQ + 5, GY + 10 * SQ + 5), (GX + 10 * SQ + 4, GY + 10 * SQ + 4), (0, 0, 0, 0), 1)]
        if n <= k0:
            ops = ops[-2:]
        return Shape(ops, chalk=False).final()
    return Anim(fn)


def build():
    S = [title_screen('אחוזים')]

    # idea
    s = Screen('הרעיון: 100% = השלם')
    s.par(grid100(), dur=1.4)
    s.add(Text('כל 100 המשבצות = השלם = 100%', RX, 150, 38), dur=1.1, gap=0.4)
    s.add(fill(0, 25, BLUE), dur=2.0, gap=0.2)
    s.add(Text('25 משבצות מתוך 100 = *25%*', RX, 215, 38), dur=1.0, gap=0.2)
    s.add(Text('[25%] זה רבע מהשלם', RX, 275, 34, DIM), dur=0.9, gap=0.5)
    s.add(Text('ו־50%? כמה משבצות?', RX, 350, 40), dur=0.9, gap=0.3)
    s.countdown(6)
    s.add(fill(25, 50, LAV), dur=1.6, gap=0.2)
    s.add(Text('*50* משבצות: חצי מהשלם', RX, 425, 40), dur=1.0, gap=0.5)
    s.add(Text('חלק = [{אחוז · שלם|100}]', RX, 525, 42), dur=1.1)
    S.append(s.hold(3.6))

    # example 1
    s = Screen('דוגמה: חלק מהשלם')
    s.add(Text('בטיול 160 מטיילים. 25% מהם ילדים.', RX, 145, 38), dur=1.2, gap=0.1)
    s.add(Text('כמה ילדים בטיול?', RX, 205, 38), dur=0.8, gap=0.3)
    g = Grid(1150, 250, [200, 200, 200], 66)
    s.add(g.shape(2), dur=0.8, gap=0.1)
    for c, h in enumerate(['שלם', 'חלק', 'אחוז']):
        s.par(g.text(0, c, h, 34, DIM), dur=0.4, delay=0.1 * c)
    s.wait(0.5)
    s.add(g.text(1, 0, '[160]', 38), dur=0.5, gap=0.1)
    s.add(g.text(1, 1, '?', 38, YEL), dur=0.4, gap=0.1)
    s.add(g.text(1, 2, '[25%]', 38), dur=0.5, gap=0.5)
    s.add(Text('איך מוצאים את החלק?', RX, 445, 38), dur=0.8, gap=0.3)
    s.countdown(6)
    s.add(Text('חלק: [{160 · 25|100} = {4000|100} = *40*]', RX, 525, 40), dur=1.2, gap=0.2)
    s.add(Text('בטיול *40* ילדים. בדיקה: רבע מ־160 @✓@', RX, 600, 36), dur=1.0)
    S.append(s.hold(3.5))

    # example 2 discount
    s = Screen('דוגמה: הנחה')
    s.add(Text('אוזניות במחיר [240 ₪]. הנחה של 15%.', RX, 145, 38), dur=1.2, gap=0.1)
    s.add(Text('מה המחיר אחרי ההנחה?', RX, 205, 38), dur=0.9, gap=0.4)
    s.add(Text('שלב 1, ההנחה: [{240 · 15|100} = {3600|100} = 36 ₪]', RX, 295, 38), dur=1.3, gap=0.2)
    s.add(Text('למה? ההנחה היא 15% מהמחיר', RX, 365, 32, DIM), dur=0.9, gap=0.4)
    s.add(Text('שלב 2: מה עושים עם 36?', RX, 435, 38), dur=0.9, gap=0.3)
    s.countdown(6)
    s.add(Text('מחסרים: [240 ₪ − 36 ₪ = *204 ₪*]', RX, 520, 40), dur=1.1, gap=0.2)
    s.add(Text('המחיר אחרי ההנחה: [*204 ₪*]', RX, 585, 38), dur=1.0)
    S.append(s.hold(3.6))

    # trap
    s = Screen('~מוקש~')
    s.add(Text('אוזניות ב־[240 ₪], הנחה של 15%.', RX, 145, 38), dur=1.1, gap=0.1)
    s.add(Text('פתרון שגוי:', RX, 205, 34, DIM), dur=0.6, gap=0.1)
    s.add(Text('ההנחה: [{240 · 15|100} = 36]. המחיר: [36 ₪]', RX, 270, 40), dur=1.2, gap=0.3)
    s.add(Text('מה לא בסדר?', RX, 345, 40), dur=0.7, gap=0.3)
    s.countdown(6)
    s.add(Text('~36 זו ההנחה, לא המחיר!~', RX, 425, 40), dur=1.0, gap=0.3)
    s.add(Text('~אחרי שמוצאים הנחה – מחסרים~', RX, 490, 38), dur=1.0, gap=0.3)
    s.add(Text('המחיר: [240 ₪ − 36 ₪ = *204 ₪*]', RX, 560, 40), dur=1.0)
    S.append(s.hold(3.8))

    # Q1
    s = q_screen(1)
    s.add(Text('בספרייה 350 ספרים.', RX, 150, 40), dur=0.9)
    s.add(Text('10% מהם ספרי קומיקס. כמה?', RX, 210, 40), dur=1.0, gap=0.3)
    s.countdown(6)
    s.add(Text('חלק: [{350 · 10|100} = *35*]', RX, 305, 42), dur=1.1, gap=0.2)
    s.add(Text('דרך קצרה: 10% = מחלקים ב־10', RX, 380, 34, DIM), dur=1.0, gap=0.2)
    s.add(Text('*35* ספרי קומיקס', RX, 445, 40), dur=0.9)
    S.append(s.hold(3.5))

    # Q2
    s = q_screen(2)
    s.add(Text('ספר במחיר [80 ₪]. הנחה של 25%.', RX, 150, 40), dur=1.1)
    s.add(Text('מה המחיר אחרי ההנחה?', RX, 210, 40), dur=0.9, gap=0.3)
    s.countdown(6)
    s.add(Text('ההנחה: [{80 · 25|100} = 20 ₪]', RX, 305, 40), dur=1.1, gap=0.3)
    s.add(Text('המחיר: [80 ₪ − 20 ₪ = *60 ₪*]', RX, 385, 40), dur=1.1)
    S.append(s.hold(3.5))

    # Q3 reverse
    s = q_screen(3)
    s.par(grid100(), dur=1.2)
    s.add(Text('בפארק 18 עצי זית.', RX, 150, 40), dur=0.9)
    s.add(Text('הם 30% מכל העצים.', RX, 210, 40), dur=0.9)
    s.add(Text('כמה עצים יש בפארק?', RX, 270, 40), dur=0.9, gap=0.3)
    s.countdown(8)
    s.add(fill(0, 30, BLUE), dur=1.4, gap=0.1)
    s.add(Text('30% מהעצים: 18', RX, 345, 40), dur=0.8, gap=0.2)
    s.add(Text('10% מהעצים: [{18|3} = 6]', RX, 415, 40), dur=0.9, gap=0.2)
    s.add(Text('100% מהעצים: [6 · 10 = *60*]', RX, 490, 40), dur=0.9, gap=0.2)
    s.add(Text('בפארק *60* עצים', RX, 560, 40), dur=0.9)
    S.append(s.hold(3.8))

    # Q4 thinking
    s = q_screen(4)
    s.add(Text('הנחה של 20%, ואחר כך עוד 10%', RX, 150, 40), dur=1.1)
    s.add(Text('מהמחיר החדש. זה כמו 30% הנחה?', RX, 210, 40), dur=1.1, gap=0.3)
    s.countdown(8)
    s.add(Text('בודקים על מחיר של [100 ₪]:', RX, 295, 36, DIM), dur=1.0, gap=0.2)
    s.add(Text('אחרי 20%: [100 − 20 = 80]', RX, 355, 38), dur=1.0, gap=0.2)
    s.add(Text('10% מ־80 הם 8: [80 − 8 = 72]', RX, 415, 38), dur=1.0, gap=0.2)
    s.add(Text('סך ההנחה: [100 ₪ − 72 ₪ = 28 ₪], כלומר 28%', RX, 475, 36), dur=1.1, gap=0.3)
    s.add(Text('*לא*. זה רק 28%, לא 30%', RX, 550, 42), dur=1.0)
    S.append(s.hold(3.8))

    S.append(end_screen(['100% = כל השלם', 'חלק = [{אחוז · שלם|100}]', 'הנחה: מוצאים ואז מחסרים']))
    return S
