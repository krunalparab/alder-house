"""Rebuild the structural reference from the viewer's wall and slab schedule."""
import bpy,json,os,math
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
bpy.context.scene.unit_settings.system='METRIC'
with open('art/shell.json',encoding='utf8') as file:
 data=json.load(file)
materials={}
floors=[]
for name in ['Ground','Upper','Roof']:
 collection=bpy.data.collections.new(name)
 bpy.context.scene.collection.children.link(collection)
 floors.append(collection)
for o in data:
 if o['name']=='Roof':continue
 name=o['m']
 if name not in materials:
  mat=bpy.data.materials.new(name)
  mat.diffuse_color=dict(oak=(.34,.16,.074,1),floor=(.49,.28,.17,1),black=(.04,.037,.034,1),glass=(.47,.63,.68,.25),stone=(.65,.55,.46,1),limestone=(.56,.47,.36,1)).get(name,(.88,.84,.76,1))
  materials[name]=mat
 bpy.ops.mesh.primitive_cube_add(size=1,location=(o['x'],-o['z'],o['y']+o['h']/2))
 obj=bpy.context.object
 obj.name=o['id']
 obj.dimensions=(o['w'],o['d'],o['h'])
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 obj.rotation_euler.z=o['r']
 obj.data.materials.append(materials[name])
 mod=obj.modifiers.new('Edge radius','BEVEL')
 mod.width=.003
 mod.segments=2
 for source in list(obj.users_collection):source.objects.unlink(obj)
 floors[o['f']].objects.link(obj)
with open('art/roof.json',encoding='utf8') as file:
 for batch in json.load(file):
  name=batch['finish']
  xyz,uv=batch['xyz'],batch['uv']
  vertices=[(x,-z,6.24+y) for x,y,z in zip(*[iter(xyz)]*3)]
  geometry=bpy.data.meshes.new('Gables '+name)
  geometry.from_pydata(vertices,[],[(i,i+1,i+2) for i in range(0,len(vertices),3)])
  layer=geometry.uv_layers.new(name='UVMap')
  layer.data.foreach_set('uv',uv)
  obj=bpy.data.objects.new('Roof '+name,geometry)
  floors[2].objects.link(obj)
  if name not in materials:
   mat=bpy.data.materials.new(name)
   mat.diffuse_color=(.086,.09,.1,1) if name=='zinc' else (.91,.91,.89,1)
   materials[name]=mat
  obj.data.materials.append(materials[name])
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/Structure.blend'),compress=True)
