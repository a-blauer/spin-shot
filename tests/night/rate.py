# rate.py DIST KEYS.. : (NOTES 613) how many enemies a second a level can let in at the most, part by part: the player stands at several places of the part, everything dies a second after it has come, and as many are asked for as there is room
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2:]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,places,secs])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;P.god=true;g.render=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(3,{});await new Promise(r=>setTimeout(r,3500));__sim(30,{});const R=D.rule,A=D.A();if(!R||D.isRaid&&D.isRaid())return null;let a=991;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const pts=[];for(let i=0;i<6000&&pts.length<900;i++){const x=(rnd()*2-1)*A.hx,y=(rnd()*2-1)*A.hy,[cx,cy]=g.cellOf(A.c[0]+x,A.c[1]+y);if(g.navValid(cx,cy)&&g.navFree(cx,cy))pts.push([x,y]);}const ys=pts.map(p=>p[1]).sort((p,q)=>p-q),cut=[ys[ys.length/3|0],ys[ys.length*2/3|0]];
 const partOf=(x,y)=>{if(R.place){const w=R.place(R.w(x,y,90));if(w===null||w<0||w>2)return -1;return w;}return y<cut[0]?0:y<cut[1]?1:2;};const out=[];
 for(let k=0;k<3;k++){const L=pts.filter(p=>partOf(...p)===k);if(!L.length){out.push(null);continue;}R.k=k;let asked=0,came=0,sec=0,mx=0,low=1e9;for(let n=0;n<places;n++){const [x,y]=L[Math.floor(rnd()*L.length)],w=R.w(x,y,0);P.pos.set(w.x,(R.floorAt?R.floorAt(x,y):w.y)+92,w.z);P.vel.set(0,0,0);g.flowTimer=0;for(const E of g.enemies){E.dead=E.remove=true;}__sim(6,{});let c=0;for(let t=0;t<secs*60;t++){P.health=P.maxHealth;P.dead=P.downed=false;R.k=k;g.toSpawn=1e6;g.outMax=1e6;const s0=g.spawned;for(let j=0;j<2;j++){if(g.aliveCount()<60){asked++;const q=g.spawned;g.spawnOne();c+=g.spawned-q;}}g.spawnTimer=9;g.fillN=-99;__sim(1,{});for(const E of g.enemies){if(E.isBoss)continue;E.__t=(E.__t||0)+1;if(E.__t>60)E.dead=E.remove=true;}if(t%120===0)await new Promise(r=>setTimeout(r,0));}came+=c;sec+=secs;const r=c/secs;mx=Math.max(mx,r);low=Math.min(low,r);}out.push([+(came/sec).toFixed(1),+low.toFixed(1),+mx.toFixed(1),L.length]);}
 return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for k in KEYS:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
            try:
                await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000); r = await pg.evaluate(JS, [k, 8, 6]); print(k, 'a second at the most, by part [mean, worst place, best place, places]:', r, flush=True)
            except Exception as e: print(k, 'FAIL', str(e)[-300:], flush=True)
            await b.close()
    s.shutdown()
asyncio.run(main())
