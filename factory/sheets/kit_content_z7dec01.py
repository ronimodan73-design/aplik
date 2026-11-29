# -*- coding: utf-8 -*-
# דצמבר שיעור 1: צורות חופפות (חובה לפי פריסת משרד החינוך תשפ"ז). התוכן זהה לשיעור ההשלמה, רק במספור של דצמבר.
import copy as _c, kit_content_z7janA as _A
_L = _c.deepcopy([x for x in _A.LESSONS if x['n'] == 4][0])
_L['n'] = 1
_L['kid']['topic'] = 'צורות חופפות (פרק 32 בספר)'
_L['month'] = 'דצמבר'
_L['week'] = 'שבוע 1 · 30.11–3.12'

# ---- לב השיעור: עמ׳ 325 תרגיל 2, כל ששת הסעיפים (א)–(ו) כמו בספר, עם אותם סימונים ----
import math as _m
_SW = 'stroke="#111" fill="none"'

def _poly(pts, w=0.45):
    return f'<polygon points="{" ".join(f"{x:.2f},{y:.2f}" for x, y in pts)}" {_SW} stroke-width="{w}"/>'

def _cen(pts):
    return sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)

def _side(P, Q, cen):
    """אמצע הצלע, כיוון הצלע ונורמל החוצה"""
    mx, my = (P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2
    L = _m.hypot(Q[0] - P[0], Q[1] - P[1]); ux, uy = (Q[0] - P[0]) / L, (Q[1] - P[1]) / L
    nx, ny = -uy, ux
    if (mx - cen[0]) * nx + (my - cen[1]) * ny < 0: nx, ny = -nx, -ny
    return mx, my, ux, uy, nx, ny

def _tick(P, Q, cen, k):
    """k קווים קצרים על הצלע (סימן שוויון)"""
    mx, my, ux, uy, nx, ny = _side(P, Q, cen); s = ''
    for i in range(k):
        o = (i - (k - 1) / 2) * 0.8
        cx, cy = mx + ux * o, my + uy * o
        s += f'<line x1="{cx-nx*1.1:.2f}" y1="{cy-ny*1.1:.2f}" x2="{cx+nx*1.1:.2f}" y2="{cy+ny*1.1:.2f}" stroke="#111" stroke-width="0.35"/>'
    return s

def _wave(P, Q, cen):
    """סימן ~ על הצלע"""
    mx, my, ux, uy, nx, ny = _side(P, Q, cen)
    a = lambda t, n: f'{mx+ux*t+nx*n:.2f},{my+uy*t+ny*n:.2f}'
    return f'<path d="M{a(-1.6,-0.4)} C{a(-0.6,1.5)} {a(0.6,-1.5)} {a(1.6,0.4)}" stroke="#111" stroke-width="0.4" fill="none"/>'

def _lab(P, Q, cen, t, off=2.2):
    mx, my, ux, uy, nx, ny = _side(P, Q, cen)
    return f'<text x="{mx+nx*off:.2f}" y="{my+ny*off+1.1:.2f}" text-anchor="middle" stroke="none" fill="#111">{t}</text>'

def _right(pts, s=1.3):
    """סימני זווית ישרה בכל הקודקודים"""
    out = ''
    for i, V in enumerate(pts):
        A, B = pts[i - 1], pts[(i + 1) % len(pts)]
        ua = ((A[0] - V[0]) / _m.hypot(A[0] - V[0], A[1] - V[1]), (A[1] - V[1]) / _m.hypot(A[0] - V[0], A[1] - V[1]))
        ub = ((B[0] - V[0]) / _m.hypot(B[0] - V[0], B[1] - V[1]), (B[1] - V[1]) / _m.hypot(B[0] - V[0], B[1] - V[1]))
        p1 = (V[0] + ua[0] * s, V[1] + ua[1] * s); p2 = (p1[0] + ub[0] * s, p1[1] + ub[1] * s); p3 = (V[0] + ub[0] * s, V[1] + ub[1] * s)
        out += f'<polyline points="{p1[0]:.2f},{p1[1]:.2f} {p2[0]:.2f},{p2[1]:.2f} {p3[0]:.2f},{p3[1]:.2f}" {_SW} stroke-width="0.3"/>'
    return out

def _R(x, y, w, h):
    return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]

def _rot(pts, ang, c):
    a = _m.radians(ang); ca, sa = _m.cos(a), _m.sin(a)
    return [(c[0] + (x - c[0]) * ca - (y - c[1]) * sa, c[1] + (x - c[0]) * sa + (y - c[1]) * ca) for x, y in pts]

def _star(cx, cy, n, ro, ri):
    return [(cx + (ro if i % 2 == 0 else ri) * _m.sin(_m.pi * i / n), cy - (ro if i % 2 == 0 else ri) * _m.cos(_m.pi * i / n)) for i in range(2 * n)]

def _heart(cx, cy, s, flip=False):
    k = -1 if flip else 1
    P = lambda x, y: f'{cx+x*s:.2f},{cy+k*y*s:.2f}'
    return (f'<path d="M{P(0,-2.6)} C{P(-2.2,-6.2)} {P(-7.2,-4.2)} {P(-6.2,-0.6)} C{P(-5.4,2.4)} {P(-2,4.6)} {P(0,7)} '
            f'C{P(2,4.6)} {P(5.4,2.4)} {P(6.2,-0.6)} C{P(7.2,-4.2)} {P(2.2,-6.2)} {P(0,-2.6)} Z" {_SW} stroke-width="0.45"/>')

def _pair_svg(body, w=46, h=26):
    return (f'<svg class="dg" direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}mm" height="{h}mm" '
            f'font-family="Rubik, Heebo, Arial" font-size="3.2" fill="#111">{body}</svg>')

def _pA(ox=0, oy=0):   # (א) מלבן עומד: 2 למעלה ולמטה, צלעות ארוכות "="; מלבן שוכב: 2 משמאל ומימין, צלעות ארוכות "~"
    T = _R(ox + 6, oy + 3.5, 7, 18); W = _R(ox + 22, oy + 8.5, 17, 8); s = _poly(T) + _poly(W)
    ct, cw = _cen(T), _cen(W)
    s += _lab(T[0], T[1], ct, '2') + _lab(T[2], T[3], ct, '2') + _tick(T[1], T[2], ct, 2) + _tick(T[3], T[0], ct, 2)
    s += _lab(W[1], W[2], cw, '2') + _lab(W[3], W[0], cw, '2') + _wave(W[0], W[1], cw) + _wave(W[2], W[3], cw)
    return s

def _pB(ox=0, oy=0):   # (ב) שני כוכבים באותו גודל: 16 שפיצים ו־24 שפיצים
    return _poly(_star(ox + 11.5, oy + 13, 16, 10.5, 6.2), 0.35) + _poly(_star(ox + 34.5, oy + 13, 24, 10.5, 7.2), 0.35)

def _pC(ox=0, oy=0):   # (ג) שני משולשים שווי שוקיים: בסיסים "|||" בשניהם; שוקיים "||" בגדול ו־"|" בקטן
    A = [(ox + 10, oy + 2), (ox + 3, oy + 23), (ox + 17, oy + 23)]; B = [(ox + 34, oy + 7), (ox + 27, oy + 23), (ox + 41, oy + 23)]
    s = _poly(A) + _poly(B); ca, cb = _cen(A), _cen(B)
    s += _tick(A[0], A[1], ca, 2) + _tick(A[0], A[2], ca, 2) + _tick(A[1], A[2], ca, 3)
    s += _tick(B[0], B[1], cb, 1) + _tick(B[0], B[2], cb, 1) + _tick(B[1], B[2], cb, 3)
    return s

def _pD(ox=0, oy=0):   # (ד) שני לבבות זהים: אחד הפוך
    return _heart(ox + 11.5, oy + 12.5, 1.45) + _heart(ox + 34.5, oy + 13.5, 1.45, flip=True)

def _pE(ox=0, oy=0):   # (ה) מלבן: 3 משמאל ומימין (רוחב לא מסומן); ריבוע: 3 בכל צלע
    Rr = _R(ox + 4, oy + 3, 19, 10); S = _R(ox + 29, oy + 11, 10, 10); s = _poly(Rr) + _poly(S)
    cr, cs = _cen(Rr), _cen(S)
    s += _lab(Rr[1], Rr[2], cr, '3') + _lab(Rr[3], Rr[0], cr, '3')
    s += ''.join(_lab(S[i], S[(i + 1) % 4], cs, '3') for i in range(4))
    return s

def _pF(ox=0, oy=0):   # (ו) שני מלבנים עם זוויות ישרות: הצלע הארוכה 5, הצלעות הקצרות מסומנות "|"
    T = _rot(_R(ox + 2.5, oy + 10, 19, 7), -52, (ox + 12, oy + 13.5)); H = _R(ox + 26, oy + 9, 17, 8)
    s = _poly(T) + _poly(H) + _right(T) + _right(H); ct, ch = _cen(T), _cen(H)
    s += _lab(T[0], T[1], ct, '5') + _lab(T[2], T[3], ct, '5') + _tick(T[1], T[2], ct, 1) + _tick(T[3], T[0], ct, 1)
    s += _lab(H[0], H[1], ch, '5') + _lab(H[2], H[3], ch, '5') + _tick(H[1], H[2], ch, 1) + _tick(H[3], H[0], ch, 1)
    return s

_PAIRS = [_pA, _pB, _pC, _pD, _pE, _pF]
_HL = 'אבגדהו'
CORE_PARTS = [_pair_svg(f()) for f in _PAIRS]
# כל ששת הסעיפים בשרטוט אחד, למצגת וללוח (עמודה ימנית: א, ג, ה · עמודה שמאלית: ב, ד, ו – כמו בספר מימין לשמאל)
BOARD_SVG = _pair_svg(''.join(
    f'<g transform="translate({(50 if i % 2 == 0 else 0)},{(i // 2) * 31 + 4})">{f()}'
    f'<text x="46" y="-0.6" text-anchor="end" font-weight="700" font-size="3.6">({_HL[i]})</text></g>'
    for i, f in enumerate([_pA, _pB, _pC, _pD, _pE, _pF])), 96, 97)
CORE_ANS = ('א. לא חופפות: סימנים שונים (= ו־~) מציינים אורכים שונים, ולכן הצלעות הארוכות לא שוות. '
            'ב. לא חופפות: מספר השפיצים שונה ($16$ ו־$24$). '
            'ג. לא חופפות: הבסיסים מסומנים שווים, אבל השוקיים מסומנות בסימנים שונים. '
            'ד. חופפות: אותו לב, רק הפוך. '
            'ה. לא חופפות: בריבוע כל הצלעות $3$, ובמלבן הרוחב ארוך יותר. '
            'ו. חופפות: שני מלבנים עם צלע ארוכה $5$ וצלעות קצרות שמסומנות שוות, רק מסובבים.')
# ליד כל שרטוט: הקפת "חופפות / לא חופפות" ושתי שורות לנימוק
_ROW = ('<span style="display:flex;gap:2mm;align-items:flex-start;width:100%">{svg}'
        '<span style="flex:1;display:flex;flex-direction:column;padding-top:1mm"><span style="font-size:10pt;font-weight:700;white-space:nowrap">חופפות / לא חופפות</span>'
        '<span class="wl" style="--n:2;display:block"></span></span></span>')
_L['core'] = dict(_L['core'], t='בכל אחד מהסעיפים (א)–(ו) קבעו: האם הצורות חופפות? הקיפו את התשובה ליד השרטוט, ונמקו בשורות. <b>הערה:</b> גדלים שווים באורכם מסומנים בסימן זהה.',
                  parts=[_ROW.format(svg=x) for x in CORE_PARTS], lines=0, cols=2, a=CORE_ANS)
_L['pages'] = '324–327'
_L['kid']['home'] = 'ספר עמ׳ $326$ תרגילים $4$, $5$, $6$, ומשימות $1–10$ של "בבית".'
_L['kid']['double'] = 'ספר עמ׳ $326$ תרגיל $3$ (צורות חופפות בדגלים) ועמ׳ $327$ תרגיל $8$ (א)–(ב).'
_L['kid']['reason'] = '"סימנים שונים מציינים אורכים שונים, ולכן הצלעות הארוכות לא שוות ← לא חופפות."'
LESSONS = [_L]
