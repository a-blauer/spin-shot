# movefilm.py OUT.jpg '{"names":["Tiny"],"sets":["gobtiny"],"rows":[["slam",[0.3,0.7,0.84]],["walk:150",[0.2,0.4]]],"views":[[0.9,2.6,0.9,0.5,34]],"w":300,"h":300}' [light]: many moves on one sheet, a row to a move (NOTES 578)
# (made out of) folkfilm.py OUT.jpg '{"name":"Basher","speed":300,"ts":[0.1,0.2],"views":[[1.57,2.4,0.6,0.5,30]],"w":300,"h":360}' [light]: one of the folk as the game moves it (folk.js)
import asyncio, sys, json, os, http.server, threading, subprocess
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../..'); PUB = os.environ.get('DIST', os.path.join(ROOT, 'public')); B = '/tmp/gob/folk'
out, o, light = sys.argv[1], json.loads(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else 'court'; o.setdefault('w', 300); o.setdefault('h', 360); o.setdefault('views', [[1.57, 2.6, 0.6, 0.48, 30]])
os.makedirs(B, exist_ok=True); subprocess.run(['npx', '--no-update-notifier', 'esbuild', HERE + '/folk.js', '--bundle', '--format=iife', '--target=es2020', '--outfile=' + B + '/look.out.js', '--log-level=error'], cwd=ROOT, check=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): p = p.split('?')[0].lstrip('/'); return B + '/look.out.js' if p == 'look.out.js' else os.path.join(PUB, p)
    def do_GET(self):
        if self.path.split('?')[0] == '/': self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(b'<body style="margin:0;background:#000"><script src="look.out.js"></script>'); return
        super().do_GET()
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        from PIL import Image, ImageDraw
        import io
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); nc = max(len(r[1]) for r in o['rows']); sh = Image.new('RGB', (o['w'] * nc, o['h'] * len(o['rows'])), (30, 26, 22)); dr = ImageDraw.Draw(sh)
        pg = await b.new_page(viewport={'width': o['w'] * nc, 'height': o['h']}); pg.set_default_timeout(200000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:600], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:1500], flush=True) if m.type in ('error', 'warning') and '404' not in m.text and 'ERR_' not in m.text and 'GPU stall' not in m.text and 'swiftshader' not in m.text.lower() else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/'); await pg.wait_for_function('window.__ready', timeout=30000); L = json.load(open(HERE + '/light_%s.json' % light)); await pg.evaluate('(L)=>{__light(L.G);__stage(L.ground,0x7a5040)}', L); o.setdefault('bg', L.get('bg', 0x9db8c4))
        for k, row in enumerate(o['rows']):
            n, ts = row[0], row[1]; q = {**o, 'ts': ts, **(row[2] if len(row) > 2 else {})}; q.pop('rows'); sp = n.split(':')
            if len(sp) > 1: q['speed'] = float(sp[1]); q['stance'] = ''
            else: q['stance'] = n
            if len(ts) == 1: q['ts'] = [ts[0], ts[0] + 0.02]
            await pg.evaluate('async(o)=>{await __film(o)}', q); im = Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'); sh.paste(im.crop((0, 0, o['w'] * len(ts), o['h'])), (0, k * o['h']))
            for c, t in enumerate(ts): dr.text((c * o['w'] + 4, k * o['h'] + 3), f'{n} {t}', fill=(20, 16, 12))
        sh.save(out, quality=88); print(sh.size); await b.close()
    s.shutdown()
asyncio.run(main())
