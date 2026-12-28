# real sky photos (Poly Haven, CC0) with everything on the ground taken out; middle of the picture = straight ahead
import numpy as np, cv2, sys
B='/opt/npmx/aframe-enviropacks/package/asset/backstops/'; O='/home/claude/asli/sky/'
def pushpull(im,m):   # fill where m==0 from what is around
    P=[(im*m[...,None],m)]
    while min(P[-1][1].shape)>4: a,w=P[-1]; h,k=w.shape; a2=cv2.resize(a,(k//2,h//2),interpolation=cv2.INTER_AREA); w2=cv2.resize(w,(k//2,h//2),interpolation=cv2.INTER_AREA); g=np.minimum(1,w2*4)/np.maximum(w2,1e-6); P.append((a2*g[...,None],w2*g))
    a,w=P[-1]; av=a.sum((0,1))/w.sum(); o=cv2.GaussianBlur(a,(0,0),2.5)+av*2e-3; o=o/(cv2.GaussianBlur(w,(0,0),2.5)+2e-3)[...,None]
    for a,w in P[-2::-1]: up=cv2.GaussianBlur(cv2.resize(o,(w.shape[1],w.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),1.2); o=a+up*(1-w)[...,None]
    return o
def pp(im,m): q=im.shape[1]//4; return pushpull(np.pad(im,((0,0),(q,q),(0,0)),mode='wrap'),np.pad(m,((0,0),(q,q)),mode='wrap'))[:,q:-q]
def load(f): return cv2.imread(B+f)[:2048+140,:,::-1].astype(np.float32)/255
def turn(im,u,az): s=int(round(((az/360+.5)-u)*im.shape[1])); return np.roll(im,s,1)
SAT=dict(day=1.42,eve=1.35,fire=1.22)
def finish(n,im,horizon=2048,q=88):
    im=np.clip(im[:horizon],0,1); g=im.mean(-1,keepdims=True); im=np.clip(g+(im-g)*SAT.get(n,1.),0,1); im=im*(1-.10*np.sin(im*np.pi)**2*0); cv2.imwrite(O+n+'.jpg',(im*255+.5).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_JPEG_QUALITY,q]); cv2.imwrite('/tmp/s_'+n+'.jpg',cv2.resize((im*255).astype(np.uint8)[:,:,::-1],(1600,400),interpolation=cv2.INTER_AREA)); print(n,im.shape)
def lowfit(im,m,y0,y1):   # smooth colour of the sky by height and direction
    H,W=im.shape[:2]; s=16; a=cv2.resize(im,(W//s,H//s),interpolation=cv2.INTER_AREA); w=cv2.resize(m,(W//s,H//s),interpolation=cv2.INTER_AREA); yy,xx=np.mgrid[0:H//s,0:W//s]; t=yy/(H//s); p=xx/(W//s)*2*np.pi
    B=[t**i*g for i in range(5) for g in (np.ones_like(t),np.cos(p),np.sin(p),np.cos(2*p),np.sin(2*p))]; X=np.stack([b.ravel() for b in B],1); sel=(w.ravel()>.9)&(t.ravel()>.35); C=np.linalg.lstsq(X[sel],a.reshape(-1,3)[sel],rcond=None)[0]; return cv2.resize((X@C).reshape(H//s,W//s,3).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
def pushpull2(im,m,pr):   # the same fill, but starting well inside the clean part so that no cloud is cut
    k=cv2.resize(cv2.erode(cv2.resize(m,(m.shape[1]//8,m.shape[0]//8)),np.ones((61,61))),(m.shape[1],m.shape[0])); k=np.maximum(k*(m>0),(np.arange(m.shape[0])[:,None]<900)*1.); return np.clip(pp(im/pr[:,None],k.astype(np.float32)),.3,1.15)*pr[:,None]
def tank():
    im=load('abandoned_tank_farm_02.jpg'); H,W=im.shape[:2]
    y0,y1,x1=250,1560,3650; q=cv2.resize(im[y0:y1,:x1],(x1//4,(y1-y0)//4),interpolation=cv2.INTER_AREA); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)); cl=cv2.morphologyEx(q,cv2.MORPH_CLOSE,k); cl=cv2.GaussianBlur(cl,(0,0),4); d=(cl-q).max(-1); mk=cv2.dilate((d>.022).astype(np.uint8),np.ones((7,7))).astype(np.float32); mk=cv2.GaussianBlur(mk,(0,0),1.5)[...,None]; dl=cv2.resize((cl-.004-q)*mk,(x1,y1-y0),interpolation=cv2.INTER_CUBIC); mm=cv2.resize(mk[...,0],(x1,y1-y0))[...,None]; big=cv2.resize(cl-.004,(x1,y1-y0),interpolation=cv2.INTER_CUBIC); im[y0:y1,:x1]=im[y0:y1,:x1]*(1-mm)+big*mm
    m=np.ones((H,W),np.float32); 
    for a,c,y in ((0,3870,1180),(5500,8192,1130),(3870,5500,1790)): m[y:,a:c]=0
    m[1000:,8060:]=0; m[1000:,:90]=0; m=cv2.erode(m,np.ones((3,3))); SRC=im.copy(); pr=im[:1790,3950:4400]; pr=np.median(pr,1); pr=np.concatenate([pr,np.repeat(pr[-1:],H-1790,0)]); pr=cv2.GaussianBlur(pr[:,None],(1,0),sigmaX=0.01,sigmaY=60)[:,0] if 0 else np.stack([np.convolve(np.pad(pr[:,i],120,'edge'),np.ones(241)/241,'valid') for i in range(3)],1)
    im=pp(im/pr[:,None],m); im=np.where(m[...,None]>0,im,np.clip(im,.3,1.15))*pr[:,None]
    im0=SRC; q=m[::8,::8]; er=cv2.erode(q,np.ones((25,61))); yy_=np.arange(H)[:,None]; rw=(np.arange(q.shape[0])*8<760)[:,None]; k=cv2.resize((q*np.maximum(rw,er>.5)).astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST)*m
    fill=np.clip(pp(im0/pr[:,None],k),.3,1.15)*pr[:,None]; sm=cv2.GaussianBlur(k[::8,::8],(0,0),11); sm=np.clip(cv2.resize(sm,(W,H),interpolation=cv2.INTER_CUBIC)*2-1,0,1)*k; vs=np.clip((1112-yy_)/340.,0,1); vs=vs*vs*(3-2*vs); sm=np.maximum(sm,vs*m)*1.0; im=im0*sm[...,None]+fill*(1-sm[...,None])
    # the photo's own thin clouds, also in the parts that had to be filled
    y0,y1,x0,x1=930,1760,3880,4640; pc=im0[y0:y1,x0:x1]; dt=pc-cv2.GaussianBlur(pc,(0,0),130); hh,ww=dt.shape[:2]; ed=np.minimum(np.minimum(np.arange(ww),ww-1-np.arange(ww))[None]/170.,np.minimum(np.arange(hh),hh-1-np.arange(hh))[:,None]/170.); ed=np.clip(ed,0,1); ed=(ed*ed*(3-2*ed))[...,None]
    for az,el,sc,fl,g in ((-88,30,1.7,0,1.),(32,27,1.35,1,1.05),(78,36,1.9,0,.9),(118,22,1.5,1,1.),(-140,30,1.6,1,.9),(168,34,1.8,0,.9),(8,52,1.3,1,.7)):
        d=cv2.resize(dt*ed,None,fx=sc*1.25,fy=sc*.9,interpolation=cv2.INTER_CUBIC); d=d[:,::-1] if fl else d; h2,w2=d.shape[:2]; cx=int(((az+34)/360+.5995)*W); cy=int((90-el)/90*2048); ys=max(0,cy-h2//2); d=d[ys-(cy-h2//2):]; ye=min(H,ys+d.shape[0]); d=d[:ye-ys]; ix=(np.arange(w2)+cx-w2//2)%W; im[ys:ye,ix]+=d*g*np.clip(1.15-im[ys:ye,ix],.25,1)
    bad=1-m; n=cv2.GaussianBlur(np.random.default_rng(1).standard_normal((H//4,W//4)).astype(np.float32),(0,0),14); im+=cv2.resize(n/n.std(),(W,H))[...,None]*.005*bad[...,None]
    return im
if __name__=='__main__':
    w=sys.argv[1:] or ['day','eve','fire','night']
    if 'day' in w: im=turn(tank(),.5995,-34); finish('day',im)
    if 'eve' in w:
        im=load('winter_lake_01.jpg'); H=im.shape[0]; m=np.ones(im.shape[:2],np.float32); m[1880:]=0; m[1790:,2850:3500]=0; m[1790:,0:700]=0; m[1790:,7600:]=0; im=pp(im,m); finish('eve',turn(im,.597,-26))
    if 'fire' in w:
        im=load('the_sky_is_on_fire.jpg'); m=np.ones(im.shape[:2],np.float32); m[1960:]=0; W=im.shape[1]
        for a,b,y in ((1800,2060,1240),(0,900,1690),(900,2000,1680),(1950,3700,1700),(7560,8192,1690)): m[y:,a:b]=0
        im=pp(im,m); finish('fire',turn(im,.655,-20))
    if 'rain' in w:
        im=load('winter_lake_01.jpg'); m=np.ones(im.shape[:2],np.float32); m[1880:]=0; m[1790:,2850:3500]=0; m[1790:,0:700]=0; m[1790:,7600:]=0; im=turn(pp(im,m),.30,0); g=im.mean(-1,keepdims=True); g=(g-g.mean())*1.25+.56; finish('rain',g*np.array([.93,.985,1.04])+(im-im.mean(-1,keepdims=True))*.18)
    if 'morn' in w:
        im=turn(tank(),.5995,-34)[:,::-1]; H=im.shape[0]; t=np.clip((np.arange(H)/2048-.35)/.62,0,1)[:,None,None]**1.5; x=np.abs(((np.arange(im.shape[1])/im.shape[1]-.5)*360-34+180)%360-180)[None,:,None]; q=t*(.45+.55*np.exp(-(x/70)**2)); im=im*(1-q)+(np.array([1.,.80,.58])*(.55+.55*im.mean(-1,keepdims=True)))*q; finish('morn',im)
    if 'night' in w:
        im=cv2.imread(B+'dikhololo_night_edit.jpg')[:,:,::-1]; im=cv2.resize(im[:im.shape[0]//2],(8192,2048),interpolation=cv2.INTER_AREA).astype(np.float32)/255; t=(np.arange(2048)/2048)[:,None,None]; base=np.array([.018,.032,.085])*(1-t)+np.array([.10,.115,.21])*t+np.array([.16,.09,.06])*t**5; fd=np.clip((1420-np.arange(2048))/420,0,1)[:,None,None]; rs=np.random.default_rng(9); low=np.zeros((2048,8192),np.float32); n_=900; low[(rs.random(n_)*1000+950).astype(int),(rs.random(n_)*8192).astype(int)]=rs.random(n_)**3*3.2; low=cv2.GaussianBlur(low,(0,0),.9)*2.2; st=np.clip(im.max(-1,keepdims=True)-.03,0,1)*1.9*fd+(low[...,None]*np.clip((1900-np.arange(2048))/800,0,1)[:,None,None]); im=base+st*np.array([.95,.97,1.])
        cx,cy,rr=int((.5+30/360)*8192),int((90-44)/90*2048),46; yy,xx=np.mgrid[0:2048,0:8192]; k=1/np.cos(np.radians(44)); d=np.hypot((xx-cx)/k,yy-cy); al=np.clip((rr-d)/2,0,1)[...,None]; tx=cv2.GaussianBlur(np.random.default_rng(5).standard_normal((2048,8192)).astype(np.float32),(0,0),9); tx=(tx/tx.std())[...,None]; halo=(np.exp(-(d/150))*.30+np.exp(-(d/420)**1.0)*.14)[...,None]; im=im*(1-al)+halo*np.array([.80,.88,1.])*(1-al)+al*np.array([.97,.95,.88])*(.93+.05*tx); finish('night',im)
