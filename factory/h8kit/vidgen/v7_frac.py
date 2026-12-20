# -*- coding: utf-8 -*-
from common import *
NAME = 'n-frac'
assert 20 // 4 == 5 and 5 * 3 == 15
assert 35 // 5 == 7 and 7 * 2 == 14
assert 18 // 3 == 6 and 6 * 8 == 48
assert 36 // 4 == 9 and 36 - 9 == 27 and 27 // 3 * 2 == 18 and 27 - 18 == 9

def ftab(s, y, wp, pp, wq, pq):
    g = Grid(1150, y, [190, 190, 190], 60)
    s.add(g.shape(3), dur=0.7, gap=0.1)
    for c, h in ((1, 'שלם'), (2, 'חלק')):
        s.par(g.text(0, c, h, 32, DIM), dur=0.4)
    s.par(g.text(1, 0, 'חלקים', 30, DIM), dur=0.4)
    s.par(g.text(2, 0, 'כמות', 30, DIM), dur=0.4)
    s.wait(0.3)
    for (r, c, v) in ((1, 1, wp), (1, 2, pp), (2, 1, wq), (2, 2, pq)):
        s.add(g.text(r, c, v, 36, YEL if v == '?' else CHALK), dur=0.4, gap=0.12)

def build():
    S = [title_screen('חלק מכמות')]
    s = Screen('הרעיון: מכנה ומונה')
    s.add(Text('כמה זה [{3|4}] מ־20?', RX, 150, 44), dur=1.0, gap=0.3)
    sh, labs, cents = part_bar([(3, BLUE, 'לוקחים 3'), (1, LAV, '')], 1000, 250, box=90)
    s.add(sh, dur=1.2, gap=0.1)
    for l in labs: s.par(l, dur=0.5)
    s.wait(0.5)
    s.add(Text('המכנה 4: מחלקים ל־4 חלקים שווים.', RX, 450, 38), dur=1.1, gap=0.2)
    s.add(Text('חלק אחד: [{20|4} = *5*]', RX, 515, 42), dur=1.0, gap=0.2)
    for x, y in cents: s.par(Label('[5]', x, y, 34, CHALK), dur=0.3)
    s.wait(0.4)
    s.add(Text('המונה 3: לוקחים 3 חלקים: [3 · 5 = *15*]', RX, 590, 40), dur=1.2)
    S.append(s.hold(3.5))

    s = Screen('~מוקש~')
    s.add(Text('[{2|3}] מהספר הם 18 עמודים. כמה עמודים בספר?', RX, 150, 38), dur=1.2, gap=0.2)
    s.add(Text('פתרון שגוי: [{18|3} · 2 = 12]', RX, 225, 38, DIM), dur=1.0, gap=0.3)
    s.add(Text('איפה הטעות?', RX, 300, 40), dur=0.7, gap=0.3)
    s.countdown(6)
    s.add(Text('~כאן 18 הוא החלק, לא השלם!~', RX, 385, 40), dur=1.0, gap=0.3)
    sh, labs, cents = part_bar([(2, BLUE, '18'), (1, LAV, '?')], 900, 430, box=70)
    s.add(sh, dur=0.8, gap=0.1)
    for l in labs: s.par(l, dur=0.4)
    s.add(Text('חלק אחד: [{18|2} = 9]   כל הספר: [3 · 9 = *27*]', RX, 600, 38), dur=1.2)
    S.append(s.hold(3.8))

    s = q_screen(1)
    s.add(Text('בכיתה 35 תלמידים. [{2|5}] מהם בחוג שחייה. כמה תלמידים בחוג שחייה?', RX, 145, 34), dur=1.3, gap=0.2)
    ftab(s, 195, '[5]', '[2]', '[35]', '?')
    s.countdown(6)
    s.add(Text('חלק אחד: [{35|5} = 7]', RX, 470, 38), dur=1.0, gap=0.3)
    s.add(Text('2 חלקים: [2 · 7 = *14*]', RX, 545, 40), dur=1.0)
    S.append(s.hold(3.6))

    s = q_screen(2)
    s.add(Text('נועה קראה 18 עמודים. זה [{3|8}] מהספר. כמה עמודים בספר?', RX, 145, 34), dur=1.3, gap=0.2)
    ftab(s, 195, '[8]', '[3]', '?', '[18]')
    s.countdown(8)
    s.add(Text('3 חלקים = 18. חלק אחד: [{18|3} = 6]', RX, 470, 38), dur=1.1, gap=0.3)
    s.add(Text('כל הספר = 8 חלקים: [8 · 6 = *48*]', RX, 545, 40), dur=1.1)
    S.append(s.hold(3.6))

    s = q_screen(3)
    s.add(Text('בקופסה 36 עפרונות צבעוניים. [{1|4}] מהם אדומים,', RX, 150, 36), dur=1.2, gap=0.1)
    s.add(Text('ו־[{2|3}] *מהשאר* כחולים. כמה לא אדומים ולא כחולים?', RX, 215, 36), dur=1.3, gap=0.3)
    s.countdown(8)
    s.add(Text('אדומים: [{36|4} = 9]   השאר: [36 − 9 = 27]', RX, 330, 38), dur=1.2, gap=0.3)
    s.add(Text('כחולים: [{27|3} · 2 = 18]  (מהשאר, לא מ־36)', RX, 405, 38), dur=1.2, gap=0.3)
    s.add(Text('נשארו: [27 − 18 = *9*]', RX, 480, 40), dur=1.0)
    S.append(s.hold(3.8))

    S.append(end_screen(['המכנה: לכמה חלקים מחלקים', 'המונה: כמה חלקים לוקחים', 'ידוע החלק? מחלקים במונה']))
    return S
