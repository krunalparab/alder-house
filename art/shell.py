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
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/Structure.blend'),compress=True)
