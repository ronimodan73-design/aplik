"""ספריית צלילים מסונתזים — בלי זכויות יוצרים, נוצרת מאפס."""
import numpy as np, wave
from pathlib import Path

SR = 48000

def _t(sec): return np.arange(int(SR * sec)) / SR

def _lowpass(x, a):  # a: 0..1 (smaller = darker)
    y = np.empty_like(x); acc = 0.0
    a = np.broadcast_to(a, x.shape)
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc); y[i] = acc
    return y

def pop():
    t = _t(0.14); f = 900 * np.exp(-t * 18) + 380
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28) * 0.8

def tick():
    t = _t(0.05); n = np.random.default_rng(1).standard_normal(len(t))
    return (np.diff(n, prepend=0) * 0.25 + np.sin(2 * np.pi * 2400 * t) * 0.5) * np.exp(-t * 120)

def ding():
    t = _t(2.2)
    s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in
            [(1046.5, 1, 2.2), (2093, .45, 3.5), (3136, .25, 5), (1568, .2, 2.8)])
    return s * 0.45 * np.minimum(1, t * 400)

def whoosh():
    t = _t(0.8); n = np.random.default_rng(2).standard_normal(len(t))
    env = np.sin(np.pi * t / 0.8) ** 2
    return _lowpass(n, 0.04 + 0.25 * env) * env * 1.6

def riser():
    t = _t(2.0); f = 180 + 700 * (t / 2) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    n = _lowpass(np.random.default_rng(3).standard_normal(len(t)), 0.02 + 0.3 * t / 2) * 0.6
    return (tone + n) * (t / 2) ** 1.5

def heartbeat():
    out = np.zeros(int(SR * 2.8))
    for beat in range(3):
        for off, amp in [(0, 1), (0.24, .7)]:
            t = _t(0.25); s = np.sin(2 * np.pi * 55 * t) * np.exp(-t * 22) * amp
            i = int(SR * (beat * 0.9 + off)); out[i:i + len(s)] += s
    return out * 0.9

def freeze():
    t = _t(0.6); f = 1400 * np.exp(-t * 6) + 120
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * 0.4
    tt = _t(0.3); th = np.sin(2 * np.pi * 50 * tt) * np.exp(-tt * 14)
    s[:len(th)] += th * 0.9
    return s

LIB = dict(pop=pop, tick=tick, ding=ding, whoosh=whoosh, riser=riser, heartbeat=heartbeat, freeze=freeze)

def write_all(folder):
    folder = Path(folder); folder.mkdir(parents=True, exist_ok=True)
    for name, fn in LIB.items():
        x = fn(); x = x / max(1e-9, np.abs(x).max()) * 0.8
        pcm = (np.repeat(x[:, None], 2, 1) * 32767).astype("<i2")
        with wave.open(str(folder / f"{name}.wav"), "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    return folder
