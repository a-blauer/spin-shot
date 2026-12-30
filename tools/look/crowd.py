# (NOTES 578) crowd.py OUT.json [SHEET.jpg]: the goblins in the stands. Each is one of the game's own (crowd.js poses them), made small in Blender: a near one and a far one. Flat faces, a colour to a face
import asyncio, sys, json, os, http.server, threading, subprocess, base64, numpy as np
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../..'); PUB = os.path.join(ROOT, 'public'); B = '/tmp/gob/crowd'; os.makedirs(B, exist_ok=True)
# who, what he is doing and how far into it, his skin, his shirt
FIG = [['Nipper', 'cheer', 0.42, 0x6f9a46, 0x9a4a32], ['Nipper', 'cheer', 0.86, 0x7f9a40, 0x3e5a62], ['Basher', 'cheer', 0.55, 0x5f8e4a, 0x8a6a2e], ['Slicer', 'cheer', 0.70, 0x528a58, 0x86402e], ['Slinger', 'wave', 0.6, 0x7c9450, 0x5c4a66], ['Slinger', 'sit', 1.0, 0x648a3c, 0x5e6a4a], ['Nipper', 'sit', 1.3, 0x7f9a40, 0x7c5a34], ['Basher', 'sit', 1.1, 0x6f9a46, 0x3e5a62], ['Slicer', '', 0.8, 0x7c9450, 0x8a6a2e], ['Basher', 'wave', 0.9, 0x5f8e4a, 0x9a4a32]]
NEAR, FAR = 460, 150
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): p = p.split('?')[0].lstrip('/'); return B + '/crowd.out.js' if p == 'crowd.out.js' else os.path.join(PUB, p)
    def do_GET(self):
        if self.path.split('?')[0] == '/': self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(b'<body><script src="crowd.out.js"></script>'); return
        super().do_GET()
async def bake():
    subprocess.run(['npx', '--no-update-notifier', 'esbuild', HERE + '/crowd.js', '--bundle', '--format=iife', '--target=es2020', '--outfile=' + B + '/crowd.out.js', '--log-level=error'], cwd=ROOT, check=True)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start(); R = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(); pg.set_default_timeout(200000); pg.on('pageerror', lambda e: print('[pageerror]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/'); await pg.wait_for_function('window.__ready', timeout=60000)
        for f in FIG: r = await pg.evaluate('([n,s,t,k,c])=>__bake(n,s,t,1,k,c)', f); print(f[0], f[1], r['n'], r['tris'], r['lods']); R.append(r)
        await b.close()
    s.shutdown(); return R
R = asyncio.run(bake())
import bpy
from scipy.spatial import cKDTree
def small(P, C, I, n):      # one closed skin over all of him (so that it can be made as small as you like), then fewer and fewer faces; the colour of a face is what lay nearest to its middle
    bpy.ops.wm.read_factory_settings(use_empty=True); m = bpy.data.meshes.new('m'); m.from_pydata([tuple(p) for p in P], [], [tuple(t) for t in I]); o = bpy.data.objects.new('o', m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    a = o.modifiers.new('s', 'SOLIDIFY'); a.thickness = 2.2; a.offset = 0; w = o.modifiers.new('r', 'REMESH'); w.mode = 'VOXEL'; w.voxel_size = 1.9; w.adaptivity = 0; g = bpy.context.evaluated_depsgraph_get(); c0 = len(o.evaluated_get(g).to_mesh().polygons) * 2
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1.0, n / c0); d.use_collapse_triangulate = True; g = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(g).to_mesh(); e.calc_loop_triangles()
    V = np.zeros(len(e.vertices) * 3); e.vertices.foreach_get('co', V); V = V.reshape(-1, 3); T = np.zeros(len(e.loop_triangles) * 3, int); e.loop_triangles.foreach_get('vertices', T); F = T.reshape(-1, 3); A = V[F]; ar = np.linalg.norm(np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), axis=1); F = F[ar > 0.3]; A = V[F]
    B_ = P[I]; mid = np.concatenate([B_.mean(1), P]); cm = np.concatenate([C[I].mean(1), C]); K = cKDTree(mid); S = np.stack([A.mean(1), (A.mean(1) + A[:, 0]) / 2, (A.mean(1) + A[:, 1]) / 2, (A.mean(1) + A[:, 2]) / 2], 1).reshape(-1, 3); _, q = K.query(S, k=3); c = cm[q].mean(1).reshape(-1, 4, 3); c = np.median(c, axis=1); return V, F, c
out = {'fig': []}
for f, r in zip(FIG, R):
    P = np.array(r['pos']).reshape(-1, 3); C = np.array(r['col']).reshape(-1, 3); I = np.array(r['idx']).reshape(-1, 3); q = {'n': f[0], 'a': f[1], 'l': []}
    for n in (NEAR, FAR):
        V, F, c = small(P, C, I, n); u, inv = np.unique(F.ravel(), return_inverse=True); W = np.round(V[u] * 32).astype('<i2'); q['l'].append({'v': len(u), 't': len(F), 'p': base64.b64encode(W.tobytes()).decode(), 'i': base64.b64encode(inv.astype('<u2').tobytes()).decode(), 'c': base64.b64encode(np.clip(np.round(c * 255), 0, 255).astype('u1').tobytes()).decode()}); print(f[0], f[1], len(I), '->', len(F), 'high', V[:, 1].max().round(), 'low', V[:, 1].min().round())
    out['fig'].append(q)
json.dump(out, open(sys.argv[1], 'w'), separators=(',', ':')); print(os.path.getsize(sys.argv[1]) // 1024, 'KB')
