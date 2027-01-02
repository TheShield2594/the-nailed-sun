"""Makes the red rocks (mesa_a, mesa_b, mesa_c, hoodoo_a, hoodoo_b, arch_a) and the standing stones. Nothing is scanned
or downloaded. Needs bpy, numpy, scipy and scikit-image.
   python3 tools/models/rock.py OUT            all of them
   python3 tools/models/rock.py OUT mesa_b     one of them, and then copy the .glb into assets/game/

A rock is first a field of numbers: below 0 is stone. Beds of hard and soft rock push its sides out and in, cracks cut it
into blocks, and rubble leans against the foot. That becomes a fine mesh, Blender cuts it down and works out which corners
get little light, and the normals come from the fine shape. Colours are per corner: light times the colour of the bed.
The texture is put on in the game (triRock in 2world.js), so there are no pictures in these files.

x is right, y is up and z is the front, as in the game. The sides follow the walls in addCol (2dress.js, 2high.js): change
the size here and players walk into the rock, or bump into air. Below y = 0 is a skirt, for ground that is not flat."""
import sys,os;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from lib import *
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

class Field:
    def __init__(s,lo,hi,d,seed):
        s.lo,s.d,s.r=np.array(lo,float),d,np.random.default_rng(seed)
        s.n=[int((b-a)/d)+1 for a,b in zip(lo,hi)];s.x,s.y,s.z=np.meshgrid(*[a+d*np.arange(n) for a,n in zip(lo,s.n)],indexing='ij')
    def noise(s,size,sy=1):
        """smooth, about -1 to 1, with lumps of this many metres"""
        g=[max(4,int(n*s.d/(size*(sy if i==1 else 1)))+4) for i,n in enumerate(s.n)];a=s.r.normal(0,.62,g)
        q=[(c-l)/(size*(sy if i==1 else 1))+1 for i,(c,l) in enumerate(zip((s.x,s.y,s.z),s.lo))]
        return np.clip(map_coordinates(a,q,order=3,mode='nearest'),-1.6,1.6)
    def beds(s,y,lo,hi,big,deep):
        """how far each level sticks out (+) or is worn away (-), and its colour. Thick walls of one bed, then packs of thin ones"""
        e=[lo];out=[];hard=[];r=s.r
        def add(t,o,h):e.append(e[-1]+t);out.append(o*deep);hard.append(h)
        while e[-1]<hi:
            add(r.uniform(.7,1.3)*big,r.uniform(0,.3),1)
            for _ in range(r.integers(1,4)):
                add(r.uniform(.1,.3),r.uniform(-1,-.5),0);add(r.uniform(.18,.5),r.uniform(-.45,.25),1)
            add(r.uniform(.12,.34),r.uniform(-1.1,-.7),0)
        e,out,H=map(np.array,(e,out,hard));k=np.clip(np.searchsorted(e,y)-1,0,len(H)-1);T=e[k+1]-e[k];u=np.clip(y-e[k],0,T)
        o=out[k]-H[k]*(.22*np.clip(1-(T-u)/.3,0,1)**2+.05*np.clip(1-u/.1,0,1)) # worn round on top, sharp underneath
        tint=np.where(H==1,r.uniform(.84,1.1,len(H)),r.uniform(.68,.84,len(H)));warm=r.uniform(-1,1,len(H))
        m=np.clip(.62+.5*s.noise(2.6,1.2),.12,1.15);return gaussian_filter(o,.45)*m,tint[k],warm[k] # and in places all of it is worn smooth
    def blocks(s,size,long=1.5):
        """upright cracks: how far into a crack (0 to 1), and a number -1 to 1 for each block"""
        st=np.array((size*long,size));L=s.lo[[0,2]]-st;N=[int((n*s.d)/q)+4 for n,q in zip((s.n[0],s.n[2]),st)]
        g=np.stack(np.meshgrid(*map(np.arange,N),indexing='ij'),-1).reshape(-1,2)
        p=L+(g+s.r.uniform(0,1,g.shape))*st
        w=.3*size;q=np.stack([s.x+w*s.noise(size*1.1,2),s.z+w*s.noise(size*1.1,2)],-1)
        d,i=cKDTree(p).query(q.reshape(-1,2),k=2);d=d.reshape(*s.x.shape,2);v=s.r.uniform(-1,1,len(p))[i].reshape(d.shape)
        b=d[...,1]-d[...,0];t=np.clip(.5+b/.5,0,1) # the next block takes over within a hand's width
        return np.clip(1-b/.2,0,1)*np.clip(.35+1.1*s.noise(1.9,1.8),0,1),v[...,0]*t+v[...,1]*(1-t)
smin=lambda a,b,k:np.minimum(a,b)-np.maximum(k-np.abs(a-b),0)**2/(4*k)
smax=lambda a,b,k:-smin(-a,-b,k)
def rbox(x,z,a,b,r):
    u,v=np.abs(x)-a+r,np.abs(z)-b+r;return np.hypot(np.maximum(u,0),np.maximum(v,0))+np.minimum(np.maximum(u,v),0)-r
def rubble(f,side,h,lean):
    """broken rock against the foot, and the skirt under it"""
    n=f.noise(1.1,.8)*.2+f.noise(.5,.8)*.13;return (f.y-h+lean*np.maximum(side,0)+n-.25*f.noise(3.2))/math.hypot(1,lean)

def mesa(a,z0,z1,h,lumps,seed,d):
    f=Field((-a-2.6,-3.4,z0-1.6),(a+2.6,h+1.2,z1+2.6),d,seed);x,y=f.x,f.y;zm,b=(z0+z1)/2,(z1-z0)/2;z=f.z-zm
    Y=y+.05*x+.3*f.noise(6,3);o,t,w=f.beds(Y,-4,h+3,h*.24,.5);c,v=f.blocks(1.7);big=f.noise(3.6,2)
    side=rbox(x,z,a,b,1.1)+np.maximum(y,0)*.11+.42*big
    top=np.maximum.reduce([H*h-.34*np.maximum(np.abs(x-X)-W,0)**1.5-.12*np.maximum(-z,0) for X,W,H in lumps])+.55*v*(h/7)+.25*f.noise(1.6)
    s=side-o-.42*v+c*.4+.11*f.noise(.9)+.05*f.noise(.4,.7)
    g=smax(s,(y-top)*.8+c*.2,.35);g=smin(g,rubble(f,side-.25,h*.14,1.15),.3)
    return f,g,t,w
def hoodoo(r0,h,seed,d):
    R=r0*1.75;f=Field((-R-.9,-2.6,-R-.9),(R+.9,h+.7,R+.9),d,seed);x,y,z=f.x,f.y,f.z;k=np.clip(y/h,0,1)
    ax,az=f.r.uniform(-.5,.5,2);x=x-ax*k**2;z=z-az*k**2;o,t,w=f.beds(y+.07*x+.2*f.noise(3,3),-3,h+2,1.1,.42);c,v=f.blocks(1.5,1)
    cap=h*.8;r=np.interp(y,[-3,0,h*.12,h*.45,h*.7,cap-.25,cap+.1,h*.93,h+.5],[2.1,1.22,1.08,.9,.72,.66,1.3,1.24,.95])*r0
    q=np.hypot(x,z*1.1)-r+.3*f.noise(2.2,1.6)*(.5+.5*k)
    s=q-o*np.where(y>cap,.35,1)+c*.24-.2*v+.09*f.noise(.9)+.045*f.noise(.4,.7);s=smax(s*.9,(y-h+.3*f.noise(1.5)+.2*v),.4)
    return f,smin(s,rubble(f,np.hypot(x,z)-r0*1.02,h*.07,1.3),.3),t,np.where(y>cap,-.9,w)
def arch(seed,d):
    h=12;f=Field((-13.8,-6,-5.2),(13.8,h+1.2,5.2),d,seed);x,y,z=f.x,f.y,f.z;Y=y+.03*x+.35*f.noise(7,3)
    o,t,w=f.beds(Y,-7,h+3,2.3,.5);c,v=f.blocks(2.1);u=np.maximum(y,0)
    out=(np.sqrt((x/11.9)**2+(u/h)**2)-1)*9.5;hole=(np.sqrt((x/4.5)**2+(np.maximum(y+1,0)/9.3)**2)-1)*4.8
    th=np.interp(u,[0,3,8,12],[2.95,2.7,2.1,1.7])+.3*f.noise(4,2)
    s=smax(out+.5*f.noise(3.4,1.6)+.25*v-o*.9+c*.3,-hole-.22*f.noise(2.6)-.25*np.minimum(o,0)+c*.12,.5)
    g=smax(s,np.abs(z)-th-o*.8-.2*v+c*.34,.5)+.1*f.noise(1)+.05*f.noise(.4,.7)
    leg=rbox(np.abs(x)-8.1,z,3.5,2.5,1);return f,smin(g,smax(rubble(f,leg,1.1,1.2),5.1-np.abs(x)+y*.4,.3),.3),t,w
def stone(seed,d=.022):
    """one of the nine: 1 high, and the game stretches it. Somebody has worked these, long ago"""
    f=Field((-.66,-.22,-.56),(.66,1.16,.56),d,seed);x,y,z=f.x,f.y,f.z;r=f.r;lean=r.uniform(-.05,.05);x=x-lean*y
    a=np.interp(y,[-.3,0,.3,.75,1],[.47,.45,.44,.37,.3]);b=np.interp(y,[-.3,0,.5,1],[.36,.34,.31,.22])
    s=rbox(x,z,a,b,.1)
    for _ in range(9): # flat faces where pieces have come away
        q=r.uniform(0,TAU_);e=r.uniform(-.1,.5);n=np.array((math.cos(q),e,math.sin(q)));n/=np.linalg.norm(n);p=np.array((.36*math.cos(q),r.uniform(.2,1),.27*math.sin(q)))
        s=smax(s,(x-p[0])*n[0]+(y-p[1])*n[1]+(z-p[2])*n[2]-.06,.02)
    top=1+x*r.uniform(-.5,.5)-np.abs(x)*.12-.25*np.abs(z);top=top-(top-1)*(top>1)
    s=s+.028*f.noise(.22,1.4)+.012*f.noise(.08,.5);return f,smax(s,y-top+.012*f.noise(.12),.05),np.ones_like(x),np.zeros_like(x)
TAU_=2*math.pi

def mesh(name,F,tris,shade=1):
    f,g,t,w=F;g=gaussian_filter(g,.6)
    for q in (g[0],g[-1],g[:,:,0],g[:,:,-1]):np.maximum(q,f.d,out=q) # closed at the sides of the box. Only the bottom stays open
    P,I,_,_=marching_cubes(g,0);at=lambda a,p:map_coordinates(a,((p-f.lo)/f.d).T,order=1,mode='nearest')
    P=P*f.d+f.lo;m=bpy.data.meshes.new(name);m.from_pydata([(p[0],-p[2],p[1]) for p in P],[],I.tolist());m.update();o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o)
    # loose crumbs go, and so does the flat underside
    B=bmesh.new();B.from_mesh(m);B.verts.ensure_lookup_table();seen=set();best=[]
    for v in B.verts:
        if v.index in seen:continue
        st=[v];seen.add(v.index);k=[]
        while st:
            a=st.pop();k.append(a)
            for e in a.link_edges:
                b=e.other_vert(a)
                if b.index not in seen:seen.add(b.index);st.append(b)
        if len(k)>len(best):best=k
    keep=set(best);bmesh.ops.delete(B,geom=[v for v in B.verts if v not in keep],context='VERTS')
    low=f.lo[1]+f.d*3;bmesh.ops.delete(B,geom=[v for v in B.verts if v.co.z<low],context='VERTS')
    bmesh.ops.recalc_face_normals(B,faces=B.faces);B.to_mesh(m);B.free();sel(o)
    c=m.color_attributes.new('Col','BYTE_COLOR','POINT')
    # fewer triangles where nobody looks: the skirt
    vg=o.vertex_groups.new(name='k');sk=f.lo[1]*.3
    for v in m.vertices:vg.add([v.index],1. if v.co.z>sk else .15,'REPLACE')
    q=o.modifiers.new('d','DECIMATE');q.ratio=tris/len(m.polygons);q.vertex_group='k';q.vertex_group_factor=1.5;bpy.ops.object.modifier_apply(modifier='d');o.vertex_groups.clear()
    if len(m.polygons)>tris*1.02:q=o.modifiers.new('d','DECIMATE');q.ratio=tris/len(m.polygons);bpy.ops.object.modifier_apply(modifier='d')
    # light: how much sky each corner sees, with the ground in the way
    size=max(f.n)*f.d;S=bpy.context.scene;bpy.ops.mesh.primitive_plane_add(size=size*6,location=(0,0,-.05*size*.1));pl=bpy.context.object
    for q in S.objects:q.hide_render=q not in(o,pl) # stones made before this one would throw it into shade
    S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=96;w_=S.world or bpy.data.worlds.new('W');S.world=w_;w_.light_settings.distance=size*.3;sel(o)
    m=o.data;m.color_attributes.active_color_index=0;bpy.ops.object.bake(type='AO',target='VERTEX_COLORS');bpy.data.objects.remove(pl)
    for q in S.objects:q.hide_render=False
    V_=np.array([v.co for v in m.vertices]);p=np.stack([V_[:,0],V_[:,2],-V_[:,1]],1)
    ao=np.array([a.color[0] for a in m.color_attributes[0].data]);ao=np.where(p[:,1]<.1,np.maximum(ao,.35),ao);ao=.16+.84*np.clip(ao,0,1)**.9
    T_,W_=at(t,p),at(w,p);C=np.stack([ao*T_*(1+.03*W_),ao*T_*(1-.05*W_),ao*T_*(1-.1*W_)],1)
    C/=max(1,np.percentile(C,99.5)) if shade else 1
    for a,k in zip(m.color_attributes[0].data,np.clip(C,0,1)):a.color=(*k,1)
    # the shape of the fine one, on the corners of the light one
    G=[gaussian_filter(a,1.3) for a in np.gradient(g)];N=np.stack([at(a,p) for a in G],1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    fn=np.array([v.normal for v in m.vertices]);N=np.stack([N[:,0],-N[:,2],N[:,1]],1);N=N*.75+fn*.25;N/=np.linalg.norm(N,axis=1,keepdims=True)
    for q in m.polygons:q.use_smooth=True
    m.normals_split_custom_set_from_vertices(N.tolist())
    mt=bpy.data.materials.get('rock') or bpy.data.materials.new('rock');m.materials.append(mt);hi,lo=p.max(0),p.min(0);print('OK',name,len(m.polygons),lo.round(2),hi.round(2),flush=True);return o
ALL={'mesa_a':lambda d=.085:[mesh('mesa_a',mesa(8.9,-5,3.1,7.1,[(-5.2,2.2,.66),(.6,2.6,1),(6,1.7,.5)],11,d),9000)],
     'mesa_b':lambda d=.085:[mesh('mesa_b',mesa(4.3,-4.8,2.9,5.5,[(-1,1.9,1),(2.9,1,.68)],37,d),7000)],
     'mesa_c':lambda d=.05:[mesh('mesa_c',mesa(2.8,-2.9,2.2,4.7,[(.5,1.2,1),(-1.9,.7,.62)],46,d),6000)],
     'hoodoo_a':lambda d=.055:[mesh('hoodoo_a',hoodoo(1.5,8.8,5,d),5000)],
     'hoodoo_b':lambda d=.05:[mesh('hoodoo_b',hoodoo(1.45,6.3,18,d),5000)],
     'arch_a':lambda d=.095:[mesh('arch_a',arch(7,d),9000)],
     'menhir':lambda:[mesh('menhir_%d'%i,stone(60+i),1300) for i in range(3)]}
if __name__=='__main__':
    out=sys.argv[1]
    for k in sys.argv[2:] or ALL:
        reset();o=ALL[k]();sel(*o)
        bpy.ops.export_scene.gltf(filepath=os.path.join(out,k+'.glb'),use_selection=True,export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_texcoords=False)
        if os.environ.get('LOOK'):
            b=bpy.data.materials['rock'];b.use_nodes=True;nt=b.node_tree;c=nt.nodes.new('ShaderNodeVertexColor');c.layer_name='Col';mx=nt.nodes.new('ShaderNodeVectorMath');mx.operation='MULTIPLY';mx.inputs[1].default_value=(.62,.34,.2);nt.links.new(c.outputs[0],mx.inputs[0]);nt.links.new(mx.outputs[0],nt.nodes['Principled BSDF'].inputs[0]);nt.nodes['Principled BSDF'].inputs['Roughness'].default_value=1
            for i,q in enumerate(o):q.location.x=i*1.4
            bpy.context.view_layer.update();P=[q.matrix_world@v.co for q in o for v in q.data.vertices];h=max(p.z for p in P);L=max(p.x for p in P)
            shot(os.path.join(out,k+'.png'),((1.4 if k=='menhir' else 0),0,h*.42),max(h*3.2,L*3.3)+(1 if k=='menhir' else 0),25,10,(640,420))
