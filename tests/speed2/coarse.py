# coarse.py DIST KEYS.. : which shapes still have to be made coarse for the wide shadows once the loading screen is gone (shadow.js thin), and how long each takes: that would be in the middle of play
import asyncio, sys, http.server, threading, functools, re
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2:]; src = open('/tmp/perf/hitch.py').read(); STUB = eval(re.search(r'STUB = (""".*?""")', src, re.S).group(1)); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for KEY in KEYS:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 960, 'height': 540}); pg.set_default_timeout(600000)
            await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000); await pg.evaluate(SETUP, [KEY, '480'])
            await pg.wait_for_function("(()=>{const g=window.__dmh,c=document.getElementById('curtain');return !!(window.__loaded&&g&&g.descent&&g.descent.rule&&!(c&&c.style.display==='block'&&!c.classList.contains('off')));})()", timeout=300000); await pg.wait_for_timeout(1500)
            r = await pg.evaluate("""()=>{const G=__dmh,S=__sunShadow,A=G.descent.arena;let n=0,left=[],hid=0;G.scene.traverse(m=>{if(!m.isInstancedMesh||!(m.userData.chunk>=0)||Math.floor(m.userData.chunk)!==A)return;const g=m.geometry,U=g.userData;if(!g.index||!g.boundingSphere||(U.shape&&g.boundingSphere.radius<28)||g.index.count<900)return;n++;if(U.coarse===undefined){left.push(m);if(!m.visible)hid++;}});const seen=new Set(),L=left.filter(m=>!seen.has(m.geometry)&&seen.add(m.geometry));const T=[];for(const m of L){const sc={traverseVisible(f){f(m);}};S.pace=1;const t=performance.now();const back=S.thin(sc);back();T.push([Math.round((performance.now()-t)*10)/10,m.geometry.index.count]);}S.pace=0;T.sort((a,b)=>b[0]-a[0]);return [n,left.length,L.length,hid,T.reduce((a,b)=>a+b[0],0),T.slice(0,8),window.__loaded&&Math.round(window.__loaded.all)];}"""); await b.close(); print(KEY, 'shapes that cast', r[0], '| not yet coarse', r[1], 'in', r[2], 'shapes, unseen', r[3], '| together %.0f ms' % r[4], '| longest', r[5], '| loading', r[6], flush=True)
    s.shutdown()
asyncio.run(main())
