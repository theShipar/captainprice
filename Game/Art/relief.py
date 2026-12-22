"""Recover scalar pore, wrinkle and strand relief from local contrast in the
front and lateral studies. No source RGB, silhouettes or eye images in the mesh."""
import numpy as np
from PIL import Image,ImageFilter
def reliefAtlas():
 # Work in unlit log contrast, reject broad illumination and background.
 guide=np.array(Image.open('../../References/operator-face-study.png').convert('L'),dtype=np.float32)
 def lowpass(k):
  return np.asarray(Image.fromarray(guide.astype('uint8')).filter(ImageFilter.GaussianBlur(k)),dtype='f')
 def transfer(u,v):
  u=np.clip(u,0,guide.shape[1]-2);v=np.clip(v,0,guide.shape[0]-2)
  i=u.astype('i');j=v.astype('i');a=u-i;b=v-j
  return sum(field[j+l,i+k]*(b if l else 1-b)*(a if k else 1-a) for l in range(2) for k in range(2))
 low=lowpass(18);mid=lowpass(4)
 field=(guide-mid)*1.14+(mid-low)*.88
 # Coordinate along the circumference. Fit landmarks to the actual skull rings.
 y,s=np.ogrid[:1400,:2512];y=y.astype('f')/2;s=s.astype('f')/2-628;x=abs(s)
 w=np.interp(y,[35,45,72,112,144,188,263,324,380,440,505,545,585,625,652,668],[1,69,125,165,185,194,195,186,185,178,175,168,156,132,93,1])
 a=s/200
 def sat(v):return np.clip(v,0,1)
 def ramp(v):
  t=sat(v);return t*t*(3-2*t)
 u=301+np.sin(a)*w
 v=y+0*u
 front=transfer(u,v)
 # Align temporal ridge, sideburn and nape. Filter ears, which have their own UV island.
 side=transfer(1512-247*np.cos(a),v-12*ramp((y-470)/90))
 temple=ramp((x-149)/116)*ramp((1740-(1512-247*np.cos(a)))/27)*ramp((527-y)/95)
 temple*=1-ramp((y-286)/30)*ramp((x-265)/40)*ramp((413-x)/30)
 side=side*temple
 attenuation=ramp((y-39)/48)*ramp((657-y)/35)*ramp((274-x)/45)
 return (front*(1-temple)*attenuation+side).astype('f')
