# (NOTES 551) what an ability costs a step: castcost.py DIST CLASS KEY SECONDS -> average, 95th and worst milliseconds of a step while it runs, and how many things are in the air
import asyncio, sys, http.server, threading, functools, os
from playwright.async_api import async_playwright
DIST, CLS, KEY, SECS = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
sys.path.insert(0, '/tmp/w33'); src = open('/tmp/w33/ab.py').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
import re
PREP = re.search(r'PREP = """(.*?)"""', open('/tmp/w33/fire.py').read(), re.S).group(1)
HELP = re.search(r'HELP = """(.*?)"""', src, re.S).group(1).replace('%%', '%').replace('%s', '-0.02')
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=180000)
        await pg.evaluate(PREP); await pg.evaluate(HELP)
        r = await pg.evaluate("""([cls,key,secs])=>{const g=__dmh,P=g.player;CL(cls);GUNS('Copperhead');SP(key);FOES(14,620,190,1e7);const run=(n)=>{const T=[];let mx=0;for(let i=0;i<n;i++){const a=performance.now();__sim(1);T.push(performance.now()-a);mx=Math.max(mx,(g.fx.list||[]).length+(g.fx.parts||[]).length);}T.sort((a,b)=>a-b);return {avg:+(T.reduce((a,b)=>a+b,0)/T.length).toFixed(2),p95:+T[Math.floor(T.length*0.95)].toFixed(2),max:+T[T.length-1].toFixed(1),fx:mx};};run(120);const rest=run(120);CAST(key);const a=run(Math.round(secs*60));return {rest,cast:a};}""", [CLS, KEY, SECS]); print(DIST, r, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
