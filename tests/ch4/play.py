# play.py DIST LV OUTPREFIX t0,t1,... [dmg multiplier] : the bot plays; what is on the screen at those seconds
import asyncio, sys, json, http.server, threading, functools, re
from playwright.async_api import async_playwright
DIST=sys.argv[1]; LV=int(sys.argv[2]); OUT=sys.argv[3]; TS=[float(x) for x in sys.argv[4].split(',')]; MUL=float(sys.argv[5]) if len(sys.argv)>5 else 1
src=open('/tmp/w15/beh_bot.py').read(); SET=src.split('SET="""')[1].split('"""')[0].replace("g.render=()=>{};","window.__rn=g.render.bind(g);g.render=()=>{};"); BOT=open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], (e.stack or '')[:500], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000)
        await pg.evaluate(BOT); print(json.dumps(await pg.evaluate(SET, [LV, 900]))); await pg.evaluate("(m)=>{const B=setInterval(()=>{const E=__dmh.boss;if(E&&!E.__m){E.__m=1;const t=E.takeHit.bind(E);E.takeHit=(a,...r)=>t(a*m,...r);}},50);}", MUL)
        last = 0
        for i, t in enumerate(TS):
            r = await pg.evaluate("""([t])=>{const g=__dmh,P=g.player,D=g.descent,B=__bot;let n=0;while(g.time<t&&n++<40000){const E=g.boss;if(E&&!E.__m2){E.__m2=1;}__sim(1,B.input);P.health=Math.max(P.health,P.maxHealth*0.6);if(D.cleared||g.victory)break;}g.render=window.__rn;const R=D.raid;return [Math.round(g.time*10)/10,R&&R.ph,R&&R.act,g.boss?Math.round(g.boss.health/g.boss.maxHealth*100):0,R?R.mv.map(m=>m.k+':'+m.t.toFixed(1)).join(' '):'',g.enemies.filter(E=>!E.dead).length,D.cleared];}""", [t])
            print(i, json.dumps(r), flush=True); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}{i}.jpg', type='jpeg', quality=88); await pg.evaluate("()=>{__dmh.render=()=>{};}")
        await b.close()
    s.shutdown()
asyncio.run(main())
