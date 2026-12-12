// Static diffuse skylight approximation. Each cell exchanges light with its six neighbours.
// Plan dimensions in metres. Excludes furniture and movable leaves so edits cannot leave stale shadows.
import {items} from '../src/furniture.ts'
import {writeFileSync} from 'node:fs'
const nx=200,ny=84,nz=180,stride=nx*ny,N=stride*nz
const solid=new Uint8Array(N),fixed=new Uint8Array(N)
let light=new Float32Array(N),scratch=new Float32Array(N)
const index=(x:number,y:number,z:number)=>x+y*nx+z*stride
for(const a of items){
 if(a.move||a.act||a.m==='glass'||!['block','case','frame'].includes(a.k)||a.k==='frame'||a.name==='Lawn'||a.h<.024)continue
 const c=Math.abs(Math.cos(a.r)),s=Math.abs(Math.sin(a.r))
 const dx=(c*a.w+s*a.d)*5,dz=(c*a.d+s*a.w)*5
 const x0=(a.x+10)*10,z0=(a.z+9)*10,y0=(a.y+1)*10
 for(let iz=Math.max(0,Math.round(z0-dz));iz<Math.min(nz,Math.round(z0+dz));iz++)
 for(let iy=Math.max(0,Math.round(y0));iy<Math.min(ny,Math.round(y0+10*a.h));iy++)
 for(let ix=Math.max(0,Math.round(x0-dx));ix<Math.min(nx,Math.round(x0+dx));ix++)solid[index(ix,iy,iz)]=1
}
for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
 const i=index(x,y,z)
 const outside=x<18||x>=nx-18||z<28||z>=nz-28||y>=77||y<6
 if(solid[i])fixed[i]=1
 else if(outside)fixed[i]=1,light[i]=scratch[i]=1
 else light[i]=.12
}
const around=[1,-1,nx,-nx,stride,-stride]
const free=[],gain=new Float32Array(N)
for(let i=0;i<N;i++)if(!fixed[i]){
 free.push(i)
 const count=around.reduce((sum,d)=>sum+solid[i+d],0)
 gain[i]=.999/(6-count*.83)
}
for(let pass=0;pass<300;pass++){
 for(let j=0;j<free.length;j++){
 const i=free[j]
 scratch[i]=(light[i-1]+light[i+1]+light[i-nx]+light[i+nx]+light[i-stride]+light[i+stride])*gain[i]
 }
 const temp=light;light=scratch;scratch=temp
}
const data=new Uint8Array(N)
for(let i=0;i<N;i++)data[i]=Math.round(Math.sqrt(light[i])*255)
writeFileSync('public/daylight.bin',data)
