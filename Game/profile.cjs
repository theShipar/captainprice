const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
let p=await b.newPage({viewport:{width:1920,height:1080}})
await p.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
await p.waitForFunction(()=>window.modelsReady===true)
console.log(await p.evaluate(async()=>{
 deploy();P.w=29;begin()
 for(let i=0;i<5000&&foes.length<28;i++){time+=.01;spawn()}
 let at=performance.now(),samples=[],gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 for(let i=0;i<72;i++){
 await new Promise(requestAnimationFrame)
 if(i===18){blast(V(-2,1,12));blast(V(2,1,13))}
 if(i>=12)samples.push(performance.now()-at);at=performance.now()
 }
 return {gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',wave:P.w,active:foes.length,queued:P.queue,ms:samples.reduce((a,b)=>a+b)/samples.length,p95:samples.sort((a,b)=>a-b)[56],heapMB:Math.round(performance.memory.usedJSHeapSize/1048576),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
}))
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
