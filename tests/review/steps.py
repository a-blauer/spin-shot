# steps.py DIST KEY,KEY|all SECS [TOP] : (DRAW=1: the time a picture takes the program is measured too, with the card's own work left out; it says 'picture'; the level begins behind its loading screen, as for a player, unless CURTAIN=0; BOSS=1: the level's boss comes after two seconds) the bot plays each level for SECS of the game's own time (nothing is drawn); how long a step of the game takes: the middle one, the slowest in a hundred, the slowest ten and when they were, and what the program was doing in the slow ones (over SLOW ms)
import asyncio, sys, os, json, bisect, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); TOP = int(sys.argv[4]) if len(sys.argv) > 4 else 14; DRAW = os.environ.get('DRAW', '0') == '1'; SLOW = float(os.environ.get('SLOW', '45')); BOT = open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
RUN = """async([key,secs])=>{const g=__dmh,D=g.descent,P=g.player,B=window.__bot;window.__dmhHold=true;__metaOff();g.godMode=true;const draw=%s;if(draw&&!window.__stub){window.__stub=1;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements'])WebGL2RenderingContext.prototype[n]=function(){};}window.__rn=g.render!==window.__no?g.render.bind(g):window.__rn;window.__no=window.__no||(()=>{});g.render=window.__no;const tE=performance.now();const cu=draw&&%s;if(cu){window.__curtain=true;window.__loaded=null;}D.setLevel(__levels().find(q=>q.key===key).n);if(cu)g.render=window.__rn;D.enter(1);if(cu){const t=performance.now();while(!window.__loaded&&performance.now()-t<120000)await new Promise(r=>setTimeout(r,15));window.__curtain=false;g.render=window.__no;}const enter=performance.now()-tE;B.reset();g.tip=()=>{};
 function __calib__(){const t=performance.now();let x=0;while(performance.now()-t<120)x+=Math.sqrt(x+1);return x;}if(%s&&!D.isRaid()){const q=D.A().bossAt||[0,0],T=D.A().terrain;const hh=(x,y)=>{const h=g.phys.raycastDown(new __THREE.Vector3(D.A().c[0]+x,(T?T.h(x,y):0)+600,D.A().c[1]+y),1500,true);return h?h.point.y:0;};window.__boss=()=>{for(const E of g.enemies)E.dead=E.remove=true;P.pos.set(D.A().c[0]+q[0],hh(q[0],q[1]-900)+90,D.A().c[1]+q[1]-900);D.spawnBoss();};}else window.__boss=null;const c0=performance.now();__calib__();const T=[];const N=Math.round(secs*60);let last='';const ev=[];
 for(let i=0;i<N&&!D.cleared&&!g.victory;i++){if(i===120&&window.__boss)window.__boss();const t0=performance.now();__sim(1,B.input);const q=performance.now()-t0;T.push([t0,q]);P.health=P.maxHealth;if(q>%f)ev.push([+(i/60).toFixed(1),Math.round(q),g.phase,g.killed+'/'+g.toSpawn,g.enemies.length,[P.pos.x-D.A().c[0],P.pos.z-D.A().c[1],P.pos.y].map(Math.round).join(',')]);if(draw){const t1=performance.now();window.__rn();const d=performance.now()-t1;T.push([t1,d]);if(d>%f)ev.push([+(i/60).toFixed(1),Math.round(d),'picture',g.killed+'/'+g.toSpawn,g.enemies.length,[P.pos.x-D.A().c[0],P.pos.z-D.A().c[1],P.pos.y].map(Math.round).join(',')]);}if(i%%240===239)await new Promise(r=>setTimeout(r,0));}
 return {enter,c0,T,ev,done:D.cleared,killed:g.killed,of:g.toSpawn};}""" % ('true' if DRAW else 'false', 'false' if os.environ.get('CURTAIN') == '0' else 'true', 'true' if os.environ.get('BOSS') == '1' else 'false', SLOW, SLOW)
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(1800000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); cdp = await pg.context.new_cdp_session(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 1000})
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(BOT)
        ks = await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')
        off = None
        for k in ks:
            await cdp.send('Profiler.start')
            try: r = await pg.evaluate(RUN, [k, SECS])
            except Exception as e: print(k, 'FAIL', str(e)[:200], flush=True); await cdp.send('Profiler.stop'); continue
            P = (await cdp.send('Profiler.stop'))['profile']; T = r['T']; q = sorted(t[1] for t in T); n = len(q) // (2 if DRAW else 1)
            print('%s: enter %.0f ms, %d s played, %s/%s killed%s; a step %.1f ms, 1 in 100 over %.0f, slowest %s' % (k, r['enter'], n / 60, r['killed'], r['of'], ', done' if r['done'] else '', q[len(q) // 2], q[int(len(q) * 0.99)], [round(x) for x in q[-6:]]), flush=True)
            for e in sorted(r['ev'], key=lambda e: -e[1])[:int(os.environ.get('SHOW', '6'))]: print('    at %ss: %d ms, %s, %s, %d creatures, you at %s' % tuple(e), flush=True)
            # the profile's clock against the page's: the busy moment at the start
            nodes = {m['id']: m for m in P['nodes']}; par = {c: m['id'] for m in P['nodes'] for c in m.get('children', [])}; t = P['startTime']; S = []
            for i, sid in enumerate(P['samples']): t += P['timeDeltas'][i]; S.append((t, sid))
            cal = [t for t, sid in S if nodes[sid]['callFrame']['functionName'] == '__calib__']
            if cal: off = cal[0] - r['c0'] * 1000   # (both clocks run evenly: what was found once holds for the levels after)
            if off is None: continue
            W = [((a * 1000 + off), (a + d) * 1000 + off) for a, d in T if d > SLOW]; ts = [x[0] for x in S]; own, tot = collections.Counter(), collections.Counter(); all_ = 0
            name = lambda m: '%s:%d' % (m['callFrame']['functionName'] or '(anon)', m['callFrame']['lineNumber'] + 1)
            for a, c in W:
                for i in range(bisect.bisect_left(ts, a), bisect.bisect_left(ts, c)):
                    dt = P['timeDeltas'][i + 1] if i + 1 < len(P['timeDeltas']) else 1000; sid = S[i][1]; all_ += dt; own[name(nodes[sid])] += dt; seen = set(); j = sid
                    while j is not None:
                        nm = name(nodes[j])
                        if nm not in seen: seen.add(nm); tot[nm] += dt
                        j = par.get(j)
            if all_: print('    in %d slow steps (%.0f ms):' % (len(W), all_ / 1000)); print('      own  ', ', '.join('%s %.0f' % (a, v / 1000) for a, v in own.most_common(TOP))); print('      whole', ', '.join('%s %.0f' % (a, v / 1000) for a, v in tot.most_common(TOP * 3) if v < all_ * 0.985), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
