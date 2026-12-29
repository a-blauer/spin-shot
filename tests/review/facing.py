# facing.py KEY "MOVE|dist|SECS" ... : no pictures. A chapter boss's moves while the player runs round him: every STEP seconds, how far his body and his face are turned from the player (degrees), and which blow is on. Env DIST, PH, SPD, SEED
import os, sys, asyncio, http.server, threading, functools
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'eyes.py')).read(); KEY = sys.argv[1]; L = sys.argv[2:]; sys.argv = ['eyes.py', KEY, '/dev/null'] + L
exec(src[:src.index('async def main():')])
STEP = float(os.environ.get('STEP', '0.15')); LOOK = SHOT[:SHOT.index('g.render=__rr;const C=g.camera')] + """const b=E.puppet,a=b&&b.actor,V3=V;const y=b?b.yaw3:0,dx=P.pos.x-E.pos.x,dz=P.pos.z-E.pos.z,w=Math.atan2(Math.sin(Math.atan2(dx,dz)-y),Math.cos(Math.atan2(dx,dz)-y));const al=a&&a.alive;return [Math.round(w*57.3),al&&al.miss!==undefined?Math.round(al.miss):null,E.act?E.act.n:'-'];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 200}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate(ENTER, [KEY, '']); ph = int(os.environ.get('PH', '1')); print('js>', await pg.evaluate(GO, [ph]), flush=True)
        for q in L:
            mv, d, T = q.split('|'); await pg.evaluate(ROW, [mv, float(d), ph, SPD]); out = []; t = 0; last = ''
            while t <= float(T) + 1e-6:
                v = await pg.evaluate(LOOK, [t]); out.append(('' if v[2] == last else v[2] + ' ') + f"{v[0]}/{'-' if v[1] is None else v[1]}"); last = v[2]; t += STEP
            print('js>', mv, ' '.join(out), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
