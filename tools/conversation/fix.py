import sys; sys.path.insert(0,'/home/claude/fz')
import os; os.chdir('/home/claude/b2/au')
exec(open('/home/claude/bk/au/a.py').read().split("O={}; bad=[]")[0]); MR=5; G=T; SID=[3]
class TW:
    def generate(s,t,sid=3,speed=1): return G.generate(t,sid=SID[0],speed=speed)
T=TW()
import json; AU_=json.load(open('/home/claude/cv/items.json'))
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
F='/home/claude/cv/o3.pkl'; O=pickle.load(open(F if os.path.exists(F) else '/home/claude/fz/o.pkl','rb'))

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

ALT={'surname':['sir name','surr name','sur-name','Sir-name.'],'hometown':['home town','home-town'],'stayed':['staid','stay d','stade','stayd'],'soup':['soup.','soop','Soup!'],'size':['size.','sighs','Size!'],'sale':['sale.','sail','Sale!'],'map':['map.','Map!','a map'],
'My hometown is Cairo.':['My home town is Cairo.'],'weekend':['week end','week-end','weekend!'],'met':['met.','met!','Met?'],'I watched TV last night.':['I watched tee vee last night.','I watched T V last night.'],'She cooked lunch.':['She cooked lunch!','Shee cooked lunch.'],
'She gets home at five.':['She get s home at five.','She getts home at five.','She get-s home at five.','Shee gets home at five.'],'My sister makes dinner.':['My sister make s dinner.','My sister maykes dinner.',"My sister make's dinner.",'My sister may ks dinner.'],"What's for dessert?":['What is for dessert?','Whats for dessert?',"What's, for dessert?"],
'skill':['skill.','skill!','Skill?'],'Hello, everyone! My name is Sara.':['Hello everyone! My name is Sarah.','Hello, everyone! My name is Sara!'],'My dream is to visit fifty countries!':['My dream is to visit fifty countries.'],"No, thank you. That's all.":["No, thank you. That is all.","No thank you. That's all."]}
for t,al in ALT.items():
    best=(None,-1,'',''); mn=.22 if ' ' not in t else .5
    for a in al:
        for sp in (.84,.74,.92):
            try: x=np.array(T.generate(a,sid=3,speed=sp).samples,np.float32); e=np.where(np.abs(x)>.02)[0]; x=x[max(0,e[0]-700):e[-1]+3000].copy()
            except Exception as ex: continue
            x[:240]*=np.linspace(0,1,240); x[-1500:]*=np.linspace(1,0,1500); x*=.8/np.abs(x).max()
            if len(x)/24000<mn: continue
            for h in (hearb,hear2):
                r=h(x); tt=t if 'dessert' not in t else a; q=max(difflib.SequenceMatcher(None,sq(r),sq(z)).ratio() for z in [tt,t]+([a] if ' ' not in t else []))
                if q>best[1]: best=(x,q,r,a+' '+str(sp))
                if q==1: break
            if best[1]==1: break
        if best[1]==1: break
    print(t,'=>',best[2],round(best[1],2),best[3],0 if best[0] is None else round(len(best[0])/24000,2),flush=True)
    if best[0] is not None and best[1]>=(O[(t,3)][1] if (t,3) in O else 0): O[(t,3)]=best[:3]
pickle.dump(O,open('/home/claude/cv/o.pkl','wb')); print('SAVED',len(O))
