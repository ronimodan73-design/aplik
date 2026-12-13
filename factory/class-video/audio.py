import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import WORK
import numpy as np, wave
from scipy.signal import fftconvolve, butter, sosfilt
SR=48000; N=int(SR*10.2); t=np.arange(N)/SR
def note(f): return 440*2**((f-69)/12)
out=np.zeros((N,2))
def add(sig,start,pan=0.):
    i=int(start*SR); n=min(len(sig),N-i)
    out[i:i+n,0]+=sig[:n]*(1-pan)*.5+sig[:n]*.5; out[i:i+n,1]+=sig[:n]*(1+pan)*.5+sig[:n]*.5
def pad(freqs,start,dur,amp=.05):
    n=int(dur*SR); tt=np.arange(n)/SR; env=np.minimum(1,tt/1.6)*np.minimum(1,(dur-tt)/1.4).clip(0)
    s=sum(np.sin(2*np.pi*f*tt+np.sin(2*np.pi*.3*tt)*.6)+.5*np.sin(2*np.pi*f*1.003*tt)+.25*np.sin(2*np.pi*f*2*tt) for f in freqs)
    add(s*env*amp/len(freqs),start)
def bell(f,start,amp=.12,pan=0):
    n=int(3*SR); tt=np.arange(n)/SR; env=np.exp(-tt*2.2)*np.minimum(1,tt/.004)
    s=(np.sin(2*np.pi*f*tt)+.35*np.sin(2*np.pi*f*2.76*tt)*np.exp(-tt*4)+.2*np.sin(2*np.pi*f*5.4*tt)*np.exp(-tt*7))*env
    add(s*amp,start,pan)
# אקורדים רכים: Fmaj9 -> Am7 -> Fmaj9 -> Cadd9
pad([note(m) for m in (53,57,60,64,67)],0.0,3.6)
pad([note(m) for m in (57,60,64,67)],3.0,3.2)
pad([note(m) for m in (53,57,60,64,69)],5.8,3.4)
pad([note(m) for m in (48,55,60,62,64)],8.9,1.3,.06)
# צלצול כשהכותרת נוצרת
for k,m in enumerate([72,76,79,84]): bell(note(m),1.15+k*.09,.10,(-.4+.25*k))
# ארפג'יו עדין במסדרון
seq=[76,79,81,84,81,79,76,72,74,76,79,81]
for k,m in enumerate(seq): bell(note(m),2.6+k*.47,.055,(-.5 if k%2 else .5))
# משב רוח לפני הכניסה לתמונה
n=int(1.0*SR); nz=np.random.default_rng(1).normal(0,1,n)
sos=butter(2,[300,3000],btype='band',fs=SR,output='sos'); w=sosfilt(sos,nz)*np.linspace(0,1,n)**2*.09
add(w,8.05)
# בום רך + נצנוץ בהבזק
tt=np.arange(int(1.4*SR))/SR; boom=np.sin(2*np.pi*(55-15*tt)*tt)*np.exp(-tt*3)*.22; add(boom,9.0)
for k,m in enumerate([84,88,91]): bell(note(m),9.05+k*.06,.07,.3*(k-1))
# הדהוד
ir=np.random.default_rng(2).normal(0,1,int(2.2*SR))*np.exp(-np.arange(int(2.2*SR))/SR*2.6)
for c in range(2): out[:,c]=out[:,c]*.75+fftconvolve(out[:,c],ir)[:N]*.012
fade=np.ones(N); fade[-int(.5*SR):]=np.linspace(1,0,int(.5*SR)); out*=fade[:,None]
out/=np.abs(out).max()/0.8
w=wave.open(os.path.join(WORK,'music.wav'),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close(); print('ok')
