const {chromium}=require('playwright'),dir='Evidence/Field/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'}),page=await browser.newPage({viewport:{width:1440,height:860}})
 page.on('pageerror',e=>{console.error(e);process.exitCode=1})
 await page.goto(require('url').pathToFileURL(process.cwd()+'/../Captain Price VS Zombies.html').href)
 await page.waitForFunction(()=>window.modelsReady)
 await page.getByRole('button',{name:'Deploy',exact:true}).click()
 const snap=async name=>page.screenshot({path:dir+name+'.jpg',quality:94})
 console.log(await page.evaluate(async()=>{
 frame=()=>{};await new Promise(requestAnimationFrame);deploy();P.cash=300
 const key=code=>onkeydown({code,preventDefault(){}})
 key('KeyB');key('KeyN')
 if(P.frags!==3||P.kits!==2||P.cash!==30)throw Error('supply')
 for(let i=1;i<=8;i++){P.inv[i-1].own=true;key('Digit'+i);if(P.slot!==i-1)throw Error('equip')}
 deploy();for(let i=0;i<370;i++)step(.01)
 window.paint=()=>{pose();renderer.render(scene,cam);hud()}
 held.KeyM=true;paint()
 return [nav.size,nav.has('-46,0'),nav.has('46,0')]
 }))
 await snap('tactical')
 await page.evaluate(()=>{held.KeyM=false;P.pos.x=-47;P.pos.z=15;paint()});await snap('freight')
 await page.evaluate(()=>{P.pos.x=48;paint()});await snap('repair')
 await page.evaluate(()=>{P.pos.set(0,0,21);while(P.queue){P.spawn=0;spawn()}for(let e of foes)kill(e);for(let i=0;i<130;i++)step(.01);paint();if(P.maxStam!==105||P.stam!==105||P.income!==P.cash)throw Error('reward')});await snap('clear')
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
