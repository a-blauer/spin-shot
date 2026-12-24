import asyncio,http.server,threading,functools,random,json,sys
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory='/tmp/fldist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(600000); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        print(await pg.evaluate("""()=>{const g=__dmh;window.requestAnimationFrame=()=>0;window.__dmhHold=true;g.godMode=true;g.descent.setLevel(5);g.descent.enter(1);const P=g.player,V=P.pos.constructor,worst=[];const test=(E,nm)=>{E.emerge=0;let wr=0,wt=0,wb=0;for(let i=0;i<150;i++){if(E.dead)break;E.health=E.maxHealth;if(i%20===5)E.lungeT=.3;__sim(1,{});const B=E.puppet;if(!B.hitReady||!B.hitReady()||!B.feet)return;const h=B.hitBound();const r0=Math.max(B.heightCm||120,(E.hitR||E.radius)*2.4)*1.1+40;wr=Math.max(wr,h.r/r0);wt=Math.max(wt,(h.y1-B.feet.y)/((B.heightCm||120)*1.7+80));wb=Math.max(wb,(B.feet.y-h.y0)/80);}worst.push([nm,+wr.toFixed(2),+wt.toFixed(2),+wb.toFixed(2)]);E.dead=true;E.remove=true;__sim(1,{});};
          const seen={};for(let i=0;i<g.data.enemies.length;i++){const D=g.data.enemies[i];if(seen[D.art])continue;seen[D.art]=1;const E=g.spawnEnemy(i,P.pos.clone().add(new V(600,0,0)),false,-1,1,1,0,false);if(E)test(E,D.art);if(Object.keys(seen).length>40)break;}
          for(let i=0;i<g.data.bosses.length;i++){const E=g.spawnEnemy(0,P.pos.clone().add(new V(900,0,0)),false,i,1,1,0,false);if(E)test(E,g.data.bosses[i].art);}
          return JSON.stringify({maxR:worst.slice().sort((a,b)=>b[1]-a[1]).slice(0,6),maxT:worst.slice().sort((a,b)=>b[2]-a[2]).slice(0,5),maxB:worst.slice().sort((a,b)=>b[3]-a[3]).slice(0,5),n:worst.length});}"""))
        await b.close()
    s.shutdown()
asyncio.run(main())
