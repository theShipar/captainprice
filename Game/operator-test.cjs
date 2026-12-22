const {chromium}=require('playwright'),dir='Evidence/PriceRealism/'
;(async()=>{
let b=await chromium.launch({channel:'chrome'}),p=await b.newPage({deviceScaleFactor:2,viewport:{width:1200,height:750}})
p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,400))})
await p.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
await p.waitForFunction(()=>window.modelsReady,null,{timeout:30000})
let snap=async name=>{await p.waitForTimeout(350);await p.screenshot({path:dir+name+'.jpg',quality:96})}
await snap('lobby')
await p.getByRole('button',{name:'Operator'}).click()
await snap('uniform')
console.log(await p.evaluate(()=>{
 let count=0,ao=0,faces=0
 assets.Price.traverse(o=>{if(o.isMesh){count++;ao+=!!o.geometry.attributes.color;faces+=o.geometry.index.count/3}})
 if(count!==ao||!player.bones.Head)throw Error('Missing operator attributes')
 return {count,ao,faces,width:renderer.domElement.width,height:renderer.domElement.height}
}))
await p.getByRole('button',{name:'Face'}).click()
for(const [key,value] of Object.entries({front:-.23,angle:-.89,profile:1.34,reverse:-1.8,back:2.91})){
 await p.evaluate(x=>{orbit=x},value);await snap(key)
}
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
