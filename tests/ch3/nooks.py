# nooks.py DIST KEYS [pre js] : the closed-off bits of open ground inside a level, how big and where
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST = sys.argv[1]; PRE = sys.argv[3] if len(sys.argv) > 3 else ''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,pre])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;P.god=true;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);g.tip=()=>{};g.render=()=>{};const R=D.rule,A=D.A();__sim(30,{});(new Function('g','D','P','R','A',pre))(g,D,P,R,A);__sim(40,{});g.narrowDirty=true;g.navRebuild(P.pos);const W=g.navW,L=g.navLab,Z=g.navSize,acc=Z.map(()=>[0,0]);const w=g._navWin(...g.cellOf(P.pos.x,P.pos.z));for(let y=w[1];y<=w[3];y++)for(let x=w[0];x<=w[2];x++){const q=L[y*W+x];if(q){acc[q][0]+=x;acc[q][1]+=y;}}
 const out=[];for(let k=1;k<Z.length;k++){const x=g.navOX+(acc[k][0]/Z[k]+.5)*g.navCell-A.c[0],y=g.navOY+(acc[k][1]/Z[k]+.5)*g.navCell-A.c[1];out.push([Z[k],Math.round(x),Math.round(y)]);}out.sort((a,b)=>b[0]-a[0]);return {key,big:out.filter(q=>q[0]>=45),nooks:out.filter(q=>q[0]<45&&Math.abs(q[1])<A.hx&&Math.abs(q[2])<A.hy).slice(0,60)};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], (e.stack or '')[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=240000)
        for k in sys.argv[2].split(','): print(json.dumps(await pg.evaluate(JS, [k, PRE])), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
