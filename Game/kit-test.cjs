const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1366,height:768}})
 p.on('pageerror',e=>{console.log(e);process.exitCode=1})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,300));process.exitCode=1}})
 await p.goto(process.argv[2]||require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href,{timeout:100000})
 await p.waitForFunction(()=>window.modelsReady,null,{timeout:120000})
 const snap=async name=>{await p.waitForTimeout(440);await p.screenshot({path:'Evidence/Field/'+name+'.jpg',quality:93})}
 const click=name=>p.getByRole('button',{name,exact:true}).click({timeout:4000})
 await click('Loadout')
 await p.evaluate(()=>{inspect(5);orbit=.46})
 await snap('kiteNew')
 await p.evaluate(()=>inspect(0))
 for(const item of ['Red dot','Suppressor','Laser'])await p.locator('.fittings button').filter({hasText:item}).first().click()
 await snap('custom')
 await p.evaluate(()=>{
  window.check=(v,msg)=>{if(!v)throw Error(msg)}
  check(planned(0).join()==='0,10,12','preset '+planned(0))
  buildPart(COMP);check(planned(0).join()==='0,11,12','replacement')
  buildPart(3);check(planned(0).length===3,'part limit')
  check(JSON.parse(localStorage.price09).builds[0].includes(COMP),'not saved')
 })
 await click('Back');await click('Deploy')
 await p.evaluate(async()=>{
  frame=()=>{};await new Promise(requestAnimationFrame)
  window.show=()=>{pose();renderer.render(scene,cam);hud()}
  check(P.inv[0].fit.join()==='0,11,12','deploy')
  window.tick=n=>{while(n--)step(.01)}
  tick(90);show()
  check(gun.emitter&&gun.extension,'hardware')
  qtime=performance.now()-400;wheel=wheelChoice(100,0,32)
  check(wheel===-1,'locked');show()
 })
 await snap('locked')
 await p.evaluate(()=>{
  onkeyup({code:opt.keys.wheel});check(P.slot===0,'changed locked')
  check(wheelChoice(-70,70,15)===5,'owned')
  opt.builds={};deploy();tick(65);P.ads=1
 })
 for(let i=0;i<8;i++){
  await p.evaluate(i=>{P.slot=i;show()},i)
  await snap('sight'+i)
 }
 await p.evaluate(()=>{
  P.slot=0;P.pos.set(-26,0,11);P.end=time+25;P.cash=2000;mode='break';openSupply()
  check(mode==='shop','remote shop');buy(SUPPRESSOR)
  check(P.cash===1800&&P.inv[0].fit.includes(SUPPRESSOR),'purchase')
  back();P.w=10;P.end=0;state('pause');openSupply();check(mode==='pause','wave 10 locked')
  P.w=11;drawUI()
 })
 await snap('wavePause');await click('Supply')
 await p.evaluate(()=>{
  const old=time;tick(1000);check(time===old&&P.frozenSupply,'not frozen')
  buy('kit');check(P.kits===2&&P.cash===1650,'kit')
  buy(COMP);check(!P.inv[0].fit.includes(SUPPRESSOR),'conflict')
  show()
 })
 await snap('frozen')
 await click('Back');await click('Resume')
 await p.evaluate(()=>{check(mode==='combat'&&!P.frozenSupply,'resume');tick(1);show()})
 console.log('Kite, sights, wheel ownership, preset, remote supply and pause gate passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
