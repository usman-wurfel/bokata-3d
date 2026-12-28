# final pictures for the game: haze, sky blend, two sizes each
import os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2, numpy as np, glob, sys
O='/home/claude/b2/w/'; L='/home/claude/asli/out/lay/'; RF='/home/claude/asli/out/roof/'; SK='/home/claude/asli/sky/'; os.makedirs(O,exist_ok=True)
HAZE=dict(day=760.,morn=430.,eve=620.,fire=560.,rain=300.,night=900.); FAR={'pindi':2600.,'pahar':5200.,'barf':15000.,'sahil':1500.,'khet':900.,'multan':620.}
def wr(n,im,q,half=True,qa=None):
    im=im if im.dtype==np.uint8 else (np.clip(im,0,1)*255+.5).astype(np.uint8); b=im[:,:,[2,1,0]+([3] if im.shape[2]==4 else [])]
    def put(p,x,q):
        from PIL import Image; m=Image.fromarray(x[:,:,[2,1,0]+([3] if x.shape[2]==4 else [])]); m.save(p,'WEBP',quality=q,method=5,alpha_quality=qa or 80,exact=False)
    put(O+n+'.webp',b,q)
    if half:
        a=b.astype(np.float32); 
        if a.shape[2]==4: k=a[:,:,3:]/255; a=np.concatenate([a[:,:,:3]*k,a[:,:,3:]],2)
        s=cv2.resize(a,(a.shape[1]//2,a.shape[0]//2),interpolation=cv2.INTER_AREA)
        if s.shape[2]==4: s[:,:,:3]/=np.maximum(s[:,:,3:]/255,1e-3)
        put(O+n+'_s.webp',np.clip(s+.5,0,255).astype(np.uint8),q)
    print(n,im.shape,[os.path.getsize(p)//1024 for p in sorted(glob.glob(O+n+'*.webp'))],flush=True)
def hazecol(sky):   # colour of the air low over the roofs, by direction
    S=cv2.imread(SK+sky+'.jpg')[:,:,::-1].astype(np.float32)/255; H,W=S.shape[:2]; b=S[int(H*.90):int(H*.955)].mean(0); k=W//12; return S,np.stack([np.convolve(np.concatenate([b[-k:,i],b[:,i],b[:k,i]]),np.ones(2*k+1)/(2*k+1),'valid') for i in range(3)],1).astype(np.float32)
def sky(n):
    S,b=hazecol(n); H,W=S.shape[:2]; el=(H-.5-np.arange(H))/H*90; t=np.clip((13-el)/13,0,1)[:,None,None]**1.5*(.86 if n!='night' else .5); S=S*(1-t)+b[None]*t
    S=cv2.resize(S,(4096,1024),interpolation=cv2.INTER_AREA); wr('sky_'+n,S+(np.random.default_rng(1).random(S.shape)-.5)/255*1.2,86)
def lay(d,n,out,light,hz):
    p=f'{L}{d}/{n}.png'
    if not os.path.exists(p): return
    im=cv2.imread(p,-1).astype(np.float32); im/=65535 if im.max()>300 else 255; a=im[:,:,3]; rgb=im[:,:,2::-1]; z=cv2.imread(sorted(glob.glob(f'{L}{d}/{n}_z_*.exr'))[-1],-1); z=z[...,0] if z.ndim==3 else z; _,b=hazecol(light); W=b.shape[0]; h=np.stack([np.interp(np.arange(rgb.shape[1])/rgb.shape[1]*W,np.arange(W),b[:,i]) for i in range(3)],1)[None]
    if light=='night': h=h*.75+np.array([.05,.035,.02])
    z=np.where(a<.01,np.nan,np.minimum(z,20000)); z=np.where(np.isnan(z),1e5,z); f=(1-np.exp(-z/hz))[...,None]*.95; c=rgb*(1-f)+h*f; g=c.mean(-1,keepdims=True); c=np.clip(g+(c-g)*1.08,0,1)
    # the lowest rows are drawn on downwards in the game: melt them sideways first, so that they do not become stripes
    if n!='tow':
        H=c.shape[0]; q=np.concatenate([c*a[...,None],a[...,None]],2)
        for i in range(12): r=int(6+i*13)|1; row=q[H-12+i]; pad=np.concatenate([row[-r:],row,row[:r]]); m=cv2.blur(pad,(1,r)) if 0 else np.stack([np.convolve(pad[:,j],np.ones(r)/r,'same') for j in range(4)],1); q[H-12+i]=m[r:-r]
        a=q[...,3]; c=q[...,:3]/np.maximum(a[...,None],1e-3)
    k=a[...,None]; bl=cv2.blur(c*k,(9,9))/np.maximum(cv2.blur(k,(9,9)).reshape(k.shape),1e-3); c=np.where(k>.004,c,np.where(cv2.blur(k,(9,9)).reshape(k.shape)>.002,bl,h)); wr(out,np.concatenate([c,k],2).astype(np.float32),80)
def roof(l):
    for n in('floor','own'):
        p=f'{RF}{n}_{l}.png'
        if os.path.exists(p): im=cv2.imread(p)[:,:,::-1]; wr(f'{n}_{l}',im.copy(),78)
if __name__=='__main__':
    w=sys.argv[1:]
    for l in ('day','fire','night','eve','morn','rain'):
        if w and l not in w: continue
        if os.path.exists(SK+l+'.jpg'): sky(l)
        roof(l)
        for d in sorted(glob.glob(L+l+'_*')):
            if not os.path.exists(d+'/ok'): continue
            d=os.path.basename(d); _,kind,what=d.split('_'); ks=what.split('-')
            if 'tow' in ks: lay(d,'tow','tow_'+l,l,HAZE[l])
            if 'mid' in ks: lay(d,'mid','mid_'+(kind if kind in('sahil','khet','barf') else l),l,HAZE[l])
            if 'far' in ks: lay(d,'far',f'far_{kind}_{l}',l,FAR.get(kind,HAZE[l]))
