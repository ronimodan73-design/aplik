import numpy as np,cv2,subprocess,math
from PIL import Image,ImageDraw,ImageFont
from seg import a,seg
W,H=720,1280;N=len(a);pp=np.concatenate([np.arange(N),np.arange(N-2,0,-1)])
FZ=26;fz=a[26];mk=seg(fz)
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FN=ImageFont.truetype(FB,120);FS=ImageFont.truetype(FB,44);FT=ImageFont.truetype(FB,40)
Z=1.18;CX,CY=300,720
def zoom(img,z):
    M=np.float32([[z,0,CX*(1-z)],[0,z,CY*(1-z)]]);return cv2.warpAffine(img,M,(W,H),borderMode=cv2.BORDER_REFLECT)
def tp(x,y): return (CX+(x-CX)*Z, CY+(y-CY)*Z)
def wob(pts,seed):
    r=np.random.default_rng(seed);return [(x+r.normal(0,1.5),y+r.normal(0,1.5)) for x,y in pts]
def partial(d,pts,t,col,w):
    if t<=0: return
    n=max(2,int(len(pts)*min(1,t)));d.line(pts[:n],fill=col,width=w,joint='curve')
def star(cx,cy,r):
    return [(cx+(r if k%2==0 else r*0.45)*math.cos(-math.pi/2+k*math.pi/5),cy+(r if k%2==0 else r*0.45)*math.sin(-math.pi/2+k*math.pi/5)) for k in range(11)]
def dense(pts,n=12):
    out=[]
    for p0,p1 in zip(pts,pts[1:]):
        for k in range(n): t=k/n;out.append((p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t))
    out.append(pts[-1]);return out
# crown above head (source coords ~ head top y 400, x 120-430)
crown=dense([tp(150,420),tp(170,300),tp(225,370),tp(285,270),tp(345,370),tp(400,300),tp(420,420),tp(150,420)])
arrow=[tp(560,470+k) for k in []]
# curved arrow from label (right) to glasses
P0=np.array([600,520.]);P1=np.array([640,640.]);P2=np.array(tp(455,665))
arr=[tuple((1-t)**2*P0+2*(1-t)*t*P1+t*t*P2) for t in np.linspace(0,1,30)]
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart','intro.mp4'],stdin=subprocess.PIPE)
PINK=(255,60,150);YEL=(255,215,0);CYAN=(0,200,255)
for i in range(300):
    if i<FZ or i>=255:
        f=a[pp[i%len(pp)]] if i<FZ else a[pp[(i-255+FZ)%len(pp)]];out=f
        if i>=255:
            t=min(1,(i-255)/8);out=out
    else:
        j=i-FZ;z=1+(Z-1)*min(1,1-(1-min(1,j/12))**3)
        g=cv2.cvtColor(cv2.cvtColor(fz,cv2.COLOR_RGB2GRAY),cv2.COLOR_GRAY2RGB).astype(np.float32)
        tg=min(1,j/8);bg=fz*(1-tg)+(g*0.8+20)*tg
        m=mk[...,None]
        ol=cv2.GaussianBlur(cv2.dilate((mk>0.5).astype(np.uint8),np.ones((17,17),np.uint8)).astype(np.float32),(7,7),0)[...,None]*tg
        img=bg*(1-ol)+np.array(PINK)*ol
        img=img*(1-m)+fz*m
        if j<4: img=img*(1-(1-j/4)*0.8)+255*(1-j/4)*0.8
        img=zoom(np.clip(img,0,255).astype(np.uint8),z)
        im=Image.fromarray(img);d=ImageDraw.Draw(im)
        partial(d,wob(crown,1),(j-14)/18,YEL,9)
        for k,(sx,sy,r) in enumerate([(80,520,30),(560,330,40),(60,990,24),(620,880,28)]):
            t=min(1,max(0,(j-30-k*5)/8))
            if t>0:
                s=star(sx,sy,r*(t+0.15*math.sin(i*0.3)));d.polygon(s,outline=CYAN,fill=None,width=6)
        # name block
        if j>=40:
            t=min(1,(j-40)/8);y=int(80+(1-t)*-200)
            txt='רוני';w=d.textlength(txt,font=FN)
            d.text((W-40-w,y),txt,font=FN,fill=(255,255,255),stroke_width=8,stroke_fill=PINK)
        if j>=55:
            s='מורה למתמטיקה';w=d.textlength(s,font=FS);d.rounded_rectangle([W-60-w,215,W-25,280],18,fill=(30,20,60));d.text((W-42-w,222),s,font=FS,fill=YEL)
        if j>=75:
            partial(d,wob(arr,3),(j-75)/12,(255,255,255),7)
            if j>=88:
                e=np.array(arr[-1]);dv=e-np.array(arr[-3]);dv/=np.linalg.norm(dv);n=np.array([-dv[1],dv[0]])
                d.line([tuple(e),tuple(e-dv*26+n*18)],fill=(255,255,255),width=7);d.line([tuple(e),tuple(e-dv*26-n*18)],fill=(255,255,255),width=7)
            s='רואה כל טעות';w=d.textlength(s,font=FT);d.text((690-w,450),s,font=FT,fill=(255,255,255),stroke_width=5,stroke_fill=(0,0,0))
        if j>=110:
            s='סופר־כוח: שברים';w=d.textlength(s,font=FT)
            t=min(1,(j-110)/8);x=int(40-(1-t)*500)
            d.rounded_rectangle([x-10,1130,x+w+20,1195],16,fill=PINK);d.text((x+5,1138),s,font=FT,fill=(255,255,255))
        out=np.array(im)
    p.stdin.write(out.tobytes())
p.stdin.close();p.wait()
