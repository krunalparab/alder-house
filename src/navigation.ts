import * as T from 'three'
import {rooms,H,locate} from './plan'
import {walk,height,snap} from './physics'
import {set,get,operate,change,toast,go,undo} from './store'
import type {Item} from './architecture'
export const keys=new Set<string>()
export const feet={x:0,z:0,y:0}
export function controller(camera:T.PerspectiveCamera,canvas:HTMLCanvasElement,world:T.Group){
 let yaw=0,pitch=0,visit=-1,elapsed=0,radius=23,held=false,travel=0,px=0,py=0,drag:T.Group|null=null,move=false
 const ray=new T.Raycaster(),cursor=new T.Vector2(),plane=new T.Plane(),delta=new T.Vector3(),point=new T.Vector3()
 const events=new AbortController(),signal=events.signal
 const free=()=>['Walk','Edit','Structure'].includes(get().mode)
 function pick(e?:PointerEvent){
 const b=canvas.getBoundingClientRect()
 if(!e||document.pointerLockElement)cursor.set(0,0)
 else cursor.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)
 ray.setFromCamera(cursor,camera)
 const hit=ray.intersectObjects(world.children.filter(o=>o.visible),true).find(h=>!(h.object instanceof T.Line)&&h.object.userData.ignore!==true&&!h.object.userData.batched)
 let target=hit?.instanceId!==undefined?hit.object.userData.sources[hit.instanceId] as T.Object3D:hit?.object
 while(target&&!target.userData.item)target=target.parent||undefined
 return target as T.Group|undefined
 }
 function select(t?:T.Group){
 const o=t?.userData.item as Item
 set({selection:o?.id||'',menu:'',tour:false})
 if(document.pointerLockElement)document.exitPointerLock()
 }
 function press(e:KeyboardEvent){
 if((e.target as HTMLElement).matches('input,select,textarea'))return
 if(e.code==='Escape'){set({selection:'',menu:'',tour:false});document.exitPointerLock?.();return}
 if(e.ctrlKey&&e.code==='KeyZ'){e.preventDefault();undo(e.shiftKey);return}
 if(e.repeat)return
 if(e.code==='KeyE'){
 const t=pick(),o=t?.userData.item as Item
 if(o?.act)operate(o);else select(t)
 }
 if(e.code==='KeyF')canvas.requestPointerLock()?.catch(()=>toast('Drag to look around'))
 if(e.code==='KeyR')go(get().room)
 keys.add(e.code)
 }
 window.addEventListener('keydown',press,{signal})
 window.addEventListener('keyup',e=>keys.delete(e.code),{signal})
 window.addEventListener('blur',()=>keys.clear(),{signal})
 canvas.addEventListener('pointerdown',e=>{
 if(document.pointerLockElement){select(pick());return}
 canvas.setPointerCapture(e.pointerId)
 held=true;px=e.clientX;py=e.clientY;travel=0
 const t=pick(e),o=t?.userData.item as Item
 if(get().mode==='Edit'&&o?.move&&t){
 drag=t;plane.set(new T.Vector3(0,1,0),-o.y)
 if(!ray.ray.intersectPlane(plane,point)){drag=null;return}
 delta.copy(t.position).sub(point)
 }
 },{signal})
 canvas.addEventListener('pointermove',e=>{
 if(!held&&!document.pointerLockElement)return
 const dx=document.pointerLockElement?e.movementX:e.clientX-px,dy=document.pointerLockElement?e.movementY:e.clientY-py
 px=e.clientX;py=e.clientY;travel+=Math.abs(dx)+Math.abs(dy)
 if(drag){
 const b=canvas.getBoundingClientRect()
 ray.setFromCamera(cursor.set((px-b.left)/b.width*2-1,1-(py-b.top)/b.height*2),camera)
 if(ray.ray.intersectPlane(plane,point)){
 point.add(delta);drag.position.x=Math.round(point.x*20)/20;drag.position.z=Math.round(point.z*20)/20
 }
 }else{
 yaw-=dx*.003;pitch=T.MathUtils.clamp(pitch-dy*.003,-1.54,free()?1.4:-.035)
 }
 },{signal})
 function end(e:PointerEvent){
 if(!held)return
 held=false
 if(drag){
 const t=drag,o=t.userData.item as Item
 if(travel>4&&e.type==='pointerup'){
 const {x,z}=t.position
 t.position.set(o.x,o.y,o.z)
 change(o,snap(o,x,z,get().cfg.all),true)
 }else t.position.set(o.x,o.y,o.z)
 select(t);drag=null
 }else if(travel<5&&e.type==='pointerup')select(pick(e))
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,end as EventListener,{signal})
 canvas.addEventListener('wheel',e=>{if(!free())radius=T.MathUtils.clamp(radius+e.deltaY*.012,4,42);else {camera.fov=T.MathUtils.clamp(camera.fov+e.deltaY*.035,27,78);camera.updateProjectionMatrix()}},{signal})
 const velocity=new T.Vector3(),direction=new T.Vector3(),focus=new T.Vector3()
 function tick(dt:number){
 const state=get(),{room,mode,dest,cfg,tour}=state
 if(!state.inside)return
 const [,floor,x,z,tx,tz]=rooms[dest]
 if(visit!==state.visit){
 visit=state.visit;elapsed=0;velocity.set(0,0,0)
 camera.fov=!free()?69:dest===0?51:[6,8,15,16].includes(dest)?66:58
 camera.clearViewOffset()
 if(dest===0&&free()&&camera.aspect>.8)camera.setViewOffset(camera.aspect*1000,1000,0,-188,camera.aspect*1000,1000)
 camera.updateProjectionMatrix()
 Object.assign(feet,{x,z,y:height(x,z,floor*H)})
 yaw=Math.atan2(x-tx,z-tz);pitch=dest===0?(camera.aspect>.8?.031:.224):dest===9?.32:dest===19?.17:dest===1?.046:[8,15,16].includes(dest)?-.21:-.105
 radius=mode==='Plan'?Math.max(13,14/camera.aspect):23
 if(!free()){pitch=mode==='Plan'?-Math.PI/2:-.3;yaw=mode==='Plan'?0:.47}
 }
 elapsed+=dt
 if(tour){
 if(elapsed>5.8){
 if(dest===rooms.length-1)set({tour:false})
 else go(dest+1,'Walk',true)
 }
 }
 if(!free()){
 focus.set(0,mode==='Plan'?floor*H+1:2.6,0)
 camera.position.set(Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(radius).add(focus)
 camera.rotation.set(pitch,yaw,0,'YXZ');return
 }
 const v=(a:string,b:string)=>Number(keys.has(a))-Number(keys.has(b))
 const forward=v('KeyW','KeyS')+v('ArrowUp','ArrowDown'),right=v('KeyD','KeyA')+v('ArrowRight','ArrowLeft')
 move=!!(forward||right)
 if(move&&camera.view?.enabled){camera.clearViewOffset();pitch+=.177}
 if(move||velocity.lengthSq()>.0001){
 if(tour)set({tour:false})
 direction.set(right,0,-forward).normalize().applyAxisAngle(T.Object3D.DEFAULT_UP,yaw).multiplyScalar(keys.has('ShiftLeft')?3.55:1.78)
 velocity.lerp(direction,1-Math.exp(-dt*13))
 walk(feet,velocity.x*dt,velocity.z*dt,cfg.all)
 const next=locate(feet.x,feet.z,feet.y>=H-.01?1:0)
 if(next!==room)set({room:next})
 }
 camera.position.set(feet.x,feet.y+1.59,feet.z);camera.rotation.set(pitch,yaw,0,'YXZ')

 }
 return {tick,stop:()=>{events.abort();keys.clear()}}
}
