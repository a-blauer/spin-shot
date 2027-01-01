# One skull in one piece for what stands about (the grave lamps, the great gate): carved like the heads of the dead (bone_kit.skull), cut down to a few hundred facets, written as a small
# module for the props: src/skullmesh.js. python3 prop_skull.py OUT.js
import sys; sys.path.insert(0, '/home/claude/dmh-web/tools/blender')
from bone_kit import *
import base64, json
M = Folk('propskull', 200, grain=1.0, seed=36)
M.part('Body', (0, -70, 0)); M.part('Head', (0, 0, 0))
skull(M, (0, 0, 0), (50, 53, 56), gape=0.13, slant=0.18, gaps=(1, 23), lights=False, teeth=(6, 6), tooth=1.12, brow=1.1)
import folk as _f
fw = _f.fw
L = [q for q in M.src]
print('pieces', len(L))
H = fw.make(L, 1.3, {}, n=260, soft=1.0, floor=None)
C = fw.colours(H, 9)
from scipy.spatial import cKDTree
kt = cKDTree(H['V'])
hd = np.zeros(len(H['V']))
out = []
for t in (1150, 520):
    v, tt = fw.cut(H, t, hd); v = np.asarray(v); tt = np.asarray(tt)
    mid = v[tt].mean(1); _, nb = kt.query(mid, k=6); col = C[nb].mean(1); lum = col @ np.array([0.3, 0.59, 0.11]); out.append((v, tt, lum)); print('step', len(v), len(tt), lum.min(), np.median(lum), lum.max(), v.min(0), v.max(0))
med = np.median(out[0][2]); J = []
for v, tt, lum in out:
    s = 127 / 74.0; q = np.clip(np.round(v * s), -127, 127).astype(np.int8); k = np.clip(np.round(lum / med * 10), 0, 15).astype(int)
    J.append({'v': base64.b64encode(q.tobytes()).decode(), 'f': base64.b64encode(tt.astype(np.uint16).tobytes()).decode(), 's': ''.join('%x' % i for i in k)})
open(sys.argv[1], 'w').write('// made by tools/blender/prop_skull.py: one skull, whole, in two steps of detail (x across, y up, z ahead; half as big as 74 units all round). s: how light each facet is, 10 as the bone\nexport const SKULLS = ' + json.dumps(J) + ';\n')
