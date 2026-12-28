# the street below: children waiting for a falling kite, two pictures to flip between.   gali.py -- <width> <samples> <out>
import sys; sys.path.insert(0,'/home/claude/asli/gen'); from bl import *; import city, random, pickle, glob, os
from city import *
from lights import light
a=sys.argv[sys.argv.index('--')+1:]; WID,SPP,OUT=int(a[0]),int(a[1]),a[2]; os.makedirs(OUT,exist_ok=True); s=reset(); s.cycles.samples=SPP; ms=mats(); LT=light('day',ms); R=random.Random(21); C=s.collection
m=MB(); h=MB(); y=-6.
for sd in(-1,1):
    y=-7.+(sd>0)*2.5
    while y<62: d=R.uniform(4.5,8); x0,x1=(3.3,11) if sd>0 else (-11,-3.3); building(m,h,x0,y,x1,y+d,0,R.choice((6.7,10.05,7.4,10.05)),R,allv=True); y+=d+.02
m.poly(((-12,-9,0),(12,-9,0),(12,70,0),(-12,70,0)),CO,((-12,-9),(12,-9),(12,70),(-12,70)),(.74,.70,.64)); m.box(-12,62,0,12,70,11,PL,(.9,.8,.62))
for i in range(9):   # wires and flags from wall to wall
    q=5+i*5.2; z=R.uniform(4.6,6.6); m.rod((-2.7,q,z),(2.7,q+R.uniform(-1,1),z+R.uniform(-.4,.5)),.012,PN,(.06,.06,.06),4)
bunting(m,(-2.7,9,5.6),(2.7,10,5.8),.35,R,16); bunting(m,(-2.7,17,6.2),(2.7,16,6.4),.35,R,16)
mesh('gali',m,ms)
if h.F: mesh('gh',h,ms)
def kid(f,col,x,y,face,sc,stick=0):
    p=pickle.load(open(f'/home/claude/asli/out/people/{f}.pkl','rb')); lo=min(q[1][:,1].min() for q in p['parts']); b=MB()
    for n,Q,F,_ in p['parts']:
        o=len(b.V); b.V+=[(-q[0]/10,q[2]/10,(q[1]-lo)/10) for q in Q]
        for t in F: b.F.append(tuple(o+i for i in t[::-1])); b.U+=[(0,0)]*len(t); b.M.append(PN); b.C.append(col[n])
    if stick:
        t=(-.62,.05,1.85); e=(-1.25,.35,4.3); b.rod((-.5,0,1.2),e,.018,WO,(.55,.38,.22),5)
        for k in range(12): u=R.uniform(0,6.28); b.rod(e,(e[0]+math.cos(u)*R.uniform(.15,.4),e[1]+math.sin(u)*R.uniform(.1,.3),e[2]+R.uniform(-.1,.42)),.006,WO,(.40,.28,.16),3)
    o=mesh(f,b,ms); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); o.location=(x,y,0); o.rotation_euler=(0,0,face); o.scale=(sc,)*3; return o
K=lambda k,s,c='#fff',cap=(.86,.84,.78):dict(skin=(.42,.25,.15),hair=(.02,.016,.014),shoe=(.12,.07,.04),kameez=k,shalwar=s,vest=(.05,.10,.09),cap=cap)
P=[kid('s_bacha',K((.86,.55,.06),(.85,.82,.76)),-1.05,5.0,math.pi+.35,.74,1),kid('s_bacha2',K((.10,.38,.56),(.82,.80,.75),cap=(.88,.86,.8)),.15,4.6,math.pi-.1,.70),kid('s_bacha',K((.72,.08,.18),(.86,.83,.78)),1.25,5.5,math.pi-.45,.78),kid('s_cheer',K((.82,.80,.74),(.80,.78,.72)),2.0,8.4,math.pi-.5,1.0)]
cam((.1,1.05,.95),0,math.radians(15),60,WID,int(WID*.6)); s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=LT['ex']+2.1; s.render.image_settings.file_format='PNG'; s.render.film_transparent=False
for f,H in enumerate(((.0,.28,.04,.0),(.24,.0,.26,.12))):
    for o,z in zip(P,H): o.location.z=z
    s.render.filepath=f'{OUT}/gali{f}.png'; bpy.ops.render.render(write_still=True)
