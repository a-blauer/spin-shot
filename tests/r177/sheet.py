# every current gun alone, from ten sides on one sheet, and a list of parts that touch nothing: out/g_<n>.png
import asyncio, sys, json, base64, re
sys.path.insert(0, '/tmp'); import shot_fl2 as H
from playwright.async_api import async_playwright
async def main(only):
    srv = H.serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 800, 'height': 500}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8772/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
        names = await pg.evaluate("__dmh.data.weapons.filter(w=>!w.out).map(w=>w.name)")
        for n in names:
            if only and not any(o.lower() in n.lower() for o in only): continue
            r = await pg.evaluate("(n)=>__gunTurn(n)", n)
            f = re.sub(r'[^a-z0-9]+', '_', n.lower())
            open(f'{H.OUT}/g_{f}.png', 'wb').write(base64.b64decode(r['url'].split(',')[1]))
            print(n, 'meshes', r['meshes'], 'box', r['box'], 'LOOSE', json.dumps(r['loose']) if r['loose'] else '-')
        print(errs[:3]); await b.close()
    srv.shutdown()
asyncio.run(main(sys.argv[1:]))
