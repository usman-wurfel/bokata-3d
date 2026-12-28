# Light on taut kite paper: heights from the frame, the thread and the wind, then three light maps per shape.
# R = light thrown back by the paper, T = light that comes through it, S = shine. Colours are added later.
import json,sys,numpy as np,cv2
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import spsolve
FRM,OY=1.3,.585
G=json.load(open('maps/geo.json'))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def grid(N):
    v=(np.arange(N)+.5)/N*FRM; return np.meshgrid(v-FRM/2,v-OY)
def fill(polys,N,ssaa=4):
    M=N*ssaa; m=np.zeros((M,M),np.uint8)
    for p in polys: cv2.fillPoly(m,[np.round(np.array([[(x+FRM/2)/FRM*M-.5,(y+OY)/FRM*M-.5] for x,y in p])*16).astype(np.int32)],255,cv2.LINE_AA,4)
    return cv2.resize(m,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def cushion(mask):  # a sheet held at its rim and blown from the front
    n=mask.shape[0]; ins=mask>.5; ins[0]=ins[-1]=False; ins[:,0]=ins[:,-1]=False; idx=-np.ones(mask.shape,int); k=int(ins.sum()); idx[ins]=np.arange(k)
    ys,xs=np.nonzero(ins); r,c,d=[np.arange(k)],[np.arange(k)],[np.full(k,4.)]
    for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
        j=idx[ys+dy,xs+dx]; o=j>=0; r.append(np.nonzero(o)[0]); c.append(j[o]); d.append(np.full(int(o.sum()),-1.))
    s=spsolve(csr_matrix((np.concatenate(d),(np.concatenate(r),np.concatenate(c))),shape=(k,k)).tocsc(),np.ones(k)); h=np.zeros(mask.shape); h[ins]=s; return h
def smooth(N,cells,rng):
    a=rng.normal(size=(cells+4,cells+4)).astype(np.float32); return cv2.resize(a,(N+8*N//cells,)*2,interpolation=cv2.INTER_CUBIC)[2*N//cells:2*N//cells+N,2*N//cells:2*N//cells+N]
def heights(i,v,N):
    g=G[i]; rng=np.random.default_rng(1000*i+v*17+3); X,Y=grid(N); H=np.zeros((N,N),np.float64); px=FRM/N
    n=260; up=g['parts'][0]; panels=[]
    A=fill([up],n,2); x,y=grid(n); half=np.abs(x)>.004
    if g['patta']: P=fill([g['patta']],n,2); A=A*(P<.5)
    panels.append((A>.5)&half)
    if g['fam']: panels.append((fill([g['parts'][1]],n,2)>.5)&half)
    B=np.zeros((n,n))
    for q in panels:
        for s in(-1,1):
            z=cushion(q&(x*s>0)); z=np.sqrt(z/max(z.max(),1e-9)+.02)-np.sqrt(.02); B+=z*(.032 if q is panels[0] else .019)
    B=cv2.GaussianBlur(B.astype(np.float32),(0,0),2.2); H-=cv2.GaussianBlur(cv2.resize(B,(N,N),interpolation=cv2.INTER_CUBIC).astype(np.float64),(0,0),N/n*1.5)
    # the bow draws both wings back
    H-=.070*np.sqrt(X*X+.0009)+.20*X*X
    side=lambda x0:ss(-.004,.016,X*np.sign(x0)) if abs(x0)>.02 else 1.
    def ridge(x0,y0,a,L,slope,w0,w1,m=None,start=.02):
        slope=slope*1.45
        c,s=np.cos(a),np.sin(a); R=L+.05; lo=lambda q,o:int(np.clip((q+o)/px,0,N))
        xs=[x0,x0+c*L]; ys=[y0,y0+s*L]; x1,x2=lo(min(xs)-.12,FRM/2),lo(max(xs)+.12,FRM/2); y1,y2=lo(min(ys)-.12,OY),lo(max(ys)+.12,OY)
        if x2-x1<3 or y2-y1<3: return
        dx,dy=X[y1:y2,x1:x2]-x0,Y[y1:y2,x1:x2]-y0; t=dx*c+dy*s; q=np.abs(dy*c-dx*s); w=w0+w1*np.maximum(t,0); e=ss(-start*.2,start,t)*(1-ss(L*.25,L,t))
        h=slope*w*(.6*np.exp(-(q/w)**1.25)+.4*np.exp(-(q/(w*2.1))**2))*e
        H[y1:y2,x1:x2]+=h*(1. if m is None else m[y1:y2,x1:x2])
    zig=lambda k:(1 if k%2 else -1)
    wx,wy,top,cor=g['wx'],g['wy'],g['top'],g['cor']
    def fan(x0,y0,a0,a1,n,L0,L1,sl,w0=.0022,w1=.050,m=None):
        for k in range(n):
            u=(k+.5+rng.uniform(-.34,.34))/n; ridge(x0,y0,a0+(a1-a0)*u,rng.uniform(L0,L1),zig(k)*sl*rng.uniform(.45,1.25),w0,w1*rng.uniform(.6,1.3),m)
    ang=lambda ax,ay,bx,by:np.arctan2(by-ay,bx-ax)
    if not g['fam']:
        for s in(-1,1):
            m=side(s); a0,a1=ang(s*wx,wy,0,top+.02),ang(s*wx,wy,s*(g.get('jx') or 0),g.get('jy') or cor)
            if s>0: a0%=2*np.pi; a1%=2*np.pi
            fan(s*wx,wy,a0,a1,9,.16,.50,.150,m=m)
            c=ang(0,cor,s*wx,wy); fan(s*.004,cor-.01,-np.pi/2+s*.08,c-s*.04,5,.14,.36,.11,m=m)
            fan(s*.003,top+.012,np.pi/2-s*.05,ang(0,top,s*wx,wy)+s*.06,4,.08,.22,.10,m=m)
            by=top+(wy-top)*.30; fan(s*.004,by,np.pi/2-s*.25,(0 if s>0 else np.pi)-s*.1,5,.10,.28,.055,m=m)
    else:
        ws,nx,lx,ly,b=g['ws'],g['nx'],g['lx'],g['ly'],g['bot']; U=fill([g['parts'][0]],N,1); D=fill([g['parts'][1]],N,1)
        for s in(-1,1):
            m=side(s); a0,a1=ang(s*wx,wy,s*wx*.45,top),ang(s*wx,wy,s*nx,ws)
            if s>0: a0%=2*np.pi; a1%=2*np.pi
            fan(s*wx,wy,a0,a1,10,.18,.52,.150,m=m*U)
            a0,a1=ang(s*lx,ly,s*.02,ws+.01),ang(s*lx,ly,s*.12,b)
            if s>0: a0%=2*np.pi; a1%=2*np.pi
            fan(s*lx,ly,a0,a1,7,.14,.42,.140,m=m*D)
            fan(s*nx,ws,ang(s*nx,ws,s*.05,wy),ang(s*nx,ws,s*.05,ws-.03) if s<0 else ang(s*nx,ws,.05,ws-.03),4,.10,.26,.09,m=m*U)
            fan(s*.004,top+.02,np.pi/2-s*.1,(0 if s>0 else np.pi)+s*.35,5,.10,.28,.085,m=m*U)
            fan(s*.004,ws-.01,-np.pi/2+s*.15,(0 if s>0 else -np.pi)-s*.25,5,.10,.24,.060,m=m*U)
            fan(s*.004,ws+.012,np.pi/2-s*.15,(0 if s>0 else np.pi)+s*.25,5,.08,.20,.080,m=m*D)
    # the thread in the hem puckers the edge a little
    for q,pp in enumerate(g['parts'][:2 if g['fam'] else 1]):
        p=np.array(pp); d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; t=rng.uniform(0,.03); k=0; cen=np.array([0,(p[:,1].min()+p[:,1].max())/2])
        while t<d[-1]:
            x0,y0=np.interp(t,d,p[:,0]),np.interp(t,d,p[:,1]); x1,y1=np.interp(min(t+.01,d[-1]),d,p[:,0]),np.interp(min(t+.01,d[-1]),d,p[:,1]); nn=np.array([-(y1-y0),x1-x0]); 
            if nn@(cen-[x0,y0])<0: nn=-nn
            if abs(x0)>.03 and np.hypot(*nn)>1e-6: ridge(x0,y0,np.arctan2(nn[1],nn[0])+rng.uniform(-.5,.5),rng.uniform(.035,.11),zig(k)*rng.uniform(.04,.13),.0030,.075,start=.006)
            t+=rng.uniform(.016,.040); k+=1
    if g['patta']:  # pleats that run out from under the corner
        M=fill([g['patta']],N,1); M=cv2.GaussianBlur(M,(0,0),N*.0025); ay=g['ap']-.10; a0,a1=ang(0,ay,g['px'],g['py']),ang(0,ay,-g['px'],g['py']); K=15
        T=np.arctan2(Y-ay,X); u=(T-a0)/(a1-a0)*K; r=np.hypot(X,Y-ay); f=ss(.06,.34,r); jit=np.interp(u,np.arange(-3,K+4),np.cumsum(rng.uniform(.7,1.3,K+7))-3.); z=np.abs((jit%2)-1)
        z=z*z*(3-2*z)*.55+z*.45; amp=np.interp(jit,np.arange(-6,K+9),rng.uniform(.45,1.2,K+15)); H+=M*f*(z-.5)*amp*r*(a1-a0)/K*.62; H-=M*.05*ss(.14,.40,r)*r
    for cells,sl in((6,.030),(14,.020),(34,.016),(80,.012)): H+=smooth(N,cells,rng)*sl*FRM/cells*.30
    return H.astype(np.float64)
def light(i,v,N):
    H=heights(i,v,N); px=FRM/N; H=cv2.GaussianBlur(H,(0,0),max(.6,N/1500)); gy,gx=np.gradient(H,px); gy=-gy; nz=1/np.sqrt(1+gx*gx+gy*gy); nx,ny=-gx*nz,-gy*nz  # y up from here
    X,Y=grid(N); nd=lambda a:np.array(a)/np.linalg.norm(a)
    k,b=nd([-.36,.66,.62]),nd([.42,.50,-.74])
    sky=.60+.26*ny+.10*nz; R=.78*np.maximum(0,nx*k[0]+ny*k[1]+nz*k[2])**1.25+.34*sky; T=np.maximum(0,-(nx*b[0]+ny*b[1]+nz*b[2]))
    r=np.stack([2*nz*nx,2*nz*ny,2*nz*nz-1]); box=lambda cx,cy,sx,sy,f:ss(-f,f,sx-np.abs(r[0]-cx))*ss(-f,f,sy-np.abs(r[1]-cy))
    S=.62*box(-.36,.30,.12,.24,.17)+.46*box(.40,.40,.10,.22,.16)+.16*ss(.05,.8,r[1])
    g=G[i]; by=g['top']+(g['wy']-g['top'])*.30 if not g['fam'] else g['top']+.012; q=np.linspace(-1,1,241); e=np.abs(q); bow=np.stack([q*(g['wx']-.006),by+(g['wy']-by)*e**(2.1 if not g['fam'] else 2.5)],1)
    m=np.full((N,N),255,np.uint8); cv2.polylines(m,[np.round(((bow+[FRM/2,OY])/FRM*N-.5)*16).astype(np.int32)],False,0,1,cv2.LINE_8,4); d=cv2.distanceTransform(m,cv2.DIST_L2,5)*FRM/N; dim=1-.50*(1-ss(.0030,.0062,d))-.16*np.exp(-(d/.012)**2)
    if g['fam']: d=np.abs(Y-g['ws'])+9*(np.abs(X)>g['lx']-.02); dim*=1-.42*(1-ss(.0028,.0058,d))-.12*np.exp(-(d/.011)**2)
    T=T*dim; R=R*(1-.30*(1-dim))
    return R.astype(np.float32),T.astype(np.float32),S.astype(np.float32),H
if __name__=='__main__':
    N=int(sys.argv[1])
    for i in map(int,sys.argv[2].split(',')):
        for v in map(int,sys.argv[3].split(',')):
            R,T,S,H=light(i,v,N); cv2.imwrite(f'maps/{i}_{v}.png',np.dstack([S,T,R]).clip(0,1).__mul__(255).round().astype(np.uint8)); print(i,v,flush=True)
