import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        for k in sys.argv[2].split(','):
            r = await pg.evaluate("""(key)=>{const g=__dmh,D=g.descent;window.__dmhHold=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);const A=D.A(),p=g.phys.solid.geometry.attributes.position.array;const L=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<p.length;i+=3)if(p[i+1]!==p[i+1]){const x=p[i]-A.c[0],y=p[i+2]-A.c[1];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(L.length<8)L.push([Math.round(x),Math.round(y)]);}let m=0;for(const M of g.world.chunkMeshes){if(M.userData.chunk!==D.arena||M.isInstancedMesh)continue;const q=M.geometry.attributes.position.array;for(let i=0;i<q.length;i++)if(q[i]!==q[i])m++;}const T=A.terrain;const bad=[];for(let x=-A.hx-600;x<=A.hx+600;x+=100)for(let y=-A.hy-600;y<=A.hy+600;y+=100)if(!(T.h(x,y)===T.h(x,y)))bad.push([x,y]);return {box:[x0,x1,y0,y1].map(Math.round),hx:A.hx,hy:A.hy,some:L,drawn:m,h:bad.length,hs:bad.slice(0,10)};}""", k); print(k, r, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
