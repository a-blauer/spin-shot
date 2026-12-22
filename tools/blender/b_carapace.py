# Carapace (boss, shell; resculpted, NOTES 365): a tortoise the forest has built on. A towering shell of great horned scutes,
# each a ringed bracket plate with a blunt spike, seams between them glowing where the shell is alive; a flared, bitten rim
# that drips; moss, caps and a dead stump on its crown. Under it four pillar legs in scales as big as plates, a drag of a
# tail, and out in front on a wrinkled neck a snapping-turtle's head: hooked beak, plated brow, furious small eyes.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from shelfkit import fan
from bkit import _obj
reset(); parts = []; rg = random.Random(27)
S0, S1, S2 = C(0x7a6a4e), C(0x443a2a), C(0x9e8c68); SK = bark(S0, S1, S2, f=(0.07, 0.07, 0.07), seed=351); MOSS = [flat(C(0x55702c)), flat(C(0x3f5824)), flat(C(0x7a9440))]; HORN = lambda m, n: mix(C(0xc8b488), C(0x6a5434), max(0, -n.y))
BODY = Part('Body', [0, 50, 0]); RX, RZ, HY, Y0 = 118, 122, 128, 58
def dome(d): d = Vector(d).normalized(); return Vector((d.x * RX, Y0 + max(-0.1, d.y) * HY, d.z * RZ))
core = lathe([(0, 1)] + [(math.sin(t * math.pi / 2), math.cos(t * math.pi / 2)) for t in (0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1.0)] + [(1.02, -0.06), (0.9, -0.14), (0.5, -0.2), (0, -0.22)], seg=40, name='core'); deform(core, lambda v: Vector((v.x * RX * 0.97, Y0 + v.y * HY * 0.97, v.z * RZ * 0.97)))
BODY.add(core, lambda m, n: (mix(FLESH(0.7), C(0x6a5434), 0.4) if n.y < -0.3 else GLOW(0.8) if n1(m, 0.045, 4) > 0.6 else C(0x24150e)), 900)
def scute(c, r, h, sides, spin, spike):
    """One plate of the shell: a raised, ringed, many-sided shield lying on the dome, a blunt horn at its middle."""
    c = Vector(c).normalized(); O = dome(c); nn = Vector((c.x / RX, c.y / HY, c.z / RZ)).normalized(); u = Vector((0, 1, 0)).cross(nn); u = (u if u.length > 0.15 else Vector((1, 0, 0))).normalized(); w = nn.cross(u); bm = bmesh.new(); rows = []
    for q, (k, lift) in enumerate(((1.0, -3), (0.97, 2.4), (0.8, 4.2), (0.78, 6.2), (0.58, 8.2), (0.56, 10), (0.34, 12))):
        row = []
        for j in range(sides * 3):
            a = 2 * math.pi * j / (sides * 3) + spin; f = (j % 3) / 3; ca = math.cos(math.pi / sides) / math.cos((2 * math.pi / sides) * f - math.pi / sides); p = O + (u * math.cos(a) + w * math.sin(a)) * r * k * ca; d = Vector((p.x / RX, max(0.0, (p.y - Y0)) / HY, p.z / RZ)); s = dome(d) if d.length > 0 else p; row.append(bm.verts.new(s + nn * lift * h))
        rows.append(row)
    for A, B in zip(rows, rows[1:]):
        for j in range(len(A)): bm.faces.new((A[j], A[(j + 1) % len(A)], B[(j + 1) % len(A)], B[j]))
    t = bm.verts.new(O + nn * (14 * h + spike * 0.35)); [bm.faces.new((rows[-1][j], rows[-1][(j + 1) % len(rows[-1])], t)) for j in range(len(rows[-1]))]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); ob = _obj('scute', bm); g = rg.uniform(-0.12, 0.12)
    def paint(m, n):
        d = (m - O); rr = (d - nn * d.dot(nn)).length / r; i = int(rr * 6); p = mix(CAP(1), C(0x2a120c), (0.42 if i % 2 else 0.1) + g); p = mix(p, mix(CAP(0.7), FLESH(1), 0.55), 0.7) if rr > 0.9 else p; return mix(p, C(0x1c0c08), 0.35 * max(0, -n.dot(nn)))
    BODY.add(ob, paint)
    if spike: BODY.add(skin([tuple(O + nn * 8 * h), tuple(O + nn * (11 * h + spike * 0.5)), tuple(O + nn * (11 * h + spike) + Vector((0, spike * 0.2, -spike * 0.12)))], [spike * 0.4, spike * 0.26, spike * 0.05], sub=1, name='horn'), HORN, 44)
def D(el, az): return (math.cos(el) * math.sin(az), math.sin(el), math.cos(el) * math.cos(az))
scute(D(1.57, 0), 33, 1.1, 6, 0.52, 34)
for i in range(6): scute(D(1.02, i * 1.0472 + 0.52), 45, 1.0, 6, 0.0, 32)
for i in range(10): scute(D(0.5, i * 0.6283), 45, 0.95, 5 if i % 2 else 6, 0.2, 27)
for i in range(16): scute(D(0.13, i * 0.3927 + 0.2), 30, 0.85, 5, 0.3, 0)
N = 64; bm = bmesh.new(); rows = []                                                 # the rim, flared and bitten
for k, y, th in ((0.98, 64, 0), (1.12, 55, 1), (1.23, 45, 1), (1.21, 40, 1), (1.06, 47, 0.6), (0.94, 52, 0)): rows.append([bm.verts.new((math.sin(a) * RX * (k - th * bite), y - th * 4 * math.sin(a * 5 + 1), math.cos(a) * RZ * (k - th * bite))) for a, bite in ((2 * math.pi * j / N, 0.035 * (1 + math.sin(j * 1.9)) + 0.1 * max(0, math.sin(2 * math.pi * j / N * 3 + 0.6)) ** 14) for j in range(N))])
for A, B in zip(rows, rows[1:]):
    for j in range(N): bm.faces.new((A[j], A[(j + 1) % N], B[(j + 1) % N], B[j]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); BODY.add(_obj('rim', bm), lambda m, n: mix(CAP(0.75), FLESH(1), 0.5) if math.hypot(m.x / RX, m.z / RZ) > 1.17 else mix(CAP(0.95), C(0x2a120c), 0.3) if n.y > 0 else mix(FLESH(0.7), C(0x4a3424), 0.45))
pj = projector(*[q[0] for q in BODY.pieces])
for i in range(54):
    d = Vector((rg.uniform(-0.7, 0.7), 1, rg.uniform(-0.7, 0.5))).normalized(); h = pj.ray_cast(Vector((0, 60, 0)) + d * 220, -d, 220)
    if h[0] is None or Vector((h[0].x / RX, (h[0].y - Y0) / HY, h[0].z / RZ)).length > 1.15: continue                       # not on the horns
    L = rg.uniform(10, 19); o = (h[1] + d * 0.5).normalized(); BODY.add(skin([tuple(h[0] - o * 3), tuple(h[0] + o * L * 0.45), tuple(h[0] + o * L * 0.75 + Vector((d.x, -0.55, d.z)) * L * 0.5)], [(8.4, 5), (6, 3.6), 0.4], sub=1, name='moss'), MOSS[i % 3], 26)
grow_mushrooms(BODY, pj, [((-30, 200, 20), (-0.3, 1, 0.2), 40, 20), ((-46, 186, 2), (-0.5, 1, 0), 26, 14), ((24, 200, -30), (0.2, 1, -0.3), 34, 17), ((40, 190, -10), (0.45, 1, 0), 22, 12), ((-8, 204, -40), (-0.05, 1, -0.4), 24, 13)], glow_spots=True)
ST = bark(C(0x5e4a38), C(0x34281e), C(0x7e664e), f=(0.1, 0.02, 0.1), seed=5); K = Clay(1.4); K.limb([(12, 180, 14), (13, 206, 14), (17, 228, 12), (12, 244, 10)], [17, 12, 10, 7], ST, k=0); K.limb([(15, 220, 12), (32, 236, 16), (38, 254, 12)], [7, 4.6, 0.8], ST, k=3); K.limb([(12, 240, 10), (2, 258, 6), (-10, 266, 8)], [6, 3.6, 0.6], ST, k=2); K.limb([(12, 186, 14), (34, 180, 26), (46, 166, 34)], [8, 5.4, 1.4], ST, k=4); K.limb([(12, 186, 14), (-6, 182, 34), (-12, 172, 46)], [8, 5, 1.2], ST, k=4); o, p = K.build(620); BODY.add(o, p)
for i in range(11): a = i * 0.571 + 0.2; h = pj.ray_cast(Vector((math.sin(a) * RX * 1.16, -20, math.cos(a) * RZ * 1.16)), Vector((0, 1, 0)), 120); L = 10 + (i * 7) % 15; (h[0] is not None) and BODY.add(skin([tuple(h[0] + Vector((0, 2, 0))), tuple(h[0] - Vector((0, L * 0.6, 0))), tuple(h[0] - Vector((0, L, 0)))], [3.4, 2, 2.6], sub=1, name='drip'), flat(OOZE), 26)
K = Clay(1.6); K.limb([(0, 50, -104), (0, 36, -132), (0, 18, -156), (0, 8, -176)], [22, 15, 9, 1.6], SK, k=0); o, p = K.build(360); BODY.add(o, p); [BODY.add(skin([(0, 62 - i * 11, -114 - i * 12), (0, 72 - i * 12, -120 - i * 12), (0, 78 - i * 13, -128 - i * 12)], [6 - i * 0.8, 3.6 - i * 0.4, 0.3], sub=1, name='spine'), HORN, 26) for i in range(4)]; parts.append(BODY)
for role, s, z in (('LegBack', -1, -58), ('LegFront', 1, -58), ('ArmBack', -1, 62), ('ArmFront', 1, 62)):
    K = Clay(1.6); fz = z + (10 if z > 0 else -2); K.limb([(s * 58, 60, z * 0.86), (s * 78, 42, z), (s * 82, 20, fz), (s * 82, 8, fz)], [32, 27, 22, 23], SK, k=0); o, p = K.build(700, floor=0.4); P = Part(role, [s * 46, 46, -40 if z < 0 else 44]); P.add(o, p); pl = projector(o); d = Vector((s * 0.5, 0, 0.86 if z > 0 else 0.5)).normalized(); a0 = math.atan2(d.z, d.x)
    for q in range(5): a = a0 + (q - 2) * 0.42; c = Vector((s * 82 + math.cos(a) * 20, 7, fz + math.sin(a) * 20)); e = Vector((math.cos(a), 0, math.sin(a))); P.add(skin([tuple(c - e * 4), tuple(c + e * 7 + Vector((0, 1, 0))), tuple(c + e * 17 + Vector((0, -6, 0)))], [6.4, 5, 0.5], sub=1, name='claw'), HORN, 34)
    for i in range(16):                                                   # scales like shields down the front of the leg
        a = a0 + ((i % 4) - 1.5) * 0.52 + (i // 4 % 2) * 0.26; y = 52 - (i // 4) * 11.5; e = Vector((math.cos(a), 0.1, math.sin(a))).normalized(); c = Vector((s * (80 - max(0, y - 30) * 0.4), y, z + (fz - z) * (1 - y / 60))); h = pl.ray_cast(c + e * 60, -e, 66)
        if h[0] is None: continue
        k = lathe([(0, 3), (4, 2.6), (7, 0.8), (7.6, -1.5)], seg=6, name='scale'); k.matrix_world = Matrix.Translation(h[0]) @ Vector((0, 1, 0)).rotation_difference(h[1]).to_matrix().to_4x4(); bake_world(k); P.add(k, lambda m, n: mix(S2, C(0xb8a478), 0.4) if n.y > 0.1 else S0)
    parts.append(P)
HEAD = Part('Head', [0, 62, 118]); K = Clay(1.3)
K.limb([(0, 62, 84), (0, 70, 116), (0, 84, 144), (0, 92, 164)], [27, 22, 19, 19], SK, k=0); [K.limb([(-20 + i, 66 + i * 6, 104 + i * 10), (0, 88 + i * 6, 100 + i * 10), (20 - i, 66 + i * 6, 104 + i * 10)], [2.6, 4, 2.6], SK, k=2) for i in range(5)]
K.limb([(0, 98, 160), (0, 101, 180), (0, 95, 204), (0, 86, 219)], [23, 23, 15, 6], SK, k=5); K.limb([(0, 104, 190), (0, 100, 208), (0, 89, 222), (0, 76, 225)], [10, 9, 6, 1.6], HORN, k=3)
K.limb([(-15, 82, 164), (-13, 70, 186), (0, 66, 210)], [8, 7, 6], SK, k=4); K.limb([(15, 82, 164), (13, 70, 186), (0, 66, 210)], [8, 7, 6], SK, k=4); K.limb([(0, 68, 206), (0, 71, 217), (0, 78, 221)], [5.4, 4, 0.8], HORN, k=2)
K.egg((0, 80, 200), (14, 5.6, 24), flat(C(0x6a2a2c)), k=1.8, cut=True)
for s in (-1, 1): K.limb([(s * 23, 110, 170), (s * 21, 115, 186), (s * 9, 110, 200)], [7, 8, 5], SK, k=3); K.egg((s * 21, 103, 189), (7.6, 6.6, 8.6), flat(BLACK), k=1.6, cut=True); K.egg((s * 4, 101, 215), (1.7, 1.7, 2.4), flat(BLACK), k=0.6, cut=True)
o, p = K.build(2300, 'head'); HEAD.add(o, p); HEAD.eyes = [{'at': [s * 18.6, 103, 188], 'r': 6.4, 's': s, 'out': [s * 0.78, 0.02, 0.62]} for s in (-1, 1)]; ph = projector(o)
for i in range(15): t = i / 14 * 2 - 1; a = t * 1.25; h = ph.ray_cast(Vector((math.sin(a) * 18, 170, 170 + 10 * math.cos(a * 2))), Vector((0, -1, 0)), 100); r = 5 + (i % 3) * 1.4; (h[0] is not None) and HEAD.add(skin([tuple(h[0] - h[1] * 2), tuple(h[0] + h[1] * r * 0.6), tuple(h[0] + h[1] * r * 1.5 + Vector((0, 0, -r * 0.9)))], [r * 0.8, r * 0.55, 0.3], sub=1, name='crest'), HORN, 26)
rot_patch(HEAD.add, ph, (18, 92, 158), (0.9, 0.2, 0), 7, 5); parts.append(HEAD); export('B_Carapace', parts, out_path('B_Carapace'), height=170, beast=True)
