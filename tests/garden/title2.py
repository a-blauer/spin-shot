# the title at given times: title.py OUT t,t,t  (W,H env)
import asyncio,sys,os,http.server,threading,functools,random
from playwright.async_api import async_playwright
W,H=int(os.environ.get('W',1280)),int(os.environ.get('H',720)); PORT=random.randint(20000,40000); OUT=sys.argv[1]; TS=[float(x) for x in sys.argv[2].split(',')]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    os.makedirs(OUT,exist_ok=True)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=os.environ.get('DIST','/tmp/w22/dist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':W,'height':H}); pg.on('pageerror',lambda e: print('[pe]',e,(e.stack or '')[:500])); pg.on('console',lambda m: print('[err]',m.text[:600]) if m.type in('error','warning') and 'ERR_' not in m.text and '404' not in m.text and 'GPU' not in m.text and 'CORS' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        if os.environ.get('BACK'): await pg.evaluate("()=>{const M=__meta.Meta;M.setCreated();M.addXp(9000);M.save()}"); await pg.reload(); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        await pg.evaluate("()=>{window.__titleT=0;__titleScene()}"); await pg.wait_for_timeout(3000)
        if os.environ.get('JS'): print(await pg.evaluate(os.environ['JS']))
        last=0
        for t in TS:
            r=await pg.evaluate('''([a,t])=>{const F=window.__titleFight,g=__dmh;if(!F)return 'no fight';let s=Math.max(a,t-3.2);F.cam(Math.max(0,s),1/30);for(let T=s;T<t;T+=1/24){F.tick(1/24);g.fx.update(1/24);F.cam(T,1/24);}window.__titleT=t;window.__titleScene_hold=1;return 'ok '+F.beat}''',[0,t]); 
            await pg.wait_for_timeout(900); await pg.screenshot(path=f'{OUT}/t{t:04.1f}.jpg',type='jpeg',quality=90,timeout=120000); print(t,r)
        await b.close()
    s.shutdown()
asyncio.run(main())
