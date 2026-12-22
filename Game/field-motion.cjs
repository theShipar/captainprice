// Capture the actual WebGL and HUD canvases and the final stereo Web Audio bus.
// The input sequence and the nearby blast location are scripted for repeatability.
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process')
const {pathToFileURL}=require('url'),dir='Evidence/Field',os=require('os')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const p=await b.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await p.addInitScript(()=>{let n=3789;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})
 await p.goto(pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
 await p.waitForFunction(()=>window.modelsReady&&document.querySelector('.cta'))
 await p.evaluate(()=>document.fonts.ready)
 await p.getByRole('button',{name:'Deploy',exact:true}).click()
 const video=await p.evaluate(async()=>{
  frame=()=>{};await new Promise(requestAnimationFrame)
  await audio.resume()
  for(const i of [0,1,2,3,4,5,6,7])previewGun(i,[])
  for(let n=0;n<200;n++)step(.01)
  pose();renderer.render(scene,cam);hud()
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  canvas.width=1280;canvas.height=720
  const mixdown=audio.createMediaStreamDestination()
  master.connect(mixdown)
  const stream=canvas.captureStream(30)
  stream.addTrack(mixdown.stream.getAudioTracks()[0])
  const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:8500000})
  const chunks=[]
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  const done=new Promise(resolve=>recorder.onstop=()=>resolve(new Blob(chunks)))
  const tick=()=>new Promise(requestAnimationFrame)
  deploy()
  recorder.start()
  const start=await tick()
  let last=start,detonated=false,reloaded=false,switched=false
  while(last-start<12200){
   const now=await tick(),elapsed=(now-start)/1000
   let dt=Math.min(.09,(now-last)/1000);clock+=dt;last=now
   third=elapsed<1.87||elapsed>10.4
   P.view=clamp(P.view+(third?1:-1)*dt/.22,0,1)
   held.KeyA=elapsed<.29;held.KeyD=elapsed>2.28&&elapsed<2.57
   P.yaw=.048-.16*smooth01(elapsed/.48)+.16*smooth01((elapsed-2.28)/.5)
   P.pitch=-.053-.05*smooth01((elapsed-3.4)/1.5)
   aim=elapsed>3.21&&elapsed<4.39
   fire=elapsed>3.8&&elapsed<4.37||elapsed>6.3&&elapsed<6.57
   if(elapsed>4.52&&!reloaded){reload();reloaded=true}
   if(elapsed>6.56&&!detonated){blast(V(1.04,.29,16.82));detonated=true}
   if(elapsed>8.33&&!switched){
    if(qtime===null)onkeydown({code:'KeyQ',preventDefault(){}})
    if(wheeling()&&wheel<0)onmousemove({movementX:0,movementY:-112})
    if(elapsed>9.06&&wheel===0)onmousemove({movementX:-111,movementY:216})
    if(elapsed>9.92){onkeyup({code:'KeyQ'});switched=true}
   }
   if(wheeling())dt*=.2
   while(dt>0){const d=Math.min(.01,dt);step(d);dt-=d}
   pose();renderer.render(scene,cam);hud()
   ctx.drawImage(world,0,0);ctx.drawImage(overlay,0,0)
  }
  recorder.stop()
  const blob=await done
  const reader=new FileReader()
  return await new Promise(resolve=>{
   reader.onload=()=>resolve({clip:reader.result.split(',')[1],kills:P.kills,slot:P.slot,audio:audio.state,mode})
   reader.readAsDataURL(blob)
  })
 })
 const {clip,...info}=video
 console.log(info)
 if(info.audio!=='running'||info.slot!==5||!info.kills)throw Error('Review capture')
 await b.close()
 const tmp=fs.mkdtempSync(os.tmpdir()+'/price-')+'/capture.webm'
 fs.writeFileSync(tmp,Buffer.from(clip,'base64'))
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',tmp,'-pix_fmt','yuv420p','-c:v','libx264','-preset','fast','-crf','17','-r','30','-c:a','aac','-b:a','192k','-movflags','+faststart',dir+'/Combat.mp4'])
 fs.unlinkSync(tmp)
})().catch(e=>{console.error(e);process.exit(1)})
