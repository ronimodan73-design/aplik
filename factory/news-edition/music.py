"""פסקול סטירי שמתאים את עצמו לאורך הסצנות ב-config.json. צלילי כלים מדגימות (fluidsynth), בלי עלות ובלי זכויות יוצרים."""
import mido
from mido import Message as M
TPB=480;B=.6;ev=[]
def n(ch,p,t,d,v): ev.append((t,1,M('note_on',channel=ch,note=p,velocity=v)));ev.append((t+d,0,M('note_off',channel=ch,note=p)))
for ch,pr,vol,pan in [(0,0,105,64),(1,24,92,44),(2,48,62,64),(3,32,88,64),(4,45,100,74),(5,57,96,58),(6,11,60,84)]:
    ev+= [(0,-1,M('program_change',channel=ch,program=pr)),(0,-1,M('control_change',channel=ch,control=7,value=vol)),(0,-1,M('control_change',channel=ch,control=10,value=pan)),(0,-1,M('control_change',channel=ch,control=91,value=70))]
C={'C':(48,[60,64,67]),'G':(43,[59,62,67]),'Am':(45,[60,64,69]),'F':(41,[60,65,69]),'Em':(40,[59,64,67]),'Dm':(50,[62,65,69])}
def bar(t,ch,strings=40,guitar=62,bass=60,b=B):
    r,tr=C[ch]
    if guitar:
        for i,p in enumerate([tr[0]-12 if ch!='C' else 48,tr[0],tr[1],tr[2],tr[1],tr[2],tr[0],tr[1]]): n(1,p,t+i*b/2,b*1.3,guitar-(i%2)*10)
    if bass: n(3,r-12 if r>45 else r,t,b*1.8,bass);n(3,r-12 if r>45 else r,t+2*b,b*1.6,bass-10)
    if strings:
        for p in tr:n(2,p,t,b*4.05,strings)
def mel(t,notes,v=74,b=B,ch=0):
    for p,d in notes:
        if p:n(ch,p,t,d*b*1.08,v)
        t+=d*b
for ch,pr,vol,pan in [(7,61,78,64),(8,47,92,64),(10,78,70,60),(11,71,88,80),(12,70,96,46),(13,24,92,50)]:
    ev+=[(0,-1,M('program_change',channel=ch,program=pr)),(0,-1,M('control_change',channel=ch,control=7,value=vol)),(0,-1,M('control_change',channel=ch,control=10,value=pan)),(0,-1,M('control_change',channel=ch,control=91,value=60))]
ev+=[(0,-1,M('control_change',channel=9,control=7,value=70))]
SW=.4
def uke(t,c,v=62,snap=True):
    r,tr=C[c];ch=[p+12 for p in tr]
    for b in range(4):
        for off,vv in ((0,v-16 if b%2==0 else v),(SW,v-10)):
            for j,p in enumerate(ch if off==0 else ch[::-1]):n(13,p,t+b*B+off+j*.013,.17 if off==0 else .11,vv)
    lo=r if r<48 else r-12
    n(3,lo,t,.5,72);n(3,lo+7,t+2*B,.5,64)
    if snap:
        for b in (1,3):n(9,37,t+b*B,.1,46)
        for b in range(8):n(9,70,t+b*B/2+(.1 if b%2 else 0),.08,30 if b%2 else 38)
W1=[[(76,.67),(79,.33),(84,1),(79,1),(76,1)],[(74,.67),(76,.33),(79,1),(74,2)],[(72,.67),(76,.33),(81,1),(79,1),(76,1)],[(77,.67),(76,.33),(74,1),(72,2)]]
W2=[[(84,1),(83,.67),(84,.33),(79,2)],[(83,.67),(81,.33),(79,1),(74,2)],[(81,1),(79,.67),(81,.33),(76,2)],[(77,.67),(79,.33),(81,1),(77,2)]]

def build(cfg,path):
    ev.clear();ev.extend(SETUP)
    q=0;S=[]
    for s in cfg['scenes']:S.append((s['type'],q,q+s['sec'],s));q+=s['sec']
    end=q;first=lambda *k:next((x for x in S if x[0] in k),None)
    bl=first('black');out=first('outro','credits');tb=first('table')
    tE=out[1] if out else end;tB=bl[1] if bl else tE;tA=bl[2] if bl else None
    P=['C','G','Am','F']
    def song(t0,t1,full,v):
        i=0
        while t0+i*2.4<t1-.3:
            t=t0+i*2.4;c=P[i%4];uke(t,c,v,full or i>=2)
            if full or i>=2:
                w=(W2 if full else (W1 if (i//4)%2==0 else W2))[i%4];mel(t,w,73,ch=10);mel(t,[(p-12,d) for p,d in w],56 if full else 40,ch=0)
            if full or i>=8:
                for p in C[c][1]:n(2,p,t,2.45,56 if full else 40)
            i+=1
    song(0,tB,False,62)
    for q,d,ps in [(.3,.14,(60,64,67)),(.45,.14,(60,64,67)),(.6,.5,(65,69,72)),(1.2,1.1,(67,71,74))]:
        for p in ps:n(7,p,q,d,70)
    for q in (.3,.6,1.2):n(8,43,q,.8,74)
    if bl:
        for k,(p,d) in enumerate([(62,.34),(61,.34),(60,.34),(59,1.0)]):n(5,p,tB+.65+k*.38,d,84)
        v=tb[1]+tb[3]['sec']-4.2 if tb else tE
        bs=[45,None,48,None,52,None,51,52,50,None,48,None,47,None,40,None]
        cl=[[None]*8+[76,75,76,None,72,None,69,None],[None]*8+[74,73,74,None,71,None,68,None]]
        n(8,43,tA+.1,.8,74);i=0
        while tA+.2+i*.3<v-.3:
            t=tA+.2+i*.3;k=i%16
            if bs[k]:n(12,bs[k],t,.2,82)
            if cl[i//16%2][k]:n(11,cl[i//16%2][k],t,.17,74)
            if k%2:n(4,(57,60,64)[(k//2)%3],t,.2,60)
            if k%4==2:n(9,37,t,.1,44)
            i+=1
    if tb:
        s=tb[3];step=(s['sec']-4.4)/(len(s['rows'])+1);v=tb[1]+s['sec']-4.2
        for i in range(len(s['rows'])):
            for d in (.35,.8):n(6,84 if d<.5 else 88,tb[1]+1.7+i*step+d,.5,66)
        for q in (v,v+.3,v+.6):n(9,77,q,.2,120);n(9,37,q,.2,90);n(8,41,q,.4,70)
        for q,d,ps in [(v+1.4,.16,(60,64,67)),(v+1.6,1.4,(65,69,72))]:
            for p in ps:n(7,p,q,d,72)
    if out:
        k=max(1,int((end-tE-2.6)//2.4));song(tE,tE+k*2.4,True,56);t=tE+k*2.4
        for p in (36,48,60,64,67,72,76):n(0,p,t,3,68)
        for p in (48,60,64,67):n(2,p,t,3,52)
    ev.sort(key=lambda e:(e[0],e[1]));mf=mido.MidiFile(ticks_per_beat=TPB);tr=mido.MidiTrack();mf.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=600000));l=0
    for t,_,x in ev:
        k=round(t/.6*TPB);tr.append(x.copy(time=max(0,k-l)));l=max(k,l)
    mf.save(path);return end,tB if bl else None
SETUP=list(ev)
