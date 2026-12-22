# Shelfshield (Shield; resculpted, NOTES 365): a Rotcap gone hard. A thickset guard of a thing in bark like boiled leather,
# head down behind its shield: a cap of three heavy bracket shelves like a stacked helm, a scowl and a slot of teeth under
# it; its front arm has grown into a great banded bracket, thick as a door, notched and cracked, with a boss of flesh at its
# heart. The other hand is a fist of roots. Rot at the edges, one crack lit from inside.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []
R = bark(ROOT, ROOT_D, ROOT_L, f=(0.13, 0.035, 0.13), seed=61); LIMB = bark(ROOT, ROOT_D, ROOT_L, seed=62, foot=(0, 46, mix(ROOT_D, BLACK, 0.4))); PALE = bark(mix(FLESH(0.8), C(0x6e5a48), 0.25), mix(FLESH(0.5), C(0x3a2a20), 0.5), FLESH(0.92), seed=63); CLAW = flat(C(0x2a1a12))
BODY = Part('Body', [0, 64, 0]); K = Clay(1.1)
K.limb([(0, 66, -2), (0, 82, -4), (0, 102, -5), (0, 120, -1), (0, 128, 5)], [16, 18.5, 23, 19, 12], R, k=0, wide=(1.14, 1, 0.95)); K.egg((0, 68, -2), (18, 9, 14), R, k=5); K.egg((0, 119, -3), (30, 11, 15), R, k=6)
for s in (-1, 1):
    K.egg((s * 10, 106, 13), (11, 10, 7), R, k=3); K.limb([(s * 6, 122, -13), (s * 9, 104, -21), (s * 7, 84, -16)], [6, 7.5, 5], R, k=4)
    for i in range(3): K.limb([(s * (24 - i), 101 - i * 8, 2), (s * (17 - i), 97 - i * 8, 13), (s * 5, 95 - i * 8, 16 - i)], [2.6, 3.0, 2.0], R, k=2.4)
b, bp = K.build(2100, 'body'); BODY.add(b, bp); pj = projector(b)
def shelf(P, c, r, th, d, tilt, seed, tris=170, cap=1.0):
    """A bracket fungus: a thick half disc with a ringed top, standing out along d."""
    d = Vector(d).normalized(); side = Vector((0, 1, 0)).cross(d).normalized(); up = d.cross(side); k = Clay(0.95)
    ob = lathe([(0, th), (r * 0.4, th * 0.95), (r * 0.75, th * 0.62), (r * 0.96, th * 0.1), (r, -th * 0.2), (r * 0.9, -th * 0.42), (r * 0.3, -th * 0.7), (0, -th * 0.8)], seg=26, name='shelf'); deform(ob, lambda v: Vector((v.x * (1 + 0.07 * math.sin(math.atan2(v.z, v.x) * 5 + seed)), v.y - tilt * v.z, max(v.z, -r * 0.25) * (0.86 + 0.06 * math.sin(math.atan2(v.z, v.x) * 3 + seed)))))
    M = Matrix(((side.x, up.x, d.x, c[0]), (side.y, up.y, d.y, c[1]), (side.z, up.z, d.z, c[2]), (0, 0, 0, 1))); ob.matrix_world = M; bake_world(ob); MI = M.inverted()
    def paint(m, n):
        q = MI @ m; t = math.hypot(q.x, q.z) / r
        if (MI.to_3x3() @ n).y < -0.25: return mix(FLESH(0.75), C(0x5a4030), 0.35)
        if t > 0.9: return mix(CAP(0.5), FLESH(1), 0.6)
        return mix(CAP(cap), C(0x2a120c), 0.42 if int(t * 5.5 + 0.35 * math.sin(math.atan2(q.z, q.x) * 3)) % 2 else 0.06)
    P.add(ob, paint, tris); return ob
for i, (x, y, z, r) in enumerate(((-7, 112, -20, 15), (9, 101, -22, 17), (-8, 90, -20, 14), (7, 79, -17, 11))): shelf(BODY, (x, y, z), r, 6, (x * 0.02, 0.1, -1), 0.1, i)
rot_patch(BODY.add, pj, (-20, 80, 8), (-0.9, 0, 0.5), 7, 5); sore(BODY.add, pj, (17, 78, 11), (0.6, 0, 0.8), 3.8, 7); shag(BODY, (0, 68, -2), 18, 14, 24, [flat(ROOT_D), flat(C(0x4c4a26)), flat(ROOT)], n=18, r=3.8, seed=6); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (13, 68, -2), (17, 41, 9), (18, 15, -3), 11.6, LIMB, toes=3, foot=17, toe=11, toe_r=4.2, spread=11, claw=CLAW, tris=880, thick=(1.05, 1.15, 0.95, 0.76, 0.92, 0.7, 0.62)))
# the shield arm: held across, the forearm running into the back of the shield
A = Part('ArmFront', [25, 122, 4]); K = Clay(1.05); K.limb([(28, 119, -1), (38, 102, 4), (36, 90, 18), (20, 92, 34), (8, 95, 42)], [11, 11, 8.6, 9.6, 8], LIMB, k=0); K.egg((30, 120, -2), (13, 13.5, 13), LIMB, k=6); K.limb([(30, 94, 26), (18, 104, 38), (6, 112, 44)], [4, 4.4, 3], LIMB, k=2); K.limb([(28, 90, 26), (18, 80, 38), (8, 74, 44)], [4, 4.2, 3], LIMB, k=2)
o, p = K.build(780); A.add(o, p); SC = Vector((3, 94, 47)); R0 = 48; SM = Matrix.Translation(SC) @ Matrix.Rotation(math.pi / 2 - 0.06, 4, 'X') @ Matrix.Rotation(0.0, 4, 'Z')
sh = lathe([(0, 14), (7, 13.4), (10, 10.8), (13, 10.4), (21, 9.6), (24, 8.2), (32, 7.2), (35, 5.6), (42, 4.2), (46, 1.6), (48, -1.8), (45, -5.2), (36, -5), (14, -6), (0, -6.5)], seg=60, name='shield')
def notch(v):
    a = math.atan2(v.z, v.x); r = math.hypot(v.x, v.z); k = max(0, (r - 14) / 34); w = 1 + k * (0.05 * math.sin(a * 5 + 1) + 0.035 * math.sin(a * 9 + 2)); bite = 0
    for a0, wd, d in ((0.5, 0.09, 13), (2.35, 0.12, 9), (4.4, 0.07, 15), (5.5, 0.1, 7)): da = (a - a0 + math.pi) % (2 * math.pi) - math.pi; bite = max(bite, d * math.exp(-(da / wd) ** 2) * k)
    nr = r * w - bite; return Vector((v.x * nr / max(r, 1e-3), v.y, v.z * nr / max(r, 1e-3) * 1.1))
deform(sh, notch); sh.matrix_world = SM; bake_world(sh); decimate(sh, 1700); SI = SM.inverted()
def shp(m, n):
    q = SI @ m; r = math.hypot(q.x, q.z / 1.1); a = math.atan2(q.z, q.x); nn = SI.to_3x3() @ n
    if nn.y < -0.3: return mix(FLESH(0.6), C(0x4a3222), 0.5)
    if r < 8.6: return FLESH(1)
    ring = [CAP(1), mix(CAP(0.8), C(0x2a120c), 0.45), mix(CAP(0.9), FLESH(0.6), 0.35), mix(CAP(0.7), C(0x2a120c), 0.35)][min(3, int((r - 8.6) / 11))]
    if r > 43: ring = mix(CAP(0.4), FLESH(1), 0.62)
    return mix(ring, C(0x20100c), 0.28 * max(0, math.sin(a * 23 + r * 0.2)))
A.add(sh, shp); ps = projector(sh); F = lambda x, y: tuple(SM @ Vector((x, 20, -y)))
crack = [(6, 40), (3, 30), (9, 22), (5, 13), (11, 5), (6, -6)]
A.add(ribbon(ps, [F(x, y) for x, y in crack], 4.6, lambda p: (0, 0, 1), lift=0.4), flat(C(0x20100c))); A.add(ribbon(ps, [F(x, y) for x, y in crack], 2.3, lambda p: (0, 0, 1), lift=0.8), flat(GLOW(1)))
rot_patch(A.add, ps, F(23, 21), (0.2, 0.1, 1), 8.5, 3); rot_patch(A.add, ps, F(-27, -22), (-0.2, -0.1, 1), 7, 13)
for a in (0.9, 2.0, 3.3, 4.1, 5.2): q = ps.ray_cast(SM @ Vector((math.cos(a) * 24, 40, math.sin(a) * 26)), SM.to_3x3() @ Vector((0, -1, 0)), 80); (q[0] is not None) and A.add(lathe([(0, 4.4), (2.2, 3.6), (3.8, 1), (4, -1)], c=(0, 0, 0), seg=8, name='knob'), flat(mix(ROOT_D, BLACK, 0.2)), 40) and setattr(A.pieces[-1][0], 'matrix_world', Matrix.Translation(q[0]) @ Matrix.Rotation(math.pi / 2, 4, 'X'))
parts.append(A)
parts.append(arm(-1, (28, 119, -1), (40, 95, -3), (39, 70, 13), 10.6, LIMB, fingers=3, flen=17, fr=3.6, claw=CLAW, tris=1050, aim=(0.05, -0.85, 0.5), curl=(-0.05, -0.2, 0.7), thick=(1.0, 1.08, 0.9, 0.78, 1.0, 0.8, 0.64), pivot=(25, 122, 4), palm=1.2))
HEAD = Part('Head', [0, 134, 6])
face(HEAD, (0, 141, 12), 15, 13.5, 14, PALE, eye=(7.4, 3.2, 4.4), mouth=(8.6, 3.2, -6.8), teeth=(6, 4.2), brow=1.35, nose=1.0, jaw=1.3, cheek=1.1, sq=2.5, neck=[([(0, 122, 2), (0, 132, 7)], [12, 13])], tris=1300)
for i, (y, r, h, tx, tz) in enumerate(((160, 40, 13, -0.08, 0.06), (171, 33, 12, 0.02, -0.09), (181, 25, 13, -0.03, 0.05))):
    M = Matrix.Translation(Vector((0, y, 7 - i * 2))) @ Matrix.Rotation(tx, 4, 'X') @ Matrix.Rotation(tz, 4, 'Z') @ Matrix.Rotation(i * 1.7, 4, 'Y'); c, cp = shroom_cap(M, r, h, droop=-0.2, lip=5.5, seg=56, gills=20, tris=560, wob=0.09, seed=i * 2 + 1, under=0.05)
    def cp2(m, n, MI=M.inverted(), r=r, cp=cp):
        q = MI @ m; t = math.hypot(q.x, q.z) / r; p = cp(m, n)
        if (MI.to_3x3() @ n).y < -0.2: return p
        return mix(CAP(0.75), FLESH(0.9), 0.4) if t > 0.94 else mix(CAP(1), C(0x2a120c), 0.4) if int(t * 5) % 2 else CAP(1)
    HEAD.add(c, cp2)
    if i == 2: grow_mushrooms(HEAD, projector(c), [((-9, 192, 4), (-0.3, 1, 0.1), 9, 6), ((8, 192, 1), (0.3, 1, 0), 12, 7), ((1, 193, -8), (0, 1, -0.4), 7, 5)])
    if i == 0: rot_patch(HEAD.add, projector(c), (-22, 168, 14), (-0.5, 1, 0.4), 8, 22)
HEAD.add(blob((0, 163, 6), (14, 16, 14), seg=14, name='core'), flat(ROOT_D), 100); parts.append(HEAD)
export('Shelfshield', parts, out_path('Shelfshield'), height=215)
