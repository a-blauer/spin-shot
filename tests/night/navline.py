# navline.py DIST KEY "GO js (R,g)=>.." "px,py" "x0,y0,x1,y1" : the way-finding along a line, after GO, with the player at px,py
import asyncio, sys, http.server, threading, functools, json
from playwright.async_api import async_playwright
D,K,GO,PP,LN=sys.argv[1:6]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS="""async([key,go,pp,ln])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;P.god=true;g.render=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(3,{});await new Promise(r=>setTimeout(r,4000));__sim(30,{});const R=D.rule;(new Function('return ('+go+')'))()(R,g);__sim(30,{});const w=R.w(pp[0],pp[1],0);P.pos.set(w.x,(R.floorAt?R.floorAt(...pp):w.y)+95,w.z);P.vel.set(0,0,0);g.flowTimer=0;__sim(60,{});const out=[];for(let i=0;i<=24;i++){const t=i/24,x=ln[0]+(ln[2]-ln[0])*t,y=ln[1]+(ln[3]-ln[1])*t,q=R.w(x,y,0),[cx,cy]=g.cellOf(q.x,q.z),c=cy*g.navW+cx;out.push([Math.round(x),Math.round(y),'block',g.navBlock[c],'dist',g.navDist[c]>=1e9?'-':g.navDist[c],'free',g.navFree(cx,cy)?1:0,'floor',R.floorAt?Math.round(R.floorAt(x,y)):0].join(' '));}const [lx,ly]=R.loc(P.pos);return {p:[Math.round(lx),Math.round(ly),Math.round(P.pos.y)],out,narrow:g.navNarrow?1:0};}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=D)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=await b.new_page(viewport={'width':160,'height':90}); pg.set_default_timeout(300000); pg.on('pageerror',lambda e:print('[pe]',str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)',timeout=300000)
        r=await pg.evaluate(JS,[K,GO,[float(x) for x in PP.split(',')],[float(x) for x in LN.split(',')]]); print('player',r['p']); print('\n'.join(r['out'])); await b.close()
    s.shutdown()
asyncio.run(main())
