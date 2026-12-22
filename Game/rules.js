// name, wave, cost, magazine, reserve, damage, interval ms, reload s, aim ms, pellets
const guns=[
 ['Vektor 21',1,0,30,180,30,95,1.6,210,1],
 ['Mako S',3,700,45,225,26,54,1.4,160,1],
 ['Breach 12',2,450,8,64,24,680,2,260,9],
 ['Goliath',5,1450,100,400,54,78,3.1,390,1],
 ['Reactor 6',7,2800,180,720,49,38,3.6,480,1],
 ['Kite 9',1,0,15,120,36,190,1.1,130,1],
 ['Kestrel',4,1050,12,84,172,350,1.9,320,1],
 ['Tempest',6,2050,22,132,28,210,2.5,300,7]]
const types=[['Drifter',85,1.45,13,90],['Rush',63,3.65,11,115],['Skitter',58,2.8,12,130],['Bloat',105,1.75,37,165],['Spitter',100,1.6,13,190],['Bulwark',230,1.4,19,230],['Howler',155,1.8,15,235],['Blink',120,2.25,16,245],['Leech',190,2.55,17,285],['Titan',620,1.28,34,600]]
const parts=[['Red dot',100,'0123567','Sight','1× dot · +10 ms'],['Scout',180,'036','Sight','2.5× · +45 ms'],['Long Eye',250,'6','Sight','4× · +80 ms'],['Anchor',160,'0137','Grip','−15% kick · −5% aimed speed'],['Swift',150,'0152','Grip','−25 ms · +10% sway'],['Extended',220,'05167','Feed','+25% mag · +15% reload'],['Quick',160,'0123567','Feed','−10% mag · −12% reload'],['Stabilizer',290,'34','Housing','−18% spread · −8% fire speed'],['Spin assist',320,'4','Housing','300 ms spin · +250 ms reload']]
const count=(w,d)=>5+(w-1)*[2,5,8][d]
function stock(){return guns.map(([name,w,c,mag,res],i)=>({i,mag,res,own:!c,fit:[],paid:[],variant:false}))}
function stats(g){
 let i=g.i,[name,w,c,mag,res,dmg,ms,reload,aim,n]=guns[i],has=j=>g.fit.includes(j),fast=g.variant&&i%2,steady=g.variant&&!fast
 return {mag:Math.floor(mag*(has(5)?1.25:has(6)?.9:1)),reload:reload*(has(5)?1.15:has(6)?.88:1)+(has(8)?.25:0),aim:aim+(has(HOLO)?15:0)+(has(SUPPRESSOR)?20:0)+(has(0)?10:has(1)?45:has(2)?80:0)-(has(4)?25:0),spin:has(8)?.3:.4,zoom:has(2)?4:has(1)?2.5:1.32,kick:(has(3)?.85:1)*(has(COMP)?.8:1),sway:has(4)?1.1:1,spread:(has(7)?.82:1)*(steady?.75:fast?1.2:1),speed:fast?1.1:steady?.92:1}
}
function change(g,j){
 if(!parts[j][2].includes(g.i))return
 let fit=g.fit.filter(k=>parts[k][3]!=parts[j][3])
 if(!g.fit.includes(j))fit.push(j)
 let cap=stats({...g,fit}).mag,extra=Math.max(0,g.mag-cap)
 if(fit.length>3||extra+g.res>guns[g.i][4])return
 return {fit:fit.sort((a,b)=>a-b),mag:g.mag-extra,res:g.res+extra}
}
// Keep existing item numbers stable for shop purchases.
const HOLO=9,SUPPRESSOR=10,COMP=11,LASER=12
parts.push(['Holographic',140,'012367','Sight','Cyan ring · +15 ms'],
 ['Suppressor',200,'0156','Muzzle','Quiet · no flash · +20 ms'],
 ['Compensator',170,'0123567','Muzzle','−20% recoil'],
 ['Laser',120,'0123567','Rail','−30% hip spread'])
const defaultSights=['Holographic','Red dot','Ghost ring','Chevron','Brackets','Iron sights','Mil cross','Diamond']
function sightFor(i,fit){
 return fit.includes(0)?'Red dot':fit.includes(1)?'Scout':fit.includes(2)?'Long Eye':fit.includes(HOLO)?'Holographic':defaultSights[i]
}
function planned(i){
 const saved=opt.builds?.[i],fit=[]
 if(Array.isArray(saved))for(const j of saved){
  if(Number.isInteger(j)&&parts[j]?.[2].includes(i)&&!fit.some(k=>parts[k][3]===parts[j][3]))fit.push(j)
  if(fit.length===3)break
 }
 return fit.sort((a,b)=>a-b)
}
function configuredStock(){
 return stock().map(g=>{
  g.fit=planned(g.i);g.paid=g.fit.slice()
  g.mag=stats(g).mag
  return g
 })
}
