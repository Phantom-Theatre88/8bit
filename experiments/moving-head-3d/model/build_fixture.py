"""Original Aster P400 concept. SI metres; Blender Z up, optical zero +Z.
Rebuild: Blender --background --python model/build_fixture.py
No external textures. Rigid node hierarchy; not a manufacturing design.
"""
import bpy, math, json, os
from mathutils import Vector
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene; scene.unit_settings.system='METRIC'; scene.unit_settings.length_unit='MILLIMETERS'
def mat(name,c,metal=0,rough=.4):
 m=bpy.data.materials.new(name); m.diffuse_color=(*c,1); m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Base Color'].default_value=(*c,1); p.inputs['Metallic'].default_value=metal; p.inputs['Roughness'].default_value=rough
 return m
shell=mat('Graphite powdercoat',(.034,.041,.048),.35,.32)
edge=mat('Anthracite polymer',(.016,.021,.027),.08,.39)
metal=mat('Machined titanium',(.22,.25,.28),.85,.23)
dark=mat('Vent interior',(.004,.006,.008),.05,.55)
glass=mat('Blue multilayer optical coating',(.025,.16,.22),.65,.10)
p=glass.node_tree.nodes.get('Principled BSDF'); p.inputs['Coat Weight'].default_value=.8
screen=mat('LCD',(.01,.28,.32),.15,.2); p=screen.node_tree.nodes.get('Principled BSDF'); p.inputs['Emission Color'].default_value=(.01,.4,.5,1);p.inputs['Emission Strength'].default_value=.35
rubber=mat('Rubber',(.009,.011,.012),0,.7)
def empty(n,parent=None,loc=(0,0,0)):
 o=bpy.data.objects.new(n,None);scene.collection.objects.link(o);o.parent=parent;o.location=loc;return o
base=empty('BASE');yoke=empty('YOKE',base,(0,0,.145));head=empty('HEAD',yoke,(0,0,.365))
base['role']='fixed';yoke['axis']='local Z; exported local Y';yoke['range_deg']=[-270,270];head['axis']='local X';head['range_deg']=[-135,135]
parts={base:[],yoke:[],head:[]}
def finish(o,n,parent,loc,material):
 o.name=n;o.parent=parent;o.location=loc;o.data.materials.append(material);parts[parent].append(o);return o
def box(n,parent,loc,size,material=shell,bevel=.008):
 bpy.ops.mesh.primitive_cube_add();o=bpy.context.object;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  m=o.modifiers.new('Manufactured edge radius','BEVEL');m.width=bevel;m.segments=4
  bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=m.name)
  o.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL')
 return finish(o,n,parent,loc,material)
def cyl(n,parent,loc,r,d,material=metal,axis='Z',vertices=64):
 bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=d);o=bpy.context.object
 if axis=='X':o.rotation_euler[1]=math.pi/2
 if axis=='Y':o.rotation_euler[0]=math.pi/2
 for p in o.data.polygons:p.use_smooth=True
 m=o.modifiers.new('Edge chamfer','BEVEL');m.width=min(.0015,d/5);m.segments=3;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=m.name)
 return finish(o,n,parent,loc,material)
def torus(n,parent,loc,r,minor,material=metal,axis='Z'):
 bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=minor,major_segments=64,minor_segments=10);o=bpy.context.object
 if axis=='X':o.rotation_euler[1]=math.pi/2
 if axis=='Y':o.rotation_euler[0]=math.pi/2
 for p in o.data.polygons:p.use_smooth=True
 return finish(o,n,parent,loc,material)
def screw(parent,loc,axis='Z'):
 o=cyl('M4 captive hex fastener',parent,loc,.0035,.002,metal,axis,6)
 return o
def text(n,parent,loc,body,size=.008,rot=(math.pi/2,0,0),material=metal):
 c=bpy.data.curves.new(n,'FONT');c.body=body;c.size=size;c.extrude=.0001;o=bpy.data.objects.new(n,c);scene.collection.objects.link(o);o.parent=parent;o.location=loc;o.rotation_euler=rot;o.data.materials.append(material)
 bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False);parts[parent].append(o)
box('Base lower casting',base,(0,0,.055),(.44,.31,.09))
box('Base service lid',base,(0,0,.108),(.43,.30,.024),edge,.01)
for x in [-.177,.177]:
 for yy in [-.113,.113]:
  cyl('Isolation foot',base,(x,yy,.008),.021,.016,rubber)
  screw(base,(x,yy,.122))
  cyl('Omega quarter-turn mounting socket',base,(x,yy,0),.008,.002,metal)
cyl('Stationary pan bearing',base,(0,0,.13),.09,.02,metal)
for x in [-.231,.231]:
 box('Carry handle grip',base,(x,0,.07),(.022,.16,.024),rubber,.009)
 for yy in [-.073,.073]:box('Handle standoff',base,(x*.94,yy,.07),(.038,.022,.026),shell,.006)
box('Recessed front control panel',base,(0,-.156,.066),(.188,.005,.060),dark,.004)
box('OLED window',base,(-.035,-.160,.07),(.091,.002,.035),screen,.002)
text('LCD address',base,(-.072,-.162,.062),'A001',.018,material=metal)
for x in [.025,.049,.073]:cyl('Control key',base,(x,-.161,.067),.007,.004,rubber,'Y',32)
for s in [-1,1]:
 for i in range(9):box('Base ventilation slot',base,(s*(.119+i*.009),-.1555,.065),(.004,.002,.033),dark,.001)
# Rear panel: 5-pin input male / output female; visible five contacts each.
box('Connector recess',base,(0,.156,.065),(.27,.004,.061),dark,.003)
for x,female in [(-.073,False),(-.016,True)]:
 cyl('DMX5 socket flange',base,(x,.160,.063),.018,.006,metal,'Y')
 cyl('DMX5 dielectric',base,(x,.165,.063),.013,.005,dark,'Y')
 for i in range(5):
  a=math.radians(30+60*i);cyl('DMX5 contact '+str(i+1),base,(x+.008*math.cos(a),.169,.063+.008*math.sin(a)),.0013,.003,dark if female else metal,'Y',16)
 for dx in [-.019,.019]:screw(base,(x+dx,.164,.063),'Y')
for x in [.055,.104]:
 cyl('Power locking receptacle',base,(x,.162,.065),.014,.01,edge,'Y');torus('Power lock ring',base,(x,.169,.065),.011,.002,screen,'Y')
# Yoke origin is pan pivot 145mm above sole. Gap above stationary bearing 5mm.
cyl('MATING_PAN_AXLE',yoke,(0,0,-.005),.030,.026,metal)
cyl('Rotating pan collar',yoke,(0,0,.012),.085,.024,edge)
box('Yoke bridge',yoke,(0,0,.035),(.35,.12,.05),shell,.016)
for s in [-1,1]:
 box('Yoke upright',yoke,(s*.176,0,.202),(.062,.112,.334),shell,.021)
 box('Yoke outer service inset',yoke,(s*.208,0,.21),(.003,.075,.23),edge,.001)
 cyl('Tilt bearing cover',yoke,(s*.181,0,.365),.057,.066,edge,'X')
 cyl('Tilt bearing hub',yoke,(s*.216,0,.365),.039,.006,metal,'X')
 cyl('Tilt bearing cap',yoke,(s*.221,0,.365),.030,.006,shell,'X')
 # intentional mating axle, only these bridges the 16mm clearance
 cyl('MATING_TILT_AXLE',yoke,(s*.139,0,.365),.019,.030,metal,'X')
 for yy in [-.028,.028]:
  for zz in [.126,.29]:screw(yoke,(s*.211,yy,zz),'X')
# Head shell. The widest rigid exterior stays inside x=+-129 mm.
box('Head thermal body',head,(0,0,-.025),(.248,.232,.315),shell,.035)
box('Head rear endcap',head,(0,0,-.181),(.226,.211,.025),edge,.012)
box('Optical nose casting',head,(0,0,.142),(.225,.217,.065),edge,.025)
cyl('Optical barrel',head,(0,0,.181),.100,.04,edge)
torus('Machined lens bezel',head,(0,0,.203),.092,.005,metal)
cyl('Inner optical baffle',head,(0,0,.200),.087,.011,dark)
for z,r in [(.203,.079),(.207,.076),(.210,.072)]:
 cyl('Coated lens element',head,(0,0,z),r,.003,glass)
 torus('Optical retaining ring',head,(0,0,z+.002),r,.0015,edge)
# Convex outer lens
bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=24);o=bpy.context.object;o.scale=(.071,.071,.011);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);finish(o,'Convex optical front',head,(0,0,.212),glass)
for p in o.data.polygons:p.use_smooth=True
for s in [-1,1]:
 cyl('Head trunnion mating boss',head,(s*.123,0,0),.026,.012,metal,'X')
 for yy in [-.075,.075]:
  for z in [-.125,.095]:screw(head,(s*.125,yy,z),'X')
 for i in range(13):
  box('Recessed thermal vent',head,(s*.124,0,-.14+i*.012),(.002,.136,.006),dark,.001)
  box('Vent louver edge',head,(s*.126,0,-.139+i*.012),(.002,.13,.0018),metal,.0004)
# Rear fan guards, concentric rings and radial struts
for x in [-.054,.054]:
 cyl('Fan dark well',head,(x,0,-.197),.044,.005,dark)
 for r in [.015,.024,.033,.042]:torus('Fan wire guard',head,(x,0,-.201),r,.0012,metal)
 cyl('Fan hub',head,(x,0,-.204),.010,.004,edge)
 for i in range(5):
  a=i*math.tau/5;o=box('Fan blade',head,(x+.022*math.cos(a),.022*math.sin(a),-.199),(.025,.01,.002),edge,.003);o.rotation_euler[2]=a+.5
 for yy in [-.044,.044]:screw(head,(x,yy,-.204))
for yy in [-.116,.116]:
 box('Housing split seam',head,(0,yy,-.06),(.174,.0015,.002),dark,.0002)
 for x in [-.076,.076]:screw(head,(x,yy,-.12),'Y')
text('Fixture identification',head,(-.071,-.117,.035),'ASTER  /  P400',.010)
# Evaluated rigid vertices used for continuous conservative clearance proof.
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
def vertices(parent,exclude=()):
 out=[];inv=parent.matrix_world.inverted()
 for o in parts[parent]:
  if any(o.name.startswith(e) for e in exclude):continue
  eo=o.evaluated_get(dg);me=eo.to_mesh();out += [inv @ eo.matrix_world @ v.co for v in me.vertices];eo.to_mesh_clear()
 return out
hv=vertices(head);yv=vertices(yoke,('MATING_',));bv=vertices(base)
r=max(math.hypot(v.y,v.z) for v in hv);hx=max(abs(v.x) for v in hv)
# Head/yoke side separation holds for every tilt; bridge is below full sweep.
bridge_top=.145+.060
# Verify the analytic partition against every non-mating evaluated yoke mesh.
for o in parts[yoke]:
 if o.name.startswith('MATING_'):continue
 eo=o.evaluated_get(dg);me=eo.to_mesh();vv=[yoke.matrix_world.inverted() @ eo.matrix_world @ v.co for v in me.vertices];eo.to_mesh_clear()
 low=max(v.z for v in vv)<=.060001
 side=min(v.x for v in vv)>=.144999 or max(v.x for v in vv)<=-.144999
 assert low or side, 'Unbounded yoke geometry: '+o.name
report={'units':'metres','head_sweep_radius':r,'head_half_width':hx,'head_to_bridge_min':.510-r-bridge_top,'head_to_base_min':.510-r-max(v.z for v in bv),'head_to_arm_min':.145-hx,'yoke_to_base_min':.145-min(0,min(v.z for v in yv))-max(v.z for v in bv),'method':'Conservative continuous swept envelopes from evaluated mesh vertices. Convex radial bound covers triangle interiors; PAN is Z rotation, preserving height and co-rotating head/yoke separation. Mating pan/tilt axle and bearing overlap intentional, excluded from collision pair. No cables or internal drivetrain modeled.'}
report['pass']=all(report[k]>0 for k in ['head_to_bridge_min','head_to_base_min','head_to_arm_min','yoke_to_base_min'])
(ROOT/'clearance.json').write_text(json.dumps(report,indent=2))
# Export selected hierarchy only, no studio.
bpy.ops.object.select_all(action='DESELECT')
for o in [base,yoke,head]+sum(parts.values(),[]):o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'model/aster-p400.glb'),export_format='GLB',use_selection=True,export_yup=True,export_apply=True)
# Catalog studio
floor=mat('Studio floor',(.12,.15,.19),.05,.55)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.009));bpy.context.object.data.materials.append(floor)
world=bpy.data.worlds.new('Studio');scene.world=world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.20,.24,.30,1);world.node_tree.nodes['Background'].inputs[1].default_value=.45
def area(n,loc,power,size,color):
 d=bpy.data.lights.new(n,'AREA');d.energy=power;d.shape='DISK';d.size=size;d.color=color;o=bpy.data.objects.new(n,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,.36))-o.location).to_track_quat('-Z','Y').to_euler()
area('Large key',(.6,-1.2,1.6),130,1.1,(.85,.92,1));area('Strip rim',(-.9,.4,1.3),190,.8,(.67,.81,1));area('Front fill',(-.8,-.7,.6),65,.7,(1,.91,.78));area('Top softbox',(.2,.1,2),100,.7,(1,1,1))
d=bpy.data.cameras.new('Catalog camera');cam=bpy.data.objects.new('Catalog camera',d);scene.collection.objects.link(cam);scene.camera=cam;d.type='ORTHO';d.ortho_scale=1.05
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=True
scene.render.resolution_x=1200;scene.render.resolution_y=1200;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG'
def render(name,loc,pan=0,tilt=0):
 yoke.rotation_euler.z=math.radians(pan);head.rotation_euler.x=math.radians(tilt);cam.location=loc;cam.rotation_euler=(Vector((0,0,.36))-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath=str(ROOT/'renders'/f'{name}.png');bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'model/aster-p400.blend'))
render('catalog-front',(1.1,-1.6,1.12),0,20)
render('catalog-rear',(-1.1,1.6,.95),0,0)
scene.cycles.samples=24;scene.render.resolution_x=900;scene.render.resolution_y=900
render('extreme-simultaneous',(1.1,-1.6,1.0),270,135)
render('front-orthographic',(0,-2,.36),0,0)
print('CLEARANCE_REPORT',json.dumps(report))
