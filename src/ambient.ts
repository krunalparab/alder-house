import * as T from 'three'
import {H} from './plan'
import type {Item} from './architecture'
// Contact occlusion for the floor plane, rebuilt from the current footprints after edits.
export function ambientFloor(all:Item[],f:number){
 const map=document.createElement('canvas');map.width=map.height=768
 const c=map.getContext('2d')!
 c.scale(38.4,38.4);c.translate(10,10)
 c.fillStyle='#180e05';c.shadowColor='rgba(22,12,4,.94)';c.shadowBlur=13
 for(const a of all){
 if(a.f!==f||a.gone||!a.solid||a.y>f*H+.25||a.y<f*H-.05||a.act==='Open'||a.k==='tree')continue
 c.save();c.translate(a.x,a.z);c.rotate(-a.r)
 const w=a.w*a.scale,d=a.d*a.scale
 c.globalAlpha=a.move?.49:.68
 c.fillRect(-w*.49,-d*.49,w*.98,d*.98);c.restore()
 }
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(map),transparent:true,opacity:.55,depthWrite:false})
 const plane=new T.Mesh(new T.PlaneGeometry(20,20),mat)
 plane.userData.ignore=true;plane.rotation.x=-Math.PI/2;plane.position.y=H*f+.003
 return plane
}
export function repeated(group:T.Group){
 const collections=new Map<string,T.Mesh[]>()
 for(const obj of group.children){
 const a=obj.userData.item as Item
 if(!obj.visible||a.act||a.move||!(a.k==='block'||a.k==='tree'||a.k==='fern'))continue
 obj.updateMatrixWorld(true)
 obj.traverse(t=>{
 if(t instanceof T.Mesh&&t.visible){
 const key=t.geometry.uuid+t.material.uuid+(a.k==='tree'?Math.floor(a.x/9)+','+Math.floor(a.z/9):'')
 if(!collections.has(key))collections.set(key,[])
 collections.get(key)!.push(t)
 }
 })
 }
 const list:T.InstancedMesh[]=[]
 for(const meshes of collections.values()){
 if(meshes.length<5)continue
 const m=meshes[0],batch=new T.InstancedMesh(m.geometry,m.material,meshes.length)
 batch.castShadow=m.castShadow;batch.receiveShadow=true
 meshes.forEach((v,i)=>{batch.setMatrixAt(i,v.matrixWorld);v.visible=false;v.userData.batched=true})
 batch.userData.sources=meshes
 list.push(batch);group.add(batch)
 }
 return ()=>{for(const a of list){a.dispose();group.remove(a);a.userData.sources.forEach((m:T.Mesh)=>{m.visible=true})}}
}
