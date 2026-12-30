# how many enemies each level has, alone: horde.py DIST N,N,...
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(600000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player)', timeout=240000)
        for n in sys.argv[2].split(','): print(json.dumps(await pg.evaluate("""async(n)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.render=()=>{};__diffTest&&__diffTest.setDifficulty(0);g.godMode=true;D.setLevel(n);D.enter(1);for(let i=0;i<30;i++)__sim(6,{});const hp={};for(const E of g.enemies){const m=g.data.enemies[E.def]&&(g.data.enemies[E.def].model||g.data.enemies[E.def].name)||E.name||E.ai;hp[m]=Math.round(E.maxHealth);}return [n,D.level.key,D.level.power,'toSpawn',g.toSpawn,'alive cap',g.maxAlive||D.cap||null,hp];}""", int(n)))[:700], flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
