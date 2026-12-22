# Bake short-range visibility per vertex in bind pose. Separate the grooming
# geometry from cloth and skin to keep fine strands from blackening the eyes.
from mathutils.bvhtree import BVHTree
def bakeContact(mesh):
 mesh.update()
 faces=[f for f,c in zip(F,M) if c not in ('231e1b','362c26','53463c','2c241f','796a5b','998b78','64594f','fffdfb')]
 tree=BVHTree.FromPolygons(V,faces)
 attr=mesh.color_attributes.new(name='Contact',type='BYTE_COLOR',domain='POINT')
 mesh.color_attributes.active_color=attr
 rays=[]
 for i in range(32):
  a=i*2.39996;b=1-2*(i+.5)/32
  rays.append(Vector((sqrt(1-b*b)*cos(a),sqrt(1-b*b)*sin(a),b)))
 import numpy as np
 normals=np.empty((len(V),3),dtype=np.float32)
 mesh.vertices.foreach_get('normal',normals.reshape(-1))
 values=np.ones((len(V),4),dtype=np.float32)
 for i,(co,no) in enumerate(zip(V,normals)):
  normal=Vector(no);p=Vector(co)
  head=p.z>1.54 and abs(p.x)<.125
  if (head and (len(W[i])!=1 or next(iter(W[i]))!='Head' or p.z>1.723)) or p.z<.012:
   value=1.
  else:
   occ=0;total=.001
   reach=.021 if head else .089
   for ray in rays:
    dot=normal.dot(ray)
    if dot<.04:continue
    total+=dot
    hit=tree.ray_cast(p+normal*.0006,ray,reach)[3]
    if hit is not None:occ+=dot*(1-hit/reach)**1.6
   value=max(.115,1-(.59 if head else 1.07)*occ/total)
  values[i,:3]=value
 attr.data.foreach_set('color',values.reshape(-1))
