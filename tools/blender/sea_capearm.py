# One of Captain Eightfinger's arms (level 32): straight up as it is carved, 330 long, suckers in two rows on the side toward +z. src/captain.js bends it: 23 joints, closer together toward the tip (JS there and here).
from sea_kit import *
L, NJ = 330.0, 23; JS = [L * (1 - (1 - i / (NJ - 1)) ** 1.6) for i in range(NJ)]; rad = lambda y: 1.6 + 16.9 * max(0.0, 1 - y / L) ** 0.86
SKIN_ = hexc(0x9c3448); M = Folk('caparm', 330, grain=1.25, seed=91, skin=SKIN_); M.nodye = True; DARK, PALE = hexc(0x561a34), hexc(0xd89c8c)
def joint(p, t=None):
    y = min(L - 1e-3, max(0.0, float(p[1]))); i = max(0, min(NJ - 2, int(np.searchsorted(JS, y, 'right') - 1))); f = (y - JS[i]) / (JS[i + 1] - JS[i]); return {fw.BONES[i]: 1 - f, fw.BONES[i + 1]: f}
M.part('Body', (0, 0, 0)); M.boneof = {'Body': joint}
RR = np.random.RandomState(3); BL = [(RR.uniform(0, L), RR.uniform(-2.5, 2.5) + math.pi, RR.uniform(0.35, 0.8)) for _ in range(64)]
def skin(q, n, t=None):
    q = V(q); y = q[1]; r = rad(y); a = math.atan2(q[0], q[2]); up = sstep(0.35, -0.55, math.cos(a)); c = mixc(mixc(SKIN_, PALE, 0.80), mixc(SKIN_, DARK, 0.34), up); c = mixc(c, DARK, 0.25 * up * sstep(0.2, 1.0, y / L)); w = 0.0
    for by, ba, br in BL:
        da = math.atan2(math.sin(a - ba), math.cos(a - ba)); d = math.hypot((y - by) / (r * br * 1.25), da / br)
        if d < 1.25: w = max(w, sstep(1.25, 0.95, d) * (0.35 + 0.65 * sstep(0.25, 0.75, d)))
    return mixc(c, sh(DARK, 0.80), 0.46 * w * up)
Y = [0, 14, 40, 75, 110, 145, 178, 208, 236, 260, 281, 299, 313, 323, 330]
M.strand([(0, y, 0) for y in Y], [(rad(y), rad(y) * 0.94) for y in Y], 'Body', skin, sec=ngon(16), n=34, up=(1, 0, 0), mat=GSKIN, ends=('round', 'round'), rigid=True, tag='skull', lit=0.3)
# the suckers: cups with a rim, big ones first
y, k = 34.0, 0
while y < L - 9:
    r = rad(y); s = 1 if k % 2 else -1; a = 0.50 * s; o = V(math.sin(a), 0, math.cos(a)); q = V(0, y, 0) + o * r * 0.95; rs = max(1.15, r * 0.46)
    turned(M, [(0, rs * 0.10), (rs * 0.40, rs * 0.12), (rs * 0.68, rs * 0.52), (rs * 0.92, rs * 0.50), (rs * 1.04, rs * 0.06), (rs * 0.95, -rs * 0.7)], q, 'Body', lambda p, n, t, q=q, o=o, rs=rs: mixc(hexc(0xf6d2b4), hexc(0xa8483a), sstep(0.55, 0.15, float(np.linalg.norm((V(p) - q) - o * float((V(p) - q) @ o))) / rs)), axis=o, k=10, tag='sucker', ahead=(0, 1, 0)); y += r * 0.50 + 0.6; k += 1
print('suckers', k)
M.write('CapArm', 330, tris=(4400, 1500, 520, 220), vox=0.95, waist=0, ground=None, reach=30)
