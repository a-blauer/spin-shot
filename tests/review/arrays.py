# arrays.py DIST [KEY,KEY…] : the big number blocks (8 KB and up) the page holds: in town at the start, by where they were made; and what each level visited leaves behind when you are home again (NOTES 553)
import asyncio, sys, re, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
ml = open('/tmp/w33/memleak.py').read(); PLAY = re.search(r'PLAY = """(.*?)"""', ml, re.S).group(1).split(' const S=__held')[0] + '}'
D = sys.argv[1]; KEYS = sys.argv[2].split(',') if len(sys.argv) > 2 else []; TOP = int(os.environ.get('TOP', '30'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
INIT = """(()=>{const L=window.__blk=[];window.__lv='town';const AB=window.ArrayBuffer;const note=(o,b)=>{const q=Error.stackTraceLimit;Error.stackTraceLimit=16;const s=new Error().stack;Error.stackTraceLimit=q;L.push({w:new WeakRef(o),b,lv:window.__lv,s:s.split('\\n').slice(3).map(q=>(q.match(/at (?:new )?([\\w.$<>]+)/)||[])[1]||'?').filter(q=>q!=='Object.construct'&&q!=='Reflect.construct').slice(0,9).join('<')});};
 for(const n of ['Float32Array','Float64Array','Uint32Array','Uint16Array','Uint8Array','Int32Array','Int16Array','Int8Array','Uint8ClampedArray']){const T=window[n];window[n]=new Proxy(T,{construct(t,a,nt){const o=Reflect.construct(t,a,nt===window[n]?t:nt);if(o.byteLength>=8000&&!(a[0] instanceof AB))note(o,o.byteLength);return o;}});}
 const f=Response.prototype.arrayBuffer;Response.prototype.arrayBuffer=function(){const u=this.url;return f.call(this).then(b=>{if(b.byteLength>=8000)L.push({w:new WeakRef(b),b:b.byteLength,lv:window.__lv,s:'file '+u.split('/').pop().slice(0,40)});return b;});};})()"""
SUM = """([lv,top])=>{const m=new Map();let all=0;for(const e of __blk){if(lv&&e.lv!==lv||!e.w.deref())continue;all+=e.b;const q=m.get(e.s)||{n:0,b:0};q.n++;q.b+=e.b;m.set(e.s,q);}return [all,[...m].sort((a,b)=>b[1].b-a[1].b).slice(0,top)];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True)); await pg.add_init_script(INIT)
        cdp = await pg.context.new_cdp_session(pg); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate("async()=>{document.getElementById('title').style.display='none';await __goVillage();}"); await pg.wait_for_timeout(6000)
        async def show(what, lv, top):
            await pg.evaluate("async()=>{gc();await new Promise(r=>setTimeout(r,80));gc();}"); h = await cdp.send('Runtime.getHeapUsage'); a, L = await pg.evaluate(SUM, [lv, top]); print('%s: %.0f MB in blocks (the browser says %.0f)' % (what, a / 1e6, h.get('backingStorageSize', 0) / 1e6))
            for k, q in L: print('  %6.1f MB %5d  %s' % (q['b'] / 1e6, q['n'], k[:210]))
            sys.stdout.flush()
        await show('town at the start', '', TOP)
        for k in KEYS:
            await pg.evaluate("(k)=>{window.__lv=k;}", k); await pg.evaluate(ENTER, [k, '']); await pg.evaluate(PLAY); await pg.evaluate("()=>{window.__lv='home '+window.__lv}"); await pg.evaluate("async()=>{if(window.__restart)await __restart(true);else{document.querySelector('#prestart').onclick();const g=__dmh;while(__dmh===g||!document.body.classList.contains('ready'))await new Promise(r=>setTimeout(r,100));}}"); await pg.wait_for_timeout(1500)
            await show('left behind by ' + k, k, 14)
        await b.close()
    s.shutdown()
asyncio.run(main())
