const {chromium}=require('playwright'),http=require('http'),fs=require('fs')
;(async()=>{
 const server=http.createServer((req,res)=>{
  const file='../dist/'+(req.url==='/'?'index.html':req.url.slice(1))
  if(!/^\.\.\/dist\/(index.html|[a-f0-9]+\.js)$/.test(file))return res.writeHead(404).end()
  fs.createReadStream(file).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.on('pageerror',e=>{console.log(e.message);process.exitCode=1})
 const url=process.argv[2]||'http://127.0.0.1:'+server.address().port
 if(!process.argv[2])await p.route('**/*.js',async r=>{if(fs.statSync('../dist/'+r.request().url().split('/').pop()).size>10000000)await new Promise(res=>setTimeout(res,6800));await r.continue()})
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:90000})
 await p.waitForTimeout(850)
 await p.screenshot({path:'Evidence/Field/briefing.jpg'})
 console.log(await p.locator('#loadStatus').textContent({timeout:3000}))
 if(!process.argv[2]){
 await p.setViewportSize({width:1024,height:768})
 await p.waitForFunction(()=>document.querySelector('#tipNum')?.textContent.startsWith('02'))
 await p.screenshot({path:'Evidence/Field/briefing-43.jpg'})
 }
 await p.waitForFunction(()=>window.modelsReady,null,{timeout:120000})
 await p.locator('#briefing').waitFor({state:'detached'})
 await p.getByRole('button',{name:'Deploy',exact:true}).click()
 await p.waitForFunction(()=>mode==='combat'&&foes.length>0)
 console.log('Combat ready')
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
