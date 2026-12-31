# run.py SRCDIR OUT.json [guns,comma]: how much each gun pushes the music and the world down
import asyncio, sys, json, subprocess, http.server, threading, functools, os
from playwright.async_api import async_playwright
SRC, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None; HERE = os.path.dirname(os.path.abspath(__file__)); B = '/tmp/gunpush'; os.makedirs(B, exist_ok=True); tag = os.path.basename(OUT).split('.')[0]
s = open(HERE + '/gunpush.js').read().replace('SRC/', SRC + '/'); open(f'{B}/t_{tag}.js', 'w').write(s)
env = dict(os.environ, NODE_PATH='/home/claude/dmh-web/node_modules'); subprocess.run(['npx', '--no-update-notifier', 'esbuild', f'{B}/t_{tag}.js', '--bundle', '--format=iife', '--target=es2020', f'--outfile={B}/o_{tag}.js', '--log-level=error', '--loader:.json=json'], check=True, env=env, cwd='/home/claude/dmh-web')
D = '/tmp/w33/dist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        p = self.path.split('?')[0]
        if p == '/': self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(f'<body><script src="o_{tag}.js"></script>'.encode()); return
        if p == f'/o_{tag}.js': self.send_response(200); self.send_header('Content-Type', 'text/javascript'); self.end_headers(); self.wfile.write(open(f'{B}/o_{tag}.js', 'rb').read()); return
        super().do_GET()
W = [w for w in json.load(open('/tmp/w33/safe_src/content.json'))['weapons'] if w['mode'] in ('Hitscan', 'Grenade', 'Rocket')]
if ONLY: W = [w for w in W if w['name'] in ONLY]
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start(); R = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--mute-audio']); pg = await b.new_page(); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300])); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/'); await pg.wait_for_function('window.__ready')
        for w in W:
            m = await pg.evaluate('([g,r])=>__run(g,r,3.2,"music")', [w['name'], w['rate']]); q = await pg.evaluate('([g,r])=>__run(g,r,3.2,"world")', [w['name'], w['rate']]); R.append(dict(gun=w['name'], rate=w['rate'], music=m, world=q)); print(f"{w['name']:18s} rate {w['rate']:<5} music mid {m['med']:6.1f} lowest {m['min']:6.1f} | world mid {q['med']:6.1f} lowest {q['min']:6.1f} | gun peak {m['peak']}  base {m['base']} {q['base']} {m.get('err') or ''}", flush=True)
        await b.close()
    json.dump(R, open(OUT, 'w')); s.shutdown()
asyncio.run(main())
