import asyncio, sys, re, http.server, threading, functools
from playwright.async_api import async_playwright
D=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src=open('/home/claude/dmh-test/menuall.py').read()
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 2073, 'height': 868}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__meta)')
        await pg.evaluate("()=>{const M=__meta.Meta;M.setCreated();for(let k=1;k<=34;k++)M.clearLevel(k);}")
        await pg.evaluate("()=>{const c=window.__gotoVillage||window.__goVillage;if(c)c();}"); await pg.wait_for_timeout(2500)
        await pg.evaluate("__onVillage('records')"); await pg.wait_for_timeout(1200); await pg.evaluate("document.querySelectorAll('#vpanel .hltab')[1].click()"); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{const e=[...document.querySelectorAll('button')].filter(x=>/Continue/.test(x.textContent))[0];if(e)e.click();}"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const e=[...document.querySelectorAll('#vpanel *')].filter(x=>x.children.length===0&&/Level 36 Prize/.test(x.textContent))[0];if(e)e.scrollIntoView({block:'center'});return !!e;}"); await pg.wait_for_timeout(5000)
        await pg.screenshot(path='/tmp/h37/pv/recs.png'); await b.close()
    s.shutdown()
asyncio.run(main())
