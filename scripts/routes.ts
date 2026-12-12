import {rooms,H} from '../src/plan.ts'
import {items} from '../src/furniture.ts'
import {height,blocked,walk,valid,physics} from '../src/physics.ts'
import assert from 'node:assert/strict'
await physics
const solid=items.filter(a=>a.solid)
for(const a of items.filter(a=>a.move&&a.solid)){
const overlaps=solid.filter(b=>!valid(a,[b]))
assert(!overlaps.length,a.id+" overlaps "+overlaps.map(b=>b.id))
}
const pos={x:.9,y:-.36,z:7.8}
walk(pos,0,-3,solid);assert(pos.z>6)
for(const a of solid)if(a.act==='Open')a.on=true
walk(pos,0,-1.5,solid);assert(pos.z<5)

walk(pos,-2,0,solid);console.log('Stair base',pos)
walk(pos,0,-7,solid);console.log('Landing',pos)
assert.equal(pos.y,H)
walk(pos,0,7,solid);assert.equal(pos.y,0)
solid.find(a=>a.name==='Front door')!.on=true
const seen=new Set<string>(),q=[{x:1,y:0,z:5}]
const key=(x:number,z:number,y:number)=>[Math.round(x*10),Math.round(z*10),Math.round(y*10)].join()
const buckets=new Map<string,typeof items>()
for(let i=0;i<q.length;i++){
 const p=q[i]
 for(const [dx,dz] of [[.1,0],[-.1,0],[0,.1],[0,-.1]]){
 const x=p.x+dx,z=p.z+dz
 if(Math.abs(x)>12||z>22.9||z< -9)continue
 const y=height(x,z,p.y),id=key(x,z,y)
 if(seen.has(id))continue
 const zone=Math.floor(x)+':'+Math.floor(z)
 if(!buckets.has(zone))buckets.set(zone,solid.filter(o=>Math.hypot(o.x-x,o.z-z)<o.w+o.d+2))
 const n={...p}
 walk(n,dx,dz,buckets.get(zone)!)
 if(Math.hypot(n.x-x,n.z-z)<.001){seen.add(id);q.push(n)}
 }
}
for(const [name,f,x,z] of rooms){
const pass=q.some(p=>Math.hypot(p.x-x,p.z-z,p.y-height(x,z,f*H))<.31)
console.log(name,pass?'reachable':'BLOCKED')
if(!pass)process.exitCode=1
}
