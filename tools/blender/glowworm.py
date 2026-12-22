# Glowworm Lurker (NOTES 152, resculpted 365), Under the Hill: a fat pale cave grub as long as a cart, its back ridged in soft
# overlapping folds with lit pores down each side, stub claws under its belly, fungus fans along its spine. It rears its front
# up: a blunt blind head that splits into a round lamprey maw, tooth ring in tooth ring, and over it on a long jointed stalk a
# glowing lure. It burrows and comes up under you.
# Run: python3 tools/blender/glowworm.py   (writes tools/blender/out/GlowwormLurker.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
reset(); parts = []
P0, P1, P2 = mix(FLESH(0.86), C(0x8a7a66), 0.2), mix(FLESH(0.45), C(0x4e4034), 0.5), FLESH(1.0); GR = bark(P0, P1, P2, f=(0.07, 0.07, 0.07), seed=101); CLAW = flat(C(0x4a3222))
def grub(P, pts, rad, folds, tris, seed=0, belly=True):
    """A fat body of folds: rings swollen along a line, each lapping the next."""
    A = [np.array(p) for p in spline(pts, 6)]; R = spline(rad, 6); K = Clay(1.3); L = [0]
    for a, b in zip(A, A[1:]): L.append(L[-1] + float(np.linalg.norm(b - a)))
    def pt(m, n): p = GR(m, n); return mix(p, P1, 0.5) if n.y < -0.5 else p
    K.limb([tuple(a) for a in A[::3]] + [tuple(A[-1])], [r * 0.93 for r in R[::3]] + [R[-1] * 0.93], pt, k=0, n=3); rings = []
    for i in range(folds):
        d = (i + 0.5) / folds * L[-1]; j = max(k for k in range(len(L)) if L[k] <= d); j = min(j, len(A) - 2); t = (d - L[j]) / (L[j + 1] - L[j]); c = A[j] + (A[j + 1] - A[j]) * t; dr = (A[j + 1] - A[j]) / np.linalg.norm(A[j + 1] - A[j]); r = float(R[j] + (R[j + 1] - R[j]) * t); pitch = math.atan2(-dr[1], dr[2]); K.egg(tuple(c), (r * 1.06, r * 1.03, L[-1] / folds * 0.6), pt, k=2.2, rot=(pitch, 0, 0)); rings.append((Vector(map(float, c)), Vector(map(float, dr)), r))
    o, p = K.build(tris, 'grub', floor=0.6); P.add(o, p); return o, rings
BODY = Part('Body', [0, 26, 0]); b, rings = grub(BODY, [(0, 22, -40), (0, 23, -22), (0, 25, -2), (0, 38, 14), (0, 54, 26)], [20, 24, 25, 23, 20], 7, 1900); pj = projector(b)
for i, (c, d, r) in enumerate(rings):
    for s in (-1, 1):
        o = Vector((s, 0.32, 0)).normalized(); h = pj.ray_cast(c + o * 60, -o, 60)
        if h[0] is not None: BODY.add(decal(pj, h[0], h[1], 4.4, seg=14, rings=1, lift=0.4, wobble=0.12, seed=i), flat(P1)); BODY.add(decal(pj, h[0], h[1], 2.9, seg=12, rings=1, lift=0.75), flat(GLOW(1)))
        if i < 5: q = c + Vector((s * r * 0.66, -r * 0.72, 0)); BODY.add(skin([tuple(q), tuple(q + Vector((s * 7, -1, 2))), tuple(q + Vector((s * 9, -8, 4))), tuple(q + Vector((s * 6, -13, 6)))], [4.2, 3.4, 2.2, 0.3], sub=1, name='leg'), CLAW, 60)
from shelfkit import fan
for i, (c, d, r) in enumerate(rings[:6]): up = Vector((0, 1, 0)); n = (up - d * up.dot(d)).normalized(); fan(BODY, tuple(c + n * r * 0.96 + Vector(((-1) ** i * 5, 0, 0))), 9 + 3 * math.sin(i * 1.3 + 0.6), 3.2, ((-1) ** i * 0.35, 0, 0) + n * 0.7 if False else tuple(Vector(((-1) ** i * 0.7, 0.25, -0.5))), i)
sore(BODY.add, pj, (20, 34, -14), (1, 0.5, 0), 4.4, 5); rot_patch(BODY.add, pj, (-18, 34, -26), (-0.8, 0.6, 0), 7, 7); parts.append(BODY)
TAIL = Part('Tail', [0, 26, -36]); t, _ = grub(TAIL, [(0, 22, -34), (0, 21, -52), (0, 16, -72), (0, 11, -92), (0, 8, -108)], [20, 19.5, 16, 10, 3], 6, 900); parts.append(TAIL)
HEAD = Part('Head', [0, 62, 30]); D = Vector((0, 0.42, 0.9)).normalized(); C0 = Vector((0, 64, 33)); U = Vector((1, 0, 0)); W = D.cross(U).normalized(); W = W if W.y > 0 else -W; pos = lambda a, r, z: C0 + (U * math.cos(a) + W * math.sin(a)) * r + D * z
def gum(m, n): d = (m - C0).dot(D); return mix(C(0x8a4640), C(0x2a0c0c), max(0, min(1, (17 - d) / 15)))
K = Clay(1.0); K.limb([tuple(C0 - D * 12), tuple(C0 + D * 2), tuple(C0 + D * 14)], [20, 21.5, 19.5], GR, k=0)
for i in range(3): c = C0 + D * (i * 8 - 5); K.egg(tuple(c), (22.6 - i, 22 - i, 5), GR, k=2, rot=(-math.atan2(D.y, D.z), 0, 0))
for i in range(12): a = i * 0.5236; K.egg(tuple(pos(a, 17.5, 16.5)), (5.4, 5.4, 5.4), GR, k=2.4)                                      # the puckered lip
K.limb([tuple(C0 - D * 6), tuple(C0 + D * 8), tuple(C0 + D * 20)], [8, 12.5, 16.5], gum, k=1.4, cut=True); o, p = K.build(1900); HEAD.add(o, p); ph = projector(o)
HEAD.add(blob(tuple(C0 - D * 7), (7, 7, 4), rot=(-0.44, 0, 0), seg=12, name='gullet'), flat(GLOW(0.8)), 40)
for ring, (n, r, z, L) in enumerate(((14, 15.6, 17, 9), (11, 12.6, 10, 7), (8, 10, 3, 5))):
    for i in range(n): a = 2 * math.pi * (i + ring * 0.5) / n; q = pos(a, r + 1.2, z - 1); inn = -(U * math.cos(a) + W * math.sin(a)); HEAD.add(skin([tuple(q), tuple(q + inn * L * 0.35 + D * L * 0.45), tuple(q + inn * L * 0.9 + D * L * 0.35)], [L * 0.19, L * 0.13, 0.1], sub=1, name='t'), flat(C(0xe2d6b8)), 24)
ST = bark(mix(P0, C(0x7a6450), 0.5), P1, P0, seed=7); k = Clay(0.8); T = pos(math.pi / 2, 18, -2); pts = [tuple(T - Vector((0, 4, 0))), tuple(T + Vector((0, 16, -6))), tuple(T + Vector((2, 34, 4))), tuple(T + Vector((3, 41, 24))), tuple(T + Vector((2, 34, 40)))]; k.limb(pts, [5.4, 3.6, 2.9, 2.4, 2.0], ST, k=0)
for q in pts[1:4]: k.egg(q, (4.6, 4.2, 4.6), ST, k=1.6)
o, p = k.build(420); HEAD.add(o, p); L0 = Vector(pts[-1]) - Vector((0, 8, 0)); HEAD.add(lathe([(0, 9), (3.4, 8), (6.8, 3), (7.6, -2), (5.4, -7.4), (0, -9.4)], c=tuple(L0), seg=14, name='lure'), flat(GLOW(1)))
for i in range(5): a = i * 1.2566; HEAD.add(skin([tuple(L0 + Vector((math.cos(a) * 1.5, 10, math.sin(a) * 1.5))), tuple(L0 + Vector((math.cos(a) * 8, 5, math.sin(a) * 8))), tuple(L0 + Vector((math.cos(a) * 9.4, -5, math.sin(a) * 9.4))), tuple(L0 + Vector((math.cos(a) * 6.4, -13, math.sin(a) * 6.4)))], [1.8, 1.5, 1.2, 0.25], sub=1, name='sepal'), ST, 34)
parts.append(HEAD); export('GlowwormLurker', parts, out_path('GlowwormLurker'), height=120, beast=True, lean=0.0)
