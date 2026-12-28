import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
src=open('/tmp/w33/perchall.py').read(); ns={}; exec(src[src.index('SET = """'):src.index('async def main')], ns)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS="""([x,y,z])=>{const g=__dmh,D=g.descent,A=D.A(),P=g.player,h=A.terrain?A.terrain.h(x,y):0;P.pos.set(A.c[0]+x,h+z+92,A.c[1]+y);P.vel.set(0,0,0);const o=[];for(let i=0;i<1500;i++){P.health=P.maxHealth;__sim(1,{});if(i%250===249){const R=D.rule,q=R.pch&&R.pch[0];o.push([Math.round(P.pos.y-90-h),R.constructor.name,R.on,R.host,q&&[+q.t.toFixed(1),q.up,q.n],R.perched&&R.perched(P.pos),g.enemies.filter(E=>!E.dead).map(E=>[E.ai,Math.round(Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z)),Math.round(E.pos.y-E.half-(P.pos.y-90)),E.grounded?1:0,E.collides!==false?1:0]).sort((a,b)=>a[1]-b[1]).slice(0,6),(R.leaps||[]).length]);}}return o;}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/tmp/w33/dist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':160,'height':90}); pg.set_default_timeout(300000); pg.on('pageerror',lambda e:print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta && window.__levels',timeout=240000); await pg.evaluate(ns['SET'],sys.argv[1])
        for a in sys.argv[2:]:
            for q in await pg.evaluate(JS,[float(v) for v in a.split(',')]): print(json.dumps(q)[:420])
            print()
        await b.close()
    s.shutdown()
asyncio.run(main())
