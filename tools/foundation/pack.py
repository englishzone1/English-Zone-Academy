import os,sys,re,json,shutil,pickle,subprocess,zipfile,time; sys.path[:0]=['/home/claude/fz','/home/claude/b2']
import numpy as np,soundfile as sf
from PIL import Image
from data import AR; from lessons import *
D='/home/claude/english-zone-academy/public/foundation'; B='/home/claude/b2'
for x in ('a','f','dl'): os.makedirs(f'{D}/{x}',exist_ok=True)
aud='audio' in sys.argv
json_L=[{k:l[k] for k in('n','ar','en','can','letters','read','reads','words','scene','dlg','tt','table','turn','ex','notes','order','reply','plus','pr')} for l in L]
V=time.strftime('%m%d%H%M')
open(D+'/data.js','w').write('window.FZ='+json.dumps(dict(L=json_L,AR=AR,SY=SY,TF=TF,TS=TS_,TW=TW_,TQ=TQ,AZ=AZ,CQ=CQ,SI=SI,PH=PH2),ensure_ascii=False,separators=(',',':'))+';')
h=open('/home/claude/fz/app/index.html').read().replace('@@V',V); open(D+'/index.html','w').write(h)
ic=icons()|{r[1] for r in AR}|set('headphone trophy glowing_star clapping_hands hundred_points man_office_worker woman_office_worker open_book ear puzzle_piece direct_hit memo'.split())
import base64,io
IM={}
def put(k,m,fmt,**a): b=io.BytesIO(); m.save(b,fmt,**a); IM[k]=f'data:image/{fmt.lower()};base64,'+base64.b64encode(b.getvalue()).decode()
for n in sorted(ic): put(n,Image.open(f'{B}/ic/{n}.png').convert('RGBA').resize((200,200),3),'WEBP',quality=80)
def jp(a,k,w,fmt,q): m=Image.open(f'{B}/{a}'); m=m.resize((w,int(m.height*w/m.width)),3); put(k,m if fmt=='WEBP' else m.convert('RGB'),fmt,quality=q)
jp('cover.png','cover',900,'JPEG',72); jp('band.jpg','band',900,'JPEG',70); jp('logo.png','logo',200,'WEBP',85)
open(D+'/img.js','w').write('window.IMG='+json.dumps(IM,separators=(',',':'))+';'); print('img.js',os.path.getsize(D+'/img.js')//1000,'KB')
U1='unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF'; U2='unicode-range:U+0000-02FF,U+2000-20CF'; css=''
for fam,p,w in (('M','el-messiri',700),('T','tajawal',500),('T','tajawal',700),('E','andika',400),('E','andika',700),('PF','playfair-display',500)):
    for sub,u in (('arabic',U1),('latin',U2)):
        f=f'{p}-{sub}-{w}-normal.woff2'; s=f'{B}/node_modules/@fontsource/{p}/files/{f}'
        if fam in('E','PF') and sub=='arabic' or not os.path.exists(s): continue
        shutil.copy(s,f'{D}/f/{f}'); css+=f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url({f}) format('woff2');{u}}}\n"
open(D+'/f/fonts.css','w').write(css)
slug=lambda k:re.sub(r'[^a-z0-9]+','_',k.lower()).strip('_')
if 'pdf' in sys.argv:
    from pypdf import PdfReader,PdfWriter
    tag=json.load(open('/home/claude/fz/out/tag.json')); r=PdfReader('/home/claude/fz/out/book.pdf')
    for n in range(1,9):
        w=PdfWriter()
        for i,t in enumerate(tag):
            if i==0 or t==n: w.add_page(r.pages[i])
        w.add_metadata({'/Title':f'English from Zero - Lesson {n}','/Author':'English Zone Academy'}); w.compress_identical_objects(remove_orphans=True); w.write(f'{D}/dl/Lesson_{n}.pdf')
    shutil.copy('/home/claude/fz/out/book.pdf',f'{D}/dl/English_from_Zero_Month_1.pdf')
if 'pdf' in sys.argv:
    G='/home/claude/english-zone-academy/public/curriculum/fz-a0/books/c41e7b90d2/stage1'; os.makedirs(G,exist_ok=True)
    subprocess.run(['pdftoppm','-r','110','-jpeg','-jpegopt','quality=80',f'{D}/dl/English_from_Zero_Month_1.pdf','/tmp/bkp'],check=True)
    import glob
    for i,f in enumerate(sorted(glob.glob('/tmp/bkp-*.jpg')),1): shutil.move(f,f'{G}/{i:03}.jpg')
    print(i,'page images')
if aud:
    SR=24000; O=pickle.load(open('/home/claude/fz/o.pkl','rb')); PH=pickle.load(open('/home/claude/fz/ph.pkl','rb')); PP=pickle.load(open(B+'/au/p.pkl','rb')); Z=lambda s:np.zeros(int(s*SR),np.float32)
    FX=pickle.load(open('/home/claude/fz/fx.pkl','rb')) if os.path.exists('/home/claude/fz/fx.pkl') else {}
    g=lambda t,s:FX[(t,s)] if (t,s) in FX else O[(t,s)][0]
    lv=lambda x:(x*(.11/max(1e-4,np.sqrt(np.mean(x[np.abs(x)>.02]**2))))).clip(-.95,.95).astype(np.float32)
    def mp(name,x,br='56k'): sf.write('/tmp/t.wav',x,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/t.wav','-ar','24000','-ac','1','-b:a',br,'-map_metadata','-1',name],check=True)
    pad=lambda x:np.r_[Z(.05),x,Z(.08)]
    S={}
    for f in os.listdir(D+'/a'): os.remove(D+'/a/'+f)
    for k in audio_keys()+[r[0] for r in AR]+['Well done!']:
        try: S[k]=lv(g(k,3)) if k not in [r[0] for r in AR] or (k,3) in O else lv(pickle.load(open(B+'/au/o.pkl','rb'))[k])
        except KeyError: print('MISSING',k); continue
        mp(f'{D}/a/{slug(k)}.mp3',pad(S[k]))
    S['spell_sami']=np.concatenate([y for c in 'SAMI' for y in(S['L_'+c],Z(.25))]); mp(f'{D}/a/spell_sami.mp3',pad(S['spell_sami']))
    P={k:x for k,x in PH.items()}
    for g_,t_ in PH2.items(): P[g_]=S['L_'+t_] if len(t_)==1 else P[t_]
    for k,x in P.items(): mp(f'{D}/a/p_{k}.mp3',pad(x))
    DL={}
    for l in L:
        for i,(s,t,*_) in enumerate(l['dlg']):
            y=[]
            for q in re.findall(r'[^.?!]+[.?!]',t):
                try: y+=[lv(g(q.strip(),16 if s=='a' else 3)),Z(.2)]
                except KeyError: print('MISSING D',l['n'],q)
            DL[l['n'],i]=np.concatenate(y); mp(f'{D}/a/d{l["n"]}_{i}.mp3',pad(DL[l['n'],i]))
    t=np.arange(int(.45*SR))/SR; ding=((np.sin(2*np.pi*880*t)+.4*np.sin(2*np.pi*1760*t))*np.exp(-9*t)*.1).astype(np.float32)
    for l in L:
        a=[Z(.3)]
        for r in l['letters']:
            a+=[ding,Z(.5)]+[P[r[0]],Z(1.3)]*3+[S[r[3][0]],Z(1.5),S[r[4][0]],Z(1.5)]
        for r in l['plus']: a+=[ding,Z(.5)]+[P[r[0]],Z(1.1)]*2+[S[r[3][0]],Z(1.4),S[r[4][0]],Z(1.4)]
        for w in l['pr']: a+=[S[w],Z(1.5)]
        if l['n']==8: a+=[ding,Z(.6)]+[y for r in SI for y in(S[r[1]],Z(1.6))]
        for r in l['read']: a+=[ding,Z(.4)]+[y for c in gr(r[0]) for y in(P[c],Z(.45))]+[Z(.3),S[r[0]],Z(1.6)]
        for r in l['reads']: a+=[ding,Z(.4),S[r[0]],Z(2.2),S[r[0]],Z(2)]
        for r in l['words']: a+=[ding,Z(.4),S[r[0]],Z(1.2),S[r[3]],Z(2.8),S[r[3]],Z(2.4)]
        if l['n']==6: a+=[ding,Z(.6)]+[y for c,_ in AZ for y in(S['L_'+c],Z(1.3))]+[ding,Z(.6),S['How do you spell your name?'],Z(1),S['spell_sami'],Z(2)]
        if l['n']==7: a+=[ding,Z(.6)]+[y for r in SY for y in(S[r[0]],Z(1.6),S[r[0]],Z(1.8))]
        if l['n']==8: a+=[ding,Z(.6)]+[y for r in TF+TS_ for x in r for y in(S[x],Z(2))]
        a+=[ding,Z(.8)]+[y for i in range(len(l['dlg'])) for y in(DL[l['n'],i],Z(.5))]
        a+=[ding,Z(.8)]+[y for r in l['table'] for y in(S[r[0]],Z(2))]
        x=np.concatenate(a); mp(f'{D}/dl/Lesson_{l["n"]}.mp3',x,'64k'); print(l['n'],round(len(x)/SR/60,1),'min')
    with zipfile.ZipFile(D+'/dl/English_from_Zero_Month_1_Audio.zip','w') as z:
        for n in range(1,9): z.write(f'{D}/dl/Lesson_{n}.mp3',f'Lesson_{n}.mp3')
for n in range(1,9): shutil.copy(f'{D}/dl/Lesson_{n}.mp3',f'/home/claude/english-zone-academy/public/curriculum/fz-a0/Lesson {n}.mp3')
print(subprocess.check_output(['du','-sh',D,D+'/a',D+'/dl']).decode()); print(subprocess.check_output(['ls','-la',D+'/dl']).decode())
