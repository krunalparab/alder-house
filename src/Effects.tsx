import {useFrame} from '@react-three/fiber'
import {useEffect,useMemo} from 'react'
import * as T from 'three'

// Resolve contact shade in view space, then apply the canvas tone curve and output transform once.
export function Effects({high}:{high:boolean}){
 const pass=useMemo(()=>{
 const target=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(2,2),samples:high?2:0})
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const dimensions=new T.Vector2(),inverse=new T.Matrix4()
 const material=new T.ShaderMaterial({
 uniforms:{depthTex:{value:target.depthTexture},source:{value:target.texture},dimensions:{value:dimensions},invProjection:{value:inverse}},
 defines:{TAPS:high?18:10},
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 st;
 uniform mat4 invProjection;
 uniform sampler2D depthTex, source;
 uniform vec2 dimensions;
 vec3 unproject(vec2 uv){
 vec4 q=invProjection*vec4(uv*2.-1.,texture2D(depthTex,uv).r*2.-1.,1.);
 return q.xyz/q.w;
 }
 void main(){
 vec3 center=unproject(st);
 vec3 normal=normalize(cross(dFdx(center),dFdy(center)));
 float occlusion=0.;
 if(center.z> -34.){
 float px=clamp(.18*dimensions.y/(-center.z*invProjection[1][1]),5.,110.);
 float theta=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 vec2 dir=vec2(cos(theta),sin(theta));
 for(int i=0;i<TAPS;i++){
 float a=(float(i)+.5)/float(TAPS);
 vec2 uv=st+dir*(1.8+px*a*a)/dimensions;
 vec3 d=unproject(uv)-center;
 float dist=max(.0001,length(d));
 occlusion+=max(0.,(dot(d,normal)-.0015)/dist-.075)*(1.-smoothstep(.06,.49,dist));
 dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
 }
 }
 float visibility=exp(-3.35*occlusion/float(TAPS));
 gl_FragColor=vec4(texture2D(source,st).rgb*visibility,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
 quad.frustumCulled=false
 return {target,camera,dimensions,inverse,quad}
 },[high])
 useEffect(()=>()=>{pass.target.dispose();pass.quad.geometry.dispose();pass.quad.material.dispose()},[pass])
 useFrame(({gl,scene,camera})=>{
 const {target,dimensions,inverse,quad}=pass
 gl.getDrawingBufferSize(dimensions);target.setSize(dimensions.x,dimensions.y)
 inverse.copy(camera.projectionMatrixInverse)
 gl.setRenderTarget(target);gl.render(scene,camera);gl.setRenderTarget(null)
 gl.render(quad,pass.camera)
 },1)
 return null
}
