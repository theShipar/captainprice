# Fictional prop silhouettes. Z runs along the side elevation.
def prop(i,name,L):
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
  rail(.048,.229,.016,.023,rubber)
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
   rail(-L,-.168,0,.032,graphite)
   for j in range(6):
    a=j*pi/3;cord(metal,None,[(.064*sin(a),.064*cos(a),-L),(.064*sin(a),.064*cos(a),-.18)],.018,18)
   for z in [-L+.026,-L+.158,-.367,-.261]:rail(z,z+.048,0,.091,color)
   for s in [-1,1]:
    for k in range(5):pin(bronze,s*.09,.019,-.258+k*.026,.007,.014)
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
   panel(end-.012,end+.014,.058,.033,.02,graphite)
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
 if i in [3,4]:panel(-.206,-.062,-.135,.109,.162,graphite)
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
 feedDetail(i)
 finish(name+'Feed',.001);export()
for i,name,L in [(1,'Mako',.425),(2,'Breach',.787),(3,'Goliath',.746),(4,'Reactor',.813),(5,'Kite',.195),(6,'Kestrel',.885),(7,'Tempest',.684)]:prop(i,name,L)
