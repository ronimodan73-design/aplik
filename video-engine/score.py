"""מוזיקה מקורית לפי מבנה הסרט: אש (מתח) → קסם (פעמונים) → הצלה (שיא) → פסנתר חם."""
import numpy as np, wave
SR = 44100
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def add(buf, start, sig, gain=1.0):
    i = int(start * SR)
    if i >= len(buf) or i < 0: return
    j = min(len(buf), i + len(sig)); buf[i:j] += sig[:j - i] * gain
def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sign(np.sin(2*np.pi*f*t)) * 0.5 + np.sin(2*np.pi*f*t)
    k = np.exp(-t / 0.12); return np.convolve(s * k, np.ones(30)/30, 'same')
def taiko(dur=0.9):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 55 + 60 * np.exp(-t * 25); s = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 5)
    s += np.random.randn(n) * np.exp(-t * 40) * 0.3; return s
def hat():
    n = int(0.05 * SR); s = np.random.randn(n); s = s - np.convolve(s, np.ones(6)/6, 'same')
    return s * np.exp(-np.arange(n) / SR * 80) * 0.25
def bell(f, dur=1.6, decay=0.7):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(a * np.sin(2*np.pi*f*r*t) * np.exp(-t / (decay / r**0.5)) for r, a in [(1, 1), (2.76, .35), (5.4, .15), (2, .2)])
    return s * np.minimum(1, t / 0.003)
def pad(freqs, dur, att=1.5, rel=1.5):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2*np.pi*f*t + np.sin(2*np.pi*0.3*t)) + 0.4*np.sin(2*np.pi*f*1.003*t) for f in freqs)
    e = np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel); return s * e / len(freqs)
def strings(freqs, dur, att):
    n = int(dur * SR); t = np.arange(n) / SR; s = 0
    for f in freqs:
        for dt in (-0.004, 0, 0.004):
            ph = 2*np.pi*f*(1+dt)*t; s = s + (2*((ph/(2*np.pi)) % 1) - 1)
    s = np.convolve(s, np.ones(18)/18, 'same'); e = np.minimum(1, t / att) * np.minimum(1, (dur - t) / 0.4)
    return s * e / (3 * len(freqs))

def compose(cues, total, out):
    """cues: list of (start, end, kind)  kind in fire|silence|magic|rescue|piano"""
    L = np.zeros(int((total + 1) * SR))
    for s0, s1, k in cues:
        d = s1 - s0
        if k == "fire":
            bpm = 120; st = 60 / bpm / 4; notes = [38, 38, 50, 38, 38, 45, 38, 48]
            i = 0; t = s0
            while t < s1 - 0.05:
                add(L, t, bass(midi(notes[i % 8]), st * 1.1), 0.22)
                if i % 16 == 0: add(L, t, taiko(), 0.55)
                if i % 2 == 0: add(L, t, hat(), 0.5)
                i += 1; t += st
            add(L, s0, pad([midi(50), midi(57), midi(62)], d, 2, 0.5), 0.10)
        elif k == "magic":
            bpm = 70; st = 60 / bpm / 2; scale = [74, 76, 78, 80, 81, 83, 85, 86]
            i = 0; t = s0 + 0.5
            while t < s1 - 0.3:
                add(L, t, bell(midi(scale[(i*3) % 8] + (12 if i % 7 == 6 else 0))), 0.16); i += 1; t += st
            add(L, s0 + 0.5, pad([midi(62), midi(68), midi(73)], d - 0.5, 2.5, 1.0), 0.12)
        elif k == "rescue":
            bpm = 128; st = 60 / bpm / 4; notes = [38, 38, 50, 38, 42, 45, 38, 50]
            i = 0; t = s0
            while t < s1 - 0.05:
                add(L, t, bass(midi(notes[i % 8]), st * 1.1), 0.22)
                if i % 8 == 0: add(L, t, taiko(), 0.5 + 0.4 * (t - s0) / d)
                if i % 2 == 0: add(L, t, hat(), 0.5)
                i += 1; t += st
            add(L, s0, strings([midi(62), midi(66), midi(69), midi(74)], d, d * 0.8), 0.22)
        elif k == "hit":
            add(L, s0, taiko(1.6), 0.9); add(L, s0, strings([midi(50), midi(62), midi(66), midi(69), midi(74), midi(78)], d, 0.05), 0.3)
        elif k == "piano":
            bpm = 80; st = 60 / bpm / 2; ch = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]]
            i = 0; t = s0
            while t < s1 - 0.5:
                c = ch[(i // 4) % 4]; add(L, t, bell(midi(c[i % 4] - 12), 2.2, 1.1), 0.2)
                if i % 4 == 0: add(L, t, bell(midi(c[0] - 24), 3, 1.5), 0.22)
                i += 1; t += st
    # עמעום קצוות של כל קטע כדי שהמעברים יהיו נקיים
    L = np.tanh(L * 1.2) * 0.8
    st = (np.clip(L, -1, 1) * 32767).astype(np.int16)
    w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
