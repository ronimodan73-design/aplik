import cv2,numpy as np
F=range(46,113)
im={i:cv2.imread(f'f/{i:03d}.png') for i in F}
# track head: chain similarity transforms from optical flow in the face box
box=[290+int(85/206*440)-75,140+int(60/206*440)-110,150,190] # around frame 55 face
g={i:cv2.cvtColor(im[i],cv2.COLOR_BGR2GRAY) for i in F}
c={}
cx,cy=290+85/206*440,140+60/206*440
s=1.0
def step(a,b,cx,cy,s):
    m=np.zeros_like(g[a]);cv2.ellipse(m,(int(cx),int(cy)),(int(62*s),int(80*s)),0,0,360,255,-1)
    p=cv2.goodFeaturesToTrack(cv2.createCLAHE(3).apply(g[a]),200,.005,4,mask=m)
    ca,cb=[cv2.createCLAHE(3).apply(g[k]) for k in(a,b)]
    q,st,_=cv2.calcOpticalFlowPyrLK(ca,cb,p,None,winSize=(25,25),maxLevel=3)
    k=st.ravel()==1
    M,_=cv2.estimateAffinePartial2D(p[k],q[k],ransacReprojThreshold=2)
    n=M@np.array([cx,cy,1]);return n[0],n[1],s*np.hypot(M[0,0],M[1,0])
c[55]=(cx,cy,1.)
for i in range(55,112):c[i+1]=step(i,i+1,*c[i])
for i in range(55,46,-1):c[i-1]=step(i,i-1,*c[i])
T=np.array([c[i] for i in F]);print(np.round(T[::8],2))
k=cv2.getGaussianKernel(41,7).ravel()
S=np.stack([np.convolve(np.pad(T[:,j],20,mode='edge'),k,'valid') for j in range(3)],1)
smean=S[:,2].mean()
W,H=480,560;ax,ay=205,190
import os;os.makedirs('st',exist_ok=True)
lut=np.array([min(255,255*((v/255)**.72)*1.06) for v in range(256)]).astype('uint8')
for n,i in enumerate(F):
    z=smean/S[n,2]*1.12
    M=np.array([[z,0,ax-z*S[n,0]],[0,z,ay-z*S[n,1]]],float)
    o=cv2.warpAffine(im[i],M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(f'st/{i:03d}.png',cv2.LUT(o,lut))
