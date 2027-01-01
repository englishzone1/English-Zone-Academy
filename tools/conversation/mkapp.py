# يبني app.html من صفحة التأسيس (نفس الشكل والربط) بدروس المحادثة
S=open('/home/claude/english-zone-academy/public/foundation/index.html').read(); L=S.split('\n')
ix=lambda p:next(i for i,x in enumerate(L) if x.startswith(p))
import re
css='\n'.join(L[:ix('<script>window.V=')]).replace('href="f/','href="/foundation/f/').replace('الإنجليزية من الصفر | English Zone','المحادثة | English Zone').replace('</style></head>','''
.ph1{width:74px;height:74px;flex:none;border-radius:50%;object-fit:cover;border:3px solid #DDB458}.m .ph1{width:58px;height:58px;border-width:2px}.m{align-items:flex-start}
.un{height:150px;border-radius:22px;background:center/cover;margin-bottom:16px;border:2px solid #DDB458}
.rl{display:grid;gap:12px;direction:ltr}.rl>div{background:#EEF2F9;border-radius:18px;padding:14px 16px;text-align:left}.rl b.h{display:block;font:700 20px E;color:#B5611C}.rl small{display:block;direction:rtl;text-align:right;color:#5b6580;margin-bottom:6px}.rl p{font:500 18px/1.7 E;color:#0C1A40}
.nok{direction:ltr;text-align:left;font:600 19px/1.6 E;border-radius:16px;padding:10px 14px;margin-top:10px;display:flex;gap:10px;align-items:center}.nok img{width:28px;flex:none}.nok.a{background:#FDECEA;color:#9b2c20}.nok.b{background:#EAF7EE;color:#1f6b3a}
.exs{display:flex;width:100%;gap:12px;align-items:center;background:#fff;border:1.5px solid #D7DEEB;border-radius:18px;padding:12px 16px;margin-top:10px;text-align:right}.exs>span{flex:1}.exs .en{display:block;text-align:left;font-size:19px}.exs small{display:block}.exs.ply,.m.ply>span{border-color:#C9983A}.hid .tr{visibility:hidden}.hid .tr.o{visibility:visible}
.say{display:block;width:100%;text-align:right;background:#fff;border:1.5px solid #D7DEEB;border-radius:18px;padding:14px 16px;margin-bottom:10px}.say .en{display:none;text-align:left;font-size:20px;margin-top:6px;color:#B5611C}.say.on .en{display:block}.say.on .tp{display:none}.say .tp{color:#8D6414;font-size:15px}
.tk{display:flex;gap:12px;align-items:center;background:#FFF9EA;border:1.5px solid #DDB458;border-radius:20px;padding:16px;margin-bottom:14px}.tk img{width:54px;flex:none}
.sec{display:flex;align-items:center;gap:10px;margin:26px 0 12px;font:700 21px M;color:#0C1A40}.sec:after{content:"";flex:1;height:2px;background:#E3E9F3}
</style></head>''')
css=css.replace("var(--cover)","url(p/un1.jpg)")
g=lambda p:L[ix(p)]
js=[S[S.index('<script>window.V='):].split('\n')[0]]
i0=ix('<script>window.V=')
head='\n'.join(L[i0:ix('const DG=')]).replace('window.FZ','window.CV').replace("'FZ'","'CV'").replace('FZ.L','CV.L')
mid='\n'.join([g('const rng='),*L[ix('const PR='):ix('const AMB=')]])
q='\n'.join(L[ix('function quiz('):ix('const ST0=')]); link='\n'.join(L[ix('// ---------- الربط مع المنصة'):])
open('parts.txt','w').write(head+'\n=====MID\n'+mid+'\n=====LINK\n'+link)
app=open('core.js').read()
# الإجابات والتسجيل من صفحة التأسيس كما هي
link=link.replace("'ez_fz_'","'ez_cv_'").replace("head('الإنجليزية من الصفر','كتاب التأسيس للكبار')","head('المحادثة','Speak with Confidence')").replace('الكتاب يُفتح من حساب الطالب','الدروس تُفتح من حساب الطالب')
head=head.replace("const L=CV.L,","const W2=QS.get('c')==='2w',L=W2?CV.W:CV.L,")
link=link.replace("KEY='ez_cv_'","KEY=(W2?'ez_cw_':'ez_cv_')")
head=re.sub(r"window\.V='\d+'","window.V='@@V'",head)

out=css+'\n'+head+'\n'+mid+'\n'+app+'\n'+link
assert "${im('headphone')}<span>" in out; out=out.replace("${im('headphone')}<span>","${ic('h','sm')}<span>")
out=out.replace("IMG['cover']","'p/un1.jpg'").replace('</style></head>','.w54{width:54px;flex:none}.m .en{text-align:left!important}.tk img.ph1{width:74px;height:74px}</style></head>')
i_=out.index('</style></head>'); out=out[:i_]+open('/home/claude/cv/menu.css').read()+out[i_:]
open('app.html','w').write(out); print(len(out),'FZ' in out.replace('ez_fz',''))
