# Cloth material channels: splinter dye, weave relief, weathering.
from PIL import Image,ImageDraw
import numpy as np,random
R=random.Random(359)
N=1024
tile=Image.new('L',(N,N),117)
draw=ImageDraw.Draw(tile)
for i in range(320):
 x=R.randrange(N);y=R.randrange(N);w=R.randrange(44,211);h=R.randrange(36,168);d=R.randint(-100,100)
 tone=R.choice([48,76,96,119,138,155,174,204])
 for a in [-N,0,N]:
  for b in [-N,0,N]:
   u=x+a;v=y+b
   draw.polygon([(u,v),(u+w,v+d),(u+w//3,v+h)],tone)
Y,X=np.mgrid[:N,:N]
rng=np.random.default_rng(541)
def noise(n):return np.asarray(Image.fromarray(rng.normal(0,1,(n,n)).astype('f')).resize((N,N),Image.Resampling.BICUBIC))
warp=np.sin(X*np.pi/2);weft=np.cos(Y*np.pi/2)
relief=126+warp*39+weft*30+19*np.sin((Y+X)*np.pi/4)+noise(N)*24
dust=126+noise(512)*36+noise(96)*20+noise(18)*12
Image.fromarray(np.clip(np.stack([np.array(tile),relief,dust],2),0,255).astype('uint8')).save('../surfaces/price_weave.jpg',quality=94,subsampling=0)
