import * as T from 'three'
import {material} from './materials'
import {roofGeometry} from './roof'
const components=new Map<string,ReturnType<typeof roofGeometry>>()
export function roof(group:T.Group,finish:string,color?:string){
 if(!components.has(finish))components.set(finish,roofGeometry(finish))
 for(const [name,geometry] of components.get(finish)!){
 const mesh=new T.Mesh(geometry,material(name,name===finish?color:undefined))
 mesh.receiveShadow=mesh.castShadow=true;group.add(mesh)
 }
}
export function ornamentalGrass(){
 const g=new T.BufferGeometry(),pos:number[]=[],uv:number[]=[],col:number[]=[]
 for(let i=0;i<144;i++){
 const a=i*2.39996,s=Math.sin(a),c=Math.cos(a),r=.08+.34*(i/144),h=.5+.45*Math.sin(i*71)**2
 const vertex=(v:number,k:number)=>{
 const x=r*(.21+v*v*.85),w=.016*(1-v*.94)*k
 pos.push(s*x+c*w,h*(v-.25*v*v*r*5),c*x-s*w)
 uv.push((k+1)/2,v)
 const t=.24+v*.97
 col.push(t,t*.955,t*.63)
 }
 for(let j=0;j<4;j++){
 const a=j/4,b=(j+1)/4
 vertex(a,-1);vertex(b,-1);vertex(b,1);vertex(b,1);vertex(a,1);vertex(a,-1)
 }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 return g
}
