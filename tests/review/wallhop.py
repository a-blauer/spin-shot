# wallhop.py DIST KEY "x,y,yaw" : how high a player gets who keeps bouncing off the wall in front of him, with every jump he has
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(600000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        for spec in sys.argv[2:]:
            key, xy = spec.split('|'); x, y, yaw = map(float, xy.split(','))
            print(key, xy, await pg.evaluate("""([key,x,y,yaw])=>{const g=__dmh,D=g.descent,P=g.player;window.__dmhHold=true;__metaOff();g.godMode=true;g.render=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(3,{});g.toSpawn=0;for(const E of g.enemies)E.remove=true;const A=D.A(),h=A.terrain?A.terrain.h(x,y):0;P.pos.set(A.c[0]+x,h+95,A.c[1]+y);P.vel.set(0,0,0);P.yaw=yaw;P.pitch=0;__sim(20,{});const y0=P.pos.y;let top=0,hops=0,last=0;for(let i=0;i<900;i++){const touch=P.wallTouchN&&g.time-(P.wallTouchT||-9)<0.1;let j=0;if(P.grounded&&i-last>10){j=1;last=i;}else if(touch&&g.time>(P.wallKickT||0)&&P.vel.y<200){j=1;last=i;hops++;}else if(!P.grounded&&P.airJumps>0&&P.vel.y<-150&&i-last>12){j=1;last=i;}P.yaw=yaw;__sim(1,()=>({fwd:1,right:0,jump:j}));top=Math.max(top,P.pos.y-y0);}return {highest:Math.round(top),bounces:hops};}""", [key, x, y, yaw]), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
