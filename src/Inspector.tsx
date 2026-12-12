import {X,Copy,Trash2,RotateCcw,RotateCw,Minus,Plus,ArrowDown,ArrowUp,ArrowRight,ArrowLeft} from 'lucide-react'
import {change,copy,operate,reset,set,useHouse} from './store'
import {palette} from './materials'
import {H} from './plan'
import type {Item} from './architecture'
export function Inspector({o}:{o:Item}){
 const mode=useHouse(s=>s.mode)
 const movable=o.move&&mode==='Edit',allow=movable||!!o.act||mode==='Structure'
 const transform=(p:Partial<Item>)=>change(o,p,true)
 const num=(v:number)=>v.toFixed(2)
 const action=o.act==='Close'?o.on?'Open':'Close':['Open','Slide'].includes(o.act)?o.on?'Close':'Open':o.on?'Switch off':'Switch on'
 return <aside className="panel inspector">
 <div className="row"><small>{o.move?'FURNISHING':o.act?'FIXTURE':'ARCHITECTURE'}</small><button aria-label="Close inspector" onClick={()=>set({selection:''})}><X/></button></div>
 <h2>{o.name}</h2>
 <div className="readout"><span>Size · m</span>{[o.w,o.h,o.d].map(n=>num(n*o.scale)).join(' × ')}
 <span>X / Y / Z</span>{[o.x,o.y,o.z].map(num).join(' · ')}
 <span>Rotation</span>{Math.round(o.r*180/Math.PI)}°</div>
 {o.act&&<button className="dark full" onClick={()=>operate(o)}>{action} {['Spin','Water','Heat','Screen','Brew'].includes(o.act)?o.act.toLowerCase():''}</button>}
 {['Power','Spin'].includes(o.act)&&<label>{o.act==='Spin'?'Speed':'Brightness'} · {o.level}%<input type="range" min="5" max="100" value={o.level} onChange={e=>change(o,{level:+e.target.value})}/></label>}
 {o.act==='Power'&&<label>Temperature · {o.temp} K<input type="range" min="2200" max="6500" step="100" value={o.temp} onChange={e=>change(o,{temp:+e.target.value})}/></label>}
 {(!allow||o.move&&!movable)&&<button className="dark full" onClick={()=>set(s=>({mode:o.move?'Edit':'Structure',...(['Plan','Orbit'].includes(s.mode)?{visit:s.visit+1,dest:s.room}:{})}))}>{o.move?'Edit furniture':'Edit architectural finish'}</button>}
 {allow&&<>
 <label>Material<select value={o.m} onChange={e=>change(o,{m:e.target.value,color:undefined})}>{[...new Set([o.m,'linen','leather','tile','basalt','walnut','sand','clay','sage','oak','floor','marble','stone','plaster','black','brass','chrome','cream','glass'])].map(m=><option key={m} value={m}>{m==='floor'?'Parquet':m}</option>)}</select></label>
 <label>Colour</label><div className="swatches">{['#ede0c8','#b18f6a','#ae5940','#647968','#334653','#302c29'].map(color=><button key={color} aria-label={color} style={{background:color}} onClick={()=>change(o,{color})}/>)}<input aria-label="Custom colour" type="color" value={o.color||palette[o.m]} onChange={e=>change(o,{color:e.target.value})}/></div>
 {movable&&<>
 <label>Move · drag or step 10 cm</label>
 <div className="group">{([[ArrowLeft,-1,0],[ArrowUp,0,-1],[ArrowDown,0,1],[ArrowRight,1,0]] as const).map(([Icon,x,z],i)=><button key={i} aria-label={['Left','North','South','Right'][i]} onClick={()=>transform({x:o.x+x*.1,z:o.z+z*.1})}><Icon/></button>)}
 <button aria-label="Rotate" onClick={()=>transform({r:o.r+Math.PI/12})}><RotateCw/></button></div>
 <div className="group"><button aria-label="Smaller" onClick={()=>transform({scale:Math.max(.5,o.scale-.1)})}><Minus/></button>{Math.round(o.scale*100)}%<button aria-label="Larger" onClick={()=>transform({scale:Math.min(1.6,o.scale+.1)})}><Plus/></button><button onClick={()=>transform({y:H*o.f})}>Floor</button></div>
 {['sofa','armchair','chair'].includes(o.k)&&<label>Replace seating<select value={o.k} onChange={e=>{
 const k=e.target.value,[w,h,d]=k==='sofa'?[2.89,.98,1.02]:k==='chair'?[.55,.92,.56]:[1.13,.98,1.02]
 transform({k,name:k[0].toUpperCase()+k.slice(1),w,h,d})}}><option value="chair">Chair</option><option value="armchair">Armchair</option><option value="sofa">Sofa</option></select></label>}
 </>}
 <div className="group"><button onClick={()=>reset(o)}><RotateCcw/>Reset</button>{movable&&<><button aria-label="Duplicate" onClick={()=>copy(o)}><Copy/></button><button aria-label="Delete" onClick={()=>{change(o,{gone:true});set({selection:''})}}><Trash2/></button></>}</div>
 </>}
 </aside>
}
