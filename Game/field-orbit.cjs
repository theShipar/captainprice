const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process')
const {pathToFileURL}=require('url'),dir='Evidence/Field/',os=require('os')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const p=await b.newPage({viewport:{width:1536,height:864}})
 p.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await p.addInitScript(()=>{let n=3789;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})
 await p.goto(pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
 await p.waitForFunction(()=>window.modelsReady&&document.querySelector('.cta'))
 await p.evaluate(()=>document.fonts.ready)
 await p.evaluate(async()=>{
  frame=()=>{};await new Promise(requestAnimationFrame)
  operatorView(true);ui.hidden=true;portraitZoom=true
  window.drawPrice=(angle,f)=>{
   clock=f;orbit=angle;pose()
   // Centre the inspection camera for the diagnostic shot.
   cam.updateProjectionMatrix();renderer.render(scene,cam)
  }
 })
 const snap=async name=>{await p.waitForTimeout(110);await p.screenshot({path:dir+name+'.jpg',quality:95})}
 for(let [name,angle] of [['neutral',0],['left',-1.57],['right',1.57],['nape',Math.PI]]){
  await p.evaluate(a=>drawPrice(a,2.24),angle);await snap(name)
 }
 const clip=await p.evaluate(async()=>{
  const chunks=[],rec=new MediaRecorder(world.captureStream(30),{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:13000000})
  const done=new Promise(resolve=>rec.onstop=()=>resolve(new Blob(chunks)))
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  rec.start()
  const next=()=>new Promise(requestAnimationFrame),start=await next()
  let t=0
  while(t<12.5){
   t=((await next())-start)*.001
   portraitZoom=t<6.4
   drawPrice(portraitZoom?-.61+1.68*smooth01(t/6.4):1.07+2*pi*smooth01((t-6.4)/6.1),t+1.4)
  }
  rec.stop()
  const blob=await done
  return await new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.readAsDataURL(blob)})
 })
 const tmp=fs.mkdtempSync(os.tmpdir()+'/price-')+'/operator.webm'
 fs.writeFileSync(tmp,Buffer.from(clip,'base64'))
 await p.setViewportSize({width:1200,height:720})
 await p.evaluate(()=>{
  reviewPrice=portraitZoom=false;deploy()
  for(let i=0;i<445;i++)step(.01)
  clock=4.45;opt.fov=67;P.yaw=0;P.pitch=-.04
  window.lead=foes[0]
  window.paint=()=>{pose();renderer.render(scene,cam);hud()}
 })
 for(let d of [4,7]){
  await p.evaluate(d=>{lead.pos.set(0,0,21-d);lead.r.p.position.copy(lead.pos);overlay.hidden=false;paint()},d)
  await snap(d+'m')
  await p.evaluate(()=>overlay.hidden=true);await snap(d+'m-clean')
 }
 for(const [name,setup] of [
  ['aim',()=>{P.ads=1;paint()}],
  ['reload',()=>{P.ads=0;action('Reload',1.6);P.action.end=time+.8;paint()}],
  ['recoil',()=>{P.action=null;fire=true;for(let i=0;i<4;i++)step(.01);fire=false;paint()}],
  ['worker',()=>{for(let i=0;i<50;i++)step(.01);paint();hands.visible=false;let v=lead.r.p.position;cam.position.copy(up(v,1.1));cam.position.z+=2.39;cam.lookAt(up(v,.95));cam.fov=48;cam.updateProjectionMatrix();renderer.render(scene,cam)}],
  ['worker-side',()=>{let v=lead.r.p.position;cam.position.copy(up(v,1.1));cam.position.x+=2.39;cam.lookAt(up(v,.95));renderer.render(scene,cam)}],
  ['wire',()=>{scene.overrideMaterial=new THREE.MeshBasicMaterial({wireframe:true,color:0xd6e3df});renderer.render(scene,cam)}]
 ]){
  await p.evaluate(setup);await snap(name)
 }
 await b.close()
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',tmp,'-pix_fmt','yuv420p','-c:v','libx264','-preset','fast','-crf','17','-r','30','-movflags','+faststart',dir+'Operator.mp4'])
 fs.unlinkSync(tmp)
})().catch(e=>{console.error(e);process.exit(1)})
