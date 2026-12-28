# the city as seen from our roof, painted once in three depths: towers, middle, far.   layers.py -- <light> <far> <width> <samples> <out>
import sys, os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'; sys.path.insert(0,'/home/claude/asli/gen'); from bl import *; import city, random, pickle, glob
from city import *
a=sys.argv[sys.argv.index('--')+1:]; LIGHT,FAR,WID,SPP,OUT=a[0],a[1],int(a[2]),int(a[3]),a[4]; only=a[5].split(',') if len(a)>5 else ['tow','mid','far']; os.makedirs(OUT,exist_ok=True); R=random.Random(11); s=reset(); s.cycles.samples=SPP; ms=mats(); C=s.collection
from lights import light; LT=light(LIGHT,ms)
SP=dict(khet=(.94,(.30,.34,.10)),barf=(.55,(.42,.40,.36)),sahil=(0,(.62,.54,.42),1)).get(FAR,(0,(.5,.47,.42))); N=city.near(5,*SP); G={k:mesh(k,N[k],ms) for k in('tow','mid','hid','own','sway')}; groups=dict(tow=[G['tow']],mid=[G['mid']],far=[],none=[G['hid'],G['own'],G['sway']])
if FAR=='khet' and 'mid' in only:   # mustard close by
    g8=MB(); n8=26.
    for i in range(-10,11):
        for j in range(-10,11):
            x,y=i*n8+4,j*n8+7; r=math.hypot(x,y)
            if r<44 or r>232: continue
            t=R.random(); k=R.uniform(.85,1.1); c=(.74*k,.60*k,.035) if t<.66 else (.14*k,.27*k,.05) if t<.9 else (.33*k,.25*k,.16); g8.quad((x+.8,y+.8,-13.05),(x+n8-.8,y+.8,-13.05),(x+n8-.8,y+n8-.8,-13.05),(x+.8,y+n8-.8,-13.05),PN,c)
            if t<.66:
                for _ in range(90): p,q=x+R.uniform(1,n8-1),y+R.uniform(1,n8-1); w=R.uniform(.4,1.); g8.quad((p-w,q,-13.05),(p+w,q,-13.05),(p+w,q+.2,-12.),(p-w,q+.2,-12.),PN,(c[0]*1.1,c[1]*1.08,.04))
    groups['mid'].append(mesh('khet8',g8,ms))
# people
PC=[(.80,.78,.72),(.08,.25,.45),(.72,.10,.16),(.88,.62,.08),(.10,.36,.22),(.55,.62,.68),(.40,.16,.36),(.90,.88,.84),(.86,.38,.06),(.62,.45,.30)]
def crowd():
    out=[]
    for f in sorted(glob.glob('/home/claude/asli/out/people/*.pkl')):
        p=pickle.load(open(f,'rb')); lo=min(q[1][:,1].min() for q in p['parts']); fly=not os.path.basename(f).startswith('s_')
        for v in range(3):
            c=dict(skin=(.40,.23,.14),hair=(.02,.016,.014),shoe=(.12,.07,.04),kameez=R.choice(PC),vest=R.choice([(.05,.10,.09),(.14,.09,.06),(.03,.03,.05)]),cap=R.choice([(.85,.83,.78),(.88,.62,.08),(.80,.12,.20),(.86,.38,.06)])); c['shalwar']=c['kameez'] if R.random()<.6 else (.82,.80,.75); m=MB(); ob=[]
            for n,Q,F,_ in p['parts']:
                o=len(m.V); m.V+=[(-q[0]/10,q[2]/10,(q[1]-lo)/10) for q in Q]
                for t in F: m.F.append(tuple(o+i for i in t[::-1])); m.U+=[(0,0)]*len(t); m.M.append(PN); m.C.append(c[n])
            b=mesh('person',m,ms); b.data.polygons.foreach_set('use_smooth',[True]*len(b.data.polygons)); d=b.modifiers.new('d','DECIMATE'); d.ratio=.16; C.objects.unlink(b); cl=bpy.data.collections.new('p'); cl.objects.link(b); out.append((cl,fly))
    return out
P=crowd(); print(len(P),'kinds of people')
def stand(cl,x,y,z,rot,sc,g):
    e=bpy.data.objects.new('i',None); e.instance_type='COLLECTION'; e.instance_collection=cl; e.location=(x,y,z); e.rotation_euler=(0,0,rot); e.scale=(sc,)*3; C.objects.link(e); groups[g].append(e); return e
if P:
    sp=[p for p in P if not p[1]] or P
    for b in N['L']:
        x0,y0,x1,y1,z,riv=b; r=math.hypot((x0+x1)/2,(y0+y1)/2); face=math.atan2((x0+x1)/2,(y0+y1)/2)
        n=R.choice((3,4,5)) if riv else R.choice((0,0,1,2,3)) if r<70 else R.choice((0,0,0,1,2))
        for i in range(n):
            u,v=R.uniform(.12,.88),R.uniform(.12,.88)
            if riv: t=(i+.5)/n; u=t; 
            x,y=x0+(x1-x0)*u,y0+(y1-y0)*v
            if riv:   # leave the middle of the front edge for the flier
                k=(-1.)**i*(1.5+.8*i); cx,cy=(x0+x1)/2,(y0+y1)/2; q=math.hypot(cx,cy); x,y=cx-cx/q*2.2+cy/q*k*.75,cy-cy/q*2.2-cx/q*k*.75
            stand(R.choice(sp)[0],x,y,z,-face+math.pi+R.uniform(-.9,.9),R.uniform(.94,1.08),'tow' if riv else 'mid')
def inst(col,x,y,z,r,sc=1.): return stand(col,x,y,z,r,sc,'far')
def proto(m): o=mesh('t',m,ms); C.objects.unlink(o); c=bpy.data.collections.new('t'); c.objects.link(o); return c
if 'far' in only and FAR!='none':
    MB.lite=True; H=[]
    for i in range(26):
        m=MB(); h=MB(); w,d=R.uniform(7,12),R.uniform(7,12); building(m,h,-w/2,-d/2,w/2,d/2,-13,0,R,allv=True); H.append((proto(m),max(w,d)))
    MB.lite=False; TR=[proto(tree(R,R.uniform(8,12))) for _ in range(4)]; PO=[proto(poplar(R,R.uniform(12,17))) for _ in range(3)] if FAR=='barf' else TR; MJ=[proto(masjid(R)) for _ in range(4)]; big=MB(); land=MB(); keep=[]; gz=-13; tr=.055; dens=1.; rmax=640; open_=lambda x,y,r:False; clean=0
    if FAR=='lahore': badshahi(big,78,345,-13,1.,-.20); keep=[(78,268,118),(-165,350,44)]; minarpak(big,-165,350,-13,72)
    if FAR=='multan': rukn(big,64,205,-9); rukn(big,-190,420,-9); keep=[(64,205,30),(-190,420,30)]; tr=.09
    if FAR=='pindi': faisal(big,-70,430,-4); keep=[(-70,430,92)]; terrain(land,'green',3,760,4200,600,-16,nr=80); tr=.42; clean=1
    if FAR=='sahil':
        tr=.03; clean=1; open_=lambda x,y,r:y>30 and abs(math.degrees(math.atan2(x,y)))<54
        for i in range(9): q=math.radians(R.uniform(56,84)*(1 if i<6 else -1)); d=R.uniform(230,420); tower(big,math.sin(q)*d,math.cos(q)*d,-13,R.uniform(15,24),R.uniform(14,20),R.uniform(38,92),R.choice(((.86,.86,.84),(.72,.78,.82),(.90,.84,.74))))
        m=bpy.data.materials.new('sea'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.012,.075,.095,1); b.inputs['Roughness'].default_value=.16; tn=nt.nodes.new('ShaderNodeTexNoise'); tn.inputs['Scale'].default_value=.16; tn.inputs['Detail'].default_value=7; g_=nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(g_.outputs['Position'],tn.inputs['Vector']); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=1.6; nt.links.new(tn.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal'])
        se=obj_=mesh('sea',(lambda m:(m.poly([(math.sin(math.radians(q))*d,math.cos(math.radians(q))*d,-12.2) for q,d in((-54,118),(-20,96),(20,96),(54,118),(54,7000),(20,7000),(-20,7000),(-54,7000))],PN,[(0,0)]*8),m)[1])(MB()),[m]*8); groups['far'].append(se)
        for q,d,k in((-14,1500,1.),(9,2300,1.4),(24,1200,.7)): x,y=math.sin(math.radians(q))*d,math.cos(math.radians(q))*d; big.box(x-34*k,y-6,-12,x+34*k,y+6,-5,PN,(.20,.07,.06)); big.box(x-26*k,y-5,-5,x+14*k,y+5,1.5*k,PN,(.55,.32,.14)); big.box(x+20*k,y-5,-5,x+31*k,y+5,9*k,PN,(.9,.9,.88))
    if FAR=='khet':
        dens=.10; tr=.11; rmax=760; gz=-13; g9=MB(); n9=26.
        for i in range(-34,35):
            for j in range(-34,35):
                x,y=i*n9,j*n9; r=math.hypot(x,y)
                if r<78 or r>860: continue
                t=R.random(); k=R.uniform(.85,1.1); c=(.74*k,.60*k,.035) if t<.62 else (.14*k,.27*k,.05) if t<.88 else (.33*k,.25*k,.16); g9.quad((x+.8,y+.8,-13.1),(x+n9-.8,y+.8,-13.1),(x+n9-.8,y+n9-.8,-13.1),(x+.8,y+n9-.8,-13.1),PN,c)
                if t<.62:   # tufts so that the field has height
                    for _ in range(26): p,q=x+R.uniform(1,n9-1),y+R.uniform(1,n9-1); w=R.uniform(.5,1.2); g9.quad((p-w,q,-13.1),(p+w,q,-13.1),(p+w,q+.2,-12.2),(p-w,q+.2,-12.2),PN,(c[0]*1.1,c[1]*1.08,.04))
        groups['far'].append(mesh('khet',g9,ms))
    if FAR=='pahar': terrain(land,'dry',8,1300,6200,1000,-20,sc=950.,nr=80); tr=.04
    if FAR=='barf': terrain(land,'snow',12,2300,13000,3300,-120,sc=2300.,nr=80); dens=.22; tr=.42
    if big.F: groups['far'].append(mesh('big',big,ms))
    if land.F: o=mesh('land',land,ms); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); o.visible_shadow=False; groups['far'].append(o)
    n=0
    for i in range(-68,69):
        for j in range(-68,69):
            x,y=i*11.4+R.uniform(-1.4,1.4)+j*1.2,j*11.4+R.uniform(-1.4,1.4)-i*1.2; r=math.hypot(x,y)
            if r<88 or r>rmax or open_(x,y,r) or any(math.hypot(x-a,y-b)<c for a,b,c in keep): continue
            if r>330 and R.random()<.25: continue
            t=R.random()
            if t<tr: inst(R.choice(PO if FAR=='barf' and R.random()<.7 else TR),x,y,-13.5+R.uniform(-1,2.5)-(0 if FAR not in('khet','barf') else 1),R.uniform(0,6),R.uniform(.9,1.35)); continue
            if R.random()>dens: continue
            if R.random()<.011: inst(R.choice(MJ),x,y,-13+R.uniform(1,4),R.choice((0,1.57,3.14,4.71))+R.uniform(-.3,.3),R.uniform(.9,1.2)); continue
            z=R.uniform(-6.5,.4)+(R.uniform(2,9) if R.random()<.06+.06*(r>250) else 0)-(1.5 if r<130 else 0)-(4.5 if FAR in('khet','barf') else 0); inst(R.choice(H)[0],x,y,z,R.choice((0,1.5708,3.1416,4.7124))+.105,R.uniform(.88,1.1)); n+=1
    print(n,'far houses')
g=mesh('ground',(lambda m:(m.quad((-2500,-2500,-14.2),(2500,-2500,-14.2),(2500,2500 if FAR!='sahil' else 122,-14.2),(-2500,2500 if FAR!='sahil' else 122,-14.2),PN,dict(khet=(.16,.24,.06),barf=(.30,.27,.20),pindi=(.12,.15,.07)).get(FAR,(.24,.21,.18))),m)[1])(MB()),ms); groups['far'].append(g)
# ring camera at the flier's place, eye 3.2 m above our floor
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); C.objects.link(co); s.camera=co; co.location=(0,0,3.2); co.rotation_euler=(math.pi/2,0,0); c.type='PANO'; c.panorama_type='EQUIRECTANGULAR'; c.longitude_min=-math.pi; c.longitude_max=math.pi; c.clip_end=5000
BAND=dict(tow=(-9,17),mid=(-8,9),far=(-5,18)); s.render.film_transparent=True; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=LT['ex']; vl=s.view_layers[0]; vl.use_pass_z=True
s.use_nodes=True; nt=s.node_tree; rl=nt.nodes.new('CompositorNodeRLayers'); fo=nt.nodes.new('CompositorNodeOutputFile'); fo.base_path=OUT; fo.format.file_format='OPEN_EXR'; fo.format.color_mode='RGB'; fo.format.color_depth='16'; nt.links.new(rl.outputs['Depth'],fo.inputs[0])
for k in only:
    for g_,l in groups.items():
        for o in l: o.visible_camera=(g_==k)
    for cl,_ in P: pass
    lo,hi=BAND[k]; c.latitude_min=math.radians(lo); c.latitude_max=math.radians(hi); s.render.resolution_x=WID; s.render.resolution_y=int(round(WID*(hi-lo)/360)); fo.file_slots[0].path=k+'_z_'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.filepath=f'{OUT}/{k}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('LAYER',k,s.render.resolution_x,s.render.resolution_y,round(time.time()-t),'s',flush=True)
