const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']}),p=await b.newPage()
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
await p.waitForFunction(()=>window.modelsReady===true)
console.log(await p.evaluate(()=>{
 let result=[]
 for(const r of [.37,.42]){
  for(const side of [-1,1]){
   const stair=V(-6.44,3.32*10/18,14.4),fence=V(32*side,0,1.6),gate=V(32*side,0,10)
   move(stair,V(3*side,0,0),r);move(fence,V(3*side,0,0),r);move(gate,V(3*side,0,0),r)
   if(Math.abs(stair.x+6.44)>1.4||Math.abs(fence.x)>33.5||Math.abs(gate.x)<34.9)throw Error("Rail or gate collision "+r)
  }
  const deck=V(-7,3.32,6);move(deck,V(2,0,0),r);if(deck.x>-6.3)throw Error("Balcony collision")
 }
 for(let s of stairs){
 deploy();P.pos.set(s.x,0,s.z+8);held.KeyW=true
 for(let i=0;i<215;i++){movement(.01);time+=.01}
 if(P.pos.z>=s.z||P.pos.y<3.3)throw Error('Landing blocked '+s.x)
 result.push(['walk',P.pos.toArray()])
 P.queue=1;P.sent=0;P.spawn=0;spawn();let e=foes[0];e.pos.set(0,0,21)
 for(let i=0;i<4300&&P.hp==100;i++){time+=.01;ai(e,.01)}
 result.push(['pursuit',e.pos.toArray(),P.hp])
 }
 deploy();let shotsResult=[]
 for(let i=0;i<8;i++){
 P.slot=i;P.inv[i].own=true;P.ads=1;pose();let x=gun.tip.getWorldPosition(V()).project(cam);shotsResult.push([i,x.toArray()])}
 return result
}))
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
