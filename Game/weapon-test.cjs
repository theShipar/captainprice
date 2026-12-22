const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,300));process.exitCode=1}})
 await p.goto(process.argv[2]||require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href,{timeout:90000})
 await p.waitForFunction(()=>window.modelsReady,null,{timeout:90000})
 await p.getByRole('button',{name:'Deploy',exact:true}).click()
 await p.evaluate(async()=>{
  frame=()=>{};await new Promise(requestAnimationFrame)
  window.tick=n=>{while(n--)step(.01)}
  window.show=()=>{pose();renderer.render(scene,cam);hud()}
  window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
 })
 const snap=async n=>{await p.waitForTimeout(290);await p.screenshot({path:'Evidence/Field/'+n+'.jpg',quality:94})}
 for(const i of [4,6]){
  for(const angle of [.46,1.84,0]){
   await p.evaluate(([i,angle])=>{state('loadout');inspect(i);orbit=angle;show()},[i,angle])
   await snap((i===4?'reactor':'kestrel')+(angle===.46?'Side':angle?'Front':'Default'))
  }
  await p.evaluate(i=>{deploy();P.slot=i;P.inv[i].own=true;tick(60);show()},i)
  await snap('hip'+i)
  await p.evaluate(()=>{aim=true;tick(55);show()})
  await snap('ads'+i)
  if(i===4)await p.evaluate(()=>{
   const rotor=gun.getObjectByName('ReactorRotor')
   check(rotor&&gun.barrel===rotor,'missing rotor')
   const still=gun.children.filter(o=>o!==rotor&&o!==gun.tip)
   const before=still.map(o=>o.matrix.clone())
   fire=true;tick(32);check(P.inv[4].mag===180,'early fire')
   tick(36);show()
   check(rotor.rotation.z!==0&&P.inv[4].mag<180,'failed spin')
   still.forEach((o,i)=>check(o.matrix.equals(before[i]),'moved '+o.name))
   fire=false;reload();tick(80);show();check(!P.spin&&gun.mag.position.y<0,'reload')
   tick(300);show();check(P.inv[4].mag===180&&gun.mag.position.y===0,'reseat')
  })
 }
 console.log('Reactor and Kestrel render and rotation verified')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
