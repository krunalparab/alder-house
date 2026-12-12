import {writeFileSync} from 'node:fs'
import {walls} from '../src/plan.ts'
for(const f of [0,1]){
let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-535 -590 1070 1160" font-family="Arial" text-anchor="middle"><rect x="-535" y="-590" width="1070" height="1160" fill="#faf7ef"/>'
const label=(x:number,z:number,t:string,size=15)=>s+='<text x="'+x*50+'" y="'+z*50+'" font-size="'+size+'" fill="#293a36">'+t+'</text>'
const box=(x:number,z:number,w:number,h:number,fill:string)=>s+='<rect x="'+x*50+'" y="'+z*50+'" width="'+w*50+'" height="'+h*50+'" fill="'+fill+'"/>'
label(0,-10.4,'ALDER HOUSE    /    '+(f?'UPPER':'GROUND')+' FLOOR',27)
label(0,-9.55,'16.00 m     ×     12.00 m     ·     LEVEL +'+(f?'3.24':'0.00')+' m     ·     N ↑')
if(f){box(-8,-8,16,2,'#e1e7de');box(-.4,6,8.4,1.8,'#e1e7de');label(0,-7,'Terrace   16 × 2');label(4,7,'Balcony   8.4 × 1.8')}
for(const {side,c,a,b,t,holes} of walls.filter(w=>w.f===f)){
const bar=(x:number,w:number,h:number,col:string)=>side?box(c-h/2,x,h,w,col):box(x,c-h/2,w,h,col)
bar(a,b-a,t,'#203b38')
for(const [x,w,k] of holes){
bar(x-w/2,w,t+.01,'#faf7ef')
if(k==='window'||k==='high')bar(x-w/2,w,.06,'#4d939f')
else {const X=(side?c:x-w/2)*50,Z=(side?x-w/2:c)*50,r=w*50;s+='<path d="M'+X+' '+Z+' l'+(side?-r:0)+' '+(side?0:-r)+' a'+r+' '+r+' 0 0 '+(side?0:1)+' '+r+' '+r+'" fill="none" stroke="#aa784b" stroke-width="2"/>'}
}}
for(let i=0;i<18;i++)box(-1.8,4-.3*(i+1),1.4,.28,'#d1c1a8')
label(-1.1,1.5,'↑ 18R',13)
const data:[number,number,string][] = f?[[5,3,'Primary 6 × 5.5'],[-5,3,'West 6 × 5.5'],[-5,-4,'North 6 × 4.1'],[-.5,-4,'Bath 3 × 3'],[2.5,-4,'Bath 3 × 3'],[5,-1,'Family lounge'],[.8,3,'Hall']]:[[-5,3,'Guest 6 × 5.5'],[-6.5,-1,'Bath 3 × 2.9'],[-6.5,-4,'Utility 3 × 3.6'],[-2,-3,'Kitchen'],[5,-3,'Dining'],[5,3,'Living'],[.9,3,'Foyer']]
for(const [x,z,t] of data)label(x,z,t)
label(0,9,'1 m = 50 units   ·   Centreline dimensions in metres   ·   Stair 1.40 wide / 0.30 going / 0.18 rise')
box(-2,9.5,4,.06,'#283935')
label(0,10.05,'4 m')
writeFileSync('public/'+(f?'upper':'ground')+'.svg',s+'</svg>')
}
import {items} from '../src/architecture.ts'
writeFileSync('art/shell.json',JSON.stringify(items.filter(a=>a.k==='block'&&a.name!=='Lawn'))+'\n')
import {roofGeometry} from '../src/roof.ts'
const faces=[...roofGeometry('limestone')].map(([finish,g])=>({
 finish,xyz:Array.from(g.attributes.position.array,n=>Math.round(n*10000)/10000),
 uv:Array.from(g.attributes.uv.array,n=>Math.round(n*10000)/10000)
}))
writeFileSync('art/roof.json',JSON.stringify(faces)+'\n')
