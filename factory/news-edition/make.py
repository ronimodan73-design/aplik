#!/usr/bin/env python3
"""python3 make.py preview  -> out/preview.jpg (דף תמונות קטן, לאישור לפני רינדור)
python3 make.py video    -> out/video.mp4"""
import sys,json,base64,subprocess,os,glob,shutil
H=os.path.dirname(os.path.abspath(__file__));os.chdir(H);os.makedirs('out',exist_ok=True)
CFG=json.load(open('config.json',encoding='utf8'));END=sum(s['sec'] for s in CFG['scenes']);FPS=30
def run(c):subprocess.run(c,check=True)
def check():
    need={p for s in CFG['scenes'] for p in s.get('photos',[s['photo']] if 'photo' in s else [])}
    miss=[p for p in sorted(need) if not os.path.exists('photos/'+p)]
    if miss:sys.exit('חסרות תמונות בתיקייה photos: '+', '.join(miss))
def page(p):
    x=next((c for c in ('google-chrome','chromium','chromium-browser') if shutil.which(c)),None)
    b=p.chromium.launch(executable_path=shutil.which(x) if x else None,args=['--allow-file-access-from-files']);g=b.new_page()
    g.on('pageerror',lambda e:print('שגיאה:',e));g.goto('file://'+H+'/engine.html');g.evaluate('c=>init(c)',CFG);return g
def shot(g,t):return base64.b64decode(g.evaluate(f'frame({t})'))
def part(k,n):
    from playwright.sync_api import sync_playwright as P
    N=round(END*FPS);a,z=N*k//n,N*(k+1)//n
    with P() as p:
        g=page(p);f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',f'out/p{k}.mp4'],stdin=subprocess.PIPE)
        for i in range(a,z):f.stdin.write(shot(g,i/FPS))
        f.stdin.close();f.wait()
def preview():
    from playwright.sync_api import sync_playwright as P
    for f in glob.glob('out/s*.jpg'):os.remove(f)
    with P() as p:
        g=page(p);q=0
        for i,s in enumerate(CFG['scenes']):open(f'out/s{i:02d}.jpg','wb').write(shot(g,q+s['sec']-(1.6 if s['type']=='credits' else .8)));q+=s['sec']
    run(['montage',*sorted(glob.glob('out/s*.jpg')),'-tile','6x','-geometry','300x+4+4','out/preview.jpg'])
def video(n=2):
    import music
    end,cut=music.build(CFG,'out/m.mid');sf=next(f for f in ('/usr/share/sounds/sf2/FluidR3_GM.sf2','/usr/share/sounds/sf2/default-GM.sf2') if os.path.exists(f))
    run(['fluidsynth','-ni','-q','-g','.7','-r','48000','-F','out/m.wav',sf,'out/m.mid'])
    vol=f"volume='if(between(t,{cut},{cut+.6}),max(0,1-(t-{cut})*6),1)':eval=frame," if cut else ''
    run(['ffmpeg','-v','error','-y','-i','out/m.wav','-af',vol+f'loudnorm=I=-16:TP=-1.5:LRA=9,afade=t=out:st={end-1.8}:d=1.8,apad','-t',str(end),'-ar','48000','-ac','2','out/mix.wav'])
    ps=[subprocess.Popen([sys.executable,'make.py','part',str(k),str(n)]) for k in range(n)]
    if any(p.wait() for p in ps):sys.exit('הרינדור נכשל')
    open('out/l.txt','w').write(''.join(f"file 'p{k}.mp4'\n" for k in range(n)))
    run(['ffmpeg','-v','error','-y','-f','concat','-i','out/l.txt','-i','out/mix.wav','-c:v','libx264','-preset','veryfast','-crf','23','-maxrate','3800k','-bufsize','7600k','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','out/video.mp4'])
a=sys.argv[1] if len(sys.argv)>1 else 'preview'
if a=='part':part(int(sys.argv[2]),int(sys.argv[3]))
else:check();{'preview':preview,'video':video}[a]()
