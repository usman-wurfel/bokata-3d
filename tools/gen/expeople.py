# people for the game: light meshes with bones, folds kept in the normals, soft shade per corner
import sys; sys.path.insert(0,'/home/claude/asli/gen'); from bl import *; import hum, pickle, struct, json, os
from hum import BONES
from scipy.spatial import cKDTree
from mathutils.bvhtree import BVHTree
from mathutils import Vector
I='/home/claude/asli/out/people/'; O='/home/claude/asli/out/web/'; os.makedirs(O,exist_ok=True); PART=['skin','hair','shoe','kameez','shalwar','vest','cap']
def tris(o):
    d=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(d); me=e.to_mesh(); me.calc_loop_triangles(); V=np.array([v.co[:] for v in me.vertices]); T=np.array([t.vertices[:] for t in me.loop_triangles]); e.to_mesh_clear(); return V,T
def light(name,P,F,goal):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in P],[],[tuple(f) for f in F]); me.update(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); n=sum(len(f)-2 for f in F)
    if goal<n: m=o.modifiers.new('d','DECIMATE'); m.ratio=goal/n; m.use_collapse_triangulate=True
    V,T=tris(o); bpy.data.objects.remove(o); return V,T
def normals(P,F):
    N=np.zeros_like(P); 
    for f in F: N[list(f)]+=np.cross(P[f[2]]-P[f[0]],P[f[-1]]-P[f[1]])
    return N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None]
def ao(V,N,bv,k=48,far=5.):
    r=np.random.default_rng(1); D=r.standard_normal((k,3)); D/=np.linalg.norm(D,axis=1)[:,None]; out=np.zeros(len(V))
    for i,(v,n) in enumerate(zip(V,N)):
        h=w=0; o=Vector(v+n*.12)
        for d in D:
            c=float(d@n); 
            if c<0: d=-d; c=-c
            q=c*(1.+.35*max(d[1],-.6)); w+=q; hit=bv.ray_cast(o,Vector(d),far)[3]
            if hit is None: h+=q
            else: h+=q*min(1,hit/far)**1.5*.8
        out[i]=h/w
    return out
SHARE=dict(skin=.20,hair=.06,shoe=.05,kameez=.36,shalwar=.20,vest=.14,cap=.12)
def pack(name,goal):
    p=pickle.load(open(I+name+'.pkl','rb')); parts=p['parts']; lo=min(q[1][:,1].min() for q in parts); A=np.concatenate([q[1] for q in parts]); off=0; FF=[]
    for q in parts: FF+=[[i+off for i in f] for f in q[2]]; off+=len(q[1])
    bv=BVHTree.FromPolygons([Vector(v) for v in A],FF); VV=[];NN=[];WW=[];PP=[];TT=[];o=0; tot=sum(SHARE[q[0]] for q in parts)
    for n,Q,F,w in parts:
        V,T=light(n,Q,F,int(goal*SHARE[n]/tot)); N0=normals(Q,F); d,ix=cKDTree(Q).query(V,k=3); N=(N0[ix]/(d[...,None]+.02)).sum(1); N/=np.linalg.norm(N,axis=1)[:,None]; g=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); 
        flip=(g*N[T].mean(1)).sum(1)<0; T[flip]=T[flip][:,::-1]; w=np.asarray(w)[ix[:,0]]; VV.append(V);NN.append(N);WW.append(w);PP.append(np.full(len(V),PART.index(n)));TT.append(T+o);o+=len(V)
    V,N,w,P,T=map(np.concatenate,(VV,NN,WW,PP,TT)); a=ao(V,N,bv,40 if goal>3000 else 24)
    si=np.argsort(-w,1)[:,:4]; sw=np.take_along_axis(w,si,1); sw/=np.maximum(sw.sum(1,keepdims=True),1e-9); sb=np.round(sw*255).astype(int); sb[:,0]+=255-sb.sum(1)
    # game space: metres, feet at 0, facing -z; x to the right
    g=lambda X:np.stack([-X[:,0]/10,(X[:,1]-lo)/10,-X[:,2]/10],1); G=g(V); GN=np.stack([-N[:,0],N[:,1],-N[:,2]],1); J=p['J']; M=p['M']; JB=np.array([(M[i]@np.append(J[i],1))[:3] for i in range(len(J))]); tip=[]
    for s in 'RL':   # where the string is held: in front of the palm
        b=BONES.index('hand'+s); q=V[(w[:,b]>.9)]; tip.append(q.mean(0))
    JB=g(JB); tip=g(np.array(tip)); q=np.clip(np.round(G*8000),-32767,32767).astype('<i2'); buf=q.tobytes()
    if len(buf)%4: buf+=b'\0'*(4-len(buf)%4)
    n8=np.clip(np.round(np.concatenate([GN,np.zeros((len(GN),1))],1)*127),-127,127).astype('i1'); m8=np.stack([P,np.clip(a*255,0,255)],1).astype('u1'); m8=np.concatenate([m8,np.zeros_like(m8)],1); ix=T.astype('<u2').tobytes(); ix+=b'\0'*((4-len(ix)%4)%4)
    return buf+n8.tobytes()+si.astype('u1').tobytes()+sb.astype('u1').tobytes()+m8.tobytes()+ix,dict(n=name,v=len(V),t=len(T),j=np.round(JB,4).tolist(),hand=np.round(tip,4).tolist(),top=round(float(G[:,1].max()),3))
if __name__=='__main__':
    reset(); info=[]; data=b''; want=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else None
    for n,g in [(x,y) for x in('munda','topi','baba','saada','baji','larki','bacha') for y in(7600,1500)]+[(x,2600) for x in('s_cheer','s_cheer2','s_point','s_stand','s_hold','s_baji','s_baji2','s_bacha','s_bacha2')]:
        if not os.path.exists(I+n+'.pkl') or (want and n not in want): continue
        t=time.time(); b,i=pack(n,g); i['o']=len(data); i['lod']=0 if g>3000 or n[0]=='s' else 1; data+=b; info.append(i); print('PACK',n,g,i['v'],i['t'],len(b),round(time.time()-t,1),flush=True)
    open(O+'people.bin','wb').write(data); json.dump(dict(bones=BONES,par=hum.PAR,part=PART,m=info),open(O+'people.json','w'),separators=(',',':')); print('TOTAL',len(data))
