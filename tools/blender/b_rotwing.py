# The Rotwing (boss, strafe; resculpted, NOTES 365): a dragon on the wing, long dead and kept going by the Blight. Deep keel
# of a chest, ribs pushing at the hide, lit where it has split between them; hind legs trailing, forelegs tucked, talons
# hooked. A long neck in a strong curve to a narrow wedge of skull: swept horns, scowling brow, jaws agape on ranks of fangs
# with fire at the back of the throat. Bat's wings as wide as the arena's lane: arm, wrist, a thumb claw and four long
# fingers, the skin between them veined, holed and torn along its hem. Spines and caps down the back; a spade on the tail.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from bkit import _obj
reset(); parts = []; rg = random.Random(31)
H0, H1, H2 = C(0x5a4a44), C(0x2c2226), C(0x80695a); HB = bark(H0, H1, H2, f=(0.06, 0.06, 0.05), seed=371); BB = bark(mix(FLESH(0.8), C(0x8a7458), 0.4), mix(FLESH(0.5), C(0x4a3a2c), 0.5), FLESH(0.95), f=(0.06, 0.04, 0.1), seed=372); BONE = lambda m, n: mix(C(0xd8c8a0), C(0x7a6444), max(0, min(1, 0.4 - n.y * 0.5 + 0.5 * n1(m, 0.1, 3))) * 0.8)
def hide(m, n): t = max(0, min(1, (-n.y - 0.15 + 0.3 * (n1(m, 0.07, 6) - 0.5)) * 3)); return mix(HB(m, n), BB(m, n), t)
def spines(P, pj, pts, h0, h1, back=0.7):
    for i, p in enumerate(pts):
        t = i / max(1, len(pts) - 1); L = h0 + (h1 - h0) * t; h = pj.ray_cast(Vector(p) + Vector((0, 60, 0)), Vector((0, -1, 0)), 90)
        if h[0] is not None: b = h[0]; P.add(skin([tuple(b - Vector((0, 3, 0))), tuple(b + Vector((0, L * 0.55, -L * 0.2 * back))), tuple(b + Vector((0, L, -L * back)))], [(L * 0.13, L * 0.34), (L * 0.09, L * 0.22), 0.2], sub=1, name='spine'), lambda m, n, y=b.y + L * 0.62: mix(CAP(0.9), H1, 0.15) if m.y < y else BONE(m, n), 36)
def talon(P, K, c, d, n, L, r, sp=0.45):
    d = Vector(d).normalized(); sd = Vector((0, 1, 0)).cross(Vector((d.x, 0, d.z)).normalized()).normalized(); E = []
    for i in range(n): t = (i / (n - 1) * 2 - 1) if n > 1 else 0; v = (d + sd * t * sp).normalized(); K.limb([tuple(c), tuple(Vector(c) + v * L * 0.6 + Vector((0, 2.4, 0))), tuple(Vector(c) + v * L)], [r * 1.2, r, r * 0.8], HB, k=1.5); E.append((Vector(c) + v * L, v))
    for e, v in E: P.add(skin([tuple(e - v * 2), tuple(e + v * 5 + Vector((0, 0.5, 0))), tuple(e + v * 11 + Vector((0, -7, 0)))], [r * 0.85, r * 0.6, 0.15], sub=1, name='claw'), BONE, 24)
TAIL = Part('Tail', [0, 90, -50]); K = Clay(1.3); tp = [(0, 96, -44), (0, 91, -86), (5, 80, -130), (-3, 72, -172), (-6, 74, -208)]; K.limb(tp, [17, 12, 8.4, 5.4, 3], hide, k=0); o, p = K.build(900, 'tail'); TAIL.add(o, p); pt = projector(o); spines(TAIL, pt, [tuple(map(float, q)) for q in spline(tp, 3)[1:-2]], 19, 9)
bm = bmesh.new(); ol = [(0, 0), (7, -9), (24, -13), (31, -27), (18, -31), (9, -44), (0, -64), (-9, -44), (-18, -31), (-31, -27), (-24, -13), (-7, -9)]; vs = [bm.verts.new((-6 + x, 74 + abs(x) * 0.22, -200 + z)) for x, z in ol]; c = bm.verts.new((-6, 78, -224)); [bm.faces.new((c, vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=3); TAIL.add(_obj('spade', bm), lambda m, n: mix(CAP(0.95), H1, 0.2) if abs(m.x + 6) > 5 else H1); parts.append(TAIL)
BODY = Part('Body', [0, 92, 0]); K = Clay(1.6); K.egg((0, 104, 22), (29, 31, 40), hide, k=0); K.limb([(0, 82, 46), (0, 74, 22), (0, 82, -8)], [8, 10, 6], hide, k=9); K.limb([(0, 106, 6), (0, 100, -28), (0, 97, -58)], [28, 19, 17], hide, k=8); K.limb([(0, 112, 46), (0, 124, 66), (0, 132, 84), (0, 126, 104)], [19, 15.4, 13.4, 12.4], hide, k=9)
for s in (-1, 1):
    K.egg((s * 23, 122, 12), (13, 13, 17), hide, k=8); K.egg((s * 17, 100, -54), (12, 14, 16), hide, k=7)
    for i in range(6): z = 44 - i * 10; r = 29 - abs(i - 1.5) * 1.8; K.limb([(s * r * 0.72, 126, z - 3), (s * r * 1.02, 106, z), (s * r * 0.84, 86, z + 4), (s * r * 0.3, 76, z + 7)], [1.8, 2.8, 2.4, 1.6], hide, k=2)
    for i in (1, 2, 3): z = 39 - i * 10; K.limb([(s * 31, 114, z), (s * 30, 98, z + 2), (s * 24, 86, z + 5)], [1, 3.4, 1], flat(GLOW(0.9)), k=0.8, cut=True)
b, bp = K.build(3400, 'body'); BODY.add(b, bp); pj = projector(b)
for i in range(11): t = i / 10; q = Vector(map(float, spline([(0, 0, 112), (0, 0, 60), (0, 0, 10), (0, 0, -60)], 4)[i])); h = pj.ray_cast(Vector((0, 20, q.z)), Vector((0, 1, 0)), 130); w = 9 + 8 * math.sin(math.pi * min(1, t * 1.1)); (h[0] is not None) and BODY.add(skin([(-w, h[0].y + w * 0.34, q.z), (0, h[0].y - 1.2, q.z + 3), (w, h[0].y + w * 0.34, q.z)], [(1.4, 4.4), (2, 6), (1.4, 4.4)], sub=1, name='plate'), lambda m, n: BB(m, n) if n.z < 0.4 else FLESH(1), 60)
spines(BODY, pj, [(0, 140, z) for z in (98, 82, 66, 50, 34, 18, 2, -14, -30, -46)], 17, 23)
for s in (-1, 1):
    K = Clay(1.15); K.limb([(s * 19, 94, 34), (s * 31, 76, 20), (s * 27, 63, 40), (s * 23, 60, 52)], [11, 8.4, 5.6, 4.4], hide, k=0); talon(BODY, K, (s * 23, 59, 53), (s * 0.1, -0.35, 1), 3, 13, 2.8); o, p = K.build(420, 'foreleg'); BODY.add(o, p)
    K = Clay(1.15); K.limb([(s * 17, 98, -52), (s * 30, 82, -44), (s * 26, 68, -74), (s * 24, 62, -96)], [14, 11, 6.4, 4.8], hide, k=0); talon(BODY, K, (s * 24, 61, -97), (s * 0.1, -0.4, -1), 4, 16, 3.2); o, p = K.build(520, 'hindleg'); BODY.add(o, p)
grow_mushrooms(BODY, pj, [((16, 134, 0), (0.5, 1, 0), 18, 11), ((20, 128, -12), (0.7, 0.9, -0.1), 12, 8), ((-16, 128, -24), (-0.5, 1, -0.1), 16, 10)]); rot_patch(BODY.add, pj, (-28, 100, -8), (-1, -0.1, 0), 10, 6); sore(BODY.add, pj, (22, 104, -36), (1, 0.1, 0), 6, 3); parts.append(BODY)
def wing(s):
    P = Part('WingFront' if s > 0 else 'WingBack', [s * 24, 116, 10]); X = lambda x, y, z: Vector((s * x, y, z)); sh, el, wr = X(24, 122, 12), X(74, 152, -18), X(122, 160, 16); K = Clay(1.3)
    K.limb([tuple(sh), tuple(sh.lerp(el, 0.45) + X(0, 5, 0)), tuple(el)], [10, 9, 6.4], hide, k=0); K.limb([tuple(el), tuple(el.lerp(wr, 0.4) + X(0, 4, 0)), tuple(wr)], [6.4, 6.4, 4.8], hide, k=2.5); K.egg(tuple(el), (7.6,) * 3, HB, k=3); K.egg(tuple(wr), (6.6,) * 3, HB, k=3)
    F = [[wr, X(168, 182, 18), X(214, 170, -2), X(246, 138, -28)], [wr, X(164, 170, -12), X(202, 142, -46), X(214, 108, -80)], [wr, X(148, 156, -32), X(168, 126, -78), X(166, 92, -118)], [wr, X(126, 146, -34), X(124, 118, -80), X(110, 90, -122)], [el, X(66, 134, -40), X(52, 112, -72), X(28, 98, -96)]]
    R = [[4.2, 3.2, 2.3, 0.7], [3.8, 2.9, 2.1, 0.7], [3.6, 2.7, 1.9, 0.7], [3.4, 2.5, 1.8, 0.7]]
    for f, r in zip(F, R): K.limb([tuple(v) for v in f], r, HB, k=1.6); [K.egg(tuple(f[i]), (r[i] * 1.5,) * 3, HB, k=1.4) for i in (1, 2)]
    o, p = K.build(1500, 'arm'); P.add(o, p); L = [[Vector(map(float, q)) for q in spline([tuple(v) for v in f], 4)] for f in F]; L[4] = [Vector(map(float, q)) for q in spline([tuple(v) for v in F[4]], 4)]
    P.add(skin([tuple(wr), tuple(wr + X(3, 9, 9)), tuple(wr + X(8, 8, 21)), tuple(wr + X(12, -2, 27))], [4.4, 3.4, 2, 0.2], sub=1, name='thumb'), BONE, 40); bm = bmesh.new(); NU, NV = 7, 12; holes = {(0, 3, 8), (0, 4, 8), (1, 2, 6), (1, 4, 9), (2, 3, 7), (2, 2, 9), (2, 3, 8), (3, 2, 6), (3, 4, 9), (3, 5, 8)}
    for g in range(4):
        A, B = L[g], L[g + 1]; G = []
        for v in range(NV + 1):
            row = []
            for u in range(NU + 1):
                a = u / NU; hem = 1 - 0.2 * math.sin(math.pi * a) - (0.05 * ((u * 7 + g * 3) % 3) if 0 < u < NU else 0); t = v / NV * hem * (len(A) - 1); i = min(len(A) - 2, int(t)); q = A[i].lerp(A[i + 1], t - i).lerp(B[i].lerp(B[i + 1], t - i), a); row.append(bm.verts.new(q - Vector((0, 11 * math.sin(math.pi * a) * (v / NV) * (1 - 0.35 * v / NV), 0))))
            G.append(row)
        for v in range(NV):
            for u in range(NU):
                if (g, u, v) in holes: continue
                bm.faces.new((G[v][u], G[v][u + 1], G[v + 1][u + 1], G[v + 1][u]))
    # from the last finger's root to the flank: the arm's own skin
    A = [L[4][i] for i in range(len(L[4]))]; B = [Vector((s * 22, 116 - 14 * i / (len(A) - 1), 6 - 88 * i / (len(A) - 1))) for i in range(len(A))]; G = [[bm.verts.new(a.lerp(b2, u / 4) - Vector((0, 6 * math.sin(math.pi * u / 4) * i / len(A), 0))) for u in range(5)] for i, (a, b2) in enumerate(zip(A, B))]
    G.insert(0, [bm.verts.new(el.lerp(sh, u / 4)) for u in range(5)]); [bm.faces.new((G[v][u], G[v][u + 1], G[v + 1][u + 1], G[v + 1][u])) for v in range(len(G) - 1) for u in range(4)]
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.3); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.9); fl = [q for l in L[:4] for q in l]
    def skn(m, n):
        d = min((m - q).length for q in fl); e = (m - wr).length; v = n1(m, 0.05, 8); c = mix(mix(CAP(0.95), H1, 0.3), mix(CAP(0.55), H1, 0.5), max(0, min(1, v * 1.5 - 0.2))); c = mix(c, H1, max(0, 1 - d / 12) * 0.5); return mix(c, C(0x5a6a24), 0.55) if n1(m, 0.03, 12) > 0.7 else mix(c, C(0x20120e), 0.35 * max(0, e / 130 - 0.5)) if n.y > 0 else mix(c, FLESH(0.8), 0.22)
    P.add(_obj('skin', bm), skn, 1250); pw = projector(P.pieces[-1][0])
    for (a, b2, k) in ((0, 1, 0.5), (1, 2, 0.45), (2, 3, 0.55)):                     # veins lit in the skin
        pts = [L[a][i].lerp(L[b2][i], k + 0.12 * math.sin(i * 1.7)) for i in range(3, len(L[a]) - 3)]; pts = [h[0] for q in pts for h in [pw.ray_cast(q + Vector((0, 40, 0)), Vector((0, -1, 0)), 80)] if h[0] is not None]; len(pts) > 3 and P.add(ribbon(pw, pts, 1.5, lambda p: (0, 1, 0), lift=0.5), flat(GLOW(0.9)))
    return P
parts += [wing(-1), wing(1)]
HEAD = Part('Head', [0, 110, 74]); K = Clay(1.15)
K.limb([(0, 127, 100), (0, 124, 116), (0, 122, 132)], [12.6, 12.4, 12], hide, k=0); K.egg((0, 126, 138), (15.4, 13.4, 17), hide, k=5); K.limb([(0, 127, 146), (0, 124, 164), (0, 121, 184), (0, 119, 196)], [12, 9.4, 7.6, 6], hide, k=5, wide=(1.12, 1, 1)); K.egg((0, 124, 193), (7.6, 5.4, 7), hide, k=3)
for s in (-1, 1): K.limb([(s * 11, 114, 132), (s * 9, 103, 148), (s * 6, 96, 168), (0, 94, 184)], [6.4, 5.2, 4.4, 3.8], hide, k=4); K.limb([(s * 5, 137, 128), (s * 13, 139, 146), (s * 7, 131, 162)], [4.4, 5.4, 3.2], HB, k=2.6); K.egg((s * 14, 130.5, 150), (5.6, 5, 7), flat(BLACK), k=1.6, cut=True); K.egg((s * 4.4, 127, 199), (1.9, 1.7, 2.6), flat(BLACK), k=0.7, cut=True); K.limb([(s * 13, 120, 130), (s * 19, 117, 118), (s * 26, 118, 104)], [4, 3.4, 0.6], HB, k=2)
K.limb([(0, 98, 146), (0, 95, 166), (0, 94, 182)], [6, 5.4, 4.4], hide, k=4); K.limb([(0, 111, 134), (0, 108, 160), (0, 107, 198)], [6.6, 7, 7.6], flat(C(0x4a1418)), k=1.6, cut=True)
o, p = K.build(2300, 'head'); HEAD.add(o, p); HEAD.eyes = [{'at': [s * 12.2, 130.6, 150], 'r': 5.2, 's': s, 'out': [s * 0.82, 0.05, 0.56]} for s in (-1, 1)]; ph = projector(o); HEAD.add(blob((0, 110, 136), (5.4, 5.4, 6), seg=10, name='fire'), flat(GLOW(1)), 40)
for s in (-1, 1):
    HEAD.add(skin([(s * 9, 135, 128), (s * 15, 145, 112), (s * 21, 152, 92), (s * 23, 152, 72), (s * 20, 146, 56)], [5.4, 4.8, 3.8, 2.4, 0.3], sub=2, name='horn'), BONE, 150); HEAD.add(skin([(s * 13, 127, 124), (s * 22, 131, 110), (s * 29, 130, 94)], [3.6, 2.6, 0.2], sub=1, name='horn2'), BONE, 40)
    for i in range(10): z = 150 + i * 5; h = ph.ray_cast(Vector((s * (9.6 - i * 0.42), 103, z)), Vector((0, 1, 0)), 40); L = (9.6 if i in (3, 8) else 4.6) + (i % 2); (h[0] is not None) and HEAD.add(skin([tuple(h[0] + Vector((0, 1.6, 0))), tuple(h[0] - Vector((0, L * 0.5, -0.8))), tuple(h[0] - Vector((0, L, 0.6)))], [1.9, 1.3, 0.12], sub=1, name='t'), BONE, 18)
    for i in range(8): z = 152 + i * 4.4; h = ph.ray_cast(Vector((s * (6.6 - i * 0.4), 108, z)), Vector((0, -1, 0)), 30); L = (8 if i == 6 else 4) + (i % 2); (h[0] is not None) and HEAD.add(skin([tuple(h[0] - Vector((0, 1.4, 0))), tuple(h[0] + Vector((0, L * 0.5, 0.8))), tuple(h[0] + Vector((0, L, -0.4)))], [1.7, 1.2, 0.12], sub=1, name='t'), BONE, 18)
spines(HEAD, ph, [(0, 130, z) for z in (136, 124, 112)], 11, 15); HEAD.add(skin([(0, 101, 142), (1, 100, 166), (2, 103, 186), (4, 100, 199)], [(3.6, 1.4), (3.2, 1.3), (2.4, 1), 0.3], sub=1, name='tongue'), flat(C(0x8a2a34)), 40); parts.append(HEAD); export('B_Rotwing', parts, out_path('B_Rotwing'), height=170)
