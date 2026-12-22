# Drape over limb envelopes. The compressed side of each bend carries more folds.
def tailored(c,weight,stations,n=0,fold=0):
 from bisect import bisect_right
 side=1 if stations[0][1]>0 else -1
 arm=stations[0][0]>.8
 ys=[r[0] for r in stations];rows=[]
 for l in range(88):
  y=ys[0]+(ys[-1]-ys[0])*l/87
  i=min(len(ys)-2,bisect_right(ys,y)-1)
  t=(y-ys[i])/(ys[i+1]-ys[i])
  a,b,d,e=[stations[max(0,min(k,len(ys)-1))] for k in [i-1,i,i+1,i+2]]
  rows.append([y]+[B+t*(1-t)*((1-t)*(D-A)+t*(E-B))*.5+(D-B)*t*t*(3-2*t) for A,B,D,E in zip(a[1:],b[1:],d[1:],e[1:])])
 # Compression ridges terminate along the inside seam and around the cuff.
 folds=[(.985,.015,.008,2.2), (1.023,-.021,.006,1.4),(1.071,.041,.010,.7),(1.099,.023,.008,1.8),(1.153,-.034,.006,-1),(1.247,-.035,.004,1.3),(1.359,.039,.004,.4)] if arm else [(.19,-.014,.005,.8),(.216,.013,.008,1.9),(.278,.022,.005,2),(.38,-.04,.005,-.4),(.404,.028,.005,1.6),(.467,.032,.004,.9),(.57,.018,.007,.4),(.603,-.029,.009,-1),(.686,.035,.004,.6),(.788,-.048,.006,1.5)]
 def warp(x,y,z,a,k):
  q=a*side
  d=.0024*cos(5*q+y*12)+.0016*cos(8*q-y*21+.65*side)
  for h,tilt,size,seed in folds:
   if abs(y-h)>.105:continue
   phi=q+seed+.22*side
   delta=(y-h+tilt*sin(phi)+.006*sin(q*3+seed*5)+.003*side)/(.008+size*.64)
   d+=size*(.69+.31*cos(phi*2))*(exp(-delta**2)-.85*exp(-((delta-1.24)*1.5)**2))
  if not arm:
   x=side*.113+(x-side*.113)*(.912+.08*min(1,max(0,(y-.38)/.37)))
  return x+d*sin(a),y+.002*sin(q*3+y*24),z-d*cos(a)
 rings=loft(c,weight,rows,56,warp=warp)
 # Surface-following seams use identical skin weights to the garment.
 for u in ([5,21] if arm else [12,16]):
  for q in [0,1]:
   index=(side*u)%56
   pts=[]
   for ring in rings:
    x,z,y=V[ring[index]]
    pts.append((x+side*.0007,y,-z+.003*q))
   cord('41414a' if q else '191b23',lambda t:weight(ys[0]+(ys[-1]-ys[0])*t),pts,.0008 if q else .0013,4)
def collar(chest,cloth):
 def edge(a,t):
  h=1.344+t*(.209-.009*cos(a)-.023*max(cos(a),0)**4+.01*sin(a*2))
  return ((.159-.077*t+.033*t*t)*sin(a),h,.004-(.172-.057*t)*cos(a)-(.02+.011*sin(t*4))*max(0,cos(a))**2-.011*sin(2*a)*t+.0024*sin(6*a+17*t))
 prev=None
 for k in range(15):
  t=k/14
  row=[put(edge(.11+t*.52+(2*pi-.22-1.04*t)*i/84,t),chest,i/84,t) for i in range(85)]
  if prev:stitch(prev,row,cloth,False)
  prev=row
 cord('343746',chest,[edge(.63+(2*pi-1.26)*i/90,1) for i in range(91)],.0035)
 for j in [-1,1]:
  cord('16171c',chest,[edge(j*(.11+.52*t/20),t/20) for t in range(21)],.005)
  for i in range(20):
   x,y,z=edge(j*(.11+.52*i/20),i/20)
   pad('695e51',chest,(x-.004*j,y,z-.002),(.006,.0025,.005))
  cord('484751',chest,[edge(j*(.16+.52*t/20),t/20) for t in range(21)],.0013)
  cord('242531',chest,[edge(j*(.46+.52*t/20),t/20) for t in range(21)],.002)
 for i in range(4):
  def wrap(x,y,z,a,k):
   front=max(0,cos(a))
   bunch=.0025*sin(8*a+k*.91+i)+.002*sin(17*a-k*.6)
   return x,y-.049*front**2+.26*x*(-1)**i+.006*sin(a*4+i)+bunch,z-front*(.012+.005*sin(a*4+k*.21)+bunch+.003*(3-i))
  loft(['403c27','4e492f','49432e','403c27'][i],chest,[(1.419+.025*i+t,0,-.041,.082+r,.099+r) for t,r in [(0,0),(.009,.009),(.016,.012),(.021,.008),(.027,.01),(.039,.005),(.047,-.007)]],50,.018,warp=wrap)
 # Bunched scarf on the nape
 for h in range(3):
  loft(['48432d','383522','514b32'][h],chest,[(1.414+.021*h+t,0,.008,.148+r,.145+r) for t,r in [(0,-.009),(.006,.001),(.014,.006),(.023,.006),(.032,.001),(.034,-.006),(.029,-.022)]],52,.019,arc=(1.4,4.88),warp=lambda X,Y,Z,a,k:(X*(1-.31*max(0,sin(a)**2-.63)*2.7),Y+.012*sin(a*4+h)+.003*sin(a*9+k),Z-.055*abs(sin(a))**5))
def rigDetails(chest,root):
 # Bound pouch flaps and double seams, bartacks on the webbing and radio strain relief.
 for i in [-1,0,1]:
  x=.108*i
  for j in [-1,1]:
   cord('463d35',chest,[(x+.046*j,1.165,-.278),(x+.045*j,1.105,-.284),(x+.036*j,1.096,-.285),(x,1.096,-.286)],.0025)
   for t in range(14):
    pad('927c60',chest,(x+.04*j,1.102+t*.0048,-.285),(.001,.0028,.001))
   for t in range(4):
    pad('45403a',chest,(x+.032*j,1.21+t*.012,-.255),(.008,.006,.004))
  pad('2b2927',chest,(x,1.082,-.295),(.037,.031,.005))
  pad('705c48',chest,(x,1.086,-.299),(.024,.019,.004))
  cord('423931',chest,[(x-.043,1.018,-.268),(x,1.014,-.273),(x+.043,1.018,-.268)],.002)
 for j in [-1,1]:
  pad('302a26',root,(.099*j,.909,-.158),(.055,.07,.017))
  for k in [-1,1]:
   pad('554939',root,(j*.099+k*.022,.909,-.168),(.004,.068,.006))
 for i in range(10):
  pad('3d3834',chest,(-.182,1.354+i*.0035,-.154),(.021,.002,.02))
 cord('17181a',chest,[(-.181+.061*t,1.283-.021*sin(pi*t)+.024*t,-.209-.015*sin(pi*t)) for t in [i/40 for i in range(41)]],.0034)
 for i in range(39):
  t=i/40
  form('302d2a',chest,(-.181+.061*t,1.283-.021*sin(pi*t)+.024*t,-.209-.015*sin(pi*t)),(.001,.0047,.0047),n=5)

def harness(chest):
 # Arc-length rows from the front binding over each shoulder to the back panel.
 rowPath=[(1.308,.107,-.172),(1.342,.122,-.169),(1.384,.139,-.138),(1.424,.155,-.098),(1.45,.166,-.062),(1.46,.164,-.032),(1.461,.161,.004),(1.442,.154,.045),(1.418,.143,.086),(1.372,.129,.137),(1.307,.111,.159)]
 for j in [-1,1]:
  def at(t,u,r):
   k=min(len(rowPath)-2,int(t))
   v=t-k
   y,x,z=[a*(1-v)+b*v for a,b in zip(rowPath[k],rowPath[k+1])]
   dz=rowPath[k+1][2]-rowPath[k][2];dy=rowPath[k+1][0]-rowPath[k][0]
   length=math.hypot(dy,dz)
   return (j*(x+u),y+dz*r/length-u*.29,z-dy*r/length+u*.24)
  def strip(t1,t2,width,depth,c):
   prev=None
   for i in range(31):
    t=t1+(t2-t1)*i/30
    row=[put(at(t,u*width,depth+v),chest,k/10,i/30) for k,(u,v) in enumerate([(-1,-.011),(-1,0),(-.91,.004),(-.55,.005),(0,.006),(.55,.005),(.91,.004),(1,0),(1,-.011),(0,-.014)])]
    if prev:stitch(prev,row,c)
    else:F.append(tuple(row));M.append(c)
    prev=row
   F.append(tuple(prev));M.append(c)
  strip(0,10,.039,.006,'292626')
  strip(.12,9.93,.03,.012,'453f39')
  for sign in [-1,1]:
   cord('64594c',chest,[at(.18+i*.119,sign*.026,.0175) for i in range(82)],.0013,5)
  for k in [.32,1.05,1.91,2.86,3.54,4.24,7.13,7.8,8.46,9.12]:
   strip(k,k+.39,.034,.019,'383432' if k!=2.86 else '252423')
   cord('695f54',chest,[at(k+.035,u*.008,.024) for u in range(-4,5)],.001,5)
  for k in [2.71,3.29]:
   cord('686052',chest,[at(k,u*.009,.029) for u in range(-4,5)],.003,8)
  for sign in [-1,1]:cord('484139',chest,[at(k,sign*.036,.029) for k in [2.71,2.9,3.1,3.29]],.003,8)
 # PTT and coiled cable seated against left strap.
 pad('211f1f',chest,(-.163,1.32,-.18),(.054,.098,.049),.73)
 for j in [-1,1]:
  cord('393735',chest,[(-.163+j*.022,1.28,-.204),(-.163+j*.022,1.354,-.204),(-.163+j*.015,1.363,-.204),(-.163,1.363,-.204)],.0018)
  for k in [1.282,1.356]:form('746956',chest,(-.163+j*.018,k,-.206),(.0023,.0023,.0019),n=7)
  # reinforced stitching on the shoulder webbing
  for sign in [-1,1]:
   for n in range(48):
    t=.31+n*.081
    cord('776954',chest,[at(t,sign*.021,.019),at(t+.046,sign*.021,.019)],.00065,4)
 for j in [-1,1]:
  for k in [-1,1]:
   cord('534d46',chest,[(j*.076,1.309+.037*k,-.195),(j*.032,1.309+.037*k,-.196),(0,1.309+.037*k,-.196)],.0015)

 for k in range(6):pad('45403a',chest,(-.164,1.319+k*.006,-.207),(.034,.0024,.003))
 pad('615747',chest,(-.163,1.295,-.208),(.022,.013,.003))
 cord('181719',chest,[(-.159+.036*sin(t*pi)+.004*sin(t*126),1.27+.127*t,-.204-.009*sin(t*pi)+.004*cos(t*126)+.075*t*t) for t in [i/180 for i in range(181)]],.0032)
def kneeShell(x,knee):
 for h,w,depth,c in [(.085,.07,.161,'262420'),(.079,.065,.169,'433e37'),(.072,.059,.177,'332f2c')]:
  prev=None
  for k in range(25):
   v=k/12-1;row=[]
   for i in range(25):
    u=i/12-1
    row.append(put((x+w*u*(1-.14*v**4),.505+h*v*(1-.11*u**4),-depth+.031*u*u+.013*v*v),knee,i/24,k/24))
   if prev:stitch(prev,row,c,False)
   prev=row
 for j in [-1,1]:
  for v in [-1,0,1]:
   form('1a1918',knee,(x+j*.049,.505+v*.051,-.159+.006*abs(v)),(.007,.007,.006),n=9)
   form('685a4c',knee,(x+j*.049,.505+v*.051,-.163+.006*abs(v)),(.0036,.0036,.0036),n=8)
