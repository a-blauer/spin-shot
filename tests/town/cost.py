import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for d in sys.argv[1:]:
            s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start()
            pg = await b.new_page(viewport={'width': 640, 'height': 360}); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=120000)
            print(d, await pg.evaluate("""async()=>{window.__dmhHold=true;const g=__dmh;__metaOff();__sim(10);const t0=performance.now();g.villageRT.enter();__sim(60);const t1=performance.now();const VR=g.villageRT;let v=0,tri=[0,0,0,0,0,0],n=0;for(const p of VR.people)p.root.traverse(m=>{if(!m.isMesh||!m.visible)return;const G=m.geometry;n++;v+=G.attributes.position.count;const L=G.userData.lod;for(let i=0;i<6;i++)tri[i]+=(L?L[Math.min(i,L.length-1)][2]:G.index?G.index.count:G.attributes.position.count)/3;});return JSON.stringify({enterMs:Math.round(t1-t0),meshes:n,verts:v,trisByStep:tri.map(Math.round),compactMs:Math.round(window.__compactMs||0)});}"""), flush=True); await pg.close(); s.shutdown()
        await b.close()
asyncio.run(main())
