# Makes extra takes of the sound effects. The recordings it starts from (CC0 packs, listed in assets/licenses.txt) are not in this
# repository, so it is here to show how each sound was made and cannot run as it is. Set RAW and OUT to use it.
# makes the extra takes in ../a from recordings already on this machine (the CC0 packs in a/licenses.txt) and by synthesis.
# python3 mksnd.py [family ...]      every knob is in the tables below
import subprocess,numpy as np,glob,os,sys
from scipy.signal import lfilter,butter,sosfilt,resample_poly
SR=44100;B=os.environ.get('RAW','raw/');A=os.environ.get('OUT','out/');R=np.random.default_rng(1610)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
K=lambda x:lfilter([1,-2,1],[1,-1.9891696736297957,.9891990357870394],lfilter([1.5308412300503478,-2.6509799951547297,1.1690790799215869],[1,-1.6636551132560204,.7125954280732254],x))
def loud(x,w=.2):# K-weighted level of the loudest fifth of a second, in LUFS
    k=np.cumsum(K(np.r_[np.zeros(4410),x,np.zeros(int(w*SR)+99)])**2);n=int(w*SR);return 10*np.log10((k[n:]-k[:-n]).max()/n+1e-12)-.691
db=lambda v:10**(v/20)
def wr(n,x,target,br=80,tail=.06,ceil=-1.2,trim=-46):
    """ffmpeg does the trim, the gain, the limiter, the tail fade and the packing"""
    x=x-np.mean(x);pk=abs(x).max();x=x/pk*.5;g=target-loud(x);over=20*np.log10(.5)+g-ceil
    if over>4:g-=over-4 # never lean on the limiter for more than 4 dB
    L=len(x)/SR;f=f"silenceremove=start_periods=1:start_threshold={trim}dB:start_silence=0.001,volume={g:.2f}dB,alimiter=limit={db(ceil-.4):.4f}:level=0:attack=1:release=30,areverse,afade=t=in:d={tail}:curve=qsin,areverse,afade=t=in:d=0.0008"
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f,'-c:a','libmp3lame','-b:a',f'{br}k','-ac','1','-ar','44100','-map_metadata','-1','-write_xing','1',A+n+'.mp3'],input=x.astype('f4').tobytes(),check=True)
def rs(x,r):# play at speed r (pitch and time together, as a tape would)
    n=int(len(x)/r);return np.interp(np.arange(n)*r,np.arange(len(x)),x)
def flt(x,k,f,o=2):return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
def tilt(x,d,f=1500):lo=flt(x,'low',f,1);return lo*db(-d/2)+(x-lo)*db(d/2)# d dB brighter above f
def punch(x,d,ms=12):# louder or softer first few milliseconds
    i=np.argmax(abs(x)>.3*abs(x).max());e=np.ones(len(x));n=int(ms/1000*SR);j=slice(i,min(len(x),i+4*n));e[j]+=(db(d)-1)*np.exp(-np.arange(j.stop-j.start)/n);e[:i]=db(d);return x*e
def mix(L,*a):# (sound, seconds, gain)
    o=np.zeros(int(L*SR))
    for x,t,g in a:
        i=int(t*SR);n=min(len(x),len(o)-i)
        if n>0:o[i:i+n]+=x[:n]*g
    return o
def nz(x):return x/abs(x).max()
def cut(x,a,b,fi=.001,fo=.03):y=x[max(0,int(a*SR)):int(b*SR)].copy();n=int(fi*SR);m=int(fo*SR);y[:n]*=np.linspace(0,1,n);y[-m:]*=np.linspace(1,0,m)**2;return y
def onset(x,a=0,b=99,th=.12):s=abs(x[int(a*SR):int(b*SR)]);return int(a*SR)+int(np.argmax(s>th*s.max()))
def env(n,d):return np.exp(-np.arange(n)/(d*SR))
noise=lambda L:R.standard_normal(int(L*SR))
def modes(L,fs,am,de,ph=None):# a struck thing: each way it rings has its own pitch, strength and length
    t=np.arange(int(L*SR))/SR;o=np.zeros(len(t))
    for f,a,d,p in zip(fs,am,de,ph if ph is not None else fs):
        if f<SR*.46:o+=a*np.sin(2*np.pi*f*t+(p if ph is not None else R.uniform(0,6.28)))*np.exp(-t/d)
    return o*np.minimum(1,t/.0004)
def level(n):return loud(rd(A+n+'.mp3'))
fam=lambda *n:float(np.mean([level(k) for k in n]))
J={}
def job(f):J[f.__name__]=f;return f
FF=lambda p:glob.glob(B+'x/ff/Prep*/'+p)[0]
@job
def guns():# the second recording of the same gun: two more real shots each, cut and driven exactly as the first two were
    for n,f,L,o in[('revolver','Smith*/V_22P.wav',1.3,.6),('shotgun','Model 12/K_17P.wav',1.5,.65),('repeater','Model 1894/L_17P.wav',1.4,.65),('chopper','1911/A_34P.wav',.55,.2),('longrifle','1917/B_16P.wav',2.1,.8)]:
        x=rd(FF(f));T={'revolver':(.65,5.5),'shotgun':(.9,7.05),'repeater':(.55,4.35),'chopper':(1.5,6.65),'longrifle':(.6,5.95)}[n];tg=fam(f's_{n}0',f's_{n}1');c0=np.mean([cen(rd(A+f's_{n}{k}.mp3')) for k in(0,1)])
        for k,t in enumerate(T):
            i=max(0,onset(x,t-.13,t+.37)-40);y=nz(x[i:i+int(L*SR)]);y=np.tanh(y*2.88)/np.tanh(2.88)
            d=float(np.clip(12*np.log2(c0/cen(y)),-8,5));y=tilt(y,d,900);y=punch(y,{'revolver':4,'chopper':3,'longrifle':2.5}.get(n,0),7)# lean the tone toward the takes that are there
            wr(f's_{n}{k+2}',y,tg,80,o)
    a,b=rd(A+'s_chopper0.mp3'),rd(A+'s_chopper1.mp3');c,d=rd(A+'s_chopper2.mp3'),rd(A+'s_chopper3.mp3');tg=fam('s_chopper0','s_chopper1')
    al=lambda x:x[max(0,onset(x)-40):]
    wr('s_chopper4',mix(.55,(tilt(rs(al(a),1.025),1.5),0,.8),(rs(al(c),.98),.0004,.5)),tg,80,.2)
def cen(x):X=abs(np.fft.rfft(x))**2;return float((X*np.fft.rfftfreq(len(x),1/SR)).sum()/X.sum())
@job
def rack():# same length and timing as the first, because the reload code plays parts of it by the clock
    x=rd(A+'s_rack.mp3');tg=level('s_rack');s=rd(B+'dl/gun-reload-sounds/shotguncock_0.wav');s=nz(s[max(0,onset(s)-60):])
    wr('s_rack_1',mix(.54,(punch(tilt(x,-3),-2.5),0,1),(tilt(s,-2),.10,.22)),tg,tail=.05,trim=-60)
    wr('s_rack_2',mix(.54,(rs(tilt(x,2.5),1.022),.004,1),(flt(rs(s,.93),'high',900),.085,.18)),tg,tail=.05,trim=-60)
    wr('s_rack_3',mix(.54,(rs(punch(tilt(x,-1),2),.978),0,1),(rs(s,1.06),.27,.26)),tg,tail=.05,trim=-60)
@job
def load():
    la=rd(A+'s_latch.mp3')
    for n in('s_load0','s_load1'):
        x=rd(A+n+'.mp3');tg=level(n)
        for k,(r,d,p) in enumerate([(1.018,-3,-2),(.984,2.2,1.5)]):
            y=rs(tilt(punch(x,p),d),r);i=int(np.argmax(abs(y)));y=y+mix(len(y)/SR+.001,(rs(la,[1.3,1.12][k]),max(0,i/SR-.12),.10*abs(x).max()))[:len(y)]
            wr(f'{n}_{k+1}',y,tg,64,.06,ceil=-2.4,trim=-60)
@job
def shell():# single shells going in, each a different one on the recording; and a second whole reload
    a=rd(B+'x/sgr/ShotgunSounds/4 Shell Reload.mp3');b=rd(B+'x/sgr/ShotgunSounds/5 Shell Reload.mp3');x=rd(A+'s_shell.mp3');tg=loud(x[int(3.63*SR):int(3.89*SR)])
    for k,(s,t) in enumerate([(a,2.2),(b,1.95),(b,3.05),(b,4.1)]):
        i=onset(s,t-.12,t+.25,.2)/SR;wr(f's_shin{k}',cut(s,i-.035,i+.27),tg,80,.05)
    y=cut(b,onset(b,.2,1,.06)/SR-.01,2.35,.002,.1);wr('s_shell_1',y,loud(x[:int(1.75*SR)]),64,.1)
@job
def latch():
    tg=level('s_latch');D=B+'x/lock/DoorLockSounds/'
    for k,(f,g) in enumerate([('DoorLock',-2),('UnlockDoor',-3)]):y=rd(D+f+'.wav');wr(f's_latch_{k+1}',tilt(y,g),tg,64,.05)
    y=rd(D+'DoorOpen.wav');wr('s_latch_3',punch(rs(tilt(y,-2.5),.95),-2),tg,64,.05)
@job
def creak():# four different stretches of the same hinge
    x=rd(B+'dl/creaky-door-hinge-spooky/creaky_door_hinge.wav');tg=level('s_creak')
    for k,(a,b,r,d) in enumerate([(1.15,2.75,1.03,-1.5),(2.2,3.9,.95,1),(.5,1.9,.90,-3)]):wr(f's_creak_{k+1}',rs(tilt(cut(x,a,b,.03,.2),d),r),tg,64,.2)
@job
def dig():
    x=rd(A+'s_dig.mp3');tg=level('s_dig');s=[rd(A+f's_sand{k}.mp3') for k in range(4)]
    P=[(.955,-3,0,.30,1.5,.55),(1.05,-1.5,2,.36,-2,.62),(1.0,-4,3,.26,2.5,.80)]
    for k,(r,d,q,t,p,u) in enumerate(P):wr(f's_dig_{k+1}',mix(.92,(rs(punch(tilt(x,d,2500),p),r),0,1),(rs(s[q],u),t,.30)),tg,64,.12)
@job
def steps():
    F=B+'x/foot/Fantozzi-footsteps/flac/Fantozzi-'
    for n,m in(('sand','Sand'),('wood','Stone')):
        tg=fam(*[f's_{n}{k}' for k in range(4)])
        for k,s in enumerate(('L3','R3')):
            x=rd(F+m+s+'.flac');i=max(0,onset(x,th=.05)-120);wr(f's_{n}{4+k}',cut(x,i/SR,i/SR+.4,.001,.08),tg,64,.08)
@job
def voices():
    g=rd(B+'dl/grunts-male-death-and-pain/death_pain_grunts.wav');c=lambda a,b:cut(g,a-.02,b+.1,.005,.08)
    tg=fam('s_pain0','s_pain1','s_pain2','s_pain3')
    for k,t in enumerate([(31.5,32.5),(38.8,39.47),(40.4,41.05)]):wr(f's_pain{4+k}',c(*t),tg,64,.08)
    tg=fam('s_die0','s_die1','s_die2','s_die3')
    for k,t in enumerate([(23.88,25.72),(47.4,49.0),(17.44,18.61)]):wr(f's_die{4+k}',c(*t),tg,64,.2)
# ---- built from parts. The levels here only have to agree inside each family; 3data.js sets how loud each is played
@job
def boom():# a big gun slowed right down for the body, a falling thump under it, a rumble, and then what it threw up coming back down
    g=[rd(A+f's_{n}.mp3') for n in('longrifle0','shotgun1','longrifle1','shotgun0')];s=[rd(A+f's_sand{k}.mp3') for k in range(4)]+[rd(A+f's_wood{k}.mp3') for k in range(4)]
    for k in range(3):
        L=1.75;t=np.arange(int(L*SR))/SR;a=flt(rs(nz(g[k]),[.42,.5,.38,.46][k]),'low',2600,1);f0=[78,70,86,74][k]
        th=np.tanh(2.2*np.sin(2*np.pi*(26*t+(f0-26)*.16*(1-np.exp(-t/.16)))))*np.exp(-t/.34)*np.minimum(1,t/.003)
        n=noise(L);r=flt(n,'low',220)*np.exp(-t/.55)*2.4+flt(n,'low',900,1)*np.exp(-t/.16)*.5;cr=flt(noise(.03),'band',[900,6000])*env(int(.03*SR),.006)
        o=mix(L,(a,0,1),(th,.002,.62),(r/3,.004,.42),(cr/3,0,.5))
        for _ in range(22):
            q=s[R.integers(8)];y=flt(rs(q,R.uniform(.55,1.2)),'low',R.uniform(1500,5000),1);tt=.22+R.exponential(.42);o=o+mix(L,(y,min(tt,1.45),R.uniform(.02,.11)*np.exp(-tt/.8)))
        wr(f's_boom{k}',np.tanh(1.3*nz(o)),-13,64,.5)
@job
def glass():# a sharp crack, then many small pieces, each ringing for a moment in its own way
    for k in range(4):
        L=.72;o=mix(L,(flt(noise(.02),'high',2500)*env(int(.02*SR),.003),0,.35))
        for i in range(46+6*k):
            t=.001+(R.exponential(.018) if i<20 else .03+R.exponential(.15));f=R.uniform(2100,6800);n=R.integers(3,6);fs=f*np.array([1,1.47,2.09,2.56,3.3])[:n]*R.uniform(.97,1.03,n)
            o=o+mix(L,(modes(.25,fs,R.uniform(.2,1,n)/np.arange(1,n+1)**.6,R.uniform(.006,.045,n)*(1 if i<20 else 1.6)),min(t,.54),R.uniform(.1,.5)*np.exp(-t/.28)))
        wr(f's_glass{k}',o,-18,80,.12)
@job
def crate():# boards going: hard steps slowed down, a scrap of hinge, splinters
    w=[rd(A+f's_wood{k}.mp3') for k in range(4)];c=rd(A+'s_creak.mp3')
    for k in range(3):
        L=.75;o=mix(L,(flt(rs(w[k],.55),'low',3000,1),0,1),(rs(w[(k+1)%4],.8),.018,.8),(flt(rs(cut(c,.4+.5*k,.6+.5*k,.004,.05),1.5),'high',600),.01,.5))
        t=np.arange(int(.12*SR))/SR;o=o+mix(L,(np.sin(2*np.pi*(95*t+3*(1-np.exp(-t/.03))))*np.exp(-t/.035),0,.55))
        for i in range(13):
            tt=R.exponential(.10);o=o+mix(L,(flt(noise(.012),'band',[700,R.uniform(3000,7000)])*env(int(.012*SR),.0025),min(tt,.5),R.uniform(.05,.25)));o=o+mix(L,(rs(w[R.integers(4)],R.uniform(.9,1.7)),min(.12+tt*1.6,.6),R.uniform(.05,.22)))
        wr(f's_crate{k}',o,-16,64,.12)
@job
def coin():# two or three pieces of silver landing on each other
    for k in range(4):
        L=.45;o=np.zeros(int(L*SR));t=0;f=[4150,4420,3980,4650][k]
        for i in range(2+(k%2)):
            q=f*(1+.05*i)*R.uniform(.985,1.015);fs=np.array([q,q*1.004,q*1.62,q*1.63,q*2.31,q*.53]);o=o+mix(L,(modes(.45,fs,[1,.6,.6,.35,.3,.18],np.array([.12,.10,.07,.06,.035,.03])*R.uniform(.8,1.3)),t,[1,.7,.45][i]),(flt(noise(.004),'high',3000)*env(int(.004*SR),.001),t,.12));t+=R.uniform(.055,.095)
        wr(f's_coin{k}',o,-20,64,.1)
@job
def tink():# a tap on hard glass or good steel: one clear note with a hard edge on it
    for k in range(4):
        f=[2093,2210,2005,2330][k];o=modes(.6,[f,f*1.003,f*2.32,f*2.33,f*4.25],[1,.5,.5,.3,.28],[.16,.14,.08,.07,.03])+mix(.6,(flt(noise(.006),'high',2500)*env(int(.006*SR),.0012),0,.35))[:int(.6*SR)];wr(f's_tink{k}',o,-20,64,.12)
@job
def clang():# the shovel blade: a plate, every note a close pair so that it shimmers, and a real latch for the bite
    la=[rd(A+'s_latch.mp3'),rd(A+'s_latch_1.mp3'),rd(A+'s_latch_2.mp3'),rd(A+'s_latch.mp3')]
    for k in range(4):
        f=[620,585,655,600][k];r=np.array([1,1.59,2.14,2.92,3.6,4.6,5.9,7.4,9.1])*R.uniform(.985,1.015,9);fs=np.r_[f*r,f*r*1.0045];am=np.r_[[.7,.8,.9,.7,.6,.5,.4,.25,.15],np.array([.7,.8,.9,.7,.6,.5,.4,.25,.15])*.6];de=np.tile([.30,.26,.24,.17,.13,.09,.06,.04,.025],2)*R.uniform(.9,1.15)
        y=la[k];i=int(np.argmax(abs(y)));o=mix(.95,(modes(.95,fs,am,de,np.tile(R.uniform(0,6.28,9),2)),.004,.3),(flt(noise(.008),'high',1800)*env(int(.008*SR),.0015),.003,.25),(flt(nz(y[max(0,i-150):i+3500]),'high',500),0,.55));wr(f's_clang{k}',o,-17,64,.2)
@job
def bell():# hum, prime, minor third, fifth, octave and the rest, each a close pair, the high ones going first; same pitch as the bell that was there
    r=np.array([.5,1,1.2,1.5,2,2.5,2.67,3,4,5.35,6.8,8.4])*1.0
    for k in range(2):
        L=[4.6,4.4][k];p=196;rr=r*R.uniform(.997,1.003,len(r));am=np.array([.55,.6,.62,.32,.75,.18,.22,.42,.25,.16,.09,.05])*R.uniform(.8,1.25,len(r));de=np.array([2.6,1.7,1.5,.95,1.05,.6,.55,.6,.38,.24,.15,.09])
        o=modes(L,np.r_[p*rr,p*rr*1.0016+.35],np.r_[am,am*.6],np.r_[de,de*.92],np.tile(R.uniform(0,6.28,len(r)),2));cl=flt(noise(.03),'band',[500,4500])*env(int(.03*SR),.006);o=o/2+mix(L,(cl,0,.22))[:len(o)];wr(f's_bell{k}',o,-15,64,1.6,trim=-60)
@job
def page():# paper: a soft sweep of air with a lot of tiny creases in it
    for k in range(4):
        L=.36;n=int(L*SR);t=np.arange(n)/SR;c=[.13,.10,.16,.12][k];e=np.exp(-((t-c)/.075)**2)+.55*np.exp(-((t-c-.12)/.035)**2);o=flt(noise(L),'band',[1100,8000],1)*e*.10
        for i in range(90):
            tt=np.clip(R.normal(c+.02,.075),.002,L-.02);m=int(R.uniform(.0008,.004)*SR);o=o+mix(L,(flt(noise(.008),'band',[R.uniform(900,2500),R.uniform(4500,11000)],1)*env(int(.008*SR),m/SR/2),tt,R.uniform(.02,.2)*np.interp(tt,t,e)))
        wr(f's_page{k}',o,-22,64,.05,trim=-40)
@job
def swing():# air going round an edge: a band of noise whose pitch rises to the middle of the swing and falls away
    for k in range(4):
        L=[.27,.25,.30,.26][k];n=int(L*SR);u=np.arange(n)/n;pk=[.45,.5,.42,.48][k];x=noise(L);o=np.zeros(n);bl=np.exp(-((u-pk)/.20)**2);fc=[1150,1300,1000,1220][k]*(.38+.62*np.exp(-((u-pk)/.22)**2));lo=bd=0.
        for i in range(n):# a filter that can be swept
            f=2*np.sin(np.pi*fc[i]/SR);lo+=f*bd;hi=x[i]-lo-.62*bd;bd+=f*hi;o[i]=bd
        o=flt(o,'low',3600,1)
        wr(f's_swing{k}',o*bl*bl,-19,64,.05,trim=-40)
@job
def hit():# a round going home: a dull knock and some cloth
    s=[rd(A+f's_sand{k}.mp3') for k in range(4)]
    for k in range(4):
        t=np.arange(int(.2*SR))/SR;th=np.sin(2*np.pi*([120,132,112,126][k]*t+2.2*(1-np.exp(-t/.012))))*np.exp(-t/.030);o=mix(.2,(th,0,1),(flt(noise(.03),'band',[500,2600])*env(int(.03*SR),.007),0,.35),(flt(rs(s[k],.8),'low',2200,1),.004,.35));wr(f's_hit{k}',o,-18,64,.05)
@job
def hoof():
    s=[rd(A+f's_sand{k}.mp3') for k in range(4)];w=[rd(A+f's_wood{k}.mp3') for k in range(4)]
    for k in range(4):
        t=np.arange(int(.26*SR))/SR;th=np.sin(2*np.pi*([88,96,82,92][k]*t+1.6*(1-np.exp(-t/.014))))*np.exp(-t/.034);o=mix(.3,(th,0,.8),(flt(rs(cut(s[k],.01,.3),.62),'low',2400,1),0,.7),(flt(rs(w[k],.6),'low',1500,1),.002,.45));wr(f's_hoof{k}',o,-18,64,.07)
if __name__=='__main__':
    for n in(sys.argv[1:] or J):J[n]();print(n)
