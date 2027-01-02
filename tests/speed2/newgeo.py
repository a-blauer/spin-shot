# newgeo.py DIST KEY SECS [BOT env DMX] : (NOTES 616) what is still MADE in the middle of a fight: shapes, canvases, pictures, each with who makes it, how often and how long that step took. The bot plays as in real.py
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1)
SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1); BOT = re.search(r'await pg\.evaluate\("""(\(\[n,ev,lst,dmx\]\).*?)""", \[N', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000)
        print('loaded', await pg.evaluate('()=>JSON.stringify(window.__loaded)'))
        await pg.evaluate("""()=>{const M=window.__mk=new Map(),st=()=>new Error().stack.split('\\n').slice(3,10).map(s=>(s.trim().match(/at (?:new )?([^ ]+) .*?:(\\d+):\\d+\\)?$/)||[]).slice(1,3).join(':')).join('<'),put=(k,n)=>{const s=k+' '+st(),q=M.get(s)||[0,0,0];q[0]++;q[1]+=n;q[2]=Math.round(performance.now()-window.__t0);M.set(s,q);};window.__t0=performance.now();
          const B=__THREE.BufferGeometry.prototype,sa=B.setAttribute;B.setAttribute=function(n,a){if(n==='position'||n==='pos')put('shape',a&&a.count||0);return sa.call(this,n,a);};const ce=document.createElement.bind(document);document.createElement=(t,...r)=>{if(/canvas|img/i.test(t))put(t,1);return ce(t,...r);};
          for(const k of ['createImageBitmap','fetch','atob','btoa'])if(window[k]){const o=window[k];window[k]=function(...a){put(k,1);return o.apply(window,a);};}const I=window.Image;window.Image=function(...a){put('Image',1);return new I(...a);};const js=JSON.stringify;JSON.stringify=function(...a){const r=js.apply(JSON,a);if(r&&r.length>4000)put('json',r.length);return r;};const li=localStorage.setItem.bind(localStorage);Storage.prototype.setItem=((o)=>function(k,v){put('save '+k,v.length);return o.call(this,k,v);})(Storage.prototype.setItem);void li;}""")
        await pg.wait_for_timeout(1500); await pg.evaluate(open('/tmp/perf/bot_way.js').read()); print('in', await pg.evaluate(BOT, [12, 400, 480.0, float(os.environ.get('DMX', '12'))]), flush=True); await pg.wait_for_timeout(int(SECS * 1000))
        R = await pg.evaluate("()=>[...window.__mk.entries()].sort((a,b)=>b[1][1]-a[1][1])"); print('killed', await pg.evaluate('()=>__dmh.hordeK|0'), 'part', await pg.evaluate("()=>{const R=__dmh.descent.rule;return [R.step,R.part,R.at].filter(x=>typeof x!=='object').join(',');}"))
        for k, (n, tot, at) in R[:45]: print('%5d x %8d last at %5.1f s  %s' % (n, tot, at / 1000, k[:230]))
        await b.close()
    s.shutdown()
asyncio.run(main())
