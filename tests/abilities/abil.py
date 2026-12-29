# (NOTES 480) every ability at no ranks and at all of them, and in the version before: what one use deals to a crowd, by its recharge.  abil.py DIST OUT.json [cls,cls] [forms]
import asyncio, sys, json, http.server, threading, functools, os
from playwright.async_api import async_playwright
DIST, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] else None; H = os.path.dirname(os.path.abspath(__file__))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
A = {   # key: options (T seconds watched; fire: the trigger is held, and what the gun does by itself is taken off)
 'gunner': {'q': dict(T=2), '1': dict(T=6, fire=1), '2': dict(T=28, low=1), '3': dict(T=14, fire=1), '4': dict(T=19, fire=1)},
 'mage': {'q': dict(T=2), '1': dict(T=6), '2': dict(T=6, near=112), '3': dict(T=9, low=1), '4': dict(T=10)},
 'gunslinger': {'q': dict(T=2), '1': dict(T=3), '2': dict(T=11, fire=1), '3': dict(T=6, fire=1, on='reload'), '4': dict(T=5, far=1)},
 'brawler': {'f': dict(T=3, free=1), '1': dict(T=3), '2': dict(T=5), '3': dict(T=3), '4': dict(T=11, fire=1, near=130)},
 'engineer': {'f': dict(T=14), '1': dict(T=11), '2': dict(T=8), '3': dict(T=12, hurt=1), '4': dict(T=7, low=1)},
 'sniper': {'f': dict(T=2), '2': dict(T=6, low=1), '3': dict(T=24, on='timer', keep='owl'), '4': dict(T=12)},
 'bomber': {'f': dict(T=5, low=1), '1': dict(T=10, low=1), '2': dict(T=6, on='grenade', low=1), '3': dict(T=6, low=1), '4': dict(T=7)}}
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start(); R = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=180000)
        await pg.evaluate("async()=>{__Meta.setLevelPick(%d);__beginRun();for(let i=0;i<100;i++){await new Promise(r=>setTimeout(r,200));if(__dmh.descent&&__dmh.descent.level&&__dmh.player.pos)break;}}" % int(os.environ.get('LEVEL','1'))); await pg.wait_for_timeout(3000)
        await pg.evaluate(open(os.path.join(H, 'abil.js')).read()); print(await pg.evaluate('__abInit()'), flush=True)
        up = await pg.evaluate("!!__Meta.raiseUp")
        for c in A:
            if ONLY and c not in ONLY: continue
            for k, o in A[c].items():
                if os.environ.get('KEYS') and k not in os.environ['KEYS'].split(','): continue
                row = {}
                for tag, rank in ([('r0', 0), ('r4', 9)] if up else [('was', 0)]):
                    dm, cd, he = 0, 0, 0
                    for seed in (11, 22, 33):
                        q = {**o, 'seed': seed}; r = await pg.evaluate('([c,k,r,o,f])=>__abRun(c,k,f,r,o)', [c, k, rank, q, os.environ.get('FORM', '')]); d = r['dmg']; cd = r['cd']; he += r.get('heal', 0) / 3
                        if o.get('fire') and o.get('on') != 'reload': z = await pg.evaluate('([c,k,r,o])=>__abRun(c,k,"",r,o)', [c, k, rank, {**q, 'cast': False}]); d -= z['dmg']
                        dm += d / 3
                    row[tag] = [round(dm), cd] + ([round(he, 1)] if o.get('hurt') else [])
                R[c + ':' + k] = row; print(c, k, row, flush=True)
        await b.close()
    s.shutdown(); json.dump(R, open(OUT, 'w'))
asyncio.run(main())
