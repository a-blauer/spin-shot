import asyncio, sys, http.server, threading, functools, os
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST','/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 960, 'height': 540}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], (e.stack or '')[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta')
        await pg.evaluate("()=>{window.__fr=0;const x=document.exitPointerLock.bind(document);window.__ex=0;Object.defineProperty(document,'pointerLockElement',{get:()=>window.__lk||null,configurable:true});document.exitPointerLock=()=>{window.__ex++;window.__lk=null;};window.__lk=document.body;}")
        await pg.evaluate("()=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<5;k++)M.clearLevel(k);M.setLevelPick(3);window.__dmhHold=true;__beginRun();const g=__dmh;g.godMode=true;__sim(20,{});}"); await pg.wait_for_timeout(800)
        print('before', await pg.evaluate("()=>[__dmh.hud.mode,__ex]")); await pg.evaluate("()=>{const g=__dmh;g.victory=true;g.levelDone=true;}"); await pg.wait_for_timeout(1500)
        print('recap up', await pg.evaluate("()=>[__dmh.hud.mode,__ex,document.getElementById('lvdone').className]"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(600); print('after Esc', await pg.evaluate("()=>[__dmh.hud.mode,document.getElementById('lvdone').className,getComputedStyle(document.getElementById('pause')).display]"))
        await pg.click('[data-home]'); await pg.wait_for_timeout(9000); await pg.wait_for_function("window.__dmh && window.__dmh.village && window.__dmh.village.on", timeout=120000); await pg.wait_for_timeout(1500)
        print('home', await pg.evaluate("()=>[[...document.querySelectorAll('body > *')].filter(q=>getComputedStyle(q).display!=='none'&&q.id).map(q=>q.id).join(),__dmh.hud.mode,document.getElementById('lvdone').className,!!__dmh.village.on]"))
        await b.close()
    s.shutdown()
asyncio.run(main())
