# does the ground carry you? slide.py DIST KEY N : at N random open places, (a) stand still 1 s, (b) run 0.6 s one way and let go; compared with flat ground
# env PRE: js run after entering the level (g, D, P, R), e.g. to open its gates
import asyncio, sys, json, http.server, threading, functools, random, os
from playwright.async_api import async_playwright
DIST, KEYS, N = sys.argv[1], sys.argv[2].split(','), int(sys.argv[3]); PORT = 0
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """([key,N,PRE])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;const L=__levels().find(q=>q.key===key);D.setLevel(L.n);D.enter(1);g.tip=()=>{};g.pickSpawn=()=>null;g.toSpawn=1e6;__sim(20,{});(new Function('g','D','P','R',PRE||''))(g,D,P,D.rule);__sim(5,{});const A=D.A(),T=A.terrain,c=A.c;let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;const out={still:[],coast:[],air:0,run:[],n:0};
 for(let t=0;t<N*20&&out.n<N;t++){const x=(R()*2-1)*A.hx,y=(R()*2-1)*A.hy,q=g.cellOf(c[0]+x,c[1]+y);if(!g.navFree(q[0],q[1]))continue;const sl=T.decks&&T.H(c[0]+x,c[1]+y)!==T.h(x,y)?0.01:T.slope(x,y);if(sl<0.04&&R()<0.8)continue;out.n++;for(const E of g.enemies)E.dead=E.remove=true;P.pos.set(c[0]+x,T.H(c[0]+x,c[1]+y)+100,c[1]+y);P.vel.set(0,0,0);P.yaw=R()*6.28;__sim(25,{});const a=P.pos.clone();__sim(60,{});const d=Math.hypot(P.pos.x-a.x,P.pos.z-a.z);if(d>2)out.still.push([Math.round(x),Math.round(y),+sl.toFixed(2),+d.toFixed(1)]);
  let air=0;for(let k=0;k<36;k++){__sim(1,{fwd:1});if(!P.grounded)air++;}const v=Math.hypot(P.vel.x,P.vel.z),b=P.pos.clone();if(air>6)out.air++;__sim(40,{});const co=Math.hypot(P.pos.x-b.x,P.pos.z-b.z);if(v>300)out.run.push(co);if(co>70)out.coast.push([Math.round(x),Math.round(y),+sl.toFixed(2),Math.round(co)]);}
 const m=out.run.sort((a,b)=>a-b);return {key,places:out.n,drifting:out.still.length,worst:out.still.sort((a,b)=>b[3]-a[3]).slice(0,5),coastMedian:Math.round(m[m.length>>1]),coastLong:out.coast.length,coastWorst:out.coast.sort((a,b)=>b[3]-a[3]).slice(0,5),mostlyInAir:out.air};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        for k in KEYS: print(json.dumps(await pg.evaluate(JS, [k, N, os.environ.get('PRE', '')])), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
