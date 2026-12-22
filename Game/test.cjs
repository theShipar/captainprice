const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:1600,height:900}})
p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()=='error')console.log(m.text())})
await p.goto(require('url').pathToFileURL(process.argv[2]||process.cwd()+'/index.html').href)
await p.waitForFunction(()=>window.modelsReady===true)
const snap=async n=>{await p.waitForTimeout(450);await p.screenshot({path:'/tmp/price'+n+'.jpg'})}
await snap('home')
await p.getByText('Deploy',{exact:false}).first().click();await p.waitForTimeout(1400);await snap('fight')
await p.keyboard.press('v')
await p.waitForFunction(()=>P.view==1)
await p.evaluate(()=>{if(!player.p.visible||hands.visible)throw Error('Third person failed')})
await p.keyboard.press('v')
await p.waitForFunction(()=>P.view==0)
await p.evaluate(()=>{if(player.p.visible||!hands.visible)throw Error('First person failed')})
console.log('V camera swap both directions')
await p.evaluate(()=>{deploy();for(let i=0;i<445;i++)step(.01)});await snap('lane')
console.log(await p.evaluate(()=>{
 let log=[],check=(ok,msg)=>{if(!ok)throw Error(msg);log.push(msg)}
 let tick=n=>{for(let i=0;i<n;i++)step(.01)}
 for(let d=0;d<3;d++)check([1,2,3,10,100].map(w=>count(w,d)).join()==['5,7,9,23,203','5,10,15,50,500','5,13,21,77,797'][d],'growth '+d)
 let fits=0
 for(let g of stock())for(let j=0;j<parts.length;j++){
 g.mag=7;g.res=0;let c=change(g,j)
 if(!!c!==parts[j][2].includes(g.i))throw Error('compatibility')
 if(c){Object.assign(g,c);Object.assign(g,change(g,j));if(g.mag+g.res!==7||g.fit.length)throw Error('conservation');fits++}}
 log.push(fits+' compatible pairs')
 deploy();tick(680);check(foes.length==5,'five spawned')
 for(let e of [...foes]){
 let pos=e.pos.clone();let was=P.cash;kill(e);kill(e);if(P.cash!=was+90)throw Error('double cash')}
 tick(490);check(mode=='break'&&P.cash==450,'break and $450')
 P.pos.x=1.6;mode='shop';inspect(2);buy('gun');buy('gun');check(P.slot==2&&P.cash==0,'buy Breach once')
 mode='break';held.Enter=true;tick(110);check(P.w==2,'skip to W2')
 held={};for(let i=0;i<9000&&live();i++)tick(1);check(mode=='defeat','death')
 deploy();check(P.hp==100&&P.cash===0&&!P.inv[2].own,'retry')
 tick(80);pose();let e=foes[0]
 cam.lookAt(up(e.pos,1.27));cam.updateMatrixWorld()
 for(let i=0;i<4;i++)shoot(P.inv[0],stats(P.inv[0]))
 check(P.kills>=1,'live ray kill')
 P.inv[0].mag=0;reload();tick(40);equip(5);tick(180);check(!P.inv[0].mag,'reload cancel')
 deploy();P.hp=0;P.queue=0;tick(1);check(mode=='defeat','tie defeat')
 deploy();P.w=30;begin();tick(1480);log.push('stress active '+foes.length+' queued '+P.queue)
 return log
}))
await p.evaluate(()=>{lobby();state('loadout');inspect(0)})
await snap('inspect')
await p.evaluate(()=>{deploy();third=true;P.view=1;for(let i=0;i<325;i++)step(.01)})
await snap('third')
console.log(await p.evaluate(()=>{
 third=false;deploy();let hits=0
 for(let i=0;i<2500&&mode=='combat';i++){
 if(i%12==0){
 let e=foes.find(e=>clear(up(P.pos,1.61),up(e.pos,1.22)))
 if(e){let d=up(e.pos,1.22).sub(up(P.pos,1.61)).normalize()
 P.pitch=Math.asin(d.y);P.yaw=Math.atan2(-d.x,-d.z);pose()
 fire=true;hits++;if(!P.inv[0].mag)reload()}
 else fire=false}
 step(.01)}
 if(P.cash!=450)throw Error('wave one shots failed '+P.cash+' '+JSON.stringify(foes.map(e=>e.pos)))
 P.pos.x=2;state('shop');inspect(2)
 return ['wave 1 actual fire',time,hits,P.cash]
}))
await snap('shop')
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
