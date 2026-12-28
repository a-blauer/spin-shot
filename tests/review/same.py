# same.py OLD NEW [KEYS] : is every level the same in both builds, piece for piece? Every shape with how many stand where (their places and colours summed up), the collision, the walking grid, the places the horde comes from
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
A, B = sys.argv[1:3]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SUM = """async([key])=>{const g=__dmh,D=g.descent,W=g.world;window.__dmhHold=true;__metaOff();g.godMode=true;D.setLevel(__levels().find(q=>q.key===key).n);const t0=performance.now();D.enter(1);const ms=Math.round(performance.now()-t0);const ch=D.arena,A=D.A(),G=W.constructor.PRIM_GEOS,out={};const h=(v,k)=>Math.round(v*50)*k%%1000003;
 for(const [k,L] of W.inst){const [id,gl,c]=k.split('|').map(Number);if(c!==ch)continue;const P=G[id].attributes.position.array;let q=0;for(let i=0;i<P.length;i+=7)q=(q+h(P[i],i%%97+1))%%1e9;const n=(G[id].userData.shape||'#'+id)+'|'+gl;let s=0;for(const it of L){const e=it.m.elements;for(let i=0;i<16;i++)s+=h(e[i],i*31+7);s+=Math.round((it.c.r*3+it.c.g*5+it.c.b*7)*1000);}out[n]=[L.length,Math.round(s),Math.round(q)];}
 const [cx,cz]=A.c,hx=A.hx+1500,hy=A.hy+1500;const tri=(B)=>{const p=B.geometry.attributes.position.array,ix=B.geometry.index?B.geometry.index.array:null;let n=0,s=0;const m=ix?ix.length:p.length/3;for(let i=0;i<m;i+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){const j=(ix?ix[i+k]:i+k)*3;x+=p[j];y+=p[j+1];z+=p[j+2];}x/=3;y/=3;z/=3;if(Math.abs(x-cx)>hx||Math.abs(z-cz)>hy||y<-5e4)continue;n++;s+=Math.round(x*3)+Math.round(y*7)+Math.round(z*11);}return [n,s];};
 let nb=0,ns=0;for(let x=cx-A.hx;x<cx+A.hx;x+=100)for(let z=cz-A.hy;z<cz+A.hy;z+=100){const [i,j]=g.cellOf(x,z);if(!g.navFree(i,j)){nb++;ns+=(i*7+j*13)%%1009;}}
 return {ms,shapes:out,solid:tri(g.phys.solid),move:tri(g.phys.move),nav:[nb,ns],spawns:g.spawnPoints.filter(s=>s.zone===A.zone).length,lamps:(W.halos||[]).filter(q=>q.ch===ch).length,figs:(W.figs||[]).filter(q=>q.ch===ch).length,sprites:(W.staticRec||[]).filter(q=>q[8]===ch).length,spots:JSON.stringify(A.spots).length};}""".replace('%%', '%')
async def one(p, D, ks):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); R = {}
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:260], flush=True) if m.type == 'error' and '40' not in m.text else None)
    await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); print(D, 'ready after %.1f s, %d MB' % (await pg.evaluate('performance.now()') / 1000, await pg.evaluate('performance.memory.usedJSHeapSize') / 1e6), flush=True); await pg.evaluate("()=>{__dmh.render=()=>{};}")
    for k in ks or await pg.evaluate('__levels().map(q=>q.key)'):
        try: R[k] = await pg.evaluate(SUM, [k])
        except Exception as e: print(k, 'FAIL', str(e)[:300], flush=True)
    print('after all', await pg.evaluate('Math.round(performance.memory.usedJSHeapSize/1e6)'), 'MB'); await b.close(); s.shutdown(); return R
async def main():
    async with async_playwright() as p:
        X = await one(p, A, ONLY); Y = await one(p, B, ONLY)
    for k in X:
        if k not in Y: print(k, 'missing'); continue
        a, b = X[k], Y[k]; bad = [f for f in ('solid', 'move', 'nav', 'spawns', 'lamps', 'figs', 'sprites', 'spots') if a[f] != b[f]]; S = [(n, a['shapes'].get(n), b['shapes'].get(n)) for n in sorted(set(a['shapes']) | set(b['shapes'])) if a['shapes'].get(n) != b['shapes'].get(n)]
        print(k, 'the same' if not bad and not S else 'DIFFERENT', len(a['shapes']), 'shapes; entering', a['ms'], '->', b['ms'], 'ms', [(f, a[f], b[f]) for f in bad][:6], S[:5], flush=True)
asyncio.run(main())
