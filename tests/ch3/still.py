# where.py DIST LV seed from every [maxT] : the playing bot (same guns as dmg_run); from a time on says where it stands, what is near it and what the horde does
import asyncio, sys, json, http.server, threading, functools, time, re
DIST, LV, S0, FROM, EV = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]); MAXT = float(sys.argv[6]) if len(sys.argv) > 6 else 1200
src = open('/tmp/w12/dmg_run.py').read(); SET = re.search(r'SET="""(.*?)"""', src, re.S).group(1); STEP = re.search(r'STEP="""(.*?)"""', src, re.S).group(1); BOT = open('/home/claude/dmh-test/bot/bot.js').read()
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
DIAG = """()=>{const g=__dmh,D=g.descent,P=g.player,R=D.rule;const c=g.cellOf(P.pos.x,P.pos.z);const L=g.enemies.filter(E=>!E.dead);const near=L.map(E=>[Math.round(Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z)),(E.data||E.def||E.D||{}).name||E.kind||E.type||(E.d&&E.d.name)||'?',...R.loc(E.pos).map(Math.round),Math.round(E.pos.y-R.fl)]).sort((a,b)=>a[0]-b[0]).slice(0,6);
 return JSON.stringify({t:Math.round(g.time),pos:R.loc(P.pos).map(Math.round),y:Math.round(P.pos.y-R.fl),alive:L.length,spawned:g.spawned,to:g.toSpawn,kills:P.kills,k:R.k,buds:R.buds&&R.buds.map(B=>[B.st,Math.round(B.hp)]),lit:!!R.budLit,mk:R.mark&&R.mark()&&R.mark().text,free:g.navFree(c[0],c[1]),phase:g.phase,boss:!!g.boss,near,bot:(()=>{const B=__bot,V=__THREE.Vector3;const rays=[];for(const h of [20,60,110,150]){const q=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;const t=g.phys.raycast(new V(P.pos.x,R.abs(0,0,h).y,P.pos.z),new V(Math.cos(a),0,Math.sin(a)),200,true);q.push(t?Math.round(t.dist===undefined?t.distance:t.dist):'-');}rays.push(h+':'+q.join(','));}return {mk:B.mk&&R.loc({x:B.mk.x,y:0,z:B.mk.z}).map(Math.round),uS:B.uS,uA:B.uA,vel:[P.vel.x,P.vel.y,P.vel.z].map(Math.round),cell:g.navCell,rays,doors:(g.phys.doors||[]).filter(d=>d.enabled!==false&&d.box&&d.box.min.x<P.pos.x+300&&d.box.max.x>P.pos.x-300&&d.box.min.z<P.pos.z+300&&d.box.max.z>P.pos.z-300).map(d=>[...R.loc({x:d.box.min.x,z:d.box.min.z}),...R.loc({x:d.box.max.x,z:d.box.max.z}),d.box.min.y-R.abs(0,0,0).y,d.box.max.y-R.abs(0,0,0).y].map(Math.round))};})()});}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for seed in range(S0, S0 + int(sys.argv[7] if len(sys.argv) > 7 else 1)):
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
            await pg.add_init_script("(()=>{let a=%d;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})()" % (seed * 7919 + 13))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000)
            await pg.evaluate(BOT); await pg.evaluate(SET.replace('/*VAR*/', ''), [LV, 900]); t0 = time.time(); last = None; same = 0; said = 0
            while time.time() - t0 < float(sys.argv[8] if len(sys.argv) > 8 else 540):
                r = await pg.evaluate(STEP, 5); q = await pg.evaluate("()=>{const p=__dmh.player.pos;return [p.x,p.z];}")
                if last and abs(q[0] - last[0]) + abs(q[1] - last[1]) < 160: same += 1
                else: same = 0; last = q
                if same >= 5: print('seed', seed, 'STILL', await pg.evaluate(DIAG), flush=True); said += 1; same = 0
                if said >= 2: break
                if r['done'] or r['t'] > MAXT: print('seed', seed, json.dumps(r), flush=True); break
            else: print('seed', seed, 'time up', json.dumps(r), flush=True)
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
