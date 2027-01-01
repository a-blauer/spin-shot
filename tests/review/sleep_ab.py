# sleep_ab.py DIST KEY,KEY|all [AWAY,AWAY]: (NOTES 610) a level's shapes go to sleep when it is left. Goes into each level, writes down every corner of its shapes, goes to two others, comes back: are they the same? And how long it takes to come back
import asyncio, sys, json, os, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2]; AWAY = (sys.argv[3] if len(sys.argv) > 3 else 'gate,wood').split(',')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PRE = r"""()=>{window.__dmhHold=true;__metaOff();const g=__dmh;g.godMode=true;window.__goK=(k)=>{const D=g.descent,t=performance.now();D.setLevel(__levels().find(q=>q.key===k).n);D.enter(1);const dt=performance.now()-t;__sim(6,{});for(const E of g.enemies)E.dead=E.remove=true;__sim(2,{});return Math.round(dt);};
 window.__sum=(wake)=>{const W=g.world,c=g.descent.arena,o={};let n=0,z=0;for(const m of W.chunkMeshes){if(Math.floor(m.userData.chunk)!==c)continue;const q=m.geometry,U=q.userData;if(!U.shape||o[U.shape])continue;const isSl=!!Object.getOwnPropertyDescriptor(q,'attributes').get;if(isSl)z++;n++;let h=2166136261>>>0;const add=(a)=>{const A=a.array,u=new Uint32Array(A.buffer.slice(A.byteOffset,A.byteOffset+(A.byteLength&~3)));h=Math.imul(h^A.length,16777619)>>>0;for(let i=0;i<u.length;i++)h=Math.imul(h^u[i],16777619)>>>0;};for(const k of Object.keys(q.attributes).sort()){for(let i=0;i<k.length;i++)h=Math.imul(h^k.charCodeAt(i),16777619)>>>0;add(q.attributes[k]);}if(q.index)add(q.index);h=Math.imul(h^(U.lod?JSON.stringify(U.lod).length:0),16777619)>>>0;o[U.shape]=h;}return [o,n,z];};
 window.__asleep=()=>{let a=0,n=0,mb=0;for(const q of g.world.constructor.PRIM_GEOS){if(!q||!q.userData.shape)continue;n++;if(Object.getOwnPropertyDescriptor(q,'attributes').get)a++;}return [a,n];};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        async def fresh():
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(280000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True)); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=60000); await pg.evaluate(PRE); return pg
        pg = await fresh(); ks = await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(','); bad = 0
        for i, k in enumerate(ks):
            if i and i % 10 == 0: await pg.close(); pg = await fresh()
            t0 = await pg.evaluate('(k)=>__goK(k)', k); a = await pg.evaluate('()=>__sum()')
            for w in [q for q in AWAY if q != k] + (['reed'] if k in AWAY else []): await pg.evaluate('(k)=>__goK(k)', w)
            sl = await pg.evaluate('()=>__asleep()'); t1 = await pg.evaluate('(k)=>__goK(k)', k); c = await pg.evaluate('()=>__sum()'); off = [q for q in a[0] if c[0].get(q) != a[0][q]]; bad += len(off)
            print(f"{k:10s} shapes {a[1]:4d}  first {t0:5d} ms, again {t1:5d} ms  asleep {sl[0]} of {sl[1]}, still asleep here {c[2]}  different {len(off)} {off[:6]}", flush=True)
        print('done, different', bad); await b.close()
    s.shutdown()
asyncio.run(main())
