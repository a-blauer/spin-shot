# backstep.py DIST : every level and its boss with steps of less than no time, of none, and very long ones (what a browser can hand out around a stall): does the program always come back, and is everything still in its place after
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; KEYS = sys.argv[2] if len(sys.argv) > 2 else 'all'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        async def page():
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); return pg
        pg = await page(); ks = await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')
        for k in ks:
            try:
                r = await asyncio.wait_for(pg.evaluate("""async(key)=>{const g=__dmh,D=g.descent,P=g.player;window.__dmhHold=true;__metaOff();g.godMode=true;g.render=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);const idle={fwd:0,right:0,lookX:0,lookY:0,choice:[0,0,0,0]};const st=(dt)=>g.step(dt,{...idle,choice:[0,0,0,0]});__sim(40,()=>({}));
                 const bad=()=>[P.pos,...g.enemies.map(e=>e.pos)].filter(v=>!Number.isFinite(v.x+v.y+v.z)).length;const D3=[-0.0146,-0.05,0,0.001,0.016,-0.001,0.05,-0.03,0.016];for(const d of D3)st(d);const a=bad();if(!D.isRaid()){try{D.spawnBoss();}catch(e){}}else if(D.raid&&D.raid.begin)try{D.raid.begin();}catch(e){}__sim(60,()=>({}));for(let k=0;k<6;k++){for(const d of D3)st(d);__sim(50,()=>({}));P.health=P.maxHealth;}return [a,bad(),g.boss?g.boss.boss&&g.boss.boss.name:'-'];}""", k), 60)
                print('%-10s %s' % (k, r), flush=True)
            except asyncio.TimeoutError: print('%-10s STUCK' % k, flush=True); pg = await page()
        await b.close()
    s.shutdown()
asyncio.run(main())
