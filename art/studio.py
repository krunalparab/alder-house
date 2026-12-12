"""Run blender -b --factory-startup -P art/studio.py from the project root."""
import bpy, math, random, os
from math import pi,sin,cos
from mathutils import Vector
random.seed(87)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
mats={}
for n,c in dict(finish='ddccad',linen='f0e7d5',clay='ad5c3e',oak='895331',black='252422',brass='bf9151',leaf='506431',bark='57432e',cream='eee8dc').items():
 m=bpy.data.materials.new(n); m.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,);mats[n]=m
parts=[]
def obj(mat):
 o=bpy.context.object;o.data.materials.append(mats[mat]);parts.append(o);return o
def soft(x,y,z,w,d,h,b,mat='finish',tilt=0,angle=0,wrinkle=0):
 bpy.ops.mesh.primitive_cube_add(location=(x,-y,z))
 o=obj(mat);o.dimensions=(w,d,h)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 mod=o.modifiers.new('Piped edge','BEVEL');mod.width=b;mod.segments=4
 bpy.ops.object.modifier_apply(modifier=mod.name)
 if wrinkle:
  mod=o.modifiers.new('Loft','SUBSURF');mod.levels=2
  bpy.ops.object.modifier_apply(modifier=mod.name)
  for v in o.data.vertices:
   a,t,q=v.co
   v.co.z+=wrinkle*(sin(16*a+2*t)*.3+sin(32*a+t*5)*.21+sin(t*9+a))*(.5+abs(a)/w)
  bpy.ops.object.shade_smooth()
 else:
  bpy.ops.object.shade_auto_smooth() if False else None
  mod=o.modifiers.new('Normals','WEIGHTED_NORMAL')
  bpy.ops.object.shade_smooth()
  bpy.ops.object.modifier_apply(modifier=mod.name)
 o.rotation_euler=(tilt,angle,0)
def finish(name):
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0]
 if len(parts)>1:bpy.ops.object.join()
 ob=bpy.context.object;ob.name=name
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
 bpy.ops.uv.smart_project(angle_limit=1.22,island_margin=.004)
 bpy.ops.object.mode_set(mode='OBJECT')
 ob.location.x=len(bpy.context.scene.objects)*4
 parts.clear()
for n in [1,3]:
 w=.85*n+.34
 soft(0,0,.105,w-.22,.77,.16,.05,'oak')
 soft(0,0,.25,w,1,.21,.095)
 soft(0,-.4,.59,w,.24,.71,.105)
 for a in [-1,1]:soft(a*(w/2-.102),0,.47,.21,1.02,.57,.1)
 for i in range(n):
  x=(i-n*.5+.5)*.83
  soft(x,.087,.403,.823,.82,.192,.085,wrinkle=.006)
  soft(x,-.202,.71,.82,.25,.58,.115,tilt=.15,wrinkle=.01)
 for a in ([-1,1] if n==3 else [1]):
  soft(a*(w*.5-.42),.025,.67,.445,.184,.454,.088,'clay' if a>0 else 'linen',.29,a*.22,.014)
 finish('sofa' if n==3 else 'armchair')
soft(0,0,.155,1.91,2,.26,.06,'oak')
soft(0,-1, .66,2.18,.18,1.32,.084)
for i in range(8):soft((i-3.5)*.264,-.9,.82,.26,.11,.92,.05)
soft(0,.08,.345,2.08,2.09,.31,.1)
soft(0,.06,.53,1.99,2.05,.28,.12,'linen')
soft(0,.35,.705,2.145,1.58,.24,.115,'linen',wrinkle=.021)
soft(0,.869,.816,2.18,.55,.115,.055,'finish',wrinkle=.018)
for a in [-1,1]:
 soft(a*.492,-.67,.937,.933,.26,.58,.128,'linen',.35,.03*a,.018)
 soft(a*.44,-.394,.87,.74,.22,.448,.105,'finish',.26,a*.06,.015)
finish('bed')
for a in [-1,1]:
 for b in [-1,1]:soft(a*.215,b*.202,.229,.05,.056,.47,.018,'oak',b*.1,-a*.1)
 soft(a*.21,-.213,.622,.04,.05,.446,.018,'oak',.11)
soft(0,0,.459,.54,.54,.124,.06)
soft(0,-.223,.767,.55,.106,.313,.052,tilt=.16)
finish('chair')
# Folded hanging textile, stitched pleats and scalloped hem
verts=[];faces=[]
for j in range(12):
 for i in range(121):
  u=i/120;v=j/11
  verts.append(((u-.5)*(1-.1*v),.056*sin(u*20*pi+.48*sin(v*4+u*6))+.012*sin(40*pi*u),v*2.84+.028*(1-v)*sin(u*20*pi)))
  if i*j:
   k=len(verts)-1;faces.append((k-122,k-121,k,k-1))
def mesh(name,mat):
 m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
 ob=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob
 ob.select_set(True);obj(mat)
 for p in m.polygons:p.use_smooth=True
mesh('fold','finish');finish('fold')
def branch(p,q,r,mat):
 v=Vector(q)-Vector(p);bpy.ops.mesh.primitive_cone_add(vertices=7,radius1=r,radius2=r*.57,depth=v.length,location=(Vector(p)+Vector(q))/2)
 obj(mat).rotation_euler=v.to_track_quat('Z','Y').to_euler()
for tree in [False,True]:
 verts=[];faces=[]
 if tree:branch((0,0,0),(.08,0,3.4),.22,'bark')
 for i in range(38 if tree else 24):
  a=i*2.4;t=random.uniform(.3,2.2);z=5.9-t*1.1+random.uniform(-.9,.9)
  if tree:branch((.03,0,1.2+random.random()*2),(cos(a)*t,sin(a)*t,z),.05,'bark')
  for l in range(46 if tree else 1):
   ang=random.random()*6.28 if tree else a
   p=Vector((cos(a)*t,sin(a)*t,z))+Vector([random.uniform(-.68,.68) for j in range(3)]) if tree else Vector((0,0,0))
   length=.36 if tree else .24+t*.27
   h=.19 if tree else 1.2-.4*t
   for j in range(6):
    u=j/5;w=(.094 if tree else .104)*sin(pi*u)**.7
    for b in [-1,0,1]:
     verts.append(tuple(p+Vector((cos(ang)*length*u-b*w*sin(ang),sin(ang)*length*u+b*w*cos(ang),h*u+.26*sin(u*pi)*length+abs(b)*w*.32))))
     if b>-1 and j:
      k=len(verts)-1;faces.append((k-4,k-3,k,k-1))
 mesh('foliage','finish');finish('tree' if tree else 'fern')
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/Alder.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/atelier.glb'),export_format='GLB',export_yup=True,export_cameras=False,export_lights=False)
