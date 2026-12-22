// Soft turbulent puffs share a single stream of instanced billboards. Fire
// cools to opaque soot, then loses density while drifting in the yard wind.
const cloudPool=[],embers=[],flashes=[]
const stream=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
const bill=new T.InstancedBufferAttribute(new Float32Array(240*4),4)
const lifeData=new T.InstancedBufferAttribute(new Float32Array(240*4),4)
stream.setAttribute('centerRadius',bill);stream.setAttribute('lifeData',lifeData);stream.instanceCount=0
const clouds=add(scene,new T.Mesh(stream,new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{noiseMap:{value:grain}},
 vertexShader:`attribute vec4 centerRadius,lifeData;varying vec2 v; varying vec4 life;
 void main(){
  v=position.xy*2.; life=lifeData;
  vec4 pos=modelViewMatrix*vec4(centerRadius.xyz,1.);
  pos.xy+=v*centerRadius.w;gl_Position=projectionMatrix*pos;
 }`,
 fragmentShader:`uniform sampler2D noiseMap; varying vec2 v; varying vec4 life;
 float tex(vec2 q){return texture2D(noiseMap,q/512.).r;}
 float fb(vec2 q){
  float n=.0,w=.53;
  for(int k=0;k<5;k++){
   n+=w*tex(q);q=mat2(1.62,1.36,-1.36,1.62)*q+4.;w*=.51;
  }return n;
 }
 void main(){
  if(dot(v,v)>1.)discard;
  float age=life.x;
  float a=life.y+.92*age;
  vec2 uv=mat2(cos(a),sin(a),-sin(a),cos(a))*v;
  vec2 p=uv*2.4+life.y*16.+vec2(.74,-3.2)*age;
  float n=fb(p+1.47*fb(p*1.3+age));
  float d=1.-length(v)+.97*(n-.5);
  float fill=smoothstep(.16,.69,d)*(1.-smoothstep(.74,1.,length(v)));
  float heat=clamp(life.z+.87*(n-.52)+.47*(d-.72),0.,1.);
  vec3 soot=mix(vec3(.066,.061,.055),vec3(.35,.314,.29),clamp(n*1.34+.38*v.y-.18,0.,1.));
  vec3 flame=mix(vec3(.32,.082,.018),vec3(1.,.25,.013),smoothstep(.19,.52,heat));
  flame=mix(flame,vec3(1.,.94,.65),smoothstep(.56,.95,heat));
  vec3 color=mix(soot,flame,smoothstep(.09,.32,heat));
  if(life.w<.6)color=mix(vec3(.28,.29,.31),vec3(.75,.74,.71),n);
  gl_FragColor=vec4(color,fill*life.w*(1.-smoothstep(.29,1.,age)));
 }`
})))
clouds.frustumCulled=false;clouds.renderOrder=3
const streakGeometry=new T.BufferGeometry()
const trails=new T.BufferAttribute(new Float32Array(420*6),3)
const trailTint=new T.BufferAttribute(new Float32Array(420*6),3)
streakGeometry.setAttribute('position',trails);streakGeometry.setAttribute('color',trailTint);streakGeometry.setDrawRange(0,0)
const sparks=add(scene,new T.LineSegments(streakGeometry,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false})))
sparks.frustumCulled=false;sparks.renderOrder=4
const chunks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x372f2a,roughness:.98,flatShading:true}),420)
chunks.frustumCulled=false;chunks.count=0;scene.add(chunks)
const shard=new T.Object3D(),viewDir=V()
function puff(p,v,radius,duration,temp,density){
 if(cloudPool.length===240)cloudPool.shift()
 cloudPool.push({p:p.clone(),v,age:0,radius,duration,temp,density,seed:rand()*27})
}
function gritParticle(p,v,ttl,hot=true,size=.012){
 if(embers.length===420)embers.shift()
 embers.push({p:p.clone(),v,ttl,life:ttl,hot,size,spin:rand()*40,roll:rand()*5})
}
function detonate(center){
 const p=up(center,.22)
 if(opt.flash){
  let lamp=flashes.find(l=>!l.visible)
  if(!lamp&&flashes.length<3){
   lamp=add(scene,new T.PointLight(0xff7220,0,13))
   lamp.flare=glow(scene,0,0,0,0xff8b29,10,1)
   flashes.push(lamp)
  }
  if(lamp){
   lamp.position.copy(up(p,.6));lamp.flare.position.copy(lamp.position)
   lamp.visible=lamp.flare.visible=true;lamp.age=0
  }
 }
 if(opt.shake)P.shock=Math.max(P.shock||0,clamp(1-P.pos.distanceTo(p)/16,0,1))
 for(let j=0;j<28;j++){
  let a=j*2.4,d=rand()*8+1
  let v=V(Math.sin(a)*d,1+rand()*10,Math.cos(a)*d)
  puff(p,v,1.36+rand()*.92,1.3+rand()*1.58,.69+rand()*.57,.94)
 }
 for(let j=0;j<19;j++){
  const a=j*2.4,r=7+rand()*11
  puff(center,V(Math.cos(a)*r,rand()*1.85,Math.sin(a)*r),.72+rand()*.7,1.37+rand()*.8,.05,.5)
 }
 for(let j=0;j<192;j++){
  const a=rand()*pi*2,r=3+rand()**2*21
  gritParticle(p,V(Math.sin(a)*r,rand()*r+.1,Math.cos(a)*r),.49+rand()*1.58,j%4!==0,.008+rand()**2*.051)
 }
}
function clearDebris(){
 embers.length=cloudPool.length=chunks.count=stream.instanceCount=0
 streakGeometry.setDrawRange(0,0)
 for(let l of flashes)l.visible=l.flare.visible=false
}
function simulateDebris(dt){
 for(const lamp of flashes)if(lamp.visible){
  lamp.age+=dt
  lamp.intensity=126*Math.exp(-17*lamp.age)
  lamp.flare.material.opacity=.85*Math.exp(-10*lamp.age)
  if(lamp.age>.46||!opt.flash)lamp.visible=lamp.flare.visible=false
 }
 P.shock=(P.shock||0)*Math.exp(-6.8*dt)
 for(let i=cloudPool.length-1;i>=0;i--){
  const c=cloudPool[i],{p,v}=c
  c.age+=dt
  if(c.age>=c.duration){cloudPool.splice(i,1);continue}
  v.multiplyScalar(Math.exp(-dt*(c.age<.45?5.8:1.45)))
  v.x+=(.87+.39*Math.sin(c.seed+c.age*5))*dt
  v.y+=(c.density>.58?2.6:.41)*dt
  const next=p.clone().addScaledVector(v,dt)
  if(c.age<.52&&!clear(p,next))v.multiplyScalar(-.18)
  else p.copy(next)
 }
 for(let i=embers.length-1;i>=0;i--){
  const part=embers[i],{p,v,hot}=part
  part.life-=dt
  if(part.life<=0){embers.splice(i,1);continue}
  v.multiplyScalar(Math.exp(-(hot?1.67:.45)*dt));v.y-=dt*9.81
  const dest=p.clone().addScaledVector(v,dt)
  if(dest.y<0&&v.y<0){
   v.y*=-.32;v.x*=.7;v.z*=.7;p.y=.01
   if(hot)part.life*=.49
  }else if(!clear(p,dest)){v.multiplyScalar(-.32);part.life*=.54}
  else p.copy(dest)
 }
}
function renderDebris(){
 cam.getWorldDirection(viewDir)
 for(const c of cloudPool)c.depth=c.p.dot(viewDir)
 cloudPool.sort((a,b)=>b.depth-a.depth)
 let count=0,lines=0,dust=0
 for(const c of cloudPool){
  const t=c.age/c.duration,p=c.p
  bill.setXYZW(count,p.x,p.y,p.z,c.radius*(.15+.68*(1-Math.exp(-c.age*8))+.43*t))
  lifeData.setXYZW(count++,t,c.seed,Math.max(0,c.temp-1.84*c.age),c.density)
 }
 stream.instanceCount=count;bill.needsUpdate=lifeData.needsUpdate=true
 for(const part of embers){
  const {p,v,life,hot,roll,spin,size}=part
  const f=life/part.ttl
  if(hot){
   const d=.021+f*.01
   trails.setXYZ(lines,p.x,p.y,p.z);trailTint.setXYZ(lines++,f*2,f*f*.91,.07*f)
   trails.setXYZ(lines,p.x-v.x*d,p.y-v.y*d,p.z-v.z*d);trailTint.setXYZ(lines++,f*.35,.018,0)
  }else{
   shard.position.copy(p);shard.rotation.set(life*spin,life*13,roll+life*6);shard.scale.set(size*1.42,size*.65,size)
   shard.scale.multiplyScalar(Math.min(1,life*9));shard.updateMatrix();chunks.setMatrixAt(dust++,shard.matrix)
  }
 }
 chunks.count=dust;chunks.instanceMatrix.needsUpdate=true;streakGeometry.setDrawRange(0,lines)
 trails.needsUpdate=trailTint.needsUpdate=true
}
