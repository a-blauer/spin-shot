# missing.py DIST [KEY|all] (all: every level instead of every gun) : every file the game asks for and does not get, while each gun is taken in hand, fired and reloaded (and the title, the town and one level are loaded)
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]; KEY = sys.argv[2] if len(sys.argv) > 2 else 'kingsroad'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(900000); now = ['load']; seen = {}
        def got(r):
            if r.status >= 400 and '127.0.0.1' in r.url: seen.setdefault(r.url.split('/', 3)[-1], (r.status, now[0]))
        pg.on('response', got); pg.on('pageerror', lambda e: print('[pe]', now[0], str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        if KEY == 'all':
            await pg.evaluate("()=>{window.__dmhHold=true;__metaOff();const g=__dmh;g.godMode=true;window.__rr=g.render.bind(g);g.render=()=>{};window.__diffTest&&__diffTest.setDifficulty(0);}"); ks = await pg.evaluate("()=>__levels().map(q=>[q.n,q.key])")
            for n, k in ks:
                now[0] = k; await pg.evaluate("([n])=>{const g=__dmh;g.descent.setLevel(n);g.descent.enter(1);__sim(200,()=>({fire:true}));window.__rr();}", [n]); await pg.wait_for_timeout(300); print(k, len(seen), end=' ', flush=True)
            print(); print(len(ks), 'levels;', 'missing:', seen or 'nothing'); await b.close(); s.shutdown(); return
        names = await pg.evaluate("""([key])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent;g.godMode=true;window.__rr=g.render.bind(g);g.render=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(20,()=>({}));return __DATA.weapons.map((w,i)=>[i,w.name]);}""", [KEY])
        for i, n in names:
            now[0] = n; await pg.evaluate("""([i])=>{const g=__dmh,P=g.player;P.weapons[0].def=i;P.active=0;P.recompute();P.refillAll();g.vm.setWeapon(i,0,false);__sim(30,()=>({fire:true}));__sim(4,()=>({}));P.weapons[0].clip=1;P.weapons[0].mag=1;P.startReload&&P.startReload();__sim(150,()=>({}));window.__rr();}""", [i]); await pg.wait_for_timeout(120)
        print(len(names), 'guns;', 'missing:', seen or 'nothing'); await b.close()
    s.shutdown()
asyncio.run(main())
