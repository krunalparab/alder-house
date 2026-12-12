import {stems,study} from './accents'
import {furnish} from './library'
import {roof,ornamentalGrass} from './exterior'
const grass=ornamentalGrass(),blades=new Map<string,T.MeshStandardMaterial>()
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
 function turned(finish:string,x:number,y:number,z:number,profile:number[][],a=1,b=1,c=1){
 const key='lathe'+profile.join()
 if(!geos.has(key))geos.set(key,new T.LatheGeometry(profile.map(([r,t])=>new T.Vector2(r,t)),48))
 return C(finish,x,y,z,a,b,c,geos.get(key)!)
 }
 function pipe(finish:string,r:number,points:number[][]){
 const key='tube'+r+points.join()
 if(!geos.has(key))geos.set(key,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z))),32,r,10))
 mesh(geos.get(key)!,finish,0,0,0)
 }
 const glow=on?'light':'cream'
 const sides=[-1,1]
 if(o.name==='Roof'){roof(g,m,o.color);return g}
 switch(k){
 case 'sofa':case 'chair':case 'armchair':case 'tree':
 g.add(furnish(lib,o));break
 case 'plant':{
 if(h<.65&&Number(o.id.split('-').pop())%2){
 const pot=turned('porcelain',0,0,0,[[0,0],[.069,0],[.09,.018],[.117,.084],[.119,.137],[.101,.18],[.047,.217],[.047,.247],[.038,.247],[.038,.216],[.051,.185],[0,.17]])
 pot.material=material(m==='leaf'?'tile':m,o.color)
 const spray=stems();spray.scale.setScalar(.81)
 g.add(spray)
 }else g.add(furnish(lib,o))
 break}
 case 'fern':{
 if(o.name==='Garden fern'){
 const spray=stems(true);spray.scale.setScalar(1.18);g.add(spray)
 }
 if(o.name==='Underplanting'&&Number(o.id.split('-').pop())%5===0){
 g.add(furnish(lib,o));break
 }
 const v=C(m,0,0,0,w,h*1.2,d,grass)
 const key=v.material.uuid
 if(!blades.has(key)){
 const mat=v.material.clone();mat.vertexColors=true;blades.set(key,mat)
 }
 v.material=blades.get(key)!;break
 }
 case 'bed':model(k,0,0,0,w,h,d);break
 case 'curtain':
 for(const s of sides){
 const a=model('fold',0,0,0,w/2,h,d)
 a.userData.fold=s;a.userData.sx=a.scale.x
 a.position.x=s*w*.445;a.scale.x*=.22
 }break
 case 'rail':B(m,0,1.676,0,w,h,d,.02).rotation.x=.54;break
 case 'frame':
 for(const s of sides)B(m,s*(w-.05)/2,h/2,0,.05,h,d)
 B(m,0,h-.025,0,w,.05,d)
 for(const s of sides){
 B(m,s*(w-.012)/2,h/2,0,.024,h,d+.02,.005)
 if(m==='black')B(m,0,.012,s*d*.49,w,.024,.028,.004)
 }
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
 if(w/a>1.55)B(m,x,h/2,z,.026,h,.046)
 B(m,x,h*.67,z,w/a,.027,.042)
 B('brass',x+w/a*.5-.045,h*.43,z+.046,.022,.15,.033,.008)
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
 const len=Math.min(.28,w*.31)
 B('brass',0,h*.61,.056,len,.013,.016,.005)
 for(const s of sides)B('brass',s*(len/2-.012),h*.61,.036,.011,.013,.04)
 }else {
 const len=Math.min(h*.23,.49),y=h>1.2?1.05:o.y%3.24>1.4?.17:h-.15
 B('brass',w-.051,y,.064,.016,len,.02,.007)
 for(const s of sides)B('brass',w-.051,y+s*(len/2-.012),.04,.013,.013,.047)
 if(k==='panel'){
 for(const s of sides){
 B(m,x+s*(w/2-.028),h/2,.02,.051,h-.008,.009,.003)
 B(m,x,h/2+s*(h/2-.029),.02,w-.106,.05,.009,.003)
 C('chrome',.024,h/2+s*(h/2-.084),-.016,.018,.071)
 }
 }
 }
 if(k==='fridge')B('black',x,.7,.044,w,.018,.01)
 break}
 case 'table':
 if(o.name==='Coffee table'||o.name==='Lounge table'){
 B(m,0,h-.053,0,w,.106,d,.014)
 B('black',0,h-.117,0,w*.8,.022,d*.8,.009)
 B('limestone',0,(h-.128)*.5,0,w*.736,h-.128,d*.736,.01)
 break
 }
 if(o.name==='Nightstand'){
 B('black',0,.05,0,w*.81,.1,d*.8,.015)
 B(m,0,h*.58,0,w,h*.84,d,.019)
 for(const a of [.37,.765]){
 B(m,0,h*a,d*.5,w-.028,h*.364,.021,.007)
 C('brass',0,h*a,d*.5+.024,.027,.035).rotation.x=Q
 }
 break
 }
 B(m,0,h-.038,0,w,.076,d,.018)
 if(o.name==='Dining table'){
 for(const s of sides){
 C('black',s*w*.308,.014,0,.46,.028,d*.72)
 C(m,s*w*.308,(h-.056)/2,0,.419,h-.08,d*.665,cone)
 C('brass',s*w*.308,.052,0,.421,.018,d*.667)
 }
 break
 }
 for(const s of sides)for(const l of sides)C('oak',s*w*.39,(h-.09)/2,l*d*.37,.069,h-.09,.069,cone).rotation.z=s*.06
 B('brass',0,h-.106,0,w*.89,.025,d*.8,.012);break
 case 'rug':
 B(m,0,h/2,0,w,h,d,.006).material=material(m==='sand'?'boucle':m,o.color)
 for(const a of sides){
 B('linen',a*(w/2-.112),h,0,.036,.003,d-.19)
 B('linen',0,h,a*(d/2-.11),w-.2,.003,.038)
 }break
 case 'art':
 B(m,0,h/2,0,w,h,d,.009)
 B('cream',0,h/2,.028,w-.043,h-.043,.009)
 B('cream',0,h/2,.035,w-.176,h-.165,.009).material=study(o.id)
 break
 case 'jar':C(m,0,h*.45,0,w,h*.9);C('oak',0,h*.95,0,w*1.05,h*.12);break
 case 'books':for(let i=0;i<3;i++)B([m,'cream','sage'][i],0,.019+.039*i,0,w,.037,d,.006).rotation.y=i*.09;break
 case 'plate':
 turned(m,0,0,0,[[0,0],[.33,0],[.34,.25],[.5,.83],[.498,1],[.43,.89],[.32,.43],[0,.36]],w,h,w)
 B('chrome',-.184,.006,0,.014,.011,.194,.005)
 for(let i=0;i<4;i++)B('chrome',-.195+.007*i,.012,-.098,.004,.005,.065)
 B('chrome',.181,.007,0,.019,.012,.23,.004)
 turned('glass',.164,0,-.177,[[0,0],[.037,0],[.04,.006],[.004,.012],[.004,.08],[.033,.108],[.042,.148],[.034,.19],[.032,.19],[.039,.149],[.029,.11],[0,.089]])
 break
 case 'spot':
 C('cream',0,h*.63,0,w,h*.74)
 C('black',0,h*.245,0,w*.76,.009)
 C(glow,0,h*.11,0,w*.62,.014)
 break
 case 'lamp':
 turned('brass',0,0,0,[[0,0],[.09,0],[.094,.012],[.082,.019],[.051,.023],[.051,.04],[.068,.087],[.069,.12],[.058,.166],[.031,.207],[.019,.216],[.015,.274],[0,.28]])
 C(glow,0,.352,0,w,.206,w,cone)
 for(const [y,s] of [[.25,1],[.454,.762]])C('brass',0,y,0,w*s,.005)
 break
 case 'pendant':
 C('brass',0,h*.53,0,.016,h*.94)
 C('brass',0,h-.025,0,.16,.046)
 C(glow,0,.169,0,w,.32,w,sphere)
 if(k==='pendant')for(let i=0;i<21;i++){
 const t=i*2*Math.PI/21
 C('brass',0,.175,0,w*1.05,.346,.326,ring).rotation.y=t
 }break
 case 'bollard':
 C(m,0,.025,0,.144,.05)
 C(m,0,h*.44,0,.071,h*.88)
 C(glow,0,h-.116,0,.082,.111)
 for(let i=0;i<3;i++)C(m,0,h-.09+i*.025,0,.125,.009)
 C(m,0,h-.024,0,.166,.05,.166,cone)
 break
 case 'switch':B(m,0,.08,0,w,h,d,.01);B(on?'light':'black',0,.08,.025,.053,.094,.021).rotation.x=on?.17:-.17;break
 case 'fan':
 C('black',0,h*.5,0,.036,h);C('brass',0,.09,0,.23,.148)
 for(let i=0;i<3;i++){
 const a=new T.Group();pivot.add(a);a.rotation.y=i*2*Math.PI/3;root=a
 B(m,.44,.1,0,.72,.034,.156,.016).rotation.x=.14
 }break
 case 'coffee':
 B(m,0,h*.55,-.091,w,h*.9,d*.55,.027)
 B(m,0,h*.839,0,w,h*.322,d,.026)
 B(m,0,h*.07,0,w,h*.14,d,.024)
 B('black',0,h*.84,d/2,w*.85,.088,.009,.003)
 for(const s of sides){
 C('chrome',s*.11,h*.844,d/2+.008,.048,.029).rotation.x=Q
 C('chrome',s*.026,h*.635,.112,.023,.071)
 if(on)C('bark',s*.026,.21,.112,.005,.11)
 }
 turned('porcelain',0,h*.14,.112,[[0,0],[.043,0],[.055,.095],[.049,.095],[.039,.023],[0,.021]])
 break
 case 'tv':case 'oven':case 'washer':
 B(m,0,h/2,0,w,h,d,.021)
 if(k==='washer'){
 C('black',0,h*.455,d/2,.64,.08).rotation.x=Q
 C('chrome',0,h*.455,d/2+.05,.52,.04).rotation.x=Q
 pivot.position.set(0,h*.455,d/2+.08);root=pivot;B('black',0,0,0,.45,.105,.012,.006);root=g
 }else{
 B(on?k==='tv'?'screen':'heat':'#111617',0,h*.47,d/2+.005,w*.94,k==='tv'?h*.92:h*.63,.015)
 if(k!=='tv'){
 B('chrome',0,h*.754,d/2+.04,w*.74,.02,.05,.008)
 B('zinc',0,h*.905,d/2+.004,w*.98,h*.171,.012)
 B('black',0,h*.905,d/2+.014,w*.29,h*.11,.007)
 for(let i=0;i<4;i++)B('light',(i-1.5)*.024,h*.91,d/2+.019,.008,.015,.004)
 for(const s of sides)B('chrome',0,h*(.47+s*.311),d/2+.016,w*.97,.006,.012)
 }
 }
 if(k!=='tv')for(const x of [-1,1])C('chrome',x*w*.37,h*.89,d/2+.02,w*.08,.05).rotation.x=Q
 break
 case 'hob':
 B(m,0,h/2,0,w,h,d)
 for(const s of sides)for(const l of sides)C(on?'heat':'chrome',s*.202,h,l*.14,.202,.202,.25,ring).rotation.x=Q
 break
 case 'hood':B(m,0,.06,0,w,.12,d);B(m,0,h/2,-.06,.41,h,.34);B(glow,0,0,.16,.7,.025,.035);break
 case 'basin':{
 const finish=m==='cream'?'porcelain':m
 turned(finish,0,0,0,[[0,0],[.32,0],[.39,.06],[.46,.41],[.5,.95],[.493,1],[.465,1],[.452,.93],[.423,.55],[.395,.38],[.332,.26],[.12,.16],[0,.15]],w,h,d)
 C('chrome',0,h*.18,0,.081,.009)
 C('black',0,h*.19,0,.056,.01)
 C('chrome',0,h*.19+.006,0,.049,.012)
 const z=-d*.445
 pipe('chrome',.017,[[0,0,z],[0,h+.14,z],[0,h+.26,z+.026],[0,h+.296,z+.11],[0,h+.262,z+.193],[0,h+.19,z+.212]])
 C('chrome',0,h+.166,z+.212,.044,.064)
 C('chrome',0,(h+.11)/2,z,.053,h+.11)
 B('chrome',.033,h+.097,z+.026,.025,.014,.126,.006)
 if(on)C('water',0,h*.6+.068,z+.212,.015,h*.8+.136)
 break}
 case 'toilet':{
 B(m,0,.41,-.262,w*.9,.748,.186,.06)
 B(m,0,.783,-.262,w*.923,.025,.2,.012)
 C('chrome',0,.802,-.265,.062,.013)
 turned(m,0,0,.06,[[0,0],[.33,0],[.35,.02],[.34,.13],[.32,.2],[.415,.246],[.48,.32],[.49,.398],[.484,.415],[0,.415]],w,1,.56)
 for(const [y,t] of [[.421,.04],[.466,.031]])turned(m,0,y,.06,[[0,0],[.46,0],[.5,.24],[.49,.76],[.465,1],[0,1]],w,t,.55)
 for(const s of sides)C('chrome',s*.09,.428,-.182,.034,.044)
 break}
 case 'shower':
 B('tile',0,.046,0,w,.092,d,.014)
 B('glass',-w/2,h/2,0,.012,h,d)
 B('glass',0,h/2,d*.5,w,h,.012)
 for(const x of [-w/2,w/2])B(m,x,h/2,d/2,.014,h,.014)
 B(m,0,h,d/2,w,.016,.018)
 B(m,-w/2,h,0,.017,.016,d)
 for(const y of [.25,1.98])B(m,-w/2,y,d/2,.095,.065,.055,.009)
 B(m,.4,1.2,d/2+.05,.021,.38,.023,.008)
 for(const y of [1.025,1.375])B(m,.4,y,d/2+.02,.02,.019,.074)
 B('black',0,.094,-.36,w*.66,.007,.061)
 for(const z of [-.38,-.36,-.34])B(m,0,.099,z,w*.65,.004,.011)
 C(m,0,h/2,-.49,.026,h)
 C(m,0,1.085,-.458,.065,.36).rotation.z=Q
 for(const x of [-.135,.135])C('black',x,1.085,-.458,.068,.008).rotation.z=Q
 pipe(m,.011,[[.084,1.08,-.46],[.104,.52,-.41],[.28,.59,-.42],[.26,1.48,-.48]])
 C(m,.26,1.52,-.48,.041,.29)
 C(m,.26,1.68,-.473,.105,.051).rotation.x=Q
 B(m,0,h,-.29,.036,.04,.44);C(m,0,h-.045,-.12,.295,.035)
 C('black',0,h-.066,-.12,.263,.007)
 if(on)for(let i=0;i<13;i++)C('water',.11*Math.cos(i),h*.49,-.12+.11*Math.sin(i),.005,h-.22)
 break
 case 'mirror':
 C(m,0,h/2,0,w,d).rotation.x=Q
 C('chrome',0,h/2,.04,w*.95,.028).rotation.x=Q
 if(on)C('light',0,h/2,.059,w,w,.3,ring).rotation.x=0
 break
 case 'block':
 if(['Baluster','Post'].includes(o.name))B('chrome',0,.025,0,.088,.05,.088,.008)
 if(o.name==='Tread')B('brass',0,h,.131,w-.036,.006,.016)
 if(o.name==='Wall'&&o.w>1.12&&o.d<.15){
 for(const s of sides){
 B('cream',-.31,.29,s*(d/2+.01),.131,.086,.02,.009)
 for(const x of [-.338,-.282])for(const dx of [-.008,.008])B('black',x+dx,.29,s*(d/2+.021),.004,.014,.005)
 }
 }
 B(m,0,h/2,0,w,h,d,['Tread','Island counter','Worktop','Skirting','Crown','Top rail','Porch step'].includes(o.name)?.006:0)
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
