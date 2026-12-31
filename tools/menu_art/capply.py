"""(NOTES 594) Captain Eightfinger as PLY for the map, in the middle of a move: his body, his eight arms, what he holds.   capply.py ACT T PHASE -> ply/f_Captain.ply"""
import sys, os, json, struct, subprocess, asyncio, http.server, threading; import numpy as np
from playwright.async_api import async_playwright
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(H, '..', '..'); PUB = ROOT + '/public'; B = '/tmp/gob/captainpage'; ACT, T, PH = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]); os.makedirs(B, exist_ok=True)
subprocess.run(['npx', '--no-update-notifier', 'esbuild', ROOT + '/tools/look/captain.js', '--bundle', '--format=iife', '--target=es2020', '--outfile=' + B + '/look.out.js', '--log-level=error'], cwd=ROOT, check=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): p = p.split('?')[0].lstrip('/'); return B + '/look.out.js' if p == 'look.out.js' else os.path.join(PUB, p)
    def do_GET(self):
        if self.path.split('?')[0] == '/': self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(b'<body><script src="look.out.js"></script>'); return
        super().do_GET()
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 200, 'height': 200}); pg.set_default_timeout(200000)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/'); await pg.wait_for_function('window.__ready'); L = json.load(open(ROOT + '/tools/look/light_sea.json')); await pg.evaluate('(L)=>{__light(L.G);__stage(L.ground,0x7a5040)}', L)
        await pg.evaluate('(o)=>__play(o)', dict(acts=[['', 0.6], [ACT, 9]], ts=[0.6 + T], w=200, h=200, scale=1, phase=PH, views=[[0.4, 3, 0.6, 0.45, 36]], look=[0, 160, 900])); r = await pg.evaluate('()=>__mesh()'); await b.close()
    s.shutdown(); return r
R = asyncio.run(main()); lin = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.clip(c, 0, 1), 1 / 2.4) - 0.055); V, C, F, n = [], [], [], 0
def skin(name, D):
    global n
    q = json.load(open(f'{ROOT}/tools/blender/out/folk/{name}.json'))['lod'][0]; P = np.array(q['pos'], float).reshape(-1, 3); c = np.array(q['rgb'], float).reshape(-1, 3); c = c / 255 if c.max() > 1.5 else c; f = np.array(q['idx']).reshape(-1, 3); bi, bw = np.array(q['bi']).reshape(-1, 4), np.array(q['bw'], float).reshape(-1, 4); bw /= bw.sum(1, keepdims=True); M = np.array(D, float).reshape(23, 3, 4); P1 = np.concatenate([P, np.ones((len(P), 1))], 1); O = sum(bw[:, j:j + 1] * np.einsum('nij,nj->ni', M[bi[:, j]], P1) for j in range(4)); V.append(O); C.append(c); F.append(f + n); n += len(P)
skin('Captain', R['body']); [skin('CapArm', d) for d in R['arms']]
for i in R['items']: P = np.array(i['pos'], float).reshape(-1, 3); 
for i in R['items']:
    P = np.array(i['pos'], float).reshape(-1, 3)
    if np.abs(P).max() > 700: continue
    V.append(P); C.append(np.array(i['col'], float).reshape(-1, 3)); F.append(np.array(i['idx']).reshape(-1, 3) + n); n += len(P)
V, C, F = np.concatenate(V), np.concatenate(C), np.concatenate(F); col = np.clip(lin(C) * 255, 0, 255).astype('u1')
with open(H + '/ply/f_Captain.ply', 'wb') as f:
    f.write(f"ply\nformat binary_little_endian 1.0\nelement vertex {len(V)}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nelement face {len(F)}\nproperty list uchar int vertex_indices\nend_header\n".encode())
    a = np.zeros(len(V), dtype=[('p', '<f4', 3), ('c', 'u1', 3)]); a['p'] = V; a['c'] = col; f.write(a.tobytes()); b = np.zeros(len(F), dtype=[('n', 'u1'), ('i', '<i4', 3)]); b['n'] = 3; b['i'] = F; f.write(b.tobytes())
print('Captain', len(V), len(F), V.min(0).round(), V.max(0).round(), len(R['items']), 'things')
