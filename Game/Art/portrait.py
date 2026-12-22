# Profile stations in sculpt units: crown to chin, half breadth, anterior and posterior depth.
from bisect import bisect_right
stations=[(35,1,25,23),(45,69,114,-64),(72,125,177,-139),(112,165,218,-202),(144,185,217,-234),(188,194,213,-256),(225,196,222,-263),(263,195,232,-264),(297,191,232,-262),(324,186,211,-257),(350,185,213,-252),(380,185,219,-244),(410,181,222,-236),(440,178,228,-228),(472,181,233,-216),(505,178,235,-175),(545,169,244,-122),(585,154,254,-74),(625,143,251,-8),(652,112,237,44),(664,78,223,83),(668,1,156,154)]
def section(y):
 i=max(0,min(len(stations)-2,bisect_right([r[0] for r in stations],y)-1))
 a,b,c,d=[stations[max(0,min(len(stations)-1,k))] for k in [i-1,i,i+1,i+2]]
 t=(y-b[0])/(c[0]-b[0])
 return [B+(C-B)*t*t*(3-2*t)+t*(1-t)*((1-t)*(C-A)*(c[0]-b[0])/(c[0]-a[0])-t*(D-B)*(c[0]-b[0])/(d[0]-b[0])) for A,B,C,D in zip(a,b,c,d)][1:]
def point(x,y,z):
 return x*.000486,1.66+(327-y)*.00049,-.021-z*.000456
def surface(s,y,offset=0):
 a=s/200;w,f,b=section(y);X=w*sin(a);x=abs(X)
 # Flatten facial planes towards the zygomatic arch.
 z=b+(f-b)*(.5+.5*cos(a))
 if abs(s)<314:
  z+=(f-b)*.21*sin(a)**2*cos(a)**2
  def G(u,v,r,h):return exp(-((x-u)/r)**2-((y-v)/h)**2)
  z+=1.4*sin(.044*X+.031*y)+.6*cos(.058*X-.06*y)
  z+=12*G(68,302-.11*x,61,21)-13*G(78,324,49,20)+14*G(104,371,47,37)-9*G(126,427,32,43)
  z+=8*G(14,292,9,19)-4*G(0,282,5,22)+5*G(62,351,36,7)
  # Dorsum, tip, alar grooves and columella
  z+=43*G(0,365,22+(y-335)*.043,56)+44*G(0,405,27,24)+33*G(32,419,15,16)-15*G(26,432,12,5)-5*G(49,422,5,15)
  z+=16*G(0,432,10,11)-7*G(49+.68*(y-425),460,7,38)
  z+=24*G(0,472,72,24)+14*G(70,497,33,40)-10*G(0,502,54,4)+9*G(0,514,46,9)-9*G(0,533,57,13)
  z+=10*G(0,574,78,42)
  q=(x-73)/35
  if abs(q)<1.45:
   e=1-q*q;dy=y-331+2*q
   z+=G(73,329,34,14)*10+max(0,min(1,(1.42-abs(q))*3))*(4*exp(-((dy+max(e,0)*13+3)/3)**2)-3*exp(-((dy+max(e,0)*14+8)/3)**2)+3*exp(-((dy-max(e,0)*7-2)/3)**2))
  z-=2*G(65,245+sin(x*.04)*2,73,2)+2*G(53,210+x*.06,68,2)
 # Short swept tufts and a fuller front at the part
 hair=max(0,min(1,(144+min(155,max(0,abs(s)-165)*1.62)-y)/33))
 if hair:
  tuft=sin(.132*s-.17*y+1.7*sin(.032*s+.029*y))+.57*sin(.31*s-.35*y)+.29*sin(.49*s-.12*y)
  if abs(s)>252:tuft*=.21+.23*sin(.04*s+.013*y)**2
  z+=hair*cos(a)*(8+tuft*1.55)
  X+=hair*(sin(a)*(4+tuft*1.7)-7)
  y-=hair*(3+min(1,w/120)*(tuft*2.3+5*sin(a*2)+7*cos(3*a+y*.033)))
  X-=hair*8*exp(-((y-84)/58)**2-(a/.82)**2)
  z+=hair*12*exp(-((y-89)/38)**2-(a/.88)**2)
 beard=max(0,min(1,(y-531+min(127,abs(s)*.63))/28))*max(0,min(1,(291-abs(s))/75))
 y-=max(0,y-592)*.13
 tufts=beard*(5+2.8*sin(a*34+y*.017)+2*sin(a*19-y*.052)+1.6*cos(a*52+y*.13))
 z+=tufts*cos(a)+beard*6*exp(-((y-540)/86)**2-(a/.93)**2)
 X+=(tufts+beard*6)*sin(a)
 # Lift the jaw behind the ear
 y-=max(0,y-444)*(.5-.5*cos(a))*.42*max(0,min(1,(abs(s)-105)/180))*min(1,w/72)
 return point(X+offset*sin(a),y,z+offset*cos(a))
def portraitMat(code,file):
 m=mat(code);tree=m.node_tree
 tex=tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(os.path.abspath(file+'.jpg'));tex.image.pack()
 tree.links.new(tex.outputs['Color'],tree.nodes['Principled BSDF'].inputs['Base Color'])
def truncation(s):
 def ease(t):
  t=max(0,min(1,t))
  return t*t*(3-2*t)
 a=abs(s)/200
 return 665-108*ease((a-.5)/1.16)-87*ease((a-1.53)/1.23)
def sculpt_price(h,neck):
 global throatRings
 portraitMat('fffdfd','auricle');portraitMat('fffdfc','neck');portraitMat('fffdfa','dermis');portraitMat('fffdfb','ocular')
 S=list(range(-628,-240,6))+list(range(-240,-60,2))+list(range(-60,61))+list(range(62,241,2))+list(range(246,628,6))
 Y=[35]+list(range(38,278,4))+list(range(278,448,2))+list(range(448,663,3))+[664,668]
 prev=None
 for y in Y:
  row=[]
  for s in S:
   elevation=y-(668-truncation(s))*max(0,(y-402)/266)
   row.append(put(surface(s,elevation),h,(s+628)/1256,1-elevation/700))
  if prev:stitch(prev,row,'fffdfa')
  prev=row
 # Continue the jaw ring into the sternomastoid and nape. Coordinates are
 # scaled here once for the neck. The head ring is scaled in refinePrice.
 throatRings=(prev,len(S))
 anchor=[surface(s,truncation(s)) for s in S]
 for k in range(1,19):
  t=(k/18)**1.46;row=[]
  for s,(ax,ay,az) in zip(S,anchor):
   a=s/200;ax*=.855;ay=1.65+(ay-1.66)*.82;az*=.849
   back=(1-cos(a))*.5
   y=ay+(1.429-ay)*t+.014*sin(t*pi)*(1-back)**3
   ridge=.005*exp(-((abs(a)-1.81+1.19*t)/.18)**2)
   turn=1-(1-t)**(3.7-1.78*back)
   w=.065+.02*t**3+ridge
   x=ax+(w*sin(a)-ax)*turn
   z=az+((-.006-(.072+.019*t**3+ridge)*cos(a))-az)*turn
   row.append(put((x,y,z),mix(neck,h,1-min(1,t*1.65)),(s+628)/1256,t))
  stitch(prev,row,'fffdfc')
  prev=row
 rng=random.Random(624)
 for j in (-1,1):
  eye=bone('Eye'+str(j),surface(j*81,328),h)
  prev=None
  for k in range(13):
   t=k/12;row=[]
   for l in range(49):
    q=l/24-1;e=1-q*q;y=331-2*q+(-11.9+20.9*t)*e**.79;s=j*(79+38*q)
    row.append(put(surface(s,y,1.1+2.75*e*sin(pi*t)),eye,.5+q*.5,1-(y-308)/40))
   if prev:stitch(prev,row,'fffdfb',False)
   prev=row
  # Tear line and eyelashes anchored to the upper orbital rim.
  for k,color in [(0,'362c26'),(1,'a06756')]:
   pts=[];radii=[]
   for l in range(33):
    q=l/16-1;f=(1-q*q)**.79
    pts.append(surface(j*(79+38*q),331-2*q+(-11.9+20.9*k)*f,2.2))
    radii.append(.00009+.00048*f)
   cord(color,h,pts,radii,6)
  # Sculpted helix, concha and tragus
  prev=None
  for k in range(28):
   r=(k+.002)/28;row=[]
   for l in range(48):
    a=l*pi/24;u=r*cos(a);v=r*sin(a)
    rise=12*exp(-((r-.84)/.13)**2)+9*exp(-((r-.48+.13*sin(3*a)+.11*v)/.13)**2)-10*exp(-(r/.32)**2)
    row.append(put(point(j*(192+22*u-10*v+.64*rise),387+66*v,-18-43*u+rise+15*v),h,l/48,r))
   if prev:stitch(prev,row,'fffdfd')
   prev=row
  # Continuous recessed backing, extending into the skull at the root.
  inner=[put(point(j*(178+23*cos(l*pi/24)),389+60*sin(l*pi/24),-8-24*cos(l*pi/24)+11*sin(l*pi/24)),h,l/48,.68) for l in range(48)]
  stitch(prev,inner,'fffdfd')
  center=put(point(j*177,389,-10),h,.5,.38)
  for l in range(48):
   F.append((inner[l],inner[(l+1)%48],center));M.append('fffdfd')
  form('a06756',h,point(j*182,397,13),(.004,.009,.006))
  # Layered groom. Ribbons taper to submillimetre tips. Sweep around the skull normal.
  for i in range(3420):
   r=rng.uniform
   if i<1250:
    s=r(0,266);y=r(529-min(.7*s,119),truncation(s)-7);ds=r(-15,8)+5*sin(s*.1);dy=r(15,35)
    lift=r(4,13); grey=.104+.14*exp(-((y-630)/56)**2-(s/89)**2)
   elif i<1520:
    s=r(1,96);y=r(446+.28*s,470+.23*s);ds=r(6,19);dy=r(16,29)
    lift=r(6,14);grey=.13
   elif i<1650:
    s=r(36,124);y=312-.18*s+r(-6,5);ds=r(8,18);dy=r(-8,-2)+.13*(s-80)
    lift=r(2,5);grey=.02
   else:
    s=r(0,344) if i<2960 else r(314,628)
    y=r(42,140 if s<167 else min(263,142+1.52*(s-167)) if s<344 else 326+max(0,s-414)*.61)
    ds=-j*r(45,96) if s<167 else r(14,41);dy=-min(y-36,r(14,35))
    if s>344:dy=r(10,27);ds=r(2,21)
    lift=r(15,33) if s<170 else r(3,10);grey=.05 if s<170 else .25
   color=rng.choice(['796a5b','998b78','64594f']) if rng.random()<grey else rng.choice(['231e1b','362c26','53463c','2c241f'])
   prev=None;phase=r(0,6);width=r(.38,.94) if i<1650 else r(.67,1.55)
   for t in (0,.23,.5,.75,1):
    sr=j*(s+ds*t+2*sin(6*t+phase));yr=min(truncation(sr),y+dy*t)
    depth=-1+lift*sin(2.28*t)+2*t
    mid=Vector(surface(sr,yr,depth))
    mid.y+=.00048*lift*sin(pi*t) if i>=1650 and s<344 else -.00032*max(0,y+dy*t-truncation(sr))
    side=Vector((cos(sr/200)*dy,ds*j,sin(sr/200)*dy)).normalized()*.00047*width*(1-.97*t)
    row=[put(mid+side*q,h,t,0) for q in (-1,1)]
    if prev:stitch(prev,row,color,False)
    prev=row

def softenNape():
 # Relax the transition along the neck, retaining the chin and beard profile.
 last,n=throatRings
 for j,i in enumerate(last):
  amt=max(0,min(1,(abs((U[i][0]-.5)*1256)-150)/172))
  if not amt:continue
  strip=[i+k*n for k in range(-17,10)]
  pts=[Vector(V[k]) for k in strip]
  for k in range(3):
   pts=[pts[0]]+[(p+r)*.25+q*.5 for p,q,r in zip(pts,pts[1:],pts[2:])]+[pts[-1]]
  for idx,p in zip(strip,pts):
   V[idx]=tuple(Vector(V[idx]).lerp(p,amt))
