# heapleak.py DIST KEY,KEY ROUNDS : goes in and out of levels; what the program's own memory still holds that was made in the later rounds, by where it was made (env HOMEWARD=1: home to the village after each, the way a player goes, which makes the game anew) (big number blocks by their size, the rest by samples)
import asyncio, sys, re, os, collections, http.server, threading, functools
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
ml = open('/tmp/w33/memleak.py').read(); PLAY = re.search(r'PLAY = """(.*?)"""', ml, re.S).group(1).split(' const S=__held')[0] + '}'
D, KEYS, ROUNDS = sys.argv[1], sys.argv[2].split(','), int(sys.argv[3]); NAME = os.environ.get('FIGHT', '1') == '1'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
INIT = """(()=>{const L=window.__blk=[];window.__rd=-1;window.__lv='';for(const n of ['Float32Array','Float64Array','Uint32Array','Uint16Array','Uint8Array','Int32Array','Int16Array','Int8Array','Uint8ClampedArray']){const T=window[n];window[n]=new Proxy(T,{construct(t,a,nt){const o=Reflect.construct(t,a,nt===window[n]?t:nt);if(o.byteLength>=8000&&window.__rd>=0&&!(a[0] instanceof ArrayBuffer)){Error.stackTraceLimit=9;L.push({w:new WeakRef(o),b:o.byteLength,r:window.__rd,lv:window.__lv,s:new Error().stack.split('\\n').slice(2).map(q=>(q.match(/at (?:new )?([\\w.$<>]+)/)||[])[1]||'?').join('<')});}return o;}});T.prototype.constructor=window[n];}})()"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True)); await pg.add_init_script(INIT)
        cdp = await pg.context.new_cdp_session(pg); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await cdp.send('HeapProfiler.enable')
        MEM = "async()=>{gc();await new Promise(r=>setTimeout(r,60));gc();return Math.round(performance.memory.usedJSHeapSize/1e6)}"
        for r in range(ROUNDS):
            if r == 1: await cdp.send('HeapProfiler.startSampling', {'samplingInterval': 65536})
            for k in KEYS: await pg.evaluate("([r,k])=>{window.__rd=r;window.__lv=k;}", [r, k]); await pg.evaluate(ENTER, [k, '']); (await pg.evaluate(PLAY) if NAME else None); (await pg.evaluate("async()=>{if(window.__restart)await __restart(true);else{document.querySelector('#prestart').onclick();const g=__dmh;while(__dmh===g||!document.body.classList.contains('ready'))await new Promise(r=>setTimeout(r,100));}}") if os.environ.get('HOMEWARD') else None)
            await pg.evaluate("()=>{window.__rd=99}"); (await pg.evaluate(ENTER, [KEYS[0], '']) if not os.environ.get('HOMEWARD') else None); print('after round %d: %d MB' % (r, await pg.evaluate(MEM)), flush=True)
        L = await pg.evaluate("()=>{const m=new Map();for(const e of __blk){if(e.r<1||e.r>90||!e.w.deref())continue;const k=e.s,q=m.get(k)||{n:0,b:0,lv:{}};q.n++;q.b+=e.b;q.lv[e.lv]=(q.lv[e.lv]||0)+1;m.set(k,q);}return [...m].sort((a,b)=>b[1].b-a[1].b).slice(0,24);}")
        print('number blocks made after the first round and still held:')
        for k, q in L: print('  %6.1f MB %4d  %s  %s' % (q['b'] / 1e6, q['n'], q['lv'], k[:230]))
        P = (await cdp.send('HeapProfiler.getSamplingProfile'))['profile']; own = collections.Counter()
        def go(n, st):
            f = n['callFrame']['functionName'] or '(anon)'; st = [f + ':' + str(n['callFrame']['lineNumber'] + 1)] + st[:6]; z = sum(x['size'] for x in n.get('selfSize') or []) if isinstance(n.get('selfSize'), list) else n.get('selfSize', 0)
            if z: own['<'.join(st)] += z
            for c in n.get('children', []): go(c, st)
        sys.setrecursionlimit(100000); go(P['head'], []); print('the rest, %d MB:' % (sum(own.values()) / 1e6))
        for k, v in own.most_common(24): print('  %6.1f MB %s' % (v / 1e6, k[:260]))
        await b.close()
    s.shutdown()
asyncio.run(main())
