"""Record an animated board page to MP4 (no voice, soft music).  python3 board_video.py boards/like-terms.html out.mp4 [--silent]
--steps=0,1: רק הצעדים האלה (סרטון לכל רמה) · --silent: בלי מוזיקה בכלל (רוני 17.12.2026: סרטוני פתרון בלי רעש)"""
import sys,subprocess,numpy as np,wave,os
TMP=f"/tmp/_bv{os.getpid()}"  # קובץ זמני לכל הרצה, כדי שאפשר להקליט כמה סרטונים במקביל
from playwright.sync_api import sync_playwright
SILENT='--silent' in sys.argv; src,out=sys.argv[1],sys.argv[2]; ONLY=[int(x) for a in sys.argv if a.startswith('--steps=') for x in a[8:].split(',')]; FPS=12 if SILENT else 25; HOLD=1.5
with sync_playwright() as p:
  import os; _ex=os.environ.get('CHROME'); b=p.chromium.launch(**({'executable_path':_ex,'args':['--no-sandbox']} if _ex else {})); pg=b.new_page(viewport={"width":1280,"height":720})
  pg.goto("file://"+__import__('os').path.abspath(src)); pg.wait_for_timeout(1500)
  pg.evaluate("document.querySelector('.player').style.display='none'")
  n=pg.evaluate("STEPS.length"); durs=pg.evaluate("STEPS.map(s=>s.dur)")
  ff=subprocess.Popen(["ffmpeg","-y","-v","error","-f","image2pipe","-c:v","mjpeg","-r",str(FPS),"-i","-","-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p",TMP+".mp4"],stdin=subprocess.PIPE)
  total=0
  for i in (ONLY or range(n)):
    pg.evaluate(f"go({i}); playing=false;")
    for f in range(int((durs[i]+HOLD)*FPS)):
      pg.evaluate(f"t=Math.min({f/FPS},STEPS[{i}].dur); render();")
      ff.stdin.write(pg.screenshot(type="jpeg",quality=90)); total+=1
  ff.stdin.close(); ff.wait(); b.close()
if SILENT:
  subprocess.run(["ffmpeg","-y","-v","error","-i",TMP+".mp4","-c","copy","-movflags","+faststart",out],check=True); print(out,round(total/FPS,1),"s"); sys.exit()
T=total/FPS; sr=44100; tt=np.arange(int(T*sr))/sr
ch=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]]; y=np.zeros_like(tt)
for k in range(int(T//4)+1):
  a,bnd=k*4,min(T,k*4+4); m=(tt>=a)&(tt<bnd); env=np.clip(np.minimum(tt[m]-a,bnd-tt[m])/1.2,0,1)
  for f0 in ch[k%4]: y[m]+=np.sin(2*np.pi*f0*tt[m])*env*0.05+np.sin(2*np.pi*f0*2*tt[m])*env*0.012
y=np.clip(y,-1,1); w=wave.open(TMP+".wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y*32767*0.6).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg","-y","-v","error","-i",TMP+".mp4","-i",TMP+".wav","-c:v","copy","-c:a","aac","-shortest",out],check=True)
print(out,round(T,1),"s")
