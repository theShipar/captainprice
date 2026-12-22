const {chromium}=require('playwright'),fs=require('fs'),zlib=require('zlib')
const dir='Evidence/Field/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,180))})
 p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
 await p.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
 await p.waitForFunction(()=>window.modelsReady&&document.querySelector('.cta'))
 await p.evaluate(()=>document.fonts.ready)
 const checks=[]
 const click=name=>p.getByRole('button',{name,exact:true}).click({timeout:3000})
 await click('Mute');await click('Unmute')
 await click('Controls');await p.keyboard.press('Escape')
 for(const size of [100,125]){
  for(const [width,height] of [[1280,720],[1280,800],[1024,768],[1920,1080]]){
   await p.setViewportSize({width,height})
   const issues=await p.evaluate(size=>{
    opt.size=size;drawUI()
    const bounds=q=>document.querySelector(q).getBoundingClientRect()
    let faults=[]
    if(bounds('.cta').bottom>=bounds('footer').top)faults.push('deploy overlaps footer')
    if(bounds('.kit').bottom>=bounds('footer').top)faults.push('kit overlaps footer')
    if(bounds('.controls').right>innerWidth)faults.push('header outside')
    return faults
   },size)
   checks.push({width,height,size,issues})
   errors.push(...issues)
  }
 }
 await p.setViewportSize({width:1280,height:720})
 const weapons=await p.evaluate(async()=>{
  frame=()=>{};await new Promise(requestAnimationFrame)
  opt.size=100;deploy()
  const results=[]
  for(let i=0;i<8;i++){
   const g=P.inv[i];P.slot=i;g.own=true;g.mag--
   P.ads=0;pose();renderer.render(scene,cam)
   reload()
   for(let f=0;f<15;f++){
    time+=stats(g).reload/14;actions(.01);pose()
    renderer.render(scene,cam)
    if(!gun.tip.getWorldPosition(V()).toArray().every(Number.isFinite)||!gloveBones.PalmL.getWorldPosition(V()).toArray().every(Number.isFinite))throw Error('nonfinite pose')
   }
   P.ads=1;pose();renderer.render(scene,cam)
   if(g.mag!==stats(g).mag)throw Error('reload '+i)
   results.push(guns[i][0])
  }
  return results
 })
 await browser.close()
 const code=fs.readFileSync('models.js','utf8'),models=JSON.parse(code.slice(code.indexOf('=' )+1))
 for(const [key,value] of Object.entries(models)){
  if(!zlib.gunzipSync(Buffer.from(value,'base64')).equals(fs.readFileSync('Art/'+key+'.glb')))errors.push(key+' byte mismatch')
 }
 const result={checks,weapons,models:Object.keys(models).length,errors}
 fs.writeFileSync(dir+'checks.json',JSON.stringify(result,null,2))
 console.log(result)
 if(errors.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exit(1)})
