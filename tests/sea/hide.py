# hide.py DIST KEY "x,y x,y …"|auto:N [SECS] : places where one could hide from the horde (behind the houses, off the walking grid): how much it gets at one who stands there. auto:N finds N such places itself (levels with a Swim: R.sw). env PRE: js run first (g, D, P, R)
import asyncio, sys, re, os, http.server, threading, functools
from playwright.async_api import async_playwright
s0 = open(os.path.dirname(os.path.abspath(__file__)) + '/../review/perchall.py').read(); SET = re.search(r'SET = """(.*?)"""', s0, re.S).group(1); RUN = re.search(r'RUN = """(.*?)"""', s0, re.S).group(1)
DIST, KEY, L = sys.argv[1], sys.argv[2], [] if sys.argv[3][:4] == 'auto' else [tuple(map(float, q.split(','))) for q in sys.argv[3].split()]; SECS = float(sys.argv[4]) if len(sys.argv) > 4 else 20
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main(L):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__Meta && window.__levels)', timeout=240000); await pg.evaluate(SET, KEY)
        await pg.evaluate("(pre)=>{const g=__dmh,D=g.descent;(new Function('g','D','P','R',pre))(g,D,g.player,D.rule);__sim(5,{});}", os.environ.get('PRE', ''))
        if not L: L = await pg.evaluate("(N)=>{const g=__dmh,D=g.descent,A=D.A(),R=D.rule,S=R.sw,o={},O=[],c=[];for(let x=-A.hx;x<A.hx;x+=100)for(let y=-A.hy;y<A.hy;y+=100){const X=A.c[0]+x,Z=A.c[1]+y,[a,b]=g.cellOf(X,Z);if(g.navFree(a,b)||!g.navValid(a,b))continue;const h=R.T_.H(X,Z);if(S.roof(X,Z)-h>40)continue;const w=S.o.astray(x,y);if(Math.abs(w[0])+Math.abs(w[1])>1)continue;let d=1e9;for(let r=1;r<14;r++){let f=false;for(let q=0;q<16;q++){const [i,j]=g.cellOf(X+Math.cos(q*0.3927)*r*100,Z+Math.sin(q*0.3927)*r*100);if(g.navFree(i,j)){f=true;break;}}if(f){d=r;break;}}if(d>=4)c.push([x,y,d]);}for(let k=0;k<c.length*3&&O.length<N;k++){const q=c[Math.floor(((k*7919+13)%c.length))];if(O.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1500))continue;O.push(q);}return [[0,-1800]].concat(O.map(q=>[q[0],q[1]]));}", int(sys.argv[3][5:]))
        for x, y in L:
            u = await pg.evaluate(RUN, [x, y, 0, SECS]); e = await pg.evaluate("()=>{const g=__dmh,A=g.descent.A();return [Math.round(g.player.pos.x-A.c[0]),Math.round(g.player.pos.z-A.c[1])]}"); print(f'at {x:.0f},{y:.0f} (then at {e}): {u[0]}/min, {u[1]} near, {u[2]} alive [{u[4]}]', flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main(L))
