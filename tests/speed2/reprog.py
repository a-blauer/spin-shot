# reprog.py DIST KEY : whose program is looked up anew in every picture (one material on two sorts of things)
import asyncio, sys, os, http.server, threading, functools, re
from playwright.async_api import async_playwright
D, KEY = sys.argv[1], sys.argv[2]; src = open('/tmp/perf/hitch.py').read(); STUB = eval(re.search(r'STUB = (""".*?""")', src, re.S).group(1)); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 960, 'height': 540}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000); await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(5000)
        r = await pg.evaluate("""async()=>{const R=__dmh.renderer,T=__THREE,C=new Map();let fr=0;const bd=R.renderBufferDirect;let ob=null,sc=null;R.renderBufferDirect=function(c,s,g,m,o,gr){ob=o;sc=s;return bd.call(this,c,s,g,m,o,gr);};const P=T.Material.prototype,ck=P.customProgramCacheKey;P.customProgramCacheKey=function(){const u=this.uniforms?Object.keys(this.uniforms).slice(0,7).join(' '):'';const k=[this.type,this.id,this.name,u,'|',ob&&(ob.name||Object.keys(ob.userData||{}).slice(0,4).join('.')),ob&&(ob.isInstancedMesh?'inst'+(ob.instanceColor?'+col':''):'mesh'),sc&&(sc.isScene?'scene':'-')].join(' ');C.set(k,(C.get(k)||0)+1);return ck.call(this);};const rd=__dmh.render.bind(__dmh);__dmh.render=()=>{fr++;rd();};await new Promise(r=>setTimeout(r,6000));return [fr,[...C.entries()].sort((a,b)=>b[1]-a[1]).slice(0,24)];}"""); await b.close()
    s.shutdown(); print(KEY, 'pictures', r[0]); [print('  ', round(n / r[0], 2), 'a picture:', k[:260]) for k, n in r[1]]
asyncio.run(main())
