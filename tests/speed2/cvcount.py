# cvcount.py DIST KEY : (NOTES 615) how often a picture of the display calls each thing of the canvas, and who calls save()
import asyncio, sys, os, re, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEY = sys.argv[1], sys.argv[2]
src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); IN = re.search(r"print\('in', await pg\.evaluate\(\"\"\"(.*?)\"\"\"", src, re.S).group(1)
HOOK = r"""(()=>{const P=CanvasRenderingContext2D.prototype,C=window.__cc={},W=window.__cw={};window.__ccOn=false;for(const n of Object.getOwnPropertyNames(P)){const d=Object.getOwnPropertyDescriptor(P,n);if(d&&typeof d.value==='function'){const o=d.value;P[n]=function(...a){if(window.__ccOn){C[n]=(C[n]||0)+1;if(/^(save|create.*Gradient|measureText|clip)$/.test(n)){const s=n+': '+new Error().stack.split('\n').slice(2,5).map(x=>(x.trim().match(/at ([^ ]+)/)||[])[1]).join('<');W[s]=(W[s]||0)+1;}}return o.apply(this,a);};}else if(d&&d.set){const st=d.set;Object.defineProperty(P,n,{...d,set(v){if(window.__ccOn)C['='+n]=(C['='+n]||0)+1;return st.call(this,v);}});}}})()"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.add_init_script(STUB); await pg.add_init_script(HOOK); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(2000); await pg.evaluate(open('/tmp/perf/bot_way.js').read()); await pg.evaluate(IN, [12, 400, 480.0, 12.0]); await pg.wait_for_timeout(8000)
        R = await pg.evaluate("()=>new Promise(r=>{const h=__dmh.hud,d=h.draw.bind(h);let n=0;h.draw=(...a)=>{n++;return d(...a);};window.__ccOn=true;setTimeout(()=>{window.__ccOn=false;r({n,c:__cc,w:__cw});},8000);})")
        print('pictures', R['n']); print('  '.join('%s %.1f' % (k, v / R['n']) for k, v in sorted(R['c'].items(), key=lambda q: -q[1])[:40])); [print('   %.2f %s' % (v / R['n'], k[:170])) for k, v in sorted(R['w'].items(), key=lambda q: -q[1])[:30]]
        await b.close()
    s.shutdown()
asyncio.run(main())
