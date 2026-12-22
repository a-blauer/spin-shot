# The Great Rootworm (boss, burrow; resculpted, NOTES 365), the Rootworm's mother: far thicker, lit between its plates, seven
# petals to its maw and long groping feelers round them. After the Rootworm: a root rearing up out of broken ground, armoured in
# overlapping bark rings, bristling with rootlets; at its end the bark splits into five petals round a round maw, ring on
# ring of hooked teeth down to a lit gullet. Small mean eyes sit in the crook of the upper petals. Rotting.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []
R = bark(ROOT, ROOT_D, ROOT_L, f=(0.11, 0.05, 0.11), seed=81); RIM = bark(ROOT_L, ROOT, mix(ROOT_L, FLESH(0.7), 0.4), seed=82); EARTH = [C(0x4c3a2a), C(0x5c4836), C(0x3a2c20)]
AX = spline([(0, -4, -40), (0, 24, -41), (0, 56, -36), (0, 82, -20), (0, 98, 4), (0, 103, 26)], 6)
def ringed(P, ax, r0, r1, n, tris, seed=0):
    """A tube of overlapping plates along ax: each ring flares over the one below it, its edge ragged."""
    L = [0]
    for a, b in zip(ax, ax[1:]): L.append(L[-1] + float(np.linalg.norm(b - a)))
    def at(t):
        d = t * L[-1]
        for i in range(len(L) - 1):
            if d <= L[i + 1] or i == len(L) - 2: k = (d - L[i]) / (L[i + 1] - L[i]); return Vector(map(float, ax[i] + (ax[i + 1] - ax[i]) * k)), Vector(map(float, ax[i + 1] - ax[i])).normalized()
    S = 30; bm = bmesh.new(); rows = []; meta = []
    for q in range(n):
        for u, k in ((0.0, 0.9), (0.1, 1.09), (0.3, 1.12), (0.8, 0.97)):
            t = min(1, (q + u) / n); c, d = at(t); side = Vector((1, 0, 0)); up = side.cross(d).normalized(); r = (r0 + (r1 - r0) * t) * k; row = []
            for j in range(S): a = 2 * math.pi * j / S; w = 1 + 0.05 * math.sin(a * 6 + q * 1.7) + (0.05 * math.sin(a * 11 + q * 3) if 0.05 < u < 0.5 else 0); row.append(bm.verts.new(c + (side * math.cos(a) + up * math.sin(a)) * r * w - d * (3.0 * math.sin(a * 7 + q * 2) * (1 if u == 0.1 else 0.4 if u == 0.3 else 0))))
            rows.append(row)
    for A, B in zip(rows, rows[1:]):
        for j in range(S): bm.faces.new((A[j], A[(j + 1) % S], B[(j + 1) % S], B[j]))
    bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); ob = _obj('rings', bm); ctr = [(at((q + 0.1) / n)) for q in range(n)]
    def paint(m, nn):
        for c, d in ctr:
            if -4.4 < (m - c).dot(d) < 1.6 and (m - c).length < r0 * 1.7: return RIM(m, nn) if nn.dot(d) > -0.35 else GLOW(0.95)
        return R(m, nn)
    P.add(ob, paint, tris); return ob, at
BODY = Part('Body', [0, 0, 0]); b, at = ringed(BODY, AX, 42, 31, 10, 3600); pj = projector(b); rg = random.Random(2)
for i in range(26):
    c, d = at(rg.uniform(0.12, 0.92)); a = rg.uniform(0, 6.28); o = (Vector((1, 0, 0)) * math.cos(a) + Vector((1, 0, 0)).cross(d) * math.sin(a)).normalized(); h = pj.ray_cast(c + o * 80, -o, 80)
    if h[0] is None: continue
    L = rg.uniform(14, 30); BODY.add(skin([tuple(h[0] - o * 2), tuple(h[0] + o * L * 0.5 + d * L * 0.12), tuple(h[0] + o * L * 0.85 + d * L * 0.5)], [4.4, 2.6, 0.25], sub=1, name='rootlet'), flat(ROOT_D), 30)
for i in range(17):                                                # the ground heaved up round it
    a = i * 0.3696 + rg.uniform(-0.1, 0.1); r = rg.uniform(44, 60); s = rg.uniform(11, 21); o = blob((math.cos(a) * r, rg.uniform(3, 8), -40 + math.sin(a) * r), (s, s * 0.62, s * 0.8), e=0.6, rot=(rg.uniform(-0.5, 0.5), a, rg.uniform(-0.5, 0.5)), seg=8, name='clod'); BODY.add(deform(o, lambda v: Vector((v.x, max(v.y, 0.2), v.z))), flat(EARTH[i % 3]), 26)
BODY.add(deform(blob((0, 0, -40), (74, 8, 72), seg=20, name='mound'), lambda v: Vector((v.x * (1 + 0.1 * math.sin(math.atan2(v.z, v.x) * 5)), max(v.y, 0), v.z))), lambda m, n: EARTH[int(n1(m, 0.12, 3) * 2.99)], 170)
sore(BODY.add, pj, (38, 50, -30), (1, 0, 0.3), 8, 4); rot_patch(BODY.add, pj, (-32, 70, -34), (-0.8, 0.4, -0.4), 14, 6); rot_patch(BODY.add, pj, (10, 100, -20), (0.2, 0.7, -0.7), 11, 9); parts.append(BODY)
D = Vector((0, 0.24, 0.97)).normalized(); C0 = Vector((0, 104, 26)); U = Vector((1, 0, 0)); W = U.cross(D) * -1; W = W if W.y > 0 else -W
HEAD = Part('Head', [0, 88, 26]); pos = lambda a, r, z: C0 + (U * math.cos(a) + W * math.sin(a)) * r * 1.5 + D * z * 1.5
K = Clay(1.5); K.limb([tuple(C0 - D * 21), tuple(C0), tuple(C0 + D * 13)], [30, 35, 34], R, k=0)
for i in range(7):
    a = math.pi / 2 + (i + 0.5) * 2 * math.pi / 7
    for da, rr in ((-0.26, 0.86), (0, 1.0), (0.26, 0.86)): K.limb([tuple(pos(a + da, 19, 2)), tuple(pos(a + da * 0.86, 25.5, 13)), tuple(pos(a + da * 0.55, 32 * rr + 3, 22 * rr)), tuple(pos(a + da * 0.1, 41, 26))], [9, 8, 6.4, 1], R, k=4)
def gul(m, n): d = (m - C0).dot(D); return mix(C(0x6a2a26), C(0x2a0c0c), max(0, min(1, (22 - d) / 21)))
K.limb([tuple(C0 + D * 6), tuple(C0 + D * 21), tuple(C0 + D * 39)], [17, 25.5, 45], gul, k=2, cut=True); K.limb([tuple(C0 - D * 12), tuple(C0 + D * 9)], [13.5, 18], gul, k=1.4, cut=True)
o, p = K.build(3600); HEAD.add(o, p); HEAD.add(blob(tuple(C0 - D * 8), (13.5, 13.5, 7), rot=(-0.24, 0, 0), seg=14, name='gullet'), flat(GLOW(0.95)), 50); ph = projector(o)
for ring, (n, r, z, L) in enumerate(((17, 16.5, 11, 15), (13, 12.5, 4.5, 12), (9, 9.5, -1, 8))):
    for i in range(n): a = 2 * math.pi * (i + ring * 0.5) / n; q = pos(a, r + 0.8, z); inn = -(U * math.cos(a) + W * math.sin(a)); HEAD.add(skin([tuple(q), tuple(q + inn * L * 0.4 + D * L * 0.42), tuple(q + inn * L * 0.95 + D * L * 0.25)], [L * 0.2, L * 0.14, 0.12], sub=1, name='t'), flat(mix(TOOTH, C(0xe8dab0), 0.4)), 26)
E = []
for s in (-1, 1):
    for a, r, z, q in ((0.9, 24.5, 6, 6.4), (0.4, 25, 4, 4.6)):
        aa = math.pi / 2 - s * a; o = (U * math.cos(aa) + W * math.sin(aa)); h = ph.ray_cast(pos(aa, 50, z), -o, 70); c = h[0] if h[0] is not None else pos(aa, r, z); k = Clay(0.7); e = c + D * q * 0.4; k.egg(tuple(c - o * 1.5), (q * 1.7,) * 3, R, k=0); k.egg(tuple(e + (o + D).normalized() * q * 1.3), (q * 1.05,) * 3, flat(BLACK), k=0.5, cut=True); m2, p2 = k.build(130); HEAD.add(m2, p2); dd = (o * 0.75 + D).normalized(); E.append({'at': [*(e + (o + D).normalized() * q * 0.55)], 'r': q, 'out': [*dd], 's': s})
for i in range(9):                                                 # the feelers
    a = 2 * math.pi * (i + 0.3) / 9; s2 = 1 if i % 2 else -1; q = [pos(a, 22, -6), pos(a + 0.05 * s2, 36, 8), pos(a + 0.18 * s2, 45, 26), pos(a + 0.34 * s2, 42, 46), pos(a + 0.5 * s2, 33, 56)]; k = Clay(1.2); k.limb([tuple(v) for v in q], [8, 6.6, 5, 3.4, 0.7], R, k=0); o2, p2 = k.build(170); HEAD.add(o2, p2)
HEAD.eyes = E; parts.append(HEAD); export('B_Wyrm', parts, out_path('B_Wyrm'), height=140, lean=0.0)
