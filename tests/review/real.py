# real.py DIST OUTPREFIX : the page as a player opens it (no test mode): title, town, the portal's window, a level through its loading screen. Pictures on the way, and when the loading screen came and went
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, OUT = sys.argv[1:3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1100, 'height': 560}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:260], flush=True) if m.type == 'error' and '404' not in m.text and '403' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html'); await pg.screenshot(path=f'{OUT}0.jpg', type='jpeg', quality=86); await pg.wait_for_function("document.body.classList.contains('ready')", timeout=300000); await pg.wait_for_timeout(2500); await pg.screenshot(path=f'{OUT}1.jpg', type='jpeg', quality=86)
        await pg.evaluate("()=>{window.__log=[];const t0=performance.now();let was='';setInterval(()=>{const c=document.getElementById('curtain'),on=!!(c&&c.style.display==='block'&&!c.classList.contains('off')),g=window.__dmh,s=(on?'screen '+c.querySelector('h1').textContent:'open')+' / '+(g?g.phase+' / '+(g.village&&g.village.on?'town':'room '+(g.descent?g.descent.room:'-')):'');if(s!==was){was=s;__log.push([((performance.now()-t0)/1000).toFixed(1),s]);}},50);}")
        await pg.click('#playbtn'); await pg.wait_for_timeout(4000); await pg.screenshot(path=f'{OUT}2.jpg', type='jpeg', quality=86)
        print('buttons', await pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>(b.id||'')+':'+b.textContent.trim().slice(0,24)).slice(0,30)"), flush=True)
        await pg.evaluate("()=>{const i=document.querySelector('#locker input');if(i){i.value='Tester';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));}}"); await pg.click('#lclose'); await pg.wait_for_timeout(3000)
        print('town', await pg.evaluate("[!!(__dmh.village&&__dmh.village.on),__dmh.phase]"), flush=True); await pg.wait_for_timeout(2000); await pg.screenshot(path=f'{OUT}3.jpg', type='jpeg', quality=86)
        await pg.evaluate("()=>{try{__dmh.onVillage('gate');}catch(e){console.error(e);}}"); await pg.wait_for_timeout(1500); await pg.screenshot(path=f'{OUT}4.jpg', type='jpeg', quality=86)
        for i in range(5):
            if await pg.evaluate("!!document.querySelector('#lbstart')&&document.querySelector('#lbstart').offsetParent!==null"): break
            await pg.evaluate("()=>{const L=[...document.querySelectorAll('#lobby button')].filter(b=>b.offsetParent&&/next|solo|play|choose|loadout|on|go/i.test(b.textContent));if(L.length)L[L.length-1].click();}"); await pg.wait_for_timeout(900)
        print('start button', await pg.evaluate("(()=>{const b=document.querySelector('#lbstart');return b&&[b.textContent.trim().slice(0,30),b.offsetParent!==null];})()"), flush=True); await pg.screenshot(path=f'{OUT}5.jpg', type='jpeg', quality=86)
        await pg.click('#lbstart'); await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}6.jpg', type='jpeg', quality=86); await pg.wait_for_function('window.__loaded', timeout=200000); await pg.wait_for_timeout(2500); await pg.screenshot(path=f'{OUT}7.jpg', type='jpeg', quality=86)
        print(await pg.evaluate("[__log,__loaded,__dmh.phase,__dmh.player.invuln,__dmh.perfLv]"), flush=True); await b.close()
    s.shutdown()
asyncio.run(main())
