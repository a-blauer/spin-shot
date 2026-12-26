# Shrieker (Screamer; NOTES 365, resculpted): all lungs and throat. A pigeon-chested root creature thrown back to scream, its
# ribs flared round a great lit wind-bag, its face one stretched howl, and out of its skull a crown of three ribbed fungus
# horns, flared and torn at the bell and lit down inside. Thin arms with long hands spread wide.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *; from hew import *
from bkit import _obj
reset(); parts = []
R = bark(ROOT, ROOT_D, ROOT_L, seed=11); LIMB = bark(ROOT, ROOT_D, ROOT_L, seed=12, foot=(2, 45, mix(ROOT_D, BLACK, 0.4))); CLAW = flat(C(0x2a1a12)); BAG = mix(FLESH(0.55), C(0x5a3426), 0.35)
BODY = Part('Body', [0, 50, 0]); K = Clay(1.0)
K.limb([(0, 60, 0), (0, 76, -5), (0, 96, -8), (0, 118, -7), (0, 134, -2), (0, 146, 3)], [12, 9.5, 10, 11, 10, 7.6], R, k=0, wide=(1.1, 1, 0.95)); K.egg((0, 63, 0), (14, 9, 10.5), R, k=5); K.egg((0, 131, -1), (22, 8, 10), R, k=6)
def bag(m, n): return mix(BAG, GLOW(0.55), max(0, min(1, (n1(m, 0.09, 4) - 0.55) * 5)))
K.egg((0, 107, 9), (16.5, 19, 13), bag, k=5)                                                                                      # the wind-bag
for s in (-1, 1):
    for i, (y, w, zf) in enumerate(((128, 18, 15), (119, 21, 18.5), (110, 22, 19.5), (101, 21, 18), (92, 17.5, 14))):
        K.limb([(s * 3, y + 5, -14), (s * w * 0.8, y + 4, -10), (s * w, y + 1, 1), (s * w * 0.72, y - 2, zf * 0.78), (s * w * 0.3, y - 4, zf + 4)], [2.8, 3.0, 2.8, 2.4, 1.5], R, k=1.2)
b, bp = K.build(3000, 'body'); BODY.add(b, bp); pj = projector(b)
sore(BODY.add, pj, (12, 74, 8), (0.8, 0, 0.6), 3.4, 4); rot_patch(BODY.add, pj, (6, 104, -14), (0.3, 0, -1), 7, 9); rot_patch(BODY.add, pj, (-12, 66, 6), (-0.8, 0, 0.6), 5, 12)
shag(BODY, (0, 66, 0), 13.5, 10.5, 26, [flat(ROOT_D), flat(C(0x4c4a26)), flat(ROOT)], n=15, r=3.2, seed=5)
spikes(BODY, pj, [(0, y, z) for y, z in ((136, -10), (126, -16), (115, -18), (104, -17), (92, -14))], lambda p: (0, 0.5, -1), 11, 3.0, flat(ROOT_D)); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (9.5, 64, 0), (13, 38, 9), (13, 15, -3), 8.4, LIMB, toes=3, foot=15, toe=13, toe_r=3.0, spread=8, claw=CLAW, tris=780, pivot=(10, 64, 0)))
for s in (-1, 1): parts.append(arm(s, (22, 131, -1), (35, 107, -4), (38, 82, 12), 6.8, LIMB, fingers=4, flen=20, fr=2.0, claw=CLAW, tris=1080, aim=(0.28, -0.75, 0.55), curl=(0.05, -0.1, 0.5), fan=0.6, palm=1.1))
HEAD = Part('Head', [0, 150, 4])
F = bark(ROOT_L, ROOT_D, mix(ROOT_L, FLESH(0.7), 0.4), seed=13)
def ex(K, zf):
    for s in (-1, 1): K.limb([(s * 11, 166, 6), (s * 12.5, 156, 9), (s * 9.5, 143, 11), (s * 4, 136, 14)], [2.2, 2.4, 2.4, 2.2], F, k=2)                    # cords stretched from cheek to jaw
face(HEAD, (0, 157, 5), 13, 15, 12, F, eye=(6.8, 7.4, 3.7), mouth=(6.8, 9.6, -6.5), teeth=(6, 5), brow=1.15, sad=0.7, jaw=0.62, nose=0.6, neck=[([(0, 138, 1), (0, 148, 3)], [8, 9.5])], extra=ex, tris=1500)
HEAD.add(blob((0, 147, 11), (3.6, 7, 3), name='throat'), flat(GLOW(0.8)), 40)
def horn(base, d, L, r0, r1, seed):
    d = Vector(d).normalized(); u = Vector((0, 0, 1)).cross(d); u = (u if u.length > 0.1 else Vector((1, 0, 0))).normalized(); w = d.cross(u); N, S = 15, 26; bm = bmesh.new(); rings = []
    def ring(t, r, ins=0):
        c = Vector(base) + d * L * t + w * (math.sin(t * 2.6) * L * 0.1); vs = []
        for j in range(S):
            a = 2 * math.pi * j / S; rr = r * (1 + (0.13 * math.sin(a * 3 + seed) + 0.09 * math.sin(a * 7 + seed)) * max(0, t - 0.75) * 4); vs.append(bm.verts.new(c + (u * math.cos(a) + w * math.sin(a)) * rr + d * (4.5 * math.sin(a * 4 + seed) * max(0, t - 0.88) * 8)))
        return vs
    prof = [(i / N, (r0 + (r1 * 0.42 - r0) * (i / N)) * (1 + 0.13 * (1 if i % 2 else -0.4)) if i < 10 else r1 * (0.42 + 0.58 * ((i - 9) / 6) ** 1.7)) for i in range(N + 1)]
    inner = [(1.0, r1 * 0.93), (0.9, r1 * 0.62), (0.78, r1 * 0.38), (0.62, r1 * 0.26)]
    for t, r in prof + inner: rings.append(ring(t, r))
    for A, B in zip(rings, rings[1:]):
        for j in range(S): bm.faces.new((A[j], A[(j + 1) % S], B[(j + 1) % S], B[j]))
    bm.faces.new(rings[-1]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); ob = _obj('horn', bm); c1 = Vector(base) + d * L
    def paint(m, n):
        t = (m - Vector(base)).dot(d) / L; q = m - Vector(base) - d * (t * L) - w * (math.sin(t * 2.6) * L * 0.1); inside = n.dot(q) < 0 and t > 0.55
        if inside: return GLOW(1) if t < 0.86 else mix(GLOW(0.8), CAP(0.5), 0.35)
        return mix(CAP(1), C(0x2a120c), 0.4 if int(t * N + 0.5) % 2 == 0 and t < 0.66 else 0.05) if t < 0.9 else mix(CAP(1), ROT, 0.35)
    HEAD.add(ob, paint, 760)
horn((0, 164, 1), (0, 1, -0.1), 58, 8.6, 19, 1); horn((-7, 163, 1), (-0.72, 0.85, -0.12), 48, 7, 15, 2); horn((7, 163, 1), (0.72, 0.85, -0.12), 48, 7, 15, 4)
HEAD.add(lathe([(0, 8), (9, 7), (13, 3), (13.6, 0), (11, -3), (0, -3)], c=(0, 171, 0), seg=26, name='collar'), lambda m, n: mix(CAP(0.9), C(0x2a120c), 0.25), 160); parts.append(HEAD)
export('Shrieker', parts, out_path('Shrieker'), height=220)
