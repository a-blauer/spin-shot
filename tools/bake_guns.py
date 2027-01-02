# (NOTES 553) bake_guns.py DIST : the little pictures of all the guns for the menus and the cards of what is found, as one file: public/ui/guns.json (name: data URL). Run it again whenever a gun is new or
# looks different (DIST: a build to take them from, opened with ?test). A gun with a skin of the player's choosing is still drawn in the game
import asyncio, base64, io, json, os, sys, http.server, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = sys.argv[1];
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 900, 'height': 500}); pg.set_default_timeout(900000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__modelThumb)', timeout=300000); await pg.evaluate('()=>{window.__dmhHold=true;__dmh.render=()=>{};window.__thumbFresh=true;}')
        L = await pg.evaluate("()=>{const W=__dmh.data.weapons,out=new Set(W.filter(w=>w.out).map(w=>w.name));return W.filter(w=>!w.cash&&!w.out&&!out.has(w.name.replace(/^Legendary /,''))).map(w=>w.name)}"); got = []
        for n in L + [q + '|gold' for q in L if not q.startswith('Legendary ')]:      # (NOTES 615: gilded too; a gun turns to gold at level 30, in the middle of a fight)
            d = await pg.evaluate("([n,k])=>__modelThumb('gun',n,k||'')", (n.split('|') + [''])[:2])
            if not d.startswith('data:'): print('no picture of', n); continue
            got.append((n, Image.open(io.BytesIO(base64.b64decode(d.split(',', 1)[1]))).convert('RGBA')))
        J = {}
        for n, im in got: f = io.BytesIO(); im.save(f, 'WEBP', quality=88, method=6); J[n] = 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
        json.dump(J, open(f'{ROOT}/public/ui/guns.json', 'w'), separators=(',', ':')); print(len(J), 'guns', got[0][1].size, os.path.getsize(f'{ROOT}/public/ui/guns.json') // 1024, 'KB')
    s.shutdown()
asyncio.run(main())
