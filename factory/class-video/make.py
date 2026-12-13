# מפעל פתיחות לסרטוני כיתה – מריץ תבנית אחת עד קובץ MP4 מוכן
# שימוש: python3 make.py scan|museum|stars   (או all)
import subprocess, sys, os
from common import BASE, WORK, OUTDIR, C
T = {
    'scan':   ('scan.py',   'audio2.py', 'scan', 'המערכת מנתחת'),
    'museum': ('render.py', 'audio.py',  'part', 'מוזיאון הרגעים'),
    'stars':  ('stars.py',  'audio3.py', 'star', 'כוכבים'),
}
def run(name):
    vid, aud, pre, title = T[name]; py = sys.executable
    subprocess.run([py, os.path.join(BASE, 'assets.py')], check=True, cwd=BASE)
    ps = [subprocess.Popen([py, os.path.join(BASE, vid), 'video', str(a), str(b)], cwd=BASE) for a, b in ((0, 150), (150, 300))]
    for p in ps: assert p.wait() == 0
    subprocess.run([py, os.path.join(BASE, aud)], check=True, cwd=BASE)
    lst = os.path.join(WORK, f'{name}.txt')
    open(lst, 'w').write(f"file '{WORK}/{pre}_0.mp4'\nfile '{WORK}/{pre}_150.mp4'\n")
    wav = {'audio.py': 'music.wav', 'audio2.py': 'music2.wav', 'audio3.py': 'music3.wav'}[aud]
    out = os.path.join(OUTDIR, f"{title} {C['class'].replace('׳', '')}.mp4")
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-i', os.path.join(WORK, wav),
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
    print('מוכן:', out)
for n in (T if sys.argv[1] == 'all' else [sys.argv[1]]): run(n)
