import * as T from 'three'
export const palette:Record<string,string>={
 limestone:'#ece8e4',oak:'#ead4bd',floor:'#d1c9c2',plaster:'#f5f3ef',cream:'#f5efe3',
 brass:'#bf9967',chrome:'#d6d4cf',black:'#292a2b',zinc:'#46474c',marble:'#faf6ec',
 stone:'#cdc1ae',grass:'#87a076',leaf:'#536438',bark:'#503928',clay:'#9c7452',
 linen:'#f6e9d9',sand:'#cfbda1',sage:'#89968b',glass:'#b8cbd1',water:'#8bd0d7',
 light:'#ffdc9c',heat:'#d44d2c',screen:'#89a3ae',leather:'#ffeed4',porcelain:'#f5f1e9',
 cotton:'#faf4eb',paver:'#bfb9af',shade:'#382f29',joint:'#605749',boucle:'#e3d5bf',siding:'#dedfdd',basalt:'#29292b',tile:'#ebe6df',walnut:'#805d42'
}
const tex:Record<string,string>={
 limestone:'white_sandstone_bricks_03',oak:'oak_veneer_01',walnut:'oak_veneer_03',floor:'herringbone_parquet',
 marble:'marble_01',basalt:'marble_01',tile:'marble_01',paver:'concrete_pavers',grass:'grass_ground',plaster:'white_plaster_02',
 boucle:'rough_linen',leather:'brown_leather',linen:'rough_linen',clay:'rough_linen',sand:'rough_linen',cotton:'rough_linen',sage:'rough_linen'
}
const loader=new T.TextureLoader(),images=new Map<string,T.Texture>(),cache=new Map<string,T.MeshStandardMaterial>()
function texture(t:string,kind:string){
 const url='/library/'+t+'-'+kind+'.jpg'
 if(!images.has(url)){
 const a=loader.load(url)
 if(kind==='Diffuse')a.colorSpace=T.SRGBColorSpace
 a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=8
 if(t==='rough_linen')a.repeat.set(2,2)
 if(t==='grass_ground')a.repeat.set(.48,.48)
 images.set(url,a)
 }
 return images.get(url)!
}
// Start map requests alongside the model library and both HDRs.
for(const t of new Set(Object.values(tex)))for(const kind of ['Diffuse','arm','nor_gl'])texture(t,kind)
const volume=new T.Data3DTexture(new Uint8Array(200*84*180).fill(150),200,84,180)
volume.format=T.RedFormat;volume.type=T.UnsignedByteType
volume.minFilter=volume.magFilter=T.LinearFilter;volume.unpackAlignment=1;volume.needsUpdate=true
export const baked=fetch('/daylight.bin').then(async r=>{
 const data=new Uint8Array(await r.arrayBuffer())
 if(!r.ok||data.length!==200*84*180)throw Error('Daylight field missing')
 volume.image.data!.set(data);volume.needsUpdate=true
})
export const dusk={value:0}
export function daylight(mat:T.MeshStandardMaterial,wood=false){
 mat.onBeforeCompile=s=>{
 s.uniforms.dayGrid={value:volume}
 s.uniforms.dusk=dusk
 s.fragmentShader='uniform highp sampler3D dayGrid; uniform float dusk;\n'+s.fragmentShader.replace('#include <aomap_fragment>',`
 #include <aomap_fragment>
 vec3 surfNormal=inverseTransformDirection(normal,viewMatrix);
 vec3 wp=cameraPosition - mat3(cameraMatrixWorld)*vViewPosition;
 vec3 coord=(wp+surfNormal*.14+vec3(10.,1.,9.))/vec3(20.,8.4,18.);
 float day=texture(dayGrid,clamp(coord,vec3(.002),vec3(.998))).r;
 float indoor=(1.-smoothstep(7.95,8.32,abs(wp.x)))*(1.-smoothstep(5.95,6.32,abs(wp.z)))*(1.-smoothstep(6.21,6.42,wp.y));
 float bounce=mix(.25+1.19*day,.15+1.73*day,indoor);
 reflectedLight.indirectDiffuse*=bounce;
 reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.08,1.19,1.42),indoor*max(0.,-surfNormal.y));
 reflectedLight.indirectSpecular*=.24+.76*day;
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.21,.113,.055)*indoor*dusk;
 `.replace('mat3(cameraMatrixWorld)','transpose(mat3(viewMatrix))'))
 if(mat.name==='plaster'||['clay','sage','sand','linen','cotton'].includes(mat.name))s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 #ifdef USE_MAP
 vec3 fibers=texture2D(map,vMapUv).rgb;
 float luminance=dot(fibers,vec3(.27,.61,.12));
 diffuseColor.rgb*=vec3(${mat.name==='plaster'?'.76+.12*luminance':'.62+.7*luminance'});
 #endif`)
 if(mat.name==='basalt'){
 s.fragmentShader=`
 float stoneHash(vec2 p){return fract(sin(dot(p,vec2(43.51,78.23)))*31415.927);}
 float stoneNoise(vec2 p){
 vec2 f=fract(p); f=f*f*(3.-2.*f); vec2 i=floor(p);
 return mix(mix(stoneHash(i),stoneHash(i+vec2(1,0)),f.x),mix(stoneHash(i+vec2(0,1)),stoneHash(i+vec2(1)),f.x),f.y);
 }
 `+s.fragmentShader.replace('#include <map_fragment>',`
 vec2 st=vMapUv*vec2(6.,4.);
 float wave=0.;float power=.64;
 for(int j=0;j<6;j++){wave+=power*stoneNoise(st);st=mat2(1.7,1.19,-1.19,1.7)*st;power*=.48;}
 float vein=abs(wave-.59);
 diffuseColor.rgb*=vec3(.52+.84*wave);
 diffuseColor.rgb+=vec3(.134,.13,.126)*exp(-vein*117.)*smoothstep(.28,.77,stoneNoise(st*.075));
 `)
 }
 if(mat.name==='boucle')s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 vec2 strand=vMapUv*96.;
 float loops=sin(strand.x*6.283)*sin(strand.y*6.283);
 vec2 knot=floor(strand);
 float grain=fract(sin(dot(knot,vec2(16.41,77.91)))*19517.11);
 float level=smoothstep(.18,1.,length(fwidth(strand)));
 diffuseColor.rgb*=.52+.35*grain+.13*texture2D(map,vMapUv).r+(.27*loops)*(1.-level);
 `)
 if(mat.name==='tile')s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 diffuseColor.rgb*=vec3(.15+dot(texture2D(map,vMapUv).rgb,vec3(.42,.57,.24)));`)
 if(wood)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),.31);`)
 }
 mat.customProgramCacheKey=()=>wood?'wood2':mat.name==='tile'||mat.name==='basalt'||mat.name==='boucle'?mat.name:mat.name==='plaster'?'washed':['clay','sage','sand','linen','cotton'].includes(mat.name)?'cloth':'day2'
 return mat
}
export function material(m:string,color?:string){
 const key=m+color
 if(cache.has(key))return cache.get(key)!
 const t=tex[m],metal=['chrome','black','zinc','brass'].includes(m),clear=m==='glass'||m==='water',glow=['heat','light','screen'].includes(m),col=color||palette[m]||m
 const arm=t&&m!=='basalt'?texture(t,'arm'):null
 const n=m==='plaster'?.055:t==='rough_linen'?.28:m==='marble'||m==='basalt'?.14:.66
 const mat=daylight(new T.MeshStandardMaterial({
 name:m,color:col,metalness:metal?.85:clear?.25:0,
 roughness:m==='chrome'?.165:m==='zinc'?.54:metal?.3:clear?.055:m==='porcelain'?.19:m==='marble'||m==='basalt'?.49:m==='floor'?.69:m==='oak'?.77:.93,
 transparent:clear,opacity:m==='glass'?.158:m==='water'?.52:1,depthWrite:!clear,side:clear?T.FrontSide:T.DoubleSide,
 emissive:glow?col:0,emissiveIntensity:glow?2.4:0,
 normalMap:t&&m!=='basalt'?texture(t,'nor_gl'):null,normalScale:new T.Vector2(n,n),
 map:t?texture(t,'Diffuse'):null,roughnessMap:arm,aoMap:arm,aoMapIntensity:m==='plaster'?.08:.65,
 envMapIntensity:clear?2.3:metal?1.5:1
 }),m==='oak'||m==='floor')
 cache.set(key,mat)
 return mat
}
