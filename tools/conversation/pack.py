import sys; ARG=list(sys.argv)
import json,re,os,io,base64,pickle,subprocess,time
import numpy as np,soundfile as sf
from PIL import Image
exec(open('/home/claude/cv/items.py').read()); exec(open('/home/claude/cv/quiz.py').read())
D='/home/claude/english-zone-academy/public/conversation'
for x in('a','p','dl'): os.makedirs(f'{D}/{x}',exist_ok=True)
SW={'She gets home at five.':'I get home at five.','My sister makes dinner.':'I make dinner for my family.',"What's for dessert?":'What is for dessert?'}; SIT=SAYA; NM=lambda f:f[3:-4]; OUT=[]; used=set(); pics=set()
WHO={'Sara':'سارة','Adam':'آدم','Lina':'لينا','Mr Brown':'السيد براون','Noor':'نور','Emma':'إيما','Maya':'مايا','Omar':'عمر','Waiter':'النادل','Assistant':'البائعة','Officer':'الموظف'}
def dl(u,k,title,ar,intro,who,pc,lines):
    pics.update([NM(pc[0])+'_L',NM(pc[1])+'_R']); return dict(k=f'{u}{k}',t=title,ar=ar,i=intro,w=[[w,WHO[w]] for w in who],p=[NM(pc[0])+'_L',NM(pc[1])+'_R'],l=[[i%2,a,b] for i,(a,b) in enumerate(lines)])
for n,(u,g,en,ar,goal,cz,hw) in enumerate(LS,1):
    j=(n-1)%3; b=B[u]; X=data2.X[u]; cv=data.L[u-1]['conv'][j]; ws=wordset(u,g); used|={w[0] for w in ws}
    for i,(w,_,_2) in enumerate(cv['lines']): assert w=='AB'[i%2]
    l=dict(n=n,u=u,en=en,ar=ar,goal=goal,words=[[w[1],w[0],w[2],SW.get(s,s)] for w,s in zip(ws,b['W'][g])],dlg=dl(u,j+1,cv['title'],cv['ar'],b['IN'][j],(cv['who']['A'][0],cv['who']['B'][0]),X['chars'][j],[(a,s) for _,a,s in cv['lines']]))
    if n in R:
        r=R[n]; l['rule']=dict(t=r['t'],c=[[re.sub('&nbsp;','',a),s,list(y)] for a,s,y in r['c']],ar=r['ar'],bad=list(r['bad']),ex=[list(x) for x in r['ex']])
    if n in SOLO:
        m=X['model']; nmn=b['solo'][0].split()[-1]; pics.add(NM(m['pic'])+'_L')
        l['solo']=dict(k=f'{u}5',t=b['solo'][0],ar=b['solo'][1].replace('استمع إلى','الاستماع إلى'),i=SOIN[u],w=[nmn,WHO[nmn]],p=NM(m['pic'])+'_L',l=[[''.join(f'<b class="v">{a}</b>' if q else a for a,q in r_),y] for r_,y in zip(m['txt'],b['sar'])])
    if n in EXTRA:
        q=X['c4']; l['x']=dl(u,4,q['title'],b['c4'][0],b['c4'][1],q['who'],q['pics'],q['lines'])
    if j==0: l['say']=[[s,a] for s,(_,a) in zip(SIT[u],data.L[u-1]['say']) if '...' not in a]
    if j==1: l['qs']=[[a+' '+s,c,d] for a,s,c,d in X['qs']['rows'] if '...' not in c]
    if j==2: l['st']=[[q[0],STA[u][i],q[3]] for i,q in enumerate(X['steps']['rows'])]; used|={q[0] for q in X['steps']['rows']}
    S=[[s,a] for s,(_,a) in zip(SIT[u],data.L[u-1]['say'])]; o=[a for _,a in S]
    l['sq']=[[S[k][0],S[k][1],o[(k+2)%6],o[(k+4)%6]] for k in(2*j,2*j+1)]
    l.update(cz=CZ[n],gr=GR.get(n,[]),tf=TF.get(n,[]),qa=QA[n],ord=OR[n],wri=WRI[n],task=TSN[n],can=[f'أستطيع {goal}','أعرف كلمات الدرس الثماني، وأنطقها وحدي','أقول دوري في الحوار من دون قراءة']+([f'أستعمل قاعدة الدرس: <bdi dir="ltr">{R[n]["t"]}</bdi>'] if n in R else []))
    for q in l['cz']+l['gr']+l['qa']: assert len(set(q[1:4]))==3,q
    if j==2: l['q4']=Q4[u]; 
    OUT.append(l)
# خطوات الوحدة الأولى هي قصة سارة نفسها: نصها وصوتها من التسجيل الحقيقي
for l in OUT:
    if l['u']==1 and l.get('st') and l.get('solo'):
        for i,q in enumerate(l['st']): q[2]=re.sub('<[^>]+>','',l['solo']['l'][i][0]); q.append(f"d{l['solo']['k']}_{i}")
AR_U=[[u,data.L[u-1]['title'],{1:'التعريف بالنفس بثقة',2:'الحديث عن اليوم والعطلة والخطط',3:'في المطعم والمتجر والمطار',4:'الهاتف، والرأي، والمقابلة'}[u]] for u in(1,2,3,4)]
WK=[]
for u in(1,2,3,4):
    ls=[l for l in OUT if l['u']==u]; X=data2.X[u]; go_,tk,wr=W2D[u]; w0=next(l for l in ls if LS[l['n']-1][1]==0); rl=[l['rule'] for l in ls if 'rule' in l and l['n'] not in(5,10)]
    assert len(rl)==2,(u,len(rl)); so=ls[2].get('solo') or ls[1]['solo']
    WK.append(dict(n=u,u=u,en=data.L[u-1]['title'],ar=AR_U[u-1][2],goal=go_,words=w0['words'],rules=rl,dlgs=[l['dlg'] for l in ls],solo=so,st=ls[2]['st'],x=ls[2]['x'],q4=ls[2]['q4'],can=[a for _,a in X['can']],
      cz=sum((l['cz'] for l in ls),[]),gr=sum((l['gr'] for l in ls if l['n'] not in(5,10)),[]),tf=[],qas=[[l['qa'][:2],l['dlg']] for l in ls],sq=sum((l['sq'] for l in ls),[]),ord=sum((l['ord'] for l in ls),[]),
      task=TSN[tk] if tk else 'ماذا أفعل كل يوم، وماذا فعلت أمس، وما خطتي للعطلة القادمة',wri=WRI[wr] if wr else ('خمس جمل: يومي، وأمس، وخطتي',"I usually … Yesterday, I … I'm going to …")))
V=time.strftime('%m%d%H%M')
open(D+'/data.js','w').write('window.CV='+json.dumps(dict(L=OUT,W=WK,U=AR_U,T=[T1,T2,T3]),ensure_ascii=False,separators=(',',':'))+';')
open(D+'/index.html','w').write(open('/home/claude/cv/app.html').read().replace('@@V',V))
ic=used|set('headphone trophy glowing_star clapping_hands hundred_points open_book ear puzzle_piece speech_balloon studio_microphone check_mark_button cross_mark light_bulb bullseye thinking_face memo'.split())
IM={}
def put(k,m,fmt,**a): b_=io.BytesIO(); m.save(b_,fmt,**a); IM[k]=f'data:image/{fmt.lower()};base64,'+base64.b64encode(b_.getvalue()).decode()
for n in sorted(ic):
    f=next((p for p in(f'/home/claude/ml/ic2/{n}.png',f'/home/claude/b2/ic/{n}.png') if os.path.exists(p)),None)
    if not f: print('NO ICON',n); continue
    put(n,Image.open(f).convert('RGBA').resize((150,150),3),'WEBP',quality=82)
put('band',(lambda m:m.resize((900,int(m.height*900/m.width)),3))(Image.open('/home/claude/b2/band.jpg').convert('RGB')),'JPEG',quality=70)
put('logo',Image.open('/home/claude/conv/logo.png').convert('RGBA').resize((200,200),3) if Image.open('/home/claude/conv/logo.png').size[0]==Image.open('/home/claude/conv/logo.png').size[1] else Image.open('/home/claude/conv/logo.png').convert('RGBA'),'WEBP',quality=85)
open(D+'/img.js','w').write('window.IMG='+json.dumps(IM,separators=(',',':'))+';'); print('img.js',os.path.getsize(D+'/img.js')//1000,'KB')
for p in pics: m=Image.open(f'/home/claude/ml/ch/{p}.jpg').convert('RGB'); m.crop((0,0,m.width,m.width)).resize((240,240),3).save(f'{D}/p/{p}.jpg',quality=82)
for u in(1,2,3,4): m=Image.open(f'/home/claude/ml/ch/un{u}.jpg').convert('RGB'); m=m.crop((0,int(m.height*.1),m.width,int(m.height*.1)+int(m.width*.6))); m.resize((900,540),3).save(f'{D}/p/un{u}.jpg',quality=78)
if 'audio' in ARG:
    O=pickle.load(open('/home/claude/cv/o.pkl','rb')); slug=lambda k:re.sub(r'[^a-z0-9]+','_',k.lower()).strip('_')
    def mp(name,x,sr,br='56k'): sf.write('/tmp/t.wav',x,sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/t.wav','-ar','24000','-ac','1','-b:a',br,'-map_metadata','-1',name],check=True)
    lv=lambda x:(x*(.11/max(1e-4,np.sqrt(np.mean(x[np.abs(x)>.02]**2))))).clip(-.95,.95)
    for f in os.listdir(D+'/a'): os.remove(D+'/a/'+f)
    S={}
    for t in [SW.get(x,x) for x in json.load(open('/home/claude/cv/items.json'))]:
        if (t,3) not in O: print('MISSING',t); continue
        S[t]=lv(O[(t,3)][0]); mp(f'{D}/a/{slug(t)}.mp3',np.r_[np.zeros(1200),S[t],np.zeros(1900)],24000)
    full={}
    for u in(1,2,3,4):
        for k in(1,2,3,4,5):
            d=f'/home/claude/dr/{u}{k}'; T=json.load(open(d+'/j.json'))['turns']; x,sr=sf.read(d+'/v.wav'); n=5 if k==5 else 12 if k==4 else len(data.L[u-1]['conv'][k-1]['lines']); x=lv(x); T=T[len(T)-n:]  # القصة القصيرة: أول دور سؤال المذيعة، فلا يدخل
            for i in range(n):
                s=T[i][0]; e=T[i][0]+T[i][1]; y=x[int(s*sr):int(e*sr)].copy(); f=int(.012*sr); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); mp(f'{D}/a/d{u}{k}_{i}.mp3',y,sr,'64k')
            e=T[n-1][0]+T[n-1][1]; y=x[int(T[0][0]*sr):int(e*sr)]; full[u,k]=(y,sr); mp(f'{D}/a/d{u}{k}.mp3',y,sr,'64k')
    for a_,b_ in (('My dream is to visit fifty countries!','d15_4'),("No, thank you. That's all.",'d31_5')): import shutil; shutil.copy(f'{D}/a/{b_}.mp3',f'{D}/a/{slug(a_)}.mp3')
    import scipy.signal as ss
    R24=lambda y,sr:ss.resample_poly(y,1,sr//24000); Z=lambda s:np.zeros(int(s*24000)); C='/home/claude/english-zone-academy/public/curriculum/cv-a1'; os.makedirs(C,exist_ok=True)
    PT={}
    for l in OUT:
        a=[Z(.4)]
        for w in l['words']: a+=[S[w[0]],Z(1.3),S[w[3]],Z(2.4)]
        for r in l.get('rule',{}).get('ex',[]): a+=[S[r[0]+r[1]],Z(2)]
        for q in [l['dlg'],l.get('solo'),l.get('x')]:
            if q: a+=[Z(1),R24(*full[int(q['k'][0]),int(q['k'][1])]),Z(1.5)]
        PT[l['n']]=a; x=np.concatenate(a); mp(f'{C}/Lesson {l["n"]}.mp3',x,24000,'64k'); print(l['n'],round(len(x)/24000/60,1),'min')
if 'audio' in ARG:
    C=C.replace('cv-a1','cv-2w'); os.makedirs(C,exist_ok=True)
    for l in WK:
        a=[Z(.4)]
        for w in l['words']: a+=[S[w[0]],Z(1.3),S[w[3]],Z(2.4)]
        for r in l['rules']:
            for e in r['ex']: a+=[S[e[0]+e[1]],Z(2)]
        for q in l['dlgs']+[l['solo']]: a+=[Z(1),R24(*full[int(q['k'][0]),int(q['k'][1])]),Z(1.5)]
        x=np.concatenate(a); mp(f'{C}/Lecture {l["n"]}.mp3',x,24000,'64k'); print('Lecture',l['n'],round(len(x)/24000/60,1),'min')
print(subprocess.check_output(f'du -sh {D} {D}/*',shell=True).decode())
