import numpy as np,cv2,subprocess,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
a=np.fromfile('src.raw',np.uint8).reshape(-1,1280,720,3)
W,H=720,1280;FPS=30;N=len(a)
pp=np.concatenate([np.arange(N),np.arange(N-2,0,-1)])
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F=ImageFont.truetype(FB,96);FL=ImageFont.truetype(FB,58)
PINK=(235,40,140);GREEN=(20,170,70);BLUE=(30,110,235);GRAY=(60,60,70)
def tokens(items,y,font):
    d=ImageDraw.Draw(Image.new('RGBA',(1,1)))
    gap=22;ws=[d.textlength(t,font=font) for t,_ in items];tot=sum(ws)+gap*(len(ws)-1)
    x=(W-tot)/2;out=[]
    for (t,c),w in zip(items,ws):
        L=Image.new('RGBA',(W,H),(0,0,0,0));dd=ImageDraw.Draw(L)
        dd.text((x+4,y+5),t,font=font,fill=(0,0,0,90))
        dd.text((x,y),t,font=font,fill=c+(255,),stroke_width=7,stroke_fill=(255,255,255,255))
        out.append((np.array(L).astype(np.float32)/255,int(x),int(x+w+10),y,c));x+=w+gap
    return out
L1=tokens([('3²',PINK),('+',GRAY),('4²',GREEN),('=',GRAY),('5²',BLUE)],70,F)
L2=tokens([('9',PINK),('+',GRAY),('16',GREEN),('=',GRAY),('25',BLUE)],215,F)
seq=[(t,20+k*16) for k,t in enumerate(L1)]+[(t,110+k*14) for k,t in enumerate(L2)]
DUR=14
def comp(base,layer,frac):
    arr,x0,x1,y,c=layer;cut=int(x0+(x1-x0)*frac)
    m=arr[...,3].copy();m[:,cut:]=0
    base=base*(1-m[...,None])+arr[...,:3]*255*m[...,None]
    return base,(cut,y+62,c)
def pen(base,pt):
    x,y,c=pt;g=np.zeros((H,W),np.float32);cv2.circle(g,(x,y),9,1,-1)
    g=cv2.GaussianBlur(g,(0,0),10)*3
    base=base*(1-np.clip(g,0,1)[...,None])+np.array([255,250,200])*np.clip(g,0,1)[...,None]
    cv2.circle(base,(x,y),6,(255,255,255),-1);return base
# arrow path: from right side near face up to "5²" on line 1
L5=L1[4];tx=(L5[1]+L5[2])//2;ty=180
P0=np.array([640,640.]);P1=np.array([700,360.]);P2=np.array([tx+30,ty+10.])
pts=[((1-t)**2*P0+2*(1-t)*t*P1+t*t*P2) for t in np.linspace(0,1,40)]
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart','air.mp4'],stdin=subprocess.PIPE)
TOT=330
for i in range(TOT):
    f=a[pp[i%len(pp)]].astype(np.float32);last=None
    for layer,st in seq:
        if i>=st:
            fr=min(1,(i-st)/DUR);f,pt=comp(f,layer,fr)
            if fr<1:last=pt
    if last:f=pen(f,last)
    # arrow
    if i>=185:
        k=min(len(pts),int((i-185)/25*len(pts))+1);q=np.int32(pts[:k])
        cv2.polylines(f,[q],False,(255,255,255),14,cv2.LINE_AA)
        cv2.polylines(f,[q],False,(255,170,0),8,cv2.LINE_AA)
        if k==len(pts):
            e=pts[-1];d=pts[-1]-pts[-4];d/=np.linalg.norm(d);n=np.array([-d[1],d[0]])
            tri=np.int32([e+d*10,e-d*30+n*22,e-d*30-n*22])
            cv2.fillPoly(f,[tri],(255,170,0),cv2.LINE_AA);cv2.polylines(f,[tri],True,(255,255,255),4,cv2.LINE_AA)
    # glowing box around 25 + sparkles
    if i>=215:
        t=min(1,(i-215)/15);b=L2[4];x0,x1,y=b[1]-14,b[2]+4,b[3]+6
        pulse=0.6+0.4*math.sin(i*0.3)
        g=np.zeros((H,W),np.float32);cv2.rectangle(g,(x0,y),(x1,y+118),1,6)
        g=cv2.GaussianBlur(g,(0,0),8)*2.5*pulse*t
        f=f*(1-np.clip(g,0,1)[...,None])+np.array(BLUE)*np.clip(g,0,1)[...,None]
        cv2.rectangle(f,(x0,y),(x1,y+118),BLUE,5,cv2.LINE_AA)
        rng=np.random.default_rng(i//3)
        for _ in range(6):
            sx=int(rng.uniform(x0-40,x1+40));sy=int(rng.uniform(y-30,y+150));r=int(rng.uniform(4,9))
            cv2.line(f,(sx-r,sy),(sx+r,sy),(255,230,90),3,cv2.LINE_AA);cv2.line(f,(sx,sy-r),(sx,sy+r),(255,230,90),3,cv2.LINE_AA)
    # bottom label
    if i>=235:
        t=min(1,(i-235)/12);im=Image.fromarray(np.clip(f,0,255).astype(np.uint8));d=ImageDraw.Draw(im)
        txt='משפט פיתגורס';w=d.textlength(txt,font=FL);y=int(1100+(1-t)*150)
        d.rounded_rectangle([W/2-w/2-30,y-12,W/2+w/2+30,y+80],30,fill=(20,20,40));d.text((W/2-w/2,y),txt,font=FL,fill=(255,230,80))
        f=np.array(im).astype(np.float32)
    p.stdin.write(np.clip(f,0,255).astype(np.uint8).tobytes())
p.stdin.close();p.wait()
