"""(NOTES 602) Old Clatter as small as a hat: his two carved bodies at their third step (LOD 2), crouched on a gnome's head, cut where they are to move (stalks, hands, fingers), quantised.   hermit_bake.py -> src/hermit_data.js
The pose is taken from the game's own body (clatter.js) in the studio (tools/look/clatter.js)."""
import sys, os, json, base64, subprocess, asyncio, http.server, threading; import numpy as np
from playwright.async_api import async_playwright
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(H, '..', '..'); PUB = ROOT + '/public'; B = '/tmp/gob/hermitpage'; os.makedirs(B, exist_ok=True)
POSE = dict(floor=-150, set=dict(fs=0.42, h=0, p=2, st=[-4, 6, 0.0], lid=0.1, bw=0.1, jaw=0.1, mo=0.2, out=0, heavy=0, feet='walk', A=dict(p=[-112, 52, 122], d=[0.42, -0.22, 0.88], u=[0, 1, 0], o=0.55, q=10, rest=0), B=dict(p=[106, 48, 118], d=[-0.40, -0.16, 0.90], u=[0, 1, 0], o=0.5, q=10, rest=0)), acts=[["", 3]], ts=[2.4], views=[[0.4, 14, 5, 2, 34]], w=200, h=200)
subprocess.run(['npx', '--no-update-notifier', 'esbuild', ROOT + '/tools/look/clatter.js', '--bundle', '--format=iife', '--target=es2020', '--outfile=' + B + '/look.out.js', '--log-level=error'], cwd=ROOT, check=True)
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
        await pg.evaluate('(o)=>__play(o)', POSE); r = await pg.evaluate('()=>__mesh()'); await b.close()
    s.shutdown(); return r
R = asyncio.run(main()); S = 0.295 / 2; OFF = np.array([0, 18.0, -6 * 0.295])      # hat's units to one of the world's; where he sits
GR = {5: 'stL', 21: 'stL', 6: 'stR', 22: 'stR', 9: 'hA', 13: 'fA', 12: 'hB', 14: 'fB'}
J = dict(stL=(5, [27, 124, 98]), stR=(6, [-27, 124, 98]), hA=(9, [-128, 86, 176]), fA=(9, [-97.96, 122.62, 271.11]), hB=(12, [116, 78, 164]), fB=(12, [98.5, 97.5, 215.95]), eyL=(5, [47, 216, 126]), eyR=(6, [-47, 216, 126]))
M = {n: np.array(R[k], float).reshape(23, 3, 4) for n, k in (('Clatter', 'body'), ('ClatterLegs', 'legs'))}; piv = {n: (M['Clatter'][b] @ np.array([*p, 1.0])) * S + OFF for n, (b, p) in J.items()}; piv['body'] = np.zeros(3)
out = {}
def put(g, tri, col):      # tri: k x 3 x 3 in the hat's units
    out.setdefault(g, []).append((tri, col))
for n in ('Clatter', 'ClatterLegs'):
    q = json.load(open(f'{ROOT}/tools/blender/out/folk/{n}.json'))['lod'][2]; P = np.array(q['pos'], float).reshape(-1, 3); c = np.array(q['rgb'], float).reshape(-1, 3); c = c / 255 if c.max() > 1.5 else c; f = np.array(q['idx']).reshape(-1, 3); bi, bw = np.array(q['bi']).reshape(-1, 4), np.array(q['bw'], float).reshape(-1, 4); bw /= bw.sum(1, keepdims=True)
    P1 = np.concatenate([P, np.ones((len(P), 1))], 1); W = sum(bw[:, j:j + 1] * np.einsum('nij,nj->ni', M[n][bi[:, j]], P1) for j in range(4)) * S + OFF; dom = bi[np.arange(len(bi)), bw.argmax(1)]
    for t in f:
        b = np.bincount(dom[t], minlength=23).argmax()
        if n == 'Clatter' and b in (2, 3, 4): continue      # (his soft back is in the house)
        A = W[t]; 
        if np.linalg.norm(np.cross(A[1] - A[0], A[2] - A[0])) < 1e-3: continue
        put(GR.get(b, 'body') if n == 'Clatter' else 'body', A, c[t])
js = []; tot = 0
for g in ('body', 'stL', 'stR', 'hA', 'fA', 'hB', 'fB'):
    T = np.array([t for t, _ in out[g]]) - piv[g]; C = np.array([c for _, c in out[g]]); key = {}; pos, col, idx = [], [], []; fn = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-9
    for k in range(len(T)):
        nk = tuple(np.round(fn[k] * 1.4).astype(int))      # corners are shared only by faces that look much the same way: its edges stay edges
        for i in range(3):
            p = tuple(np.round(T[k, i] * 100).astype(int)); c = tuple(np.round(C[k, i] * 63).astype(int)); h = (p, c, nk)
            if h not in key: key[h] = len(pos); pos.append(p); col.append([min(255, int(round(x / 63 * 255))) for x in c])
            idx.append(key[h])
    n, m = len(pos), len(idx); raw = np.array(pos, '<i2').tobytes() + np.array(idx, '<u2').tobytes() + np.array(col, 'u1').tobytes(); tot += len(raw); js.append(f"  {g}: [{n}, {m}, '{base64.b64encode(raw).decode()}']"); print(g, n, 'corners', m // 3, 'faces')
open(ROOT + '/src/hermit_data.js', 'w').write("// (NOTES 602) made by tools/blender/hermit_bake.py: Old Clatter, crouched, as small as a hat; in pieces, each about its own joint (PIV). [corners, indices, base64 of positions x 100, indices, colours]\nexport const PIV = " + json.dumps({k: [round(float(x), 2) for x in v] for k, v in piv.items()}) + ";\nexport const D = {\n" + ',\n'.join(js) + "\n};\n"); print(tot // 1024, 'KB', {k: v.round(1).tolist() for k, v in piv.items()})
