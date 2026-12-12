import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export function roofGeometry(finish:string){
 const batches=new Map<string,T.BufferGeometry[]>()
 function add(m:string,geo:T.BufferGeometry){
 if(!batches.has(m))batches.set(m,[])
 batches.get(m)!.push(geo.index?geo.toNonIndexed():geo)
 }
 function block(m:string,x:number,y:number,z:number,w:number,h:number,d:number,a=0){
 const geo=new T.BoxGeometry(w,h,d)
 const {normal,uv}=geo.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(normal.getX(i)?d:w)*.5,uv.getY(i)*(normal.getY(i)?d:h)*.5)
 add(m,geo.rotateZ(a).translate(x,y,z))
 }
 block('black',0,.14,0,17.42,.28,15.89)
 block('zinc',0,.31,0,17.43,.075,15.92)
 for(const [cx,r,h,z0,z1] of [[-4.65,3.02,3.63,-6.53,6.72],[3.64,3.35,4.14,-6.5,7.42]]){
 const face=cx<0?finish:'siding',length=z1-z0,mid=(z0+z1)/2
 const profile=new T.Shape()
 profile.moveTo(-r,0);profile.lineTo(r,0);profile.lineTo(0,h);profile.closePath()
 const core=new T.ExtrudeGeometry(profile,{depth:length,bevelEnabled:false})
 const uv=core.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.55,uv.getY(i)*.55)
 add(face,core.translate(cx,.32,z0))
 if(cx>0)for(let i=-9;i<=9;i++){
 const x=i*.337,ht=h*(1-Math.abs(x)/r)
 block(face,cx+x,.32+ht/2,z1+.023,.041,ht,.045)
 }
 else block('zinc',cx,1.97,z1+.024,.105,1.12,.055)
 const angle=Math.atan2(h,r),sl=Math.hypot(h,r)
 for(const sign of [-1,1]){
 const a=-angle*sign,x=cx+sign*r/2,y=.37+h/2
 block('zinc',x,y,mid,sl+.3,.152,length+.58,a)
 for(let z=z0-.18;z<z1+.25;z+=.416)block('black',x,y+.151,z,sl+.28,.058,.029,a)
 for(const z of [z0-.29,z1+.29])block('black',x,y,z,sl+.32,.24,.105,a)
 block('black',cx+sign*(r+.12),.25,mid,.18,.16,length+.62)
 }
 block('zinc',cx,h+.4,mid,.19,.18,length+.67)
 }
 const parts=new Map<string,T.BufferGeometry>()
 for(const [m,geos] of batches){
 const merged=mergeGeometries(geos)
 parts.set(m,merged)
 for(const geo of geos)geo.dispose()
 }
 return parts
}
