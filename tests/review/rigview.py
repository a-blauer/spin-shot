# rigview.py FILE.json OUT.png [bone,bone] [yaw,pitch;…] : a creature's rig as it is stored (no pose), one-sided faces, drawn flat in software; only the triangles that hang mostly on the given bones
import json, base64, sys, math, numpy as np
from PIL import Image, ImageDraw
d = json.load(open(sys.argv[1])); B = [b if isinstance(b, str) else b.get('n', b[0] if isinstance(b, list) else str(b)) for b in d['bones']]
dec = lambda k, t: np.frombuffer(base64.b64decode(d[k]), dtype=t)
n = d['n']; P = dec('pos', '<i2').reshape(n, -1)[:, :3].astype(float) / (d.get('u') or 1); print('bones', B); print('n', n, 'pos', P.min(0), P.max(0))
C = dec('col', 'u1').reshape(n, -1)[:, :3]; BI = dec('bi', 'u1').reshape(n, 4); BW = dec('bw', 'u1').reshape(n, 4); X = dec('ix', '<u2').reshape(-1, 3) if n < 65536 else dec('ix', '<u4').reshape(-1, 3)
main = BI[np.arange(n), BW.argmax(1)]; want = [B.index(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 and sys.argv[3] else None
cnt = {B[k]: int((main[X[:, 0]] == k).sum()) for k in range(len(B))}; print('triangles', cnt)
T = X if want is None else X[np.isin(main[X[:, 0]], want)]
views = [tuple(float(q) for q in v.split(',')) for v in (sys.argv[4] if len(sys.argv) > 4 else '0,0;0,50;0,-50;90,0').split(';')]; S = 640; im = Image.new('RGB', (S * len(views), S), (90, 110, 150)); dr = ImageDraw.Draw(im)
A = P[T].reshape(-1, 3); c = (A.min(0) + A.max(0)) / 2; r = np.abs(A - c).max() * 1.15
for i, (yw, pt) in enumerate(views):
    a, b = math.radians(yw), math.radians(pt); f = np.array([math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)]); s = np.array([math.cos(a), 0, -math.sin(a)]); u = np.cross(f, s)
    Q = P - c; x, y, z = Q @ s, Q @ u, Q @ f; t = T; nn = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); vis = nn @ f > 0; o = np.argsort(z[t].mean(1)); L = nn / (np.linalg.norm(nn, axis=1)[:, None] + 1e-9)
    for k in o:
        if not vis[k] and not (len(sys.argv) > 5): continue
        q = [(i * S + S / 2 + x[j] / r * S / 2, S / 2 - y[j] / r * S / 2) for j in t[k]]; h = 0.55 + 0.45 * abs(float(L[k] @ (f * 0.8 + u * 0.6))); col = tuple(int(v * h) for v in C[t[k]].mean(0)); dr.polygon(q, fill=col if vis[k] else (255, 0, 255))
im.save(sys.argv[2]); print(sys.argv[2])
