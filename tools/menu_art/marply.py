"""(NOTES 612) Lord Marrow as PLY for the map: his head and both arms, as they are in the arena (x, height, y; its middle at 0).   marply.py 'each' T -> ply/f_Marrow.ply, and where his eyes are"""
import sys, os, json, subprocess, asyncio, http.server, threading; import numpy as np
from playwright.async_api import async_playwright
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(H, '..', '..'); PUB = ROOT + '/public'; B = '/tmp/gob/marpage'; os.makedirs(B, exist_ok=True)
subprocess.run(['npx', '--no-update-notifier', 'esbuild', ROOT + '/tools/look/marrow.js', '--bundle', '--format=iife', '--target=es2020', '--outfile=' + B + '/look.out.js', '--log-level=error'], cwd=ROOT, check=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): p = p.split('?')[0].lstrip('/'); return B + '/look.out.js' if p == 'look.out.js' else os.path.join(PUB, p)
    def do_GET(self):
        if self.path.split('?')[0] == '/': self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(b'<body><script src="look.out.js"></script>'); return
        super().do_GET()
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 200, 'height': 200}); pg.set_default_timeout(200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/'); await pg.wait_for_function('window.__ready'); print(await pg.evaluate('(o)=>__play(o)', dict(ts=[float(sys.argv[2])], pre=2.5, w=200, h=200, views=[[0, 400, -2000, 0, 600, 3000, 50]], each=sys.argv[1])))
        r = await pg.evaluate('''()=>{const Q=__Q,f=(L)=>L.flatMap(m=>{const e=m.elements;return [e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14]];});return {head:f(Q.M),r:f(Q.N[0]),l:f(Q.N[1]),eyes:[0,1].map(i=>{const p=Q.eye(i,Q.H.p.clone());return [p.x,p.y,p.z];})};}'''); await b.close()
    s.shutdown(); return r
R = asyncio.run(main()); lin = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.clip(c, 0, 1), 1 / 2.4) - 0.055); V, C, F, n = [], [], [], 0; BIG = float(os.environ.get('BIG', 1.0)); R['eyes'] = [[460 * (k == 1) + 3010 * (k == 2) + (x - 460 * (k == 1) - 3010 * (k == 2)) * BIG for k, x in enumerate(e)] for e in R['eyes']]      # BIG: the head larger than it is, for a board where everything is
for name, D in (('MarHead', R['head']), ('MarArmR', R['r']), ('MarArmL', R['l'])):
    q = json.load(open(f'{ROOT}/tools/blender/out/folk/{name}.json'))['lod'][0]; P = np.array(q['pos'], float).reshape(-1, 3); c = np.array(q['rgb'], float).reshape(-1, 3); c = c / 255 if c.max() > 1.5 else c; f = np.array(q['idx']).reshape(-1, 3); bi, bw = np.array(q['bi']).reshape(-1, 4), np.array(q['bw'], float).reshape(-1, 4); bw /= bw.sum(1, keepdims=True); M = np.array(D, float).reshape(23, 3, 4); P1 = np.concatenate([P, np.ones((len(P), 1))], 1)
    O = sum(bw[:, j:j + 1] * np.einsum('nij,nj->ni', M[bi[:, j]], P1) for j in range(4)); J = np.array([0., 460., 3010.]); V.append(J + (O - J) * BIG if name == 'MarHead' else O); C.append(c); F.append(f + n); n += len(P)
V, C, F = np.concatenate(V), np.concatenate(C), np.concatenate(F); col = np.clip(lin(C) * 255, 0, 255).astype('u1')
with open(H + '/ply/f_Marrow.ply', 'wb') as f:
    f.write(f"ply\nformat binary_little_endian 1.0\nelement vertex {len(V)}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nelement face {len(F)}\nproperty list uchar int vertex_indices\nend_header\n".encode())
    a = np.zeros(len(V), dtype=[('p', '<f4', 3), ('c', 'u1', 3)]); a['p'] = V; a['c'] = col; f.write(a.tobytes()); b = np.zeros(len(F), dtype=[('n', 'u1'), ('i', '<i4', 3)]); b['n'] = 3; b['i'] = F; f.write(b.tobytes())
json.dump([[round(x) for x in e] for e in R['eyes']], open(H + '/ply/f_Marrow_eyes.json', 'w')); print('Marrow', len(V), len(F), V.min(0).round(), V.max(0).round(), R['eyes'])
