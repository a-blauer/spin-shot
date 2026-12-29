# lect.py DIST OUT [W H] : the Lectern with a save that has shards; pick, make legendary, change perk
import asyncio, sys, http.server, threading, functools, json
from playwright.async_api import async_playwright
D, OUT = sys.argv[1], sys.argv[2]; W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (1588, 662)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': W, 'height': H}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta && window.__vui', timeout=240000)
        await pg.evaluate("""()=>{const M=__Meta;__metaOff();M.bump('lvCleared',12);M.addShards(7);M.addSpores(9000);window.__rr=__dmh.render.bind(__dmh);__dmh.render=()=>{};}""")
        print(await pg.evaluate("()=>{try{__vui.show('lectern');return 'open'}catch(e){return String(e)}}")); await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT + '_1.png')
        async def click(sel, n=0): 
            e = pg.locator(sel).nth(n); await e.scroll_into_view_if_needed(); await e.click(timeout=8000); await pg.wait_for_timeout(500)
        await click('[data-lp="1"]'); await click('[data-leg]'); await pg.screenshot(path=OUT + '_2.png')
        await click('[data-legyes]'); await pg.wait_for_timeout(900); await pg.screenshot(path=OUT + '_3.png'); await pg.wait_for_timeout(4500)
        await click('[data-lp="2"]'); await pg.screenshot(path=OUT + '_4.png'); await click('[data-legperk]'); await pg.screenshot(path=OUT + '_5.png')
        print(await pg.evaluate("()=>{const M=__Meta;return JSON.stringify([M.shards(),M.legendaries(),M.gunPerk('Copperhead'),M.loadout(),M.ownsGun('Copperhead'),M.hasGun('Copperhead'),M.gunLevel('Legendary Copperhead'),M.masteryLevel()])}"))
        await b.close()
    s.shutdown()
asyncio.run(main())
