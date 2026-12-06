import numpy as np,cv2,subprocess,math
from PIL import Image,ImageDraw,ImageFont
from seg import a,seg
W,H=720,1280;N=len(a)
pp=np.concatenate([np.arange(N),np.arange(N-2,0,-1)])
masks=[seg(a[k]) for k in range(N)]
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';FL=ImageFont.truetype(FB,64);FS=ImageFont.truetype(FB,36)
def cartoon(f):
    c=f.copy()
    for _ in range(3): c=cv2.bilateralFilter(c,9,60,60)
    c=(c//40*40+20).astype(np.uint8)
    g=cv2.medianBlur(cv2.cvtColor(f,cv2.COLOR_RGB2GRAY),7)
    e=cv2.adaptiveThreshold(g,255,cv2.ADAPTIVE_THRESH_MEAN_C,cv2.THRESH_BINARY,9,4)
    return cv2.bitwise_and(c,c,mask=e)
def duo(f):
    g=cv2.cvtColor(f,cv2.COLOR_RGB2GRAY).astype(np.float32)[...,None]/255
    return (np.array([110,20,170])*(1-g)+np.array([255,200,240])*g).astype(np.uint8)
y=np.linspace(0,1,H)[:,None,None]
BG=(np.array([15,10,40])*(1-y)+np.array([70,20,90])*y)*np.ones((H,W,3))
CL=[dict(cx=365,sc=0.52,off=0,fx=None,t0=10,spot=(255,240,180)),
    dict(cx=120,sc=0.42,off=20,fx=cartoon,t0=45,spot=(120,220,255)),
    dict(cx=585,sc=0.42,off=38,fx=duo,t0=80,spot=(255,120,210))]
def place(canvas,f,mk,c,s):
    sc=c['sc']*s
    if sc<0.02: return canvas
    cr=f[:,0:560];cm=mk[:,0:560]
    w,h=int(560*sc),int(1280*sc);fr=cv2.resize(cr,(w,h)).astype(np.float32);m=cv2.resize(cm,(w,h))[...,None]
    x0=int(c['cx']-w*0.42);y0=H-h
    xa,xb=max(0,x0),min(W,x0+w)
    sub=canvas[y0:H,xa:xb];fr=fr[:,xa-x0:xb-x0];m=m[:,xa-x0:xb-x0]
    canvas[y0:H,xa:xb]=sub*(1-m)+fr*m;return canvas
def spot(canvas,c,t):
    g=np.zeros((H,W),np.float32);cv2.ellipse(g,(c['cx'],H-330),(170,520),0,0,360,1,-1)
    g=cv2.GaussianBlur(g,(0,0),60)*0.55*t
    beam=np.zeros((H,W),np.float32);cv2.fillPoly(beam,[np.int32([[c['cx']-30,0],[c['cx']+30,0],[c['cx']+200,H],[c['cx']-200,H]])],1)
    beam=cv2.GaussianBlur(beam,(0,0),30)*0.18*t
    a_=np.clip(g+beam,0,1)[...,None];return canvas*(1-a_)+np.array(c['spot'])*a_
def bounce(t):
    if t<=0: return 0
    if t>=1: return 1
    return 1+1.1*math.sin(t*math.pi*1.5)*math.exp(-4*t)*1.0 if t>0.35 else (t/0.35)*1.15
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart','clone.mp4'],stdin=subprocess.PIPE)
TOT=300
for i in range(TOT):
    cv_=BG.copy()
    for c in CL:
        t=min(1,max(0,(i-c['t0'])/12));cv_=spot(cv_,c,t)
    for c in [CL[1],CL[2],CL[0]]:
        s=bounce((i-c['t0'])/22)
        k=pp[(i+c['off'])%len(pp)];f=a[k]
        if c['fx']: f=c['fx'](f)
        cv_=place(cv_,f,masks[k],c,s)
        if 0<=i-c['t0']<6:  # flash
            fl=(1-(i-c['t0'])/6)*0.6;cv_=cv_*(1-fl)+255*fl
    im=Image.fromarray(np.clip(cv_,0,255).astype(np.uint8));d=ImageDraw.Draw(im)
    if i>=115:
        t=min(1,(i-115)/12);txt='שלוש רוני';w=d.textlength(txt,font=FL);yy=int(120-(1-t)*200)
        d.text((W/2-w/2,yy),txt,font=FL,fill=(255,230,80),stroke_width=5,stroke_fill=(40,0,60))
        s2='מקורית · מאוירת · ורודה';w2=d.textlength(s2,font=FS)
        if i>=135: d.text((W/2-w2/2,yy+95),s2,font=FS,fill=(255,255,255),stroke_width=3,stroke_fill=(40,0,60))
    p.stdin.write(np.array(im).tobytes())
p.stdin.close();p.wait()
