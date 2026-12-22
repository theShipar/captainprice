// Receiver finish uses local coordinates. Only worn corners show bright metal.
function propFinish(m){
 const polymer=['17191d','17181a','161719','242628','1d1d1d'].includes(m.name)
 m.userData.finished=true
 m.metalness=polymer?.13:.61;m.roughness=polymer?.6:.34
 m.color.multiplyScalar(polymer?1.06:1.23)
 if(m.name==='ef6119'){m.color.setHex(0xde521b);m.emissive.setHex(0x542005);return}
 m.onBeforeCompile=shader=>{
  shader.uniforms.abrasion={value:surfaces['rusty_metal_02_diff.jpg']}
  shader.vertexShader='varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position;')
  shader.fragmentShader='uniform sampler2D abrasion;varying vec3 localPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=localPos.zy+localPos.x*vec2(.59,.71);
   float haze=texture2D(abrasion,3.2*p).g;
   float grit=texture2D(abrasion,p*11.).r;
   float marks=texture2D(abrasion,p*vec2(3.,41.)).b;
   float edge=smoothstep(.05,.5,length(fwidth(normalize(vNormal))));
   diffuseColor.rgb*=.61+.53*haze+.31*marks+.39*grit;
   diffuseColor.rgb+=vec3(.24,.225,.21)*edge*(.12+.72*grit);
   diffuseColor.rgb+=.027*smoothstep(.66,.91,grit)+.011*smoothstep(.66,.91,marks);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+.19*(haze-.42)-.12*edge,.26,.82);`)
 }
}
// Price has separate responses for skin, cornea, woven fabric, polymer and hardware.
// Sample weave in undeformed object space so that it travels with the skeleton.
function dressPrice(m){
 const id=m.name
 m.userData.finished=true
 if(id==='fffdfa'||id==='fffdfb'||id==='fffdfc'||id==='fffdfd'){
  m.map.anisotropy=8
  m.color.setRGB(.96,1.01,1.09)
  m.roughness=.68
  if(id==='fffdfa'){
   const relief=surfaces['price_relief.jpg']
   relief.flipY=false;relief.needsUpdate=true
   m.bumpMap=m.roughnessMap=relief;m.bumpScale=.00032;m.roughness=1
  }
  if(id==='fffdfb'){
   m.roughness=.5;m.color.setRGB(.76,.85,.89)
   m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
     material.specularColor*=.135;
    `)
   }
   m.emissiveMap=m.map;m.emissive.setRGB(.065,.091,.115)
  }
  if(id==='fffdfc')m.color.setRGB(1.18,1.42,1.65)
  return
 }
 if(['231e1b','362c26','53463c','2c241f','796a5b','998b78','64594f'].includes(id)){
  m.side=T.DoubleSide;m.color.multiplyScalar(.78);m.roughness=.58;return
 }
 if(['b47559','a06756'].includes(id)){
  m.roughness=.69;m.color.multiplyScalar(.84)
  if(id==='b47559'){
   m.onBeforeCompile=s=>{
    s.uniforms.pores={value:surfaces['price_weave.jpg']}
    s.vertexShader='varying vec3 armPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\narmPoint=position;')
    s.fragmentShader='uniform sampler2D pores;varying vec3 armPoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 u=vec2(armPoint.x-armPoint.z,armPoint.y+armPoint.z*.25);
     float p=texture2D(pores,u*5.).b;
     float d=texture2D(pores,u*vec2(1.54,.42)).b;
     diffuseColor.rgb*=vec3(.57+.49*p+.4*d,.58+.59*p+.26*d,.61+.55*p+.31*d);
    `)
   }
  }
  return
 }
 const camo=['212737','212739','22283a','333442','35394a','1b2b41'].includes(id)
 const scarf=['403c27','4e492f','49432e','48432d','383522','514b32'].includes(id)
 const hardware=['232428','292c31','17181a','282724','16171c','695e51','1c1c1f','1f1f1f','87735a','23201e','322f2c'].includes(id)
 if(camo)m.color.setHex(0x2e2f3b)
 if(scarf)m.color.multiplyScalar(.94)
 m.roughness=hardware?.48:.85;m.metalness=hardware?.21:0
 if(!camo&&!scarf&&!hardware)m.color.multiplyScalar(1.19)
 const variant=camo?'navy':scarf?'wrap':hardware?'metal':'canvas'
 m.customProgramCacheKey=()=>variant
 m.onBeforeCompile=shader=>{
  shader.uniforms.weave={value:surfaces['price_weave.jpg']}
  shader.vertexShader='varying vec3 cut;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncut=position;')
  shader.fragmentShader='uniform sampler2D weave;varying vec3 cut;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 grainUV=vec2(cut.x+.53*cut.z,cut.y-.35*cut.z);
   vec3 fabric=texture2D(weave,grainUV*1.92).rgb;
   vec3 fibers=texture2D(weave,grainUV*2.97).rgb;
   float fleck=texture2D(weave,grainUV*6.62).b;
   float dye=${camo?'(.06+fabric.r*1.86)':'1.'};
   float thread=${hardware?'0.':'(fibers.g-.5)*.85'};
   diffuseColor.rgb*=dye*(.15+.91*fabric.b+.75*fleck+thread);
   diffuseColor.rgb+=.031*smoothstep(.65,.93,fabric.b)*fleck;
   float bend=length(fwidth(normalize(vNormal)));
   diffuseColor.rgb+=smoothstep(.14,.79,bend)*.025*fabric.b;
   diffuseColor.rgb*=.94+.12*sin(440.*grainUV.y+fibers.b*2.)*(1.-smoothstep(.001,.006,fwidth(grainUV.y)));
  `)
  if(camo||scarf)clothMotion(shader,'jacket')
 }
}
// GLBs are embedded by pack.cjs. No network, fallback mesh or hidden LOD choice.
const assets={}, clips={}
let gloveBones,gripSocket
function joints(root){
 const result={}
 root.traverse(o=>{if(o.isBone)result[o.name]=o})
 return result
}
async function loadModels(){
 const loader=new AssetLoader()
 let done=0
 const total=Object.keys(models).length
 await Promise.all(Object.entries(models).map(async ([name,encoded])=>{
  // Keep the offline file small and avoid expanding every byte to a JS number.
  let bytes
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(encoded)
  else{
   const bin=atob(encoded);bytes=new Uint8Array(bin.length)
   for(let j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j)
  }
  const gz=bytes[0]===31&&bytes[1]===139
  if(gz&&!window.DecompressionStream)throw Error('Please use a current desktop browser with gzip support.')
  const buffer=gz?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():bytes.buffer
  const {scene:root}=await loader.parseAsync(buffer,'')
  window.briefing.update(84+15*(++done/total),"Preparing characters and weapons  /  "+done+" of "+total)
  const bones=joints(root)
  if(name.startsWith('Drifter')&&(!bones.Head||!bones.KneeL||!bones.DigitR4))throw Error(name+' skeleton incomplete')
  if(name=='Gloves'&&(!bones.PalmL||!bones.ThumbR))throw Error('Required wrist skin missing')
  root.traverse(o=>{
   if(!o.isMesh)return
   o.castShadow=o.receiveShadow=true
   if(o.isSkinnedMesh){o.frustumCulled=false;o.normalizeSkinWeights()}
   const m=o.material
   if(m.userData.finished)return
   if(name==='Price'||name==='Gloves'){dressPrice(m);return}
   if(gunAssets.includes(name)){propFinish(m);return}
   if(['ff6814','cefc67','87bf48'].includes(m.name)){m.emissive.copy(m.color);m.emissiveIntensity=m.name=='ff6814'?2.8:1.1}
   m.userData.finished=true; m.map=surfaces['rusty_metal_02_diff.jpg'];m.normalMap=surfaces["rusty_metal_02_nor_gl.jpg"];m.normalScale.setScalar(.23);m.color.multiplyScalar(1.95)
   if(m.name=='ef6119'){m.color.setHex(0xf76518);m.emissive.setHex(0x682005);return}
   if(m.name=='ff9b25'){m.emissive.setHex(0xff7811);m.emissiveIntensity=2.1;return}
   
   
   // Non-colour dirt mask. Skinning should never slide the dirt across the cloth.
   const flex=['b6481d','96361c','ce6122','802e24','777326','423333'].includes(m.name)?'infected':''
   const mask=surfaces['rusty_metal_02_diff.jpg']
   m.onBeforeCompile=s=>{
    s.uniforms.patina={value:mask}
    s.vertexShader='varying vec3 bindPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbindPoint=position;')
    s.fragmentShader='uniform sampler2D patina; varying vec3 bindPoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 plane=bindPoint.zy+bindPoint.xx*vec2(.47,.83);
      float lum=dot(diffuseColor.rgb,vec3(.299,.587,.114));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum),.04);
      float value=texture2D(patina,plane*1.35).r;
      float fleck=texture2D(patina,plane*12.).g;
      diffuseColor.rgb*=.34+value*1.31+fleck*.49;
      diffuseColor.rgb+=smoothstep(.69,.89,fleck)*.014;
    `)
   }
   const setup=m.onBeforeCompile
   m.onBeforeCompile=s=>{setup(s);if(flex)clothMotion(s,flex)}
   m.customProgramCacheKey=()=>'cloth'+flex
  })
  if(name.startsWith('Drifter')||types.some(([type])=>type===name))enableAsh(root)
  assets[name]=root
 }))
 hands.add(assets.Gloves);gloveBones=joints(assets.Gloves)
 gripSocket=group(gloveBones.PalmR,-.048,.081,0)
 gripSocket.name='PrimaryGrip'
 fitPrice();window.modelsReady=true
}
function vektor(fit){
 const root=assets.Vektor.clone()
 root.mag=root.getObjectByName('Magazine');root.bolt=root.getObjectByName('Bolt')
 root.tip=group(root,0,.019,-.645)
 root.support=group(root,-.063,-.081,-.31)
 root.support.name='SupportGrip'
 if(fit.includes(1)){
  for(let j=0;j<24;j++){
   let a=j*pi/12
   chamfer(root,dark,.045*Math.cos(a),.116+.045*Math.sin(a),-.082,.014,.014,.203).rotation.z=a
  }
 }else optic(root)
 if(fit.includes(3)||fit.includes(4))chamfer(root,0x332e2b,0,-.085,-.326,.048,fit.includes(3)?.128:.066,.067)
 root.mag.scale.y=fit.includes(5)?1.2:fit.includes(6)?.9:1
 return root
}
function poseGloves(gun,i,reload,kick,reach=reload){
 gun.scale.setScalar(1);gripSocket.add(gun);gun.position.set(0,0,0);gun.rotation.set(0,0,0)
 const b=gloveBones
 const socket=gun.support?.position||V(-.063,-.081,i==5?-.09:-.31)
 // The support hand moves off the fore-end before the feed starts moving.
 // Blend in local space so all eight fore-end lengths meet the same hand.
 const dz=(socket.z+.31)*(1-reach)+(i===5?.319:.16)*reach+(i===5?.087:.045)*reload
 const dy=(i===5?-.051:-.084)*reach-([3,4,7].includes(i)?.203:.14)*reload
 const dx=-.039*reload-.012*Math.sin(pi*reach)
 b.TwistL.position.set(.056+dx*.46,.084+dy*.41,-.267+dz*.56)
 b.WristL.position.set(.086+dx*.54,.059+dy*.59,-.098+dz*.44)
 b.WristL.rotation.set(-.78*reach-.29*reload,.24*reach,-.135*reload)
 b.TwistL.rotation.z=0
 const open=Math.sin(pi*reach)
 for(let k=0;k<4;k++){
  b['KnuckleL'+k].rotation.z=-.57*open+.087*reach
  b['TipL'+k].rotation.z=-.56*open+.036*kick+.18*reach
  b['KnuckleR'+k].rotation.x=.045*kick
 }
 b.ThumbL.rotation.x=.26*open+.09*reach
 b.TipR0.rotation.y=-.22*kick
}
function worker(variant,id=0){
 const p=copySkin(assets[id?types[id][0]:'Drifter'+variant]);scene.add(p)
 const bones=joints(p),mixer=new T.AnimationMixer(p)
 const clip=clips[variant]??=strideClip(variant)
 mixer.clipAction(clip).play()
 let scale=[1,.987,.74,1.07,1,1.15,1.04,1,1.08,1.49][id]
 p.scale.set(scale*([5,9].includes(id)?1.18:1),scale,scale)
 return {p,bones,mixer,variant,scale,detailed:true}
}
function strideClip(variant){
 const tracks=[],samples=48,at=Array.from({length:samples+1},(_,i)=>i/samples)
 function rotate(name,fn){
  tracks.push(new T.QuaternionKeyframeTrack(name+'.quaternion',at,at.flatMap(t=>new T.Quaternion().setFromEuler(new T.Euler(...fn(t*2*pi))).toArray())))
 }
 for(let j of [-1,1]){
  const key=j<0?'L':'R'
  let phase=a=>a+(j>0?pi:0)
  rotate('Arm'+key,a=>[.66-.69*Math.cos(phase(a))+.12*j,.12*j,j*(.24+.09*Math.sin(a))])
  rotate('Elbow'+key,a=>[.36+.27*Math.sin(phase(a)),0,-.082*j])
  rotate('Hand'+key,a=>[-.21+.18*Math.cos(phase(a)),j*.25,j*.14])
  for(let k=0;k<5;k++)rotate('Digit'+key+k,a=>[.1*Math.sin(a+k),0,-j*(.19+.16*Math.cos(phase(a)+k*.3))])
 }
 rotate('Spine',a=>[-.39+.05*Math.sin(2*a),.16*Math.sin(a),.092*Math.sin(a+.47)+(variant-1)*.07])
 rotate('Neck',a=>[.21+.08*Math.cos(a-.32),-.125*Math.sin(a-.42),.06*Math.cos(a)])
 rotate('Head',a=>[.081+.04*Math.cos(a-.46),.08*Math.cos(a),-.075+.085*variant])
 rotate('Jaw',a=>[.065+.07*Math.sin(a*2-.4),0,0])
 return new T.AnimationClip('Stagger'+variant,1,tracks)
}
// Gait phase follows distance traveled. The planted foot moves backwards by
// that same distance in root space until the heel lifts.
const smooth01=t=>(t=clamp(t,0,1),t*t*(3-2*t))
function walkWorker(e,dt){
 const {r,pos,id}=e,b=r.bones
 const travel=Math.min(.15,Math.hypot(r.last.x-pos.x,r.last.z-pos.z))
 const speed=dt?travel/(dt*r.scale):1.3,run=smooth01((speed-1.78)/1.53)
 const heavy=id===5||id===9
 const amount=clamp(speed*.82,0,1)
 r.drive=(r.drive??amount)+(amount-(r.drive??amount))*(1-Math.exp(-dt*17))
 r.run=(r.run??run)+(run-(r.run??run))*(1-Math.exp(-dt*11))
 const stride=r.stride*(1+.54*r.run),phaseBefore=r.phase
 r.phase=(r.phase+travel/stride)%1;r.last.copy(pos)
 const a=r.phase*2*pi,offset=r.variant*1.67+id*2.22,age=e.age||0
 const stagger=Math.sin(a+.45)*.099*(1-r.run)
 // Evaluate the authored clip at the same phase as the procedural feet.
 r.mixer.setTime(r.phase)
 const cycle=e.attack?1-(e.attack-time)/(e.duration||.56):1
 const recoil=Math.max(0,1-(time-(e.contact??-3))/.32)
 const draw=e.attack?Math.sin(pi*smooth01(cycle/.79)):0
 const strike=e.attack?smooth01((cycle-.56)/.43):smooth01(recoil)
 const shove=(e.flinch||0)/.13,lead=e.lead||1
 const effort=r.drive,fast=r.run
 const crouch=id===2||id===7&&e.attack
 const stepWidth=heavy?.055:.036
 const roll=Math.sin(a+stagger)*effort
 const limp=(r.variant-1)*.018*roll
 const breath=Math.sin(age*3.87+offset)
 const hipDrop=(crouch?.18:0)+.044*strike+.025*draw
 const weight=.875+.026*effort*(-Math.cos(a*2))+.007*breath+limp-hipDrop-.038*fast
 b.Pelvis.position.set(stepWidth*roll,weight,-.105*strike+.043*draw)
 b.Pelvis.rotation.set(0,.113*roll,.046*roll)
 b.Spine.rotation.set(-.26-.14*fast+.086*breath+.044*Math.sin(2*a+.7)-.32*strike+.16*draw+.39*shove-(crouch?.49:0)+(heavy?.115:0),
  -.22*roll+lead*(.43*draw-.36*strike)+.12*shove,-.11*roll+.053*Math.sin(age*4.2+offset)+.095*(r.variant-1))
 b.Neck.rotation.set(.174+.094*fast+.045*Math.cos(a-.51)+(crouch?.37:0),.07*roll,.044*Math.sin(age*5+offset))
 b.Head.rotation.set(.04+.12*strike+.31*shove+.06*Math.sin(age*4.9+offset),.075*Math.sin(age*2+offset)-lead*.19*draw+.125*strike*lead,.084*(r.variant-1)+.22*shove+.034*Math.cos(a))
 b.Jaw.rotation.x=.09+.083*Math.sin(age*6)+.25*draw+.41*strike
 if(dt&&effort>.47&&Math.floor(phaseBefore*2)!==Math.floor(r.phase*2)&&P&&pos.distanceToSquared(P.pos)<105){
  playLayer('boot',heavy?.37:.13,(heavy?.56:.8)*(.87+rand()*.24),0,pos)
 }
 for(let j of [-1,1]){
  const side=j<0?'L':'R',u=(r.phase+(j<0?.5:0))%1
  const plant=.558-.183*fast,t=clamp((u-plant)/(1-plant),0,1)
  const lift=Math.sin(t*pi),footZ=stride/r.scale*(u<plant?u-plant*.5:plant*(.5-smooth01(t)))*effort
  const local=V(.112*j,0,footZ).applyAxisAngle(V(0,1,0),r.p.rotation.y).multiplyScalar(r.scale).add(pos)
  const surface=clamp((floorAt(local,.076,.26)-pos.y)/r.scale,-.18,.24)
  const y=weight-.164-surface-(.112+.117*fast)*lift*effort+.113*j*Math.sin(b.Pelvis.rotation.z)
  const z=footZ-b.Pelvis.position.z+.113*j*Math.sin(b.Pelvis.rotation.y)
  const bend=Math.acos(clamp((y*y+z*z-.395**2-.37**2)/(.79*.37),-1,1))
  const thigh=Math.atan2(-z,y)+Math.atan2(.37*Math.sin(bend),.395+.37*Math.cos(bend))
  b['Hip'+side].rotation.set(thigh-.078,-.096*roll,.063*j-.034*roll)
  b['Knee'+side].rotation.set(.17-bend,0,.025*j*lift)
  b['Foot'+side].rotation.set(bend-thigh-.092-(.32+.34*fast)*lift+.115*Math.sin(pi*u/plant)*(u<plant),-.115*j,0)
  const swing=Math.cos(a+(j<0?pi:0)-.38)*effort
  const reach=j===lead?1:.43
  const arm=b['Arm'+side],elbow=b['Elbow'+side]
  arm.rotation.x=(.68-.38*fast)+.18*j+.56*swing-.58*draw*reach+1.48*strike*reach+.13*breath-.24*shove
  arm.rotation.y=j*(.14-.15*strike)+lead*(.23*draw-.38*strike)
  arm.rotation.z=j*(.27+.116*roll+.45*draw*reach+.33*shove)
  elbow.rotation.x=.36+.5*fast+.23*Math.sin(a+.3)*j+.15*breath+.67*draw*reach-.17*strike
  elbow.rotation.z=j*(-.17-.24*strike)
  b['Hand'+side].rotation.x=-.36+.16*Math.sin(age*6+j)+.26*strike
  for(let n=0;n<5;n++)b['Digit'+side+n].rotation.z=-j*(.39+.12*Math.sin(n*.83+age*5)+.42*strike)
 }
}
function collapse(f,dt){
 const {r,impact,sign}=f,b=r.bones
 if(!f.startPose&&f.age<.18){
  f.startPose=['Pelvis','Spine','Neck','Head','HipL','HipR','KneeL','KneeR','ArmL','ArmR','ElbowL','ElbowR'].map(name=>[b[name],b[name].quaternion.clone()])
  f.startHeight=b.Pelvis.position.y
 }
 const t=f.age,fall=smooth01(t/.65),fold=smooth01(t/.31),settle=smooth01((t-.31)/.51)
 const bounce=Math.sin(17*Math.max(t-.54,0))*Math.exp(-9*Math.max(t-.54,0))
 if(t>1.25&&r.p.position.y<=floorAt(r.p.position,.28,.24)+.001){f.settled=true;return}
 const v=r.p.position
 move(v,impact.clone().multiplyScalar(dt*Math.exp(-4*t)),.32,.8)
 const base=floorAt(v,.28,.24)
 v.y=Math.max(base,v.y-dt*5)
 b.Pelvis.position.y=.862-.653*fall-.104*(fold-settle)+bounce*.068
 b.Pelvis.rotation.set(1.32*fall,.37*sign*fall,.24*sign*fall)
 b.Spine.rotation.set(-.41*fold+.48*settle,.21*sign*fall,-.19*sign*fall)
 b.Neck.rotation.x=.36*fold-.63*settle
 b.Head.rotation.z=sign*.52*settle
 for(let j of [-1,1]){
  const s=j<0?'L':'R'
  b['Hip'+s].rotation.x=.72*fold-.20*settle+.07*j*sign
  b['Knee'+s].rotation.x=-1.3*fold+.86*settle
  b['Arm'+s].rotation.set(.44-.55*settle,.16*j,j*(.35+.53*fall))
  b['Elbow'+s].rotation.x=.73*fold-.23*settle
 }
 if(f.startPose){
  const weight=1-smooth01(t/.18)
  for(const [bone,from] of f.startPose)bone.quaternion.slerp(from,weight)
  b.Pelvis.position.y+=(f.startHeight-b.Pelvis.position.y)*weight
  if(!weight)f.startPose=null
 }
 if(!f.land&&t>.51){f.land=true;playLayer('hit',.42,.68,0,v);puff(up(v,.08),V(0,.48,0),.61,.89,0,.27)}
}
