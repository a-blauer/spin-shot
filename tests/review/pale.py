# pale.py DIST KEY...: shapes with bark whose light corners are too light to be given any (max of the colour >= 0.71 and it would else have it)
import asyncio, sys, http.server, threading, functools, json, os
from playwright.async_api import async_playwright
DIST=sys.argv[1]; KEYS=sys.argv[2:]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS="""async(key)=>{const g=__dmh,D=g.descent,P=g.player;window.__dmhHold=true;g.godMode=true;P.god=true;Object.defineProperty(__dmh,'perfLv',{get:()=>0,set(){},configurable:true});D.setLevel(__levels().find(q=>q.key===key).id-0||0);return 1}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    src=open('/tmp/w33/rev.py').read(); i=src.index('ENTER = """')+11; j=src.index('"""',i); ENTER=src[i:j]%'0'
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for k in KEYS:
            pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(600000)
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels',timeout=240000)
            await pg.evaluate(ENTER,[k,''])
            r=await pg.evaluate("""()=>{const W=__dmh.world,G=W.constructor.PRIM_GEOS,out=[],B=/^(wtrunk|btrunk|rdrown|wlog|wbough|blimb|boak|boaklimb|owall|owroot|doak|wstump|groot|rroot|crootw|courtroot|wknot|varch|cbough|crim|knfeet|knrun|thlog|tendr|drootw|rwood)/;const seen=new Set();for(const [key,all] of W.inst){const geo=G[+key.split('|')[0]];if(!geo||!geo.userData.shape)continue;const nm=geo.userData.shape;if(!B.test(nm)||seen.has(nm))continue;seen.add(nm);const c=geo.attributes.color;if(!c)continue;let n=0,m=0,h={};for(let i=0;i<c.count;i++){const r=c.getX(i),gg=c.getY(i),b=c.getZ(i),M=Math.max(r,gg,b),d=M-Math.min(r,gg,b);m++;if(M>=0.69&&(d<0.56*M||(gg>r&&b<r*1.1))){n++;const k=[r,gg,b].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');h[k]=(h[k]||0)+1}}let tn=0;for(const q of all){const t=q.c||q.tint;if(t)tn++}if(n)out.push([nm,Math.round(100*n/m),Object.entries(h).sort((a,b)=>b[1]-a[1]).slice(0,4).map(q=>q.join(':')).join(' ')])}return out.sort((a,b)=>b[1]-a[1])}""")
            print('==',k); [print('  ',*q) for q in r[:14]]
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
