const gunAssets=['Vektor','Mako','Breach','Goliath','Reactor','Kite','Kestrel','Tempest']
function propWeapon(i,fit){
 if(!i)return vektor(fit)
 let name=gunAssets[i],root=assets[name].clone()
 root.bolt=root.getObjectByName(name+'Slide');root.mag=root.getObjectByName(name+'Feed')
 root.propIndex=i
 root.barrel=root.getObjectByName('ReactorRotor')
 root.tip=group(root,0,i===5?.032:.02,-[.645,.425,.787,.746,.813,.195,.885,.684][i])
 root.support=group(root,-.063,-.08,i==5?-.075:i==1?-.225:i==4?-.418:-.32)
 if(i===5&&fit.includes(4)){
  for(const side of [-1,1])chamfer(root,dark,side*.027,-.099,.012,.006,.089,.036).rotation.x=-.32
 }else if(fit.includes(3)||fit.includes(4))chamfer(root,dark,0,-.078,-.245,.053,.116,.074)
 if(fit.some(k=>k===7||k===8))chamfer(root,0x524f42,0,-.056,-.221,.114,.087,.113)
 root.mag.scale.y=fit.includes(5)?1.19:fit.includes(6)?.91:1
 return root
}
const graphiteColor=0x303133
function fitPrice(){
 player.p.clear()
 const actor=assets.Price
 player.p.add(actor)
 player.bones=joints(actor)
 player.head=player.bones.Head
 player.body=group(player.p)
 const keyLight=add(hangar,new T.PointLight(0xffe3cd,.76,3),.46,2.015,1.05)
 keyLight.decay=2
 // Dressing-room key and edge lights. Limit shadow coverage to the operator.
 key.color.setHex(0xffecdb);key.intensity=5.4
 const softbox=add(hangar,new T.DirectionalLight(0xffd6ac,2.36),-1.4,3.1,1.05)
 softbox.target=group(hangar,0,1.07,0)
 softbox.castShadow=true
 softbox.shadow.mapSize.setScalar(touchPlay?768:1536)
 Object.assign(softbox.shadow.camera,{left:-.87,right:.87,top:1.08,bottom:-1.08,near:.2,far:4})
 softbox.shadow.camera.updateProjectionMatrix()
 softbox.shadow.bias=-.00014;softbox.shadow.normalBias=.0014
 cool.intensity=6.1;cool.color.setHex(0x70dce5)
}
// Two-bone reach, with an elbow pole outside the plate carrier.
function reachPrice(side,target){
 const b=player.bones,A=b['Arm'+side],E=b['Elbow'+side],H=b['Hand'+side]
 let s=side=='L'?-1:1
 let dir=target.sub(A.position),d=clamp(dir.length(),.14,.56)
 dir.normalize()
 let pole=V(.72*s,-1,.32)
 pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 const la=E.position.length(),lb=H.position.length(),x=(la*la-lb*lb+d*d)/(2*d)
 let elbow=dir.clone().multiplyScalar(x).addScaledVector(pole,Math.sqrt(Math.max(0,la*la-x*x)))
 A.quaternion.setFromUnitVectors(E.position.clone().normalize(),elbow.clone().normalize())
 E.quaternion.setFromUnitVectors(H.position.clone().normalize(),dir.multiplyScalar(d).sub(elbow).applyQuaternion(A.quaternion.clone().invert()).normalize())
 // Express both palms in the rifle frame, cancelling elbow and upper-arm twist.
 const palm=s>0?new T.Euler(1.26,-.05,-.14):new T.Euler(.17,.07,1.54)
 H.quaternion.copy(A.quaternion).multiply(E.quaternion).invert().multiply(gun.quaternion).multiply(new T.Quaternion().setFromEuler(palm))
 const release=P&&live()&&P.action?.type=="Reload"&&s<0?Math.sin((P.action.end-time)*pi/P.action.duration):0
 for(let k=0;k<5;k++)b['Digit'+side+k].rotation.set(-.16,.09*k,-s*(k==4?-.12:(s<0?1.21:k==0?.31:1.02)+k*.046-.79*release))
}
function pricePose(home,walk,breath){
 const b=player.bones,phase=home?0:P.walk,c=home?0:P.stance
 let speed=home?0:Math.min(1,P.vel.length()/4.4),kick=home?0:P.kick
 let offset=home?0:P.action?.type=='Reload'?Math.sin((P.action.end-time)*pi/P.action.duration):0
 const yaw=home?0:P.pitch
 flexTime.value=home?clock:time;flexForce.value.copy(home?V():P.flex)
 const air=home?0:Math.min(1,Math.abs(P.dy)*.24)
 const stride=home?0:P.vel.dot(forward())/7.1,lateral=home?0:P.vel.dot(right())/7.1
 b.Pelvis.position.set(.023*Math.sin(phase)*speed,.895-.318*c-.025*speed*Math.cos(phase*2)-.036*air,.086*c)
 b.Spine.rotation.set(-.05-.22*c-.125*speed+yaw*.18+kick*.077,.068*Math.sin(phase)*speed+.028*breath,.014*breath-.092*lateral)
 b.Neck.rotation.x=.05+.12*c
 b.Head.rotation.set(.026*Math.sin(clock*1.47)+.17*yaw,home?.03+.046*Math.sin(clock*.72):0,-.038+.024*Math.sin(clock*.9))
 for(let j of [-1,1]){
  let side=j<0?'L':'R',u=(phase/(pi*2)+(j<0?.5:0))%1
  let swing=Math.max(0,-Math.sin(2*pi*u))
  let z=(u<.5?u-.25:.25-.5*(2*u-1)**2*(5-4*u))*1.47
  let y=b.Pelvis.position.y-.15-.14*speed*swing-.081*air
  let travel=z*stride-.09*c+.093*air*j
  if(!home){let footPos=P.pos.clone().addScaledVector(right(),.16*j).addScaledVector(forward(),-travel);y-=clamp(floorAt(footPos,.11,.24)-P.pos.y,-.14,.21)}
  let k=Math.acos(clamp((travel**2+y*y-.395**2-.37**2)/(.79*.37),-1,1))
  let a=Math.atan2(-travel,y)+Math.atan2(.37*Math.sin(k),.395+.37*Math.cos(k))
  const stance=home?.113:.07
  b['Hip'+side].rotation.set(a-.078,0,stance*j-z*lateral)
  b['Knee'+side].rotation.x=.17-k
  b['Foot'+side].rotation.set(k-a-.092-.49*swing*speed,-j*(home?.235:.12),-stance*j+z*lateral)
 }
 const blink=Math.pow(Math.max(0,Math.cos(clock*1.61)),230)
 for(const j of [-1,1]){
  const eye=b['Eye'+j]
  eye.scale.y=Math.max(.06,1-blink)
  eye.rotation.y=.026*Math.sin(clock*.91)
 }
 if(home&&reviewPrice){
  gun.visible=false;b.Head.rotation.set(0,.035*Math.sin(clock),0)
  for(let j of [-1,1]){
   const s=j<0?'L':'R'
   b['Arm'+s].rotation.set(-.02,0,j*.03+.015*breath)
   b['Elbow'+s].rotation.set(.09,0,-j*.08)
   b['Hand'+s].rotation.set(-.06,0,0)
   for(let k=0;k<5;k++)b['Digit'+s+k].rotation.z=-j*.28
  }
  return
 }
 const socket=player.body
 socket.position.copy(b.Pelvis.position).add(b.Spine.position)
 socket.rotation.copy(b.Spine.rotation)
 socket.add(gun)
 gun.scale.setScalar(home?.77:1);gun.position.set(home?.047:.119,home?.159:.228-.083*offset,home?-.233:-.301+.049*kick)
 gun.rotation.set(home?-.396:yaw*.82+.08+.14*kick,.2+(home?1.48:0)+.28*offset,-.13-.44*offset,home?"YXZ":"XYZ")
 gun.updateMatrix()
 for(let s of ['L','R']){
  let end=s=='L'?V(-.087,-.087,(gun.support?.position.z??-.31)+offset*.15):V(.066,-.094,.108)
  end.y-=s=='L'?.23*offset:0
  reachPrice(s,end.applyMatrix4(gun.matrix))
 }
 gun.mag.position.set(-offset*.034,-.152*offset,.022*offset)
 gun.mag.rotation.set(-offset*.16,0,-offset*.14)
 gun.bolt.position.z=gun.barrel||gun.propIndex===6?0:kick*.045
}
function setInfectedPose(e){
 let {id,r}=e,b=r.bones
 if(id==1){b.Spine.rotation.x-=.135;b.Neck.rotation.x+=.125}
 if(id==2||id==7&&e.attack){
  for(let side of ['L','R'])b['Arm'+side].rotation.x+=.56
 }
 if(id==3)b.Spine.rotation.x+=.19
 if(id==4&&e.attack)b.Neck.scale.setScalar(1+.12*Math.sin(time*12))
 else b.Neck.scale.setScalar(1)
 if(id==6){b.Jaw.rotation.x+=.18+.11*Math.sin(time*4);b.Head.rotation.x+=.23}
 if(id==8)for(let s of ['L','R'])b['Arm'+s].rotation.x+=.74
 if(id==5||id==9){b.Spine.rotation.x+=.11;b.ArmL.rotation.z-=.09;b.ArmR.rotation.z+=.09}
}
const shells=[],shellPool=[]
function casing(i){
 let shot=i==2||i==7
 let o=shellPool.find(x=>!x.visible&&x.shot==shot)
 if(!o){
  o=group(scene);o.shot=shot
  let brass=new T.MeshStandardMaterial({color:0xe9af52,metalness:.51,roughness:.26})
  let d=shot?.021:.013,h=shot?.064:.047
  tube(o,shot?0x802720:brass,0,0,0,d,h,d)
  tube(o,brass,0,-h*.47,0,d*1.14,.004,d*1.14)
  tube(o,0x221a15,0,h*.501,0,d*.77,.001,d*.77)
  tube(o,brass,0,-h*.31,0,d*1.04,.009,d*1.04)
  shellPool.push(o)
 }
 o.visible=true
 let v=right().multiplyScalar(1.65+rand()*.84).addScaledVector(forward(),-.35-rand()*.88)
 v.y=1.43+rand()*.96;v.addScaledVector(P.vel,.69)
 o.position.copy(gun.localToWorld(V(.054,.045,-.094)))
 o.rotation.set(pi/2,0,0)
 shells.push({o,v,spin:V(rand()*26-13,rand()*32-16,14+rand()*21),age:0,bounce:0})
 if(shells.length>45)shells.shift().o.visible=false
}
function shellStep(dt){
 for(let k=shells.length-1;k>=0;k--){
  let s=shells[k],{o,v,spin}=s,p=o.position
  s.age+=dt
  if(s.age>3.7){o.visible=false;shells.splice(k,1);continue}
  if(s.bounce>=4)continue
  o.rotateX(dt*spin.x);o.rotateY(dt*spin.y);o.rotateZ(dt*spin.z)
  v.y-=9.81*dt
  let end=p.clone().addScaledVector(v,dt),floor=floorAt(p,0,.01)+.009
  if(end.y<=floor&&v.y<0){
   p.y=floor;v.y*=-.36;v.x*=.68;v.z*=.68;spin.multiplyScalar(.54)
   if(s.bounce<2){playLayer('brass',(.092+rand()*.066)/(1+1.75*s.bounce),(o.shot?.55:.86)+rand()*.22,0,p)}
   if(++s.bounce>=4||v.y<.16){s.bounce=4;o.rotation.set(pi/2,rand()*pi,0)}
  }else if(!clear(p,end)){v.multiplyScalar(-.43);spin.multiplyScalar(.6)}
  else p.copy(end)
 }
}
// Render fitted weapons offscreen. Reuse each silhouette until the fittings change.
const thumbCache=new Map()
let previewRenderer
function previewGun(i,fit){
 const key=i+'-'+fit.join('-')
 if(thumbCache.has(key))return thumbCache.get(key)
 if(!previewRenderer){
  previewRenderer=new T.WebGLRenderer({antialias:true,alpha:true})
  previewRenderer.setSize(432,180)
 }
 const s=new T.Scene(),g=gunMesh(i,fit,'wheel')
 s.add(g)
 g.rotation.set(.065,pi/2-.088,0)
 const bounds=new T.Box3().setFromObject(g),center=bounds.getCenter(V()),size=bounds.getSize(V())
 const half=Math.max(size.y*1.22,size.x*.535)
 const camera=new T.OrthographicCamera(-half,half,half/2.4,-half/2.4,.01,9)
 camera.position.copy(center);camera.position.z+=2;camera.lookAt(center)
 add(s,new T.HemisphereLight(0xf0f8ff,0xded5ce,3.4))
 add(s,new T.DirectionalLight(0xfff1d0,5),-2,3,2)
 add(s,new T.DirectionalLight(0xc0e9ff,5),1,2,-1)
 previewRenderer.render(s,camera)
 const canvas=document.createElement('canvas');canvas.width=432;canvas.height=180
 canvas.getContext('2d').drawImage(previewRenderer.domElement,0,0)
 s.remove(g)
 if(thumbCache.size>36)thumbCache.delete(thumbCache.keys().next().value)
 thumbCache.set(key,canvas);return canvas
}
// Cached duotone from each fitted mesh. Keep silhouettes legible over combat.
const etchedGuns=new WeakMap()
function etch(preview,hot){
 let pair=etchedGuns.get(preview)
 if(!pair){pair=[];etchedGuns.set(preview,pair)}
 const index=+hot
 if(!pair[index]){
  const c=document.createElement('canvas'),p=c.getContext('2d')
  c.width=preview.width;c.height=preview.height
  p.drawImage(preview,0,0);p.globalCompositeOperation='source-atop'
  p.fillStyle=hot?'#170f0cde':'#fff7e4cf';p.fillRect(0,0,c.width,c.height);pair[index]=c
 }
 return pair[index]
}
function wheelChoice(dx,dy,deadZone){
 if(Math.hypot(dx,dy)<deadZone)return -1
 const slot=(Math.round(Math.atan2(dx,-dy)*4/pi)+8)%8
 return P.inv[slot]?.own?slot:-1
}
function drawWheel(C,x,y,w,h){
 const i=P.inv[wheel]?.own?wheel:P.slot,inv=P.inv[i],a=guns[i],zoom=Math.min(h/930,w/1060)
 const accent='#ff601f',ivory='#fff5df'
 C.save()
 C.fillStyle='#04101555';C.fillRect(0,0,w,h)
 C.translate(x,y-24*zoom);C.scale(zoom,zoom)
 function print(str,x,y,size,color=ivory,bold=false,align='center'){
  C.save();C.translate(x,y);C.transform(1,0,-.14,1,0,0)
  C.font=size+'px '+(bold?'Anton':'Barlow')+',Impact';C.textAlign=align;C.fillStyle=color;C.fillText(String(str).toUpperCase(),0,0);C.restore()
 }
 function arc(r,start,end,color,width=1){
  C.beginPath();C.arc(0,0,r,start,end);C.strokeStyle=color;C.lineWidth=width;C.stroke()
 }
 const tilt=-pi/2
 for(let j=0;j<8;j++){
  const angle=j*pi/4+tilt,inventory=P.inv[j],g=guns[j],hot=inventory.own&&wheel===j
  const cx=Math.cos(angle)*261,cy=Math.sin(angle)*261
  C.save()
  C.beginPath();C.arc(0,0,357,angle-.389,angle+.389);C.arc(0,0,148,angle+.386,angle-.386,true);C.closePath()
  let fill=C.createRadialGradient(0,0,145,0,0,357)
  fill.addColorStop(0,hot?'#ff7b20ee':inventory.own?'#2d4149ed':'#111a20ec')
  fill.addColorStop(1,hot?'#f44408f5':inventory.own?'#263539bf':'#111e23c7')
  C.fillStyle=fill;C.fill();C.strokeStyle=hot?'#ffba68':'#bacbc95c';C.lineWidth=hot?2:1;C.stroke()
  if(hot||j===P.slot){C.shadowColor=hot?accent:ivory;C.shadowBlur=hot?16:0;arc(358,angle-.386,angle+.386,hot?'#ffad50':ivory,4)}
  C.restore()
  C.save();C.globalAlpha=inventory.own?1:.22
  C.drawImage(etch(previewGun(j,inventory.fit),hot),cx-83,cy-44,166,69)
  C.restore()
  print(inventory.own?inventory.mag+'  /  '+inventory.res:'W'+g[1]+'  ·  $'+g[2],cx,cy+42,18,hot?'#180e08':inventory.own?ivory:'#afbec38c')
  print(j+1,Math.cos(angle)*333,Math.sin(angle)*333+6,15,hot?'#150c06':'#ced7d796')
 }
 C.beginPath();C.arc(0,0,144,0,pi*2);C.fillStyle='#05090bea';C.fill()
 arc(145,0,2*pi,'#fff5df99');arc(377,0,pi*2,'#d2e8ef4d')
 for(let j=0;j<96;j++){
  const t=j*pi/48
  C.save();C.rotate(t);C.fillStyle=j%12?'#effffc70':ivory
  C.fillRect(365,-.7,j%12?5:16,1.4);C.restore()
 }
 const focus=i*pi/4+tilt
 arc(377,focus-.37,focus+.37,accent,3)
 print(wheel<0?'Equipped':inv.own?'Available':'Locked',0,-83,16,'#cbd2d2')
 print(a[0],0,-15,a[0].length>8?40:44,ivory,true)
 print('/   '+classes[i]+'   /',0,20,22,accent)
 print(inv.own?inv.mag+'    /    '+inv.res:'Wave '+a[1]+'    $'+a[2],0,71,30)
 if(wheel>=0){
  C.save();C.rotate(Math.atan2(wy,wx));C.beginPath();C.moveTo(128,-7);C.lineTo(141,0);C.lineTo(128,7);C.fillStyle=accent;C.fill();C.restore()
 }
 print(touchPlay?'':('[ '+nameKey('wheel')+' ]'),-108,432,24,accent)
 print(wheel<0?'Move to select':inv.own?'Release to equip':'Unlock at supply',touchPlay?0:31,432,24)
 if(w/zoom>1250){
  let L=-x/zoom+58,R=x/zoom-60
  for(const [k,[label,v]] of ratings(i,inv.fit).entries()){
   let y=-348+k*42
   print(label,R-166,y,19,ivory,false,'right')
   for(let n=0;n<10;n++){C.save();C.translate(R-152+n*15,y-12);C.transform(1,0,-.34,1,0,0);C.fillStyle=n<v*10?accent:'#bfc4c665';C.fillRect(0,0,12,11);C.restore()}
  }
  print('Frag    × '+P.frags,L,-348,22,ivory,false,'left');print('Kit       × '+P.kits,L,-306,22,ivory,false,'left')
 }
 C.restore()
}
// Secondary motion is integrated on the gameplay clock so focus loss freezes it.
const flexTime={value:0},flexForce={value:new T.Vector3()}
function followMotion(dt){
 const accel=P.vel.clone().sub(P.lastVelocity).multiplyScalar(1/Math.max(dt,.001))
 P.lastVelocity.copy(P.vel)
 let target=V(-accel.dot(right())*.019,-Math.abs(Math.sin(P.walk))*.11*P.vel.length()+P.dy*.24,-accel.dot(forward())*.022-P.kick*.48)
 P.flexV.addScaledVector(target.sub(P.flex),dt*132).multiplyScalar(Math.exp(-dt*12))
 P.flex.addScaledVector(P.flexV,dt).clampLength(0,1.3)
 P.stance+=(P.crouch-P.stance)*(1-Math.exp(-dt*16))
}
function clothMotion(shader,kind){
 shader.uniforms.flexTime=flexTime
 shader.uniforms.flexForce=flexForce
 const weight=kind=='hair'?'.0035*smoothstep(1.67,1.83,position.y)':kind=='jacket'?'.007*(.25+.75*smoothstep(.16,.34,abs(position.x)))':'.011*(1.-smoothstep(.78,1.22,position.y))'
 shader.vertexShader='uniform float flexTime;uniform vec3 flexForce;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 float wind=sin(flexTime*3.6+position.z*17.+position.x*15.);
 float wrinkle=sin(position.y*91.+position.z*19.+flexTime*8.);
 transformed+=${weight}*(${kind=='infected'?'vec3(wind*.5,wrinkle*.37,wind*.48)':'flexForce+vec3(.13*wind,.13*wrinkle,.18*wind)'});
 `)
}
// Concentric, hollow optic with recessed coated lenses and two rail clamps.
function precisionSight(root,long){
 const optic=group(root,0,.116,-.098)
 optic.name='KestrelOptic'
 const front=long?-.226:-.174
 function shell(points,c){
  const shape=points.map(([z,r])=>new T.Vector2(r,z))
  const geo=new T.LatheGeometry([...shape,shape[0]],48)
  const material=metalFinish(c).clone();material.side=T.DoubleSide
  const m=add(optic,new T.Mesh(geo,material));m.rotation.x=pi/2
  return m
 }
 function band(z,d,r,c){shell([[z,.027],[z,r-.002],[z+.002,r],[z+d-.002,r],[z+d,r-.002],[z+d,.027]],c)}
 shell([[front,.039],[front,.046],[front+.005,.048],[front+.043,.048],[-.084,.031],[.068,.031],[.089,.039],[.144,.039],[.146,.032],[.092,.032],[.065,.026],[-.085,.026],[front+.038,.039]],0x25292c)
 band(front+.006,.011,.05,0x121619)
 band(front+.023,.004,.049,0x937249)
 band(.084,.029,.042,0x16191b)
 band(.118,.006,.041,0x555958)
 band(.131,.019,.043,0x141719)
 for(const z of [-.064,.046]){
  band(z-.012,.024,.035,0x111518)
  chamfer(optic,0x292c30,0,-.038,z,.065,.026,.035)
  for(const side of [-1,1]){
   chamfer(optic,0x454a4d,side*.032,-.042,z,.012,.023,.04)
   add(optic,new T.Mesh(new T.CylinderGeometry(.006,.006,.006,6),metalFinish(0x14171a)),side*.039,-.042,z).rotation.z=pi/2
  }
 }
 for(const side of [0,1]){
  const dial=group(optic,0,0,-.009)
  dial.rotation.z=-side*pi/2
  for(const [y,r,h,c] of [[.033,.019,.02,0x34373a],[.046,.021,.012,0x161819],[.054,.016,.004,0x46484a]])
   add(dial,new T.Mesh(new T.CylinderGeometry(r,r,h,32),metalFinish(c)),0,y,0)
  chamfer(dial,0xe2d2ac,0,.056,0,.003,.001,.022)
 }
 for(const [z,r] of [[front+.005,.039],[.126,.032]]){
  const glass=new T.MeshPhysicalMaterial({color:0x245b66,transparent:true,opacity:.48,roughness:.13,metalness:.46,clearcoat:1,side:T.DoubleSide,depthWrite:false})
  add(optic,new T.Mesh(new T.CircleGeometry(r,48),glass),0,0,z)
 }
 return optic
}

// One accessory assembly for the workbench, weapon wheel and both cameras.
function fitAccessories(root,i,fit){
 const style=sightFor(i,fit)
 root.sight=style
 if(['Scout','Long Eye','Mil cross'].includes(style)){
  root.scope=precisionSight(root,style==='Long Eye')
 }else if(style==='Holographic')optic(root,true)
 else if(style==='Red dot'||style==='Ghost ring'){
  const ring=style==='Ghost ring',r=ring?.035:.029
  const socket=group(root,0,.116,i===5?.016:-.065)
  for(const z of [-.012,.012])add(socket,new T.Mesh(new T.TorusGeometry(r,.004,8,40),metalFinish(0x292c31)),0,0,z)
  const hood=add(socket,new T.Mesh(new T.CylinderGeometry(r,r,.024,40,1,true),metalFinish(0x17191d)))
  hood.rotation.x=pi/2
  chamfer(socket,0x323537,0,-.041,0,.047,.036,.041)
  if(!ring){
   add(socket,new T.Mesh(new T.CircleGeometry(r,40),new T.MeshBasicMaterial({color:0x9f3723,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide})))
   chamfer(socket,dark,r+.004,0,0,.013,.021,.019)
  }
 }else if(style==='Diamond'||style==='Chevron'){
  optic(root)
 }else if(style==='Brackets'){
  for(const x of [-.044,.044])chamfer(root,graphiteColor,x,.105,-.12,.013,.046,.019)
 }
 if(fit.includes(SUPPRESSOR)||fit.includes(COMP)){
  const quiet=fit.includes(SUPPRESSOR),len=quiet?(i===5?.125:.166):.068
  const r=i===5?.019:.029
  const mount=group(root,0,root.tip.position.y,root.tip.position.z)
  root.extension=len;root.tip.position.z-=len
  const collar=(z,d,radius,c)=>{
   const geo=forms['cap'+d+':'+radius]??=new T.CylinderGeometry(radius,radius,d,36)
   add(mount,new T.Mesh(geo,metalFinish(c)),0,0,z).rotation.x=pi/2
  }
  collar(-len*.5,len,r,quiet?0x232729:0x474849)
  collar(-.009,.023,r+.003,0x171a1b)
  collar(-len,.003,r*.55,0x060707)
  for(let k=0;k<3;k++){
   if(quiet)collar(-len+.008+k*.008,.003,r+.001,0x434548)
   else for(const side of [-1,1])chamfer(mount,0x0c0e10,side*r,0,-.028-k*.014,.005,r,.008)
  }
 }
 if(fit.includes(LASER)){
  const pistol=i===5
  const mount=group(root,pistol?0:.046,pistol?-.034:.004,pistol?-.144:i===1?-.264:-.364)
  chamfer(mount,0x21262a,0,0,0,.033,.032,.076)
  chamfer(mount,0x474a48,0,0,-.03,.035,.034,.01)
  root.emitter=oval(mount,mint,0,0,-.04,.011,.011,.006)
 }
 return root
}
const laserSpot=glow(scene,0,0,0,0x41ff98,.085,1)
function updateLaser(){
 laserSpot.visible=false
 if(!live()||!gun?.emitter||P.action||P.vault)return
 const eye=cam.position,rayEnd=cam.getWorldDirection(V()).multiplyScalar(50).add(eye)
 const range=trace(eye,rayEnd)
 if(range>=49.99)return
 const point=laserSpot.position.copy(rayEnd).sub(eye).normalize().multiplyScalar(range-.04).add(eye)
 if(clear(gun.emitter.getWorldPosition(V()),point)){
  laserSpot.scale.setScalar(.025+.006*range);laserSpot.visible=true
 }
}
