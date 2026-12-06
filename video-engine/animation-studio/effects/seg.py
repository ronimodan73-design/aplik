import numpy as np,cv2
a=np.fromfile('src.raw',np.uint8).reshape(-1,1280,720,3)
def seg(fr):
    s=cv2.resize(fr,(360,640)); bgr=cv2.cvtColor(s,cv2.COLOR_RGB2BGR)
    m=np.full((640,360),cv2.GC_PR_BGD,np.uint8)
    m[:150,:]=cv2.GC_BGD
    m[:330,330:]=cv2.GC_BGD
    hsv=cv2.cvtColor(s,cv2.COLOR_RGB2HSV)
    cv2.ellipse(m,(135,300),(95,150),0,0,360,cv2.GC_PR_FGD,-1)
    m[520:,:300]=cv2.GC_PR_FGD
    m[600:,30:300]=cv2.GC_FGD
    cv2.ellipse(m,(135,330),(60,100),0,0,360,cv2.GC_FGD,-1)
    bg=np.zeros((1,65),np.float64);fg=np.zeros((1,65),np.float64)
    cv2.grabCut(bgr,m,None,bg,fg,4,cv2.GC_INIT_WITH_MASK)
    mk=((m==1)|(m==3)).astype(np.float32)
    mk=cv2.GaussianBlur(cv2.resize(mk,(720,1280)),(15,15),0)
    return mk
if __name__=='__main__':
    mk=seg(a[30]); out=(a[30]*mk[...,None]+np.array([40,200,120])*(1-mk[...,None])).astype(np.uint8)
    cv2.imwrite('segtest.jpg',cv2.cvtColor(cv2.resize(out,(360,640)),cv2.COLOR_RGB2BGR))
