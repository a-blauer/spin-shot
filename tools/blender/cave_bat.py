# Cave Bat (Flyer; resculpted, NOTES 371): a fat bat gone hollow in the face. Barrel chest thick with fur, ribs of muscle where
# the arms pull; huge ears with gills grown in them, a leaf of a nose, a jaw that drops too far on needle teeth, eyes lit.
# Wings of thin torn skin on long knuckled fingers, a hooked thumb at the wrist, small caps grown along the bones and the
# skin's veins lit; hooked feet tucked up behind and a rag of skin between them.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []; rg = random.Random(23)
F0, F1, F2 = C(0x4a3a40), C(0x241a20), C(0x6e5a60); FUR = bark(F0, F1, F2, f=(0.14, 0.14, 0.14), seed=441); S0, S1, S2 = C(0x8a5a58), C(0x54343a), C(0xb47e74); SK = bark(S0, S1, S2, f=(0.14, 0.14, 0.14), seed=442); BN = lambda m, n: mix(C(0xe8dcc0), C(0x9a8460), 0.5 - n.y * 0.4); CLAW = flat(C(0x1c1416)); SH = [flat(F0), flat(C(0x36292f)), flat(C(0x5c4a50))]
def tuft(P, c, d, L, r, i): d = Vector(d).normalized(); c = Vector(c); P.add(skin([tuple(c - d * 1.2), tuple(c + d * L * 0.5 + Vector((0, 0.3, 0))), tuple(c + d * L - Vector((0, L * 0.2, 0)))], [(r, r * 0.6), (r * 0.7, r * 0.42), 0.12], sub=1, name='fur'), SH[i % 3], 18)
BODY = Part('Body', [0, 60, 0]); K = Clay(0.62); K.limb([(0, 66, 2), (0, 58, 1), (0, 48, -3), (0, 41, -8)], [11, 13, 10.6, 5.6], FUR, k=0, wide=(1.04, 1, 0.95))
for s in (-1, 1): K.egg((s * 7, 61, 7.6), (7, 7.6, 5), FUR, k=2.6); K.egg((s * 10.6, 65, 0), (5, 5.4, 6), FUR, k=3)
o, p = K.build(900); BODY.add(o, p); pj = projector(o)
for i in range(60): d = Vector((rg.uniform(-1, 1), rg.uniform(-1, 0.7), rg.uniform(-1, 1))).normalized(); h = pj.ray_cast(Vector((0, 56, -1)) + d * 40, -d, 40); (h[0] is not None) and tuft(BODY, h[0], h[1] * 0.55 + Vector((0, -0.9, -0.15)), rg.uniform(5, 8.4), rg.uniform(1.5, 2.3), i)
for s in (-1, 1):
    K = Clay(0.42); K.limb([(s * 5, 44, -6), (s * 7, 38, -4), (s * 6.4, 34, -10), (s * 6, 31, -13)], [3.6, 2.4, 1.5, 1.4], SK, k=0); o, p = K.build(150); BODY.add(o, p)
    for q in (-1, 0, 1): BODY.add(skin([(s * 6 + q * 1.1, 31, -13), (s * 6 + q * 2.2, 27.6, -13.6), (s * 6 + q * 2.0, 26, -10.6), (s * 6 + q * 1.8, 27, -9)], [1.0, 0.85, 0.6, 0.1], sub=1, name='toe'), CLAW, 26)
bm = bmesh.new(); V = [bm.verts.new(v) for v in ((-5, 43, -8), (-6.4, 34, -11), (-3, 35, -15), (0, 30.5, -17), (3, 36, -15), (6.4, 34, -11), (5, 43, -8), (0, 43, -12))]; [bm.faces.new((V[7], V[i], V[i + 1])) for i in range(6)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.6); BODY.add(_obj('rag', bm), SK)
sore(BODY.add, pj, (8, 50, 7), (0.7, 0, 0.7), 2.6, 3); rot_patch(BODY.add, pj, (-9, 58, -8), (-0.7, 0.1, -0.7), 4, 6); parts.append(BODY)
def wing(s):
    P = Part('WingFront' if s > 0 else 'WingBack', [s * 10, 64, 0]); X = lambda x, y, z: Vector((s * x, y, z)); sh, el, wr = X(9, 66, 0), X(25, 73, -7), X(41, 80, 3); K = Clay(0.5); K.limb([tuple(sh), tuple(sh.lerp(el, 0.45) + X(0, 1.6, 0)), tuple(el)], [3.4, 3, 1.9], SK, k=0); K.limb([tuple(el), tuple(el.lerp(wr, 0.4) + X(0, 1.2, 0)), tuple(wr)], [2.0, 2.1, 1.5], SK, k=0.8); K.egg(tuple(el), (2.5,) * 3, SK, k=1); K.egg(tuple(wr), (2.3,) * 3, SK, k=1)
    F = [[wr, X(60, 86, 3), X(76, 83, -5), X(86, 75, -13)], [wr, X(56, 80, -8), X(69, 69, -18), X(73, 56, -26)], [wr, X(48, 72, -12), X(54, 57, -22), X(53, 44, -27)], [el, X(27, 62, -13), X(27, 50, -19), X(23, 41, -20)]]; R = [[1.4, 1.1, 0.8, 0.25]] * 4
    for f, r in zip(F, R): K.limb([tuple(v) for v in f], r, SK, k=0.5); [K.egg(tuple(f[i]), (r[i] * 1.6,) * 3, SK, k=0.5) for i in (1, 2)]
    o, p = K.build(620, 'arm'); P.add(o, p); L = [[Vector(map(float, q)) for q in spline([tuple(v) for v in f], 3)] for f in F]; P.add(skin([tuple(wr), tuple(wr + X(1, 3.6, 4)), tuple(wr + X(3, 3, 8)), tuple(wr + X(4.4, -0.6, 9.6))], [1.6, 1.3, 0.8, 0.1], sub=1, name='thumb'), CLAW, 36)
    bm = bmesh.new(); NU, NV = 5, 8; holes = {(0, 2, 5), (0, 3, 5), (1, 1, 4), (1, 3, 6), (2, 2, 5)}
    for g in range(3):
        A, B = L[g], L[g + 1]; G = []
        for v in range(NV + 1):
            row = []
            for u in range(NU + 1): a = u / NU; hem = 1 - 0.24 * math.sin(math.pi * a) - (0.05 * ((u * 7 + g * 3) % 3) if 0 < u < NU else 0); t = v / NV * hem * (len(A) - 1); i = min(len(A) - 2, int(t)); q = A[i].lerp(A[i + 1], t - i).lerp(B[i].lerp(B[i + 1], t - i), a); row.append(bm.verts.new(q - Vector((0, 0, 4.4 * math.sin(math.pi * a) * (v / NV)))))
            G.append(row)
        for v in range(NV):
            for u in range(NU):
                if (g, u, v) not in holes: bm.faces.new((G[v][u], G[v][u + 1], G[v + 1][u + 1], G[v + 1][u]))
    A = L[3]; B = [Vector((s * 9.6, 66 - 22 * i / (len(A) - 1), -7 * i / (len(A) - 1))) for i in range(len(A))]; G = [[bm.verts.new(a.lerp(b2, u / 4) - Vector((0, 0, 2.4 * math.sin(math.pi * u / 4) * i / len(A)))) for u in range(5)] for i, (a, b2) in enumerate(zip(A, B))]; [bm.faces.new((G[v][u], G[v][u + 1], G[v + 1][u + 1], G[v + 1][u])) for v in range(len(G) - 1) for u in range(4)]
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.15); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.5); fl = [q for l in L for q in l]
    def skn(m, n): d = min((m - q).length for q in fl); c = mix(mix(S1, F1, 0.35), CAP(0.55), 0.3); c = mix(c, S0, 0.5 * max(0, 1 - d / 6)); return mix(c, C(0x5a6a24), 0.5) if n1(m, 0.07, 12) > 0.7 else mix(c, F1, 0.4 * n1(m, 0.1, 5))
    P.add(_obj('skin', bm), skn, 560); pw = projector(P.pieces[-1][0])
    for a, b2, k in ((0, 1, 0.5), (1, 2, 0.5), (2, 3, 0.45)):
        pts = [L[a][i].lerp(L[b2][i], k + 0.1 * math.sin(i * 1.7)) for i in range(2, len(L[a]) - 3)]; pts = [h[0] for q in pts for h in [pw.ray_cast(q + Vector((0, 0, 20)), Vector((0, 0, -1)), 50)] if h[0] is not None]; len(pts) > 2 and P.add(ribbon(pw, pts, 0.9, lambda p: (0, 0, 1), lift=0.35), flat(GLOW(0.9)))
    for q, up, h, r in ((F[0][1], (s * 0.1, 1, 0.1), 6, 3.8), (F[0][2], (s * 0.3, 1, -0.1), 5, 3.2), (el, (-s * 0.1, 1, -0.1), 5, 3.2)): grow_mushrooms(P, projector(P.pieces[0][0]), [(tuple(q + Vector((0, 1, 0))), up, h, r)], glow_spots=True)
    parts.append(P)
wing(-1); wing(1)
HEAD = Part('Head', [0, 68, 6]); K = Clay(0.45); K.egg((0, 72, 9), (9.6, 9, 8.6), FUR, k=0); K.egg((0, 69, 15.4), (5.6, 4.6, 5), SK, k=2.4); K.limb([(0, 75.5, 14), (0, 72.4, 18.6)], [2.4, 2.0], SK, k=1.6); K.limb([(0, 72, 19.4), (0, 76, 19), (0, 79, 16.6)], [1.9, 1.5, 0.4], SK, k=0.7, wide=(1.3, 1, 0.6))       # muzzle and leaf of a nose
for s in (-1, 1):
    K.limb([(s * 2, 77.4, 14.6), (s * 6, 77.4, 14)], [1.7, 1.5], FUR, k=1); K.egg((s * 4.7, 74, 15.4), (2.7, 2.2, 2.6), flat(C(0x120a0c)), k=0.6, cut=True); K.egg((s * 1.4, 71.2, 21), (0.8, 0.9, 1), flat(BLACK), k=0.3, cut=True); K.limb([(s * 5.4, 65, 10), (s * 4.2, 60.4, 14.6), (0, 59.4, 17.4)], [2.4, 1.7, 1.6], SK, k=1.2); K.egg((s * 7, 68, 10), (3, 4, 4), FUR, k=1.4)
K.egg((0, 64.6, 15.4), (4.4, 3.5, 6.4), flat(MOUTH), k=0.6, cut=True); o, p = K.build(1150); HEAD.add(o, p); ph = projector(o); HEAD.eyes = [{'at': [s * 4.7, 74, 15.8], 'r': 2.5, 's': s, 'out': [s * 0.45, 0.1, 0.88]} for s in (-1, 1)]
for s in (-1, 1):
    c0 = Vector((s * 6, 79, 7)); ax = Vector((s * 0.36, 1, -0.06)).normalized(); wd = Vector((1, 0, 0.5 * -s)); wd = (wd - ax * wd.dot(ax)).normalized(); no = wd.cross(ax); no = no if no.z > 0 else -no; bm = bmesh.new(); rows = []; H = 21
    for v in range(8):
        t = v / 7; w = 6.6 * math.sin(math.pi * min(1, 0.2 + t * 0.8)) ** 0.8 + 0.3; rows.append([bm.verts.new(c0 + ax * (t * H - 1) + wd * u * w * (0.84 if (v == 4 and u * s > 0.6) else 1) + no * (2.6 * u * u * (1 - t * 0.6) - 0.8)) for u in (-1, -0.5, 0, 0.5, 1)])
    [bm.faces.new((rows[v][u], rows[v][u + 1], rows[v + 1][u + 1], rows[v + 1][u])) for v in range(7) for u in range(4)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.8); HEAD.add(_obj('ear', bm), lambda m, n, no=no: mix(S0, S2, 0.35) if n.dot(no) > 0.3 else FUR(m, n), 130)
    for q in range(5): t = 0.18 + q * 0.14; c = c0 + ax * (t * H); w = 4.6 * math.sin(math.pi * (0.2 + t * 0.8)); HEAD.add(skin([tuple(c - wd * w + no * 1.4), tuple(c + no * 0.9), tuple(c + wd * w + no * 1.4)], [(0.35, 0.9), (0.55, 1.5), (0.35, 0.9)], sub=1, name='gill'), flat(GILL_A if q % 2 else mix(GILL_A, CAP(1), 0.5)), 22)
    for i in range(4): HEAD.add(skin([(s * (0.9 + i * 1.15), 66.2 + i * 0.12, 19.6 - i * 1.6), (s * (0.9 + i * 1.15), (61.6 if i == 1 else 64.2), 19.8 - i * 1.6)], [0.85 if i == 1 else 0.6, 0.08], sub=1, name='t'), BN, 14); HEAD.add(skin([(s * (0.7 + i * 0.95), 60.6, 17.4 - i * 1.2), (s * (0.7 + i * 0.95), (64 if i == 1 else 62.6), 17.8 - i * 1.2)], [0.6, 0.08], sub=1, name='t'), BN, 12)
HEAD.add(blob((0, 64.6, 11.6), (2.8, 2, 1.6), seg=8, name='throat'), flat(GLOW(0.9)), 24)
for i in range(22): a = rg.uniform(-2.4, 2.4); z = rg.uniform(1, 9); d = Vector((math.sin(a), math.cos(a), 0)); h = ph.ray_cast(Vector((0, 71, z)) + d * 24, -d, 24); (h[0] is not None) and tuft(HEAD, h[0], h[1] * 0.7 + Vector((0, 0.1, -0.7)), rg.uniform(4.5, 7), rg.uniform(1.3, 2), i)
parts.append(HEAD); export('CaveBat', parts, out_path('CaveBat'), height=80)
