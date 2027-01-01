import re,os,sys; sys.path[:0]=['/home/claude/ml','/home/claude/conv']
_c=os.getcwd(); os.chdir('/home/claude/ml'); _g={}
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()): exec(open('base12.py').read(),globals())
os.chdir(_c)
def wordset(u,g): return data.L[u-1]['words'] if g==0 else data2.X[u]['words'][g-1]['w']
AU_=[]
for n,(u,g,*_) in enumerate(LS,1):
    AU_+=[w[1] for w in wordset(u,g)]+list(B[u]['W'][g])
    if n in R: AU_+=[a+s for a,s,_ in R[n]['ex']]
for u in(1,2,3,4): AU_+=[a for _,a in data.L[u-1]['say']]+[a+' '+b for a,b,*_ in data2.X[u]['qs']['rows']]+[q[3] for q in data2.X[u]['steps']['rows']]
AU_=list(dict.fromkeys(AU_))
