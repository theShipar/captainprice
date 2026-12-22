// Breakwater visual pass. Material inputs are embedded for file:// playback.
const loader=new T.TextureLoader(),surfaces={}
for(let [name,url] of Object.entries(maps)){
 let t=loader.load(url);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 surfaces[name]=t}
let metalMats={},forms={}
function metalFinish(c){
 if(c.isMaterial)return c
 return metalMats[c]??=new T.MeshStandardMaterial({color:c,metalness:.32,roughness:.38})}
function chamfer(p,c,x,y,z,w,h,d,r=Math.min(.008,w*.23,h*.23,d*.23)){
 let k=[w,h,d,r].join('/')
 let geo=forms[k]??=new RoundedBoxGeometry(w,h,d,1,r)
 let o=mesh(p,geo,metalFinish(c),x,y,z,1,1,1);o.castShadow=true;return o}
function optic(p){
 const a=group(p,0,.116,-.072)
 // One swept bevel around an open window, nested gasket and tinted lens.
 function frame(w,h,round,shape){
  shape.moveTo(-w+round,-h);shape.lineTo(w-round,-h);shape.quadraticCurveTo(w,-h,w,-h+round)
  shape.lineTo(w,h-round*1.6);shape.quadraticCurveTo(w,h,w-round*1.5,h)
  shape.lineTo(-w+round*1.5,h);shape.quadraticCurveTo(-w,h,-w,h-round*1.6)
  shape.lineTo(-w,-h+round);shape.quadraticCurveTo(-w,-h,-w+round,-h)
  return shape
 }
 for(const [w,h,d,z,c] of [[.047,.041,.053,-.027,0x202327],[.046,.04,.003,.026,0x494a4c],[.041,.036,.003,.024,0x16171b]]){
  const shape=frame(w,h,.019,new T.Shape())
  shape.holes.push(frame(.036,.031,.014,new T.Path()))
  const hood=new T.ExtrudeGeometry(shape,{depth:d,bevelSize:.0014,bevelThickness:.0014,bevelSegments:3,curveSegments:12})
  const shroud=add(a,new T.Mesh(hood,metalFinish(c)),0,0,z);shroud.castShadow=true
 }
 const lens=new T.ShapeGeometry(frame(.037,.032,.014,new T.Shape()),16)
 add(a,new T.Mesh(lens,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;void main(){float edge=smoothstep(.019,.042,length(v.xy));
 float shine=exp(-140.*abs(v.x-v.y*.37+.024));
 gl_FragColor=vec4(mix(vec3(.17,.025,.018),vec3(.64,.13,.018),edge)+shine*.29,.17+edge*.37+shine*.12);}`})))
 glow(a,0,0,.012,0xff1900,.019,.6)
 oval(a,lit(0xff3515),0,0,.011,.0026,.0026,.0026)
 chamfer(p,0x24282a,0,.078,-.068,.102,.028,.109)
 chamfer(p,0x16191d,0,.089,-.046,.075,.016,.071)
 for(let j of [-1,1]){
  chamfer(p,0x393a3a,j*.045,.074,-.07,.014,.031,.112)
  for(let [x,d,w,c] of [[.052,.033,.01,0x131517],[.06,.027,.013,0x434445],[.067,.019,.004,0x212529],[.07,.011,.003,0x696356]]){
   add(p,new T.Mesh(new T.CylinderGeometry(d*.5,d*.5,w,28),metalFinish(c)),x*j,.081,-.07).rotation.z=pi/2
  }
  for(const z of [-.109,-.027])tube(p,dark,j*.052,.073,z,.012,.006,.012).rotation.z=pi/2
 }
 batch(a)
}
const structures=group(yard),cement=0x646566
for(let j of [-1,1]){
 box(structures,cement,j*9.25,4,-29,2.5,8,1.8)
 for(let i=0;i<4;i++){
 box(structures,0xdd8423,j*(5+i*.8),8,-28.4,.48,2,.09).rotation.z=-.55
 box(structures,dark,j*(1+i*3),10.2,-29,.11,1.19,.11)}
 box(structures,light,j*6,6,-28.45,1.2,.18,.21)
 glow(structures,j*6,6,-28,0xff983e,4,.8)}
for(let y of [10.2,10.78])box(structures,dark,0,y,-29,21,.082,.096)
// Gantry lattices and hoist.
for(let [x,s] of [[-11,.81],[20,1.27]]){
 let a=group(structures,x,0,-30);a.scale.setScalar(s)
 for(let j of [-1,1]){
 for(let k of [0,1,2]){
 beam(a,0x522d24,V(j*(10+k*2),16,.31),V(j*.47,22-k*.21,.42),.07)
 beam(a,rust,V(j*4,1,k),V(j,15.9,k),.48)}
 for(let y=2;y<15;y+=1.5)beam(a,rust,V(j*(4-y*.19),y,0),V(j*(4-(y+1)*.19),y+1.5,2),.13)}
 for(let i=-14;i<19;i++){
 box(a,dark,i,17.2,.34,.057,1,.07)
 box(a,0x692c21,i,14.42,.13,.84,.18,1.17)}
 for(let y of [17,17.6])box(a,dark,2,y,.37,34,.073,.063)
 for(let i of [-9,-7])box(a,dark,i,12,0,.055,6,.055)
 box(a,tan,-8,9.17,0,2.74,.32,1.1);box(a,steel,-8,8,0,2.5,2,1.9)
 for(let i=0;i<12;i++)box(a,0x303c40,-9.16+i*.21,8,1,.1,2,.1)}
for(let [x,z] of [[6,10.2],[6,1],[9,-19]]){
 let a=group(structures,0,3.03,0);cargo(a,x,z,1,z==1?rust:0x135269)
 wall(x,z,3.1,9.08,3.01,steel,3).visible=false
 for(let y of [0,3]){
 for(let j of [-1,1]){
 box(structures,dark,x-1.59,y+1.5,z+j*4.4,.16,3,.19)
 for(let h of [.15,2.85])box(structures,steel,x-1.62,y+h,z,.13,.13,9)}
 for(let i=0;i<9;i++)for(let h of [.14,2.87])box(structures,0x252122,x-1.695,y+h,z-4+i,.043,.062,.063)
 }}
// West customs extension, balcony and safety rails.
wall(-13.45,5,7.1,11.8,4.5,cement,3.32)
for(let j of [-1,1]){
 for(let y of [3.38,7.78])box(structures,dark,-13.46,y,5+j*6,7.24,.24,.26)
 for(let z=-1;z<=11;z+=2){
 box(structures,dark,-9.79,5.58,z,.18,4.52,.18)
 box(structures,dark,-9.73,5.63,z+.64,.15,1.65,1.21)
 for(let i of [0,1,2])for(let k of [0,1])box(structures,i==2&&z%3?0xc58547:0x273e4d,-9.628,5.24+k*.79,z+.26+i*.38,.08,.69,.33)
 box(structures,dark,-9.8,8.24,z,.066,1.07,.066)}
 // Match each rail section to the tread underneath.
 for(let i=0;i<18;i++){
  let y=3.32*(18-i)/18
  wall(-6.44+j*1.76,11+(i+.5)*.4,.14,.4,1.06,steel,y-.1).visible=false
 }
 for(let i=0;i<=6;i++){
 let z=11+i*1.2,x=-6.44+j*1.76,y=3.32-i*.553
 box(structures,0xdc9033,x,y+.53,z,.065,1.06,.067)
 if(i<6)for(let a of [.64,1.05])beam(structures,0xe89328,V(x,y+a,z),V(x,y+a-.553,z+1.2),.056)}
 for(let y of [8.25,8.76])box(structures,dark,-9.8,y,5,.072,.078,12)}
box(structures,orange,-12.75,4.56,10.97,4.2,.25,.1)
for(let z of [1,10]){
 tube(structures,dark,-10,9.5,z,.14,4.5,.14)
 for(let i=0;i<4;i++)box(structures,dark,-10,8+i,z,.065,.06,1.76)
 box(structures,light,-9.42,7.49,z,.27,.087,.63)
 glow(structures,-9.26,7.46,z,0xffaf56,2,.81)}
for(let z of [-.5,2.5,5.5,8.5,11]){
 box(structures,steel,-5.97,1.56,z,.24,3.12,.26)
 box(structures,dark,-5.89,3.79,z,.067,1,.067)}
wall(-5.89,5,.14,12,1.02,steel,3.29).visible=false
for(let y of [3.75,4.26])box(structures,0xcf8729,-5.89,y,5,.073,.067,12)
for(let j of [-1,1]){
 let x=j<0?-3.86:3.89,z=j<0?17.8:15.7
 chamfer(structures,0x333b39,x,.53,z,2.075,1.062,1.44,.078)
 chamfer(structures,0x454b46,x,.955,z,2.088,.22,1.46,.047)
 for(let k of [-1,1]){
 chamfer(structures,0x212427,x+k*1.039,.51,z,.04,.55,.49)
 for(let a of [-1,1]){
 let X=x+k*.78
 chamfer(structures,j<0?0xa8481b:0x1c2021,X,.545,z,.117,1.104,1.53)
 chamfer(structures,dark,X,.823,z+a*.772,.152,.242,.081)
 chamfer(structures,steel,X,.816,z+a*.82,.11,.061,.044)
 chamfer(structures,dark,x+k*.41,.6,z+a*.73,.28,.18,.068)
 chamfer(structures,0x5d5953,x+k*.41,.592,z+a*.79,.22,.037,.042)
 for(let y of [.125,.988])chamfer(structures,dark,x+k*.996,y,z+a*.69,.153,.186,.147)}}}
// Bunched grass and trailing ivy, built from folded blades.
let verts=[],colors=[]
function leaf(a,b,w,color){
 let c=new T.Color(color),s=V(rand()-.5,0,rand()-.5).normalize().multiplyScalar(w),m=a.clone().lerp(b,.52)
 for(let v of [a,m.clone().add(s),b,a,b,m.clone().sub(s)]){verts.push(...v.toArray());colors.push(...c.toArray())}}
for(let [x,z,len] of [[-3.8,17.8,2],[3.89,15.7,2],[-6,6,12],[4.22,7,14],[-6,14,6],[-9,17,3]]){
 for(let i=0;i<len*11;i++){
 let a=V(x+rand()*1.6-.8,.02,z+(rand()-.5)*len)
 for(let k=0;k<19;k++)leaf(a,a.clone().add(V(rand()-.5,rand()*.72,rand()-.5)),.017,[0x75732d,0x3b5021,0xb1973f][k%3])}}
for(let i=0;i<48;i++){
 let x=-16+rand()*5,z=11.1+rand()*.43
 for(let k=0;k<rand()*42;k++){
 let a=V(x+Math.sin(k*.5)*.22,7.9-k*.165,z)
 leaf(a,a.clone().add(V(rand()-.5,-.42,rand()*.3)),.16,k%2?0x484826:0x62712b)}}
let plants=new T.BufferGeometry();plants.setAttribute('position',new T.Float32BufferAttribute(verts,3));plants.setAttribute('color',new T.Float32BufferAttribute(colors,3));plants.computeVertexNormals()
add(structures,new T.Mesh(plants,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true})))
batch(structures);structures.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
function mapSurface(m,kind,scale,moving=false){
 m.onBeforeCompile=s=>{
 s.uniforms.colMap={value:surfaces[kind+'_diff.jpg']};s.uniforms.normMap={value:surfaces[kind+'_nor_gl.jpg']}
 s.vertexShader='varying vec3 coord;varying vec3 face;\n'+s.vertexShader.replace('#include <project_vertex>',`
 vec4 point=vec4(transformed,1.);
 vec3 n=normal;
 #ifdef USE_INSTANCING
 point=instanceMatrix*point;n=mat3(instanceMatrix)*n;
 #endif
 coord=${moving?'point.xyz':'(modelMatrix*point).xyz'};
 face=abs(normalize(${moving?'n':'mat3(modelMatrix)*n'}));
 #include <project_vertex>`)
 s.fragmentShader='uniform sampler2D colMap,normMap; varying vec3 coord,face;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 surfaceUV=(face.y>.69?coord.xz:face.x>.69?coord.zy:coord.xy)*${scale.toFixed(4)};
 vec3 pat=texture2D(colMap,surfaceUV).rgb;
 vec3 norm=texture2D(normMap,surfaceUV).rgb*2.-1.;
 float grit=dot(pat,vec3(.3333));
 diffuseColor.rgb*=${moving?"clamp(.54+grit*.96,.52,1.4)":"clamp(grit*grit*5.6,.15,2.6)"};
 ${kind=='asphalt_02'?`
 float slick=smoothstep(.23,.49,texture2D(colMap,surfaceUV*.49).r*.65+grit*.35);
 vec3 ref=reflect(normalize(coord-cameraPosition),normalize(vec3(norm.x*.15,1.,norm.y*.15)));
 float glint=pow(max(0.,dot(ref,normalize(vec3(-.47,.24,-1.)))),46.);
 diffuseColor.rgb*=.66-slick*.45;
 diffuseColor.rgb+=slick*(vec3(.032,.054,.079)+vec3(2.8,1.22,.43)*glint);
 `:moving?`diffuseColor.rgb+=vec3(.074,.058,.048)*smoothstep(.71,.91,grit);`:`diffuseColor.rgb*=.62+.38*smoothstep(0.,1.2,coord.y);`}`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 normal=normalize(normal+vec3(norm.xy,0.)*${moving?".14":".54"});`)
 }
 m.customProgramCacheKey=()=>kind+scale+moving;m.needsUpdate=true}
for(let [c,m] of Object.entries(mats)){
 let n=+c
 if([0x53575a,0x25343c,0xeaae42].includes(n))mapSurface(m,'asphalt_02',.244)
 else if([cement,steel,0x857969,0x304552].includes(n))mapSurface(m,'concrete_wall_004',.25)
 else if([rust,0x135269,0x216270,0x984334,0xba4021,dark].includes(n))mapSurface(m,'rusty_metal_02',.32)
 else if(n===tan)mapSurface(m,'weathered_brown_planks',.56)}
const oldFinish=metalFinish
metalFinish=c=>{let m=oldFinish(c);if(!m.userData.worn&&!m.isMeshBasicMaterial){mapSurface(m,'rusty_metal_02',3.4,true);m.userData.worn=true}return m}
for(let m of Object.values(metalMats))mapSurface(m,'rusty_metal_02',.52)
const gunLight=add(cam,new T.PointLight(0xffdcc2,.95,1.58),-.39,.37,-.46)
const annex=group(yard)
wall(-9,9.88,2,2.14,3.73,cement,3.32)
label(annex,'A1',-8.93,5.69,11.01,3.12,2.42)
label(annex,'CUSTOMS',-8.96,4.13,11.01,1.93,.56)
box(annex,0xd15a27,-9,4.69,11.01,1.94,.19,.09)
box(annex,dark,-9,7.03,10.01,2.2,.24,2.36)
for(let i=-1;i<=1;i++){
 let a=group(annex,-6.44+i*1.63,0,11)
 box(a,steel,0,2.89,0,.104,.87,.23)
 beam(a,steel,V(0,3.23,0),V(0,.013,7.23),.18)}
for(let i=0;i<18;i++){
 let y=3.32*(18-i)/18
 box(annex,0x333838,-6.44,y,11+(i+1)*.4,3.68,.072,.083)}
for(let i of [-1,1]){
 for(let z=-22;z<11;z+=5){
 box(annex,dark,i*30,3,z,.15,6,.15)
 box(annex,light,i*30,6,z,.44,.25,.34)}}
batch(annex)
const sunlight=glow(far,-26,14.6,-34,0xffab54,37,.86)
const weeds=group(yard)
for(let i=0;i<20;i++){
 let p=group(weeds,-9.1+rand()*1.25,7.07,11.27+rand()*.18)
 for(let j=0;j<rand()*22;j++){
 let leaf=oval(p,j%2?0x465425:0x757136,Math.sin(i+j*.5)*.17,-j*.136,rand()*.22,.184,.29,.072)
 leaf.rotation.z=Math.sin(i+j*3)*.72}}
for(let x of [-3.86,3.89]){
 let z=x<0?17.8:15.7
 for(let j of [-1,1]){
 let X=x+j*.54
 box(weeds,0x1c2021,X,.56,z+.747,.21,.212,.04)
 box(weeds,0x65635f,X,.618,z+.769,.2,.043,.053)
 box(weeds,0x242b2a,x,.14,z+.744,1.36,.081,.05)
 box(weeds,0x282f2f,x,.918,z+.746,1.36,.043,.04)
 }}
batch(weeds)
