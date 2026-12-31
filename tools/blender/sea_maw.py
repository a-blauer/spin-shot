# What the Siren hangs from (level 34): an anglerfish as old as the theatre, and under it all this time. The painted cave at the back of the stage is its open mouth. It goes on its fins. The stalk grows out of its brow
# (boss_siren.js bends it anew in every picture), and at the end of it hangs its lamp, which has learnt to sing.
#   bones: Hip and Chest the body, Head, Jaw, EarF and EarB the balls of its eyes, Tail and Rag the tail (its root, its fin), Cape the fin on its back, LegF, LegB the big fins it walks on, ArmF, ArmB the small ones behind
from sea_kit import *
SKIN_ = hexc(0x2f4a66); M = Folk('maw', 268, grain=1.5, seed=97, skin=SKIN_); also(M, 'stalk', 'hold'); M.nodye = True; M.nohem = True
BELLY, DARK_, GLOW_, CLOTH_ = hexc(0x7f98a0), hexc(0x1b2a42), hexc(0x54f0dc), hexc(0x7a2738); M.pale = BELLY; M.dark = DARK_
M.part('Body', (0, 104, -30)); M.part('Head', (0, 124, -34), [[0, 100, 14], [0, 84, 96]]); M.part('Ears', (0, 186, 92)); M.part('Tail', (0, 112, -128), None)
def skin(q, n, t=None):
    q = V(q); y = q[1]; c = mixc(SKIN_, DARK_, 0.75 * sstep(120, 214, y)); c = mixc(c, BELLY, 0.72 * sstep(96, 44, y)); w = math.sin(q[0] * 0.060 + 1) * math.sin(q[1] * 0.066 + 2) + 0.55 * math.sin(q[2] * 0.075 + q[1] * 0.045); return mixc(c, DARK_, 0.55) if w > 0.66 else mixc(c, BELLY, 0.22) if w < -0.82 else c
swing_ = lambda p: 'Rag' if p[2] < -186 else 'Tail'
M.boneof = {'Head': lambda p, t: ('EarF' if p[0] > 0 else 'EarB') if t in ('eye', 'pupil', 'glint') else None, 'Tail': lambda p, t: (lambda k: {'Tail': 1 - k, 'Rag': k})(sstep(-166, -196, p[2]))}
KW = dict(mat=GSKIN, rigid=True, lit=0.3)
# ---- the body: round behind the head, thinner and thinner to the tail
M.strand([(0, 118, 8), (0, 117, -34), (0, 114, -78), (0, 112, -118)], [(98, 92), (94, 88), (72, 70), (44, 46)], 'Body', skin, sec=ngon(20), n=13, up=(0, 1, 0), ends=('round', 'round'), tag='trunk', **KW)
M.strand([(0, 112, -106), (0, 112, -138), (0, 114, -170), (0, 118, -198)], [(45, 47), (31, 35), (19, 25), (11, 18)], 'Tail', skin, sec=ngon(14), n=11, up=(0, 1, 0), ends=('round', 'round'), tag='tail', **KW)
# ---- the head
p = fishhead(M, (0, 126, 30), (104, 88, 96), gape=0.44, under=0.24, eye=(0.50, 0.70, 0.40, 0.140), teeth=17, needle=1.35, eyecol=hexc(0xf4e27c), pup=0.42, lid=0.40, slant=0.55, gills=4, barb=1, ear=None, crest=None, lipc=mixc(SKIN_, hexc(0x5a2f3c), 0.45))
e0 = p(0.50, 0.70, 0.40); M.piv['Ears'] = [0.0, float(e0[1]), float(e0[2])]; M.earp = [float(x) for x in e0]
# the knob the stalk grows out of
kb = p(0, 0.93, 0.34); M.strand([p(0, 0.78, 0.10), p(0, 0.92, 0.22), kb + V(0, 6, 5), kb + V(0, 15, 14)], [(24, 20), (19, 17), (13, 13), (9.5, 9.5)], 'Head', skin, sec=ngon(12), n=9, up=(1, 0, 0), ends=('round', 'round'), tag='skull', **KW)
for i in range(3): q = kb + V(0, 2 + 4.5 * i, 1.5 + 4.6 * i); ring_(M, q, unit(V(0, 0.72, 0.68)), 14.5 - 2.0 * i, (2.6, 2.4), 'Head', sh(DARK_, 1.2), mat=GSKIN, k=16, tag='stalk', sec=ngon(7))
# brows like rocks over its eyes
for s in (-1, 1): M.strand([p(s * 0.22, 0.80, 0.52), p(s * 0.44, 0.93, 0.50), p(s * 0.66, 0.86, 0.30), p(s * 0.76, 0.68, 0.10)], [(9, 8), (15, 12), (14, 12), (7, 6)], 'Head', skin, sec=ngon(9), n=9, up=(0, 1, 0), ends=('round', 'round'), tag='skull', **KW)
# ---- lights along its sides and round its jaw: rows of them, that is how one sees it in the dark
def spot(q, o, r): i0 = len(M.P); M.hull(V(q) + V(o) * r * 0.25, (r, r, r * 0.7), 'Head' if q[2] > 20 else 'Body' if q[2] > -112 else 'Tail', GLOW_, axes=(lambda a: (a, unit(cross(V(o), a)), V(o)))(unit(cross((0.1, 1, 0.05), V(o)))), k=10, jit=0.03, mat=EYE, tag='glowd', bev=0.05, lit=1.0); M.glow.update(range(i0, len(M.P)))
for s in (-1, 1):
    for i in range(12):
        z = lerp(34, -150, i / 11); y = 138 + 9 * math.sin(i * 0.9); hit = M.lay([(s * 200, y, z)], 0.0, frm=(s, 0, 0), far=260); q = hit[0]; spot(q, unit(V(s, 0.12, 0)), 4.6 - 0.16 * i)
    for i in range(7): u = i / 6; q = M.lay([(s * lerp(24, 92, u), 300, lerp(76, 22, u) - 18 * u)], 0.0, frm=(0, 1, 0), far=300)[0]; spot(q, unit(V(s * 0.35 * u, 1, 0.1)), 3.4)
# an old rope round it
NP = [M.lay([(math.sin(a) * 200, 120 + math.cos(a) * 200, -52)], 2.2, frm=(math.sin(a), math.cos(a), 0), far=260)[0] for a in [i / 20 * TAU for i in range(20)]]; M.strand(NP, (3.0, 3.0), 'Body', ROPE_, sec=ngon(7), n=44, close=True, up=(0, 0, 1), mat=ROPE, rigid=True, tag='rope', bev=0)
# ---- fins: on its back like a torn sail, the tail a fan, and behind its cheeks
BK = [(0, 300, z) for z in (2, -22, -48, -74, -98, -118)]; B = M.lay(BK, -2.0, frm=(0, 1, 0), far=300); fin(M, B, [B[i] + V(0, (74, 92, 88, 70, 50, 30)[i], (-34, -40, -46, -48, -46, -40)[i]) for i in range(6)], 'Body', sh(DARK_, 1.3), tip=hexc(0x4f8f9c), sr=3.4, T=3.6, rows=6, sag=(0, -6, -10), scal=0.30, spots=0.12, tag='sail')
fin(M, [(0, 134, -190), (0, 128, -198), (0, 120, -202), (0, 112, -202), (0, 104, -198), (0, 98, -190)], [(0, 206, -232), (0, 176, -262), (0, 140, -276), (0, 98, -274), (0, 62, -256), (0, 36, -224)], 'Tail', sh(DARK_, 1.3), tip=hexc(0x4f8f9c), sr=3.4, T=3.8, rows=6, scal=0.26, spots=0.12, tag='tfin')
for s in (-1, 1): B = [p(s * 0.94, 0.30 - 0.62 * i / 4, -0.50 - 0.10 * math.sin(i / 4 * math.pi)) for i in range(5)]; fin(M, B, [B[i] + unit(V(s, lerp(0.8, -0.5, i / 4), -0.75)) * 58 * (0.8 + 0.3 * math.sin((i + 0.5) / 5 * math.pi)) for i in range(5)], 'Head', sh(DARK_, 1.35), tip=hexc(0x4f8f9c), out=(s * 0.35, 0, 1), sr=2.6, T=3.0, sag=(0, -5, -10), spots=0.12)
# ---- what it goes on: two fins as thick as a gnome, each with a hand of five rays on the floor; two small ones behind
def limb_(s, role, a, e, w, r, size):
    X = lambda q: V(q[0] * s, q[1], q[2]); a, e, w = X(a), X(e), X(w); M.part(role, a, [[float(x) for x in e], [float(x) for x in w]]); M.strand([lerp(a, e, -0.30), a, lerp(a, e, 0.55), e, lerp(e, w, 0.55), w], [r * 1.30, r * 1.22, r * 1.04, r * 0.96, r * 0.80, r * 0.66], role, skin, sec=ngon(13), n=15, up=(0, 0, 1), ends=('round', 'round'), tag='arm', **KW); M.hull(e + V(s * r * 0.35, r * 0.2, 0), (r * 0.66, r * 0.70, r * 0.66), role, skin, k=18, jit=0.04, mat=GSKIN, tag='elbow', bev=0.06)
    B, E = [], []
    for i in range(5): u = i / 4 * 2 - 1; an = u * 0.95 + 0.10 * s * 0; d = unit(V(s * (0.42 + 0.62 * math.sin(an) * 1.0), -0.02, math.cos(an) * 0.95)); d = unit(V(s * (0.30 + 0.20 * (1 - abs(u))) + math.sin(an) * s * 0.75, -0.16, 0.85 * math.cos(an))); b = w + d * r * 0.40 + V(0, -r * 0.22, 0); B.append(b); t = b + d * size * (0.86 + 0.20 * (1 - abs(u))); t[1] = 2.6; E.append(t); M.strand([b - d * r * 0.3, lerp(b, t, 0.5) + V(0, size * 0.13, 0), t], [r * 0.40, r * 0.30, r * 0.13], role, skin, sec=ngon(8), n=8, up=(0, 1, 0), ends=('round', 'round'), tag='toe', **KW)
    fin(M, [b + V(0, 1.0, 0) for b in B], [lerp(B[i], E[i], 0.90) + V(0, 1.4, 0) for i in range(5)], role, sh(SKIN_, 0.92), tip=hexc(0x5f9aa4), out=(0, 1, 0.1), sr=1.0, T=3.0, rows=5, sag=(0, 0, 0), scal=0.18, tag='hand')
for s in (1, -1): limb_(s, 'LegFront' if s > 0 else 'LegBack', (72, 70, 0), (124, 74, -14), (142, 22, 26), 23, 52); limb_(s, 'ArmFront' if s > 0 else 'ArmBack', (50, 62, -92), (84, 58, -112), (92, 14, -92), 14, 32)
# ---- what has grown on it, and what has been lost on it: barnacles, coral, weed, a rope, a strip of the curtain, three lamps of the stage
near_ = lambda P, f: [tuple(q + V(f) * 12) for q in M.lay(P, 0.0, frm=f, far=400)]
barnacles(M, near_([(-52, 300, 10), (-42, 300, -4), (-60, 300, -6), (-34, 300, 14), (50, 300, -30), (60, 300, -20), (44, 300, -42), (30, 300, -56), (-28, 300, -66), (-38, 300, -58)], (0, 1, 0)), 'Body', 7.0, (0, 1, 0)); barnacles(M, near_([(-70, 168, 300), (-62, 156, 300), (-74, 152, 300), (76, 160, 300), (66, 150, 300)], (0, 0, 1)), 'Head', 6.0)
# warts and old scars
for i in range(54):
    x, y, f = M.rr.uniform(-92, 92), M.rr.uniform(118, 205), (0, 0, 1) if i % 3 else (0, 1, 0); L_ = M.lay([(x, y, 320) if i % 3 else (x, 330, M.rr.uniform(-90, 60))], -1.0, frm=f, far=420); r = M.rr.uniform(2.6, 6.4); (L_[0][1] < 250 and L_[0][2] < 200) and M.hull(L_[0], (r, r * 0.9, r), 'Head' if L_[0][2] > 16 else 'Body', skin, k=12, jit=0.06, mat=GSKIN, tag='bump', bev=0)
for x0, y0, x1, y1 in ((-58, 196, -20, 160), (-46, 200, -8, 168), (30, 158, 74, 176)): P_ = M.lay([(lerp(x0, x1, t), lerp(y0, y1, t), 320) for t in (0, 0.33, 0.66, 1)], 0.2, far=420); M.strand(P_, [(0.6, 0.6), (2.2, 1.6), (2.2, 1.6), (0.6, 0.6)], 'Head', hexc(0x8a6f86), sec=ngon(6), n=9, up=(0, 0, 1), mat=PLAIN, ends=('point', 'point'), rigid=True, tag='scar_', bev=0)
def coral(b, d, L, r, k, bone):
    d = unit(V(d)); M.strand([b - d * r, b + d * L * 0.5, b + d * L + V(0, L * 0.12, 0)], [(r, r), (r * 0.80, r * 0.80), (r * 0.52, r * 0.52)], bone, lambda q, n, t: mixc(CORAL, hexc(0xf0a080), 0.55 * sstep(0.4, 1.0, float((V(q) - b) @ d) / L)), sec=ngon(7), n=5, mat=BONE, up=(0, 0, 1), ends=('open', 'round'), rigid=True, tag='coral', bev=0.05, jag=0.05)
    if k: e = b + d * L * 0.55; x = unit(cross(d, V(0.2, 0.2, 1))); [coral(e + d * L * 0.12 * j, d * 0.62 + x * sg * 0.85 + V(0, 0.25, 0), L * (0.62 - 0.10 * j), r * 0.72, k - 1, bone) for j, sg in enumerate((1, -1))]
for x, z, L, k in ((44, -8, 40, 2), (-50, -40, 34, 2), (58, -52, 26, 1)): coral(M.lay([(x, 300, z)], -2, frm=(0, 1, 0), far=300)[0], (x * 0.010, 1, -0.2), L, 5.4, k, 'Body')
weedskirt(M, 100, -36, 90, 84, 44, n=17, cols=(KELPD, KELP, KELPL), a0=0.9, a1=TAU - 0.9)
q0 = M.lay([(-26, 300, -30)], 1.5, frm=(0, 1, 0), far=300)[0]; q1 = M.lay([(-62, 300, -34)], 1.5, frm=(0, 1, 0), far=300)[0]; q2 = M.lay([(-200, 150, -40)], 2.5, frm=(-1, 0, 0), far=300)[0]; q3 = q2 + V(-7, -44, -4); q4 = q3 + V(-3, -34, -6)
M.sheet([[q + V(0, 0, dz) + V(0, 0, 2.5 * math.sin(i * 1.7 + dz * 0.2)) for dz in (-21, -11, 0, 11, 21)] for i, q in enumerate((q0, q1, lerp(q1, q2, 0.5) + V(-12, 12, 0), q2, q3, q4))], (-0.7, 0.7, 0), 2.2, 'Body', lambda q, n, t: mixc(CLOTH_, GOLD_ if False else hexc(0xd8a23c), 0.9 * sstep(q4[1] + 12, q4[1] + 4, float(q[1]))), hard=[1] * 5, mat=CLOTH, rigid=True, tag='curt', bev=0.03, lit=0.3)
print('EYES', e0, 'KNOB', kb + V(0, 15, 14), 'HINGE', p(0, -0.30, -0.12)); M.write('Maw', 268, tris=(15500, 5400, 3000, 1000), vox=1.25, waist=104, reach=60)
