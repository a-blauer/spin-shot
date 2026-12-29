# insideout.py [FILE.json …] : rays from all round at every creature's rig; where the first face a ray meets is turned away from it, one looks through a wall that isn't drawn (faces are one-sided): a mouth without a roof, a sleeve without an inside
import json, base64, sys, math, glob, os, numpy as np
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
F = sys.argv[1:] or sorted(glob.glob('/home/claude/dmh-web/public/beh_*.json')); N = int(os.environ.get('N', '90')); OUT = os.environ.get('OUT')
DIRS = [(0, 0), (45, 0), (90, 0), (135, 0), (180, 0), (225, 0), (270, 0), (315, 0), (0, 35), (90, 35), (180, 35), (270, 35), (0, -30), (90, -30), (180, -30), (270, -30), (0, 80)]
for f in F:
    d = json.load(open(f))
    if 'pos' not in d or 'ix' not in d: print(os.path.basename(f), 'no mesh'); continue
    dec = lambda k, t: np.frombuffer(base64.b64decode(d[k]), dtype=t); n = d['n']; P = dec('pos', '<i2').reshape(n, -1)[:, :3].astype(float) / (d.get('u') or 1)
    X = dec('ix', '<u2').reshape(-1, 3) if len(base64.b64decode(d['ix'])) == d['tris'] * 6 else dec('ix', '<u4').reshape(-1, 3); B = [b if isinstance(b, str) else str(b.get('n', '?')) if isinstance(b, dict) else str(b[0]) for b in d['bones']]
    BI = dec('bi', 'u1').reshape(n, -1); BW = dec('bw', 'u1').reshape(n, -1); main = BI[np.arange(n), BW.argmax(1)]; T = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(int(v) for v in t) for t in X]); nn = np.cross(P[X[:, 1]] - P[X[:, 0]], P[X[:, 2]] - P[X[:, 0]]); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9
    c = (P.min(0) + P.max(0)) / 2; r = np.linalg.norm(P - c, axis=1).max(); tot = bad = 0; where = {}; per = {}
    for yw, pt in DIRS:
        a, b = math.radians(yw), math.radians(pt); fw = np.array([math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)]); s = np.array([math.cos(a), 0, -math.sin(a)]); u = np.cross(fw, s); dv = Vector(-fw)
        for i in range(N):
            for j in range(N):
                o = c + fw * r * 2 + s * ((i + 0.5) / N * 2 - 1) * r + u * ((j + 0.5) / N * 2 - 1) * r; h = T.ray_cast(Vector(o), dv)
                if h[2] is None: continue
                tot += 1; k = h[2]; g = float(nn[k] @ fw)
                if g < -0.05:
                    # what one sees instead: the next face turned to the ray; a hair behind it (a sheet with two sides) is no hole
                    q = h[0]; ds = 0; e = None
                    for _ in range(6):
                        w = T.ray_cast(q + dv * 0.02, dv)
                        if w[2] is None: break
                        ds += w[3] + 0.02; q = w[0]
                        if float(nn[w[2]] @ fw) > 0: e = ds; break
                    if e is not None and e < r * 0.02: continue
                    bad += 1; b_ = B[main[X[k][0]]]; w = where.setdefault(b_, []); w.append((tuple(round(v) for v in h[0]), (yw, pt), None if e is None else round(e))); per[(yw, pt)] = per.get((yw, pt), 0) + 1
    L = sorted(where.items(), key=lambda q: -len(q[1])); print(f"{os.path.basename(f):22s} {bad / max(1, tot) * 100:5.2f}% of what is seen", '; '.join(f"{b} {len(v)} e.g. {v[len(v) // 2]}" for b, v in L[:5]), flush=True)
