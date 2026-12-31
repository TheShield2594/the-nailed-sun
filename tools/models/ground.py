"""Makes the four ground textures from CC0 scans by Poly Haven (polyhaven.com). Needs pillow and numpy.
   python3 tools/models/ground.py FOLDER      then look at assets/game/{gravel,slab,straw,mud}_{g,h}.webp

FOLDER holds the 1k files of each scan: NAME_diff.jpg, NAME_nor.png (the OpenGL normal map), NAME_disp.png.
Out come two pictures for each ground: _g is colour, with height in alpha (0.5 to 1), and _h is the normal map.
Poly Haven has no straw, so the stalks are drawn here, on top of the dirt."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
S=1024
# scan; wanted colour, average and spread; height, average and spread; how bumpy
G={'gravel':('rocky_trail',(187,147,104),27,163,23,26),
   'slab':('sandstone_cracks',(194,150,105),20,200,24,22),
   'straw':('dirt_floor',(178,143,95),24,175,16,18),
   'mud':('brown_mud_dry',(112,81,54),17,162,27,25)}

def tone(a,mean,sd,lo=0,hi=255):
    a=a-a.mean((0,1)); return np.clip(a/max(a.std(),1e-6)*sd+mean,lo,hi)
def scan(d,n):
    c=np.asarray(Image.open(f'{d}/{n}_diff.jpg').convert('RGB').resize((S,S)),float)
    m=np.asarray(Image.open(f'{d}/{n}_nor.png').convert('RGB').resize((S,S)),float)-127.5
    h=np.asarray(Image.open(f'{d}/{n}_disp.png'),float)
    if h.ndim>2: h=h[...,0]
    h=np.asarray(Image.fromarray(h.astype('float32')).resize((S,S)))
    return c,m,h
def unit(xy,sd):
    xy=(xy-xy.mean((0,1)))/xy.std()*sd/127.5
    v=np.dstack([xy,np.ones((S,S))]); v/=np.linalg.norm(v,axis=2,keepdims=True); return v
def stalks(c,h,n=5200):
    """thin dry stalks, thrown at random but thicker in patches; they wrap around the edges"""
    r=np.random.default_rng(4); K=2
    p=np.asarray(Image.fromarray((np.tile(r.random((6,6)),(3,3))*255).astype('uint8')).resize((S*3,S*3),3),float)[S:2*S,S:2*S]/255
    col=Image.new('RGB',(S*K,S*K)); mask=Image.new('L',(S*K,S*K)); up=Image.new('L',(S*K,S*K))
    dc,dm,du=ImageDraw.Draw(col),ImageDraw.Draw(mask),ImageDraw.Draw(up); k=0
    while k<n:
        x,y=r.random(2)*S
        if p[int(y),int(x)]<r.random()*.9: continue
        k+=1; a=r.random()*np.pi; l=r.uniform(14,62); b=r.normal(0,.12); f=k/n
        q=[(x+np.cos(a+b*t)*l*t,y+np.sin(a+b*t)*l*t) for t in np.linspace(-.5,.5,5)]
        t=r.uniform(.66,1.08)*(.72+.28*f); w=int(r.integers(2,5))
        for ox in(-S,0,S):
            for oy in(-S,0,S):
                z=[((i+ox)*K,(j+oy)*K) for i,j in q]
                if max(i for i,_ in z)<0 or min(i for i,_ in z)>S*K or max(j for _,j in z)<0 or min(j for _,j in z)>S*K: continue
                dc.line(z,tuple(int(min(255,u*t)) for u in(236,206,146)),w); dm.line(z,235,w); du.line(z,int(90+165*f),w)
    A=lambda m:np.asarray(m.resize((S,S),Image.LANCZOS),float)
    m=A(mask)/255; shade=np.asarray(Image.fromarray((np.tile(m,(3,3))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)),float)[S:2*S,S:2*S]/255
    c=c*(1-.45*shade)[...,None]; premul=A(col)/np.maximum(m,.05)[...,None]
    c=c*(1-m[...,None])+np.clip(premul*.92,0,255)*m[...,None]
    e=A(up)/255; return c,h+e*46,e
def main(d):
    for k,(n,cm,cs,hm,hs,b) in G.items():
        c,m,h=scan(d,n)
        if k=='straw': # fallen leaves would show as a repeating pattern
            t=c.mean((0,1)); w=c.std((0,1)); c=np.clip(c,t-1.4*w,t+2*w)
            g=c-c.mean(2,keepdims=True); c=c.mean(2,keepdims=True)+np.clip(g,g.mean((0,1))-g.std((0,1)),g.mean((0,1))+g.std((0,1)))
        c=tone(c,np.array(cm),cs); h=tone(h,hm,hs,128,255); v=unit(m[...,:2],b)
        if k=='straw':
            c,h,e=stalks(c,h); h=np.clip(h,128,255)
            v[...,0]-=(np.roll(e,-1,1)-np.roll(e,1,1))*.55; v[...,1]+=(np.roll(e,-1,0)-np.roll(e,1,0))*.55
            v/=np.linalg.norm(v,axis=2,keepdims=True)
        Image.fromarray(np.dstack([c,h]).round().astype('uint8'),'RGBA').save(f'assets/game/{k}_g.webp',quality=62,alpha_quality=40,method=6)
        Image.fromarray((v*127.5+127.5).round().clip(0,255).astype('uint8')).save(f'assets/game/{k}_h.webp',quality=78,method=6)
        print(k,'from',n)
if __name__=='__main__': main(sys.argv[1])
