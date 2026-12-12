import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {material} from './materials'
import {Q,type Item} from './architecture'
const geos=new Map<string,T.BufferGeometry>()
function box(w:number,h:number,d:number,b:number){
 const key=[w,h,d,b].join()
 if(!geos.has(key)){
 const g=b?new RoundedBoxGeometry(w,h,d,1,Math.min(b,w/2,h/2,d/2)):new T.BoxGeometry(w,h,d)
 const {uv,normal}=g.attributes
 for(let i=0;i<uv.count;i++){
 const u=Math.abs(normal.getX(i))>.5?d:w,v=Math.abs(normal.getY(i))>.5?d:h
 uv.setXY(i,uv.getX(i)*Math.max(.2,u/2),uv.getY(i)*Math.max(.2,v/2))
 }
 geos.set(key,g)
 }
 return geos.get(key)!
}
const sphere=new T.SphereGeometry(.5,24,16),round=new T.CylinderGeometry(.5,.5,1,32),cone=new T.CylinderGeometry(.38,.5,1,32),ring=new T.TorusGeometry(.47,.03,8,40)
export function build(o:Item,lib:T.Object3D){
 const {w,h,d,k,m,on}=o,g=new T.Group(),pivot=new T.Group()
 g.name=o.id;g.userData.item=o;g.position.set(o.x,o.y,o.z);g.rotation.y=o.r;g.scale.setScalar(o.scale)
 g.add(pivot)
 let root=g
 function mesh(geo:T.BufferGeometry,mat:string,x:number,y:number,z:number){
 const v=new T.Mesh(geo,material(mat,mat===m?o.color:undefined));v.position.set(x,y,z);v.receiveShadow=true;v.castShadow=!['glass','water','light'].includes(mat)&&k!=='tree';root.add(v);return v
 }
 function B(mat:string,x:number,y:number,z:number,a:number,b:number,c:number,bevel=0){
 return mesh(box(a,b,c,bevel),mat,x,y,z)
 }
 function C(mat:string,x:number,y:number,z:number,a:number,b:number,c=a,geo:T.BufferGeometry=round){
 const v=mesh(geo,mat,x,y,z);v.scale.set(a,b,c);return v
 }
 function model(name:string,x:number,y:number,z:number,a:number,b:number,c:number,finish=m){
 const v=lib.getObjectByName(name)!.clone();v.position.set(0,0,0)
 const bounds=new T.Box3().setFromObject(v),s=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3())
 v.scale.set(a/s.x,b/s.y,c/s.z);v.position.copy(mid.multiply(v.scale).negate()).add(new T.Vector3(x,y+b/2,z))
 v.traverse(t=>{if(t instanceof T.Mesh){
 const n=t.material.name
 t.material=n==='finish'?material(finish,o.color):material(n)
 t.castShadow=name!=='tree';t.receiveShadow=true
 }})
 root.add(v);return v
 }
 const glow=on?'light':'cream'
 const sides=[-1,1]
 switch(k){
 case 'sofa':case 'chair':case 'armchair':case 'bed':case 'tree':case 'fern':
 model(k,0,0,0,w,h,d);break
 case 'plant':
 C('stone',0,h*.17,0,w*.64,h*.34,w*.64,cone).rotation.z=Math.PI
 C('bark',0,h*.335,0,w*.59,.02)
 model('fern',0,h*.33,0,w*1.5,h*.67,d*1.5);break
 case 'curtain':
 for(const s of sides){
 const a=model('fold',0,0,0,w/2,h,d)
 a.userData.fold=s;a.userData.sx=a.scale.x
 a.position.x=s*w*.445;a.scale.x*=.22
 }break
 case 'rail':B(m,0,0,0,w,h,d,.02).rotation.x=.54;break
 case 'frame':
 for(const s of sides)B(m,s*(w-.05)/2,h/2,0,.05,h,d)
 B(m,0,h-.025,0,w,.05,d)
 break
 case 'window':case 'patio':{
 const a=k==='window'?2:1
 for(let i=0;i<a;i++){
 root=i===0?pivot:g
 const x=a===1?0:i?w/4:-w/4,z=i*.045
 B('glass',x,h/2,z,w/a,h,.014)
 for(const s of sides){
 B(m,x+s*(w/a-.044)/2,h/2,z,.044,h,.044)
 B(m,x,h/2+s*(h-.055)/2,z,w/a,.055,.046)
 }
 B('brass',x+w/a*.43,h*.43,z+.046,.027,.24,.043,.012)
 }
 if(a===1){pivot.position.x=-w/2;for(const v of pivot.children)v.position.x+=w/2}
 break}
 case 'door':
 pivot.position.x=-w/2;root=pivot
 B(m,w/2,h/2,0,w,h,d,.009)
 for(let i=1;i<10;i++)B('bark',w/2,i*h/10,0,w,.006,d+.004)
 for(const s of sides){
 B('brass',w-.11,1,s*.066,.047,o.name==='Front door'?1.41:.15,.074,.012)
 if(o.name!=='Front door')B('black',w-.17,1.04,s*.099,.17,.028,.031,.01)
 }
 for(const y of [.21,1.18,2.23])C('brass',0,y,0,.038,.13)
 if(o.name==='Front door'){pivot.position.x=w/2;for(const part of pivot.children)part.position.x*=-1}
 break
 case 'case':
 for(const s of sides)B(m,s*(w-.04)/2,h/2,0,.04,h,d)
 B(m,0,h/2,-d/2+.015,w,h,.03)
 for(let i=0;i<=Math.ceil(h/.47);i++)B(m,0,.02+i*(h-.04)/Math.ceil(h/.47),0,w,.04,d)
 if(h>1.7)for(let i=0;i<6;i++)B(i%2?'linen':'sand',0,.52+i*.056,0,w*.55,.053,d*.72,.024)
 break
 case 'drawer':case 'panel':case 'fridge':{
 if(k==='fridge'){
 B('black',0,h/2,-.03,w,h,d-.06,.034)
 for(let i=0;i<5;i++)B('cream',0,.26+i*.406,d/2-.046,w-.05,.03,.06)
 }
 root=pivot
 const x=k==='drawer'?0:w/2
 pivot.position.set(-x,0,k==='fridge'?d/2:0)
 B(m,x,h/2,0,w,h,k==='fridge'?.08:d,.01)
 if(k==='drawer'){
 B('oak',0,.035,-.19,w-.07,.035,.4)
 for(const a of sides)B('oak',a*(w/2-.045),h*.33,-.19,.022,h*.64,.4)
 B('brass',0,h*.7,.049,w*.31,.022,.065,.007)
 }else B('brass',w-.068,h*.53,.06,.019,Math.min(h*.38,.54),.076,.009)
 if(k==='fridge')B('black',x,.7,.044,w,.018,.01)
 break}
 case 'table':
 B(m,0,h-.045,0,w,.09,d,.04)
 for(const s of sides)for(const l of sides)C('oak',s*w*.39,(h-.09)/2,l*d*.37,.069,h-.09,.069,cone).rotation.z=s*.06
 B('brass',0,h-.106,0,w*.89,.025,d*.8,.012);break
 case 'rug':
 B(m,0,h/2,0,w,h,d,.006)
 for(const a of sides){
 B('linen',a*(w/2-.112),h,0,.036,.003,d-.19)
 B('linen',0,h,a*(d/2-.11),w-.2,.003,.038)
 }break
 case 'art':
 B('oak',0,h/2,0,w,h,d)
 B('cream',0,h/2,.028,w-.064,h-.07,.009)
 C(m,-w*.14,h*.64,.035,w*.49,.006,h*.56,sphere).scale.set(w*.49,h*.55,.008)
 B('sage',.112*w,h*.28,.039,w*.54,h*.31,.008,.004)
 C('black',.167*w,h*.637,.043,w*.178,h*.27,.007,sphere)
 break
 case 'jar':C(m,0,h*.45,0,w,h*.9);C('oak',0,h*.95,0,w*1.05,h*.12);break
 case 'books':for(let i=0;i<3;i++)B([m,'cream','sage'][i],0,.019+.039*i,0,w,.037,d,.006).rotation.y=i*.09;break
 case 'plate':C(m,0,.014,0,w,h,w,sphere);C('brass',0,.026,0,w*.81,w*.81,.06,ring).rotation.x=Q;break
 case 'spot':C('brass',0,h*.5,0,w,h);C(glow,0,0,0,w*.83,.02);break
 case 'lamp':case 'pendant':
 C('brass',0,h*.53,0,.016,h*.94)
 C('brass',0,k==='lamp'?.024:h-.025,0,.16,.046)
 C(glow,0,k==='lamp'?h*.72:.169,0,w,k==='lamp'?.24:.32,w,k==='lamp'?cone:sphere)
 if(k==='pendant')for(let i=0;i<21;i++){
 const t=i*2*Math.PI/21
 C('brass',0,.175,0,w*1.05,.346,.326,ring).rotation.y=t
 }break
 case 'bollard':B(m,0,h/2,0,w,h,d);B(glow,0,h-.11,0,w+.01,.14,d+.01);break
 case 'switch':B(m,0,.08,0,w,h,d,.01);B(on?'light':'black',0,.08,.025,.053,.094,.021).rotation.x=on?.17:-.17;break
 case 'fan':
 C('black',0,h*.5,0,.036,h);C('brass',0,.09,0,.23,.148)
 for(let i=0;i<3;i++){
 const a=new T.Group();pivot.add(a);a.rotation.y=i*2*Math.PI/3;root=a
 B(m,.44,.1,0,.72,.034,.156,.016).rotation.x=.14
 }break
 case 'tv':case 'oven':case 'washer':case 'coffee':
 B(m,0,h/2,0,w,h,d,.021)
 if(k==='washer'){
 C('black',0,h*.455,d/2,.64,.08).rotation.x=Q
 C('chrome',0,h*.455,d/2+.05,.52,.04).rotation.x=Q
 pivot.position.set(0,h*.455,d/2+.08);root=pivot;B('black',0,0,0,.45,.105,.012,.006);root=g
 }else{
 B(on?k==='tv'?'screen':'heat':'#111617',0,h*.47,d/2+.005,w*.94,k==='tv'?h*.92:h*.63,.015)
 if(k!=='tv')B('chrome',0,h*.735,d/2+.04,w*.74,.029,.065,.012)
 }
 if(k!=='tv')for(const x of [-1,1])C('chrome',x*w*.37,h*.89,d/2+.02,w*.08,.05).rotation.x=Q
 break
 case 'hob':
 B(m,0,h/2,0,w,h,d)
 for(const s of sides)for(const l of sides)C(on?'heat':'chrome',s*.202,h,l*.14,.202,.202,.25,ring).rotation.x=Q
 break
 case 'hood':B(m,0,.06,0,w,.12,d);B(m,0,h/2,-.06,.41,h,.34);B(glow,0,0,.16,.7,.025,.035);break
 case 'basin':
 C(m,0,h*.39,0,w,h,d,sphere)
 C('stone',0,h*.78,0,w*.83,h*.49,d*.8,sphere)
 C('chrome',0,h+.14,-d*.44,.037,.38)
 B('chrome',0,h+.32,-d*.239,.038,.044,d*.49,.015)
 if(on)C('water',0,h+.15,0,.018,.31);break
 case 'toilet':
 B(m,0,.43,-.265,w,.7,.187,.045);C('chrome',0,.79,-.265,.062,.023)
 C(m,0,.26,.065,w,.396,.55,sphere);C(m,0,.135,.04,.29,.27,.37)
 C(m,0,.456,.064,w,.046,.57);break
 case 'shower':
 B('marble',0,.046,0,w,.092,d)
 B('glass',-w/2,h/2,0,.018,h,d)
 B('glass',0,h/2,d*.5,w,h,.018)
 C(m,0,h/2,-.49,.035,h)
 B(m,0,h,-.29,.036,.04,.44);C(m,0,h-.045,-.12,.27,.08)
 if(on)for(let i=0;i<13;i++)C('water',.11*Math.cos(i),h*.49,-.12+.11*Math.sin(i),.005,h-.22)
 break
 case 'mirror':
 C(m,0,h/2,0,w,d).rotation.x=Q
 C('chrome',0,h/2,.04,w*.95,.028).rotation.x=Q
 if(on)C('light',0,h/2,.059,w,w,.3,ring)
 break
 case 'towel':B('brass',0,h,0,w,.03,.05);B(m,0,h/2,.036,w*.72,h,.06,.025);break
 default:B(m,0,h/2,0,w,h,d,k==='block'?0:.008)
 }
 return g
}
export function animate(g:T.Group,dt:number){
 const o=g.userData.item as Item,p=g.children[0],s=o.on?1:0,t=1-Math.exp(-7*dt)
 if(o.act==='Open'&&o.k!=='drawer')p.rotation.y+=(s*Q*(-1)-p.rotation.y)*t
 if(o.k==='drawer')p.position.z+=(s*.38-p.position.z)*t
 if(o.k==='window')p.position.x+=(s*o.w*.46-p.position.x)*t
 if(o.act==='Spin'&&s)p.rotation[o.k==='fan'?'y':'z']+=dt*o.level*.079
 if(o.k==='curtain')for(const a of g.children)if(a.userData.fold){
 a.scale.x+=(a.userData.sx*(s?1:.22)-a.scale.x)*t
 a.position.x+=(a.userData.fold*o.w*(s?.25:.445)-a.position.x)*t
 }
}
