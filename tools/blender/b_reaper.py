# The Reaper (boss, stealth; resculpted, NOTES 365): a praying mantis taller than a door, gone to dead leaf and bone. The
# waist is a wasp's, the raised thorax flares at the shoulders into a cowl of dry leaf so that from the front it looks
# robed; the head is a wide wedge between two enormous eyes, hooked jaws under it, whip antennae over. The forelegs carry
# the scythes: a heavy spined arm, and folded against it a blade of yellow bone as long as the arm, notched along its edge.
# A long banded abdomen hangs behind under four leaf wings, veined and bitten; four stilt legs, barbed at the knee.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from bkit import _obj
reset(); parts = []; rg = random.Random(29)
S0, S1, S2 = C(0x6e6a3a), C(0x38341c), C(0x9a9454); SH = bark(S0, S1, S2, f=(0.09, 0.05, 0.09), seed=361); DKK = bark(C(0x4a3a22), C(0x241a10), C(0x6a5432), f=(0.1, 0.06, 0.1), seed=362); PALE = bark(FLESH(0.95), mix(FLESH(0.6), S1, 0.4), FLESH(1), f=(0.08, 0.05, 0.08), seed=363)
BN = lambda m, n: mix(C(0xe4d8b4), C(0x8a7444), max(0, min(1, 0.5 + 0.5 * n1(m, 0.12, 4) - 0.4 * n.y)) * 0.7); SPN = flat(C(0x2a1e12))
def leaf(P, base, d, up, L, W, curl, seed, paint, tris=240, bite=0.12, th=1.5, notch=7):
    """A dry leaf from base along d, its face turned up: a rib, veins raised along it, the edge bitten."""
    D = Vector(d).normalized(); U = Vector(up); U = (U - D * U.dot(D)).normalized(); S = D.cross(U); N, M = 13, 7; bm = bmesh.new(); rows = []
    for i in range(N):
        t = i / (N - 1); w = W * (math.sin(math.pi * min(1, t * 0.94 + 0.06) ** 0.72) ** 0.8 + 0.05) * (1 - bite * max(0, math.sin(t * notch * 3 + seed)) ** 3)
        rows.append([bm.verts.new(Vector(base) + D * L * t + S * w * q + U * (curl * L * t * t + abs(q) * w * 0.28 - 1.6 * (j % 2) + 1.2 * math.sin(t * 11 + abs(q) * 5))) for j in range(M) for q in [j / (M - 1) * 2 - 1]])
    for A, B in zip(rows, rows[1:]):
        for j in range(M - 1): bm.faces.new((A[j], A[j + 1], B[j + 1], B[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=th); ob = _obj('leaf', bm); B0 = Vector(base)
    P.add(ob, lambda m, n: paint((m - B0).dot(S) / W, (m - B0).dot(D) / L, n.dot(U), m), tris)
def lp(a, b, c):
    def f(q, t, u, m): k = abs(math.sin((t * 9 - abs(q) * 3.2) * math.pi)); return C(0x2a1a10) if abs(q) < 0.07 else mix(a if u > 0 else b, c, (0.5 if k < 0.34 else 0) + max(0, t - 0.72) * 1.4)
    return f
W1, W2 = lp(mix(CAP(0.95), S1, 0.12), mix(CAP(0.7), S1, 0.45), C(0x2a1810)), lp(S2, S0, C(0x3a2a16))
def legs(s):
    P = Part('LegFront' if s > 0 else 'LegBack', [s * 14, 80, -20])
    for root, knee, foot in (((s * 8, 94, -4), (s * 54, 132, 14), (s * 74, 2, 44)), ((s * 8, 92, -26), (s * 62, 126, -52), (s * 84, 2, -100))):
        R, Q, F = Vector(root), Vector(knee), Vector(foot); K = Clay(1.05); out = Vector((F.x - R.x, 0, F.z - R.z)).normalized(); d = (F - Q).normalized(); sd = Vector((0, 1, 0)).cross(out).normalized(); an = Q.lerp(F, 0.82) + out * 4
        K.limb([tuple(R), tuple(R.lerp(Q, 0.45) + Vector((0, 9, 0))), tuple(Q)], [7, 6.4, 4.2], SH, k=0); K.egg(tuple(Q), (5.4, 5.8, 5.4), DKK, k=2.5); K.limb([tuple(Q), tuple(Q.lerp(F, 0.4) - out * 3), tuple(an)], [4.4, 3.8, 2.8], DKK, k=1.5); K.limb([tuple(an), tuple(an.lerp(F, 0.6)), tuple(F + out * 9 + Vector((0, 1.4, 0)))], [3.2, 2.6, 1.8], DKK, k=1.5)
        for k in (-1, 1): K.limb([tuple(F + Vector((0, 5, 0))), tuple(F + out * 12 + sd * k * 7 + Vector((0, 3, 0))), tuple(F + out * 21 + sd * k * 10 + Vector((0, 0.8, 0)))], [2.4, 1.8, 0.4], SPN, k=1)
        o, p = K.build(620, 'leg', floor=0.2); P.add(o, p); P.add(skin([tuple(Q - d * 1), tuple(Q - d * 7 + out * 3), tuple(Q - d * 15 + out * 9)], [3.4, 2.2, 0.2], sub=1, name='barb'), SPN, 24)
        for i in range(5): c = Q.lerp(an, 0.14 + i * 0.17); k = 1 if i % 2 else -1; P.add(skin([tuple(c), tuple(c + sd * k * 4 + out * 2), tuple(c + sd * k * 8 + out * 3 + Vector((0, -5, 0)))], [2, 1.3, 0.15], sub=1, name='spine'), SPN, 14)
    return P
parts += [legs(-1), legs(1)]
BODY = Part('Body', [0, 80, -20]); K = Clay(1.35)
K.limb([(0, 98, 6), (0, 95, -14), (0, 97, -36)], [15, 17, 12], SH, k=0); K.limb([(0, 100, -2), (0, 122, 8), (0, 146, 16), (0, 168, 22), (0, 182, 26)], [12, 8.4, 9.6, 14, 8.6], SH, k=5, wide=(1.18, 1, 0.92))
ax = spline([(0, 96, -34), (0, 100, -62), (0, 94, -98), (0, 78, -132), (0, 60, -154), (0, 52, -164)], 5); ar = spline([11, 21, 24, 18, 9, 1.4], 5)
K.limb([tuple(map(float, q)) for q in ax], [float(r) for r in ar], PALE, k=4, n=2, wide=(1.08, 1, 1))
for i in range(2, len(ax) - 3, 3): c = Vector(map(float, ax[i])); T = Vector(map(float, ax[i + 1] - ax[i - 1])).normalized(); K.limb([tuple(c - T * 4), tuple(c + T * 1.4)], [float(ar[i]) * 0.98, float(ar[i]) * 1.12], SH if i % 2 else DKK, k=1.6, n=2, wide=(1.08, 1, 1))
for s in (-1, 1): K.egg((s * 13, 170, 24), (9, 10, 9), SH, k=5); K.limb([(s * 4, 112, 20), (s * 8, 140, 24), (s * 9, 164, 34)], [2.4, 3.2, 2.4], DKK, k=2)
b, bp = K.build(3000, 'body'); BODY.add(b, bp); pj = projector(b)
for i, (x, y, z, dx, dy, dz, L, W, c) in enumerate(((6, 176, 16, 0.9, 0.5, -0.42, 48, 19, 0.1), (5, 168, 12, 0.98, -0.12, -0.36, 46, 18, -0.1), (5, 158, 10, 0.8, -0.72, -0.3, 40, 15, -0.12), (3, 182, 14, 0.42, 0.9, -0.5, 36, 14, 0.06))):
    for s in (-1, 1): leaf(BODY, (s * x, y, z), (s * dx, dy, dz), (-s * 0.1, 0.1, 1), L, W, -abs(c), i * 1.7 + s, W2 if i % 2 else W1, 170)
for s in (-1, 1): leaf(BODY, (s * 7, 121, -20), (s * 0.13, -0.1, -1), (s * 0.5, 1, 0), 156, 22, -0.13, 2.2 + s, W1, 380, notch=5, bite=0.2); leaf(BODY, (s * 14, 114, -22), (s * 0.4, -0.08, -1), (s * 0.7, 1, 0), 130, 19, -0.14, 4.1 + s, W2, 280, notch=4, bite=0.24)
for z in (-60, -84, -108): h = pj.ray_cast(Vector((0, 20, z)), Vector((0, 1, 0)), 100); (h[0] is not None) and BODY.add(blob(tuple(h[0] - Vector((0, 0.4, 0))), (5, 3.4, 6), seg=10, name='lamp'), flat(GLOW(1)), 40)
sore(BODY.add, pj, (20, 84, -84), (1, -0.1, 0), 6, 3); rot_patch(BODY.add, pj, (-22, 90, -92), (-1, 0, 0), 9, 6); grow_mushrooms(BODY, pj, [((-20, 104, -74), (-0.7, 0.8, 0), 14, 9), ((-22, 98, -60), (-0.9, 0.6, 0), 9, 6.4)]); parts.append(BODY)
def scythe(s):
    P = Part('ArmFront' if s > 0 else 'ArmBack', [s * 12, 168, 26]); sh, el, wr = Vector((s * 14, 170, 26)), Vector((s * 34, 176, 44)), Vector((s * 40, 124, 74)); K = Clay(1.15)
    K.limb([tuple(sh), tuple(sh.lerp(el, 0.6) + Vector((0, 3, 0))), tuple(el)], [8.4, 7.4, 6.4], SH, k=0); K.limb([tuple(el), tuple(el.lerp(wr, 0.35) + Vector((s * 2, 2, 5))), tuple(el.lerp(wr, 0.75) + Vector((s, 1, 2))), tuple(wr)], [6.4, 11, 7.6, 5.6], SH, k=3, wide=(0.8, 1, 1.05)); K.egg(tuple(wr), (6.6, 7, 7), DKK, k=2)
    o, p = K.build(820, 'arm'); P.add(o, p)
    # the blade: from the wrist, up and forward and over, a hooked bone sickle; an edge on its inner side
    bl = spline([(s * 40, 122, 76), (s * 42, 150, 104), (s * 40, 186, 116), (s * 35, 218, 106), (s * 29, 238, 82)], 5); br = spline([5, 9.6, 10.4, 7, 0.5], 5); bm = bmesh.new(); rows = []
    for i, q in enumerate(bl):
        q = Vector(map(float, q)); a, c = Vector(map(float, bl[max(0, i - 1)])), Vector(map(float, bl[min(len(bl) - 1, i + 1)])); T = (c - a).normalized(); X = Vector((1, 0, 0.0)); X = (X - T * X.x).normalized(); E = T.cross(X).normalized(); E = E if E.z < 0 else -E; r = float(br[i]); no = 1 - (0.3 if i % 3 == 2 and 3 < i < 18 else 0)
        rows.append([bm.verts.new(v) for v in (q - E * r * 0.7, q - E * r * 0.4 + X * r * 0.34, q + E * r * 0.25 + X * r * 0.24, q + E * r * 1.25 * no, q + E * r * 0.25 - X * r * 0.24, q - E * r * 0.4 - X * r * 0.34)])
    for A, B in zip(rows, rows[1:]):
        for j in range(6): bm.faces.new((A[j], A[(j + 1) % 6], B[(j + 1) % 6], B[j]))
    bm.faces.new(rows[0]); bm.faces.new(rows[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); mid = [Vector(map(float, q)) for q in bl]
    P.add(_obj('blade', bm), lambda m, n: mix(BN(m, n), C(0xfff6dc), 0.6) if min((m - q).length for q in mid) > 5.2 and n.z < 0.35 else BN(m, n), 460)
    for i in range(6): c = el.lerp(wr, 0.2 + i * 0.13) + Vector((-s * 2, 0, 7)); P.add(skin([tuple(c - Vector((0, 0, 3))), tuple(c + Vector((-s * 1.5, 2, 5))), tuple(c + Vector((-s * 3, 6, 11 - (i % 2) * 4)))], [2.8, 1.8, 0.2], sub=1, name='spine'), flat(C(0xcab888)), 20)
    leaf(P, tuple(el - Vector((0, 4, 0))), (s * 0.9, -0.5, -0.5), (0, 0.2, 1), 34, 12, -0.1, 1.2 + s, W2, 130); return P
parts += [scythe(-1), scythe(1)]
HEAD = Part('Head', [0, 184, 30]); K = Clay(1.0)
K.limb([(0, 182, 27), (0, 196, 33)], [6.4, 7], DKK, k=0); K.egg((0, 210, 40), (17, 13, 12), SH, k=3); K.limb([(0, 208, 46), (0, 196, 54), (0, 185, 56)], [11, 8, 4], SH, k=6); K.limb([(-12, 221, 42), (0, 215, 51), (12, 221, 42)], [3.4, 4.6, 3.4], DKK, k=3)
for s in (-1, 1): K.egg((s * 17, 214, 42), (10.4, 13, 11), SH, k=3); K.egg((s * 20, 214, 50), (9, 10.6, 8.6), flat(BLACK), k=1.4, cut=True); K.limb([(s * 14, 224, 40), (s * 24, 230, 36), (s * 33, 242, 28)], [4.6, 3.2, 0.4], DKK, k=3); K.limb([(s * 7, 191, 54), (s * 11, 183, 61), (s * 5, 175, 67), (s * 0.8, 174, 69)], [4, 3.8, 2.6, 0.4], BN, k=1.2)
o, p = K.build(1500, 'head'); HEAD.add(o, p); HEAD.eyes = [{'at': [s * 19, 214, 47], 'r': 9.6, 's': s, 'out': [s * 0.6, 0.06, 0.8]} for s in (-1, 1)]
for s in (-1, 1): HEAD.add(skin([(s * 6, 222, 47), (s * 16, 252, 62), (s * 40, 276, 58), (s * 66, 276, 34), (s * 80, 262, 16)], [1.7, 1.3, 1.0, 0.7, 0.3], sub=2, name='antenna'), SPN, 110); leaf(HEAD, (s * 6, 221, 34), (s * 0.35, 0.9, -0.5), (0, 0.4, 1), 24, 8, -0.1, s, W1, 110)
HEAD.add(blob((0, 217, 52), (2.4, 2.4, 2), seg=8, name='ocellus'), flat(GLOW(1)), 26); parts.append(HEAD); export('B_Reaper', parts, out_path('B_Reaper'), height=230)
