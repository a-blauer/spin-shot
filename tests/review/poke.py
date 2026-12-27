# poke.py KEYS [DIST]: plants, rocks and small things that stand in the middle of a building, a tower or a wall (their corners counted inside the building's own box), by kind, with where
import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
KEYS = sys.argv[1].split(','); DIST = sys.argv[2] if len(sys.argv) > 2 else '/tmp/w33/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open('/tmp/w33/rev.py').read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % '0'
JS = """()=>{const g=__dmh,W=g.world,G=W.constructor.PRIM_GEOS,T=__THREE,V=T.Vector3,A=g.descent.A(),I=[];
 for(const [key,all] of W.inst){const [id,glow,ch]=key.split('|').map(Number),geo=G[id];if(ch!==W.lxShown||glow||!geo||!geo.userData.shape)continue;const nm=geo.userData.shape,k=nm.split('|')[0];if(!geo.boundingBox)geo.computeBoundingBox();const bb=geo.boundingBox,sz=bb.getSize(new V()),c0=bb.getCenter(new V());for(const it of all){const e=it.m.elements,s=Math.hypot(e[0],e[1],e[2]);I.push({nm,k,geo,bb,m:it.m,s,sz,c:c0.clone().applyMatrix4(it.m),r:s*sz.length()/2,h:sz.y*s,a:Math.min(sz.x,sz.z)*s,b:Math.max(sz.x,sz.z)*s});}}
 const PL=/tree|bush|fir|hedge|dfar|vtcl|flower|posy|wheat|stack|stook|fern|reed|toad|shroom$|vlog|stump|dead|vine|ivy|thick|grass|cactus|palm|mush|briar|bramb|vrock|crag|bould|tcrag|wmen|menhir|tcliff/i,NO=/tcliff|tcrag|twater|terr|cloud|hill|ground|sky|dfar|ckeep|root|knot|wire|rope|bunting|chain|mark|ring|disc|rug|carpet|floor|pave|road|path|deck|plank|bridge|water|pool|tree|bush|hedge|fir|vine|thick|cave|rock/i;
 const B=I.filter(o=>o.a>200&&o.h>220&&!NO.test(o.k)&&!PL.test(o.k)),out=new Map();
 for(const b of B){const inv=b.m.clone().invert(),mx=Math.max(26/b.s,b.sz.x*0.07),my=20/b.s,mz=Math.max(26/b.s,b.sz.z*0.07),R=/tower|btop|silo|roundh|shroom/i.test(b.k),rr=Math.min(b.sz.x,b.sz.z)/2*0.72;
  for(const o of I){if(o===b||!(PL.test(o.k)||o.r<130)||o.k===b.k)continue;const dx=o.c.x-b.c.x,dz=o.c.z-b.c.z;if(Math.hypot(dx,dz)>o.r+b.b*0.72||Math.abs(o.c.y-b.c.y)>o.r+b.h*0.6)continue;const P=o.geo.attributes.position,n=P.count,st=Math.max(1,Math.floor(n/160)),v=new V();let q=0,t=0;for(let i=0;i<n;i+=st){t++;v.fromBufferAttribute(P,i).applyMatrix4(o.m).applyMatrix4(inv);if(R){const cx=(b.bb.min.x+b.bb.max.x)/2,cz=(b.bb.min.z+b.bb.max.z)/2;if(Math.hypot(v.x-cx,v.z-cz)<rr&&v.y>b.bb.min.y+my&&v.y<b.bb.max.y-my)q++;}else if(v.x>b.bb.min.x+mx&&v.x<b.bb.max.x-mx&&v.z>b.bb.min.z+mz&&v.z<b.bb.max.z-mz&&v.y>b.bb.min.y+my&&v.y<b.bb.max.y-my)q++;}
   const f=q/t;if(f<0.05)continue;const K=o.k+' in '+b.nm.slice(0,26);if(!out.has(K))out.set(K,[]);out.get(K).push([Math.round(o.c.x-A.c[0]),Math.round(o.c.z-A.c[1]),Math.round(f*100)]);}}
 return [B.length,I.length,[...out.entries()].sort((a,b)=>b[1].length-a[1].length)];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for K in KEYS:
            pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(600000)
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
            r = await pg.evaluate(ENTER, [K, '']); q = await pg.evaluate(JS); print('==', r['name'], q[0], 'buildings of', q[1], 'pieces', flush=True)
            for k, L in q[2][:40]: print('  ', k, len(L), L[:5], flush=True)
            await pg.close()
        await b.close(); s.shutdown()
asyncio.run(main())
