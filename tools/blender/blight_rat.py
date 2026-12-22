# Blight Rat (Leaper; resculpted, NOTES 371): a sewer rat the size of a hog, the mold in it to the bone. Back humped high over
# heavy haunches, ribs and spine showing where the fur has gone in patches; three tall caps rooted along the spine, roots
# running from them under the skin. A long wedge of a head carried low: torn round ears, lit eyes, lips drawn back off
# yellow chisel teeth. Pink hands with long nails, long sprung hind feet, and a ringed whip of a tail, bald and scabbed.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []; rg = random.Random(12)
F0, F1, F2 = C(0x6a4c38), C(0x3a271c), C(0x8c6a4e); FUR = bark(F0, F1, F2, f=(0.09, 0.09, 0.04), seed=401); P0, P1, P2 = C(0xc07a6c), C(0x8a4a44), C(0xd8998a); SK = bark(P0, P1, P2, f=(0.14, 0.14, 0.14), seed=402); CLAW = flat(C(0x2a1c16)); BN = lambda m, n: mix(C(0xe0b84a), C(0x9a6a22), max(0, min(1, 0.5 - n.y * 0.5))); SH = [flat(F1), flat(C(0x4c3526)), flat(C(0x5a4232))]
def tuft(P, c, d, L, r, i): d = Vector(d).normalized(); c = Vector(c); P.add(skin([tuple(c - d * 1.4), tuple(c + d * L * 0.5 + Vector((0, 0.5, 0))), tuple(c + d * L - Vector((0, L * 0.16, 0)))], [(r, r * 0.6), (r * 0.7, r * 0.42), 0.15], sub=1, name='fur'), SH[i % 3], 22)
def limbs(m, n): return SK(m, n) if m.y < 15 + 5 * n1(m, 0.2, 3) else FUR(m, n)
BODY = Part('Body', [0, 38, 0]); K = Clay(0.95)
K.limb([(0, 38, -46), (0, 47, -34), (0, 55, -14), (0, 55, 6), (0, 49, 24), (0, 47, 36)], [10, 19, 22.5, 20, 16.5, 12.5], FUR, k=0, wide=(0.92, 1.04, 1)); K.egg((0, 32, -14), (17, 12, 26), FUR, k=7)
for s in (-1, 1):
    K.egg((s * 14.5, 40, -28), (10, 17, 15), FUR, k=5); K.egg((s * 11.5, 45, 22), (7.6, 13, 10), FUR, k=5)
    for i in range(5): z = 13 - i * 5.6; K.limb([(s * 4, 73 - abs(i - 2) * 0.9, z - 2), (s * 17.6, 62, z), (s * 19.6, 48, z + 1.6), (s * 10, 34, z + 4)], [1.1, 1.8, 1.7, 0.9], SK if s > 0 and i in (1, 2, 3) else FUR, k=1.2)
    K.egg((s * 21, 55, 1), (4, 9, 11), SK if s > 0 else FUR, k=1.6, cut=True)
for i in range(9): K.egg((0, 57.5 + 19.5 * math.sin(0.55 + i * 0.27), 27 - i * 7.4), (2.0, 2.6, 2.4), F2 and flat(mix(F2, P2, 0.35)), k=1.6)
b, bp = K.build(2300, 'body'); BODY.add(b, bp); pj = projector(b)
for i in range(54):
    z = rg.uniform(-40, 34); a = rg.uniform(-2.0, 2.0); o = Vector((math.sin(a), math.cos(a), 0)); c = Vector((0, 48, z))
    if a > 0.75 and -16 < z < 13: continue
    h = pj.ray_cast(c + o * 50, -o, 50); (h[0] is not None) and tuft(BODY, h[0], h[1] * 0.5 + Vector((0, -0.12 if abs(a) > 1 else 0.12, -0.9)), rg.uniform(7, 12), rg.uniform(1.9, 2.9), i)
CAPS = [((0, 76, -10), (0.05, 1, -0.08), 38, 17), ((-7, 72, 6), (-0.36, 1, 0.22), 24, 12.5), ((8, 70, -24), (0.42, 1, -0.26), 26, 13.5), ((-9, 68, -28), (-0.5, 1, -0.4), 13, 8), ((6, 74, 9), (0.4, 1, 0.4), 11, 6.6)]
grow_mushrooms(BODY, pj, CAPS, glow_spots=True)
for i, (a, L) in enumerate(((0.5, 24), (1.3, 28), (-0.6, 26), (-1.4, 22), (2.5, 24), (-2.6, 26))):      # roots running under the skin from the foot of the stalks
    pts = []
    for q in range(6): t = q / 5; x, z = math.sin(a + 0.25 * math.sin(q * 1.9)) * L * t, -10 + math.cos(a) * L * t; h = pj.ray_cast(Vector((x, 48, z)) + Vector((x * 0.03, 1, 0)).normalized() * 60, -Vector((x * 0.03, 1, 0)).normalized(), 60); (h[0] is not None) and pts.append(h[0])
    len(pts) > 3 and BODY.add(ribbon(pj, pts, 3.4, lambda p: p - Vector((0, 40, p.z)), lift=0.8), flat(mix(FLESH(0.7), F0, 0.5)))
sore(BODY.add, pj, (17, 40, -30), (1, 0, -0.1), 3.6, 5); rot_patch(BODY.add, pj, (-20, 46, -4), (-1, 0.1, 0), 6.5, 7); parts.append(BODY)
for s in (-1, 1):
    K = Clay(0.62); K.limb([(p[0] * s, p[1], p[2]) for p in ((14, 44, -26), (18, 31, -14), (18.5, 24, -12), (18, 17, -24), (18, 9, -33), (18, 5, -30))], [13, 9.5, 6.4, 4.2, 3.0, 3.0], limbs, k=0); K.limb([(s * 18, 4.6, -32), (s * 18.6, 3.4, -20), (s * 19.4, 2.6, -10)], [3.2, 2.6, 2.7], SK, k=1.6, wide=(1.2, 0.8, 1)); ends = []
    for q in (-1, 0, 1): e = (s * (19.6 + q * 3.6), 1.7, -1.5 - abs(q) * 1.6); K.limb([(s * 19.4 + q * 1.6 * s, 2.6, -10), (s * (19.5 + q * 2.8), 3.2, -6), e], [1.7, 1.6, 1.2], SK, k=0.8); ends.append(e)
    o, p = K.build(780, floor=0.4); P = Part('LegFront' if s > 0 else 'LegBack', [s * 16, 40, -28]); P.add(o, p); P.joint = [[0, 24, -12], [0, 9, -33]]; [P.add(skin([(e[0], 2.0, e[2] - 1), (e[0], 2.4, e[2] + 2.4), (e[0], 0.3, e[2] + 6)], [1.1, 0.8, 0.1], sub=1, name='claw'), CLAW, 22) for e in ends]; pl = projector(o)
    for i in range(6): h = pl.ray_cast(Vector((s * (30), 36 - i * 3.4, -40 + i * 2)), Vector((-s * 0.7, 0, 0.7)), 40); (h[0] is not None) and tuft(P, h[0], (s * 0.3, -0.5, -0.8), 8 - i * 0.6, 2, i)
    parts.append(P)
for s in (-1, 1):
    K = Clay(0.55); K.limb([(p[0] * s, p[1], p[2]) for p in ((11, 46, 23), (15, 31, 18), (15.6, 25, 18.5), (14.6, 14, 27), (14.4, 6, 31), (14.4, 4, 33))], [8.4, 6.2, 4.4, 3.4, 2.4, 2.5], limbs, k=0); ends = []
    for q in (-1.5, -0.5, 0.5, 1.5): e = (s * 14.6 + q * 2.9, 1.5, 41.5 - abs(q) * 1.4); K.limb([(s * 14.4 + q * 1.2, 3.2, 34), (s * 14.5 + q * 2.4, 4.0, 38), e], [1.5, 1.35, 1.0], SK, k=0.7); ends.append(e)
    o, p = K.build(720, floor=0.4); P = Part('ArmFront' if s > 0 else 'ArmBack', [s * 12, 38, 22]); P.add(o, p); P.joint = [[0, 25, 18.5], [0, 6, 31]]; [P.add(skin([(e[0], 1.9, e[2] - 1), (e[0], 2.3, e[2] + 2.2), (e[0], 0.3, e[2] + 5.6)], [0.95, 0.7, 0.1], sub=1, name='claw'), CLAW, 20) for e in ends]; pl = projector(o)
    for i in range(4): h = pl.ray_cast(Vector((s * 16, 36 - i * 3.4, -10)), Vector((0, 0, 1)), 60); (h[0] is not None) and tuft(P, h[0], (s * 0.2, -0.6, -0.8), 7 - i * 0.7, 1.8, i)
    parts.append(P)
TAIL = Part('Tail', [0, 36, -46]); TP = [(0, 41, -44), (0, 34, -58), (4, 25, -74), (8, 22, -92), (6, 30, -108), (0, 44, -116), (-6, 58, -114), (-8, 68, -106)]; SP = spline(TP, 5); n = len(SP); prof = []; K = Clay(0.62); K.limb(TP, [6.4, 5.2, 4.3, 3.6, 3.0, 2.4, 1.7, 0.7], SK, k=0)
for i in range(2, n - 3, 2): K.egg(tuple(SP[i]), (6.6 - 5.0 * i / n,) * 3, flat(mix(P1, P0, 0.45)), k=0.9)                    # the rings of a rat's tail
o, p = K.build(900); TAIL.add(o, p); pt = projector(o); [tuft(TAIL, tuple(SP[i] + np.array([0, 3, 0])), (0, 0.4, -1), 8, 2, i) for i in (0, 1, 2, 3)]; parts.append(TAIL)
HEAD = Part('Head', [0, 48, 34]); K = Clay(0.62)
K.limb([(0, 48, 30), (0, 52, 42), (0, 55, 52)], [12.5, 12, 11.4], FUR, k=0, wide=(0.95, 1.05, 1)); K.limb([(0, 56, 54), (0, 53.5, 68), (0, 49, 82), (0, 46.5, 91)], [11, 8.4, 5.6, 4.4], FUR, k=4, wide=(1, 0.95, 1)); K.egg((0, 47.4, 95), (3.4, 3, 2.8), flat(P1), k=1)
K.limb([(0, 63, 58), (0, 58.6, 72), (0, 52.6, 88)], [3, 2.6, 2], FUR, k=2.4)
for s in (-1, 1):
    K.limb([(s * 7, 63.4, 56), (s * 8.6, 62, 63), (s * 5, 58.6, 71)], [2.6, 2.8, 1.3], FUR, k=1.4); K.egg((s * 8.4, 57, 63.4), (3.8, 3.3, 4.4), flat(C(0x1a0e0a)), k=1, cut=True); K.egg((s * 8.4, 48.5, 58), (5.4, 6, 8), FUR, k=2.4); K.limb([(s * 6.4, 51.6, 72), (s * 5, 48.6, 82), (s * 2.4, 46.4, 90)], [2.0, 1.8, 1.4], SK, k=0.9)      # brow, socket, cheek, the lip drawn back
    K.limb([(s * 5.6, 43, 56), (s * 4.8, 37.4, 68), (s * 3, 35.4, 80), (0, 35.4, 84)], [4, 3, 2.4, 2.2], FUR, k=2)
    K.limb([(s * 9.6, 61, 45), (s * 15, 69, 43)], [3, 2.4], FUR, k=1.6)
K.egg((0, 42.4, 72), (4.8, 3.6, 13), flat(MOUTH), k=0.9, cut=True); o, p = K.build(2000); HEAD.add(o, p); ph = projector(o); HEAD.eyes = [{'at': [s * 7.6, 57, 64], 'r': 3.7, 's': s, 'out': [s * 0.72, 0.16, 0.66]} for s in (-1, 1)]
for s in (-1, 1):                                                                       # ears: thin dished rounds, notched and torn
    bm = bmesh.new(); c0 = Vector((s * 15.4, 70, 43)); ax = Vector((s * 0.62, 0.78, 0.02)).normalized(); wd = Vector((0.5 * -s, 0.35, 0.8)).normalized(); wd = (wd - ax * wd.dot(ax)).normalized(); no = ax.cross(wd); ct = bm.verts.new(c0 + ax * 7 - no * s * 2.6 * -1); R = []
    for i in range(18): a = i / 18 * 2 * math.pi; r = 11.4 * (0.62 if (i == 4 and s > 0) or (i == 13 and s < 0) else 0.9 if i % 5 == 2 else 1); R.append(bm.verts.new(c0 + ax * (7.6 + math.sin(a) * r) + wd * math.cos(a) * r * 0.86))
    [bm.faces.new((ct, R[i], R[(i + 1) % 18])) for i in range(18)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=1.1); HEAD.add(_obj('ear', bm), lambda m, n, c0=c0, ax=ax: mix(P0, P2, 0.4) if (m - c0 - ax * 7.6).length < 8.4 and n.z > 0 else mix(F0, P1, 0.45), 100)
for x in (-1.35, 1.35):
    HEAD.add(skin([(x, 47, 90), (x * 1.05, 42, 94), (x * 1.0, 34.5, 92.6)], [(1.5, 1.2), (1.45, 1.05), (1.1, 0.25)], sub=1, name='t'), BN, 34); HEAD.add(skin([(x, 36, 82), (x, 40.6, 86), (x, 45, 86.4)], [(1.3, 1.0), (1.2, 0.9), (0.9, 0.2)], sub=1, name='t'), BN, 30)
for s in (-1, 1):
    for i in range(3): HEAD.add(skin([(s * (4.8 - i * 0.4), 47.6 - i * 0.4, 70 + i * 4), (s * (4.8 - i * 0.4), 43.6 - i * 0.4, 70.6 + i * 4)], [1.1, 0.12], sub=1, name='t'), BN, 14)
    for i, (dy, L) in enumerate(((3, 21), (0, 24), (-3, 19))): HEAD.add(skin([(s * 3.4, 48.6 + dy * 0.3, 88 - i), (s * 12, 49.6 + dy, 89 - i * 2), (s * (3 + L), 47 + dy * 2.2, 83 - i * 3)], [0.34, 0.28, 0.08], sub=1, name='whisker'), flat(C(0x2a1c16)), 14)
HEAD.add(skin([(0, 40, 66), (0.6, 39, 78), (2, 36, 90), (4, 30, 95)], [(3, 1.1), (2.7, 1), (2.1, 0.8), 0.4], sub=1, name='tongue'), flat(C(0x9a3a44)), 50)
for i in range(18): a = rg.uniform(-2.2, 2.2); z = rg.uniform(34, 52); o_ = Vector((math.sin(a), math.cos(a), 0)); h = ph.ray_cast(Vector((0, 50, z)) + o_ * 30, -o_, 30); (h[0] is not None) and tuft(HEAD, h[0], h[1] * 0.5 + Vector((0, 0, -0.9)), rg.uniform(7, 11), rg.uniform(1.8, 2.6), i)
rot_patch(HEAD.add, ph, (-9, 52, 58), (-1, 0, 0.2), 3.6, 9); parts.append(HEAD); export('BlightRat', parts, out_path('BlightRat'), height=105, beast=True)
