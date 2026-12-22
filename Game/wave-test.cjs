const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.location().url.slice(0,120),m.text().slice(0,500));process.exitCode=1}})
 await p.goto(process.argv[2]||require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href,{timeout:90000})
 await p.waitForFunction(()=>window.modelsReady,null,{timeout:100000})
 await p.getByRole('button',{name:'Deploy',exact:true}).click()
 await p.evaluate(async()=>{
  frame=()=>{};await new Promise(requestAnimationFrame);deploy()
  window.tick=n=>{while(n--)step(.01)}
  window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
  window.show=()=>{pose();renderer.render(scene,cam);hud()}
  tick(92)
  foes[0].pos.set(-1,0,17);kill(foes[0]);tick(205)
  check(fx.some(f=>f.r&&f.settled),'first body vanished')
  while(P.queue){P.spawn=0;spawn()}
  foes.forEach((e,i)=>e.pos.set(i-1.5,0,16-i*.36))
  tick(1);P.pitch=-.26
 })
 const snap=async name=>{
  await p.evaluate(()=>show())
  await p.screenshot({path:'Evidence/Field/'+name+'.jpg',quality:95})
 }
 for(const i of [0,1,2,7]){
  await p.evaluate(i=>{P.slot=i;P.inv[i].own=true},i)
  await snap('reticle'+i)
 }
 await p.evaluate(()=>{foes.forEach(kill);tick(100);check(P.outro<.63&&!P.end,'slow motion');check(fx.filter(f=>f.r).length===5,'body count')})
 await snap('fall')
 await p.evaluate(()=>{tick(165);check(fallenAsh.visible&&ashPhase.value>0&&!P.end,'dissolve')})
 await snap('ash')
 await p.evaluate(()=>{
  tick(215);check(!fx.some(f=>f.r)&&mode==='break'&&P.end-time>24&&!fallenAsh.visible,'break')
  window.beats=[]
  const original=countdown
  countdown=()=>{const was=P.tick;original();if(P.tick!==was)beats.push(P.tick)}
  tick(2000)
 })
 await snap('countdown')
 await p.evaluate(()=>{
  tick(100);state('shop');tick(500)
  check(beats.join()==='5,4,3,2,1','ticks '+beats)
  check(P.w===2&&mode==='combat'&&ashPhase.value===0&&foes.length,'next wave')
  console.log('ok')
 })
 console.log('Reticles, last fall, dissolve, five ticks including shop, wave two passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
