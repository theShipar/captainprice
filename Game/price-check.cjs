const {chromium}=require('playwright'),dir='Evidence/PriceStudy/'
;(async()=>{
let b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1440,height:900}})
p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,400))})
await p.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
await p.waitForFunction(()=>window.modelsReady,null,{timeout:10000})
let snap=async name=>{await p.waitForTimeout(350);await p.screenshot({path:dir+name+'.jpg',quality:93})}
await p.getByRole('button',{name:'Operator'}).click()
await p.getByRole('button',{name:'Face'}).click()
for(const [key,value] of Object.entries({front:-.23,angle:-.89,profile:1.34,reverse:-1.8,back:2.91})){
 await p.evaluate(x=>{orbit=x},value);await snap(key)
}
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
