# Measures every sound take: peak, loudness, brightness, silence at the start, click at the end.
# measures every take: peak, level, tone, attack, silence at the head, click at the tail
import sys,os,glob,re,collections,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from takes import rd,loud,cen,SR,A
base=set(os.listdir(A));F=collections.defaultdict(list);add=0
for f in sorted(glob.glob(A+'s_*.mp3')):
    n=os.path.basename(f)[:-4]
    if n in('s_wind','s_night'):continue
    F[re.sub(r'\d$','',n) if n[:6]!='s_load' and '_' not in n[2:] else n[:-2] if n[-2]=='_' else n].append(n)
bad=[]
for k,v in F.items():
    L=[]
    for n in v:
        x=rd(A+n+'.mp3');p=abs(x).max();i=int(np.argmax(abs(x)>.02*p));new=n+'.mp3' not in base;add+=os.path.getsize(A+n+'.mp3')*new;l=loud(x);L.append((n,l))
        hd=np.argmax(abs(x)>.015)/SR*1e3;tl=abs(x[-60:]).max();cut=(np.argmax(abs(x)>.9*p)-i)/SR*1e3
        print(('+ ' if new else '  ')+n.ljust(14),f'peak {20*np.log10(p):5.1f}  loud {l:6.1f}  tone {cen(x):5.0f} Hz  attack {cut:6.1f} ms  head {hd:5.1f} ms  {len(x)/SR:.2f} s  end {20*np.log10(tl+1e-9):4.0f} dB  {os.path.getsize(A+n+".mp3")//1024} KB')
        if new and(p>.999 or tl>.004 or hd>45):bad.append((n,round(p,3),round(float(tl),4),round(hd,1)))
    m=[l for _,l in L];print('   --',k,len(v),'takes, spread',round(max(m)-min(m),1),'dB')
print('added',add,'bytes','bad',bad)
