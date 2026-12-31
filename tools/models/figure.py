# A standing figure (from Tripo, arms a little out) onto the game's people skeleton.
#   python3 tools/models/figure.py NAME HEIGHT TRIANGLES SKIRT [SKULL]
#   python3 tools/models/figure.py tallow 1.72 20000 0 0.95
# reads originals/tripo/NAME.glb, writes NAME.glb where you run it. Copy that to assets/game/.
# HEIGHT in metres. SKIRT: below this height cloth hangs as one piece (0 for trousers). SKULL: top of the skull as a
# share of the height, less than 1 for a hat. If the arms come out twisted, try SHX=0.10 to 0.12 (shoulder offset).
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);ROOT=os.path.dirname(os.path.dirname(HERE));SRC=ROOT+'/originals/tripo/'
from lib import *
import numpy as np
k=sys.argv[1];H=float(sys.argv[2]);TR=int(sys.argv[3]);SK=float(sys.argv[4]) # SK = height below which cloth hangs as one (0 none)
reset();bpy.ops.import_scene.gltf(filepath=SRC+k+'.glb');S=bpy.context.scene
M=[o for o in S.objects if o.type=='MESH'];sel(*M)
if len(M)>1:bpy.ops.object.join()
o=bpy.context.view_layer.objects.active;o.data.transform(o.matrix_world);o.parent=None;o.matrix_world=Matrix.Identity(4)
for x in list(S.objects):
    if x is not o:bpy.data.objects.remove(x)
P=np.array([v.co for v in o.data.vertices]);d=P.max(0)-P.min(0);print('raw',P.min(0).round(2),P.max(0).round(2))
# widest across = arms; turn so arms lie on X and the toes point to -Y
if d[1]>d[0]:o.data.transform(Matrix.Rotation(-math.pi/2,4,'Z'))
P=np.array([v.co for v in o.data.vertices]);z0,z1=P[:,2].min(),P[:,2].max();h=z1-z0;low=P[P[:,2]<z0+.03*h];mid=P[(P[:,2]>z0+.08*h)&(P[:,2]<z0+.12*h)];
if low[:,1].mean()>mid[:,1].mean():o.data.transform(Matrix.Rotation(math.pi,4,'Z'))
P=np.array([v.co for v in o.data.vertices]);c=(P.min(0)+P.max(0))/2;s=H/h;o.data.transform(Matrix.Diagonal((s,s,s,1))@Matrix.Translation((-c[0],-c[1],-z0)))
sel(o);n=len(o.data.polygons)
if n>TR:
    m=o.modifiers.new('d','DECIMATE');m.ratio=TR/n;bpy.ops.object.modifier_apply(modifier='d')
# weld for skinning only: keep a welded copy for heat, copy weights over
P=np.array([v.co for v in o.data.vertices])
def slab(a,b,f=None):q=P[(P[:,2]>a*H)&(P[:,2]<b*H)];return q if f is None else q[f(q)]
hat=float(sys.argv[5]) if len(sys.argv)>5 else 1.0 # top of skull as a share of H
T=H*hat;SHX=float(os.environ.get('SHX','.108'))
J={}
for sd,m in(('L',1),('R',-1)):
    X=P[:,0]*m;hz_=(P[:,2]>.40*T)&(P[:,2]<.80*T);tip=P[hz_&(X>X[hz_].max()-.02*H)].mean(0);
    sh=np.array([m*SHX*T,0,.815*T]);q=P[(abs(P[:,2]-.80*T)<.02*T)&(abs(P[:,0])<.1*T)];sh[1]=q[:,1].mean()
    def at(t):
        c=sh+(tip-sh)*t;dr=(tip-sh)/np.linalg.norm(tip-sh);r=P-c;al=r@dr;q=P[(abs(al)<.018*T)&(np.linalg.norm(r-np.outer(al,dr),axis=1)<.085*T)&(X>(SHX-.018)*T)];return q.mean(0)*.5+(q.max(0)+q.min(0))/4 if len(q)>5 else c
    J[sd]=dict(arm=sh,elbow=at(.42),wrist=at(.77),palm=at(.90))
    f=slab(0,.05,lambda q:q[:,0]*m>0);an=f[f[:,1]>np.percentile(f[:,1],55)].mean(0);toe=f[f[:,1]<np.percentile(f[:,1],8)].mean(0)
    hip=np.array([m*.052*T,sh[1]-.005,.52*T]);an=np.array([an[0],an[1]-.01,.05*T]);kn=hip*.47+an*.53;kn[1]-=.012*T;kn[2]=.285*T
    J[sd].update(leg=hip,knee=kn,ankle=an,toe=np.array([toe[0],toe[1],.02*T]))
yy=J['L']['arm'][1];hd=P[(P[:,2]>.90*T)&(P[:,2]<.97*T)&(abs(P[:,0])<.07*T)].mean(0)
D=dict(hips=(0,yy-.005,.55*T),spine=(0,yy-.005,.62*T),chest=(0,yy,.71*T),neck=(0,yy+.005,.845*T),head=(0,(yy+hd[1])/2,.885*T),top=(0,hd[1],T))
print({a:[[round(float(x),2) for x in v] for v in J[a].values()] for a in J},{a:[round(float(x),2) for x in v] for a,v in D.items()})
ar=bpy.data.armatures.new('Rig');A=bpy.data.objects.new('Rig',ar);S.collection.objects.link(A);sel(A);bpy.ops.object.mode_set(mode='EDIT');E=ar.edit_bones
def B(n,a,b,p=None,df=True):
    q=E.new(n);q.head=tuple(a);q.tail=tuple(b);q.use_deform=df
    if p:q.parent=E[p]
B('hips',D['hips'],D['spine']);B('spine',D['spine'],D['chest'],'hips');B('chest',D['chest'],D['neck'],'spine');B('neck',D['neck'],D['head'],'chest');B('head',D['head'],D['top'],'neck')
for s_,m in(('L',1),('R',-1)):
    j=J[s_];B(s_+'_shoulder',(m*.02*T,j['arm'][1],j['arm'][2]+.005),j['arm'],'chest');B(s_+'_arm',j['arm'],j['elbow'],s_+'_shoulder');B(s_+'_elbow',j['elbow'],j['wrist'],s_+'_arm');B(s_+'_wrist',j['wrist'],j['palm'],s_+'_elbow');B(s_+'_leg',j['leg'],j['knee'],'hips');B(s_+'_knee',j['knee'],j['ankle'],s_+'_leg');B(s_+'_ankle',j['ankle'],j['toe'],s_+'_knee')
bpy.ops.object.mode_set(mode='OBJECT')
# analytic skin: distance to bones, smooth, spread over the surface
bn=[b.name for b in ar.bones];hh=np.array([b.head_local for b in ar.bones]);tt=np.array([b.tail_local for b in ar.bones])
def dist(p,a,b):
    d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-np.outer(t,d),axis=1)
DD=np.stack([dist(P,hh[i],tt[i]) for i in range(len(bn))],1)
R={'hips':.13,'spine':.13,'chest':.13,'neck':.055,'head':.10,'shoulder':.08,'arm':.055,'elbow':.045,'wrist':.05,'leg':.085,'knee':.06,'ankle':.05}
rad=np.array([R[n.split('_')[-1]]*T/1.75 for n in bn]);Q=DD/rad
# which region: arm if beyond the shoulder line and near the arm axis
W=np.exp(-3.2*np.maximum(Q,.0)**1.4)+1e-9
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
for i,n in enumerate(bn):
    m=1 if n[0]=='L' else -1
    if n[:2] in('L_','R_'):
        side=sm(-.02,.03,P[:,0]*m)
        if n[2:] in('leg','knee','ankle'):W[:,i]*=sm(-.012,.012,P[:,0]*m)*sm(.60*T,.50*T,P[:,2]) if True else 1
        elif n[2:]=='shoulder':W[:,i]*=side*sm(.70*T,.78*T,P[:,2])*.8
        else:W[:,i]*=side
# arm territory versus body: along the outside of the shoulder-to-hand axis
for m,s_ in((1,'L'),(-1,'R')):
    a,b,cw=[J[s_][q] for q in('arm','elbow','wrist')];ia=[bn.index(s_+'_'+q) for q in('arm','elbow','wrist')];da=DD[:,ia].min(1);body=[i for i,n in enumerate(bn) if i not in ia and n!=s_+'_shoulder']
    dax=(cw-a)/np.linalg.norm(cw-a);al=(P-a)@dax
    ins=sm(-.035,.05,al)*(P[:,0]*m>0)*sm(.17*T/1.75,.10*T/1.75,da)      # inside the sleeve
    W[:,ia]*=(.02+ins)[:,None];W[:,body]*=(1-.995*ins)[:,None]
    # along the arm use clean joints
    for i,j_,kj in((ia[0],ia[1],b),(ia[1],ia[2],cw)):
        nx=(hh[j_]-hh[i]);nx=nx/np.linalg.norm(nx);nz=(tt[j_]-hh[j_]);nz/=np.linalg.norm(nz);t=sm(-.045,.045,(P-kj)@((nx+nz)/2));tot=W[:,i]+W[:,j_] if j_==ia[1] else W[:,i]+W[:,j_]
        W[:,i]=tot*(1-t);W[:,j_]=tot*t
# head is stiff
ih=bn.index('head');hh_=sm(.865*T,.905*T,P[:,2])*(abs(P[:,0])<.16*T);W*= (1-hh_)[:,None];W[:,ih]+=hh_
W/=W.sum(1,keepdims=True)
# skirts: below SK, anything standing well off the leg moves with both legs
if SK:
    z=P[:,2];lg={n:bn.index(n) for n in('hips','L_leg','R_leg','L_knee','R_knee')};dl=np.minimum.reduce([DD[:,bn.index(s_+'_'+q)] for s_ in 'LR' for q in('knee','ankle')])
    arms=sum(W[:,bn.index(s_+'_'+q)] for s_ in 'LR' for q in('arm','elbow','wrist'))
    boot=sm(.115*T,.075*T,z)*sm(.10*T/1.75,.075*T/1.75,dl) if SK>1 else 0*z   # feet stay feet
    hem=sm(.60*T,.50*T,z)*(1-boot)*(arms<.3)
    t=sm(.60*T,.40*T,z)*.80;u=sm(-.12,.12,P[:,0]);kn=sm(.34*T,.08*T,z)*.55
    N=np.zeros_like(W);N[:,lg['hips']]=1-t;N[:,lg['L_leg']]=t*u*(1-kn);N[:,lg['R_leg']]=t*(1-u)*(1-kn);N[:,lg['L_knee']]=t*u*kn;N[:,lg['R_knee']]=t*(1-u)*kn
    W=W*(1-hem)[:,None]+N*hem[:,None]
# smooth over the surface, seams welded
key={};rep=np.zeros(len(P),int)
for i,p in enumerate(P):
    q=tuple(np.round(p,4));rep[i]=key.setdefault(q,len(key))
nr=len(key);ed=np.array([[rep[a],rep[b]] for a,b in (e.vertices for e in o.data.edges)]);ed=ed[ed[:,0]!=ed[:,1]]
WW=np.zeros((nr,W.shape[1]));cn=np.zeros(nr);np.add.at(WW,rep,W);np.add.at(cn,rep,1);WW/=cn[:,None]
for _ in range(4):
    N=np.zeros_like(WW);c_=np.zeros(nr);np.add.at(N,ed[:,0],WW[ed[:,1]]);np.add.at(N,ed[:,1],WW[ed[:,0]]);np.add.at(c_,ed[:,0],1);np.add.at(c_,ed[:,1],1);WW=.5*WW+.5*N/np.maximum(c_,1)[:,None]
W=WW[rep]
g=[o.vertex_groups.new(name=n) for n in bn]
ix=np.argsort(-W,1)[:,:4]
for i in range(len(P)):
    w=W[i,ix[i]];w=w/w.sum()
    for a,b in zip(ix[i],w):
        if b>.004:g[a].add([i],float(b),'REPLACE')
o.parent=A;m=o.modifiers.new('a','ARMATURE');m.object=A
for mt in o.data.materials:mt.name=k
for im in bpy.data.images:
    if max(im.size)>1024:im.scale(1024,1024)
sel(A,o);bpy.ops.export_scene.gltf(filepath=k+'_rig.glb',use_selection=True,export_animations=False,export_image_format='WEBP',export_image_quality=88,export_yup=True)
src=open(HERE+'/onto_skeleton.py').read();src='\n'.join(l for l in src.split('\n') if not l.startswith('run('));exec(src);run(k+'_rig.glb',k,H)
