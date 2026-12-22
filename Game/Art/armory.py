exec(open("kite.py").read())
# Fictional prop silhouettes. Z runs along the side elevation.
def prop(i,name,L):
 if i==5:return kite()
 start(name)
 color=['', '393e40','53483a','495044','363e46','353638','575747','3b4647'][i]
 pistol=i==5;rotary=i==4;long=i==6
 def rail(z,end,y,r,c):cord(c,None,[(0,y,z),(0,y,end)],r,20)
 def panel(z,end,y,h,w,c,x=0,b=.009):
  profile(c,w,[(z+b,y-h),(end-b,y-h),(end,y-h+b),(end,y+h-b),(end-b,y+h),(z+b,y+h),(z,y+h-b),(z,y-h+b)],x)
 # Contoured grip, trigger guard and frame
 profile(graphite,.053,[(-.043,-.009),(.041,-.003),(.024,-.056),(.074,-.164),(.018,-.184),(-.017,-.083),(-.041,-.061)])
 for s in [-1,1]:
  profile(rubber,.004,[(-.018,-.065),(.02,-.065),(.06,-.159),(.024,-.171)],s*.027)
  for k in range(9):
   y=-.072-k*.01;z=-.012+k*.004
   profile(color,.004,[(z,y),(z+.029,y-.004),(z+.029,y-.006),(z,y-.003)],s*.03)
 profile(graphite,.016,[(-.114,-.028),(-.102,-.068),(-.046,-.075),(-.02,-.043),(-.016,-.07),(-.04,-.085),(-.108,-.08),(-.125,-.03)])
 profile(bronze,.012,[(-.064,-.02),(-.052,-.023),(-.055,-.058),(-.074,-.069),(-.062,-.052)])
 panel(-.19 if pistol else -.26,.063,-.002,.036,.069,graphite)
 if not pistol:
  if not rotary:rail(.048,.229,.016,.023,rubber)
  if i==1:
   for y in [.015,-.057]:rail(.074,.263,y,.008,metal)
   panel(.251,.272,-.022,.066,.04,rubber)
  elif i!=4:
   profile(color,.064,[(.126,.044),(.303,.057),(.337,.044),(.331,-.11),(.311,-.112),(.232,-.045),(.189,-.022),(.142,-.021)])
   panel(.313,.341,-.031,.088,.071,rubber)
   for s in [-1,1]:
    panel(.16,.307,.032,.02,.012,graphite,s*.034)
    for k in range(4):pin(rubber,s*.037,.002,.2+k*.027,.008,.009)
  if rotary:
   # Keep the motor, guard, handle and ammunition box on the stationary frame.
   panel(-.256,.035,.005,.069,.145,color,b=.018)
   rail(.02,.116,.009,.061,graphite)
   for z in [.038,.058,.078,.098]:rail(z,z+.009,.009,.065,metal)
   rail(.113,.121,.009,.049,rubber)
   rail(-.294,-.193,0,.103,graphite)
   for z in [-.298,-.219]:rail(z,z+.012,0,.107,metal)
   for side in (-1,1):
    panel(-.202,.021,.012,.044,.012,metal,side*.076)
    panel(-.18,-.054,.014,.028,.009,rubber,side*.083)
    for k in range(8):
     z=-.17+.014*k
     panel(z,z+.005,.014,.021,.004,graphite,side*.089,.001)
    for z in [-.194,-.034,.006]:
     pin(highlight,side*.085,.035,z,.007,.009)
     pin(rubber,side*.09,.035,z,.003,.002)
    for z in [-.276,-.236]:
     pin(highlight,side*.104,.012,z,.008,.009)
    profile(graphite,.021,[(-.446,-.077),(-.417,-.113),(-.255,-.113),(-.224,-.051),(-.25,.033),(-.282,.03),(-.311,-.07)],side*.106)
    panel(-.399,-.296,-.092,.008,.003,'ef6119',side*.117,.003)
   pin(rubber,0,-.089,-.418,.022,.224)
   panel(-.166,-.013,.079,.019,.075,graphite)
   for k in range(7):panel(-.153+k*.019,-.141+k*.019,.099,.005,.072,metal,b=.002)
   finish('ReactorHousing',.002)
   # Independent spindle, centred on the local Z axis.
   rail(-L+.042,-.286,0,.028,rubber)
   for j in range(6):
    a=j*pi/3
    x,y=.061*sin(a),.061*cos(a)
    def sleeve(z,end,r,c):cord(c,None,[(x,y,z),(x,y,end)],r,28)
    sleeve(-L,-.287,.017,metal)
    sleeve(-L,-L+.061,.021,graphite)
    sleeve(-L-.001,-L+.001,.013,'08090a')
    for z in [-L+.009,-L+.021,-.393,-.379]:sleeve(z,z+.006,.022,highlight)
   for z,w in [(-L+.042,.035),(-L+.172,.025),(-.369,.047)]:
    rail(z,z+w,0,.086,graphite)
    for edge in [z,z+w-.005]:rail(edge,edge+.005,0,.088,metal)
    for k in range(12):
     a=k*pi/6
     cord(highlight,None,[(r*sin(a),r*cos(a),z+w/2) for r in [.084,.089]],.0045,10)
   rail(-L+.036,-L+.051,0,.029,metal)
   finish('ReactorRotor',.001)
  else:
   rail(-L,-.156,.023,.019 if i!=2 else .024,graphite)
   rail(-L,-L+.074,.023,.024 if long else .028,metal)
   for k in range(4):rail(-L+.077+k*.009,-L+.081+k*.009,.023,.022,rubber)
   end=-L*(.61 if long or i==2 else .77)
   if i in [2,7]:
    rail(-L+.065,-.204,-.028,.019,metal)
    panel(-.473,-.237,-.029,.038,.073,color)
    for k in range(14):panel(-.456+k*.014,-.45+k*.014,-.031,.039,.077,rubber,b=.002)
   else:
    panel(end,-.168,.016,.045,.073,color)
    for s in [-1,1]:
     for k in range(6):
      z=end+.012+k*(-.185-end)/6
      panel(z,z+(-.185-end)/8,.022,.014,.006,rubber,s*.037,.005)
   for k in range(int((.033-end)/.016)):
    z=end+.016*k;panel(z,z+.011,.065,.007,.05,graphite,b=.002)
   if long:
    rail(end-.057,end+.015,.023,.031,graphite)
    for z in [end-.049,end-.031,end-.013]:rail(z,z+.006,.023,.032,metal)
    for side in [-1,1]:
     panel(end,-.245,-.008,.011,.008,graphite,side*.038)
     for k in range(8):
      z=end+.012+k*.034
      panel(z,z+.025,-.008,.005,.004,'111317',side*.042,.003)
    panel(-.222,-.093,-.037,.019,.072,graphite)
   else:panel(end-.012,end+.014,.058,.033,.02,graphite)
  if i==3:
   for j in range(11):
    z=-.13;y=-.016-.0018*j*j;x=.055+.013*j
    cord(bronze,None,[(x,y,z+.036),(x,y,z-.024),(x,y,z-.046)],[.008,.008,.001],10)
 else:
  panel(-.19,.05,.052,.007,.052,rubber)
  for z in [-.184,.032]:panel(z,z+.013,.069,.013,.019,metal,b=.003)
 for s in [-1,1]:
  for z in [-.168,-.116,.02]:
   pin(rubber,.036*s,-.009,z,.008,.008);pin(highlight,.041*s,-.009,z,.004,.004)
  panel(-.104,-.06,-.004,.006,.014,bronze,s*.037,.002)
  for k in range(3):
   z=-.174+k*.011;profile('ef6119',.005,[(z,-.018),(z+.006,-.018),(z+.019,.002),(z+.013,.002)],s*.036)
 finishProp(i,L)
 receiverSculpt(i,L)
 finish('Frame',.0022)
 panel(-.199 if pistol else -.255,.058,.036,.029,.076,color)
 for s in [-1,1]:
  panel(-.143,-.05,.037,.015,.006,rubber,s*.039)
  for k in range(7):
   z=.044-k*.009;profile(graphite,.008,[(z,.018),(z+.003,.018),(z+.011,.049),(z+.008,.049)],s*.038)
 movingLatch(i)
 finish(name+'Slide',.001)
 if rotary:
  panel(-.201,-.048,-.154,.098,.162,graphite,b=.018)
  for y in [-.069,-.234]:panel(-.206,-.042,y,.01,.177,metal,b=.006)
  for side in [-1,1]:
   panel(-.182,-.069,-.148,.062,.009,rubber,side*.082)
   for k in range(4):
    z=-.17+.027*k
    panel(z,z+.011,-.148,.053,.01,color,side*.089,.004)
   panel(-.155,-.096,-.071,.017,.011,'555753',side*.09,.005)
   pin(bronze,side*.097,-.072,-.125,.005,.004)
 elif long:
  profile(graphite,.054,[(-.211,-.024),(-.107,-.024),(-.111,-.153),(-.124,-.166),(-.216,-.162),(-.221,-.14)])
  panel(-.224,-.106,-.161,.008,.061,rubber,b=.004)
  for side in [-1,1]:
   for k in range(3):
    z=-.199+k*.031
    profile('161719',.004,[(z,-.062),(z+.016,-.062),(z+.012,-.148),(z-.004,-.148)],side*.027)
 elif i==3:panel(-.206,-.062,-.135,.109,.162,graphite)
 elif i==7:
  pin(graphite,0,-.147,-.165,.109,.152)
  for s in [-1,1]:
   pin(metal,.077*s,-.147,-.165,.086,.012)
   for k in range(10):pin(rubber,.084*s,-.147+.067*cos(.628*k),-.165+.067*sin(.628*k),.009,.009)
 elif i==5:
  profile('232529',.039,[(-.01,-.057),(.023,-.053),(.07,-.161),(.023,-.178)])
  panel(.014,.078,-.175,.012,.064,rubber)
 elif i==2:
  profile('292c30',.061,[(-.207,-.036),(-.105,-.036),(-.116,-.179),(-.22,-.17)])
  for s in (-1,1):
   for k in range(4):
    z=-.198+.021*k
    profile('141619',.004,[(z,-.062),(z+.01,-.062),(z+.003,-.148),(z-.007,-.148)],s*.032)
  panel(-.223,-.112,-.174,.009,.069,rubber)
 else:
  n=9 if i==1 else 5
  for k in range(n):
   y=-.044-.024*k;z=-.158-.00073*k*k;d=.033 if i==1 else .049
   profile(graphite,.045,[(z-d,y),(z+d,y),(z+d-.0016*k,y-.027),(z-d-.0016*k,y-.027)])
   panel(z-d-.002,z+d+.002,y,.003,.049,metal,b=.002)
 if not (rotary or long):feedDetail(i)
 finish(name+'Feed',.001);export()
for i,name,L in [(1,'Mako',.425),(2,'Breach',.787),(3,'Goliath',.746),(4,'Reactor',.813),(5,'Kite',.195),(6,'Kestrel',.885),(7,'Tempest',.684)]:prop(i,name,L)
