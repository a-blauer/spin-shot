# Lanternfly (Flyer; resculpted, NOTES 371): a moth the size of a cat with a lamp for a belly. A humped thorax in a deep ruff of
# fur; a swollen abdomen hung beneath it, dark plates over lit skin, tapering to a hooked sting; broad forewings, pale and
# blotched, ragged at the hem with a row of eyespots, over bright hindwings edged black, lifted veins on both. A small
# round head all eyes, feathered antennae like combs, a coiled tongue; six jointed legs hanging ready to grab.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []; rg = random.Random(19)
Z0, Z1, Z2 = C(0x8a745a), C(0x4c3c2e), C(0xc4ac86); FZ = bark(Z0, Z1, Z2, f=(0.15, 0.15, 0.15), seed=431); DK = bark(C(0x2a2120), C(0x140e0d), C(0x4a3a34), f=(0.2, 0.2, 0.2), seed=432); PALE = C(0xdccba4); SH = [flat(C(0xd8c49c)), flat(C(0xa88e6a)), flat(C(0xefe0bc))]
def tuft(P, c, d, L, r, i, cols=SH): d = Vector(d).normalized(); c = Vector(c); P.add(skin([tuple(c - d * 1.0), tuple(c + d * L * 0.5 + Vector((0, 0.3, 0))), tuple(c + d * L - Vector((0, L * 0.14, 0)))], [(r, r * 0.6), (r * 0.7, r * 0.42), 0.12], sub=1, name='fur'), cols[i % 3], 18)
BODY = Part('Body', [0, 66, 0]); K = Clay(0.62); K.limb([(0, 70, 15), (0, 74, 5), (0, 72, -9), (0, 67, -15)], [8, 11.4, 11, 7.4], FZ, k=0); K.egg((0, 66, 1), (8.6, 7, 11), FZ, k=3)
o, p = K.build(700, 'thorax'); BODY.add(o, p); pj = projector(o)
for i in range(44): d = Vector((rg.uniform(-1, 1), rg.uniform(-0.6, 1), rg.uniform(-0.5, 1))).normalized(); h = pj.ray_cast(Vector((0, 70, 4)) + d * 40, -d, 40); (h[0] is not None) and tuft(BODY, h[0], h[1] * 0.7 + Vector((0, 0.1, -0.55)), rg.uniform(5, 8), rg.uniform(1.4, 2.2), i)
AB = [(0, 68, -12), (0, 60, -17), (0, 50, -17), (0, 40, -13), (0, 32, -6), (0, 28, 1)]; AR = [6, 10.4, 12.2, 10.8, 7, 2.6]; SP = spline(AB, 4)
K = Clay(0.7); K.limb(AB, AR, flat(GLOW(1)), k=0); o, p = K.build(460, 'lamp'); BODY.add(o, lambda m, n: mix(GLOW(1), GLOW(0.55), max(0, min(1, (n1(m, 0.14, 4) - 0.45) * 3)))); pl = projector(o)
for i, q in enumerate((2, 5, 8, 11, 14, 17)):                                          # plates: dark half rings lapping down the back, open below
    c, t = Vector(map(float, SP[q])), Vector(map(float, SP[min(len(SP) - 1, q + 1)] - SP[q - 1])).normalized(); up = Vector((0, 0.35, -1)); up = (up - t * up.dot(t)).normalized(); sd = t.cross(up); bm = bmesh.new(); rows = []
    for v in range(3):
        row = []
        for u in range(13): a = (u / 12 - 0.5) * 2 * 2.15; d = up * math.cos(a) + sd * math.sin(a); h = pl.ray_cast(c + d * 30 + t * (v * 2.1 - 1.8), -d, 34); b0 = h[0] if h[0] is not None else c + d * 8; row.append(bm.verts.new(b0 + d * (0.7 + v * 0.55) - t * (0.8 * abs(math.sin(u * 1.57)) if v == 2 else 0)))
        rows.append(row)
    [bm.faces.new((rows[v][u], rows[v][u + 1], rows[v + 1][u + 1], rows[v + 1][u])) for v in range(2) for u in range(12)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.6); BODY.add(_obj('plate', bm), DK, 120)
BODY.add(skin([(0, 29, 0), (0, 26, 5), (0, 26, 10), (0, 29, 14)], [2.4, 1.7, 1.0, 0.1], sub=1, name='sting'), DK, 44)
for s in (-1, 1):
    for i, (z, L) in enumerate(((9, 1.0), (2, 1.15), (-5, 1.0))):
        a, b, c, e = Vector((s * 7, 63, z)), Vector((s * (13 + 3 * L), 60 * 1 + 1, z + 5)), Vector((s * (14 + 2 * L), 47 - i, z + 9)), Vector((s * (10 + L), 41 - i * 2, z + 14)); K = Clay(0.42); K.limb([tuple(a), tuple(b)], [1.9, 1.3], DK, k=0); K.limb([tuple(b), tuple(c)], [1.3, 0.9], DK, k=0.4); K.limb([tuple(c), tuple(e)], [0.9, 0.6], DK, k=0.4); K.egg(tuple(b), (1.7,) * 3, DK, k=0.5); o, p = K.build(110); BODY.add(o, p)
        BODY.add(skin([tuple(e), tuple(e + Vector((0, -1.6, 2.2))), tuple(e + Vector((-s * 0.8, -4, 2.4)))], [0.7, 0.5, 0.1], sub=1, name='hook'), DK, 14)
grow_mushrooms(BODY, pj, [((3, 82, 0), (0.2, 1, -0.1), 9, 5.2), ((-4, 81, -7), (-0.3, 1, -0.3), 6.5, 4)], glow_spots=False); parts.append(BODY)
def sheet(P, root, F, hem, paint, tris, bow=2.0, sc=0.0, th=0.55):
    """A wing: F the veins' ends from leading edge to trailing, skin between them; hem how ragged."""
    root = Vector(root); bm = bmesh.new(); NV = 9; NU = 4; E = [Vector(f) for f in F]; n = (len(E) - 1) * NU; rows = [[bm.verts.new(root)]]
    for v in range(1, NV + 1):
        row = []
        for u in range(n + 1):
            i = min(len(E) - 2, u // NU); a = (u - i * NU) / NU; e = E[i].lerp(E[i + 1], a); r = root + (e - root) * 1.0; L = v / NV * (1 - (hem * (0.5 + 0.5 * math.sin(u * 2.3 + 1)) if v == NV else 0)) * (1 + sc * math.sin(math.pi * a)); q = root.lerp(r, L); row.append(bm.verts.new(q + Vector((0, bow * math.sin(L * math.pi) * (1 if a in (0, 1) else 0.62), 0))))
        rows.append(row)
    [bm.faces.new((rows[0][0], rows[1][u], rows[1][u + 1])) for u in range(n)]; [bm.faces.new((rows[v][u], rows[v][u + 1], rows[v + 1][u + 1], rows[v + 1][u])) for v in range(1, NV) for u in range(n)]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=th); P.add(_obj('wing', bm), paint, tris)
    for i, e in enumerate(E): P.add(skin([tuple(root + Vector((0, 0.3, 0))), tuple(root.lerp(e, 0.5) + Vector((0, bow + 0.35, 0))), tuple(root.lerp(e, 0.97) + Vector((0, 0.5, 0)))], [1.5 if i == 0 else 0.9, 1.1 if i == 0 else 0.6, 0.15], sub=1, name='vein'), DK, 26)
def wing(s):
    P = Part('WingFront' if s > 0 else 'WingBack', [s * 10, 74, 4]); X = lambda x, y, z: (s * x, y, z); r = Vector(X(9, 76, 5)); F = [X(44, 95, 26), X(64, 98, 18), X(72, 94, 2), X(66, 88, -13), X(48, 82, -21), X(24, 77, -17)]; H = [X(30, 78, -6), X(52, 78, -18), X(56, 74, -32), X(44, 70, -43), X(26, 70, -42), X(12, 72, -26)]; eyes = [(Vector(X(56, 0, 9)), 5.6), (Vector(X(53, 0, -5)), 4.8), (Vector(X(40, 0, -11)), 4.0)]; bl = [(X(36, 0, 14), 5.4), (X(28, 0, 2), 4), (X(44, 0, 19), 3.6), (X(26, 0, -8), 3.4), (X(43, 0, 3), 3.2)]
    def fore(m, n):
        d = Vector((m.x - r.x, 0, m.z - r.z)).length
        for c, q in bl:
            if math.hypot(m.x - c[0], m.z - c[2]) < q * (0.8 + 0.5 * n1(m, 0.2, 5)): return mix(Z1, C(0x1c1412), 0.5)
        if d < 15: return CAP(0.95)
        return mix(mix(PALE, Z0, min(1, max(0, (d - 34) / 34)) * 0.75), Z1, 0.25 * n1(m, 0.1, 7)) if d < 58 else mix(Z1, C(0x1c1412), 0.4)
    def hind(m, n): d = Vector((m.x - r.x, 0, m.z - r.z)).length; w = 6 * n1(m, 0.12, 3); return CAP(1) if d < 20 + w else mix(CAP(0.9), GLOW(0.5), 0.5) if d < 27 + w else C(0x1c1412) if d < 42 + w * 0.5 else mix(PALE, Z0, 0.4)
    sheet(P, X(8, 73, 0), H, 0.12, hind, 330, bow=1.6); sheet(P, X(9, 76, 5), F, 0.09, fore, 420, bow=3.0); pw = projector(next(q for q in reversed([z[0] for z in P.pieces]) if q.name.startswith('wing')))
    for c, q in eyes:
        for up in (1, -1):
            for r_, c_, lf in ((q * 1.3, CAP(1), 0.3), (q, C(0x1c1412), 0.5), (q * 0.48, GLOW(0.9), 0.7)): P.add(decal(pw, (c.x, 90 + up * 4, c.z), (0, up, 0), r_, seg=9, rings=1, lift=lf, name='spot'), flat(c_), 14)
    [tuft(P, X(9 + i * 2, 77 + i * 0.8, 6 - i * 2), (s * 0.9, 0.4, -0.2 - i * 0.2), 7, 1.9, i) for i in range(5)]; parts.append(P)
wing(-1); wing(1)
HEAD = Part('Head', [0, 72, 16]); K = Clay(0.5); K.egg((0, 72, 23), (8.4, 7.6, 7.6), FZ, k=0); K.egg((0, 67.6, 27), (4.4, 3.6, 4), FZ, k=2); [K.egg((s * 6, 73.6, 26), (4.8, 5.2, 4.4), DK, k=0.8) for s in (-1, 1)]; o, p = K.build(700); HEAD.add(o, p); ph = projector(o); HEAD.eyes = [{'at': [s * 8.0, 74, 28.4], 'r': 4.8, 's': s, 'out': [s * 0.66, 0.16, 0.72]} for s in (-1, 1)]
for i in range(20): a = i / 20 * 6.283; d = Vector((math.cos(a), math.sin(a), 0)); h = ph.ray_cast(Vector((0, 72, 18)) + d * 20, -d, 20); c = h[0] if h[0] is not None else Vector((0, 72, 17)) + d * 7; tuft(HEAD, c, d * 0.85 + Vector((0, 0, 0.35)), 6.4 + (i % 3) * 1.4, 1.9, i)      # the ruff
for i, d in enumerate(((-0.4, 1, 0.3), (0.1, 1, 0.5), (0.45, 1, 0.2))): tuft(HEAD, (d[0] * 4, 78.6, 23), d, 5.5, 1.6, i)
for s in (-1, 1):
    A = [Vector((s * 3.4, 78, 26)), Vector((s * 7, 88, 32)), Vector((s * 13, 96, 33)), Vector((s * 20, 101, 29))]; HEAD.add(skin([tuple(v) for v in A], [0.95, 0.8, 0.6, 0.2], sub=1, name='antenna'), DK, 40); Q = [Vector(map(float, q)) for q in spline([tuple(v) for v in A], 4)]
    for i in range(2, len(Q)): L = 5.6 * math.sin(math.pi * (i / len(Q)) ** 0.8) + 0.8; t = (Q[i] - Q[i - 1]).normalized(); sd = t.cross(Vector((0, 0, 1))).normalized(); [HEAD.add(skin([tuple(Q[i]), tuple(Q[i] + sd * k * L + t * L * 0.45)], [0.5, 0.1], sub=0, name='comb'), DK, 6) for k in (-1, 1)]
    HEAD.add(skin([(s * 2.6, 66, 30), (s * 3.4, 62, 32.4), (s * 1.2, 59.6, 32)], [1.4, 1.1, 0.12], sub=1, name='jaw'), DK, 26)
T = [(0, 65, 30), (0, 60, 34)] + [(0, 57 + math.cos(a) * r - 1, 35 + math.sin(a) * r) for a, r in ((0.3, 3.4), (1.6, 3.2), (3.1, 2.8), (4.5, 2.2), (5.8, 1.6))]; HEAD.add(skin(T, [1.0, 0.85, 0.8, 0.72, 0.64, 0.52, 0.2], sub=1, name='tongue'), flat(C(0x3a1c1a)), 90); parts.append(HEAD); export('Lanternfly', parts, out_path('Lanternfly'), height=72)
