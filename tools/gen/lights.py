from bl import *
from geo import *
TAB=dict(day=dict(h='abandoned_tank_farm_02_2k.hdr',u=.5995,az=-34,el=33.8,st=1.05,sun=2.4,sc=(1,.93,.82),ex=.15),
 morn=dict(h='abandoned_tank_farm_02_2k.hdr',u=.5995,az=38,el=33.8,st=.75,sun=4.2,sc=(1,.80,.58),se=16,ex=.1),
 eve=dict(h='winter_lake_01_2k.hdr',u=.597,az=-26,st=.95,sun=4.6,sc=(1,.62,.32),se=11,ex=.25),
 fire=dict(h='the_sky_is_on_fire_2k.hdr',u=.655,az=-20,st=.9,sun=2.6,sc=(1,.42,.22),se=7,ex=.35),
 rain=dict(h='winter_lake_01_2k.hdr',u=.597,az=-26,st=.8,sun=0,sc=(1,1,1),se=40,ex=.5,grey=1),
 night=dict(col=(.030,.045,.095),st=1.,sun=.35,sc=(.62,.74,1),az=30,se=42,ex=.9))
def light(LIGHT,ms):
    s=bpy.context.scene; C=s.collection; LT=TAB[LIGHT]
    if 'h' in LT: w=world(EP+'hdris/'+LT['h'],math.radians(90-360*LT['u']+LT['az']),LT['st'])
    else: w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*LT['col'],1); w.node_tree.nodes['Background'].inputs[1].default_value=LT['st']
    if LT.get('grey'):
        nt=w.node_tree; bg=nt.nodes['Background']; l=bg.inputs[0].links[0]; h=nt.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=.25; nt.links.new(l.from_socket,h.inputs['Color']); nt.links.new(h.outputs[0],bg.inputs[0])
    if LT['sun']:
        d=bpy.data.lights.new('sun','SUN'); d.energy=LT['sun']; d.color=LT['sc']; d.angle=math.radians(.6); o=bpy.data.objects.new('sun',d); C.objects.link(o); e=math.radians(LT.get('se',LT.get('el'))); z=math.radians(LT['az']); o.rotation_euler=(math.pi/2-e,0,math.pi-z)
    if LIGHT=='night':   # lamps behind some windows, bulbs on the roofs
        m=ms[GL]; nt=m.node_tree; b=nt.nodes['Principled BSDF']; g=nt.nodes.new('ShaderNodeNewGeometry'); q=nt.nodes.new('ShaderNodeVectorMath'); q.operation='SNAP'; q.inputs[1].default_value=(1.9,1.9,3.3); nt.links.new(g.outputs['Position'],q.inputs[0]); n=nt.nodes.new('ShaderNodeTexWhiteNoise'); nt.links.new(q.outputs[0],n.inputs[0]); r=nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.52; r.inputs[2].default_value=.56; nt.links.new(n.outputs[0],r.inputs[0]); mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=3.2; nt.links.new(r.outputs[0],mu.inputs[0]); nt.links.new(mu.outputs[0],b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value=(1,.62,.26,1)
    return LT
