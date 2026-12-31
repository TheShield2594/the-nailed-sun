# A standing four-legged animal onto the coyote's bones.
#   python3 tools/models/animal.py NAME SCALE TRIANGLES OUT
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);ROOT=os.path.dirname(os.path.dirname(HERE));SRC=ROOT+'/originals/tripo/'
from lib import *
import numpy as np
k,sc,TR,out=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
reset();bpy.ops.import_scene.gltf(filepath=HERE+'/animal-bones.glb');S=bpy.context.scene;bpy.context.view_layer.update()
A=[o for o in S.objects if o.type=='ARMATURE'][0];O=[o for o in S.objects if o.type=='MESH' and o.name!='Icosphere'][0]
old=set(S.objects);bpy.ops.import_scene.gltf(filepath=SRC+k+'.glb');N=[o for o in S.objects if o not in old and o.type=='MESH'][0]
N.data.transform(N.matrix_world);N.parent=None;N.matrix_world=Matrix.Identity(4);N.data.transform(Matrix.Rotation(-math.pi/2,4,'Z')@Matrix.Scale(sc,4))
co=lambda o:np.array([o.matrix_world@v.co for v in o.data.vertices])
def meas(P):
    lo=P[P[:,2]<.05*P[:,2].max()];m=np.median(lo[:,1]);f=lo[lo[:,1]<m].mean(0);r=lo[lo[:,1]>=m].mean(0);mid=P[abs(P[:,1]-(f[1]+r[1])/2)<.05];bk=mid[:,2].max();hi=P[(P[:,1]<f[1]-.10)&(P[:,2]>bk*.80)];return f,r,bk,hi.mean(0)
P=co(N);f,r,b,h=meas(P);N.data.transform(Matrix.Translation((-(f[0]+r[0])/2,0,0)));P=co(N)
fo,ro,bo,ho=meas(co(O));print('new',f.round(2),r.round(2),b,h.round(2),'old',fo.round(2),ro.round(2),bo,ho.round(2))
ay=(r[1]-f[1])/(ro[1]-fo[1]);zz=b/bo
def warp(p):
    y=f[1]+(p[1]-fo[1])*ay;z=p[2]*zz;t=max(0,min(1,(fo[1]-.02-p[1])/.22))*max(0,min(1,(p[2]-bo*.62)/(bo*.25)));t=t*t*(3-2*t);hy=f[1]+(ho[1]-fo[1])*ay;hz=ho[2]*zz;return V((p[0],y+(h[1]-hy)*t,z+(h[2]-hz)*t))
# warp the old body and its bones onto the new shape
OW=O.matrix_world.copy();I=OW.inverted()
for v in O.data.vertices:v.co=I@warp(OW@v.co)
AW=A.matrix_world.copy();AI=AW.inverted();sel(A);bpy.ops.object.mode_set(mode='EDIT');eb=A.data.edit_bones
for q in eb:q.use_connect=False
Q={q.name:(AW@q.head,AW@q.tail,q.roll,q.z_axis.copy()) for q in eb}
for q in eb:
    a,c,ro_,zx=Q[q.name];na,nc=warp(a),warp(c)
    if (nc-na).length<.004:nc=na+(c-a)
    q.head=AI@na;q.tail=AI@nc;q.align_roll(zx)
bpy.ops.object.mode_set(mode='OBJECT')
n=len(N.data.polygons);sel(N)
if n>TR:m=N.modifiers.new('d','DECIMATE');m.ratio=TR/n;bpy.ops.object.modifier_apply(modifier='d')
for g in O.vertex_groups:N.vertex_groups.new(name=g.name)
m=N.modifiers.new('t','DATA_TRANSFER');m.object=O;m.use_vert_data=True;m.data_types_verts={'VGROUP_WEIGHTS'};m.vert_mapping='POLYINTERP_NEAREST';m.layers_vgroup_select_src='ALL';m.layers_vgroup_select_dst='NAME';bpy.ops.object.modifier_apply(modifier='t')
bpy.ops.object.mode_set(mode='WEIGHT_PAINT');bpy.ops.object.vertex_group_smooth(group_select_mode='ALL',factor=.5,repeat=6);bpy.ops.object.vertex_group_limit_total(limit=4);bpy.ops.object.vertex_group_normalize_all();bpy.ops.object.mode_set(mode='OBJECT')
bpy.data.objects.remove(O)
for x in list(S.objects):
    if x not in(A,N):bpy.data.objects.remove(x)
N.name=out+'_m';N.parent=A;N.matrix_parent_inverse=AW.inverted();m=N.modifiers.new('A','ARMATURE');m.object=A
for mt in N.data.materials:mt.name=out
for im in bpy.data.images:
    if max(im.size)>1024:im.scale(1024,1024)
sel(A,N);bpy.ops.export_scene.gltf(filepath=out+'.glb',use_selection=True,export_animations=False,export_image_format='WEBP',export_image_quality=84,export_yup=True);print('OK',out,len(N.data.polygons),[round(x,2) for x in N.dimensions])
