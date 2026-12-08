import numpy as np, json, wave
SR=44100; D=59.5; N=int(D*SR); a=np.zeros(N)
def put(t,s,g=1.0):
    i=int(t*SR); s=s[:N-i]; a[i:i+len(s)]+=s*g
def tone(f,dur,dec=6,h=(1,.3,.1)):
    t=np.arange(int(dur*SR))/SR; s=sum(w*np.sin(2*np.pi*f*(k+1)*t) for k,w in enumerate(h)); return s*np.exp(-t*dec)*np.minimum(1,t/0.003)
def pop(): t=np.arange(int(0.12*SR))/SR; return np.sin(2*np.pi*np.cumsum(900+900*np.exp(-t*40))/SR)*np.exp(-t*30)
def swoosh(): n=int(0.18*SR); x=np.random.default_rng(1).standard_normal(n); return np.convolve(x,np.ones(30)/30,'same')*np.sin(np.linspace(0,np.pi,n))*0.5
c=json.load(open('config.json'))['stories']; L=c['items']
# מוזיקה קלילה: פיצ'יקטו בקצב
bt=60/104; mel=[62,66,69,66,64,67,71,67,62,69,74,69,67,71,74,71]
USE_SYNTH = False
for i in (range(int((D-2)/bt)) if USE_SYNTH else []):
    m=mel[i%16]; put(i*bt, tone(440*2**((m-69)/12),0.5,8), 0.10)
    if i%2==0: put(i*bt, tone(440*2**((38+(0 if (i//8)%2==0 else 5)-69)/12),0.8,4,(1,.5,.2)), 0.12)
# כותרת: בום
put(0.2, tone(55,2,2,(1,.6,.3)),0.5)
st=[];b=2.4
for q in L: st.append(b); b+=q.get('dur',3.8)
for q,b in zip(L,st):
    times=[]
    kb = 1.2 if q.get('first')=='teacher' else 0.7
    if q.get('first')=='teacher': put(b+0.4,swoosh(),0.5)
    if q.get('kids'): times += [b+kb+j*q.get('gap',0.75) for j in range(len(q['kids']))]
    elif q.get('first')=='teacher': times.append(b+1.2)
    else: times.append(b+0.7)
    if q.get('kid2'): times.append(b+2.1)
    for t in times: put(t,pop(),0.5)
    kt = kb+len(q['kids'])*q.get('gap',0.75) if q.get('kids') else (1.5 if q.get('first')=='teacher' else 1.1)
    for j in range(10): put(b+kt+0.1+j*0.1, tone(1200+j*60,0.05,40),0.12)    # מחוג רוטט
    if q['pct']<0: put(b+kt+1.15, tone(880,0.6,5),0.3); put(b+kt+1.3, tone(1320,0.8,4),0.25)
    elif q['pct']>60: put(b+kt+1.15, tone(1046,0.7,4),0.35)
    else: put(b+kt+1.15, tone(110,0.5,6,(1,1,1,.8,.6)),0.35)   # באזר
    if q.get('reply'):
        rt=b+(kb+len(q['kids'])*q.get('gap',0.75)+(3.6 if q.get('reply_pre') else 1.4) if q.get('kids') else 3.7 if q.get('kid2') else 2.7)
        if q.get('reply_pre'): put(b+kb+len(q['kids'])*q.get('gap',0.75)+1.4,swoosh(),0.5)
        put(rt,swoosh(),0.5)
end=b; put(end+0.3, tone(65,3,1.5,(1,.6,.3)),0.4); put(end+1.4, tone(1046,2,2),0.3)
a=a/np.abs(a).max()*0.75
import subprocess
raw=subprocess.run(['ffmpeg','-v','error','-i','music/Monkeys_Spinning_Monkeys.ogg','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
m=np.frombuffer(raw,'<i2')/32768.0
need=int((D-2.4)*SR); m=np.tile(m, int(np.ceil(need/len(m)))+1)[:need]
fi=int(0.8*SR); m[:fi]*=np.linspace(0,1,fi); fo=int(2.5*SR); m[-fo:]*=np.linspace(1,0,fo)
a[int(2.4*SR):int(2.4*SR)+len(m)] += m*0.42
a=a/np.abs(a).max()*0.85; a=np.stack([a,a],1)
with wave.open('out/chat_preview.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype('<i2').tobytes())
print('ok')
