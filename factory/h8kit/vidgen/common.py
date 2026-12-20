# -*- coding: utf-8 -*-
from engine import *

LAV = (196, 181, 253)
SUB = 'לקראת המבחן · ח׳ א2'
LEVEL = {1: 'קלה', 2: 'בינונית', 3: 'קשה', 4: 'חשיבה'}
RX = 1240          # right edge of text column


def title_screen(title, deco=None):
    s = Screen(name='title')
    s.t = 0.4
    if deco:
        for el in deco:
            s.add(el, dur=0.9, gap=0.1)
    s.add(Text(title, 640, 300, 80, align='c'), dur=1.2, gap=0.1)
    s.add(Shape([('line', (900, 372), (380, 372), DIM, 3)]), dur=0.5, gap=0.1)
    s.add(Text(SUB, 640, 430, 42, DIM, align='c', reveal='fade'), dur=0.7, gap=0.1)
    return s.hold(2.2)


def q_screen(n, extra=''):
    h = 'נסו לבד · שאלה %d · %s' % (n, LEVEL[n])
    return Screen(h, name='q%d' % n)


def end_screen(lines):
    s = Screen('גילינו:', name='end')
    y = 175
    for ln in lines:
        s.add(Shape([('polyline', [(RX - 34, y), (RX - 22, y + 13), (RX, y - 14)], GREEN_OK, 6)]), dur=0.4, gap=0.1)
        s.add(Text(ln, RX - 52, y, 46), dur=1.0, gap=0.5)
        y += 92
    s.add(Text('ערכה: רוני מודן · שחקים', 640, 610, 38, DIM, align='c', reveal='fade'), dur=0.8, gap=0.1)
    return s.hold(3.6)


class Table2:
    """two columns, RTL: right = טענה, left = נימוק."""

    def __init__(self, scr, xr, y0, w1=240, w2=380, rh=66, rows=2, h1='טענה', h2='נימוק'):
        self.s, self.xr, self.y0, self.w1, self.w2, self.rh = scr, xr, y0, w1, w2, rh
        xm = xr - w1
        xl = xm - w2
        yb = y0 + 30 + rows * rh + 6
        scr.par(Text(h1, xr - w1 / 2, y0, 36, DIM, align='c', reveal='fade'), dur=0.5)
        scr.par(Text(h2, xm - w2 / 2, y0, 36, DIM, align='c', reveal='fade'), dur=0.5, delay=0.2)
        scr.add(Shape([('line', (xr, y0 + 30), (xl, y0 + 30), DIM, 2.5), ('line', (xm, y0 - 22), (xm, yb), DIM, 2.5)]), dur=0.7, gap=0.2)
        self.k = 0

    def row(self, claim, reason, csize=38, rsize=31, gap=0.5):
        y = self.y0 + 30 + self.rh * (self.k + 0.5) + 4
        xm = self.xr - self.w1
        self.s.add(Text(claim, self.xr - self.w1 / 2, y, csize, align='c', maxw=self.w1 - 14), dur=0.9, gap=0.2)
        self.s.add(Text(reason, xm - 14, y, rsize, maxw=self.w2 - 24), dur=0.9, gap=gap)
        self.k += 1


def arcop(c, r, a1, a2, col, lw=5):
    return ('arc', c, r, a1, a2, col, lw)


def ray_pt(c, ang, L):
    a = math.radians(ang)
    return (c[0] + L * math.cos(a), c[1] - L * math.sin(a))


class Grid:
    """RTL grid table: column 0 is the rightmost."""

    def __init__(self, xr, y0, widths, rh):
        self.xr, self.y0, self.widths, self.rh = xr, y0, widths, rh

    def cx(self, c):
        x = self.xr - sum(self.widths[:c])
        return x - self.widths[c] / 2

    def cy(self, r):
        return self.y0 + self.rh * (r + 0.5)

    def shape(self, rows, col=DIM):
        ops = []
        W_ = sum(self.widths)
        for r in range(rows + 1):
            y = self.y0 + r * self.rh
            ops.append(('line', (self.xr, y), (self.xr - W_, y), col, 2.5))
        x = self.xr
        for w in [0] + self.widths:
            x -= w
            ops.append(('line', (x, self.y0), (x, self.y0 + rows * self.rh), col, 2.5))
        return Shape(ops)

    def text(self, r, c, markup, size=38, color=CHALK):
        return Text(markup, self.cx(c), self.cy(r), size, color, align='c', maxw=self.widths[c] - 10)


def part_bar(groups, xr, y, box=62, gap=8):
    """groups: [(n, color, label)] right-to-left. returns (Shape, [Label], centres list)."""
    ops, labs, cents = [], [], []
    x = xr
    for n, col, lab in groups:
        gx1 = x
        for i in range(n):
            x0 = x - box
            ops.append(('rrect', (x0, y, x, y + box), col, 4, 8, col + (55,)))
            cents.append((x - box / 2, y + box / 2))
            x = x0 - gap
        gx0 = x + gap
        if lab:
            labs.append(Label(lab, (gx0 + gx1) / 2, y + box + 32, 32, col))
        x -= 18
    return Shape(ops), labs, cents
