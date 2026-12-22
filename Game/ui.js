const ctx=overlay.getContext('2d'),modes=['Easy','Medium','Hard'],nameKey=k=>opt.keys[k].replace('Key','').replace('Left','').replace('Right',''),btn=(label,cmd,cls='')=>`<button class="${cls}" onclick="${cmd}">${label}</button>`
let reviewPrice=false,portraitZoom=false
function operatorView(active){
 reviewPrice=active;portraitZoom=false;orbit=active?0:-.47;drawUI()
}
let feedback='',preview=-1
const logo='<div class="brand"><i></i>CAPTAIN PRICE <em>VS</em> ZOMBIES</div>'
const classes=['Carbine','SMG','Shotgun','Heavy MG','Rotary','Pistol','Marksman','Auto shotgun']
const kitIcon='<svg viewBox="0 0 90 56" fill="none" stroke="currentColor" stroke-width="2"><path d="M33 10V4H55V10M15 10H75L80 15V47L75 52H15L10 47V15Z M20 10V52M70 10V52"/><path fill="currentColor" d="M41 19H49V27H57V35H49V43H41V35H33V27H41Z"/></svg>'
const fragIcon='<svg viewBox="0 0 90 56" fill="none" stroke="currentColor" stroke-width="2"><g transform="rotate(18 45 27)"><path d="M37 15V6H54L65 34M37 10H49V15M30 26H56M28 34H58M30 43H56M43 15V52M38 16Q30 34 38 51M48 16Q56 34 48 51"/><ellipse cx="43" cy="34" rx="15" ry="19"/><circle cx="34" cy="7" r="5"/></g></svg>'
let rememberedSound=55
function mute(){if(opt.sound){rememberedSound=opt.sound;opt.sound=0}else opt.sound=rememberedSound;save();drawUI()}
function armImage(i,fit=[]){return '<canvas aria-hidden="true" data-weapon="'+i+'" data-kit="'+fit.join(',')+'" width="432" height="180"></canvas>'}
function bars(n){return '<span class="bars" style="--value:'+Math.round(clamp(n,0,1)*100)+'%"></span>'}
function ratings(i,fit=[]){
 let g={...stock()[i],fit},s=stats(g),a=guns[i]
 return [['Damage',Math.min(1,Math.sqrt(a[5]*a[9]/216))],['Control',1-.48*s.kick*(i==2||i==6?1.46:i==1?.65:1)],['Fire rate',Math.sqrt(38/a[6])]]
}
function perf(i,fit){return '<div class="metrics">'+ratings(i,fit).map(([t,v])=>'<div>'+t+bars(v)+'</div>').join('')+'</div>'}
const speaker='<svg viewBox="0 0 28 24" fill="currentColor"><path d="M2 8H7L14 2V22L7 16H2Z"/><path d="M17 7Q23 12 17 17M21 3Q31 12 21 21" stroke="currentColor" fill="none" stroke-width="2"/></svg>'
const gameNav=()=>'<header>'+logo+btn('Play','lobby()','active')+btn('Loadout',"state('loadout');inspect(0)")+btn('Operator','operatorView(true)')+btn(speaker,'mute()','push speaker '+(opt.sound?'':'muted'))+btn('Controls','settings()','controls')+'</header>'
function inspect(i){selected=i;orbit=tilt=0;feedback='';preview=-1;drawUI()}
function settings(){previousMode=mode;state('settings')}
function back(){
 if(mode=='lobby'&&reviewPrice)operatorView(false)
 else if(mode=='settings')state(previousMode)
 else if(mode=='loadout')lobby()
 else if(mode==='shop'&&P.frozenSupply)state('pause')
 else if(mode=='pause'||mode=='shop')state(P.end?'break':'combat')
 else if(live()){state('pause')}
 else if(mode=='confirm')state('pause')}
function openSupply(){
 const paused=mode==='pause'&&P.w>10&&!P.end
 if(!paused&&mode!=='break')return
 P.frozenSupply=paused
 state('shop');inspect(P.slot)
}
function benchFit(){
 if(mode==='loadout')return planned(selected)
 const g=P.inv[selected]
 return preview<0?g.fit:change(g,preview)?.fit||g.fit
}
function buildPart(j){
 if(mode!=='loadout')return
 const fit=planned(selected)
 if(j<0)fit.length=0
 else{
  if(!parts[j]?.[2].includes(selected))return
  const old=fit.findIndex(k=>parts[k][3]===parts[j][3])
  const remove=fit.includes(j)
  if(old>=0)fit.splice(old,1)
  if(!remove){
   if(fit.length>=3){feedback='Remove a part first';drawUI();return}
   fit.push(j)
  }
 }
 opt.builds={...opt.builds,[selected]:fit};save()
 feedback=fit.length?'Saved for next run':'Factory build restored'
 playLayer('latch',.2);drawUI()
}
function partList(g,shop){
 const order=[0,HOLO,1,2,SUPPRESSOR,COMP,LASER,3,4,5,6,7,8]
 const items=order.filter(j=>parts[j][2].includes(selected)).map(j=>{
  const [label,price,,slot,description]=parts[j],on=g.fit.includes(j)
  const status=on?'✓':shop&&!g.paid.includes(j)?'$'+price:'+'
  const button=btn('<span>'+label+' <em>'+status+'</em></span><small>'+description+'</small>',(shop?'buy':'buildPart')+'('+j+')',on?'on':'')
  return shop?button.replace('<button ','<button onmouseenter="peek('+j+')" onmouseleave="peek(-1)" '):button
 })
 return '<h3>Attachments &nbsp; '+g.fit.length+'/3</h3><div class="list fittings">'+items.join('')+'</div>'
}
function buy(k){
 if(mode!=='shop'||(P.frozenSupply?P.w<=10:time>=P.end))return
 if(P.action&&k!=='kit'&&k!=='frag'&&k!=='ammo'&&!P.frozenSupply){feedback='Finish current action first';drawUI();return}
 let g=P.inv[selected],gun=guns[selected],price,commit
 feedback=''
 if(k=='gun'){
 if(g.own){price=0;commit=()=>{if(P.slot!==selected){P.prev=P.slot;P.slot=selected;P.spin=0}}}
 else if(P.w+1<gun[1])feedback='Unlocks wave '+gun[1]
 else{price=gun[2];commit=()=>{g.own=true;P.prev=P.slot;P.slot=selected;P.spin=0}}}
 else if(k=='variant'){
 if(!g.own||g.variant||P.w<7+selected)return
 price=400;commit=()=>g.variant=true}
 else if(k=='frag'||k=='kit'){
 let f=k+'s';if(P[f]>=(k=='frag'?4:3))feedback='Inventory full'
 else{price=k=='frag'?120:150;commit=()=>P[f]++}}
 else if(k=='ammo'){
 if(!g.own||g.res>=gun[4])feedback=g.own?'Reserve full':'Buy weapon first'
 else{price=90;commit=()=>g.res=gun[4]}}
 else{
 if(!g.own)return
 let patch=change(g,k)
 if(!patch)feedback='Check slot limit or reserve space'
 else{price=g.paid.includes(k)?0:parts[k][1];commit=()=>{Object.assign(g,patch);if(!g.paid.includes(k))g.paid.push(k)}}}
 if(commit){if(P.cash<price)feedback='Need $'+(price-P.cash)+' more'
 else{
  if(P.action?.type==='Reload'&&(k==='gun'||(typeof k==='number'&&selected===P.slot)))P.action=null
  P.cash-=price;commit();feedback='Updated   /   $'+P.cash+' left';playLayer('clack',.25,.72)}}
 preview=-1;drawUI()}
function drawUI(){
 const scroll=ui.querySelector('.right')?.scrollTop||0
 const listScroll=ui.querySelector('.armory')?.scrollTop||0
 document.body.style.setProperty('--size',opt.size/100)
 let html='',shop=mode=='shop'
 ui.className=reviewPrice&&mode==='lobby'?'operator':mode
 if(mode=='lobby'&&reviewPrice){
 html=`<div class="shade"></div><header>${logo}<h3>Operator</h3>${btn('Esc &nbsp; Back','operatorView(false)','push')}</header>
 <section class="left"><div class="tag">Active operator</div><h1>Price</h1><p class="sub">Breakwater 09 &nbsp; / &nbsp; Survival</p>
 <div class="modes">${btn('Full body','portraitZoom=false;drawUI()',!portraitZoom?'on':'')}${btn('Face','portraitZoom=true;drawUI()',portraitZoom?'on':'')}</div>
 ${btn('Front','orbit=0')}${btn('Side','orbit=Math.PI/2')}${btn('Rear','orbit=Math.PI')}</section>
 <footer>Drag to rotate &nbsp; / &nbsp; Esc to return</footer>`
 }else if(mode=='lobby'){
 let d=opt.diff
 html=`<div class="shade"></div>${gameNav()}
 <section class="brief"><div class="tag">Solo <b>/</b> Endless survival</div>
 <h1>Breakwater <em>09</em></h1>
 <div class="intel"><canvas id="recon" width="760" height="236"></canvas><strong>Cargo terminal</strong><i>09</i></div>
 <div class="level">Difficulty</div><div class="modes">${modes.map((s,i)=>btn(s,'opt.diff='+i+';save();drawUI()',i==d?'on':'')).join('')}</div>
 <div class="population">5 starting infected <em>◆</em> +${2+d*3} per wave</div>
 ${btn('Deploy <span></span>','deploy()','cta')}</section>
 <aside class="kit"><h4>Loadout</h4>${[0,5].map(i=>btn(armImage(i,planned(i))+'<b>'+guns[i][0]+'</b>',"state('loadout');inspect("+i+")")).join('')}<div>${fragIcon}<b>Frag <em>×2</em></b></div><div>${kitIcon}<b>Medkit <em>×1</em></b></div></aside>
 <footer>Best wave <strong>${opt.best[d]||'—'}</strong> <i></i> Best kills <strong>${opt.kills[d]||'—'}</strong><a class="creator" href="https://shipar.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Created by TheShipar (opens in a new tab)">Created by <b>TheShipar</b><svg aria-hidden="true" viewBox="0 0 12 12"><path d="M2 10 10 2M3 2h7v7"/></svg></a><span class="push"><kbd>↔</kbd> Drag to rotate</span></footer>`
 }else if(shop||mode=='loadout'){
 let [name,w,c,mag,res,dmg,ms,reload,ads,n]=guns[selected],g=shop?P.inv[selected]:configuredStock()[selected],s=stats(g)
 html=`<div class="shade"></div><header>${logo}<h3>${shop?'Supply station':'Loadout'}</h3><span class="push mint">${shop?'$'+P.cash+' &nbsp; <b id="timer"></b>':'Auto-saved'}</span>${btn('Esc &nbsp; Back','back()')}</header>
 <section class="armory list">${guns.map(([nm,w,c],i)=>btn(armImage(i,shop?P.inv[i].fit:planned(i))+nm+'<small>'+((shop?P.inv[i].own:!c)?shop&&P.slot==i?'Equipped':'Owned':'W'+w+' · $'+c)+'</small>','inspect('+i+')',selected==i?'on':'')).join('')}</section>
 <section class="detail"><div class="caliber">${classes[selected]} &nbsp; / &nbsp; ${sightFor(selected,g.fit)}</div><h2>${name}</h2><p>${n>1?n+' × ':''}${dmg} DMG &nbsp; / &nbsp; ${Math.round(60000/ms)} RPM &nbsp; / &nbsp; ${g.mag} + ${g.res}</p><div id="compare">${s.mag} rounds · ${s.reload.toFixed(2)} s reload · ${s.aim} ms aim</div><div class="hint">${feedback}</div>
 ${shop?btn(g.own?'Equip':w>P.w+1?'Wave '+w:'Buy & equip &nbsp; $'+c,"buy('gun')",'on'):''}</section>
 <section class="right">${!shop?btn("Reset to factory","buildPart(-1)","factory"):""}${shop?`<h3>Supplies</h3><div class="list">${btn('Reserve <small>$90</small>',"buy('ammo')")}${btn('Frag '+P.frags+'/4 <small>$120</small>',"buy('frag')")}${btn('Kit '+P.kits+'/3 <small>$150</small>',"buy('kit')")}</div>`:''}
 ${!shop||g.own?partList(g,shop):""}${g.own&&shop?`${P.w>=7+selected?btn((selected%2?'Fleet · +10% speed / +20% spread':'Focus · −25% spread / −8% speed')+(g.variant?' ✓':' $400'),"buy('variant')"):''}`:''}</section><footer>↔ Drag to inspect <span class="push">Breakwater &nbsp; / &nbsp; 09</span></footer>`
 }else if(!live()){
 let content=''
 if(mode=='settings')content=`<h3>Controls & settings</h3><div class="configGrid"><div><h4>01 &nbsp; / &nbsp; Key bindings</h4><p>Mouse look · Left fire · Right aim · Scroll cycle<br>1–8 slots · M map · B buy frag · N buy kit<br>Hold Enter to skip break · Esc back</p><div class="binds">${Object.keys(opt.keys).map(k=>btn(k+' &nbsp; <em>'+(remap==k?'Press key':nameKey(k))+'</em>',"remap='"+k+"';drawUI()")).join('')}
 </div></div><div><h4>02 &nbsp; / &nbsp; Audio & camera</h4>
 ${[['sound',0,100],['sensitivity',20,240],['fov',50,94],['size',80,125]].map(([k,min,max])=>`<label>${k}<input type="range" min="${min}" max="${max}" value="${opt[k]}" oninput="opt.${k}=+this.value;this.nextElementSibling.value=this.value;save()"><output>${opt[k]}</output></label>`).join('')}
 <h4>03 &nbsp; / &nbsp; Preferences</h4>
 ${['flash','shake','invert','toggleAim','toggleSprint','captions'].map(k=>btn(k.replace(/([A-Z])/g,' $1')+' '+(opt[k]?'On':'Off'),'opt.'+k+'=!opt.'+k+';save();drawUI()',opt[k]?'on':'')).join('')}</div></div><br>${btn('Back','back()','on')}`
 else if(mode=='defeat')content=`<div class="tag">Killed by ${P.cause}</div><h2>Overrun</h2><p>Wave ${P.w} &nbsp; / &nbsp; ${P.kills} kills &nbsp; / &nbsp; Best wave ${opt.best[opt.diff]}</p>${btn('Retry','deploy()','on')}${btn('Lobby','lobby()')}`
 else if(mode=='confirm')content='<h3>Abandon this run?</h3>'+btn('Cancel','back()')+btn('Abandon','lobby()')
 else content='<div class="tag">Breakwater 09 &nbsp; / &nbsp; Survival</div><h2>Paused</h2><p>'+modes[opt.diff]+' &nbsp; / &nbsp; Wave '+P.w+'</p>'+btn('Resume','back()','on')+(P.w>10&&!P.end?btn('Supply','openSupply()'):'')+btn('Controls','settings()')+btn('Leave',"state('confirm')")
 html='<div class="dim"></div><section class="panel center '+mode+'">'+content+'</section>'}
 ui.innerHTML=html
 if(ui.querySelector('.right')){
  ui.querySelector('.right').scrollTop=scroll
  ui.querySelector('.armory').scrollTop=listScroll
 }
 decorateNavigation()
 if(shopActive)moveShop(0,0)
 if(mode==="pause"||mode==="confirm"){portraitArt.alt="";ui.querySelector(".dim").append(portraitArt)}
 for(const el of ui.querySelectorAll('[data-weapon]')){
  const {weapon,kit}=el.dataset
  el.getContext('2d').drawImage(previewGun(+weapon,kit?kit.split(',').map(Number):[]),0,0)
 }
 const previewCanvas=document.getElementById('recon')
 if(previewCanvas){drawRecon(previewCanvas);cachePortrait()}
 const muteButton=ui.querySelector('.speaker')
 if(muteButton)muteButton.setAttribute('aria-label',opt.sound?'Mute':'Unmute')
 for(const button of ui.querySelectorAll('button.on'))button.setAttribute('aria-pressed','true')
}
function peek(j){
 preview=j
 if(mode!=='shop')return
 let g=P.inv[selected],a=stats(g),b=stats({...g,...(j<0?{}:change(g,j))})
 document.getElementById('compare').textContent=a.mag+(j<0?'':' → '+b.mag)+' rounds · '+a.reload.toFixed(2)+(j<0?'':' → '+b.reload.toFixed(2))+' s · '+a.aim+(j<0?'':' → '+b.aim)+' ms'}
const wheeling=()=>qtime!=null&&performance.now()-qtime>=150
oncontextmenu=e=>e.preventDefault()
onkeydown=e=>{
 if(e.repeat)return
 let k=e.code
 if(k=='Escape'){if(remap){remap=null;drawUI();return}back();return}
 if(mode==='shop'&&k===opt.keys.supply){back();return}
 if(remap){e.preventDefault();if(!['Enter','KeyB','KeyN','KeyM'].includes(k)&&!k.startsWith('Digit')){let old=Object.keys(opt.keys).find(x=>opt.keys[x]==k);if(old)opt.keys[old]=opt.keys[remap];opt.keys[remap]=k;save()}remap=null;drawUI();return}
 if(!live()){
  if(mode==='lobby'&&!reviewPrice&&e.target===document.body&&k==='Enter')deploy()
  return
 }
 e.preventDefault()
 let is=a=>opt.keys[a]==k
 held[k]=is('sprint')&&opt.toggleSprint?!held[k]:true
 if(k==='KeyB'&&!Object.values(opt.keys).includes(k))resupply('frags')
 if(k==='KeyN'&&!Object.values(opt.keys).includes(k))resupply('kits')
 if(is('wheel')){qtime=performance.now();wx=wy=0;wheel=-1}
 if(is('view'))third=!third
 if(is('jump'))P.buffer=time+.09
 if(is('reload'))reload()
 if(is('kit')&&P.hp<100&&P.kits&&!P.action&&!P.vault)action('Kit',1.5)
 if(is('frag')&&P.frags&&!P.action&&!P.vault){P.frags--;action('Throw',.42);projectile(up(P.pos,P.crouch?1:1.55),cam.getWorldDirection(V()).multiplyScalar(13).add(V(0,3,0)),false)}
 if(is('supply')&&mode==='break')openSupply()
 if(/^(Digit|Numpad)[1-8]$/.test(k)){
 const i=+k.slice(-1)-1
 if(P.inv[i].own)equip(i)
 else message(guns[i][0]+'   /   Supply station   W'+guns[i][1]+'   $'+guns[i][2])
 }}
onkeyup=e=>{
 if(e.code!=opt.keys.sprint||!opt.toggleSprint)held[e.code]=false
 if(live()&&e.code==opt.keys.wheel&&qtime!=null){equip(wheeling()||Math.hypot(wx,wy)>15?wheel:P.prev);qtime=null;wheel=-1}}
world.onmousedown=e=>{
 if(touchPlay)return
 if(shopActive&&e.button===0&&shopTarget()?.closest('button'))return
 if(!live()){drag=true;return}
 if(!document.pointerLockElement)lock()
 if(e.button==0)fire=true
 if(e.button==2)aim=opt.toggleAim?!aim:true}
onmouseup=e=>{if(touchPlay)return;drag=false;if(e.button==0)fire=false;if(e.button==2&&!opt.toggleAim)aim=false}
onmousemove=e=>{if(touchPlay)return;
 let x=e.movementX,y=e.movementY
 if(shopActive&&!drag){moveShop(x,y);return}
 if(!live()){if(drag){orbit+=x*.009;tilt=clamp(tilt+y*.008,-1.4,1.4)}return}
 if(wheeling()){
 const oldSlot=wheel;wx+=x;wy+=y;let r=Math.hypot(wx,wy)
 if(r>160){wx*=160/r;wy*=160/r}
 wheel=wheelChoice(wx,wy,32)
 if(wheel!==oldSlot)playLayer('latch',.12,1.2)
 return}
 let s=opt.sensitivity*.000021/(1+P.ads*.72)
 P.yaw-=x*s;P.pitch=clamp(P.pitch-y*s*(opt.invert?-1:1),-1.44,1.44)}
onwheel=e=>{if(shopActive){shopTarget()?.closest('.armory,.right')?.scrollBy(0,e.deltaY);moveShop(0,0);return}if(live())for(let i=1;i<9;i++){let j=(P.slot+i*Math.sign(e.deltaY)+8)%8;if(P.inv[j].own){equip(j);break}}}
onblur=()=>{if(live()||mode=='shop')state('pause');clearInput()}
document.onpointerlockchange=()=>{
 if(!document.pointerLockElement&&shopActive){shopPointer(false);return}
 if(!document.pointerLockElement&&live()&&!touchPlay)state('pause')
}
function hud(){
 let w=overlay.width,h=overlay.height,x=w/2,y=h/2,u=Math.min(h/(touchPlay?675:815)*opt.size/100,w/990,h/660),C=ctx,white='#f8f5eb',hot='#ff681e',green='#9ed4bc',bg='#06131ed9'
 C.clearRect(0,0,w,h)
 if(touchPlay&&!live())touchHUD()
 if(mode=='shop'){document.getElementById('timer').textContent=P.frozenSupply?' / PAUSED':'  /  '+Math.ceil(P.end-time)+' s';return}
 if(!live())return
 function text(str,x,y,size=18,color=white,align='center'){
 C.fillStyle=color;C.textAlign=align;C.font=(size>=26?'italic ':'')+size*u+'px '+(size>=26?'Anton':'Barlow')+', Impact, sans-serif';C.shadowColor='#00111f';C.shadowBlur=5;C.fillText(String(str).toUpperCase(),x,y);C.shadowBlur=0}
 function rect(x,y,w,h,c){C.fillStyle=c;C.fillRect(x,y,w,h)}
 let g=P.inv[P.slot],gun=guns[g.i]
 if(touchPlay)touchHUD();if(wheeling()){drawWheel(C,x,y,w,h);return}
 if(P.hp<30||P.red){let v=C.createRadialGradient(x,y,y*.55,x,y,x*1.1);v.addColorStop(0,'transparent');v.addColorStop(1,'rgba(195,18,3,'+(.41+P.red*.46)+')');rect(0,0,w,h,v)}
 if(P.red){let d=P.source.clone().sub(P.pos),a=Math.atan2(d.dot(right()),d.dot(forward()))-pi/2;C.beginPath();C.arc(x,y,98*u,a-.46,a+.46);C.strokeStyle='#ff3933';C.lineWidth=5;C.stroke()}
 
 function line(x1,y1,x2,y2,c='#fff9',size=1){C.beginPath();C.moveTo(x1,y1);C.lineTo(x2,y2);C.strokeStyle=c;C.lineWidth=size;C.stroke()}
 function panel(a,b,W,H){C.beginPath();C.moveTo(a+9,b);C.lineTo(a+W,b);C.lineTo(a+W,b+H-10);C.lineTo(a+W-10,b+H);C.lineTo(a,b+H);C.lineTo(a,b+9);C.closePath();C.fillStyle='#06131cc9';C.fill();C.lineWidth=.8;C.strokeStyle='#edeee7aa';C.stroke()}
 C.save();C.translate(w*.024+81*u,h*.029+72*u);C.scale(u,u);panel(-81,-72,162,144);C.clip()
 for(let i=-90;i<91;i+=18){line(i,-72,i,72,'#ffffff15');line(-81,i,81,i,'#ffffff15')}
 C.translate(-P.pos.x*2,-P.pos.z*2)
 for(let b of blocks){C.strokeStyle='#c9e0e1aa';C.lineWidth=.7;C.strokeRect((b.x-b.w/2)*2,(b.z-b.d/2)*2,b.w*2,b.d*2);rect((b.x-b.w/2)*2,(b.z-b.d/2)*2,b.w*2,b.d*2,'#b6c1b321')}
 rect(6,34,4,12,green);rect(2,38,12,4,green)
 for(let e of foes){C.beginPath();C.arc(e.pos.x*2,e.pos.z*2,3.4,0,7);C.fillStyle='#ff4741';C.fill()
 if(Math.abs(e.pos.y-P.pos.y)>1)text(e.pos.y>P.pos.y?'▲':'▼',e.pos.x*2,e.pos.z*2-5,8)}
 C.translate(2*P.pos.x,2*P.pos.z);C.rotate(-P.yaw);C.beginPath();C.moveTo(0,-7);C.lineTo(5,5);C.lineTo(0,3);C.lineTo(-5,5);C.fillStyle='white';C.fill();C.restore()
 text((touchPlay?'':'[M]   ')+(P.pos.x<-34?'West freight':P.pos.x>34?'East repair':P.pos.x<-6?'West customs':P.pos.x>14?'Dispatch':'Cargo lane'),w*.026,h*.029+162*u,16,white,'left')
 let heading=(-P.yaw*180/pi%360+360)%360
 line(x-225*u,h*.034,x+225*u,h*.034,'#ffffff61')
 for(let i=-4;i<=4;i++){let j=(Math.round(heading/15)+i+24)%24,offset=((j*15-heading+540)%360-180)*u*3.25
 if(Math.abs(offset)<26*u)continue
 line(x+offset,h*.022,x+offset,h*.034);text(j%3?String(j*15).padStart(3,'0'):['N','NE','E','SE','S','SW','W','NW'][j/3],x+offset,h*.056,j%3?12:18)}
 panel(x-22*u,h*.011,44*u,26*u);text(String(Math.round(heading)%360).padStart(3,'0'),x,h*.038,16);text('⌄',x,h*.06,19,hot)
 text('WAVE',w*.975-60*u,h*.074,26,white,'right');text(String(P.w).padStart(2,'0'),w*.975,h*.084,51,hot,'right')
 line(w*.975-100*u,h*.094,w*.975,h*.094,hot,2)
 text(P.end?'SUPPLY   '+Math.ceil(P.end-time)+' S':P.outro!=null?'SECTOR CLEAR':foes.length+P.queue+'  LEFT',w*.972,h*.127,19,P.end?green:white,'right')
 let closest=foes.filter(e=>!e.dead&&clear(cam.position,up(e.pos,1.5))).sort((a,b)=>a.pos.distanceTo(P.pos)-b.pos.distanceTo(P.pos))[0]
 if(closest){let marker=up(closest.pos,2.03*closest.r.scale).project(cam);if(marker.z<1&&marker.y<.48&&marker.y>-.23&&Math.abs(marker.x)<.89&&(Math.abs(marker.x)>.29||marker.y>.14))text('▼  '+Math.ceil(closest.pos.distanceTo(P.pos))+' m',x+marker.x*x,y-marker.y*y,14,'#ff6253')}
 weaponReticle(C,x,y,u,g)
 if(P.hit>0){C.save();C.translate(x,y);C.rotate(pi/4);for(let i=0;i<4;i++){rect(9*u,-1,9*u,2,P.reward?hot:white);C.rotate(pi/2)}C.restore();if(P.reward)text('+$'+P.reward,x+63*u,y-23*u,21,hot)}
 let l=w*.025,r=w*.975
 operatorHUD(C,w,h,u,g)
 if(!touchPlay){C.save();C.translate(x,h*.918);C.scale(u,u)
 for(let j of [-1,1])panel(j*44-37,0,74,40)
 rect(22,12,23,19,white);rect(29,17,10,4,bg);rect(32,14,4,10,bg)
 C.fillStyle=white;C.beginPath();C.ellipse(-59,23,8,11,.3,0,7);C.fill();rect(-62,7,9,5,white)
 for(let i=0;i<3;i++)line(-67,18+i*4,-51,19+i*4,bg)
 C.restore();text(P.frags,x-29*u,h*.957,19);text(P.kits,x+57*u,h*.957,19)}
 line(r-246*u,h*.89,r,h*.89)
 C.drawImage(etch(previewGun(g.i,g.fit),false),r-245*u,h*.899,105*u,44*u);text(g.mag,r-74*u,h*.954,42,g.mag<5?hot:white,'right');text('/ '+g.res,r,h*.952,26,white,'right')
 let hint=P.action?P.action.type+'  '+(P.action.end-time).toFixed(1):P.end?(touchPlay?'':nameKey('supply')+'   Open supply     /     Hold Enter   '+Math.floor(P.skip*100)+'%'):P.heal?'Recovering':!touchPlay&&P.w==1&&!P.kills&&time<2.2?'LMB   Fire     /     RMB   Aim     /     '+nameKey('view')+'   View':''
 if(hint&&P.action?.type!=='Reload' ){
  const busy=g.mag<=Math.ceil(stats(g).mag*.25)&&!P.action
  if(!busy||P.end)text(hint,x,h*(busy?.785:.697),19)
 }
 if(P.end&&P.end-time<=5){
  const remaining=P.end-time,beat=Math.ceil(remaining)
  const pulse=Math.max(0,1-(beat-remaining)*4)
  panel(x-90*u,h*.148,180*u,35*u)
  text('Wave '+(P.w+1)+' in '+beat+' s',x,h*.148+24*u,19+3*pulse,hot)
 }else if(time<until&&!(P.end&&time-P.cleared<3.5))text(notice,x,h*.192,23)
 tactical(C,w,h,u,text,rect,line,hot,white)

}
function steelCSS(){return '#58656c'}
let lastFrame=performance.now()
let avatar=document.createElement('canvas');avatar.width=0
// Bake the status portrait once from the loaded rig. Used as a fallback during image loading.
function cachePortrait(){
 if(avatar.width||!previewRenderer)return
 const portrait=new T.Scene(),subject=copySkin(assets.Price)
 subject.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.pose()})
 subject.rotation.y=pi-.53;portrait.add(subject)
 const lens=new T.OrthographicCamera(-.137,.137,.1675,-.1675,.1,5)
 lens.position.set(-.036,1.615,2);lens.lookAt(-.036,1.615,0)
 add(portrait,new T.HemisphereLight(0xffece1,0x805b55,1.34))
 add(portrait,new T.DirectionalLight(0xffc796,5),-1,1.5,1)
 add(portrait,new T.DirectionalLight(0x97deff,8),1.2,1.3,-1)
 avatar.width=216;avatar.height=264
 previewRenderer.setSize(216,264)
 previewRenderer.render(portrait,lens)
 avatar.getContext('2d').drawImage(previewRenderer.domElement,0,0)
 previewRenderer.setSize(432,180)
 const bones=new Set()
 subject.traverse(o=>{if(o.isSkinnedMesh)bones.add(o.skeleton)})
 bones.forEach(s=>s.dispose())
}
function frame(now){
 let dt=clamp((now-lastFrame)/1000,0,.12);lastFrame=now;clock+=dt
 if(live()||mode=='shop'){
 if(wheeling()&&!P.end&&P.outro==null)dt*=.2
 P.view=clamp(P.view+(third?1:-1)*dt/.22,0,1)
 while(dt>0&&(live()||mode=='shop')){let t=Math.min(dt,1/100);step(t);dt-=t}}
 pose();renderer.render(scene,cam)
 
 hud();requestAnimationFrame(frame)}
loadModels().then(()=>{drawUI();requestAnimationFrame(now=>{frame(now);window.briefing.finish()})}).catch(err=>{console.error(err);window.briefing.fail()})
