# blackbits.py DIST KEY,KEY|all : corners of any shape whose colour or place is not a number, or which are pitch black (a colour picked with an index that does not exist: the black wedge in the round windows of level 33)
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, KEYS = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([n])=>{window.__dmhHold=true;const g=__dmh,D=g.descent;g.godMode=true;D.setLevel(n);D.enter(1);g.tip=()=>{};g.render=()=>{};g.toSpawn=0;for(let i=0;i<30;i++)__sim(1,{});const seen=window.__bb||(window.__bb=new Set()),out=[];const chk=(G,w)=>{const k=G.userData.shape;if(!k||seen.has(k))return;seen.add(k);const c=G.attributes.color,p=G.attributes.position;let nn=0,bl=0,np=0,at=null;if(c)for(let i=0;i<c.count;i++){const r=c.getX(i),q=c.getY(i),b=c.getZ(i);if(!(r>=0)||!(q>=0)||!(b>=0)){nn++;at=at||i;}else if(r+q+b<0.004){bl++;at=at||i;}}for(let i=0;i<p.count;i++)if(!(Math.abs(p.getX(i))<1e6&&Math.abs(p.getY(i))<1e6&&Math.abs(p.getZ(i))<1e6))np++;if(nn||np||bl)out.push(k+' no colour '+nn+' black '+bl+' no place '+np+' of '+p.count+(at!==null?' at '+[p.getX(at),p.getZ(at),p.getY(at)].map(Math.round):''));};
 g.scene.traverse((o)=>{if(o.isMesh&&o.geometry)chk(o.geometry);});for(const [key] of g.world.inst){const G=g.world.constructor.PRIM_GEOS[+key.split('|')[0]];if(G)chk(G);}return [seen.size,out];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True)); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.evaluate('__metaOff()')
        for k, n in await pg.evaluate('__levels().map(q=>[q.key,q.n])'):
            if KEYS != 'all' and k not in KEYS.split(','): continue
            try: r = await pg.evaluate(JS, [n]); print(n, k, 'shapes so far', r[0], '' if r[1] else 'clean', flush=True); [print('    ', x, flush=True) for x in r[1]]
            except Exception as e: print(n, k, 'FAIL', str(e)[:200], flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
