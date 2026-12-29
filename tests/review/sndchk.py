# sndchk.py DIST "CLASS" "SETUP" N : which sounds were asked for in N steps, and whether each can be loaded
import asyncio, sys, re, http.server, threading, functools
from playwright.async_api import async_playwright
D, SETUP, N = sys.argv[1], sys.argv[2], int(sys.argv[3])
src = open('/tmp/w33/ab.py').read(); PREP = re.search(r'PREP = """(.*?)"""', open('/tmp/w33/fire.py').read(), re.S).group(1); HELP = re.search(r'HELP = """(.*?)"""', src, re.S).group(1).replace('%%', '%').replace('%s', '-0.02')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(400000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=180000); await pg.evaluate(PREP); await pg.evaluate(HELP)
        r = await pg.evaluate("""async([SETUP,n])=>{const g=__dmh,P=g.player,V=P.pos.constructor,A=g.audio,S={};if(A.start)A.start();for(const k of ['play','playAt']){const o=A[k];A[k]=function(x){S[x]=(S[x]||0)+1;return o.apply(this,arguments);};}
          await (new (Object.getPrototypeOf(async()=>{}).constructor)('g','P','V',SETUP))(g,P,V);ST(n);const out={};for(const k in S){let ok='?';try{ok=A.ctx?!!(await A.load(k)):'no ctx'}catch(e){ok=String(e)}out[k]=[S[k],ok];}return out;}""", [SETUP, N]); print(r); await b.close()
    s.shutdown()
asyncio.run(main())
