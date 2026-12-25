# what the bot sees in a fight, HUD and all: film.py DIST LV OUT N EVERY FROM [HPK]
import asyncio, sys, json, os, http.server, threading, functools, time
from playwright.async_api import async_playwright
DIST=sys.argv[1]; LV=int(sys.argv[2]); OUT=sys.argv[3]; N=int(sys.argv[4]); EV=float(sys.argv[5]); FROM=float(sys.argv[6]); HPK=float(sys.argv[7]) if len(sys.argv)>7 else 1
BOT=open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src=open('/home/claude/spin-shot/tests/ch2/beh_bot.py').read(); a=src.index('SET='); b=src.index('STEP='); exec(src[a:b])
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': int(os.environ.get('W','960')), 'height': int(os.environ.get('H','540'))}); pg.set_default_timeout(600000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], (e.stack or '')[:500], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000)
        await pg.add_style_tag(content='body{margin:0}'); await pg.evaluate(BOT); await pg.evaluate(SET.replace('g.render=()=>{};',''), [LV, 900])
        ST="""([sec,k])=>{const g=__dmh,P=g.player,D=g.descent,B=__bot,rn=g.render;g.render=()=>{};for(let t=0;t<sec*60;t++){__sim(1,B.input);P.health=P.maxHealth;if(k!==1&&g.boss&&!g.boss.__k){g.boss.__k=1;g.boss.health*=k;g.boss.maxHealth*=k;}}g.render=rn;const R=D.raid;return [Math.round(g.time),R?R.ph:-1,R?R.act:-1,R?R.mv.map(m=>m.k+':'+m.t.toFixed(1)).join(' '):'',g.boss?Math.round(g.boss.health/g.boss.maxHealth*100):-1,D.cleared?1:0];}"""
        if FROM>0: await pg.evaluate(ST,[FROM,HPK])
        for i in range(N):
            r = await pg.evaluate(ST,[EV,HPK]); await pg.wait_for_timeout(250); await pg.screenshot(path=f'{OUT}{i}.jpg', type='jpeg', quality=85); print(i, json.dumps(r), flush=True)
            if r[5] and i>2: break
        await b.close()
    s.shutdown()
asyncio.run(main())
