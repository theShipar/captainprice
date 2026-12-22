if(require('fs').existsSync('/tmp/price-ff/ffmpeg-1011/ffmpeg-mac'))process.env.PLAYWRIGHT_BROWSERS_PATH='/tmp/price-ff'
const {chromium}=require('playwright'),fs=require('fs'),dir='Evidence/Correction/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 const page=await browser.newPage({viewport:{width:1200,height:720},recordVideo:{dir:'/tmp/priceVideo',size:{width:1200,height:720}}})
 page.on('pageerror',e=>console.error(e))
 await page.addInitScript(()=>{let n=3789;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})
 await page.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
 await page.waitForFunction(()=>window.modelsReady)
 const details=await page.evaluate(async()=>{
  deploy();for(let i=0;i<425;i++)step(.01)
  const lead=foes[0],r=lead.r
  window.frame=()=>{}
  await new Promise(requestAnimationFrame)
  overlay.style.display='none';hands.visible=false
  const orbitStart=performance.now()
  function orbitView(){
   const u=(performance.now()-orbitStart)/5200,theta=u*2*Math.PI
   let target=up(lead.pos,1.04)
   cam.position.set(target.x+2.38*Math.sin(theta),1.28,target.z+2.38*Math.cos(theta));cam.lookAt(target);cam.fov=51;cam.updateProjectionMatrix()
   renderer.render(scene,cam)
   return u<1
  }
  await new Promise(resolve=>{function next(){if(orbitView())requestAnimationFrame(next);else resolve()}next()})
  deploy();overlay.style.display='block';let last=performance.now(),begin=last,shot=false,reloaded=false,hit=false,attack=false
  await new Promise(resolve=>{function play(now){
   let dt=Math.min(.1,(now-last)/1000),age=(now-begin)/1000;last=now
   held.KeyA=age>1&&age<1.35;held.KeyD=age>1.35&&age<1.7
   let e=foes[0]
   if(e&&age<5){
    let dir=up(e.pos,1.21).sub(up(P.pos,1.61)).normalize()
    P.yaw=Math.atan2(-dir.x,-dir.z);P.pitch=Math.asin(dir.y)
   }
   if(age>3&&!shot){fire=true;shot=true}else fire=false
   if(age>3.5&&!reloaded){reload();reloaded=true}
   if(age>=5){P.pitch=-.133;P.yaw=.29*Math.sin((age-5)*1.78)}
   while(dt>0&&live()){let t=Math.min(.01,dt);step(t);dt-=t}
   if(foes.some(e=>e.flinch>0))hit=true
   if(foes.some(e=>e.attack))attack=true
   pose();renderer.render(scene,cam);hud()
   if(age<11.1)requestAnimationFrame(play);else resolve()
  }requestAnimationFrame(play)})
  return {hit,attack,reloaded,mag:P.inv[0].mag}
 })
 console.log(details)
 const vid=page.video();await page.context().close();await vid.saveAs(dir+'Motion.webm')
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
