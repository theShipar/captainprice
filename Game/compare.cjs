const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
const before=process.argv[2]=='before',dir='Evidence/Correction/',tag=before?'before':'after'
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1200,height:720}})
p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()=='error')console.log(m.text())})
await p.addInitScript(()=>{let n=3789;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})
await p.goto(require('url').pathToFileURL(before?'/tmp/priceBefore.html':process.cwd()+'/../Captain Price VS Zombies.html').href)
await p.waitForFunction(()=>typeof drawUI=='function'&&ui.innerHTML.length>0)
await p.waitForTimeout(500)
const shot=async name=>{await p.waitForTimeout(100);await p.screenshot({path:dir+tag+'-'+name+'.jpg',quality:94})}
await shot('lobby')
let data=await p.evaluate(()=>{
 deploy();for(let i=0;i<445;i++)step(.01);clock=4.45;opt.fov=67;P.yaw=0;P.pitch=-.04;pose()
 window.frame=()=>{};window.lead=foes[0];window.paint=()=>{pose();renderer.render(scene,cam);hud()}
 let result={}
 for(let [role,obj] of Object.entries({worker:lead.r.p,hands,weapon:gun,portrait:player.head})){
 let verts=0,bones=new Set(),kinds=new Set(),materials=new Set()
 obj.traverseVisible(o=>{if(o.isMesh&&!(role=='hands'&&gun.getObjectById(o.id))){verts+=o.geometry.attributes.position.count*(o.isInstancedMesh?o.count:1);o.skeleton?.bones.forEach(b=>bones.add(b.name));kinds.add(o.type);materials.add(o.material.name||o.material.type)}})
 result[role]={verts,bones:[...bones],kinds:[...kinds],materials:[...materials]}}
 return result})
fs.writeFileSync(dir+tag+'.json',JSON.stringify(data,null,2))
await p.waitForTimeout(150)
for(let d of [4,7,16]){
 await p.evaluate(d=>{lead.pos.set(0,0,21-d);lead.r.p.position.copy(lead.pos);paint();overlay.style.display='block'},d)
 await shot(d+'m');await p.evaluate(()=>overlay.style.display='none');await shot(d+'m-clean')}
await p.evaluate(()=>{lead.r.p.position.z=17;paint();window.wire=new THREE.MeshBasicMaterial({wireframe:true,color:0xd6e3df});scene.overrideMaterial=wire;renderer.render(scene,cam)})
await shot('wire')
await p.evaluate(()=>{scene.overrideMaterial=null;hands.visible=false;cam.position.set(0,1.1,19.42);cam.lookAt(0,.95,17);cam.fov=48;cam.updateProjectionMatrix();renderer.render(scene,cam)})
await shot('front')
await p.evaluate(()=>{cam.position.set(2.45,1.1,17);cam.lookAt(0,.95,17);renderer.render(scene,cam)})
await shot('side')
await p.evaluate(()=>{P.ads=1;paint()});await shot('aim')
await p.evaluate(()=>{P.ads=0;action('Reload',1.6);P.action.end=time+.8;paint()});await shot('reload')
await p.evaluate(()=>{P.action=null;P.kick=.65;paint()});await shot('recoil')
await p.evaluate(()=>{state('loadout');inspect(0);paint()});await shot('bench')
for(let [name,a] of [['face',0],['left',1.57],['right',-1.57],['back',3.14]]){
 await p.evaluate(angle=>{mode='lobby';orbit=angle;pose();player.head.rotation.y=0;cam.position.set(0,1.685,.74);cam.lookAt(0,1.675,0);cam.fov=39;cam.updateProjectionMatrix();ui.style.display='none';renderer.render(scene,cam)},a)
 await shot(name)}
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
