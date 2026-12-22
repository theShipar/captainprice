const {chromium}=require('playwright'),fs=require('fs'),dir='Evidence/SecondPass/'
;(async()=>{
let b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1600,height:960}})
p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,350))})
await p.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
await p.waitForFunction(()=>window.modelsReady)
await p.evaluate(async()=>{
 frame=()=>{};await new Promise(requestAnimationFrame);ui.style.display='none';overlay.style.display='none'
 window.stage=new T.Scene();stage.background=new T.Color(0x243137);stage.fog=new T.FogExp2(0x223039,.065)
 add(stage,new T.HemisphereLight(0xdceaff,0x9b8371,1.15))
 add(stage,new T.DirectionalLight(0xffddb0,2.5),-2,3,2)
 add(stage,new T.DirectionalLight(0xace6ff,3.1),2,2,-3)
 box(stage,0x243037,0,-.05,0,96,.1,96)
 window.studio=new T.OrthographicCamera(-1.75,1.75,1.05,-1.05,.01,24)
 studio.position.set(0,.93,5);studio.lookAt(0,.93,0)
 window.figures=[]
 for(let i=0;i<4;i++){
  let actor=copySkin(assets.Price);actor.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.pose()});actor.position.x=(i-1.5)*.856;actor.rotation.y=[pi,pi/2,0,-pi/2][i];stage.add(actor);figures.push(actor)
 }
 renderer.render(stage,studio)
})
let snap=async name=>{await p.waitForTimeout(130);await p.screenshot({path:dir+name+'.jpg',quality:94})}
await snap('Price')
await p.evaluate(()=>{
 for(let o of figures)stage.remove(o)
 let x=[-2.38,-1.36,-.31,.83,2.27]
 let bounds=[]
 for(let [i,id] of [0,1,4,5,9].entries()){
  let r=worker(0,id);stage.add(r.p);r.p.position.x=x[i];r.p.rotation.y=pi+[.14,-.42,-.4,.28,-.22][i]
  r.last=r.p.position.clone();r.phase=[.08,.19,.32,.12,.43][i];r.stride=1.25*r.scale
  let e={r,id,pos:r.p.position,attack:0,flinch:0};walkWorker(e,0);setInfectedPose(e)
  r.p.updateMatrixWorld(true);bounds.push([types[id][0],Object.keys(r.bones).length])
 }
 studio.zoom=.53;studio.position.y=1.43;studio.updateProjectionMatrix()
 renderer.render(stage,studio)
})
await snap('Infected')
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
