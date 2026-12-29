import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, NAME, PK, JS = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
        await pg.evaluate(open('/home/claude/dmh-test/dps2/harness_pk.js').read()); await pg.evaluate('__dpsInit()')
        i = await pg.evaluate("(n)=>__DATA.weapons.findIndex(w=>w.name==='Legendary '+n)", NAME)
        print(json.dumps(await pg.evaluate("([i,pk,js])=>{const g=__dmh,P=g.player;const LOG=[];eval(js);const r=__dpsRun(i,['rate','reload','mag'],'single',400,{lv:10,gl:30,sig:true,pk});return [r,LOG.slice(0,14)];}", [i, PK, JS]))[:1500]); await b.close()
    s.shutdown()
asyncio.run(main())
