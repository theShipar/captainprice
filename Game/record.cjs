if(require('fs').existsSync('/tmp/price-ff/ffmpeg-1011/ffmpeg-mac'))process.env.PLAYWRIGHT_BROWSERS_PATH='/tmp/price-ff'
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const p=await b.newPage({viewport:{width:1280,height:720},recordVideo:{dir:'/tmp/priceVideo',size:{width:1280,height:720}}})
 p.on('pageerror',e=>console.error(e))
 const wait=ms=>p.waitForTimeout(ms)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
await p.waitForFunction(()=>window.modelsReady===true)
 await wait(1200)
 await p.mouse.move(800,360);await p.mouse.down();await p.mouse.move(890,350,{steps:16});await p.mouse.up()
 await p.getByRole('button',{name:'Loadout'}).click()
 await wait(650);await p.mouse.move(650,300);await p.mouse.down();await p.mouse.move(538,289,{steps:14});await p.mouse.up()
 await p.getByRole('button',{name:/Back/}).click();await p.getByRole('button',{name:/Deploy/}).click()
 await p.evaluate(()=>{
 function aimFrame(){
 if(mode!='combat'){fire=false;return}
 let e=foes.find(e=>!e.dead&&clear(up(P.pos,1.61),up(e.pos,1.22)))
 fire=!!e
 if(e){let d=up(e.pos,1.22).sub(up(P.pos,1.61)).normalize()
 P.pitch=Math.asin(d.y);P.yaw=Math.atan2(-d.x,-d.z);if(!P.inv[0].mag)reload()}
 requestAnimationFrame(aimFrame)}
 aimFrame()})
 await p.waitForFunction(()=>mode=='break',null,{timeout:90000})
 await p.evaluate(()=>{P.yaw=0;P.pitch=-.04;held.KeyD=true})
 await p.waitForFunction(()=>near());await p.keyboard.up('d');await p.keyboard.press('e')
 await p.getByRole('button',{name:/Buy & equip/}).click({timeout:5000});await wait(800)
 await p.getByRole('button',{name:/Back/}).click()
 await p.keyboard.down('Enter');await p.waitForFunction(()=>P.w==2);await p.keyboard.up('Enter')
 await p.evaluate(()=>{
 function accelerate(){if(!live())return;for(let i=0;i<18&&live();i++)step(.01);requestAnimationFrame(accelerate)}
 accelerate()})
 await p.waitForFunction(()=>mode=='defeat',null,{timeout:90000});await wait(700)
 await p.getByRole('button',{name:/Retry/}).click();await wait(900)
 let video=p.video();await p.context().close();await video.saveAs('Evidence/Run.webm');await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
