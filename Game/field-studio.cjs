const {chromium}=require('playwright'),fs=require('fs'),dir='Evidence/Field/'
;(async()=>{
let b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:2304,height:1536}})
p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,350))})
await p.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
await p.waitForFunction(()=>window.modelsReady)
await p.evaluate(async()=>{
 frame=()=>{};await new Promise(requestAnimationFrame);ui.style.display='none';overlay.style.display='none'
 window.stage=new T.Scene();stage.background=new T.Color(0x766a64);stage.fog=new T.FogExp2(0x796e68,.018)
 add(stage,new T.HemisphereLight(0xdceaff,0xceb298,1.97))
 add(stage,new T.DirectionalLight(0xffebd3,5.75),-2,2.4,2.1)
 add(stage,new T.DirectionalLight(0xe6dcda,3.9),2,2,-3)
 box(stage,0x726760,0,-.05,0,96,.1,96)
 window.studio=new T.OrthographicCamera(-1.42125,1.42125,.9475,-.9475,.01,24)
 studio.position.set(0,.907,5);studio.lookAt(0,.907,0)
 window.figures=[]
 for(let i=0;i<4;i++){
  let actor=copySkin(assets.Price);actor.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.pose()});const b=joints(actor)
  for(let j of [-1,1]){
   const side=j<0?'L':'R'
   b['Hip'+side].rotation.z=.113*j
   b['Foot'+side].rotation.set(0,-j*.235,-.113*j)
  }
  actor.position.x=[-.977,-.257,.413,1.063][i];actor.rotation.y=[pi,pi/2,0,-pi/2][i];stage.add(actor);figures.push(actor)
 }
 renderer.render(stage,studio)
})
let snap=async name=>{await p.waitForTimeout(130);await p.screenshot({path:dir+name+'.jpg',quality:94})}
await snap('Price')
await p.evaluate(()=>{
 for(let actor of figures.slice(1))stage.remove(actor)
 let subject=figures[0];subject.position.x=0;subject.rotation.y=pi-.63
 stage.background=new T.Color(0x13262d)
 stage.fog=null;stage.children.filter(o=>o.isMesh).forEach(o=>o.visible=false)
 const lens=new T.PerspectiveCamera(28,innerWidth/innerHeight,.01,12)
 lens.position.set(0,1.446,1.23);lens.lookAt(0,1.51,0)
 stage.children.filter(c=>c.isLight).forEach((l,i)=>l.intensity=[.77,1.43,2.2][i])
 add(stage,new T.PointLight(0xff8a4a,4,3),-.84,1.8,-.21)
 add(stage,new T.PointLight(0x69ece7,3.25,3),.82,1.93,-.68)
 renderer.render(stage,lens)
})
await snap('study')
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
