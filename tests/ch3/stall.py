# stall.py DIST LV seed0 n [maxT] : the playing bot with a seeded Math.random; says when nothing comes any more and why
import asyncio, sys, json, http.server, threading, functools, time, re
DIST, LV, S0, N = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); MAXT = float(sys.argv[5]) if len(sys.argv) > 5 else 1200
src = open('/tmp/w9/len/time_d.py').read(); SET = re.search(r'SET="""(.*?)"""', src, re.S).group(1); STEP = re.search(r'STEP="""(.*?)"""', src, re.S).group(1); BOT = open('/home/claude/dmh-test/bot/bot.js').read()
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
DIAG = """()=>{const g=__dmh,D=g.descent,P=g.player,R=D.rule,A=D.A();const c=g.cellOf(P.pos.x,P.pos.z);return JSON.stringify({t:Math.round(g.time),phase:g.phase,pos:R.loc(P.pos).map(Math.round),y:Math.round(P.pos.y),alive:g.aliveCount(),list:g.enemies.length,spawned:g.spawned,to:g.toSpawn,k:R.k,left:R.budLeft&&R.budLeft(),lit:!!R.budLit,mk:R.mark&&R.mark()&&R.mark().text,dead:P.dead,downed:P.downed,hp:P.health,free:g.navFree(c[0],c[1]),cell:c,beats:[D.beats&&D.beats.on,D.beats&&D.beats.kind],gate:R.gate&&[R.gate.c,R.gate.t],door:R.door&&[R.door.c,R.door.t],hold:R.holdOpen&&R.holdOpen(),spT:g.spawnT,cap:R.capK,fill:R.fillK,on:g.spawnOn,stop:g.noSpawn});}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for seed in range(S0, S0 + N):
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], (e.stack or '')[:300], flush=True))
            await pg.add_init_script("(()=>{let a=%d;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})()" % (seed * 7919 + 13))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000)
            await pg.evaluate(BOT); a = await pg.evaluate(SET.replace('/*VAR*/', ''), [LV, 900]); t0 = time.time(); r = None; zero = 0; lastk = -1
            while time.time() - t0 < 560:
                r = await pg.evaluate(STEP, 10); d = json.loads(await pg.evaluate(DIAG)); zero = zero + 1 if d['alive'] == 0 and not d['lit'] and d['left'] and d['left'] > 0 else 0
                if zero >= 3: print('seed', seed, 'STALL', json.dumps(d), flush=True); break
                if r['done'] or r.get('phase') == 'GameOver' or r['t'] > MAXT: print('seed', seed, json.dumps(r), flush=True); break
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
