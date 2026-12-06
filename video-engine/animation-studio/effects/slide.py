import numpy as np,cv2,subprocess,math
from PIL import Image,ImageDraw,ImageFont
from seg import a,seg
W,H=720,1280;N=len(a)
pp=np.concatenate([np.arange(N),np.arange(N-2,0,-1)])
masks=[seg(a[k]) for k in range(N)]
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FT=ImageFont.truetype(FB,60);FM=ImageFont.truetype(FB,54);FS=ImageFont.truetype(FB,26);FN=ImageFont.truetype(FB,34)
PINK=(235,40,140);GREEN=(20,170,70);BLUE=(30,110,235);INK=(30,30,50)
u=45;C=np.array([370,640.]);A=C+[0,-4*u];B=C+[3*u,0]
nrm=np.array([4*u,-3*u])/1.0  # outward from hyp, length 5u
nrm=nrm/np.linalg.norm(nrm)*5*u
SQ={'pink':(PINK,[C,B,B+[0,3*u],C+[0,3*u]],3),
    'green':(GREEN,[C,A,A+[-4*u,0],C+[-4*u,0]],4),
    'blue':(BLUE,[A,B,B+nrm,A+nrm],5)}
def ease(t): t=min(1,max(0,t)); return 1-(1-t)**3
def drawsq(d,key,t):
    col,pts,n=SQ[key];p0,p1,p2,p3=[np.array(p) for p in pts]
    if t<=0: return
    e=ease(t); q2=p1+(p2-p1)*e; q3=p0+(p3-p0)*e
    d.polygon([tuple(p0),tuple(p1),tuple(q2),tuple(q3)],fill=col+(150,),outline=col+(255,),width=4)
    for k in range(1,n):  # grid
        a_=p0+(p1-p0)*k/n;b_=q3+(q2-q3)*k/n;d.line([tuple(a_),tuple(b_)],fill=(255,255,255,170),width=2)
        if e>=k/n:
            a2=p0+(p3-p0)*k/n;b2=p1+(p2-p1)*k/n;d.line([tuple(a2),tuple(b2)],fill=(255,255,255,170),width=2)
    if t>=1:
        c=(p0+p1+p2+p3)/4;txt=f'{n}²={n*n}';w=d.textlength(txt,font=FN)
        d.text((c[0]-w/2,c[1]-20),txt,font=FN,fill=col+(255,),stroke_width=4,stroke_fill=(255,255,255,255))
def person(canvas,i,t):
    if t<=0: return canvas
    k=pp[i%len(pp)];f=a[k][:,0:560];m=masks[k][:,0:560]
    sc=0.46;w,h=int(560*sc),int(1280*sc)
    fr=cv2.resize(f,(w,h)).astype(np.float32);mm=cv2.resize(m,(w,h))
    y0=int(H-h+(1-ease(t))*h);x0=-10
    # white sticker outline
    out=cv2.dilate((mm>0.5).astype(np.uint8),np.ones((15,15),np.uint8)).astype(np.float32)
    out=cv2.GaussianBlur(out,(5,5),0)
    hh=min(h,H-y0)
    if hh<=0: return canvas
    xa=max(0,x0);sl=slice(xa-x0,w)
    reg=canvas[y0:y0+hh,xa:x0+w]
    o=out[:hh,sl][...,None];reg=reg*(1-o)+255*o
    mk=mm[:hh,sl][...,None];reg=reg*(1-mk)+fr[:hh,sl]*mk
    canvas[y0:y0+hh,xa:x0+w]=reg;return canvas
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart','slide.mp4'],stdin=subprocess.PIPE)
for i in range(330):
    im=Image.new('RGB',(W,H),(252,249,240));d=ImageDraw.Draw(im,'RGBA')
    for gx in range(0,W,u): d.line([(gx,0),(gx,H)],fill=(0,0,0,18))
    for gy in range(0,H,u): d.line([(0,gy),(W,gy)],fill=(0,0,0,18))
    tt=ease(i/15);by=int(-150+150*tt)
    d.rectangle([0,by,W,by+150],fill=(40,30,90))
    txt='משפט פיתגורס';w=d.textlength(txt,font=FT);d.text((W/2-w/2,by+40),txt,font=FT,fill=(255,230,80))
    cr='ערכה: רוני מודן · שחקים';d.text((W-20-d.textlength(cr,font=FS),H-40),cr,font=FS,fill=(120,120,130))
    # triangle draw 45-75
    t=ease((i-45)/30)
    if t>0:
        pts=[C,A,B,C];segs=3*t
        for s in range(3):
            if segs>s:
                f_=min(1,segs-s);p0,p1=pts[s],pts[s+1];d.line([tuple(p0),tuple(p0+(p1-p0)*f_)],fill=INK,width=6)
        if t>=1:
            d.rectangle([C[0],C[1]-18,C[0]+18,C[1]],outline=INK,width=3)
    drawsq(d,'pink',(i-80)/25);drawsq(d,'green',(i-110)/25);drawsq(d,'blue',(i-140)/30)
    # equation 185+
    if i>=185:
        toks=[('3²',PINK),('+',INK),('4²',GREEN),('=',INK),('5²',BLUE)]
        x=290;y=930
        d.rounded_rectangle([270,905,705,1030],25,fill=(255,255,255,235),outline=(40,30,90),width=4)
        for k,(s,c) in enumerate(toks):
            if i>=185+k*8: d.text((x,y),s,font=FM,fill=c)
            x+=d.textlength(s,font=FM)+22
    if i>=235:
        pulse=0.5+0.5*math.sin(i*0.25)
        d.rounded_rectangle([262,897,713,1038],30,outline=(255,190,0,int(120+135*pulse)),width=7)
        tx='9 + 16 = 25';w=d.textlength(tx,font=FN);d.text((488-w/2,1050),tx,font=FN,fill=INK)
    cv_=np.array(im.convert('RGB')).astype(np.float32)
    cv_=person(cv_,i,(i-15)/22)
    p.stdin.write(np.clip(cv_,0,255).astype(np.uint8).tobytes())
p.stdin.close();p.wait()
