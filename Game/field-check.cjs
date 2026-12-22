const {chromium}=require('playwright'),dir='Evidence/Field/'
;(async()=>{
let b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1504,height:900}})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.on('console',m=>{if(m.type()=='error'){errors.push(m.text());console.log(m.text().slice(0,700))}})
await p.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
await p.waitForFunction(()=>window.modelsReady&&document.querySelector('.cta'))
await p.evaluate(()=>document.fonts.ready)
const snap=async name=>{await p.waitForTimeout(460);await p.screenshot({path:dir+name+'.jpg',quality:96})}
const click=async name=>p.getByRole('button',{name,exact:true}).click({timeout:4500})
await snap('lobby')
await click('Operator');await snap('suit')
await click('Face');await p.evaluate(()=>{orbit=-.54});await snap('face')
await p.keyboard.press('Escape')
await click('Loadout');await snap('bench')
await p.keyboard.press('Escape')
await click('Deploy')
await p.evaluate(()=>{for(let i=0;i<254;i++)step(.01)})
await snap('lane')
await p.keyboard.down('q');await p.waitForTimeout(230);await p.evaluate(()=>{wheel=0;wx=0;wy=-105});await snap('wheel')
await p.keyboard.up('q')
if(process.argv.includes('full')){
 await p.evaluate(()=>{frame=()=>{};deploy();for(let i=0;i<366;i++)step(.01);pose();blast(V(1.44,.3,15.7))})
 for(let [name,frames] of [['blast',15],['smoke',37]]){
 await p.evaluate(n=>{for(let i=0;i<n;i++)step(.01);pose();renderer.render(scene,cam);hud()},frames);await snap(name)}
 await p.evaluate(()=>{deploy();P.w=2;P.end=time+25;P.cash=1350;state('shop');inspect(0);pose();renderer.render(scene,cam);hud()});await snap('shop')
}
console.log('Finished',errors.length,'errors');await b.close();if(errors.length)process.exit(1)
})().catch(e=>{console.error(e);process.exit(1)})
