# Reads instruments out of sample packs. Needs vsco.zip (github.com/sgossner/VSCO-2-CE) and tonejs-instruments, not included.
import numpy as np,zipfile,io,re,os,subprocess,pickle
import soundfile as sf
from scipy.signal import resample_poly,fftconvolve,butter,sosfilt
SR=44100;Z=None;PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def zf():
    global Z
    if Z is None:Z=zipfile.ZipFile('vsco.zip')
    return Z
def rd(b):
    x,r=sf.read(io.BytesIO(b),dtype='float32',always_2d=True)
    if x.shape[1]>2:x=x[:,:2]
    if x.shape[1]==1:x=np.repeat(x,2,1)
    if r!=SR:
        from math import gcd;g=gcd(r,SR);x=resample_poly(x,SR//g,r//g,axis=0).astype(np.float32)
    # trim silence at the head
    e=np.abs(x).max(1);t=max(.004,e.max()*.02);i=int(np.argmax(e>t));x=x[max(0,i-60):]
    return x
def f0(x,pc):
    m=x.mean(1);a=int(.25*SR) if len(m)>SR else int(.05*SR);w=m[a:a+16384]
    if len(w)<4096:w=m[:16384]
    w=w*np.hanning(len(w));S=np.abs(np.fft.rfft(w,65536));fr=np.fft.rfftfreq(65536,1/SR);best=(-1,60)
    for o in range(1,8):
        n=12*(o+1)+pc;f=440*2**((n-69)/12)
        if f>2500:continue
        s=0
        for h,wt in((1,1),(2,.8),(3,.7),(4,.5),(5,.4)):
            k=(fr>f*h*.985)&(fr<f*h*1.015)
            if k.any():s+=wt*np.log1p(S[k].max()*50/(S.max()+1e-9))
        for h in(.5,1.5,2.5):
            k=(fr>f*h*.985)&(fr<f*h*1.015)
            if k.any():s-=.75*np.log1p(S[k].max()*50/(S.max()+1e-9))
        if s>best[0]:best=(s,n)
    return best[1]
class Inst:
    def __init__(s,name,d=None,pat='',g=1.,mp3=None,maxlen=9):
        c=f'smp/{name}.pkl'
        if os.path.exists(c):s.S=pickle.load(open(c,'rb'))
        else:
            s.S=[]
            if mp3:
                for f in sorted(os.listdir('gt')):
                    if f.startswith(mp3+'-'):
                        r=subprocess.run(['ffmpeg','-v','quiet','-i','gt/'+f,'-f','wav','-ar',str(SR),'-'],capture_output=True).stdout
                        x=rd(r);m=re.search(r'-([A-G])(s|#)?(\d)\.',f);s.S.append((12*(int(m[3])+1)+PC[m[1]]+(1 if m[2] else 0),x))
            else:
                for f in zf().namelist():
                    p=f.split('/');
                    if '/'.join(p[1:-1])==d and re.search(pat,p[-1]) and f.lower().endswith('.wav'):
                        x=rd(zf().read(f))[:int(maxlen*SR)];m=re.search(r'_([A-G])(#)?(\d)_',p[-1]) or re.search(r'_([A-G])(#)?(\d)\.',p[-1]);
                        if not m:s.S.append((None,x));continue
                        pc=PC[m[1]]+(1 if m[2] else 0);s.S.append((12*(int(m[3])+1)+pc,x))
                # one library, one octave convention: vote on how far the names are off
                L=[q for q in s.S if q[0] is not None]
                if L:
                    v=[round((f0(x,n%12)-n)/12) for n,x in L];o=max(set(v),key=v.count);s.S=[(n+12*o,x) for n,x in L];print(name,'octave shift',o,'agree',v.count(o),'/',len(v))
            pk=np.median([np.abs(x).max() for _,x in s.S]);s.S=[(n,x/ max(pk,1e-3)) for n,x in s.S];pickle.dump(s.S,open(c,'wb'))
        s.g=g;s.rr=0
        if s.S and s.S[0][0] is not None:print(name,len(s.S),min(n for n,_ in s.S),max(n for n,_ in s.S))
    def note(s,n,dur,v=1.,rel=.12,att=0.,bend=0.):
        s.rr+=1
        if s.S[0][0] is None:x=s.S[s.rr%len(s.S)][1];r=1
        else:
            d=min(abs(round(q[0])-n) for q in s.S);c=[q for q in s.S if abs(round(q[0])-n)==d];q=c[s.rr%len(c)];x=q[1];r=2**((n-q[0])/12)
        L=min(int((dur+rel*4)*SR),int((len(x)-2)/r));p=np.arange(L)*r
        if bend:
            k=np.exp(-np.arange(L)/SR/.07);p=np.cumsum(r*2**(-bend*k/12))
            p=p[p<len(x)-2];L=len(p)
        i=p.astype(int);f=(p-i)[:,None].astype(np.float32);y=x[i]*(1-f)+x[i+1]*f;e=np.ones(L,np.float32);k=int(dur*SR)
        if k<L:e[k:]=np.exp(-np.arange(L-k)/SR/rel)
        if att>0:a=min(L,int(att*SR));e[:a]*=np.sin(np.linspace(0,np.pi/2,a))**1.5
        z=min(L,400);e[-z:]*=np.linspace(1,0,z);return y*e[:,None]*v*s.g
def ir(T=2.4,dark=4200,seed=1,pre=.02):
    r=np.random.default_rng(seed);n=int(T*SR);t=np.arange(n)/SR;x=r.standard_normal((n,2))*np.exp(-6.9*t/T)[:,None];sos=butter(2,dark,'low',fs=SR,output='sos');b=sosfilt(sos,x,axis=0);sl=butter(2,1500,'low',fs=SR,output='sos');c=sosfilt(sl,x,axis=0);k=np.clip(t/T*2,0,1)[:,None];y=b*(1-k)+c*k;y[:int(.004*SR)]*=0;y=np.vstack([np.zeros((int(pre*SR),2)),y]);y-=y.mean(0);return (y/np.sqrt((y**2).sum(0))).astype(np.float32)
class Mix:
    def __init__(s,bpm,beats,tail=5):s.b=60/bpm;s.L=int(beats*s.b*SR);s.n=s.L+int(tail*SR);s.d=np.zeros((s.n,2),np.float32);s.w=np.zeros((s.n,2),np.float32);s.r=np.random.default_rng(7)
    def add(s,y,beat,pan=0.,send=.25,hum=.008):
        i=max(0,int((beat*s.b+s.r.normal(0,hum))*SR));y=y[:max(0,s.n-i)];l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414;y=y*np.array([l,r],np.float32);s.d[i:i+len(y)]+=y;s.w[i:i+len(y)]+=y*send
    def p(s,I,n,beat,dur,v=1.,pan=0.,send=.25,**k):
        for m in(n if isinstance(n,(list,tuple)) else [n]):s.add(I.note(m,dur*s.b,v*s.r.uniform(.92,1.06),**k),beat,pan,send)
    def out(s,name,loop=True,rms=.115,T=2.6,wet=1.,hp=32):
        w=np.stack([fftconvolve(s.w[:,c],ir(T,seed=3)[:,c])[:s.n] for c in(0,1)],1);y=s.d+w*wet*.55
        y=sosfilt(butter(2,hp,'high',fs=SR,output='sos'),y,axis=0)
        if loop:
            z=y[:s.L].copy();t=y[s.L:];k=min(len(t),s.L);z[:k]+=t[:k];y=z
        else:
            e=np.abs(y).max(1);j=len(e)-np.argmax(e[::-1]>.0008*e.max());y=y[:j]
        g=np.sqrt((y**2).mean());y=y/g*rms;pk=np.abs(y).max();y=np.where(np.abs(y)>.7,np.sign(y)*(.7+.28*np.tanh((np.abs(y)-.7)/.28)),y)
        if loop:k=int(.25*SR);y=np.vstack([y[-k:],y,y[:k]])
        sf.write(f'out/{name}.wav',y,SR);q='88k' if loop else '96k';subprocess.run(['ffmpeg','-y','-v','error','-i',f'out/{name}.wav','-c:a','libmp3lame','-b:a',q,f'out/m_{name}.mp3'],check=True);print('OUT',name,round(len(y)/SR,2),'s peak',round(float(pk),2),os.path.getsize(f'out/m_{name}.mp3')//1024,'KB')
N0={'C':0,'C#':1,'Db':1,'D':2,'Eb':3,'D#':3,'E':4,'F':5,'F#':6,'Gb':6,'G':7,'G#':8,'Ab':8,'A':9,'Bb':10,'A#':10,'B':11}
def nt(s):m=re.match(r'([A-G][#b]?)(-?\d)',s);return N0[m[1]]+12*(int(m[2])+1)
def whistle(n0,n1,dur,v=.3,sr=SR):
    L=int((dur+.15)*sr);t=np.arange(L)/sr;f0_,f1=440*2**((n0-69)/12),440*2**((n1-69)/12);g=1-np.exp(-t/.045);f=f0_*(f1/f0_)**g;vb=1+.0065*np.clip((t-.25)/.4,0,1)*np.sin(2*np.pi*5.3*t);ph=2*np.pi*np.cumsum(f*vb)/sr;r=np.random.default_rng(int(n1*7+dur*100));br=sosfilt(butter(2,[max(300,f1*.8),min(9000,f1*1.35)],'band',fs=sr,output='sos'),r.standard_normal(L))*.10
    y=np.sin(ph)+.055*np.sin(2*ph)+.02*np.sin(3*ph)+br;e=np.minimum(1,t/.05)*np.where(t>dur-.04,np.exp(-(t-dur+.04)/.06),1)*(1-.12*np.sin(2*np.pi*5.3*t)*np.clip((t-.3)/.4,0,1));return np.repeat((y*e*v)[:,None],2,1).astype(np.float32)
