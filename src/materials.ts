import * as T from 'three'
export const palette:Record<string,string>={limestone:'#eddbc2',oak:'#c18d61',floor:'#e6c9aa',plaster:'#f4ede2',cream:'#fff8ee',brass:'#c99953',chrome:'#b4b8ba',black:'#292926',marble:'#fff9f0',stone:'#c1af95',grass:'#8b9b58',leaf:'#556832',bark:'#634d39',clay:'#b56643',linen:'#f0e4cf',sand:'#c1a788',sage:'#758880',glass:'#aac6cf',water:'#93e8ff',light:'#ffdea0',heat:'#ff511d',screen:'#66aac2'}
const tex:Record<string,string>={limestone:'stone_wall',oak:'wood_table_001',floor:'wood_floor_deck',stone:'beige_wall_001',marble:'marble_01',grass:'aerial_grass_rock',linen:'fabric_pattern_07',clay:'fabric_pattern_07',sand:'fabric_pattern_07',sage:'fabric_pattern_07',plaster:'beige_wall_001'}
const images=new Map<string,T.Texture>(),loader=new T.TextureLoader(),cache=new Map<string,T.MeshStandardMaterial>()
function texture(t:string,normal:boolean){
 const path='/'+t+(normal?'_nor_gl':'_diff')+'_1k.jpg'
 if(!images.has(path)){
 const a=loader.load(path)
 if(!normal)a.colorSpace=T.SRGBColorSpace
 a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=4
 images.set(path,a)
 }
 return images.get(path)!
}
export function material(m:string,color?:string){
 const key=m+color
 if(cache.has(key))return cache.get(key)!
 const t=tex[m],metal=['chrome','black','brass'].includes(m),clear=m==='glass'||m==='water',glow=['heat','light','screen'].includes(m),col=color||palette[m]||m
 const normal=m==='plaster'?.12:m==='stone'?.38:.56
 const mat=new T.MeshStandardMaterial({name:m,color:col,metalness:metal?.79:clear?.46:0,roughness:metal?.26:clear?.08:m==='marble'?.21:m==='floor'?.43:.82,
 transparent:clear,opacity:m==='glass'?.25:m==='water'?.66:1,depthWrite:!clear,side:T.DoubleSide,
 emissive:glow?col:0,emissiveIntensity:glow?2:0,
 normalMap:t?texture(t,true):null,normalScale:new T.Vector2(normal,normal),
 map:t&&t!=='fabric_pattern_07'&&m!=='plaster'?texture(t,false):null})
 if(m==='oak'||m==='floor'||m==='stone'){
 const tint=m==='oak'?'vec3(1.3,1.04,.84)':m==='floor'?'vec3(1.12,1.,.92)':'vec3(1.04,1.,.97)'
 mat.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
 '#include <map_fragment>\n'+'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.4,.48,.12))), .72)*'+tint+' + vec3('+(m==='oak'?'.042,.023,.012':'.019,.015,.012')+');')}
 mat.customProgramCacheKey=()=>m
 }
 cache.set(key,mat)
 return mat
}
