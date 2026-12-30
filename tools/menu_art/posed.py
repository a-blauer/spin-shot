"""(NOTES 578) The carved folk as PLY for the menu pictures, in one of their own poses (tools/look/crowd.js).   posed.py '[["Tiny","roar",0.5,"#837495","#b04030","f_TinyRoar"], ...]' [set to load, ...]  ->  ply/<last>.ply"""
import sys, os, json, struct, asyncio, http.server, threading, subprocess, numpy as np
from playwright.async_api import async_playwright
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(H, '../..'); PUB = os.path.join(ROOT, 'public'); B = '/tmp/gob/crowd'; os.makedirs(B, exist_ok=True); J = json.loads(sys.argv[1]); SETS = sys.argv[2:]
lin = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.clip(c, 0, 1), 1 / 2.4) - 0.055); hx = lambda h: int(h.lstrip('#'), 16)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): p = p.split('?')[0].lstrip('/'); return B + '/crowd.out.js' if p == 'crowd.out.js' else os.path.join(PUB, p)
    def do_GET(self):
        if self.path.split('?')[0] == '/': self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(b'<body><script src="crowd.out.js"></script>'); return
        super().do_GET()
async def main():
    subprocess.run(['npx', '--no-update-notifier', 'esbuild', ROOT + '/tools/look/crowd.js', '--bundle', '--format=iife', '--target=es2020', '--outfile=' + B + '/crowd.out.js', '--log-level=error'], cwd=ROOT, check=True)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(); pg.set_default_timeout(200000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/'); await pg.wait_for_function('window.__ready', timeout=60000); await pg.evaluate('(s)=>{window.__sets=s;1}', SETS)
        for n, st, t, sk, cl, out in J:
            r = await pg.evaluate('([n,s,t,k,c])=>__bake(n,s,t,0,k,c)', [n, st, t, hx(sk), hx(cl)]); V = np.array(r['pos'], 'f4').reshape(-1, 3); C = np.array(r['col']).reshape(-1, 3); F = np.array(r['idx']).reshape(-1, 3); col = np.clip(lin(C) * 255, 0, 255).astype('u1')
            with open(f'{H}/ply/{out}.ply', 'wb') as f:
                f.write(f"ply\nformat binary_little_endian 1.0\nelement vertex {len(V)}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nelement face {len(F)}\nproperty list uchar int vertex_indices\nend_header\n".encode())
                a = np.zeros(len(V), dtype=[('p', '<f4', 3), ('c', 'u1', 3)]); a['p'] = V; a['c'] = col; f.write(a.tobytes()); q = np.zeros(len(F), dtype=[('n', 'u1'), ('i', '<i4', 3)]); q['n'] = 3; q['i'] = F; f.write(q.tobytes())
            print(out, len(V), len(F), V.min(0).round(), V.max(0).round(), C.min().round(2), C.max().round(2))
        await b.close()
    s.shutdown()
asyncio.run(main())
