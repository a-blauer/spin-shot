# Rustcap Golem (NOTES 152, resculpted 365), a Works shield: something the Blight built out of the foundry. A squat boiler of
# riveted plate on short piston legs, a firebox door in its chest with the strain's glow behind the bars, a smokestack, a
# great cog turning in its back; its right arm carries a slab of armour plate (the shield), its left is a jointed pipe arm with
# three iron claws. A bucket helm with a lit slit, a rusted mushroom cap bolted on for a hat, fungus bursting from the seams.
# Run: python3 tools/blender/rustcap_golem.py   (writes tools/blender/out/RustcapGolem.json)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hum import *
from bkit import _obj
reset(); parts = []
I0, I1, I2, RU, RD, BR = C(0x575a62), C(0x34363d), C(0x7d818b), C(0x8a4a24), C(0x5a2e18), C(0xb88a3a)
def iron(m, n):
    v = n1(m, 0.05, 3) * 0.6 + n1(m, 0.14, 4) * 0.4; p = mix(I0, I2, 0.6) if n.y > 0.45 else mix(I0, I1, 0.8) if n.y < -0.3 else I0
    return RD if v > 0.72 else mix(p, RU, 0.85) if v > 0.645 else p
DARK = flat(I1); PIPE = lambda m, n: mix(I1, I0, 0.6 if n.y > 0.2 else 0.15); BRASS = lambda m, n: mix(BR, C(0x6a4a1a), 0.5) if n.y < -0.2 else BR
def riv(P, pj, pts, out, r=1.5):
    for p in pts:
        o = Vector(out(Vector(p))).normalized(); h = pj.ray_cast(Vector(p) + o * 40, -o, 80)
        if h[0] is not None: P.add(blob(tuple(h[0]), (r, r, r), seg=6, name='rivet'), flat(I2), 12)
def box(P, c, h, paint, rot=None, bev=0.12, tris=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); [setattr(v, 'co', Vector((v.co.x * h[0], v.co.y * h[1], v.co.z * h[2]))) for v in bm.verts]; bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(h) * 2 * bev, segments=1, affect='EDGES'); ob = _obj('box', bm); ob.matrix_world = Matrix.Translation(Vector(c)) @ (rot or Matrix.Identity(4)); bake_world(ob); P.add(ob, paint, tris); return ob
def tube(P, a, b, r, paint, seg=14, r2=None, tris=None):
    a, b = Vector(a), Vector(b); d = b - a; ob = lathe([(0, d.length), (r2 or r, d.length), (r, 0), (0, 0)], seg=seg, name='tube'); ob.matrix_world = Matrix.Translation(a) @ Vector((0, 1, 0)).rotation_difference(d).to_matrix().to_4x4(); bake_world(ob); P.add(ob, paint, tris); return ob
def ring(P, c, d, r, w, h, paint, seg=20):
    ob = lathe([(r, -h), (r + w, -h), (r + w, h), (r, h), (r, -h)], seg=seg, name='ring'); ob.matrix_world = Matrix.Translation(Vector(c)) @ Vector((0, 1, 0)).rotation_difference(Vector(d).normalized()).to_matrix().to_4x4(); bake_world(ob); P.add(ob, paint); return ob
def cog(P, c, d, r, h, n, paint, hole=0.3):
    pr = []; bm = bmesh.new(); top, bot = [], []
    for i in range(n * 4): a = 2 * math.pi * i / (n * 4); rr = r if i % 4 in (1, 2) else r * 0.8; top.append(bm.verts.new((math.cos(a) * rr, h, math.sin(a) * rr))); bot.append(bm.verts.new((math.cos(a) * rr, -h, math.sin(a) * rr)))
    bm.faces.new(top); bm.faces.new(bot[::-1]); [bm.faces.new((top[i], top[(i + 1) % len(top)], bot[(i + 1) % len(top)], bot[i])) for i in range(len(top))]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); ob = _obj('cog', bm); q = Vector((0, 1, 0)).rotation_difference(Vector(d).normalized()).to_matrix().to_4x4(); ob.matrix_world = Matrix.Translation(Vector(c)) @ q; bake_world(ob); P.add(ob, paint)
    for i in range(5): a = i * 1.2566; p = Vector(c) + (q @ Vector((math.cos(a) * r * 0.5, h, math.sin(a) * r * 0.5))); tube(P, p - Vector(d).normalized(), p + Vector(d).normalized() * 0.5, r * 0.13, flat(C(0x1c1614)), 8)
BODY = Part('Body', [0, 66, 0]); prof = [(0, 131), (17, 130), (27, 126), (33, 119), (36, 110), (37.4, 98), (36.6, 84), (33.5, 73), (27, 65), (18, 61), (0, 60)]
bar = lathe(prof, seg=22, name='barrel'); deform(bar, lambda v: Vector((v.x * 1.06, v.y, v.z * 0.86))); BODY.add(bar, iron); pj = projector(bar); out = lambda p: (p.x, 0, p.z * 1.2)
for y, r in ((120, 32.8), (100, 37.4), (79, 35.4)): ob = lathe([(r - 1, y - 2.6), (r + 1.7, y - 2.4), (r + 1.7, y + 2.4), (r - 1, y + 2.6)], seg=22, name='band'); deform(ob, lambda v: Vector((v.x * 1.06, v.y, v.z * 0.86))); BODY.add(ob, lambda m, n: mix(I1, RU, 0.5) if n1(m, 0.1, 6) > 0.6 else I1); riv(BODY, projector(ob), [(math.cos(a) * r, y, math.sin(a) * r) for a in [i * math.pi / 9 for i in range(18)]], out)
for a in (0.5, 2.64, 3.9, 5.5): riv(BODY, pj, [(math.cos(a) * 36, y, math.sin(a) * 33) for y in (86, 92, 107, 113)], out, 1.3)
M = Matrix.Translation(Vector((0, 97, 31))) @ Matrix.Rotation(math.pi / 2, 4, 'X')                                                       # the firebox door
ring(BODY, (0, 97, 33), (0, 0, 1), 13.5, 4, 3.4, DARK, 18); BODY.add(blob((0, 97, 31), (13.6, 13.6, 2.4), seg=16, name='fire'), flat(GLOW(1)), 60)
for x in (-9, -4.5, 0, 4.5, 9): hh = math.sqrt(14.5 ** 2 - x * x); tube(BODY, (x, 97 - hh, 35), (x, 97 + hh, 35), 1.25, flat(C(0x1c1614)), 6)
riv(BODY, projector(BODY.pieces[-7][0]) if False else pj, [], out); [tube(BODY, (math.cos(a) * 15.5, 97 + math.sin(a) * 15.5, 35), (math.cos(a) * 15.5, 97 + math.sin(a) * 15.5, 37.6), 1.5, flat(I2), 6) for a in [i * math.pi / 5 for i in range(10)]]
box(BODY, (18.5, 97, 34), (3.4, 5, 3), DARK); box(BODY, (-18.5, 97, 34), (3, 7, 2.6), DARK)
cog(BODY, (0, 102, -35), (0, 0, -1), 22, 3.2, 11, lambda m, n: RU if n.z > -0.5 else mix(RU, I0, 0.25)); cog(BODY, (15, 80, -36), (0, 0, -1), 11, 2.6, 8, BRASS); tube(BODY, (0, 102, -26), (0, 102, -42), 5, DARK, 10); tube(BODY, (15, 80, -26), (15, 80, -41), 3, DARK, 8)
tube(BODY, (-20, 122, -14), (-23, 146, -18), 6.4, PIPE, 14, 5.6); ring(BODY, (-23, 146, -18), (-0.12, 1, -0.16), 5, 2.4, 2.4, lambda m, n: RD, 14); BODY.add(blob((-22.8, 146, -18), (5, 1, 5), seg=10, name='soot'), flat(BLACK), 16); tube(BODY, (20, 124, -10), (22, 135, -12), 3.4, BRASS, 10, 4.6)
K = Clay(1.1)                                                                                                                               # what lives in it, bulging out where plates have gone
def fl(m, n): return mix(FLESH(0.95), C(0x6a4a38), max(0, 0.5 - n.y) * 0.5)
for c, r in (((-34, 88, 12), 10), ((-38, 80, 5), 7.5), ((-31, 79, 17), 6.5), ((30, 72, -14), 9), ((35, 80, -10), 6.5), ((25, 121, 12), 8), ((31, 116, 14), 5.5)): K.egg(c, r, fl, k=3)
o, p = K.build(620); BODY.add(o, p); pf = projector(o); [BODY.add(decal(pf, c, d, r, seg=10, rings=1, lift=0.4), flat(GLOW(1))) for c, d, r in (((-40, 90, 18), (-1, 0.2, 0.6), 2.8), ((-44, 80, 6), (-1, 0, 0), 2.2), ((37, 72, -20), (0.8, 0, -0.6), 2.6), ((30, 126, 17), (0.5, 0.6, 0.6), 2.2))]
grow_mushrooms(BODY, pf, [((-38, 96, 10), (-0.6, 1, 0.1), 9, 7), ((-42, 88, 0), (-1, 0.6, 0), 7, 5.5), ((27, 130, 11), (0.2, 1, 0.1), 9, 7)]); parts.append(BODY)
for s in (-1, 1):
    P = Part('LegFront' if s > 0 else 'LegBack', [s * 18, 64, 0]); P.joint = [[0, 41, 4], [0, 12, 1]]; tube(P, (s * 17, 72, 0), (s * 21, 44, 3), 12, iron, 14, 10.5); P.add(blob((s * 21, 41, 4), (10.5, 10.5, 10.5), seg=14, name='knee'), BRASS, 110); tube(P, (s * 8.5, 41, 4), (s * 33.5, 41, 4), 4, DARK, 10)
    tube(P, (s * 21, 40, 3), (s * 22, 13, 0), 6.6, PIPE, 12); tube(P, (s * 21.8, 27, 2), (s * 22.2, 9, 1), 10.4, iron, 14, 11.6); ring(P, (s * 21.7, 28, 2), (0, 1, 0), 9, 2.8, 1.8, DARK, 14)
    f = box(P, (s * 23, 6.4, 6), (13, 6.2, 19), iron, bev=0.2); deform(f, lambda v: Vector((v.x, v.y if v.y < 7 else v.y - max(0, v.z - 4) * 0.3, v.z))); box(P, (s * 23, 4.4, 23.5), (13.6, 4.2, 3), DARK); riv(P, projector(f), [(s * 23 + dx, 20, z) for dx in (-8, 8) for z in (-4, 6)], lambda p: (0, 1, 0), 1.6); parts.append(P)
def shoulder(P, s): P.add(blob((s * 40, 118, 1), (14.5, 14.5, 14.5), seg=18, name='pauldron'), iron, 210); ring(P, (s * 40, 118, 1), (s * 0.95, 0.35, 0), 13.4, 2.4, 2, DARK, 18); tube(P, (s * 26, 116, 1), (s * 36, 118, 1), 7, DARK, 12); riv(P, projector(P.pieces[0][0]), [(s * 40 + s * 8 * math.cos(a), 128, 1 + 9 * math.sin(a)) for a in (0, 1.2, 2.4, 3.6, 4.8)], lambda p: (p.x - s * 40, 9, p.z - 1), 1.5)
A = Part('ArmBack', [-34, 118, 2]); A.joint = [[0, 87, 0], [0, 58, 16]]; shoulder(A, -1); tube(A, (-42, 114, 1), (-48, 90, 0), 7.6, PIPE, 14); [ring(A, (-42 - 6 * t, 114 - 24 * t, 1 - t), (-0.24, -1, 0), 7, 2, 1.4, DARK, 14) for t in (0.45, 0.7)]
A.add(blob((-48.5, 87, 0), (9.6, 9.6, 9.6), seg=14, name='elbow'), BRASS, 100); tube(A, (-37.5, 87, 0), (-59.5, 87, 0), 3.8, DARK, 10); tube(A, (-48.5, 85, 2), (-47, 58, 16), 8.6, iron, 14, 10.6); ring(A, (-47, 58, 16), (0.05, -0.88, 0.45), 8, 3.6, 2.4, DARK, 16)
for a in (0.3, 2.4, 4.5): b0 = Vector((-47 + math.cos(a) * 7, 55, 17 + math.sin(a) * 6)); m1 = b0 + Vector((math.cos(a) * 8, -9, math.sin(a) * 8 + 3)); t1 = b0 + Vector((math.cos(a) * 2, -23, math.sin(a) * 2 + 9)); A.add(skin([tuple(b0), tuple(m1), tuple(t1)], [(3.8, 3), (3.4, 2.6), 0.5], sub=1, name='claw'), iron, 60); A.add(blob(tuple(m1), (3.6, 3.6, 3.6), seg=8, name='pin'), BRASS, 24)
parts.append(A)
A = Part('ArmFront', [34, 118, 2]); shoulder(A, 1); tube(A, (41, 114, 2), (44, 94, 12), 7.6, PIPE, 14); A.add(blob((44, 92, 13), (9.4, 9.4, 9.4), seg=14, name='elbow'), BRASS, 100); tube(A, (44, 92, 14), (20, 96, 38), 8.2, iron, 14, 7.4); tube(A, (30, 80, 24), (12, 88, 42), 3.2, DARK, 8); tube(A, (30, 108, 24), (12, 106, 42), 3.2, DARK, 8)
SC = Vector((4, 94, 46)); bm = bmesh.new(); W, H = 38, 50; pts = [(-W, -H + 14), (-W + 13, -H), (W - 13, -H), (W, -H + 14), (W, H - 14), (W - 13, H), (-W + 13, H), (-W, H - 14)]; curve = lambda x, y: -0.0052 * x * x - 0.0012 * y * y      # a slab of plate, curved
G = []; 
for i in range(9):
    row = []
    for j in range(11):
        x = -W + 2 * W * i / 8; y = -H + 2 * H * j / 10; c = max(0, abs(x) + abs(y) - (W + H - 14)); x -= math.copysign(c / 2, x); y -= math.copysign(c / 2, y); row.append(bm.verts.new((SC.x + x, SC.y + y, SC.z + 5 + curve(x, y))))
    G.append(row)
for i in range(8):
    for j in range(10): bm.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.05); bm.normal_update(); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); sh = _obj('shield', bm); A.add(sh, iron); ps = projector(sh); f = lambda x, y, z=0: (SC.x + x, SC.y + y, SC.z + 5 + curve(x, y) + z)
for a, b in (((-W + 3, -H + 15), (-W + 3, H - 15)), ((W - 3, -H + 15), (W - 3, H - 15)), ((-W + 14, H - 3), (W - 14, H - 3)), ((-W + 14, -H + 3), (W - 14, -H + 3)), ((-W + 3, H - 15), (-W + 14, H - 3)), ((W - 3, H - 15), (W - 14, H - 3)), ((-W + 3, -H + 15), (-W + 14, -H + 3)), ((W - 3, -H + 15), (W - 14, -H + 3))): m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); A.add(skin([f(*a, 0.6), f(*m, 0.6), f(*b, 0.6)], [(3.4, 2.2)] * 3, sub=1, name='rim'), DARK, 60)
for y in (-17, 17): A.add(skin([f(x, y, 0.4) for x in (-W + 3, -12, 12, W - 3)], [(3.6, 1.8)] * 4, sub=1, name='strap'), DARK, 80); riv(A, projector(A.pieces[-1][0]), [f(x, y) for x in (-30, -18, 18, 30)], lambda p: (0, 0, 1), 2.0)
riv(A, ps, [f(x, y) for x, y in ((-34, 28), (34, 28), (-34, -28), (34, -28), (-34, 0), (34, 0), (-20, 46), (0, 46), (20, 46), (-20, -46), (0, -46), (20, -46))], lambda p: (0, 0, 1), 2.2)
cog(A, f(0, 0, 1), (0, 0, 1), 15, 2.6, 10, lambda m, n: mix(RU, I0, 0.3)); tube(A, f(0, 0, 0), f(0, 0, 7), 5, BRASS, 10, 3.6)
A.add(ribbon(ps, [f(20, 44), f(13, 33), f(19, 24), f(11, 14)], 4, lambda p: (0, 0, 1), lift=0.5), flat(C(0x1c1614))); A.add(ribbon(ps, [f(20, 44), f(13, 33), f(19, 24), f(11, 14)], 2, lambda p: (0, 0, 1), lift=0.9), flat(GLOW(1))); rot_patch(A.add, ps, f(-22, -32), (0, 0, 1), 8, 5); parts.append(A)
HEAD = Part('Head', [0, 132, 4]); tube(HEAD, (0, 124, 3), (0, 136, 4), 13, DARK, 16); hm = lathe([(0, 163), (13, 162), (17, 157), (18, 148), (18.6, 138), (19.4, 133), (16, 131), (0, 131)], c=(0, 0, 4), seg=18, name='helm'); HEAD.add(hm, iron); ph = projector(hm)
box(HEAD, (0, 147, 19.5), (13.5, 3.8, 4), flat(C(0x141010)), bev=0.25); HEAD.add(blob((0, 147, 21.6), (11.4, 1.9, 2.6), e=0.8, seg=12, name='slit'), flat(GLOW(1)), 40); box(HEAD, (0, 153.6, 20.5), (16, 2.6, 5.4), iron, Matrix.Rotation(0.35, 4, 'X')); [box(HEAD, (x, 138.4, 22), (1.5, 4, 1.4), DARK) for x in (-7.5, -2.5, 2.5, 7.5)]; riv(HEAD, ph, [(math.sin(a) * 19, 134.5, 4 + math.cos(a) * 19) for a in [i * math.pi / 5 for i in range(10)]], lambda p: (p.x, 0, p.z - 4), 1.4)
M = Matrix.Translation(Vector((1, 163, 2))) @ Matrix.Rotation(-0.05, 4, 'X') @ Matrix.Rotation(0.12, 4, 'Z'); cap, cp = shroom_cap(M, 41, 24, droop=0.0, lip=4, seg=60, gills=18, tris=1200, wob=0.07, seed=5); HEAD.add(cap, lambda m, n: mix(cp(m, n), RU, 0.34 if n1(m, 0.06, 8) > 0.5 else 0.1)); pc = projector(cap); cap_spots(HEAD, cap, M, [(0.4, 0.3, 6), (2.2, 0.45, 5), (3.8, 0.4, 6), (5.2, 0.62, 4.5)], rim=41, glow=True)
for a in (0.9, 2.5, 4.1, 5.7): h = pc.ray_cast(M @ Vector((math.cos(a) * 28, 60, math.sin(a) * 28)), Vector((0, -1, 0)), 90); (h[0] is not None) and tube(HEAD, h[0] - h[1], h[0] + h[1] * 3, 2.6, flat(I2), 6)
parts.append(HEAD); export('RustcapGolem', parts, out_path('RustcapGolem'), height=200)
