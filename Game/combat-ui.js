const portraitArt=new Image()
portraitArt.src='Art/Price-keyart.png'
function operatorHUD(c,w,h,u,g){
 const s=Math.min(u,w/940,h/696),life=P.hp/100,low=life<.31
 const orange='#ff6026',ivory='#f9f4e5',mint='#63e4c4',red='#ff4126'
 const elapsed=time-(P.lastKill??-5),pulse=Math.max(0,1-elapsed/.58)
 function label(str,x,y,size,col=ivory,font='Barlow',align='left',maxWidth=1000){
  c.font=size+'px '+font;c.textAlign=align;c.fillStyle=col;c.fillText(str,x,y,maxWidth)
 }
 function shape(points,color){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fillStyle=color;c.fill()
 }
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 c.save();c.translate(w*.024,h*.975);c.scale(s,s)
 const bg=c.createLinearGradient(0,0,302,0)
 bg.addColorStop(0,'#04090ef7');bg.addColorStop(.76,'#061016db');bg.addColorStop(1,'#06101622')
 shape([[5,0],[5,-91],[297,-91],[273,0]],bg)
 c.save()
 shape([[0,-91],[12,-103],[64,-103],[81,-87],[81,-16],[66,0],[0,0]],'#14242b')
 c.clip()
 if(portraitArt.naturalWidth)c.drawImage(portraitArt,183,0,653,830,0,-103,81,103)
 else if(avatar.width)c.drawImage(avatar,0,-103,81,103)
 c.strokeStyle=low?red:ivory;c.lineWidth=2;c.stroke();c.restore()
 box(0,-39,3,39,low?red:orange)
 label('CPT. PRICE',94,-72,15)
 label('$ '+P.cash.toLocaleString('en-US'),266,-72,17,mint,'Barlow','right')
 c.save();c.transform(1,0,-.14,1,0,0)
 label(Math.ceil(P.hp),84,-34,35,low?red:ivory,'Anton')
 label('HP',88+c.measureText(String(Math.ceil(P.hp))).width,-34,16,low?red:ivory)
 c.restore()
 for(let i=0;i<10;i++){
  const x=93+i*17
  shape([[x,-16],[x+5,-27],[x+20,-27],[x+15,-16]],'#525c5e')
  const f=clamp(life*10-i,0,1)
  if(f)shape([[x,-16],[x+5,-27],[x+5+15*f,-27],[x+15*f,-16]],low?red:ivory)
 }
 box(93,-11,169,3,'#525c5e');box(93,-11,169*P.stam/P.maxStam,3,mint)
 if(low){c.globalAlpha=.65+.3*Math.sin(time*6);label('CRITICAL',260,-38,18,red,'Barlow','right');c.globalAlpha=1}
 c.restore()
 c.save();c.translate(w*.976,h*.141);c.scale(s,s)
 shape([[-124,0],[0,0],[0,37],[-135,37]],pulse>.69?'#d94d14eb':'#061016cc')
 box(-3,0,3,37,orange)
 label('KILLS',-116,25,17)
 c.save();c.translate(-12,28);c.scale(1+pulse*.4,1+pulse*.4)
 label(String(P.kills).padStart(2,'0'),0,0,23,ivory,'Anton','right',37);c.restore()
 if(pulse){c.globalAlpha=Math.min(1,pulse*3);label('+'+P.chain,-145-13*(1-pulse),26,23,orange,'Anton','right')}
 c.restore()
 const reload=P.action?.type==='Reload'
 if(!reload&&(P.action||g.mag>Math.ceil(stats(g).mag*.25)))return
 const t=reload?clamp(1-(P.action.end-time)/P.action.duration,0,1):0
 c.save();c.translate(w/2,h*.695);c.scale(s,s)
 const col=reload?orange:g.mag?'#ffad40':red
 shape([[-115,18],[-103,-19],[115,-19],[103,18]],'#050a0deb')
 for(let j=0;j<3;j++){
  const x=-106+7*j
  shape([[x,13],[x+9,-14],[x+13,-14],[x+4,13]],col)
 }
 const title=reload?'RELOADING':g.mag?'LOW AMMO':g.res?'EMPTY':'NO AMMO'
 const prompt=reload?Math.max(0,P.action.end-time).toFixed(1)+' S':touchPlay?(g.res?'RELOAD':'SWAP'):g.res?'['+nameKey('reload')+'] RELOAD':'['+nameKey('wheel')+'] SWAP'
 label(title,-77,7,16,col,'Anton','left',77)
 box(7,-10,1,20,'#ffffff55')
 label(prompt,98,6,15,ivory,'Barlow','right',83)
 c.globalAlpha=reload?1:.66+.32*Math.sin(time*6)
 box(-114,17,216,3,'#273036');box(-114,17,216*(reload?t:1),3,col)
 if(reload){
  c.translate(0,-h*.195/s);c.rotate(-Math.PI*.5)
  c.lineWidth=3;c.beginPath();c.arc(0,0,27,0,Math.PI*2);c.strokeStyle='#08121cb5';c.stroke()
  c.beginPath();c.arc(0,0,27,0,Math.PI*2*t);c.strokeStyle=orange;c.stroke()
 }
 c.restore()
}
