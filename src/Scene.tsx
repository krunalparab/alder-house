import {Effects} from './Effects'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {Backdrop} from './Backdrop'
import * as T from 'three'
import {Suspense,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {ambientFloor,repeated} from './ambient'
import {build,animate} from './models'
import {controller} from './navigation'
import {get,set,useHouse} from './store'
import {rooms} from './plan'
import {physics} from './physics'
import {baked,dusk} from './materials'
import {useLibrary} from './library'
import type {Item} from './architecture'
const sky=[['#fff5e4',3.25,1.04,1],['#fff2de',2.68,1.09,.69],['#ffae74',2.45,.58,.43],['#ffaf86',.42,.28,.16],['#a5bbff',.39,.12,.053]] as const
const shadows=new T.PlaneGeometry(1,1)
const canvas=document.createElement('canvas');canvas.width=canvas.height=128
const ctx=canvas.getContext('2d')!,gradient=ctx.createRadialGradient(64,64,3,64,64,64)
gradient.addColorStop(0,'#130c08ef');gradient.addColorStop(.61,'#201709a0');gradient.addColorStop(1,'#20160800')
ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})
function World(){
 const lib=useLibrary()
 const {camera,gl}=useThree()
 const {all,sun}=useHouse(s=>s.cfg),mode=useHouse(s=>s.mode),floor=rooms[useHouse(s=>s.room)][1],selected=useHouse(s=>s.selection),quality=useHouse(s=>s.quality)
 const [low,adapt]=useState(false)
 const fast=quality==='Performance'||quality==='Balanced'&&low
 const group=useMemo(()=>new T.Group(),[]),cache=useRef(new Map<string,T.Group>())
 const [color,sunPower,env,bg]=sky[sun]
 dusk.value=[0,.16,.62,1,.8][sun]
 const nav=useRef<ReturnType<typeof controller>|null>(null)
 const lights=useMemo(()=>Array.from({length:8},()=>new T.PointLight(0xffc894,0,7,2)),[])
 const shadowTimer=useRef(0)
 const lamps=useRef<Item[]>([]),moving=useRef<T.Group[]>([]),frames=useRef(0)
 const highlight=useMemo(()=>new T.Box3Helper(new T.Box3(),new T.Color('#ffa62e')) ,[])
 useLayoutEffect(()=>{
 nav.current=controller(camera as T.PerspectiveCamera,gl.domElement,group)
 Promise.all([physics,baked]).then(()=>set({ready:true}))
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
 const shadow=new T.Mesh(shadows,shade);shadow.scale.set(a.w*1.84,a.d*1.84,1);shadow.rotation.x=-Math.PI/2;shadow.position.y=.031;shadow.renderOrder=2;shadow.userData.ignore=true;obj.add(shadow)
 }
 }
 obj.visible=mode!=='Plan'||a.f===floor&&a.h<3.23&&!['fan','spot','pendant','tree'].includes(a.k)&&a.y<floor*3.24+2.85
 if(a.act)moving.current.push(obj)
 next.set(a.id,obj);group.add(obj)
 }
 cache.current=next;gl.shadowMap.needsUpdate=true;shadowTimer.current=1.25
 const unbatch=repeated(group)
 const planes=(mode==='Plan'?[floor]:[0,1]).map(i=>ambientFloor(all,i))
 for(const p of planes)group.add(p)
 return ()=>{unbatch();for(const p of planes){p.geometry.dispose();p.material.map?.dispose();p.material.dispose()}}
 },[all,lib,mode,floor,gl,group,sun,quality,fast])
 useLayoutEffect(()=>{gl.setPixelRatio(fast?.76:quality==='High'?Math.min(Math.max(1,devicePixelRatio),1.5):1)},[fast,quality,gl])
 useFrame((_,delta)=>{
 nav.current?.tick(Math.min(delta,.095))
 for(const obj of moving.current)animate(obj,Math.min(delta,.12))
 shadowTimer.current-=Math.min(delta,.12)
 if(frames.current%6===0&&(shadowTimer.current>0||moving.current.some(obj=>{
 const item=obj.userData.item as Item
 return item.act==='Spin'&&item.on
 })))gl.shadowMap.needsUpdate=true
 const target=cache.current.get(selected)
 highlight.visible=!!target
 if(target)highlight.box.setFromObject(target)
 if(++frames.current%120===0&&quality==='Balanced'&&delta>.045)adapt(true)
 const pos=camera.position
 const dist=(a:Item)=>(a.x-pos.x)**2+(a.z-pos.z)**2+4*(a.y-pos.y)**2+(a.k==='bollard'?8:0)
 const active=lamps.current.slice().sort((a,b)=>dist(a)-dist(b))
 lights.forEach((light,i)=>{
 const a=active[i];if(!a||fast&&i>2){light.intensity=0;return}
 light.position.set(a.x,a.y+(a.k==='lamp'?.31:a.k==='bollard'?.58:a.name==='Stone uplight'?.29:-.16),a.z)
 light.color.set(a.temp<3000?'#ffb567':a.temp<4200?'#ffe4c0':a.temp<5400?'#fff4df':'#def0ff')
 const edge=active[fast?3:8]
 const fade=edge?.id?T.MathUtils.smoothstep(dist(edge)-dist(a),0,3):1
 light.intensity=fade*(a.k==='lamp'?1.1:a.k==='bollard'?1.85:a.k==='pendant'?2.3:3.45)*a.level/75
 })
 })
 return <>
 {!fast&&<Effects high={quality==='High'}/>}
 <Backdrop env={env} bg={bg}/>
 <hemisphereLight args={['#fff6ee','#e8c49e',env*1.33]}/>
 <directionalLight position={[11,12-sun*2,19]} color={color} intensity={sunPower} castShadow shadow-mapSize-width={fast?1024:quality==='High'?4096:2048} shadow-mapSize-height={fast?1024:quality==='High'?4096:2048} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-bottom={-13} shadow-camera-top={13} shadow-normalBias={.012} shadow-bias={-.00012} shadow-radius={3}/>
 {lights.map(l=><primitive object={l} key={l.uuid}/>)}
 <primitive object={group} dispose={null}/><primitive object={highlight}/>
 </>
}
export default function Scene(){
 const active=useHouse(s=>s.inside)
 return <Canvas frameloop={active?'always':'demand'} shadows="percentage" gl={{antialias:true,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.06}} camera={{fov:58,near:.035,far:130,position:[1,1.5,14]}} fallback={<p>Enable WebGL 2 to view this house.</p>}>
 <Suspense fallback={null}><World/></Suspense>
 </Canvas>
}
