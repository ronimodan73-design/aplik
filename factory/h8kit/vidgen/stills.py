import sys, importlib, subprocess, os
mod = importlib.import_module(sys.argv[1])
S = mod.build()
vid = '/home/claude/aplik/share/h8kids/vid/%s.mp4' % mod.NAME
od = '/tmp/st_%s' % mod.NAME
os.makedirs(od, exist_ok=True)
for f in os.listdir(od): os.remove(os.path.join(od, f))
ts, t0 = [], 0
for s in S:
    d = s.duration()
    for e in s.events: ts.append(t0 + e + 3.0)
    ts.append(t0 + d - 0.15)
    t0 += d
ts.sort()
for i, t in enumerate(ts):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', '%.2f' % t, '-i', vid, '-frames:v', '1', '%s/%02d.png' % (od, i)])
files = sorted(os.listdir(od))
for k in range(0, len(files), 6):
    grp = [os.path.join(od, f) for f in files[k:k+6]]
    subprocess.run(['montage'] + grp + ['-tile', '2x3', '-geometry', '960x540+4+4', '-background', '#111', '%s/m%d.jpg' % (od, k // 6)])
print(len(ts), [round(t,1) for t in ts])
