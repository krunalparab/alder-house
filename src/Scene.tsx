import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {Environment,useGLTF} from '@react-three/drei'
import * as T from 'three'
import {Suspense,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {ambientFloor,repeated} from './ambient'
import {build,animate} from './models'
import {controller} from './navigation'
import {get,set,useHouse} from './store'
import {rooms} from './plan'
import {physics} from './physics'
import type {Item} from './architecture'
const sky=[['#fff5e4',3.25,1.04,1],['#ffdaa8',3.6,.85,.76],['#ffae74',2.45,.58,.43],['#ff9168',.87,.31,.19],['#a5bbff',.39,.12,.053]] as const
const shadows=new T.PlaneGeometry(1,1)
const canvas=document.createElement('canvas');canvas.width=canvas.height=128
const ctx=canvas.getContext('2d')!,gradient=ctx.createRadialGradient(64,64,3,64,64,64)
gradient.addColorStop(0,'#190d07bf');gradient.addColorStop(.6,'#21130878');gradient.addColorStop(1,'#20160800')
ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})
function World(){
 const lib=useGLTF('/atelier.glb').scene
 const {camera,gl}=useThree()
 const {all,sun}=useHouse(s=>s.cfg),mode=useHouse(s=>s.mode),floor=rooms[useHouse(s=>s.room)][1],selected=useHouse(s=>s.selection),quality=useHouse(s=>s.quality)
 const [low,adapt]=useState(false)
 const fast=quality==='Eco'||quality==='Auto'&&low
 const group=useMemo(()=>new T.Group(),[]),cache=useRef(new Map<string,T.Group>())
 const [color,sunPower,env,bg]=sky[sun]
 const nav=useRef<ReturnType<typeof controller>|null>(null)
 const lights=useMemo(()=>Array.from({length:6},()=>new T.PointLight(0xffc894,0,7,2)),[])
 const lamps=useRef<Item[]>([]),moving=useRef<T.Group[]>([]),frames=useRef(0)
 const highlight=useMemo(()=>new T.Box3Helper(new T.Box3(),new T.Color('#ffa62e')) ,[])
 useLayoutEffect(()=>{
 nav.current=controller(camera as T.PerspectiveCamera,gl.domElement,group)
 physics.then(()=>set({ready:true}))
 gl.shadowMap.autoUpdate=false
 return ()=>nav.current?.stop()
 },[camera,gl,group])
 useLayoutEffect(()=>{
 const old=cache.current,next=new Map<string,T.Group>()
 group.clear();moving.current=[]
 lamps.current=all.filter(a=>!a.gone&&a.act==='Power'&&a.on)
 for(const a of all){
 if(a.gone)continue
 const prev=old.get(a.id)
 let obj=prev
 if(!obj||obj.userData.item!==a){
 obj=build(a,lib)
 if(prev&&a.act){
 obj.children[0].rotation.copy(prev.children[0].rotation)
 obj.children[0].position.copy(prev.children[0].position)
 if(a.k==='curtain')obj.children.forEach((c,i)=>{c.scale.copy(prev.children[i].scale);c.position.copy(prev.children[i].position)})
 }else animate(obj,10)
 if(a.solid&&a.move&&a.y%3.24<.02){
 const shadow=new T.Mesh(shadows,shade);shadow.scale.set(a.w*1.65,a.d*1.65,1);shadow.rotation.x=-Math.PI/2;shadow.position.y=.031;shadow.userData.ignore=true;obj.add(shadow)
 }
 }
 obj.visible=mode!=='Plan'||a.f===floor&&a.h<3.23&&!['fan','spot','pendant','tree'].includes(a.k)&&a.y<floor*3.24+2.85
 if(a.act)moving.current.push(obj)
 next.set(a.id,obj);group.add(obj)
 }
 cache.current=next;gl.shadowMap.needsUpdate=true
 const unbatch=repeated(group)
 const planes=(mode==='Plan'?[floor]:[0,1]).map(i=>ambientFloor(all,i))
 for(const p of planes)group.add(p)
 return ()=>{unbatch();for(const p of planes){p.geometry.dispose();p.material.map?.dispose();p.material.dispose()}}
 },[all,lib,mode,floor,gl,group,sun,quality,fast])
 useLayoutEffect(()=>{gl.setPixelRatio(fast?.78:Math.min(devicePixelRatio,quality==='High'?2:1.4))},[fast,quality,gl])
 useFrame((_,delta)=>{
 nav.current?.tick(Math.min(delta,.095))
 for(const obj of moving.current)animate(obj,Math.min(delta,.12))
 if(frames.current%40===0)gl.shadowMap.needsUpdate=true
 const target=cache.current.get(selected)
 highlight.visible=!!target
 if(target)highlight.box.setFromObject(target)
 if(++frames.current%120===0&&quality==='Auto'&&delta>.045)adapt(true)
 const pos=camera.position
 const dist=(a:Item)=>(a.x-pos.x)**2+(a.z-pos.z)**2+9*(a.y-pos.y)**2
 const active=lamps.current.slice().sort((a,b)=>dist(a)-dist(b))
 lights.forEach((light,i)=>{
 const a=active[i];if(!a||fast&&i>2){light.intensity=0;return}
 light.position.set(a.x,a.y+(a.k==='lamp'?.31:a.k==='bollard'?.78:a.name==='Stone uplight'?.29:-.16),a.z)
 light.color.set(a.temp<3000?'#ffb567':a.temp<4200?'#ffdaac':a.temp<5400?'#fff4df':'#def0ff')
 light.intensity=(a.k==='lamp'?3:a.k==='bollard'?2.7:6)*a.level/75
 })
 })
 return <>
 <Environment files="/forest_slope_1k.hdr" background backgroundBlurriness={.055} environmentIntensity={env*.68} backgroundIntensity={bg}/>
 <hemisphereLight args={['#fff6ee','#e8c49e',env*1.07]}/>
 <directionalLight position={[8,14-sun*2,12]} color={color} intensity={sunPower} castShadow shadow-mapSize-width={fast?1024:2048} shadow-mapSize-height={fast?1024:2048} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-bottom={-13} shadow-camera-top={13} shadow-normalBias={.018} shadow-bias={-.00024}/>
 {lights.map(l=><primitive object={l} key={l.uuid}/>)}
 <primitive object={group} dispose={null}/><primitive object={highlight}/>
 </>
}
export default function Scene(){
 const active=useHouse(s=>s.inside)
 return <Canvas frameloop={active?'always':'demand'} shadows="percentage" gl={{antialias:true,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.04}} camera={{fov:69,near:.035,far:130,position:[1,1.5,14]}} fallback={<p>Enable WebGL 2 to view this house.</p>}>
 <Suspense fallback={null}><World/></Suspense>
 </Canvas>
}
