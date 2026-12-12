import type {Item} from './architecture.ts'
import {H} from './plan.ts'
import R from '@dimforge/rapier3d-compat'
export const physics=R.init()
export function footprint(a:Item){
 let {x,z,r}=a
 const w=a.w*a.scale,d=a.d*a.scale
 if(a.act==='Open'&&a.on&&a.k!=='fridge'&&a.solid){
 const angle=r-Math.PI/2,sign=a.name==='Front door'?-1:1
 x+=sign*w*(Math.cos(angle)-Math.cos(r))/2
 z-=sign*w*(Math.sin(angle)-Math.sin(r))/2
 r=angle
 }
 return {x,z,r,w,d}
}
function stairs(x:number,z:number){return x>=-1.8&&x<=-.4&&z>=-1.4&&z<=4}
export function height(x:number,z:number,last:number){
 if(stairs(x,z))return (4-z)*.6
 if(last>H/2)return H
 if(Math.abs(x)<=8.1&&Math.abs(z)<=6.1)return 0
 if(Math.abs(x-1)<1.85&&z>=6&&z<8.14)return -.12*Math.max(0,Math.ceil((z-6.83)/.42))
 return -.48
}
export function blocked(x:number,z:number,y:number,objects:Item[]){
 if(Math.abs(x)>14.7||z>23||z< -14.7)return true
 if(y>=H-.01&&(Math.abs(x)>8.12||z< -7.78||z>7.58||z>6.08&&x<-.22))return true
 return objects.some(a=>{
 if(!a.solid||a.gone||a.y>=y+1.72||a.y+a.h*a.scale<=y+.08)return false
 const b=footprint(a)
 if(a.k==='tree')b.w=b.d=.38
 const dx=x-b.x,dz=z-b.z,c=Math.cos(b.r),s=Math.sin(b.r)
 return Math.max(0,Math.abs(dx*c-dz*s)-b.w/2)**2+Math.max(0,Math.abs(dx*s+dz*c)-b.d/2)**2<.19**2
 })
}
export function walk(pos:{x:number,z:number,y:number},dx:number,dz:number,objects:Item[]){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.064))
 for(let i=0;i<n;i++)for(const axis of [0,1]){
 const x=pos.x+(axis?0:dx/n),z=pos.z+(axis?dz/n:0),y=height(x,z,pos.y)
 if(Math.abs(y-pos.y)>.2)continue
 if(stairs(x,z)!==stairs(pos.x,pos.z)&&!axis)continue
 if(stairs(x,z)&&(x< -1.59||x>-.61))continue
 if(!blocked(x,z,y,objects))Object.assign(pos,{x,y,z})
 }
}
function cuboid(a:Item){
 const {x,z,w,d,r}=footprint(a)
 return {shape:new R.Cuboid(w*.49,a.h*a.scale*.48,d*.49),p:{x,y:a.y+a.h*a.scale/2,z},q:{x:0,y:Math.sin(r/2),z:0,w:Math.cos(r/2)}}
}
export function snap(a:Item,x:number,z:number,all:Item[]){
 let px=Math.round(x*20)/20,pz=Math.round(z*20)/20
 const w=(Math.abs(a.w*Math.cos(a.r))+Math.abs(a.d*Math.sin(a.r)))*a.scale
 const d=(Math.abs(a.w*Math.sin(a.r))+Math.abs(a.d*Math.cos(a.r)))*a.scale
 for(const o of all){
 if(o.f!==a.f||o.id===a.id||o.gone)continue
 if(o.name==='Wall'){
 if(o.r===0&&Math.abs(px-o.x)<o.w/2&&Math.abs(Math.abs(z-o.z)-(o.d+d)/2)<.13)pz=o.z+Math.sign(z-o.z)*((o.d+d)/2+.025)
 if(o.r!==0&&Math.abs(pz-o.z)<o.w/2&&Math.abs(Math.abs(x-o.x)-(o.d+w)/2)<.13)px=o.x+Math.sign(x-o.x)*((o.d+w)/2+.025)
 }else if(o.move&&Math.hypot(o.x-px,o.z-pz)<3){
 if(Math.abs(o.x-x)<.044)px=o.x
 if(Math.abs(o.z-z)<.044)pz=o.z
 }
 }
 return {x:px,z:pz}
}
export function valid(a:Item,all:Item[]){
 if(Math.abs(a.x)>14||Math.abs(a.z)>14||a.f===1&&(Math.abs(a.x)>7.95||a.z>7.65||a.z< -7.85||a.z>6&&a.x<-.35))return false
 if(stairs(a.x,a.z))return false
 if(a.f===0&&a.y>=0&&(Math.abs(a.x)>8||Math.abs(a.z)>6))return false
 const b=cuboid(a)
 return !all.some(o=>{
 if(o.gone||o.id===a.id||(!o.solid&&!o.move)||o.k==='rug'||a.k==='rug'&&o.move||Math.abs(o.x-a.x)+Math.abs(o.z-a.z)>o.w+o.d+a.w+a.d+3)return false
 const v=cuboid(o)
 return b.shape.intersectsShape(b.p,b.q,v.shape,v.p,v.q)
 })
}
