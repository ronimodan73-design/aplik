import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import WORK
import numpy as np, wave
from scipy.signal import fftconvolve
SR=48000; N=int(SR*10.2); out=np.zeros((N,2))
def note(m): return 440*2**((m-69)/12)
def add(s,st,pan=0.):
    i=int(st*SR); n=min(len(s),N-i); out[i:i+n,0]+=s[:n]*(1-pan*.6); out[i:i+n,1]+=s[:n]*(1+pan*.6)
def bell(f,dur,amp,dec=3):
    tt=np.arange(int(dur*SR))/SR; e=np.exp(-tt*dec)*np.minimum(1,tt/.004)
    return (np.sin(2*np.pi*f*tt)+.3*np.sin(2*np.pi*f*2.76*tt)*np.exp(-tt*5))*e*amp
def pad(ms,st,dur,amp=.05):
    n=int(dur*SR); tt=np.arange(n)/SR; env=np.minimum(1,tt/1.5)*np.clip((dur-tt)/1.5,0,1)
    s=sum(np.sin(2*np.pi*note(m)*tt)+.4*np.sin(2*np.pi*note(m)*1.003*tt) for m in ms)/len(ms); add(s*env*amp,st)
pad([50,57,62,66,69],0,4.5); pad([47,54,59,62,66],4.0,3.4); pad([43,50,55,62,67,71],7.0,3.2,.06)
penta=[74,76,78,81,83,86,88,90]
from common import C
_N=int(C['students'])
for i in range(_N): add(bell(note(penta[(i*3)%8]),1.6,.045),1.6+i*4.3/max(_N-1,1),((i%5)-2)*.25)
for k,m in enumerate([67,71,74,79,83]): add(bell(note(m),3,.07,1.4),7.4+k*.12,(k-2)*.2)
ir=np.random.default_rng(4).normal(0,1,int(2.4*SR))*np.exp(-np.arange(int(2.4*SR))/SR*2.2)
for c in range(2): out[:,c]=out[:,c]*.7+fftconvolve(out[:,c],ir)[:N]*.014
out[-int(.6*SR):]*=np.linspace(1,0,int(.6*SR))[:,None]; out/=np.abs(out).max()/0.8
w=wave.open(os.path.join(WORK,'music3.wav'),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
