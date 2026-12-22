const T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI,rand=Math.random,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const renderer=new T.WebGLRenderer({canvas:world,antialias:!touchPlay}),scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.025,240)
scene.add(cam)
function resize(){const w=sideways()?innerHeight:innerWidth,h=sideways()?innerWidth:innerHeight
 renderer.setSize(w,h,false);overlay.width=w;overlay.height=h;cam.aspect=w/h;cam.updateProjectionMatrix()}
onresize=resize;resize()
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,12,9),cyl=new T.CylinderGeometry(.5,.5,1,12),mats={}
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,...a){return add(p,new T.Group(),...a)}
function mesh(p,geo,c,x,y,z,w,h,d){
 let m=c.isMaterial?c:mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.72,flatShading:true})
 let o=add(p,new T.Mesh(geo,m),x,y,z);o.scale.set(w,h,d);return o}
const box=(p,...a)=>mesh(p,cube,...a),oval=(p,...a)=>mesh(p,ball,...a),tube=(p,...a)=>mesh(p,cyl,...a),lit=color=>new T.MeshBasicMaterial({color})
const dark=0x151d24,steel=0x465159,tan=0x977654,navy=0x253349,olive=0x55543a,rust=0xaa4024,orange=0xff631c,mint=lit(0x52ffce),light=lit(0xffebba),amber=lit(0xff660e)
function beam(p,c,a,b,r){let v=b.clone().sub(a),o=tube(p,c,...a.clone().lerp(b,.5).toArray(),r,v.length(),r);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function label(p,txt,x,y,z,w,h,rot=0,color='#efe8ce'){
 let a=document.createElement('canvas');a.width=512;a.height=128;let ctx=a.getContext('2d');ctx.fillStyle=color;ctx.font='1000 104px Arial';ctx.textAlign='center';ctx.fillText(txt,256,103,500)
 let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 let o=add(p,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})),x,y,z);o.rotation.y=rot;return o}
// Static hardware is batched by material and primitive.
function batch(p){
 let sets={};p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert()
 p.traverse(o=>{if(o.isMesh&&o.visible&&[cube,cyl,ball].includes(o.geometry))(sets[o.geometry.id+'-'+o.material.id]??=[]).push(o)})
 for(let a of Object.values(sets)){if(a.length<2)continue
 let b=new T.InstancedMesh(a[0].geometry,a[0].material,a.length)
 a.forEach((o,i)=>{b.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));o.removeFromParent()});p.add(b)}
}
scene.fog=new T.FogExp2(0x9aa8ae,.012)
const sky=add(scene,new T.Mesh(new T.SphereGeometry(165,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;void main(){
 vec3 d=normalize(v);float a=distance(d,normalize(vec3(-.34,.15,-1.)));
 vec3 c=mix(vec3(1.,.49,.31),vec3(.075,.25,.35),smoothstep(.0,.52,d.y));
 c+=vec3(.95,.66,.23)*exp(-7.*a)+vec3(1.,.95,.75)*(1.-smoothstep(.047,.05,a));
 gl_FragColor=vec4(c,1.);}`})))
const ambient=add(scene,new T.HemisphereLight(0xafdaf5,0xb28e7a,1.15)),sun=add(scene,new T.DirectionalLight(0xffce97,4.2),-12,14,-16),rim=add(scene,new T.DirectionalLight(0x91bcd2,.66),7,5,1)
const hangar=group(scene),yard=group(scene),far=group(scene),blocks=[],stairs=[]
function wall(x,z,w,d,h,c=steel,y=0){
 let b=box(yard,c,x,y+h/2,z,w,h,d)
 blocks.push({x,z,w,d,y,top:y+h,bounds:new T.Box3(V(x-w/2,y,z-d/2),V(x+w/2,y+h,z+d/2))});return b}
function floor(p,size,color){
 box(p,color,0,-.11,0,size,.22,size)
 for(let i=-size/2;i<size/2;i+=4){
 box(p,dark,i,.002,0,.017,.002,size);box(p,dark,0,.002,i,size,.002,.017)}
 for(let i=0;i<950;i++)box(p,i%2?0x485054:0x383e41,(rand()-.5)*size,.004,(rand()-.5)*size,rand()*1.7,.003,.01+rand()*.09)
}
function crane(x,z,s){
 let p=group(far,x,0,z);p.scale.set(s,s,s)
 for(let j of [-1,1]){
 beam(p,rust,V(j*4,0,0),V(j,16,0),.8);beam(p,dark,V(j*12,16,0),V(0,22,0),.09)}
 box(p,rust,2,15,0,34,1,1);box(p,rust,0,18,0,1,8,1);box(p,tan,2,13.5,0,3,2,2)
 for(let i=-14;i<19;i++)box(p,rust,i,16,0,.13,1.8,.15).rotation.z=i%2?.7:-.7
 box(p,rust,2,16.7,0,34,.18,.25)
 for(let i of [10,11])box(p,dark,i,12,0,.06,6,.06)
 box(p,dark,10.5,9,0,2,.6,.7);oval(p,amber,0,22,0,.5,.5,.5)
}
for(let i=0;i<54;i++){let a=i*2.4,h=4+rand()*9;box(far,steel,81*Math.sin(a),h/2-6,55*Math.cos(a),7,h,8)}
crane(-11,-30,.81);crane(-34,-43,1.2);crane(20,-30,1.27);crane(-74,-18,1);crane(74,16,1);batch(far)
function cargo(p,x,z,turn,c){
 let a=group(p,x,0,z);a.rotation.y=turn*pi/2
 box(a,c,0,1.5,0,9,3,3)
 for(let j of [-1,1]){
 for(let i=-4.25;i<4.4;i+=.32)box(a,c,i,1.5,j*1.52,.13,2.84,.085)
 for(let y of [.09,2.91])box(a,dark,0,y,j*1.55,9,.13,.08)
 for(let i of [-1.24,-.26,.26,1.24])box(a,steel,j*4.53,1.5,i,.08,2.9,.07)
 for(let i of [-.75,.75])box(a,tan,j*4.56,1,i,.06,.07,1.3)
 label(a,'BW  09',0,2,j*1.58,4,1,j<0?pi:0)}
}
floor(yard,144,0x53575a)
for(let [i,[x,z,t]] of [[-24,-18,0],[-8,-21,0],[9,-19,1],[23,-21,0],[-29,-6,1],[-8,-8,1],[6,1,1],[30,5,1],[6,10.2,1],[-30,15,1],[13,15,0],[-22,21,1],[23,21,0]].entries()){
 cargo(yard,x,z,t,[0xba4021,0x216270,0x984334][i%3]);wall(x,z,t?3.12:9.12,t?9.12:3.12,3).visible=false}
for(let [x,z] of [[-19,-12],[-14,-13],[-2,-19],[14,-14],[-4,-7],[10,-7],[-21,0],[3.89,15.7],[-3.86,17.8],[-25,14],[24,13],[-17,20],[8,21],[15,24],[1,26]]){
 wall(x,z,2,1.35,1.04,tan)
 for(let j of [-1,1]){box(yard,dark,x+j*.73,.53,z,.1,1.08,1.4);box(yard,olive,x,.54,z+j*.68,2,.12,.04)}}
for(let j of [-1,1]){
 wall(68*j,0,.4,60,4);wall(0,30*j,136,.4,4)
 for(let i=-30;i<=30;i+=5){box(yard,dark,i,2.25,29.7*j,.28,4.5,.28);box(yard,dark,67.7*j,2.25,i,.28,4.5,.28)}
 for(let z=-29;z<30;z+=3)box(yard,0xeaae42,j*1.66,.012,z,.17,.01,3)
 for(let x of [j*12,j*29]){tube(yard,dark,x,5,-26,.26,10,.26);for(let i=-1;i<=1;i++)box(yard,light,x+i*.55,10,-26,.46,.55,.33)}
}
box(yard,dark,0,8,-29,21,3.8,1);label(yard,'GATE   09',0,8,-28.46,9.42,2.76)
for(let [x,z,k,name] of [[-11.5,5,1,'A1   CUSTOMS'],[21,-4,-1,'B2   DISPATCH']]){
 wall(x,z,11,12,.24,steel,3.08)
 for(let j of [-1,1]){
 wall(x+j*5.4,z,.2,12,3.08)
 for(let a of [-1,1])wall(x+a*3.55,z+j*5.9,3.9,.2,3.08,0x857969)
 box(yard,orange,x,3,z+j*6,11,.18,.1)}
 wall(x+k*2,z,.25,5,3.08)
 wall(x,z-4.6,10,.4,2.7,0x304552,3.32);if(k<0)label(yard,name,x,4.7,z-4.38,9,1.8)
 let sx=x+k*(k==1?5.06:3);stairs.push({x:sx,z:z+6})
 for(let i=0;i<18;i++)wall(sx,z+6+(i+.5)*.4,3.6,.4,3.32*(18-i)/18,i%2?steel:0x62686b)
}
for(let j of [-1,1]){wall(4+j*1.55,21,.12,2.2,2.65,dark);box(yard,mint,4+j*1.55,2.6,21,.16,.15,2.4)}
wall(4,21,3.3,2.4,.18,0x25695a,2.65);wall(4,21,1.85,.75,1.05,dark)
for(let y of [1.38,3.34])for(let a of [0,1])box(yard,mint,4,y,21,a?.28:1,a?1:.28,.28)
batch(yard)
floor(hangar,32,0x25343c)
for(let j of [-1,1]){
 box(hangar,0x192b34,j*7,4,0,.3,9,26)
 for(let z=-10;z<8;z+=3){
 box(hangar,steel,j*6.75,4,z,.4,9,.4);box(hangar,light,j*6.5,4,z,.11,.12,2.5)
 box(hangar,dark,0,6,z,14,.35,.35)}
 for(let i=0;i<18;i++)box(hangar,0xd59336,j*2,.015,4-i*.8,.18,.012,.5)
 cargo(hangar,j*5,-4,1,j<0?rust:0x225768)
}
box(hangar,dark,0,7,0,15,1,22);box(hangar,dark,0,3,6,15,7,1)
for(let i=-7;i<=7;i++){box(hangar,steel,i,5.6,-9,.06,2,.15);box(hangar,dark,i,5.5,-9,.12,2.8,.2).rotation.z=i%2?.48:-.48}
for(let y of [4.4,6.4])box(hangar,dark,0,y,-9,15,.18,.2)
for(let i=0;i<90;i++)box(hangar,i%3?0x8d5540:0xda7346,-2+rand()*2,.01,-rand()*9,rand()*.85,.005,.034)
batch(hangar)
const key=add(hangar,new T.PointLight(0xffc390,6.2,7),-1.7,2.35,1.4)
// Local forward is -Z. Sculpt elliptical cross sections from chin to crown.
function weapon(i,fit=[]){return fitAccessories(propWeapon(i,fit),i,fit)}
const player={p:group(scene)},hands=group(cam),weaponCache=new Map()
function gunMesh(i,fit=[],view='main'){
 let k=view+i+':'+fit.join('-')
 let model=weaponCache.get(k)
 if(model)weaponCache.delete(k)
 else model=weapon(i,fit)
 weaponCache.set(k,model)
 // The bench can preview hundreds of combinations. Drop old scene references.
 if(weaponCache.size>48){
  for(const [id,old] of weaponCache){
   if(old===gun||old===inspection)continue
   old.removeFromParent();weaponCache.delete(id);break
  }
 }
 return model}
function shadow(){return new T.Group()}
player.shadow=shadow()
// Dusk haze, painted clouds and layered port skyline.
sky.material.fragmentShader=`varying vec3 v;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.31,289.43)))*45891.41);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
vec3 d=normalize(v);float a=distance(d,normalize(vec3(-.48,.31,-1.)));
vec2 uv=d.xz/(max(0.,d.y)+.13)*2.;
float clouds=noise(uv)*.40+noise(uv*2.2)*.23+noise(uv*5.)*.13+noise(uv*11.)*.1+noise(uv*25.)*.066+noise(uv*61.)*.043+noise(uv*135.)*.031;
vec3 c=mix(vec3(.97,.78,.65),vec3(.035,.23,.29),smoothstep(-.06,.35,d.y));
c=mix(c,vec3(.96,.73,.61),smoothstep(.504,.65,clouds)*.91);
c+=vec3(1.,.52,.17)*exp(-5.5*a)+vec3(1.,.98,.8)*(1.-smoothstep(.038,.04,a));
gl_FragColor=vec4(c,1.);}`
const port=group(scene)
box(port,0x3b4c53,0,-.42,0,158,.4,158)
for(let i=0;i<42;i++){
 let x=rand()*85-42,z=-32-rand()*14,h=1+rand()*5
 box(port,i%2?0x405567:dark,x,h/2,z,4,h,4)
 for(let j=0;j<4;j++)if(rand()<.7)box(port,light,x+j*.74-1.2,h-.51,z+2.05,.45,.21,.04)
 if(i%5==0){tube(port,dark,x,h+2,z,.22,6,.22);box(port,rust,x,h+4,z,.24,.6,.24)}}
for(let j of [-1,1]){
 for(let i=0;i<5;i++){
 let x=j*(8+i*6)
 beam(port,dark,V(x,4,-29),V(x,6,-29),.1)
 for(let y of [4.4,5.3,5.8])box(port,dark,x, y,-29,6,.046,.05)}
 for(let i=0;i<9;i++){
 let x=j*(1.2+i*.48)
 box(port,0xf8b343,x,.018,-18,.23,.01,1.53).rotation.y=-j*.5}
 for(let i=0;i<11;i++){
 let x=j*(3.1+rand()*26),z=rand()*55-27
 for(let k=0;k<9;k++){let blade=box(port,k%2?0x697238:0x525728,x+rand()*.41,.17,z+rand()*.34,.034,rand()*.61,.04);blade.rotation.z=rand()-.5}}}
batch(port)
const truss=group(hangar)
for(let j of [-1,1]){
 for(let z of [-8.8,-4,1]){
 box(truss,0x172b35,j*3.34,2.6,z,.21,5.2,.22)
 box(truss,steel,j*3.34,1,z,.34,2,.36)
 for(let i=0;i<6;i++)box(truss,i%2?0xd37c23:dark,j*3.34,.25+i*.2,z+.195,.36,.14,.025).rotation.z=.31
 box(truss,0x26343c,0,3.5,z,7,.23,.26)
 box(truss,light,j*2,3.36,z,1.41,.045,.1)
 beam(truss,dark,V(j*3.3,1.56,z),V(j*1.79,3.52,z),.14)}
 for(let i=0;i<4;i++){
 let x=j*(2.5+rand()),z=-1.7-i*1.22
 box(truss,olive,x,.4,z,1.07,.8,.99)
 for(let a of [-1,1])box(truss,dark,x+a*.38,.41,z,.06,.845,1.01)}
}
for(let i=0;i<4;i++){
 let prev
 for(let k=-16;k<=16;k++){
 let v=V(k*.22,2.31+i*.22+k*k*.004,-7+i*.31)
 if(prev)beam(truss,dark,prev,v,.022);prev=v}}
for(let i=0;i<4;i++){let x=-2.6+i*1.64;box(truss,dark,x,1,-13,.11,2,.13);box(truss,amber,x,2,-13,.11,.09,.11)}
for(let y of [.81,1.23])box(truss,steel,0,y,-13,9,.056,.061)
batch(truss)
let dustGeo=new T.BufferGeometry()
dustGeo.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1400},()=>rand()*9-4.5).slice(0,1398),3))
let dust=add(hangar,new T.Points(dustGeo,new T.PointsMaterial({size:.008,color:0xffc384,transparent:true,opacity:.59})),0,2,-3)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.setScalar(touchPlay?768:2048)
Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:.2,far:132});sun.shadow.camera.updateProjectionMatrix()
sun.position.multiplyScalar(3.5);sun.shadow.bias=-.00024;sun.shadow.normalBias=.026
for(let p of [yard,hangar,player.p])p.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=o.visible&&o.scale.x<60}})
const warm=add(hangar,new T.DirectionalLight(0xff833d,2.25),-4,2,-2)
const cool=add(hangar,new T.PointLight(0x64c9ff,4,4),1.3,2,-1)
// Tileable multiscale grit. World coordinates keep the grain size consistent on scaled meshes.
let grit=new Uint8Array(512*512*4)
for(let i=0;i<grit.length;i+=4){grit[i]=rand()*255;grit[i+1]=rand()*255;grit[i+2]=rand()*255;grit[i+3]=255}
let grain=new T.DataTexture(grit,512,512);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true
function weather(mat,isFloor=false){
 mat.onBeforeCompile=s=>{
 s.uniforms.grain={value:grain}
 s.vertexShader='varying vec3 xyz;\n'+s.vertexShader.replace('#include <project_vertex>',`
 vec4 pt=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 pt=instanceMatrix*pt;
 #endif
 xyz=(modelMatrix*pt).xyz;
 #include <project_vertex>`)
 s.fragmentShader='uniform sampler2D grain; varying vec3 xyz;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 uvw=xyz.xz+xyz.y*vec2(.52,1.);
 float fine=texture2D(grain,uvw*.54).r;
 float grit=texture2D(grain,uvw*.072).g;
 float tone=texture2D(grain,uvw*.0024).b;
 diffuseColor.rgb*=.59+fine*.33+grit*.24+tone*.24;
 ${isFloor?`float wet=smoothstep(.48,.65,tone*.65+grit*.17+.18*texture2D(grain,uvw*.012).r);
 diffuseColor.rgb*=1.-.66*wet;
 vec3 ref=reflect(normalize(xyz-cameraPosition),vec3(0,1,0));
 float sheen=pow(max(0.,dot(ref,normalize(vec3(-.29,.2,-1.)))),18.);
 diffuseColor.rgb+=wet*(vec3(.035,.065,.09)+vec3(1.,.37,.11)*sheen*.87);
 `:''}`)}
 mat.customProgramCacheKey=()=>isFloor?'asphalt':'grit';mat.needsUpdate=true}
for(let [c,m] of Object.entries(mats))weather(m,[0x53575a,0x25343c].includes(+c))
const glowTexture=document.createElement('canvas');glowTexture.width=glowTexture.height=96
let pen=glowTexture.getContext('2d'),gradient=pen.createRadialGradient(48,48,0,48,48,48)
gradient.addColorStop(0,'#fff');gradient.addColorStop(.18,'#fff5');gradient.addColorStop(1,'#fff0');pen.fillStyle=gradient;pen.fillRect(0,0,96,96)
let glowMap=new T.CanvasTexture(glowTexture)
function glow(p,x,y,z,c,size,opacity){
 let o=add(p,new T.Sprite(new T.SpriteMaterial({map:glowMap,color:c,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z);o.scale.setScalar(size);return o}
for(let j of [-1,1]){
 for(let i of [12,29])glow(yard,j*i,10,-25.5,0xffad54,8,.77)
 glow(hangar,j*2,3.28,-4,0x7edfff,1.6,.53)
 glow(hangar,j*2,3.28,1,0x7edfff,1.6,.52)}
glow(yard,4,3.34,21,0x3dffbc,4,.6)
let flare=glow(scene,0,0,0,0xff8f27,.42,.92)
const bench=group(scene)
box(bench,0x14212b,0,1.58,2.25,6,3,.13)
for(let i=-17;i<=17;i++){
 box(bench,0x23333b,i*.113,1.65,2.34,.009,2,.024)
 for(let j=0;j<8;j++)box(bench,dark,i*.113+.05,1+j*.1,2.32,.035,.012,.02)}
for(let j of [-1,1]){
 box(bench,steel,j*1.2,1.51,2.53,.067,2,.21)
 box(bench,light,j*.53,1.99,2.56,.83,.024,.036)
 box(bench,orange,j*1.2,1.2,2.67,.041,.12,.02)
 glow(bench,j*.51,1.97,2.59,0xffb257,.94,.63)}
box(bench,0x26333e,0,.88,3,4,.072,1.58)
box(bench,0x13272d,0,.92,3,2.2,.02,.84)
for(let i=-20;i<21;i++)box(bench,steel,i*.05,.931,3.39,.006,.002,i%5?.041:.073)
add(bench,new T.PointLight(0xffdcaf,4.85,2),-.58,1.77,3.47)
add(bench,new T.PointLight(0x99dfff,2.5,2),.46,1.59,3.32)
add(bench,new T.PointLight(0xffebd6,2.2,2),0,1.6,3.66);batch(bench)
const traces=group(yard)
for(let [x,z,k] of [[-11.5,5,1],[21,-4,-1]]){
 for(let j of [-1,1]){
 for(let i=0;i<=10;i++)box(traces,0x26333b,x+j*5.53,1.6,z-5+i,.099,3.2,.064)
 for(let y of [.22,2.92,3.27])box(traces,dark,x+j*5.57,y,z,.12,.11,12)
 for(let a of [-1,1]){
 let X=x+a*3.62,Z=z+j*6.04
 box(traces,dark,X,1.79,Z,2.36,1.47,.08)
 for(let b of [-1,0,1])box(traces,0x345461,X+b*.74,1.79,Z+j*.046,.635,1.26,.045)
 box(traces,light,X,2.68,Z+j*.083,1.17,.064,.05)}
 box(traces,tan,x,4.18,z-4.27,9,.037,.032)
 for(let i=0;i<6;i++)box(traces,0xcc8935,x+j*(1.6+i*.17),3.34,z+5.8,.067,.025,.34)
 }
 for(let i=0;i<28;i++){
 let Z=z-5+rand()*10
 for(let j=0;j<rand()*16;j++){
 let X=x+k*(5.65+rand()*.19)
 let leaf=box(traces,[0x5a682e,0x939041,0x385023][i%3],X,3.43-j*.14,Z+rand()*.21,.16,.24,.06)
 leaf.rotation.set(rand()*2,rand()*2,rand())}}}
for(let j of [-1,1]){
 for(let i=0;i<16;i++){
 let z=-28+i*3.7
 // Leave four marked crossing lanes into each outer yard.
 if([1,2,6,7,10,11,14,15].includes(i))continue
 wall(33.61*j,z,.28,3.7,4.1).visible=false
 for(let side of [-1,1]){
  box(traces,dark,33.61*j,2,z+side*1.81,.16,4,.08)
  box(traces,orange,33.61*j,1.05,z+side*1.81,.18,.42,.1)}
 box(traces,dark,33.66*j,2,z,.17,4.2,.15)
 for(let y of [1,3.88])box(traces,steel,33.61*j,y,z,.13,.15,3.7)}
 for(let z of [4,18,-19]){
 for(let i=0;i<8;i++)box(traces,0xedb04b,j*2.64,.025,z+i*.16,.33,.012,.038)
 }}
for(let i=0;i<70;i++){
 let x=rand()*60-30,z=rand()*54-27
 for(let j=0;j<6;j++){
 let o=box(traces,[0x242a27,0x725332,0x7a7359][j%3],x+rand()*.9,.028,z+rand()*.84,.046,.034,rand()*.23);o.rotation.y=rand()*6}}
batch(traces)
