# whoblocks.py DIST KEY "x,y;x,y" : who shuts these cells of the walking grid while the level is built (stack of the call)
import asyncio, sys, http.server, threading, functools, json
from playwright.async_api import async_playwright
D,K,PT=sys.argv[1:4]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS="""async([key,pts])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;P.god=true;g.render=()=>{};const C=[];const f=g._navBlock.bind(g);g._navBlock=function(...a){C.push([a,(new Error().stack||'').split('\\n').slice(2,7).map(s=>s.trim().slice(0,70)).join(' < ')]);return f(...a);};
 const L=__levels().find(q=>q.key===key);D.setLevel(L.n);D.enter(1);__sim(3,{});await new Promise(r=>setTimeout(r,4000));__sim(30,{});const a=D.A();const log=[];pts.forEach(([x,y],i)=>{const X=a.c[0]+x,Y=a.c[1]+y;for(const [q,st] of C)if(q[0]-90<X&&q[3]+90>X&&q[1]-90<Y&&q[4]+90>Y)log.push([i,'box',[q[0]-a.c[0],q[1]-a.c[1],q[3]-a.c[0],q[4]-a.c[1]].map(Math.round).join(),'z',Math.round(q[2]),Math.round(q[5]),'d',q[6],st].join(' '));});const cells=pts.map(([x,y])=>{const [i,j]=g.cellOf(a.c[0]+x,a.c[1]+y);return j*g.navW+i;});return {after:cells.map(c=>g.navBlock[c]),calls:C.length,log:log.slice(0,24)};}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=D)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=await b.new_page(viewport={'width':160,'height':90}); pg.set_default_timeout(300000); pg.on('pageerror',lambda e:print('[pe]',str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)',timeout=300000)
        r=await pg.evaluate(JS,[K,[[float(v) for v in q.split(',')] for q in PT.split(';')]]); print(json.dumps({k:v for k,v in r.items() if k!='log'})); [print(l[:420]) for l in r['log']]; await b.close()
    s.shutdown()
asyncio.run(main())
