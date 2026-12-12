import * as T from 'three'
import {useGLTF} from '@react-three/drei'
import {useMemo} from 'react'
import type {Item} from './architecture'
import {daylight,material,palette} from './materials'
const names=['dining_chair_02','modern_arm_chair_01','potted_plant_02','shrub_02','sofa_03','tree_small_02']
const files=['/atelier.glb',...names.map(n=>'/library/'+n+'/'+(n==='tree_small_02'?'garden':n)+'.gltf')]
useGLTF.preload(files)
export function useLibrary(){
 const list=useGLTF(files)
 return useMemo(()=>{
 const lib=list[0].scene.clone()
 names.forEach((n,i)=>{
 const v=list[i+1].scene.clone()
 v.name=n
 v.traverse(t=>{
 if(t instanceof T.Mesh){
 if(t.name.endsWith('_dirt')){t.visible=false;t.raycast=()=>{}}
 t.material=daylight(t.material.clone())
 t.material.side=T.DoubleSide
 }
 })
 lib.add(v)
 })
 return lib
 },[list[0]])
}
const variants=new Map<string,T.MeshStandardMaterial>()
export function furnish(lib:T.Object3D,a:Item){
 const seed=Number(a.id.split('-').pop())||0
 const n=({tree:'tree_small_02',fern:'shrub_02',sofa:'sofa_03',chair:'dining_chair_02',armchair:'modern_arm_chair_01',plant:'potted_plant_02'} as Record<string,string>)[a.k]
 const src=lib.getObjectByName(n)!
 const v=(a.k==='fern'?src.children[seed%src.children.length]:src).clone()
 v.position.set(0,0,0)
 const bounds=new T.Box3().setFromObject(v),s=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3())
 const tree=a.k==='tree',plant=a.k==='plant',fern=a.k==='fern'
 const width=tree?a.w*1.24:plant?a.w*1.42:a.w
 const ht=tree?a.h*1.48:a.h
 v.scale.set(width/s.x,ht/s.y,(tree||plant?width:a.d)/s.z)
 v.position.copy(c.multiply(v.scale).negate()).y+=ht/2
 v.traverse(o=>{
 if(!(o instanceof T.Mesh))return
 const mat=o.material as T.MeshStandardMaterial
 const accent=mat.name.includes('legs')||mat.name.includes('fringe')||mat.name.includes('trunk')||mat.name.includes('branches')||mat.name.includes('pot_')
 const key=mat.uuid+(accent?'':a.m+(a.color||''))
 if(!variants.has(key)){
 const t=daylight(mat.clone())
 if(!accent){
 const tint=a.color||palette[a.m]
 if(tree||fern||plant)t.color.set(a.color|| (tree?'#bbc795':fern?'#e1d8af':'#efe4c6'))
 else {
 t.color.set(tint)
 t.onBeforeCompile=adaptFabric(t.onBeforeCompile)
 t.customProgramCacheKey=()=> 'upholstery'
 }
 }
 if(a.k==='sofa'){t.roughnessMap=null;t.roughness=.94;t.metalness=0}
 if(tree||fern){t.transparent=false;t.alphaTest=.45;t.normalMap=null;t.roughnessMap=null;t.roughness=1;t.envMapIntensity=.35;t.metalness=0}
 if(tree&&!accent){
 t.side=T.DoubleSide
 t.onBeforeCompile=(s)=>{
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 vec3 leaf=texture2D(map,vMapUv).rgb;
 if(leaf.g<.023)discard;
 diffuseColor.rgb*=leaf*.94;
 `).replace('#include <normal_fragment_maps>',`
 normal=normalize(mat3(viewMatrix)*vec3(.25,1.,.3)+.46*normal);`)
 }
 t.customProgramCacheKey=()=>'canopy'
 }
 t.roughness=Math.max(.69,t.roughness)
 variants.set(key,t)
 }
 o.material=!accent&&!['linen','clay','sage','sand','leaf'].includes(a.m)?material(a.m,a.color):variants.get(key)
 o.receiveShadow=true;o.castShadow=!tree
 })
 return v
}
function adaptFabric(light:T.MeshStandardMaterial['onBeforeCompile']):T.MeshStandardMaterial['onBeforeCompile']{
 return function(s,r){
 light(s,r)
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 #ifdef USE_MAP
 vec3 weave=texture2D(map,vMapUv).rgb;
 float luma=dot(weave,vec3(.25,.63,.12));
 diffuseColor.rgb*=vec3(pow(luma,.51)*1.47);
 #endif`)
 }
}
