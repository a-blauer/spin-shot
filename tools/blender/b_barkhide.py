# Old Barkhide (boss, front; NOTES 370): a boar as old as the wood, tall as a cart at the shoulder, gone over to the Blight.
# A mountain of shoulder and neck falling away to lean quarters; coarse hide in folds, a crest of bristles from brow to
# rump. Over its back lie four great shelves of bracket, each a thick ringed saddle with a pale bitten lip, lapped front
# over back, a blunt root-spike standing on each: its armour, and they break off one at a time. The head hangs low: a long
# wedge under a mask of bark split round the lit eyes, a wet disc of a snout, tusks like scythes with smaller ones behind.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from shelfkit import fan
reset(); parts = []; rg = random.Random(41)
F0, F1, F2 = C(0x5c4634), C(0x32241a), C(0x7e634a); HD = bark(F0, F1, F2, f=(0.05, 0.05, 0.03), seed=381); LG = bark(F0, F1, F2, f=(0.09, 0.03, 0.09), seed=382, foot=(2, 30, C(0x221812))); BK = bark(ROOT, ROOT_D, ROOT_L, f=(0.1, 0.05, 0.05), seed=383); HOOF = flat(C(0x1c1613)); BN = lambda m, n: mix(C(0xe8dcc0), C(0x8a7450), max(0, min(1, 0.45 - n.y * 0.5 + 0.5 * (n1(m, 0.1, 3) - 0.5)))); SH = [flat(C(0x2a1e16)), flat(C(0x43301f)), flat(C(0x1c1410))]; MOSS = [flat(C(0x55702c)), flat(C(0x3f5824)), flat(C(0x7a9440))]
def tuft(P, c, d, L, r, i, cols=SH): d = Vector(d).normalized(); c = Vector(c); P.add(skin([tuple(c - d * 2), tuple(c + d * L * 0.5 + Vector((0, 0.8, 0))), tuple(c + d * L - Vector((0, L * 0.12, 0)))], [(r, r * 0.6), (r * 0.7, r * 0.42), 0.2], sub=1, name='fur'), cols[i % 3], 24)
BODY = Part('Body', [0, 84, 0]); K = Clay(1.7)
K.limb([(0, 96, -96), (0, 98, -66), (0, 98, -28), (0, 104, 12), (0, 112, 46), (0, 108, 76), (0, 100, 98)], [28, 36, 41, 47, 50, 43, 33], HD, k=0, wide=(0.9, 1.04, 1)); K.egg((0, 76, -14), (38, 34, 74), HD, k=14); K.egg((0, 134, 36), (30, 24, 46), HD, k=16)
for s in (-1, 1):
    K.egg((s * 25, 88, -72), (22, 38, 32), HD, k=12); K.egg((s * 31, 96, 48), (24, 42, 32), HD, k=12)
    for i in range(4): z = 10 - i * 14; K.limb([(s * 38, 112 - i * 2, z + 2), (s * 43, 92, z), (s * 34, 70, z + 5)], [3, 4.4, 3], HD, k=4)       # the hide in folds over the ribs
    for i in range(3): K.limb([(s * 16, 130 - i * 5, 84 + i * 7), (s * 33, 108 - i * 4, 88 + i * 6), (s * 24, 78 - i * 2, 88 + i * 5)], [4, 6, 4], HD, k=5)
b, bp = K.build(3600, 'body'); BODY.add(b, bp); pj = projector(b)
for i in range(40): t = i / 39; z = 96 - 200 * t; x = rg.uniform(-5, 5); h = pj.ray_cast(Vector((x, 240, z)), Vector((0, -1, 0)), 200); (h[0] is not None) and tuft(BODY, h[0], (x * 0.06, 0.72, -0.62), 30 - 12 * abs(t - 0.25), rg.uniform(3.6, 5.4), i)
for i in range(34): a = rg.choice((-1, 1)) * rg.uniform(1.25, 2.3); z = rg.uniform(-100, 90); o = Vector((math.sin(a), math.cos(a), 0)); h = pj.ray_cast(Vector((0, 98, z)) + o * 120, -o, 120); (h[0] is not None) and tuft(BODY, h[0], h[1] * 0.4 + Vector((0, -0.6, -0.5)), rg.uniform(14, 24), rg.uniform(3.4, 5), i)
sore(BODY.add, pj, (-40, 92, -34), (-1, 0.1, 0), 7, 5); rot_patch(BODY.add, pj, (42, 90, -10), (1, 0, 0), 13, 7); sore(BODY.add, pj, (44, 104, 40), (1, 0.2, 0), 5, 4); parts.append(BODY)
# ---- the shelves: saddles of bracket, each its own part, so that it can be broken off
for i, (z0, y0, rx, ry, dz) in enumerate(((50, 100, 63, 64, 34), (10, 96, 58, 60, 32), (-30, 92, 52, 56, 31), (-70, 88, 47, 51, 32))):
    P = Part('Plate%d' % i, [0, y0 + ry, z0]); K = Clay(1.6)
    def ring(m, n, z0=z0, y0=y0, dz=dz, ry=ry, rx=rx):
        t = (m.z - z0 + dz) / (2 * dz); a = math.atan2(abs(m.x) / rx, max(0.01, (m.y - y0) / ry)); e = min(1 - 0, max(0, (1.32 - a)) * 1.4, (t + 0.06) * 2.6); q = e * 5.5 + 0.35 * (n1(m, 0.05, 5) - 0.5); f = q - math.floor(q)
        inside = n.y * (m.y - y0) + n.x * m.x < 0
        w = max(0, min(1, (0.24 - e) / 0.16)); top = mix(mix(C(0x8e3a22), C(0x5a2616), min(1, e * 0.9)), C(0x2c140c), 0.5 * max(0, 1 - abs(f - 0.5) * 3.4)); return mix(FLESH(0.7), C(0x4a3424), 0.5) if inside else mix(top, mix(CAP(0.4), FLESH(1), 0.72), w)
    # one shelf: a saddle, low at its front edge and flaring up and out at the back, where it laps over the next
    def saddle(Q, z0=z0, y0=y0, rx=rx, ry=ry, dz=dz, i=i, off=0.0):
        t = (Q[:, 2] - z0) / dz; g = 0.93 - 0.1 * t + 0.05 * np.maximum(0, -t) ** 2; an = np.arctan2(Q[:, 0], Q[:, 1] - y0); sc = 1 + 0.035 * np.sin(an * 7 + i) * np.clip(-t, 0, 1); r = np.sqrt((Q[:, 0] / rx) ** 2 + ((Q[:, 1] - y0) / ry) ** 2)
        shell = np.abs(r - g * sc) * min(rx, ry) - 5.2; end = np.abs(Q[:, 2] - z0 + 3 * np.cos(an * 5 + i)) - dz * 1.12; low = np.abs(an) * rx * 0.98 - rx * (1.3 + 0.07 * np.sin(Q[:, 2] * 0.13 + i * 2)); return np.maximum(np.maximum(shell, end), low)
    K.field(saddle, (-rx * 1.25, y0 - 34, z0 - dz * 1.4), (rx * 1.25, y0 + ry * 1.3, z0 + dz * 1.4), ring, k=0)
    for q in range(2):
        zz = z0 + dz * (0.35 - q * 0.75); gg = 0.93 - 0.1 * (0.35 - q * 0.75) + 0.075; K.limb([(rx * gg * math.sin(a), y0 + ry * gg * math.cos(a), zz - 5 * abs(a)) for a in (-1.15, -0.75, -0.35, 0, 0.35, 0.75, 1.15)], [1.6, 3.4, 4, 4.4, 4, 3.4, 1.6], ring, k=3)
    sx = (-6, 5, -3, 4)[i]; K.limb([(sx, y0 + ry - 3, z0 + 2), (sx * 1.6, y0 + ry + 14, z0 - 2), (sx * 2.6, y0 + ry + 34 - i * 4, z0 - 14)], [13, 8, 1.2], BK, k=5); K.limb([(sx * 1.4, y0 + ry + 10, z0), (sx - 14, y0 + ry + 18, z0 + 6), (sx - 22, y0 + ry + 27 - i * 2, z0 + 4)], [5, 3.4, 0.6], BK, k=2.5)
    o, p = K.build(1300, 'plate'); P.add(o, p); pp = projector(o)
    for q in range(12): a = rg.uniform(-0.75, 0.75); h = pp.ray_cast(Vector((math.sin(a) * 110, y0 + math.cos(a) * 110, z0 + rg.uniform(-dz * 0.7, dz * 0.7))), Vector((-math.sin(a), -math.cos(a), 0)), 120); (h[0] is not None) and P.add(skin([tuple(h[0] - h[1] * 2), tuple(h[0] + h[1] * 5), tuple(h[0] + h[1] * 7 + Vector((rg.uniform(-5, 5), -4, rg.uniform(-5, 5))))], [(6.4, 4), (4.6, 2.8), 0.4], sub=1, name='moss'), MOSS[q % 3], 22)
    grow_mushrooms(P, pp, [((s * rx * f, y0 + ry * 0.7, z0 + dz * g), (s * 0.7, 0.8, 0.1), 13 - i, 8.4 - i * 0.5) for s, f, g in (((1, 0.62, 0.2), (-1, 0.7, -0.3), (1, 0.5, -0.4)) if i % 2 else ((-1, 0.6, 0.2), (1, 0.72, -0.1)))], glow_spots=True)
    parts.append(P)
def limb(role, s, pts, rad, joint, pv):
    K = Clay(1.15); K.limb([(p[0] * s, p[1], p[2]) for p in pts], rad, LG, k=0); fx, fz = pts[-1][0], pts[-1][2]
    for q in (-1, 1): K.limb([(s * fx + q * 4.4, 13, fz + 1), (s * fx + q * 5.4, 7, fz + 6), (s * fx + q * 4.6, 2.6, fz + 12)], [6.4, 6.6, 4.4], HOOF, k=1.4); K.limb([(s * fx + q * 7, 14, fz - 7), (s * fx + q * 8, 8, fz - 11)], [3, 1.6], HOOF, k=1)
    o, p = K.build(820, floor=0.4); P = Part(role, [s * pv[0], pv[1], pv[2]]); P.add(o, p); P.joint = joint; pl = projector(o); top = Vector((s * pts[1][0], pts[1][1], pts[1][2]))
    for i in range(9): a = rg.uniform(0, 6.28); d = Vector((math.cos(a), 0, math.sin(a))); h = pl.ray_cast(top + Vector((0, -i * 4, 0)) + d * 50, -d, 50); (h[0] is not None) and tuft(P, h[0], h[1] * 0.5 + Vector((0, -0.75, -0.3)), 16 - i, 4, i)
    parts.append(P)
for s in (-1, 1): limb('LegFront' if s > 0 else 'LegBack', s, [(25, 92, -72), (31, 66, -62), (32, 46, -66), (32, 32, -78), (32, 16, -74), (32, 8, -72)], [24, 19, 11.5, 9, 8, 8.4], [[0, 48, -66], [0, 24, -78]], (28, 80, -70))
for s in (-1, 1): limb('ArmFront' if s > 0 else 'ArmBack', s, [(30, 94, 50), (35, 68, 50), (36, 46, 50), (36, 30, 53), (36, 14, 54), (36, 8, 55)], [26, 20, 12.5, 10, 9, 9.4], [[0, 46, 50], [0, 20, 54]], (32, 84, 50))
TAIL = Part('Tail', [0, 104, -112]); K = Clay(1.0); K.limb([(0, 106, -112), (2, 110, -124), (6, 100, -134), (2, 86, -136), (-2, 76, -132)], [7, 5, 3.6, 2.8, 2.2], HD, k=0); o, p = K.build(220); TAIL.add(o, p); [tuft(TAIL, (-2, 77, -132), (math.sin(i * 1.3) * 0.4, -1, math.cos(i * 1.3) * 0.4), 22, 3.4, i) for i in range(6)]; parts.append(TAIL)
HEAD = Part('Head', [0, 104, 92]); K = Clay(1.25)
K.limb([(0, 106, 82), (0, 108, 108), (0, 102, 130)], [36, 34, 28], HD, k=0, wide=(0.92, 1.05, 1)); K.limb([(0, 100, 126), (0, 92, 152), (0, 83, 176), (0, 78, 194)], [27, 20.5, 16.5, 16], HD, k=7, wide=(0.96, 0.95, 1)); K.egg((0, 77, 198), (17.5, 15.5, 6.4), bark(C(0x9a5a50), C(0x5a2c2a), C(0xb8786a), f=0.12, seed=5), k=3)
for s in (-1, 1):
    K.egg((s * 7, 77, 205), (4, 5, 6), flat(C(0x1c0c0c)), k=1.4, cut=True); K.limb([(s * 26, 90, 112), (s * 23, 78, 138), (s * 14, 66, 164)], [12, 10, 8], HD, k=6); K.limb([(s * 14, 66, 164), (s * 8, 62, 180), (0, 61, 186)], [8, 6.6, 6], HD, k=3)
    # the mask: slabs of bark over brow and cheek, the eye sunk between them
    K.limb([(s * 4, 142, 104), (s * 15, 134, 128), (s * 26, 118, 142)], [9, 9.4, 6], BK, k=2); K.limb([(s * 3, 126, 138), (s * 6, 112, 158), (s * 6, 100, 176)], [6.4, 6, 3.6], BK, k=2); K.limb([(s * 33, 118, 116), (s * 32, 102, 130), (s * 24, 90, 146)], [7.6, 7.4, 4.6], BK, k=2); K.limb([(s * 25, 120, 140), (s * 31, 126, 146), (s * 38, 136, 144)], [5, 3.4, 0.7], BK, k=2)
    K.egg((s * 23.5, 111, 141), (8.4, 7, 9), flat(BLACK), k=1.6, cut=True); K.limb([(s * 25, 134, 96), (s * 37, 150, 88), (s * 45, 156, 76)], [9, 7, 0.9], HD, k=3, wide=(0.7, 1.25, 1))
K.limb([(0, 73, 150), (0, 70, 178), (0, 69, 204)], [9, 9.4, 10], flat(MOUTH), k=1.6, cut=True); o, p = K.build(2900, 'head'); HEAD.add(o, p); ph = projector(o)
HEAD.eyes = [{'at': [s * 22, 111, 140], 'r': 6.2, 's': s, 'out': [s * 0.72, 0.04, 0.7]} for s in (-1, 1)]
for s in (-1, 1):
    HEAD.add(skin([(s * 13, 68, 168), (s * 25, 66, 180), (s * 36, 76, 190), (s * 40, 96, 188), (s * 34, 116, 174)], [6.4, 6.6, 5.6, 3.8, 0.4], sub=2, name='tusk'), BN, 170); HEAD.add(skin([(s * 13, 80, 160), (s * 22, 80, 168), (s * 28, 90, 172), (s * 27, 102, 166)], [4.4, 4.2, 3, 0.3], sub=2, name='tusk2'), BN, 90)
    for i in range(6): z = 160 + i * 5; HEAD.add(skin([(s * (10 - i * 0.8), 75, z), (s * (10 - i * 0.8), 71, z + 0.6), (s * (9.6 - i * 0.8), 67 + i % 2 * 2, z)], [2.2, 1.7, 0.4], sub=1, name='t'), BN, 16)
HEAD.add(blob((0, 71, 152), (7, 5, 6), seg=10, name='throat'), flat(GLOW(1)), 34)
for i in range(30): a = rg.uniform(-2.6, 2.6); z = rg.uniform(84, 118); o_ = Vector((math.sin(a), math.cos(a), 0)); h = ph.ray_cast(Vector((0, 104, z)) + o_ * 90, -o_, 90); (h[0] is not None) and tuft(HEAD, h[0], h[1] * 0.5 + Vector((0, 0.35 if abs(a) < 0.8 else -0.35, -0.8)), rg.uniform(16, 27), rg.uniform(3.6, 5), i)
for i in range(9): x = rg.uniform(-14, 14); z = rg.uniform(140, 176); h = ph.ray_cast(Vector((x, 20, z)), Vector((0, 1, 0)), 90); (h[0] is not None) and tuft(HEAD, h[0], (x * 0.02, -1, -0.35), rg.uniform(9, 16), 2.8, i)
fan(HEAD, (27, 126, 118), 15, 5, (1, 0.15, 0.2), 2, tris=100); fan(HEAD, (-29, 104, 112), 12, 4, (-1, 0.1, 0.2), 4, tris=90); rot_patch(HEAD.add, ph, (-16, 92, 158), (-1, 0.4, 0.2), 8, 5); parts.append(HEAD); export('B_Barkhide', parts, out_path('B_Barkhide'), height=172, beast=True)
