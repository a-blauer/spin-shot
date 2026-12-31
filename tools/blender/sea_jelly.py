# The Jelly: a lamp with a face that floats over the others. Its bell breathes; four curled arms and a dozen stingers hang from it. It means harm: look at its eyes.
from sea_kit import *
M = Folk('jelly', 132, grain=1.0, seed=47); also(M, 'lash', 'sting'); M.spread = {'Arm': 0.0, 'Leg': 0.0}
M.dye = {'skin': [0xc85aa8, 0xa060c8, 0xe07a8a], 'cloth': [0xf0a84a, 0xe0607a, 0x8a4ac0]}
M.part('Body', (0, 88, 0)); M.part('Head', (0, 100, 0), [[0, 104, 8], [0, 90, 8]]); M.part('Ears', (0, 96, 0))
def skin(q, n, t):
    a = math.atan2(q[0], q[2]); y = (q[1] - 76) / 52; c = mixc(M.st(0), M.pale, 0.55 * sstep(0.55, 0.0, y)); return mixc(c, sh(M.pale, 1.15), 0.55) if abs(math.sin(a * 4)) > 0.93 and y < 0.86 else sh(c, 0.84) if math.sin(a * 8 + 1) > 0.6 and 0.42 < y < 0.70 else c
M.trunk([(76, 0, 37, 37, 0), (80, 0, 41, 41, 0), (88, 0, 42.5, 42.5, 0), (98, 0, 40, 40, 0), (108, 0, 34.5, 34.5, 0), (117, 0, 26, 26, 0), (123, 0, 17, 17, 0), (126.4, 0, 9, 9, 0), (127.4, 0, 3, 3, 0)], k=24, paint=skin, fold=0.03, lit=0.5)
# under the bell: a dark hollow, and the light in it
M.hull((0, 78, 0), (35, 5, 35), 'Body', sh(MAW, 0.9), k=26, jit=0.02, mat=PLAIN, tag='maw', bev=0.02, lit=0.5); i0 = len(M.P); M.hull((0, 74, 0), (15, 7, 15), 'Body', hexc(0xffe08a), k=20, jit=0.05, mat=EYE, tag='lamp', bev=0.05, lit=1.0); M.glow.update(range(i0, len(M.P)))
# its rim: sixteen lappets
for i in range(16): a = (i + 0.5) / 16 * TAU; o = V(math.sin(a), 0, math.cos(a)); x = V(o[2], 0, -o[0]); b = V(0, 80, 0) + o * 40; w = 7.6; M.sheet([[b - x * w * k + o * f + V(0, y, 0), b + o * (f + 1.2) + V(0, y - 0.5, 0), b + x * w * k + o * f + V(0, y, 0)] for y, f, k in ((2.5, 0.5, 1.0), (-5, 2.8, 1.02), (-11, 2.2, 0.72), (-14.5, 0.2, 0.16))], tuple(o), 1.8, 'Body', lambda q, n, t: mixc(CL0, sh(CL0, 1.3), sstep(80, 66, float(q[1]))), hard=[1, 1, 1], mat=CLOTH, rigid=True, tag='lap', bev=0.05, lit=0.4)
# ---- the face, on the front of the bell
p = lambda x, y, z: V(x * 42, 98 + y * 30, z * 42); M.hp = p; M.hr = 22; S = M.outside(0)
def on(x, y): h = S.ray(V(x, y, 90), (0, 0, -1)); return h[0], unit(h[1])
for s in (-1, 1):
    c, n = on(s * 15.5, 97); fisheye(M, c - n * 1.5, 7.2, (n[0], 0.0, n[2]), 'Head', M.st(0), yc=hexc(0xffe27a), pup=0.34, lid=0.60, slant=0.62, s=s)
M.eyes = []; M.earr = (30, 10); M.jnt['Ears'] = [[30, 100, 0], [40, 100, 0]]
# ---- what hangs from it, in four bundles that trail after it one joint at a time: a curled arm and three stingers each
for role, x0, z0, sd in (('ArmFront', 13, 11, 1), ('ArmBack', -13, 11, 2), ('LegFront', 12, -13, 3), ('LegBack', -12, -13, 4)):
    M.part(role, (x0, 78, z0), [[x0 * 1.05, 52, z0 * 1.05], [x0 * 1.1, 27, z0 * 1.1]]); o = unit(V(x0, 0, z0)); sx = V(o[2], 0, -o[0]); P_ = [V(x0, 79 - 9.2 * i, z0) + o * 2.2 * math.sin(i * 0.9 + sd) + sx * 2.4 * math.cos(i * 0.8 + sd * 2) for i in range(9)]
    M.strand(P_, [(5.4 * (1 - i / 9.4), 4.6 * (1 - i / 9.4)) for i in range(9)], role, lambda q, n, t: mixc(M.pale, M.st(0), 0.35), sec=ngon(6), n=17, mat=GSKIN, up=tuple(o), ends=('open', 'point'), tag='lash', bev=0.04, rigid=True, lit=0.4)
    for sg in (-1, 1): M.sheet([[P_[i] + (sx * math.cos(i * 1.1) + o * math.sin(i * 1.1)) * sg * w * (1 - i / 9.0) for i in range(9)] for w in (2.0, 8.6 + 1.5 * sg)], tuple(o), 0.9, role, lambda q, n, t: mixc(CL0, sh(CL0, 1.35), 0.5), hard=[1] * 9, mat=CLOTH, rigid=True, tag='frill', bev=0.02, lit=0.45)
    for k in range(3):
        a = math.atan2(x0, z0) + (k - 1) * 0.42; b = V(math.sin(a) * 33, 78, math.cos(a) * 33); L = (68, 80, 62)[k]; M.strand([b + V(0, -L * u, 0) + V(math.sin(u * 7 + k * 2 + sd) * 2.6 * u, 0, math.cos(u * 6 + k + sd) * 2.6 * u) for u in np.linspace(0, 1, 7)], [1.35, 1.25, 1.15, 1.0, 0.85, 0.7, 0.2], role, mixc(sh(M.st(0), 0.9), M.pale, 0.3), sec=ngon(4), n=11, mat=GSKIN, up=(0, 0, 1), ends=('open', 'point'), tag='sting', bev=0, rigid=True, lit=0.4)
M.write('Jelly', 132, floor=0.0, waist=0)
