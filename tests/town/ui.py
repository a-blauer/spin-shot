import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/tmp/fldist')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1440, 'height': 810}); pg.set_default_timeout(280000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:300], (e.stack or '')[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && !!window.__locker', timeout=120000)
        await pg.evaluate("()=>{__sim(5);const M=__Meta;for(const k in COSM())for(const I of COSM()[k])try{M.own&&M.own(k,I.id)}catch(e){}}") if False else None
        await pg.evaluate("()=>{__sim(5);__village.enterVillage();__sim(20);window.__dmhHold=true;window.__locker();}"); await pg.wait_for_timeout(2500)
        print(await pg.evaluate("()=>[...document.querySelectorAll('#locker button, #locker .tab, #locker [data-p], #locker [data-page]')].map(e=>(e.textContent||'').trim().slice(0,18)+'|'+Object.keys(e.dataset).map(k=>k+'='+e.dataset[k]).join(',')).slice(0,60).join(' ; ')"))
        for i, t in enumerate(sys.argv[2:]):
            ok = await pg.evaluate("(t)=>{const e=document.querySelector('#locker [data-page=\"'+t+'\"]')||[...document.querySelectorAll('#locker button')].find(e=>(e.textContent||'').trim().toLowerCase()===t.toLowerCase());if(!e)return 0;e.click();return 1;}", t); await pg.wait_for_timeout(3500); await pg.screenshot(path=f'{sys.argv[1]}{i}.jpg', type='jpeg', quality=88); print(t, ok)
        await b.close()
    s.shutdown()
asyncio.run(main())
