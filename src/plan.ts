export const H=3.24
export type Opening=[number,number,'door'|'window'|'entry'|'patio'|'high'|'gap']
export type Wall={f:number,side:boolean,c:number,a:number,b:number,t:number,holes:Opening[]}
export const walls:Wall[]=[]
for(const f of [0,1]){
 const line=(side:boolean,c:number,a:number,b:number,...holes:Opening[])=>walls.push({f,side,c,a,b,t:Math.abs(c)===(side?8:6)?.2:.14,holes})
 line(false,6,-8,8,[-5,4.1,'window'],[.9,1.55,f?'patio':'entry'],[5,5,'window'])
 line(false,-6,-8,8,...(f?[[-5,3,'window'],[-.5,1.6,'high'],[2.5,1.6,'high'],[6,1.6,'patio']]:[[-6.5,1.6,'high'],[4.5,4,'window']]) as Opening[])
 line(true,-8,-6,6,[-4,1.6,'high'],...(!f?[[-1,1.2,'high'] as Opening]:[]),[3,2,'window'])
 line(true,8,-6,6,[-3,3,'window'],[3,3.6,'window'])
 line(false,.5,-8,-2,...(f?[]:[[-6.45,1,'door'] as Opening]))
 line(true,-2,.5,6,[5,1.07,'door'])
 if(!f){
 line(true,-5,-6,.5,[-3.15,1,'door'])
 line(false,-2.4,-8,-5)
 }else{
 line(true,2,.5,6,[1.4,1.08,'door'])
 line(false,.5,2,8)
 line(false,-1.9,-8,-2,[-3,1.1,'door'])
 line(true,-2,-6,-1.9)
 line(false,-3,-2,4,[-1,1,'door'],[2,1,'door'])
 line(true,1,-6,-3)
 line(true,4,-6,-3)
 }
}
export type View=[string,number,number,number,number,number]
export const rooms:View[]=[
 ['Garden',0,-4.2,22.7,.12,5],['Front steps',0,.9,8.46,.9,2],['Foyer',0,.78,4.32,3.5,0],['Living room',0,6.88,.36,3.12,3.46],['Dining room',0,1.9,-.8,5,-3.5],['Kitchen',0,1.23,-1.78,-2.25,-3.48],['Utility',0,-5.55,-3.15,-7.1,-5.26],['Guest bedroom',0,-2.6,4.95,-5.7,2],['Guest bath',0,-6.91,-.04,-5.72,-1.64],['Staircase',0,-1.1,4.8,-1.1,-2],
 ['Landing',1,-1.1,-2.2,0,4],['Family lounge',1,5.76,-4.75,5.78,-.48],['Primary suite',1,3.44,5,5.4,1.6],['West bedroom',1,-2.65,5,-5,2],['North bedroom',1,-3,-2.45,-5,-4.8],['West bath',1,-1,-3.55,-.1,-5.5],['East bath',1,2,-3.55,3,-5.5],['Balcony',1,.9,6.68,6,7],['Terrace',1,6,-6.85,0,-7.2],['Driveway',0,-12,15,-1,3]]
export function locate(x:number,z:number,f:number){
 if(!f&&(Math.abs(x)>8||Math.abs(z)>6))return x< -8?19:z>6&&z<8.5&&Math.abs(x-1)<2?1:0
 if(f){
 if(z>6)return 17
 if(z< -6)return 18
 if(z< -3&&x>=-2&&x<4)return x<1?15:16
 if(x< -2&&z< -1.9)return 14
 if(z>.5&&Math.abs(x)>2)return x>0?12:13
 return x>2?11:10
 }
 if(x< -2&&z>.5)return 7
 if(x< -5)return z< -2.4?6:8
 if(x>=-1.8&&x<=-.4&&z>=-1.4&&z<=4)return 9
 return x>1.5?z>0?3:4:z>.5?2:5
}
