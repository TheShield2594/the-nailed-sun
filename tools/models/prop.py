# A thing that does not move: size it, turn it, cut it down.
#   python3 tools/models/prop.py NAME HEIGHT TURN TRIANGLES TEXTURE
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);ROOT=os.path.dirname(os.path.dirname(HERE));SRC=ROOT+'/originals/tripo/'
from lib import *
k,H,rot,TR=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]);T_=int(sys.argv[5])
reset();bpy.ops.import_scene.gltf(filepath=SRC+k+'.glb');S=bpy.context.scene;o=[x for x in S.objects if x.type=='MESH'][0];o.data.transform(o.matrix_world);o.parent=None;o.matrix_world=Matrix.Identity(4)
for x in list(S.objects):
    if x is not o:bpy.data.objects.remove(x)
P=[v.co for v in o.data.vertices];a=[min(p[i] for p in P) for i in range(3)];b=[max(p[i] for p in P) for i in range(3)];L=max(b[0]-a[0],b[1]-a[1]) if H<0 else b[2]-a[2];s=abs(H)/L
o.data.transform(Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Scale(s,4)@Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2])));n=len(o.data.polygons);sel(o)
if n>TR:m=o.modifiers.new('d','DECIMATE');m.ratio=TR/n;bpy.ops.object.modifier_apply(modifier='d')
o.name=k
for mt in o.data.materials:mt.name=k
for im in bpy.data.images:
    if max(im.size)>T_:im.scale(T_,T_)
sel(o);bpy.ops.export_scene.gltf(filepath=k+'.glb',use_selection=True,export_image_format='WEBP',export_image_quality=84,export_yup=True);P=[v.co for v in o.data.vertices];print('OK',k,len(o.data.polygons),[[round(f(p[i] for p in P),2) for i in range(3)] for f in(min,max)])
