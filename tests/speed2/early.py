# early.py DIST KEY RUNS : (NOTES 616) the first four seconds of a level as the player sees them: the way from picture to picture, in both ways of loading (window.__noRun)
import asyncio, sys, os, re, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEY, RUNS = sys.argv[1], sys.argv[2], int(sys.argv[3]); src = open('/tmp/perf/real.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for r in range(RUNS):
            for no in (1, 0):
                b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 1000, 'height': 520}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200]))
                await pg.add_init_script(STUB + f';window.__noRun={no};'); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.mouse.click(300, 200)
                await pg.evaluate("()=>{const f=()=>{const c=document.getElementById('curtain'),on=c&&c.style.display==='block'&&!c.classList.contains('off');if(window.__rec&&on){}else if(window.__arm&&!on&&__dmh.phase==='Round'){window.__rec=true;window.__arm=false;window.__fr.length=0;}requestAnimationFrame(f);};f();}"); await pg.evaluate(SETUP, [KEY, '480']); await pg.evaluate('()=>{window.__arm=true;}'); await pg.wait_for_function('()=>window.__rec', timeout=300000); await pg.wait_for_timeout(4000)
                R = await pg.evaluate("()=>{window.__rec=false;return {fr:__fr,l:__loaded,n:__dmh.enemies.filter(E=>!E.dead).length};}"); F = R['fr']; g = [(F[i + 1][0] - F[i][0], F[i][0] - F[0][0]) for i in range(len(F) - 1)]; print('with the run' if not no else 'without     ', 'over 30 ms %2d, over 45 ms %2d, lost %4.0f ms | ' % (sum(x > 30 for x, _ in g), sum(x > 45 for x, _ in g), sum(x - 17 for x, _ in g if x > 17)), ' '.join('%.0f@%.1f' % (x, t / 1000) for x, t in sorted(g)[::-1][:9]), '| loading', round(R['l']['all']), 'ms, run', R['l'].get('run'), 'there', R['n'], flush=True); await b.close()
    s.shutdown()
asyncio.run(main())
