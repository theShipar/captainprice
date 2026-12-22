"""Run with Blender in background mode. Authoring coordinates are metres, Y up, facing -Z."""
import bpy, os, math, random, bmesh
from mathutils import Vector
from math import sin,cos,pi
os.chdir(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.context.preferences.filepaths.save_version=0
def v(p):return (p[0],-p[2],p[1])
def start(name):
 global collection,bones,V,F,M,W,U,asset
 asset=name
 collection=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(collection)
 bones={};V=[];F=[];M=[];W=[];U=[]
def bone(name,p,parent=None):
 bones[name]=(p,parent);return name
def mat(c):
 if c not in bpy.data.materials:
  m=bpy.data.materials.new(c);m.diffuse_color=[(int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
  m.roughness=.39 if c in ['34383e','585c61','77614c'] else .78
  m.use_nodes=True;bs=m.node_tree.nodes.get("Principled BSDF");bs.inputs["Base Color"].default_value=m.diffuse_color;bs.inputs["Roughness"].default_value=m.roughness
 return bpy.data.materials[c]
def put(p,w,u,t):
 V.append(v(p));W.append(w if isinstance(w,dict) else {w:1});U.append((u,t));return len(V)-1
def stitch(a,b,c,closed=True):
 for i in range(len(a)-(not closed)):
  j=(i+1)%len(a)
  F.append((a[i],a[j],b[j],b[i]));M.append(c)
def mix(a,b,t):
 t=max(0,min(1,t));return {a:1-t,b:t}
def loft(c,b,rows,n=22,fold=0,arc=(0,2*pi),power=1,warp=None):
 rings=[];closed=arc==(0,2*pi)
 for k,(y,x,z,w,d) in enumerate(rows):
  r=[]
  for i in range(n):
   u=i/(n if closed else n-1);a=arc[0]+u*(arc[1]-arc[0]);q=lambda t:math.copysign(abs(t)**power,t)
   f=1+fold*(sin(7*a+3*y)+.52*cos(11*a+6*y)+.42*sin(4*a+33*y))
   p=(x+w*q(sin(a))*f,y+fold*.15*sin(a*3+k*.23),z-d*q(cos(a))*f)
   if warp:p=warp(*p,a,k)
   r.append(put(p,b(p[1]) if callable(b) else b,u,k/(len(rows)-1)))
  if rings:stitch(rings[-1],r,c,closed)
  rings.append(r)
 if closed:
  for r in [rings[0],rings[-1]]:F.append(tuple(r));M.append(c)
 return rings
def form(c,b,p,r,tilt=0,n=14):
 x,y,z=p;w,h,d=r
 return loft(c,b,[(y+h*sin(a),x,z,w*max(.015,cos(a)),d*max(.015,cos(a))) for a in [pi*(k/10-.5) for k in range(11)]],n,warp=lambda X,Y,Z,a,k:(X,Y+(X-x)*tilt,Z))
def cord(c,b,pts,r,n=8):
 prev=None
 for i,p in enumerate(pts):
  axis=(Vector(pts[min(len(pts)-1,i+1)])-Vector(pts[max(0,i-1)])).normalized()
  base=axis.cross(Vector((0,0,1)) if abs(axis.z)<.9 else Vector((1,0,0))).normalized();other=axis.cross(base)
  u=i/(len(pts)-1);rad=r[i] if isinstance(r,list) else r
  ring=[put(Vector(p)+(cos(2*pi*j/n)*base+sin(2*pi*j/n)*other)*rad,b(u) if callable(b) else b,j/n,u) for j in range(n)]
  if prev:stitch(prev,ring,c)
  else:F.append(tuple(ring));M.append(c)
  prev=ring
 F.append(tuple(prev));M.append(c)
def finish(name,bevel=0):
 global V,F,M,W,U
 data=bpy.data.meshes.new(name);data.from_pydata(V,[],F);data.update()
 obj=bpy.data.objects.new(name,data);collection.objects.link(obj)
 colors=list(dict.fromkeys(M))
 for c in colors:data.materials.append(mat(c))
 for face,c in zip(data.polygons,M):face.material_index=colors.index(c);face.use_smooth=not bevel
 uv=data.uv_layers.new(name='FabricUV')
 for face in data.polygons:
  seam=max(U[j][0] for j in face.vertices)-min(U[j][0] for j in face.vertices)>.8
  for i in face.loop_indices:
   idx=data.loops[i].vertex_index
   a,t=U[idx]
   if asset=='Price' and M[face.index]=='fffdfc' and len(W[idx])==1:t=0
   uv.data[i].uv=(1 if seam and a==0 else a,t)
 bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
 if asset=='Price':bakeContact(data)
 if bevel:
  mod=obj.modifiers.new('Edge breaks','BEVEL');mod.width=bevel;mod.segments=3 if asset in ("Vektor","Mako","Kestrel","Kite","Breach","Tempest","Goliath","Reactor") else 2
  obj.modifiers.new('Face normals','WEIGHTED_NORMAL')
 if bones:
  arm=bpy.data.armatures.new(asset);rig=bpy.data.objects.new(asset+'Rig',arm);collection.objects.link(rig);bpy.context.view_layer.objects.active=rig
  bpy.ops.object.mode_set(mode='EDIT')
  for key,(p,parent) in bones.items():
   j=arm.edit_bones.new(key);j.head=v(p);j.tail=j.head+Vector((0,0,.041))
   if parent:j.parent=arm.edit_bones[parent]
  bpy.ops.object.mode_set(mode='OBJECT')
  groups={key:obj.vertex_groups.new(name=key) for key in bones}
  for i,d in enumerate(W):
   for key,weight in d.items():
    if weight>0:groups[key].add([i],weight,'REPLACE')
  obj.modifiers.new('Weights','ARMATURE').object=rig;obj.parent=rig
 V=[];F=[];M=[];W=[];U=[]
def export():
 bpy.ops.object.select_all(action='DESELECT')
 for o in collection.objects:o.select_set(True)
 bpy.ops.export_scene.gltf(filepath=os.path.abspath(asset+'.glb'),use_selection=True,export_apply=True,export_animations=False,export_yup=True,export_vertex_color='ACTIVE' if asset=='Price' else 'MATERIAL')
skin='94695a';dark='211a1b';cloth='4b443f';sole='251f1d';shirt='3c3a39';stripe='c6b898';grime='653425'
exec(open("price.py").read())
exec(open("contact.py").read())
exec(open("infected.py").read())
def worker(variant,kind="Drifter"):
 hero=kind=="Price";dock=kind=="Drifter";armor=kind in ("Bulwark","Titan")
 shirt="212737" if hero else "343b40" if armor else "625d2c" if kind=="Spitter" else "3c3736"
 cloth="22283a" if hero else "303947" if armor else "514c31" if kind=="Spitter" else "493e36"
 skin="b47559" if hero else "806456" if dock else "827367"
 random.seed(variant+4);start(kind+str(variant) if dock else kind)
 vest=['b6481d','96361c','ce6122'][variant] if dock else "802e24" if kind=="Rush" else "777326" if kind=="Spitter" else "423333"
 root=bone('Pelvis',(0,.927,0));chest=bone('Spine',(0,1.093,0),root);neck=bone('Neck',(0,1.465,-.043),chest);head=bone('Head',(0,1.55,-.083),neck);jaw=bone('Jaw',(0,1.58,-.091),head)
 def spine(y):return mix(root,chest,(y-.969)/.265)
 # One uninterrupted surface from trapezius to the jaw.
 if not hero: loft(skin,lambda y:mix(chest,neck,(y-1.404)/.124),[(1.31,0,0,.194,.121),(1.415,0,-.02,.225,.119),(1.455,0,-.028,.181,.097),(1.497,0,-.048,.105,.084),(1.534,0,-.069,.072,.077),(1.624,0,-.091,.069,.08)],28,.019)
 torso=[(.785,.008,0,.21,.148),(.876,.008,0,.193,.14),(.943,0,0,.168,.129),(1.035,0,.006,.158,.113),(1.122,.009,.002,.164,.118),(1.203,.012,-.01,.182,.131),(1.294,.01,-.012,.204,.146),(1.37,0,-.009,.218,.141),(1.427,0,-.018,.236,.109),(1.466,0,-.03,.155,.088),(1.489,0,-.041,.1,.079)]
 loft(shirt,spine,torso,32,.045)
 loft(sole,root,[(y,0,0,w,d) for y,w,d in [(.881,.198,.146),(.89,.202,.152),(.952,.186,.144),(.956,.18,.14)]],28,.015)
 for j in [-1,1]:
  suffix='L' if j<0 else 'R'
  if dock or kind in ("Rush","Spitter","Leech","Howler","Skitter","Blink"):
   # Panels open down the center. The reflectors follow the same folded cross sections.
   arc=(.24,pi+.01) if j>0 else (-pi-.01,-.24)
   def drape(x,y,z,a,k):
    return (x+j*.021*(1.4-y),y+(.034*sin(a*17+variant)+.026*cos(a*33) if k==0 else .009*sin(5*a))+.012*j,z-.008)
   rows=[(y,x,z,w+.027,d+.03) for y,x,z,w,d in torso[:-1]]
   rows[0]=(.802+.025*j*variant,0,0,.242,.184)
   loft(vest,spine,rows,37,.041,arc,warp=drape)
   for k in [2,4]:
    y,x,z,w,d=rows[k]
    loft(stripe if dock else vest,spine,[(y+t,x,z,w+.009,d+.01) for t in [-.029,0,.024]],37,.04,arc,warp=lambda X,Y,Z,a,K:drape(X,Y,Z,a,2))
   for angle,width,color in [(.29,.024,grime),(.84,.118,stripe if dock else vest),(1.25,.02,grime)]:
    loft(color,spine,[(y,x,z,w+.012,d+.013) for y,x,z,w,d in rows[4:]],7,.04,(j*(angle-width),j*(angle+width)),warp=lambda X,Y,Z,a,K:drape(X,Y,Z,a,3))
   for k in range(10):
    a=j*(.32+k*.123);x=.244*sin(a);z=-.187*cos(a)
    cord(vest if k%3 else grime,root,[(x,.855,z),(x+.018*j,.807,z-.01),(x+.035*j,.73+random.random()*.083,z-.015)],[.022,.013,.001],5)
   cord(shirt,chest,[(j*.09,1.476,.002),(j*.113,1.454,-.084),(j*.079,1.393,-.143),(j*.052,1.308,-.171)],[.027,.038,.03,.005])
  # Trouser cross sections include seat, thigh, kneecap, calf and gathered hems.
  x=.113*j;hip=bone('Hip'+suffix,(x,.901,0),root);knee=bone('Knee'+suffix,(x,.507,-.031),hip);foot=bone('Foot'+suffix,(x,.138,.004),knee)
  def leg(y):return mix(knee,hip,(y-.445)/.131) if y>.31 else mix(foot,knee,(y-.127)/.111)
  (tailored if hero else loft)(cloth,leg,[(y,x+j*off,z,w,d) for y,off,z,w,d in [(.155,0,.01,.073,.084),(.185,.004,.006,.095,.11),(.207,0,0,.082,.087),(.23,-.003,.01,.09,.096),(.257,.004,.014,.078,.083),(.32,.002,.018,.085,.102),(.398,-.002,.004,.091,.105),(.446,0,-.015,.088,.09),(.465,.006,-.022,.096,.101),(.502,0,-.037,.088,.098),(.561,.005,-.031,.104,.113),(.58,.002,-.021,.095,.102),(.61,0,-.025,.102,.122),(.71,.004,-.01,.114,.138),(.817,0,0,.122,.143),(.926,-.024,0,.104,.115)]],23,.053)
  if not hero:form('554a3d',hip,(x+j*.094,.681,-.014),(.041,.117,.099),j*.25)
  for k in range(0 if hero else 5):
   y=.443+.036*k
   cord('5d5247',leg(y),[(x+j*.085,y,.005),(x+j*.062,y+.012,-.101),(x-j*.032,y+.025,-.134)],[.002,.012,.001])
  loft(sole,foot,[(.016,x,-.059,.084,.157),(.036,x,-.059,.087,.16),(.057,x,-.061,.085,.159)],26,power=.67)
  loft('483829',foot,[(.05,x,-.059,.085,.157),(.087,x,-.059,.084,.153),(.106,x,-.05,.079,.14),(.136,x,-.021,.074,.104),(.174,x,.004,.073,.085),(.215,x,.003,.078,.091)],26,.016,power=.76)
  for k in range(5):cord('1b1917',foot,[(x-.042,.12+k*.013,-.122+k*.01),(x+.041,.132+k*.013,-.112+k*.01)],.005)
  # Shoulder and elbow rings share weights through their full transition.
  arm=bone('Arm'+suffix,(j*.211,1.378,-.013),chest);fore=bone('Elbow'+suffix,(j*.317,1.101,-.02),arm);hand=bone('Hand'+suffix,(j*.369,.835,-.063),fore)
  def armW(y):
   if y>1.324:return mix(arm,chest,(y-1.324)/.238)
   if y>.96:return mix(fore,arm,(y-1.032)/.14)
   return mix(hand,fore,(y-.805)/.079)
  if hero:
   loft('b47559',armW,[(.814,j*.37,-.067,.03,.036),(.86,j*.367,-.062,.032,.041),(.918,j*.359,-.054,.041,.047),(.961,j*.35,-.047,.042,.05)],32,.025)
  else:loft(skin,armW,[(y,j*x,z,w,d) for y,x,z,w,d in [(.758,.38,-.084,.032,.046),(.829,.37,-.067,.029,.038),(.865,.366,-.062,.032,.041),(.92,.358,-.055,.042,.049),(1.012,.34,-.042,.057,.063),(1.062,.329,-.023,.053,.058),(1.107,.317,-.013,.046,.052),(1.16,.306,-.022,.056,.064),(1.235,.281,-.019,.069,.08),(1.31,.263,-.009,.067,.076),(1.389,.219,-.01,.081,.088),(1.439,.199,-.013,.059,.062)]],21,.037)
  hem=1.17+.051*((variant+j)%3)
  if hero:uniform(j,hip,knee,foot,arm,fore,hand,armW)
  if not hero:loft(vest if kind=="Rush" else shirt,armW,[(hem,j*.285,-.016,.086,.096),(1.31,j*.269,-.011,.091,.099),(1.38,j*.233,-.012,.106,.11),(1.435,j*.215,-.021,.081,.092),(1.46,j*.186,-.021,.051,.053)],23,.059,warp=lambda X,Y,Z,a,k:(X,Y+(.038*cos(9*a) if not k else 0),Z))
  form("252326" if hero or armor else skin,hand,(j*.379,.781,-.091),(.036,.083,.052))
  for k in range(5):
   z=-.133+k*.024;finger=bone('Digit'+suffix+str(k),(j*.379,.755,z),hand)
   pts=[(j*.38,.76,z),(j*(.384+.005*k),.691+.009*abs(k-2),z-.014),(j*.369,.654+.01*abs(k-2),z-.028),(j*.348,.654+.01*abs(k-2),z-.033)]
   if k==4:pts=[(j*.375,.81,-.12),(j*.348,.772,-.145),(j*.33,.735,-.156),(j*.326,.715,-.14)]
   if hero:
    if k==4:pts=[(j*.375,.806,-.117),(j*.351,.776,-.137),(j*.336,.748,-.144),(j*.335,.731,-.134)]
    else:pts=[(j*.38,.76,z),(j*(.385+.002*k),.713+.005*abs(k-2),z-.008),(j*.369,.684+.009*abs(k-2),z-.013),(j*.353,.679+.009*abs(k-2),z-.017)]
    for xyz in pts[1:3]:form('282629',finger,xyz,(.013,.014,.012),n=8)
   cord("252326" if hero or armor else skin,lambda t:mix(hand,finger,min(1,t*3)),pts,[.016,.013,.01,.006],10)
  if hero or not dock:continue
  # Shoulder tape, work-shirt collar, vest press studs and hand-sewn pocket.
  cord('373130',chest,[(j*.078,1.479,-.063),(j*.099,1.458,-.124),(j*.055,1.375,-.192),(j*.019,1.293,-.185)],[.024,.035,.024,.002])
  for k in range(4):
   form('5e4332',chest,(j*(.067-.003*k),1.178+.052*k,-.177-.009*k),(.008,.009,.007),n=8)
  cord(grime,chest,[(j*.092,1.402,-.158),(j*.165,1.451,-.114),(j*.223,1.465,-.032),(j*.269,1.417,.036)],[.014,.017,.026,.018])
  cord(stripe,chest,[(j*.135,1.415,-.14),(j*.189,1.453,-.083),(j*.215,1.46,-.021),(j*.217,1.442,.068)],[.019,.023,.023,.015])
  for k in range(4):
   cord('5c2c1e',chest,[(j*.079,1.285+k*.014,-.185),(j*.122,1.267+k*.014,-.159),(j*.152,1.259+k*.014,-.15)],[.002,.007,.003])
  for k in range(3):
   cord('6b5c4a',hip,[(x-.082,.725-k*.045,-.082),(x,.69-k*.043,-.146),(x+.09,.718-k*.049,-.101)],[.002,.009,.003])
  for k in range(3):
   y=.551-k*.022
   form('392921',knee,(x-.017*k,y,-.136),(.045,.014,.009),j*.14,n=10)
  cord('45372c',foot,[(x-.076,.067,-.147),(x-.052,.092,-.19),(x,.102,-.203),(x+.052,.092,-.19),(x+.076,.067,-.147)],.008)
  for k in range(4):
   z=-.113-k*.013
   cord('816454',fore,[(j*.368,.863,-.086+k*.012),(j*.353,.971,z+.035),(j*.324,1.044,z+.05)],[.001,.004,.001])
  for k in range(4):
   u=k*.015
   cord('532e28',neck,[(j*(.02+u),1.5,-.129),(j*(.043+u),1.465,-.126),(j*.06,1.421,-.136)],[.003,.005,.001])
 if hero:
  priceGear(root,chest,neck,head);refinePrice();finish("PriceKit");export();return
 infectedGear(kind,root,chest,neck,head)
 # Skull, split jaw, inset sockets and cheek planes.
 loft(skin,head,[(y,0,z,w,d) for y,z,w,d in [(1.535,-.109,.051,.046),(1.565,-.105,.071,.069),(1.595,-.093,.078,.089),(1.635,-.092,.092,.099),(1.667,-.087,.089,.095),(1.69,-.083,.098,.107),(1.745,-.075,.101,.102),(1.791,-.074,.071,.077),(1.806,-.07,.01,.02)]],32,.02)
 form('271415',jaw,(0,1.553,-.186),(.043,.046,.018))
 form(skin,jaw,(0,1.499,-.157),(.053,.026,.044))
 for j in [-1,1]:
  form(skin,head,(j*.094,1.62,-.076),(.018,.037,.022))
  form('5e3e32',head,(j*.059,1.615,-.164),(.036,.02,.02),j*.5)
  form(dark,head,(j*.042,1.653,-.177),(.031,.018,.016),j*.19)
  form('ff9b25',head,(j*.041,1.651,-.193),(.005,.004,.003))
  form('684638',head,(j*.04,1.675,-.179),(.046,.013,.019),j*.27)
  cord(skin,jaw,[(j*.07,1.608,-.116),(j*.061,1.538,-.137),(j*.032,1.51,-.176)],[.023,.016,.018])
  for i in range(4):
   form('c7aa81',head,(j*(.006+.009*i),1.586+.007*random.random(),-.203),(.004,.007,.004),n=8)
   form('aa916b',jaw,(j*(.006+.009*i),1.519+.008*random.random(),-.203),(.004,.007,.004),n=8)
 loft('754839',head,[(1.603,0,-.193,.019,.012),(1.616,0,-.199,.018,.022),(1.67,0,-.181,.009,.009)],14)
 if dock:
  helmet=['d5901e','a78039','e5af43'][variant]
  loft('392b20',head,[(1.698,0,-.083,.111,.117),(1.727,0,-.081,.115,.12)])
  loft(helmet,head,[(1.704,0,-.103,.142,.169),(1.713,0,-.103,.144,.167),(1.722,0,-.084,.119,.13),(1.759,0,-.08,.116,.126),(1.796,0,-.078,.099,.11),(1.825,0,-.079,.062,.074),(1.834,0,-.08,.004,.007)],36,.02,warp=lambda x,y,z,a,k:(x,y+x*(.12-.12*variant),z))
  for j in [-1,0,1]:cord(helmet,head,[(.043*j,1.723,-.199),(.04*j,1.789,-.17),(.035*j,1.833,-.092),(.039*j,1.795,.009)],[.009,.012,.012,.007])
 for j in [-1,1]:
  cord('4b3029',head,[(j*.041,1.634,-.189),(j*.019,1.612,-.198),(j*.042,1.584,-.192)],[.002,.005,.002])
  cord('442824',jaw,[(j*.042,1.587,-.182),(j*.046,1.553,-.189),(j*.031,1.518,-.188)],[.006,.008,.004])
  form('301b17',head,(j*.009,1.605,-.213),(.006,.005,.005))
  form('91644d',head,(j*.044,1.668,-.187),(.035,.006,.006),j*.22)
 if dock:
  for k in range(16):
   a=random.uniform(-1.25,1.25)
   form('704d26',head,(.139*sin(a),1.715+.014*sin(a)*(1-variant),-.103-.165*cos(a)),(.005,.004,.007),n=7)
 finish('Dockworker');export()
import sys
if '--price-only' in sys.argv:
 worker(0,'Price')
 bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Price.blend'))
 raise SystemExit(0)
if '--props-only' in sys.argv:
 exec(open('build.py').read().split("# BEGIN PROP LIBRARY")[-1])
 raise SystemExit(0)
for i in range(3):worker(i)
for name in ("Price","Rush","Skitter","Bloat","Spitter","Bulwark","Howler","Blink","Leech","Titan"):worker(0,name)
start('Gloves')
# Each forearm has a tapered sleeve, overlapping cuff and separately weighted digits.
for side in [-1,1]:
 key='L' if side<0 else 'R';support=side<0
 X=-.063 if support else .048;Z=-.31 if support else 0
 base=bone('Sleeve'+key,(side*.205,-.253,.12))
 twist=bone('Twist'+key,(side*.149,-.169,Z+.163),base)
 wrist=bone('Wrist'+key,(X,-.11,Z+.065),twist)
 palm=bone('Palm'+key,(X,-.081,Z),wrist)
 def sleeve(t):return (X+side*(.011+.143*t),-.105-.18*t,Z+.032+(.458 if support else .28)*t)
 def weight(t):return mix(wrist,twist,t*4) if t<.5 else mix(twist,base,t*2-1)
 for c,ts,rs in [('1b2b41',[.23,.29,.36,.4,.48,.53,.56,.69,.77,.88,1.14],[.064,.071,.068,.079,.072,.078,.087,.084,.093,.09,.106]),('262424',[0,.1,.16,.23,.31],[.047,.052,.058,.062,.065]),('433e36',[.171,.178,.248,.254],[.059,.062,.066,.064])]:
  cord(c,lambda t:weight(ts[0]+t*(ts[-1]-ts[0])),[sleeve(t) for t in ts],rs,26)
 for t in [.19,.237,.297,.371,.516]:
  cord('191e24',weight(t),[sleeve(t),sleeve(t+.009)],.064 if t<.25 else .074 if t<.45 else .08,26)
 form('282825',palm,(X,-.087,Z),(.038,.055,.068),n=26)
 form('383631',palm,(X+side*.022,-.079,Z+.015),(.022,.045,.049),n=24)
 for i in range(4):
  z=Z-.042+i*.025;y=-.073-.02*i
  a=bone('Knuckle'+key+str(i),(X,-.093,z) if support else (X,y,Z-.028),palm)
  b=bone('Tip'+key+str(i),(-.019,-.085,z) if support else (.012,y,-.052),a)
  pts=[(-.072,-.082,z),(-.062,-.107,z),(-.029,-.104,z),(.016,-.086,z),(.045,-.066,z),(.048,-.037,z)] if support else [(.051,y,.005),(.045,y,-.026),(.023,y,-.049),(-.015,y,-.051),(-.038,y,-.032)]
  cord('292721',lambda t:mix(palm,a,4*t) if t<.4 else mix(a,b,(t-.4)*3),pts,[.016,.016,.014,.013,.011,.008][:len(pts)],14)
  form('4b463d',a,pts[1],(.015,.016,.013),n=14)
  cord('615748',a,[(x+side*.012,y,z+.007) for x,y,z in pts[:3]],.0016)
 thumb=bone('Thumb'+key,(X,-.08,Z+.035),palm)
 pts=[(X,-.088,Z+.035),(X+side*.011,-.055,Z+.024),(X,-.021,Z-.004),(X*.91,.003,Z-.032),(X*.83,.007,Z-.057)]
 if support:pts=[(-.068,-.078,-.271),(-.075,-.044,-.294),(-.064,-.03,-.326),(-.054,-.021,-.367),(-.045,-.015,-.391)]
 cord('272520',lambda t:mix(palm,thumb,t*2),pts,[.027,.027,.02,.018,.012],18)
 cord('665844',thumb,[(x+side*.014,y+.008,z) for x,y,z in pts[1:]], [.01,.011,.008,.003],14)
 for k in range(3):cord('534c43',palm,[(X+side*.033,-.072-k*.009,Z-.032),(X+side*.039,-.071-k*.009,Z),(X+side*.033,-.068-k*.009,Z+.038)],.002)
 # Overlapping leather panels, outer wrist gusset and double topstitch.
 if support:
  form('292e32',palm,(-.091,-.079,-.284),(.023,.047,.055),-.23,n=26)
  cord('191a1a',palm,[(-.095,-.116,-.308),(-.104,-.085,-.303),(-.103,-.057,-.307),(-.091,-.037,-.32)],[.008,.008,.006,.004])
  for j in range(5):
   y=-.077+j*.007
   cord('514a42',palm,[(-.112,y,-.29),(-.106,y+.005,-.266),(-.09,y+.003,-.245)],.0016)
  for j in range(3):
   form('393d3f',wrist,(-.106,-.137+j*.013,-.226-j*.009),(.055,.021,.042),.25,n=22)
  for j in range(11):
   t=.19+j*.009;px,py,pz=sleeve(t)
   cord('72644d',weight(t),[(px-.014,py+.058,pz+.025),(px-.007,py+.06,pz+.024)],.0012)
finish('NavyGloves');export()
# BEGIN PROP LIBRARY
exec(open('finish_props.py').read())
start('Vektor')
metal='34383e';highlight='585c61';rubber='17191d';graphite='262a2e';bronze='af804d'
# Longitudinal profiles in the side elevation. Each layer is a closed solid.
def profile(c,w,points,x=0):
 rings=[]
 for s in [-1,1]:
  r=[put((x+s*w/2,y,z),None,z+.7,y+.34) for z,y in points]
  F.append(tuple(r));M.append(c);rings.append(r)
 stitch(*rings,c)
def pin(c,x,y,z,r,h):
 cord(c,None,[(x-h/2,y,z),(x+h/2,y,z)],r,16)
profile(metal,.074,[(-.239,.037),(-.211,.066),(.037,.066),(.077,.039),(.072,-.009),(.04,-.021),(-.227,-.013)])
profile(graphite,.064,[(-.214,.013),(.071,.012),(.055,-.041),(-.014,-.05),(-.051,-.039),(-.088,-.036),(-.099,-.068),(-.205,-.058)])
profile(rubber,.052,[(-.022,-.039),(.036,-.032),(.031,-.066),(.082,-.164),(.025,-.187),(-.013,-.086)])
profile(graphite,.018,[(-.112,-.051),(-.093,-.078),(-.032,-.082),(-.01,-.061),(-.012,-.085),(-.038,-.094),(-.101,-.09)])
profile(bronze,.01,[(-.063,-.037),(-.052,-.037),(-.052,-.064),(-.067,-.077),(-.06,-.06)])
cord(graphite,None,[(.0,.022,.059),(0,.022,.218)],.03,24)
profile(metal,.073,[(.12,.053),(.276,.054),(.316,.035),(.297,-.005),(.145,-.003)])
profile(rubber,.077,[(.287,.046),(.32,.038),(.32,-.123),(.3,-.135),(.286,-.12)])
profile(graphite,.045,[(.167,-.001),(.185,-.031),(.227,-.036),(.289,-.111),(.303,-.079),(.244,-.015)])
cord(rubber,None,[(0,.019,-.643),(0,.019,-.199)],.017,24)
for z,r,l in [(-.642,.025,.061),(-.579,.02,.008),(-.568,.02,.007),(-.529,.035,.03),(-.501,.04,.011)]:
 cord(graphite,None,[(0,.019,z),(0,.019,z+l)],r,24)
# Vent openings are actual gaps between the three rails and their diagonal braces.
for j in [-1,1]:
 x=.033*j
 for y in [-.028,.015,.052]:
  profile(metal,.017,[(-.504,y),(-.479,y+.015),(-.243,y+.015),(-.212,y),(-.231,y-.009),(-.496,y-.009)],x)
 for k in range(4):
  z=-.497+k*.083
  profile(metal,.018,[(z,-.032),(z+.018,-.032),(z+.057,.062),(z+.035,.062)],x)
 profile(highlight,.012,[(-.489,.005),(-.237,.005),(-.217,.024),(-.236,.032),(-.472,.032)],j*.04)
 for k in range(3):
  z=-.295+k*.013;profile('ef6119',.003,[(z,.008),(z+.007,.008),(z+.022,.028),(z+.015,.028)],j*.047)
 profile(highlight,.007,[(-.214,.019),(-.208,.052),(-.093,.052),(-.074,.029),(-.096,.01)],j*.037)
 for z in [-.194,-.11,.041]:
  pin(rubber,.039*j,-.009,z,.009,.012);pin(bronze,.046*j,-.009,z,.004,.004)
 for k in range(7):
  z=-.234-k*.006;profile(rubber,.005,[(z,.013),(z,.032),(z+.004,.032),(z+.004,.013)],j*.046)
 profile(bronze,.009,[(-.073,-.018),(-.044,-.019),(-.036,-.009),(-.07,-.009)],.036*j)
for k in range(34):
 z=-.463+k*.015
 profile(graphite,.049,[(z,.059),(z+.012,.059),(z+.01,.071),(z+.001,.071)])
profile(metal,.083,[(-.137,.063),(-.016,.063),(-.007,.079),(-.023,.088),(-.128,.088)])
for j in [-1,1]:pin(graphite,.044*j,.076,-.092,.015,.016)
finishProp(0,.645)
receiverSculpt(0,.645)
finish('Receiver',.0028)
for i in range(6):
 y=-.046-i*.031;z=-.154-i*i*.00138
 profile(graphite,.054,[(z-.045,y),(z+.044,y),(z+.042-.0028*i,y-.033),(z-.046-.0028*i,y-.033)])
 profile(rubber,.06,[(z-.047,y),(z+.046,y),(z+.045,y-.005),(z-.049,y-.005)])
feedDetail(0)
finish('Magazine',.0014)
profile(highlight,.009,[(-.071,.028),(.021,.028),(.034,.044),(-.064,.044)],.038)
movingLatch(0)
finish('Bolt',.002);export()
exec(open("armory.py").read())
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Props.blend' if '--props-only' in sys.argv else 'Breakwater.blend'))
