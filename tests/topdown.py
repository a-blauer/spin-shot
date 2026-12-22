# a plan of each level's walking grid with the rule's things on it: topdown.py lv,lv
import asyncio, sys, json, http.server, threading, functools, random
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':320,'height':180}); await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        for lv in [int(x) for x in sys.argv[1].split(',')]:
            r=json.loads(await pg.evaluate("""(lv)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;D.setLevel(lv);D.enter(1);__sim(5,{});const A=D.A(),out=[];for(let y=A.hy-50;y>-A.hy;y-=100){let s='';for(let x=-A.hx+50;x<A.hx;x+=100){const [i,j]=g.cellOf(A.c[0]+x,A.c[1]+y);s+=!g.navFree(i,j)?'#':g.navDist[j*g.navW+i]<1e8?'.':'o';}out.push(s);}return JSON.stringify({hx:A.hx,hy:A.hy,out,T:D.rule?D.rule.T.map(t=>[t.x,t.y]):[]})}""",lv))
            k=7; W=len(r['out'][0]); H=len(r['out']); im=Image.new('RGB',(W*k+60,H*k+30),'white'); d=ImageDraw.Draw(im)
            for j,row in enumerate(r['out']):
                for i,c in enumerate(row): d.rectangle([60+i*k,j*k,60+i*k+k-1,j*k+k-1],fill={'#':(60,60,70),'.':(225,230,215),'o':(240,150,150)}[c])
            for y in range(-5000,6000,1000): Y=(r['hy']-y)/100*k; d.line([60,Y,60+W*k,Y],fill=(120,160,255)); d.text((4,Y-6),str(y),fill='black')
            for x in range(-5000,6000,1000): X=60+(x+r['hx'])/100*k; d.line([X,0,X,H*k],fill=(120,160,255)); d.text((X-14,H*k+6),str(x),fill='black')
            for x,y in r['T']: X=60+(x+r['hx'])/100*k; Y=(r['hy']-y)/100*k; d.ellipse([X-6,Y-6,X+6,Y+6],fill=(220,30,30))
            im.save(f'out/rl/map{lv}.png')
        await b.close()
    s.shutdown()
asyncio.run(main())
