# dotctl.py DIST : does the number of dots follow the card's time as it should: a made-up card whose time is base * (0.35 + 0.65 s^2)
import asyncio, sys, http.server, threading, functools
from playwright.async_api import async_playwright
D = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 3440, 'height': 1440}); pg.set_default_timeout(300000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__dot)', timeout=300000)
        for asked in (True, False):
            r = await pg.evaluate("""(asked)=>{window.__perfTest=true;const C=__clk,P=__perf,D=__dot,S=[1,0.94,0.88,0.83,0.78,0.73,0.68];__dmh.render=()=>{};__setMode('play');C.ext=asked?{}:null;let q=[],gp=0;C.read=()=>{const v=q.length>3?q.shift():-1;return v;};D.i=0;D.gpu=0;D.wait=0;D.ok=0;D.hold=0;P.lv=0;P.slow=P.fast=P.ema=0;P.js=0.004;let t=0;const out=[];
              const run=(name,base,secs,js)=>{const a=D.i;let steps=0,was=D.i,T=0,slow=0,hist=[];P.js=js/1000;while(T<secs){const g=base*(0.35+0.65*S[D.i]*S[D.i])*(0.94+0.12*Math.random());q.push(g);const raw=Math.max(16.67,Math.ceil(Math.max(g,js)/16.67)*16.67)/1000;if(raw>0.02)slow++;__perfTick(raw);P.js=js/1000;T+=raw;if(D.i!==was){steps++;hist.push(T.toFixed(1)+'s:'+S[D.i]);was=D.i;}}out.push(name+': '+S[a]+' > '+S[D.i]+', '+steps+' steps, '+slow+' slow pictures, notch '+P.lv+' | '+hist.slice(0,14).join(' '));};
              run('light, 9 ms',9,6,4);run('a fight, 20 ms',20,10,6);run('calm again, 9 ms',9,12,4);run('a bit much, 15 ms',15,10,5);run('calm, 9 ms',9,12,4);run('very heavy, 34 ms',34,14,8);run('calm, 8 ms',8,40,4);run('the processor is slow, 24 ms, card 8',8,10,24);return out;}""", asked); print('the card can be asked' if asked else 'it cannot be asked'); [print('  ', x[:330]) for x in r]
        await b.close()
    s.shutdown()
asyncio.run(main())
