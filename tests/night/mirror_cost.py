# cost.py DIST KEY,KEY : what a picture of the standing world costs (no enemies): draws and triangles of the scene and of the shadow pictures, from nine places on the way, in four directions
import asyncio, sys, re, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, KEYS = sys.argv[1:3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async()=>{const g=__dmh,D=g.descent,P=g.player,A=D.A(),r=g.renderer,c=g.camera,T=__THREE,out=[];window.__dmhHold=true;D.rule.over(1,-1,false);D.stageN=0;g.toSpawn=0;g.pickSpawn=()=>null;for(const E of g.enemies)if(!E.dead){E.kin={};E.kill(P,false);}__sim(40,()=>({}));
 const uc=P.updateCamera;P.updateCamera=()=>{};const H=(x,y)=>A.terrain?A.terrain.H(x,y):(A.floor?A.floor:0);const ys=[];const b=A.b||A.half||null;const y0=-9000,y1=9000;let worst=[0],sum=0,n=0,wc=[0],sc=0;
 for(let i=0;i<9;i++)for(let q=0;q<4;q++){const y=y0+(y1-y0)*i/8,X=A.c[0],Z=A.c[1]+y;let h=0;try{h=H(X,Z);}catch(e){}if(!isFinite(h))h=0;const a=q*Math.PI/2;c.position.set(X,h+150,Z);c.up.set(0,1,0);c.lookAt(X+Math.sin(a)*1000,h+190,Z+Math.cos(a)*1000);c.updateMatrixWorld(true);g.render();r.info.autoReset=false;r.info.reset();g.render();const t=Math.round(r.info.render.triangles/1000),k=r.info.render.calls;r.info.autoReset=true;if(t>worst[0])worst=[t,k,Math.round(y),q*90];if(k>wc[0])wc=[k,t,Math.round(y),q*90];sum+=t;sc+=k;n++;}
 P.updateCamera=uc;return {worst,mostDraws:wc,mean:Math.round(sum/n),meanDraws:Math.round(sc/n)};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for k in KEYS.split(','):
            pg = await b.new_page(viewport={'width': 400, 'height': 168}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000)
            await pg.evaluate(ENTER, [k, '']); await pg.evaluate("()=>__sim(30,()=>({}))"); print(k, json.dumps(await pg.evaluate(JS)), flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
