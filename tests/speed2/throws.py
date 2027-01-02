# throws.py DIST SECS KEYS.. : (NOTES 614) how many steps of the game break off half way, as a player has it (the game catches the error and goes on: the world stands still for that picture). With the sound on
import asyncio, sys, os, http.server, threading, functools, re, collections
from playwright.async_api import async_playwright
D, SECS, KEYS = sys.argv[1], float(sys.argv[2]), sys.argv[3:]; N = int(os.environ.get('N', '12')); EV = int(os.environ.get('EV', '400'))
src = open('/tmp/perf/hitch.py').read(); STUB = eval(re.search(r'STUB = (""".*?""")', src, re.S).group(1)); SETUP = re.search(r'await pg\.evaluate\("""(async\(\[key,lst\]\).*?)""", \[KEY, LST\]\)', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def run(p, KEY):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 640, 'height': 360}); pg.set_default_timeout(600000)
    await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000); await pg.evaluate("()=>{const a=__dmh.audio;a.init&&a.init();a.unlock&&a.unlock();}"); await pg.evaluate(SETUP, [KEY, '480']); await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(1000)
    await pg.evaluate("""([n,ev])=>{const G=__dmh,P=G.player,V=__THREE.Vector3;P.god=true;G.godMode=true;window.__sn=0;window.__st=0;window.__w={};window.__run=0;window.__maxRun=0;window.__kk=0;const st=G.step.bind(G);G.step=(dt,i)=>{window.__sn++;try{st(dt,i);window.__run=0;}catch(e){window.__st++;window.__run++;if(window.__run>window.__maxRun)window.__maxRun=window.__run;const k=String(e).slice(0,110)+' @ '+(e.stack||'').split('\\n').slice(1,6).map(s=>(s.trim().match(/at ([^ ]+)/)||[])[1]).join('<');window.__w[k]=(window.__w[k]||0)+1;throw e;}};
      setInterval(()=>{P.health=P.maxHealth;P.dead=P.downed=false;const L=G.enemies.filter(E=>!E.dead&&!E.isBoss);if(L.length<n+4)return;L.sort((x,y)=>x.pos.distanceToSquared(P.pos)-y.pos.distanceToSquared(P.pos));for(const E of L.slice(0,n)){try{E.takeHit(1e9,E.pos.clone(),new V(0,1,0),false);window.__kk++;}catch(e){window.__w['in a kill: '+String(e).slice(0,90)]=(window.__w['in a kill: '+String(e).slice(0,90)]||0)+1;}}},ev);}""", [N, EV])
    await pg.wait_for_timeout(int(SECS * 1000)); r = await pg.evaluate("()=>[__sn,__st,__w,__maxRun,__kk,__dmh.audio.ctx&&__dmh.audio.ctx.state]"); await b.close(); s.shutdown()
    print(f"== {KEY}: steps {r[0]}, broken off {r[1]} (most in a row {r[3]}), killed {r[4]}, sound {r[5]}", flush=True)
    for k, n in sorted(r[2].items(), key=lambda q: -q[1])[:6]: print('   ', n, k[:330], flush=True)
async def main():
    async with async_playwright() as p:
        for k in KEYS:
            try: await run(p, k)
            except Exception as e: print(k, 'FAIL', str(e)[-300:], flush=True)
asyncio.run(main())
