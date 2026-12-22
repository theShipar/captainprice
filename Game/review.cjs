const {chromium}=require('playwright'),fs=require('fs'),url=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'}),p=await b.newPage()
 await p.goto(url.pathToFileURL(process.cwd()+'/Evidence/Correction/Compare.html').href)
 for(let tab of await p.getByRole('button').all()){
  await tab.click()
  await p.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
 }
 await p.getByText('4 m',{exact:true}).click()
 await p.waitForTimeout(250)
 await p.screenshot({path:'/tmp/pricecompare.jpg'})
 await p.goto(url.pathToFileURL(process.cwd()+'/index.html').href)
 await p.waitForFunction(()=>window.modelsReady)
 let clips=await p.evaluate(()=>[0,1,2].map(i=>strideClip(i).toJSON()))
 for(let clip of clips)fs.writeFileSync('Art/'+clip.name+'.json',JSON.stringify(clip))
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
