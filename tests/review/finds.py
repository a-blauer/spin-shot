# finds.py DIST OUT : pieces of clothing and a gun picked up in a level (the cards at the side), then the recap with them; how long each pick-up held the game up
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, OUT = sys.argv[1:3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1600, 'height': 800}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], (e.stack or '')[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta')
        await pg.evaluate("()=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<5;k++)M.clearLevel(k);M.setLevelPick(3);window.__dmhHold=true;__beginRun();const g=__dmh;g.godMode=true;__sim(20,{});}"); await pg.wait_for_timeout(800)
        r = await pg.evaluate("""()=>{const P=__dmh.player,o=[];const pool=__cosPool('gate'),L=['hat','outfit','back','boots'].map(s=>pool.find(k=>k.startsWith(s+':'))).filter(Boolean);for(const k of L){const t=performance.now();__lootGrant(P,{kind:'cos',id:k,name:k.split(':')[1]});o.push([k,Math.round(performance.now()-t)]);}const t=performance.now();__lootGrant(P,{kind:'gun',id:'Homesteader',name:'Homesteader'});o.push(['gun',Math.round(performance.now()-t)]);return o;}"""); print('held up, ms:', r, flush=True)
        await pg.wait_for_timeout(9000); await pg.evaluate("()=>{const st=window.setTimeout;window.setTimeout=(f,t,...a)=>st(f,t===3500||t===4000||t===6000||t===6500?t*8:t,...a);const P=__dmh.player;const pool=__cosPool(\"gate\"),L=[\"face\",\"shoulder\",\"beard\"].map(s=>pool.find(k=>k.startsWith(s+\":\"))).filter(Boolean);for(const k of L)__lootGrant(P,{kind:\"cos\",id:k,name:k.split(\":\")[1]});__lootGrant(P,{kind:\"gun\",id:\"Mammoth\",name:\"Mammoth\"});}"); await pg.wait_for_timeout(2500); await pg.screenshot(path=OUT + "_cards.jpg", type='jpeg', quality=88)
        await pg.evaluate("()=>{const g=__dmh;g.victory=true;g.levelDone=true;}"); await pg.wait_for_timeout(3500); await pg.screenshot(path=OUT + '_recap.jpg', type='jpeg', quality=88); await b.close()
    s.shutdown()
asyncio.run(main())
