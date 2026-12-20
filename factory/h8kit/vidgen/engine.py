# -*- coding: utf-8 -*-
"""Silent chalkboard video engine (PIL frames -> ffmpeg). ערכה: רוני מודן · שחקים"""
import math, re, os, subprocess, functools
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont

W, H, FPS = 1280, 720, 25
HERE = os.path.dirname(os.path.abspath(__file__))
HE = os.path.join(HERE, 'fonts/fredoka-hebrew-600-normal.ttf')
LA = os.path.join(HERE, 'fonts/fredoka-latin-600-normal.ttf')
DJ = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
LOGO = '/home/claude/aplik/factory/chalk-videos/logo_pill.png'

BG = (31, 59, 45)
CHALK = (246, 244, 236)
YEL = (253, 224, 71)
RED = (248, 113, 113)
BLUE = (147, 197, 253)
DIM = (176, 196, 184)
GREEN_OK = (134, 239, 172)
PILL = (44, 78, 60)
COLORS = {'*': YEL, '~': RED, '^': BLUE, '`': DIM, '@': GREEN_OK}

_HEcm = set(TTFont(HE).getBestCmap())
_LAcm = set(TTFont(LA).getBestCmap())
_DJcm = set(TTFont(DJ).getBestCmap())


@functools.lru_cache(None)
def font(path, size):
    return ImageFont.truetype(path, max(8, int(round(size))))


def pick(c):
    o = ord(c)
    if c == ' ':
        return LA
    if o in _HEcm:
        return HE
    if o in _LAcm:
        return LA
    if o in _DJcm:
        return DJ
    raise ValueError('glyph missing: %r U+%04X' % (c, o))


def is_heb(c):
    return '\u0590' <= c <= '\u05FF'


def smooth(p):
    p = max(0.0, min(1.0, p))
    return p * p * (3 - 2 * p)


# ---------------------------------------------------------------- background
def make_bg():
    rng = np.random.default_rng(7)
    low = rng.normal(0, 1, (H // 40 + 2, W // 40 + 2)).astype(np.float32)
    low = np.array(Image.fromarray(low).resize((W, H), Image.BICUBIC))
    grain = rng.normal(0, 1, (H, W)).astype(np.float32)
    grain = (grain + np.roll(grain, 1, 0) + np.roll(grain, 1, 1) + np.roll(grain, (1, 1), (0, 1))) / 2
    base = np.array(BG, np.float32)[None, None, :]
    img = base + low[..., None] * 3.0 + grain[..., None] * 0.7
    # faint vignette
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    img *= (1 - 0.10 * np.clip(r - 0.6, 0, 1))[..., None]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')


BGIMG = make_bg()
_rng = np.random.default_rng(3)
_n = _rng.uniform(0.78, 1.0, (H + 200, W + 200)).astype(np.float32)
NOISE = (_n + np.roll(_n, 1, 0) + np.roll(_n, 1, 1) + np.roll(_n, (1, 1), (0, 1))) / 4


def chalkify(img, x, y):
    """multiply alpha by static chalk grain (position-locked)."""
    a = np.array(img, np.float32)
    h, w = a.shape[:2]
    x0, y0 = int(max(0, x)) % 100, int(max(0, y)) % 100
    nz = NOISE[y0:y0 + h, x0:x0 + w]
    if nz.shape[:2] != (h, w):
        nz = np.resize(nz, (h, w))
    a[..., 3] *= nz
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


# ---------------------------------------------------------------- markup
# [ ... ]  -> LTR math run.  {num|den} fraction (math only).
# * yellow   ~ red   ^ blue   ` dim   @ green  (toggles)
NUMTOK = re.compile(r'[0-9]+(?:[.,:][0-9]+)*%?')


def parse_items(s, base, col=None, ret_col=False):
    """-> list of ('t', text, color) / ('f', items, items)"""
    out, i, buf = [], 0, ''
    col = base if col is None else col
    while i < len(s):
        c = s[i]
        if c in COLORS:
            if buf:
                out.append(('t', buf, col)); buf = ''
            col = base if col == COLORS[c] else COLORS[c]
            i += 1
            continue
        if c == '{':
            if buf:
                out.append(('t', buf, col)); buf = ''
            j = s.index('}', i)
            num, den = s[i + 1:j].split('|')
            out.append(('f', parse_items(num, col), parse_items(den, col)))
            i = j + 1
            continue
        buf += c
        i += 1
    if buf:
        out.append(('t', buf, col))
    return (out, col) if ret_col else out


def parse_line(s, base=CHALK):
    runs, i, col = [], 0, base
    for m in re.finditer(r'\[([^\]]*)\]', s):
        if m.start() > i:
            it, col = parse_items(s[i:m.start()], base, col, True)
            runs.append(('rtl', it))
        it, col = parse_items(m.group(1), base, col, True)
        runs.append(('ltr', it))
        i = m.end()
    if i < len(s):
        it, col = parse_items(s[i:], base, col, True)
        runs.append(('rtl', it))
    return runs


class Box:
    def __init__(self, w, asc, desc, draw):
        self.w, self.asc, self.desc, self.draw = w, asc, desc, draw


def text_box(txt, fpath, size, color, direction):
    sz = size * (0.86 if fpath == DJ else 1.0)
    f = font(fpath, sz)
    w = f.getlength(txt, direction=direction)

    def draw(d, x, base):
        kw = dict(font=f, fill=color + (255,), anchor='ls')
        if direction == 'rtl':
            kw.update(direction='rtl', language='he')
        else:
            kw.update(direction='ltr')
        d.text((x, base), txt, **kw)
    return Box(w, size * 0.98, size * 0.30, draw)


def split_fonts(txt):
    parts = []
    for c in txt:
        fp = pick(c)
        if parts and parts[-1][1] == fp:
            parts[-1][0] += c
        else:
            parts.append([c, fp])
    return parts


def boxes_ltr(items, size):
    out = []
    for it in items:
        if it[0] == 'f':
            out.append(frac_box(it[1], it[2], size))
            continue
        _, txt, col = it
        pos = 0
        for m in HEBPHRASE.finditer(txt):
            for t, fp in split_fonts(txt[pos:m.start()]):
                out.append(text_box(t, fp, size, col, 'rtl' if fp == HE else 'ltr'))
            out.extend(reversed(boxes_rtl([('t', m.group(0), col)], size)))
            pos = m.end()
        for t, fp in split_fonts(txt[pos:]):
            out.append(text_box(t, fp, size, col, 'rtl' if fp == HE else 'ltr'))
    return out


HEBPHRASE = re.compile('[\u05d0-\u05ea\u05f3\u05f4\u05be]+(?: [\u05d0-\u05ea\u05f3\u05f4\u05be]+)+')


def boxes_rtl(items, size):
    """logical order boxes for an RTL run; caller reverses for placement."""
    out = []
    for it in items:
        if it[0] == 'f':
            out.append(frac_box(it[1], it[2], size)); continue
        _, txt, col = it
        i = 0
        while i < len(txt):
            c = txt[i]
            m = NUMTOK.match(txt, i)
            if m:
                out.append(text_box(m.group(0), LA, size, col, 'ltr'))
                i = m.end(); continue
            fp = pick(c)
            if fp == HE:
                j = i
                while j < len(txt) and pick(txt[j]) == HE:
                    j += 1
                out.append(text_box(txt[i:j], HE, size, col, 'rtl'))
                i = j; continue
            # neutral / symbol: single char, mirrored brackets
            ch = {'(': ')', ')': '('}.get(c, c)
            out.append(text_box(ch, fp, size, col, 'ltr'))
            i += 1
    return out


def frac_box(num, den, size):
    fs = size * 0.80
    nb = boxes_ltr(num, fs)
    db = boxes_ltr(den, fs)
    nw = sum(b.w for b in nb)
    dw = sum(b.w for b in db)
    w = max(nw, dw) + size * 0.35
    axis = size * 0.30
    gap = size * 0.14
    nasc = fs * 0.72
    asc = axis + gap + fs * 0.75 + 2
    desc = -axis + gap + nasc + fs * 0.12 + 4
    col = None
    for it in num + den:
        if it[0] == 't':
            col = it[2]; break
    col = col or CHALK
    lw = max(3, int(size * 0.07))

    def draw(d, x, base):
        bar = base - axis
        d.rectangle([x + size * 0.08, bar - lw / 2, x + w - size * 0.08, bar + lw / 2], fill=col + (255,))
        xx = x + (w - nw) / 2
        for b in nb:
            b.draw(d, xx, bar - gap); xx += b.w
        xx = x + (w - dw) / 2
        for b in db:
            b.draw(d, xx, bar + gap + nasc); xx += b.w
    return Box(w, asc, desc, draw)


def render_line(markup, size=44, color=CHALK):
    """-> (RGBA image, baseline_y_in_image). Line base direction RTL."""
    runs = parse_line(markup, color)
    placed = []
    for dirn, items in reversed(runs):          # RTL line: last logical run leftmost
        bs = boxes_ltr(items, size) if dirn == 'ltr' else list(reversed(boxes_rtl(items, size)))
        placed.extend(bs)
    w = sum(b.w for b in placed)
    asc = max([b.asc for b in placed] + [size * 0.98])
    desc = max([b.desc for b in placed] + [size * 0.3])
    pad = 6
    img = Image.new('RGBA', (int(math.ceil(w)) + 2 * pad, int(math.ceil(asc + desc)) + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    x = pad
    base = pad + asc
    for b in placed:
        b.draw(d, x, base)
        x += b.w
    return img, base


# ---------------------------------------------------------------- elements
class El:
    """static layer revealed by wipe / fade."""
    kind = 'static'

    def __init__(self, img, x, y, reveal='rtl', chalk=True):
        self.x, self.y = int(round(x)), int(round(y))
        self.img = chalkify(img, self.x, self.y) if chalk else img
        self.reveal = reveal
        self.w, self.h = self.img.size
        if self.x < 0 or self.y < 0 or self.x + self.w > W or self.y + self.h > H:
            raise ValueError('element out of frame: %s at %d,%d size %dx%d' % (getattr(self, 'name', ''), self.x, self.y, self.w, self.h))

    def final(self):
        return self.img, (self.x, self.y)

    def at(self, p):
        p = smooth(p)
        if self.reveal == 'none' or p >= 1:
            return self.final()
        a = np.array(self.img, np.float32)
        if self.reveal == 'fade':
            a[..., 3] *= p
        else:
            ramp = 28.0
            xs = np.arange(self.w, dtype=np.float32)
            edge = (self.w + ramp) * p
            if self.reveal == 'rtl':
                m = np.clip((xs - (self.w - edge)) / ramp, 0, 1)
            else:
                m = np.clip((edge - xs) / ramp, 0, 1)
            a[..., 3] *= m[None, :]
        return Image.fromarray(a.astype(np.uint8), 'RGBA'), (self.x, self.y)


def Text(markup, x, y, size=44, color=CHALK, align='r', reveal=None, maxw=None):
    """x = right edge (align r), centre (c) or left edge (l); y = vertical centre."""
    img, base = render_line(markup, size, color)
    w, h = img.size
    if maxw and w - 12 > maxw:
        raise ValueError('line too wide (%d > %d): %s' % (w, maxw, markup))
    if align == 'r':
        x0 = x - w + 6
    elif align == 'l':
        x0 = x - 6
    else:
        x0 = x - w / 2
    y0 = y - (base - size * 0.34)
    if reveal is None:
        runs = parse_line(markup)
        reveal = 'ltr' if all(r[0] == 'ltr' for r in runs) else 'rtl'
    e = El(img, x0, y0, reveal)
    e.name = markup
    e.textw = w - 12
    return e


# --- shapes drawn at 2x on a bbox
SS = 2


def _bbox_of(ops, margin=40):
    xs, ys = [], []
    for op in ops:
        t = op[0]
        if t in ('line',):
            xs += [op[1][0], op[2][0]]; ys += [op[1][1], op[2][1]]
        elif t in ('arc', 'circle', 'pie', 'dot', 'disc'):
            c, r = op[1], op[2]
            xs += [c[0] - r, c[0] + r]; ys += [c[1] - r, c[1] + r]
        elif t in ('poly', 'polyline'):
            xs += [p[0] for p in op[1]]; ys += [p[1] for p in op[1]]
        elif t in ('rect', 'rrect', 'frect'):
            xs += [op[1][0], op[1][2]]; ys += [op[1][1], op[1][3]]
    x0 = max(0, int(min(xs) - margin)); y0 = max(0, int(min(ys) - margin))
    x1 = min(W, int(max(xs) + margin)); y1 = min(H, int(max(ys) + margin))
    return x0, y0, x1, y1


def draw_ops(ops, p, bbox):
    x0, y0, x1, y1 = bbox
    img = Image.new('RGBA', ((x1 - x0) * SS, (y1 - y0) * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    def P(pt):
        return ((pt[0] - x0) * SS, (pt[1] - y0) * SS)

    for op in ops:
        t = op[0]
        if t == 'line':
            _, a, b, col, lw = op[:5]
            q = (a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p)
            if p > 0:
                d.line([P(a), P(q)], fill=_c(col), width=int(lw * SS))
                for e in (a, q):
                    ex, ey = P(e); r = lw * SS / 2
                    d.ellipse([ex - r, ey - r, ex + r, ey + r], fill=_c(col))
        elif t == 'polyline':
            _, pts, col, lw = op[:4]
            segs = list(zip(pts[:-1], pts[1:]))
            L = [math.dist(a, b) for a, b in segs]
            tot = sum(L) * p
            cur = []
            for (a, b), l in zip(segs, L):
                if tot <= 0:
                    break
                f = min(1, tot / l) if l else 1
                q = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
                d.line([P(a), P(q)], fill=_c(col), width=int(lw * SS))
                for e in (a, q):
                    ex, ey = P(e); r = lw * SS / 2
                    d.ellipse([ex - r, ey - r, ex + r, ey + r], fill=_c(col))
                tot -= l
        elif t in ('arc', 'circle'):
            if t == 'circle':
                _, c, r, col, lw = op[:5]; a1, a2 = 90, 450
            else:
                _, c, r, a1, a2, col, lw = op[:7]
            a2p = a1 + (a2 - a1) * p
            if p > 0:
                cx, cy = P(c); R = r * SS
                d.arc([cx - R, cy - R, cx + R, cy + R], -a2p, -a1, fill=_c(col), width=int(lw * SS))
        elif t == 'pie':
            _, c, r, a1, a2, col = op[:6]
            cx, cy = P(c); R = r * SS
            fc = _c(col, int(_alpha(col) * p))
            d.pieslice([cx - R, cy - R, cx + R, cy + R], -a2, -a1, fill=fc)
        elif t == 'disc':
            _, c, r, col = op[:4]
            cx, cy = P(c); R = r * SS
            d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=_c(col, int(_alpha(col) * p)))
        elif t == 'dot':
            _, c, r, col = op[:4]
            cx, cy = P(c); R = r * SS * (0.3 + 0.7 * p)
            d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=_c(col))
        elif t == 'poly':
            _, pts, col = op[:3]
            d.polygon([P(q) for q in pts], fill=_c(col, int(_alpha(col) * p)))
        elif t == 'frect':
            _, r, col = op[:3]
            d.rectangle([*P(r[:2]), *P(r[2:])], fill=_c(col, int(_alpha(col) * p)))
        elif t in ('rect', 'rrect'):
            _, r, col, lw = op[:4]
            rad = op[4] if len(op) > 4 else 0
            if p > 0:
                fill = op[5] if len(op) > 5 else None
                d.rounded_rectangle([*P(r[:2]), *P(r[2:])], radius=rad * SS, outline=_c(col, int(255 * p)),
                                    width=int(lw * SS), fill=_c(fill, int(_alpha(fill) * p)) if fill else None)
    return img.resize((x1 - x0, y1 - y0), Image.LANCZOS)


def _alpha(col):
    return col[3] if len(col) == 4 else 255


def _c(col, a=None):
    if a is None:
        a = _alpha(col)
    return tuple(col[:3]) + (int(a),)


class Shape(El):
    """vector ops revealed progressively (lines grow, arcs sweep, fills fade)."""

    def __init__(self, ops, labels=(), chalk=True):
        self.ops = ops
        self.bbox = _bbox_of(ops)
        self.labels = labels
        self.chalk = chalk
        self._final = None
        self.x, self.y = self.bbox[0], self.bbox[1]
        self.name = 'shape'

    def _render(self, p):
        img = draw_ops(self.ops, p, self.bbox)
        if self.chalk:
            img = chalkify(img, self.x, self.y)
        return img

    def final(self):
        if self._final is None:
            self._final = (self._render(1.0), (self.x, self.y))
        return self._final

    def at(self, p):
        p = smooth(p)
        if p >= 1:
            return self.final()
        return self._render(p), (self.x, self.y)


class Anim(El):
    """custom: fn(p) -> (RGBA, (x,y)). final = fn(1)."""

    def __init__(self, fn):
        self.fn = fn
        self._final = None
        self.name = 'anim'

    def final(self):
        if self._final is None:
            self._final = self.fn(1.0)
        return self._final

    def at(self, p):
        if p >= 1:
            return self.final()
        return self.fn(max(0.0, p))


def Label(markup, cx, cy, size=34, color=CHALK, reveal='fade'):
    return Text(markup, cx, cy, size, color, align='c', reveal=reveal)


# ---------------------------------------------------------------- countdown
def countdown_frame(tl, secs, cx, cy):
    """pill 'עצרו וחשבו' with pause icon + depleting ring + seconds left."""
    img = Image.new('RGBA', (560 * SS, 130 * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    S = SS
    d.rounded_rectangle([4 * S, 10 * S, 556 * S, 120 * S], radius=55 * S, fill=PILL + (235,), outline=CHALK + (255,), width=3 * S)
    # ring on the left side
    rc = (70 * S, 65 * S); R = 42 * S
    d.ellipse([rc[0] - R, rc[1] - R, rc[0] + R, rc[1] + R], outline=(90, 120, 100, 255), width=7 * S)
    frac = max(0.0, 1 - tl / secs)
    if frac > 0:
        d.arc([rc[0] - R, rc[1] - R, rc[0] + R, rc[1] + R], -90, -90 + 360 * frac, fill=BLUE + (255,), width=7 * S)
    img = img.resize((560, 130), Image.LANCZOS)
    d = ImageDraw.Draw(img)
    left = max(1, int(math.ceil(secs - tl)))
    f = font(LA, 44)
    d.text((70, 66), str(left), font=f, fill=CHALK + (255,), anchor='mm')
    # pause icon (two bars) at right + text
    d.rounded_rectangle([496, 42, 508, 90], radius=3, fill=CHALK + (255,))
    d.rounded_rectangle([518, 42, 530, 90], radius=3, fill=CHALK + (255,))
    t, base = render_line('עצרו וחשבו', 46, CHALK)
    img.alpha_composite(t, (int(478 - t.size[0] + 6), int(66 - (base - 46 * 0.34))))
    a = smooth(min(1, tl / 0.4)) * smooth(min(1, (secs + 0.3 - tl) / 0.3))
    if a < 1:
        arr = np.array(img, np.float32); arr[..., 3] *= a
        img = Image.fromarray(arr.astype(np.uint8), 'RGBA')
    return img, (int(cx - 280), int(cy - 65))


# ---------------------------------------------------------------- screens
class Screen:
    def __init__(self, header=None, header_color=CHALK, name=''):
        self.items = []   # [start, dur, el, end]
        self.dyn = []     # [start, end, fn]
        self.t = 0.5
        self.name = name
        self.events = []  # countdown starts (screen-relative)
        self.header = header or ''
        if header:
            self.add(Text(header, 1240, 54, 46, header_color), dur=0.6, gap=0.0)
            self.add(Shape([('line', (1240, 90), (1240 - max(260, self._last_w()), 90), DIM, 2.5)]), dur=0.5, gap=0.15)

    def _last_w(self):
        return getattr(self.items[-1][2], 'textw', 300)

    def add(self, el, dur=0.8, gap=0.35, at=None, end=None):
        st = self.t if at is None else at
        self.items.append([st, dur, el, end])
        if at is None:
            self.t = st + dur + gap
        return el

    def par(self, el, dur=0.6, delay=0.0, end=None):
        """add at cursor (+delay) without moving the cursor."""
        self.items.append([self.t + delay, dur, el, end])
        return el

    def set_end(self, el, t):
        for it in self.items:
            if it[2] is el:
                it[3] = t

    def lines(self, els, dur=0.9, gap=0.55):
        for e in els:
            self.add(e, dur, gap)

    def wait(self, s):
        self.t += s

    def countdown(self, secs, cx=640, cy=640):
        st = self.t
        self.dyn.append([st, st + secs + 0.3, lambda tl, s=secs: countdown_frame(tl, s, cx, cy)])
        self.events.append(st)
        self.t = st + secs + 0.45
        return st

    def hold(self, s=3.5):
        self.dur = self.t + s
        return self

    def duration(self):
        if not hasattr(self, 'dur'):
            self.hold()
        return self.dur


def overlays():
    logo = Image.open(LOGO).convert('RGBA')
    lh = 70
    logo = logo.resize((int(logo.size[0] * lh / logo.size[1]), lh), Image.LANCZOS)
    cred, base = render_line('ערכה: רוני מודן', 24, DIM)
    return [(logo, (22, 14)), (cred, (22, H - cred.size[1] - 6))]


OVER = None


def render_video(screens, out_mp4, crf=28, stills_dir=None):
    global OVER
    if OVER is None:
        OVER = overlays()
    total = sum(s.duration() for s in screens)
    nframes = int(round(total * FPS))
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-',
           '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
           '-c:v', 'libx264', '-preset', 'slow', '-tune', 'stillimage', '-crf', str(crf), '-x264-params', 'keyint=500:min-keyint=50', '-pix_fmt', 'yuv420p', 
           '-c:a', 'aac', '-b:a', '24k', '-movflags', '+faststart', out_mp4]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    prev_last = None
    events = []
    t0 = 0.0
    for s in screens:
        dur = s.duration()
        n = int(round((t0 + dur) * FPS)) - int(round(t0 * FPS))
        events += [t0 + e for e in s.events]
        items = sorted(s.items, key=lambda it: it[0] + it[1])
        base = BGIMG.copy()
        merged = set()
        last_bytes = None
        last_frame = None
        for k in range(n):
            t = k / FPS
            changed = False
            for idx, (st, du, el, en) in enumerate(items):
                if idx not in merged and t >= st + du and (en is None):
                    im, pos = el.final(); base.alpha_composite(im, pos); merged.add(idx); changed = True
            active = [(st, du, el, en) for (st, du, el, en) in items if st <= t < st + du]
            ending = [(st, du, el, en) for (st, du, el, en) in items if en is not None and st + du <= t < en]
            dyn = [(a, b, fn) for (a, b, fn) in s.dyn if a <= t < b]
            trans = prev_last is not None and t < 0.45
            if not active and not ending and not dyn and not trans and not changed and last_bytes is not None:
                pr.stdin.write(last_bytes); continue
            fr = base.copy()
            for st, du, el, en in active:
                im, pos = el.at((t - st) / du); fr.alpha_composite(im, pos)
            for st, du, el, en in ending:
                im, pos = el.final()
                fa = smooth(min(1.0, (en - t) / 0.4))
                if fa < 1:
                    a = np.array(im, np.float32); a[..., 3] *= fa; im = Image.fromarray(a.astype(np.uint8), 'RGBA')
                fr.alpha_composite(im, pos)
            for a, b, fn in dyn:
                im, pos = fn(t - a); fr.alpha_composite(im, pos)
            if trans:
                fr = Image.blend(prev_last, fr, smooth(t / 0.45))
            for im, pos in OVER:
                fr.alpha_composite(im, pos)
            rgb = fr.convert('RGB')
            last_frame = rgb
            last_bytes = rgb.tobytes()
            pr.stdin.write(last_bytes)
        # last frame of screen w/o overlays for crossfade
        fr = base.copy()
        for st, du, el, en in items:
            if en is not None and en > dur:
                im, pos = el.final(); fr.alpha_composite(im, pos)
        prev_last = fr
        t0 += dur
    pr.stdin.close(); pr.wait()
    return total, events


def check_rhythm(screens, maxgap=35.0):
    t0, ev = 0.0, []
    for s in screens:
        ev += [t0 + e for e in s.events]
        t0 += s.duration()
    pts = [0.0] + ev + [t0]
    gaps = [b - a for a, b in zip(pts[:-1], pts[1:])]
    return t0, ev, max(gaps), gaps
