# Paper tassels (phumman), path traced once in white; the game tints them
import bpy,sys,math,random
from mathutils import Vector,Quaternion
def scene(res,spp):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.render.film_transparent=True; s.render.resolution_x=s.render.resolution_y=res; s.view_settings.view_transform='Standard'; s.cycles.max_bounces=10; s.cycles.transparent_max_bounces=16
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.78,.86,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    for d,e,a in(((-.36,-.62,.66),2.6,6),((.42,.74,.50),2.2,8)):
        l=bpy.data.lights.new('l','SUN'); l.energy=e; l.angle=math.radians(a); o=bpy.data.objects.new('l',l); o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector(d).to_track_quat('Z','Y'); s.collection.objects.link(o)
    return s
def mat(col,tr=.42):
    m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); o=n.nodes.new('ShaderNodeOutputMaterial'); a=n.nodes.new('ShaderNodeBsdfDiffuse'); b=n.nodes.new('ShaderNodeBsdfTranslucent'); x=n.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value=tr
    for q in(a,b): q.inputs[0].default_value=(*col,1); n.links.new(q.outputs[0],x.inputs[1 if q is a else 2])
    n.links.new(x.outputs[0],o.inputs[0]); return m
def strands(R,n,L,spread,width,wave,m,z0=0.):
    V,F=[],[]
    for k in range(n):
        a=R.random()*math.tau; r=math.sqrt(R.random()); l=L*(R.uniform(.78,1.0)-.10*r*r); out=Vector((math.cos(a),math.sin(a)*.8,0)); sp=spread*r*R.uniform(.75,1.15); ph,ph2=R.random()*6.3,R.random()*6.3; tw=R.uniform(0,math.pi); N=22; base=len(V)
        for i in range(N+1):
            t=i/N; e=max(0,(t-.13)/.87)**.72; p=out*(.0075+.004*math.sin(min(1,t/.13)*math.pi)*.0+sp*e*(1.06-.10*t))+Vector((math.sin(t*5+ph)*wave*t,math.sin(t*4+ph2)*wave*t,z0-l*t))
            d=Vector((math.cos(tw+t*1.4*math.sin(ph)),math.sin(tw+t*1.4*math.sin(ph)),.0))*width*(.55+.45*min(1,t*5))/2; V+=[p-d,p+d]
            if i<N: q=base+i*2; F.append((q,q+1,q+3,q+2))
    me=bpy.data.meshes.new('s'); me.from_pydata([tuple(v) for v in V],[],F); me.materials.append(m); o=bpy.data.objects.new('s',me); bpy.context.scene.collection.objects.link(o)
def make(out,seed,n,L,spread,width,wave,view):
    s=scene(640,160); R=random.Random(seed); W=mat((.86,.86,.86)); strands(R,n,L,spread,width,wave,W)
    # the knot: thread wound a few times
    for i in range(7):
        bpy.ops.mesh.primitive_torus_add(major_radius=.0098-.0006*abs(i-3)*.5,minor_radius=.0019,location=(0,0,-.0065-.0031*i),major_segments=40,minor_segments=10); bpy.context.object.data.materials.append(mat((.74,.74,.74),.1))
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=view; o=bpy.data.objects.new('c',c); o.location=(0,-3,-view/2+.012); o.rotation_euler=(math.pi/2,0,0); s.collection.objects.link(o); s.camera=o; s.render.filepath=out; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='16'; bpy.ops.render.render(write_still=True)
make('maps/t_small.png',4,190,.130,.034,.0031,.0055,.19)
make('maps/t_big.png',9,330,.150,.052,.0031,.0065,.21)
