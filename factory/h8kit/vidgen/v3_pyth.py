# -*- coding: utf-8 -*-
from common import *
import math as _m

NAME = 'n-pyth'

A, B, C = (1, -2), (1, 3), (13, -2)
AB = B[1] - A[1]; AC = C[0] - A[0]
assert (AB, AC) == (5, 12)
assert AB ** 2 + AC ** 2 == 169 and _m.isqrt(169) == 13 and AB * AC / 2 == 30
assert 3 ** 2 + 4 ** 2 == 25
assert 9 ** 2 + 12 ** 2 == 225 and _m.isqrt(225) == 15
assert 17 ** 2 - 8 ** 2 == 225 and 17 ** 2 == 289 and 8 ** 2 == 64
assert 7 ** 2 + 8 ** 2 == 113 and 11 ** 2 == 121

U = 38
X0, Y0 = -1, -3      # grid min
X1, Y1 = 14, 4       # grid max
GX = 40              # left px of x=X0
GY = 180             # top px of y=Y1


def P(x, y):
    return (GX + (x - X0) * U, GY + (Y1 - y) * U)


def grid_shape():
    ops = []
    g = (120, 150, 132)
    for x in range(X0, X1 + 1):
        ops.append(('line', P(x, Y0), P(x, Y1), g, 1.4))
    for y in range(Y0, Y1 + 1):
        ops.append(('line', P(X0, y), P(X1, y), g, 1.4))
    ops.append(('line', P(X0, 0), P(X1, 0), CHALK, 3))
    ops.append(('line', P(0, Y0), P(0, Y1), CHALK, 3))
    ax = P(X1, 0); ay = P(0, Y1)
    ops.append(('polyline', [(ax[0] - 10, ax[1] - 8), ax, (ax[0] - 10, ax[1] + 8)], CHALK, 3))
    ops.append(('polyline', [(ay[0] - 8, ay[1] + 10), ay, (ay[0] + 8, ay[1] + 10)], CHALK, 3))
    return Shape(ops)


def grid_labels():
    out = [Label('[x]', P(X1, 0)[0] - 4, P(X1, 0)[1] + 24, 28, DIM), Label('[y]', P(0, Y1)[0] - 22, P(0, Y1)[1] + 10, 28, DIM)]
    return out


def tri_ops(col=CHALK):
    a, b, c = P(*A), P(*B), P(*C)
    k = 16
    return [('polyline', [a, b, c, a], col, 5),
            ('polyline', [(a[0], a[1] - k), (a[0] + k, a[1] - k), (a[0] + k, a[1])], col, 3)]


def pts_labels():
    a, b, c = P(*A), P(*B), P(*C)
    return [Label('[A]', a[0] - 18, a[1] + 18, 30, YEL), Label('[B]', b[0] + 20, b[1] - 16, 30, YEL),
            Label('[C]', c[0] + 20, c[1] + 18, 30, YEL)]


def dots():
    return Shape([('dot', P(*A), 7, YEL), ('dot', P(*B), 7, YEL), ('dot', P(*C), 7, YEL)])


def count_anim(start, axis, n, col):
    """numbers 1..n appear one by one along a leg (inside the unit squares)."""
    labs = []
    for i in range(1, n + 1):
        if axis == 'y':
            x, y = P(start[0], start[1] + i - 0.5)
            labs.append(Label('[%d]' % i, x - 18, y, 22, col))
        else:
            x, y = P(start[0] + i - 0.5, start[1])
            labs.append(Label('[%d]' % i, x, y + 19, 22, col))
    return labs


def small_tri(a_px, b_px, labs, corner=(520, 470), hyp_lab=None, cols=(BLUE, LAV, CHALK)):
    """right angle at bottom-right corner (x,y); vertical leg a_px up, horizontal leg b_px to the left."""
    x, y = corner
    top = (x, y - a_px); left = (x - b_px, y)
    k = 18
    ops = [('line', (x, y), top, cols[0], 6), ('line', (x, y), left, cols[1], 6), ('line', left, top, cols[2], 5),
           ('polyline', [(x - k, y), (x - k, y - k), (x, y - k)], CHALK, 3)]
    L = [Label(labs[0], x + 30, y - a_px / 2, 34, cols[0]), Label(labs[1], x - b_px / 2, y + 30, 34, cols[1])]
    if labs[2]:
        mx, my = (x - b_px / 2, y - a_px / 2)
        nx, ny = -a_px, -b_px
        nn = _m.hypot(nx, ny)
        L.append(Label(labs[2], mx + nx / nn * 30, my + ny / nn * 30, 34, cols[2]))
    return Shape(ops), L


def build():
    S = [title_screen('מערכת צירים ופיתגורס')]

    # idea: lengths on the grid
    s = Screen('הרעיון: סופרים משבצות')
    s.par(grid_shape(), dur=1.2)
    for l in grid_labels():
        s.par(l, dur=0.4, delay=1.0)
    s.par(dots(), dur=0.5, delay=1.3)
    for l in pts_labels():
        s.par(l, dur=0.5, delay=1.5)
    s.add(Text('[A(1, −2)]   [B(1, 3)]   [C(13, −2)]', RX, 150, 34), dur=1.2, gap=0.3)
    s.add(Shape(tri_ops()), dur=1.4, gap=0.2)
    s.add(Text('צלע על קו של המשבצות:', RX, 215, 38), dur=0.9, gap=0.1)
    s.add(Text('סופרים משבצות', RX, 270, 38), dur=0.7, gap=0.3)
    labs = count_anim(A, 'y', 5, BLUE)
    for i, l in enumerate(labs):
        s.add(l, dur=0.3, gap=0.25)
    s.add(Text('[AB = *5*]', RX, 340, 42), dur=0.7, gap=0.1)
    s.add(Text('או מחסרים: [3 − (−2) = 5]', RX, 400, 34, DIM), dur=0.9, gap=0.4)
    s.add(Text('כמה זה [AC]?', RX, 470, 40), dur=0.7, gap=0.3)
    s.countdown(6)
    labs = count_anim(A, 'x', 12, LAV)
    for l in labs:
        s.add(l, dur=0.2, gap=0.06)
    s.add(Text('[AC = 13 − 1 = *12*]', RX, 545, 42), dur=0.9)
    S.append(s.hold(3.6))

    # example: Pythagoras
    s = Screen('דוגמה: מה אורך [BC]?')
    s.par(grid_shape(), dur=0.8)
    s.par(dots(), dur=0.4, delay=0.6)
    s.par(Shape(tri_ops()), dur=0.8, delay=0.6)
    a, b, c = P(*A), P(*B), P(*C)
    s.par(Label('[5]', a[0] + 22, (a[1] + b[1]) / 2 - 20, 34, BLUE), dur=0.4, delay=1.3)
    s.par(Label('[12]', (a[0] + c[0]) / 2, a[1] + 26, 34, LAV), dur=0.4, delay=1.3)
    s.par(Label('[?]', (b[0] + c[0]) / 2 + 18, (b[1] + c[1]) / 2 - 22, 36, YEL), dur=0.4, delay=1.3)
    s.add(Text('ישר־זווית ב־[A]. פיתגורס:', RX, 150, 38), dur=1.0, gap=0.2)
    s.add(Text('[BC² = AB² + AC²]', RX, 215, 40, DIM), dur=0.9, gap=0.3)
    s.add(Text('[BC² = 5² + 12²]', RX, 280, 40), dur=0.9, gap=0.3)
    s.add(Text('[BC² = 25 + 144 = 169]', RX, 345, 40), dur=1.0, gap=0.4)
    s.add(Text('ומה [BC]?', RX, 410, 40), dur=0.6, gap=0.3)
    s.countdown(6)
    s.add(Text('[BC = √169 = *13*]', RX, 485, 42), dur=1.0, gap=0.2)
    s.add(Text('למה? [13 · 13 = 169]', RX, 545, 34, DIM), dur=0.9)
    S.append(s.hold(3.6))

    # example: area
    s = Screen('דוגמה: מה השטח?')
    s.par(grid_shape(), dur=0.8)
    s.par(Shape([('poly', [P(*A), P(*B), P(*C)], LAV + (70,))] + tri_ops()), dur=0.9, delay=0.5)
    s.par(Shape([('rect', (*P(1, 3), *P(13, -2)), DIM, 2.5, 0)]), dur=0.9, delay=1.6)
    s.par(Label('[5]', a[0] + 22, (a[1] + b[1]) / 2 - 20, 34, BLUE), dur=0.4, delay=1.3)
    s.par(Label('[12]', (a[0] + c[0]) / 2, a[1] + 26, 34, LAV), dur=0.4, delay=1.3)
    s.add(Text('משולש ישר־זווית = חצי מלבן', RX, 150, 38), dur=1.0, gap=0.4)
    s.add(Text('[S = {5 · 12|2}]', RX, 235, 42), dur=0.9, gap=0.3)
    s.add(Text('[S = {60|2} = *30*]', RX, 335, 42), dur=0.9, gap=0.2)
    s.add(Text('השטח: *30* יחידות שטח', RX, 415, 40), dur=0.9)
    S.append(s.hold(3.5))

    # trap
    s = Screen('~מוקש~')
    sh, L = small_tri(150, 360, ['[5]', '[12]', '[?]'], corner=(500, 470))
    s.par(sh, dur=1.0)
    for l in L:
        s.par(l, dur=0.4, delay=0.9)
    s.add(Text('פתרון שגוי:', RX, 150, 34, DIM), dur=0.6, gap=0.1)
    s.add(Text('[BC² = 169]  ←  [BC = 169]', RX, 210, 40), dur=1.0, gap=0.2)
    s.add(Text('[S = 5 · 12 = 60]', RX, 275, 40), dur=0.9, gap=0.3)
    s.add(Text('מה שכחו? 2 דברים', RX, 345, 40), dur=0.8, gap=0.3)
    s.countdown(8)
    s.add(Text('~שכחו שורש:~ [BC = √169 = *13*]', RX, 430, 38), dur=1.0, gap=0.4)
    s.add(Text('~שכחו לחלק ב־2:~ [S = {60|2} = *30*]', RX, 515, 38), dur=1.0)
    S.append(s.hold(3.8))

    # Q1
    s = q_screen(1)
    sh, L = small_tri(180, 240, ['[3]', '[4]', '[?]'], corner=(480, 440))
    s.par(sh, dur=1.0)
    for l in L:
        s.par(l, dur=0.4, delay=0.9)
    s.add(Text('הניצבים: 3 ו־4.', RX, 150, 40), dur=0.9)
    s.add(Text('מה היתר?', RX, 210, 40), dur=0.6, gap=0.3)
    s.countdown(6)
    s.add(Text('[c² = 3² + 4² = 9 + 16 = 25]', RX, 300, 40), dur=1.1, gap=0.3)
    s.add(Text('[c = √25 = *5*]', RX, 365, 42), dur=0.9)
    S.append(s.hold(3.5))

    # Q2
    s = q_screen(2)
    sh, L = small_tri(225, 300, ['[9]', '[12]', '[?]'], corner=(500, 470))
    s.par(sh, dur=1.0)
    for l in L:
        s.par(l, dur=0.4, delay=0.9)
    s.add(Text('הניצבים: 9 ו־12.', RX, 150, 40), dur=0.9)
    s.add(Text('מה היתר?', RX, 210, 40), dur=0.6, gap=0.3)
    s.countdown(6)
    s.add(Text('[c² = 9² + 12² = 81 + 144 = 225]', RX, 300, 38), dur=1.1, gap=0.3)
    s.add(Text('[c = √225 = *15*]', RX, 365, 42), dur=0.9, gap=0.2)
    s.add(Text('למה? [15 · 15 = 225]', RX, 425, 34, DIM), dur=0.8)
    S.append(s.hold(3.5))

    # Q3 reverse
    s = q_screen(3)
    sh, L = small_tri(255, 136, ['[?]', '[8]', '[17]'], corner=(470, 480), cols=(BLUE, LAV, YEL))
    s.par(sh, dur=1.0)
    for l in L:
        s.par(l, dur=0.4, delay=0.9)
    s.add(Text('היתר 17, ניצב אחד 8.', RX, 150, 40), dur=1.0)
    s.add(Text('מה הניצב השני?', RX, 210, 40), dur=0.8, gap=0.3)
    s.countdown(8)
    s.add(Text('[a² + 8² = 17²]', RX, 295, 40), dur=0.9, gap=0.3)
    s.add(Text('[a² = 289 − 64 = 225]', RX, 360, 40), dur=1.0, gap=0.2)
    s.add(Text('למה? מהיתר מחסרים', RX, 420, 34, DIM), dur=0.8, gap=0.3)
    s.add(Text('[a = √225 = *15*]', RX, 485, 42), dur=0.9)
    S.append(s.hold(3.6))

    # Q4 thinking
    s = q_screen(4)
    s.add(Text('משולש עם צלעות 7, 8 ו־11.', RX, 150, 40), dur=1.0)
    s.add(Text('האם הוא ישר־זווית?', RX, 210, 40), dur=0.8, gap=0.3)
    s.countdown(8)
    s.add(Text('בודקים: הצלע הגדולה היא 11', RX, 290, 36, DIM), dur=0.9, gap=0.2)
    s.add(Text('[7² + 8² = 49 + 64 = 113]', RX, 350, 40), dur=1.0, gap=0.2)
    s.add(Text('[11² = 121]', RX, 410, 40), dur=0.7, gap=0.2)
    s.add(Text('[113 ≠ 121]', RX, 470, 40), dur=0.7, gap=0.3)
    s.add(Text('*לא* ישר־זווית', RX, 540, 44), dur=0.9)
    S.append(s.hold(3.8))

    S.append(end_screen(['צלע על קו: סופרים משבצות', 'פיתגורס: [a² + b² = c²]  ואז √', 'שטח: [{ניצב · ניצב|2}]']))
    return S
