# extt.py DIST KEY SECS : (NOTES 615) when does what lies outside the heap grow, and what happened just then (parts of the level, sounds read, songs); the bot plays in the game's own loop
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3])
src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); IN = re.search(r"print\('in', await pg\.evaluate\(\"\"\"(.*?)\"\"\"", src, re.S).group(1)
HOOK = r"""(()=>{const A=window.BaseAudioContext||window.AudioContext,d=A.prototype.decodeAudioData;A.prototype.decodeAudioData=function(...a){const p=d.apply(this,a);if(p&&p.then)p.then(b=>performance.mark('sound '+Math.round(b.length*b.numberOfChannels*4/1024)+' KB'));return p;};const c=A.prototype.createBuffer;A.prototype.createBuffer=function(ch,l,...r){if(ch*l>20000)performance.mark('buffer '+Math.round(ch*l*4/1024)+' KB');return c.call(this,ch,l,...r);};
 const ib=window.createImageBitmap;window.createImageBitmap=function(...a){const p=ib.apply(this,a);p.then(b=>performance.mark('bitmap '+b.width+'x'+b.height));return p;};const AB=Response.prototype.arrayBuffer;Response.prototype.arrayBuffer=function(){const u=this.url;return AB.call(this).then(b=>{performance.mark('file '+u.split('/').pop()+' '+Math.round(b.byteLength/1024)+' KB');return b;});};const J=Response.prototype.json;Response.prototype.json=function(){const u=this.url;return J.call(this).then(b=>{performance.mark('json '+u.split('/').pop());return b;});};
 setInterval(()=>{const g=window.__dmh,R=g&&g.descent&&g.descent.rule;if(R&&window.__kk!==R.k){window.__kk=R.k;performance.mark('part '+R.k);}},200);})()"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.add_init_script(STUB); await pg.add_init_script(HOOK); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(2000); await pg.evaluate(open('/tmp/perf/bot_way.js').read()); await pg.evaluate(IN, [12, 400, 480.0, float(os.environ.get('DMX', '12'))]); await pg.wait_for_timeout(5000)
        await b.start_tracing(page=pg, categories=['v8', 'disabled-by-default-v8.gc', 'blink.user_timing']); await pg.wait_for_timeout(int(SECS * 1000)); k1 = await pg.evaluate('()=>[__dmh.hordeK|0,__dmh.descent.rule.k]'); T = json.loads(await b.stop_tracing())['traceEvents']
        hs = sorted([(e['ts'], json.loads(e['args']['stats'])) for e in T if e['name'] == 'V8.GC_Heap_Stats'], key=lambda q: q[0]); pid = collections.Counter(e['pid'] for e in T if e['name'] == 'V8.GC_Heap_Stats').most_common(1)[0][0]; mk = sorted([(e['ts'], e['name']) for e in T if 'user_timing' in e.get('cat', '')], key=lambda q: q[0]); t0 = hs[0][0]; ids = collections.Counter(h[1]['isolate'] for h in hs).most_common(1)[0][0]; hs = [h for h in hs if h[1]['isolate'] == ids]; maj = sorted(e['ts'] for e in T if e['name'] == 'MajorGC')
        print('killed, part', k1, 'small', len(hs), 'big', len(maj), [round((m - t0) / 1e6) for m in maj], 'outside at first %.0f MB, last %.0f MB, heap %.0f to %.0f' % (hs[0][1]['external_memory'] / 1e6, hs[-1][1]['external_memory'] / 1e6, hs[0][1]['used_heap_size'] / 1e6, hs[-1][1]['used_heap_size'] / 1e6))
        for (ta, a), (tb, c) in zip(hs, hs[1:]):
            d = (c['external_memory'] - a['external_memory']) / 1024
            if abs(d) > 300: print('  %6.1f s %+8.0f KB  %s' % ((tb - t0) / 1e6, d, ', '.join(n for t, n in mk if ta - 2e5 <= t <= tb)[:260]))
        await b.close()
    s.shutdown()
asyncio.run(main())
