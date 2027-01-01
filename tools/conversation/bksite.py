exec(open('base12.py').read())
import os
DK=dict(P=[]); P=[]; TOC=[]; KEY={i:[] for i in range(1,13)}; cur=[0,0]
PT='https://class.efset.org/test/748e100e-26fd-48ff-9b81-790e50277b74'
from urllib.parse import quote
wa=lambda m:'https://wa.me/963996614220?text='+quote(m)
ic=lambda n,c='':(f'<img class="ic {c}" src="ic2/{n}.png">' if os.path.exists(f'ic2/{n}.png') else (_ for _ in ()).throw(Exception('no icon '+n)))
LI=['waving_hand','guitar','studio_microphone','alarm_clock','beach_with_umbrella','calendar','fork_and_knife','shopping_bags','airplane','telephone_receiver','thinking_face','briefcase']
GD={1:'light_bulb',2:'red_heart',4:'calendar',5:'hourglass_done',6:'rocket',7:'fork_and_knife',8:'raising_hands',10:'telephone_receiver',11:'puzzle_piece',12:'briefcase'}
DOT=''.join(f'<i style="left:{x}%;top:{y}%;width:{s}mm;height:{s}mm;opacity:{o}"></i>' for x,y,s,o in[(4,60,14,.10),(22,-20,20,.08),(47,55,9,.13),(61,-10,12,.10),(74,60,17,.09),(90,10,10,.14),(36,20,4,.2),(84,75,5,.2)])
def shell(b,hd,cls=''):
    n=len(P)+1; P.append(f'<section class="pg {cls}" id="p{n}">{hd}<main>{b}</main><div class="ft"><span dir="ltr">ENGLISH ZONE</span><b>{n}</b><span>دورة المحادثة، المستوى المبتدئ</span></div></section>'); return n
def page(b,t,ar,icon,pill=None,cls=''):
    pill=pill or f'Lesson {cur[0]}'
    return shell(b,f'<div class="hd"><div class="bk">{DOT}</div><span class="io">{ic(icon)}</span><div class="tt"><h1 dir="ltr">{t}</h1><h2>{ar}</h2></div><em dir="ltr">{pill}</em></div>',cls)
def ex(h,icon,body,a=None,cls=''):
    cur[1]+=1
    if a: KEY[cur[0]].append((f'تمرين {cur[1]}',a))
    return f'<div class="cd {cls}"><h3>{ic(icon)}<span>تمرين {cur[1]}</span>{h}</h3>{body}</div>'
wl='<i class="wl"></i>'
ol=lambda q,c='':f'<ol class="ex {c}" dir="ltr">'+''.join(f'<li><p>{x}</p></li>' for x in q)+'</ol>'
o2=lambda q:'<ol class="ex o2" dir="ltr">'+''.join(f'<li><p>{a}</p>{wl}</li>' for a in q)+'</ol>'
why=lambda t:f'<div class="wy"><b>الشرح:</b> {t}</div>'
def lis(u,k): return f'<a class="ls" href="{UR(u,k)}">{qr(UR(u,k))}<b><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#fff"/><path d="M15 10l16 10-16 10z" fill="#12205a"/></svg>Listen</b><small>اضغط هنا للاستماع</small></a>'
nm=lambda f:f[3:-4]
def conv(u,k,t,ar,icon,who,pics,lines,intro,qa,sub=None):
    n=len(lines); L=''.join(f'<div class="bu {"lr"[i%2]}"><p dir="ltr">{a}</p><p>{b}</p></div>' for i,(a,b) in enumerate(lines))
    page(f'''<div class="tp1">{lis(u,k)}<p>{intro}</p></div><div class="cv1 {'lg' if n>8 else ''}" dir="ltr"><div class="ph g"><img src="ch/{nm(pics[0])}_L.jpg"><b>{who[0]}</b></div><div class="bs">{L}</div><div class="ph b"><img src="ch/{nm(pics[1])}_R.jpg"><b>{who[1]}</b></div></div>{ex('الإجابة بجملة كاملة','thinking_face',o2([a for a,_ in qa]),[b for _,b in qa])}''',t,sub or ar,icon)
hwk=lambda q:f'<div class="hw"><div>{ic("headphone")}</div><div><b>واجب الدرس</b><ol>{"".join(f"<li>{a}</li>" for a in q)}</ol></div></div>'
SU={1:'التعريف بالنفس بثقة',2:'الحديث عن اليوم والعطلة والخطط',3:'في المطعم والمتجر والمطار',4:'الهاتف، والرأي، والمقابلة'}
UI=['identification_card','calendar','airplane','trophy']
# cover
P.append(f'''<section class="pg dk cover"><div class="bk">{DOT}</div><img class="cp" src="ch/cover.jpg"><div class="fd"></div><div class="c1"><img src="logo.png"><p dir="ltr">ENGLISH ZONE</p></div><div class="c2"><h2>دورة المحادثة الإنجليزية</h2><h1 dir="ltr">Speak with<br>Confidence</h1><span>المستوى المبتدئ</span></div>
<div class="c3" dir="rtl"><div>{ic("calendar")}<b>12 درسًا</b><small>في شهر واحد</small></div><div>{ic("speech_balloon")}<b>16 محادثة</b><small>مع الصوت</small></div><div>{ic("pencil")}<b>تمارين</b><small>مع الحلول</small></div></div><p class="c4">إعداد وتقديم: أ. أمل</p></section>''')
page(f'''<div class="nm1"><b>هذا الكتاب لـ</b><i></i></div><div class="wc"><p>أهلًا بك! هذا الكتاب رفيق الشهر كله: 12 درسًا قصيرًا، وفي كل درس كلمات بالصور، وحوار مع الصوت، وتمارين، ووقت للكلام.</p><p>لا نبحث عن الكمال، بل عن خطوة واحدة صحيحة في كل درس. والخطأ طريقنا إلى الإتقان.</p><b>أ. أمل</b></div>
<h4>طريقنا في كل درس</h4><div class="pt">{"".join(f'<div>{ic(a)}<b>{b}</b><small>{c}</small></div>' for a,b,c in(('books','الكلمات','ثماني كلمات بالصور'),('light_bulb','القاعدة','شرح قصير وأمثلة'),('headphone','الاستماع','محادثة مع الصوت'),('speaking_head','الكلام','دوري في الحديث')))}</div>
<h4>للاستفادة من الكتاب</h4><div class="tips">{"".join(f'<div>{ic(a)}<p><b>{b}</b>{c}</p></div>' for a,b,c in(('open_book','قبل الدرس: ','قراءة الكلمات مرة واحدة.'),('mobile_phone','بعد الدرس: ','الضغط على زر Listen، أو تصوير الرمز بالهاتف إذا كان الكتاب مطبوعًا.'),('writing_hand','الواجب: ','تسجيل صوتي قصير، ثم مراجعة الحلول في آخر الكتاب.')))}</div>
<div class="lk">{"".join(f'<a href="{u}"><b>{a}</b><span>اضغط هنا</span></a>' for a,u in LK)}</div>''','Welcome!','كلمة البداية','waving_hand','Beginner')
P.append('TOC')
STI={u:[q[0] for q in data2.X[u]['steps']['rows']] for u in(1,2,3,4)}
for n,(u,g,en,ar,goal,cz,hw) in enumerate(LS,1):
    b=B[u]; L=data.L[u-1]; X=data2.X[u]; j=(n-1)%3; cv=L['conv'][j]
    if j==0:
        k=len(P)+1; P.append(f'''<section class="pg dk uo" id="p{k}"><div class="bk">{DOT}</div><div class="up"><img src="ch/un{u}.jpg"><i></i></div><div class="ub"><span class="io">{ic(UI[u-1])}</span><p>الوحدة {UO[u-1]}</p><h1 dir="ltr">{L["title"]}</h1><h2>{SU[u]}</h2></div><div class="ul">{"".join(f'<div>{ic(LI[i-1])}<b dir="ltr">Lesson {i}</b><strong dir="ltr">{LS[i-1][2]}</strong><small>{LS[i-1][3]}</small></div>' for i in range(n,n+3))}</div></section>''')
        TOC.append((0,u,L['title'],SU[u],k))
    cur=[n,0]; ws=(L['words'] if g==0 else X['words'][g-1]['w']); th=b['th'][g]; icw={w[1]:w[0] for w in ws}
    p=page(f'''<div class="gl">{ic('bullseye')}<p><b>بعد هذا الدرس أستطيع</b> {goal}.</p></div><h4 class="sp"><span dir="ltr">{th[0]}</span><span>{th[1]}</span></h4><div class="wg" dir="ltr">{"".join(f'<div>{ic(a[0])}<b>{a[1]}</b><span dir="rtl">{a[2]}</span><small>{s}</small></div>' for a,s in zip(ws,b['W'][g]))}</div>{ex('إكمال الجملة بكلمة من القائمة','puzzle_piece','<div class="ch" dir="ltr">'+''.join(f'<span>{ic(icw[a])}{a}</span>' for a in sorted(a for _,a in cz))+'</div>'+ol([fill(a) for a,_ in cz]),[a for _,a in cz],'gr')}''',en,f'الدرس {ORD[n-1]}: {ar}',LI[n-1],f'Lesson {n}','wp'); TOC.append((n,u,en,ar,p))
    if n in R:
        r=R[n]; c=r['c']
        page(f'''<div class="rl" dir="ltr">{"".join(f'<div><b>{a}</b>{"".join(f"<p>{x}</p>" for x in y)}<span dir="rtl">{s}</span></div>' for a,s,y in c)}</div><div class="bd" dir="ltr"><span class="no">{ic('cross_mark')}<s>{r["bad"][0]}</s></span><span class="ok">{ic('check_mark_button')}{r["bad"][1]}</span></div>{why(r['ar'])}<div class="eg" dir="ltr">{"".join(f'<div><p><b>{a}</b>{s}</p><p dir="rtl">{y}</p></div>' for a,s,y in r["ex"])}</div>{ex(QH[n],'pencil',ol([fill(a) for a in r['q']]),r['a'],'gr')}''',r['t'],'قاعدة الدرس',GD[n])
    conv(u,f'c{j+1}',cv['title'],cv['ar'],cv['icon'],(cv['who']['A'][0],cv['who']['B'][0]),X['chars'][j],[(a,s) for _,a,s in cv['lines']],b['IN'][j],X['qa'][j])
    if n in SOLO:
        s=b['solo']; T=X['model']['txt']
        page(f'''<div class="tp1">{lis(u,"s")}<p>{SOIN[u]}</p></div><div class="so" dir="ltr"><div class="ph g"><img src="ch/{nm(X['model']['pic'])}_L.jpg"><b>{s[0].split()[-1]}</b></div><div class="sl">{"".join('<div><p>'+''.join(f'<b>{a}</b>' if q else a for a,q in r_)+f'</p><p dir="rtl">{y}</p></div>' for r_,y in zip(T,b['sar']))}</div></div>{ex('صح (True) أم خطأ (False)؟','check_mark_button','<ol class="ex tf" dir="ltr">'+''.join(f"<li><p>{a}</p><u>T</u><u>F</u></li>" for a,_ in b["tf"])+'</ol>',[a for _,a in b['tf']])}{ex('الآن دوري: الجمل نفسها بمعلوماتي','studio_microphone','<div class="me" dir="ltr">'+"".join("<p>"+fill(a)+"</p>" for a in b["me"])+'</div>',None,'gr')}''',s[0],s[1].replace('استمع إلى','الاستماع إلى'),'headphone')
    if j==0:
        ro=L['warm']['rows']; say=sorted((a for _,a in L["say"]),key=lambda x:x[1:])
        page(f'''{ex('أسئلة للكلام، والجواب بجملة كاملة','speaking_head','<ol class="ex tk" dir="ltr">'+"".join(f'<li><p><b>{ro[i][0]}</b><em>{ro[i][1]}</em></p>{wl}</li>' for i in WM[u])+'</ol>',None,'gr')}{ex('ماذا نقول في هذا الموقف؟','thinking_face','<div class="ch" dir="ltr">'+''.join(f'<span>{a}</span>' for a in say)+'</div><ol class="ex sy">'+''.join(f'<li><p>{a}</p>{wl}</li>' for a in SAYA[u])+'</ol>',[a for _,a in L['say']],'gr')}{hwk(hw)}''','Your Turn!','وقت الكلام','studio_microphone')
    if j==1:
        qs=[q for q in X['qs']['rows'] if not(u==2 and 'going' in q[1])]; gp=X['gaps'][GP[u]]
        page(f'''<h4>أسئلة نحتاج إليها</h4><div class="qs" dir="ltr">{"".join(f'<div><b>{a}</b><p>{s}</p><em>{c}</em><span dir="rtl">{d}</span></div>' for a,s,c,d in qs)}</div>{ex('ترتيب الكلمات لتكوين سؤال','puzzle_piece',o2(b['e5']),b['a5'])}{ex('إكمال الحوار بمعلوماتي، ثم تمثيله مع المعلمة','speech_balloon','<div class="me ab" dir="ltr">'+"".join(f'<p class="{w_}"><b>{w_}</b><span>{fill(t_)}</span></p>' for w_,t_ in gp[1])+'</div>',None,'gr')}{hwk(hw)}''','Your Turn!','وقت الكلام','studio_microphone')
    if j==2:
        page(f'''<h4 class="sp"><span dir="ltr">{b["st"][0]}</span><span>{b["st"][1]}</span></h4><div class="fs" dir="ltr">{"".join(f'<div><b>{i+1}</b>{ic(q[0])}<p><strong>{q[1]}</strong><small>{STA[u][i]}</small></p><p>{q[3]}</p></div>' for i,q in enumerate(X['steps']['rows']))}</div>{ex(WR[u],'writing_hand','<div class="wr">'+"<i></i>"*6+'</div>',None,'gr')}{ex('في كل جملة خطأ واحد، نصحّحه','pencil','<ol class="ex fx" dir="ltr">'+"".join(f'<li><p>{ic("cross_mark")}{a}</p>{wl}</li>' for a,_ in L['fix'])+'</ol>',[a for _,a in L['fix']],'gr')}''','My Voice','أكتب، ثم أتكلم','writing_hand')
        q=X['c4']; conv(u,'c4',q['title'],b['c4'][0],q['icon'],q['who'],q['pics'],q['lines'],b['c4'][1],X['qa4'],'استماع إضافي للبيت: '+b['c4'][0])
        gp=X['gaps'][1-GP[u]]
        page(f'''{ex('إكمال الحوار بمعلوماتي، ثم تمثيله مع المعلمة','speech_balloon','<div class="me ab" dir="ltr">'+"".join(f'<p class="{w_}"><b>{w_}</b><span>{fill(t_)}</span></p>' for w_,t_ in gp[1])+'</div>',None,'gr')}<h4>جمل تبقى معي</h4><div class="us" dir="ltr">{"".join(f'<div><b>{a}</b><span dir="rtl">{s}</span></div>' for a,s in X["useful"])}</div><h4>أستطيع الآن</h4><div class="ck">{"".join(f'<div><i></i><b dir="ltr">{a}</b><span>{s}</span></div>' for a,s in X["can"])}</div>{hwk(hw)}''','Unit Review','مراجعة الوحدة '+UO[u-1],'trophy',f'Unit {u}')
num=lambda l:''.join(f'<p>{i+1}. {a}</p>' for i,a in enumerate(l)); kp=0
for a in range(1,13,2):
    pn=page(''.join(f'<div class="cd ky"><h3>{ic(LI[i-1])}<span>الدرس {ORD[i-1]}</span><q dir="ltr">{LS[i-1][2]}</q></h3><div>'+''.join(f'<div><b>{t_}</b><div dir="ltr">{num(x)}</div></div>' for t_,x in KEY[i])+'</div></div>' for i in(a,a+1)),'Answer Key','مفتاح الحلول','key','Answers','kp'); kp=kp or pn
rows=''
for u in(1,2,3,4):
    cs=[('s',B[u]['solo'][0])]+[(f'c{i+1}',data.L[u-1]['conv'][i]['title']) for i in range(3)]+[('c4',data2.X[u]['c4']['title'])]
    rows+=f'<h4>{ic(UI[u-1])}الوحدة {UO[u-1]}</h4><div class="al">'+''.join(f'<a href="{UR(u,k)}">{qr(UR(u,k))}<b dir="ltr">{t_}</b><span>اضغط هنا</span></a>' for k,t_ in cs)+'</div>'
lp=page(rows,'Listen Again','كل الاستماعات في مكان واحد','headphone','Audio')
# ladder self-check
ST=[('waving_hand','أعرّف بنفسي وأتحدث عن عملي أو دراستي'),('fork_and_knife','أطلب في المطعم، وأسأل عن السعر، وأدفع'),('spiral_calendar','أحكي ماذا فعلت أمس في أربع جمل'),('rocket','أتحدث عن خططي، وأتفق على موعد'),('ear','أقرأ كلمة جديدة وأنطقها صحيحة وحدي'),('television','أفهم فيديو قصيرًا بالإنجليزية من دون ترجمة'),('email','أكتب رسالة قصيرة من دون مترجم'),('puzzle_piece','أعرف متى أقول I went ومتى أقول I have been'),('stopwatch','أتكلم بالإنجليزية خمس دقائق من دون توقف'),('thinking_face','أناقش رأيي في أي موضوع، وأقنع غيري')]
def lad():
    s=''.join(f'<rect x="{26}" y="{i*100+42}" width="128" height="16" rx="8" fill="#F5B73C"/><circle cx="90" cy="{i*100+50}" r="30" fill="#fff" stroke="#F5B73C" stroke-width="6"/><text x="90" y="{i*100+63}" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="36" fill="#12205A">{10-i}</text>' for i in range(10))
    return f'<svg viewBox="0 0 180 1000" preserveAspectRatio="none"><rect x="14" y="0" width="16" height="1000" rx="8" fill="#D8941E"/><rect x="150" y="0" width="16" height="1000" rx="8" fill="#D8941E"/>{s}</svg>'
page(f'''<div class="wc sm"><p>انتهى الكتاب، وبقيت لعبة صغيرة! تبدأ من <b>أسفل السلّم</b>، درجة بعد درجة. علامة ✓ عند كل شيء أستطيع فعله <b>وحدي</b>، بصدق.</p></div><div class="ld"><div class="lt">{ic('trophy')}{lad()}</div><div class="lr">{"".join(f'<div class="z{2 if i<3 else 1 if i<6 else 0}"><i></i>{ic(ST[9-i][0])}<p>{ST[9-i][1]}</p></div>' for i in range(10))}</div></div><div class="sc1">{ic('input_numbers')}<p>عدد العلامات عندي</p><i></i><b dir="ltr">/ 10</b><small>النتيجة في الصفحة التالية</small></div>''','The Ladder','أين أقف الآن على السلّم؟','up_button','Game','lp')
FL4="".join(f'<a href="{u}">{qr(u)}<b>{a}</b><span>اضغط هنا</span></a>' for a,u in [WA]+LK)
RS=[('0 – 4','seedling','الجذور أولًا','الجمل الجميلة موجودة، لكن القراءة والنطق ما زالا عائقًا.','الخطوة المناسبة: أصوات الحروف، والمقاطع والنبر، ونظرة واضحة على الأزمنة.','دورة التأسيس','طلع معي 0-4 على السلّم، وأريد أن أعرف عن دورة التأسيس','r'),('5 – 7','rocket','منتصف الطريق','الكلام في المواقف اليومية سهل، ويصعب عندما يطول الحديث.','الخطوة المناسبة: قواعد مرتبة، وكلمات أكثر، واستماع وقراءة وكتابة معًا.','منهج أكسفورد البريطاني الكامل','طلع معي 5-7 على السلّم، وأريد أن أعرف عن منهج أكسفورد الكامل','y'),('8 – 10','crown','أعلى من المبتدئ!','هذه الدورة صارت سهلة، والمستوى الأول قد يضيّع الوقت.','الخطوة المناسبة: معرفة المستوى الدقيق، ثم البدء منه مباشرة.','اختبار تحديد المستوى',None,'g')]
page(f'''<div class="rs">{"".join(f'<a class="{c}" href="{wa("مرحبًا، "+m) if m else PT}"><div class="nn"><b dir="ltr">{r_}</b><small>علامات</small></div><div class="rx"><h3>{ic(i_)}{h_}</h3><p>{d_}</p><p><strong>{e_}</strong></p><span>{o_}<em>اضغط هنا</em></span></div></a>' for r_,i_,h_,d_,e_,o_,m,c in RS)}</div>
<div class="tip">{ic('light_bulb')}<p><b>سرّ صغير:</b> إذا بقيت الدرجة <b>5</b> فارغة، فالبداية من التأسيس مهما كان العدد، لأن من يقرأ الكلمة وحده يتعلم أسرع في كل ما بعدها.</p></div>
<a class="ptst" href="{PT}">{qr(PT)}<div><h3>{ic('magnifying_glass_tilted_left')}السلّم يعطي فكرة، والاختبار يعطي الجواب</h3><p>اختبار تحديد مستوى دولي مجاني من EF SET، يحدد نقطة البداية بالضبط.</p><span>بدء الاختبار الآن</span></div></a>
<div class="crt"><div class="mdl">{ic('sports_medal')}</div><div><h3>وماذا في أعلى السلّم؟</h3><p>منهج أكسفورد الكامل، مستوى بعد مستوى مع أ. أمل، وعند إتمام المستوى <b>شهادة تطوير مهني (CPD) معتمدة من بريطانيا</b> تُضاف إلى السيرة الذاتية.</p></div></div>
<div class="al fl5">{FL4}</div>''','Your Next Step','ماذا تقول النتيجة؟','trophy','Result','rp')
tc=''
for u in(1,2,3,4):
    h=[x for x in TOC if x[0]==0 and x[1]==u][0]; ls=[x for x in TOC if x[0] and x[1]==u]
    tc+=f'<a class="tu" href="#p{h[4]}">{ic(UI[u-1])}<b dir="ltr">{h[2]}</b><span>{h[3]}</span></a><div class="tl" dir="ltr">'+''.join(f'<a href="#p{p}"><i></i>{ic(LI[n-1])}<em>{n}</em><b>{t_}</b><span dir="rtl">{a}</span><small dir="rtl">التاريخ: <u></u></small><small dir="rtl">صفحة {p}</small></a>' for n,_,t_,a,p in ls)+'</div>'
P[2]=None; sv=P; P=[1,1]; page(f'<div class="tcx">{tc}</div><div class="tb"><a href="#p{kp}">{ic("key")}مفتاح الحلول: صفحة {kp}</a><a href="#p{lp}">{ic("headphone")}كل الاستماعات: صفحة {lp}</a><a href="#p{lp+1}">{ic("up_button")}لعبة السلّم: صفحة {lp+1}</a></div>','My Month','خطة الشهر: علامة ✓ بعد كل درس','world_map','12 Lessons'); sv[2]=P[2]; P=sv
ff=lambda f,s,w,ur:f"@font-face{{font-family:'{f[0].upper()+f[1:]}';font-weight:{w};src:url(node_modules/@fontsource/{f}/files/{f}-{s}-{w}-normal.woff2);unicode-range:{ur}}}"
AU='U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF'; LU='U+0000-02FF,U+2000-22FF'
css=''.join(ff('cairo','arabic',w,AU)+ff('nunito','latin',w,LU) for w in(500,600,700,800,900))+open('m2.css').read()
open('bksite.html','w').write(f'<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>دورة المحادثة - المستوى المبتدئ - 12 درسًا</title><style>{css}</style><body>{"".join(P)}</body></html>')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b.new_page(); g.goto('file:///home/claude/ml/bksite.html'); g.wait_for_timeout(2000); g.evaluate('document.fonts.ready')
    print(g.evaluate('''()=>[...document.querySelectorAll('.pg')].map((s,i)=>{let m=s.querySelector('main');if(!m)return '';let o=m.scrollHeight-m.clientHeight,r=m.getBoundingClientRect(),w=0,c=0;for(const e of m.querySelectorAll('*')){let q=e.getBoundingClientRect();if(q.width&&(q.right>r.right+3||q.left<r.left-3))w++;if(!e.closest('svg')&&e.scrollHeight>e.clientHeight+7&&e.clientHeight>0&&getComputedStyle(e).display!='inline')c++}return (o>2||w||c)?(i+1)+':o'+o+' w'+w+' c'+c:''}).filter(x=>x).join('  ')'''))
    g.pdf(path='bksite.pdf',prefer_css_page_size=True,print_background=True); b.close()
