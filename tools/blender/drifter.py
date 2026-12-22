# Drifter (Flyer; resculpted, NOTES 371): a fungal jellyfish. A tall ribbed bell in the strain's cap colour, its ribs swollen
# and lit from within along the furrows, paling and thinning to a frilled skirt that hangs in lappets; a vent on top with a
# collar; a ring of lit pores round the rim, two of them eyes. Under it, gills and a corded neck to a lamprey's mouth, ring in ring of
# hooked teeth round a lit throat. Four ruffled ribbons of flesh and seven long tentacles trail below, knuckled and barbed.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []; rg = random.Random(37)
FL = bark(mix(FLESH(1), C(0xd8b8a0), 0.2), mix(FLESH(0.6), C(0x7a4a44), 0.45), FLESH(1), f=(0.12, 0.08, 0.12), seed=451); BN = lambda m, n: mix(C(0xe8dcc0), C(0x9a7a50), 0.5 - n.y * 0.4); NK = bark(C(0x8a5650), C(0x4e2a2c), C(0xb07a6c), f=(0.14, 0.06, 0.14), seed=452)
BODY = Part('Body', [0, 62, 0]); NR = 14; PROF = [(0, 113), (9, 112.4), (19, 108.4), (29, 100), (36.5, 88), (40, 75), (42.6, 64), (46, 55)]
def bell(a, t):
    q = t * (len(PROF) - 1); i = min(len(PROF) - 2, int(q)); f = q - i; r = PROF[i][0] + (PROF[i + 1][0] - PROF[i][0]) * f; y = PROF[i][1] + (PROF[i + 1][1] - PROF[i][1]) * f; k = abs(math.sin(a * NR / 2)); rib = 1 + (0.085 * (k ** 0.7 - 0.55)) * min(1, t * 2.4); skirt = max(0, t - 0.78) / 0.22; r *= rib * (1 + 0.05 * skirt * math.sin(a * NR + 1)); y += -3.4 * skirt * k + 2.2 * skirt * math.sin(a * 5 + 1); return Vector((math.cos(a) * r, y, math.sin(a) * r))
bm = bmesh.new(); U, V = NR * 4, 13; top = bm.verts.new((0, 112.8, 0)); rows = [[bm.verts.new(bell(u / U * 2 * math.pi, v / V)) for u in range(U)] for v in range(1, V + 1)]
inner = [[bm.verts.new((lambda q, s_=s_, y=y: Vector((q.x * s_, y + (q.y - 55) * w, q.z * s_)))(bell(u / U * 2 * math.pi, 1.0))) for u in range(U)] for s_, y, w in ((0.95, 55.6, 1), (0.72, 63, 0.3), (0.4, 67, 0))]
[bm.faces.new((top, rows[0][(u + 1) % U], rows[0][u])) for u in range(U)]; allr = rows + inner; [bm.faces.new((allr[v][u], allr[v][(u + 1) % U], allr[v + 1][(u + 1) % U], allr[v + 1][u])) for v in range(len(allr) - 1) for u in range(U)]; ct = bm.verts.new((0, 67, 0)); [bm.faces.new((inner[-1][u], inner[-1][(u + 1) % U], ct)) for u in range(U)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
def bellp(m, n):
    a = math.atan2(m.z, m.x); r = math.hypot(m.x, m.z); k = abs(math.sin(a * NR / 2))
    if m.y < 68.5 and (n.y < -0.25 or n.x * m.x + n.z * m.z < 0): return mix(FLESH(0.75), GILL_A, 0.65 if math.sin(a * 32) > 0 else 0.25)
    t = max(0, min(1, (74 - m.y + 5 * n1(m, 0.1, 2)) / 13)); c = mix(CAP(0.8 + 0.2 * k), C(0x2a120c), 0.42 * max(0, 0.55 - k)); c = mix(c, mix(CAP(0.4), FLESH(1), 0.75), t); return mix(c, C(0x3a1a14), 0.22) if m.y < 57 and k < 0.3 else c
b = _obj('bell', bm); decimate(b, 2100); BODY.add(b, bellp); pj = projector(b)
for i in range(NR):                                                                     # light along the furrows
    a = i / NR * 2 * math.pi; pts = []
    for q in range(7): t = 0.2 + q * 0.085 - (0.06 if i % 2 else 0); v = bell(a, t); d = Vector((v.x, 14, v.z)).normalized(); h = pj.ray_cast(v + d * 16, -d, 30); (h[0] is not None) and pts.append(h[0])
    len(pts) > 4 and BODY.add(ribbon(pj, pts, 1.7, lambda p: Vector((p.x, 16, p.z)), lift=0.35), flat(GLOW(0.9)))
BODY.add(lathe([(0, 111), (3.4, 111.6), (4, 114.6), (6.4, 117), (8, 115.4), (8.6, 111.4), (9.6, 109.6)], seg=14, name='collar'), lambda m, n: mix(FLESH(1), CAP(0.6), 0.3)); BODY.add(blob((0, 113, 0), (4.2, 2, 4.2), seg=10, name='vent'), flat(GLOW(1)), 40)
BODY.eyes = [{'at': [s * 15.5, 73.5, 37.2], 'r': 4.2, 's': s, 'out': [s * 0.38, 0.06, 0.92]} for s in (-1, 1)]
for i in range(NR):
    a = (i + 0.5) / NR * 2 * math.pi; v = bell(a, 0.76); d = Vector((v.x, 0, v.z)).normalized(); front = abs(math.atan2(math.sin(a - math.pi / 2), math.cos(a - math.pi / 2)))
    if front < 0.5: continue
    BODY.add(decal(pj, tuple(v), tuple(d), 2.9, seg=9, rings=1, lift=0.35), flat(C(0x3a1c16)), 16); BODY.add(decal(pj, tuple(v), tuple(d), 1.6, seg=8, rings=1, lift=0.6), flat(GLOW(1)), 12)
for s in (-1, 1): K = Clay(0.6); K.limb([(s * 8, 79, 39), (s * 15.6, 80.4, 38.6), (s * 23, 75.6, 34)], [1.4, 2.8, 1.4], flat(mix(CAP(0.8), C(0x2a120c), 0.25)), k=0); K.egg((s * 15.2, 73.4, 36.4), (5.4, 5, 3), flat(BLACK), k=0.8); o, p = K.build(190); BODY.add(o, p)       # brow and socket
rot_patch(BODY.add, pj, (-30, 98, -10), (-0.8, 0.6, -0.2), 7, 4); rot_patch(BODY.add, pj, (24, 90, -28), (0.6, 0.4, -0.7), 6, 9); grow_mushrooms(BODY, pj, [((-24, 104, 12), (-0.6, 1, 0.3), 9, 5.4), ((-29, 98, 4), (-0.9, 0.8, 0.1), 6.5, 4), ((21, 106, -14), (0.5, 1, -0.4), 8, 4.8)], glow_spots=False); parts.append(BODY)
HEAD = Part('Head', [0, 46, 0]); K = Clay(0.62); NP = [(0, 64, 0), (0, 53, 1), (0, 44, 5), (0, 37, 11), (0, 33.6, 17)]; K.limb(NP, [11, 8.6, 9, 11.4, 12], NK, k=0); SP = spline(NP, 4); [K.egg(tuple(SP[i]), (10.4 + (i > 9) * 2.4, 2.0, 10.4 + (i > 9) * 1.6), NK, k=1.5, rot=(0.5 * i / len(SP), 0, 0)) for i in range(2, len(SP) - 3, 2)]
ax = Vector((0, -0.36, 0.93)).normalized(); mc = Vector((0, 32.4, 20)); e1 = Vector((1, 0, 0)); e2 = ax.cross(e1)
for i in range(16): a = i / 16 * 6.283; v = mc + (e1 * math.cos(a) + e2 * math.sin(a)) * 11.4 + ax * 2; K.egg(tuple(v), (3.2, 3.2, 3.2), FL, k=1.6)
K.limb([tuple(mc + ax * 8), tuple(mc), tuple(mc - ax * 10)], [9.8, 8, 4.4], flat(MOUTH), k=1.4, cut=True); o, p = K.build(1000); HEAD.add(o, p)
for ring, (r, dep, n, L) in enumerate(((10, 3.6, 13, 6.4), (8, -0.6, 10, 4.8), (5.8, -4.6, 7, 3.6))):
    for i in range(n): a = (i + 0.5 * ring) / n * 6.283; o_ = e1 * math.cos(a) + e2 * math.sin(a); b0 = mc + o_ * r + ax * dep; HEAD.add(skin([tuple(b0 + o_ * 1.0), tuple(b0 - o_ * L * 0.4 + ax * 1.6), tuple(b0 - o_ * L * 0.86 - ax * 0.4)], [1.35 - ring * 0.2, 0.9 - ring * 0.12, 0.1], sub=1, name='t'), BN, 14)
HEAD.add(blob(tuple(mc - ax * 7), (3.6, 3.6, 2), seg=9, name='throat'), flat(GLOW(1)), 30); parts.append(HEAD)
TAIL = Part('Tail', [0, 46, 0])
for i in range(7):                                                                      # tentacles, knuckled, barbed, curling at the ends
    a = math.pi / 2 + (i + 0.5) / 7 * 2 * math.pi; ca, sa = math.cos(a), math.sin(a); r = 27 + 4 * (i % 2); L = 44 + 6 * ((i * 3) % 4); tw = 0.5 * (1 if i % 2 else -1); P = [(ca * r, 60, sa * r), (ca * (r + 2), 48, sa * (r + 2)), (math.cos(a + tw * 0.25) * (r - 2), 60 - L * 0.5, math.sin(a + tw * 0.25) * (r - 2)), (math.cos(a + tw * 0.5) * (r + 3), 60 - L * 0.82, math.sin(a + tw * 0.5) * (r + 3)), (math.cos(a + tw * 0.8) * (r + 9), 60 - L, math.sin(a + tw * 0.8) * (r + 9)), (math.cos(a + tw * 1.05) * (r + 11), 65 - L, math.sin(a + tw * 1.05) * (r + 11))]
    K = Clay(0.62); K.limb(P, [3.7, 3.0, 2.5, 2.0, 1.4, 0.4], FL, k=0); S_ = spline(P, 4); [K.egg(tuple(S_[q]), (3.6 - 0.12 * q,) * 3, FL, k=0.8) for q in range(4, len(S_) - 3, 4)]; o, p = K.build(330); TAIL.add(o, p)
    for q in range(5, len(S_) - 2, 3): c = Vector(map(float, S_[q])); d = Vector((c.x, 0, c.z)).normalized() * (1 if q % 2 else -0.4) + Vector((-sa, 0, ca)) * (0.7 if q % 2 else -0.8); TAIL.add(skin([tuple(c + d * 1.2), tuple(c + d * 3.6 - Vector((0, 0.8, 0))), tuple(c + d * 5.2 - Vector((0, 3, 0)))], [1.0, 0.7, 0.1], sub=1, name='barb'), flat(ROOT_D), 14)
    [TAIL.add(blob(tuple(Vector(map(float, S_[q])) + Vector((ca, 0, sa)) * (2.8 - q * 0.08)), (0.95,) * 3, seg=6, name='pore'), flat(GLOW(1)), 12) for q in (6, 10, 14)]
for i in range(4):                                                                      # ruffled ribbons round the neck
    a0 = 0.5 + i * math.pi / 2; bm = bmesh.new(); rows = []; L = 46 + 8 * (i % 2)
    for v in range(12):
        t = v / 11; w = (6.4 * (1 - t) + 1.2) * (1 + 0.24 * math.sin(v * 2.1 + i)); c = Vector((math.cos(a0 + t * 0.9) * (15 + 5 * t), 62 - L * t, math.sin(a0 + t * 0.9) * (15 + 5 * t))); sd = Vector((-math.sin(a0 + t * 0.9), 0, math.cos(a0 + t * 0.9))); ot = Vector((math.cos(a0), 0, math.sin(a0))); rows.append([bm.verts.new(c + sd * u * w + ot * (3.2 * math.sin(v * 1.9 + (0 if u < 0 else 2.2)) * abs(u) * (1 - t * 0.4))) for u in (-1, -0.4, 0.4, 1)])
    [bm.faces.new((rows[v][u], rows[v][u + 1], rows[v + 1][u + 1], rows[v + 1][u])) for v in range(11) for u in range(3)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.7); TAIL.add(_obj('frill', bm), lambda m, n: mix(mix(CAP(0.5), FLESH(1), 0.6), C(0x5a2a26), 0.35 * n1(m, 0.12, 6)), 130)
parts.append(TAIL); export('Drifter', parts, out_path('Drifter'), height=110)
