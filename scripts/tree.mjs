// Reduce the Poly Haven tree for instanced planting. Preserve bark UVs and sample crown density.
import fs from 'node:fs'
import {MeshoptSimplifier as opt} from 'meshoptimizer'
await opt.ready
const root='public/library/tree_small_02/'
const raw=fs.existsSync(root+'tree_small_02.bin')?root:'art/cache/'
const scene=JSON.parse(fs.readFileSync(raw+'tree_small_02.gltf'))
const src=fs.readFileSync(raw+scene.buffers[0].uri)
const arrays=scene.accessors.map(a=>{
 const C=a.componentType===5126?Float32Array:a.componentType===5123?Uint16Array:Uint32Array
 const view=scene.bufferViews[a.bufferView]
 return new C(src.buffer,src.byteOffset+(view.byteOffset||0)+(a.byteOffset||0),view.byteLength/C.BYTES_PER_ELEMENT)
})
for(const p of scene.meshes[0].primitives){
 const base=p.attributes.POSITION
 const pos=arrays[base]
 if(p.material===1){
 const data=[[],[],[],[],[]]
 for(let i=0;i<5200;i++){
 const n=3*Math.floor(pos.length/3*((i*.61803398875)%1))
 const x=pos[n],y=pos[n+1],z=pos[n+2],a=i*199.17,h=.053+.035*Math.sin(i*143)**2
 const s=Math.sin(a),c=Math.cos(a),dy=.64*Math.sin(i*5.01)
 for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
 data[0].push(x+h*((u-.5)*s+(v-.5)*c*2.3),y+h*dy*(v-.5)*2,z+h*((u-.5)*c-(v-.5)*s*2.3))
 data[1].push(-c*dy,.85,s*dy)
 data[2].push(.35+.22*u,.3+.24*v)
 data[3].push(.35+.22*u,.3+.24*v)
 }
 for(const index of [0,1,2,0,2,3])data[4].push(i*4+index)
 }
 data.forEach((list,j)=>arrays[base+j]=j===4?new Uint32Array(list):new Float32Array(list))
 }else{
 const [ids]=opt.simplify(new Uint32Array(arrays[p.indices]),pos,3,9000,.05,['Prune','Permissive'])
 const [remap,n]=opt.compactMesh(ids)
 for(const idx of Object.values(p.attributes)){
 const stride=arrays[idx].length*3/pos.length
 const target=new Float32Array(n*stride)
 remap.forEach((j,i)=>{if(j<n)target.set(arrays[idx].subarray(i*stride,(i+1)*stride),j*stride)})
 arrays[idx]=target
 }
 arrays[p.indices]=new Uint32Array(ids)
 }
}
const out=[]
let offset=0
scene.accessors.forEach((a,i)=>{
 const t=arrays[i],v=scene.bufferViews[a.bufferView]
 a.count=t.length/(a.type==='SCALAR'?1:a.type==='VEC2'?2:3)
 if(a.type==='SCALAR'){a.componentType=5125;delete a.min;delete a.max}
 v.byteOffset=offset;v.byteLength=t.byteLength;offset+=t.byteLength
 out.push(Buffer.from(t.buffer,t.byteOffset,t.byteLength))
})
scene.buffers=[{uri:'garden.bin',byteLength:offset}]
fs.writeFileSync(root+'garden.bin',Buffer.concat(out))
fs.writeFileSync(root+'garden.gltf',JSON.stringify(scene))
console.log(offset,scene.meshes[0].primitives.map(p=>arrays[p.indices].length/3))
