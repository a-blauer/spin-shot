import asyncio, sys, json, base64, os
sys.path.insert(0, '/home/claude/dmh-test')
from playwright.async_api import async_playwright
import shot_fl
# cos/look.py SPEC.json : renders sheets of looks with window.__lookSheet. SPEC: { "out": name, "cols": n, "cw": w, "ch": h,
# "sheets": [{ "name": ..., "list": [{ "label", "look", "yaw", "view" }] }] } -> /home/claude/dmh-test/out/<name>.jpg each
async def main(path):
    spec = json.load(open(path)); shot_fl.serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 900, 'height': 500}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8767/index.html?test')
        await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
        await pg.evaluate("__sim(5);__village.enterVillage();__sim(20);window.__dmhHold=true; window.__locker()"); await pg.wait_for_timeout(600)
        for S in spec['sheets']:
            d = await pg.evaluate("([L, c, w, h]) => window.__lookSheet(L, c, w, h)", [S['list'], S.get('cols', spec.get('cols', 6)), S.get('cw', spec.get('cw', 240)), S.get('ch', spec.get('ch', 300))])
            open(f"/home/claude/dmh-test/out/{S['name']}.jpg", 'wb').write(base64.b64decode(d.split(',')[1])); print('ok', S['name'])
        print('errors', errs[:5]); await b.close()
asyncio.run(main(sys.argv[1]))
