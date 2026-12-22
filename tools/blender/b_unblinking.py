# The Unblinking (boss, vortex; resculpted, NOTES 365): a floating pod that is one great eye. A heavy ribbed shell of cap
# split across the front by two armoured lids that never close, lashed with thorns; in the wet red socket one vast eye:
# veined white, a ringed iris of the strain's light, a slit pupil. Smaller eyes have opened along the seams. Below hang
# long barbed nerve-roots.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crack import *
from bkit import _obj
reset(); parts = []; rg = random.Random(13)
SH = bark(CAP(0.96), mix(CAP(0.45), C(0x1c0c0c), 0.55), mix(CAP(1), FLESH(0.7), 0.25), f=(0.035, 0.05, 0.035), seed=281); LID = bark(mix(CAP(0.7), C(0x2a1210), 0.4), mix(CAP(0.3), C(0x140808), 0.7), mix(CAP(0.9), FLESH(0.6), 0.25), f=(0.09, 0.05, 0.09), seed=282); NV = bark(mix(FLESH(0.7), C(0x7a3a34), 0.45), mix(FLESH(0.3), C(0x3a1614), 0.7), mix(FLESH(0.9), C(0xa8584c), 0.25), seed=283)
TAIL = Part('Tail', [0, 70, 0]); K = Clay(1.15)
for i in range(11):
    a = i * 0.5712; r = 26 if i % 2 else 40; L = 62 + (i * 17) % 40; w = 9 * math.sin(i * 2.1); c, s = math.cos(a), math.sin(a); K.limb([(c * r, 78, s * r), (c * (r + 5), 78 - L * 0.34, s * (r + 5)), (c * (r + 2) + w, 78 - L * 0.68, s * (r + 2) - w), (c * (r + 9) + w * 0.6, 78 - L, s * (r + 9) - w * 0.6), (c * (r + 17) + w, 78 - L * 1.06, s * (r + 17))], [7.4, 5.4, 4, 2.6, 0.5], NV, k=2)
K.egg((0, 82, 0), (46, 14, 44), NV, k=6); o, p = K.build(2200, 'nerves'); TAIL.add(o, p); pt = projector(o)
for i in range(22): a = i * 0.5712 + 0.0; r = 32 if i % 2 else 45; y = 60 - (i * 7) % 44; d = Vector((math.cos(a), 0, math.sin(a))); h = pt.ray_cast(Vector((0, y, 0)) + d * 80, -d, 80); (h[0] is not None) and TAIL.add(skin([tuple(h[0] - d), tuple(h[0] + d * 4 + Vector((0, 2, 0))), tuple(h[0] + d * 7 + Vector((0, 7, 0)))], [2.4, 1.5, 0.2], sub=1, name='barb'), flat(C(0x2a1210)), 22)
parts.append(TAIL)
BODY = Part('Body', [0, 130, 0]); K = Clay(2.0); C0 = np.array([0, 140, 0])
K.egg((0, 140, 0), (88, 72, 84), SH, k=0); K.egg((0, 90, 0), (58, 22, 56), NV, k=8)
K.bump(lambda P: 4.4 * np.abs(np.sin(np.arctan2(P[:, 2], P[:, 0]) * 7)) * np.clip((P[:, 1] - 96) / 30, 0, 1) - 3)
K.egg((0, 134, 96), (54, 33, 62), flat(C(0x5a1a1c)), k=5, cut=True)
for s, y0, y1 in ((1, 172, 184), (-1, 98, 88)):                          # the lids, two heavy lips of plate
    K.limb([(-60, 134 + s * 6, 62), (-40, 134 + s * 28, 82), (0, 134 + s * 38, 93), (40, 134 + s * 28, 82), (60, 134 + s * 6, 62)], [8, 11, 13, 11, 8], LID, k=3); K.limb([(-66, 136 + s * 18, 48), (-42, 134 + s * 44, 68), (0, 134 + s * 54, 76), (42, 134 + s * 44, 68), (66, 136 + s * 18, 48)], [6, 9, 11, 9, 6], LID, k=3)
b, bp = K.build(4600, 'shell'); BODY.add(b, bp); pj = projector(b)
for i in range(11):
    for s in (-1, 1): t = (i - 5) / 5.4; x = 56 * t; y = 134 + s * (10 + 38 * (1 - t * t)); z = 66 + 34 * (1 - t * t); L = 17 + 6 * (1 - abs(t)); BODY.add(skin([(x, y, z - 3), (x * 1.06, y + s * L * 0.35, z + L * 0.6), (x * 1.14, y + s * L * 0.95, z + L * 0.72)], [3.6, 2.4, 0.25], sub=1, name='lash'), flat(C(0x241010)), 30)
for i in range(26):
    a = i * 2.39996; e = -0.15 + 1.5 * ((i * 11) % 26) / 26; d = Vector((math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e)))
    if d.z > 0.45 and d.y < 0.8: continue
    h = pj.ray_cast(Vector((0, 140, 0)) + d * 140, -d, 140); L = 13 + (i * 5) % 14; (h[0] is not None) and BODY.add(skin([tuple(h[0] - d * 3), tuple(h[0] + d * L * 0.5), tuple(h[0] + d * L + Vector((0, 3, -2)))], [5.4, 3, 0.25], sub=1, name='spine'), flat(mix(CAP(0.4), C(0x1c0c0c), 0.6)), 34)
E = []
for x, y, r in ((-58, 176, 7), (54, 184, 8), (-72, 128, 6), (74, 122, 6.4), (-30, 200, 6), (24, 204, 5)):
    d = Vector((x, y - 140, 52)).normalized(); h = pj.ray_cast(Vector((0, 140, 0)) + d * 140, -d, 140)
    if h[0] is None: continue
    k = Clay(0.85); k.egg(tuple(h[0] - d * r * 0.4), (r * 1.7,) * 3, LID, k=0); k.egg(tuple(h[0] + d * r * 1.35), (r * 1.15,) * 3, flat(BLACK), k=0.6, cut=True); o, p = k.build(170); BODY.add(o, p); E.append({'at': [*(h[0] + d * r * 0.72)], 'r': r, 's': 1 if x > 0 else -1, 'out': [*d]})
BODY.eyes = E; rot_patch(BODY.add, pj, (-50, 180, -40), (-0.6, 0.6, -0.5), 15, 5); rot_patch(BODY.add, pj, (60, 130, -44), (0.8, 0, -0.6), 12, 8); sore(BODY.add, pj, (20, 170, -74), (0.2, 0.4, -1), 7, 4); parts.append(BODY)
HEAD = Part('Head', [0, 132, 42]); EC = Vector((0, 134, 54)); ER = 35                                                                    # the eye itself: built, not one of the game's small ones
eye = blob(tuple(EC), (ER * 1.16, ER, ER), seg=36, name='eye')
def ep(m, n):
    d = (m - EC).normalized(); a = math.atan2(d.y, d.x); r = math.acos(max(-1, min(1, d.z)))
    if r < 0.68: k = 0.5 + 0.5 * math.sin(a * 26); return mix(GLOW(0.95), CAP(0.3), 0.55) if r > 0.6 else mix(GLOW(1), mix(GLOW(0.6), CAP(0.5), 0.5), 0.55 * k * (1 if r > 0.3 else 0.3))
    return mix(FLESH(1.04), C(0xa83a34), max(0, min(0.75, (r - 0.9) * 1.1)))
deform(eye, lambda v: v); HEAD.add(eye, ep); pe = projector(eye); at = lambda x, y: tuple(EC + Vector((x, y, 60)))
pu = []
bm = bmesh.new(); top = []; N = 9
for i in range(N): t = i / (N - 1) * 2 - 1; w = 5.4 * (1 - t * t) + 0.3; y = t * 20; top.append([bm.verts.new((pe.ray_cast(Vector((x, 134 + y, 130)), Vector((0, 0, -1)), 90)[0] or Vector((x, 134 + y, 88))) + Vector((0, 0, 0.8))) for x in (-w, 0, w)])
for A_, B_ in zip(top, top[1:]):
    for q in range(2): bm.faces.new((A_[q], A_[q + 1], B_[q + 1], B_[q]))
bm.normal_update(); [f.normal_flip() for f in bm.faces if f.normal.z < 0]; HEAD.add(_obj('pupil', bm), flat(C(0x0c0608)))
for i in range(13):
    a = i * 0.4833 + 0.2; pts = []
    for q in range(4): r = 0.86 + q * 0.14; aa = a + 0.1 * math.sin(q * 2 + i); d = Vector((math.sin(r) * math.cos(aa) * 1.16, math.sin(r) * math.sin(aa), math.cos(r))); pts.append(tuple(EC + d * ER))
    HEAD.add(ribbon(pe, pts[::-1], 1.9, lambda p: p - EC, lift=0.4), flat(C(0x9a2a28)))
HEAD.add(blob(tuple(EC + Vector((11, 14, ER * 0.9))), (4.6, 4, 2.4), seg=10, name='shine'), flat([1, 1, 1, 0, 0, 0]), 24); parts.append(HEAD)
export('B_Unblinking', parts, out_path('B_Unblinking'), height=200)
