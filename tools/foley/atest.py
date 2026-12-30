"""Does the browser play it all? Loads every sound of a build, works out every place's echo, fires every gun.   atest.py DIST"""
import asyncio, sys, http.server, threading, functools, json
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SPACES = """()=>{const A=__dmh.audio,o=[];for(const k of ['open','forest','marsh','sky','canyon','street','court','hall','cistern','cave','crypt','shed','station','oak','bones']){const t=performance.now();A.space(k);const ms=performance.now()-t,b=A.verb.buffer;let e=0,mx=0,nan=0;const d=b.getChannelData(0);
 for(let i=0;i<d.length;i++){e+=d[i]*d[i];mx=Math.max(mx,Math.abs(d[i]));if(d[i]!==d[i])nan++;}o.push([k,Math.round(ms),+b.duration.toFixed(2),+Math.sqrt(e).toFixed(3),+mx.toFixed(3),nan]);}return o;}"""
LOAD = """async(L)=>{const A=__dmh.audio,f=[];await Promise.all(L.map(async n=>{const b=await Promise.race([A.load(n),new Promise(r=>setTimeout(()=>r(null),20000))]);if(!b||!(b.duration>0.005))f.push(n);}));return f;}"""
FIRE = """async()=>{const g=__dmh,A=g.audio;for(const w of __DATA.weapons)if(!w.out)__gs1(w.name);await new Promise(r=>setTimeout(r,400));A.playAt('S_Explosion',g.player.pos.clone(),1);A.play('S_LevelUp',1);await new Promise(r=>setTimeout(r,300));return [A.ctx.state,A.ctx.currentTime,A._limit.reduction];}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-audio-output'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(240000); E = []; bad = []
        pg.on('pageerror', lambda e: E.append('pe ' + str(e)[:200])); pg.on('response', lambda r: bad.append([r.status, r.url[-60:]]) if r.status >= 400 and '127.0.0.1' in r.url else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000); print('page', flush=True)
        print(await pg.evaluate("()=>{const A=__dmh.audio;A.unlock();return A.ctx.state;}"), flush=True); print(json.dumps(await pg.evaluate(SPACES)), flush=True)
        names = await pg.evaluate("()=>window.__sndNames||[]"); names = names or sys.argv[2:]; print(len(names), 'names', flush=True); fail = []
        for i in range(0, len(names), 60): fail += await pg.evaluate(LOAD, names[i:i + 60])
        print('fail', fail[:30], flush=True); print(await pg.evaluate(FIRE), flush=True); print('errors', E[:6], 'bad', bad[:6], flush=True); await b.close()
    s.shutdown()
asyncio.run(main())
