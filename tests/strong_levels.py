# how long a level lasts for somebody who puts down whatever comes within 1100 the moment it does: what is left is how fast the horde comes
import asyncio, sys, json, http.server, threading, functools, time
from playwright.async_api import async_playwright
DIST=sys.argv[1]; NS=[int(x) for x in sys.argv[2].split(',')]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS="""(n)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.render=()=>{};g.godMode=true;D.setLevel(n);D.enter(1);g.tip=()=>{};const A=D.A(),c=A.c;let t=0,al=0,an=0;const N0=g.toSpawn,o={n,name:D.level.name,horde:N0};
 let goal=null,gt=0;for(;t<1500&&!D.cleared;){const R=D.rule;__sim(15,{});t+=0.25;P.health=P.maxHealth;
  const b=R&&R.bot?R.bot():null;if(b){const dx=b.x-P.pos.x,dz=b.z-P.pos.z,d=Math.hypot(dx,dz);if(d>250){const s=Math.min(d,650*0.25);P.pos.x+=dx/d*s;P.pos.z+=dz/d*s;const T=A.terrain;P.pos.y=(T?T.H(P.pos.x,P.pos.z):0)+95;P.vel.set(0,0,0);}}else{gt-=0.25;if(gt<=0||!goal){gt=6;for(let i=0;i<30;i++){const x=c[0]+(Math.random()*1.4-0.7)*A.hx,z=c[1]+(Math.random()*1.4-0.7)*A.hy,q=g.cellOf(x,z);if(g.navFree(q[0],q[1])&&g.navDist[q[1]*g.navW+q[0]]<1e8){goal=[x,z];break;}}}if(goal){const dx=goal[0]-P.pos.x,dz=goal[1]-P.pos.z,d=Math.hypot(dx,dz);if(d>200){const s=Math.min(d,560*0.25),x=P.pos.x+dx/d*s,z=P.pos.z+dz/d*s,q=g.cellOf(x,z);if(g.navFree(q[0],q[1])){P.pos.x=x;P.pos.z=z;}else gt=0;}else gt=0;}}
  const L=g.enemies.filter(E=>!E.dead);al+=L.length;an++;for(const E of L){if(E.isBoss){E.health-=E.maxHealth*0.012;if(E.health<=0)E.takeHit(1e9,E.pos,new V(0,0,1),false);continue;}const d=Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z);if(d<1100&&!E.burrowed&&!(E.emerge>0.4))E.takeHit(1e9,P.pos,new V(0,0,1),false);}
  if(!o.done&&g.killed>=0.97*g.toSpawn&&g.spawned>=g.toSpawn*0.97)o.done=Math.round(t);if(o.done&&t>o.done+100)break;}
 o.end=Math.round(t);o.cleared=!!D.cleared;o.alive=Math.round(al/an);o.killed=g.killed;return o;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for n in NS:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
            print(json.dumps(await pg.evaluate(JS, n)), flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
