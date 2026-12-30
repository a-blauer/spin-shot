# phystris.py DIST KEY,KEY : how many triangles bodies are tried against (phys.move) and shots (phys.shot...), and how many of them lie within 1.2 m of where people walk
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(600000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
        for k in sys.argv[2].split(','): print(json.dumps(await pg.evaluate("""async(key)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,T=__THREE;g.render=()=>{};g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);for(let i=0;i<10;i++)__sim(1,{});const A=D.A(),o={key};for(const [n,v] of Object.entries(g.phys)){const G=v&&v.geometry;if(G&&G.attributes&&G.attributes.position)o[n]=Math.round((G.index?G.index.count:G.attributes.position.count)/3);}
          const M=g.phys.move;let tot=0,mx=0,cnt=0;const box=new T.Box3(),at=[];for(let i=0;i<g.navW*g.navH;i+=7){if(g.navBlock[i]||!(g.navDist[i]<1e8))continue;const [x,z]=g.cellCenter(i%g.navW,Math.floor(i/g.navW)),y=A.terrain?A.terrain.H(x,z):0;box.min.set(x-60,y,z-60);box.max.set(x+60,y+190,z+60);let n=0;M.shapecast({intersectsBounds:(b)=>b.intersectsBox(box),intersectsTriangle:()=>{n++;return false;}});tot+=n;cnt++;if(n>mx){mx=n;at[0]=[Math.round(x-A.c[0]),Math.round(z-A.c[1])];}}o.meanTris=+(tot/cnt).toFixed(1);o.max=mx;o.at=at[0];o.cells=cnt;return o;}""", k)), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
