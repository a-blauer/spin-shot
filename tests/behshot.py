# Stills of the Behemoths where they are fought: behshot.py OUT [keys]   (env: T=frames to run, JS=extra snippets each followed by a still)
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
OUT=sys.argv[1]; KEYS=(sys.argv[2] if len(sys.argv)>2 else 'mold,hive,bell,sisters').split(','); os.makedirs(OUT,exist_ok=True); PORT=random.randint(20000,40000); JS=json.loads(os.environ.get('JS','[]'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=os.environ.get('DIST','/tmp/fldist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':960,'height':540}); pg.on('pageerror',lambda e: print('[pageerror]',e,(e.stack or '')[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        L=await pg.evaluate("(()=>{window.__dmhHold=true;__metaOff();const D=__dmh.descent,L={};for(let n=1;n<=40;n++){try{D.setLevel(n);if(D.level&&D.level.behemoth)L[D.level.behemoth]=n;}catch(e){}}window.__BL=L;return JSON.stringify(L)})()"); print(L)
        for k in KEYS:
            r=await pg.evaluate("(k)=>{const g=__dmh,D=g.descent;D.setLevel(__BL[k]);D.enter(1);g.player.receiveDamage=()=>{};__sim(10,{});return D.raid?Object.keys(D.raid).join():'none'}",k); print(k,r)
            await pg.wait_for_timeout(1500)
            await pg.evaluate("(n)=>{__sim(n,{});const g=__dmh;g.vm.hidden=true;document.getElementById('hud').style.visibility='hidden';return 1}",int(os.environ.get('T','420')))
            for i,js in enumerate(['0']+JS):
                r=await pg.evaluate('()=>{const g=__dmh,P=g.player,D=g.descent,R=D.raid;'+(js if js.startswith('{') else 'return '+js)+'}'); print(i,r)
                await pg.wait_for_timeout(600); await pg.screenshot(path=f'{OUT}/{k}_{i}.jpg',type='jpeg',quality=90)
        await b.close()
    s.shutdown()
asyncio.run(main())
