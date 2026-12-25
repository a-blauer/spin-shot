# where.py DIST LV seed from every [maxT] : the playing bot (same guns as dmg_run); from a time on says where it stands, what is near it and what the horde does
import asyncio, sys, json, http.server, threading, functools, time, re
DIST, LV, S0, FROM, EV = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]); MAXT = float(sys.argv[6]) if len(sys.argv) > 6 else 1200
src = open('/tmp/w12/dmg_run.py').read(); SET = re.search(r'SET="""(.*?)"""', src, re.S).group(1); STEP = re.search(r'STEP="""(.*?)"""', src, re.S).group(1); BOT = open('/home/claude/dmh-test/bot/bot.js').read()
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
DIAG = """()=>{const g=__dmh,D=g.descent,P=g.player,R=D.rule;const c=g.cellOf(P.pos.x,P.pos.z);const L=g.enemies.filter(E=>!E.dead);const near=L.map(E=>[Math.round(Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z)),(E.data||E.def||E.D||{}).name||E.kind||E.type||(E.d&&E.d.name)||'?',...R.loc(E.pos).map(Math.round),Math.round(E.pos.y-R.fl)]).sort((a,b)=>a[0]-b[0]).slice(0,6);
 return JSON.stringify({t:Math.round(g.time),pos:R.loc(P.pos).map(Math.round),y:Math.round(P.pos.y-R.fl),alive:L.length,spawned:g.spawned,to:g.toSpawn,kills:P.kills,k:R.k,buds:R.buds&&R.buds.map(B=>[B.st,Math.round(B.hp)]),lit:!!R.budLit,mk:R.mark&&R.mark()&&R.mark().text,free:g.navFree(c[0],c[1]),phase:g.phase,boss:!!g.boss,near});}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.add_init_script("(()=>{let a=%d;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})()" % (S0 * 7919 + 13))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000)
        await pg.evaluate(BOT); await pg.evaluate(SET.replace('/*VAR*/', ''), [LV, 900]); t0 = time.time(); nx = FROM
        while time.time() - t0 < 540:
            r = await pg.evaluate(STEP, 5 if nx - 5 <= (r['t'] if 'r' in dir() else 0) else 20)
            if r['t'] >= nx: print(await pg.evaluate(DIAG), flush=True); nx += EV
            if r['done'] or r['t'] > MAXT: print(json.dumps(r), flush=True); break
        await b.close()
    s.shutdown()
asyncio.run(main())
