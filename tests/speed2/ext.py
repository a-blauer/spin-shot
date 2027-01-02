# ext.py DIST KEY SECS : (NOTES 615) the bot plays in the game's own loop: who makes big lists of numbers (they lie outside the heap, and bring the big sweeps on just as well). By way, number, KB a second; and how much is still there at the end
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3])
src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); IN = re.search(r"print\('in', await pg\.evaluate\(\"\"\"(.*?)\"\"\"", src, re.S).group(1)
HOOK = r"""(()=>{window.__exOn=false;const E=window.__ex=new Map(),live=window.__live=[];const note=(b,o)=>{if(!window.__exOn||b<2048)return;const s=new Error().stack.split('\n').slice(3,9).map(x=>(x.trim().match(/at (?:new )?([^ ]+)/)||[])[1]).filter(x=>x&&!/Proxy|construct/.test(x)).join('<');const q=E.get(s)||[0,0];q[0]++;q[1]+=b;E.set(s,q);if(live.length<60000)live.push([new WeakRef(o),s,b]);};
 for(const n of ['Float32Array','Uint32Array','Uint16Array','Uint8Array','Int16Array','Int32Array','Int8Array','Uint8ClampedArray','Float64Array','ArrayBuffer']){const T=window[n];const P=new Proxy(T,{construct(t,a,nt){const o=Reflect.construct(t,a,nt===P?t:nt);if(n==='ArrayBuffer'||!(a[0] instanceof ArrayBuffer))note(o.byteLength,o);return o;}});window[n]=P;}
 for(const n of ['Float32Array','Uint32Array','Uint16Array','Uint8Array']){const pr=Object.getPrototypeOf(window[n].prototype);if(!pr.__s){pr.__s=1;const sl=pr.slice;pr.slice=function(...a){const o=sl.apply(this,a);note(o.byteLength,o);return o;};}}
 const A=window.BaseAudioContext||window.AudioContext;if(A){const d=A.prototype.decodeAudioData;A.prototype.decodeAudioData=function(...a){const p=d.apply(this,a);if(window.__exOn&&p&&p.then)p.then(b=>{const q=E.get('(a sound is read)')||[0,0];q[0]++;q[1]+=b.length*b.numberOfChannels*4;E.set('(a sound is read)',q);});return p;};const c=A.prototype.createBuffer;A.prototype.createBuffer=function(ch,l,...r){const o=c.call(this,ch,l,...r);note(ch*l*4,o);return o;};}
})()"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
        await pg.add_init_script(STUB); await pg.add_init_script(HOOK); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(2000); await pg.evaluate(open('/tmp/perf/bot_way.js').read()); await pg.evaluate(IN, [12, 400, 480.0, float(os.environ.get('DMX', '12'))]); await pg.wait_for_timeout(float(os.environ.get('SKIP', '20')) * 1000)
        k0 = await pg.evaluate('()=>{window.__exOn=true;return __dmh.hordeK|0;}'); await pg.wait_for_timeout(int(SECS * 1000)); R = await pg.evaluate("""async()=>{window.__exOn=false;const k=__dmh.hordeK|0;if(window.gc){gc();await new Promise(r=>setTimeout(r,300));gc();}const S=new Map();for(const [w,s,b] of __live){if(w.deref()){const q=S.get(s)||[0,0];q[0]++;q[1]+=b;S.set(s,q);}}return {k,e:[...__ex].sort((a,b)=>b[1][1]-a[1][1]).slice(0,40),l:[...S].sort((a,b)=>b[1][1]-a[1][1]).slice(0,40)};}""")
        t = sum(q[1][1] for q in R['e']); print('killed', R['k'] - k0, 'made: %.0f KB a second' % (t / 1024 / SECS)); [print('  x%-5d %8.0f KB, %6.1f a second  %s' % (v[0], v[1] / 1024, v[1] / 1024 / SECS, k_[:200])) for k_, v in R['e'][:int(os.environ.get('TOP', '22'))]]
        print('STILL THERE, %.0f KB' % (sum(q[1][1] for q in R['l']) / 1024)); [print('  x%-5d %8.0f KB  %s' % (v[0], v[1] / 1024, k_[:200])) for k_, v in R['l'][:int(os.environ.get('TOP', '22'))]]
        await b.close()
    s.shutdown()
asyncio.run(main())
