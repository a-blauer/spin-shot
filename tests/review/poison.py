# a crowd of 30, one of them poisoned enough to die of it: how many go with it, second by second
import asyncio, sys, http.server, threading, functools, json
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def one(p, D):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
    pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(240000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
    await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
    r = await pg.evaluate("""async()=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;window.__dmhHold=true;g.godMode=true;__diffTest.setDifficulty(0);__metaOff();D.setLevel(20);D.enter(1);g.render=()=>{};__sim(60);
      const out={};for(const kills of [3,6,12]){for(const E of g.enemies.slice()){E.remove=true;E.dead=true;}__sim(3);
      const f=new V(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),c=P.pos.clone().addScaledVector(f,900),L=[],i=D.roster.s[0];for(let k=0;k<30;k++){const a=k*2.4,r=95*Math.sqrt(k),at=c.clone().add(new V(Math.cos(a)*r,0,Math.sin(a)*r));const E=g.spawnEnemy(i,at,false,-1,1,1,0,true);if(!E)continue;E.emerge=0;E.at0=at.clone();L.push(E);}
      const hp=L[0].maxHealth,row=[];let shot=0;for(let q=0;q<480;q++){if(q%18===0&&shot<kills){const E=L.find(e=>!e.dead);if(E){shot++;for(let k=0;k<8;k++)E.applyBleed(hp*0.72/8,false,1);E.takeHit(E.health*1.01+1,E.pos,new V(0,0,1),false);}}g.killed=0;g.hordeK=0;__sim(1);for(const E of L)if(!E.dead){E.pos.x=E.at0.x;E.pos.z=E.at0.z;}if(q%60===59)row.push(L.filter(E=>E.dead).length);}out['shot dead: '+kills]={n:L.length,dead_each_second:row};}return out;}""")
    print(D, json.dumps(r)); await b.close(); s.shutdown()
async def main():
    async with async_playwright() as p:
        for D in sys.argv[1:]: await one(p, D)
asyncio.run(main())
