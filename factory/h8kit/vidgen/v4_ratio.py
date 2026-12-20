# -*- coding: utf-8 -*-
from common import *

NAME = 'n-ratio'

assert 4 + 3 == 7 and 56 % 7 == 0 and 56 // 7 == 8 and 4 * 8 == 32 and 3 * 8 == 24 and 32 + 24 == 56
assert 56 / 4 == 14
assert 2 + 7 == 9 and 45 // 9 == 5 and 2 * 5 == 10 and 7 * 5 == 35 and 10 + 35 == 45
assert 21 // 3 == 7 and 2 * 7 == 14
assert 5 - 2 == 3 and 18 // 3 == 6 and 5 * 6 == 30 and 2 * 6 == 12 and 30 - 12 == 18
assert 50 % 7 != 0 and 49 % 7 == 0 and 56 % 7 == 0


def fill_labels(cents, val, col=CHALK, size=30):
    return [Label('[%s]' % val, x, y, size, col) for x, y in cents]


def build():
    S = [title_screen('יחס')]

    # idea: parts
    s = Screen('הרעיון: חלקים')
    s.add(Text('בגינה 56 פרחים: ורדים וחמניות.', RX, 150, 40), dur=1.0, gap=0.2)
    s.add(Text('על כל 4 ורדים יש 3 חמניות.', RX, 210, 40), dur=1.0, gap=0.3)
    sh, labs, cents = part_bar([(4, BLUE, 'ורדים'), (3, LAV, 'חמניות')], 1060, 270, box=70)
    s.add(sh, dur=1.4, gap=0.1)
    for l in labs:
        s.par(l, dur=0.5)
    s.wait(0.6)
    s.add(Text('כמה חלקים בסך הכול?', RX, 460, 40), dur=0.9, gap=0.3)
    s.countdown(6)
    s.add(Text('סך הכול: [4 + 3 = *7*] חלקים', RX, 530, 42), dur=0.9, gap=0.4)
    S.append(s.hold(3.5))

    s = Screen('הרעיון: חלק אחד')
    sh, labs, cents = part_bar([(4, BLUE, 'ורדים'), (3, LAV, 'חמניות')], 1060, 200, box=70)
    s.par(sh, dur=0.8)
    for l in labs:
        s.par(l, dur=0.4, delay=0.4)
    s.par(Shape([('line', (1060, 180), (1060 - 7 * 78 - 18 + 8, 180), YEL, 4)]), dur=0.8, delay=0.8)
    s.par(Label('[56]', 1060 - (7 * 78 + 10) / 2, 152, 38, YEL), dur=0.4, delay=1.4)
    s.wait(1.6)
    s.add(Text('56 פרחים מתחלקים ל־7 חלקים שווים.', RX, 350, 38), dur=1.1, gap=0.2)
    s.add(Text('כמה פרחים בכל חלק?', RX, 410, 38), dur=0.8, gap=0.3)
    s.countdown(6)
    s.add(Text('בכל חלק: [{56|7} = *8*]', RX, 485, 42), dur=1.0, gap=0.3)
    for i, l in enumerate(fill_labels(cents, 8)):
        s.add(l, dur=0.25, gap=0.12)
    s.add(Text('ורדים: [4 · 8 = 32]   חמניות: [3 · 8 = 24]', RX, 560, 38), dur=1.2)
    S.append(s.hold(3.5))

    # example: table
    s = Screen('דוגמה: טבלת חלקים')
    s.add(Text('56 פרחים. על כל 4 ורדים יש 3 חמניות.', RX, 145, 36), dur=1.1, gap=0.3)
    g = Grid(1150, 200, [150, 170, 170, 170], 72)
    s.add(g.shape(3), dur=0.9, gap=0.1)
    hdr = ['', 'ורדים', 'חמניות', 'שלם']
    for c in range(1, 4):
        s.par(g.text(0, c, hdr[c], 36, [BLUE, LAV, CHALK][c - 1]), dur=0.4, delay=0.1 * c)
    s.par(g.text(1, 0, 'חלקים', 34, DIM), dur=0.4)
    s.par(g.text(2, 0, 'כמות', 34, DIM), dur=0.4)
    s.wait(0.7)
    for c, v in ((1, '[4]'), (2, '[3]'), (3, '[7]')):
        s.add(g.text(1, c, v, 40), dur=0.5, gap=0.15)
    s.add(g.text(2, 3, '[56]', 40), dur=0.5, gap=0.4)
    s.add(Text('חלק אחד: [{56|7} = 8]', RX, 500, 38), dur=1.0, gap=0.3)
    s.add(g.text(2, 1, '[4 · 8 = *32*]', 34), dur=0.9, gap=0.4)
    s.add(Text('ומה החמניות?', RX, 570, 38), dur=0.7, gap=0.3)
    s.countdown(6)
    s.add(g.text(2, 2, '[3 · 8 = *24*]', 34), dur=0.9, gap=0.4)
    s.add(Text('בדיקה: [32 + 24 = 56] @✓@', 640, 570, 36, align='c'), dur=1.0)
    S.append(s.hold(3.6))

    # trap
    s = Screen('~מוקש~')
    sh, labs, cents = part_bar([(4, BLUE, 'ורדים'), (3, LAV, 'חמניות')], 600, 420, box=56)
    s.par(sh, dur=0.9)
    for l in labs:
        s.par(l, dur=0.4, delay=0.5)
    s.add(Text('56 פרחים. על כל 4 ורדים יש 3 חמניות.', RX, 145, 36), dur=1.0, gap=0.2)
    s.add(Text('פתרון שגוי:', RX, 205, 34, DIM), dur=0.6, gap=0.1)
    s.add(Text('ורדים: [{56|4} = 14]', RX, 270, 40), dur=1.0, gap=0.3)
    s.add(Text('איפה הטעות?', RX, 340, 40), dur=0.7, gap=0.3)
    s.countdown(6)
    s.add(Text('~מחלקים בכל החלקים: [4 + 3 = 7]~', RX, 420, 38), dur=1.1, gap=0.3)
    s.add(Text('~לא ב־4 ולא ב־3!~', RX, 480, 38), dur=0.8, gap=0.3)
    s.add(Text('ורדים: [4 · {56|7} = 4 · 8 = *32*]', RX, 555, 38), dur=1.0)
    S.append(s.hold(3.8))

    # Q1
    s = q_screen(1)
    sh, labs, cents = part_bar([(2, CHALK, 'אדומות'), (7, LAV, 'ירוקות')], 1150, 290, box=58)
    s.add(Text('בשקית 45 סוכריות: אדומות וירוקות.', RX, 145, 38), dur=1.0, gap=0.1)
    s.add(Text('על כל 2 אדומות יש 7 ירוקות. כמה מכל צבע?', RX, 205, 36), dur=1.2, gap=0.1)
    s.par(sh, dur=0.8)
    for l in labs:
        s.par(l, dur=0.4, delay=0.4)
    s.wait(0.9)
    s.countdown(6)
    s.add(Text('מספר החלקים: [2 + 7 = 9]', RX, 430, 36), dur=1.0, gap=0.2)
    s.add(Text('בכל חלק: [{45|9} = 5]', RX, 495, 36), dur=0.9, gap=0.3)
    s.add(Text('אדומות: [2 · 5 = *10*]   ירוקות: [7 · 5 = *35*]', RX, 570, 38), dur=1.1)
    S.append(s.hold(3.6))

    # Q2
    s = q_screen(2)
    sh, labs, cents = part_bar([(3, BLUE, 'חולצות'), (2, LAV, 'מכנסיים')], 1100, 290, box=64)
    s.add(Text('בחנות: על כל 3 חולצות יש 2 מכנסיים.', RX, 145, 38), dur=1.1, gap=0.1)
    s.add(Text('יש 21 חולצות. כמה מכנסיים?', RX, 205, 38), dur=1.0, gap=0.1)
    s.par(sh, dur=0.8)
    for l in labs:
        s.par(l, dur=0.4, delay=0.4)
    s.wait(0.9)
    s.countdown(6)
    s.add(Text('3 חלקים = 21. בחלק אחד: [{21|3} = 7]', RX, 460, 36), dur=1.1, gap=0.3)
    for l in fill_labels(cents, 7, size=28):
        s.par(l, dur=0.3)
    s.add(Text('מכנסיים: [2 · 7 = *14*]', RX, 540, 40), dur=1.0)
    S.append(s.hold(3.6))

    # Q3 difference
    s = q_screen(3)
    sh, labs, cents = part_bar([(5, BLUE, 'תפוחים'), (2, LAV, 'אגסים')], 1060, 285, box=60)
    s.add(Text('בארגז: על כל 5 תפוחים יש 2 אגסים.', RX, 145, 38), dur=1.1, gap=0.1)
    s.add(Text('יש 18 תפוחים יותר מאגסים. כמה מכל סוג?', RX, 205, 36), dur=1.2, gap=0.1)
    s.par(sh, dur=0.8)
    for l in labs:
        s.par(l, dur=0.4, delay=0.4)
    s.wait(0.9)
    s.countdown(8)
    # the 3 extra parts of apples
    x_hi = cents[0][0] + 30; x_lo = cents[2][0] - 30
    s.add(Shape([('rrect', (x_lo - 4, 279, x_hi + 4, 351), YEL, 4, 10)]), dur=0.7, gap=0.1)
    s.add(Text('ההפרש: [5 − 2 = 3] חלקים = 18', RX, 450, 36), dur=1.1, gap=0.2)
    s.add(Text('בחלק אחד: [{18|3} = 6]', RX, 515, 36), dur=0.9, gap=0.2)
    s.add(Text('תפוחים: [5 · 6 = *30*]   אגסים: [2 · 6 = *12*]', RX, 590, 38), dur=1.1)
    S.append(s.hold(3.8))

    # Q4 thinking
    s = q_screen(4)
    sh, labs, cents = part_bar([(4, BLUE, 'ורדים'), (3, LAV, 'חמניות')], 1060, 290, box=60)
    s.add(Text('על כל 4 ורדים יש 3 חמניות.', RX, 145, 38), dur=1.0, gap=0.1)
    s.add(Text('האם יכולים להיות בדיוק 50 פרחים?', RX, 205, 38), dur=1.1, gap=0.1)
    s.par(sh, dur=0.8)
    for l in labs:
        s.par(l, dur=0.4, delay=0.4)
    s.wait(0.9)
    s.countdown(8)
    s.add(Text('כל הפרחים = 7 חלקים שווים', RX, 455, 36), dur=1.0, gap=0.2)
    s.add(Text('50 לא מתחלק ב־7 בלי שארית', RX, 515, 36), dur=1.0, gap=0.2)
    s.add(Text('*לא*. אפשר 49 או 56', RX, 585, 40), dur=0.9)
    S.append(s.hold(3.8))

    S.append(end_screen(['סופרים חלקים: [4 + 3 = 7]', 'חלק אחד = השלם חלקי מספר החלקים', 'בדיקה: הסכום שווה לשלם']))
    return S
