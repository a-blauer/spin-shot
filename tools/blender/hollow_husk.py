# Hollow Husk (NOTES 152, resculpted 365), the Rot: what is left of a Rotcap the Blight has eaten from inside. A dried, papery
# shell of a thing, bent double, ribs showing, its back split open down the spine and lit within, where two smaller ones are
# curled up asleep; a cap gone thin and torn like old paper; a sunken face, eyes like coals, a jaw hanging off. Kill it and the
# two inside come out.
# Run: python3 tools/blender/hollow_husk.py   (writes tools/blender/out/HollowHusk.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
reset(); parts = []
H0, H1, H2 = mix(FLESH(0.62), C(0x5c5242), 0.35), mix(FLESH(0.3), C(0x3a3226), 0.7), mix(FLESH(0.9), C(0x8a7c62), 0.2)
R = bark(H0, H1, H2, f=(0.13, 0.03, 0.13), seed=31); LIMB = bark(H0, H1, H2, f=(0.16, 0.03, 0.16), seed=32, foot=(0, 42, C(0x2c251c))); CLAW = flat(C(0x231a14)); IN = flat(C(0x241a14))
BODY = Part('Body', [0, 56, -4]); K = Clay(0.95)
K.limb([(0, 58, -6), (0, 72, -13), (0, 90, -17), (0, 106, -10), (0, 114, 3)], [12.5, 17, 20, 18, 10.5], R, k=0, wide=(1.12, 1, 0.95)); K.egg((0, 60, -5), (14, 8.5, 11), R, k=5); K.egg((0, 107, -2), (23, 8.5, 11), R, k=5)
for s in (-1, 1):
    for i, (y, w, z) in enumerate(((103, 20, 10), (95, 21.5, 7), (87, 21, 4), (79, 18.5, 2))): K.limb([(s * w * 0.95, y + 3, -14), (s * w, y, -4), (s * w * 0.72, y - 3, z), (s * 3, y - 4, z + 3.5)], [2.2, 2.6, 2.4, 1.6], R, k=1.6)
K.egg((0, 80, 3), (9, 10, 7), IN, k=2, cut=True)                                                                                 # the belly fallen in
K.egg((0, 92, -31), (11.5, 27, 19), IN, k=1.6, cut=True); K.egg((0, 90, -17), (15, 19, 11.5), IN, k=1.6, cut=True)                 # split down the back, hollow behind
b, bp = K.build(2700, 'body'); BODY.add(b, bp); pj = projector(b)
BODY.add(blob((0, 90, -12), (13.5, 18, 5), name='glow'), flat(GLOW(0.9)), 90)
for (x, y, r, t) in ((-5.5, 98, 7, 0.4), (5, 83, 7.6, -0.5)):                                                                    # the two asleep in it
    k = Clay(0.8); PP = bark(ROOT, ROOT_D, ROOT_L, seed=33); k.egg((x, y, -22), (r, r * 1.15, r * 0.9), PP, k=0, rot=(0, 0, t)); k.limb([(x - r * 0.7, y + 2, -26), (x - r * 0.2, y - r * 0.5, -30), (x + r * 0.5, y - r * 0.2, -30)], [2.2, 2, 1.4], PP, k=1.5); k.limb([(x + r * 0.7, y - 2, -25), (x + r * 0.4, y - r * 0.9, -28), (x - r * 0.4, y - r * 0.8, -28)], [2.4, 2.2, 1.6], PP, k=1.5)
    o, pf = k.build(260); BODY.add(o, pf); M = Matrix.Translation(Vector((x + t * 5, y + r * 0.75, -24.5))) @ Matrix.Rotation(-t, 4, 'Z') @ Matrix.Rotation(-0.5, 4, 'X'); c, cp = shroom_cap(M, r * 1.15, r * 0.75, lip=1.4, seg=26, gills=9, tris=180, seed=x); BODY.add(c, cp)
for i in range(14):                                                                                                              # the torn edges curling out
    a = 2 * math.pi * i / 14; p = Vector((math.cos(a) * 13.5, 91 + math.sin(a) * 25, -30)); h = pj.find_nearest(p); q = h[0]; o = Vector((math.cos(a) * 0.9, math.sin(a) * 0.35, -1)).normalized()
    BODY.add(skin([tuple(q - o * 1.5), tuple(q + o * 3.5), tuple(q + o * 6 + Vector((math.cos(a) * 3.5, math.sin(a) * 2, 1.5)))], [(3.2, 1.2), (2.4, 0.9), 0.2], sub=1, name='tear'), flat(mix(H2, H1, 0.25 * (i % 3))), 26)
rot_patch(BODY.add, pj, (-14, 66, 4), (-0.8, 0, 0.6), 6, 7); sore(BODY.add, pj, (13, 68, 5), (0.7, 0, 0.7), 3.6, 9)
shag(BODY, (0, 61, -5), 14, 11, 21, [flat(H1), flat(C(0x4c4a2c)), flat(mix(H0, H1, 0.5))], n=16, r=3.0, seed=8); parts.append(BODY)
for s in (-1, 1): parts.append(leg(s, (10, 60, -4), (14, 38, 9), (13, 14, -4), 7.6, LIMB, toes=3, foot=15, toe=12, toe_r=2.8, spread=8, claw=CLAW, tris=760, thick=(1.05, 1.05, 0.8, 0.78, 0.74, 0.5, 0.46), pivot=(10, 56, -4)))
for s in (-1, 1): parts.append(arm(s, (22, 106, -2), (34, 80, -2), (32, 50, 17), 6.6, LIMB, fingers=4, flen=22, fr=1.9, claw=CLAW, tris=1000, aim=(-0.05, -0.75, 0.62), curl=(-0.05, -0.55, -0.15), fan=0.42, thick=(1.0, 0.95, 0.74, 0.74, 0.8, 0.56, 0.48), palm=1.15))
HEAD = Part('Head', [0, 116, 8])
def ex(K, zf):
    for s in (-1, 1): K.egg((s * 11.5, 117, 21), (4.2, 6, 6), R, k=2.5, cut=True); K.limb([(s * 9.6, 122, 22), (s * 10, 112, 23), (s * 7, 103, 27)], [1.7, 1.4, 1.7], R, k=1.6)       # cheeks fallen in, the jaw hung by cords
face(HEAD, (0, 122, 18), 13, 13.5, 13, R, eye=(6.2, 4.6, 4.3), mouth=(6.6, 7.4, -8), teeth=(5, 5), brow=1.0, sad=0.5, jaw=0.75, nose=0.35, socket=1.25, neck=[([(0, 106, 1), (0, 114, 10)], [7.5, 9])], extra=ex, tris=1500)
M = Matrix.Translation(Vector((2, 135, 9))) @ Matrix.Rotation(-0.05, 4, 'X') @ Matrix.Rotation(-0.1, 4, 'Z')
prof = [(0, 17), (12, 16.2), (24, 13.5), (35, 9), (44, 3), (49, -3), (48.6, -4.2), (43, 0.6), (34, 6), (22, 9.5), (0, 11)]; cap = lathe(prof, seg=90, name='cap')
def torn(v):
    a = math.atan2(v.z, v.x); r = math.hypot(v.x, v.z); k = max(0, (r - 22) / 27); bite = 0
    for a0, w, d in ((0.35, 0.16, 20), (2.0, 0.26, 24), (3.1, 0.12, 15), (4.3, 0.3, 22), (5.4, 0.14, 16)):
        da = (a - a0 + math.pi) % (2 * math.pi) - math.pi; bite = max(bite, d * math.exp(-(da / w) ** 2))
    nr = r - bite * k; return Vector((v.x * nr / max(r, 1e-3), v.y - 7 * k * k * (1 + 0.8 * math.sin(a * 3 + 0.6)) + 1.3 * math.sin(a * 13) * k, v.z * nr / max(r, 1e-3)))
deform(cap, torn); cap.matrix_world = M; bake_world(cap); decimate(cap, 1300); MI = M.inverted()
def cp(m, n):
    q = MI @ m; r = math.hypot(q.x, q.z); a = math.atan2(q.z, q.x)
    if (MI.to_3x3() @ n).y < -0.15: return mix(H1, C(0x1c140e), 0.5 if math.sin(a * 24) > 0 else 0.1)
    p = mix(CAP(0.62), H2, 0.42); return mix(p, H1, min(0.75, 0.35 * max(0, math.sin(a * 21 + math.sin(r * 0.2))) + max(0, (r - 34) / 26)))
HEAD.add(cap, cp); pc = projector(cap)
for a, t, r in ((0.9, 0.35, 5), (3.4, 0.45, 4.4), (5.0, 0.3, 3.6)):
    h = pc.ray_cast(M @ Vector((math.cos(a) * t * 46, 60, math.sin(a) * t * 46)), Vector((0, -1, 0)), 120)
    if h[0] is not None: HEAD.add(decal(pc, h[0], h[1], r, seg=16, rings=2, lift=0.5, wobble=0.3, seed=a), flat(mix(H2, CAP(0.4), 0.3)))
parts.append(HEAD); export('HollowHusk', parts, out_path('HollowHusk'), height=150)
