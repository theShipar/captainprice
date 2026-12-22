const defaults={version:1,diff:1,best:[0,0,0],kills:[0,0,0],keys:{forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',sprint:'ShiftLeft',crouch:'KeyC',reload:'KeyR',frag:'KeyG',kit:'KeyH',supply:'KeyE',wheel:'KeyQ',view:'KeyV'},sound:55,sensitivity:100,fov:67,flash:true,shake:true,invert:false,toggleAim:false,toggleSprint:false,captions:true,size:100}
let opt=structuredClone(defaults)
try{let raw=localStorage.price09,data=JSON.parse(raw||'null');if(data?.version===1&&data.keys&&data.best?.length===3)Object.assign(opt,data);else if(raw)localStorage.priceBackup=raw}catch{try{localStorage.priceBackup=localStorage.price09}catch{}}
function save(){mixLevel();try{localStorage.price09=JSON.stringify(opt)}catch{}}
let mode='lobby',P,foes=[],shots=[],fx=[],pool=[],time=0,clock=0,held={},fire=false,aim=false,qtime=null,wheel=-1,wx=0,wy=0,selected=0,orbit=-.47,tilt=0,notice='',until=0,previousMode,remap,drag=false,third=false,gun,inspection,pausedAt
const live=()=>mode=='combat'||mode=='break',station=V(4,0,21),near=()=>P.pos.distanceTo(station)<3,down=k=>held[opt.keys[k]],forward=()=>V(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),right=()=>V(Math.cos(P.yaw),0,-Math.sin(P.yaw))
function message(s,d=1.7){notice=s;until=time+d}
function clearInput(){window.resetTouch?.();held={};fire=aim=false;qtime=null;wheel=-1;wx=wy=0;drag=false;remap=null}
function lock(){if(touchPlay||document.pointerLockElement===world)return;try{world.requestPointerLock()?.catch(()=>{})}catch{}}
function state(m){
 if(m!=='shop'&&P)P.frozenSupply=false
 mode=m;clearInput();roomLevel()
 if(live())lock();else if(m!=='shop'&&document.pointerLockElement)document.exitPointerLock()
 shopPointer(m==='shop'&&document.pointerLockElement===world)
 drawUI()}
function disposeEnemy(e){const r=e.r
 r.p.visible=r.shadow.visible=false
 if(pool.filter(x=>x.id===r.id&&(r.id||x.variant===r.variant)).length<12){pool.push(r);return}
 // Extra rigs from long waves share geometry and materials, but own their bones.
 r.p.removeFromParent();r.shadow.removeFromParent()
 const skins=new Set()
 r.p.traverse(o=>{if(o.isSkinnedMesh)skins.add(o.skeleton)})
 skins.forEach(s=>s.dispose())}
function clean(){
 resetAsh()
 spray=[];drops.count=0;clearDebris()
 for(let s of shells)s.o.visible=false; shells.length=0
 foes.forEach(disposeEnemy);foes=[];for(let s of shots)scene.remove(s.o);shots=[]
 for(let f of fx)if(f.r)disposeEnemy(f);else scene.remove(f.o)
 fx=[];until=0;time=0;if(gun)gun.removeFromParent()}
function lobby(){reviewPrice=false;clean();orbit=-.47;tilt=0;selected=0;state('lobby')}
function deploy(){
 unlock();clean()
 P={flex:V(),flexV:V(),lastVelocity:V(),stance:0,pos:V(0,0,21),vel:V(),yaw:0,pitch:-.04,hp:100,cash:0,kills:0,stam:100,maxStam:100,income:0,eyeY:0,rest:0,last:-9,w:0,inv:configuredStock(),slot:0,prev:5,frags:2,kits:1,kick:0,ads:0,spin:0,barrelAngle:0,walk:0,impulse:0,recoil:0,twist:0,recentShot:-1,hit:0,red:0,next:0,dy:0,ground:0,crouch:0,view:+third,arm:1,buffer:-1,skip:0}
 begin();state('combat')}
function begin(){P.income=0;P.w++;P.queue=count(P.w,opt.diff);P.spawn=time+.35;P.sent=0;P.end=0;P.skip=0;mode='combat';message('Wave '+P.w+'   /   '+P.queue+' infected');playLayer('drone',.45,.97);playLayer('clack',.28,.68,.076)}
function finish(){
 opt.best[opt.diff]=Math.max(opt.best[opt.diff],P.w);opt.kills[opt.diff]=Math.max(opt.kills[opt.diff],P.kills);save()
 P.action=null;state('defeat');playLayer('drone',.6,.59)}
function blocked(v,r,h){
 return blocks.some(b=>Math.abs(v.x-b.x)<b.w/2+r&&Math.abs(v.z-b.z)<b.d/2+r&&v.y<b.top-.002&&v.y+h>b.y+.002)}
function floorAt(v,r=.27,step=.23){
 let y=0;for(let b of blocks)if(b.top<=v.y+step&&b.top>y&&Math.abs(v.x-b.x)<b.w/2+r&&Math.abs(v.z-b.z)<b.d/2+r)y=b.top
 return y}
function move(v,delta,r=.42,h=1.81){
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(delta.x),Math.abs(delta.z))/.32))
 for(let i=0;i<steps;i++)for(let k of ['x','z']){
 let n=v.clone();n[k]+=delta[k]/steps;n.y=Math.max(v.y,floorAt(n,r))
 if(!blocked(n,r,h))v.copy(n)}}
const ray=new T.Ray(),tmp=V()
function trace(a,b,r=0){
 let d=b.clone().sub(a),dist=d.length();ray.set(a,d.normalize())
 for(let block of blocks){
 let box=block.bounds;if(r)box=box.clone().expandByScalar(r)
 if(box.containsPoint(a))return 0
 if(ray.intersectBox(box,tmp))dist=Math.min(dist,tmp.distanceTo(a))}
 return dist}
function clear(a,b){return trace(a,b)>=a.distanceTo(b)-.002}
const up=(v,y)=>v.clone().add(V(0,y,0))
function jump(){
 let v=P.pos,f=forward(),start=v.clone(),to=start.clone().addScaledVector(f,2.85)
 if(blocks.some(b=>b.top>=.75&&b.top<=1.3&&b.bounds.containsPoint(up(start,.6).addScaledVector(f,1)))&&!blocked(to,.43,1.83)&&trace(up(start,1.79),up(to,1.79),.42)>=2.84&&trace(up(start,2.75),up(to,2.75),.42)>=2.84&&floorAt(to,.42,1.31)<=v.y+.22){
 P.vault={start,to,t:time};P.action=null
 }else{P.dy=4.8;playLayer('cloth',.36,.81);playLayer('breath',.24,1.4)}
 P.buffer=-1}
function movement(dt){
 let v=P.pos
 if(P.vault){let {start,to,t}=P.vault,u=Math.min(1,(time-t)/.65)
 v.lerpVectors(start,to,clamp((u-.25)*2,0,1));v.y+=Math.min(1,u*4,(1-u)*4)*1.37;if(u==1)P.vault=null;return}
 P.crouch=down('crouch')||blocked(v,.41,1.81)?1:0
 let dir=forward().multiplyScalar((down('forward')||0)-(down('back')||0)).addScaledVector(right(),(down('right')||0)-(down('left')||0)).normalize()
 if(touchPlay&&stick.active)dir=forward().multiplyScalar(-stick.y).addScaledVector(right(),stick.x)
 let sprint=down('sprint')&&dir.length()&&!P.crouch&&!aim&&!fire&&!P.tired
 if(sprint){P.rest=time+.8;P.stam=Math.max(0,P.stam-dt*18);if(!P.stam)P.tired=true}
 else if(time>P.rest){P.stam=Math.min(P.maxStam,P.stam+22*dt);if(P.stam>=20)P.tired=false}
 let g=P.inv[P.slot],speed=(sprint?7.1:P.crouch?2.3:4.4)*stats(g).speed*(aim?g.fit.includes(3)?.646:.68:1)*(fire&&g.fit.includes(7)?.92:1)*([3,4].includes(P.slot)?.86:1)
 let diff=dir.multiplyScalar(speed).sub(P.vel).clampLength(0,speed*dt/(dir.length()?.18:.14))
 P.vel.add(diff);move(v,P.vel.clone().multiplyScalar(dt),.42,P.crouch?1.24:1.81)
 P.dy-=12.5*dt;v.y+=P.dy*dt
 if(P.dy>0&&blocked(v,.41,P.crouch?1.24:1.81)){v.y-=P.dy*dt;P.dy=0}
 let floor=floorAt(v,.42,.14)
 if(v.y<=floor&&P.dy<=0){if(P.dy< -3){playLayer('hit',.24,.68);playLayer('boot',.42,.56,.042)}v.y=floor;P.dy=0;P.ground=time}
 if(time-P.ground<.07&&time<P.buffer&&P.dy<=0)jump()
 P.eyeY+= (v.y-P.eyeY)*(1-Math.exp(-dt*(P.dy?39:13)))
 let last=P.walk;P.walk+=P.vel.length()*dt*2*pi/(P.crouch?1.25:P.vel.length()>5?2.9:2.12)
 if(Math.floor(last/pi)!=Math.floor(P.walk/pi)&&!P.dy){playLayer('boot',P.crouch?.08:.23,(v.y?1.12:.85)*(.9+.19*rand()));playLayer('cloth',.08,1,.039)}}
// Shared reverse breadth-first navigation field. Cross the deck only via its stair link.
let field=new Map(),goal='',nav=new Map()
const keyAt=v=>Math.round(v.x)+','+Math.round(v.z)
for(let x=-67;x<=67;x++)for(let z=-29;z<=29;z++){
 let v=V(x,0,z);if(!blocked(v,.39,1.72))nav.set(keyAt(v),v)}
function path(v){
 let end=P.pos
 for(let s of stairs){
 let onDeck=P.pos.y>1.38&&Math.abs(P.pos.x-(s.x<0?-11.5:21))<6.1&&P.pos.z<s.z+7&&P.pos.z>s.z-13
 let onStair=Math.abs(v.x-s.x)<1.58&&v.z>=s.z-.55&&v.z<s.z+8.55
 if(onDeck&&(v.y<3.04||onStair&&v.z>s.z&&P.pos.z<s.z)){
 if(onStair)return V(s.x<0?-7:s.x,0,s.z-1)
 end=V(s.x,0,s.z+8)}
 else if(v.y>1.36&&Math.abs(v.x-s.x)<9&&v.z<s.z+8&&v.z>s.z-13){
 if(onDeck)return end
 return onStair?V(s.x,0,s.z+8):V(s.x<0?-7:s.x,0,s.z-.25)}}
 let a=up(v,.63),b=up(end,.63)
 if(trace(a,b,.36)>=a.distanceTo(b)-.01)return end
 let id=keyAt(end)
 if(goal!=id){
 goal=id;field.clear()
 let root=nav.get(id)
 if(!root){let min=Infinity;for(let n of nav.values())if(n.distanceToSquared(end)<min){root=n;min=n.distanceToSquared(end)}}
 let queue=[root];field.set(keyAt(root),end)
 for(let n of queue)for(let [x,z] of [[0,1],[1,0],[-1,0],[0,-1]]){
 let k=(n.x+x)+','+(n.z+z)
 if(nav.has(k)&&!field.has(k)){field.set(k,n);queue.push(nav.get(k))}}}
 let next=field.get(keyAt(v))
 if(!next){let min=Infinity;for(let n of nav.values())if(field.has(keyAt(n))&&n.distanceToSquared(v)<min){next=n;min=n.distanceToSquared(v)}}
 return next||end}
function spawn(){
 if(P.queue<=0||foes.length>=28||time<P.spawn)return
 let i=P.sent,id=i==0?Math.min(P.w-1,9):rand()<.64?Math.floor(rand()*Math.min(2,P.w)):Math.floor(rand()*Math.min(10,P.w))
 if(id==9&&foes.filter(e=>e.id==9).length>=2)id=1
 let pos
 if(P.w==1)pos=[V(-.24,0,10.96),V(1.85,0,6),V(-3,0,9),V(3,0,7),V(12,0,23)][i]
 if(!pos||blocked(pos,.38,1.72)||pos.distanceTo(P.pos)<10){
 pos=null
 for(let n=0;n<50;n++){
 let v=V(Math.round(rand()*132-66),0,Math.round(rand()*56-28)),d=v.clone().sub(P.pos)
 if(nav.has(keyAt(v))&&d.length()>11&&d.length()<35&&d.normalize().dot(forward())<.52&&foes.every(e=>e.pos.distanceTo(v)>1)){pos=v;break}}
 if(!pos)return}
 let variant=(P.sent+P.w-1)%3
 let idx=pool.findIndex(r=>r.id==id&&(id||r.variant==variant)),r=idx<0?worker(variant,id):pool.splice(idx,1)[0]
 r.phase=(P.sent*.387+P.w*.179)%1;r.stride=(1.3+variant*.083)*r.scale;r.last=pos.clone();r.p.rotation.set(0,0,0)
 r.drive=0;r.run=0;r.id=id;r.shadow??=shadow();r.p.visible=r.shadow.visible=true
 let hp=Math.round(types[id][1]*[.74,1,1.35][opt.diff]*(1+.045*(P.w-1)))
 foes.push({id,pos,r,hp,max:hp,ready:time+1,age:0,flinch:0,stuck:0})
 P.sent++;P.queue--;P.spawn=time+(P.w==1?[.16,2.8,.16,3,0][i]:.45)}
function hurt(n,cause,v){
 if(P.hp<=0)return
 P.hp=Math.max(0,P.hp-n*[.62,1,1.48][opt.diff]);P.last=time;P.red=1;P.cause=cause;P.source=v.clone()
 if(P.action?.type=='Kit')P.action=null
 playLayer('hit',.74,.81);playLayer('breath',.35,.67,.055)}
function kill(e){
 if(e.dead)return;e.dead=true;let reward=types[e.id][4];P.chain=time-P.lastKill<.27?P.chain+1:1;P.lastKill=time;P.income+=reward;P.cash+=reward;P.kills++;P.hit=.28;P.reward=reward;P.damage=0
 const push=e.force||e.pos.clone().sub(P.pos).setY(0).normalize().multiplyScalar(1.6)
 e.r.p.position.copy(e.pos)
 fx.push({r:e.r,age:0,life:Infinity,sign:rand()<.5?-1:1,impact:push})
 if(e.id==3)blast(e.pos.clone(),true)}
function blast(v,bloat=false){
 boomSound(v)
 detonate(v)
 function factor(p){return Math.max(0,1-p.distanceTo(v)/6.5)*[.65,1.15,1.45].filter(h=>clear(v,up(p,h))).length/3}
 let f=factor(P.pos);if(f)hurt((bloat?37:50)*f,bloat?'Bloat':'Frag',v)
 if(!bloat)for(let e of foes)if(!e.dead){
 let a=factor(e.pos);e.hp-=330*a;if(a)e.force=e.pos.clone().sub(v).setY(0).normalize().multiplyScalar(6*a);move(e.pos,e.pos.clone().sub(v).setY(0).normalize().multiplyScalar(a*.45),.37)
 if(e.hp<=0)kill(e);else e.force=null}}
function projectile(pos,vel,acid){
 let o=group(scene,...pos.toArray())
 oval(o,acid?mint:olive,0,0,0,.12,.144,.12)
 if(!acid){
  for(let y of [-.033,-.01,.013,.036])tube(o,dark,0,y,0,.125,.006,.125)
  tube(o,steel,0,.071,0,.066,.035,.066);box(o,steel,.043,.042,0,.018,.103,.03).rotation.z=.32
 }
 shots.push({o,vel,acid,life:acid?3:2})}
function projectiles(dt){
 for(let s of shots){
 let v=s.o.position,u=s.vel;s.life-=dt;s.o.rotateX(dt*u.length());s.o.rotateZ(dt*4)
 if(!s.acid)u.y-=10*dt
 let b=v.clone().addScaledVector(u,dt)
 if(trace(v,b,.05)<v.distanceTo(b)-.0001||b.y<.08){
 if(s.acid)s.life=0
 else{if(b.y<.08){u.y=Math.abs(u.y)*.41;u.x*=.74;u.z*=.74}else u.multiplyScalar(-.48);if(u.length()>2)playLayer('clack',.33,.69,0,v)}}
 else v.copy(b)
 if(s.acid&&s.life>0&&v.distanceTo(up(P.pos,P.crouch?.6:1))<.68){hurt(13,'Spitter',v);s.life=0}
 if(s.life<=0){scene.remove(s.o);if(!s.acid)blast(v)}}
 shots=shots.filter(s=>s.life>0)}
function ai(e,dt){
 if(e.dead)return
 let {id,pos,r}=e,[name,hp,speed,hit]=types[id],d=P.pos.distanceTo(pos),dir=P.pos.clone().sub(pos).setY(0).normalize(),reach=id==9?2.7:id==3?2.25:1.62,see=d<22&&clear(up(pos,1),up(P.pos,.94))
 e.age+=dt;e.flinch=Math.max(0,e.flinch-dt)
 if(e.growl===undefined)e.growl=.33+rand()*2.7
 if(e.age>e.growl&&d<12){playLayer('infected',.41,.66+rand()*.44,0,pos);e.growl=e.age+2.7+rand()*4}
 if(e.attack){
 if(time>=e.attack){
 e.contact=time;e.attack=0;e.ready=time+(id==4?2.4:1.18)
 if(id==4){projectile(up(pos,1.36),e.lock.clone().multiplyScalar(12),true);playLayer('breath',.78,1.3,0,pos)}
 else if(id==7&&d>reach){e.dash=time+.34}
 else if(d<=reach&&see&&dir.dot(e.lock)>.32){
 if(id==3)kill(e)
 else{hurt(hit,name,pos);if(id==8)e.hp=Math.min(e.max,e.hp+45)
 if(id==9)P.vel.addScaledVector(dir,11)}}}}
 else if(time>e.ready&&see&&(d<reach-.2||id==4||id==7&&d<7)){
 e.duration=id==9?.88:id==1?.34:.56;e.lead=rand()>.5?1:-1;e.attack=time+e.duration;e.lock=id==4?up(P.pos,.98).sub(up(pos,1.36)).normalize():dir
 playLayer('infected',.75,id===9?.58:id===1?1.19:.92,0,pos,.48);if(opt.captions&&id>=3)message(name+'  /  Dodge',.6)}
 else if(d>1||!see){
 let to=path(pos).clone().sub(pos).setY(0).normalize(),before=pos.clone()
 for(let other of foes)if(e!=other&&pos.distanceTo(other.pos)<.83)to.addScaledVector(pos.clone().sub(other.pos).normalize(),.66)
 if(foes.some(a=>a.id==6&&a!==e&&a.pos.distanceTo(pos)<7))speed*=1.4
 const footfall=2*pi*r.phase
 speed*=1-.084*Math.cos(2*footfall)+.088*Math.sin(footfall+r.variant)
 if(!see||d>3.5)to.applyAxisAngle(V(0,1,0),.068*Math.sin(e.age*2.8+r.variant))
 if(e.dash>time){speed=15;to=e.lock.clone()}
 move(pos,to.normalize().multiplyScalar(speed*dt*(e.flinch?.45:1)),.37,1.71)
 e.stuck=before.distanceTo(pos)<dt*.13?e.stuck+dt:0
 if(e.stuck>4&&!see){let n=[...nav.values()].find(n=>n.distanceTo(P.pos)>11&&n.clone().sub(P.pos).normalize().dot(forward())<0&&n.distanceTo(P.pos)<18);if(n)pos.copy(n);e.stuck=0}}
 pos.y=Math.max(floorAt(pos,.37,.22),pos.y-6*dt)
 const travel=pos.clone().sub(r.last).setY(0),facing=travel.lengthSq()>.0000001&&d>2.3?travel.normalize().lerp(dir,see?.37:.08):dir
 const targetYaw=Math.atan2(-facing.x,-facing.z),delta=targetYaw-r.p.rotation.y
 r.p.position.copy(pos);r.p.rotation.set(0,e.age<=dt?targetYaw:r.p.rotation.y+Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*(id===1?17:9))),0)
 walkWorker(e,dt);setInfectedPose(e)}
function equip(i){
 if(!P.inv[i]?.own||P.slot==i||P.vault)return
 P.prev=P.slot;P.slot=i;P.spin=0;action('Draw',.23);playLayer('cloth',.23);playLayer('latch',.18,.95,.13)}
function action(type,duration){P.action={type,duration,end:time+duration}}
function reload(){
 let g=P.inv[P.slot],s=stats(g)
 if(!P.action&&g.mag<s.mag&&g.res&&!P.vault){action('Reload',s.reload);playLayer('latch',.36);playLayer('cloth',.28,.87,.09)}}
function actions(dt){
 let g=P.inv[P.slot],s=stats(g),a=P.action
 P.ads=clamp(P.ads+(aim&&!a?1:-1)*dt*1000/s.aim,0,1)
 P.impulse+=(-470*P.recoil-33*P.impulse)*dt
 P.recoil+=P.impulse*dt;P.twist*=Math.exp(-dt*13)
 // Only the rotary weapon stores angular momentum. Coast during reload.
 const powered=g.i===4&&fire&&g.mag>0&&!a&&!P.vault&&qtime==null
 const previous=P.spin
 P.spin=g.i===4?clamp(previous+(powered?dt/s.spin:-dt/.56),0,1):0
 P.barrelAngle=(P.barrelAngle+(previous+P.spin)*.5*dt*15)%(2*pi)
 P.kick*=Math.exp(-dt*16);P.hit-=dt;P.red=Math.max(0,P.red-dt*2)
 if(a){
 if(a.type==='Reload'&&!a.released&&time>=a.end-.69*a.duration){a.released=true;playLayer('clack',.32,1.22)}
 if(a.type=='Reload'&&!a.seated&&time>=a.end-a.duration*.23){
 let transfer=Math.min(s.mag-g.mag,g.res);g.mag+=transfer;g.res-=transfer;a.seated=true;playLayer('clack',.45,.89);playLayer('latch',.3,1.13,.094)}
 if(time>=a.end){
 if(a.type=='Kit'){P.kits--;P.hp=Math.min(100,P.hp+60)}
 P.action=null}
 return}
 if(P.vault||qtime!=null)return
 if(powered&&P.spin<1)return
 if(fire&&time>=P.next){
 if(g.mag){shoot(g,s);P.next=Math.max(time-dt,P.next)+guns[g.i][6]/1000;if([5,6].includes(g.i))fire=false}
 else{playLayer('latch',.23,1.41);fire=false;reload()}}}
function shoot(g,s){
 let i=g.i,[name,w,c,m,r,damage,ms,reload,aimMs,n]=guns[i]
 P.recentShot=time;P.impulse+=[8,5,18,9,3,10,15,12][i]*s.kick
 P.twist+=.028*(rand()-.35)*s.kick
 g.mag--;P.kick=Math.min(1.4,P.kick+[.48,.36,1,.63,.27,.65,.86,.78][i]*s.kick)
 muzzleSound(i,g.fit.includes(SUPPRESSOR))
 let dir=cam.getWorldDirection(V()),eye=cam.position.clone(),start=up(P.pos,P.crouch?1.01:1.42).addScaledVector(right(),.16),tip=gun?gun.tip.getWorldPosition(V()):start
 if(tip.distanceTo(start)>1.5)tip=start
 if(gun){
  casing(i)
  if(tip.distanceTo(start)<1.45){
   puff(tip,dir.clone().multiplyScalar(1.65).setY(.56),.134,.47,0,.26)
   if(opt.flash&&!g.fit.includes(SUPPRESSOR))for(let k=0;k<4;k++)gritParticle(tip,dir.clone().multiplyScalar(4+rand()*8).add(V(rand()-.5,rand()-.5,rand()-.5)),.07,true)
  }
 }
 let totals=new Map()
 function hit(a,b){
 let d=trace(a,b),target,region,unit=b.clone().sub(a).normalize()
 if(unit.y<0)d=Math.min(d,-a.y/unit.y)
 for(let e of foes)if(!e.dead){
 let h=e.r.scale
 for(let [y,radius,mult] of [[1.59,.236,2.35],[1.24,e.id==3?.46:.345,e.id==5?.45:1],[.79,.291,.8],[.35,.255,.8]]){
 let offset=up(e.pos,y*h).sub(a);if(y>1.5)offset.addScaledVector(forward().applyAxisAngle(V(0,1,0),e.r.p.rotation.y-P.yaw),.29*h);let t=offset.dot(unit),q=(radius*h)**2-offset.lengthSq()+t*t
 if(q>=0&&t>0&&t-Math.sqrt(q)<d){d=Math.max(0,t-Math.sqrt(q));target=e;region=mult}}}
 return {point:a.clone().addScaledVector(unit,d),target,region}}
 for(let j=0;j<n;j++){
 let spread=(n>1?.065:i==1?.015:.007)*s.spread*(P.ads?.31:g.fit.includes(LASER)?.7:1)*(1+P.vel.length()*.13)
 let v=dir.clone().add(V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(spread*2))
 let first=hit(eye,eye.clone().addScaledVector(v,98)),end=first.point.clone().addScaledVector(v,.028)
 let h=hit(start,end)
 if(clear(start,tip))h=hit(tip,end);else h=hit(start,tip)
 let e=h.target
 if(e)bleed(h.point,v)
 if(e)totals.set(e,(totals.get(e)||0)+damage*h.region)
 if(h.point.distanceTo(eye)<77){
  const impact=h.point.clone().addScaledVector(v,-.04)
  for(let k=0;k<4;k++)gritParticle(impact,V(rand()-.5,rand(),rand()-.5).multiplyScalar(3+rand()*4),.16+rand()*.19,!e,.008)
  if(j===0&&!e)puff(impact,V(0,.7,0),.25,.58,0,.42)
 }}
 for(let [e,d] of totals){playLayer('hit',.45,1.2,0,e.pos);e.hp-=d;e.flinch=.13;P.hit=.14;P.reward=0;if(e.hp<=0)kill(e);P.damage=Math.round(d)}}
function step(dt){
 if(mode==='shop'&&P.frozenSupply)return
 // Ease down into the last impact, then bring simulation back to normal.
 if(P.outro!=null)dt*=1-.64*smooth01(P.outro/.09)*(1-smooth01((P.outro-.36)/.52))
 time+=dt
 if(P.end)countdown()
 if(mode=='shop'){if(P.action)actions(dt);if(time>=P.end){begin();state('combat')}return}
 movement(dt);followMotion(dt);shellStep(dt);simulateDebris(dt);stains(dt);spawn();actions(dt);projectiles(dt)
 for(let e of foes)ai(e,dt)
 foes=foes.filter(e=>!e.dead)
 for(let f of fx){
 if(f.r){if(!f.settled){f.age+=dt;collapse(f,dt)}}
 else{f.life-=dt;f.vel.y-=10*dt;f.o.position.addScaledVector(f.vel,dt);if(f.life<=0)scene.remove(f.o)}}
 fx=fx.filter(f=>f.life>0)
 if(P.hp<=0){finish();return}
 P.heal=time-P.last>=4&&P.hp<100&&!foes.some(e=>e.pos.distanceTo(P.pos)<15&&[.75,1.27].some(y=>clear(up(e.pos,1.25),up(P.pos,y))))
 if(P.heal)P.hp=Math.min(100,P.hp+dt*12)
 if(mode=='combat'&&!P.queue&&!foes.length)waveFinish(dt)
 if(mode=='break'){P.skip=held.Enter?P.skip+dt:0;if(time>=P.end||P.skip>=1)begin()}}
const flash=add(scene,new T.PointLight(0xff8b32,0,3))
function pose(){
 structures.visible=!(mode=='shop'||mode=='loadout'||mode=='settings'||mode=='lobby');gunLight.visible=live();dust.rotation.y=clock*.03;let home=mode=='lobby'||mode=='loadout'||mode=='settings',inspect=mode=='loadout'||mode=='shop'
 // Preserve subpixel strands on high-density displays, with a budget for the preview.
 const density=touchPlay?Math.min(1.5,devicePixelRatio,Math.sqrt(1050000/(innerWidth*innerHeight))):home||inspect?Math.max(1,Math.min(devicePixelRatio,2,Math.sqrt(4100000/(innerWidth*innerHeight)))):1
 if(renderer.getPixelRatio()!==density)renderer.setPixelRatio(density)
 bench.visible=inspect;hangar.visible=home&&!inspect;yard.visible=!home&&!inspect
 let p=player.p,b=player.body
 hands.visible=false;flare.visible=false;flash.intensity=0;p.visible=!inspect;player.shadow.visible=!inspect
 if(inspection)inspection.visible=false
 if(gun)gun.visible=false

 for(let e of foes)e.r.p.visible=e.r.shadow.visible=!inspect
 cam.rotation.order='YXZ';cam.fov=39
 if(inspect){
 inspection=gunMesh(selected,benchFit(),'display')
 scene.add(inspection);inspection.visible=true;inspection.scale.setScalar(1);inspection.position.set(0,1.38,3);inspection.rotation.set(tilt+.09+.018*Math.sin(clock*.9),pi/2+orbit-.46+.067*Math.sin(clock*.6),-.045);// Pivot the long props around their visual centre, not the trigger.
 const rotary=selected===4,marksman=selected===6,extension=inspection.extension||0
 if(rotary||marksman||extension||selected===5){
  const span=(rotary?.94:marksman?1.23:[.99,.70,1.13,1.09,0,.27,0,1.03][selected])+extension
  const scale=Math.min(selected===5?1.85:1,Math.max(.82,.505*cam.aspect)/span)
  inspection.scale.setScalar(scale)
  inspection.position.set(.008,rotary?1.40:1.35,3)
  inspection.translateZ(([.155,.08,.224,.20,.348,.067,.272,.17][selected]+extension/2)*scale)
 }else inspection.translateZ([.155,.08,.24,.21,0,.082,0,.16][selected])
 if(mode==='shop'){
  const compact=touchPlay&&overlay.height<440
  const factor=compact?(selected===5?.78:.9):1
  inspection.scale.multiplyScalar(factor)
  inspection.position.sub(V(0,1.35,3)).multiplyScalar(factor).add(V(0,compact?1.465:1.406,3))
 }
 cam.position.set(0,1.49,5.12);cam.lookAt(0,1.235,3);cam.fov=Math.max(34,65/cam.aspect)
 }else{
 let g=home?{i:0,fit:[]}:P.inv[P.slot]
 gun=gunMesh(g.i,g.fit);gun.visible=true
 let walk=home?0:Math.sin(P.walk)*Math.min(.62,P.vel.length()*.12),breath=Math.sin(clock*1.92)
 p.position.copy(home?V():P.pos);if(!home)p.position.y=P.eyeY;p.rotation.set(0,home?pi+orbit:P.yaw,0)
 pricePose(home,walk,breath)
 if(home){
 cam.fov=32;cam.position.set(0,1.462,1.59);cam.lookAt(0,1.392,0);key.position.x=-1.26+.13*Math.sin(clock*.45)
 if(reviewPrice){
  let shift=0
  cam.fov=portraitZoom?20:27
  cam.position.set(shift,portraitZoom?1.612:1.04,portraitZoom?1.37:4.45)
  cam.lookAt(shift,portraitZoom?1.606:.92,0)
 }
 }else if(mode=='defeat'){
 cam.position.copy(up(P.pos,4.8)).addScaledVector(forward(),-3);cam.lookAt(P.pos)
 }else{
 let a=P.action,anim=a?Math.sin(pi*clamp((a.end-time)/a.duration,0,1)):0,kick=P.kick*(opt.shake?1:0)
 let eye=up(P.pos,P.eyeY-P.pos.y+1.609-P.stance*.45+walk*.023)
 cam.rotation.set(P.pitch+kick*.022+P.recoil*.013*(opt.shake?1:0),P.yaw+P.twist*.22,P.twist*.33)
 let dst=eye.clone().addScaledVector(cam.getWorldDirection(V()),-2.7).addScaledVector(right(),.65);dst.y+=.31
 P.arm=Math.min(P.arm+.07,trace(eye,dst,.12)/eye.distanceTo(dst))
 cam.position.copy(eye).lerp(dst,P.view*P.arm)
 p.visible=P.view*P.arm>.32;hands.visible=!p.visible
 if(hands.visible){
 const load=a?.type==='Reload',progress=a?clamp(1-(a.end-time)/a.duration,0,1):0
 const ease=v=>v*v*(3-2*v),ramp=(a,b)=>ease(clamp((progress-a)/(b-a),0,1))
 const pistol=g.i===5,heavy=[3,4,7].includes(g.i)
 const seat=load?ramp(.724,.762)-ramp(.762,.829):0
 const inspectGun=load?ramp(0,.23)-ramp(.8,1):0
 const extract=load?ramp(.16,.43)-ramp(.54,.77):0
 const rack=load?ramp(.75,.815)-ramp(.815,.888):0
 const ads=ease(P.ads),hip=1-ads,kickBack=P.recoil*(1-ads*.31),lower=load?0:anim
 const run=Math.min(1,P.vel.length()/6.5)*hip
 const resting=Math.sin(clock*1.68)*.0027*(1-.68*ads)
 poseGloves(gun,g.i,extract,kickBack,load?ramp(0,.17)-ramp(.78,.99):0)
 hands.position.set((.218+walk*.014*stats(g).sway)*hip-(pistol?.125:.076)*inspectGun,
  -.168+(pistol&&sightFor(g.i,g.fit)==='Iron sights'?.097:.052)*ads+(heavy?.096:.082)*inspectGun+.012*seat-.22*lower+resting+.013*Math.cos(P.walk*2)*run-.012*rack,
  -.35+kickBack*.156-(pistol?.071:.143)*inspectGun-.077*lower+.018*rack)
 hands.rotation.set(.035*hip+kickBack*.24+(pistol?.19:.083)*inspectGun-.045*seat-.44*lower-.11*run,
  .15*hip+(pistol?.21:heavy?.32:.45)*inspectGun+P.twist+.044*walk*run,
  -.058*hip-(heavy?.38:pistol?.79:.57)*inspectGun+.055*seat+.52*lower-.032*walk*run+P.twist)
 hands.position.addScaledVector(P.flex,.014*(1-ads*.85))
 hands.rotation.z-=.04*P.flex.x
 hands.rotation.x+=.012*P.flex.y
 if(gun.mag){gun.mag.position.set(-.042*extract,-(heavy?.216:.153)*extract,(pistol?.087:.045)*extract);gun.mag.rotation.set((pistol?-.075:-.29)*extract,.12*extract,-.135*extract)}
 if(gun.bolt){
  const cycle=clamp((time-P.recentShot)/(pistol?.093:.079),0,1)
  const bolt=cycle<.32?ease(cycle/.32):1-ease((cycle-.32)/.68)
  gun.bolt.position.z=g.i===4||g.i===6?0:(pistol?.037:.045)*bolt+.053*rack
 }
 }
 if(gun.barrel){
  gun.barrel.rotation.z=P.barrelAngle
  gun.tip.position.set(-.061*Math.sin(P.barrelAngle),.061*Math.cos(P.barrelAngle),-.813)
 }
 if(gun.scope)gun.scope.traverse(o=>{if(o.material?.transparent)o.material.opacity=hands.visible?.48-.37*P.ads:.55})
 if(opt.shake&&P.shock>.01){cam.rotation.x+=P.shock*.052*Math.sin(time*66);cam.rotation.z+=P.shock*.037*Math.sin(time*49)}
 cam.fov=opt.fov/(1+P.ads*(stats(g).zoom-1))
 if(opt.flash&&!g.fit.includes(SUPPRESSOR)&&time-P.recentShot<.054){flash.position.copy(gun.tip.getWorldPosition(V()));flash.intensity=P.kick*2;flare.visible=true;flare.position.copy(flash.position)}
 }}
 cam.updateProjectionMatrix()
 trackYard();studio(home,inspect)
 if(home&&!inspect){
  cam.projectionMatrix.elements[8]=reviewPrice?-.35:-.23
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
 }
 cam.updateMatrixWorld();updateLaser();showRemains(!home&&!inspect);sky.position.copy(cam.position);renderDebris()
}
