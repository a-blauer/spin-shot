# Crystal Shroom (NOTES 152, resculpted 365), Under the Hill: a hulking stone mushroom man, all slabs and broken edges, whose
# cap has turned to a cluster of glowing prisms. Crystal has split its shoulders and back, runs in lit veins down its chest,
# and has taken its right hand whole: a fist of shards. Hitting it makes the crystals ring and throw shards back.
# Run: python3 tools/blender/crystal_shroom.py   (writes tools/blender/out/CrystalShroom.json)
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []
S0, S1, S2 = C(0x676470), C(0x44424e), C(0x8a8792); ST = bark(S0, S1, S2, f=(0.07, 0.09, 0.07), seed=21); LS = bark(S0, S1, S2, f=(0.08, 0.08, 0.08), seed=22, foot=(0, 50, C(0x33313b)))
def slab(amp=1.6, f=0.085, seed=1):                               # knocked to flat planes: stone, not flesh
    def fn(P): n = noise3(P, f, seed); return (np.round(n * 4) / 4 - 0.5) * amp * 2
    return fn
def prism(P, base, d, L, r, tip=0.3, seed=0, sides=6, lit=True):
    d = Vector(d).normalized(); u = d.orthogonal().normalized(); w = d.cross(u); bm = bmesh.new(); rg = random.Random(seed); b = Vector(base); rs = [r * rg.uniform(0.82, 1.15) for _ in range(sides)]
    ring = lambda t, k: [bm.verts.new(b + d * L * (t + (0.05 * math.sin(i * 2.1 + seed) if t > 0.3 else 0)) + (u * math.cos(2 * math.pi * i / sides) + w * math.sin(2 * math.pi * i / sides)) * rs[i] * k) for i in range(sides)]
    A, B = ring(0, 0.72), ring(1 - tip, 1.0); t = bm.verts.new(b + d * L + u * r * 0.2)
    for i in range(sides): j = (i + 1) % sides; bm.faces.new((A[i], A[j], B[j], B[i])); bm.faces.new((B[i], B[j], t))
    bm.faces.new(A[::-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); ob = _obj('prism', bm); lp = Vector((-0.45, 0.75, 0.5)).normalized()
    def paint(m, n):
        h = (m - b).dot(d) / L; k = n.dot(lp); p = mix(CAP(1), FLESH(1), 0.5 if k > 0.55 else 0.22) if k > 0.15 else mix(CAP(0.85), C(0x120c14), 0.2)
        return mix(p, GLOW(0.8), 0.75 if h < 0.16 and lit else 0.0)
    P.add(ob, paint); return ob
BODY = Part('Body', [0, 60, 0]); K = Clay(1.15); K.bump(slab(1.7))
K.limb([(0, 66, -1), (0, 82, -3), (0, 102, -3), (0, 120, 2)], [15, 16.5, 21, 17], ST, k=0, wide=(1.15, 1, 0.9)); K.egg((0, 68, -1), (18, 10, 13.5), ST, k=4, e=3); K.egg((0, 118, 0), (31, 12, 16), ST, k=5, e=2.8)
for s in (-1, 1): K.egg((s * 11, 107, 13), (11.5, 9.5, 7), ST, k=2, e=3, rot=(0, s * 0.2, s * 0.12)); K.egg((s * 7, 90, 12.5), (6.6, 6, 5), ST, k=1.5, e=3); K.egg((s * 6.5, 79, 12), (6, 5, 4.6), ST, k=1.5, e=3); K.egg((s * 13, 104, -15), (10, 14, 7), ST, k=3, e=2.8)
b, bp = K.build(2100, 'body'); BODY.add(b, bp); pj = projector(b)
def vein(pts, w=2.0): BODY.add(ribbon(pj, pts, w * 1.9, lambda p: (p.x * 0.02, 0, 1), lift=0.5), flat(C(0x2c2a34))); BODY.add(ribbon(pj, pts, w, lambda p: (p.x * 0.02, 0, 1), lift=0.9), flat(GLOW(1)))
vein([(0, 122, 20), (-1.5, 112, 22), (1.5, 104, 22), (-1, 96, 20), (1, 86, 20)], 2.4); vein([(1, 104, 22), (8, 99, 21), (14, 100, 18), (21, 95, 14)]); vein([(-1, 96, 20), (-7, 97.5, 20), (-13, 93, 17), (-18, 94, 13)])
for i, (x, y, dx, dy, L, r) in enumerate(((-6, 118, -0.35, 0.8, 34, 6), (5, 121, 0.2, 1, 28, 5), (12, 111, 0.6, 0.7, 24, 4.6), (-14, 107, -0.7, 0.5, 22, 4.2), (0, 104, 0.0, 0.35, 25, 5.4), (8, 95, 0.4, 0.1, 17, 3.8), (-7, 92, -0.4, 0.05, 15, 3.6))): prism(BODY, (x, y - 1, -13), (dx, dy, -1), L, r, seed=i)
shag(BODY, (0, 68, -1), 17, 13, 20, [flat(C(0x4c4a2c)), flat(C(0x3a3a30)), flat(C(0x5c5a34))], n=18, r=3.4)
rot_patch(BODY.add, pj, (15, 80, 10), (0.8, 0, 0.6), 6, 8); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (13, 66, -1), (15, 39, 5), (16, 13, -2), 11, LS, toes=3, foot=15, toe=8, toe_r=4.8, spread=12, claws=False, tris=760, thick=(1.0, 1.12, 1.0, 0.82, 1.0, 0.86, 0.78), extra=lambda K, s: K.bump(slab(1.5, 0.1, 3))))
def shoulder(P, s):
    for i, (dx, dy, dz, L, r) in enumerate(((0.35, 1, -0.1, 27, 5.4), (0.9, 0.75, 0.1, 20, 4.4), (-0.1, 0.9, 0.5, 17, 3.8))): prism(P, (s * (31 + i * 1.5), 123, i * 3 - 4), (s * dx, dy, dz), L, r, seed=20 + i + s)
A = arm(-1, (30, 116, 0), (38, 88, -2), (38, 62, 12), 10.6, LS, fingers=3, flen=17, fr=4.0, claws=False, tris=980, aim=(0, -0.9, 0.42), thick=(1.0, 1.05, 0.94, 0.8, 1.05, 0.84, 0.7), delt=1.1, palm=1.15, extra=lambda K, s: K.bump(slab(1.4, 0.1, 5)))
for t, d, q in A.tips: prism(A, tuple(t - d * 2), tuple(d + Vector((0, -0.4, 0.1))), 13, 3.2, seed=int(t.x * 3) % 17)
shoulder(A, -1); parts.append(A)
A = Part('ArmFront', [30, 116, 0]); K = Clay(1.05); K.bump(slab(1.4, 0.1, 6)); K.limb([(30, 116, 0), (34, 104, -1), (39, 88, -2), (39, 74, 6), (39, 60, 14)], [10.8, 11.2, 9, 11, 10], LS, k=0); K.egg((32, 117, 0), (12.5, 13, 12), LS, k=5); K.egg((39, 58, 15), (9.5, 7, 9), LS, k=4)
o, pf = K.build(800); A.add(o, pf); shoulder(A, 1)
for i, (dx, dy, dz, L, r) in enumerate(((0, -0.75, 0.65, 40, 7), (0.55, -0.75, 0.4, 30, 5.6), (-0.5, -0.7, 0.55, 29, 5.4), (0.15, -0.35, 1, 27, 5), (0.1, -1, -0.05, 24, 5), (0.8, -0.2, 0.3, 17, 3.8))): prism(A, (39 + dx * 4, 58, 15 + dz * 3), (dx, dy, dz), L, r, seed=40 + i)
parts.append(A)
HEAD = Part('Head', [0, 126, 4])
face(HEAD, (0, 138, 9), 14.5, 13.5, 14, ST, eye=(6.8, 2.6, 4.2), mouth=(8, 3.8, -6.8), teeth=(6, 4.4), brow=1.35, nose=0.9, jaw=1.25, sq=2.9, neck=[([(0, 120, 2), (0, 130, 6)], [13, 13])], tris=1300, tooth=flat(C(0xb9b4c4)), extra=lambda K, zf: K.bump(slab(1.0, 0.13, 7)))
cr = lathe([(0, 8), (11, 6), (17, 1), (18, -4), (14, -7), (0, -7)], c=(0, 150, 6), seg=11, name='crust'); HEAD.add(cr, lambda m, n: mix(S1, CAP(0.5), 0.3) if n.y > 0.2 else S1)
for i, (x, z, dx, dz, L, r) in enumerate(((0, 2, 0.02, -0.05, 60, 9.5), (-7, 5, -0.36, 0.12, 45, 7.4), (8, 3, 0.4, 0.05, 48, 7.6), (-4, -4, -0.3, -0.42, 42, 7), (6, -5, 0.28, -0.4, 38, 6.4), (2, 11, 0.12, 0.5, 34, 6), (-12, 3, -0.8, 0.0, 30, 5.4), (13, 2, 0.85, 0.0, 28, 5.2), (-7, 11, -0.4, 0.62, 25, 4.6), (9, 10, 0.5, 0.55, 24, 4.4), (-11, -6, -0.7, -0.5, 24, 4.4), (0, -9, 0.0, -0.85, 28, 5))): prism(HEAD, (x, 150, 6 + z), (dx, 1, dz), L, r, seed=60 + i)
parts.append(HEAD); export('CrystalShroom', parts, out_path('CrystalShroom'), height=200)
