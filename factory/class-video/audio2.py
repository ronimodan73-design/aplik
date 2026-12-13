import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import WORK
import numpy as np, wave
from scipy.signal import fftconvolve
SR=48000; N=int(SR*10.2); out=np.zeros((N,2))
def note(m): return 440*2**((m-69)/12)
def add(s,st,pan=0.):
    i=int(st*SR); n=min(len(s),N-i); out[i:i+n,0]+=s[:n]*(1-pan*.6); out[i:i+n,1]+=s[:n]*(1+pan*.6)
def tone(f,dur,amp,dec=6,att=.003):
    tt=np.arange(int(dur*SR))/SR; return np.sin(2*np.pi*f*tt)*np.exp(-tt*dec)*np.minimum(1,tt/att)*amp
def pad(ms,st,dur,amp=.045):
    n=int(dur*SR); tt=np.arange(n)/SR; env=np.minimum(1,tt/1.2)*np.clip((dur-tt)/1.2,0,1)
    s=sum(np.sin(2*np.pi*note(m)*tt)+.4*np.sin(2*np.pi*note(m)*1.004*tt) for m in ms)/len(ms); add(s*env*amp,st)
# דופק רך של "מערכת"
for k in range(18): add(tone(note(45),.25,.10,14),0.15+k*.5)
pad([57,64,69,72],0.0,4.2); pad([53,60,65,69],3.8,3.2); pad([55,62,67,71],5.6,2.2); pad([60,64,67,72,76],7.5,2.7,.06)
# הקלדה בהתחלה
for k in range(14): add(tone(2400+np.random.default_rng(k).uniform(-200,200),.04,.05,60),.05+k*.06,(k%3-1)*.3)
# צפצופי נתונים
for k,st in enumerate([2.1,2.45,2.8,2.7,3.05,3.4]): add(tone(note(84+(k%3)*3),.4,.06,9),st,(.5 if k%2 else -.5))
# טיפוס של המד + "חריגה"
n=int(1.4*SR); tt=np.arange(n)/SR; f=note(60)*2**(tt*1.4); ph=2*np.pi*np.cumsum(f)/SR
add(np.sin(ph)*np.minimum(1,tt/.2)*.035,3.5)
for m in (84,88): add(tone(note(m),.6,.08,5),4.65+(m-84)*.02)
# וי לכל תמונה בפסיפס
for k in range(8): add(tone(note(79+(k%4)*2),.3,.05,10),6.2+k*.09,(k%2-.5))
# מסקנה: אקורד חם וצלצול
for k,m in enumerate([72,76,79,84]): add(tone(note(m),2.5,.08,1.6),7.8+k*.07,(k-1.5)*.3)
ir=np.random.default_rng(9).normal(0,1,int(1.8*SR))*np.exp(-np.arange(int(1.8*SR))/SR*3)
for c in range(2): out[:,c]=out[:,c]*.8+fftconvolve(out[:,c],ir)[:N]*.01
out[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))[:,None]; out/=np.abs(out).max()/0.8
w=wave.open(os.path.join(WORK,'music2.wav'),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
