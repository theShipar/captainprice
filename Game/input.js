// Preserve the browser's mouse lock while browsing the timed supply station.
const shopCursor=document.createElement('div')
shopCursor.id='shopCursor'
document.body.append(shopCursor)
let shopActive=false,shopX=0,shopY=0,hovered
function shopPointer(active){
 shopActive=active
 shopCursor.hidden=!active
 if(active){shopX=innerWidth/2;shopY=innerHeight/2}
 else hovered=null
}
shopPointer(false)
function shopTarget(){return document.elementFromPoint(shopX,shopY)}
function moveShop(dx,dy){
 shopX=clamp(shopX+dx,0,innerWidth-1);shopY=clamp(shopY+dy,0,innerHeight-1)
 shopCursor.style.transform='translate('+shopX+'px,'+shopY+'px)'
 const el=shopTarget()?.closest('button')
 if(el===hovered)return
 hovered?.classList.remove('pointed')
 if(hovered?.isConnected)hovered.onmouseleave?.()
 hovered=el
 el?.classList.add('pointed');el?.onmouseenter?.()
}
world.addEventListener('click',()=>{if(shopActive)shopTarget()?.closest('button')?.click()})
const paths={
 Back:'M20 12H4M11 5l-7 7 7 7',Controls:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4v4h4V4zM14 10v4h4v-4zM6 16v4h4v-4z',
 Leave:'M11 3H4v18h7M9 12h12m-5-5 5 5-5 5',Resume:'M6 3v18l14-9Z',
 pause:'M8 5v14M16 5v14',view:'M2 12Q12-3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 aim:'M12 2v6m0 8v6M2 12h6m8 0h6M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0',
 fire:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 3v4m0 10v4M3 12h4m10 0h4M10 12h4M12 10v4',
 jump:'M4 12l8-8 8 8M12 5v12M5 21h14',crouch:'M4 10l8 8 8-8M5 21h14M12 3v13',
 reload:'M20 9A8 8 0 1 0 19 17M20 3v6h-6',
 wheel:'M2 7h13v2h7v2H12l2 5h-3l-2-5H7l-2 7H2l2-7H2z',
 kit:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',frag:'M9 8V4h7l5 6M6 14h12M12 8v13M6 15a6 7 0 1 0 12 0a6 7 0 1 0-12 0',
 map:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15M15 6v15'}
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[n]+'"/></svg>'
function decorateNavigation(){
 for(const b of ui.querySelectorAll('button')){
  const t=b.textContent.trim(),n=t.endsWith('Back')?'Back':t==='Abandon'?'Leave':t==='Cancel'?'Back':t
  if(!Object.hasOwn(paths,n))continue
  b.classList.add('navicon')
  if(t.endsWith('Back'))b.textContent='Back'
  b.insertAdjacentHTML('afterbegin',icon(n))
 }
 if(!touchPlay)return
 const controls=ui.querySelector('.panel.settings')
 if(controls){
  const close=controls.querySelector('.navicon')
  controls.prepend(close)
  const prefs=controls.querySelectorAll('.configGrid>div:last-child button')
  for(const button of prefs)if(/toggle (aim|sprint)/i.test(button.textContent))button.hidden=true
 }
 const bindings=ui.querySelector('.binds')
 if(bindings)bindings.parentNode.innerHTML='<h4>01 / Touch controls</h4><p>Left stick · Move / push fully to sprint<br>Swipe right side · Look<br>Hold fire and drag · Shoot and track<br>Tap sights · Toggle aim<br>Tap weapon · Swap / hold and drag · Wheel<br>Tap grenade or kit · Use / hold · Buy<br>Tap radar · Map / eye · Camera</p>'
 const foot=ui.querySelector('.operator footer')
 const lobbyHint=ui.querySelector('.lobby footer .push')
 if(lobbyHint)lobbyHint.textContent='Swipe to rotate'
 if(foot)foot.textContent='Swipe to rotate'
 touchHUD()
}
const stick={x:0,y:0,active:false},fingers=new Map(),pad=document.createElement('div')
pad.id='pad';pad.hidden=true
const buttons={}
if(touchPlay){
 document.body.append(pad)
 for(const name of ['stick','pause','view','map','fire','aim','reload','jump','crouch','wheel','frag','kit','supply','skip']){
  const b=buttons[name]=document.createElement('button')
  b.dataset.pad=name;b.setAttribute('aria-label',name)
  b.innerHTML=name==='stick'?'<i></i>':paths[name]?icon(name):name==='skip'?'Hold · Skip':'Supply'
  if(name==='frag'||name==='kit')b.append(document.createElement('small'))
  pad.append(b)
 }
}
function touchHUD(){
 pad.hidden=!live()
 if(pad.hidden)return
 pad.classList.toggle('wheelOpen',wheeling())
 buttons.supply.hidden=!P.end||!near()||!!P.action
 buttons.skip.hidden=!P.end
 buttons.aim.classList.toggle('pressed',aim)
 buttons.crouch.classList.toggle('pressed',!!down('crouch'))
 for(const n of ['frag','kit']){
  const el=buttons[n].lastChild,count=String(P[n+'s'])
  if(el.textContent!==count)el.textContent=count
 }
}
function clearStick(){
 stick.active=false;stick.x=stick.y=0;held[opt.keys.sprint]=false
 buttons.stick.firstChild.style.transform=''
}
window.resetTouch=()=>{
 if(!touchPlay)return
 for(const f of fingers.values())clearTimeout(f.timer)
 fingers.clear();clearStick()
 pad.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))
}
function point(e){return sideways()?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY]}
function press(code){onkeydown({code,preventDefault(){}})}
function tap(name){const code=opt.keys[name];press(code);onkeyup({code})}
function steer(f,x,y){
 const dx=x-f.cx,dy=y-f.cy,r=Math.hypot(dx,dy),max=buttons.stick.offsetWidth*.38
 const force=clamp((r-3)/(max-3),0,1)
 stick.x=dx/(r||1)*force;stick.y=dy/(r||1)*force;stick.active=true
 held[opt.keys.sprint]=force>.93&&stick.y<-.55
 buttons.stick.firstChild.style.transform='translate('+stick.x*max+'px,'+stick.y*max+'px)'
}
if(touchPlay){
 addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'||!window.modelsReady)return
  const [x,y]=point(e),b=e.target.closest('[data-pad]')
  if(!b&&e.target!==world)return
  const name=b?.dataset.pad||(!live()?'inspect':x<overlay.width*.34&&y>overlay.height*.35?'stick':'look')
  if([...fingers.values()].some(f=>f.name===name))return
  e.preventDefault();e.target.setPointerCapture(e.pointerId)
  const f={name,x,y,cx:x,cy:y,b};fingers.set(e.pointerId,f)
  b?.classList.add('pressed')
  switch(name){
   case 'stick':
    if(b){f.cx=b.offsetLeft+b.offsetWidth/2;f.cy=b.offsetTop+b.offsetHeight/2}
    steer(f,x,y);break
   case 'aim':aim=!aim;break
   case 'fire':fire=true;break
   case 'crouch':held[opt.keys.crouch]=!down('crouch');break
   case 'pause':back();break
   case 'map':held.KeyM=!held.KeyM;break
   case 'skip':held.Enter=true;break
   case 'wheel':press(opt.keys.wheel);break
   case 'frag':case 'kit':
    f.timer=setTimeout(()=>{if(live()&&!P.end){f.bought=true;resupply(name+'s')}},480);break
   case 'view':case 'jump':case 'reload':case 'supply':tap(name);break
  }
 })
 addEventListener('pointermove',e=>{
  const f=fingers.get(e.pointerId);if(!f)return
  const [x,y]=point(e),dx=x-f.x,dy=y-f.y;f.x=x;f.y=y
  if(f.name==='inspect'){orbit+=dx*.012;tilt=clamp(tilt+dy*.012,-1.4,1.4);return}
  if(!live())return
  if(f.name==='stick')steer(f,x,y)
  if(f.name==='wheel'){
   wx=x-f.cx;wy=y-f.cy
   wheel=Math.hypot(wx,wy)<15?-1:(Math.round(Math.atan2(wx,-wy)*4/pi)+8)%8
  }
  if(f.name==='look'||f.name==='fire'){
   // Slow fine aiming near a visible target without steering the camera.
   const focus=aim&&foes.some(e=>{
    const chest=up(e.pos,1.24*e.r.scale),at=chest.clone().project(cam)
    return !e.dead&&at.z<1&&at.z>0&&Math.abs(at.x)*cam.aspect<.13&&Math.abs(at.y)<.16&&clear(cam.position,chest)
   })
   const s=opt.sensitivity*.036/overlay.height/(1+P.ads*.85)*(focus?.68:1)
   P.yaw-=dx*s;P.pitch=clamp(P.pitch-dy*s*(opt.invert?-1:1),-1.44,1.44)
  }
 })
 function release(e){
  const f=fingers.get(e.pointerId);if(!f)return
  fingers.delete(e.pointerId);clearTimeout(f.timer)
  const n=f.name
  f.b?.classList.remove('pressed')
  if(n==='stick')clearStick()
  if(n==='fire')fire=false
  if(n==='skip')held.Enter=false
  if(n==='wheel'){if(e.type==='pointerup')onkeyup({code:opt.keys.wheel});else qtime=null}
  if((n==='kit'||n==='frag')&&!f.bought&&e.type==='pointerup'&&live())tap(n)
 }
 for(const type of ['pointercancel','pointerup','lostpointercapture'])addEventListener(type,release)
 addEventListener('resize',()=>{if(live())clearInput()})
}
