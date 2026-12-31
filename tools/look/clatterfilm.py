# (NOTES 602) clatterfilm.py OUT.jpg JSON light: the Behemoth of level 35 in the studio (clatter.js)
# as folkfilm.py OUT.jpg '{"name":"Basher","speed":300,"ts":[0.1,0.2],"views":[[1.57,2.4,0.6,0.5,30]],"w":300,"h":360}' [light]: one of the folk as the game moves it (folk.js)
import asyncio, sys, json, os, http.server, threading, subprocess
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../..'); PUB = os.environ.get('DIST', os.path.join(ROOT, 'public')); B = '/tmp/gob/clatpage'
out, o, light = sys.argv[1], json.loads(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else 'court'; o.setdefault('w', 300); o.setdefault('h', 360); o.setdefault('views', [[1.57, 2.6, 0.6, 0.48, 30]])
os.makedirs(B, exist_ok=True); subprocess.run(['npx', '--no-update-notifier', 'esbuild', HERE + '/clatter.js', '--bundle', '--format=iife', '--target=es2020', '--outfile=' + B + '/look.out.js', '--log-level=error'], cwd=ROOT, check=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): p = p.split('?')[0].lstrip('/'); return B + '/look.out.js' if p == 'look.out.js' else os.path.join(PUB, p)
    def do_GET(self):
        if self.path.split('?')[0] == '/': self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(b'<body style="margin:0;background:#000"><script src="look.out.js"></script>'); return
        super().do_GET()
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); one = len(o['ts']) == 1; n = 1 * (1 if False else len(o['views'])); nc = len(o['ts'])
        pg = await b.new_page(viewport={'width': o['w'] * (o.get('cols') or nc), 'height': o['h'] * n * (-(-nc // (o.get('cols') or nc)))}); pg.set_default_timeout(200000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:600], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:1500], flush=True) if m.type in ('error', 'warning') and '404' not in m.text and 'ERR_' not in m.text and 'GPU stall' not in m.text and 'swiftshader' not in m.text.lower() else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/'); await pg.wait_for_function('window.__ready', timeout=30000); L = json.load(open(HERE + '/light_%s.json' % light)); await pg.evaluate('(L)=>{__light(L.G);__stage(L.ground,0x7a5040)}', L); o.setdefault('bg', L.get('bg', 0x9db8c4)); r = await pg.evaluate('(o)=>__play(o)', o)
        if os.environ.get('LOG'): print(r)
        await pg.screenshot(path=out, type='jpeg', quality=90); await b.close()
    s.shutdown()
asyncio.run(main())
