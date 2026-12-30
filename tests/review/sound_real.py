"""The real sound engine under the bot: any errors, how many sounds at once, does the stepping back come back?"""
import os, sys, json, asyncio, http.server, threading, functools; sys.path.insert(0,'/home/claude/foley')
from playwright.async_api import async_playwright
src = open('/tmp/w24/lbot.py').read(); BOT = eval(src[src.index("BOT=") + 4:src.index("\nclass Q")]); SET = src[src.index('SET="""') + 7:src.index('"""', src.index('SET="""') + 8)]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
T = """async(secs)=>{const g=__dmh,A=g.audio,P=g.player,B=__bot;A.unlock();let n=0,most=0,live=0;const c=A.ctx,o=c.createBufferSource.bind(c);c.createBufferSource=()=>{const s=o();n++;live++;most=Math.max(most,live);s.addEventListener('ended',()=>live--);return s;};
 const lo=[],gu=[];const t0=performance.now();for(let t=0;t<secs;t+=0.1){const w=performance.now();__sim(6,B.input);if(P.health<P.maxHealth*0.3)P.health=P.maxHealth;lo.push(A.lowBus.gain.value);gu.push(A.gunDip.gain.value);const d=100-(performance.now()-w);await new Promise(r=>setTimeout(r,Math.max(0,d)));}
 await new Promise(r=>setTimeout(r,1500));const q=(a,p)=>+a.slice().sort((x,y)=>x-y)[Math.floor(a.length*p)].toFixed(2);return {wall:Math.round((performance.now()-t0)/1000),game:Math.round(g.time),started:n,most,left:live,crowd:[q(lo,.05),q(lo,.5),+A.lowBus.gain.value.toFixed(2)],gun:[q(gu,.05),q(gu,.5),+A.gunDip.gain.value.toFixed(2)],glue:+A._glue.reduction.toFixed(1),limit:+A._limit.reduction.toFixed(1),lists:Object.fromEntries(Object.entries(A.now||{}).map(([k,v])=>[k,v.length]))};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'])
        for n in [int(x) for x in sys.argv[2].split(',')]:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(600000); E = []; pg.on('pageerror', lambda e: E.append(str(e)[:200]))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__Meta)', timeout=240000); await pg.evaluate(BOT); await pg.evaluate(SET.replace('/*VAR*/', ''), [n, 900]); print(n, json.dumps(await pg.evaluate(T, 40)), 'errors', E[:4], flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
