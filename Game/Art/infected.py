def infectedGear(kind,root,chest,neck,head):
 steel='444d54';rim='62696b';black='23262a';orange='d88123';heavy=kind=='Titan'
 if kind=='Spitter':
  hood='83802e'
  loft(hood,head,[(1.739,0,-.107,.12,.153),(1.805,0,-.096,.106,.136),(1.846,0,-.077,.052,.088),(1.853,0,-.064,.012,.022)],22,.035)
  loft(hood,head,[(1.438,0,-.046,.148,.129),(1.544,0,-.067,.133,.149),(1.667,0,-.089,.133,.156),(1.743,0,-.102,.119,.169),(1.812,0,-.093,.09,.119),(1.848,0,-.088,.014,.033)],32,.059,(.63,2*pi-.63))
  for j in [-1,1]:
   for i in range(5):
    x=j*(.118+.038*i);y=1.485+.075*sin(i*.97)
    form('87bf48',chest,(x,y,-.069),(.045,.057,.054))
    form('cefc67',chest,(x,y+.013,-.119),(.024,.033,.014))
   for i in range(2):
    x=j*(.175+i*.065)
    cord(steel,root,[(x,.76,.03),(x,.967,.04)],.037,14)
    cord(hood,root,[(x,.799,.03),(x,.886,.04)],.039,14)
 if kind=='Rush':
  for j in [-1,1]:
   for k in range(7):
    x=j*(.07+k*.029)
    cord('63251e',chest,[(x,1.424,-.079),(x+j*.031,1.353,-.129),(x+j*.043,1.24+random.random()*.11,-.135)],[.029,.025,.001])
   for k in range(4):
    cord('32251f',chest,[(j*.144,1.211+k*.046,-.141),(j*.064,1.165+k*.042,-.154),(j*.005,1.156+k*.039,-.145)],[.018,.014,.003])
 if kind in ('Rush','Leech','Blink','Howler','Skitter'):
  for i in range(155):
   a=random.random()*pi*2;y=random.uniform(1.706,1.803)
   d=.105*sqrt(max(.08,1-((y-1.717)/.098)**2))
   x=sin(a)*d;z=-.08-cos(a)*d*1.14
   hairlock(random.choice(['352c26','51443c','2e2724']),head,(x,y,z),(x*1.25,y+random.uniform(.009,.049),z+.044),.009)
 if kind in ('Bulwark','Titan'):
  plate='4b5b6b' if not heavy else '434344'
  # Wrap each separate plate around the chest, leaving gaps at the shoulders.
  shell='36393d' if heavy else '394d5d'
  loft(black,chest,[(1.036,0,0,.197,.149),(1.203,0,0,.254,.172),(1.395,0,0,.275,.17),(1.473,0,0,.16,.122)],24,.025,power=.66)
  for k in range(3):
   y=1.117+.105*k;w=.195+.026*k
   loft(shell,chest,[(y,0,-.033,w-.015,.172),(y+.022,0,-.033,w,.186),(y+.088,0,-.029,w+.019,.182),(y+.108,0,-.029,w+.011,.17)],18,power=.54,warp=lambda x,y,z,a,k:(x,y+abs(x)*.132,z))
   for s in [-1,1]:
    form('918572',chest,(s*.135,y+.068,-.221),(.009,.009,.009),n=8)
    cord(black,chest,[(s*.163,y+.097,-.202),(s*.091,y+.078,-.222),(0,y+.078,-.225)],.005)
  for j in [-1,1]:
   cord(black,chest,[(j*.175,1.34,-.193),(j*.164,1.462,-.131),(j*.166,1.514,.015),(j*.176,1.39,.137)],.041)
   pad('786858',chest,(j*.165,1.419,-.161),(.068,.076,.034))
  loft(black,root,[(.903,0,0,.218,.16),(.984,0,0,.222,.17)],16,power=.62)
  for j in [-1,1]:
   suf='L' if j<0 else 'R'
   arm='Arm'+suf;fore='Elbow'+suf;knee='Knee'+suf
   for k in range(3):
    y=1.266+.061*k
    loft(plate,arm,[(y,j*(.339-.032*k),0,.122,.168),(y+.019,j*(.333-.032*k),0,.126,.174),(y+.076,j*(.303-.032*k),0,.116,.165),(y+.101,j*(.294-.032*k),0,.096,.147)],14,power=.69)
    for s in [-1,1]:form(rim,arm,(j*(.337-.031*k)+s*.06,y+.035,-.158),(.009,.009,.009),n=8)
   for i in range(3):cord(orange,arm,[(j*(.275+i*.044),1.339,-.174),(j*(.303+i*.044),1.397,-.174)],.009)
   for k in range(4):
    y=.856+.079*k
    loft(plate if k%2==0 else black,fore,[(y,j*.35,-.044,.119 if heavy else .09,.131 if heavy else .094),(y+.076,j*.35,-.04,.114 if heavy else .085,.122 if heavy else .089)],14,power=.65)
   for k in range(3):
    y=.215+.119*k
    loft(plate,knee,[(y,j*.115,-.024,.103,.138),(y+.107,j*.115,-.045,.123,.152),(y+.124,j*.115,-.04,.104,.134)],14,power=.68)
    for u in [-1,1]:form(rim,knee,(j*.115+u*.064,y+.085,-.181),(.009,.01,.01))
   pad(black,'Foot'+suf,(j*.113,.111,-.079),(.19,.093,.277),.65)
   loft(plate,'Hip'+suf,[(.651,j*.137,-.043,.136,.172),(.705,j*.143,-.032,.138,.179),(.887,j*.125,-.03,.119,.153)],14,power=.61)
   for k in range(3):cord(orange,'Hip'+suf,[(j*(.058+.045*k),.699,-.211),(j*(.087+.045*k),.772,-.208)],.011)
   for k in range(3):pad('493d31',root,(j*(.04+k*.082),.949,-.176),(.075,.127,.068))
   pad('514132',root,(j*.225,.978,-.04),(.119,.179,.25))
   if heavy:
    cord(orange,chest,[(j*.388,1.435,.018),(j*.327,1.614,.043),(j*.243,1.651,.079),(j*.145,1.636,.093),(j*.079,1.418,.154)],.027,16)
    cord(black,chest,[(j*.267,1.444,-.094),(j*.302,1.26,-.157),(j*.23,1.125,-.212),(j*.109,1.144,-.249)],.042,16)
    for k in range(4):pad(black,'Hand'+suf,(j*(.301+.056*k),.726,-.095),(.059,.148,.189))
    for k in [-1,1]:cord(rim,fore,[(j*.368,.906,-.156+k*.049),(j*.333,1.091,-.143+k*.049)],.018)
  if heavy:
   pad(black,chest,(0,1.202,-.261),(.251,.168,.072))
   for x in [-.072,-.024,.024,.072]:pad('ff6814',chest,(x,1.205,-.304),(.022,.107,.022))
 if kind=='Bloat':
  form('77703e',chest,(0,1.127,-.033),(.363,.384,.318))
  for k in range(11):form('87bf48',chest,(.18*sin(k),1.21+.112*cos(3*k),-.296),(.051,.044,.043))
