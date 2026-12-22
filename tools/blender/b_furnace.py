# The Furnace (boss, heat; resculpted, NOTES 365): a burned-out stump still burning inside. A huge hunched hulk of charcoal,
# alligatored into blocks with embers in every crack, its chest burst open on a white-hot core between ribs of char; two
# hollow chimney stumps on its shoulders glowing at their broken mouths; log arms, blackened, ending in hands of coals; a
# small head sunk between, a skull of char with fire behind the eyes and teeth. Fire whatever the strain; the core takes the
# strain's glow.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []; rg = random.Random(4)
K0, K1, K2 = C(0x2a2224), C(0x151113), C(0x483a38); CH = bark(K0, K1, K2, f=(0.07, 0.04, 0.07), seed=221); ASH = C(0x8a7c74); EMB, EMB2 = C(0xff7a1c), C(0xd8380e); CLAW = flat(C(0x0f0c0d))
def coal(m, n): return mix(CH(m, n), ASH, 0.45) if n.y > 0.55 and n1(m, 0.05, 6) > 0.5 else CH(m, n)
def blocks(f=0.045, amp=3.6, seed=0):                                   # charcoal cracks into blocks
    rgn = np.random.RandomState(seed)
    def fn(P):
        Q = P * np.array([f, f * 0.55, f], dtype=np.float32) + 50; i = np.floor(Q); d1 = np.full(len(P), 9.0); d2 = np.full(len(P), 9.0)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    c = i + np.array([dx, dy, dz]); h = np.sin(c @ np.array([[127.1, 269.5, 113.5], [311.7, 183.3, 271.9], [74.7, 246.1, 124.6]]) + seed) * 43758.5453; h = h - np.floor(h); d = np.linalg.norm(c + h * 0.8 + 0.1 - Q, axis=1); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); d1 = np.where(m, d, d1)
        return -amp * np.clip(1 - (d2 - d1) / 0.16, 0, 1)
    return fn
def embers(P, ob, pts_list, w, out, core=EMB):
    pr = projector(ob)
    for pts in pts_list: P.add(ribbon(pr, pts, w * 1.9, out, lift=0.4, taper=True), flat(EMB2)); P.add(ribbon(pr, pts, w, out, lift=0.9, taper=True), flat(core))
def crackle(P, ob, c, n, r, seed, w=2.2):                                # forked cracks of ember over a surface, seen from its axis c
    g = random.Random(seed); pr = projector(ob)
    for i in range(n):
        a = g.uniform(0, 6.28); y = g.uniform(c[1], c[2]); pts = []
        for q in range(4): d = Vector((math.cos(a), 0, math.sin(a))); h = pr.ray_cast(Vector((c[0], y, c[3])) + d * r, -d, r * 1.1); (h[0] is not None) and pts.append(tuple(h[0])); a += g.uniform(-0.28, 0.28); y -= g.uniform(6, 13)
        if len(pts) > 2: o = lambda p: (p.x - c[0], 0, p.z - c[3]); P.add(ribbon(pr, pts, w * 1.9, o, lift=0.4), flat(EMB2)); P.add(ribbon(pr, pts, w, o, lift=0.9), flat(EMB))
BODY = Part('Body', [0, 92, 0]); K = Clay(1.9)
K.limb([(0, 88, -4), (0, 108, -8), (0, 142, -10), (0, 176, -4), (0, 196, 6)], [36, 39, 51, 54, 30], coal, k=0, wide=(1.1, 1, 0.92)); K.egg((0, 186, -8), (64, 25, 34), coal, k=12); K.egg((0, 92, -4), (38, 14, 30), coal, k=8)
for s in (-1, 1): K.limb([(s * 44, 192, -10), (s * 58, 214, -14), (s * 64, 240, -16)], [25, 22, 24], coal, k=8); K.limb([(s * 60, 226, -15), (s * 66, 256, -17)], [14, 17], flat(C(0x3a1408)), k=2, cut=True)
K.egg((0, 146, 48), (25, 42, 27), flat(C(0x4a1a0a)), k=4, cut=True); K.bump(blocks(0.042, 3.8, 2))
b, bp = K.build(4000, 'body'); BODY.add(b, bp); pj = projector(b)
K = Clay(1.5); K.egg((0, 150, 22), (21, 34, 12), flat(GLOW(1)), k=0); K.egg((0, 124, 24), (15, 18, 11), flat(GLOW(1)), k=8); o, p = K.build(300); BODY.add(o, p)
K = Clay(1.3)
for i, (y, w) in enumerate(((176, 27), (161, 30), (146, 30), (131, 27), (117, 21))):                                                  # ribs of char across the hole, two snapped
    for s in (-1, 1):
        L = 0.34 if (i, s) in ((1, 1), (3, -1)) else 0.08; K.limb([(s * w * 1.12, y + 5, 26), (s * w * 0.86, y + 2, 44), (s * w * 0.5, y - 2, 50), (s * w * L, y - 5, 50)], [6.4, 5.4, 4.2, 2.4 if L < 0.2 else 1.2], coal, k=1.5)
K.limb([(0, 182, 48), (1, 158, 52), (-1, 134, 51), (0, 112, 42)], [5, 4.4, 4.2, 3], coal, k=2); o, p = K.build(900); BODY.add(o, p)
for s in (-1, 1):
    ob = blob((s * 63, 236, -15.6), (15, 5, 15), seg=14, name='fire'); BODY.add(ob, lambda m, n: GLOW(1) if n.y > 0.4 else EMB, 60)
    for i in range(6): a = i * 1.047 + s; q = Vector((s * 64 + math.cos(a) * 20, 247, -16 + math.sin(a) * 20)); BODY.add(skin([tuple(q - Vector((0, 8, 0))), tuple(q + Vector((math.cos(a) * 2, 6, math.sin(a) * 2))), tuple(q + Vector((math.cos(a) * 4, 14 + (i % 3) * 6, math.sin(a) * 4)))], [(6, 3.6), (4.4, 2.6), 0.3], sub=1, name='splinter'), coal, 28)
    for i in range(3): a = 1.0 + i * 2.1; BODY.add(skin([(s * 63 + math.cos(a) * 6, 236, -15 + math.sin(a) * 6), (s * 63 + math.cos(a) * 8, 250, -15 + math.sin(a) * 8), (s * 64 + math.cos(a) * 3, 268 + i * 5, -16 + math.sin(a) * 3)], [6.4, 4.6, 0.3], sub=1, name='flame'), lambda m, n: mix(GLOW(1), EMB, max(0, min(1, (m.y - 238) / 20))), 40)
crackle(BODY, b, (0, 118, 200, -6), 17, 110, 5, 2.4); shag(BODY, (0, 92, -4), 38, 30, 28, [flat(K1), flat(K0), flat(C(0x3a1c12))], n=26, r=5.6, seed=6)
for i in range(9): x = rg.uniform(-50, 50); z = rg.uniform(-30, 6); h = pj.ray_cast(Vector((x, 280, z)), Vector((0, -1, 0)), 160); (h[0] is not None) and h[1].y > 0.4 and BODY.add(blob(tuple(h[0]), (rg.uniform(4, 8), 3, rg.uniform(4, 8)), e=0.6, seg=8, name='coal'), flat(EMB if i % 3 == 0 else K1), 30)
parts.append(BODY); LB = coal
for s in (-1, 1): L = leg(s, (26, 94, -4), (34, 54, 8), (34, 20, -4), 21.5, LB, toes=4, foot=23, toe=18, toe_r=6.6, spread=22, claw=CLAW, tris=1200, voxel=1.6, thick=(1.0, 1.1, 1.0, 0.86, 1.0, 0.92, 0.86), pivot=(28, 92, -8), extra=lambda K, s: K.bump(blocks(0.055, 2.6, 3))); crackle(L, L.main, (s * 33, 34, 84, 2), 6, 60, 7 + s, 1.9); parts.append(L)
for s in (-1, 1):
    A = arm(s, (62, 184, -6), (84, 130, -8), (88, 74, 22), 22, LB, fingers=4, flen=28, fr=6.6, claw=CLAW, tris=1800, voxel=1.6, aim=(-0.05, -0.86, 0.5), curl=(-0.15, -0.35, 0.35), fan=0.28, thick=(1.05, 1.06, 0.86, 0.84, 1.14, 1.04, 0.84), palm=1.4, delt=1.1, pivot=(62, 182, 6), extra=lambda K, s: K.bump(blocks(0.05, 3, 5))); crackle(A, A.main, (s * 86, 90, 128, 8), 8, 70, 11 + s, 2.2); crackle(A, A.main, (s * 74, 150, 190, -7), 4, 70, 21 + s, 2.0)
    A.add(decal(projector(A.main), tuple(A.hand), (0, -0.2, 1) if False else (-s * 0.6, -0.1, 0.8), 9, seg=14, rings=2, lift=0.6, wobble=0.3, seed=s), flat(EMB)); parts.append(A)
HEAD = Part('Head', [0, 196, 30])
def ex(K, zf):
    for s in (-1, 1): K.limb([(s * 17, 214, 34), (s * 26, 226, 28), (s * 27, 240, 34)], [6.4, 4.6, 0.6], coal, k=3)
    K.bump(blocks(0.09, 1.7, 9))
face(HEAD, (0, 206, 46), 20, 19, 19, coal, eye=(8.6, 4.4, 5.4), mouth=(11, 5.6, -9), teeth=(7, 7), brow=1.6, nose=0.6, jaw=1.4, cheek=1.1, sq=2.4, neck=[([(0, 188, 16), (0, 198, 32)], [22, 20])], extra=ex, tris=1900, voxel=1.0, tooth=flat(C(0x0f0c0d)), inside=flat(EMB)); HEAD.add(blob((0, 197, 50), (9, 4.4, 8), seg=12, name='throat'), flat(C(0xffc23a)), 50)
crackle(HEAD, HEAD.pieces[0][0], (0, 205, 224, 40), 5, 50, 31, 1.5); parts.append(HEAD)
export('B_Furnace', parts, out_path('B_Furnace'), height=240, scale=1.4, reach=0.25)
