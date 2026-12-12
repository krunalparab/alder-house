import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {material,daylight} from './materials'
const cache=new Map<string,T.Group>()
// Fine twigs, clusters of petals and leaves share one vertex-coloured draw per arrangement.
export function stems(outside=false){
 const key=outside?'border':'vase'
 if(cache.has(key))return cache.get(key)!.clone()
 const parent=new T.Group(),bits:T.BufferGeometry[]=[]
 const up=new T.Vector3(0,1,0),q=new T.Quaternion()
 function segment(a:T.Vector3,b:T.Vector3,w:number,d:number,color:string,twig=false){
 const delta=b.clone().sub(a),mid=a.clone().lerp(b,.5)
 const part=twig?new T.CylinderGeometry(w*.45,w,delta.length(),5):new T.SphereGeometry(1,6,4).scale(w,delta.length()*.5,d)
 part.applyQuaternion(q.setFromUnitVectors(up,delta.normalize())).translate(mid.x,mid.y,mid.z)
 const colors=new Float32Array(part.attributes.position.count*3),tone=new T.Color(color)
 for(let i=0;i<colors.length;i+=3)tone.toArray(colors,i)
 part.setAttribute('color',new T.BufferAttribute(colors,3));bits.push(part)
 }
 for(let i=0;i<(outside?15:7);i++){
 const angle=i*2.399,s=Math.sin(angle),c=Math.cos(angle)
 const a=new T.Vector3(0,outside?0:.22,0),b=new T.Vector3(s*.105,.4+.09*Math.sin(i*73),c*.105)
 const top=new T.Vector3(s*(outside?.36:.22),.64+.16*Math.sin(i*45),c*(outside?.36:.22))
 segment(a,b,.004,.004,'#644523',true);segment(b,top,.003,.003,'#654830',true)
 for(let j=0;j<10;j++){
 const r=j*2.4+i,p=b.clone().lerp(top,j/10),width=outside?.137:.063
 const tip=p.clone().add(new T.Vector3(Math.cos(r)*width,width*.68,Math.sin(r)*width))
 segment(p,tip,width*.29,width*.134,['#5a6a34','#384d27','#7d8a4a'][j%3])
 }
 for(let j=0;j<(outside?19:6);j++){
 const h=j*2.4,r=(outside?.022:.008)*Math.sqrt(j),p=top.clone().add(new T.Vector3(Math.cos(h)*r,.01*j**.5,Math.sin(h)*r))
 const k=outside?.038:.014
 segment(p,p.clone().add(new T.Vector3(.012,k*1.35,.013)),k,k*.83,(outside?['#d3a2a5','#ebcabb','#be858b']:['#fff6e4','#fffaf1','#e7d4b4'])[j%3])
 }
 }
 const mesh=new T.Mesh(mergeGeometries(bits),daylight(new T.MeshStandardMaterial({vertexColors:true,roughness:.85})))
 mesh.castShadow=!outside;mesh.receiveShadow=true;parent.add(mesh)
 bits.forEach(g=>g.dispose());cache.set(key,parent)
 return parent.clone()
}

const artwork=new Map<number,T.MeshStandardMaterial>()
export function study(id:string){
 const seed=Number(id.split('-').pop())||1
 if(!artwork.has(seed)){
 const tex=document.createElement('canvas');tex.width=960;tex.height=680
 const ctx=tex.getContext('2d')!
 let state=seed+37
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 ctx.fillStyle='#f3ece1';ctx.fillRect(0,0,960,680)
 const tones=seed%2?['#ded9cd','#cab7a0','#b79678','#8f8174','#6c695d','#46483e']:['#dbd8cd','#babbab','#989c8c','#818a86','#5b6861','#3f4643']
 for(let j=0;j<6;j++){
 const p=rand()*6,t=rand()*6
 for(let i=0;i<2400;i++){
 const x=rand()*960,y=240+j*74+58*Math.sin(x/202+p)+24*Math.cos(x/82+t)+rand()*13
 ctx.globalAlpha=.2+rand()*.44;ctx.fillStyle=tones[j];ctx.fillRect(x,y,3+rand()*6,580)
 }
 }
 for(let i=0;i<52000;i++){
 ctx.globalAlpha=.13*rand();ctx.fillStyle=rand()>.5?'#ffffff':'#2b261d';ctx.fillRect(rand()*960,rand()*680,rand()*11,.5+rand())
 }
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace
 const finish=material('cream').clone();finish.map=map;artwork.set(seed,daylight(finish))
 }
 return artwork.get(seed)!
}
