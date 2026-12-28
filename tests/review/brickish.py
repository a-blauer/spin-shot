# brickish.py DIST: faces that get wood grain though their colour is brick's or earth's: shape, how many, how big, colours
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = r"""()=>{const g=__dmh,W=g.world,G=W.constructor.PRIM_GEOS,o=[],seen=new Set();for(const [k] of W.inst){const [id,gl,ch]=k.split('|').map(Number),geo=G[id];if(!geo||gl)continue;const nm=geo.userData.shape;if(!nm)continue;const lk=nm.split('|')[0];if(seen.has(lk))continue;seen.add(lk);const K=geo.attributes.aCut&&geo.attributes.aCut.array,C=geo.attributes.color.array,P=geo.attributes.position.array,M=geo.attributes.aMat&&geo.attributes.aMat.array,KD=geo.attributes.aKind&&geo.attributes.aKind.array;if(!K||!geo.index)continue;const ix=geo.index.array;let n=0,best=0;const T=new Map();for(let i=0;i<ix.length;i+=3){const a=ix[i];if(!(Math.abs(K[a*4+2])>1))continue;if(M&&M[a*4])continue;if(KD&&KD[a]>.3)continue;const r=C[a*3],gg=C[a*3+1],b=C[a*3+2],rg=r/Math.max(gg,.01),gb=gg/Math.max(b,.01);if(!(rg>1.3&&rg<2.15&&gb>1.08&&gb<1.47))continue;const b1=ix[i+1],c1=ix[i+2],u=[0,1,2].map(e=>P[b1*3+e]-P[a*3+e]),v=[0,1,2].map(e=>P[c1*3+e]-P[a*3+e]),A=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]);if(A<700)continue;n++;const hex='#'+[r,gg,b].map(q=>Math.round(q*255).toString(16).padStart(2,'0')).join('');T.set(hex,(T.get(hex)||0)+Math.round(A));best=Math.max(best,A);}if(n)o.push([lk,n,Math.round(best),[...T.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4).map(q=>q[0]).join(' ')]);}return o;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(300000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        for q in sorted(await pg.evaluate(JS), key=lambda q: -q[2]): print(*q, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
