# (NOTES 589) the classes against each other in a late level.  bench.py DIST OUT.jsonl LEVEL SECS SEEDS cls,cls  [env VAR=js run before the start, HEADS=0.5, GUNS=a,b,c, MODS=…]
import asyncio, sys, json, http.server, threading, functools, os, time
from playwright.async_api import async_playwright
DIST, OUT, N, SECS, SEEDS = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]); CL = sys.argv[6].split(',') if len(sys.argv) > 6 else ['gunner', 'mage', 'gunslinger', 'brawler', 'engineer', 'sniper', 'bomber']
H = os.path.dirname(os.path.abspath(__file__)); BOT = open('/home/claude/dmh-test/bot/bot.js').read(); GUNS = os.environ.get('GUNS', 'Copperhead,Lawman,Quarter Horse').split(','); MODS = os.environ.get('MODS', 'rate,reload,mag,crit,critx').split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
        for c in CL:
            for seed in range(1, SEEDS + 1):
                t0 = time.time(); pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(600000); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:160]))
                await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__Meta)')
                await pg.evaluate(BOT); await pg.evaluate(open(os.path.join(H, 'bench.js')).read()); a = await pg.evaluate('(a)=>__cbInit(a)', [c, N, GUNS, MODS, False])
                for _ in range(300):
                    await pg.wait_for_timeout(200)
                    if await pg.evaluate('__cbReady()'): break
                if os.environ.get('VAR'): await pg.evaluate(os.environ['VAR'])
                k = await pg.evaluate('([c,s])=>__cbSet(c,s)', [c, seed]); await pg.evaluate("()=>{for(let i=0;i<20;i++)__sim(6,{});}")
                r = None
                for _ in range(max(1, SECS // 20)): r = await pg.evaluate('([s,h])=>__cbRun(s,h)', [20, float(os.environ.get('HEADS', '0.5'))])
                row = {'cls': c, 'seed': seed, 'n': N, **r, 'kit': k, 'err': er[:3], 'took': round(time.time() - t0)}; print(json.dumps(row), flush=True); open(OUT, 'a').write(json.dumps(row) + '\n'); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
