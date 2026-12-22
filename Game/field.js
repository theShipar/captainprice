// Capture the actual playable level with a high camera for the mission inset.
let reconPlate
function drawRecon(canvas){
 if(!reconPlate){
  reconPlate=document.createElement('canvas')
  reconPlate.width=760;reconPlate.height=236
  const lens=new T.PerspectiveCamera(38,760/236,.08,225)
  lens.position.set(1,4.8,22);lens.lookAt(-1,3,0)
  const nodes=[hangar,yard,far,port,structures,bench,player.p,hands],visible=nodes.map(o=>o.visible)
  nodes.forEach(o=>o.visible=[yard,far,port,structures].includes(o))
  const size=renderer.getSize(new T.Vector2())
  renderer.setSize(760,236,false);renderer.render(scene,lens)
  reconPlate.getContext('2d').drawImage(world,0,0)
  renderer.setSize(size.x,size.y,false)
  nodes.forEach((o,i)=>o.visible=visible[i])
  document.body.style.setProperty('--abrasion','url('+maps['rusty_metal_02_diff.jpg']+')')
 }
 canvas.getContext('2d').drawImage(reconPlate,0,0)
}
// A second depth layer for the briefing space. Low-res steelwork rendered
// through haze keeps the operator in focus in the foreground.
const bay=new T.Scene(),bayCam=new T.PerspectiveCamera(43,1,.1,90)
const behind=new T.WebGLRenderTarget(736,416,{depthBuffer:true})
bay.background=new T.Color(0x264250);bay.fog=new T.FogExp2(0x304551,.039)
const girder=lit(0x091219),crossbar=lit(0x101d24),windowLight=lit(0x7daeb2),hazard=lit(0xff8548)
for(let j=-8;j<=8;j++){
 const x=j*2
 box(bay,girder,x,2,-6,.18,14,.24)
 for(let k=0;k<6;k++){
  box(bay,k==4?windowLight:crossbar,x+1,k*1.2-1.7,-6.5,1.92,1.17,.09)
  box(bay,girder,x+1,k*1.2-1.13,-6,.05,2,.07).rotation.z=pi/2
  if(k===4)for(let v=1;v<6;v++)box(bay,girder,x+v/3,3.1,-6,.025,1.15,.09)
 }
 if(j%3==0)for(let i=0;i<3;i++)box(bay,hazard,x+.55+i*.11,1.2,-5.85,.055,.14,.03)
}
for(let z of [-4.78,-1.5,1.2]){
 for(let y of [3.03,3.57])box(bay,girder,0,y,z,32,.094,.16)
 for(let i=-30;i<31;i++)box(bay,girder,i*.42,3.3,z,.063,.72,.075).rotation.z=i%2?.66:-.66
 for(let i=-3;i<=3;i++){
  box(bay,girder,i*4,2,z,.34,12,.28)
  box(bay,girder,i*4+.7,2.42,z,.132,2,.126).rotation.z=-.79
  box(bay,crossbar,i*4,-.7,z+1,3.95,2.5,1.42)
  box(bay,lit(0x9cdbdc),i*4+1,2.88,z,1.5,.052,.16)
 }
}
batch(bay)
const bayTime={value:0}
const atmosphere=add(cam,new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthWrite:false,depthTest:false,uniforms:{bay:{value:behind.texture},n:{value:grain},t:bayTime},
 vertexShader:'varying vec2 p; void main(){p=uv; gl_Position=vec4(position.xy,.999,1.);}',
 fragmentShader:`varying vec2 p;uniform sampler2D n,bay;uniform float t;
 float f(vec2 u){return texture2D(n,u*.001953125).r;}
 float fog(vec2 a){float s=.0;float b=.53;for(int i=0;i<7;i++){s+=b*f(a);a=mat2(1.68,1.24,-1.24,1.68)*a+3.1;b*=.52;}return s;}
 void main(){
 vec2 a=p*vec2(6.3,3.6)+vec2(t*.018,-t*.036);
 float m=fog(a+fog(a*.71)*2.);
 float u=exp(-length((p-vec2(.487,.52))*vec2(7.,3.9)));
 float v=exp(-length((p-vec2(.78,.72))*vec2(5.,3.5)));
 vec3 b=vec3(0.);
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++)b+=texture2D(bay,p+vec2(float(i)*.00196,float(j)*.0033)).rgb*.04;
 vec3 c=pow(b,vec3(.53))*(.23+.49*m);
 c+=max(.0,m-.19)*(u*vec3(2.85,.84,.31)+v*vec3(.18,.86,.94)+vec3(.04,.11,.14));
 c+=.035*(f(gl_FragCoord.xy)-.5);
 c*=.37+.66*smoothstep(0.,.33,p.y);
 gl_FragColor=vec4(c,1.);
 }`
})))
atmosphere.frustumCulled=false;atmosphere.visible=false;atmosphere.renderOrder=-1000
const ashGeometry=new T.BufferGeometry(),motes=new Float32Array(390*3)
for(let i=0;i<motes.length;i+=3){motes[i]=rand()*4-2;motes[i+1]=rand()*2.8;motes[i+2]=-rand()*2-.22}
ashGeometry.setAttribute('position',new T.BufferAttribute(motes,3))
const ash=add(scene,new T.Points(ashGeometry,new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{t:bayTime},
 vertexShader:`uniform float t;varying float k; void main(){
 vec3 v=position;v.y=mod(v.y+t*(.065+.06*abs(v.x)),2.8);
 v.x+=.21*sin(v.z*10.+t*.7+v.y*2.);
 k=.5+.48*sin(v.z*31.+t*1.9);gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
 gl_PointSize=1.+5.*k;}`,
 fragmentShader:`varying float k;void main(){gl_FragColor=vec4(1.,.35,.08,k*max(0.,1.-2.*distance(gl_PointCoord,vec2(.5))));}`
})))
ash.visible=false
// The live hangar lights remain bound. Its old blockout is outside this shot.
hangar.traverse(o=>{if(o.isMesh||o.isSprite)o.visible=false})
const padShadow=add(hangar,new T.Mesh(new T.PlaneGeometry(1.4,.21),new T.MeshBasicMaterial({color:0x000303,map:glowMap,transparent:true,opacity:.91,depthWrite:false})),0,.022,.04)
let bayPose=''
function studio(home,inspect){
 let active=home||inspect
 sky.visible=far.visible=port.visible=!active
 padShadow.visible=reviewPrice&&!portraitZoom&&!inspect
 atmosphere.visible=ash.visible=active
 bayTime.value=clock
 sun.intensity=active?.16:4.2
 ambient.intensity=active?.81:1.15
 warm.intensity=active?4.8:2.25
 cool.intensity=active?12:6.1
 if(!active)return
 // Reuse the out-of-focus layer while the camera is stationary.
 const poseId=String(inspect)+cam.aspect+':'+reviewPrice+':'+portraitZoom
 if(poseId!==bayPose){
  bayPose=poseId
  bayCam.aspect=cam.aspect;bayCam.updateProjectionMatrix()
  bayCam.position.set(inspect?-3.6:2.15,inspect?1.95:1.1,5.5);bayCam.lookAt(-.34,1.6,0);bayCam.rotateZ(inspect?.04:-.078)
  renderer.setRenderTarget(behind);renderer.render(bay,bayCam);renderer.setRenderTarget(null)
 }
}

// Keep the inspection lights and replace the hard backdrop with the defocused port.
bench.traverse(o=>{if(o.isMesh||o.isSprite)o.visible=false})
add(bench,new T.PointLight(0xff894a,2.1,1.5),-.41,1.68,2.74)
add(bench,new T.PointLight(0x98daf9,1.55,1.5),.37,1.61,2.81)
