# The Hydra (boss, heads; resculpted, NOTES 365): one swollen crown of root spread over the floor, buttressed like an old
# tree, and out of it four long muscled necks, ringed and crested with thorns, each ending in a serpent's head hooded by a
# shaggy inkcap gone black and dripping at the hem: slit nostrils, lit eyes under the hood, jaws hinged wide on long fangs
# and a forked tongue. Ink stains the necks; the mound splits where something inside is lit.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
reset(); parts = []; rg = random.Random(21)
R = bark(ROOT, ROOT_D, ROOT_L, f=(0.05, 0.04, 0.05), seed=321); NK = bark(mix(FLESH(0.72), C(0x6a4c38), 0.4), mix(FLESH(0.35), C(0x36241a), 0.65), mix(FLESH(0.92), C(0x9a7a5a), 0.2), f=(0.1, 0.05, 0.1), seed=322); INK, INK2 = C(0x1b1626), C(0x342a4a); IK = bark(INK2, INK, C(0x463a62), seed=323)
BODY = Part('Body', [0, 50, 0]); K = Clay(2.1); K.egg((0, 44, -8), (78, 46, 70), R, k=0); K.egg((0, 84, -10), (46, 34, 42), R, k=16)
for i in range(11):
    a = i * 0.5712 + 0.2; L = 118 + (i * 23) % 40; w = 0.24 * math.sin(i * 2.2); c = lambda r, da: (math.cos(a + da) * r, math.sin(a + da) * r - 8)
    p1, p2, p3, p4 = c(38, 0), c(80, w * 0.4), c(L * 0.84, w), c(L, w * 1.7); K.limb([(p1[0], 62, p1[1]), (p2[0], 26, p2[1]), (p3[0], 9, p3[1]), (p4[0], 1.4, p4[1])], [22, 17, 9.4, 1.8], R, k=9)
for x, y0, x1, y1, z in ((-14, 92, -30, 52, 60), (-30, 52, -22, 26, 72), (20, 84, 38, 46, 56), (4, 70, 0, 38, 66)): K.limb([(x, y0, z - 14), (x1, y1, z)], [5, 6.4], flat(C(0x22140e)), k=2, cut=True, wide=(1, 1, 1.9))
b, bp = K.build(3600, 'mound', floor=0.3); BODY.add(b, bp); BODY.add(blob((0, 50, 6), (60, 32, 48), seg=20, name='inner'), flat(GLOW(1)), 150); pj = projector(b)
sore(BODY.add, pj, (54, 60, 34), (0.8, 0.4, 0.5), 8, 5); rot_patch(BODY.add, pj, (-56, 66, 14), (-0.8, 0.6, 0.2), 14, 7); rot_patch(BODY.add, pj, (30, 84, -44), (0.4, 0.7, -0.6), 13, 3); grow_mushrooms(BODY, pj, [((46, 78, 22), (0.6, 1, 0.3), 18, 12), ((56, 66, 8), (0.9, 0.8, 0.1), 12, 9), ((-48, 78, -18), (-0.6, 1, -0.2), 22, 13), ((-60, 64, -4), (-0.9, 0.8, 0), 12, 8), ((8, 100, -52), (0.1, 1, -0.6), 16, 11)]); parts.append(BODY)
def serpent(pv, path, face_, sc, seed):
    """A neck along path and the head at its end, looking along face_."""
    P = Part('Head', list(pv)); D = Vector(face_).normalized(); U = Vector((0, 1, 0)).cross(D).normalized(); W = D.cross(U).normalized(); H = Vector(path[-1]); q = lambda x, y, z: tuple(H + U * x * sc + W * y * sc + D * z * sc)
    K = Clay(1.25); n = len(path); rad = [19 - 8.4 * i / (n - 1) for i in range(n)]; K.limb(path, rad, NK, k=0, n=6); SP, SR = spline(path, 7), spline(rad, 7)
    for i in range(2, len(SP) - 3, 2): K.egg(tuple(SP[i]), (float(SR[i]) * 1.09,) * 3, NK, k=1.6)
    # skull: a long flat wedge, brow ridges, a hinged jaw
    K.limb([q(0, 2, -6), q(0, 4, 8), q(0, 2.6, 24), q(0, 0.6, 38)], [13.4 * sc, 13.2 * sc, 9 * sc, 5.8 * sc], NK, k=5, wide=None); K.limb([q(-6, 9.6, 14), q(-4.4, 6.4, 30)], [4 * sc, 2 * sc], NK, k=2); K.limb([q(6, 9.6, 14), q(4.4, 6.4, 30)], [4 * sc, 2 * sc], NK, k=2)
    K.limb([q(-9, -8, 2), q(-7, -16, 16), q(-3, -21, 32), q(0, -21.6, 37)], [5.4 * sc, 4.4 * sc, 3.6 * sc, 3 * sc], NK, k=3); K.limb([q(9, -8, 2), q(7, -16, 16), q(3, -21, 32), q(0, -21.6, 37)], [5.4 * sc, 4.4 * sc, 3.6 * sc, 3 * sc], NK, k=3)
    K.limb([q(0, -8.6, 6), q(0, -10.4, 22), q(0, -10, 40)], [7.4 * sc, 6.2 * sc, 4.4 * sc], flat(MOUTH), k=1.2, cut=True)
    for s in (-1, 1): K.egg(q(s * 9.4, 6.8, 19), (4.6 * sc,) * 3, flat(BLACK), k=1, cut=True); K.egg(q(s * 3, 4, 41), (1.5 * sc,) * 3, flat(BLACK), k=0.6, cut=True)
    o, p = K.build(1500, 'serpent')
    def pt(m, nn):
        h = (m - H).dot(D); pp = p(m, nn); t = (Vector(H) - m).length; k = n1(m, (0.2, 0.05, 0.2), 7)
        return IK(m, nn) if (m - H).dot(W) > -4 * sc and h < 6 * sc and t < (34 + 34 * k) * sc else pp
    P.add(o, pt); P.eyes = [{'at': [*Vector(q(s * 8.2, 6.8, 19.6))], 'r': 4.6 * sc, 's': s, 'out': [*(U * s * 0.7 + D * 0.7 + W * 0.05)]} for s in (-1, 1)]
    P.add(blob(q(0, -9, 3), (5.4 * sc,) * 3, seg=8, name='throat'), flat(GLOW(1)), 24)
    for s in (-1, 1):
        for z, L in ((36, 12), (29, 5.4), (23, 5), (17, 4)): P.add(skin([q(s * (3.4 + (36 - z) * 0.16), -3.4, z), q(s * (3.8 + (36 - z) * 0.16), -4 - L * 0.5, z + 1.6), q(s * (3.6 + (36 - z) * 0.16), -4 - L, z - 0.6)], [1.7 * sc, 1.2 * sc, 0.12], sub=1, name='t'), flat(C(0xe8dcbc)), 20)
        for z, L in ((33, 9), (26, 4.6), (20, 4)): P.add(skin([q(s * (2.6 + (34 - z) * 0.22), -19.4, z), q(s * (2.8 + (34 - z) * 0.22), -18.4 + L * 0.5, z + 1.2), q(s * (2.7 + (34 - z) * 0.22), -18.4 + L, z)], [1.5 * sc, 1.0 * sc, 0.12], sub=1, name='t'), flat(C(0xdccfa8)), 18)
    P.add(skin([q(0, -15, 12), q(1, -16, 30), q(-1, -17, 44)], [(2.4 * sc, 1.0), (1.9 * sc, 0.8), (1.3 * sc, 0.6)], sub=1, name='tongue'), flat(C(0x8a2a3a)), 30); [P.add(skin([q(-1, -17, 43), q(s * 3 - 1, -18, 50), q(s * 6 - 1, -16, 56)], [1.2 * sc, 0.8 * sc, 0.12], sub=1, name='fork'), flat(C(0x8a2a3a)), 14) for s in (-1, 1)]
    M = Matrix.Translation(Vector(q(0, 11, -4))) @ Vector((0, 1, 0)).rotation_difference((W * 0.86 - D * 0.5).normalized()).to_matrix().to_4x4() @ Matrix.Scale(sc, 4)       # the hood
    bell = lathe([(0, 46), (4, 45), (9, 40), (14, 31), (18, 20), (21, 8), (23.4, -3), (25, -11), (23, -12), (19, -4), (12, 4), (0, 6)], seg=44, name='hood')
    deform(bell, lambda v: Vector((v.x, v.y - max(0, 4 - v.y) * 0.1 * (5 + 5 * math.sin(math.atan2(v.z, v.x) * 5 + seed) + 4 * math.sin(math.atan2(v.z, v.x) * 9 + seed)) if math.hypot(v.x, v.z) > 18 else v.y, v.z))); bell.matrix_world = M; bake_world(bell); MI = M.inverted()
    def hp(m, nn): z = MI @ m; a = math.atan2(z.z, z.x); e = 9 + 5 * math.sin(a * 5 + seed) + 3 * math.sin(a * 11); return IK(m, nn) if z.y < e else mix(CAP(0.7), INK, 0.6) if z.y < e + 4 else mix(CAP(1), C(0x2a120c), 0.35 * max(0, math.sin(a * 14))) if z.y < 36 else mix(CAP(1), FLESH(1), 0.35)
    P.add(bell, hp, 760); pc = projector(bell)
    for i in range(16):
        row = i // 8; a = i * 0.785 + row * 0.39; o_ = (M.to_3x3() @ Vector((math.cos(a), 0.2, math.sin(a)))).normalized(); h = pc.ray_cast(M @ Vector((math.cos(a) * 14, 17 + row * 12, math.sin(a) * 14)) + o_ * 30, -o_, 44); ax = (M.to_3x3() @ Vector((0, -1, 0))).normalized()
        if h[0] is not None: P.add(skin([tuple(h[0] - ax * 4 * sc - o_), tuple(h[0] + o_ * 1.2), tuple(h[0] + o_ * 4.4 * sc + ax * 5 * sc)], [(2.8 * sc, 1.2), (2.4 * sc, 1), 0.2], sub=1, name='scale'), flat(mix(CAP(0.8), FLESH(0.7), 0.4)), 20)
    po = projector(o)
    for i in range(3, len(SP) - 4, 3): c = Vector(map(float, SP[i])); T = Vector(map(float, SP[i + 1] - SP[i - 1])).normalized(); bk = (Vector((0, 0, -1)) - T * Vector((0, 0, -1)).dot(T)); bk = (bk if bk.length > 0.2 else U).normalized(); h = po.ray_cast(c + bk * 50, -bk, 60); L = float(SR[i]) * 1.1; (h[0] is not None) and P.add(skin([tuple(h[0] - bk * 2), tuple(h[0] + bk * L * 0.5), tuple(h[0] + bk * L + Vector((0, L * 0.5, 0)))], [4.4, 2.6, 0.25], sub=1, name='thorn'), flat(ROOT_D), 28)
    parts.append(P)
serpent((0, 110, 10), [(0, 84, 2), (4, 116, 20), (-6, 150, 30), (-4, 186, 18), (0, 212, 22)], (0.05, -0.16, 1), 1.12, 0.3)
serpent((40, 100, 4), [(30, 78, 0), (58, 104, 14), (86, 128, 18), (92, 162, 16), (86, 186, 30)], (0.28, -0.12, 1), 1.0, 1.4)
serpent((-40, 100, 4), [(-30, 78, 0), (-60, 100, 12), (-88, 122, 20), (-96, 154, 22), (-90, 176, 36)], (-0.28, -0.05, 1), 1.0, 2.6)
serpent((0, 100, -36), [(0, 82, -28), (14, 116, -46), (30, 154, -50), (36, 196, -40), (32, 232, -20)], (0.12, -0.3, 1), 0.94, 3.9)
export('B_Hydra', parts, out_path('B_Hydra'), height=230, lean=0.0)
