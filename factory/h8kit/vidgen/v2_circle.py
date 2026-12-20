# -*- coding: utf-8 -*-
from common import *

NAME = 'n-circle'

# ---- verify every number
assert round(2 * 3.14 * 6, 2) == 37.68
assert round(3.14 * 6 * 6, 2) == 113.04
assert round(2 * 3.14 * 3, 2) == 18.84
assert round(2 * 3.14 * 7, 2) == 43.96 and round(3.14 * 14, 2) == 43.96
assert round(3.14 * 15 * 15, 2) == 706.5
assert round(31.4 / 6.28, 6) == 5 and round(2 * 3.14 * 5, 2) == 31.4
assert round(3.14 * 16 * 2, 2) == 100.48 and round(3.14 * 8 * 8, 2) == 200.96
assert 2 * 4 == 8


def circ(c, R, col=CHALK, lw=5):
    return ('circle', c, R, col, lw)


def radius_anim(c, R, end_ang=35, turns=1.0, label='[r]'):
    lab_img, base = render_line(label, 36, BLUE)

    def fn(p):
        q = smooth(p)
        a = end_ang + 360 * turns * (1 - q)
        tip = ray_pt(c, a, R)
        ops = [('line', c, tip, BLUE, 6), ('dot', c, 7, CHALK),
               ('line', (c[0] - R - 30, c[1] - R - 30), (c[0] - R - 29, c[1] - R - 29), (0, 0, 0, 0), 1),
               ('line', (c[0] + R + 30, c[1] + R + 30), (c[0] + R + 29, c[1] + R + 29), (0, 0, 0, 0), 1)]
        im, pos = Shape(ops).final()
        im = im.copy()
        if p >= 1:
            m = ray_pt(c, end_ang, R / 2)
            lx, ly = ray_pt(m, end_ang + 90, 26)
            im.alpha_composite(lab_img, (int(lx - pos[0] - lab_img.size[0] / 2), int(ly - pos[1] - base + 36 * 0.34)))
        return im, pos
    return Anim(fn)


def build():
    S = [title_screen('מעגל ועיגול')]

    # idea 1: radius / diameter
    s = Screen('הרעיון')
    O = (320, 360); R = 165
    s.par(Shape([circ(O, R)]), dur=1.4)
    s.add(Text('מרכז המעגל: [O]', RX, 150, 40), dur=0.9, gap=0.2)
    s.par(Label('[O]', O[0] - 26, O[1] - 30, 32), dur=0.4)
    s.add(radius_anim(O, R), dur=2.6, gap=0.2)
    s.add(Text('רדיוס [r]: מהמרכז אל המעגל', RX, 215, 40), dur=1.0, gap=0.4)
    s.add(Shape([('line', (O[0] - R, O[1]), (O[0] + R, O[1]), LAV, 6)]), dur=1.0, gap=0.1)
    s.par(Label('[d]', O[0] - R / 2, O[1] + 28, 36, LAV), dur=0.4)
    s.add(Text('קוטר [d]: מצד לצד, דרך המרכז', RX, 280, 40), dur=1.0, gap=0.3)
    s.add(Text('[d = 2 · r]', RX, 345, 44), dur=0.8, gap=0.6)
    s.add(Text('רדיוס 4 ס״מ. כמה הקוטר?', RX, 420, 40), dur=1.0, gap=0.3)
    s.countdown(6)
    s.add(Text('[d = 2 · 4 = *8*]', RX, 495, 42), dur=0.9, gap=0.2)
    s.add(Text('הקוטר: *8* ס״מ', RX, 555, 40), dur=0.8)
    S.append(s.hold(3.5))

    # idea 2: fence / carpet
    s = Screen('מעגל או עיגול?')
    A = (480, 330); B = (190, 330); r2 = 115
    s.par(Shape([circ(A, r2, BLUE, 8)]), dur=1.6)
    s.par(Label('מעגל', A[0], A[1] + r2 + 48, 38, BLUE), dur=0.5, delay=1.4)
    s.add(Text('מעגל: הקו מסביב, כמו גדר', RX, 150, 40), dur=1.0, gap=0.2)
    s.add(Text('היקף: [P = 2 · π · r]', RX, 212, 42), dur=1.0, gap=0.8)
    s.par(Shape([('disc', B, r2, LAV + (60,)), circ(B, r2, LAV, 4)]), dur=1.4)
    s.par(Label('עיגול', B[0], B[1] + r2 + 48, 38, LAV), dur=0.5, delay=1.2)
    s.add(Text('עיגול: כל מה שבפנים, כמו שטיח', RX, 290, 40), dur=1.0, gap=0.2)
    s.add(Text('שטח: [S = π · r²]', RX, 352, 42), dur=1.0, gap=0.8)
    s.add(Text('גדר סביב בריכה עגולה:', RX, 430, 40), dur=0.9, gap=0.1)
    s.add(Text('היקף או שטח?', RX, 490, 40), dur=0.7, gap=0.3)
    s.countdown(6)
    s.add(Text('*היקף* – הקו מסביב', RX, 565, 42), dur=0.9)
    S.append(s.hold(3.5))

    # example A: perimeter
    s = Screen('דוגמה – היקף')
    O = (300, 360); R = 150
    s.par(Shape([circ(O, R, BLUE, 6)]), dur=1.2)
    s.par(radius_anim(O, R, end_ang=30, turns=0.0, label='[6]'), dur=0.6, delay=1.2)
    s.add(Text('נתון: רדיוס 6 ס״מ', RX, 145, 40), dur=0.9)
    s.add(Text('מבקשים: היקף', RX, 205, 40), dur=0.8, gap=0.5)
    s.add(Text('[P = 2 · π · r]   [π ≈ 3.14]', RX, 285, 42, DIM), dur=0.8, gap=0.3)
    s.add(Text('[P = 2 · 3.14 · 6 = *37.68*]', RX, 350, 42), dur=1.1, gap=0.2)
    s.add(Text('למה? מציבים [r = 6] ו־[π = 3.14]', RX, 410, 32, DIM), dur=0.9, gap=0.4)
    s.add(Text('ההיקף: *37.68* ס״מ', RX, 480, 42), dur=0.9)
    S.append(s.hold(3.5))

    # example B: area
    s = Screen('דוגמה – שטח')
    s.par(Shape([('disc', O, R, LAV + (60,)), circ(O, R, LAV, 4)]), dur=1.2)
    s.par(radius_anim(O, R, end_ang=30, turns=0.0, label='[6]'), dur=0.6, delay=1.2)
    s.add(Text('אותו עיגול: רדיוס 6 ס״מ', RX, 145, 40), dur=0.9)
    s.add(Text('מבקשים: שטח', RX, 205, 40), dur=0.8, gap=0.5)
    s.add(Text('[S = π · r²]   [r² = r · r]', RX, 280, 42, DIM), dur=0.8, gap=0.3)
    s.add(Text('קודם: כמה זה [r²]?', RX, 345, 40), dur=0.9, gap=0.3)
    s.countdown(6)
    s.add(Text('[r² = 6 · 6 = 36]', RX, 420, 42), dur=0.9, gap=0.2)
    s.add(Text('[S = 3.14 · 36 = *113.04*]', RX, 485, 42), dur=1.0, gap=0.3)
    s.add(Text('השטח: *113.04* סמ״ר', RX, 550, 42), dur=0.9)
    S.append(s.hold(3.6))

    # trap
    s = Screen('~מוקש~')
    O = (300, 370); R = 150
    s.par(Shape([circ(O, R), ('line', (O[0] - R, O[1]), (O[0] + R, O[1]), LAV, 6), ('dot', O, 6, CHALK)]), dur=1.2)
    s.par(Label('[16]', O[0], O[1] - 30, 36, LAV), dur=0.4, delay=1.0)
    s.add(Text('קוטר 16 ס״מ. מה השטח?', RX, 145, 40), dur=1.0, gap=0.2)
    s.add(Text('פתרון שגוי:', RX, 205, 34, DIM), dur=0.6, gap=0.1)
    s.add(Text('[S = 3.14 · 16 · 2 = 100.48]', RX, 265, 40), dur=1.0, gap=0.3)
    s.add(Text('יש כאן 2 טעויות. איפה?', RX, 330, 40), dur=0.9, gap=0.3)
    s.countdown(8)
    s.add(Text('~1. נתון הקוטר! קודם [r = {16|2} = 8]~', RX, 410, 38), dur=1.1, gap=0.4)
    s.add(Text('~2. [r²] זה [r · r], לא [r · 2]~', RX, 485, 38), dur=1.0, gap=0.4)
    s.add(Text('[S = 3.14 · 8 · 8 = *200.96*]', RX, 555, 40), dur=1.0)
    S.append(s.hold(3.8))

    # Q1
    s = q_screen(1)
    O = (300, 360); R = 120
    s.par(Shape([circ(O, R)]), dur=1.0)
    s.par(radius_anim(O, R, end_ang=30, turns=0.0, label='[3]'), dur=0.5, delay=1.0)
    s.add(Text('רדיוס 3 ס״מ.', RX, 150, 40), dur=0.8)
    s.add(Text('מה ההיקף?', RX, 210, 40), dur=0.7, gap=0.3)
    s.countdown(6)
    s.add(Text('[P = 2 · 3.14 · 3 = *18.84*]', RX, 300, 42), dur=1.0, gap=0.3)
    s.add(Text('ההיקף: *18.84* ס״מ', RX, 365, 42), dur=0.9)
    S.append(s.hold(3.5))

    # Q2
    s = q_screen(2)
    s.par(Shape([circ(O, R), ('line', (O[0] - R, O[1]), (O[0] + R, O[1]), LAV, 6), ('dot', O, 6, CHALK)]), dur=1.0)
    s.par(Label('[14]', O[0], O[1] - 30, 36, LAV), dur=0.4, delay=1.0)
    s.add(Text('קוטר 14 ס״מ.', RX, 150, 40), dur=0.8)
    s.add(Text('מה ההיקף?', RX, 210, 40), dur=0.7, gap=0.3)
    s.countdown(6)
    s.add(Text('[r = {14|2} = 7]', RX, 300, 42), dur=0.9, gap=0.2)
    s.add(Text('למה? הרדיוס הוא חצי קוטר', RX, 365, 32, DIM), dur=0.8, gap=0.3)
    s.add(Text('[P = 2 · 3.14 · 7 = *43.96*]', RX, 430, 42), dur=1.0, gap=0.3)
    s.add(Text('ההיקף: *43.96* ס״מ', RX, 495, 42), dur=0.9)
    S.append(s.hold(3.6))

    # Q3
    s = q_screen(3)
    O = (300, 370); R = 160
    s.par(Shape([('disc', O, R, LAV + (60,)), circ(O, R, LAV, 4)]), dur=1.0)
    s.par(radius_anim(O, R, end_ang=30, turns=0.0, label='[15]'), dur=0.5, delay=1.0)
    s.add(Text('מפה עגולה לשולחן.', RX, 150, 40), dur=0.9)
    s.add(Text('הרדיוס 15 ס״מ. מה השטח?', RX, 210, 40), dur=1.0, gap=0.3)
    s.countdown(8)
    s.add(Text('[r² = 15 · 15 = 225]', RX, 300, 42), dur=0.9, gap=0.3)
    s.add(Text('[S = 3.14 · 225 = *706.5*]', RX, 365, 42), dur=1.0, gap=0.3)
    s.add(Text('השטח: *706.5* סמ״ר', RX, 430, 42), dur=0.9)
    S.append(s.hold(3.6))

    # Q4 thinking (reverse)
    s = q_screen(4)
    O = (300, 360); R = 140
    s.par(Shape([circ(O, R, BLUE, 7)]), dur=1.2)
    s.par(radius_anim(O, R, end_ang=30, turns=0.0, label='[?]'), dur=0.5, delay=1.0)
    s.add(Text('היקף המעגל 31.4 ס״מ.', RX, 150, 40), dur=0.9)
    s.add(Text('מה הרדיוס?', RX, 210, 40), dur=0.7, gap=0.3)
    s.countdown(8)
    s.add(Text('[2 · 3.14 · r = 31.4]', RX, 295, 42), dur=0.9, gap=0.2)
    s.add(Text('[6.28 · r = 31.4]', RX, 360, 42), dur=0.8, gap=0.2)
    s.add(Text('[r = {31.4|6.28} = *5*]', RX, 440, 42), dur=0.9, gap=0.3)
    s.add(Text('בדיקה: [2 · 3.14 · 5 = 31.4] @✓@', RX, 530, 36), dur=1.0)
    S.append(s.hold(3.8))

    S.append(end_screen(['רדיוס כפול 2 = קוטר', 'היקף, הגדר: [P = 2 · π · r]', 'שטח, השטיח: [S = π · r²]']))
    return S
