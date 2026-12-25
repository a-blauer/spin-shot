# every ability in every form, with every addition, at no ranks and at all of them: does anything throw?  smoke.py DIST
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(600000); bad = []
        pg.on('pageerror', lambda e: bad.append(str(e)[:300])); pg.on('console', lambda m: bad.append(m.text[:300]) if m.type == 'error' and 'ERR_' not in m.text and '403' not in m.text and 'sprite' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=180000)
        await pg.evaluate("async()=>{__Meta.setLevelPick(1);__beginRun();for(let i=0;i<100;i++){await new Promise(r=>setTimeout(r,200));if(__dmh.descent&&__dmh.descent.level&&__dmh.player.pos)break;}}"); await pg.wait_for_timeout(3000)
        await pg.evaluate(open('' + __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'abil.js') + '').read()); print(await pg.evaluate('__abInit()'), flush=True); await pg.evaluate("()=>{__Meta.varOwned=()=>true}")
        V = await pg.evaluate("()=>{const o={};for(const c in window.__VARS)o[c]=window.__VARS[c].map(s=>[s.key,s.spell,s.vars.map(v=>v.id)]);return o}"); n = 0
        for c in V:
            for key, sp, forms in V[c]:
                on = {'quickhands': 'reload', 'cluster': 'grenade', 'owl': 'timer'}.get(sp, '')
                for f in [''] + forms:
                    for rk in (0, 9):
                        k0 = len(bad); r = await pg.evaluate('([c,k,f,r,o])=>{try{return __abRun(c,k,f,r,o)}catch(e){return "THROW "+e.message+" "+(e.stack||"").split(String.fromCharCode(10))[1]}}', [c, key, f, rk, {'T': 14 if key in '34' else 7, 'low': 1, 'fire': 1, 'seed': 3, 'on': on, 'keep': 'owl' if sp == 'owl' else ''}]); n += 1
                        if isinstance(r, str) or len(bad) > k0 or r['dmg'] != r['dmg']: print(c, key, f, rk, r, bad[k0:k0 + 2], flush=True)
        print('runs', n, 'errors', len(bad)); await b.close()
    s.shutdown()
asyncio.run(main())
