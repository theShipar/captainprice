// Render short event layers once at the device sample rate. Transients and
// reverberation use separate buses. Nothing here requires network or media files.
let audio,master,dry,room,acoustics,harbor,voices=[],lastHover=-1
const samples=new Map()
function unlock(){
 if(!window.AudioContext)return
 if(!audio){
  audio=new AudioContext()
  master=audio.createGain()
  const limiter=audio.createDynamicsCompressor()
  limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=7
  limiter.attack.value=.002;limiter.release.value=.17
  dry=audio.createGain();dry.connect(limiter).connect(master).connect(audio.destination)
  room=audio.createConvolver();acoustics=audio.createGain()
  // Two offset groups of reflections from the tank farm and stacked containers.
  const sr=audio.sampleRate,impulse=audio.createBuffer(2,Math.floor(sr*1.72),sr)
  for(let j of [0,1]){
   const data=impulse.getChannelData(j)
   let prev=0
   for(let i=0;i<data.length;i++){
    const t=i/sr
    prev+=.29*(2*rand()-1-prev)
    data[i]=prev*Math.exp(-4.6*t)*clamp((t-.039)*17,0,1)
   }
   for(const ms of [37,61,94,152,246,381])data[Math.round(sr*(ms+j*3+rand()*5)/1000)]+=4.2*Math.exp(-ms*.008)
  }
  room.buffer=impulse;room.connect(acoustics).connect(dry)
  acoustics.gain.value=.73
  master.gain.value=opt.sound/100
  portAmbience()
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
}
// Two decorrelated channels of filtered surf, wind and distant generators.
// The loop and its markers stay on the master bus and fade on pause or blur.
function portAmbience(){
 const sr=audio.sampleRate,sweep=audio.createBuffer(2,Math.round(9*sr),sr)
 for(let j=0;j<2;j++){
  const data=sweep.getChannelData(j)
  let low=0,mid=0,hiss=0
  for(let i=0;i<data.length;i++){
   const theta=2*Math.PI*i/data.length,n=2*rand()-1
   low+=.009*(n-low);mid+=.039*(n-mid);hiss+=.173*(n-hiss)
   const wind=(low*.81+mid*.26+hiss*.1)*(.62+.21*Math.sin(theta*3+j)+.16*Math.sin(theta*5+j))
   const drone=.011*Math.sin(481*theta+.65*Math.sin(2*theta)+j*.14)+.008*Math.sin(958*theta+j*.54)
   data[i]=wind*Math.min(1,i/903,(data.length-i)/903)+drone
  }
 }
 const track=audio.createBufferSource()
 track.loop=true;track.buffer=sweep
 harbor=audio.createGain();harbor.gain.value=0
 track.connect(harbor).connect(dry);track.start();roomLevel()
}
function roomLevel(){
 if(harbor)harbor.gain.setTargetAtTime(document.hidden||mode==='pause'||mode==='confirm'?0:live()?.23:.08,audio.currentTime,.23)
}
document.addEventListener('visibilitychange',roomLevel)
function mixLevel(){
 if(master)master.gain.setTargetAtTime(opt.sound/100,audio.currentTime,.016)
}
function renderLayer(type){
 if(samples.has(type))return samples.get(type)
 const sr=audio.sampleRate
 const duration={snap:.26,scatter:.72,report:.64,pressure:.51,shower:1.43,detonation:1.94,clack:.22,latch:.18,boot:.29,brass:.34,cloth:.41,breath:.56,infected:1.18,hit:.33,drone:1.72}[type]
 const buffer=audio.createBuffer(1,Math.ceil(duration*sr),sr),data=buffer.getChannelData(0)
 let mud=0,low=0,mid=0,high=0,air=0,throat=0,phase=0,r1=0,r2=0,g1=0,g2=0
 const rad=2*Math.PI,form1=1.976*Math.cos(rad*465/sr),form2=1.964*Math.cos(rad*1040/sr)
 for(let i=0;i<data.length;i++){
  const t=i/sr,n=2*rand()-1
  mud+=.006*(n-mud);low+=.023*(n-low);mid+=.094*(n-mid);high+=.44*(n-high)
  const sub=12*mud,bass=(low-mud)*9,body=(mid-low)*5,crack=(high-mid)*2,edge=n-high
  const env=(d,s=0)=>t>=s?Math.exp(-(t-s)/d):0
  let a=0
  switch(type){
   case 'snap':
    a=1.2*edge*env(.005)+crack*env(.014,.003)+.57*body*env(.044,.007)+.52*bass*env(.057)
    break
   case 'scatter':
    a=(crack*.57+body*.8)*(.72*env(.047)+.55*env(.035,.021)+.46*env(.046,.033))+1.08*bass*env(.132)+.63*sub*env(.11,.04)
    break
   case 'report':
    a=(edge*.93+crack)*env(.016)+body*(.77*env(.039)+.39*env(.065,.014))+bass*.6*env(.084)+mid*.59*env(.105,.073)
    break
   case 'pressure':
    a=(Math.sin(rad*(74*t+1.94*(1-env(.014))))+.33*bass)*env(.064)+.32*sub*env(.112,.021)
    break
   case 'detonation':
    a=(body+.8*crack)*env(.053)+.76*bass*env(.184)+sub*(env(.31,.025)+.49*env(.32,.16))+.82*Math.sin(rad*(39*t+1.7*(1-env(.024))))*env(.201)
    break
   case 'shower':
    if(rand()<.00092)air=.48+.52*rand()
    air*=.996
    a=air*(crack+edge)*env(.52)+.32*body*env(.28);break
   case 'latch':a=(edge+high)*env(.008)+body*env(.022,.019)+.28*crack*env(.019,.04);break
   case 'clack':a=body*env(.018)+.74*crack*env(.009,.007)+.38*Math.sin(rad*578*t)*env(.021)+.58*mid*env(.036,.05);break
   case 'boot':
    if(rand()<.0015)air=.65+rand()*.35
    air*=.987
    a=(sub*.52+.85*bass)*env(.056)+.34*Math.sin(rad*(68*t+.47*(1-env(.018))))*env(.051)+body*env(.033,.018)*.26+(.33*air*crack+.16*body)*env(.054,.053);break
   case 'brass':a=crack*env(.008)+.35*body*env(.014)+(.34*Math.sin(17132*t)+.22*Math.sin(29228*t)+.19*Math.sin(39254*t))*env(.031);break
   case 'cloth':a=(body*.55+crack*.24)*Math.sin(Math.min(1,t*8)*1.57)*env(.112);break
   case 'hit':a=(body+.8*bass)*env(.038)+sub*.77*env(.07)+.24*edge*env(.014,.027);break
   case 'breath':a=(low+mid*.38+high*.09)*env(.17)*Math.min(1,t*18);break
   case 'infected':{
    // Aperiodic glottal drive and two damped vocal resonances.
    throat+=.002*(n-throat)
    phase+=(77+32*Math.sin(t*5.5)+11*Math.sin(t*32)+throat*191)/sr
    const syllable=(.55+.45*Math.sin(21*t+.9*Math.sin(36*t)))
    const drive=.47*high+.37*mid+Math.max(0,Math.sin(rad*phase))**7*(1+sub*.27)
    const f=drive+form1*r1-.976*r2,h=drive+form2*g1-.964*g2
    r2=r1;r1=f;g2=g1;g1=h
    a=(.0055*f+.0078*h+.14*body+.25*bass+.09*sub)*Math.min(1,t*11)*(.4+.6*syllable)*env(.51);break}
   case 'drone':a=(.69*sub+.17*bass+.34*Math.sin(rad*48*t)+.2*Math.sin(rad*49.8*t))*env(.43)*Math.min(1,t*54);break
  }
  data[i]=Math.tanh(a*1.52)*Math.min(1,(duration-t)*60)
 }
 samples.set(type,buffer);return buffer
}
function playLayer(type,level=1,pitch=1,delay=0,at,wet=.24){
 if(!audio||!opt.sound||audio.state==='closed')return
 const start=audio.currentTime+delay
 voices=voices.filter(v=>v.end>audio.currentTime)
 if(voices.length>=80)return
 const source=audio.createBufferSource(),amp=audio.createGain(),send=audio.createGain()
 source.buffer=renderLayer(type)
 source.playbackRate.value=pitch*(.957+.086*rand())
 let out=amp;source.connect(amp)
 if(at&&P){
  const vec=at.clone().sub(P.pos),distance=vec.length(),pan=audio.createStereoPanner()
  pan.pan.value=clamp(vec.dot(right())/Math.max(distance,1.3),-1,1)
  level/=(1+.095*distance)
  const filter=audio.createBiquadFilter();filter.frequency.value=17200/(1+.129*distance)
  amp.connect(filter).connect(pan);out=pan
 }
 amp.gain.value=level*(levels[type]??1);send.gain.value=wet
 out.connect(dry);out.connect(send).connect(room)
 source.start(start);voices.push({source,end:start+source.buffer.duration/source.playbackRate.value})
}
function muzzleSound(i,quiet=false){
 if(quiet){
  playLayer('snap',.19,1.33,0,null,.04)
  playLayer('pressure',.22,1.5,.006,null,.07)
  playLayer('latch',.22,1.15,.035)
  return
 }
 const pitch=[1.02,1.29,.72,.84,1.1,1.44,.77,.88][i],power=[.78,.59,1,.86,.42,.58,1,.84][i]
 const heavy=i===2||i===7||i===6,small=i===1||i===5
 playLayer(heavy?'scatter':small?'snap':'report',power,pitch,0,null,heavy?.83:.53)
 if(heavy)playLayer('snap',.62,.86,.006)
 if(i===2||i===6)playLayer('clack',.41,.69,.39)
 if(i===0||i===3)playLayer('snap',.16,.83,.073,null,.86)
 playLayer('pressure',power*(small?.49:heavy?1.08:.87),pitch,.002,null,.31)
 playLayer('clack',.32,pitch,.018)
 playLayer('latch',.17,1.25,.049)
}
function boomSound(at){
 const delay=P?Math.min(.3,at.distanceTo(P.pos)/340):0
 playLayer('detonation',1.5,1,delay,at,.86)
 playLayer('report',.94,.63,delay+.008,at,.8)
 playLayer('shower',.54,.94,delay+.15,at,.4)
 playLayer('pressure',.87,.64,delay+.11,at,.4)
}
function commandSound(){
 unlock()
 playLayer('latch',.19,.84)
 playLayer('clack',.15,.56,.038)
}
document.addEventListener('pointerdown',e=>{if(e.target.closest('button'))commandSound()},true)
document.addEventListener('pointerover',e=>{
 if(audio&&e.target.closest('button')&&audio.currentTime-lastHover>.1){
  lastHover=audio.currentTime;playLayer('latch',.046,1.46,0,null,.06)
 }
})
// Per-event trims before spatial attenuation and the master compressor.
const levels={boot:.32,cloth:.36,brass:.42,infected:.59,latch:.57,clack:.75,pressure:.89,hit:.74,drone:.65}
function victoryTone(){
 if(!audio||!opt.sound)return
 for(let [hz,delay,g] of [[41,0,.31],[82,0,.11],[123,.11,.059],[164,.24,.036],[246,.34,.021]]){
  let start=audio.currentTime+delay,o=audio.createOscillator(),gain=audio.createGain()
  o.type=hz<70?'sine':'triangle';o.frequency.setValueAtTime(hz*1.18,start);o.frequency.exponentialRampToValueAtTime(hz,start+.19)
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(g,start+.057);gain.gain.exponentialRampToValueAtTime(.0001,start+3.3)
  o.connect(gain);gain.connect(dry);gain.connect(room);o.start(start);o.stop(start+3.4)
 }
 playLayer('pressure',.62,.67);playLayer('cloth',.37,.54,.23)
}
