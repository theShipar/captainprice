// Only advance the shared dissolve once the last living infected has fallen.
const ashPhase={value:0}
function ashShader(shader){
 shader.uniforms.ashPhase=ashPhase
 shader.vertexShader='varying vec3 ashPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',
  'ashPoint=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>')
 shader.fragmentShader='uniform float ashPhase;varying vec3 ashPoint;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
 #include <clipping_planes_fragment>
 float ashEdge=0.;
 if(ashPhase>0.){
  vec3 p=floor(ashPoint*33.);
  vec3 h=fract(p*.1031);
  h+=dot(h,h.yzx+33.33);
  float grain=fract((h.x+h.y)*h.z);
  float edge=.67*grain+.165*(1.+sin(dot(ashPoint,vec3(4.,8.,3.))))-ashPhase;
  if(edge<0.)discard;
  ashEdge=1.-smoothstep(0.,.055,edge);
 }`).replace('#include <opaque_fragment>',
 'outgoingLight=mix(outgoingLight,vec3(2.4,.39,.045),ashEdge);\n#include <opaque_fragment>')
}
const ashDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
ashDepth.onBeforeCompile=ashShader
function enableAsh(root){
 const seen=new Set()
 root.traverse(o=>{
  if(!o.isMesh)return
  o.customDepthMaterial=ashDepth
  const m=o.material
  if(seen.has(m))return
  seen.add(m)
  const setup=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.onBeforeCompile=function(s,renderer){setup.call(this,s,renderer);ashShader(s)}
  m.customProgramCacheKey=()=>key+'-ash'
 })
}
// A single bounded particle buffer samples the final pose of every body.
const ashLimit=touchPlay?2400:6200
const remainsGeometry=new T.BufferGeometry()
const ashPositions=new T.BufferAttribute(new Float32Array(ashLimit*3),3)
const ashSeeds=new T.BufferAttribute(new Float32Array(ashLimit*3),3)
remainsGeometry.setAttribute('position',ashPositions);remainsGeometry.setAttribute('seed',ashSeeds)
const ashTime={value:0}
const fallenAsh=new T.Points(remainsGeometry,new T.ShaderMaterial({
 uniforms:{elapsed:ashTime},transparent:true,depthWrite:false,
 vertexShader:`attribute vec3 seed;uniform float elapsed;varying float fade;varying float heat;
 void main(){
  float age=elapsed-seed.x*1.55;
  float t=clamp(age/.85,0.,1.);
  vec3 pos=position+vec3(.38*seed.y+.16*sin(8.*t+seed.z*6.),.38+seed.z*.8,seed.y-.48)*t;
  vec4 view=modelViewMatrix*vec4(pos,1.);
  gl_Position=projectionMatrix*view;
  gl_PointSize=clamp((14.+seed.y*23.)/max(.1,-view.z),1.,8.);
  fade=smoothstep(0.,.09,t)*(1.-smoothstep(.38,1.,t));
  heat=seed.z*(1.-t);
 }`,
 fragmentShader:`varying float fade;varying float heat;
 void main(){
  float mask=1.-smoothstep(.24,.5,length(gl_PointCoord-.5));
  gl_FragColor=vec4(mix(vec3(.14,.16,.17),vec3(1.,.47,.12),heat),mask*fade);
 }`
}))
fallenAsh.frustumCulled=false;fallenAsh.visible=false;scene.add(fallenAsh)
function seedEmbers(){
 const bodies=fx.filter(f=>f.r),per=Math.min(210,Math.floor(ashLimit/bodies.length))
 let i=0
 const p=V()
 for(const {r} of bodies){
  r.p.updateMatrixWorld(true)
  const bones=Object.values(r.bones)
  for(let j=0;j<per;j++){
   p.setFromMatrixPosition(bones[Math.floor(rand()*bones.length)].matrixWorld)
   ashPositions.setXYZ(i,p.x+.19*(rand()-.5),Math.max(r.p.position.y+.04,p.y+.18*(rand()-.5)),p.z+.18*(rand()-.5))
   ashSeeds.setXYZ(i++,rand(),rand(),rand())
  }
 }
 ashPositions.needsUpdate=ashSeeds.needsUpdate=true;remainsGeometry.setDrawRange(0,i)
 fallenAsh.visible=true
}
function resetAsh(){ashPhase.value=ashTime.value=0;fallenAsh.visible=false}
function waveFinish(dt){
 if(P.outro==null){
  P.outro=0;until=0
  playLayer('pressure',.33,.72)
 }
 P.outro+=dt
 const t=P.outro-.96
 if(t<=0)return
 if(!fallenAsh.visible){seedEmbers();playLayer('cloth',.38,.57)}
 ashPhase.value=smooth01(t/1.65);ashTime.value=t
 if(t<2.4)return
 for(const f of fx)if(f.r)disposeEnemy(f)
 fx=fx.filter(f=>!f.r);resetAsh();P.outro=null
 P.maxStam=Math.min(150,P.maxStam+5);P.stam=P.maxStam
 P.cleared=time;mode='break';P.end=time+25;P.tick=0
 victoryTone();playLayer('clack',.24,1,.18)
}
function countdown(){
 const n=Math.ceil(P.end-time)
 if(n>0&&n<=5&&P.tick!==n){
  P.tick=n;playLayer('clack',.33,n===1?1.54:1.19)
  playLayer('latch',.16,1.7,.035)
 }
}

// Test the whole fallen character once instead of submitting every skinned
// part behind the camera. The pose stays intact when the player turns back.
const remainsView=new T.Frustum(),remainsMatrix=new T.Matrix4(),remainsBounds=new T.Sphere()
function showRemains(visible){
 remainsView.setFromProjectionMatrix(remainsMatrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 for(const f of fx)if(f.r){
  const r=f.r
  remainsBounds.center.copy(r.p.position)
  remainsBounds.radius=2.6*r.scale
  r.p.visible=r.shadow.visible=visible&&remainsView.intersectsSphere(remainsBounds)
 }
}
