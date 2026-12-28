import sys; sys.path.insert(0,'/home/claude/asli/gen')
import bpy, bmesh, numpy as np, math
import hum
from hum import *
def unit(v): v=np.array(v,float); return v/np.linalg.norm(v)
def rotto(a,b):
    a,b=unit(a),unit(b); v=np.cross(a,b); s=np.linalg.norm(v); return np.eye(3) if s<1e-8 else rot(v,math.atan2(s,a@b))
def arms(J,right,left):   # each: (upper arm direction, forearm direction, hand direction)
    R={}
    for s,(u,f,h) in (('R',right),('L',left)):
        i,k,m=[BONES.index(b+s) for b in('arm','fore','hand')]; r0=J[k]-J[i]; r1=J[m]-J[k]; A=rotto(r0,u); B=rotto(A@r1,f); hd=unit(r1); C=rotto(B@A@hd,h); R['arm'+s]=A; R['fore'+s]=A.T@B@A if 0 else np.linalg.inv(A)@B@A; BA=B@A; R['hand'+s]=np.linalg.inv(BA)@C@BA
    return R
POSES=dict(
 fly=dict(r=((-.42,-.10,.90),(.22,.92,.32),(.25,.75,.6)),l=((.32,-.70,.62),(-.55,.30,.78),(-.6,.1,.7)),hips=(0,0,0),spine=(-5,4,0),chest=(-6,6,0),neck=(-8,0,0),head=(-20,-4,0),legs=((-6,8,3),(8,-10,-3))),
 fly2=dict(r=((-.30,.35,.89),(.10,.98,.15),(.1,.9,.4)),l=((.25,-.35,.9),(-.45,.55,.7),(-.4,.5,.7)),hips=(0,0,0),spine=(-7,0,0),chest=(-8,0,0),neck=(-10,0,0),head=(-24,0,0),legs=((-9,8,3),(10,-8,-3))),
 stand=dict(r=((-.34,-.94,.02),(-.10,-.98,.16),(0,-1,.1)),l=((.34,-.94,.02),(.10,-.98,.16),(0,-1,.1)),hips=(0,0,0),spine=(0,0,0),chest=(-2,0,0),neck=(-4,0,0),head=(-10,0,0),legs=((0,8,2),(0,-8,-2))),
 cheer=dict(r=((-.55,.80,.25),(-.12,.98,.12),(0,1,.1)),l=((.55,.80,.25),(.12,.98,.12),(0,1,.1)),hips=(0,0,0),spine=(-4,0,0),chest=(-6,0,0),neck=(-6,0,0),head=(-16,0,0),legs=((0,8,4),(0,-8,-4))),
 point=dict(r=((-.35,.42,.84),(-.12,.45,.88),(-.1,.45,.9)),l=((.36,-.92,.10),(-.30,-.55,.78),(-.8,-.1,.5)),hips=(0,0,0),spine=(-3,-4,0),chest=(-4,-6,0),neck=(-6,0,0),head=(-16,4,0),legs=((-4,8,2),(4,-8,-2))),
 hold=dict(r=((-.30,-.86,.40),(.35,-.05,.93),(.3,.1,.9)),l=((.30,-.86,.40),(-.35,-.05,.93),(-.3,.1,.9)),hips=(0,0,0),spine=(-3,0,0),chest=(-4,0,0),neck=(-6,0,0),head=(-14,0,0),legs=((0,8,2),(0,-8,-2))))
def make_pose(V,name):
    p=POSES[name]; J=joints(V); D=np.radians; R=arms(J,p['r'],p['l'])
    for b in('hips','spine','chest','neck','head'): R[b]=euler(*D(np.array(p[b],float)))
    for s,a in(('L',p['legs'][0]),('R',p['legs'][1])): R['leg'+s]=euler(*D(np.array(a,float))); R['foot'+s]=euler(D(-a[0]),0,D(-a[2]))
    return R
def tights():
    F=hum.base()[1]['helper-tights']; return F
def garment(V,W,faces,off):   # cut a piece out of the body-suit, pushed away from the skin
    ids=np.unique([i for f in faces for i in f]); m={v:k for k,v in enumerate(ids)}; f2=[[m[i] for i in f] for f in faces]; P=V[ids].copy(); N=np.zeros_like(P)
    for f in f2:
        n=np.cross(P[f[2]]-P[f[0]],P[f[3]]-P[f[1]]); N[f]+=n
    N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]; return P+N*np.array([off(p) for p in P])[:,None],f2,W[ids]
def loop(f,P):   # open edges as ordered loops
    E={}
    for q in f:
        for a,b in zip(q,q[1:]+q[:1]): E[(a,b)]=1
    nx={b:a for a,b in E if (b,a) not in E}; out=[]
    while nx:
        s=next(iter(nx)); l=[s]; c=nx.pop(s)
        while c!=s and c in nx: l.append(c); c=nx.pop(c)
        out.append(l)
    return out
def kameez(V,W,length=-3.7,flare=1.28,loose=.22,slit=.2,cut=1.35,female=False):
    T=[f for f in tights() if V[f].mean(0)[1]>cut]; J=joints(V)
    def off(p):
        arm=abs(p[0])>2.1; o=.30 if arm else loose*(.55 if p[1]>5.2 else 1+max(0,3.2-p[1])*.35); return o*(.3 if p[1]>6.3 else 1)
    P,F,w=garment(V,W,T,off); L=[l for l in loop(F,P) if abs(P[l][:,1].mean()-cut)<.6 and np.abs(P[l][:,0]).max()<2.6 and len(l)>12]; l=max(L,key=len); c=P[l].mean(0); c[2]=(P[l][:,2].max()+P[l][:,2].min())/2; a_,b_=np.abs(P[l][:,0]).max()*1.02,np.abs(P[l][:,2]-c[2]).max()*1.02
    low=[i for i in range(len(P)) if P[i][1]<2.9 and abs(P[i][0])<2.3]
    for i in low: t=np.clip((2.9-P[i][1])/1.5,0,1); th=math.atan2((P[i][2]-c[2])/b_,P[i][0]/a_); e=np.array([a_*math.cos(th),P[i][1],c[2]+b_*math.sin(th)]); k=max(1,np.hypot(e[0],e[2]-c[2])/max(.01,np.hypot(P[i][0],P[i][2]-c[2]))); P[i]=P[i]+(np.array([P[i][0]*k,P[i][1],c[2]+(P[i][2]-c[2])*k])-P[i])*t
    ang=np.arctan2(P[l][:,2]-c[2],P[l][:,0]-c[0]); n=11; prev=list(l); P=list(P); w=list(w); wh=np.zeros(len(BONES)); wh[0]=1; y0=P[l[0]][1]
    base=np.array([P[i] for i in l]); sides=[int(np.argmax(base[:,0])),int(np.argmin(base[:,0]))]; col=[0]*len(l); prevb={}
    for k in range(1,n+1):
        t=k/n; new=[]
        for q,i in enumerate(l):
            b=base[q]; s=1+(flare-1)*t**.8; y=b[1]+(length-c[1])*t; p=np.array([c[0]+(b[0]-c[0])*s,y,c[2]+(b[2]-c[2])*(s+.12*t)]); P.append(p); g=np.zeros(len(BONES)); h=min(1,t*1.3)*.55; g[0]=1-h; side='L' if p[0]>0 else 'R'; f=np.clip(.5+abs(p[0])/1.6,.5,1); g[BONES.index('leg'+side)]=h*f; g[BONES.index('legR' if side=='L' else 'legL')]=h*(1-f); w.append(g); new.append(len(P)-1)
        nb={}
        if t>slit:
            for sd in sides: P.append(P[new[sd]].copy()+np.array([0,0,-.02])); w.append(w[new[sd]]); nb[sd]=len(P)-1
        for q in range(len(l)):
            r=(q+1)%len(l); a,b,cx,d=prev[q],prev[r],new[r],new[q]
            if q in sides: d=nb.get(q,d); a=prevb.get(q,a)
            F.append([a,b,cx,d])
        prev=new; prevb=nb
    return np.array(P),F,np.array(w)
def shalwar(V,W,wide=1.42):
    T=[f for f in tights() if -7.35<V[f].mean(0)[1]<2.2 and abs(V[f].mean(0)[0])<2.9]; J=joints(V)
    P,F,w=garment(V,W,T,lambda p:.10)
    for i,p in enumerate(P):
        s=1 if p[0]>0 else -1; h,k,a=[J[BONES.index(b+('L' if s>0 else 'R'))] for b in('leg','shin','foot')]
        if p[1]<h[1]+.3:
            q,e=(h,k) if p[1]>k[1] else (k,a); t=np.clip((q[1]-p[1])/(q[1]-e[1]),0,1.3); c=q+(e-q)*t; yy=np.clip((p[1]+7.3)/7.6,0,1); r=wide*(.62+.62*math.sin(min(1,yy*1.25)*math.pi)**.8) if yy>.04 else 1.12; m=np.clip((h[1]+.3-p[1])/1.2,0,1); d=p-c; d[1]=0; P[i]=p+d*(r-1)*m; 
    return P,F,w
def obj(name,P,F,col=None,sub=0,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in P],[],[tuple(f) for f in F]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def subdiv(P,F,w,n=1):
    for _ in range(n):
        P=list(P); w=list(w); E={}; F2=[]
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in E: P.append((np.array(P[a])+P[b])/2); w.append((np.array(w[a])+w[b])/2); E[k]=len(P)-1
            return E[k]
        for f in F:
            c=np.mean([P[i] for i in f],0); P.append(c); w.append(np.mean([w[i] for i in f],0)); ci=len(P)-1
            for i in range(len(f)): F2.append([f[i],mid(f[i],f[(i+1)%len(f)]),ci,mid(f[i],f[i-1])])
        F=F2; P=np.array(P); w=np.array(w)
    return P,F,w
def drape(P,F,pin,body,frames=45,stiff=8,grow=-.03,mass=.25,press=0,wind=0):   # let the cloth fall over the body
    s=bpy.context.scene; o=obj('cl',P/10,F); g=o.vertex_groups.new(name='pin')
    for i,q in enumerate(pin):
        if q>0: g.add([i],float(q),'REPLACE')
    m=o.modifiers.new('c','CLOTH'); st=m.settings; st.quality=7; st.mass=mass; st.tension_stiffness=stiff; st.compression_stiffness=stiff; st.shear_stiffness=stiff*.4; st.bending_stiffness=.06; st.vertex_group_mass='pin'; st.pin_stiffness=1; st.shrink_min=grow; st.air_damping=2; cs=m.collision_settings; cs.use_collision=True; cs.distance_min=.006; cs.collision_quality=3; cs.use_self_collision=False
    m.point_cache.frame_start=1; m.point_cache.frame_end=frames+2; s.gravity=(0,-9.81,0); s.frame_start=1; s.frame_end=frames+2
    for f in range(1,frames+1): s.frame_set(f); bpy.context.view_layer.update()
    d=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(d); me=e.to_mesh(); Q=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',Q); e.to_mesh_clear(); bpy.data.objects.remove(o); return Q.reshape(-1,3)*10
def collider(P,F,t=.008):
    o=obj('col',np.asarray(P)/10,F); o.modifiers.new('col','COLLISION'); o.collision.thickness_outer=t; o.collision.damping=.8; o.collision.cloth_friction=12; return o
def pick(P,F,keep): return [f for f in F if keep(P[f].mean(0))]
def shell(P,F,w,d,noise=0,seed=1):   # copy of some faces pushed outward
    ids=np.unique([i for f in F for i in f]); m={v:k for k,v in enumerate(ids)}; f2=[[m[i] for i in f] for f in F]; Q=P[ids].copy(); N=np.zeros_like(Q)
    for f in f2: N[f]+=np.cross(Q[f[2]]-Q[f[0]],Q[f[-1]]-Q[f[1]])
    N/=np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]; r=np.random.default_rng(seed); return Q+N*(d+(r.random(len(Q))[:,None]*noise)),f2,w[ids]
def ring(prof,c,n=20,sq=1.): # lathe around the head, dm
    P=[(c[0]+r*math.sin(2*math.pi*i/n)*.92,c[1]+y,c[2]+r*math.cos(2*math.pi*i/n)*1.12) for r,y in prof for i in range(n)]; F=[[j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i] for j in range(len(prof)-1) for i in range(n)]; return np.array(P),F
def person(sex='male',age='young',pose_='fly',weight='average',sub=1,frames=45,eth=(.45,.25,.30),flare=1.28,length=-3.7,height=0.,head='hair',vest=False,kid=0,extra=()):
    V0=shape(sex,age,'average',weight,eth,height,extra)
    if kid: V0=(V0+[0,8.18,0])*1.278-[0,8.18,0]   # tailor children at grown-up size; the game makes them small again
    _,G,_,_=hum.base(); B=G['body']; W=rig()[2]; J=joints(V0); R=make_pose(V0,pose_); V,M=pose(V0,W,R,J); parts=[]
    S=shalwar(V0,W); K=kameez(V0,W,length if not kid else -2.95,flare); cs=[collider(V,B)]
    for n,(P,F,w) in (('shalwar',S),('kameez',K)):
        P,F,w=subdiv(P,F,w,sub); w=w/w.sum(1,keepdims=True); Q,_=pose(P,w,R,J); y=P[:,1]
        pin=np.clip((y-.6)/.5,0,1)+np.clip((-6.95-y)/.3,0,1) if n=='shalwar' else np.maximum(np.clip((y-5.0)/.9,0,1)*(np.abs(P[:,0])<2.2)*.95,(np.abs(P[:,0])>4.3)*.8)
        Q=drape(Q,F,np.clip(pin,0,1),None,frames,grow=-.05 if n=='shalwar' else -.03); parts.append((n,Q,F,w))
        if n=='shalwar': cs.append(collider(Q,F,.012))
    for c in cs: bpy.data.objects.remove(c)
    hd=J[BONES.index('head')]; top=V0[np.unique(np.concatenate([np.array(f) for f in B]))][:,1].max(); hs=(top-hd[1])/1.49   # head size
    ank=J[BONES.index('footL')][1]; wr=lambda p:abs(p[0])>4.15
    skin=pick(V0,B,lambda p:(p[1]>hd[1]-1.35 and abs(p[0])<1.6) or wr(p)); foot=pick(V0,B,lambda p:p[1]<ank+.35)
    P,F,w=shell(V0,skin,W,0); parts.append(('skin',pose(P,w,R,J)[0],F,w)); P,F,w=shell(V0,foot,W,.05); parts.append(('shoe',pose(P,w,R,J)[0],F,w))
    line=lambda p:hd[1]+hs*(.05+.98*np.clip((p[2]-hd[2]+.9*hs)/(1.75*hs),0,1)**1.4)+.02
    hp=[f for f in B if V0[f].mean(0)[1]>line(V0[f].mean(0)) and V0[f].mean(0)[1]>hd[1]]
    if 1: P,F,w=shell(V0,hp,W,.07*hs,.09*hs); parts.append(('hair',pose(P,w,R,J)[0],F,w))
    wh=np.zeros(len(BONES)); wh[BONES.index('head')]=1; c=np.array([0,hd[1]+.86*hs,hd[2]-.02*hs])
    if head=='topi': P,F=ring([(x*hs,y*hs) for x,y in((.93,-.10),(.97,.02),(.96,.34),(.90,.62),(.66,.80),(.02,.86))],c); parts.append(('cap',pose(P,np.tile(wh,(len(P),1)),R,J)[0],F,np.tile(wh,(len(P),1))))
    if head=='pagri':
        P,F=ring([(x*hs,y*hs) for x,y in((.76,-.22),(.98,-.20),(1.06,-.04),(.98,.08),(1.10,.18),(1.02,.34),(1.0,.42),(.90,.58),(.62,.74),(.25,.80),(.02,.78))],c,26); r=np.random.default_rng(3); P[:,1]+=.05*np.sin(np.arange(len(P))*1.7)+.07*np.sin(np.arctan2(P[:,0],P[:,2])*2+P[:,1]); parts.append(('cap',pose(P,np.tile(wh,(len(P),1)),R,J)[0],F,np.tile(wh,(len(P),1))))
    if head=='dupatta':   # a real sheet laid over the head and left to fall
        hp2=pose(np.array([[0,hd[1]+1.62*hs,hd[2]]]),np.array([wh]),R,J)[0][0]; nu,nv=30,42; W2,L2=8.6,13.0; Q=np.array([(((u/(nu-1))-.5)*W2,hp2[1]+.32-.10*abs((u/(nu-1))-.5)*W2-.06*max(0,v/(nv-1)*L2-1.6),hp2[2]+1.05*hs-v/(nv-1)*L2) for v in range(nv) for u in range(nu)]); F=[[j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i] for j in range(nv-1) for i in range(nu-1)]
        cs=[collider(V,B,.012)]+[collider(q[1],q[2],.012) for q in parts if q[0] in('kameez','hair')]; pn=np.array([1. if (i//nu in(4,5,6,7) and abs((i%nu)-(nu-1)/2)<2.2) else 0. for i in range(nu*nv)]); Q=drape(Q,F,pn,None,75,stiff=5,grow=0,mass=.12)
        for c_ in cs: bpy.data.objects.remove(c_)
        t=np.clip((Q[:,1]-(hp2[1]-3.4*hs))/(1.4*hs),0,1)[:,None]; ch=np.zeros(len(BONES)); ch[2]=1; parts.append(('cap',Q,F,wh*t+ch*(1-t)))
    if head=='long': P,F,w=shell(V0,G['helper-hair'],W,.05,.05); t=np.clip((P[:,1]-5.6)/1.4,0,1)[:,None]; ch=np.zeros(len(BONES)); ch[2]=1; w=wh*t+ch*(1-t); parts.append(('hair',pose(P,w,R,J)[0],F,w))
    if vest:
        n,Q,F,w=parts[1]; Pk=subdiv(*K,sub)[0]; f=[f for f in F if Pk[f].mean(0)[1]>.9 and abs(Pk[f].mean(0)[0])<1.95 and Pk[f].mean(0)[1]<6.05 and not(Pk[f].mean(0)[2]>.2 and abs(Pk[f].mean(0)[0])<.30+max(0,Pk[f].mean(0)[1]-4.2)*.45)]; P,F2,w2=shell(Q,f,w,.10); parts.append(('vest',P,F2,w2))
    return dict(parts=parts,J=J,M=M,V0=V0,sex=sex,hs=hs)
