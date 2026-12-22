window.touchPlay=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&matchMedia('(hover:none)').matches
document.documentElement.classList.toggle('touch',touchPlay)
window.sideways=()=>touchPlay&&innerHeight>innerWidth
window.briefing=(()=>{
 const root=document.getElementById('briefing'),get=id=>root.querySelector('#'+id)
 let keys={}
 try{keys=JSON.parse(localStorage.price09||'{}').keys||{}}catch{}
 const key=(action,fallback)=>(keys[action]||fallback).replace(/^Key/,'').replace(/^(Shift|Control)(Left|Right)$/,'$1')
 const tips=[
 ['Hold the yard','Aim with the right mouse button. Fire with the left. Press '+key('reload','R')+' to reload behind cover.'],
 ['Keep moving','Move with '+['forward','left','back','right'].map((a,i)=>key(a,'WASD'[i])).join(' ')+' and hold '+key('sprint','Shift')+' to sprint. Leave enough stamina to escape.'],
 ['Change weapons','Press 1–8 to equip an owned weapon, or hold '+key('wheel','Q')+' and release over a weapon on the wheel.'],
 ['Field supplies','Buy a frag with B or a medkit with N. Press '+key('frag','G')+' to throw a frag or '+key('kit','H')+' to heal.'],
 ['Between waves','Follow the supply marker and press '+key('supply','E')+' at the station. Hold Enter to start the next wave early.']
 ]
 let i=0,failed=false
 if(touchPlay)tips.splice(0,5,
 ['Hold the yard','Drag on the right to look. Hold the large fire button and slide to track a target.'],
 ['Keep moving','Move with the left stick. Push to the edge to sprint. Tap jump to vault.'],
 ['Change weapons','Tap the weapon icon to switch. Hold it and slide toward a weapon on the wheel to select.'],
 ['Field supplies','Tap the grenade or medkit to use it. Hold either button to buy more during combat.'],
 ['Between waves','Walk to the supply marker and tap Supply. Hold Skip to start the next wave.'])
 function tip(){
  get('tipNum').textContent='0'+(i+1)+' / 05'
  get('tipTitle').textContent=tips[i][0];get('tipBody').textContent=tips[i][1]
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)get('tipCopy').animate([{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],{duration:340})
  i=(i+1)%tips.length
 }
 tip()
 const timer=setInterval(tip,5700)
 function update(n,msg){
  if(failed)return
  get('loadStatus').textContent=msg
  get('loadNumber').textContent=Math.floor(n)+'%'
  get('loadFill').style.transform='scaleX('+n/100+')'
  get('loadTrack').setAttribute('aria-valuenow',Math.floor(n))
 }
 function fail(){
  if(failed)return
  update(0,'Loading interrupted · Check your connection and WebGL support')
  failed=true;clearInterval(timer);get('loadNumber').hidden=true;get('retryLoad').hidden=false
 }
 get('retryLoad').onclick=()=>location.reload()
 function finish(){
  clearInterval(timer);update(100,'Breakwater 09 ready')
  root.style.pointerEvents='none'
  root.classList.add('arrived');setTimeout(()=>root.remove(),520)
 }
 async function download(files){
  const total=files.reduce((s,f)=>s+f.size,0)
  let bytes=0
  try{
   const scripts=await Promise.all(files.map(async f=>{
    const response=await fetch(f.url)
    if(!response.ok)throw Error(f.url)
    const stream=response.body.getReader(),decoder=new TextDecoder()
    let text='',size=0
    while(true){
     const {done,value}=await stream.read()
     if(done)break
     text+=decoder.decode(value,{stream:true});size+=value.length;bytes+=value.length
     update(82*bytes/total,'Downloading game files  /  '+(bytes/1048576).toFixed(1)+' of '+(total/1048576).toFixed(1)+' MiB')
    }
    if(size!==f.size)throw Error('Incomplete file')
    return text+decoder.decode()
   }))
   update(83,'Building Breakwater 09')
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   for(const source of scripts){
    const script=document.createElement('script');script.textContent=source
    document.body.append(script);script.remove()
    if(failed)break
   }
  }catch(err){console.error(err);fail()}
 }
 window.addEventListener('error',()=>{if(root.isConnected&&!root.classList.contains('arrived'))fail()},{once:true})
 return {update,fail,finish,download}
})()
