# mastmenu.py DIST OUT: the wardrobe's hats and backs, and the mastery page of the Hall of Records, for somebody of mastery level 12
import asyncio, sys, re, http.server, threading, functools
from playwright.async_api import async_playwright
D, OUT = sys.argv[1:3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/home/claude/dmh-test/menus.py').read(); SAVE = re.search(r"SAVE='''(.*?)'''", src, re.S).group(1).replace('LVN', '25')
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']); pg = await b.new_page(viewport={'width': 1588, 'height': 662}); pg.set_default_timeout(240000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        ok = '!!(window.__dmh && window.__dmh.player && window.__levels)'; await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function(ok); await pg.evaluate('()=>{' + SAVE + '}'); await pg.reload(); await pg.wait_for_function(ok)
        print(await pg.evaluate("()=>{const M=__meta.Meta;M.setUnlockAll(false);for(let k=1;k<30;k++)M.clearLevel(k);let n=0;for(const g of M.gunNames?M.gunNames():['Copperhead','Saloon Six','Quarter Horse','Homesteader','Rustler','Iron Mule','Thresher','Sawbuck','Sidewinders','Intervention','Old Faithful','Gusher']){if(n<12){M.addGunKill(g,4e6);n++;}}document.getElementById('title').style.display='none';return M.masteryLevel();}"))
        async def shot(n): await pg.wait_for_timeout(2500); await pg.screenshot(path=f'{OUT}_{n}.png')
        await pg.evaluate("()=>{window.__onVillage('wardrobe');}"); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{for(let i=0;i<5;i++)for(const b of document.querySelectorAll('button'))if(/^(Continue|Next|Close)$/.test(b.textContent.trim())&&b.offsetParent)b.click();}"); print(await pg.evaluate("()=>[...document.querySelectorAll('[data-page]')].map(e=>e.dataset.page).join(',')"))
        for pn in ('hat', 'back'): await pg.evaluate("(k)=>{const e=document.querySelector('[data-page=\"'+k+'\"]');e&&e.click();}", pn); await pg.wait_for_timeout(800); await pg.evaluate("(k)=>{const I=[...document.querySelectorAll('#locker button, #locker [data-id]')].find(e=>/Mountain Railway|Phoenix Wings|Pocket Storm|Pet Kraken/.test(e.textContent)&&e.offsetParent);if(I)I.scrollIntoView({block:'center'}),I.click();}", pn); await shot(pn)
        await pg.evaluate("()=>{document.querySelectorAll('.vclose,#lclose').forEach(e=>e.click());window.__onVillage('records');}"); await pg.wait_for_timeout(2000); await pg.evaluate("()=>{for(let i=0;i<5;i++)for(const b of document.querySelectorAll('button'))if(/^(Continue|Next|Close)$/.test(b.textContent.trim())&&b.offsetParent)b.click();}"); await pg.wait_for_timeout(600); print(await pg.evaluate("()=>{const L=[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim());const m=[...document.querySelectorAll('button')].find(e=>e.offsetParent&&/^Mastery/.test(e.textContent.trim()));if(m)m.click();return L.slice(0,14).join(' | ');}")); await shot('mastery'); await b.close()
    s.shutdown()
asyncio.run(main())
