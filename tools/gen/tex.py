# tiling photo-like surfaces: brick, plaster, concrete, floor tiles, wood, metal
import numpy as np, cv2, os
from scipy.ndimage import gaussian_filter as gf, map_coordinates
A='/opt/npmx/aframe-enviropacks/package/asset/'; O='/home/claude/asli/tex/'
rng=np.random.default_rng(7)
def load(p,n=1024): return cv2.resize(cv2.imread(A+p)[:,:,::-1],(n,n),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def noise(n,s,seed=0,oct=4):
    r=np.random.default_rng(seed); o=np.zeros((n,n),np.float32); a=1
    for k in range(oct):
        m=r.standard_normal((n,n)).astype(np.float32); g=gf(m,s/2**k,mode='wrap'); o+=a*g/g.std(); a*=.55
    return (o-o.mean())/o.std()
def rel(img,s=40):   # photo detail around its own colour
    m=np.stack([gf(img[...,i],s,mode='wrap') for i in range(3)],-1); return img/np.maximum(m,.02)
def shade(h,k=1.):   # light from upper left over a height field
    gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0)
    nz=1/np.sqrt(1+(k*gx)**2+(k*gy)**2); return np.clip((.55*k*(-gx)*-1*-.6+.0+ -k*gy*-.62*-1*-1 +.8)*nz,0,2)
def lam(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
    L=np.array([-.45,-.55,.7]); L/=np.linalg.norm(L); n=1/np.sqrt(1+gx*gx+gy*gy)
    return np.clip((-gx*L[0]-gy*L[1]+L[2])*n/L[2],0,1.7)
def save(n,im,q=90): cv2.imwrite(O+n,(np.clip(im,0,1)*255+.5).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_JPEG_QUALITY,q]); print(n,im.shape,im.mean((0,1)).round(3))
sand=load('sandstone_cracks_2k_jpg/sandstone_cracks_diff_2k.jpg'); rock=load('rock_05_2k_jpg/rock_05_diff_2k.jpg'); moss=load('mossy_rock_2k_jpg/mossy_rock_diff_2k.jpg')
def bricks(n,rows,cols,joint,pal,mort,seed,warp=2.2,bond=.5,basket=False,rough=.10):
    y,x=np.mgrid[0:n,0:n].astype(np.float32); wx=noise(n,14,seed,3)*warp; wy=noise(n,14,seed+1,3)*warp*.7
    X=(x+wx)%n; Y=(y+wy)%n; rh=n/rows; cw=n/cols
    r=np.floor(Y/rh).astype(int)%rows; off=((r%2)*bond+ (np.sin(r*12.9)*.12 if not basket else 0))*cw
    cx=(X+off)/cw; c=np.floor(cx).astype(int)%cols; fx=(cx%1)*cw; fy=(Y%rh)
    d=np.minimum(np.minimum(fx,cw-fx),np.minimum(fy,rh-fy)) + noise(n,3,seed+2,3)*.55
    m=np.clip((d-joint)/1.6,0,1); m=m*m*(3-2*m)
    R=np.random.default_rng(seed+5); id=(r*977+c*131)%4096; pi=R.integers(0,len(pal),4096)[id]; br=R.normal(1,rough,4096)[id]; hh=R.normal(0,1,4096)[id]
    col=np.array(pal,np.float32)[pi]*br[...,None]
    h=m*(1+.25*hh)+gf(np.random.default_rng(seed+8).standard_normal((n,n)).astype(np.float32),1.2,mode='wrap')*.28*m+noise(n,5,seed+9,3)*.07
    ph=rel(rock,30)**.75*rel(sand,30)**.6
    alb=col*m[...,None]+np.array(mort,np.float32)*(1-m[...,None])*(1+noise(n,6,seed+3,3)*.06)[...,None]
    im=alb*ph*lam(gf(h,.7,mode='wrap'),1.15)[...,None]*(.62+.38*np.clip(gf(m,3,mode='wrap')*1.15,0,1))[...,None]
    return im
def grime(im,seed,a=.25,s=90,tint=(.62,.55,.46)):
    g=np.clip(noise(im.shape[0],s,seed,5)*.5+.1,0,1)[...,None]*a; return im*(1-g)+im*np.array(tint)*g
def main():
    P=[(.60,.33,.22),(.66,.39,.27),(.54,.29,.20),(.70,.46,.32),(.49,.27,.20),(.62,.42,.31)]
    save('brick.jpg',grime(bricks(1024,38,9,2.1,P,(.63,.56,.47),3),21,.45))
    P2=[(.56,.38,.29),(.52,.35,.27),(.60,.43,.33),(.50,.36,.30),(.58,.40,.28)]; N=2048; big=lambda im:np.tile(im,(2,2,1))
    global rock,sand; r0,s0=rock,sand; rock=load('rock_05_2k_jpg/rock_05_diff_2k.jpg',2048); sand=load('sandstone_cracks_2k_jpg/sandstone_cracks_diff_2k.jpg',2048)
    t=bricks(N,16,16,2.6,P2,(.33,.29,.25),31,warp=1.8,bond=.5,rough=.085); t=grime(t,33,.62,150,(.62,.58,.52)); d=noise(N,110,35,6); dust=np.clip(d*.34+.34,0,1)[...,None]*.62; t=t*(1-dust)+np.array([.60,.53,.45])*rel(sand,60)**.8*dust
    cem=np.clip((noise(N,70,61,5)-1.35)*3,0,1)[...,None]; t=t*(1-cem)+np.array([.55,.53,.50])*rel(rock,50)**.7*cem; wet=np.clip((noise(N,55,62,4)-1.5)*2,0,1)[...,None]; t*=1-.30*wet; save('tiles.jpg',t,92); rock,sand=r0,s0
    pl=np.ones((1024,1024,3),np.float32)*.86*rel(sand,60)**.55; crack=np.clip(noise(1024,70,41,5)*.5,-1,1)
    pl*=(1+.035*crack)[...,None]; pl=grime(pl,43,.30,70,(.80,.74,.66)); save('plaster.jpg',pl*np.array([1,.985,.955]))
    g=rock.mean(-1,keepdims=True)*np.ones(3); co=.60*rel(g,50)**.8*np.array([1,.975,.93]); co=grime(co,47,.4,80,(.70,.66,.60))
    y=np.mgrid[0:1024,0:1024][0]; lines=1-.12*np.exp(-((y%256)-2.)**2/3.); save('concrete.jpg',co*lines[...,None])
    w=load('brown_planks_04_2k_jpg/brown_planks_04_diff_2k.jpg'); save('wood.jpg',np.rot90(w*np.array([.92,.72,.55])))
    me=rel(load('Metal009_2K-JPG/Metal009_2K_Color.jpg'),30); ru=np.clip(noise(1024,24,51,6)-1.0,0,1)[...,None]; save('metal.jpg',.78*me*(1-ru)+np.array([.42,.24,.14])*rel(rock,30)*ru)

main()
