import os,pickle,numpy as np,scipy.signal as ss; os.chdir('/home/claude/px/au'); src=open('mk.py').read().split("P={")[0]; exec(src)
O={**pickle.load(open('/home/claude/fz/pw.pkl','rb')),**pickle.load(open('/home/claude/fz/pw2.pkl','rb'))}
P=pickle.load(open('/home/claude/bk/au/ph.pkl','rb')); P['k']=P['c']
S=lambda w,a,b,k,i,o,pk:nr(fade(stretch(seg(w,a,b),k) if k!=1 else seg(w,a,b),i,o),pk)
P['m']=S('mom',22,95,6,60,140,.55); P['o']=S('odd',40,290,1.4,10,90,.7); P['u']=S('gum',62,240,1.6,10,90,.7); P['g']=S('gum',22,82,1,2,38,.55); P['d']=S('add',318,420,1,20,40,.6)
P['b']=S('bib',243,365,1,20,45,.6); P['l']=S('lid',22,96,6,50,140,.55); P['f']=nr(fade(ola(seg('off',275,425),720),60,150),.3)
P['j']=S('jog',18,125,1,2,28,.6); P['x']=S('box',28,235,1,2,40,.45); P['q']=S('queen',24,205,1,3,45,.6); P['y']=S('yes',22,100,2.2,40,60,.55); P['w']=S('wash',22,100,3,50,70,.6)
P['sh']=nr(fade(ola(seg('wash',345,510),720),60,150),.4); P['ch']=S('chair',22,168,1,3,25,.5); P['th']=nr(fade(ola(seg('bath',350,490),700),60,140),.3); P['ee']=S('cheese',172,420,1.8,15,110,.65); P['oo']=S('zoo',175,340,3,25,120,.65); P['ng']=S('king',310,430,4.5,60,150,.6)
mur=stretch(seg('mom',30,92),12); lp=ss.sosfiltfilt(ss.butter(4,420,'low',fs=SR,output='sos'),mur).astype(np.float32); lp/=np.abs(lp).max()
env=np.clip(lp,0,1)**.7
def voiced(nz,g):
    n=min(len(lp),len(nz)); z=nz[:n]/np.abs(nz).max(); return nr(fade((lp[:n]*.75+z*env[:n]*g+z*g*.25).astype(np.float32),60,140),.6)
P['z']=voiced(ola(seg('buzz',370,510),720),.75); P['v']=voiced(ola(seg('off',275,425),720),.4)
pickle.dump(P,open('/home/claude/fz/ph.pkl','wb')); print({k:round(len(v)/24000,2) for k,v in P.items()})
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as p
fig,a=p.subplots(4,8,figsize=(26,13))
for ax,(k,x) in zip(a.flat,P.items()): ax.specgram(x+1e-7,NFFT=256,Fs=24,noverlap=230,cmap='magma'); ax.set_title(k)
p.tight_layout(); p.savefig('/home/claude/fz/ph.png',dpi=50)
