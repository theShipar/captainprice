const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 for(const phone of [true,false]){
 const p=await b.newPage({hasTouch:phone,isMobile:phone,viewport:phone?{width:844,height:390}:{width:1280,height:720}})
 p.setDefaultTimeout(10000)
 p.on('pageerror',err=>{console.log(err.message);process.exitCode=1})
 await p.goto(process.argv[2]||require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href,{timeout:100000})
 await p.waitForFunction(()=>window.modelsReady,null,{timeout:120000})
 const snap=async n=>{await p.waitForTimeout(550);await p.screenshot({path:'Evidence/Field/'+n+'.jpg'})}
 const press=async name=>p.getByRole('button',{name,exact:true})[phone?'tap':'click']()
 if(phone){
 await p.locator('#briefing').waitFor({state:'detached'})
 await snap('mobile')
 await p.setViewportSize({width:667,height:320})
 await snap('smallLobby')
 await p.setViewportSize({width:844,height:390})
 await press('Loadout')
 await p.locator('.fittings button').filter({hasText:'Suppressor'}).tap()
 await snap('mbench')
 await press('Reset to factory');await press('Back')
 await press('Controls');await snap('mconfig');await press('Back')
 await p.setViewportSize({width:390,height:844});await snap('rotated');console.log('viewport',await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.scale]))
 }
 await press('Deploy')
 await p.waitForFunction(()=>mode==='combat')
 if(phone){
 await snap('rotatedPlay')
 await p.setViewportSize({width:844,height:390})
 await snap('mplay')
 const cdp=await p.context().newCDPSession(p)
 const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
 const start=await p.evaluate(()=>[P.pos.z,P.inv[0].mag])
 await touch('Start',{x:109,y:223,id:1},{x:769,y:237,id:2})
 await touch('Move',{x:109,y:168,id:1},{x:737,y:232,id:2})
 await p.waitForTimeout(620)
 await touch('End')
 const run=await p.evaluate(()=>[P.pos.z,P.inv[0].mag,P.yaw,fire])
 console.log({start,run})
 if(run[0]>=start[0]||run[1]>=start[1]||run[2]===0||run[3])throw Error('Multitouch')
 const wheelButton=await p.locator('[data-pad=wheel]').boundingBox()
 const wx=wheelButton.x+wheelButton.width/2,wy=wheelButton.y+wheelButton.height/2
 await touch('Start',{x:wx,y:wy,id:1})
 await p.waitForTimeout(190)
 await touch('Move',{x:wx+46,y:wy,id:1})
 await touch('End')
 if(!await p.evaluate(()=>wheel===-1&&P.slot===0))throw Error('Locked slot selected')
 await press('aim')
 await press('wheel')
 await p.waitForFunction(()=>P.slot===5&&aim)
 await p.evaluate(()=>P.w=11)
 await press('pause');await press('Supply')
 await snap('mFrozen')
 await press('Back');await press('Resume')
 }
 await p.evaluate(()=>{P.pos.set(-26,0,11);P.end=time+25;P.cleared=time-5;P.action=null;P.cash=1000;mode='break'})
 if(phone)await press('supply');else await p.keyboard.press('e')
 await p.waitForFunction(()=>mode==='shop')
 if(phone){await snap('msupply');await press('Back')}
 else{
 console.log('shop',await p.evaluate(()=>[shopActive,!!document.pointerLockElement]))
 const cursor=async selector=>{
  const [x,y]=await p.evaluate(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return [r.left+r.width/2-shopX,r.top+r.height/2-shopY]},selector)
  await p.mouse.move(640+x,360+y)
  await p.mouse.down();await p.mouse.up()
 }
 await p.mouse.move(640,360)
 await p.evaluate(()=>moveShop(innerWidth/2-shopX,innerHeight/2-shopY))
 await cursor('header button')
 await p.waitForFunction(()=>mode==='break')
 if(!await p.evaluate(()=>document.pointerLockElement===world))throw Error('Back lost control')
 await p.keyboard.press('e')
 await p.waitForFunction(()=>mode==='shop')
 await p.evaluate(()=>P.end=time+.1)
 await p.waitForFunction(()=>mode==='combat')
 if(!await p.evaluate(()=>document.pointerLockElement===world&&!shopActive))throw Error('Lost control')
 }
 await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
