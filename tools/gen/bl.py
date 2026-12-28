import bpy, sys, math, time, numpy as np
sys.path.insert(0,'/home/claude/asli/gen')
from geo import *
T='/home/claude/asli/tex/'; EP='/opt/npmx/aframe-enviropacks/package/asset/'
def reset(engine='CYCLES'):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.render.use_persistent_data=True; s.cycles.max_bounces=5; s.cycles.diffuse_bounces=3; s.cycles.glossy_bounces=1; s.cycles.transparent_max_bounces=6; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False; return s
def mats():
    out=[]
    for i,n in enumerate(MATS):
        m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=.92 if n!='glass' else .12; b.inputs['Specular IOR Level'].default_value=.18 if n!='glass' else .6
        vc=N.new('ShaderNodeVertexColor'); vc.layer_name='Col'; src=vc.outputs[0]
        if n not in('plain','glass'):
            t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(T+n+'.jpg',check_existing=True); uv=N.new('ShaderNodeUVMap'); uv.uv_map='UV'; L.new(uv.outputs[0],t.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; L.new(t.outputs[0],mx.inputs[6]); L.new(src,mx.inputs[7]); src=mx.outputs[2]
        if n!='glass':   # rain streaks and dust
            g=N.new('ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.1,1.1,.10); L.new(g.outputs['Position'],mp.inputs[0]); ns=N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=1.; ns.inputs['Detail'].default_value=6; L.new(mp.outputs[0],ns.inputs['Vector']); r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=.50; r.inputs[2].default_value=.78; r.inputs[3].default_value=0; r.inputs[4].default_value=.55 if n in('plaster','concrete') else .30; L.new(ns.outputs[0],r.inputs[0]); dm=N.new('ShaderNodeMix'); dm.data_type='RGBA'; dm.blend_type='MULTIPLY'; L.new(r.outputs[0],dm.inputs[0]); L.new(src,dm.inputs[6]); dm.inputs[7].default_value=(.36,.29,.22,1); src=dm.outputs[2]
        L.new(src,b.inputs['Base Color']); out.append(m)
    return out
def mesh(name,mb,ms):
    me=bpy.data.meshes.new(name); V=np.array(mb.V,np.float32); ln=np.array([len(f) for f in mb.F],np.int32); nl=int(ln.sum()); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(nl); me.loops.foreach_set('vertex_index',np.concatenate([np.array(f,np.int32) for f in mb.F])); me.polygons.add(len(ln)); st=np.zeros(len(ln),np.int32); st[1:]=np.cumsum(ln)[:-1]; me.polygons.foreach_set('loop_start',st); me.polygons.foreach_set('loop_total',ln); me.polygons.foreach_set('material_index',np.array(mb.M,np.int32))
    uv=me.uv_layers.new(name='UV'); uv.data.foreach_set('uv',np.array(mb.U,np.float32).ravel()); c=me.color_attributes.new('Col','FLOAT_COLOR','CORNER'); C=np.ones((nl,4),np.float32); C[:,:3]=np.repeat(np.array(mb.C,np.float32),ln,0); c.data.foreach_set('color',C.ravel())
    for m in ms: me.materials.append(m)
    me.update(calc_edges=True); me.validate(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def world(hdr,rot,strength=1.,back=None,bs=1.):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; nt=w.node_tree; N=nt.nodes; L=nt.links; bg=N['Background']; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,rot); L.new(tc.outputs['Generated'],mp.inputs[0]); e=N.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(hdr); L.new(mp.outputs[0],e.inputs[0]); L.new(e.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=strength
    if back:
        b2=N.new('ShaderNodeBackground'); e2=N.new('ShaderNodeTexEnvironment'); e2.image=bpy.data.images.load(back); L.new(mp.outputs[0],e2.inputs[0]); L.new(e2.outputs[0],b2.inputs[0]); b2.inputs[1].default_value=bs; lp=N.new('ShaderNodeLightPath'); mx=N.new('ShaderNodeMixShader'); L.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); L.new(bg.outputs[0],mx.inputs[1]); L.new(b2.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],N['World Output'].inputs[0])
    w.cycles.sampling_method='MANUAL'; w.cycles.sample_map_resolution=1024; return w
def cam(pos,yaw,pitch,fov=71,w=960,h=540):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; c.sensor_fit='VERTICAL'; c.angle_y=math.radians(fov); c.clip_end=5000; o.location=pos; o.rotation_euler=(math.pi/2+pitch,0,-yaw); s.render.resolution_x=w; s.render.resolution_y=h; return o
