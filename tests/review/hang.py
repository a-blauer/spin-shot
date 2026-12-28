# hang.py DIST "KEY,KEY,..." ROUNDS [bot] : in and out of levels, over and over (creatures, shots, the boss, the next level), and if the program ever stops answering for a minute: where it is stuck
import asyncio, sys, re, http.server, threading, functools, os, time
from playwright.async_api import async_playwright
D, KEYS, N = sys.argv[1], sys.argv[2], int(sys.argv[3]); LIM = float(os.environ.get('LIM', '75')); CUR = os.environ.get('CURTAIN', '1') == '1'
src = open('/tmp/w33/late.py').read(); ACT = eval(re.search(r'ACT = (\[.*?\])\nasync def main', src, re.S).group(1))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); cdp = await pg.context.new_cdp_session(pg)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await cdp.send('Debugger.enable'); got = asyncio.Event(); fr = []
        def paused(e): fr.append(e['callFrames']); got.set()
        cdp.on('Debugger.paused', paused)
        async def go(what, coro):
            try: return await asyncio.wait_for(coro, LIM)
            except asyncio.TimeoutError:
                print('STUCK at', what, flush=True)
                for i in range(3):
                    got.clear(); await cdp.send('Debugger.pause')
                    try: await asyncio.wait_for(got.wait(), 20)
                    except asyncio.TimeoutError: print('  no answer to a pause'); break
                    F = fr[-1]; print('  ' + ' < '.join('%s:%d' % (f['functionName'] or '(anon)', f['location']['lineNumber'] + 1) for f in F[:14]), flush=True)
                    for f in F[:3]:
                        sc = next((x for x in f['scopeChain'] if x['type'] == 'local'), None)
                        if sc and sc['object'].get('objectId'):
                            r = await cdp.send('Runtime.getProperties', {'objectId': sc['object']['objectId'], 'ownProperties': True}); print('     ', f['functionName'], {q['name']: q.get('value', {}).get('value', q.get('value', {}).get('description')) for q in r['result'][:24]}, flush=True)
                    await cdp.send('Debugger.resume'); await asyncio.sleep(1)
                raise SystemExit
        ks = await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')
        for r in range(N):
            t = time.time()
            for k in ks:
                await go('enter ' + k, pg.evaluate("""async([key,cur])=>{window.__curtain=cur;window.__loaded=null;window.__dmhHold=false;const g=__dmh,D=g.descent;g.godMode=true;__metaOff();D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);const t=performance.now();while(cur&&!window.__loaded&&performance.now()-t<45000)await new Promise(r=>setTimeout(r,30));if(cur&&!window.__loaded)throw new Error('never loaded '+key);}""", [k, CUR]))
                for nm, js in ACT: await go(k + ' ' + nm, pg.evaluate("async(js)=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;window.__dmhHold=true;await (new (Object.getPrototypeOf(async()=>{}).constructor)('g','D','P','V',js))(g,D,P,V);for(let i=0;i<2;i++)g.render();await new Promise(r=>setTimeout(r,60));}", js))
            print('round %d, %.0f s, fine' % (r, time.time() - t), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
