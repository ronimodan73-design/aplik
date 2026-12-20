# -*- coding: utf-8 -*-
import math
from common import *
NAME = 'n-solids'
assert round(3.14*9,2)==28.26 and round(28.26*10,1)==282.6 and round(282.6/3,1)==94.2
assert round(3.14*25,1)==78.5 and round(78.5*4)==314 and round(28.26*4,2)==113.04 and round(113.04/3,2)==37.68

def ell(cx, cy, rx, ry, col=CHALK, lw=4, half=None):
    pts = []
    rng = range(0, 181) if half == 'front' else range(180, 361) if half == 'back' else range(0, 361)
    for a in rng:
        t = math.radians(a)
        pts.append((cx + rx * math.cos(t), cy + ry * math.sin(t)))
    return ('polyline', pts, col, lw)

def cyl(cx, top, bot, rx=120, ry=34):
    return [ell(cx, top, rx, ry), ell(cx, bot, rx, ry, half='front'), ell(cx, bot, rx, ry, DIM, 2, half='back'),
            ('line', (cx - rx, top), (cx - rx, bot), CHALK, 4), ('line', (cx + rx, top), (cx + rx, bot), CHALK, 4)]

def cone(cx, apex, bot, rx=120, ry=34):
    return [ell(cx, bot, rx, ry, half='front'), ell(cx, bot, rx, ry, DIM, 2, half='back'),
            ('line', (cx, apex), (cx - rx, bot), CHALK, 4), ('line', (cx, apex), (cx + rx, bot), CHALK, 4)]

def build():
    S = [title_screen('גליל וחרוט')]
    s = Screen('מה זה רדיוס? מה זה π?')
    s.add(Shape([('circle', (260, 330), 130, CHALK, 5)]), dur=1.0, gap=0.2)
    s.add(Shape([('dot', (260, 330), 7, YEL), ('line', (260, 330), (390, 330), YEL, 5)]), dur=0.8, gap=0.1)
    s.par(Label('*r*', 325, 305, 38, YEL), dur=0.4)
    s.add(Text('*רדיוס* = מהמרכז עד הקו', RX, 175, 40), dur=1.2, gap=0.6)
    s.add(Text('*π* (פאי) ≈ [3.14]', RX, 265, 40), dur=1.1, gap=0.3)
    s.add(Text('היקף המעגל גדול פי 3.14 בערך מהקוטר', RX, 330, 34, DIM), dur=1.2, gap=0.6)
    s.add(Text('שטח העיגול (כל מה שבפנים): [π · r²]', RX, 430, 38), dur=1.3, gap=0.4)
    s.add(Shape([('disc', (260, 330), 126, BLUE + (90,))]), dur=1.0)
    S.append(s.hold(4.5))

    s = Screen('גליל: עיגול שעולה למעלה')
    s.add(Shape(cyl(260, 190, 470)), dur=1.6, gap=0.2)
    s.add(Shape([('line', (260, 190), (380, 190), YEL, 5), ('dot', (260, 190), 6, YEL)]), dur=0.7, gap=0.1)
    s.par(Label('*r*', 320, 165, 36, YEL), dur=0.4)
    s.add(Shape([('line', (420, 190), (420, 470), BLUE, 4)]), dur=0.7, gap=0.1)
    s.par(Label('^h^', 450, 330, 36, BLUE), dur=0.4)
    s.add(Text('הבסיס של גליל הוא *עיגול*.', RX, 175, 40), dur=1.1, gap=0.5)
    s.add(Text('*h* = הגובה', RX, 245, 40), dur=0.9, gap=0.6)
    s.add(Text('נפח גליל = שטח הבסיס · גובה', RX, 345, 40), dur=1.3, gap=0.3)
    s.add(Text('[V = π · r² · h]', RX, 425, 44), dur=1.0)
    S.append(s.hold(4.5))

    s = Screen('חרוט: גליל עם חוד')
    s.add(Shape(cone(260, 180, 470)), dur=1.6, gap=0.2)
    s.add(Shape([('line', (260, 470), (380, 470), YEL, 5), ('dot', (260, 470), 6, YEL)]), dur=0.7, gap=0.1)
    s.par(Label('*r*', 320, 445, 36, YEL), dur=0.4)
    s.add(Shape([('line', (260, 180), (260, 470), BLUE, 3)]), dur=0.7, gap=0.1)
    s.par(Label('^h^', 232, 330, 36, BLUE), dur=0.4)
    s.add(Text('גם בחרוט הבסיס הוא *עיגול*.', RX, 175, 40), dur=1.1, gap=0.5)
    s.add(Text('חרוט = *שליש* מגליל באותו בסיס ובאותו גובה', RX, 265, 36), dur=1.4, gap=0.6)
    s.add(Text('[V = {π · r² · h|3}]', RX, 370, 44), dur=1.1)
    S.append(s.hold(4.5))

    s = Screen('דוגמה: גליל וחרוט')
    s.add(Text('רדיוס 3, גובה 10. [π ≈ 3.14]', RX, 150, 40), dur=1.1, gap=0.4)
    s.add(Text('שטח הבסיס: [3.14 · 3² = 3.14 · 9 = 28.26]', RX, 240, 38), dur=1.4, gap=0.5)
    s.add(Text('גליל: [28.26 · 10 = *282.6*]', RX, 330, 40), dur=1.2, gap=0.5)
    s.add(Text('חרוט: [282.6 : 3 = *94.2*]', RX, 420, 40), dur=1.2, gap=0.4)
    s.add(Text('~מוקש: [3² = 9]. לא [3 · 2]!~', RX, 520, 38), dur=1.1)
    S.append(s.hold(4.5))

    s = q_screen(1)
    s.add(Text('גליל: רדיוס 5, גובה 4. מה הנפח? [π ≈ 3.14]', RX, 150, 38), dur=1.3, gap=0.3)
    s.countdown(8)
    s.add(Text('בסיס: [3.14 · 5² = 3.14 · 25 = 78.5]', RX, 290, 38), dur=1.3, gap=0.4)
    s.add(Text('נפח: [78.5 · 4 = *314*]', RX, 380, 40), dur=1.1)
    S.append(s.hold(4.0))

    s = q_screen(2)
    s.add(Text('חרוט: רדיוס 3, גובה 4. מה הנפח? [π ≈ 3.14]', RX, 150, 38), dur=1.3, gap=0.3)
    s.countdown(8)
    s.add(Text('בסיס: [3.14 · 9 = 28.26]', RX, 290, 38), dur=1.2, gap=0.4)
    s.add(Text('גליל: [28.26 · 4 = 113.04]', RX, 370, 38), dur=1.1, gap=0.4)
    s.add(Text('חרוט = שליש: [113.04 : 3 = *37.68*]', RX, 450, 40), dur=1.2)
    S.append(s.hold(4.0))

    S.append(end_screen(['בסיס של גליל ושל חרוט: עיגול [π · r²]', 'גליל: בסיס · גובה', 'חרוט: בסיס · גובה : 3']))
    return S
