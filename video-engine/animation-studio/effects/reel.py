import numpy as np,cv2,subprocess
from PIL import Image,ImageDraw,ImageFont
from seg import a,seg
W,H=720,1280;FPS=30
N=len(a); pp=np.concatenate([np.arange(N),np.arange(N-2,0,-1)])
def src(i): return a[pp[i%len(pp)]]
masks={}
def M(i):
    k=pp[i%len(pp)]
    if k not in masks: masks[k]=seg(a[k])
    return masks[k]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',62)
FS=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',38)
def label(img,txt,t,sub=None):
    im=Image.fromarray(img);d=ImageDraw.Draw(im)
    w=d.textlength(txt,font=F)
    p=min(1,t*4); y=int(1080+ (1-p)*120)
    d.rounded_rectangle([W/2-w/2-30,y-15,W/2+w/2+30,y+85],30,fill=(20,20,40))
    d.text((W/2-w/2,y),txt,font=F,fill=(255,230,80))
    if sub:
        s=sub;ws=d.textlength(s,font=FS);d.text((W/2-ws/2,y+105),s,font=FS,fill=(255,255,255),stroke_width=3,stroke_fill=(0,0,0))
    return np.array(im)
def cartoon(f):
    c=f.copy()
    for _ in range(3): c=cv2.bilateralFilter(c,9,60,60)
    c=(c//40*40+20).astype(np.uint8)
    c=cv2.convertScaleAbs(c,alpha=1.15,beta=10)
    g=cv2.medianBlur(cv2.cvtColor(f,cv2.COLOR_RGB2GRAY),7)
    e=cv2.adaptiveThreshold(g,255,cv2.ADAPTIVE_THRESH_MEAN_C,cv2.THRESH_BINARY,9,4)
    return cv2.bitwise_and(c,c,mask=e)
def cart2(f,i):
    mk=M(i)[...,None]; c=cartoon(f).astype(np.float32)
    y=np.linspace(0,1,H)[:,None,None]
    bg=np.array([255,236,200])*(1-y)+np.array([255,190,210])*y
    return (c*mk+bg*(1-mk)).astype(np.uint8)
def sketch(f):
    f=cv2.bilateralFilter(f,9,50,50)
    g,_=cv2.pencilSketch(cv2.cvtColor(f,cv2.COLOR_RGB2BGR),sigma_s=60,sigma_r=0.06,shade_factor=0.02)
    return cv2.cvtColor(g,cv2.COLOR_GRAY2RGB)
def neon(f,i):
    g=cv2.GaussianBlur(cv2.cvtColor(f,cv2.COLOR_RGB2GRAY),(5,5),0)
    e=cv2.Canny(g,40,110); e=cv2.dilate(e,None)
    hue=(i*3)%180
    col=cv2.cvtColor(np.uint8([[[hue,255,255]]]),cv2.COLOR_HSV2RGB)[0,0]
    col2=cv2.cvtColor(np.uint8([[[(hue+60)%180,255,255]]]),cv2.COLOR_HSV2RGB)[0,0]
    ef=e.astype(np.float32)/255
    glow=cv2.GaussianBlur(ef,(0,0),9)*2.2
    out=ef[...,None]*col+np.clip(glow,0,1)[...,None]*col2*0.9
    return np.clip(out,0,255).astype(np.uint8)
def newbg(f,i):
    mk=M(i)[...,None]
    y=np.linspace(0,1,H)[:,None,None]
    bg=(np.array([30,10,90])*(1-y)+np.array([255,90,150])*y)*np.ones((H,W,3))
    # stars / math symbols
    rng=np.random.default_rng(1);bg=bg.astype(np.uint8)
    im=Image.fromarray(bg);d=ImageDraw.Draw(im)
    for k in range(40):
        x=rng.integers(0,W);yy=(rng.integers(0,H)-i*4*(1+k%3))%H
        d.text((x,yy),'+−·=π√²%'[k%8],font=FS,fill=(255,255,255))
    bg=np.array(im).astype(np.float32)
    # glow outline
    edge=cv2.GaussianBlur((mk[...,0]>0.5).astype(np.float32),(0,0),12)
    bg=np.clip(bg+edge[...,None]*np.array([255,240,120])*0.8,0,255)
    return (f*mk+bg*(1-mk)).astype(np.uint8)
def popart(f):
    s=cv2.resize(f,(W//2,H//2));out=np.zeros((H,W,3),np.uint8)
    g=cv2.cvtColor(s,cv2.COLOR_RGB2GRAY)
    pals=[((255,40,120),(255,230,0)),((0,200,255),(255,80,0)),((120,0,255),(0,255,150)),((255,150,0),(0,60,255))]
    for k,(c1,c2) in enumerate(pals):
        q=(g>110)[...,None]; t=np.where(q,np.array(c2),np.array(c1)).astype(np.uint8)
        e=cv2.Canny(g,60,140)>0; t[e]=0
        out[(k//2)*H//2:(k//2+1)*H//2,(k%2)*W//2:(k%2+1)*W//2]=t
    return out
def zoom(img,z):
    if z<=1.001: return img
    h,w=img.shape[:2];ch,cw=int(h/z),int(w/z);y0,x0=(h-ch)//2,(w-cw)//2
    return cv2.resize(img[y0:y0+ch,x0:x0+cw],(w,h))
segs=[('orig',45),('cartoon',80),('sketch',70),('neon',70),('bg',85),('pop',70),('end',50)]
names={'cartoon':('מאויר','כמו קומיקס'),'sketch':('סקיצה','ציור בעיפרון'),'neon':('ניאון','קווים זוהרים'),'bg':('רקע חדש','הרקע הוחלף'),'pop':('פופ־ארט','4 צבעים')}
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart','reel.mp4'],stdin=subprocess.PIPE)
i=0;prev=None
for kind,n in segs:
    for j in range(n):
        t=j/n;f=src(i)
        if kind=='orig':
            fr=label(f,'אפקטים',t,'מהסרטון שלך') if j>10 else f
        elif kind=='end':
            fr=cart2(f,i);fr=(fr*0.4).astype(np.uint8)
            fr=label(fr,'רוני מודן',t,'מוכנה לסרטון הבא')
        else:
            fx={'cartoon':lambda x:cart2(x,i),'sketch':sketch,'pop':popart}.get(kind)
            fr=fx(f) if fx else (neon(f,i) if kind=='neon' else newbg(f,i))
            fr=zoom(fr,1+0.08*t)
            fr=label(fr,names[kind][0],t,names[kind][1])
        if prev is not None and j<10:  # wipe transition
            x=int(W*(j/10)); fr=fr.copy(); fr[:, x:]=prev[:, x:]
            fr[:,max(0,x-4):x+4]=255
        if j==n-1: prev=fr
        p.stdin.write(fr.tobytes()); i+=1
p.stdin.close();p.wait()
