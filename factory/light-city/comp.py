import json,os
CF=json.load(open('config.json')); b0,m0=CF['start'],CF['step']; HS=[b0+m0*i for i in range(5)]; LO,HI=CF['wrong_low'],CF['wrong_high']
assert b0>=1 and m0>=2 and HS[4]<=14 and HS[2]<LO<HS[3]<HI<=16,'מספרים לא מתאימים לעיר: עד 14 קומות לנבו, עד 16 לטעות הגבוהה'
import cv2,numpy as np,subprocess,sys,os,wave,json
W,H,FPS=720,1280,24; P=json.load(open('pts.json')); roof=lambda i,k:np.array(P['roof'][f'{i},{k}'])
cap=cv2.VideoCapture('n48.mp4'); noa=[]
while True:
    ok,f=cap.read()
    if not ok: break
    noa.append(f)
A,B,E=noa[4:112],noa[143:187],noa[180:]
C={}
def im(p):
    if p not in C:
        if len(C)>45: C.pop(next(iter(C)))
        x=cv2.imread(p); assert x is not None,p
        C[p]=cv2.resize(x,(W,H),interpolation=cv2.INTER_CUBIC) if x.shape[0]!=H else x
    return C[p]
st=lambda n:f's/{n}.png'
TX={}
def tx(k):
    if k not in TX:
        a=cv2.imread(f'tx_{k}.png',-1).astype(np.float32); al=a[...,3]/255; y=np.where(al.max(1)>0)[0]; x=np.where(al.max(0)>0)[0]; s=np.s_[y[0]:y[-1]+1,x[0]:x[-1]+1]; TX[k]=(a[s][...,:3],al[s][...,None],y[0],x[0])
    return TX[k]
def paste(I,k,a,u=1,at=None):
    c,al,y,x=tx(k); h,w=al.shape[:2]
    if at is not None: x,y=int(at[0]-w/2),int(at[1]-h/2)
    x0,y0=max(0,-x),max(0,-y); x1,y1=min(w,W-x),min(h,H-y)
    if x1<=x0 or y1<=y0: return
    m=al*a
    if u<1: m=m*np.clip((np.arange(w)-(w+70)*(1-u)+70)/70,0,1)[None,:,None]
    r=I[y+y0:y+y1,x+x0:x+x1]; q=m[y0:y1,x0:x1]; r[:]=r*(1-q)+c[y0:y1,x0:x1]*q
def glow(I,pts,col,w=5,g=1.):
    l=np.zeros((H,W),np.uint8); pts=[tuple(int(v*16) for v in p) for p in pts]
    for a,b in zip(pts,pts[1:]): cv2.line(l,a,b,255,w,cv2.LINE_AA,4)
    s=cv2.resize(l,(W//4,H//4),interpolation=cv2.INTER_AREA).astype(np.float32); h=cv2.resize(cv2.GaussianBlur(s,(0,0),2.2)*1.1+cv2.GaussianBlur(s,(0,0),7)*1.5,(W,H)); l=l.astype(np.float32)
    I+= (h[...,None]*np.array(col,np.float32)/255*1.0+l[...,None]*(.45+.55*np.array(col,np.float32)/255))*g
GOLD=(70,185,255)
def cut(pts,u):
    d=[np.linalg.norm(b-a) for a,b in zip(pts,pts[1:])]; t=sum(d)*u; o=[pts[0]]
    for a,b,l in zip(pts,pts[1:],d):
        if t>=l: o.append(b); t-=l
        else: o.append(a+(b-a)*t/l); break
    return o
lamp=np.array(P['lamp']); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); LG=np.exp(-((xx-lamp[0])**2+(yy-lamp[1])**2)/(2*30**2))+.5*np.exp(-((xx-lamp[0])**2+(yy-lamp[1])**2)/(2*85**2))
bx=P['box'][3]; plot=(int(bx[0][0]),int(bx[1][0]),int(bx[0][1]),int(roof(3,0)[1]))
TOP=np.ones(H,np.float32); TOP[:330]=1-.45*(1-np.linspace(0,1,330)); BOT=np.ones(H,np.float32); BOT[1010:]=1-.68*np.clip(np.linspace(0,1.8,270),0,1)
vx=np.linspace(-1,1,W)[None];vy=np.linspace(-1,1,H)[:,None]; VIG=(1-.22*np.clip((vx**2+vy**2)/2,0,1))[...,None].astype(np.float32)
class Film:
    def __init__(s): s.v=[]; s.o=[]; s.au=[]; s.n=0
    def shot(s,fr,x=0):   # fr: list of callables/paths
        s.v.append((s.n-x,x,fr)); a=s.n-x; s.n=a+len(fr); return a
    def ov(s,f,a,b): s.o.append((f,a,b))
    def text(s,k,a,b): s.ov(lambda I,t,l:paste(I,k,min(1,l/8),min(1,(t+1)/20)),a,b)
    def lab(s,k,at,a,b): s.ov(lambda I,t,l:paste(I,k,min(1,(t+1)/8,l/8 if b<1e6 else 1),1,at),a,b)
    def beam(s,pts,a,d,b,col=GOLD): s.ov(lambda I,t,l:glow(I,cut(pts,min(1,(t+1)/d)),col,5,.92),a,b)
    def lamp(s,a,b,full=False): s.ov(lambda I,t,l:np.add(I,LG[...,None]*np.array((30,120,255),np.float32)*(1.0*min(1,t/20) if full else (.5-.5*np.cos(t/24*2*np.pi/1.7))*.85),out=I),a,b)
    def note(s,f,m,g=.13): s.au.append((f/FPS,m,g))
    def frame(s,T):
        act=[z for z in s.v if z[0]<=T<z[0]+len(z[2])]; g=lambda z:(lambda q:im(q) if isinstance(q,str) else q)(z[2][T-z[0]])
        I=g(act[0])
        if len(act)>1: z=act[1]; I=cv2.addWeighted(g(z),(T-z[0]+1)/(z[1]+1),I,1-(T-z[0]+1)/(z[1]+1),0)
        I=I.astype(np.float32)*VIG
        for f,a,b in s.o:
            if a<=T<b: f(I,T-a,b-T)
        return I
    def render(s,p,fin=True,fout=True):
        sr=44100; n=int(s.n/FPS*sr); L=np.zeros((n+sr*6,2)); hz=lambda m:440*2**((m-69)/12)
        def add(x,t,g,pan=0):
            i=int(t*sr); x=x[:len(L)-i]; L[i:i+len(x),0]+=x*g*(1-pan); L[i:i+len(x),1]+=x*g*(1+pan)
        t=0;i=0
        while t<n/sr:
            l=6.; q=np.arange(int(l*sr))/sr; e=np.minimum(1,q/1.8)*np.minimum(1,(l-q)/1.8); add(sum((np.sin(2*np.pi*hz(m)*q+.3*np.sin(1.1*q))+.4*np.sin(2*np.pi*hz(m)*1.003*q)) for m in [(45,57,60,64),(41,53,57,60),(48,55,60,64),(43,55,59,62)][i%4])*e,t,.035); t+=4.2;i+=1
        for t,m,g in s.au:
            q=np.arange(int(2.8*sr))/sr; f=hz(m); add((np.sin(2*np.pi*f*q)*np.exp(-q*2.3)+.35*np.sin(4*np.pi*f*q)*np.exp(-q*4.5))*np.minimum(1,q/.006),t,g,((m*7)%5-2)*.15)
        w=L.copy()
        for d,g in((.21,.28),(.37,.2),(.53,.13)): k=int(d*sr); w[k:]+=L[:-k,::-1]*g
        w=w[:n]*.75; w=np.tanh(w*1.15); 
        if fin: w[:sr//2]*=np.linspace(0,1,sr//2)[:,None]
        w[-sr//2:]*=np.linspace(1,0,sr//2)[:,None]
        f=wave.open('m.wav','wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(sr); f.writeframes((np.clip(w,-1,1)*32000).astype('<i2').tobytes()); f.close()
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','quiet','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-i','m.wav','-c:v','libx264','-crf','22','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-ar','44100','-shortest','-movflags','+faststart',p],stdin=subprocess.PIPE)
        for T in range(s.n):
            I=s.frame(T)
            if fin and T<10: I*=(T+1)/10
            if fout and T>s.n-14: I*=max(0,(s.n-1-T)/13)
            ff.stdin.write(np.clip(I,0,255).astype(np.uint8).tobytes())
        ff.stdin.close(); ff.wait(); print(p,s.n/FPS,os.path.getsize(p)//1024)
INF=10**9; num=lambda i:(P['base'][i][0],1122); SC=[60,62,64,67,69,72,74,76,79,81,84,86,88,91,93,96]
def topd(F,a,b): F.ov(lambda I,t,l:np.multiply(I,(1-(1-TOP)*min(1,t/12,l/12))[:,None,None],out=I),a,b)
def botd(F,a,b): F.ov(lambda I,t,l:np.multiply(I,(1-(1-BOT)*min(1,t/12,l/12))[:,None,None],out=I),a,b)
def rise(F,i,seq,new,prev=None):
    fr=[];p=prev; 
    for j,n in enumerate(seq):
        d=11 if j>=len(seq)-new else 5; a=im(st(n)); q=im(p); fr+=[cv2.addWeighted(a,(k+1)/4,q,1-(k+1)/4,0) for k in range(3)]+[st(n)]*(d-3); F.note(F.n+len(fr)-d,SC[j],.11 if d>5 else .05); p=st(n)
    F.shot(fr); return p
def persist(F,upto,a=0):
    for i,h in enumerate(HS[:upto]): F.lab(f'L{h}',num(i),a,INF)
def above(i,k): r=roof(i,k); return (r[0]-30,r[1]-60)
def intro():
    F=Film(); F.shot(A); F.text('a',22,F.n+4); botd(F,14,F.n+6); F.shot(B,8); F.shot([f'm/{k:03d}.png' for k in range(84)],10)
    base=st('base'); c=F.shot([base]*150,12); F.lamp(c+8,INF); F.text('n1',c+14,c+72); F.text('n2',c+76,c+146); topd(F,c+8,c+150)
    p=base; g=0
    for i,h in enumerate(HS[:3]):
        p=rise(F,i,[f'{i}_{k+1}' for k in range(h)],b0 if i==0 else m0,p); F.lab(f'L{h}',num(i),F.n,INF)
        if i: F.lab('L+3'+'oy'[i-1],above(i,h),F.n-4,INF)
        F.shot([p]*(26 if i==0 else 36))
    s=F.shot([p]*70); F.beam([roof(0,HS[0]),roof(1,HS[1]),roof(2,HS[2])],s+4,40,INF); [F.note(s+4+20*j,m,.12) for j,m in enumerate((64,67,72))]
    q=F.shot([p]*150); topd(F,q,INF); F.ov(lambda I,t,l:paste(I,'q',1,min(1,(t+1)/22)),q,INF); outline(F,q); F.lab('L?',num(3),q,INF); F.note(q+4,74,.1)
    return F
def outline(F,q):
    x0,x1,y,_=plot
    def f(I,t,l):
        a=.55+.35*np.cos(t/24*2*np.pi/2); glow(I,[np.array(v) for v in((x0,y),(x0,y-130),)],(255,220,140),2,a); glow(I,[np.array(v) for v in((x1,y),(x1,y-130))],(255,220,140),2,a)
    F.ov(f,q,INF)
def start(F):
    persist(F,3); F.lab('L+3o',above(1,HS[1]),-9,INF); F.lab('L+3y',above(2,HS[2]),-9,INF); F.beam([roof(0,HS[0]),roof(1,HS[1]),roof(2,HS[2])],-60,40,INF)
def branch(h):
    F=Film(); start(F); F.lamp(0,INF); seq=[f'3_{k+1}' if (k<HS[2] or h==LO) else f'w_{k+1}' for k in range(h)]
    p=rise(F,3,seq,h-HS[2] if h==LO else 0,st(f'2_{HS[2]}')); F.lab(f'L{h}',num(3),F.n,INF); F.lab('L+2p' if h==LO else 'L+8p',above(3,h) if h==LO else (above(3,h)[0]-22,above(3,h)[1]+4),F.n-2,INF)
    s=F.shot([p]*150)
    a,b=roof(2,HS[2]),roof(3,h)
    e2=roof(4,2*h-HS[2]); e=e2+(b-e2)*.32 if h==LO else e2
    F.beam([a,b,e],s+8,34,INF,(120,150,255)); [F.note(s+8+14*j,m,.10) for j,m in enumerate((67,64,62) if h==LO else (72,79,85))]
    if h==LO: topd(F,s+34,INF); F.text('w10',s+44,INF)
    else: F.text('w16',s+44,INF)
    return F
def win():
    F=Film(); start(F); p=rise(F,3,[f'3_{k+1}' for k in range(HS[3])],m0,st(f'2_{HS[2]}')); F.lab(f'L{HS[3]}',num(3),F.n,INF)
    w=F.n; F.lab('L+3g',above(3,HS[3]),F.n-4,INF); F.lamp(0,w+46); s=F.shot([p]*48); F.beam([roof(2,HS[2]),roof(3,HS[3]),roof(4,HS[4])],s+6,34,INF)
    f=F.shot([st('fin')]*330,20); F.lamp(f,INF,True); [F.note(f+3*j,m,.12) for j,m in enumerate((48,55,60,64,67,72,76,79))]
    F.text('win',f+14,f+72); topd(F,f+8,f+326)
    r=f+80; F.text('r1',r,r+104); F.text('r2',r+112,r+244); [F.note(r+112+j*5,m,.09) for j,m in enumerate((60,64,67,72))]
    hs=HS
    for i in range(4):
        a=roof(i,hs[i]); c=np.array([roof(i+1,hs[i])[0],roof(i+1,hs[i])[1]]); b=roof(i+1,hs[i+1]); z=r+112+i*9
        F.beam([a,c],z,8,r+248,(255,215,120)); F.beam([c,b],z+8,8,r+248,(60,140,255))
        F.lab('L1',((a[0]+c[0])/2-4,a[1]+26),z+6,r+248)
    n=F.shot(E[:96],14)
    # clean city for the open question
    q=F.shot([st('fin')]*150,14); F.o=[(o[0],o[1],min(o[2],n+8)) if o[2]>n and o[1]<n else o for o in F.o]
    for i,h in enumerate(HS[:4]): F.lab(f'L{h}',num(i),q,q+148)
    F.lab('L?',num(4),q+6,q+148); F.beam([roof(0,HS[0]),roof(4,HS[4])],q-20,20,q+146); F.lamp(q,q+146,True); topd(F,q,q+150); F.text('q2',q+14,q+146); F.note(q+14,74,.1)
    bg=cv2.GaussianBlur(im(st('fin')),(0,0),18); bg=(bg*.3).astype(np.uint8); g=F.shot([bg]*66,14); F.text('end',g+8,g+80); [F.note(g+8+j*4,m,.11) for j,m in enumerate((48,60,64,67,72))]
    return F
if sys.argv[1]=='s':
    a,b,c,d=intro(),branch(LO),branch(HI),win(); X=[(a,60),(a,230),(a,a.n-10),(b,b.n-20),(c,c.n-20),(d,165),(d,290),(d,430),(d,540),(d,620)]
    cv2.imwrite('sheet.jpg',np.vstack([np.hstack([cv2.resize(np.clip(f.frame(min(t,f.n-1)),0,255).astype(np.uint8),(360,640),interpolation=cv2.INTER_AREA) for f,t in X[k:k+5]]) for k in(0,5)])); print([f.n for f in(a,b,c,d)])
else:
    os.makedirs('out',exist_ok=True); a=intro(); a.render('out/intro.mp4',True,False); cv2.imwrite('out/start.jpg',np.clip(a.frame(282),0,255).astype(np.uint8),[1,86]); cv2.imwrite('out/q.jpg',np.clip(a.frame(a.n-1),0,255).astype(np.uint8),[1,88]); branch(LO).render('out/r10.mp4',False,False); branch(HI).render('out/r16.mp4',False,False); win().render('out/r11.mp4',False,True)
