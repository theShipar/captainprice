// Quays beyond the original terminal. Keep the central sightline open.
for(const side of [-1,1]){
 const wing=group(yard),name=side<0?'WEST   /   FREIGHT':'EAST   /   REPAIR'
 for(const [k,[x,z,t]] of [[39,-17,1],[49,-22,0],[61,-14,1],[50,-8,1],[42,2,0],[58,4,0],[38,15,1],[51,17,0],[61,19,1],[47,24,0]].entries()){
  const c=[0x74331f,0x1c454a,0x726245,0x344954][(k+side+1)%4]
  cargo(wing,x*side,z,t,c)
  wall(x*side,z,t?3.14:9.14,t?9.14:3.14,3).visible=false
  if(k%4===0){let tier=group(wing,0,3,0);cargo(tier,x*side,z,t,steel);wall(x*side,z,t?3.14:9.14,t?9.14:3.14,3,steel,3).visible=false}
 }
 for(const z of [-26,-2,12,27]){
  for(const x of [35,65]){
   tube(wing,dark,x*side,4,z,.19,8,.19)
   box(wing,light,x*side,8,z,1.8,.24,.29)
   box(wing,rust,x*side,1,z,.36,2,.36)
   wall(x*side,z,.32,.32,8).visible=false
  }
  for(let x=35;x<66;x+=2)box(wing,0xdf9944,x*side,.012,z,1.25,.009,.11)
 }
 for(const x of [39,52,63])for(const z of [-11,9]){
  let a=wall(side*x,z,2.6,1.4,1.02,0x544d3e)
  for(const d of [-1,1])box(wing,dark,side*x+d,.51,z,.104,1.05,1.45)
 }
 box(wing,dark,side*50,6,-26,30,1.65,.79)
 label(wing,name,side*50,6,-25.58,11,1.19)
 for(let x=35;x<66;x+=3)box(wing,steel,side*x,7,-26,.08,1.5,.08)
 box(wing,orange,side*50,7.57,-26,30,.08,.08)
 for(let x of [37,60])for(let z of [-18,1,19]){
  for(let n=0;n<8;n++)box(wing,0xc18b38,side*x+n*.37, .017,z,.19,.01,1.36).rotation.y=.48
 }
 batch(wing)
 wing.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
}
const bloodGeo=new T.IcosahedronGeometry(1,0),drops=new T.InstancedMesh(bloodGeo,new T.MeshStandardMaterial({color:0x840a08,roughness:.41}),256)
drops.count=0;drops.frustumCulled=false;yard.add(drops)
let spray=[]
function bleed(p,dir){
 for(let i=0;i<19;i++){
  let v=V(rand()-.5,rand()-.36,rand()-.5).multiplyScalar(3).addScaledVector(dir,rand()*3)
  spray.push({p:p.clone(),v,t:1.25+rand(),size:.008+rand()*.024})
 }
 if(spray.length>256)spray.splice(0,spray.length-256)
}
const fleck=new T.Object3D()
function stains(dt){
 spray=spray.filter(s=>(s.t-=dt)>0)
 drops.count=spray.length
 spray.forEach(({p,v,t,size},i)=>{
  const y=floorAt(p,.01,0)+.017
  if(p.y>y){v.y-=dt*10;p.addScaledVector(v,dt)}
  const landed=p.y<=y
  if(landed)p.y=y
  fleck.position.copy(p);fleck.scale.set(landed?3:1,landed?.12:1,landed?4:2.4).multiplyScalar(size*Math.min(1,t*3))
  fleck.rotation.set(0,0,0);if(!landed)fleck.lookAt(p.clone().add(v))
  fleck.updateMatrix();drops.setMatrixAt(i,fleck.matrix)
 })
 if(drops.count)drops.instanceMatrix.needsUpdate=true
}
function resupply(item){
 const frag=item==='frags',cost=frag?120:150
 if(P[item]>=(frag?4:3))return message('Inventory full')
 if(P.cash<cost)return message('Need $'+(cost-P.cash)+' more')
 P.cash-=cost;P[item]++;message((frag?'Frag':'Medkit')+' supplied   /   −$'+cost)
 playLayer('clack',.32,.86);playLayer('latch',.17,1.24,.12)
}
function tactical(C,w,h,u,text,rect,line,hot,white){
 const x=w/2,g=P.inv[P.slot]
 if(P.end&&time-P.cleared<3.5){
  const t=time-P.cleared
  C.save();C.globalAlpha=clamp(Math.min(t*6,3.5-t)*1.6,0,1)
  const band=C.createLinearGradient(x-315*u,0,x+315*u,0)
  for(let [p,c] of [[0,'#03090c00'],[.32,'#03090ce8'],[.68,'#03090ce8'],[1,'#03090c00']])band.addColorStop(p,c)
  rect(x-315*u,h*.216,630*u,99*u,band)
  line(x-156*u,h*.216,x+156*u,h*.216,hot,2)
  text('Wave '+P.w+' cleared',x,h*.216+53*u,41)
  text('+$'+P.income+' earned    /    '+(P.w<=10?'+5 stamina':'Stamina restored')+'    /    '+P.maxStam+' max',x,h*.216+82*u,18,hot)
  C.restore()
 }
 if(!touchPlay&&!P.end)text('B   FRAG  $120     /     N   KIT  $150',x,h*.904,13,'#d2d9d8')
 text('0'+(g.i+1)+'    /    '+guns[g.i][0],w*.975,h*.878,15,white,'right')
 for(let i=0;i<24;i++)rect(w*.975-(24-i)*10*u,h*.97,8*u,4*u,i<24*g.mag/stats(g).mag?(g.mag<6?hot:white):'#cedce34d')
 if(P.hit>0&&P.damage)text(P.damage+' DMG',x+79*u,h*.5+8*u,16,P.reward?hot:white)
 if(!held.KeyM)return
 const scale=Math.min(w/154,h/83)
 C.save();C.translate(x,h*.5);C.scale(scale,scale)
 rect(-74,-37,148,74,'#061015f5')
 for(let k=-65;k<70;k+=5)line(k,-30,k,30,'#99ccdd1f',.1)
 for(let k=-30;k<=30;k+=5)line(-68,k,68,k,'#99ccdd1f',.1)
 for(const b of blocks)rect(b.x-b.w/2,b.z-b.d/2,b.w,b.d,b.top>2?'#526774':'#354955')
 for(let e of foes){C.fillStyle='#ff5134';C.beginPath();C.arc(e.pos.x,e.pos.z,.59,0,7);C.fill()}
 rect(3,20.7,2,.6,'#66ffbd');rect(3.7,20,.6,2,'#66ffbd')
 C.fillStyle='#f5f1de';C.font='2.25px Barlow';C.textAlign='center'
 for(const [j,s] of ['WEST FREIGHT','BREAKWATER 09','EAST REPAIR'].entries())C.fillText(s,(j-1)*49,-32)
 C.fillText(touchPlay?'TAP RADAR TO CLOSE':'M   /   RELEASE TO CLOSE',0,34)
 C.translate(P.pos.x,P.pos.z);C.rotate(-P.yaw);C.beginPath();C.moveTo(0,-2);C.lineTo(1.3,1);C.lineTo(0,.5);C.lineTo(-1.3,1);C.fill();C.restore()
}

const sunOrigin=sun.position.clone()
scene.add(sun.target)
function trackYard(){
 const x=P&&live()?Math.round(P.pos.x/12)*12:0
 sun.position.x=sunOrigin.x+x;sun.target.position.x=x
}
