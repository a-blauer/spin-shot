# film.py OUT.jpg cfg.json [js file] : strips of frames of reloads. cfg: [{gun:name|idx,left:0,f:[...]}]
import asyncio, sys, json, os, http.server, threading, functools, random, base64
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000); OUT=sys.argv[1]; CFG=json.load(open(sys.argv[2])); DIST=os.environ.get('DIST','/tmp/fldist'); SCR=open(sys.argv[3] if len(sys.argv)>3 else '/tmp/mb/film.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        c = await b.new_context(viewport={'width': 960, 'height': 540}); pg = await c.new_page(); pg.set_default_timeout(560000)
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:700], flush=True)); pg.on('console', lambda m: print('['+m.type+']', m.text[:3000], flush=True) if m.type=='error' and '404' not in m.text and 'ERR_' not in m.text and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None)
        await c.add_init_script('if(!localStorage.getItem("__m")){const S=' + open('/tmp/menus_state.json').read() + ';for(const k in S)localStorage.setItem(k,S[k]);localStorage.setItem("__m","1")}')
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__goVillage', timeout=240000)
        await pg.evaluate("async()=>{document.getElementById('title').style.display='none';document.getElementById('locker').style.display='none';await __goVillage();__setMode('play');window.__dmhHold=true;const g=__dmh,V=g.villageRT,[x,z]=V.w(-3900,912);g.player.pos.set(x,120,z);__sim(30);}")
        r = await pg.evaluate("async(cfg)=>{window.__film=cfg;" + SCR + "}", CFG)
        if isinstance(r,str) and r.startswith('data:'): open(OUT,'wb').write(base64.b64decode(r.split(',')[1]))
        else: print(json.dumps(r))
        await b.close()
    s.shutdown()
asyncio.run(main())
