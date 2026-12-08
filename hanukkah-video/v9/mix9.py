# פסקול גרסה 9: מוזיקה אמיתית לפי "מפת המוזיקה" + אפקטים וקול מקורי
#   חדשות/אולפן: Call to Adventure | לוח המראות: Enchanted Journey | צ'אט: Monkeys (בתוך chat_preview.wav)
#   הסיפור: "שיר הרקע" (בינתיים Bathed in the Light, יוחלף ב"מיליון חלומות") – ממשיך מאיפה שנעצר
#   הנר השמיני: Unity | נחיתת חירום: A Little Faith
import numpy as np, subprocess, json, wave, re, os
SR = 44100
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, '<i2').reshape(-1, 2).astype(np.float64) / 32768.0
def rms_norm(x, db):
    r = np.sqrt((x ** 2).mean()) + 1e-9
    return x * (10 ** (db / 20) / r)
def fade(x, fi=0.4, fo=0.6):
    x = x.copy(); a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x
def take(track, start, dur):
    i, n = int(start * SR), int(dur * SR)
    out = track[i:i + n]
    while len(out) < n: out = np.concatenate([out, track[: n - len(out)]])   # לולאה אם קצר
    return out

eng = open('engine.js').read()
COMPL = float(re.search(r'const COMPL = ([0-9.]+)', eng).group(1))
BR = float(re.search(r'const BR = ([0-9.]+)', eng).group(1))
CU0, CU = 32.0, float(re.search(r'const CU0 = 32, CU = ([0-9.]+)', eng).group(1))
EL0, EL = 178.0, 12.0
cfg = json.load(open('config.json'))
BED = os.environ.get('BED', 'music/Bathed_in_the_Light.mp3')
news_t = rms_norm(load('music/Call_to_Adventure.mp3'), -19)
dep_t = rms_norm(load('music/Enchanted_Journey.mp3'), -20)
bed = rms_norm(load(BED), -21)
unity = rms_norm(load('music/Unity.mp3'), -18)
faith = rms_norm(load('music/A_Little_Faith.mp3'), -21)
chat = load('out/chat_preview.wav')
sfx = load('out/story_sfx.wav')

parts = []
parts.append(fade(take(news_t, 0, 20), 0.05, 0.8))                       # פתיח + כותרות
br = lambda k: fade(take(news_t, 40 + k * 7, BR), 0.15, 0.5)              # חזרה לאולפן
parts.append(br(0)); parts.append(fade(take(news_t, 60, 10), 0.2, 0.6))  # מונטאז'
parts.append(br(1)); parts.append(fade(take(dep_t, 0, 10), 0.3, 0.8))    # לוח המראות
parts.append(br(2)); parts.append(fade(take(chat, 0, COMPL), 0.05, 0.6)) # צ'אט
parts.append(br(3))
pre = np.concatenate(parts)

# ---- הסיפור (זמן-סיפור tg) ----
L = len(sfx) / SR
music = np.zeros_like(sfx)
bed_pos = 0.0
def bed_seg(t0, t1):
    global bed_pos
    seg = take(bed, bed_pos, t1 - t0); bed_pos += t1 - t0
    i = int(t0 * SR); music[i:i + len(seg)] += fade(seg, 0.8, 0.8)
U0, U1 = 196.0, 245.0                       # הנר השמיני: Unity
bed_seg(0, U0)
u = fade(take(unity, 0, U1 - U0), 1.5, 2.0); i = int(U0 * SR); music[i:i + len(u)] += u
bed_seg(U1, L)                              # "מיליון חלומות" חוזר מאיפה שנעצר
# הנמכת המוזיקה מתחת לקול המקורי של הקטעים
duck = np.ones(len(music))
for ca in cfg.get('clipAudio', []):
    a0, a1 = int((ca['t'] - 0.4) * SR), int((ca['t'] + 4.2) * SR); duck[a0:a1] = 0.3
music *= duck[:, None]
story = music * 0.9 + sfx
# הכנסות: תקריב חלונות (מוזיקת רקע ממשיכה) ונחיתת חירום (A Little Faith)
cu_m = fade(take(bed, bed_pos, CU), 0.5, 0.5)
em_m = fade(take(faith, 0, EL), 0.6, 0.8)
c0, e0 = int(CU0 * SR), int(EL0 * SR)
story = np.concatenate([story[:c0], cu_m, story[c0:e0], em_m, story[e0:]])
mix = np.concatenate([pre, story])
mix = np.tanh(mix * 1.1) / 1.1
mix = mix / (np.abs(mix).max() + 1e-9) * 0.95
with wave.open('out/soundtrack9.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('ok', round(len(mix) / SR, 1), 'sec')
