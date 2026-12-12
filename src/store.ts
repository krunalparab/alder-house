import {create} from 'zustand'
import {items} from './furniture.ts'
import type {Item} from './architecture.ts'
import {locate} from './plan.ts'
import {valid} from './physics.ts'
export const times=['Daylight','Afternoon','Sunset','Evening','Night']
type Config={all:Item[],sun:number}
type Mode='Walk'|'Edit'|'Structure'|'Orbit'|'Plan'
type State={cfg:Config,past:Config[],future:Config[],mode:Mode,room:number,selection:string,menu:string,visit:number,dest:number,tour:boolean,ready:boolean,inside:boolean,quality:string,msg:string}
const base={all:items,sun:1},key='alder-v1'
function read(k:string):Config|null{
 try{
 const cfg=JSON.parse(localStorage.getItem(k)||'null') as Config|null
 if(!cfg?.all||cfg.all.some(o=>o.name==='Raised border'))return cfg
 // Carry existing edits forward. Add the new trim and lining records once.
 const byId=new Map(cfg.all.map(a=>[a.id,a]))
 const legacy:Record<string,string>={'Kitchen floor':'marble','Foyer floor':'marble','Bathroom tile':'marble','East bathroom tile':'marble','West bathroom tile':'marble','Worktop':'marble','Island counter':'marble','Backsplash':'marble','Coffee table':'marble','Driveway':'limestone','Paving':'stone','Porch step':'stone','Dining table':'oak','Boundary':'stone'}
 for(const item of items){
 const prior=byId.get(item.id)
 if(!prior){cfg.all.push(item);continue}
 if(!prior.color&&legacy[item.name]===prior.m)prior.m=item.m
 }
 return cfg
 }catch{return null}
}
export const useHouse=create<State>(()=>({cfg:read(key)||base,past:[],future:[],mode:'Walk',room:0,selection:'',menu:'',dest:0,visit:0,tour:false,ready:false,inside:false,quality:({Auto:'Balanced',Eco:'Performance'} as Record<string,string>)[localStorage.getItem('quality')||'']||localStorage.getItem('quality')||'High',msg:''}))
export const get=useHouse.getState,set=useHouse.setState
let timer:number
export function toast(msg:string){set({msg});clearTimeout(timer);timer=window.setTimeout(()=>set({msg:''}),2600)}
function persist(cfg:Config,k=key){try{localStorage.setItem(k,JSON.stringify(cfg));return true}catch{toast('Browser storage unavailable');return false}}
export function commit(cfg:Config){
 set(s=>({past:[...s.past.slice(-39),s.cfg],future:[],cfg}));persist(cfg)
}
export function undo(redo=false){
 const {cfg,past,future}=get(),a=redo?future:past,b=redo?past:future
 if(!a.length)return
 const next=a.at(-1)!
 set({cfg:next,past:redo?[...b,cfg]:a.slice(0,-1),future:redo?a.slice(0,-1):[...b,cfg],selection:''});persist(next)
}
export function save(){if(persist(get().cfg,key+'-save'))toast('House saved on this device')}
export function restore(defaults=false){
 const data=defaults?base:read(key+'-save')
 if(!data)return toast('Save a version first')
 commit(data);set({selection:'',menu:''});toast(defaults?'Original house restored':'Saved version restored')
}
export function change(o:Item,p:Partial<Item>,check=false){
 const {cfg}=get(),next={...o,...p}
 if(check&&!valid(next,cfg.all)){toast('Blocked · choose a clear spot');return false}
 const attached=(a:Item)=>{
 if(a.id===o.id)return next
 if(o.k!=='table'||!a.move||Math.abs(a.y-o.y-o.h*o.scale)>.025)return a
 const dx=a.x-o.x,dz=a.z-o.z,c=Math.cos(o.r),s=Math.sin(o.r)
 const u=(dx*c-dz*s)/o.scale,v=(dx*s+dz*c)/o.scale
 if(Math.abs(u)>o.w/2||Math.abs(v)>o.d/2)return a
 return {...a,x:next.x+next.scale*(u*Math.cos(next.r)+v*Math.sin(next.r)),z:next.z+next.scale*(-u*Math.sin(next.r)+v*Math.cos(next.r)),y:next.gone?o.f*3.24:next.y+next.h*next.scale,r:a.r+next.r-o.r}
 }
 commit({...cfg,all:cfg.all.map(attached)})
 return true
}
export function reset(o:Item){
 const orig=items.find(a=>a.id===o.id)
 if(orig)change(o,orig)
 else {change(o,{gone:true});set({selection:''})}
}
export function copy(o:Item){
 const {cfg}=get()
 for(let i=1;i<22;i++)for(const [x,z] of [[1,0],[0,1],[-1,0],[0,-1]]){
 const dup={...o,id:crypto.randomUUID(),x:o.x+x*i*.25,z:o.z+z*i*.25}
 if(locate(dup.x,dup.z,dup.f)===locate(o.x,o.z,o.f)&&valid(dup,cfg.all)){
 commit({...cfg,all:[...cfg.all,dup]});set({selection:dup.id});return
 }}
 toast('No clear space nearby')
}
export function operate(o:Item){
 if(!o.act)return
 if(o.k==='switch'){
 const {cfg}=get(),target=cfg.all.filter(a=>a.act==='Power'&&a.f===o.f).sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z))[0]
 commit({...cfg,all:cfg.all.map(a=>a===target||a===o?{...a,on:!o.on}:a)})
 }else change(o,{on:!o.on})
}
export function go(i:number,mode:Mode='Walk',tour=false){
 document.exitPointerLock?.()
 if(i===2){
 const door=get().cfg.all.find(a=>a.name==='Front door')!
 if(!door.on)operate(door)
 }
 set(s=>({room:i,visit:s.visit+1,dest:i,inside:true,selection:'',menu:'',mode,tour}))
}
