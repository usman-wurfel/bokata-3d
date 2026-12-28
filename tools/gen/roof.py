# our own roof: real light baked into two pictures + one small mesh.   roof.py -- <light> <size> <samples> <out>
import sys; sys.path.insert(0,'/home/claude/asli/gen'); from bl import *; import city, struct, os
from lights import light
a=sys.argv[sys.argv.index('--')+1:]; LIGHT,SZ_,SPP,OUT=a[0],int(a[1]),int(a[2]),a[3]; os.makedirs(OUT,exist_ok=True); s=reset(); ms=mats(); LT=light(LIGHT,ms)
if LIGHT=='night':   # our own roof is lit for the feast: warm bulbs along the paper flags
    b=ms[GL].node_tree.nodes['Principled BSDF']; [ms[GL].node_tree.links.remove(l) for l in list(b.inputs['Emission Strength'].links)]; b.inputs['Emission Strength'].default_value=0
    x0,y0,x1,y1=city.OWN
    for x in (x0+.55,x1-.55):
        for p,q in ((y1-.6,0.),(0.,y0+1.)):
            for i in range(4): t=(i+.5)/4; d=bpy.data.lights.new('b','POINT'); d.energy=34; d.color=(1,.60,.27); d.shadow_soft_size=.10; o=bpy.data.objects.new('b',d); o.location=(x,p+(q-p)*t,3.62-.55*4*t*(1-t)-.22); s.collection.objects.link(o)
    for x in(-5.6,0.,5.6): d=bpy.data.lights.new('b','POINT'); d.energy=48; d.color=(1,.62,.30); d.shadow_soft_size=.10; o=bpy.data.objects.new('b',d); o.location=(x,y1-.3,2.3); s.collection.objects.link(o)
N=city.near(); s.render.bake.margin=3; s.render.bake.use_clear=False
fl=MB(); ow=MB(); O=N['own']; i0=0
# first face is the floor: it gets a picture of its own
def take(src,dst,k): 
    L=np.cumsum([0]+[len(f) for f in src.F])
    for j in k: f=src.F[j]; dst.poly([src.V[i] for i in f],src.M[j],[(u*SZ[src.M[j]],v*SZ[src.M[j]]) for u,v in src.U[L[j]:L[j+1]]],src.C[j])
take(O,fl,[0]); take(O,ow,range(1,len(O.F))); n0=len(ow.F); take(N['sway'],ow,range(len(N['sway'].F)))
# thin things (cloth, paper, leaves, petals) are drawn as two faces back to back, which would shade each other: keep one, light it from both sides
SW=[]; SO=[]; seen={}; one=MB(); LP=np.cumsum([0]+[len(f) for f in ow.F])
for j,f in enumerate(ow.F):
    k=tuple(sorted(tuple(round(float(c),4) for c in ow.V[i]) for i in f))
    if k in seen: SO[seen[k]]=1; continue
    seen[k]=len(one.F); one.poly([ow.V[i] for i in f],ow.M[j],[(ow.U[q][0]*SZ[ow.M[j]],ow.U[q][1]*SZ[ow.M[j]]) for q in range(LP[j],LP[j+1])],ow.C[j]); SW.append(int(j>=n0)); SO.append(0)
of=mesh('floor',fl,ms); oo=mesh('own',one,ms); mesh('hid',N['hid'],ms); mesh('mid',N['mid'],ms); mesh('tow',N['tow'],ms)
u=of.data.uv_layers.new(name='B'); x0,y0,x1,y1=city.OWN
for l in of.data.loops: v=of.data.vertices[l.vertex_index].co; u.data[l.index].uv=((v.x-x0)/(x1-x0),(v.y-y0)/(y1-y0))
bpy.context.view_layer.objects.active=oo; oo.select_set(True); u=oo.data.uv_layers.new(name='B'); oo.data.uv_layers.active=u; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.lightmap_pack(PREF_CONTEXT='ALL_FACES',PREF_PACK_IN_ONE=True,PREF_NEW_UVLAYER=False,PREF_BOX_DIV=24,PREF_MARGIN_DIV=.12); bpy.ops.object.mode_set(mode='OBJECT')
assert len(oo.data.polygons)==len(one.F),(len(oo.data.polygons),len(one.F))
BU=np.zeros(len(oo.data.loops)*2,np.float32); oo.data.uv_layers['B'].data.foreach_get('uv',BU); BU=BU.reshape(-1,2); LQ=np.cumsum([0]+[len(f) for f in one.F]); bpy.data.objects.remove(oo)
def part(name,want,flip=0):   # one kind of face, in its own place on the shared picture
    m=MB(); B=[]; W=[]
    for j,f in enumerate(one.F):
        if SO[j]!=want: continue
        q=list(range(LQ[j],LQ[j+1])); f=list(f)
        if flip: q=q[::-1]; f=f[::-1]
        m.poly([one.V[i] for i in f],one.M[j],[(one.U[i][0]*SZ[one.M[j]],one.U[i][1]*SZ[one.M[j]]) for i in q],one.C[j]); B+=[BU[i] for i in q]; W.append(SW[j])
    o=mesh(name,m,ms); u=o.data.uv_layers.new(name='B'); u.data.foreach_set('uv',np.array(B,np.float32).ravel()); return o,W
oh,WH=part('hard',0); os_,WS=part('soft',1); print('FACES',len(WH),len(WS),flush=True)
def bake(o,size,name):
    for q in bpy.context.selected_objects: q.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active=o; o.data.uv_layers.active=o.data.uv_layers['B']; R={}
    for kind,f,spp in(('light',{'DIRECT','INDIRECT'},SPP),('col',{'COLOR'},4)):
        full=size; size=full//2 if kind=='light' and name=='floor' else full
        im=bpy.data.images.new(name+kind,size,size,float_buffer=True,alpha=True); im.generated_color=(0,0,0,0)
        for m in o.data.materials: nt=m.node_tree; t=nt.nodes.get('BK') or nt.nodes.new('ShaderNodeTexImage'); t.name='BK'; t.image=im; nt.nodes.active=t
        s.cycles.samples=spp; s.cycles.use_denoising=False; t=time.time(); bpy.ops.object.bake(type='DIFFUSE',pass_filter=f); p=np.zeros(size*size*4,np.float32); im.pixels.foreach_get(p); R[kind]=p.reshape(size,size,4); size=full; print('BAKE',name,kind,round(time.time()-t),'s',flush=True)
    return R
import cv2
def finish(R,name,soft):
    if R['light'].shape!=R['col'].shape: R['light']=cv2.resize(R['light'],R['col'].shape[:2],interpolation=cv2.INTER_CUBIC)
    L=R['light'][...,:3]; A=R['col'][...,:3]; m=(R['light'][...,3]>0).astype(np.float32); g=np.log1p(np.clip(L,0,60)); g=cv2.bilateralFilter(g,0,.16,soft) if soft else g
    img=np.expm1(g)*A
    if m.min()==0:   # spill colour into the gaps so that small sizes stay clean
        k=m[...,None]; b=img*k; w=k.copy()
        for r in(3,9,27): bb=cv2.blur(b,(r,r)); ww=cv2.blur(w,(r,r)); ww=ww[...,None] if ww.ndim==2 else ww; img=np.where(k>0,img,np.where(ww>1e-4,bb/np.maximum(ww,1e-4),img)); k=np.maximum(k,(ww>1e-4)*1.)
    S=img.shape[0]; im=bpy.data.images.new('f'+name,S,S,float_buffer=True); im.pixels.foreach_set(np.concatenate([img,np.ones((S,S,1),np.float32)],-1).astype(np.float32).ravel()); s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=LT['ex']; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGB'; im.save_render(f'{OUT}/{name}_{LIGHT}.png',scene=s)
finish(bake(of,SZ_,'floor'),'floor',2.5)
A=bake(oh,SZ_,'own'); F=bake(os_,SZ_,'front'); os_.hide_render=True; ob,_=part('back',1,1); K=bake(ob,SZ_,'back'); bpy.data.objects.remove(ob); os_.hide_render=False
on=(F['light'][...,3:]>0); l1,l2=F['light'][...,:3],np.where(K['light'][...,3:]>0,K['light'][...,:3],F['light'][...,:3]); lt=.72*np.maximum(l1,l2)+.28*np.minimum(l1,l2)
R={k:np.where(on,F[k],A[k]) for k in A}; R['light'][...,:3]=np.where(on,lt,R['light'][...,:3]); finish(R,'own',0 if SPP>90 else 1.2)
# mesh for the game: x right, y up, z towards us; w = how much the wind moves a corner
def dump(o,W):
    me=o.data; me.calc_loop_triangles(); uv=me.uv_layers['B'].data; V=[]; I=[]; ix={}; 
    base={}
    for t in me.loop_triangles:
        for l,v in zip(t.loops,t.vertices):
            c=me.vertices[v].co; q=uv[l].uv; w=0
            if W and W[t.polygon_index]:
                p=me.polygons[t.polygon_index]; zs=[me.vertices[i].co.z for i in p.vertices]; zz=c.z; w=(max(0,min(1,(1.95-zz)/1.25))*.9 if c.x<-7.5 and .8<c.y<7.7 and zz<2.1 else max(0,min(1,(3.62-zz)/.9)) if zz>2.55 else max(0,min(1,(zz-.38)/.75))*.55)
            k=(round(c.x,4),round(c.y,4),round(c.z,4),round(q[0],5),round(q[1],5),w)
            if k not in ix: ix[k]=len(V); V.append(k)
            I.append(ix[k])
    return np.array(V,np.float32),np.array(I,np.uint32)
if LIGHT=='day':
    f=open(OUT+'/roof.bin','wb')
    for q in(((of,None),),((oh,WH),(os_,WS))):
        P=[]; I=[]; n=0
        for o,W in q: V,J=dump(o,W); P.append(np.stack([V[:,0],V[:,2],-V[:,1],V[:,3],V[:,4],V[:,5]],1).astype(np.float32)); I.append(J+n); n+=len(V)
        P=np.concatenate(P); I=np.concatenate(I).astype(np.uint32); f.write(struct.pack('<II',len(P),len(I))); f.write(P.tobytes()); f.write(I.tobytes()); print('MESH',len(P),len(I)//3)
    f.close()
