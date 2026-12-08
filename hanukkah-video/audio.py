# פסקול מקורי ומרגש ל"טיסת האור" – מסונכרן לציר הזמן של engine.js (כולל סצנת העלייה למטוס)
# פסנתר + מיתרים + מקהלה, 66 BPM, מהלך vi-IV-I-V, עלייה בטון (מודולציה) בשיא הנר השמיני.
import numpy as np, wave, os

SR = 44100
END = 290.0
N = int((END + 5) * SR)
rng = np.random.default_rng(3)
music = np.zeros((N, 2)); sfx = np.zeros((N, 2))

# ---- ציר זמן (חייב להתאים ל-engine.js) ----
BOARD, ANN, TAKE, LIFT = 16, 32, 40, 45
CLOUDS, ABOVE, MEN, SHAMASH = 50.5, 56, 60, 64
ST, STLEN = 70, 18
IGNITES = [ST + STLEN * k + 2.0 for k in range(7)]
EIGHTH, KIDS, KIDGAP, CONV, IGN8 = 196, 200, 1.0, 235, 237.8
LAND, TOUCH, FINAL = 245, 256, 259
WINDOWS = [BOARD + (-2.5 + 0.3 * i + 5.9) for i in range(34)]
DOOR = BOARD + 14.6

BEAT = 60 / 66; BAR = BEAT * 4
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def add(buf, t0, sig, pan=0.0, gain=1.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    sig = sig[: N - i]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(sig), 0] += sig * l * gain * 1.414
    buf[i:i + len(sig), 1] += sig * r * gain * 1.414
def env(n, a, r, curve=2):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na) ** curve
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 1.6
    return e

# ---------- כלים ----------
def piano(m, vel=0.5, dur=4.0):
    f = mtof(m); n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    bright = 0.6 + 0.6 * vel
    for k in range(1, 11):
        fk = f * k * (1 + 0.00035 * k * k)
        if fk > 15000: break
        a = (1 / k ** (1.9 - bright * 0.6)) * np.exp(-t * (0.55 + 0.55 * k) * (f / 330) ** 0.35)
        s += a * (np.sin(2 * np.pi * fk * t) + 0.3 * np.sin(2 * np.pi * fk * 1.0015 * t))
    s *= np.minimum(1, t / 0.003) * env(n, 0, 0.4)
    return s * vel * 0.2

def strings(ms, dur, vel=0.3, att=1.4, rel=2.0, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for m in ms:
        f = mtof(m)
        for v in range(5):
            det = (v - 2) * 0.0022 + rng.normal(0, 0.0005)
            vib = 1 + 0.003 * np.sin(2 * np.pi * (4.8 + v * 0.3) * t + rng.random() * 6)
            ph = 2 * np.pi * np.cumsum(f * (1 + det) * vib) / SR + rng.random() * 6
            for k in range(1, 14):
                if f * k > 9000: break
                s += np.sin(k * ph) / k * np.exp(-k * f / (2200 * bright))
    s *= 1 + 0.08 * np.sin(2 * np.pi * 0.2 * t)
    s *= env(n, att, rel)
    return s * vel * 0.012

FORM = [(800, 1.0, 90), (1150, 0.5, 110), (2900, 0.12, 150)]     # תנועה "אָה"
def choir(ms, dur, vel=0.3, att=2.0, rel=2.5):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for m in ms:
        f = mtof(m)
        for v in range(4):
            det = (v - 1.5) * 0.003
            vib = 1 + 0.004 * np.sin(2 * np.pi * (5.3 + v * 0.4) * t + v)
            ph = 2 * np.pi * np.cumsum(f * (1 + det) * vib) / SR
            for k in range(1, 30):
                fk = f * k
                if fk > 5000: break
                a = sum(g * np.exp(-((fk - F) / (bw * 2.2)) ** 2) for F, g, bw in FORM) + 0.04 / k
                s += a * np.sin(k * ph)
    s *= env(n, att, rel)
    return s * vel * 0.02

def bell(m, vel=0.4, dur=4.5):
    f = mtof(m); n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for ratio, amp, dec in [(1, 1, 1.0), (2.0, 0.45, 1.6), (2.76, 0.4, 2.2), (5.4, 0.2, 3.2), (8.93, 0.1, 4.5)]:
        s += amp * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t * dec)
    return s * np.minimum(1, t / 0.002) * vel * 0.14

def celesta(m, vel=0.3, dur=2.5):
    f = mtof(m); n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 6)
    return s * np.minimum(1, t / 0.002) * vel * 0.13

def noise(dur, lo, hi, color=0.0):
    n = int(dur * SR); x = rng.standard_normal(n)
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR)
    mask = ((fr >= lo) & (fr <= hi)).astype(float)
    if color: mask *= 1 / np.maximum(fr, 20) ** color
    y = np.fft.irfft(X * mask, n); return y / (np.abs(y).max() + 1e-9)
def timpani(m=38, vel=0.6):
    n = int(3 * SR); t = np.arange(n) / SR; f = mtof(m)
    s = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.15 * np.exp(-t * 25))) / SR) * np.exp(-t * 1.6)
    s += 0.5 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 3)
    s += noise(3, 40, 600) * np.exp(-t * 14) * 0.35
    return s * vel * 0.5
def boom(vel=1.0):
    n = int(4 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * np.cumsum(28 + 60 * np.exp(-t * 5)) / SR) * np.exp(-t * 1.1)
    return (s + noise(4, 20, 180) * np.exp(-t * 4) * 0.35) * vel * 0.8
def swell(dur, lo, hi, p=2.5):
    s = noise(dur, lo, hi); return s * np.linspace(0, 1, len(s)) ** p
def cymbal(dur=6, vel=0.2, rev=False):
    s = noise(dur, 3500, 16000); t = np.linspace(0, 1, len(s))
    return s * ((t ** 3) if rev else np.exp(-t * dur * 0.8)) * vel

# ---------- הרמוניה ----------
CH = {  # בס, צלילי אמצע
    'Bm': (35, [54, 59, 62, 66]), 'G': (31, [55, 59, 62, 67]), 'D': (38, [54, 57, 62, 66]),
    'A': (33, [52, 57, 61, 64]), 'Em': (40, [55, 59, 64, 67]), 'F#m': (42, [54, 57, 61, 66]),
    'Asus': (33, [52, 57, 62, 64]),
}
PROG = ['Bm', 'G', 'D', 'A']                       # vi IV I V – המהלך הכי מרגש
PROG_B = ['G', 'A', 'F#m', 'Bm', 'Em', 'G', 'Asus', 'A']
THEME_A = [  # (רבע, צליל, אורך ברבעים) לכל תיבה
    [(0, 66, 2), (2, 64, 1), (3, 62, 1)], [(0, 62, 2), (2, 59, 1), (3, 62, 1)],
    [(0, 69, 3), (3, 66, 1)], [(0, 64, 4)],
    [(0, 66, 1), (1, 64, 1), (2, 66, 1), (3, 69, 1)], [(0, 71, 2), (2, 69, 1), (3, 67, 1)],
    [(0, 66, 2), (2, 62, 1), (3, 64, 1)], [(0, 61, 2), (2, 64, 2)],
]
THEME_B = [[(0, 71, 2), (2, 69, 2)], [(0, 69, 2), (2, 64, 2)], [(0, 66, 3), (3, 69, 1)], [(0, 74, 4)],
           [(0, 71, 2), (2, 67, 2)], [(0, 74, 2), (2, 71, 2)], [(0, 69, 3), (3, 71, 1)], [(0, 73, 4)]]

def play(a, b, prog=PROG, tr=0, piano_arp=0.0, piano_mel=0.0, mel=THEME_A, strv=0.0, str_mel=0.0,
         choirv=0.0, bass=0.0, cel=0.0, timp=0.0, oct_mel=False, ramp=None, mel_shift=0):
    nb = int(np.ceil((b - a) / BAR))
    for i in range(nb):
        t0 = a + i * BAR
        if t0 >= b - 0.2: break
        g = 1.0 if ramp is None else float(np.interp(t0, ramp[0], ramp[1]))
        bs, tones = CH[prog[i % len(prog)]]; bs += tr; tones = [x + tr for x in tones]
        L = min(BAR + 2.2, b - t0 + 2.2)
        if strv: add(music, t0, strings([bs + 12] + tones[:3], L, strv * g), pan=-0.15)
        if choirv: add(music, t0, choir(tones[1:], L, choirv * g), pan=0.15)
        if bass:
            add(music, t0, piano(bs, bass * g, 5), 0); add(music, t0, strings([bs], L, bass * g * 1.8, att=0.3, bright=0.5), 0)
        if piano_arp:
            pat = [0, 1, 2, 3, 2, 1, 2, 3]
            for j, p in enumerate(pat):
                tt = t0 + j * BEAT / 2
                if tt < b: add(music, tt, piano(tones[p] + (12 if j == 3 else 0), piano_arp * g * (1 if j % 2 == 0 else 0.7), 4), pan=0.3 * (p - 1.5) / 1.5)
            add(music, t0, piano(bs + 12, piano_arp * g * 1.2, 5), 0)
        if cel:
            for j in range(4):
                tt = t0 + BEAT * (j + 0.5)
                if tt < b: add(music, tt, celesta(tones[(j * 3) % 4] + 24, cel * g), pan=0.6 - j * 0.4)
        if timp and i % 2 == 0: add(music, t0, timpani(bs + 12, timp * g), 0)
        for (bo, m, ln) in mel[i % len(mel)]:
            tt = t0 + bo * BEAT; m = m + tr + mel_shift
            if tt >= b: continue
            if piano_mel:
                add(music, tt, piano(m + 12, piano_mel * g, max(3, ln * BEAT + 2)), pan=-0.05)
                if oct_mel: add(music, tt, piano(m, piano_mel * g * 0.6, max(3, ln * BEAT + 2)), pan=0.05)
            if str_mel: add(music, tt, strings([m + 12, m] if oct_mel else [m + 12], ln * BEAT + 0.6, str_mel * g, att=0.25, rel=0.8, bright=1.4), pan=0)

# ===================== הפסקול =====================
# פתיחה (0-16): פסנתר בודד, מלודיה ראשונה בשקט
add(music, 0.2, strings([47, 54], 9, 0.25, att=4, rel=3))
play(1.0, 16.0, piano_mel=0.36, piano_arp=0.0, ramp=([1, 16], [0.8, 1]))
add(sfx, 10.0, swell(1.6, 2500, 9000), gain=0.03)        # ברק הכרטיס

# העלייה למטוס (16-32): ארפג'ו חם + מיתרים נכנסים, צליל צ'לסטה לכל חלון שנדלק
play(16.0, 31.0, piano_arp=0.17, strv=0.22, piano_mel=0.2, mel=THEME_B, ramp=([16, 24, 31], [0.6, 1, 0.8]))
PENT = [74, 76, 78, 81, 83, 86, 88, 90, 93, 95]
for i, tw in enumerate(WINDOWS): add(music, tw, celesta(PENT[i % 10], 0.16), pan=-0.6 + 1.2 * i / 33)
add(sfx, DOOR, noise(0.5, 80, 1500) * np.exp(-np.linspace(0, 6, int(0.5 * SR))), gain=0.25)  # הדלת נסגרת
# רעש רחבה עדין
d = 16; tt = np.arange(int(d * SR)) / SR
add(sfx, 16, noise(d, 40, 900, 0.8) * np.interp(tt, [0, 2, 14, 16], [0, 0.12, 0.12, 0]))

# תא הנוסעים + המראה (32-60)
d = 62 - 31.5; tt = np.arange(int(d * SR)) / SR + 31.5
hum = noise(d, 30, 400, 0.9); roar = noise(d, 60, 3500, 0.4)
whine = np.sin(2 * np.pi * np.cumsum(np.interp(tt, [31.5, 40, 46, 62], [900, 1100, 2400, 2600])) / SR)
e_h = np.interp(tt, [31.5, 33, 40, 46, 54, 62], [0, 0.32, 0.36, 0.5, 0.25, 0])
e_r = np.interp(tt, [31.5, 40, 43, 46, 50, 56, 62], [0, 0.02, 0.45, 0.7, 0.5, 0.08, 0])
e_w = np.interp(tt, [31.5, 40, 46, 56, 62], [0, 0.01, 0.025, 0.008, 0])
add(sfx, 31.5, hum * e_h + roar * e_r + whine * e_w)
add(sfx, ANN + 0.3, bell(81, 0.9, 2.5)); add(sfx, ANN + 0.85, bell(77, 0.9, 3))
add(music, 31.5, strings([47, 54, 59], 9, 0.2, att=2, rel=3))
# בנייה במהלך ההמראה: תופים ומיתרים מתעצמים
play(TAKE, ABOVE, strv=0.3, timp=0.5, bass=0.15, ramp=([40, 50, 56], [0.4, 0.8, 1.1]))
add(sfx, CLOUDS, swell(2.2, 200, 5000), gain=0.2)
add(sfx, ABOVE - 3, cymbal(3, 0.22, rev=True))
# יוצאים מעל העננים – הרגע הראשון של "וואו"
add(music, ABOVE, choir([62, 66, 69, 74], 6, 0.5, att=0.6, rel=3.5)); add(music, ABOVE, timpani(38, 0.8))
add(music, ABOVE, strings([50, 62, 66, 69], 6, 0.38, att=0.3, rel=3))
add(music, ABOVE, cymbal(5, 0.13))

# החנוכייה (60-70)
play(MEN, ST, piano_arp=0.15, strv=0.22, piano_mel=0.28, ramp=([60, 70], [0.7, 1]))
add(sfx, SHAMASH - 1.0, swell(1.0, 1500, 8000), gain=0.06)
add(music, SHAMASH, bell(86, 0.55)); add(music, SHAMASH + 0.05, bell(81, 0.35), pan=0.2)

# שבע התחנות (70-196): שכבות מצטרפות בהדרגה
play(ST, ST + STLEN * 2, piano_arp=0.17, strv=0.26, piano_mel=0.33, bass=0.14)
play(ST + STLEN * 2, ST + STLEN * 4, piano_arp=0.16, strv=0.32, piano_mel=0.3, str_mel=0.18, bass=0.18, cel=0.1)
play(ST + STLEN * 4, ST + STLEN * 5, prog=PROG_B, mel=THEME_B, piano_arp=0.15, strv=0.32, str_mel=0.22, choirv=0.22, bass=0.18)
play(ST + STLEN * 5, EIGHTH, piano_arp=0.17, strv=0.36, str_mel=0.28, piano_mel=0.3, choirv=0.3, bass=0.22, cel=0.1, timp=0.25,
     oct_mel=True, ramp=([160, 196], [0.95, 1.08]))
for k, t0 in enumerate(IGNITES):
    add(sfx, t0 - 1.2, swell(1.2, 1500, 9000), gain=0.05)
    add(music, t0, bell(86, 0.5), pan=0.3 - k * 0.1); add(music, t0 + 0.04, bell(93, 0.28), pan=-0.2)

# הנר השמיני (196-235): התלמידים עפים לחנוכייה – בנייה רגשית
play(EIGHTH, CONV, piano_arp=0.18, strv=0.38, str_mel=0.3, piano_mel=0.28, mel=THEME_A, choirv=0.34, bass=0.24, cel=0.12, timp=0.35,
     oct_mel=True, ramp=([196, 215, 235], [0.85, 1.0, 1.2]))
for i in range(34): add(music, KIDS + i * KIDGAP + 0.1, celesta(PENT[(i * 3) % 10], 0.18), pan=((i % 7) - 3) / 4)
# התעצמות
add(sfx, CONV, swell(IGN8 - CONV, 300, 12000, 3), gain=0.3)
add(music, CONV, strings([57, 61, 64, 69, 73], IGN8 - CONV + 0.5, 0.55, att=2.5, rel=0.3))
add(music, CONV, choir([64, 69, 73], IGN8 - CONV + 0.5, 0.45, att=2.5, rel=0.3))
add(sfx, IGN8 - 2.5, cymbal(2.5, 0.25, rev=True))
for j in range(6): add(music, CONV + 0.6 + j * 0.36, timpani(45, 0.35 + j * 0.08), 0)
# השיא: עלייה בטון ל-E מז'ור, כל התזמורת
add(sfx, IGN8, boom(1.0)); add(sfx, IGN8, cymbal(6, 0.16))
add(music, IGN8, bell(88, 0.8, 6)); add(music, IGN8, bell(100, 0.3, 6), pan=0.3)
play(IGN8, LAND + 1.5, tr=2, strv=0.5, str_mel=0.4, piano_mel=0.36, choirv=0.48, bass=0.3, timp=0.5, oct_mel=True,
     piano_arp=0.14, ramp=([237.8, 243, 246.5], [1.15, 1.0, 0.6]))

# נחיתה (245-259): רגוע, מיתרים יורדים
play(LAND + 1.5, FINAL, strv=0.25, piano_arp=0.1, ramp=([246, 259], [0.8, 0.5]))
d = FINAL + 1.5 - LAND; tt = np.arange(int(d * SR)) / SR + LAND
hum = noise(d, 30, 400, 0.9); roar = noise(d, 60, 3500, 0.4)
add(sfx, LAND, hum * np.interp(tt, [245, 248, 256, 260.5], [0, 0.3, 0.35, 0]) + roar * np.interp(tt, [245, 255.8, 256.3, 258, 260.5], [0, 0.03, 0.5, 0.3, 0]))
add(sfx, 250, swell(1.8, 200, 5000), gain=0.16)
add(sfx, TOUCH, boom(0.45))

# סיום (259-284): פסנתר בודד חוזר על המנגינה, ואקורד אחרון
add(music, FINAL - 0.5, strings([47, 54, 59], 8, 0.25, att=3))
play(FINAL + 0.5, 273.5, piano_mel=0.38, strv=0.2, choirv=0.15, ramp=([259, 273], [0.8, 1]))
add(music, 273.5, strings([38, 50, 57, 62, 66], 10.5, 0.4, att=0.8, rel=7))
add(music, 273.5, choir([62, 66, 69], 10, 0.3, att=1, rel=7))
for j, m in enumerate([62, 66, 69, 74, 78, 81]): add(music, 273.5 + j * 0.4, piano(m, 0.33, 7))
add(music, 278.5, bell(86, 0.3, 5))

# ===== כפתור הקריאה לדיילת: "דינג" לכל הודעה של תלמיד =====
import json
for m in json.load(open('config.json', encoding='utf-8')).get('callButton', []):
    add(sfx, m['t'], bell(88, 0.7, 1.6), pan=0.5); add(sfx, m['t'] + 0.05, bell(95, 0.35, 1.2), pan=0.5)

# ===== הדהוד אולם קונצרטים =====
def reverb(x, secs=4.0, wet=0.38):
    m = int(secs * SR); t = np.arange(m) / SR; out = np.zeros_like(x)
    L = 1 << int(np.ceil(np.log2(len(x) + m)))
    for ch in range(2):
        ir = rng.standard_normal(m) * np.exp(-t / 0.95); ir[: int(0.025 * SR)] = 0
        IRf = np.fft.rfft(ir); fr = np.fft.rfftfreq(m, 1 / SR); IRf *= 1 / (1 + (fr / 6000) ** 2)
        ir = np.fft.irfft(IRf, m)
        y = np.fft.irfft(np.fft.rfft(x[:, ch], L) * np.fft.rfft(ir, L), L)[: len(x)]
        out[:, ch] = y / np.sqrt((ir ** 2).sum()) / 60
    return x * (1 - wet * 0.5) + out * wet * 2.2

print('reverb...')
music = reverb(music)
# קול מקורי מקטעי הווידאו, והמוזיקה מתמעטת מתחתיו
duck = np.ones(N)
for ca in json.load(open('config.json', encoding='utf-8')).get('clipAudio', []):
    if not os.path.exists(ca['file']): continue
    with wave.open(ca['file']) as wf:
        x = np.frombuffer(wf.readframes(wf.getnframes()), '<i2').reshape(-1, 2) / 32767
    x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * 0.08          # נרמול עוצמה
    n = len(x); fl = int(0.15 * SR); e = np.ones(n); e[:fl] = np.linspace(0, 1, fl); e[-fl:] = np.linspace(1, 0, fl)
    i0 = int(ca['t'] * SR); sfx[i0:i0 + n] += x * e[:, None]
    r = int(0.4 * SR); d = np.ones(n + 2 * r) * 0.3; d[:r] = np.linspace(1, 0.3, r); d[-r:] = np.linspace(0.3, 1, r)
    a0 = max(0, i0 - r); duck[a0:a0 + len(d)] = np.minimum(duck[a0:a0 + len(d)], d[: len(duck[a0:a0 + len(d)])])
music *= duck[:, None]
mix = music + sfx * 0.42
fade = np.ones(N); i0, i1 = int((END - 3.5) * SR), int(END * SR)
fade[i0:i1] = np.linspace(1, 0, i1 - i0) ** 1.5; fade[i1:] = 0
mix *= fade[:, None]
ref = mix[int(80 * SR):int(190 * SR)]
g = 10 ** ((-17.0 - 20 * np.log10(np.sqrt((ref ** 2).mean()) + 1e-12)) / 20)
mix = np.tanh(mix * g * 1.1) / 1.1 * 0.95
mix = mix[: int(END * SR)]
# ===== פתיח "חדשות ח׳3" (20 שניות) לפני הכול =====
NEWS = 40.0
nn = int(NEWS * SR); news = np.zeros((nn + SR, 2))
def nadd(t0, sig, pan=0.0, gain=1.0):
    i = int(t0 * SR); sig = sig[: len(news) - i]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    news[i:i + len(sig), 0] += sig * l * gain * 1.414; news[i:i + len(sig), 1] += sig * r * gain * 1.414
nb = 60 / 120
for i in range(int(20.0 / nb)):                       # פעימה של מהדורה
    t0 = i * nb
    nadd(t0, timpani(38, 0.5 if i % 4 == 0 else 0.25), 0)
    for j, m in enumerate([62, 69, 74]):
        if i % 2 == 0: nadd(t0 + 0.02 * j, piano(m + (0 if (i // 8) % 2 == 0 else -2), 0.22, 1.2), (j - 1) * 0.4)
for t0 in [1.15, 5.0, 9.7, 14.4]:                     # מכה + וווש בכל כותרת
    nadd(t0, boom(0.9)); nadd(t0 - 0.5, swell(0.5, 800, 9000), gain=0.25)
    nadd(t0, strings([50, 57, 62, 69], 2.2, 0.7, att=0.02, rel=1.4), 0)
nadd(0, strings([38, 50, 57], 20.0, 0.25, att=1.5, rel=1.5))
# מונטאז' (20-30): בום בכל תמונה, ולוח המראות (30-40): קלאק-קלאק
nadd(20.0, strings([38, 50, 57], 1.6, 0.4, att=0.3, rel=0.6))
for i in range(10): nadd(21.6 + i * 0.8, boom(0.55)); nadd(21.6 + i * 0.8, cymbal(0.4, 0.08))
nadd(29.6, boom(1.0)); nadd(29.6, strings([50, 62, 66, 69], 2.5, 0.6, att=0.05, rel=2))
flap = noise(0.03, 1500, 7000)
for i in range(6):
    for j in range(18): nadd(30.3 + i * 0.45 + j * 0.045, flap * np.exp(-np.linspace(0, 6, len(flap))), gain=0.25)
nadd(30.0, strings([50, 57, 62, 66], 10, 0.3, att=1.5, rel=2))
news = news[:nn]
news = news / (np.abs(news).max() + 1e-9) * 0.8
fade = int(0.8 * SR); news[-fade:] *= np.linspace(1, 0, fade)[:, None]
# ===== מוקד תלונות (24 ש׳): מוזיקה קלילה, "טק" לכל פנייה, "טראח" לכל חותמת =====
CL = 24.0; cn = int(CL * SR); comp = np.zeros((cn + SR, 2))
def cadd(t0, sig, pan=0.0, gain=1.0):
    i = int(t0 * SR); sig = sig[: len(comp) - i]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    comp[i:i + len(sig), 0] += sig * l * gain * 1.414; comp[i:i + len(sig), 1] += sig * r * gain * 1.414
bt = 60 / 104
pl = [62, 66, 69, 66, 64, 67, 71, 67]
for i in range(int(19.2 / bt)):
    cadd(i * bt, piano(pl[i % 8] + (12 if i % 4 == 3 else 0), 0.22, 0.9), 0.3 * ((i % 3) - 1))
    if i % 2 == 0: cadd(i * bt, piano(38 + (0 if (i // 8) % 2 == 0 else 5), 0.25, 1.2), 0)
for i in range(8):
    t0 = i * 2.4
    for j in range(4): cadd(t0 + 0.05 + j * 0.07, noise(0.02, 2000, 8000) * 0.5, 0.4)      # טק טק
    cadd(t0 + 1.05, boom(0.45)); cadd(t0 + 1.05, noise(0.12, 200, 3000) * np.exp(-np.linspace(0, 8, int(0.12 * SR))), gain=0.6)
cadd(19.2, strings([50, 57, 62, 66], 4.8, 0.35, att=0.4, rel=2)); cadd(19.3, bell(86, 0.5)); cadd(21.1, bell(81, 0.4))
comp = comp[:cn]; comp = comp / (np.abs(comp).max() + 1e-9) * 0.7
f = int(0.5 * SR); comp[:f] *= np.linspace(0, 1, f)[:, None]; comp[-f:] *= np.linspace(1, 0, f)[:, None]
# ===== נחיתת חירום (12 ש׳) – נכנסת בזמן-סיפור 178 =====
ELA = 12.0; en = int(ELA * SR); emer = np.zeros((en + SR, 2))
def eadd(t0, sig, pan=0.0, gain=1.0):
    i = int(t0 * SR); sig = sig[: len(emer) - i]
    emer[i:i + len(sig), 0] += sig * gain; emer[i:i + len(sig), 1] += sig * gain
eadd(0.3, bell(81, 0.9, 2.5)); eadd(0.85, bell(77, 0.9, 3))
eadd(0.5, strings([47, 54, 59, 62], 7, 0.3, att=1.5, rel=2))
eadd(7.6, strings([50, 62, 66, 69], 4.4, 0.45, att=0.4, rel=2)); eadd(7.6, bell(86, 0.4, 4))
emer = emer[:en]; emer = emer / (np.abs(emer).max() + 1e-9) * 0.6
f = int(0.4 * SR); emer[:f] *= np.linspace(0, 1, f)[:, None]; emer[-f:] *= np.linspace(1, 0, f)[:, None]
# ===================== גרסה 8 (CUT=v8): כותרת → חדשות → הסיפור מ-7 ש׳ → רוני שרה =====================
if os.environ.get('CUT') == 'v8':
    PRE, TITLE, NE, FROM, SING = 26.0, 6.0, 22.6, 7.0, 10.0
    story = mix[int(FROM * SR):]
    tot = int((PRE + SING) * SR) + len(story)
    out = np.zeros((tot, 2))
    def oadd(t0, sig, pan=0.0, gain=1.0):
        i = int(t0 * SR); sig = sig[: len(out) - i]
        if sig.ndim == 1:
            l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
            out[i:i + len(sig), 0] += sig * l * gain * 1.414; out[i:i + len(sig), 1] += sig * r * gain * 1.414
        else: out[i:i + len(sig)] += sig * gain
    # שיר א׳ (זמני – עד שרוני תשלח שיר): פתיחת הפסקול, נעצר בבום של החדשות
    a = mix[: int(TITLE * SR)].copy(); f = int(0.12 * SR); a[-f:] *= np.linspace(1, 0, f)[:, None]
    oadd(0, a, gain=1.6)
    # מוזיקת חדשות
    nw = np.zeros((int((PRE - TITLE + 1) * SR), 2))
    def wadd(t0, sig, pan=0.0, gain=1.0):
        i = int(t0 * SR); sig = sig[: len(nw) - i]
        l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
        nw[i:i + len(sig), 0] += sig * l * gain * 1.414; nw[i:i + len(sig), 1] += sig * r * gain * 1.414
    nb = 60 / 120; L = NE - TITLE
    for i in range(int(L / nb)):
        t0 = i * nb
        wadd(t0, timpani(38, 0.5 if i % 4 == 0 else 0.25), 0)
        for j, m in enumerate([62, 69, 74]):
            if i % 2 == 0: wadd(t0 + 0.02 * j, piano(m + (0 if (i // 8) % 2 == 0 else -2), 0.22, 1.2), (j - 1) * 0.4)
    wadd(0, strings([38, 50, 57], L, 0.25, att=1.0, rel=1.0))
    for t0 in [0.0, 3.0, 7.2]:
        wadd(t0, boom(0.9)); wadd(t0, strings([50, 57, 62, 69], 2.2, 0.7, att=0.02, rel=1.4))
    t0 = 17.5 - TITLE                                     # המבזק
    wadd(t0 - 0.5, swell(0.5, 800, 9000), gain=0.3); wadd(t0, boom(1.0)); wadd(t0, cymbal(2.5, 0.15))
    for k in range(3): wadd(t0 + 0.15 + k * 0.32, bell(93, 0.55, 0.6))
    wadd(t0, strings([49, 56, 61, 68], 3.0, 0.7, att=0.02, rel=1.6))
    t0 = NE - TITLE                                       # סיום המהדורה
    wadd(t0, boom(0.9)); wadd(t0, strings([50, 57, 62, 66, 74], 3.2, 0.7, att=0.05, rel=1.8)); wadd(t0 + 0.1, bell(86, 0.5, 3))
    nw = nw / (np.abs(nw).max() + 1e-9) * 0.8
    e = np.ones(len(nw)); i1 = int((PRE - TITLE - 0.9) * SR); i2 = int((PRE - TITLE) * SR); e[i1:i2] = np.linspace(1, 0, i2 - i1); e[i2:] = 0
    oadd(TITLE, nw * e[:, None])
    # השיר הראשון חוזר: הסיפור מ-7 ש׳ (כרטיס העלייה)
    b = story.copy(); f = int(0.8 * SR); b[:f] *= np.linspace(0, 1, f)[:, None]
    oadd(PRE, b)
    # רוני שרה (מקום לסרטון שלה)
    t0 = PRE + len(story) / SR
    oadd(t0 + 0.4, bell(81, 0.35, 3)); oadd(t0 + 1.6, bell(86, 0.35, 3))
    oadd(t0 + 3.8, strings([50, 57, 62, 66], 5.8, 0.25, att=1.0, rel=1.5))
    os.makedirs('out', exist_ok=True)
    with wave.open('out/soundtrack-v8.wav', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(out, -1, 1) * 32767).astype('<i2').tobytes())
    print('v8 ok', len(out) / SR, 'sec'); raise SystemExit
cut = int(178.0 * SR); fd = int(0.4 * SR)
a1 = mix[:cut].copy(); a2 = mix[cut:].copy()
a1[-fd:] *= np.linspace(1, 0, fd)[:, None]; a2[:fd] *= np.linspace(0, 1, fd)[:, None]
mix = np.concatenate([news, comp, a1, emer, a2])
os.makedirs('out', exist_ok=True)
with wave.open('out/soundtrack.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('ok', mix.shape[0] / SR, 'sec')
