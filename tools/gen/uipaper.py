# the sheet every button is cut from: fibres and soft creases of kite paper, light and dark kept in the alpha, repeats without a seam
import numpy as np, cv2
from PIL import Image
n=320; r=np.random.default_rng(4); f=np.fft.fftfreq(n)*n; X,Y=np.meshgrid(f,f); R=np.hypot(X,Y)+1e-6
def field(p,lo,hi,ax=1.,ay=1.): q=np.hypot(X*ax,Y*ay)+1e-6; F=np.fft.fft2(r.standard_normal((n,n)))*(q**-p)*(R>lo)*(R<hi); a=np.fft.ifft2(F).real; return a/a.std()
h=np.zeros((n,n)); yy,xx=np.mgrid[0:n,0:n].astype(float)
for i in range(26):   # folds: a long soft ramp that ends in a sharp ridge, wrapped round
    a=r.uniform(0,np.pi); x0,y0=r.uniform(0,n,2); L=r.uniform(.12,.42)*n; w=r.uniform(3,11); s=r.choice([-1,1])*r.uniform(.4,1)
    dx=(xx-x0+n/2)%n-n/2; dy=(yy-y0+n/2)%n-n/2; u=dx*np.cos(a)+dy*np.sin(a); v=-dx*np.sin(a)+dy*np.cos(a); v=v+6*np.sin(u/37+i)
    e=np.exp(-np.abs(v)/w)*np.sign(v)*np.clip(1.15-np.abs(u)/L,0,1); h+=s*e
g=h*.9+field(1.6,2,30)*.24+field(.7,24,110,.25,1.)*.10; g/=np.abs(g).max()*.62; g=np.clip(g,-1,1)
al=np.where(g>0,g*.24,-g*.10); v=np.where(g>0,255,20); im=np.dstack([np.where(g>0,255,20),np.where(g>0,255,24),np.where(g>0,255,60),np.clip(al*255,0,255)]).astype(np.uint8)
Image.fromarray(im,'RGBA').save('/home/claude/b2/f/paper.webp','WEBP',quality=30,alpha_quality=34,method=6)
import os; print(os.path.getsize('/home/claude/b2/f/paper.webp'))
