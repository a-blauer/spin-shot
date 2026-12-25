# fling.py DIST KEY N [pre js] [x0,x1,y0,y1] : throw the player about from all over the level and see whether he can end up somewhere there is no way back from
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, KEY, N = sys.argv[1], sys.argv[2], int(sys.argv[3]); PRE = sys.argv[4] if len(sys.argv) > 4 else ''; BOX = [float(q) for q in sys.argv[5].split(',')] if len(sys.argv) > 5 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,N,pre,box])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;P.god=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};g.render=()=>{};const R=D.rule,A=D.A(),T=A.terrain;__sim(30,{});(new Function('g','D','P','R','A',pre))(g,D,P,R,A);__sim(30,{});
 const KILL=()=>{for(const E of g.enemies)if(!E.isBoss)E.dead=E.remove=true;};const W=g.navW,H=g.navH;const flood=(x,z)=>{const F=new Uint8Array(W*H);let [cx,cy]=g.cellOf(x,z);const q=[[cx,cy]];F[cy*W+cx]=1;for(let h=0;h<q.length;h++){const [a,b]=q[h];for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=a+u,ny=b+v;if(nx<0||ny<0||nx>=W||ny>=H||F[ny*W+nx]||!g.navFree(nx,ny))continue;F[ny*W+nx]=1;q.push([nx,ny]);}}return [F,q];};
 const s=window.__from||P.pos;const [F,cells]=flood(s.x,s.z);const bad=[];let n=0;const okAt=(x,z)=>{const [cx,cy]=g.cellOf(x,z);for(let r=0;r<4;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const nx=cx+a,ny=cy+b;if(nx>=0&&ny>=0&&nx<W&&ny<H&&F[ny*W+nx])return r;}return 9;};
 for(let i=0;i<N;i++){const c=cells[Math.floor(Math.random()*cells.length)];const x=g.navOX+(c[0]+.5)*g.navCell,z=g.navOY+(c[1]+.5)*g.navCell;const lx=x-A.c[0],ly=z-A.c[1];if(box&&(lx<box[0]||lx>box[1]||ly<box[2]||ly>box[3])){i-=0.98;if(++n>400000)break;continue;}
  KILL();P.dead=false;P.health=P.maxHealth;P.pos.set(x,T.H(x,z)+95,z);P.vel.set(0,0,0);__sim(4,{});const a=Math.random()*6.283,v=700+Math.random()*1700;P.vel.set(Math.cos(a)*v,Math.random()*1000,Math.sin(a)*v);const from=[Math.round(lx),Math.round(ly)];const keys={};for(let t=0;t<12;t++){if(t%4===0){const b=Math.random()*6.283;keys.mx=Math.cos(b);keys.mz=Math.sin(b);keys.jump=Math.random()<.5?1:0;keys.dash=Math.random()<.4?1:0;}__sim(10,keys);}
  const r=okAt(P.pos.x,P.pos.z),h=T.H(P.pos.x,P.pos.z);if(r>2||P.pos.y<h-60)bad.push([from,[Math.round(P.pos.x-A.c[0]),Math.round(P.pos.z-A.c[1]),Math.round(P.pos.y-h)],Math.round(a*57.3),Math.round(v),r]);}
 return {key,cells:cells.length,N,bad:bad.length,list:bad.slice(0,40)};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], (e.stack or '')[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        print(json.dumps(await pg.evaluate(JS, [KEY, N, PRE, BOX]))); await b.close()
    s.shutdown()
asyncio.run(main())
