if(require('fs').existsSync('/tmp/price-ff/ffmpeg-1011/ffmpeg-mac'))process.env.PLAYWRIGHT_BROWSERS_PATH='/tmp/price-ff'
const {chromium}=require('playwright'),fs=require('fs'),dir='Evidence/SecondPass/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1440,height:900},recordVideo:{dir:'/tmp/priceVideo',size:{width:1440,height:900}}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
 await p.waitForFunction(()=>window.modelsReady)
 const wait=n=>p.waitForTimeout(n),snap=async n=>p.screenshot({path:dir+n+'.jpg',quality:96})
 await wait(700)
 await p.getByRole('button',{name:'Operator'}).click()
 await wait(550)
 await p.evaluate(async()=>{let start=performance.now();await new Promise(resolve=>{function tick(now){orbit=(now-start)*Math.PI/1780;if(now-start<3560)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})})
 await p.keyboard.press('Escape');await p.getByRole('button',{name:/Deploy/}).click()
 await wait(500);await p.keyboard.down('q');await wait(440)
 await p.evaluate(()=>{wheel=2;wx=140;wy=0});await wait(850);await snap('selection')
 await p.keyboard.up('q');await wait(250)
 await p.evaluate(()=>{window.maxShells=0;window.bounced=false;let update=shellStep;shellStep=dt=>{update(dt);maxShells=Math.max(maxShells,shells.length);bounced=bounced||shells.some(s=>s.bounce>0)}})
 await p.mouse.down();await wait(340);await snap('burst');await wait(240);await p.mouse.up()
 await p.keyboard.press('r');await wait(765);await snap('reload');await wait(900)
 await p.keyboard.press('v');await p.keyboard.down('a');await wait(550);await p.keyboard.up('a')
 await p.keyboard.down('c');await wait(500);await snap('crouch');await p.keyboard.up('c')
 await p.keyboard.down('w');await wait(650);await p.keyboard.press('Space');await wait(490);await p.keyboard.up('w')
 await p.keyboard.press('v');await wait(400);await p.mouse.down();await wait(510);await p.mouse.up();await wait(1200)
 let checks=await p.evaluate(()=>({maxShells,bounced,kills:P.kills,ammo:P.inv[0].mag,mode}))
 console.log(checks,errors)
 const video=p.video();await p.context().close();await video.saveAs(dir+'Play.webm')
 const test=await b.newPage()
 await test.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
 await test.waitForFunction(()=>window.modelsReady)
 let out=await test.evaluate(()=>{
  let log=[]
  deploy()
  for(let i=0;i<8;i++){
   let g=P.inv[i];g.own=true;P.slot=i;pose()
   if(!gun.tip||!gun.bolt||!gun.mag||!previewGun(i,[]))throw Error('bad gun '+i)
   shoot(g,stats(g));shellStep(.009)
   log.push(guns[i][0]+' preview, skin binding, trigger and eject OK')
  }
  for(let i=0;i<10;i++){
   let r=worker(1,i);r.phase=.25;r.last=V();r.stride=1.32
   let e={pos:V(),r,age:.2,id:i,flinch:0}
   walkWorker(e,.016);setInfectedPose(e);r.p.updateMatrixWorld(true)
   if(Object.values(r.bones).some(o=>!o.matrixWorld.elements.every(Number.isFinite)))throw Error(types[i][0])
   log.push(types[i][0]+' joints '+Object.keys(r.bones).length)
  }
  return log
 })
 fs.writeFileSync(dir+'motion.txt',JSON.stringify({checks,errors,out},null,2))
 await b.close()
 if(errors.length||!checks.bounced||!checks.maxShells)process.exit(1)
})().catch(e=>{console.error(e);process.exit(1)})
