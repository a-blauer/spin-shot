# Thunderhead (boss, storm; resculpted, NOTES 365): a thunderstorm in the shape of a puffball. Heaped billows of dark spore
# cloud, flat-bottomed and towering at the crown like an anvil, flickering inside; through its front a furious face of
# storm-lit bone, brows like cliffs, cheeks split with lightning, jaws wide on a throat of light. Bolts fork across the
# billows and hang beneath with a slant of beaded spore rain.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from bkit import _obj
reset(); parts = []; rg = random.Random(17)
C0_, C1_, C2_ = C(0x4c4a66), C(0x26243a), C(0x8f8cae)
def cloud(m, n): v = n1(m, 0.03, 5); t = max(0, min(1, (m.y - 120) / 130)); p = mix(C0_, C2_, max(0, n.y) * (0.35 + 0.5 * t)) if n.y > -0.15 else mix(C0_, C1_, min(1, -n.y * 1.3)); return mix(p, C1_, max(0, min(0.6, (0.45 - v) * 3)))
BN = bark(mix(CAP(0.9), FLESH(0.4), 0.2), mix(CAP(0.45), C(0x1c0a10), 0.55), mix(CAP(0.95), FLESH(0.9), 0.5), f=(0.05, 0.05, 0.05), seed=301)
def bolt(P, pts, w, seed, fork=2):
    """A lightning bolt: a hard-edged zigzag, thin at the end, with forks."""
    g = random.Random(seed); A = Vector(pts[0]); B = Vector(pts[1]); L = (B - A).length; q = [A]; n = 5
    for i in range(1, n): q.append(A.lerp(B, i / n) + Vector((g.uniform(-1, 1), g.uniform(-0.3, 0.3), g.uniform(-1, 1))) * L * 0.13)
    q.append(B); P.add(skin([tuple(v) for v in q], [w * (1 - 0.8 * i / n) for i in range(n + 1)], sub=0, name='bolt'), flat(GLOW(1)), 44)
    for f in range(fork): i = g.randrange(1, n); d = (B - A).normalized() * L * 0.3 + Vector((g.uniform(-1, 1), 0, g.uniform(-1, 1))) * L * 0.24; m = q[i] + d * 0.5 + Vector((g.uniform(-1, 1), 0, g.uniform(-1, 1))) * L * 0.05; P.add(skin([tuple(q[i]), tuple(m), tuple(q[i] + d)], [w * 0.6, w * 0.4, w * 0.12], sub=0, name='fork'), flat(GLOW(1)), 20)
TAIL = Part('Tail', [0, 70, 0])
for i, (x, z, L) in enumerate(((-46, 10, 92), (-18, 26, 74), (14, -8, 104), (42, 18, 84), (30, -34, 66), (-34, -30, 78), (0, 44, 58))): bolt(TAIL, ((x, 112, z), (x * 1.18 + 6 * math.sin(i * 2), 112 - L, z * 1.1)), 3.8, i + 3)
for i in range(24): a = i * 2.39996; r = 18 + 52 * ((i * 5) % 13) / 13; x, z = math.cos(a) * r, math.sin(a) * r; y1 = 74 - (i * 11) % 46; TAIL.add(skin([(x, 108, z), (x - 7, y1, z)], [0.6, 0.45], sub=0, name='rain'), flat(mix(C2_, GLOW(0.5), 0.4)), 8); TAIL.add(lathe([(0, 4.4), (1.9, 0.6), (0, -2.8)], c=(x - 7, y1, z), seg=5, name='drop'), flat(GLOW(1)))
parts.append(TAIL)
BODY = Part('Body', [0, 120, 0]); K = Clay(2.5); K.egg((0, 158, -14), (76, 52, 62), cloud, k=0)
B = [(-64, 140, 18, 36), (66, 142, 16, 37), (-84, 168, -14, 36), (86, 170, -16, 37), (-58, 196, 14, 38), (58, 198, 12, 39), (0, 214, 14, 42), (-32, 236, -16, 38), (34, 240, -18, 39), (0, 262, -24, 34), (-66, 214, -40, 34), (68, 216, -42, 35), (-40, 152, -62, 40), (42, 156, -64, 41), (0, 188, -72, 44), (0, 138, -60, 36), (-34, 120, 30, 27), (36, 121, 28, 28), (0, 120, -20, 40), (-90, 146, -44, 28), (92, 148, -46, 28), (-20, 284, -26, 23), (22, 280, -20, 22), (-52, 252, -36, 23), (54, 256, -38, 23)]
for x, y, z, r in B: K.egg((x, y, z), (r, r * 0.9, r), cloud, k=5)
for i in range(38): x, y, z, r = B[i % len(B)]; d = Vector((rg.uniform(-1, 1), rg.uniform(-0.1, 1), rg.uniform(-1, 1))).normalized(); q = r * rg.uniform(0.34, 0.5); K.egg(tuple(Vector((x, y, z)) + d * r * 0.86), (q, q * 0.9, q), cloud, k=3)
K.egg((0, 150, 78), (54, 47, 46), flat(C1_), k=8, cut=True)
K.field(lambda P: P[:, 1] - 104, (-130, 60, -120), (130, 104, 120), None, k=6, cut=True)                                               # a flat base, as a storm has
b, bp = K.build(6000, 'cloud'); BODY.add(b, lambda m, n: bp(m, n) if m.y > 107 else mix(C1_, GLOW(0.35), 0.35)); pj = projector(b)
def skinbolt(a, y, da, dy, w, seed):
    g = random.Random(seed); pts = []; O = Vector((0, 170, -14))
    for i in range(7): t = i / 6; aa = a + da * t + g.uniform(-0.09, 0.09) * (0 < i < 6); yy = y + dy * t + g.uniform(-6, 6) * (0 < i < 6); d = Vector((math.cos(aa), 0, math.sin(aa))); h = pj.ray_cast(Vector((0, yy, -14)) + d * 170, -d, 170); (h[0] is not None) and pts.append(h[0] + d * 1.2)
    len(pts) > 3 and BODY.add(skin([tuple(p) for p in pts], [w * (1 - 0.75 * i / len(pts)) for i in range(len(pts))], sub=0, name='arc'), flat(GLOW(1)), 60)
for i, (a, y, da, dy, w) in enumerate(((0.5, 236, -0.7, -80, 3.6), (2.6, 230, 0.8, -70, 3.6), (4.0, 240, 0.7, -90, 4), (5.4, 226, -0.7, -84, 3.6), (4.8, 190, 0.6, -50, 3), (3.4, 200, -0.5, -66, 3), (6.1, 180, 0.4, -46, 3), (1.57, 262, 0.7, -40, 3))): skinbolt(a, y, da, dy, w, i)
for i in range(20): a = i * 2.39996; y = 128 + (i * 37) % 130; d = Vector((math.cos(a), 0.2, math.sin(a))).normalized(); h = pj.ray_cast(Vector((0, y, -14)) + d * 170, -d, 170); (h[0] is not None) and h[0].z < 60 and BODY.add(decal(pj, h[0], h[1], 4.6 + i % 3, seg=12, rings=1, lift=0.8, wobble=0.2, seed=i), flat(GLOW(1) if i % 3 == 0 else C1_))
parts.append(BODY)
HEAD = Part('Head', [0, 120, 50]); K = Clay(1.35)
K.egg((0, 150, 52), (50, 44, 34), BN, k=0, e=2.5); K.limb([(-56, 194, 52), (-32, 184, 78), (-6, 166, 90)], [8, 14, 9], BN, k=5); K.limb([(56, 194, 52), (32, 184, 78), (6, 166, 90)], [8, 14, 9], BN, k=5); K.limb([(0, 172, 84), (0, 152, 92)], [6, 9], BN, k=5)
for s in (-1, 1):
    K.egg((s * 22, 163, 86), (13, 9, 12), flat(C(0x140a12)), k=2.5, cut=True); K.limb([(s * 46, 158, 66), (s * 36, 146, 82), (s * 20, 144, 87)], [9, 10, 6], BN, k=5); K.limb([(s * 50, 166, 40), (s * 66, 176, 26), (s * 76, 194, 20)], [13, 9, 1], BN, k=5)
    K.limb([(s * 46, 138, 50), (s * 40, 112, 60), (s * 20, 98, 72), (0, 95, 76)], [10, 10, 9.6, 9.6], BN, k=5)
K.egg((0, 121, 78), (32, 20, 26), flat(C(0x1a0a14)), k=2, cut=True, e=2.3); o, p = K.build(3400, 'mask'); HEAD.add(o, p); ph = projector(o); HEAD.eyes = [{'at': [s * 21, 163, 80], 'r': 9.6, 's': s, 'out': [s * 0.25, 0.0, 0.97]} for s in (-1, 1)]
HEAD.add(blob((0, 120, 60), (24, 14, 8), seg=16, name='throat'), flat(GLOW(1)), 70)
for i in range(9): t = i / 8 * 2 - 1; x = 27 * t; L = 17 - 6 * abs(t) + (i % 2) * 4; yb = 121 + 17.5 * math.sqrt(max(0.05, 1 - t * t * 0.9)); yl = 121 - 17.5 * math.sqrt(max(0.05, 1 - t * t * 0.9)); z = 84 - 10 * t * t; HEAD.add(skin([(x, yb + 3, z - 3), (x, yb - L * 0.45, z + 1), (x * 0.96, yb - L, z)], [4, 2.8, 0.2], sub=1, name='t'), flat(C(0xe6dcc4)), 28); (i % 2 == 1) and HEAD.add(skin([(x * 0.94, yl - 3, z - 3), (x * 0.94, yl + L * 0.45, z + 1), (x * 0.92, yl + L * 0.95, z)], [3.8, 2.6, 0.2], sub=1, name='t'), flat(C(0xd8ccae)), 26)
for s in (-1, 1):
    for pts, w in (([(s * 30, 152, 92), (s * 34, 144, 92), (s * 30, 138, 92), (s * 36, 126, 92), (s * 33, 112, 84)], 3), ([(s * 14, 190, 92), (s * 17, 181, 92), (s * 12, 176, 92), (s * 16, 170, 92)], 2.4), ([(s * 40, 176, 92), (s * 45, 168, 92), (s * 42, 160, 92)], 2.2)): HEAD.add(ribbon(ph, pts, w * 1.9, lambda p: (0, 0, 1), lift=0.4), flat(C(0x1a0a14))); HEAD.add(ribbon(ph, pts, w, lambda p: (0, 0, 1), lift=0.9), flat(GLOW(1)))
parts.append(HEAD); export('B_Thunderhead', parts, out_path('B_Thunderhead'), height=190)
