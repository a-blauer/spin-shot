# The Lamplighter (boss, decoy; resculpted, NOTES 365): an anglerfish of the deep dark, grown out of a fungus. One huge
# hinged gape, underjaw jutting past the upper, both hung with glass-needle teeth far too long to close; a small mean eye
# each side under a plated brow; a hide like wet leather, warted, with a line of lit pores; ragged ribbed fins, a tail like
# a torn fan; and arching over its brow on a jointed stalk the lure: a lit pod in a cage of tendrils.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from bkit import _obj
reset(); parts = []; rg = random.Random(19)
H0, H1, H2 = C(0x353a54), C(0x191b2c), C(0x5a6084); HD = bark(H0, H1, H2, f=(0.05, 0.05, 0.05), seed=311); BL = bark(mix(FLESH(0.5), H0, 0.55), H1, mix(FLESH(0.75), H2, 0.35), f=(0.06, 0.06, 0.06), seed=312); GUM = bark(C(0x7a2c34), C(0x3a1018), C(0x9a4448), f=(0.07, 0.07, 0.07), seed=313)
def fin(P, base, tips, col, th=1.3, seed=0):
    """A ragged fin: rays from base points to tips with torn web between."""
    n = len(base); bm = bmesh.new(); R = []
    for i in range(n):
        b0, t0 = Vector(base[i]), Vector(tips[i]); R.append([bm.verts.new(b0.lerp(t0, q / 4)) for q in range(5)])
    for i in range(n - 1):
        mid = [];
        for q in range(5): a, b1 = R[i][q].co, R[i + 1][q].co; k = 1 - (0.34 if q == 4 else 0.12 if q == 3 else 0); c = (a + b1) / 2; o = (Vector(base[i]) + Vector(base[i + 1])) / 2; mid.append(bm.verts.new(o + (c - o) * k))
        for q in range(4): bm.faces.new((R[i][q], mid[q], mid[q + 1], R[i][q + 1])); bm.faces.new((mid[q], R[i + 1][q], R[i + 1][q + 1], mid[q + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=th); P.add(_obj('web', bm), col)
    for i in range(n): b0, t0 = Vector(base[i]), Vector(tips[i]); P.add(skin([tuple(b0), tuple(b0.lerp(t0, 0.5)), tuple(b0.lerp(t0, 1.07))], [3.4, 2.3, 0.3], sub=1, name='ray'), flat(mix(CAP(0.5), C(0x1a1420), 0.5)), 30)
WEB = lambda m, n: mix(mix(CAP(0.9), C(0x2a1420), 0.25), CAP(1), 0.5 + 0.5 * math.sin(m.x * 0.3 + m.y * 0.25))
TAIL = Part('Tail', [0, 96, -60]); K = Clay(1.2); K.limb([(0, 104, -50), (0, 102, -76), (0, 100, -96)], [26, 15, 9], HD, k=0, wide=(0.72, 1.1, 1)); o, p = K.build(420); TAIL.add(o, p)
fin(TAIL, [(0, 100 + (i - 3) * 2.6, -92) for i in range(7)], [(0, 100 + 56 * math.sin((i - 3) * 0.42), -98 - 52 * math.cos((i - 3) * 0.42)) for i in range(7)], WEB); parts.append(TAIL)
BODY = Part('Body', [0, 100, 0]); K = Clay(1.9)
K.limb([(0, 108, -56), (0, 116, -28), (0, 124, 6), (0, 128, 34)], [40, 62, 68, 52], HD, k=0, wide=(1.08, 1, 1)); K.limb([(-52, 96, -4), (-38, 72, 42), (0, 62, 74), (38, 72, 42), (52, 96, -4)], [22, 21, 19, 21, 22], HD, k=9); K.egg((0, 74, 10), (48, 26, 48), BL, k=10)     # skull, the great underjaw, the belly
K.limb([(-50, 128, 30), (-32, 134, 62), (0, 137, 76), (32, 134, 62), (50, 128, 30)], [14, 13, 12, 13, 14], HD, k=7)                                                 # the upper lip
K.egg((0, 101, 58), (46, 26, 56), GUM, k=4, cut=True, e=2.2)
for s in (-1, 1):
    K.limb([(s * 50, 152, 26), (s * 36, 164, 50), (s * 16, 160, 64)], [8, 11, 7], HD, k=5); K.egg((s * 41, 147, 52), (13, 10, 13), flat(BLACK), k=2, cut=True); K.limb([(s * 60, 118, 0), (s * 62, 100, 20), (s * 52, 86, 34)], [8, 9, 7], HD, k=6)
    for i in range(3): K.limb([(s * 58, 138 - i * 2, -14 - i * 9), (s * 66, 116, -18 - i * 9), (s * 56, 92 + i * 2, -14 - i * 9)], [1.6, 2.4, 1.6], flat(C(0x5a1a22)), k=1.2, cut=True)      # gill slits
K.bump(lambda P: np.maximum(0, noise3(P, 0.11, 6) - 0.62) * 12); b, bp = K.build(4600, 'body'); BODY.add(b, bp); pj = projector(b)
BODY.eyes = [{'at': [*(Vector((s * 41, 147, 52)) + Vector((s * 0.6, 0.02, 0.8)).normalized() * 0.5)], 'r': 10.5, 's': s, 'out': [s * 0.6, 0.02, 0.8]} for s in (-1, 1)]; BODY.add(blob((0, 100, 18), (24, 16, 10), seg=14, name='gullet'), flat(GLOW(0.9)), 60)
GLASS = lambda m, n: mix(C(0xd8dcc8), mix(FLESH(0.8), GLOW(0.2), 0.3), 0.4)
for i in range(13):
    t = i / 12 * 2 - 1; a = t * 1.32; x = 45 * math.sin(a); z = 24 + 50 * math.cos(a); L = 34 - 13 * abs(t) + (i % 2) * 11; BODY.add(skin([(x, 73, z - 2), (x * 1.03, 73 + L * 0.5, z + 5), (x * 0.99, 74 + L, z + 1)], [4.2, 2.8, 0.18], sub=1, name='t'), GLASS, 34)
    if i < 12: a2 = (t + 1 / 12) * 1.26; x = 42 * math.sin(a2); z = 18 + 50 * math.cos(a2); L = 27 - 10 * abs(t) + ((i + 1) % 2) * 10; BODY.add(skin([(x, 129, z - 2), (x * 1.02, 128 - L * 0.5, z + 4), (x * 0.99, 127 - L, z)], [3.8, 2.5, 0.18], sub=1, name='t'), GLASS, 32)
for s in (-1, 1):
    for i in range(9): t = i / 8; d = Vector((s, 0.18 - 0.1 * t, -0.2 + 0.1 * t)).normalized(); h = pj.ray_cast(Vector((0, 128 - 16 * t, 26 - 80 * t)) + d * 120, -d, 120); (h[0] is not None) and (BODY.add(decal(pj, h[0], h[1], 4.8 - t * 1.6, seg=12, rings=1, lift=0.5), flat(H1)), BODY.add(decal(pj, h[0], h[1], 3.1 - t, seg=10, rings=1, lift=0.9), flat(GLOW(1))))
    fin(BODY, [(s * 60, 96 + i * 4.4, -12 - i * 2) for i in range(6)], [(s * (98 - 5 * i), 62 + i * 19, -40 - 8 * math.sin(i * 1.1)) for i in range(6)], WEB)
fin(BODY, [(0, 184 - 0.012 * (i * 11 - 4) ** 2, 14 - i * 11) for i in range(8)], [(0, 222 + 12 * math.sin(i * 0.5) - i * 5, 2 - i * 14.4) for i in range(8)], WEB)
for i in range(9): a = i * 0.7; BODY.add(skin([(24 * math.cos(a), 52, 34 + 22 * math.sin(a)), (26 * math.cos(a), 40, 36 + 24 * math.sin(a)), (24 * math.cos(a) + 3, 28 - (i % 3) * 5, 36 + 22 * math.sin(a))], [3, 1.9, 0.3], sub=1, name='barbel'), flat(mix(CAP(0.7), H1, 0.4)), 26)
rot_patch(BODY.add, pj, (-40, 168, -20), (-0.6, 0.8, 0), 13, 5); sore(BODY.add, pj, (50, 88, 10), (0.9, -0.3, 0.2), 6, 7); parts.append(BODY)
HEAD = Part('Head', [0, 160, 10]); K = Clay(0.95); pts = [(0, 172, 24), (0, 202, 22), (3, 230, 40), (3, 238, 68), (0, 222, 92), (0, 210, 98)]; K.limb(pts, [10, 6.4, 5, 4.4, 3.8, 3], HD, k=0)
for q in pts[1:5]: K.egg(q, (7, 6.6, 7), HD, k=2.4)
o, p = K.build(620); HEAD.add(o, p); L0 = Vector((0, 194, 99))
HEAD.add(lathe([(0, 15), (6, 13.4), (11.5, 6), (13, -2), (10, -10.6), (4, -15), (0, -16)], c=tuple(L0), seg=18, name='lure'), flat(GLOW(1)))
for i in range(6): a = i * 1.0472 + 0.3; c, s = math.cos(a), math.sin(a); HEAD.add(skin([tuple(L0 + Vector((c * 2.4, 17, s * 2.4))), tuple(L0 + Vector((c * 13, 9, s * 13))), tuple(L0 + Vector((c * 16.4, -6, s * 16.4))), tuple(L0 + Vector((c * 10, -22, s * 10))), tuple(L0 + Vector((c * 13, -32 - (i % 2) * 8, s * 13)))], [2.8, 2.3, 1.9, 1.4, 0.25], sub=1, name='cage'), flat(mix(CAP(0.8), H1, 0.35)), 46)
parts.append(HEAD); export('B_Lantern', parts, out_path('B_Lantern'), height=200)
