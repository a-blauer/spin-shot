# The studio (NOTES 487): python3 look.py OUT.jpg WHAT '{"kind":0,"pose":"stand"}' LIGHT 'yaw,dist,eyeh,x,y,z[,fov];...' [cols] [w] [h]
#   WHAT  old | stag | hart | keep | any name of public/beh_NAME.json as it was sculpted; LIGHT wood | court | oak (tools/look/light_*.json)
#   '{"kind":0,"film":{"act":"rise","n":8,"dt":0.6}}' with one view: a film of it on one sheet
#   DIST  where the .json are served from (default the copy's own public/)
import asyncio, sys, json, os, http.server, threading, functools, subprocess
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../..'); PUB = os.environ.get('DIST', os.path.join(ROOT, 'public')); B = os.environ.get('BUNDLE', '/tmp/clay/look'); SRC = os.environ.get('SRC', HERE + '/look.js')
out, what, opt, light = sys.argv[1], sys.argv[2], json.loads(sys.argv[3] or '{}'), sys.argv[4]; views = [[float(x) for x in v.split(',')] for v in sys.argv[5].split(';') if v]
cols = int(sys.argv[6]) if len(sys.argv) > 6 else min(4, len(views)); w = int(sys.argv[7]) if len(sys.argv) > 7 else 640; h = int(sys.argv[8]) if len(sys.argv) > 8 else 450
os.makedirs(B, exist_ok=True); subprocess.run(['npx', '--no-update-notifier', 'esbuild', SRC, '--bundle', '--format=iife', '--target=es2020', '--outfile=' + B + '/look.out.js', '--log-level=error'], cwd=ROOT, check=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p):
        p = p.split('?')[0].lstrip('/')
        return B + '/look.out.js' if p == 'look.out.js' else os.path.join(PUB, p)
    def do_GET(self):
        if self.path.split('?')[0] == '/': self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(b'<body style="margin:0;background:#000"><script src="look.out.js"></script>'); return
        super().do_GET()
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': w * cols, 'height': h * -(-(opt['film'].get('n', 8) if opt.get('film') else len(views)) // cols)}); pg.set_default_timeout(200000)
        pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:600], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:1200], flush=True) if m.type in ('error', 'warning') and '404' not in m.text and 'ERR_' not in m.text and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/'); await pg.wait_for_function('window.__ready', timeout=30000)
        L = json.load(open(HERE + '/light_%s.json' % light)); await pg.evaluate('(L)=>{__light(L.G);__stage(L.ground)}', L)
        if what == 'crowd':      # the creatures: look.py OUT crowd '{"names":["Rotcap:1:0","Bracketback"],"walk":0}' LIGHT 'yaw,far,eye,at[,fov];...' (all but yaw in its own heights)
            print(await pg.evaluate('([n,o])=>__crowd(n,o)', [opt['names'], opt])); n = len(opt['names']) * len(views); await pg.set_viewport_size({'width': w * cols, 'height': h * -(-n // cols)}); await pg.evaluate('([v,c,w,h,b])=>__crowdShoot(v,c,w,h,b)', [views, cols, w, h, L.get('bg', 0x9db8c4)]); await pg.screenshot(path=out, type='jpeg', quality=90); await b.close(); return
        print('verts, tris:', await pg.evaluate('([a,o])=>__make(a,o)', [what, opt])); await (pg.evaluate('([f,v,c,w,h,b])=>__film(f,v,c,w,h,b)', [opt['film'], views[0], cols, w, h, L.get('bg', 0x9db8c4)]) if opt.get('film') else pg.evaluate('([v,c,w,h,b])=>__shoot(v,c,w,h,b)', [views, cols, w, h, L.get('bg', 0x9db8c4)]))
        await pg.screenshot(path=out, type='jpeg', quality=90); await b.close()
    s.shutdown()
asyncio.run(main())
