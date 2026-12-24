# how many there are and how close: dens.py DIST LEVEL RATE SECS. The same bot in any build: it walks at a player's pace toward the thickest of them (or the ram, R.bot) and kills RATE a second, nearest first
import asyncio, sys, json, http.server, threading, functools, random
from playwright.async_api import async_playwright
DIST, LV, RATE, SECS = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]); PORT = random.randint(20000, 40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """([lv,rate,secs])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;D.setLevel(lv);D.enter(1);g.tip=()=>{};__sim(30,{});const R=D.raid||D.rule,A=D.A();let acc=0,rows=[],s={al:0,n6:0,n12:0,n20:0,k:0,near:0},killed=0,far=0;const V=__THREE.Vector3;
 for(let t=0;t<secs;t+=0.25){__sim(15,{});if(D.cleared||g.phase!=='Round')break;acc+=rate*0.25;const L=g.enemies.filter(E=>!E.dead&&!E.remote&&!E.isBoss);const d=(E)=>Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z);L.sort((a,b)=>d(a)-d(b));s.al+=L.length;s.n6+=L.filter(E=>d(E)<600).length;s.n12+=L.filter(E=>d(E)<1200).length;s.n20+=L.filter(E=>d(E)<2000).length;s.k++;
  while(acc>=1&&L.length&&d(L[0])<1800){acc--;const E=L.shift();E.takeHit(1e9,P.pos,new V(0,0,1),false);killed++;}acc=Math.min(acc,2);
  const m=R&&R.bot?R.bot():R&&R.ram?R.ram.position:L.length?L[Math.min(L.length-1,6)].pos:P.pos;let dx=m.x-P.pos.x,dz=m.z-P.pos.z,l=Math.hypot(dx,dz);if(l>420){const st=Math.min(l-400,150);let best=null;for(const a of [0,0.5,-0.5,1,-1,1.6,-1.6]){const x=P.pos.x+(dx*Math.cos(a)-dz*Math.sin(a))/l*st,z=P.pos.z+(dx*Math.sin(a)+dz*Math.cos(a))/l*st,c=g.cellOf(x,z);if(g.navFree(c[0],c[1])){best=[x,z];break;}}if(best){P.pos.x=best[0];P.pos.z=best[1];P.pos.y=(A.terrain?A.terrain.H(best[0],best[1]):0)+95;}}P.vel.set(0,0,0);
  if(Math.abs((t%15))<0.01){rows.push([t,g.killed+'/'+g.toSpawn,'alive '+(s.al/s.k).toFixed(0),'<6m '+(s.n6/s.k).toFixed(1),'<12m '+(s.n12/s.k).toFixed(1),'<20m '+(s.n20/s.k).toFixed(1),'cap '+(g.capNow?g.capNow():'?')]);s={al:0,n6:0,n12:0,n20:0,k:0};}}
 return {level:D.level.name,hx:A.hx,hy:A.hy,killed:g.killed,own:killed,toSpawn:g.toSpawn,rows};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        r = await pg.evaluate(JS, [LV, RATE, SECS]); print(r['level'], r['hx'], r['hy'], 'killed', r['killed'], 'own', r['own'], 'of', r['toSpawn']); [print(' ', x) for x in r['rows']]; await b.close()
    s.shutdown()
asyncio.run(main())
