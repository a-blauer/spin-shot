# what the working out of notes and thumps costs the picture, and when
import asyncio, sys, os, re, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); IN = re.search(r"print\('in', await pg\.evaluate\(\"\"\"(.*?)\"\"\"", src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.mouse.click(300, 200)
        await pg.evaluate("()=>{const A=__dmh.audio;window.__bk=[];const o=A.baked.bind(A);A.baked=(k,s,f)=>{const had=A.bakes&&A.bakes.get(k)!==undefined,t=performance.now(),r=o(k,s,f);if(!had)window.__bk.push([k,+(performance.now()-t).toFixed(2),Math.round(t)]);return r;};const po=A.vo;window.__pm=[0,0,0];const P=MessagePort.prototype,pm=P.postMessage;P.postMessage=function(...a){const t=performance.now();const r=pm.apply(this,a);const d=performance.now()-t;__pm[0]++;__pm[1]+=d;__pm[2]=Math.max(__pm[2],d);return r;};}")
        await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.evaluate("()=>{window.__in=performance.now();}"); await pg.evaluate(open('/tmp/perf/bot_way.js').read()); await pg.evaluate(IN, [12, 400, 480.0, float(os.environ.get('DMX', '12'))]); await pg.evaluate('()=>{__pm[0]=__pm[1]=__pm[2]=0;}'); await pg.wait_for_timeout(int(SECS * 1000))
        R = await pg.evaluate("()=>({bk:__bk.map(q=>[q[0],q[1],Math.round(q[2]-__in)]),pm:__pm,vo:!!__dmh.audio.vo})"); print('one player', R['vo'], 'worked out', len(R['bk']), 'together %.1f ms, longest %.1f' % (sum(q[1] for q in R['bk']), max([q[1] for q in R['bk']] or [0]))); print(R['bk'][:60]); print('messages a second %.0f, %.1f us each, longest %.2f ms' % (R['pm'][0] / SECS, 1000 * R['pm'][1] / max(1, R['pm'][0]), R['pm'][2])); await b.close()
    s.shutdown()
asyncio.run(main())
