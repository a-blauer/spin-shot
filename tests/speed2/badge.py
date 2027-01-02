# badge.py DIST KEY : (NOTES 616) what the browser does while the badge of a gun's new level is first drawn: a trace of the first seconds, all that takes long on the main thread, one in the other
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY = sys.argv[1], sys.argv[2]
src = open('/tmp/perf/hitch.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.set_default_timeout(900000)
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000)
        await b.start_tracing(page=pg, categories=['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink', 'cc', 'gpu', 'viz', 'skia', 'disabled-by-default-skia', 'v8', 'toplevel', 'mojom', 'ipc', 'disabled-by-default-blink.image_decoding', 'blink.user_timing'])
        await pg.evaluate("()=>{const P=CanvasRenderingContext2D.prototype,o=P.restore;const G=__dmh,Pl=G.player,V=__THREE.Vector3;Pl.god=G.godMode=true;setInterval(()=>{Pl.health=Pl.maxHealth;const L=G.enemies.filter(E=>!E.dead&&!E.isBoss);if(L.length<16)return;for(const E of L.slice(0,12))E.takeHit(1e9,E.pos.clone(),new V(0,1,0),false);},400);window.__bt=[];const H=G.hud,lu=H.levelUp.bind(H);H.levelUp=(q)=>{window.__bt.push([q.name,q.level,String(q.src).slice(0,30),String(q.src).length]);return lu(q);};P.restore=function(){const t=performance.now();o.call(this);const d=performance.now()-t;if(d>15){performance.measure('RESTORE',{start:t,end:t+d});}};}"); await pg.wait_for_timeout(5000); T = json.loads(await b.stop_tracing())['traceEvents']; print(await pg.evaluate('()=>JSON.stringify([__bt,(__dmh.hud.lvQ||[]).map(q=>[q.name,q.t,q.im&&q.im.width])])')); await b.close()
    R = [e for e in T if e['name'] == 'RESTORE']; th = {(e['pid'], e['tid']): e['args'].get('name') for e in T if e.get('ph') == 'M' and e['name'] == 'thread_name'}
    for r in R[:4]:
        if r.get('ph') not in ('b', 'X', 'n'): continue
        e_ = [x for x in R if x.get('ph') == 'e' and x.get('id2') == r.get('id2') and x['ts'] > r['ts']]; t0 = r['ts']; t1 = e_[0]['ts'] if e_ else t0 + r.get('dur', 0); print('restore %.1f ms' % ((t1 - t0) / 1000))
        for e in sorted([e for e in T if e.get('ph') == 'X' and e['ts'] < t1 and e['ts'] + e.get('dur', 0) > t0 and e.get('dur', 0) > 3000], key=lambda e: -e['dur'])[:26]: print('   %-44s %-26s from %6.1f, %6.1f ms %s' % (e['name'][:44], str(th.get((e['pid'], e['tid'])))[:26], (e['ts'] - t0) / 1000, e['dur'] / 1000, json.dumps(e.get('args', {}))[:140]))
    s.shutdown()
asyncio.run(main())
