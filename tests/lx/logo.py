# the title logo alone, on dark and on a mid tone: python3 lx/logo.py out [html]  -> out/<out>.png
import asyncio, sys
sys.path.insert(0, '/tmp'); import shot_fl2 as H
from playwright.async_api import async_playwright
async def main(out):
    srv = H.serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000})
        await pg.goto('http://127.0.0.1:8772/index.html?test'); await pg.wait_for_timeout(2500)
        html = await pg.evaluate("document.querySelector('h1.gwg').outerHTML")
        await pg.evaluate("""(h) => { document.body.innerHTML = '<div style="display:flex;gap:0;width:1400px;height:1000px"><div style="flex:1;background:#2a1a14;display:flex;align-items:center;justify-content:center">' + h.replace('<h1', '<h1 style="width:640px;margin:0"') + '</div><div style="flex:1;background:#7c8a6a;display:flex;align-items:center;justify-content:center">' + h.replace('<h1', '<h1 style="width:640px;margin:0"') + '</div></div>'; }""", html)
        await pg.wait_for_timeout(1200); await pg.screenshot(path=f'{H.OUT}/{out}.png'); await b.close()
    srv.shutdown()
asyncio.run(main(sys.argv[1]))
