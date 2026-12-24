# how much of the floor people and creatures walk on lies inside what is drawn at the height of the eye (the guard keeps you off it, the walking map does not know)? By shape
import asyncio, sys, json, http.server, threading, functools, os
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS="""async([key])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=P.pos.constructor;g.godMode=true;const L=__levels().find(q=>q.key===key);D.setLevel(L.n);D.enter(1);g.tip=()=>{};g.pickSpawn=()=>null;g.toSpawn=1e6;__sim(20,{});for(const E of g.enemies)E.dead=E.remove=true;__sim(3,{});
 const A=D.A(),T=A.terrain,G=g.guard,o={},at={};let n=0,bad=0;const e=new V(),r=G.R;for(const q of G.L)if(q.geo.userData.guard===undefined&&!G.want.includes(q.geo))G.want.push(q.geo);while(G.want.length){G.warmT=1e9;G.start=0;G.warm(P);}
 for(let cy=0;cy<g.navH;cy++)for(let cx=0;cx<g.navW;cx++){if(!g.navFree(cx,cy))continue;const c=g.cellCenter(cx,cy);if(Math.abs(c[0]-A.c[0])>A.hx||Math.abs(c[1]-A.c[1])>A.hy)continue;n++;e.set(c[0],(T?T.H(c[0],c[1]):0)+156,c[1]);const h=G.near(e,r);let Q=h&&h.Q,k='near';if(!h)continue;if(h.d>r*0.45&&!G.inside(Q,e))continue;bad++;const nm=(Q.geo.userData.shape||'?').split('|').slice(0,3).join('|');o[nm]=(o[nm]||0)+1;(at[nm]=at[nm]||[]).push([Math.round(c[0]-A.c[0]),Math.round(c[1]-A.c[1])]);}
 return {key,cell:g.navCell,n,bad,share:+(100*bad/n).toFixed(2),top:Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>[k,v,at[k][Math.floor(at[k].length/2)]])};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pageerror]', e, flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=60000)
        for k in sys.argv[2].split(','): print(json.dumps(await pg.evaluate(JS, [k])), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
