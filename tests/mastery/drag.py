import asyncio,sys,os,http.server,threading,functools,random,json
from playwright.async_api import async_playwright
OUT='/tmp/ng/drag'; os.makedirs(OUT,exist_ok=True); PORT=random.randint(20000,40000); W,H=int(os.environ.get('W',1600)),int(os.environ.get('H',900))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
        c=await b.new_context(viewport={'width':W,'height':H}); pg=await c.new_page(); pg.set_default_timeout(200000)
        pg.on('pageerror',lambda e: print('[pe]',e,(e.stack or '')[:500]))
        await c.add_init_script('if(!localStorage.getItem("__m")){const S='+open('/tmp/menus_state.json').read()+';for(const k in S)localStorage.setItem(k,S[k]);localStorage.setItem("__m","1")}')
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__meta && window.__mods',timeout=240000)
        await pg.evaluate("""async()=>{window.__dmhHold=true;document.getElementById('title').style.display='none';const M=__meta.Meta;const J=M.jw();J.L=[];J.on={};J.last=[];J.at={};
          for(const [b,p] of [['r_heart',3],['r_swift',4],['r_hands',5],['r_iron',2],['r_owl',6],['r_stag',6],['r_fox',3],['n_lode',4],['n_vale',3],['n_wood',5]])M.addJewel({b,p});
          dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));__onVillage('gunshop');await new Promise(r=>setTimeout(r,2500));}""")
        await pg.wait_for_timeout(1500); await pg.evaluate("()=>{const b=[...document.querySelectorAll('#claim button')].find(q=>/Continue/.test(q.textContent));if(b)b.click();}"); await pg.wait_for_timeout(800)
        st=lambda: pg.evaluate("()=>{const M=__meta.Meta;return JSON.stringify({cls:M.cls(),room:[M.fingerRoom(),M.neckRoom()],look:M.jewelLook(),list:[...document.querySelectorAll('.jt[data-u] b')].map(q=>q.textContent),nw:document.querySelectorAll('.jt u.new').length})}")
        async def mid(sel,n=0):
            r=await pg.evaluate("([s,n])=>{const q=document.querySelectorAll(s)[n];if(!q)return null;const d=getComputedStyle(q).display;if(d==='none')q.style.display='block';const r=q.getBoundingClientRect();if(d==='none')q.style.display='';return [r.left+r.width/2,r.top+r.height/2]}",[sel,n]); return r
        async def drag(a,bb,shot=None):
            if not a or not bb: print('MISSING',a,bb); return
            await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move((a[0]+bb[0])/2,(a[1]+bb[1])/2,steps=4); await pg.mouse.move(*bb,steps=4)
            if shot: await pg.wait_for_timeout(200); await pg.screenshot(path=f'{OUT}/{shot}.jpg',type='jpeg',quality=88)
            await pg.mouse.up(); await pg.wait_for_timeout(500)
        print('start',await st()); await pg.screenshot(path=f'{OUT}/0.jpg',type='jpeg',quality=88)
        # click a new ring: the list must not move
        await pg.mouse.click(*await mid('.jt[data-u]',2)); await pg.wait_for_timeout(300); print('click',await st())
        u=await pg.evaluate("()=>[...document.querySelectorAll('.jl-hands .rg')].map(q=>+q.dataset.u)"); print('on hands',u)
        # a worn ring to another finger (0: right index)
        await drag(await mid('.jl-hands .rg'),await mid('.jl-spot[data-fg="0"]'),'1'); print('moved to finger 0',await st())
        await drag(await mid('.jl-hands .rg',1),await mid('.jl-hands .rg',0)); print('swap two',await st())
        # from the box onto a finger that has one
        await pg.evaluate("()=>{const M=__meta.Meta;M.addJewel({b:'r_robin',p:9});M.takeOff(M.jewels().slice(-1)[0].u)}"); await pg.mouse.click(*await mid('.jl-tabs [data-kind=ring]')); await pg.wait_for_timeout(300); n=await pg.evaluate("()=>[...document.querySelectorAll('.jt[data-u]')].findIndex(q=>!q.querySelector('u.on')&&__meta.Meta.jewel(+q.dataset.u).b[0]==='r')"); await drag(await mid('.jt[data-u]',n),await mid('.jl-spot[data-fg="0"]'),'2'); print('box to finger 0',await st())
        await pg.mouse.click(*await mid('.jl-tabs [data-kind=neck]')); await pg.wait_for_timeout(300); n=await pg.evaluate("()=>[...document.querySelectorAll('.jt[data-u]')].findIndex(q=>!q.querySelector('u.on')&&__meta.Meta.jewel(+q.dataset.u).b[0]==='n')"); await drag(await mid('.jt[data-u]',n),await mid('.jl-spot[data-ear="1"]'),'3'); print('box to ear 1',await st())
        await drag(await mid('.jl-stand button[data-u]'),await mid('.jl-spot[data-ear="0"]')); print('ear to ear',await st())
        await drag(await mid('.jl-hands .rg'),await mid('.jl-felt')); print('off',await st())
        await pg.screenshot(path=f'{OUT}/4.jpg',type='jpeg',quality=88)
        await pg.evaluate("()=>{const M=__meta.Meta;M.save()}"); print(await pg.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('dmh-meta-v1')).jw.at)"))
        await b.close()
    s.shutdown()
asyncio.run(main())
