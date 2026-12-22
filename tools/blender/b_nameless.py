# The Nameless (boss, eclipse; resculpted, NOTES 365): tall as the room allows, and nothing under the cloth. Tier on tier of
# black cap hangs from its shoulders like a mourner's cape, each hem torn and edged in the strain's colour, and all over it
# lids have opened: dozens of eyes, every one awake. A tall peaked cowl leans forward over an empty dark with a single slit of
# light in it, ringed behind by a broken black halo. From the wide sleeves come arms with an elbow too many and hands of very
# long knives.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cloth import *
from bkit import _obj
reset(); parts = []; rg = random.Random(23)
N0, N1, N2 = C(0x2e2b42), C(0x14121f), C(0x4a4666); COL = (N0, N1, N2, mix(CAP(0.7), N1, 0.45)); DK = bark(C(0x2a2636), C(0x121019), C(0x464058), f=(0.12, 0.03, 0.12), seed=331)
BODY = Part('Body', [0, 30, 0]); E = []; T = []
for i, (prof, hem, k, deep) in enumerate((([(24, 150), (36, 118), (56, 74), (80, 34), (98, 6)], 13, 15, 0.1), ([(24, 176), (38, 146), (56, 108), (74, 74)], 22, 13, 0.11), ([(22, 200), (36, 172), (52, 142), (64, 116)], 21, 11, 0.12), ([(18, 220), (32, 200), (46, 176), (54, 156)], 19, 9, 0.12), ([(12, 236), (26, 222), (42, 204), (50, 190)], 16, 8, 0.12))):
    o, p = gown(prof, 96, i * 1.7 + 0.6, hem, k=k, deep=deep, lean=-3, cols=COL); y1 = prof[-1][1]
    def pt(m, n, p=p, y1=y1): d = m.y - y1; return mix(CAP(0.95), C(0x3a1420), 0.25) if d < 3.5 and n.y < 0.75 else p(m, n)
    BODY.add(o, pt, 1300 if i == 0 else 620); T.append(projector(o))
def lidded(c, n, r, s):
    n = Vector(n).normalized(); c = Vector(c); k = Clay(0.85); u = Vector((0, 1, 0)).cross(n).normalized(); w = n.cross(u); k.egg(tuple(c), (r * 1.9, r * 1.35, r * 1.2), DK, k=0, rot=(math.asin(-n.y), math.atan2(n.x, n.z), 0)); k.egg(tuple(c + n * r * 1.15), (r * 1.35, r * 0.8, r * 1.0), flat(BLACK), k=0.8, cut=True, rot=(math.asin(-n.y), math.atan2(n.x, n.z), 0)); o, p = k.build(110); BODY.add(o, p); E.append({'at': [*(c + n * r * 0.62)], 'r': r, 's': s, 'out': [*n]})
for i, (y, a, r, t) in enumerate(((210, 1.15, 4.4, 4), (212, 1.95, 4.4, 4), (178, 1.5, 6.4, 3), (182, 0.75, 4.6, 3), (184, 2.3, 4.8, 3), (140, 1.15, 5.8, 2), (138, 1.85, 6.6, 2), (146, 0.4, 4.6, 2), (144, 2.6, 4.8, 2), (100, 1.5, 7.4, 1), (104, 0.85, 5.6, 1), (96, 2.2, 5.8, 1), (106, 2.85, 4.8, 1), (44, 1.2, 6.2, 0), (50, 1.8, 5.4, 0), (36, 0.7, 5.2, 0), (40, 2.4, 6, 0), (150, 4.4, 5, 2), (104, 4.9, 6, 1), (108, 4.1, 5, 1), (50, 4.6, 6, 0))):
    d = Vector((math.cos(a), 0, math.sin(a))); h = T[t].ray_cast(Vector((0, y, 0)) + d * 140, -d, 140); (h[0] is not None) and lidded(h[0], (h[1] * 0.6 + d).normalized(), r, 1 if d.x > 0 else -1)
BODY.eyes = E; parts.append(BODY)
for s in (-1, 1):
    A = arm(s, (34, 200, 2), (66, 150, 6), (74, 104, 34), 8.4, DK, fingers=4, flen=52, fr=2.5, claw=flat(mix(CAP(0.6), C(0x14121f), 0.5)), tris=1150, voxel=1.2, aim=(0.05, -0.72, 0.7), curl=(-0.1, -0.32, 0.1), fan=0.3, thick=(1.1, 0.92, 0.74, 0.7, 0.76, 0.58, 0.46), palm=1.4, pivot=(40, 200, 4))
    a, b = Vector((s * 26, 206, 2)), Vector((s * 72, 128, 18)); ax = (b - a).normalized(); up = Vector((0, 1, 0)); up = (up - ax * up.dot(ax)).normalized(); sd = ax.cross(up); bm = bmesh.new(); rows = []; S = 26
    for q in range(8):
        t = q / 7; c = a.lerp(b, t); r = 15 + 15 * t; row = []
        for j in range(S): an = 2 * math.pi * j / S; f = 1 + 0.1 * math.sin(an * 6) * t; low = max(0, -math.sin(an)); row.append(bm.verts.new(c + sd * math.cos(an) * r * f * 0.86 + up * math.sin(an) * r * f - Vector((0, low ** 2 * 54 * t * t * (0.72 + 0.28 * math.sin(j * 2.6)), 0))))
        rows.append(row)
    for A1, B1 in zip(rows, rows[1:]):
        for j in range(S): bm.faces.new((A1[j], A1[(j + 1) % S], B1[(j + 1) % S], B1[j]))
    inn = [bm.verts.new(a.lerp(b, 0.55) + (v.co - b) * 0.6) for v in rows[-1]]
    for j in range(S): bm.faces.new((rows[-1][j], rows[-1][(j + 1) % S], inn[(j + 1) % S], inn[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); A.add(_obj('sleeve', bm), lambda m, n, b=b, ax=ax: mix(CAP(0.95), C(0x3a1420), 0.25) if abs((m - b).dot(ax)) < 2.2 and n.dot(ax) > -0.5 else mix(N0, N2, max(0, n.y)) if n.y > -0.15 else mix(N0, N1, min(1, -n.y * 1.4)), 620); parts.append(A)
HEAD = Part('Head', [0, 222, 6]); K = Clay(1.25); HC = bark(N0, N1, N2, f=(0.06, 0.03, 0.06), seed=333)
K.limb([(0, 222, 0), (0, 244, 2), (0, 268, 2), (0, 292, -8), (0, 312, -26)], [27, 30, 24, 11, 1.4], HC, k=0, n=6, wide=(1, 1, 1.06)); K.limb([(-20, 226, 22), (-21, 250, 28), (-9, 274, 28), (0, 281, 26), (9, 274, 28), (21, 250, 28), (20, 226, 22)], [7, 7.4, 7, 7, 7, 7.4, 7], HC, k=5, n=6)
for i in range(5): a = -0.8 + i * 0.4; K.limb([(math.sin(a) * 25, 224, -math.cos(a) * 24), (math.sin(a) * 27, 250, -math.cos(a) * 26), (math.sin(a) * 12, 284, -math.cos(a) * 14 - 4)], [3, 4, 2], HC, k=3)
K.egg((0, 247, 28), (17.5, 27, 30), flat(C(0x07060b)), k=4, cut=True); o, p = K.build(2100, 'cowl'); HEAD.add(o, p)
HEAD.add(blob((0, 250, 13), (3.0, 15, 3), seg=10, name='slit'), flat(GLOW(1)), 50)
for i in range(15):                                                         # the broken halo behind
    a = math.pi * (-0.1 + 1.2 * i / 14); r = 58; 
    if i in (3, 9): continue
    c = Vector((math.cos(a) * r, 254 + math.sin(a) * r, -22)); u = Vector((math.cos(a), math.sin(a), 0)); v = Vector((-u.y, u.x, 0)); L = 12 + (i % 3) * 9 + 14 * math.sin(a) * (i % 2); HEAD.add(skin([tuple(c - v * 8.4), tuple(c + u * 1.5), tuple(c + v * 8.4)], [(3, 2), (4.4, 2.4), (3, 2)], sub=1, name='halo'), DK, 40); HEAD.add(skin([tuple(c), tuple(c + u * L * 0.5), tuple(c + u * L)], [3.6, 2.3, 0.2], sub=1, name='ray'), flat(mix(CAP(0.85), N1, 0.35)), 26)
parts.append(HEAD); export('B_Nameless', parts, out_path('B_Nameless'), height=280, lean=0.0)
