"""מוזיקת רקע רגועה: הקנון של פכלבל (נחלת הכלל), עיבוד שלנו לפסנתר ומיתרים עדינים. מתאים את עצמו לאורך הסרטון.
python3 canon.py 94 out.wav [קובץ צלילים sf2/sf3]"""
import mido, sys, subprocess, random
from mido import Message as M
L = float(sys.argv[1]); out = sys.argv[2]; sf = sys.argv[3] if len(sys.argv) > 3 else '/usr/share/sounds/sf2/FluidR3_GM.sf2'
N = max(1, round((L - 5) / 17)); B = (L - 5) / (N * 16); ev = []; random.seed(4)
def n(ch, p, t, d, v): t += random.uniform(0, .012); ev.append((t * B, 1, M('note_on', channel=ch, note=p, velocity=max(1, min(110, int(v + random.uniform(-4, 4))))))); ev.append(((t + d) * B, 0, M('note_off', channel=ch, note=p)))
for ch, pr, vol, pan in ((0, 0, 112, 64), (1, 48, 58, 70), (2, 42, 66, 54)): ev += [(0, -1, M('program_change', channel=ch, program=pr))] + [(0, -1, M('control_change', channel=ch, control=c, value=v)) for c, v in ((7, vol), (10, pan), (91, 78))]
R = [38, 45, 47, 42, 43, 38, 43, 45]                                              # D A Bm F#m G D G A
C = [(62, 66, 69), (61, 64, 69), (62, 66, 71), (61, 66, 69), (62, 67, 71), (62, 66, 69), (62, 67, 71), (61, 64, 69)]
T1 = [78, 76, 74, 73, 71, 69, 71, 73]; T2 = [74, 73, 71, 69, 67, 66, 67, 69]
V8 = [[78, 81, 79, 78], [76, 73, 74, 76], [74, 78, 76, 74], [73, 69, 71, 73], [71, 74, 73, 71], [69, 66, 67, 69], [71, 67, 69, 71], [73, 76, 74, 73]]
def cycle(t, k, last):
    lv = [0, 1, 2, 3, 2, 4][min(k, 5)] if N > 2 else 1; lv = 4 if last and N > 3 else lv
    for i in range(8):
        s = t + i * 2; v = 50 + 4 * lv; n(0, R[i], s, 2, v)
        if lv == 0: n(0, C[i][0], s + 1, 1, 38); n(0, T1[i], s, 2, 60)
        else:
            for j, p in enumerate((R[i] + 12, C[i][0], C[i][1], C[i][2])): n(0, p, s + j * .5, .9, 36 + 3 * lv)
            if lv in (1, 4): n(0, T1[i], s, 2, 64 + 2 * lv); n(0, T2[i], s, 2, 50 + 2 * lv)
            if lv in (2, 3): [n(0, p, s + j * .5, .6, 60 + 3 * lv) for j, p in enumerate(V8[i])]
        if lv >= 1: [n(1, p, s, 2.05, 34 + 6 * lv) for p in C[i]]
        if lv >= 2: n(2, R[i] if R[i] > 41 else R[i] + 12, s, 2.05, 44 + 4 * lv)
for k in range(N): cycle(k * 16, k, k == N - 1)
e = N * 16
for j, p in enumerate((38, 50, 57, 62, 66, 74, 78)): n(0, p, e + j * .09, 4, 56)
for p in (62, 66, 69): n(1, p, e, 3, 40)
ev.sort(key=lambda x: (x[0], x[1])); mf = mido.MidiFile(ticks_per_beat=1000); tr = mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=1000000)); q = 0
for t, _, m in ev: tk = max(q, round(t * 1000)); tr.append(m.copy(time=tk - q)); q = tk
mf.save(out + '.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.6', '-r', '48000', '-F', out + '.raw.wav', sf, out + '.mid'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out + '.raw.wav', '-af', f'highpass=f=35,afade=t=in:d=0.4,afade=t=out:st={L - 2.2}:d=2.2,apad', '-t', str(L), out], check=True); import os; os.remove(out + '.raw.wav'); os.remove(out + '.mid')
