# nodes.py DIST KEY SECS : (NOTES 616) who makes sound pieces while you play, how many a second, by kind and by the function that asks. Each has to be thrown away again: 0.25 ms of a big sweep for every second since the last one, here
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); IN = re.search(r"print\('in', await pg\.evaluate\(\"\"\"(.*?)\"\"\"", src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.add_init_script(STUB); await pg.add_init_script("""(()=>{const P=BaseAudioContext.prototype,A=AudioContext.prototype;window.__nd=new Map();for(const k of ['createGain','createBufferSource','createBiquadFilter','createOscillator','createStereoPanner','createPanner','createDelay','createWaveShaper','createConstantSource','createDynamicsCompressor','createConvolver','createPeriodicWave','createBuffer']){const H=k in P?P:A,o=H[k];if(!o)continue;H[k]=function(...a){if(window.__rec){const s=k.slice(6)+' '+new Error().stack.split('\\n').slice(2,7).map(x=>(x.trim().match(/at (?:new )?([^ ]+)/)||[])[1]).join('<');window.__nd.set(s,(window.__nd.get(s)||0)+1);}return o.apply(this,a);};}})()""")
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.mouse.click(300, 200); await pg.evaluate(open('/tmp/perf/bot_way.js').read()); await pg.evaluate(IN, [12, 400, 480.0, float(os.environ.get('DMX', '12'))]); await pg.wait_for_timeout(5000)
        await pg.evaluate('()=>{window.__rec=true;}'); await pg.wait_for_timeout(int(SECS * 1000)); R = await pg.evaluate("()=>{window.__rec=false;return [[...window.__nd.entries()].sort((a,b)=>b[1]-a[1]),__dmh.hordeK|0,__dmh.audio.ctx&&__dmh.audio.ctx.state];}")
        tot = sum(n for _, n in R[0]); print('sound', R[2], 'killed', R[1], 'pieces a second %.0f' % (tot / SECS)); K = collections.Counter()
        for k, n in R[0]: K[k.split(' ')[0]] += n
        print({k: round(n / SECS, 1) for k, n in K.most_common()})
        for k, n in R[0][:40]: print('  %6.1f a second  %s' % (n / SECS, k[:170]))
        await b.close()
    s.shutdown()
asyncio.run(main())
