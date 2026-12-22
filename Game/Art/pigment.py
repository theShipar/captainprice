from PIL import Image,ImageDraw,ImageFilter
import numpy as np,random,math
R=random.Random(42)
rng=np.random.default_rng(87)
def paint(c):return Image.fromarray(np.clip(c,0,255).astype('uint8'))
y,x=np.mgrid[-20:20:.2,-36:36:.2]
r=np.hypot(x,y);a=np.arctan2(y,x)
c=np.clip(1-(r-12.9)/2,0,1)
light=np.exp(-((y+6)/2)**2-((x+4)/2)**2)*218+np.exp(-((y+5)/1.3)**2-((x-4)/1.4)**2)*206
f=(.86+.15*np.sin(93*a+r)+.09*np.cos(37*a))*(.3+.7*np.exp(-((r-8)/3)**2))*(r>5)
paint(np.stack([(1-c)*k*np.clip(.95-.28*(x/30)**2-.003*(y-1)**2,.25,1)+c*(11+f*h)+light for k,h in zip([122,101,90],[18,54,72])],2)).save('ocular.jpg',quality=97)
H,W=1400,2512
y,s=np.ogrid[:H,:W];y=y.astype('f')/2;s=s.astype('f')/2-628;x=abs(s)
def G(a,b,w,h):return np.exp(-((x-a)/w)**2-((y-b)/h)**2)
def noise(k):return np.array(Image.fromarray(rng.normal(0,1,(H//k,W//k)).astype('f')).resize((W,H),Image.Resampling.BICUBIC))
n=noise(1)*4+noise(3)*3+noise(9)*2+noise(35)*3+noise(76)*4
d=n-68*G(72,322,70,26)-31*G(81,354,46,14)-22*G(137,362,39,10)+14*G(124,378,48,24)
d-=29*G(59+.78*(y-428),449,8,32)+24*G(50,424,5,16)+35*G(28,433,31,9)+115*G(29,432+.02*(x-27)**2,14,4)
d+=15*G(0,402,23,19)-21*G(25,379,10,42)-28*G(18,309,6,18)
q=(x-81)/41;e=np.maximum(0,1-q*q)
for t,k,w in [(331-2*q-14*e,47,2),(331-2*q-20*e,30,2),(331-2*q+7*e,35,2),(331-2*q+14*e,20,1.5),(332+27*e,13,1.6)]:
 d-=k*G(82,t,43,w)
for i in range(4):
 t=180+32*i+4*np.sin(x*.029+i)+s*.024+noise(27)*.7
 d+=12*G(49,t+2,91,1.2)-24*G(49,t,91,1.1)
for j in range(6):
 t=335+(x-115)*(.27*j-.5)+3*np.sin(x*.09+j)
 d+=10*G(137,t+2,25,1)-24*G(137,t,24,1.3)
d-=39*G(13+(304-y)*.22,289,3,18)+41*G(0,505,69,26)+89*G(0,503+.001*x*x,59,2)
d+=17*G(0,515,39,4)
red=G(0,409,44,23)+G(124,393,59,41)+G(0,510,52,16)
c=np.stack([k+d+h*red for k,h in zip([181,132,111],[9,-12,-10])],2)
def line(x):return np.interp(x,[0,60,120,165,188,219,253,310,415,500,628],[148,144,133,151,214,276,360,318,365,459,500])
def beard(x):return np.interp(x,[0,30,63,87,120,151,189,236,270,309],[530,532,508,487,463,439,418,386,360,359])
mask=np.maximum.reduce([line(x)-y,np.minimum(y-beard(x),302-x),np.minimum(46-abs(y-471-x*.26)*1.88,98-x),np.minimum(6-abs(y-310+.17*x),46-abs(x-83))])
m=np.clip(.47+(mask+n*1.83)/14,0,1)
im=paint(c*(1-m[:,:,None])+(np.array([39,31,26])+n[:,:,None]*.8)*m[:,:,None])
draw=ImageDraw.Draw(im,'RGBA')
u=R.uniform
for i in range(6200):
 a=u(-243,243);b=u(145,485);r=u(.25,2.9)
 if m[int(b*2),int(1256+a*2)]<.5:draw.ellipse((1256+a*2,b*2,1256+a*2+r,b*2+r),(65,27,16,R.randint(10,85)))
for i in range(58000):
 a=u(-625,625);b=u(25,680);j=1 if a>0 else -1;t=abs(a)
 if b<line(t)+u(-8,5):
  dx,dy=(-u(12,60),-u(4,29)) if t<170 else (j*u(9,34),u(10,29))
 elif t<295 and b>beard(t)+u(-8,5):
  dx,dy=j*(u(-18,5)+10*math.sin(a*.05)),u(12,38)
 elif t<84 and 446+.26*t<b<484+.22*t:dx,dy=j*u(3,19),u(7,19)
 elif 30<t<144 and abs(b-309+.12*t)<u(2,13):dx,dy=j*u(6,22),u(-8,1)+.14*(t-89)
 else:continue
 k=u(7,72) if R.random()<(.87 if b<365 else .74) else u(85,178)
 if b<150:k*=.71
 if 172<t<262 and 190<b<350:k*=1.27
 p=u(-4,4);r=u(-4,4)
 draw.line([(1256+2*(a+dx*f+p*math.sin(f*4)),2*(b+dy*f+r*math.sin(f*5))) for f in np.linspace(0,1,10)],(int(k*1.09),int(k),int(k*.91),R.randint(72,207)),width=1)
# Reconstruct reflectance with a multiscale detail signal. Protect iris, nostrils and the lip slit.
from relief import reliefAtlas
detail=reliefAtlas()
soft=np.array(im.filter(ImageFilter.GaussianBlur(.52)),dtype='f')
amount=(1-.88*G(81,328,39,9))*(1-.64*G(28,431,16,6))
soft+=(np.clip(detail,-66,87)*amount*(.8+.19*m))[:,:,None]
soft+=np.array([4,2,1])*G(121,383,49,31)[:,:,None]
paint(soft).save('dermis.jpg',quality=97)
# independent scalar microgeometry and specular response
micro=127+detail*1.19+noise(2)*5+noise(1)*3
paint(np.stack([micro,153+64*m-33*G(0,386,49,59)+n,255*m],2)).save('../surfaces/price_relief.jpg',quality=94,subsampling=0)

neck=n[:640,:1536]-np.linspace(48,15,640)[:,None]
paint(np.stack([neck+k for k in [166,115,90]],2)).save('neck.jpg',quality=94)
# Polar auricle UVs. Lobule, ridge and conchal shadow.
r,a=np.ogrid[1:0:320j,0:6.283185:640j]
v=r*np.sin(a);u=r*np.cos(a)
d=10*noise(4)[:320,:640]*.55+noise(1)[:320,:640]*4
d+=13*np.exp(-((r-.84)/.11)**2)-42*np.exp(-((r-.67)/.10)**2)
d-=76*np.exp(-((u+.21)/.28)**2-((v-.05)/.32)**2)+18*np.exp(-((v+.28)/.17)**2)
paint(np.stack([d+k for k in [175,111,90]],2)).save('auricle.jpg',quality=96)
