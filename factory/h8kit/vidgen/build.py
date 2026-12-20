import sys, importlib, subprocess, os, time
from engine import render_video, check_rhythm
VID = '/home/claude/aplik/share/h8kids/vid'
IMG = '/home/claude/aplik/share/h8kids/img'
mod = importlib.import_module(sys.argv[1])
S = mod.build()
tot, ev, mx, gaps = check_rhythm(S)
print('duration %.1f  countdowns %s  maxgap %.1f' % (tot, [round(e, 1) for e in ev], mx))
for s in S: print('  %-10s %.1f' % (s.name, s.duration()))
if '--dry' in sys.argv: sys.exit()
out = os.path.join(VID, mod.NAME + '.mp4')
t = time.time()
render_video(S, out)
print('rendered in %.0fs, size %.2f MB' % (time.time() - t, os.path.getsize(out) / 1e6))
