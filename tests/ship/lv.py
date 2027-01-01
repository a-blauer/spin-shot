# the table of levels as the game has it, and that each of KEYS can be entered: lv.py DIST [KEYS|all]
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000); DIST = sys.argv[1]; KEYS = sys.argv[2] if len(sys.argv) > 2 else ''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        async def fresh():
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(280000)
            pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:500], flush=True))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=60000); return pg
        pg = await fresh()
        L = await pg.evaluate('__levels().map(q=>[q.n,q.key,q.name,q.region,q.power,q.boss?(q.foeBoss||"random"):"",q.behemoth||"",q.last?"last":""])')
        for q in L: print(' '.join(str(x) for x in q))
        print('levels', len(L)); ks = [q[1] for q in L] if KEYS == 'all' else [k for k in KEYS.split(',') if k]
        for i, k in enumerate(ks):
            if i and i % 12 == 0: await pg.close(); pg = await fresh()      # (one page for all of them runs out of memory: 38 levels now)
            r = await pg.evaluate("""(k)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;try{D.setLevel(__levels().find(q=>q.key===k).n);D.enter(1);for(let i=0;i<8;i++)__sim(30,{});return [k,D.level.name,'enemies',g.enemies.length,'horde',g.toSpawn,D.rule?D.rule.constructor.name:(D.raid?'fight':'-')].join(' ');}catch(e){return k+' FAIL '+e.message;}}""", k); print(r, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
