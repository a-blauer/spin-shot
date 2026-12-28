# sawn.py DIST [KEYS]: boards that show their sawn end where a broad face is meant (a strap or a door laid right through a thing): shape, how big, colour. Also brick- and leather-coloured faces that carry wood grain
import asyncio, sys, http.server, threading, functools, json
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
DIST = sys.argv[1]; ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
JS = r"""(done)=>{const g=__dmh,W=g.world,G=W.constructor.PRIM_GEOS,o=[],seen=new Set(done);for(const [k] of W.inst){const [id,gl,ch]=k.split('|').map(Number),geo=G[id];if(!geo||gl)continue;const nm=geo.userData.shape;if(!nm)continue;const lk=nm.split('|')[0];if(seen.has(lk))continue;seen.add(lk);const K=geo.attributes.aCut&&geo.attributes.aCut.array,C=geo.attributes.color.array,P=geo.attributes.position.array,M=geo.attributes.aMat&&geo.attributes.aMat.array;if(!K||!geo.index)continue;const ix=geo.index.array;let n=0,ar=0,best=0,col='',at='';const T=new Map();for(let i=0;i<ix.length;i+=3){const a=ix[i];if(!(K[a*4+3]<0&&K[a*4+3]>-28000&&K[a*4+2]>0))continue;if(M&&M[a*4])continue;const r=C[a*3],gg=C[a*3+1],b=C[a*3+2],rg=r/Math.max(gg,.01),gb=gg/Math.max(b,.01);if(!(rg>1.12&&gb>1.1&&rg<2.2&&gb<2.6))continue;const hx=K[a*4+2]/4,hy=-K[a*4+3]/4,A=4*hx*hy;if(A<5200)continue;n++;const hex='#'+[r,gg,b].map(q=>Math.round(q*255).toString(16).padStart(2,'0')).join('');T.set(hex,Math.max(T.get(hex)||0,Math.round(A)));if(A>best){best=A;}}if(n)o.push([nm,n/2,Math.round(best),[...T.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(q=>q.join(':')).join(' ')]);}return [o,[...seen]];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start(); done = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(300000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        L = await pg.evaluate("()=>__levels().map(q=>[q.key,q.n])"); await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();__dmh.godMode=true;__dmh.player.god=true;}")
        for k, n in L:
            if ONLY and k not in ONLY: continue
            await pg.evaluate("async([n])=>{const D=__dmh.descent;D.setLevel(n);D.enter(1);__sim(3,{});await new Promise(r=>setTimeout(r,1200));}", [n]); r, done = await pg.evaluate(JS, done)
            for q in sorted(r, key=lambda q: -q[2]): print(k, *q, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
