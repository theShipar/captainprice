# Visual accents shared by the prop family. Blender bakes edge breaks into each GLB.
def finishProp(i,length):
 def contour(z,y,w,h,x,d,c,r=.002):
  r=min(r,w*.21,h*.21)
  profile(c,d,[(z-w/2+r,y-h/2),(z+w/2-r,y-h/2),(z+w/2,y-h/2+r),(z+w/2,y+h/2-r),(z+w/2-r,y+h/2),(z-w/2+r,y+h/2),(z-w/2,y+h/2-r),(z-w/2,y-h/2+r)],x)
 def socket(x,y,z,s,r):
  pin('111317',s*x,y,z,r,.003)
  pin('5d5c5b',s*(x+.002),y,z,r*.73,.002)
  cord('131419',None,[(s*(x+.003),y,z),(s*(x+.004),y,z)],r*.41,6)
 for s in [-1,1]:
  # Selector markings, grip cheek, controls, recessed sockets.
  contour(-.016,-.016,.067,.023,s*.035,.006,'242628',.006)
  socket(.039,-.015,-.004,s,.009)
  profile('69625a',.007,[(-.005,-.019),(.002,-.01),(.027,-.03),(.017,-.033)],s*.043)
  for k in range(3):pin('baa788',s*.039,-.025+k*.008,-.032,.0018,.003)
  if i!=4:
   for k in range(10):
    y=-.078-k*.008
    contour(.012+k*.0038,y,.036,.003,s*.026,.004,'343230')
  for z in [-.165,-.142,-.12]:
   socket(.041,.004,z,s,.0047)
  if i!=5:
   # Contoured charging wings, side ledges and recessed upper housing.
   contour(.056,.049,.037,.023,s*.038,.024,'272729',.005)
   for k in range(4):contour(.047+.005*k,.048,.0025,.018,s*.051,.003,'121314')
   contour(-.061,.06,.209,.01,s*.032,.01,'595857')
   contour(-.137,.032,.124,.025,s*.041,.006,'131516',.01)
   contour(-.133,.031,.096,.017,s*.045,.003,'555658')
   contour(-.158,.032,.038,.012,s*.047,.003,'242322')
   contour(-.048,.031,.032,.023,s*.045,.012,'454445')
   socket(.052,.031,-.048,s,.008)
   contour(-.203,-.017,.043,.028,s*.036,.005,'303135')
   for k in range(5):contour(-.215+.006*k,-.017,.0028,.023,s*.039,.003,'4c4d50')
   if i not in [1,4]:
    profile('24262b',.007,[(.15,.033),(.16,.045),(.282,.045),(.307,.022),(.29,.005),(.176,.007)],s*.038)
    profile('393c3e',.004,[(.162,.034),(.268,.036),(.284,.016),(.184,.015)],s*.042)
    for z in [.169,.274]:socket(.045,.027,z,s,.006)
    for k in range(5):contour(.232+.013*k,.026,.006,.013,s*.044,.003,'111214')
   if i not in [4,2,7]:
    for z in [-length*.58,-.262]:socket(.046,-.014,z,s,.005)
   if i==0:
    for k in range(5):
     z=-.474+k*.046
     contour(z,.017,.039,.013,s*.047,.004,'121316',.006)
     contour(z,.021,.032,.0016,s*.049,.002,'514f4d')
    for k in range(9):
     contour(-.484+k*.027,-.027,.018,.004,s*.043,.003,'1b1b1d')
  else:
   for k in range(6):contour(-.178+k*.007,.029,.0035,.037,s*.039,.005,'191919')
 if i!=5:
  for k in range(4):
   z=.082+.009*k
   cord('1d1d1d',None,[(0,.021,z),(0,.021,z+.005)],.031,32)
  # Textured butt pad and a fluted muzzle.
  if i not in [1,4]:
   for k in range(16):
    z=.32 if i==0 else .34
    contour(z,.034-.009*k,.007,.004,0,.066,'353539')
  if i!=4:
   for k in range(10):
    a=k*pi/5
    d=[.025,.028,.028,.028,0,0,.024,.028][i]
    cord('17181a',None,[(d*sin(a),.02+d*cos(a),-length+.01),(d*sin(a),.02+d*cos(a),-length+.05)],.0035,10)
   cord('08090a',None,[(0,.02,-length-.001),(0,.02,-length+.001)],.016,32)
def feedDetail(i):
 if i in [0,1,6]:
  for side in (-1,1):
   for z0 in [-.025,.001,.024]:
    for k in range(5):
     y=-.074-k*.03
     z=-.155+z0-.00138*(k+1)**2
     x=side*(.028 if i==0 else .023)
     profile('161719',.002,[(z-.008,y),(z+.008,y),(z+.005-.0027*k,y-.024),(z-.011-.0027*k,y-.024)],x)
 if i in [3,4]:
  for s in [-1,1]:
   for k in range(4):
    z=-.187+.034*k
    profile('484b4a',.009,[(z,-.045),(z+.008,-.045),(z+.008,-.214),(z,-.214)],s*.082)

def receiverSculpt(i,L):
 # Offset cheek, recessed side facets and fasteners. Keep the optic window clear.
 if i==5:
  for s in (-1,1):
   profile('292b30',.006,[(-.18,.019),(-.167,.044),(.033,.044),(.048,.026),(.027,.015),(-.15,.01)],s*.038)
   for j in range(8):
    z=.038-j*.007
    profile('101317',.003,[(z,.009),(z-.008,.042),(z-.012,.042),(z-.004,.009)],s*.042)
  return
 if i==4:return
 for s in (-1,1):
  profile('292d32',.013,[(.08,.044),(.061,.059),(-.015,.056),(-.033,.02),(-.016,.006),(.064,.011)],s*.04)
  profile('171b20',.007,[(.064,.036),(.056,.047),(-.006,.045),(-.013,.029),(-.005,.018),(.057,.021)],s*.047)
  pin('5c5956',s*.052,.032,.041,.007,.005)
  cord('101116',None,[(s*.055,.032,.041),(s*.056,.032,.041)],.004,6)
  profile('35383a',.018,[(-.213,-.007),(-.196,-.052),(-.108,-.061),(-.092,-.028),(-.107,-.014)],s*.033)
  profile('1a1c20',.004,[(-.19,-.018),(-.186,-.04),(-.121,-.047),(-.114,-.026)],s*.043)
  for k in range(6):
   z=-.183+.01*k
   profile('4d4c4b',.003,[(z,-.036),(z+.005,-.023),(z+.008,-.024),(z+.003,-.037)],s*.046)
  if i in (0,3,6):
   end=-.49 if i==0 else -L*.6
   cord('242628',None,[(s*.034,.046,end),(s*.034,.046,-.223)],.009,12)
   for k in range(8):
    z=end+(-.222-end)*(k+.5)/8
    profile('101317',.004,[(z-.01,.044),(z-.004,.051),(z+.009,.051),(z+.006,.044)],s*.044)
 # Recessed charging channel with a moving latch added to the slide mesh.
 profile('121417',.01,[(-.026,.056),(.008,.067),(.072,.059),(.08,.051),(.065,.045),(-.024,.046)],.046)
def movingLatch(i):
 if i not in (4,5):
  cord('383c40',None,[(.043,.05,.012),(.068,.05,.012)],.007,16)
  cord('1c1d20',None,[(.062,.05,.012),(.081,.05,.012)],.011,20)
  for k in range(4):pin('585753',.066+k*.004,.05,.012,.0114,.001)
