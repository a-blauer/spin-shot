# from how much of the ground round it can each knot be shot? python3 sight.py DIST KEY,KEY...  (NOTES 468)
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, KEYS = sys.argv[1], sys.argv[2].split(',')
JS = """()=>{const g=__dmh,D=g.descent,Ru=D.rule,A=D.A(),V=__THREE.Vector3,out=[];for(const E of g.enemies)E.dead=E.remove=true;
 const T=Ru.buds?Ru.buds.map(K=>[K.T,K.o.where||'']):(Ru.hv||[]).map((H,i)=>[H.T,'hive '+i]);
 for(const [t,name] of T){const q=t.pos,R=[[0,0],[0,0],[0,0],[0,0]];let near=null;for(let a=0;a<72;a++)for(let r=200;r<=2000;r+=100){const x=q.x+Math.cos(a*Math.PI/36)*r,z=q.z+Math.sin(a*Math.PI/36)*r;{const [cx,cy]=g.cellOf(x,z);if(!g.navFree(cx,cy))continue;}const y=A.terrain.H(x,z);const eye=new V(x,y+155,z);const d=eye.clone().sub(q),L=d.length();const to=q.clone().addScaledVector(d.divideScalar(L),Math.min(L*0.8,t.r*1.25));const k=Math.min(3,Math.floor(r/500));R[k][1]++;let ok=false;try{ok=g.phys.lineOfSight(eye,to);}catch(e){ok=true;}if(ok){R[k][0]++;if(!near||L<near)near=L;}}
 out.push([name,R.map(([a,b])=>b?Math.round(100*a/b)+'% of '+b:'-').join('  '),'nearest '+Math.round(near||-1)]);}return out;}"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for k in KEYS:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
            await pg.evaluate("(k)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;const L=__levels().find(q=>q.key===k);D.setLevel(L.n);D.enter(1);g.render=()=>{};g.pickSpawn=()=>null;__sim(30,{});}", k)
            print(k); [print('   ', ' | '.join(r)) for r in await pg.evaluate(JS)]; await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
