# Spore Pod (Totem; resculpted, NOTES 365): a clutch of leathery eggs about to hatch in a nest of matted threads. Each sac is
# ribbed and veined, slumped a little under its own weight, with a cross of lips drawn shut on top; the big one in the middle
# (the Head, which trembles before it hatches) has peeled open into four thick petals over a wet lit throat.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
reset(); parts = []; rg = random.Random(3)
S0, S1, S2 = mix(FLESH(0.7), C(0x6a4a38), 0.38), mix(FLESH(0.3), C(0x35221a), 0.65), FLESH(0.92); SAC = bark(S0, S1, S2, f=(0.13, 0.05, 0.13), seed=91); MAT = bark(C(0x6a5a48), C(0x3c3026), C(0x857460), f=(0.12, 0.2, 0.12), seed=92)
def sac(P, c, r, h, open_=0, seed=0, tris=300, voxel=1.0, ribs=7):
    def pt(m, n): t = (m.y - c[1]) / h; p = SAC(m, n); return mix(p, S1, max(0, 0.75 - t * 2.2)) if t < 0.34 else p
    K = Clay(voxel); K.egg((c[0], c[1] + h * 0.4, c[2]), (r, h * 0.46, r), pt, k=0); K.egg((c[0], c[1] + h * 0.66, c[2]), (r * 0.7, h * 0.34, r * 0.7), pt, k=r * 0.5)
    K.bump(lambda Q: 0.055 * r * np.sin(np.arctan2(Q[:, 2] - c[2], Q[:, 0] - c[0]) * ribs + seed) * np.clip((Q[:, 1] - c[1]) / h * 3, 0, 1))
    if open_:
        for i in range(4):
            a = math.pi / 4 + i * math.pi / 2; d = (math.cos(a), math.sin(a)); u = (-d[1], d[0])
            for w in (-0.5, 0, 0.5): f = r * w; K.limb([(c[0] + d[0] * r * 0.55 + u[0] * f, c[1] + h * 0.74, c[2] + d[1] * r * 0.55 + u[1] * f), (c[0] + d[0] * r * 0.74 + u[0] * f, c[1] + h * 0.92, c[2] + d[1] * r * 0.74 + u[1] * f), (c[0] + d[0] * r * 1.12 + u[0] * f * 0.7, c[1] + h * 1.0, c[2] + d[1] * r * 1.12 + u[1] * f * 0.7), (c[0] + d[0] * r * 1.42 + u[0] * f * 0.1, c[1] + h * 0.92, c[2] + d[1] * r * 1.42 + u[1] * f * 0.1)], [r * 0.26, r * 0.22, r * 0.15, r * 0.05], pt, k=r * 0.12)
        K.egg((c[0], c[1] + h * 0.98, c[2]), (r * 0.66, h * 0.34, r * 0.66), flat(mix(C(0x6a2a26), C(0x2a0c0c), 0.4)), k=1.5, cut=True)
    else:
        for i in range(2): a = seed + i * math.pi / 2; d = (math.cos(a), math.sin(a)); K.limb([(c[0] - d[0] * r * 0.42, c[1] + h * 0.93, c[2] - d[1] * r * 0.42), (c[0], c[1] + h * 1.03, c[2]), (c[0] + d[0] * r * 0.42, c[1] + h * 0.93, c[2] + d[1] * r * 0.42)], [r * 0.12, r * 0.17, r * 0.12], pt, k=r * 0.12)
    o, p = K.build(tris, 'sac'); P.add(o, p); po = projector(o)
    for i in range(3 if not open_ else 6):
        a = seed + i * 6.283 / (3 if not open_ else 6) + 0.4; pts = []
        for q in range(5): t = 0.08 + q * 0.15; aa = a + 0.16 * math.sin(q * 2.1 + i); pts.append((c[0] + math.cos(aa) * r, c[1] + h * t, c[2] + math.sin(aa) * r))
        P.add(ribbon(po, pts, r * 0.13, lambda m: (m.x - c[0], 0.1, m.z - c[2]), lift=0.35), flat(GLOW(0.95)))
    return po
BODY = Part('Body', [0, 0, 0]); K = Clay(1.6); K.egg((0, 0, 0), (45, 8, 43), MAT, k=0)
for i in range(16):
    a = i * 0.3927 + rg.uniform(-0.12, 0.12); L = rg.uniform(56, 78); w = rg.uniform(-0.35, 0.35); K.limb([(math.cos(a) * 28, 5, math.sin(a) * 28), (math.cos(a + w * 0.5) * L * 0.6, 5.5, math.sin(a + w * 0.5) * L * 0.6), (math.cos(a + w) * L, 0.8, math.sin(a + w) * L)], [5.2, 3.9, 0.9], MAT, k=2.5)
for i in range(9): a = i * 0.698; K.limb([(math.cos(a) * 33, 3, math.sin(a) * 33), (math.cos(a + 0.45) * 37, 10, math.sin(a + 0.45) * 37), (math.cos(a + 0.9) * 32, 3, math.sin(a + 0.9) * 32)], [3.6, 4, 3.2], MAT, k=2)
b, bp = K.build(1500, 'nest', floor=0.2); BODY.add(b, bp); pm = projector(b)
for i, (x, z, r, h) in enumerate(((-25, 13, 12, 31), (21, 19, 10.5, 25), (27, -14, 13, 33), (-19, -23, 11, 27), (5, -31, 8.5, 20), (-34, -7, 7.5, 16), (3, 32, 7.5, 16))): sac(BODY, (x, 1, z), r, h, seed=i * 1.3, tris=270)
rot_patch(BODY.add, pm, (-34, 6, 26), (0, 1, 0), 8, 3); rot_patch(BODY.add, pm, (36, 6, 6), (0, 1, 0), 7, 6); sore(BODY.add, pm, (13, 6, 38), (0, 1, 0.2), 4, 8); parts.append(BODY)
HEAD = Part('Head', [0, 30, 0]); po = sac(HEAD, (0, 0.5, 0), 20, 60, open_=1, seed=2.2, tris=1500, ribs=9)
HEAD.add(blob((0, 46, 0), (9.5, 7, 9.5), seg=14, name='inside'), flat(GLOW(0.95)), 70)
for i in range(3): a = i * 2.09; HEAD.add(skin([(math.cos(a) * 5, 48, math.sin(a) * 5), (math.cos(a) * 6 + 1, 57, math.sin(a) * 6), (math.cos(a + 0.6) * 10, 64, math.sin(a + 0.6) * 10), (math.cos(a + 1) * 11, 70, math.sin(a + 1) * 11)], [2.4, 2.0, 1.4, 0.3], sub=1, name='feeler'), flat(mix(CAP(0.8), FLESH(0.8), 0.5)), 50)
rot_patch(HEAD.add, po, (-16, 12, -10), (-1, 0, -0.5), 6, 12); parts.append(HEAD); export('SporePod', parts, out_path('SporePod'), height=64, lean=0.0)
