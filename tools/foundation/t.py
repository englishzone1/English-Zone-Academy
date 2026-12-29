import subprocess,sys,time,json
from playwright.sync_api import sync_playwright
H='''<!doctype html><body style="margin:0"><iframe id=f src="/foundation/index.html" style="border:0;width:100%;height:100vh" allow="microphone;autoplay"></iframe><script>window.R=[];addEventListener('message',e=>{if(e.data.source!=='ez-homework')return;R.push(e.data);if(e.data.type==='ready'){f.contentWindow.postMessage({source:'ez-platform',type:'student',name:'سامي أحمد'},'*');f.contentWindow.postMessage({source:'ez-platform',type:'done',ids:[]},'*')}})</script>'''
R='/home/claude/english-zone-academy/public'; open('/tmp/h.html','w').write(H)
import http.server,threading,os
class S(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=R,**k)
    def log_message(s,*a): pass
    def do_GET(s):
        if s.path=='/h': s.send_response(200); s.send_header('content-type','text/html;charset=utf-8'); s.end_headers(); s.wfile.write(H.encode())
        else: super().do_GET()
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),S); threading.Thread(target=sv.serve_forever,daemon=True).start()
O='/home/claude/fz/out/s'; os.makedirs(O,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.2,has_touch=True,permissions=['microphone']); t=c.new_page(); er=[]
    t.on('pageerror',lambda e:er.append(str(e))); t.on('response',lambda r:er.append(r.url) if r.status>=400 and 'favicon' not in r.url else None)
    t.goto('http://127.0.0.1:8123/h'); t.wait_for_timeout(1200); f=t.frames[1]; n=[0]
    def s(x): t.screenshot(path=f'{O}/{x}.png')
    wide=lambda k:(lambda w:w>391 and er.append(f'WIDE {k} {w}'))(f.evaluate('document.documentElement.scrollWidth'))
    s('00home'); f.evaluate('scrollTo(0,99999)'); t.wait_for_timeout(300); s('01home2'); wide('home')
    for l in range(1,9):
        f.evaluate(f'go(menu,{l})'); t.wait_for_timeout(250); wide(f'menu{l}'); 
        if l==2: s('02menu')
        for i in range(8):
            f.evaluate(f'go(lesson,{l},{i})'); t.wait_for_timeout(350); wide(f'L{l}s{i}')
            if (l,i) in [(6,1),(7,2),(5,3),(3,4),(4,5),(6,6),(2,0),(8,1),(2,7)]: s(f'L{l}s{i}')
            if i==2:
                for k in range(6):
                    q=f.locator('.bl button'); m=q.count()
                    for j in range(m): q.nth(j).click(); t.wait_for_timeout(60)
                    f.evaluate('cur&&cur.pause()'); 
                    try: f.wait_for_selector('#mo',timeout=3000)
                    except Exception:
                        q.nth(0).click(); f.wait_for_selector('#mo',timeout=6000)
                    if l==7 and k==2: t.wait_for_timeout(300); s('L7read')
                    f.click('#mo'); t.wait_for_timeout(80)
                f.locator('.sen').nth(0).click()
        for g in('g1','g2','g3'): f.evaluate(f'go({g},{l})'); t.wait_for_timeout(300); wide(g+str(l)); (l==6 and s('G'+g))
    # game 3 & 2 play through
    f.evaluate('go(g3,2)'); 
    for k in range(6):
        t.wait_for_timeout(300); w=f.evaluate("document.querySelector('#sy img').src.split('/').pop()"); 
        ans=f.evaluate("w=>gr(L[1].read.find(r=>r[1]+'.webp'===w)[0])",w)
        for ch in ans: f.evaluate("c=>[...document.querySelectorAll('.tiles .tl:not(:disabled)')].find(b=>b.textContent===c).click()",ch); t.wait_for_timeout(60)
        t.wait_for_timeout(2300)
    s('G3end')
    for (nn,test) in [(1,False),(7,False),(4,True),(8,True)]:
        f.evaluate(f'go(quiz,{nn},{str(test).lower()})'); t.wait_for_timeout(300); wide(f'q{nn}{test}'); 
        if nn in(7,8): t.wait_for_timeout(100); s(f'Q{nn}'); 
        Q=f.evaluate(f"build({'L.slice(0,%d),900+%d,%s'%(nn,nn,'[5,3,3,4,3,2]' if nn==4 else '[7,5,5,6,4,3]') if test else '[L[%d]],%d,[4,3,3,4,3,3]'%(nn-1,nn*77)})")
        if test: json.dump(Q,open(f'{O}/q{nn}.json','w'),ensure_ascii=False)
        dom=f.evaluate("[...document.querySelectorAll('.q[data-i] .no')].map(x=>x.textContent)"); print(nn,test,len(Q),len(dom))
        for i,q in enumerate(Q):
            e=f.locator(f'.q[data-i="{i}"]')
            if q['k']=='spl': e.locator('input').fill(q['a'].upper())
            elif q['k']=='ord':
                for w in q['a'][:-1].split(' '): f.evaluate("([i,w])=>[...document.querySelectorAll(`.q[data-i=\"${i}\"] .tiles .tl:not(:disabled)`)].find(b=>b.textContent===w).click()",[i,w])
            elif not(i==0): e.locator('[data-o]').nth([o[0] for o in q['o']].index(q['a'])).click()
            else: e.locator('[data-o]').nth(([o[0] for o in q['o']].index(q['a'])+1)%len(q['o'])).click()
        f.fill('#fr','I like coffee.'); f.click('#rc'); t.wait_for_timeout(2300); f.click('#rc'); t.wait_for_timeout(300)
        if nn==7: f.evaluate("document.querySelector('.slots').scrollIntoView({block:'center'})"); t.wait_for_timeout(200); s('Q7ord')
        f.click('#sb'); t.wait_for_timeout(900); s(f'R{nn}'); 
        if nn==7: f.evaluate("document.querySelector('.q').scrollIntoView()"); t.wait_for_timeout(200); s('R7b')
    f.evaluate('go(home)'); t.wait_for_timeout(300); s('99home')
    R=t.evaluate("R.filter(x=>x.type==='result').map(x=>[x.id,x.kind,x.title,x.score,x.total,x.extra.answers.length,x.extra.audio.map(a=>a.data.length),x.extra.sections.map(s=>s.name+s.ok+'/'+s.n).join()])"); print(*R,sep='\n'); print('types',t.evaluate("[...new Set(R.map(x=>x.type))]"))
    print('ERR',list(dict.fromkeys(er))[:20],len(er)); b.close()
