import numpy as np,cv2,subprocess,math
from PIL import Image,ImageDraw,ImageFont
a=np.fromfile('src.raw',np.uint8).reshape(-1,1280,720,3)
W,H=720,1280;N=len(a);pp=np.concatenate([np.arange(N),np.arange(N-2,0,-1)])
FM=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',44)
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',92)
FS=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',38)
def glitch(f,amt,rng):
    f=f.copy();s=int(30*amt)
    r=np.roll(f[...,0],s,1);b=np.roll(f[...,2],-s,1);f[...,0]=r;f[...,2]=b
    for _ in range(int(10*amt)):
        y=rng.integers(0,H-60);h=rng.integers(8,90);dx=int(rng.integers(-120,120)*amt)
        f[y:y+h]=np.roll(f[y:y+h],dx,1)
        if rng.random()<0.3: f[y:y+h,:,rng.integers(0,3)]=255
    return f
def vhs(f,i,rng):
    x=f.astype(np.float32)
    yuv=cv2.cvtColor(f,cv2.COLOR_RGB2YCrCb).astype(np.float32)
    yuv[...,1:]=cv2.blur(yuv[...,1:],(25,3))  # color bleed
    x=cv2.cvtColor(np.clip(yuv,0,255).astype(np.uint8),cv2.COLOR_YCrCb2RGB).astype(np.float32)
    x=x*np.array([1.08,0.98,0.88])+np.array([10,0,-5])  # warm faded
    x=x*0.9+25
    x+=rng.normal(0,14,(H,W,1))
    x[::4]*=0.72  # scanlines
    ty=(i*11)%(H+200)-100  # tracking band
    if 0<ty<H-40:
        band=x[ty:ty+40];x[ty:ty+40]=np.roll(band,int(rng.integers(10,40)),1)+50
    v=np.linspace(-1,1,W)[None,:]**2+np.linspace(-1,1,H)[:,None]**2
    x*=(1-0.35*v)[...,None]
    return np.clip(x,0,255).astype(np.uint8)
def osd(img,i):
    im=Image.fromarray(img);d=ImageDraw.Draw(im)
    if (i//15)%2==0: d.ellipse([40,70,74,104],fill=(255,30,30))
    d.text((88,62),'PLAY ▶',font=FM,fill=(255,255,255))
    s=i//30;d.text((40,H-150),f'SP  00:{s//60:02d}:{s%60:02d}',font=FM,fill=(255,255,255))
    d.text((40,H-95),'DEC. 07 2026',font=FM,fill=(255,255,255))
    return np.array(im)
def title(img,txt,sub,i,rng,jit):
    im=Image.fromarray(img);d=ImageDraw.Draw(im);w=d.textlength(txt,font=FB);x=W/2-w/2;y=200
    if jit:
        d.text((x-8,y),txt,font=FB,fill=(255,0,80));d.text((x+8,y+3),txt,font=FB,fill=(0,230,255))
    d.text((x,y),txt,font=FB,fill=(255,255,255))
    if sub: w2=d.textlength(sub,font=FS);d.text((W/2-w2/2,y+130),sub,font=FS,fill=(255,255,255),stroke_width=3,stroke_fill=(0,0,0))
    out=np.array(im)
    if jit:
        for _ in range(3):
            yy=int(rng.integers(y,y+110));h=int(rng.integers(6,20));out[yy:yy+h]=np.roll(out[yy:yy+h],int(rng.integers(-40,40)),1)
    return out
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart','glitch.mp4'],stdin=subprocess.PIPE)
for i in range(330):
    rng=np.random.default_rng(i);f=a[pp[i%len(pp)]]
    if i<40: out=f
    elif i<75:  # glitch burst
        amt=0.4+0.6*abs(math.sin(i*0.7));out=glitch(f,amt,rng)
        out=title(out,'גליץ׳',None,i,rng,True)
    elif i<90: out=glitch(f,0.15,rng)
    elif i<250:  # VHS
        out=osd(vhs(f,i,rng),i)
        if 100<i<160: out=title(out,'רטרו','כמו קלטת וידאו',i,rng,(i%9)<2)
        if i in range(195,203) or i in range(230,236): out=glitch(out,0.8,rng)
    elif i<275:  # static noise transition
        n=rng.integers(0,255,(H//4,W//4,1),dtype=np.uint8);n=cv2.resize(np.repeat(n,3,2),(W,H),interpolation=cv2.INTER_NEAREST)
        t=(i-250)/25;mix=1-abs(t*2-1);out=(vhs(f,i,rng)*(1-mix)+n*mix).astype(np.uint8)
    else:
        out=glitch(f,0.05+0.1*(i%11==0),rng);out=title(out,'רוני מודן','ערכה: רוני מודן · שחקים',i,rng,(i%13)<2)
    p.stdin.write(out.tobytes())
p.stdin.close();p.wait()
