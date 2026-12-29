import sys; sys.path.insert(0,'/home/claude/fz')
import os; os.chdir('/home/claude/b2/au')
exec(open('/home/claude/bk/au/a.py').read().split("O={}; bad=[]")[0]); MR=5; G=T; SID=[3]
class TW:
    def generate(s,t,sid=3,speed=1): return G.generate(t,sid=SID[0],speed=speed)
T=TW()
from lessons import L as LS, audio_keys
import difflib,pickle,re,time
ONES='zero one two three four five six seven eight nine ten eleven'.split()
def sq(t):
    t=t.lower().replace('$',' dollars ').replace("o'clock",'oclock').replace(':',' ').replace('okay','ok')
    t=re.sub(r'(\d+) ?dollars',r'\1 dollars',re.sub(r'dollars\s+(\d+)',r'\1 dollars',t))
    t=re.sub(r'\b930\b|\b9 30\b','nine thirty',t)
    t=re.sub(r'\d{3,}',lambda m:' '.join(m[0]),t)
    t=re.sub(r'\b(\d+)\b',lambda m:ONES[int(m[0])] if int(m[0])<12 else m[0],t)
    t=re.sub(r"[^a-z]",'',t.replace("it's",'itis').replace("i'd",'iwould').replace("that's",'thatis').replace("i'm",'iam').replace("you're",'youare').replace("where's",'whereis').replace("what's",'whatis'))
    for a,b in {'sun':'son','too':'two','hour':'our','norah':'nora','ayoung':'yarn'}.items(): t=t.replace(a,b)
    return t
W='/home/claude/fz/wb/sherpa-onnx-whisper-base.en/base.en-'
RB=globals()['s'].OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='en',num_threads=2)
hear2=hear
def hearb(x):
    st=RB.create_stream(); y=ss.resample_poly(np.r_[np.zeros(9000,np.float32),x,np.zeros(12000,np.float32)],2,3); st.accept_waveform(16000,y); RB.decode_stream(st); return st.result.text.strip()
F='/home/claude/fz/o.pkl'; O=pickle.load(open(F,'rb')) if os.path.exists(F) else {}
O={k:v for k,v in O.items() if v[1]==1}
old=pickle.load(open('o.pkl','rb'))
CAR=["Okay, ","Now: ","Listen: ","Yes! ","Number one: "]
def rec(t,sid):
    k=(t,sid)
    if k in O: return
    if sid==3 and t in old: O[k]=(old[t],1.0,'old'); return
    SID[0]=sid; best=(None,-1,''); mn=.3 if ' ' not in t else .45
    for car in ([''] if ' ' in t else [])+CAR:
        for sp in (.84,.76):
            try:
                if not car:
                    x=np.array(T.generate(t,sid=sid,speed=sp).samples,np.float32); e=np.where(np.abs(x)>.02)[0]; x=x[max(0,e[0]-700):e[-1]+3000].copy(); x[:240]*=np.linspace(0,1,240); x[-1500:]*=np.linspace(1,0,1500); x*=.8/np.abs(x).max()
                else: x=cut(t if t[-1] in '.?!' else t+'.',car,sp)
            except Exception: x=None
            if x is None or len(x)/24000<mn: continue
            r=hearb(x)
            if sq(r)!=sq(t): r=hear2(x)
            q=difflib.SequenceMatcher(None,sq(r),sq(t)).ratio()
            if q>best[1]: best=(x,q,r)
            if q==1: break
        if best[1]==1: break
    if best[0] is None: print('NONE',sid,t,flush=True); return
    O[k]=best; pickle.dump(O,open(F+'.t','wb')); os.replace(F+'.t',F)
    print('OK' if best[1]==1 else 'XX',sid,t,'|',best[2],round(best[1],2),flush=True)
def sents(t): return re.findall(r'[^.?!]+[.?!]',t)
J=[]
for l in LS:
    for s,t,*_ in l['dlg']: J+=[(x.strip(),16 if s=='a' else 3) for x in sents(t)]
J+=[(k,3) for k in audio_keys()]
for t in ["Well done!","Great job!"]: J.append((t,3))
J=list(dict.fromkeys(J)); print(len(J),flush=True); t0=time.time()
for i,(t,s) in enumerate(J):
    rec(t,s)
    if i%20==0: print('##',i,round(time.time()-t0),flush=True)
print('DONE')
