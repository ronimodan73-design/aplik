import cv2,numpy as np
a=cv2.imread('st/080.png')
eyes=[(171,170,19,9),(236,173,22,9)]
def lid(img,t):
    o=img.astype(np.float32).copy();H,W=img.shape[:2]
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    for ex,ey,hw,hh in eyes:
        u=(xx-ex)/hw; half=hh*np.sqrt(np.clip(1-u*u,0,1))
        top=ey-half; bot=ey-half+ (2*half)*t        # lid edge comes down to bot
        k=np.clip((yy-(top-7))/np.maximum(bot-(top-7),1),0,1)
        src=(top-7)+k*5.0                            # stretch lid skin
        w=cv2.remap(img,xx,src,cv2.INTER_CUBIC).astype(np.float32)
        w*= (1-.22*np.clip((k-.75)/.25,0,1))[...,None]   # lash shadow
        m=((np.abs(u)<1)&(yy>=top-7)&(yy<=bot+.5)).astype(np.float32)
        m=cv2.GaussianBlur(m,(0,0),1.1)[...,None]
        o=o*(1-m)+w*m
    return np.clip(o,0,255).astype(np.uint8)
for n,t in((1,.55),(2,1.0)):cv2.imwrite(f'st/b{n}.png',lid(a,t))
cv2.imwrite('bl.png',cv2.resize(np.hstack([x[120:260,120:300] for x in(a,cv2.imread('st/b1.png'),cv2.imread('st/b2.png'))]),None,fx=3.5,fy=3.5,interpolation=cv2.INTER_CUBIC))
