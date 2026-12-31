"""python3 factory/y10/video.py OUT – סרטון שקט לכל נושא, מאותו תוכן של האפליקציה (1080x1920)"""
import sys,subprocess,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright as P
R=Path(__file__).resolve().parents[2];out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True);FR=20
NAME={'g':'גאומטריה','f':'חקירת פונקציה','t':'משיק עם פרמטר'}
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':360,'height':640},device_scale_factor=3)
    g.goto((R/'share/y10/index.html').as_uri()+'?v=1');g.wait_for_timeout(400)
    for k in NAME:
        d=Path('/tmp/v_'+k);shutil.rmtree(d,ignore_errors=True);d.mkdir();L=[];n=g.evaluate(f"L.{k}.steps.length")
        for s in range(n+1):
            F=1 if s==0 else 18
            for i in range(F):
                e=(i+1)/F;g.evaluate(f"frame('{k}',{s},{e*(2-e)})")
                if i==0:g.wait_for_timeout(60)
                f=d/f'{s}_{i:02}.jpg';g.screenshot(path=str(f),type='jpeg',quality=93)
                words=g.evaluate("document.querySelector('.wy')?.innerText.split(' ').length||14")
                L.append((f,1/FR if i<F-1 else (4.5 if s==0 else 3.2+words*.24)))
        (d/'l.txt').write_text(''.join(f"file '{f}'\nduration {t:.3f}\n" for f,t in L)+f"file '{L[-1][0]}'\n")
        subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',d/'l.txt','-vf',f'fps={FR},format=yuv420p','-c:v','libx264','-crf','20','-movflags','+faststart',out/f'כיתה י - {NAME[k]}.mp4'],check=True)
    b.close()
