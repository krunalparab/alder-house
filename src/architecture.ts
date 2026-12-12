import {walls,H} from './plan.ts'
export const Q=Math.PI/2
export type Item={id:string,name:string,k:string,m:string,x:number,y:number,z:number,w:number,h:number,d:number,r:number,f:number,solid:boolean,move:boolean,act:string,on:boolean,level:number,temp:number,scale:number,color?:string,gone?:boolean}
export const items:Item[]=[]
const counts:Record<string,number>={}
export function add(name:string,k:string,m:string,x:number,y:number,z:number,w:number,h:number,d:number,r=0,solid=false,move=false,act='',on=false){
 const slug=name.toLowerCase().replaceAll(' ','-')
 const id=slug+'-'+(counts[slug]=(counts[slug]||0)+1)
 const item:Item={id,name,k,m,x,y,z,w,h,d,r,f:y>=H-.01?1:0,solid,move,act,on,level:75,temp:3200,scale:1}
 items.push(item)
 return item
}
export const block=(name:string,m:string,x:number,y:number,z:number,w:number,h:number,d:number,r=0,solid=false)=>add(name,'block',m,x,y,z,w,h,d,r,solid)
for(const {f,side,c,a,b,t,holes} of walls){
 const y=H*f,r=side?-Q:0
 function part(name:string,k:string,m:string,u:number,v:number,w:number,h:number,d:number,solid=false,act='',offset=0){
 return add(name,k,m,side?c-offset:u,y+v,side?u:c+offset,w,h,d,r,solid,false,act)
 }
 function span(lo:number,hi:number){
 if(hi<=lo)return
 const mid=(lo+hi)/2
 part('Wall','block','plaster',mid,0,hi-lo,3,t,true)
 part('Skirting','block','oak',mid,0,hi-lo,.096,t+.034)
 part('Crown','block','cream',mid,2.91,hi-lo,.09,t+.05)
 }
 let cursor=a
 for(const [u,w,kind] of holes){
 span(cursor,u-w/2)
 cursor=u+w/2
 const win=kind==='window'||kind==='high',v=win?(kind==='high'?1.22:.16):0,h=(win?2.72:2.52)-v
 if(v)part('Sill wall','block','plaster',u,0,w,v,t,true)
 part('Lintel','block','plaster',u,v+h,w,3-v-h,t)
 part('Crown over opening','block','cream',u,2.91,w,.09,t+.05)
 part('Casing','frame',win?'black':'oak',u,v,w,h,t+.045)
 part(win?'Window':kind==='entry'?'Front door':kind==='patio'?'Terrace door':'Door',win?'window':kind==='patio'?'patio':'door',win||kind==='patio'?'black':'oak',u,v,w-.09,h-.05,.058,!win,win?'Slide':'Open')
 if(kind==='window')part('Drapery','curtain','linen',u,.025,w+.23,2.88,.13,false,'Close',(side?1:-1)*Math.sign(c)*.22)
 }
 span(cursor,b)
}
block('Foundation','stone',0,-.65,0,16.25,.57,12.25)
block('Plinth','stone',0,-.36,0,16.22,.33,12.22)
function slab(name:string,m:string,f:number,x1:number,x2:number,z1:number,z2:number){
 const o=block(name,m,(x1+x2)/2,H*f-.24,(z1+z2)/2,x2-x1,.24,z2-z1);o.f=f
}
slab('Guest floor','floor',0,-8,-2,.5,6)
slab('Bathroom tile','tile',0,-8,-5,-2.4,.5)
slab('Utility tile','stone',0,-8,-5,-6,-2.4)
slab('Kitchen floor','tile',0,-5,1,-6,.5)
slab('Foyer floor','tile',0,-2,1,.5,6)
slab('Dining floor','floor',0,1,8,-6,0)
slab('Living floor','floor',0,1,8,0,6)
slab('West oak','floor',1,-8,-2,.5,6)
slab('North oak','floor',1,-8,-2,-6,-1.9)
slab('Upper passage','floor',1,-8,-2,-1.9,.5)
slab('West bathroom tile','tile',1,-2,1,-6,-3)
slab('East bathroom tile','tile',1,1,4,-6,-3)
slab('Landing floor','floor',1,-2,4,-3,-1.4)
slab('Lounge floor','floor',1,4,8,-6,.5)
slab('Primary oak','floor',1,2,8,.5,6)
slab('Hall oak','floor',1,-.4,4,-1.4,.5)
slab('Hall passage','floor',1,-.4,2,.5,6)
slab('Stringer ledge','oak',1,-2,-1.8,-1.4,4)
slab('Stair landing','floor',1,-2,-.4,4,6)
slab('Balcony deck','stone',1,-.4,8.45,6,7.8)
slab('Terrace deck','stone',1,-8.4,8.4,-8,-6)
for(const a of items.filter(o=>o.f===1&&o.y===3))block('Ceiling','cream',a.x,2.985,a.z,a.w,.015,a.d).f=1
for(let i=0;i<18;i++){
 const y=.18*(i+1),z=3.85-.3*i
 block('Riser','oak',-1.1,0,z,1.4,y-.04,.3)
 block('Tread','floor',-1.1,y-.04,z,1.43,.04,.316)
 for(const x of [-1.8,-.4]){
 block('Baluster','black',x,y,z,.026,.95,.026)
 block('Stair guard','glass',x,y,z,.018,.92,.3)
 }
}
for(const x of [-1.8,-.4])add('Handrail','rail','oak',x,.99,1.3,.065,.065,6.3)
function guard(x:number,z:number,w:number,r=0){
 block('Glass guard','glass',x,H,z,w,1.04,.035,r,true)
 block('Top rail','black',x,H+1.04,z,w,.045,.05,r)
 for(let i=0;i<=Math.ceil(w/1.4);i++){
 const t=w*(i/Math.ceil(w/1.4)-.5)
 block('Post','black',x+Math.cos(r)*t,H,z-Math.sin(r)*t,.035,1.04,.035)
 }
}
guard(-1.1,4,1.4);guard(-.4,1.3,5.4,Q);guard(-1.8,1.3,5.4,Q)
guard(4,7.76,8.8);guard(-.38,6.9,1.8,Q);guard(8.38,6.9,1.8,Q)
guard(0,-7.96,16.75);for(const x of [-8.35,8.35])guard(x,-7,2,Q)
block('Roof','limestone',0,6.24,0,17.35,.32,15.8).f=2
block('Roof cap','black',0,6.56,0,17.36,.04,15.82).f=2
block('Soffit','oak',0,6.2,6.95,17.28,.04,1.9).f=2
block('Ceiling','cream',0,6.21,0,16,.03,12).f=2
for(const x of [-8,8])for(const z of [-6,6])for(const f of [0,1])block('Column','stone',x,H*f,z,.32,3.24,.32,0,true)
for(const f of [0,1])block('Travertine pier','limestone',-1.17,H*f,6.28,1.54,3.24,.66,0,true)
for(let i=0;i<32;i++)block('Privacy fin','oak',-7.87+.181*i,0,6.32,.068,3.01,.26,.2,true)
for(let i=0;i<9;i++)block('Teak screen','oak',2+.115*i,H,6.24,.045,3,.17)
block('Canopy','stone',-4.3,3,6.5,8,.24,1)
for(let i=0;i<4;i++)block('Porch step','paver',1,-.48,6.4+i*.42,3.2+i*.44,.48-i*.12,.86)
block('Lawn','grass',0,-.606,0,90,.12,90)
for(let i=0;i<12;i++)block('Paving','paver',1,-.48,8.55+i*.875,2.32,.035,.79)
block('Driveway','paver',-11,-.48,6,4.6,.045,26)
for(const x of [-15,15])block('Boundary','limestone',x,-.48,2,.22,1.84,34,0,true)
block('Boundary','stone',0,-.48,-15,30,1.84,.22,0,true)
for(let i=0;i<36;i++){
 const x=i<24?(i%2?1:-1)*(13.8+.6*Math.cos(i)):2.4*(i-30),z=i<24?Math.floor(i/2)*2.9-14:-13
 add('Canopy tree','tree','leaf',x,-.48,z,5,5.8+2*Math.sin(i),5,i,true)
}
for(const x of [-7.3,-5.8,-4.3,-2.8,3.9,5.4,6.9,8.4]){
 add('Garden fern','fern','leaf',x,-.48,7.4,1.7,1.45,1.7,x)
 add('Path lamp','bollard','black',x,-.48,8,.15,.68,.15,0,false,false,'Power',true)
}

// Mixed foreground planting and shade border along the forecourt.
for(let i=0;i<86;i++){
 const x=i<43?-8.85+i*.142:3.31+(i-43)*.137
 const z=7.08+.92*(.5+.5*Math.sin(14.18*i))+.28*Math.cos(i*.14)
 const s=.81+.39*Math.sin(1.3*i)
 const o=add('Underplanting','fern','leaf',x,-.48,z,s*1.45,s,s*1.45,i*1.87)
 o.color=['#5e742c','#93a349','#394f24','#455d2a'][i%4]
}
for(let i=0;i<32;i++){
 const z=i*.76-9
 for(const x of [-14.3,13.1]){
 const a=add('Border palm','fern','leaf',x,-.48,z,2.13,1.46+Math.sin(i)*.65,2.13,i)
 a.color=i%2?'#405832':'#71853c'
 }
}
for(let i=0;i<11;i++){
 const z=8.2+i*.86
 for(const x of [-.47,2.47]){
 const s=.42+.17*Math.cos(i)
 add('Path grass','fern','leaf',x,-.48,z,s*1.52,s,s*1.52,i)
 }
}
for(let i=0;i<5;i++){
 const x=i*3.5-7
 add('Eave light','spot','brass',x,6.145,7.14,.15,.05,.15,0,false,false,'Power',true)
}
for(const x of [-1.63,-.72])add('Stone uplight','spot','brass',x,.02,6.7,.115,.04,.115,0,false,false,'Power',true)
for(let i=0;i<4;i++)block('Step light','light',1,-.055-i*.12,6.832+i*.42,3.04+i*.44,.017,.016)
for(let i=0;i<9;i++)block('Roof trim','black',-8.32+i*2.08,6.632,0,.022,.084,15.7)
for(const [x,y,z] of [[-6.5,0,-.95],[-.5,H,-4.5],[2.5,H,-4.5]]){
 block('Bathroom lining','tile',x,y,z-(y?1.39:1.34),2.79,y?1.212:2.9,.024)
 block('Vanity lining','tile',x+1.38,y,z,.024,2.91,2.665)
}
for(const x of [-5.55,6.15]){
 block('Raised border','limestone',x,-.48,8.51,5.97,.215,.145)
 block('Planting soil','bark',x,-.48,7.71,5.84,.106,1.45)
}

