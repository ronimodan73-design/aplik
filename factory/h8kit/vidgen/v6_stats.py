# -*- coding: utf-8 -*-
from common import *
from statistics import median, mean, multimode
from fractions import Fraction

NAME = 'n-stats'

DATA = [30, 20, 10, 30, 40, 20, 30, 10, 30, 20]
SRT = sorted(DATA)
assert len(DATA) == 10 and sum(DATA) == 240 and mean(DATA) == 24
assert multimode(DATA) == [30] and DATA.count(30) == 4 and Fraction(4, 10) == Fraction(40, 100)
assert median(DATA) == 25 and SRT[4] == 20 and SRT[5] == 30
assert {v: DATA.count(v) for v in (10, 20, 30, 40)} == {10: 2, 20: 3, 30: 4, 40: 1}
assert 2 * 10 + 3 * 20 + 4 * 30 + 1 * 40 == 240
assert (240 + 35) / 11 == 25 and (240 + 13) / 11 == 23 and (240 + 24) / 11 == 24
T = [8, 3, 9, 3, 6]
assert sorted(T) == [3, 3, 6, 8, 9] and median(T) == 6 and multimode(T) == [3] and T[2] == 9 and T.count(3) == 2
Q1 = [4, 7, 4, 2, 4, 9]
assert multimode(Q1) == [4] and Q1.count(4) == 3
Q2 = [12, 7, 15, 9, 20, 11, 8]
assert sorted(Q2) == [7, 8, 9, 11, 12, 15, 20] and median(Q2) == 11
Q3 = [4, 9, 6, 1, 7, 3]
assert sorted(Q3) == [1, 3, 4, 6, 7, 9] and median(Q3) == 5
assert 4 * 7 == 28 and 5 + 6 + 9 == 20 and 28 - 20 == 8 and mean([5, 6, 9, 8]) == 7

CW, CG = 72, 12


def card_x(i, xr=1200, n=10):
    """centre x of slot i, slot 0 = rightmost (first in reading order)."""
    return xr - CW / 2 - i * (CW + CG)


_num_cache = {}


def num_img(v, col=CHALK, size=34):
    k = (v, col, size)
    if k not in _num_cache:
        _num_cache[k] = render_line('[%d]' % v, size, col)
    return _num_cache[k]


def cards(values, y, order_from=None, hl=(), xr=1200, hl_col=YEL):
    """draw cards; order_from = list of start slots (for sorting animation)."""
    n = len(values)
    x0 = int(card_x(n - 1, xr) - CW / 2 - 10)
    box = (x0, int(y - 70), xr + 10, int(y + CW + 10))

    def fn(p):
        q = smooth(p)
        img = Image.new('RGBA', ((box[2] - box[0]) * SS, (box[3] - box[1]) * SS), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        pos = []
        for i, v in enumerate(values):
            if order_from is None:
                cx = card_x(i, xr); cy = y
            else:
                a = card_x(order_from[i], xr); b = card_x(i, xr)
                cx = a + (b - a) * q
                cy = y - 55 * math.sin(math.pi * q) * (1 if (order_from[i] - i) % 2 else 0.4) if a != b else y
            col = hl_col if i in hl else CHALK
            r = [(cx - CW / 2 - box[0]) * SS, (cy - box[1]) * SS, (cx + CW / 2 - box[0]) * SS, (cy + CW - box[1]) * SS]
            d.rounded_rectangle(r, radius=10 * SS, outline=col + (255,), width=4 * SS, fill=PILL + (230,))
            pos.append((cx, cy, v, col))
        img = img.resize((box[2] - box[0], box[3] - box[1]), Image.LANCZOS)
        for cx, cy, v, col in pos:
            t, base = num_img(v, col)
            img.alpha_composite(t, (int(cx - box[0] - t.size[0] / 2), int(cy + CW / 2 - box[1] - (base - 34 * 0.34))))
        return img, (box[0], box[1])
    return Anim(fn)


def build():
    S = [title_screen('שכיח, חציון וממוצע')]

    # idea: sort
    s = Screen('הרעיון: קודם מסדרים')
    s.add(Text('דקות קריאה של נועה ב־10 ימים:', RX, 150, 38), dur=1.0, gap=0.2)
    unsorted = s.add(cards(DATA, 210), dur=0.9, gap=0.6)
    s.add(Text('כמה פעמים מופיע 30?', RX, 360, 40), dur=0.9, gap=0.3)
    s.countdown(6)
    s.add(Text('*4* פעמים', RX, 430, 42), dur=0.8, gap=0.6)
    idx = sorted(range(10), key=lambda i: (DATA[i], i))
    s.add(Text('מסדרים מהקטן לגדול:', RX, 505, 38), dur=0.9, gap=0.2)
    s.set_end(unsorted, s.t + 0.05)
    s.add(cards(SRT, 210, order_from=idx), dur=2.8, gap=0.4)
    s.add(Text('עכשיו קל לספור ולמצוא את האמצע', RX, 575, 38), dur=1.0)
    S.append(s.hold(3.5))

    # frequency table + mode + relative frequency
    s = Screen('שכיח ושכיחות יחסית')
    g = Grid(1200, 140, [190, 110, 110, 110, 110, 120], 64)
    s.add(g.shape(2), dur=0.8, gap=0.1)
    s.par(g.text(0, 0, 'ערך', 34, DIM), dur=0.4)
    s.par(g.text(1, 0, 'שכיחות', 34, DIM), dur=0.4)
    s.par(g.text(0, 5, 'סך הכול', 30, DIM), dur=0.4)
    s.wait(0.5)
    for c, v in enumerate((10, 20, 30, 40), start=1):
        s.add(g.text(0, c, '[%d]' % v, 38), dur=0.4, gap=0.05)
    for c, f in enumerate((2, 3, 4, 1), start=1):
        s.add(g.text(1, c, '[%d]' % f, 38), dur=0.4, gap=0.05)
    s.add(g.text(1, 5, '[10]', 38), dur=0.4, gap=0.5)
    s.add(Text('השכיח: הערך שמופיע הכי הרבה. מהו?', RX, 330, 38), dur=1.1, gap=0.3)
    s.countdown(6)
    s.add(Shape([('rrect', (g.xr - 190 - 330 + 4, 140 + 4, g.xr - 190 - 220 - 4, 140 + 124), YEL, 4, 10)]), dur=0.6, gap=0.2)
    s.add(Text('השכיח הוא *30*  (לא 4!)', RX, 390, 40), dur=0.9, gap=0.6)
    s.add(Text('שכיחות יחסית של 30:', RX, 470, 38), dur=0.9, gap=0.2)
    s.add(Text('[{4|10} = 0.4 = *40%*]', RX, 545, 42), dur=1.0, gap=0.2)
    s.add(Text('למה? 4 מתוך 10 ימים', RX, 615, 32, DIM), dur=0.8)
    S.append(s.hold(3.6))

    # median
    s = Screen('חציון: האמצע')
    s.add(cards(SRT, 160, hl=()), dur=0.6, gap=0.3)
    s.add(Text('10 נתונים: אין נתון אחד באמצע', RX, 320, 38), dur=1.0, gap=0.2)
    s.add(Text('מה שני הנתונים באמצע?', RX, 380, 38), dur=0.9, gap=0.3)
    s.countdown(6)
    s.add(cards(SRT, 160, hl=(4, 5)), dur=0.4, gap=0.3)
    s.add(Text('באמצע: 20 ו־30', RX, 455, 38), dur=0.8, gap=0.2)
    s.add(Text('חציון: [{20 + 30|2} = *25*]', RX, 535, 42), dur=1.0, gap=0.2)
    s.add(Text('למה? מספר זוגי של נתונים – ממוצע של שני האמצעיים', RX, 610, 30, DIM), dur=1.1)
    S.append(s.hold(3.6))

    # mean
    s = Screen('ממוצע: סכום חלקי מספר')
    s.add(Text('ממוצע = [{סכום הנתונים|מספר הנתונים}]', RX, 170, 40), dur=1.1, gap=0.4)
    s.add(Text('סכום: [2 · 10 + 3 · 20 + 4 · 30 + 1 · 40 = 240]', RX, 270, 36), dur=1.3, gap=0.3)
    s.add(Text('ממוצע: [{240|10} = *24*]', RX, 360, 42), dur=1.0, gap=0.6)
    s.add(Text('מוסיפים עוד יום: 35 דקות.', RX, 450, 38), dur=1.0, gap=0.1)
    s.add(Text('הממוצע יגדל, יקטן או יישאר?', RX, 510, 38), dur=1.0, gap=0.3)
    s.countdown(6)
    S.append(s.hold(0.3))
    s = Screen('מוסיפים נתון לממוצע')
    s.add(Text('35 גדול מ־24, לכן הממוצע *גדל*', RX, 150, 38), dur=1.1, gap=0.2)
    s.add(Text('בדיקה: [{240 + 35|11} = {275|11} = 25]', RX, 230, 38), dur=1.1, gap=0.6)
    g = Grid(1200, 320, [330, 420], 66)
    s.add(g.shape(4), dur=0.8, gap=0.1)
    s.par(g.text(0, 0, 'הנתון החדש', 32, DIM), dur=0.4)
    s.par(g.text(0, 1, 'הממוצע', 32, DIM), dur=0.4, delay=0.2)
    s.wait(0.5)
    rows = [('גדול מהממוצע', '@גדל@'), ('קטן מהממוצע', '~קטן~'), ('שווה לממוצע', 'לא משתנה')]
    for r, (a, b) in enumerate(rows, start=1):
        s.add(g.text(r, 0, a, 32), dur=0.7, gap=0.1)
        s.add(g.text(r, 1, b, 32), dur=0.6, gap=0.4)
    S.append(s.hold(3.8))

    # trap
    s = Screen('~מוקש~')
    s.add(Text('נתונים: 8, 3, 9, 3, 6', RX, 150, 40), dur=1.0, gap=0.2)
    s.add(Text('פתרון שגוי:', RX, 215, 34, DIM), dur=0.6, gap=0.1)
    s.add(Text('חציון = 9, כי הוא באמצע.  שכיח = 2', RX, 275, 38), dur=1.2, gap=0.3)
    s.add(Text('מצאו 2 טעויות', RX, 345, 40), dur=0.7, gap=0.3)
    s.countdown(8)
    s.add(Text('~1. לא סידרו!~ מסדרים: 3, 3, 6, 8, 9', RX, 430, 38), dur=1.1, gap=0.2)
    s.add(Text('החציון: *6*', RX, 490, 38), dur=0.7, gap=0.4)
    s.add(Text('~2. 2 זה מספר הפעמים.~ השכיח: *3*', RX, 565, 38), dur=1.1)
    S.append(s.hold(3.8))

    # Q1
    s = q_screen(1)
    s.add(Text('נתונים: 4, 7, 4, 2, 4, 9', RX, 150, 40), dur=1.0)
    s.add(Text('מה השכיח?', RX, 210, 40), dur=0.7, gap=0.3)
    s.countdown(6)
    s.add(Text('השכיח: *4*', RX, 300, 42), dur=0.8, gap=0.2)
    s.add(Text('למה? 4 מופיע 3 פעמים – הכי הרבה', RX, 365, 34, DIM), dur=1.0)
    S.append(s.hold(3.5))

    # Q2
    s = q_screen(2)
    s.add(Text('נתונים: 12, 7, 15, 9, 20, 11, 8', RX, 150, 40), dur=1.1)
    s.add(Text('מה החציון?', RX, 210, 40), dur=0.7, gap=0.3)
    s.countdown(6)
    s.add(Text('מסדרים: 7, 8, 9, 11, 12, 15, 20', RX, 300, 40), dur=1.1, gap=0.2)
    s.add(Text('7 נתונים: הרביעי באמצע', RX, 365, 34, DIM), dur=0.9, gap=0.2)
    s.add(Text('החציון: *11*', RX, 430, 42), dur=0.8)
    S.append(s.hold(3.5))

    # Q3
    s = q_screen(3)
    s.add(Text('נתונים: 4, 9, 6, 1, 7, 3', RX, 150, 40), dur=1.0)
    s.add(Text('מה החציון?', RX, 210, 40), dur=0.7, gap=0.3)
    s.countdown(8)
    s.add(Text('מסדרים: 1, 3, 4, 6, 7, 9', RX, 300, 40), dur=1.0, gap=0.2)
    s.add(Text('6 נתונים: באמצע 4 ו־6', RX, 365, 34, DIM), dur=0.9, gap=0.2)
    s.add(Text('החציון: [{4 + 6|2} = *5*]', RX, 445, 42), dur=1.0)
    S.append(s.hold(3.6))

    # Q4 thinking
    s = q_screen(4)
    s.add(Text('הממוצע של 4 מספרים הוא 7.', RX, 150, 40), dur=1.0)
    s.add(Text('שלושה מהם: 5, 6, 9. מה הרביעי?', RX, 210, 40), dur=1.1, gap=0.3)
    s.countdown(8)
    s.add(Text('סכום כל הארבעה: [4 · 7 = 28]', RX, 300, 38), dur=1.0, gap=0.2)
    s.add(Text('סכום השלושה: [5 + 6 + 9 = 20]', RX, 365, 38), dur=1.0, gap=0.2)
    s.add(Text('הרביעי: [28 − 20 = *8*]', RX, 435, 42), dur=0.9, gap=0.2)
    s.add(Text('בדיקה: [{5 + 6 + 9 + 8|4} = {28|4} = 7] @✓@', RX, 525, 36), dur=1.1)
    S.append(s.hold(3.8))

    S.append(end_screen(['שכיח: הערך הנפוץ, לא מספר הפעמים', 'חציון: קודם מסדרים, אחר כך האמצע', 'ממוצע: הסכום חלקי מספר הנתונים']))
    return S
