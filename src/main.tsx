import React,{Suspense,lazy,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight,ArrowRight,ArrowLeft,MapPin,BedDouble,Bath,Layers,Maximize,Minimize,Play,Compass,Map,Sun,Settings2,Undo2,Redo2,Save,X,Footprints,SquarePen,Building2,House,Orbit,Scan,ChevronRight,RotateCcw,MousePointer2,Pause,PanelLeft,ArrowUp,ArrowDown,VolumeX,Volume2} from 'lucide-react'
import {get,set,go,save,restore,useHouse,undo,commit,times,toast} from './store'
import {rooms,locate} from './plan'
import {keys} from './navigation'
import {Inspector} from './Inspector'
import './style.css'
const Scene=lazy(()=>import('./Scene'))
class Boundary extends React.Component<{children:React.ReactNode}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<div className="error">Couldn’t open the 3D view. Check WebGL and <button onClick={()=>location.reload()}>Retry</button></div>:this.props.children}
}
function Brand(){return <button className="brand" aria-label="Alder House home" onClick={()=>{document.exitPointerLock?.();set({inside:false,tour:false,menu:'',selection:''})}}><svg width="44" height="40" viewBox="0 0 46 40" fill="none" stroke="currentColor" strokeWidth="1.65"><path d="M2 36V15L22 3l21 12v21H30V18l-8-5-9 5v18H2Z M22 3v33 M13 36l9-6 8 6"/></svg>FORMA</button>}
function Full(){
 const [full,toggle]=useState(false)
 React.useEffect(()=>{const on=()=>toggle(!!document.fullscreenElement);document.addEventListener('fullscreenchange',on);return()=>document.removeEventListener('fullscreenchange',on)},[])
 return <button className="circle" title="Full screen" onClick={()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>toast('Full screen unavailable'))}>{full?<Minimize/>:<Maximize/>}</button>
}
let audio:AudioContext
function Sound(){
 const [on,toggle]=useState(false)
 return <button className="circle" title={on?'Mute ambience':'Play ambience'} onClick={()=>{
 if(!audio){
 audio=new AudioContext()
 for(const freq of [110,164.81,220,277.18,329.63]){
 const osc=audio.createOscillator(),gain=audio.createGain(),slow=audio.createOscillator(),mix=audio.createGain()
 osc.frequency.value=freq;gain.gain.value=.012;slow.frequency.value=.03+freq*.00026;mix.gain.value=.011
 slow.connect(mix).connect(gain.gain);osc.connect(gain).connect(audio.destination);slow.start();osc.start()
 }
 }
 if(on)audio.suspend();else audio.resume()
 toggle(!on)
 }}>{on?<Volume2/>:<VolumeX/>}</button>
}
function menu(m:string){document.exitPointerLock?.();set({menu:get().menu===m?'':m,selection:'',tour:false})}
function Plans(){
 const [floor,update]=useState(0)
 return <div className="veil" onClick={()=>menu('Plans')}><section className="plans" onClick={e=>e.stopPropagation()}>
 <div className="row">{['Ground floor','Upper floor'].map((n,i)=><button className={floor===i?'dark':''} key={n} onClick={()=>update(i)}>{n}</button>)}<button title="Close plans" onClick={()=>menu('Plans')}><X/></button></div>
 <img src={floor?'/upper.svg':'/ground.svg'} alt="Dimensioned floor plan"/>
 <button className="dark full" onClick={()=>go(floor?10:2,'Plan')}>Explore in 3D <ArrowUpRight/></button></section></div>
}
function Welcome(){
 return <main className="welcome">
 <section className="intro">
 <div className="address"><MapPin/> Bengaluru, India</div>
 <h1>Alder House</h1>
 <div className="stats"><span><BedDouble/>4 Bedrooms</span><span><Bath/>3 Bathrooms</span><span><Layers/>2 Floors</span><span><Scan/>384 m²</span></div>
 <div className="actions"><button className="primary" onClick={()=>go(2)}>Enter House <ArrowRight/></button><button className="glass" onClick={()=>go(0)}><Compass/>Explore Exterior</button><button className="tour" onClick={()=>go(0,'Walk',true)}><Play/>Start Guided Tour</button></div>
 </section>
 </main>
}
function Rooms(){
 const s=useHouse()
 return <aside className="panel left"><div className="row"><h2>Explore</h2><button aria-label="Close" onClick={()=>menu('Rooms')}><X/></button></div>
 <button className="dark full" onClick={()=>go(0,'Walk',true)}><Play/>Start Guided Tour</button>
 <button className="full" onClick={()=>menu('Plans')}><Map/>Floor plans</button>
 {['Ground floor','Upper floor','Outside'].map((title,f)=><section key={f}><small>{title}</small>
 {rooms.map(([n,l],i)=>([0,1,19].includes(i)?2:l)===f&&<button className={'room '+(s.room===i?'current':'')} key={i} onClick={()=>go(i,s.mode==='Plan'&&f!==2?'Plan':'Walk')}>{n}<ChevronRight/></button>)}</section>)}
 </aside>
}
function Options(){
 const s=useHouse()
 return <aside className="panel right"><div className="row"><h2>{s.menu}</h2><button onClick={()=>menu(s.menu)}><X/></button></div>
 {s.menu==='Lighting'?times.map((n,i)=><button className={'room '+(s.cfg.sun===i?'current':'')} key={n} onClick={()=>commit({...s.cfg,sun:i})}><Sun/>{n}</button>):<>
 <label>Graphics quality<select value={s.quality} onChange={e=>{set({quality:e.target.value});localStorage.setItem('quality',e.target.value)}}>{['High','Balanced','Performance'].map(n=><option key={n}>{n}</option>)}</select></label>
 <button className="room" onClick={()=>go(s.room)}>Reset position<RotateCcw/></button>
 <button className="room" onClick={()=>restore()}>Open saved house<House/></button>
 <button className="room" onClick={()=>restore(true)}>Restore original<Undo2/></button>
 <button className="room" onClick={()=>menu('Plans')}>View plans<Map/></button>
 <button className="room" onClick={()=>set({inside:false,menu:'',tour:false})}>Return to cover<ArrowLeft/></button></>}
 </aside>
}
function Viewer(){
 const s=useHouse(),[name,f]=rooms[s.room],sel=s.cfg.all.find(a=>a.id===s.selection&&!a.gone)
 return <>
 <nav className="bar">
 <button title="Rooms" onClick={()=>menu('Rooms')}><PanelLeft/><span>Rooms</span></button>
 <div className="loc"><small>Alder House · {f?'Upper':'Ground'}</small><strong>{name}</strong></div>
 <div className="modes">{([['Walk',Footprints],['Edit',SquarePen],['Structure',Building2],['Orbit',Orbit],['Plan',Layers]] as const).map(([m,I])=><button title={m} key={m} className={s.mode===m?'dark':''} onClick={()=>['Walk','Edit','Structure'].includes(s.mode)&&['Walk','Edit','Structure'].includes(m)?set({mode:m,tour:false,menu:''}):go(s.room,m)}><I/><span>{m}</span></button>)}</div>
 <div className="tools"><button title="Undo" disabled={!s.past.length} onClick={()=>undo()}><Undo2/></button><button title="Redo" disabled={!s.future.length} onClick={()=>undo(true)}><Redo2/></button><button title="Lighting" onClick={()=>menu('Lighting')}><Sun/></button><button title="Settings" onClick={()=>menu('Settings')}><Settings2/></button><button title="Save" onClick={save}><Save/><span>Save</span></button></div>
 </nav>
 {s.menu==='Rooms'?<Rooms/>:s.menu&&s.menu!=='Plans'?<Options/>:sel?<Inspector o={sel}/>:null}
 {s.mode==='Walk'&&<div className="aim"/>}
 {s.mode!=='Walk'&&s.mode!=='Orbit'&&!sel&&!s.menu&&<select className="picker" value="" aria-label="Choose object" onChange={e=>set({selection:e.target.value})}><option value="">Select in {name}</option>{s.cfg.all.filter(a=>!a.gone&&[0,.2,-.2].some(t=>locate(a.x+t*Math.sin(a.r),a.z+t*Math.cos(a.r),a.f)===s.room)&&(s.mode!=='Edit'||a.move||a.act)).map(a=><option key={a.id} value={a.id}>{a.name} · {a.id.split('-').pop()}</option>)}</select>}
 <div className="bottom">{s.tour?<><button onClick={()=>go((s.room+rooms.length-1)%rooms.length,'Walk',true)}><ArrowLeft/></button><button onClick={()=>set({tour:false})}><Pause/>Stop tour</button><button onClick={()=>go((s.room+1)%rooms.length,'Walk',true)}><ArrowRight/></button></>:<>
 <span>{s.mode==='Plan'||s.mode==='Orbit'?'Drag to orbit · Scroll to zoom':s.mode==='Edit'?'Drag furniture · Click to inspect':'WASD move · Shift run · Drag to look · Scroll to zoom · E interact'}</span>
 <button title="Lock mouse · Esc to release" onClick={()=>document.querySelector('canvas')?.requestPointerLock()?.catch(()=>toast('Drag to look'))}><MousePointer2/>F</button>
 </>}<Full/></div>
 <div className="touch">{([['KeyA',ArrowLeft],['KeyW',ArrowUp],['KeyS',ArrowDown],['KeyD',ArrowRight]] as const).map(([key,I])=><button key={key} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.add(key)}} onLostPointerCapture={()=>keys.delete(key)}><I/></button>)}</div>
 {!s.ready&&<div className="loading"><div className="spinner"/>Preparing Alder House</div>}
 </>
}
function App(){
 const s=useHouse()
 return <>
 <div className="world"><Boundary><Suspense fallback={null}><Scene/></Suspense></Boundary></div>
 {!s.inside&&<Welcome/>}
 <header className={s.inside?'hidden':''}><Brand/><div><button className="glass" onClick={()=>menu('Plans')}><Map/>Floor plans</button><Sound/><Full/></div></header>
 {s.inside&&<Viewer/>}
 {s.menu==='Plans'&&<Plans/>}
 {s.msg&&<div role="status">{s.msg}</div>}
 </>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>)
