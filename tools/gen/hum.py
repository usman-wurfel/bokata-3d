# body from MakeHuman (CC0): shape, reduced skeleton, pose
import numpy as np, json, functools
MH='/opt/mh/makehuman-master/makehuman/data/'
@functools.lru_cache(None)
def base():
    V=[];F={};g='';UV=[]
    for l in open(MH+'3dobjs/base.obj'):
        t=l.split()
        if not t: continue
        if t[0]=='v': V.append([float(x) for x in t[1:4]])
        elif t[0]=='vt': UV.append([float(x) for x in t[1:3]])
        elif t[0]=='g': g=t[1]
        elif t[0]=='f': F.setdefault(g,[]).append([[int(q) if q else 0 for q in x.split('/')] for x in t[1:]])
    return np.array(V),{k:[[c[0]-1 for c in f] for f in v] for k,v in F.items()},{k:[[c[1]-1 for c in f] for f in v] for k,v in F.items()},np.array(UV)
@functools.lru_cache(None)
def target(n):
    I=[];D=[]
    for l in open(MH+'targets/'+n+'.target'):
        t=l.split()
        if len(t)==4 and t[0][0]!='#': I.append(int(t[0])); D.append([float(x) for x in t[1:]])
    return np.array(I,int),np.array(D,float).reshape(-1,3)
def shape(sex='male',age='young',muscle='average',weight='average',eth=(.55,.25,.20),height=0.,extra=()):
    V=base()[0].copy()
    def add(n,w):
        if w: i,d=target(n); V[i]+=d*w
    for e,w in zip(('caucasian','asian','african'),eth): add(f'macrodetails/{e}-{sex}-{age}',w)
    add(f'macrodetails/universal-{sex}-{age}-{muscle}muscle-{weight}weight',1)
    if height: add(f'macrodetails/height/{sex}-{age}-{muscle}muscle-{weight}weight-{"max" if height>0 else "min"}height',abs(height))
    for n,w in extra: add(n,w)
    return V
BONES=['hips','spine','chest','neck','head','shoulderL','armL','foreL','handL','shoulderR','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR']
PAR=[-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,0,16,17]
def _map(b):
    s='L' if b.endswith('.L') else 'R' if b.endswith('.R') else ''; n=b.split('.')[0]
    if n in('root','pelvis','spine05'): return 'hips'
    if n in('spine04','spine03'): return 'spine'
    if n in('spine02','spine01','breast'): return 'chest'
    if n.startswith('neck'): return 'neck'
    if n in('clavicle','shoulder01'): return 'shoulder'+s
    if n.startswith('upperarm'): return 'arm'+s
    if n.startswith('lowerarm'): return 'fore'+s
    if n.startswith('wrist') or n.startswith('finger') or n.startswith('metacarpal'): return 'hand'+s
    if n.startswith('upperleg'): return 'leg'+s
    if n.startswith('lowerleg'): return 'shin'+s
    if n.startswith('foot') or n.startswith('toe'): return 'foot'+s
    return 'head'
@functools.lru_cache(None)
def rig():
    s=json.load(open(MH+'rigs/default.mhskel')); w=json.load(open(MH+'rigs/default_weights.mhw'))['weights']; W=np.zeros((19158,len(BONES)))
    for b,l in w.items():
        k=BONES.index(_map(b)); a=np.array(l); np.add.at(W[:,k],a[:,0].astype(int),a[:,1])
    n=W.sum(1); W[n>0]/=n[n>0,None]; return s['joints'],s['bones'],W
HEADS=dict(hips='root____head',spine='spine04____head',chest='spine02____head',neck='neck01____head',head='head____head',shoulderL='clavicle.L____head',armL='upperarm01.L____head',foreL='lowerarm01.L____head',handL='wrist.L____head',shoulderR='clavicle.R____head',armR='upperarm01.R____head',foreR='lowerarm01.R____head',handR='wrist.R____head',legL='upperleg01.L____head',shinL='lowerleg01.L____head',footL='foot.L____head',legR='upperleg01.R____head',shinR='lowerleg01.R____head',footR='foot.R____head')
def joints(V): J=rig()[0]; return np.array([V[J[HEADS[b]]].mean(0) for b in BONES])
def rot(ax,a):
    ax=np.array(ax,float); ax/=np.linalg.norm(ax); c,s=np.cos(a),np.sin(a); x,y,z=ax; return np.array([[c+x*x*(1-c),x*y*(1-c)-z*s,x*z*(1-c)+y*s],[y*x*(1-c)+z*s,c+y*y*(1-c),y*z*(1-c)-x*s],[z*x*(1-c)-y*s,z*y*(1-c)+x*s,c+z*z*(1-c)]])
def euler(x,y,z): return rot((0,1,0),y)@rot((1,0,0),x)@rot((0,0,1),z)
def pose(V,W,R,J=None,move=(0,0,0)):   # R: bone -> world-space rotation about its joint, on top of its parent
    J=joints(V) if J is None else J; M=[None]*len(BONES)
    for i,b in enumerate(BONES):
        r=R.get(b,np.eye(3)); T=np.eye(4); T[:3,:3]=r; T[:3,3]=J[i]-r@J[i]
        if PAR[i]<0: T[:3,3]+=move; M[i]=T
        else: M[i]=M[PAR[i]]@T
    M=np.array(M); H=np.concatenate([V,np.ones((len(V),1))],1); P=np.einsum('bij,vj->vbi',M,H)[:,:,:3]; return (P*W[:,:,None]).sum(1),M
