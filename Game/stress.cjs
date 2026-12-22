const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
let p=await b.newPage({viewport:{width:1920,height:1080}})
await p.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
await p.waitForFunction(()=>window.modelsReady)
console.log(JSON.stringify(await p.evaluate(async()=>{
 frame=()=>{};await new Promise(requestAnimationFrame)
 let results=[],gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 for(let count of [5,28]){
 deploy();P.queue=count
 for(let i=0;i<count;i++){
  P.spawn=0;spawn()
  let e=foes.at(-1)
  e.pos.set((i%5-2)*1.39,0,17-Math.floor(i/5)*2.2);e.r.p.position.copy(e.pos)
 }
 let at=performance.now(),samples=[]
 for(let i=0;i<150;i++){
  await new Promise(requestAnimationFrame)
  for(let e of foes){e.r.last.z+=.024;walkWorker(e,.016)}
  pose();renderer.render(scene,cam);hud()
  if(i>=30)samples.push(performance.now()-at);at=performance.now()
 }
 let avg=samples.reduce((a,b)=>a+b)/samples.length
 results.push({gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',active:foes.length,independentSkeletons:new Set(foes.map(e=>e.r.bones.Pelvis)).size,ms:avg,fps:1000/avg,p95:samples.sort((a,b)=>a-b)[113],heapMB:performance.memory.usedJSHeapSize/1048576,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})
 }
 return results
}),null,2))
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
