import {Environment,useEnvironment} from '@react-three/drei'
import {BackSide} from 'three'

useEnvironment.preload({files:'/library/residential_garden.hdr'})
useEnvironment.preload({files:'/kloofendal_48d_partly_cloudy_puresky_1k.hdr'})

// Keep the residential horizon below the eaves. Sky and local reflections use independent exposures.
export function Backdrop({env,bg}:{env:number,bg:number}){
 const garden=useEnvironment({files:'/library/residential_garden.hdr'})
 const clouds=useEnvironment({files:'/kloofendal_48d_partly_cloudy_puresky_1k.hdr'})
 return <>
 <Environment map={garden} environmentIntensity={env*.94}/>
 <mesh frustumCulled={false} renderOrder={-500}>
 <sphereGeometry args={[70,48,32]}/>
 <shaderMaterial side={BackSide} depthWrite={false}
 uniforms={{garden:{value:garden},clouds:{value:clouds},intensity:{value:bg}}}
 vertexShader={`varying vec3 dir;
 void main(){dir=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}`}
 fragmentShader={`
 uniform sampler2D garden,clouds;
 uniform float intensity;
 varying vec3 dir;
 void main(){
 vec3 n=normalize(dir);
 vec2 uv=vec2(atan(n.z,n.x)*.15915494+.5,asin(n.y)*.31830989);
 vec3 horizon=texture2D(garden,vec2(fract(uv.x+.08),clamp(.508+uv.y*2.4,.38,.88))).rgb;
 vec3 sky=texture2D(clouds,vec2(fract(uv.x+.17),.52+uv.y*.94)).rgb;
 vec3 col=mix(.92*horizon,sky*.81,smoothstep(.022,.071,uv.y));
 gl_FragColor=vec4(mix(vec3(dot(col,vec3(.26,.63,.11))),col,.76)*intensity,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}/>
 </mesh>
 </>
}
