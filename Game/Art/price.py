# Mesh coordinates are in metres. Z decreases towards the face.
from math import exp,sqrt
def pad(c,b,p,size,r=.15):
 x,y,z=p;w,h,d=[a/2 for a in size];r=min(w,d,h)*r
 loft(c,b,[(y+sign*(h-t*r),x,z,w-(1-t)*r,d-(1-t)*r) for sign in [-1,1] for t in ([0,1] if sign<0 else [1,0])],16,power=.26)
exec(open('portrait.py').read())
exec(open("tailoring.py").read())
def priceGear(root,chest,neck,head):
 cloth='212739';web='413c36';pouch='6c5c4b';edge='534839';strap='302c29'
 collar(chest,cloth)
 rigDetails(chest,root)
 # Full cummerbund wraps the torso and joins both panels.
 for y in [1.055,1.107,1.159,1.211]:
  loft('36312b',chest,[(y+t,0,0,.196+r,.156+r) for t,r in [(0,0),(.004,.005),(.036,.005),(.041,0)]],52,power=.51)
 for s in [-1,1]:
  # Rounded fabric gusset under the arm, stitching and shoulder reinforcement.
  loft('333442',chest,[(y,s*x,0,w,d) for y,x,w,d in [(1.28,.149,.049,.102),(1.372,.153,.067,.136),(1.414,.152,.066,.114),(1.45,.146,.047,.076),(1.456,.14,.031,.048)]],32,.014)
  pad(strap,chest,(0,1.183,s*.138),(.355,.392,.087),.52)
  pad(web,chest,(0,1.191,s*.17),(.334,.351,.04),.54)
  for i in range(7):
   y=1.042+i*.047
   pad('514942',chest,(0,y,s*.195),(.352,.031,.015))
   for k in range(-3,4):pad(strap,chest,(k*.047,y,s*.204),(.003,.033,.003))
  for j in [-1,1]:
   for k in range(8):
    pad('332e2b',chest,(j*.166,1.031+k*.044,s*.187),(.015,.037,.029))
   cord('665b4f',chest,[(j*.158,1.014,s*.195),(j*.158,1.34,s*.195),(j*.14,1.357,s*.195),(0,1.357,s*.195)],.0024)
   cord(web,chest,[(j*.11,1.311,s*.16),(j*.156,1.416,s*.099),(j*.164,1.445,0)],[.039,.038,.036])
   pad(strap,chest,(j*.153,1.369,s*.134),(.076,.06,.04))
   for k in range(3):pad(web,chest,(j*.187,1.066+.06*k,s*.062),(.033,.037,.155))
  pad(web,root,(s*.194,.912,0),(.072,.118,.151),.64)
  for k in [-1,1]:
   pad('433a33',root,(s*.205,.919,k*.043),(.068,.106,.064),.58)
   pad('282622',root,(s*.239,.911,k*.043),(.013,.055,.031),.48)
   cord('62594c',root,[(s*.216,.865,k*.072),(s*.234,.88,k*.072),(s*.234,.957,k*.072)],.0019)
  pad(edge,root,(s*.206,.935,0),(.075,.059,.154))
  for k in range(3):pad(strap,root,(s*(.05+.05*k),.918,-.146),(.012,.078,.021))
 loft(strap,root,[(.87,0,0,.201,.16),(.942,0,0,.201,.16)],28,power=.72)
 for j in [-1,1]:
  pad('574e44',root,(j*.157,.914,-.134),(.007,.072,.031))
  for k in [0,1,2]:pad('48413a',root,(j*(.087+k*.027),.913,-.163),(.019,.052,.007))
 for j in range(19):
  a=.36+j*(2*pi-.72)/18
  x=.204*math.copysign(abs(sin(a))**.72,sin(a));z=-.163*math.copysign(abs(cos(a))**.72,cos(a))
  pad('292725',root,(x,.912,z),(.023,.084,.02),.58)
  cord('574d40',root,[(x,.88,z-.009),(x,.945,z-.009)],.0016)
 pad('23201e',root,(0,.911,-.169),(.087,.063,.021))
 for j in [-1,1]:
  for k in range(6):
   pad('615747',chest,(j*.151,1.17+.03*k,-.207),(.022,.019,.013))
  cord('292c31',chest,[(j*.204,1.104,-.061),(j*.219,1.207,-.101),(j*.181,1.332,-.125)],.014)
 for i in [-1,0,1]:
  x=i*.108
  pad('282724',chest,(x,1.169,-.225),(.087,.168,.055))
  # Soft pouch shells taper at their bound base and bulge around the magazine.
  loft(pouch,chest,[(y,x,-.231,w,d) for y,w,d in [(1.006,.042,.029),(1.012,.049,.037),(1.029,.051,.039),(1.071,.049,.039),(1.102,.051,.04),(1.142,.05,.038),(1.168,.047,.036)]],28,.013,power=.34)
  pad('5d5043',chest,(x,1.133,-.275),(.1,.078,.014),.64)
  pad(edge,chest,(x,1.101,-.287),(.034,.054,.012))
  pad(pouch,chest,(x,1.109,-.295),(.028,.023,.01))
  for s in [-1,1]:cord('af9471',chest,[(x+.043*s,1.021,-.27),(x+.043*s,1.166,-.272)],.0016)
 pad('171a1e',chest,(0,1.318,-.21),(.129,.072,.012))
 # Embroidered subdued Union patch, cut diagonals and double border.
 for j in [-1,1]:
  for k in [-1,1]:
   for t in [-1,1]:
    cord('867763',chest,[(j*.012,1.318+k*(.006+t*.0024),-.219),(j*.056,1.318+k*(.026+t*.0024),-.219)],.0015,5)
  cord('756853',chest,[(-.058,1.318+j*.029,-.218),(.058,1.318+j*.029,-.218)],.0016)
  cord('756853',chest,[(.058*j,1.289,-.218),(.058*j,1.347,-.218)],.0016)
 pad('87765f',chest,(0,1.318,-.219),(.115,.009,.003))
 pad('87765f',chest,(0,1.318,-.219),(.009,.059,.003))
 pad('232428',chest,(-.182,1.293,-.148),(.049,.151,.065),.6)
 cord('1c1c1f',chest,[(-.182,1.351,-.154),(-.182,1.544,-.123)],[.006,.004])
 cord('161619',chest,[(-.18+.024*sin(i*.175),1.331-i*.003,-.185-.006*sin(i*2)) for i in range(49)],.006)
 for i in [-1,0,1]:
  x=i*.108
  for k in range(4):pad('42392f',chest,(x,1.194+.015*k,-.254),(.074,.003,.002))
  for j in [-1,1]:
   pad('584835',chest,(x+j*.042,1.082,-.272),(.005,.131,.004))
   for k in range(22):pad('907a62',chest,(x+.037*j,1.025+.0064*k,-.273 if k<11 else -.283),(.001,.0032,.001))
  for s in [-1,1]:
   cord('463f39',chest,[(x+.036*s,1.19,-.255),(x+.036*s,1.239,-.255),(x+.029*s,1.25,-.255),(x,1.25,-.255)],.0022)
   cord('65584a',chest,[(x+.033*s,1.17,-.283),(x+.041*s,1.15,-.284),(x+.009*s,1.12,-.285)],.0016)
  pad('4c4035',chest,(x,1.086,-.301),(.027,.009,.006))
 for j in [-1,1]:
  for i in range(4):pad('817662',root,(j*(.045+i*.038),.914,-.164),(.005,.045,.003))
  pad('363332',chest,(j*.161,1.383,-.142),(.071,.069,.028))
  for k in [-1,1]:pad('736654',chest,(j*.161,1.383+.025*k,-.162),(.074,.009,.015))
 for k in range(7):pad('655846',chest,(-.181,1.254+.01*k,-.188),(.044,.003,.006))
 cord('1f1f1f',chest,[(-.161,1.325,-.181),(-.14,1.283,-.216),(-.119,1.277,-.228),(-.101,1.323,-.213),(-.132,1.419,-.131)],.007)
 sculpt_price(head,neck)
def uniform(j,hip,knee,foot,arm,fore,hand,armW):
 navy='22283a';rubber='282521'
 x=j*.113
 for y in [.435,.545]:
  loft(rubber,knee,[(y+t,x,-.02,.096+r,.112+r) for t,r in [(0,0),(.004,.003),(.029,.003),(.034,0)]],32)
  pad('302e28',knee,(x+j*.097,y+.017,-.052),(.014,.04,.049),.56)
 kneeShell(x,knee)
 if j==1:
  pad('504137',hip,(x+.118,.693,-.05),(.085,.188,.126),.67)
  pad('443a32',hip,(x+.133,.725,-.054),(.075,.093,.13),.58)
  for i in [-1,1]:
   cord('706354',hip,[(x+.161,.619,-.05+i*.05),(x+.168,.682,-.05+i*.055),(x+.166,.759,-.05+i*.05)],.0024)
  pad('312b27',hip,(x+.173,.696,-.053),(.009,.084,.04))
  for y in [.623,.753]:
   loft('463d34',hip,[(y+t,x,-.017,.108+.065*(y-.62),.132+.057*(y-.62)) for t in [0,.004,.032,.036]],36,warp=lambda X,Y,Z,a,k:(X,Y+.023*sin(a),Z))
   pad('242326',hip,(x+.062,y+.027,-.132),(.038,.041,.019))
   pad('524a41',hip,(x+.062,y+.027,-.143),(.022,.023,.007))
 if j<0:
  pad('282b39',hip,(x-.104,.692,-.024),(.053,.173,.134),.72)
  pad('343441',hip,(x-.114,.742,-.024),(.049,.065,.141),.58)
 for k in range(7):
  for j2 in [-1,1]:
   z=-.16+.009*k;y=.096+.014*k
   form('36302c',foot,(x+.048*j2,y,z),(.007,.007,.006),n=8)
   cord('776b58',foot,[(x+.048*j2,y,z),(x,y+.006,z-.018),(x-.048*j2,y+.014,z+.009)],.003)
  z=-.138+.012*k;y=.11+.012*k
  cord('675d49',foot,[(x-.053,y,z),(x,y+.01,z-.01),(x+.053,y+.015,z+.01)],.0036)
 # Toe cap welt, ankle quarters, speed hooks and a double sole.
 for y in [.038,.054,.062]:
  cord('2c2623',foot,[(x+.087*math.copysign(abs(sin(a))**.71,sin(a)),y,-.06-.16*math.copysign(abs(cos(a))**.71,cos(a))) for a in [i*pi/30 for i in range(61)]],.0025,6)
 for v in [-1,1]:
  cord('5c5145',foot,[(x+v*.081,.062,-.122),(x+v*.075,.102,-.128),(x+v*.065,.14,-.093),(x+v*.065,.186,-.05)],.003)
  cord('302927',foot,[(x+v*.079,.077,.025),(x+v*.082,.102,.021),(x+v*.076,.127,-.041),(x+v*.069,.179,-.065)],.007)
  for t in range(3):
   pad('2c2927',foot,(x+v*.073,.132+.016*t,.01),(.008,.009,.102),.55)
 for k in range(6):pad('171718',foot,(x,.019,-.18+k*.048),(.168,.025,.034))
 tailored(navy,armW,[(y,j*x,z,w,d) for y,x,z,w,d in [
 (.945,.358,-.05,.052,.056),(.966,.355,-.047,.058,.064),(.993,.352,-.043,.068,.074),(1.05,.332,-.034,.069,.076),(1.107,.317,-.02,.069,.078),(1.187,.292,-.015,.072,.087),(1.28,.271,-.012,.076,.092),(1.358,.245,-.006,.086,.102),(1.409,.215,-.003,.077,.093),(1.442,.195,0,.059,.067),(1.46,.175,0,.024,.041)]])
 loft('212737',fore,[(y,j*.356,-.048,w,w*1.1) for y,w in [(.931,.05),(.938,.058),(.948,.059),(.974,.061),(.982,.054)]],36,.023,warp=lambda X,Y,Z,a,k:(X,Y+.012*j*sin(a),Z))
 patchStart=len(V)
 pad('333442',arm,(j*.331,1.315,-.017),(.041,.121,.136),.6)
 pad('4b453e',arm,(j*.353,1.327,-.018),(.009,.085,.107),.57)
 for sign in [-1,1]:
  cord('61594c',arm,[(j*.358,1.327+sign*.037,-.061),(j*.358,1.327+sign*.037,.025)],.0014)
  cord('61594c',arm,[(j*.358,1.29,-.018+sign*.043),(j*.358,1.364,-.018+sign*.043)],.0014)
 # Patch sewn flush on the sloping deltoid.
 for n in range(patchStart,len(V)):
  X,Z,Y=V[n]
  V[n]=(X-j*(.006+(Y-1.315)*.335+4.6*(Z-.012)**2),Z,Y)
 loft('282626',fore,[(y,j*.37,-.065,w,d) for y,w,d in [(.802,.036,.042),(.81,.04,.048),(.831,.042,.049),(.846,.041,.048),(.855,.038,.046)]],28)
 loft('262322',hand,[(y,j*x,z,w,d) for y,x,z,w,d in [(.725,.382,-.097,.027,.047),(.749,.38,-.093,.036,.059),(.78,.377,-.088,.039,.059),(.81,.373,-.077,.036,.052),(.833,.37,-.069,.035,.044)]],22,.02,power=.78)
 for n in range(4):
  for v in [-1,1]:
   cord('433c33',hand,[(j*.406,.739,-.134+n*.024+.009*v),(j*.421,.754,-.132+n*.024+.009*v),(j*.412,.775,-.129+n*.024+.009*v)],.0017,5)
 for k in [-1,1]:
  cord('453e36',fore,[(j*.404,.831+k*.009,-.096),(j*.412,.831+k*.009,-.061),(j*.406,.831+k*.009,-.034)],.002)
 pad('393330',fore,(j*.414,.833,-.063),(.009,.03,.059),.72)
 for i in range(4):
  cord('53483f',hand,[(j*.405,.759,-.129+.022*i),(j*.416,.787,-.123+.022*i),(j*.404,.813,-.117+.022*i)],.002)
  form('393431',hand,(j*.402,.749,-.13+.023*i),(.014,.021,.013),n=9)

def refinePrice():
 # Refine the proportions independently of the shared locomotion skeleton.
 for i,(x,minusZ,y) in enumerate(V):
  a=next(iter(W[i]))
  if a in ['Head','Jaw'] or a.startswith('Eye'):
   V[i]=(x*.855,minusZ*.849,1.65+(y-1.66)*.82)
  elif a=='Spine' and abs(minusZ)>.115 and y<1.445:
   # Fit the carrier and pouch stack to the ribcage.
   V[i]=(x*.94,minusZ*(1-min(1,(abs(minusZ)-.115)/.064)*(.107+.109*min(1,(x/.196)**2))),1.18+(y-1.18)*.94)
  elif y<.222 and a.startswith(('Foot','Knee')):
   toe=min(1,max(0,(.222-y)/.087))
   mx=.113 if x>0 else -.113
   V[i]=(mx+(x-mx)*(1-.14*toe),minusZ*(1-.074*toe),y)
  elif a.startswith(('Knee','Hip')) and .41<y<.565:
   mx=.113 if x>0 else -.113
   V[i]=(mx+(x-mx)*.954,minusZ,y)
  elif a.startswith(('Knee','Hip')) and .575<y<.9:
   mx=.113 if x>0 else -.113
   V[i]=(mx+(x-mx)*.974,minusZ,y)
  elif a.startswith(('Arm','Elbow','Hand','Digit')):
   V[i]=(x*.924,minusZ,y)
  elif .73<y<1.181 and abs(x)>.126 and a=='Pelvis':
   V[i]=(x*.954,minusZ,y)
 softenNape()
 harness('Spine')
 for name,(p,parent) in bones.items():
  if name.startswith('Eye'):
   bones[name]=((p[0]*.855,1.65+(p[1]-1.66)*.82,p[2]*.849),parent)
  if name.startswith(('Arm','Elbow','Hand','Digit')):
   bones[name]=((p[0]*.924,p[1],p[2]),parent)
