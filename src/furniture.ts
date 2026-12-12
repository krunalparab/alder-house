import {add,items,Q} from './architecture.ts'
import {H} from './plan.ts'
export {items}
for(const f of [0,1]){
 const Y=f*H
 function put(n:string,k:string,m:string,x:number,z:number,w:number,h:number,d:number,r=0,y=0,act='',move=false,solid=y<1.75&&y+h>.22){
 return add(n,k,m,x,Y+y,z,w,h,d,r,solid,move,act,act==='Power')
 }
 function seat(x:number,z:number,r=0,k='chair',m='linen'){
 const [w,h,d]=k==='sofa'?[2.89,.98,1.02]:k==='armchair'?[1.13,.98,1.02]:[.55,.92,.56]
 put(k==='sofa'?'Como sofa':k==='chair'?'Dune chair':'Linen armchair',k,m,x,z,w,h,d,r,0,'',true)
 }
 function table(n:string,x:number,z:number,w:number,d:number,h=.76,m='oak',r=0){
 put(n,'table',m,x,z,w,h,d,r,0,'',true)
 }
 function plant(x:number,z:number,s=1,y=0){put('Bird of paradise','plant','leaf',x,z,s*.65,s*1.36,s*.65,0,y,'',true,y<.2)}
 function rug(x:number,z:number,w:number,d:number){put('Handwoven rug','rug','sand',x,z,w,.016,d,0,.008,'',true,false)}
 function art(x:number,z:number,r=0,w=1.45){put('Ochre study','art','clay',x,z,w,1.07,.052,r,1.23,'',true,false)}
 function pendant(x:number,z:number,y=2.15){put('Opal pendant','pendant','brass',x,z,.56,2.98-y,.56,0,y,'Power',false,false)}
 function lamp(x:number,z:number,y:number){put('Reading lamp','lamp','linen',x,z,.32,.48,.32,0,y,'Power',true,false)}
 function unit(x:number,z:number,w:number,h:number,d:number,r=0,y=0,drawers=0,m='oak'){
 put('Cabinet','case',m,x,z,w,h,d,r,y)
 const count=drawers||Math.ceil(w/.61)
 for(let i=0;i<count;i++){
 const a=drawers?0:w*((i+.5)/count-.5),b=d/2+.018
 put(drawers?'Drawer':'Cabinet door',drawers?'drawer':'panel',m,x+a*Math.cos(r)+b*Math.sin(r),z-a*Math.sin(r)+b*Math.cos(r),drawers?w-.012:w/count-.012,drawers?h/count-.012:h-.012,.035,r,y+(drawers?i*h/count:0)+.006,'Open',false,false)
 }
 }
 function bed(x:number,z:number,r:number,m:string){
 put('Upholstered bed','bed',m,x,z,2.18,1.32,2.18,r,0,'',true)
 rug(x,z,3.55,2.85)
 for(const a of [-1.5,1.5]){
 const u=x+a*Math.cos(r)-.72*Math.sin(r),v=z-a*Math.sin(r)-.72*Math.cos(r)
 table('Nightstand',u,v,.61,.52,.54);lamp(u,v,.54)
 }
 }
 function bath(x:number,z:number){
 put('Walk-in shower','shower','chrome',x+.84,z-.74,1.07,2.22,1.26,0,0,'Water')
 put('Wall hung WC','toilet','cream',x-.79,z-1,.46,.79,.71)
 unit(x+1.14,z+.65,.99,.52,.52,-Q,.28,2)
 put('Basin','basin','cream',x+1.14,z+.65,.7,.16,.46,-Q,.8,'Water',false,false)
 put('Round mirror','mirror','brass',x+1.37,z+.65,.84,.84,.06,-Q,1.15,'Power',false,false)
 put('Towel rail','towel','linen',x-1.34,z+.24,.62,.68,.15,Q,.93,'',false,false)
 }
 if(!f){
 bed(-4.25,1.72,0,'sage');unit(-7.54,1.7,1.96,2.51,.59,Q);art(-4.3,.595);plant(-7,5)
 bath(-6.5,-.95)
 put('Washer','washer','cream',-7.26,-5.39,.92,.94,.8,0,0,'Spin')
 unit(-6.1,-5.49,1.37,2.48,.59);unit(-7.53,-3.74,1.98,.93,.63,Q,0,3)
 unit(-4.35,-5.44,.98,2.48,.68)
 put('Refrigerator','fridge','chrome',-3.32,-5.4,.96,2.24,.8,0,0,'Open')
 for(let i=0;i<4;i++){
 const x=-2.33+i*.98
 if(i!==2)unit(x,-5.54,.966,.87,.63,0,0,i===0?3:0)
 else put('Oven','oven','black',x,-5.51,.96,.86,.68,0,0,'Heat')
 if(i!==2)unit(x,-5.68,.974,.91,.39,0,1.64,0,'cream')
 }
 put('Worktop','block','basalt',-.86,-5.49,3.99,.068,.77,0,.87)
 put('Induction hob','hob','black',-.37,-5.46,.82,.045,.58,0,.938,'Heat')
 put('Extractor','hood','chrome',-.37,-5.57,.96,1.28,.63,0,1.69,'Power')
 put('Microwave','oven','black',-2.35,-5.48,.74,.42,.54,0,.94,'Heat')
 put('Espresso machine','coffee','chrome',.68,-5.41,.37,.43,.41,0,.94,'Brew')
 unit(-2.35,-2.75,3,.91,1.04,0,0,0,'oak')
 put('Island counter','block','basalt',-2.35,-2.75,3.26,.085,1.17,0,.91)
 put('Kitchen sink','basin','chrome',-2.78,-2.75,.77,.064,.54,0,.995,'Water')
 plant(-1.32,-2.7,.35,1)
 for(const x of [-3.48,-2.36,-1.24])pendant(x,-2.75,1.91)
 table('Dining table',4.88,-3.29,3.04,1.13,.76,'walnut')
 for(const x of [3.8,4.88,5.96]){
 seat(x,-4.27);seat(x,-2.31,2*Q);pendant(x,-3.29,1.85)
 for(const z of [-3.61,-2.97])put('Stoneware','plate','cream',x,z,.29,.03,.29,0,.76,'',true,false)
 }
 plant(7.16,-5.18,1.3);plant(4.85,-3.29,.43,.76)
 rug(4.91,3.06,4.68,3.72)
 seat(3.04,3.23,Q,'sofa');seat(5.2,1.14,0,'armchair','leather')
 table('Coffee table',4.97,3.26,1.12,1.93,.39,'basalt')
 plant(5,3.72,.36,.39);put('Art books','books','clay',4.95,2.9,.42,.118,.3,.1,.39,'',true,false)
 table('Side table',3.08,1.27,.62,.62,.57);lamp(3.08,1.27,.57)
 plant(7.13,5.08,1.3)
 for(let i=0;i<29;i++)put('Acoustic slat','block','oak',7.416,1.28+.114*i,.086,2.98,.073,0,0,'',false,false)
 put('Media wall','block','oak',7.53,2.89,.15,2.98,3.36)
 unit(7.16,2.89,3.28,.41,.51,-Q,.18,3)
 put('Television','tv','black',7.39,2.89,2.32,1.31,.08,-Q,.95,'Screen')
 unit(2.28,5.56,.78,.87,.45,2*Q);plant(2.28,5.49,.51,.87)
 art(-2.58,5.9,2*Q,.84)
 for(let i=0;i<5;i++)put('Pantry jar','jar',i%2?'sage':'cream',-1.86+i*.163,-5.52,.135,.166+.07*(i%3),.135,0,.94,'',true,false)
 put('Backsplash','block','basalt',-.89,-5.87,4,.72,.054,0,.92)
 put('Runner','rug','sage',.84,2.49,1.52,.013,3.92,0,.008,'',true,false)
 }else{
 bed(5.29,1.74,0,'sand');art(5.3,.594,0,1.94)
 unit(2.47,3.78,2.83,2.51,.61,Q)
 bed(-5.37,1.73,0,'clay');art(-5.37,.595)
 unit(-2.46,2.2,2.85,2.49,.61,-Q)
 bed(-6.7,-3.96,Q,'sage');unit(-2.46,-4.81,1.85,2.48,.61,-Q)
 for(const x of [-6.08,5.15]){
 table('Writing desk',x,5.27,1.69,.63)
 seat(x,4.51);lamp(x-.58,5.3,.76);plant(x+.54,5.31,.4,.76)
 put('Vanity mirror','mirror','brass',x,5.49,.58,.58,.06,2*Q,.78,'Power',false,false)
 }
 plant(7.24,5.14,1.16);plant(-3.55,-5.22,1)
 bath(-.5,-4.5);bath(2.5,-4.5)
 rug(5.55,-1.24,4,2.61)
 seat(5.39,-.21,2*Q,'sofa','sage')
 table('Lounge table',5.27,-1.57,1.55,.72,.43);plant(5.34,-1.58,.38,.43)
 seat(7.17,-2.04,-Q,'armchair')
 art(5.3,.4,2*Q,1.94);plant(4.6,-5,1)
 unit(4.41,-3.71,1.16,.78,.53,Q)
 put('Library','books','clay',4.45,-3.54,.5,.119,.31,0,.785,'',true,false)
 art(4.103,-3.78,Q,1.43)
 for(const z of [-7.45,7.32])for(const x of [z<0?-4:.15,7.9])plant(x,z,.88)
 for(const z of [6.93,-7.12]){
 const x=z>0?4.95:1
 seat(x-1.31,z,Q,'armchair','sand');seat(x+1.31,z,-Q,'armchair','sand')
 table('Bistro table',x,z,.85,.85,.55);plant(x,z,.3,.55);plant(x-2.39,z,.88)
 }
 }
 for(const [x,z] of (f?[[5,3],[-5,3],[-5,-4],[5,-2]]:[[5,3],[-5,3]])){
 put('Ceiling fan','fan','oak',x,z,1.62,.45,1.62,0,2.54,'Spin')
 }
 for(const [x,z] of (f?[[-6,4],[-4,-4],[6,4],[-.6,-4],[2.7,-4],[.8,3],[6,-3],[.8,6.97],[5,7]]:[[4,4],[6,2],[-4,3],[-6.5,-1],[-6.5,-4],[.9,4],[.9,6.7],[-5,6.75],[5,6.8]])){
 put('Downlight','spot','cream',x,z,.18,.054,.18,0,2.926,'Power',false,false)
 }
}
for(const o of items.filter(a=>a.k==='door'||a.k==='patio')){
 const u=o.w/2+.19
 add('Light switch','switch','cream',o.x+Math.cos(o.r)*u+.116*Math.sin(o.r),o.y+1.17,o.z-Math.sin(o.r)*u+.116*Math.cos(o.r),.105,.16,.034,o.r,false,false,'Switch',true)
}
