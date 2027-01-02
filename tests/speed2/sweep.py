# sweep.py DIST KEY : (NOTES 615) does making and dropping a few big empty pieces bring the big sweep on at once? What is swept, how long it takes, and what is left
import asyncio, sys, os, re, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEY = sys.argv[1], sys.argv[2]
src = open('/tmp/perf/hitch.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
TR = {'a canvas of 120 MB': "async()=>{const c=document.createElement('canvas');c.width=6000;c.height=5000;const g=c.getContext('2d',{willReadFrequently:true});g.fillRect(0,0,9,9);g.getImageData(0,0,1,1);c.width=c.height=1;}", 'picture data of 120 MB': "async()=>{let d=new ImageData(6000,5000);d=null;}", 'three sounds of 100 MB': "async()=>{for(let i=0;i<3;i++){let b=new AudioBuffer({length:13e6,numberOfChannels:2,sampleRate:48000});b.getChannelData(0);b=null;}}", 'an offscreen canvas and its picture': "async()=>{for(let i=0;i<2;i++){const c=new OffscreenCanvas(5000,5000),g=c.getContext('2d');g.fillRect(0,0,9,9);const b=c.transferToImageBitmap();b.close();}}"}
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for n, js in TR.items():
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000)
            await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
            await pg.evaluate("""([key])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);M.setLevelPick(n);__beginRun();}""", [KEY]); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(1500)
            await b.start_tracing(page=pg, categories=['v8', 'disabled-by-default-v8.gc', 'devtools.timeline']); await pg.wait_for_timeout(300); t = await pg.evaluate("async()=>{const t=performance.now();window.__t0=t;await (" + js + ")();return performance.now()-t;}"); await pg.wait_for_timeout(2500); T = json.loads(await b.stop_tracing())['traceEvents']
            L = []; t0 = min(e['ts'] for e in T if e.get('ts', 0) > 0 and e.get('ph') == 'X') + 3e5
            for e in T:
                if e['name'] == 'V8.GCTraceGCNVP' and '"mc"' in e['args']['value']: v = json.loads(e['args']['value']); L.append('at %.1f s: %.0f ms (%s), heap %.0f to %.0f MB, all %.0f to %.0f' % ((e['ts'] - t0) / 1e6, v['pause'], v.get('reason'), v['start_object_size'] / 1e6, v['end_object_size'] / 1e6, v['start_global_consumed_size'] / 1e6, v['end_global_consumed_size'] / 1e6))
            print(f'{n}: {t:.0f} ms; big sweeps: {L}', flush=True); await b.close()
    s.shutdown()
asyncio.run(main())
