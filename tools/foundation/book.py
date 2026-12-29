import os,sys,re,random,json; os.chdir('/home/claude/b2'); sys.path[:0]=['/home/claude/fz','/home/claude/b2']
from data import AR,GR as G1,MAP
from lessons import *
from playwright.sync_api import sync_playwright
NAME='الأستاذة أمل'; OUT='/home/claude/fz/out'; os.makedirs(OUT,exist_ok=True)
I=lambda n,mm,st='':f'<img src="ic/{n}.png" style="width:{mm}mm;height:{mm}mm;object-fit:contain;{st}">'
en=lambda t,s,x='':f'<span class="en" dir="ltr" style="font-size:{s}pt;{x}">{t}</span>'
v=lambda w:''.join(f'<b class="v">{c}</b>' if c in 'aeiou' else c for c in w)
ap=lambda t:t.replace("'","’")
P=[]; TAG=[]; cur=['كتاب التأسيس',0]
CH={**{k:{'تمارين':'في البيت'} for k in(2,3,4,5)},6:{'أتهجّى اسمي':'5 دقائق','8 كلمات في 8 جمل':'5 دقائق','تمارين':'في البيت','الآن دورك':'7 دقائق'},7:{'تدريب على المقاطع والنبر':'5 دقائق','8 كلمات في 8 جمل':'5 دقائق','تمارين':'في البيت','الآن دورك':'7 دقائق'},8:{'خريطة أصوات الكتاب':'5 دقائق','الزمن البسيط أولاً':'10 دقائق','8 كلمات في 8 جمل':'5 دقائق','تمارين':'في البيت'}}
def page(b,t,s='',chip='',pr=None):
    chip=CH.get(cur[1],{}).get(t,chip)
    if cur[1] in(6,7) and t.startswith('الأصوات'): chip='5 دقائق'
    if chip=='في البيت': s='نحلّها بين الحصتين، ونراجعها في الحصة التالية'
    n=len(P)+1; p=f'<div class="pr">{I(pr[0],14)}<div><b>{pr[1]}</b><p>{pr[2]}</p></div></div>' if pr else ''
    P.append(f'<section class="pg"><header><div><h1>{t}</h1>{f"<p>{s}</p>" if s else ""}</div>{f"<em>{chip}</em>" if chip else ""}</header><main>{b}</main>{p}<footer><span>English Zone Academy</span><b>{n}</b><span>الإنجليزية من الصفر · {cur[0]}</span></footer></section>'); TAG.append(cur[1])
P.append(f'''<section class="pg cover"><img class="bg" src="cover.jpg"><div class="fr"></div><div class="ct"><p class="k">English from Zero</p><h1>الإنجليزية<br>من الصفر</h1><div class="or"><i></i><b></b><i></i></div><p class="s">كتاب التأسيس للكبار · كل الأصوات في 8 دروس</p><p class="lv" dir="rtl">المستوى Pre-A1 · مبني على الإطار الأوروبي CEFR</p><p class="au">تأليف وإعداد: <b>{NAME}</b></p></div><img class="lg" src="logo.png"></section>'''); TAG.append(0)
src=open('bk.py').read()
LK=[("قناة يوتيوب","https://youtube.com/@englishzoneacademy1"),("تيك توك","https://www.tiktok.com/@english.zone91"),("مجموعة واتساب","https://chat.whatsapp.com/DuJXYF4oyVv9G3SzBi6hrF"),("دروس زوون الخاصة","https://english-zone-academy.englishzoneabc123.workers.dev/#/durus")]
# صفحتا الترحيب والخريطة كما اعتُمدتا في الدرس الأول
a=src.index("page(f'''<div class=\"lead\">"); b=src.index("def mp(a,b)"); w_=src[a:b].replace('"أصوات وقراءة","20 دقيقة"','"أصوات وقراءة","25 دقيقة"').replace('"تمارين","10 دقائق"','"الواجب","في البيت"').replace('"محادثة","15 دقيقة"','"محادثة","20 دقيقة"'); exec(w_)
MP=[("s a t p i n","","التحية والاسم",""),("c k e h r","ea ar","البلد والجنسية",""),("m d g o","ai ay oa","العائلة",""),("u l f b","a_e i_e or","الأرقام والهاتف","اختبار 1"),("j z w v","o_e u_e ou ow","العمل",""),("y x q sh ch","oi oy","الطلب في مقهى","الأحرف وتهجئة الاسم"),("th ng ee oo","er ir ur","الوقت واليوم","المقاطع والنبر"),("","","حوار تعارف كامل","مراجعة، والحروف الصامتة، والأزمنة، والاختبار النهائي")]
page('<div class="mp8">'+''.join(f'<div><b>{i+1}</b><p><strong>{c}</strong><span dir="ltr">{s}{" &nbsp;+&nbsp; " if p else ""}<i>{p}</i></span></p><em>{x}</em></div>' for i,(s,p,c,x) in enumerate(MP))+f'</div><div class="cd dk">{I("graduation_cap",20)}<div><h3>في نهاية الكتاب</h3><p>كل أصوات الإنجليزية الأساسية، وقراءة كلمات وجمل بسيطة، وحوار قصير عن النفس، والاستعداد لدخول المستوى A1.</p></div></div>','خريطة الكتاب','8 دروس في شهر، حصتان كل أسبوع')
TR=src[src.index('def tr(l):'):src.index('def let(r)')]; exec(TR)
def let(r,k):
    l,s,t,a,b=r; z={1:82,2:60}[len(l)]
    hl=lambda w:re.sub(l,f'<b class=hl>{l}</b>',w,count=1)
    row=tr(l) if len(l)==1 else tr(l).replace('x="19"','x="26"').replace('x="34"','x="48"').replace('x="49"','x="70"').replace('x="64"','x="92"').replace('x="79"','x="114"')
    return f'''<div class="lt" style="max-height:{74 if k==3 else 108}mm"><div class="lb">{en(v(l),z,"font-weight:700;line-height:1")}<b>{s}</b></div><div class="li"><p>{t}</p><div class="ps">{"".join(f'<div>{I(i,20 if k==3 else 27)}<div>{en(hl(w),18,"font-weight:700")}<small>{q}</small></div></div>' for w,i,q in (a,b))}</div><div dir="ltr">{row*(1 if k==3 else 2)}</div></div></div>'''
def order(o):
    out=[]
    for k,(ic,t) in enumerate(o):
        w=t.rstrip('.?!').split(); r=random.Random(t); x=w[:]
        while x==w: r.shuffle(x)
        out.append((ic,x,t))
    return out
def exo(o): return ''.join(f'<div class="od" dir="ltr">{I(i,14)}<div>{"".join(f"<u>{en(ap(x),14.5)}</u>" for x in w)}<b style="font:700 16pt Andika">{t[-1]}</b><hr></div></div>' for i,w,t in o)
def exr(o,sd): 
    h=''
    for q,a,b in o:
        c=[a,b]; random.Random(q+sd).shuffle(c); h+=f'<div dir="ltr"><p>{en(ap(q),12.5,"font-weight:700")}</p>'+''.join(f'<u>{en(ap(x),12.5)}</u>' for x in c)+'</div>'
    return h
def miss(l):
    keys=[r[0] for r in l['letters']]; pool=[(r[0],r[1]) for r in l['read']+l['words']]; out=[];used=set()
    for w,i in pool:
        for k in keys or ['a','i','u','e']:
            if k in gr(w) and k not in used and len(w)<8:
                g=gr(w); g[g.index(k)]='_'*len(k); out.append((w,i,' '.join(g),k)); used.add(k); break
        if len(out)==6: break
    for w,i in pool:
        if len(out)==6: break
        if w in [o[0] for o in out] or len(w)>6: continue
        g=gr(w); g[-1]='_'*len(g[-1]); out.append((w,i,' '.join(g),'')); 
    return out
def exm(m): return f'<div class="g3 sm">'+''.join(f'<div class="cd c">{I(i,16)}{en(q,19,"font-weight:700")}</div>' for w,i,q,k in m)+'</div>'
def match(it):
    r=[t for _,t in it]; r=r[2:]+r[:2]; return '<div class="mt">'+''.join(f'<div>{I(it[k][0],14)}<i></i><i></i><span>{en(ap(r[k]),16,"font-weight:700")}</span></div>' for k in range(4))+'</div>'
AMB={'week','today','family','brother','sister','mom','dad','country','number','address'}
def mitems(l): return [(g[3],g[0]) for g in GR] if l['n']==1 else [(r[1],r[0]) for r in l['words'] if r[0] not in AMB][-4:]

def sy(r,big=0): return '<span class="sy" dir="ltr">'+'<i>·</i>'.join(f'<b class="{"st" if (k==r[3] and len(r[2])>1) else ""}">{x}</b>' for k,x in enumerate(r[2]))+'</span>'
vg=lambda g:f'<b class="v">{g}</b>'
def hp(w,g):
    if '_' in g: a,c=g.split('_'); return re.sub(a+'(.)'+c,f'<b class="v">{a}</b>\\1<b class="v">{c}</b>',w,count=1)
    return w.replace(g,f'<b class="v">{g}</b>',1) if g in w else w
def plus(l):
    G=l['plus']; k=len(G); h={2:62,3:52,4:43}[k]; pic={2:25,3:21,4:18}[k]
    def hw_(w):
        for g in G:
            t=hp(w,g[0])
            if t!=w: return t
        return w
    page(''.join(f'''<div class="lt" style="max-height:{h}mm;flex:1;padding:2mm 5mm"><div class="lb" style="width:34mm">{en(vg(g),42 if len(g)>2 else 48,"font-weight:700;line-height:1.35")}<b>{s}</b></div><div class="li"><p>{t}</p><div class="ps">{"".join(f'<div>{I(i,pic)}<div>{en(hp(w,g),18,"font-weight:700")}<small>{q}</small></div></div>' for w,i,q in (a,c))}</div></div></div>''' for g,s,t,a,c in G)+'<h2>نقرأ</h2><div class="pr6" dir="ltr">'+''.join(f'<span>{en(hw_(w),20,"font-weight:700")}</span>' for w in l['pr'])+'</div>',f'أصوات مركّبة: <bdi dir="ltr">{" ".join(g[0] for g in G)}</bdi>','نسمع الصوت، ونردّده، ثم نقرأ الكلمة','5 دقائق' if l['n'] in(6,7) else '10 دقائق')
def silent():
    page('<p class="ld">بعض الحروف تُكتب ولا تُنطق. نراها، ولا نقولها.</p><div class="g3">'+''.join(f'<div class="cd c">{I(i,20)}{en(w.replace(g,f"<span class=sx>{g}</span>",1),21,"font-weight:700")}<small>{a}</small></div>' for g,w,i,a in SI)+f'</div><div class="cd" style="background:#F3F6FB"><h3>أشهر الأنماط</h3><p><bdi dir="ltr"><b>kn</b></bdi> تُنطق n · <bdi dir="ltr"><b>wr</b></bdi> تُنطق r · <bdi dir="ltr"><b>mb</b></bdi> تُنطق m · <bdi dir="ltr"><b>igh</b></bdi> تُنطق آي</p></div>','الحروف الصامتة','الحرف الرمادي لا يُنطق','5 دقائق')
def azp():
    vo='AEIOU'
    page(f'''<p class="ld">لكل حرف شكلان: كبير وصغير. وله <b class="v">اسم</b> نستخدمه في التهجئة، و<b class="v">صوت</b> نستخدمه في القراءة.</p><div class="az">{"".join(f'<div class="{"vo" if a in vo else ""}"><b dir="ltr">{a}{a.lower()}</b><small>{n}</small></div>' for a,n in AZ)}</div><div class="cd dk">{I("light_bulb",15)}<p>الأحرف الملوّنة هي أحرف العلة الخمسة: <bdi dir="ltr">A E I O U</bdi>. والحرف <bdi dir="ltr">Z</bdi> اسمه «زي» في أمريكا، و«زِد» في بريطانيا.</p></div>''','الأحرف من A إلى Z','الشكل الكبير، والصغير، واسم الحرف','10 دقائق')
    cs=[("أول الجملة","This is my pen."),("أسماء الأشخاص","Nora, Adam"),("البلدان والمدن","Egypt, Cairo"),("أيام الأسبوع","Monday"),("الكلمة I دائماً","I am Sami.")]
    page(f'''<h2>كيف أتهجّى اسمي؟</h2><div class="me" dir="ltr"><p><b class="t">Teacher</b> What is your name?</p><p><b class="y">You</b> My name is Sami.</p><p><b class="t">Teacher</b> How do you spell your name?</p><p><b class="y">You</b> S – A – M – I.</p></div><div class="cd" style="display:flex;align-items:center;gap:5mm;padding:2mm 6mm"><h3 style="white-space:nowrap">اسمي بالإنجليزية</h3><div style="flex:1;display:flex;gap:2mm" dir="ltr">{"".join('<i class="bx2"></i>' for _ in range(11))}</div></div>
<h2>متى نكتب الحرف الكبير؟</h2><div class="g3" style="grid-template-columns:repeat(5,1fr);gap:2.5mm">{"".join(f'<div class="cd c" style="padding:2mm 1mm"><b style="font:700 12pt/1.4 M;color:#0C1A40">{h}</b>{en(re.sub(r"([A-Z])",r"<b class=v>"+chr(92)+"1</b>",x),12.5)}</div>' for h,x in cs)}</div>
<h2><b class="n">1</b> أحرف تتشابه أسماؤها: نسمع ونشير</h2><div class="g4">{"".join(f'<div class="cd c" style="padding:2mm" dir="ltr">{en(a+" &nbsp; "+c,21,"font-weight:700")}<small dir="ltr" style="display:flex;justify-content:center;gap:7mm"><bdi>{x}</bdi><bdi>{y}</bdi></small></div>' for a,c,x,y in CF)}</div>
<h2><b class="n">2</b> نصحّح الجملة بالحرف الكبير</h2>{"".join(f'<div class="hw" dir="ltr">{en(q,15,"width:58mm")}<hr></div>' for q,_ in CQ)}<p class="ld"><b>الإجابات:</b> <bdi dir="ltr">{en(" &nbsp; ".join(a for _,a in CQ),12)}</bdi></p>''','أتهجّى اسمي','<bdi dir="ltr">How do you spell your name?</bdi>','10 دقائق')
def syl():
    row=lambda n:'<div class="g3" style="grid-template-columns:repeat(4,1fr);gap:3mm">'+''.join(f'<div class="cd c" style="padding:2mm">{I(r[1],17)}{sy(r)}</div>' for r in SY if len(r[2])==n)+'</div>'
    page(f'''<div class="cd" style="background:#F3F6FB"><h3>ما المقطع؟</h3><p>نضع اليد تحت الذقن ونقول الكلمة ببطء. كل نزول للذقن مقطع. العدد يتبع <b class="v">صوت العلة</b>، لا عدد الحروف.</p></div><h2>مقطع واحد</h2>{row(1)}<h2>مقطعان</h2>{row(2)}<h2>ثلاثة مقاطع</h2>{row(3)}<div class="cd dk">{I("light_bulb",15)}<p>المقطع <b style="color:#F1CF87">الكبير الملوّن</b> هو القوي: أطول وأعلى وأوضح. البقية قصيرة وخفيفة.</p></div>''','المقاطع والنبر','كل كلمة لها إيقاع','10 دقائق')
    q=[SY[k] for k in (3,4,8,6,10,9)]
    page(f'''<div class="g2"><div class="cd" style="background:#F3F6FB"><h3>في العربية</h3><p>النبر له قواعد ثابتة، ونادراً ما ننتبه إليه.</p></div><div class="cd" style="background:#FFF4DC"><h3>في الإنجليزية</h3><p>نحفظ النبر مع الكلمة. النبر الخطأ قد يجعلها غير مفهومة.</p></div></div>
<h2><b class="n">1</b> نصفّق مع كل مقطع، ونكتب العدد</h2><div class="g3 sm">{"".join(f'<div class="cd c">{I(r[1],16)}{en(r[0],17,"font-weight:700")}<div class="bx1"></div></div>' for r in q)}</div>
<h2><b class="n">2</b> دائرة حول المقطع القوي</h2><div class="g2 sm">{"".join(f'<div class="cd" dir="ltr" style="display:flex;align-items:center;justify-content:center;gap:4mm;padding:2mm">{"".join(f"<u>{x}</u>" for x in r[2])}</div>' for r in q)}</div>
<h2><b class="n">3</b> نقولها بصوتين</h2><p class="ld">القوي بصوت عالٍ، والبقية همساً: {" &nbsp;&nbsp; ".join(sy(r) for r in q[:4])}</p>
<div class="cd dk">{I("light_bulb",15)}<p>أغلب الأسماء من مقطعين نبرها على الأول: <bdi dir="ltr">TEACH·er, TIC·ket, COF·fee</bdi>. ومن الاستثناءات: <bdi dir="ltr">ho·TEL</bdi></p></div>
<p class="ld"><b>الإجابات:</b> <bdi dir="ltr">ho·TEL 2, TIC·ket 2, IN·ter·net 3, to·DAY 2, en·gi·NEER 3, um·BREL·la 3</bdi></p>''','تدريب على المقاطع والنبر','نسمع، نصفّق، ثم نقول','10 دقائق')

def tenses():
    ns=globals()
    exec(TENSES,ns)
TENSES='TN=[("البسيط","حقيقة، أو عادة، أو حدث كامل","Simple",[("I worked.","عملتُ أمس."),("I work.","أعمل كل يوم."),("I will work.","سأعمل غداً.")],1),\n("المستمر","حدث جارٍ في لحظة معيّنة","Continuous",[("I was working.","كنتُ أعمل حين اتصلتَ."),("I am working.","أعمل الآن."),("I will be working.","سأكون وقتها أعمل.")],0),\n("التام","حدث اكتمل قبل وقت آخر، ويهمّنا أثره","Perfect",[("I had worked.","كنتُ قد عملتُ قبل ذلك."),("I have worked.","سبق أن عملتُ."),("I will have worked.","سأكون قد أنهيتُ العمل.")],0),\n("التام المستمر","كم استمرّ الحدث؟","Perfect Continuous",[("I had been working.","كنتُ أعمل منذ ساعة."),("I have been working.","أعمل منذ ساعة، وما زلت."),("I will have been working.","سيكون لي ساعة في العمل.")],0)]\npage(f\'\'\'<div class="g2"><div class="cd" style="background:#F3F6FB"><h3>في العربية</h3><p>كلمة واحدة تكفي: «<b class="v">أعمل</b>» تعني كل يوم، وتعني الآن أيضاً.</p></div><div class="cd" style="background:#FFF4DC"><h3>في الإنجليزية</h3><p>لكل معنى شكل خاص:<br><bdi dir="ltr">{en("I work",13,"font-weight:700")}</bdi> كل يوم · <bdi dir="ltr">{en("I am working",13,"font-weight:700")}</bdi> الآن</p></div></div>\n<h2>كل زمن يخدم معنى: الفعل نفسه في 12 شكلاً</h2><table class="tn"><tr><th style="width:43mm">ماذا يخدم؟</th><th>الماضي<small>Past</small></th><th>المضارع<small>Present</small></th><th>المستقبل<small>Future</small></th></tr>{"".join(f\'<tr class="{"hi" if k else ""}"><td><b>{n}</b><small dir="ltr">{e}</small><span>{u}</span></td>\'+"".join(f\'<td class="{"hi" if (i==1 and j==1) else ""}"><p dir="ltr">{x}</p><span>{y}</span></td>\' for j,(x,y) in enumerate(c))+"</tr>" for i,(n,u,e,c,k) in enumerate(TN))}</table>\n<div class="cd" style="background:#FFF4DC;border-color:#E3BE72;padding:2mm 5mm"><p><b class="v">الملوّن بالذهبي هو ما نحتاجه في البداية.</b> البقية نتعرّف إليها فقط، وتأتي في المستويات القادمة.</p></div>\n\'\'\',\'الأزمنة: الفكرة كلها\',\'لماذا تختلف الإنجليزية عن العربية؟\',\'10 دقائق\')\npage(f\'\'\'<h2>الفعل نفسه في ثلاثة أزمنة</h2><table class="tn s"><tr><th></th><th>الماضي</th><th>المضارع</th><th>المستقبل</th></tr>{"".join(f"<tr><td><b>{h}</b></td>"+"".join(f\'<td><p dir="ltr">{ap(x)}</p></td>\' for x in c)+"</tr>" for h,c in [("إثبات",["She worked.","She works.","She will work."]),("نفي",["She didn\'t work.","She doesn\'t work.","She won\'t work."]),("سؤال",["Did she work?","Does she work?","Will she work?"])])}</table>\n<div class="g3"><div class="cd c"><h3>مع he و she و it</h3><p>نضيف s في المضارع البسيط<br>{en("he works",13)}</p></div><div class="cd c"><h3>الماضي المنتظم</h3><p>نضيف ed<br>{en("work → worked",13)}</p></div><div class="cd c"><h3>أفعال تُحفظ</h3><p>{en("go → went",13)}<br>{en("have → had",13)}</p></div></div><h2>كلمات تدلّ على الزمن</h2><div class="g4">{"".join(f\'<div class="cd c">{en(w,14.5,"font-weight:700")}<small>{a}</small><b style="font-size:12pt">{t}</b></div>\' for w,a,t in [("yesterday","أمس","ماضٍ"),("every day","كل يوم","مضارع بسيط"),("now","الآن","مضارع مستمر"),("tomorrow","غداً","مستقبل")])}</div>\n<h2>تدريب: أي شكل يناسب الجملة؟</h2><div class="rp tx">{"".join(f\'<div dir="ltr"><p>{en(q,14.5,"font-weight:700")}</p>\'+"".join(f"<u>{en(x,14)}</u>" for x in o)+"</div>" for q,o in [("I ____ every day.",["work","worked"]),("I ____ yesterday.",["will work","worked"]),("I ____ now.",["am working","worked"]),("I ____ tomorrow.",["work","will work"]),("She ____ every day.",["work","works"])])}</div><p class="ld"><b>الإجابات:</b> <bdi dir="ltr">{en("work · worked · am working · will work · works",12.5)}</bdi></p>\'\'\',\'الزمن البسيط أولاً\',\'إثبات، ونفي، وسؤال\',\'15 دقيقة\')\n'
av={'a':'man_office_worker','l':'woman_office_worker'}; ANS=[]
ORD='الأول الثاني الثالث الرابع الخامس السادس السابع الثامن'.split()
for l in L:
    n=l['n']; cur[:]=[f'الدرس {n}',n]; q=L[n-2] if n>1 else None
    warm=('<h2>نبدأ بمفاجأة: كلمات إنجليزية أصلها عربي</h2><div class="g3">'+''.join(f'<div class="cd c">{I(i,25)}{en(w,20,"font-weight:700")}<small>أصلها: <b class="v">{a}</b></small></div>' for w,i,a in AR)+f'</div><div class="cd dk">{I("light_bulb",16)}<p>ست كلمات مفهومة قبل أن يبدأ الدرس. لا أحد يبدأ من الصفر تماماً.</p></div>') if n==1 else ('<h2>نتذكّر من الدرس السابق: ما اسم كل صورة؟</h2><div class="g3">'+''.join(f'<div class="cd c">{I(r[1],25)}<div style="width:34mm;border-bottom:.4mm solid #C9983A;height:10mm"></div></div>' for r in [r for r in q['words'] if r[0] not in AMB][:6])+f'</div><div class="cd dk">{I("light_bulb",16)}<p>نقول كل كلمة بصوت مسموع، ثم نضعها في جملة قصيرة، ثم نكتبها.</p></div>')
    page(f'<div class="cd go"><h2>بنهاية هذا الدرس أستطيع أن:</h2><ul>{"".join(f"<li>{re.sub(r"([a-z]+(?: [a-z]+)*)",lambda m:f"<bdi dir=ltr><b>{m[0]}</b></bdi>",c)}</li>" for c in l["can"])}</ul></div>{warm}',f'الدرس {ORD[n-1]}: <bdi dir="ltr">{l["en"]}</bdi>',l['ar'],'5 دقائق')
    lt=l['letters']; k=len(lt)
    if k:
        a=3 if k>4 else 2
        for i,grp in enumerate([lt[:a],lt[a:]]): page(''.join(let(r,len(grp)) for r in grp),'الأصوات: '+f'<bdi dir="ltr">{" ".join(r[0] for r in grp)}</bdi>',['نسمع الصوت، نردّده 3 مرات، ثم نكتب الحرف','نقرأ بصوت الحرف، لا باسمه'][i],['10 دقائق','5 دقائق'][i])
    else:
        al=[(r[0],r[3]) for z in L[:7] for r in z['letters']+z['plus']]; page('<p class="ld">نشير إلى كل مربع، ونقول الصوت ثم الكلمة. كل صوت يحتاج إلى تدريب نضع حوله دائرة.</p><div class="g5 sg7">'+''.join(f'<div class="cd c">{en(vg(x),19 if len(x)>2 else 22,"font-weight:700;line-height:1.2")}{I(w[1],10.5)}{en(w[0],10.5)}</div>' for x,w in al)+'</div>','خريطة أصوات الكتاب',f'{len(al)} صوتاً وشكلاً في سبعة دروس','5 دقائق'); silent()
    if l['plus']: plus(l)
    page(f'''<p class="ld">الإصبع تحت كل صوت، والصوت بعد الصوت، ثم الكلمة كاملة.</p>{"".join(f'<div class="bl" dir="ltr">{"".join(f"<u>{en(v(c),25 if len(gr(w))<5 else 20,"font-weight:700")}</u>" for c in gr(w))}<i>→</i><s>{en(v(w),28 if len(w)<5 else 23,"font-weight:700")}</s>{I(i,17)}<em dir="rtl">{a}</em></div>' for w,i,a in l["read"])}<h2>تحدّي القراءة</h2><div class="ch" dir="ltr">{"".join(f'<div>{en(ap(x),25,"font-weight:700")}<span dir="rtl">{a}</span></div>' for x,a in l["reads"])}</div>''','نقرأ وحدنا','كلمات وجمل من الأصوات التي نعرفها','5 دقائق',("trophy","قراءة حقيقية","ست كلمات وثلاث جمل من دون مساعدة."))
    if n==7: syl()
    if n==6: azp()
    page('<div class="ss">'+''.join(f'<div class="se">{I(i,22)}<div class="w1">{en(w,17 if len(w)<9 else 15,"font-weight:700")}<small>{a}</small></div><div class="s1"><p dir="ltr">{re.sub(r"\b"+w+r"\b",lambda m:f"<b class=v>{m[0]}</b>",ap(x),count=1,flags=re.I) if w not in ("brother",) else ap(x).replace("brothers","<b class=v>brothers</b>")}</p><small>{pr}</small><span>{ar}</span></div></div>' for w,i,a,x,pr,ar in l['words'])+'</div>','8 كلمات في 8 جمل','نسمع الجملة، ثم نقولها وننظر بعيداً عن الكتاب','10 دقائق')
    if n==8: tenses()
    big=len(l['dlg'])>7
    page(f'''<div class="bx">{I("handshake",15)}<p>{l["scene"]}</p></div><div class="dl" style="{"gap:1.2mm" if big else ""}">{"".join(f'<div class="m {s}">{I(av[s],14 if big else 19)}<div style="{"padding:1mm 6mm" if big else ""}"><p dir="ltr">{ap(t)}</p><small>{p}</small><span>{a}</span></div></div>' for s,t,p,a in l["dlg"])}</div><div class="g3 st"><div class="cd c"><b>1</b><p>نسمع الحوار كاملاً</p></div><div class="cd c"><b>2</b><p>نردّد جملة بعد جملة</p></div><div class="cd c"><b>3</b><p>نتبادل الأدوار مع المعلمة</p></div></div>''','حوار: '+l['ar'],f'<bdi dir="ltr">{l["en"]}</bdi>','8 دقائق')
    if n==1: tb='<div class="g4">'+''.join(f'<div class="cd c">{I(i,20)}{en(t,14,"font-weight:700")}<small class="tr">{p}</small><b>{a}</b><small>{w}</small></div>' for i,t,p,a,w in G1)+'</div>'
    else: tb='<div class="g2" style="gap:2mm 4mm">'+''.join(f'<div class="cd" style="padding:1.4mm 4mm;display:flex;justify-content:space-between;align-items:center;line-height:1.35">{en(ap(r[0]),14,"font-weight:700")}<span style="text-align:left"><small class="tr">{r[1]}</small>{"<br>" if r[1] else ""}{r[2]}</span></div>' for r in l['table'])+'</div>'
    me=''.join(f"<p><b class='{c}'>{'Teacher' if c=='t' else 'You'}</b> {ap(t).replace('____',chr(60)+'i style=width:'+('27' if len(t)>50 else '34' if t.count('____')>1 or len(t)>24 else '58')+'mm></i>')}</p>" for c,t in l['turn'])
    page(f'''<h2>{l["tt"]}</h2>{tb}<h2>الآن دورك</h2><div class="me" dir="ltr">{me}</div><div class="g2">{"".join(f'<div class="cd"><h3 dir="rtl">{a}</h3><p style="font-family:Andika,T;font-size:12.5pt"><bdi>{ap(b)}</bdi></p></div>' for a,b in l["notes"])}</div>''','الآن دورك','نتحدث أولاً، ثم نكتب','7 دقائق')
    od=order(l['order']); ms=miss(l); mi=mitems(l)
    page(f'<h2><b class="n">1</b> نصل كل صورة بما يناسبها</h2>{match(mi)}<h2><b class="n">2</b> الصوت الناقص</h2>{exm(ms)}<h2><b class="n">3</b> نرتّب الكلمات لتصبح جملة</h2>{exo(od)}<h2><b class="n">4</b> ما الرد المناسب؟</h2><div class="rp">{exr(l["reply"],"")}</div>','تمارين','نحلّها معاً في نهاية الحصة','10 دقائق')
    ANS.append((n,l,ms,od))
    pw=[(r[0],r[1]) for r in l['words']]+[(r[0],r[1]) for r in l['read'] if r[0] not in [x[0] for x in l['words']]]; pw=(pw+[(r[3][0],r[3][1]) for r in lt])[:15]; pw=list(dict(pw).items())
    page(f'''<h2><b class="n">1</b> تدريب اللفظ: 5 دقائق كل يوم</h2><p class="ld">كل كلمة 3 مرات بصوت مسموع، ودائرة لكل مرة.</p><div class="pn">{"".join(f'<div>{I(i,9)}{en(w,13 if len(w)<9 else 11.5,"font-weight:700")}<b><i></i><i></i><i></i></b></div>' for w,i in pw)}</div><h2><b class="n">2</b> كل كلمة في جملة من حياتي</h2><p class="ld">بدايات تساعد: {" · ".join(en(x,12.5) for x in ST[n])}</p>{"".join(f'<div class="hw" dir="ltr">{I(r[1],9.5)}{en(r[0],13.5,"font-weight:700;width:27mm")}<hr></div>' for r in l["words"][2:6])}<h2><b class="n">3</b> الواجب التفاعلي على الموقع</h2><p class="ld">تصحيح فوري، وتسجيل صوتي تسمعه المعلمة. من لوحة الطالب: الواجبات والاختبارات، ثم كتاب التأسيس.</p><h2>ماذا أستطيع الآن؟</h2><table class="sa"><tr><th></th><th>أستطيع</th><th>أحتاج إلى تدريب</th></tr>{"".join(f"<tr><td>{a}</td><td><i></i></td><td><i></i></td></tr>" for a in l["can"])}</table>''','الواجب وتقييم الذات','بين الحصتين: ربع ساعة في اليوم','',("glowing_star",f"الدرس {ORD[n-1]} اكتمل","كل درس يُضيف أصواتاً وكلمات وحواراً جديداً."))
    if n in(4,8):
        cur[0]='اختبار 1' if n==4 else 'الاختبار النهائي'; R=random.Random(n); rg=L[:4] if n==4 else L
        w=[(r[1],r[0]) for z in rg for r in z['words'] if r[0] not in AMB|{'apple','app','phone'}]; R.shuffle(w)
        mm=[m for z in rg for m in miss(z)]; R.shuffle(mm); oo=[x for z in rg for x in order(z['order'])]; R.shuffle(oo); rr=[x for z in rg for x in z['reply']]; R.shuffle(rr)
        us=[];seen=set()
        for x in w:
            if x[0] not in seen: us.append(x); seen.add(x[0])
        ms=[];seen=set()
        for x in mm:
            if x[0] not in seen: ms.append(x); seen.add(x[0])
        page(f'<p class="ld">الوقت 20 دقيقة. النسخة التفاعلية مع الاستماع والتصحيح الفوري على الموقع.</p><h2><b class="n">1</b> نصل كل صورة بالكلمة <small>(4 درجات)</small></h2>{match(us[:4])}<h2><b class="n">2</b> الصوت الناقص <small>(6 درجات)</small></h2>{exm(ms[:6])}<h2><b class="n">3</b> نرتّب الكلمات <small>(6 درجات)</small></h2>{exo(oo[:2])}<h2><b class="n">4</b> الرد المناسب <small>(4 درجات)</small></h2><div class="rp">{exr(rr[:4],"t")}</div>',cur[0],'مراجعة '+('الدروس 1 إلى 4' if n==4 else 'الدروس 1 إلى 8'),'20 درجة')
        ANS.append((cur[0],dict(reply=rr[:4]),ms[:6],oo[:2]))
cur[:]=['الإجابات',99]
def ans(a): n,l,ms,od=a; return f'<div class="cd"><h3>{f"الدرس {n}" if isinstance(n,int) else n}</h3><p dir="ltr"><b>2.</b> {" · ".join(m[0] for m in ms)}<br><b>3.</b> {"<br>".join(ap(o[2]) for o in od)}<br><b>4.</b> {"<br>".join(ap(r[1]) for r in l["reply"])}</p></div>'
for i in(0,6): page(f'<div class="g2 an" style="--z:11pt">{"".join(ans(a) for a in ANS[i:i+(6 if i==0 else 4)])}</div>','الإجابات','نحاول أولاً، ثم نراجع')
page(f'''<div class="cd an"><h3>حوارات «الآن دورك»: أمثلة</h3>{"".join(f"<p dir='ltr' style='font-size:12pt'><b>{l['n']}.</b> {ap(l['ex'])}</p>" for l in L)}</div><h2>الخطوة القادمة</h2><div class="cd dk">{I("rocket",20)}<div><h3>المستوى الأول: A1</h3><p>منهج أكسفورد English File مع الأكاديمية: قواعد، ومفردات، واستماع، ومحادثة.</p></div></div><h2>للتواصل</h2><div class="qr">{"".join(f'<a href="{u}"><img src="q{i}.png"><b>{n}</b><small>اضغط هنا</small></a>' for i,(n,u) in enumerate(LK))}</div>''','أمثلة، والخطوة القادمة','كتاب التأسيس اكتمل')
exec(open('/home/claude/fz/css.py').read()); css+='.mp8{display:flex;flex-direction:column;gap:3mm}.mp8>div{display:flex;align-items:center;gap:5mm;border:.4mm solid #d7deeb;border-radius:4mm;padding:2mm 5mm;min-height:19mm}.mp8>div>b{width:12mm;height:12mm;border-radius:50%;background:#D9A94A;color:#0C1A40;text-align:center;font:700 16pt/12.5mm M;flex:none}.mp8 p{flex:1;display:flex;flex-direction:column;line-height:1.4}.mp8 strong{font:700 14.5pt M;color:#0C1A40}.mp8 span{font:400 13pt Andika;color:#5b6580;text-align:right}.mp8 span i{font-style:normal;color:#B5611C;font-weight:700}.mp8 em{font-style:normal;font-size:12pt;color:#96691a;max-width:62mm;text-align:left}.g5.sg7{grid-template-columns:repeat(7,1fr);gap:2mm}.g5.sg7 .cd{padding:.8mm}.g5.sg7 b.v{font:inherit;color:#B5611C;margin:0}.pr6{display:grid;grid-template-columns:repeat(6,1fr);gap:3mm}.pr6 span{text-align:center}.pr6>span{border:.4mm solid #D9A94A;border-radius:3mm;padding:1mm}.sx{color:#b9c0ce;font-weight:400}.az{display:grid;grid-template-columns:repeat(5,1fr);gap:2.4mm;direction:ltr}.az>div{border:.4mm solid #d7deeb;border-radius:4mm;text-align:center;padding:1.5mm;line-height:1.25}.az b{font:700 25pt/1.3 Andika;color:#0C1A40;display:block}.az small{font-size:12pt}.az .vo{background:#FFF4DC;border-color:#E3BE72}.az .vo b{color:#B5611C}.bx2{flex:1;height:12mm;border:.4mm solid #C9983A;border-radius:2mm}.sy{font:400 15pt/1.5 Andika;color:#5b6580;white-space:nowrap}.sy i{font-style:normal;color:#C9983A;margin:0 .6mm}.sy b{font-weight:400}.sy .st{font-weight:700;font-size:1.22em;color:#B5611C;text-transform:uppercase}.bx1{width:12mm;height:9mm;border:.4mm solid #C9983A;border-radius:2mm;margin-top:1mm}.g2.sm u{text-decoration:none;font:700 17pt Andika;color:#0C1A40}.an p{font-size:12pt;line-height:1.5}main>.lt{flex:1}.lt[style*="108"] .li p{font-size:15pt}.rp p{width:62mm}.mt>div{height:15mm}.bl em{width:30mm}.tn{border-collapse:separate;border-spacing:0;width:100%;border:.4mm solid #0C1A40;border-radius:4mm;overflow:hidden}.tn th{background:#0C1A40;color:#F1CF87;font:700 13.5pt/1.35 M;padding:1.5mm}.tn th small{display:block;color:#fff;font:400 10pt Andika}.tn td{border-top:.3mm solid #d7deeb;border-right:.3mm solid #d7deeb;padding:3mm 2mm;text-align:center;line-height:1.4;font-size:12pt}.tn td:first-child{border-right:0;background:#F3F6FB}.tn td b{display:block;font:700 13.5pt/1.35 M;color:#0C1A40}.tn td small{display:block;font:400 9.5pt Andika;color:#96691a}.tn p{font:700 12.5pt/1.4 Andika;color:#0C1A40;text-align:center}.tn .hi td,.tn td.hi{background:#FFF1CE}.tn.s td{padding:2mm}.tn.s p{font-size:14pt}.tx p{width:72mm}.tx>div{margin:1.5mm 0}.g5.sg6 b.v{font:inherit;color:#B5611C;margin:0}'
open('book.html','w').write(f'<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>الإنجليزية من الصفر: كتاب التأسيس</title><style>{css}</style><body>{"".join(P)}</body></html>')
for i in sorted(set(re.findall(r'src="(ic/[^"]+)"',''.join(P)))):
    if not os.path.exists(i): print('NO',i)
json.dump(TAG,open(OUT+'/tag.json','w'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); q=b.new_page(device_scale_factor=2.2,viewport={'width':900,'height':1200}); q.goto(f'file://{os.getcwd()}/book.html'); q.evaluate('document.fonts.ready'); q.wait_for_timeout(500); q.query_selector('.cover').screenshot(path='cv.jpg',type='jpeg',quality=92)
    q.evaluate('''async()=>{const c=document.querySelector(".cover");c.innerHTML='<img class="bg" src="cv.jpg?'+Date.now()+'">';await c.firstChild.decode()}''')
    print('OVER',q.evaluate('[...document.querySelectorAll("main")].map(m=>[m.parentNode.querySelector("footer b").textContent,m.scrollHeight-m.clientHeight,m.scrollWidth-m.clientWidth]).filter(x=>x[1]>1||x[2]>1)'))
    print('NARROW',q.evaluate('[...document.querySelectorAll(".cd,.se,.m>div,.bl,.pn>div,.rp>div,.od>div,.w1,.li")].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.closest(".pg").querySelector("footer b").textContent+":"+e.className+":"+e.textContent.slice(0,40))'))
    q.pdf(path=OUT+'/book.pdf',prefer_css_page_size=True,print_background=True); b.close()
print(len(P),'pages',os.path.getsize(OUT+'/book.pdf')//1000,'KB')
