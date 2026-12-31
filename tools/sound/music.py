# The score, note by note. python3 music.py title day1 ...   Needs the VSCO 2 Community Edition samples (see samples.py).
import sys;from instruments import *
def ch(s):  # chord -> list of guitar-range notes
    T={'Dm':'D2 A2 D3 F3 A3 D4 F4','C':'C2 G2 C3 E3 G3 C4 E4','Bb':'Bb1 F2 Bb2 D3 F3 Bb3 D4','A':'A1 E2 A2 C#3 E3 A3 C#4','Am':'A1 E2 A2 C3 E3 A3 C4','Gm':'G1 D2 G2 Bb2 D3 G3 Bb3','F':'F1 C2 F2 A2 C3 F3 A3','Eb':'Eb2 Bb2 Eb3 G3 Bb3 Eb4 G4','G':'G1 D2 G2 B2 D3 G3 B3','D':'D2 A2 D3 F#3 A3 D4 F#4','Em':'E2 B2 E3 G3 B3 E4 G4','Asus':'A1 E2 A2 D3 E3 A3 D4','Bm':'B1 F#2 B2 D3 F#3 B3 D4','E':'E2 B2 E3 G#3 B3 E4 G#4'}
    return [nt(x) for x in T[s].split()]
def mel(M,f,s,t0=0):
    t=t0
    for w in s.split():
        n,d=w.split(':');d=float(d)
        if n!='-':f(nt(n),t,d)
        t+=d
    return t
def wh(M,v=.3,pan=.05,send=.75):
    st={'p':None}
    def f(n,t,d):
        p=st['p'];M.add(whistle(p if p and abs(p-n)<=7 else n-1,n,d*M.b*.96,v),t,pan,send,hum=.004);st['p']=n
    return f
def ins(M,I,v=.5,pan=0,send=.35,leg=1.02,tr=0,**k):return lambda n,t,d:M.p(I,n+tr,t,d*leg,v,pan,send,**k)
def strs(M,c,t,d,v=.2,att=.5,hi=True):
    k=ch(c);M.p(vc,k[1] if k[1]>=36 else k[1]+12,t,d,v,.35,.45,att=att,rel=.5);M.p(va,[k[3]+12 if k[3]<48 else k[3],k[4]],t,d,v*.8,-.15,.45,att=att,rel=.5)
    if hi:M.p(vn,[k[5] if k[5]>54 else k[5]+12,k[6] if k[6]>54 else k[6]+12],t,d,v*.6,-.45,.5,att=att,rel=.6)
def bass(M,I,c,t,d,v=.5):n=ch(c)[0];n=n if n>=28 else n+12;M.p(I,n,t,d,v,.1,.12)
TH='A4:1 D5:1.5 E5:.5 F5:1 | E5:.5 D5:.5 C5:1 A4:2 | Bb4:1 D5:1.5 F5:.5 E5:1 | C#5:.5 D5:.5 E5:3 | A4:1 D5:1.5 E5:.5 F5:1 | G5:.5 F5:.5 E5:1 C5:2 | D5:1 Bb4:1.5 G4:.5 A4:1 | D5:4'.replace('|','')
TP=['Dm','C','Bb','A','Dm','C','Gm','Dm']
def pick(M,I,c,t,v=.4,pat=(0,2,4,5,3,4,2,4),st=.5,pan=-.2,send=.22):
    k=ch(c)
    for i,p in enumerate(pat):
        if p is not None:M.p(I,k[p],t+i*st,1.6,v*(1.15 if i==0 else .8 if i%2 else .95),pan,send,rel=.35)
def strum(M,I,c,t,v=.4,up=False,d=.8,pan=.2,send=.15):
    k=ch(c)[1:];k=k[::-1][:4] if up else k
    for i,n in enumerate(k):M.p(I,n,t+i*.018/M.b*(.7 if up else 1),d,v*(.7 if up else 1)*(.85+.05*i),pan,send,rel=.08)
def title():
    M=Mix(69,72,6);P=['Dm','Dm']+TP+TP
    for b,c in enumerate(P):
        t=b*4;pick(M,gn,c,t,.42)
        if b in(0,1):M.p(hm,[nt('D3'),nt('A3')],t,4.2,.13,.3,.5,att=.8,rel=.8)
        elif b<10:M.p(hm,ch(c)[2:4],t,4.1,.10,.3,.5,att=.5,rel=.5)
        if b>=2 and b%2==0:M.p(bd,None,t,2,.4,0,.4);M.p(bd,None,t+.75,2,.22,0,.4)
        if b>=6:strs(M,c,t,4.05,.17+.012*max(0,b-6),hi=b>=10);bass(M,cb,c,t,4,.22)
        if b>=10:strum(M,ga,c,t,.2);strum(M,ga,c,t+2.5,.14,True);M.p(tm,None,t+3.5,1,.10,-.3,.4);M.p(tm,None,t+3.75,1,.14,-.3,.4)
    mel(M,wh(M,.25),TH,8);mel(M,ins(M,sv,.34,-.25,.6,att=.06,rel=.2),TH,40)
    mel(M,ins(M,hn,.20,.4,.6,tr=-12,att=.08,rel=.3),TH,40)
    for t,n in((0,'A5'),(4,'D6'),(36,'A5'),(38,'D6')):M.p(gl,nt(n),t,3,.05,.5,.9)
    M.p(cr,None,36.5,4,.12,.2,.6);M.out('title',rms=.12)
def day1():
    M=Mix(62,72,7);P='Dm Dm Bb Bb Gm Gm A A Dm C Bb F Gm Gm Asus A Dm Dm'.split()
    for b,c in enumerate(P):
        k=ch(c);t=b*4
        if b%2==0 or b in(9,11):
            M.p(gn,k[0],t,4,.42,-.15,.4,rel=.8);M.p(gn,k[2],t+.5,3,.26,-.15,.4,rel=.8);M.p(gn,k[4],t+1,3,.3,-.15,.4,rel=.8);M.p(gn,k[5],t+1.5,3,.28,-.15,.4,rel=.8);M.p(gn,k[3],t+2.5,2,.22,-.15,.4,rel=.8)
        else:
            M.p(gn,k[4],t+.5,2,.25,-.15,.4,rel=.8);M.p(gn,[k[3],k[5]],t+2,2,.24,-.15,.4,rel=.8)
        strs(M,c,t,4.1,.085,att=1.4,hi=b>8);
        if b%4==0:M.p(cb,ch(c)[0] if ch(c)[0]>30 else ch(c)[0]+12,t,7,.15,.2,.4,att=1.2,rel=1)
    mel(M,ins(M,cl,.26,.3,.6,att=.07,rel=.25),'A4:3 D5:1 C5:1.5 A4:2.5 - -'.replace(' - -',' -:8'),8)
    mel(M,ins(M,cl,.24,.3,.6,att=.07,rel=.25),'Bb4:2 A4:1 G4:1 A4:4',24)
    mel(M,wh(M,.15,.2,.9),'A4:1 D5:1.5 E5:.5 F5:1 E5:.5 D5:.5 C5:1 A4:2 Bb4:3 D5:1 C5:4',32)
    mel(M,ins(M,ob,.2,-.3,.6,att=.08,rel=.3),'D5:3 C5:1 Bb4:1 A4:1 G4:2 A4:7',48)
    for t in(6,30,46,62):M.p(sc,None,t,4,.03,-.6,.9)
    M.out('day1',rms=.075,T=3.4)
def day2():
    M=Mix(78,72,6);P='F C Dm Bb F C Gm Bb Dm C Bb F Gm Bb C C F F'.split()
    for b,c in enumerate(P):
        t=b*4;pick(M,ga,c,t,.30,(0,3,5,4,2,5,3,4),pan=-.25);bass(M,cbp,c,t,1.5,.34)
        if b%2:M.p(cbp,ch(c)[1],t+2.5,1,.24,.1,.15)
        if b>=4:strs(M,c,t,4.05,.08,att=.8,hi=b>=8)
        M.p(sh,None,t+1,.5,.05,.4,.2);M.p(sh,None,t+3,.5,.06,.4,.2)
    mel(M,ins(M,hm,.17,.25,.5,tr=0,att=.05,rel=.15),'C4:2 F4:1 E4:1 G4:3 E4:1 F4:2 D4:1 C4:1 D4:4 C4:2 F4:1 E4:1 G4:2 C4:2 Bb3:1.5 D4:.5 G4:2 F4:4',16)
    mel(M,ins(M,svp,.30,-.2,.6,att=.09,rel=.25),'A4:3 F4:1 E4:2 G4:2 F4:1.5 D4:.5 F4:2 C5:4 Bb4:2 A4:1 G4:1 F4:2 D4:2 E4:3 G4:1 C5:4',32)
    mel(M,wh(M,.13,.1,.9),'C5:1 F5:3 A4:4',64);M.out('day2',rms=.08,T=2.8)
def night():
    M=Mix(82,72,6);P='Dm Dm Bb A Gm Dm Eb A Dm F Bb Gm Eb Dm A A Bb F Gm Dm Eb Eb A Dm'.split()
    for b,c in enumerate(P):
        t=b*3;k=ch(c);M.p(hp,k[0] if k[0]>=28 else k[0]+12,t,3,.30,-.3,.5,rel=.8);M.p(hp,k[3],t+1,2,.17,-.3,.5,rel=.8);M.p(hp,[k[4],k[5]],t+2,2,.15,-.3,.5,rel=.8)
        strs(M,c,t,3.05,.07,att=.8,hi=b>=8)
        if b%2==0:M.p(gl,k[5]+24 if k[5]+24<=100 else k[5]+12,t+1.5,3,.022,.5,.9)
    mel(M,ins(M,svp,.34,.15,.65,att=.1,rel=.3),'A4:2 D5:1 F5:3 E5:1 D5:1 Bb4:1 C#5:3 D5:2 Bb4:1 A4:3 G4:1 Bb4:1 Eb5:1 E5:3',0)
    mel(M,ins(M,cl,.20,.35,.6,att=.07,rel=.25),'F5:2 E5:1 C5:3 D5:2 Bb4:1 G4:3 Bb4:2 Eb5:1 D5:3 C#5:2 A4:1 A4:3',24)
    mel(M,ins(M,svp,.34,.15,.65,att=.1,rel=.3),'D5:2 F5:1 A5:3 G5:1 Bb5:1 G5:1 F5:3 Eb5:2 G5:1 Bb5:2 G5:1 E5:2 C#5:1 D5:3',48)
    M.out('night',rms=.08,T=3.6)
def town():
    M=Mix(104,64,5);P='G G C G Em C D D G G C G C D G G'.split()
    for b,c in enumerate(P):
        t=b*4;k=ch(c);bass(M,cbp,c,t,1,.42);M.p(cbp,k[1]-0 if k[1]<41 else k[1]-12,t+2,1,.36,.1,.12);strum(M,ga,c,t+1,.24,d=.4);strum(M,ga,c,t+3,.24,d=.4);strum(M,ga,c,t+3.5,.13,True,d=.3)
        for i in range(8):M.p(sh,None,t+i*.5,.3,.035 if i%2 else .06,.5,.15)
        if b>=8:M.p(up,[k[3]+12,k[4]+12,k[5]+12],t+1,.4,.12,-.4,.3,rel=.1);M.p(up,[k[3]+12,k[4]+12,k[5]+12],t+3,.4,.12,-.4,.3,rel=.1)
    A='D5:.5 E5:.5 G5:1 G5:.5 A5:.5 B5:1 A5:.5 G5:.5 E5:1 D5:2 E5:.5 G5:.5 C6:1 B5:.5 A5:.5 G5:1 B5:.5 A5:.5 G5:.5 E5:.5 D5:2 '
    mel(M,ins(M,sv,.26,-.15,.35,att=.02,rel=.1,leg=.92),A+'E5:1 G5:1 B5:1 G5:1 C5:1 E5:1 G5:2 A5:1 F#5:1 D5:1 E5:.5 F#5:.5 D5:4',0)
    mel(M,ins(M,sv,.28,-.15,.35,att=.02,rel=.1,leg=.92),A+'E5:.5 G5:.5 C6:1 B5:1 G5:1 A5:.5 B5:.5 A5:.5 F#5:.5 D5:2 G5:1 B5:.5 A5:.5 G5:2 G5:4',32)
    mel(M,ins(M,gn,.24,.3,.3,rel=.2),'B4:2 D5:2 C5:1 B4:1 A4:2 G4:2 E4:2 D4:2 F#4:2 '.replace(' ',' '),32);M.out('town',rms=.085,T=1.6)
def fight():
    n=64;A=Mix(132,n,4);B=Mix(132,n,4);P='Dm Dm Bb Bb Gm Gm A A Dm C Bb A Gm Eb A A'.split()
    for b,c in enumerate(P):
        t=b*4;k=ch(c);r=k[0] if k[0]>=28 else k[0]+12;q=k[1] if k[1]>=36 else k[1]+12
        for i in range(8):
            acc=i in(0,3,6);A.p(vcs,[q,q-0][0] if i%4!=3 else k[2]+(12 if k[2]<43 else 0),t+i*.5,.3,.30 if acc else .17,.3,.18);A.p(cbs,r if r<=40 else r-12,t+i*.5,.3,.26 if acc else .12,.1,.1) if i%2==0 or acc else 0
        for i in(0,1.5,3):A.p(eg,None,t+i,1,.34 if i==0 else .22,0,.3)
        for i,v in((.5,.10),(1,.16),(2,.22),(2.5,.1),(2.75,.13),(3.5,.18)):A.p(tm,None,t+i,.5,v,-.35,.25)
        for i in range(8):A.p(sh,None,t+i*.5,.2,.05 if i%2 else .03,.55,.1)
        if b%4==3:
            for i in range(6):A.p(sn,None,t+2.5+i*.25,.4,.05+.025*i,.2,.25)
        # stem B
        for i in range(16):
            m=[k[5],k[4],k[6],k[4]][i%4];m=m+12 if m<62 else m;B.p(vns,m,t+i*.25,.2,.17 if i%4==0 else .10,-.4,.25)
        if b%2==0:B.p(cy,None,t,3,.13,.4,.5);B.p(BD,None,t,2,.3,0,.4)
        for i in(0,.75,1.5):B.p(tbs,[r+12 if r+12>=34 else r+24,q],t+i,.4,.24,.4,.3)
        strum(B,ga,c,t+2,.2,d=.3);strum(B,ga,c,t+2.5,.14,True,d=.3);strum(B,ga,c,t+3.5,.17,d=.3)
        for i in range(4):B.p(sn,None,t+1+i*2 if i<2 else t+3.5+(i-2)*.25,.4,.18 if i<2 else .1,.15,.25)
    mel(B,ins(B,tp,.30,-.1,.5,att=.02,rel=.12,leg=.95),'D5:1.5 E5:.5 F5:2 E5:.5 D5:.5 A4:3 Bb4:1.5 D5:.5 F5:2 E5:1 D5:1 F5:2 G5:1.5 F5:.5 D5:2 Bb4:1 D5:1 G5:2 E5:1 C#5:1 A4:2 A5:4 F5:1.5 E5:.5 D5:2 G5:1 E5:1 C5:2 D5:1.5 F5:.5 Bb5:2 A5:1 G5:1 E5:2 D5:1.5 Bb4:.5 G5:2 Bb5:2 G5:2 A5:3 G5:.5 F5:.5 E5:4',0)
    mel(B,ins(B,hn,.24,.35,.5,att=.03,rel=.2),'D3:4 F3:4 F3:4 D3:4 G3:4 Bb3:4 A3:4 C#3:4 D3:4 E3:4 F3:4 E3:4 D3:4 G3:4 A3:8',0);A.out('fight_a',rms=.10,T=1.7);B.out('fight_b',rms=.10,T=1.7)
def boss():
    M=Mix(148,96,4);P='Dm Dm Eb Eb Dm Dm Gm A Bb C Dm Dm Gm Eb A A Dm C Bb A Gm Dm Eb A'.split()
    for b,c in enumerate(P):
        t=b*4;k=ch(c);r=k[0] if k[0]>=28 else k[0]+12;q=k[1] if k[1]>=36 else k[1]+12
        for i in range(12):M.p(vcs,[q,k[3]+12 if k[3]<48 else k[3],q][i%3],t+i/3,.2,.25 if i%3==0 else .13,.3,.18);M.p(vas,[k[4],k[5],k[4]][i%3]+(12 if k[4]<50 else 0),t+i/3,.2,.14 if i%3==0 else .09,-.3,.2)
        for i,v in((0,.42),(1.333,.2),(2,.32),(3.333,.24),(3.667,.28)):M.p(eg,None,t+i,1,v,0,.3)
        for i,v in((1,.25),(3,.28)):M.p(sn,None,t+i,.5,v,.1,.3)
        for i in(.667,1.667,2.333,2.667):M.p(TM,None,t+i,.5,.13,-.35,.25)
        M.p(tb,[r+12 if r+12>=34 else r+24,q],t,1.6,.26,.4,.4,rel=.15);M.p(tbs,[q],t+2,.4,.26,.4,.3);M.p(tbs,[q],t+3.333,.3,.22,.4,.3)
        if b%4==0:M.p(gg,None,t,5,.16,-.2,.6);M.p(cy,None,t,3,.15,.4,.5)
        if b>=8:strs(M,c,t,4,.15,att=.1)
        if b%8==7:M.p(cr,None,t,4,.12,.3,.5)
    mel(M,ins(M,hn,.32,.25,.5,att=.03,rel=.2),'A3:2 D4:4 E4:1 F4:1 G4:4 Eb4:4 D4:2 A3:4 F3:2 G3:4 A3:4'.replace('G4','G3').replace('F4','F3').replace('E4','E3').replace('Eb4','Eb3').replace('D4','D3'),0)
    mel(M,ins(M,tp,.32,-.15,.5,att=.02,rel=.12,leg=.96),'F5:3 D5:1 G5:3 E5:1 A5:4 F5:2 D5:2 G5:2 Bb5:2 Eb5:2 G5:2 A5:6 E5:2 D5:1 A5:3 G5:1 C6:3 F5:1 Bb5:3 E5:1 A5:3 D5:1 G5:3 F5:4 Eb5:2 G5:2 A5:4'.replace('C6:3','G5:3').replace('Bb5','A5'),32);M.out('boss',rms=.135,T=1.8)
def chase():
    M=Mix(164,96,4);P='Dm Dm Dm Dm C C Bb Bb Gm Gm Dm Dm Bb C A A Dm F C Gm Bb F A A'.split()
    for b,c in enumerate(P):
        t=b*4;k=ch(c)
        for i in range(4):
            bass(M,cbp,c,t+i,.5,.34) if i%2==0 else M.p(cbp,k[1] if k[1]<=40 else k[1]-12,t+i,.5,.28,.1,.12)
            strum(M,ga,c,t+i+.5,.20,d=.2);strum(M,ga,c,t+i+.75,.12,True,d=.2)
            M.p(sp,None,t+i,.3,.09,.2,.12);M.p(sp,None,t+i+.5,.3,.17,.2,.12);M.p(sp,None,t+i+.75,.3,.13,.2,.12)
        M.p(eg,None,t,1,.24,0,.25);M.p(eg,None,t+2.5,1,.16,0,.25)
        if b>=4:
            for i in range(8):M.p(vas,[k[4],k[5]][i%2]+(12 if k[4]<52 else 0),t+i*.5,.25,.13,-.35,.2)
        if b%4==0:M.p(cy,None,t,2,.09,.4,.5)
        if b>=16:strs(M,c,t,4,.12,att=.1)
    mel(M,ins(M,sv,.3,-.2,.4,att=.02,rel=.1,leg=.94),'D5:1 F5:1 A5:1 F5:1 G5:.5 A5:.5 G5:.5 F5:.5 D5:2 E5:1 G5:1 C6:1 G5:1 F5:1 D5:1 Bb4:2 D5:1 G5:1 Bb5:1 G5:1 A5:1 F5:1 D5:2 F5:2 G5:2 A5:4'.replace('  ',' '),16)
    mel(M,ins(M,tp,.30,.1,.5,att=.02,rel=.12,leg=.95),'A5:3 F5:1 C5:2 F5:2 E5:3 G5:1 D5:2 G5:2 F5:3 D5:1 A5:3 F5:1 E5:8'.replace('  ',' '),64)
    mel(M,ins(M,hn,.22,.35,.5,att=.04,rel=.2),'D3:4 F3:4 E3:4 G3:4 D3:4 F3:4 A3:4 C#3:4',64);M.out('chase',rms=.115,T=1.5)
def siege():
    M=Mix(112,80,5);P='Dm Dm Dm Dm Bb Bb Gm A Dm Dm C C Bb Gm A A Eb Eb A A'.split()
    for b,c in enumerate(P):
        t=b*4;k=ch(c);q=k[1] if k[1]>=36 else k[1]+12
        for i in(0,.75,2,2.75,3.25):M.p(eg,None,t+i,1,.32 if i==0 else .17,0,.35)
        for i in range(16):M.p(vcs,q if i%8<6 else q+1,t+i*.25,.2,.17 if i%4==0 else .09,.3,.2)
        M.p(vct,k[2]+(12 if k[2]<40 else 0),t,4,.10,.2,.4,att=.4,rel=.4);M.p(vnt,[k[5]+12 if k[5]<56 else k[5]],t,4,.07,-.4,.5,att=.6,rel=.5)
        if b>=4:M.p(tm,None,t+1.5,1,.17,-.3,.3);M.p(tm,None,t+3.5,1,.2,-.3,.3)
        if b>=8:
            for i in range(4):M.p(vns,[k[5]+12,k[4]+12][i%2],t+i+.5,.3,.12,-.3,.3)
            M.p(tb,q,t,3,.2,.4,.45,att=.05,rel=.3)
        if b%4==0:M.p(gg,None,t,5,.10,-.3,.7)
    mel(M,ins(M,hn,.28,.3,.6,att=.06,rel=.3),'A3:4 D3:4 F3:4 E3:4 D3:4 F3:4 G3:4 A3:4',16);mel(M,ins(M,tp,.26,-.1,.6,att=.03,rel=.2),'A4:2 D5:3 E5:1 F5:2 E5:4 C5:4 D5:2 Bb4:4 G5:2 E5:8 G5:3 Eb5:1 Bb4:4 C#5:3 E5:1 A5:4',32);M.out('siege',rms=.115,T=2.2)
def dread():
    M=Mix(50,48,8);r=M.r
    for i,(a,b) in enumerate((('D2','A2'),('Eb2','Bb2'),('D2','Ab2'),('C#2','G2'))):
        t=i*12;M.p(vc,[nt(a),nt(b)],t,9,.16,.3,.7,att=2.5,rel=1.5);M.p(cb,nt(a),t+2,8,.16,.1,.6,att=2,rel=1.5);M.p(vc,[nt(a)+12],t+6,8,.09,-.3,.8,att=2.5,rel=1.5);M.p(vct,nt(b)+12,t+7,5,.06,-.4,.9,att=2,rel=1);M.p(bd,None,t,4,.3,0,.8);M.p(bd,None,t+.6,4,.2,0,.8);M.p(sc,None,t+4+r.uniform(0,3),5,.07,r.uniform(-.7,.7),1);M.p(gg,None,t+9,6,.05,.4,1)
        for n,q in(('A5',3),('Bb5',3.4),('E6',8.2)):M.p(gl,nt(n)-(1 if i%2 else 0),t+q,3,.018,.4,1)
        M.p(up,[nt('D1')+i%2],t+10,5,.24,-.2,.8,rel=1);M.p(vn,nt(('A5','Bb5','Ab5','G5')[i]),t+5,5,.03,-.5,1,att=2,rel=1.5)
    M.out('dread',rms=.07,T=5)
def end():
    M=Mix(66,72,8);P=['D','G','D','A','Bm','G','D','D','G','A','Bm','G','D','A','D','D','G','D'];
    for b,c in enumerate(P):
        t=b*4;pick(M,gn,c,t,.36);bass(M,cbp,c,t,3,.24)
        if b>=3:strs(M,c,t,4.05,.10+.012*b if b<13 else .16,att=.6,hi=b>=6)
        if b>=8:M.p(hp,ch(c)[2:7:2],t,3,.12,-.4,.5,rel=.8);M.p(hn,ch(c)[2] if ch(c)[2]>=36 else ch(c)[2]+12,t,4,.13,.35,.6,att=.3,rel=.5)
        if b in(8,12):M.p(cr,None,t-3,4,.12,.2,.6)
    mel(M,wh(M,.2),'A4:1 D5:1.5 E5:.5 F#5:1 E5:.5 D5:.5 B4:1 G4:2 A4:1 D5:1.5 F#5:.5 A5:1 E5:4',8)
    mel(M,ins(M,sv,.36,-.2,.6,att=.07,rel=.25),'B4:1 D5:1.5 G5:.5 F#5:1 E5:3 C#5:1 D5:1 F#5:1.5 B5:.5 A5:1 G5:1.5 F#5:.5 D5:2 A5:3 F#5:1 E5:2 F#5:.5 G5:.5 E5:1 D5:8 B4:2 D5:2 D5:4',32)
    M.p(gn,ch('D'),71.5,6,.3,-.1,.5,rel=2);M.out('end',False,rms=.11,T=3)
def stings():
    def go(n,f,beats=8,bpm=90,T=2.6,r=.10):M=Mix(bpm,beats,6);f(M);M.out(n,False,rms=r,T=T)
    def done(M):
        for i,n in enumerate('D3 A3 D4 F#4 A4 D5'.split()):M.p(ga,nt(n),i*.12,4,.4,-.2,.4,rel=1)
        strs(M,'D',.6,3,.24,att=.15);M.p(hn,[nt('D3'),nt('A3')],.6,2.6,.26,.3,.5,att=.05,rel=.4);mel(M,ins(M,tp,.3,0,.6,rel=.3),'A4:.5 D5:.5 F#5:2.4',.6);M.p(gl,nt('D6'),1.7,3,.10,.4,.9);M.p(eg,None,.6,2,.4,0,.4)
    def new(M):
        M.p(gn,nt('D3'),0,3,.5,-.2,.5,rel=1);M.p(gn,nt('A3'),.33,3,.4,-.2,.5,rel=1);M.p(gn,nt('Eb4'),.66,3,.42,-.2,.5,rel=1);M.p(gn,nt('D4'),1.33,4,.42,-.2,.5,rel=1);M.p(vc,[nt('D2'),nt('A2')],1.33,2.5,.2,.2,.6,att=.4,rel=.6);M.p(bd,None,1.33,2,.4,0,.6)
    def disc(M):strs(M,'Bb',0,2.1,.26,att=.7);strs(M,'F',2,3,.3,att=.2);M.p(hn,[nt('F3'),nt('C3')],2,3,.3,.3,.6,att=.1,rel=.5);mel(M,ins(M,ob,.22,-.2,.7,att=.05,rel=.3),'D5:1 F5:1 C5:3',0);M.p(hp,[nt(x) for x in 'F3 A3 C4 F4 A4 C5'.split()],2,3,.2,-.4,.6,rel=1);M.p(cr,None,0,2.5,.1,.2,.6)
    def dead(M):M.p(gg,None,0,7,.4,0,.6);M.p(vc,[nt('D2'),nt('Eb2')],0,4,.3,.2,.6,att=.1,rel=1.2);M.p(cb,nt('D2'),0,5,.3,0,.5,att=.1,rel=1.2);mel(M,ins(M,svp,.3,-.2,.8,att=.15,rel=.5),'A4:1.5 F4:1 D4:4',1);M.p(bd,None,0,3,.6,0,.6)
    def nail(M):
        M.p(vnt,[nt('D4'),nt('Eb4')],0,6,.14,-.3,.6,att=3.5,rel=.2);M.p(vct,[nt('D2'),nt('A2'),nt('Eb3')],0,6,.2,.3,.6,att=3.5,rel=.2);M.p(cr,None,2,4,.24,.2,.6);M.p(sc,None,3,3,.12,-.3,.8);M.p(eg,None,6,3,.7,0,.6);M.p(BD,None,6,3,.6,0,.6);M.p(gg,None,6,7,.45,0,.6);strs(M,'Dm',6,4,.34,att=.05);M.p(tb,[nt('D2'),nt('A2'),nt('D3')],6,3.5,.36,.4,.5,rel=.6);M.p(gl,nt('A5'),7,4,.08,.4,1);M.p(gl,nt('D6'),7.6,4,.08,.4,1)
    def hit(M):M.p(eg,None,0,2,.7,0,.6);M.p(BD,None,0,2,.6,0,.6);M.p(tb,[nt('D2'),nt('Ab2')],0,2.4,.4,.3,.6,rel=.6);M.p(vct,[nt('Eb3'),nt('D3')],0,3,.24,-.2,.6,rel=.8);M.p(cy,None,0,3,.2,.3,.6)
    go('s_done',done,6);go('s_new',new,6);go('s_disc',disc,7);go('s_dead',dead,8,70,4);go('s_nail',nail,12,90,4,.12);go('s_hit',hit,4,90,3,.13)
for f in(sys.argv[1:] or 'title day1 day2 night town fight boss chase siege dread end stings'.split()):globals()[f]()
