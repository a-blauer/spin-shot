# vsheet.py DIST OUTPREFIX REGEX [COLS CW CH PER] : every shape the town draws whose name fits, side by side, PER on a sheet (OUTPREFIX0.jpg …). env YAW PITCH
import asyncio, sys, json, base64, http.server, threading, functools, os
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
DIST,OUT,RE=sys.argv[1:4]; C,CW,CH,PER=[int(x) for x in (sys.argv[4:8] if len(sys.argv)>7 else (6,330,270,30))]
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(400000); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && !!window.__shapeSheet',timeout=120000)
        r=await pg.evaluate("""(re)=>{window.__dmhHold=true;const g=__dmh;g.godMode=true;__metaOff();__sim(5);g.villageRT.enter();__sim(5);window.requestAnimationFrame=()=>0;const S=new Map(),Rx=new RegExp(re);let sc=g.scene;while(sc.parent)sc=sc.parent;
          sc.traverse(o=>{const k=o.geometry&&o.geometry.userData&&o.geometry.userData.shape;if(k&&Rx.test(k)&&!/glow/.test(k)){const n=k.split('|')[0];if(!S.has(n))S.set(n,k);}});window.__K=[...S.values()];return __K;}""",RE); print(len(r),' '.join(x.split('|')[0] for x in r))
        for i in range(0,len(r),PER):
            d=await pg.evaluate("([i,n,c,w,h,y,p])=>__shapeSheet(__K.slice(i,i+n).map(k=>({shape:[k,null],label:k.split('|')[0],yaw:y,pitch:p})),c,w,h)",[i,PER,C,CW,CH,float(os.environ.get('YAW','0.7')),float(os.environ.get('PITCH','0.3'))]); open(f'{OUT}{i//PER}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        await b.close()
    s.shutdown()
asyncio.run(main())
