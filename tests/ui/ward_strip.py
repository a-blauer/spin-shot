# the wardrobe filmed: a strip of the figure after a piece of clothing is picked.  hands.py OUT PAGE ITEM N
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
OUT, PAGE, ITEM, N = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='/tmp/fldist')); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 960, 'height': 540}); pg.set_default_timeout(200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta && window.__openLobby ? 1 : 0', timeout=90000, polling=500)
        await pg.evaluate("async()=>{document.querySelectorAll('#legendM,#claim').forEach(e=>e.style.display='none');__goVillage();await new Promise(r=>setTimeout(r,7000));document.querySelectorAll('#legendM,#claim').forEach(e=>e.style.display='none');__onVillage('wardrobe');await new Promise(r=>setTimeout(r,1500))}")
        await pg.evaluate("([p])=>{document.querySelector('.wsl[data-page='+p+']').click()}", [PAGE])
        for i in range(N):
            if i == 3: await pg.evaluate("([k])=>{document.querySelectorAll('.wit')[k].click()}", [ITEM])
            await pg.screenshot(path=f'{OUT}{i}.jpg', type='jpeg', quality=85, clip={'x': 0, 'y': 0, 'width': 440, 'height': 540}); await pg.wait_for_timeout(120)
        await b.close()
    s.shutdown()
asyncio.run(main())
