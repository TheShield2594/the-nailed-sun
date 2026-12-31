# Speaks every line in assets/voices/lines.json that has no recording yet. Each speaker's voice is set in C below.
#   pip install kokoro-onnx soundfile scipy numpy        and ffmpeg
#   put kokoro.onnx and voices.bin (Kokoro-82M, Apache 2.0) in tools/sound, or point KOKORO at their folder
#   python3 tools/sound/voices.py
import json,os,sys,numpy as np,soundfile as sf,subprocess,time
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));M=os.environ.get('KOKORO',ROOT+'/tools/sound')+'/';os.chdir(ROOT+'/assets/voices')
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly,fftconvolve,butter,sosfilt
K=Kokoro(M+'kokoro.onnx',M+'voices.bin');V=K.get_voices();G=lambda *a:sum(K.get_voice_style(n)*w for n,w in a)
# voice blend, speed, pitch in semitones, room (0 dry .. 1 cathedral), lang
C={'Wren':(G(('af_sky',.55),('bf_lily',.45)),.92,3.2,.16,'en-us'),'Mother Meridian':(G(('bf_emma',.6),('bf_isabella',.4)),.82,-1.2,.62,'en-gb'),
'Ruth Calloway':(G(('af_sarah',.7),('af_kore',.3)),.94,0,.22,'en-us'),'Gus':(G(('am_fenrir',.7),('am_santa',.3)),.95,-.8,.05,'en-us'),'Abel':(G(('am_onyx',1),),.92,-1.4,.05,'en-us'),
'Edda':(G(('bf_emma',.5),('bf_alice',.5)),1.0,-.4,.05,'en-gb'),'Wick':(G(('am_puck',.8),('am_liam',.2)),1.06,.4,.05,'en-us'),'Moss':(G(('am_adam',.6),('am_onyx',.4)),.84,-1.6,.05,'en-us'),
'Mae':(G(('af_nova',.5),('af_kore',.5)),1.02,-.6,.05,'en-us'),'June':(G(('af_heart',.6),('af_jessica',.4)),1.02,.8,.05,'en-us'),'Odile':(G(('af_bella',.8),('af_nicole',.2)),.9,-1,.32,'en-us'),
'Sheriff Cobb':(G(('am_santa',.5),('am_fenrir',.5)),.88,-2.4,.32,'en-us'),'Clara Anselm':(G(('af_nicole',.5),('af_sarah',.5)),.92,0,.32,'en-us'),'Old Pim':(G(('am_santa',1),),.92,.4,.32,'en-us'),
'Tobias':(G(('am_santa',.4),('am_echo',.6)),.9,-2,.05,'en-us'),'Brother Tallow':(G(('am_echo',.5),('am_onyx',.5)),.8,-3.4,.42,'en-us'),'Sister Vitrine':(G(('bf_isabella',.7),('af_nicole',.3)),.88,1,.42,'en-gb'),
'Deacon Marrow':(G(('bm_lewis',.7),('am_onyx',.3)),.8,-4,.46,'en-gb'),'Eli':(G(('am_michael',1),),.98,0,.05,'en-us'),'Nell':(G(('af_jessica',.6),('af_river',.4)),.98,.3,.05,'en-us'),'Orrin':(G(('bm_daniel',.8),('bm_fable',.2)),.98,0,.05,'en-gb'),'Sabine':(G(('bf_isabella',.4),('af_aoede',.6)),1,-1,.05,'en-us'),
'Conductor':(G(('bm_george',1),),.86,-2,.5,'en-gb'),'Captive':(G(('am_liam',.6),('am_eric',.4)),1.12,.3,.05,'en-us'),'A regular':(G(('am_echo',.5),('bm_george',.5)),.86,-1,.4,'en-us'),
'robe':(G(('am_eric',.5),('am_liam',.5)),1.06,-1.6,.16,'en-us'),'robe2':(G(('af_river',.6),('af_alloy',.4)),1.04,-1,.16,'en-us'),'The Punctual Man':(G(('bm_fable',.7),('bm_daniel',.3)),.94,-1.6,.05,'en-gb'),'The hourkeeper':(G(('bm_lewis',.5),('bm_george',.5)),.78,-5,.6,'en-gb'),'The peddler':(G(('am_puck',.4),('bm_fable',.6)),1.04,1.2,.05,'en-gb')}
N=dict(smith1='Abel2',ruth1='Ruth Calloway',ruth2='Ruth Calloway',hymn='Mother Meridian',barkeep='Odile',ledger='Old Pim',cobb='Sheriff Cobb',child='Wren',anselm='Orrin',tallow='Brother Tallow',vitrine='Sister Vitrine',marrow='Deacon Marrow',wren='Wren',conductor='Conductor',glazier='Sister Vitrine',tobias1='Tobias',neighbor='Clara Anselm',falk='The Punctual Man',doctor='Eli',heretic='Sabine',wagons='Moss',digger='Orrin',baptist='A regular',grave='Ruth Calloway',guest='Clara Anselm')
C['Abel2']=(G(('am_michael',.6),('bm_george',.4)),.92,-1,.1,'en-us')
import tempfile;TMP=os.path.join(tempfile.gettempdir(),f'v{os.getpid()}.wav');rng=np.random.default_rng(3)
def ir(T):n=int(T*24000);t=np.arange(n)/24000;x=rng.standard_normal(n)*np.exp(-6.9*t/T);x=sosfilt(butter(2,[260,4800],'band',fs=24000,output='sos'),x);x[:int(.018*24000)]*=0;return x/np.sqrt((x**2).sum())
IR={}
def run(q):
    w=q['who'];o=f"{q['k']}.mp3"
    if os.path.exists(o):return
    if w.startswith('note:'):w=N.get(w[5:],'Ruth Calloway')
    st,sp,pt,rm,lang=C.get(w) or C['Eli'];t=q['t'].replace('STOP','stop.').replace('"','').replace('...','.')
    if t.isupper() or sum(c.isupper() for c in t)>len(t)*.5:t=t.lower().capitalize()
    r=2**(pt/12);a,_=K.create(t,voice=st,speed=min(2,max(.5,sp/r if pt>0 else sp/r)),lang=lang)
    a=np.asarray(a,np.float32)
    if pt:
        from math import gcd;p,qn=1000,int(round(1000*r));g=gcd(p,qn);a=resample_poly(a,p//g,qn//g)
    e=np.abs(a);k=np.where(e>.012)[0];a=a[max(0,k[0]-500):k[-1]+1800];a=sosfilt(butter(2,85,'high',fs=24000,output='sos'),a)
    if rm>.01:
        T=.35+rm*2.6;key=round(T,2);I=IR.setdefault(key,ir(T));wv=fftconvolve(np.concatenate([a,np.zeros(int(T*.7*24000))]),I)[:len(a)+int(T*.7*24000)];a=np.concatenate([a,np.zeros(len(wv)-len(a))])*(1-.25*rm)+wv*rm*.34
    a=a/np.sqrt((a[np.abs(a)>.01]**2).mean())*.13;a=np.where(np.abs(a)>.6,np.sign(a)*(.6+.35*np.tanh((np.abs(a)-.6)/.35)),a)
    sf.write(TMP,a,24000);subprocess.run(['ffmpeg','-y','-v','error','-i',TMP,'-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','40k',o],check=True)
L=json.load(open('lines.json'));t0=time.time()
if len(sys.argv)>1 and sys.argv[1].isdigit():L=L[:int(sys.argv[1])]
for i,q in enumerate(L):
    try:run(q)
    except Exception as ex:print('ERR',q['who'],q['t'][:50],ex)
    if i%40==0:print(i,len(L),round(time.time()-t0),flush=True)
print('DONE',round(time.time()-t0))
