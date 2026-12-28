# alloc.py DIST KEY SECS [TOP] : what throws the most memory away while the bot plays (each full sweep of it holds the game up for a moment): MB a second of play, by function and by who called it; DRAW=1 with the pictures drawn too
import asyncio, sys, os, collections, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); TOP = int(sys.argv[4]) if len(sys.argv) > 4 else 30; BOT = open('/home/claude/dmh-test/bot/bot.js').read(); DRAW = os.environ.get('DRAW', '1') == '1'; PRE = float(os.environ.get('PRE', '12'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
RUN = """async([secs,draw])=>{const g=__dmh,D=g.descent,P=g.player,B=window.__bot;const N=Math.round(secs*60);window.__rn=window.__rn||g.render.bind(g);g.render=()=>{};let n=0,e=0;for(let i=0;i<N&&!D.cleared;i++){__sim(1,B.input);P.health=P.maxHealth;n++;e+=g.enemies.length;if(draw)window.__rn();if(i%120===119)await new Promise(r=>setTimeout(r,0));}return [n/60,Math.round(e/n)];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1800000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); cdp = await pg.context.new_cdp_session(pg)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(BOT)
        for k in KEY.split(','):
            await pg.evaluate("(key)=>{const g=__dmh,D=g.descent;window.__dmhHold=true;__metaOff();g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__bot.reset();g.tip=()=>{};}", k); await pg.evaluate(RUN, [PRE, False])
            await cdp.send('HeapProfiler.enable'); await cdp.send('HeapProfiler.startSampling', {'samplingInterval': 16384, 'includeObjectsCollectedByMajorGC': True, 'includeObjectsCollectedByMinorGC': True})
            sec, foes = await pg.evaluate(RUN, [SECS, DRAW]); P = (await cdp.send('HeapProfiler.stopSampling'))['profile']; own, who = collections.Counter(), collections.defaultdict(collections.Counter)
            def go(n, st):
                f = '%s:%d' % (n['callFrame']['functionName'] or '(anon)', n['callFrame']['lineNumber'] + 1); z = n.get('selfSize', 0)
                if z: own[f] += z; who[f]['<'.join(st[:4])] += z
                for c in n.get('children', []): go(c, [f] + st)
            sys.setrecursionlimit(100000); go(P['head'], []); T = sum(own.values()); print('%s: %.1f MB a second (%.0f s, %d creatures)' % (k, T / 1e6 / sec, sec, foes), flush=True)
            for f, v in own.most_common(TOP): print('  %5.2f %s  <- %s' % (v / 1e6 / sec, f, '; '.join('%.2f %s' % (z / 1e6 / sec, w) for w, z in who[f].most_common(3))[:300]))
        await b.close()
    s.shutdown()
asyncio.run(main())
