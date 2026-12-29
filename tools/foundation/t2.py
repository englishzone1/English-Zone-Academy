import http.server,threading,os,json
from playwright.sync_api import sync_playwright
R='/home/claude/english-zone-academy/public'; O='/home/claude/fz/out/s'
H='''<!doctype html><body style="margin:0"><iframe id=f src="@@" style="border:0;width:100%;height:100vh" allow="microphone;autoplay"></iframe><script>window.R=[];addEventListener('message',e=>{if(e.data.source!=='ez-homework')return;R.push(e.data);if(e.data.type==='ready')G()});f.onload=()=>setTimeout(G,600);const FZF=@F;function G(){f.contentWindow.postMessage({source:'ez-platform',type:'student',name:'سامي أحمد',foundation:FZF},'*');f.contentWindow.postMessage({source:'ez-platform',type:'done',ids:[]},'*')}</script>'''
fail={'n':0}
class S(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=R,**k)
    def log_message(s,*a): pass
    def out(s,b,c=200): s.send_response(c); s.send_header('content-type','text/html;charset=utf-8'); s.end_headers(); s.wfile.write(b)
    def do_GET(s):
        p=s.path
        if p.startswith('/h?'): q=p[3:]; fz='true' if q[0]=='1' else 'false'; return s.out(H.replace('@@',q[1:]).replace('@F',fz).encode())
        if p.startswith('/foundation/?'): return s.out(open(R+'/foundation/index.html').read().replace('}\nstart();','window.X={go,steps,lesson,quiz,g1,g2,g3,menu,home,gr,build,L};}\nstart();').encode())
        if 'img.js' in p and fail['n']<2: fail['n']+=1; return s.out(b'<!doctype html><p>old page</p>') 
        super().do_GET()
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8124),S); threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.2,has_touch=True,permissions=['microphone']); t=c.new_page(); er=[]
    t.on('pageerror',lambda e:er.append(str(e))); t.on('response',lambda r:er.append(r.url) if r.status>=400 and 'favicon' not in r.url else None)
    F=lambda:t.frames[1]
    def chk(k):
        f=F(); w=f.evaluate('document.documentElement.scrollWidth'); bad=f.evaluate("[...document.querySelectorAll('#app img')].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.dataset.n||i.src.slice(0,40))")
        if w>391 or bad: er.append((k,w,bad))
    U='http://127.0.0.1:8124/h?'
    for l in range(1,9):
        t.goto(f'{U}1/foundation/?lesson={l}&v=1'); t.wait_for_timeout(3200 if l==1 else 900); chk(f'menu{l}')
        if l==1: t.screenshot(path=f'{O}/n1.png'); print('retries used',fail)
        assert F().evaluate("document.querySelector('#hm').hidden")
        NS=F().evaluate(f'X.steps(X.L[{l-1}]).length'); IX={'abc':-1}; NM=F().evaluate(f'X.steps(X.L[{l-1}]).map(f=>f.name)')
        for i in range(NS):
            F().evaluate(f'X.go(X.lesson,{l},{i})'); t.wait_for_timeout(150); chk(f'L{l}s{i}')
            if NM[i]=='abc':
                F().fill('#nmx','nora'); F().click('#spl'); t.wait_for_timeout(300); t.screenshot(path=f'{O}/m6.png'); F().evaluate('scrollTo(0,900)'); t.wait_for_timeout(300); t.screenshot(path=f'{O}/m6c.png'); F().click('#sg'); t.wait_for_timeout(300); t.screenshot(path=f'{O}/m6b.png'); chk('abc')
            if NM[i]=='plus' and l in(4,7) or NM[i]=='silent': t.screenshot(path=f'{O}/p{l}.png')
            if NM[i] in('syll','tens'):
                t.screenshot(path=f'{O}/m{l}.png'); F().click('.c' if l==7 else '.tn button'); t.wait_for_timeout(300); F().evaluate('scrollTo(0,600)'); t.wait_for_timeout(150); t.screenshot(path=f'{O}/m{l}c.png'); F().click('#sg'); t.wait_for_timeout(300); chk(f'game{l}'); t.screenshot(path=f'{O}/m{l}b.png')
                for q in range(9 if l==7 else 5):
                    for z in range(3):
                        e=F().query_selector(f'[data-{"s" if l==7 else "o"}="{z}"]')
                        if e and F().query_selector('#sg') is None:
                            try: e.click(timeout=400)
                            except Exception: pass
                            t.wait_for_timeout(60)
                    t.wait_for_timeout(1600)
                print('game',l,'finished',bool(F().query_selector('#sg'))); F().evaluate(f'X.go(X.lesson,{l},{i})')
            if (l,i)==(1,1): t.click; t.wait_for_timeout(200); t.screenshot(path=f'{O}/n2.png')
        F().click('#nx'); t.wait_for_timeout(150); assert F().query_selector('[data-a=lesson]')
        for g in('g1','g2','g3'): F().evaluate(f'X.go(X.{g},{l})'); t.wait_for_timeout(150); chk(g+str(l))
    # الواجبات: طالب غير تأسيس ثم طالب تأسيس
    t.goto(U+'0/homework/?v=1'); t.wait_for_timeout(1200); print('card hidden for others:',F().evaluate("document.querySelector('#cFZ').classList.contains('hidden')"))
    t.goto(U+'1/homework/?v=1'); t.wait_for_timeout(1200); t.screenshot(path=f'{O}/n3.png'); F().click('#cFZ'); t.wait_for_timeout(1200); t.screenshot(path=f'{O}/n4.png'); chk('hwhome')
    for (n,test) in [(2,False),(6,False),(7,False),(8,False),(4,True),(8,True)]:
        F().click(f'[data-{"t" if test else "l"}="{n}"]'); t.wait_for_timeout(400); chk(f'q{n}'); 
        if n==2: t.screenshot(path=f'{O}/n5.png')
        Q=F().evaluate(f"X.build({('X.L.slice(0,4),904,[5,3,3,4,3,2]' if n==4 else 'X.L,908,[7,5,5,6,4,3]') if test else f'[X.L[{n-1}]],{n*77},[4,3,3,4,3,3]'})")
        for i,q in enumerate(Q):
            e=F().locator(f'.q[data-i="{i}"]')
            if q['k']=='spl': e.locator('input').fill(q['a'])
            elif q['k']=='ord':
                for w in q['a'][:-1].split(' '): F().evaluate("([i,w])=>[...document.querySelectorAll(`.q[data-i=\"${i}\"] .tiles .tl:not(:disabled)`)].find(b=>b.textContent===w).click()",[i,w])
            else: e.locator('[data-o]').nth([o[0] for o in q['o']].index(q['a'])).click()
        (n==6 and (F().evaluate("document.querySelector('.q[data-i=\"19\"]').scrollIntoView()"),t.wait_for_timeout(200),t.screenshot(path=f'{O}/m6q.png'))); F().fill('#fr','I like coffee.'); F().click('#rc'); t.wait_for_timeout(1800); F().click('#rc'); t.wait_for_timeout(300); F().click('#sb'); t.wait_for_timeout(800); chk('res'); F().click('#bh'); t.wait_for_timeout(300)
    t.screenshot(path=f'{O}/n6.png'); print(t.evaluate("R.filter(x=>x.type==='result').map(x=>[x.id,x.kind,x.title,x.score,x.total,x.extra.audio.length])"))
    F().click('#hm'); t.wait_for_timeout(1200); print('back to homework:',bool(F().query_selector('#cA1')))
    print('ERR',er[:8],len(er)); b.close()
