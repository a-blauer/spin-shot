# the same save, the same level, several goes: ab.py DIST lv reps port   (the save as it stood when level lv was first tried)
import asyncio, sys, json, os, http.server, threading, functools, re
from playwright.async_api import async_playwright
DIST, LV, REPS, PORT = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); MODE = sys.argv[5] if len(sys.argv) > 5 else ''
src = open('/home/claude/dmh-test/bot/drive.py').read()
def grab(n): return re.search(n + r' = r"""(.*?)"""', src, re.S).group(1)
META, CHUNK, START = grab('META'), grab('CHUNK'), grab('START'); BOT = open('/home/claude/dmh-test/bot/bot.js').read()
recs = [json.loads(l) for f in ('c2', 'c3') for l in open(f'/home/claude/dmh-test/bot/{f}.jsonl')]; recs = [r for r in recs if r.get('save') and 'res' in r]
i = next(k for k, r in enumerate(recs) if r['lv'] == LV); save = recs[max(0, i - 1)]['save'] if LV > 1 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling'])
        pg = await b.new_page(viewport={'width': 480, 'height': 270}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200] + (e.stack or '')[:200]))
        for rep in range(REPS):
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__mods && window.__Meta', timeout=240000)
            if save: await pg.evaluate('(s) => __Meta.importSave(s)', save); await pg.reload(); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__mods && window.__Meta', timeout=240000)
            await pg.evaluate('(() => { __metaOff(); __Meta.setCreated && __Meta.setCreated(); })()'); await pg.add_script_tag(content=BOT); await pg.evaluate(META)
            await pg.evaluate(START + f'({LV}, "gunner")'); await pg.add_script_tag(content=BOT); await pg.evaluate('__bot.reset()')
            if MODE == 'god': await pg.evaluate('__dmh.godMode = true')
            if MODE == 'nm': await pg.evaluate('__dmh.descent.nightmare = true')
            await pg.evaluate("""(()=>{const P=__dmh.player,f=P.receiveDamage;window.__src={};P.receiveDamage=function(d,s,...r){const h=P.health+(P.shield||0);const o=f.call(this,d,s,...r);const k=(s&&(s.who||s.name||(s.def&&s.def.name)||(s.label)))||(s&&s.constructor&&s.constructor.name)||'?';const l=h-P.health-(P.shield||0);const q=__src[k]||(__src[k]=[0,0]);if(l>0){q[0]++;q[1]+=Math.round(l);}return o;};})()"""); t0 = await pg.evaluate('__dmh.time'); al = []; res = '?'; wall = 0; hp = []
            while True:
                r = await pg.evaluate(CHUNK + '(120)'); wall += r['ms']; al.append(r['alive']); hp.append(r['hp'] / max(1, r['maxHp'])); el = r['t'] - t0
                if r['over']: res = 'died'; break
                if r['cleared']: res = 'cleared'; break
                if el > 900: res = 'timeout'; break
            mid = al[5:-3] or [0]
            print('SRC', LV, await pg.evaluate('JSON.stringify([__dmh.player.maxHealth,Object.entries(__src).sort((a,b)=>b[1][1]-a[1][1]).slice(0,8)])'),flush=True)
            print(json.dumps({'dist': DIST[-3:], 'lv': LV, 'res': res, 'sec': round(el), 'kills': r['kills'], 'kpm': round(r['kills'] / el * 60), 'crowd': round(sum(mid) / len(mid), 1), 'thin%': round(100 * sum(a < 12 for a in mid) / len(mid)), 'minhp': round(min(hp), 2), 'avghp': round(sum(hp) / len(hp), 2), 'ms/frame': round(wall / (el * 60), 2), 'spores': r['sporesRun'], 'errs': errs[-2:]}), flush=True); errs.clear()
        await b.close()
    s.shutdown()
asyncio.run(main())
