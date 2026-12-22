# Limbs for the root folk, sculpted as one piece each (sdf.py): muscle where muscle is, knees and elbows that bend the way
# they should, feet with a heel and a spread of toes, hands with knuckles. Claws are their own sharp pieces.
from common import *
from sdf import *
from bkit import _obj

def lerp(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))
def add3(a, *bs): return tuple(sum(v) for v in zip(a, *bs))

def leg(s, hip, knee, ankle, r, paint, toes=3, foot=16, toe=12, toe_r=None, spread=7, claws=True, claw=None, tris=900, voxel=1.0, role=None, pivot=None, thick=(1.0, 1.12, 0.92, 0.7, 0.86, 0.6, 0.5), turn=0.2, extra=None, floor=0.6, digi=False):
    """hip, knee, ankle for the right side (x > 0); mirrored by s."""
    X = lambda p: (p[0] * s, p[1], p[2]); toe_r = toe_r or r * 0.36
    K = Clay(voxel); h2, k2, a2 = X(hip), X(knee), X(ankle); ak = (ankle[0], ankle[1], ankle[2])
    back = -1 if knee[2] >= (hip[2] + ankle[2]) / 2 else 1
    K.limb([h2, add3(lerp(h2, k2, 0.35), (s * r * 0.12, 0, -back * r * 0.12)), lerp(h2, k2, 0.72), k2, add3(lerp(k2, a2, 0.3), (0, 0, back * r * 0.25)), lerp(k2, a2, 0.7), a2], [r * t for t in thick], paint, k=0)
    K.egg(add3(k2, (0, r * 0.1, -back * r * 0.42)), (r * 0.5, r * 0.62, r * 0.42), paint, k=r * 0.4)                          # the kneecap
    heel = (a2[0], max(floor + r * 0.3, a2[1] * 0.5), a2[2] - r * 0.4); ball = (a2[0] + s * foot * turn, floor + toe_r * 1.0, a2[2] + foot * 0.62)
    if digi: K.limb([a2, lerp(a2, ball, 0.5), ball], [r * thick[-1], r * thick[-1] * 0.86, toe_r * 1.35], paint, k=r * 0.2); K.egg(add3(a2, (0, 0, back * r * 0.22)), (r * 0.36, r * 0.42, r * 0.4), paint, k=r * 0.25)   # up on its toes: the hock high behind
    else: K.limb([a2, heel], [r * 0.5, r * 0.42], paint, k=r * 0.35); K.limb([add3(a2, (0, -a2[1] * 0.25, 0)), lerp(a2, ball, 0.6), ball], [r * 0.5, r * 0.46, toe_r * 1.25], paint, k=r * 0.35, wide=(1.25, 0.8, 1))
    ends = []
    for i in range(toes):
        t = (i / (toes - 1) * 2 - 1) if toes > 1 else 0; d = (s * (turn * 0.6 + t * 0.52), 0, 1.0 - abs(t) * 0.18); L = toe * (1 - 0.18 * abs(t)); b = add3(ball, (t * spread * 0.62, 0, -abs(t) * 2)); m = add3(b, (d[0] * L * 0.5, toe_r * 0.5, d[2] * L * 0.5)); e = add3(b, (d[0] * L, -toe_r * 0.35, d[2] * L))
        K.limb([b, m, e], [toe_r, toe_r * 0.92, toe_r * 0.62], paint, k=toe_r * 0.5); ends.append((e, d))
    if extra: extra(K, s)
    ob, pf = K.build(tris, floor=floor); P = Part(role or ('LegFront' if s > 0 else 'LegBack'), list(X(pivot or hip))); P.add(ob, pf); P.joint = [list(k2), list(a2)]
    if claws:
        for e, d in ends: P.add(skin([add3(e, (-d[0] * 2, 0.6, -d[2] * 2)), add3(e, (d[0] * toe_r * 0.9, toe_r * 0.3, d[2] * toe_r * 0.9)), add3(e, (d[0] * toe_r * 2.6, -toe_r * 0.45, d[2] * toe_r * 2.6))], [toe_r * 0.62, toe_r * 0.46, 0.15], sub=1, name='claw'), claw or (lambda m, n: mix(ROOT_D, BLACK, 0.6)), 44)
    P.main = ob; return P

def arm(s, sh, elbow, wrist, r, paint, fingers=3, flen=18, fr=None, claws=True, claw=None, tris=1000, voxel=1.0, role=None, pivot=None, thick=(1.0, 1.08, 0.9, 0.68, 0.84, 0.62, 0.5), aim=(0, -1, 0.35), curl=(0, 0, 0.5), thumb=True, delt=1.0, extra=None, palm=1.0, fan=0.34):
    """aim: the way the hand hangs; curl: the way the fingers bend."""
    X = lambda p: (p[0] * s, p[1], p[2]); fr = fr or r * 0.3; K = Clay(voxel); a, e, w = X(sh), X(elbow), X(wrist)
    K.limb([a, lerp(a, e, 0.35), lerp(a, e, 0.72), e, lerp(e, w, 0.28), lerp(e, w, 0.68), w], [r * t for t in thick], paint, k=0)
    if delt: K.egg(add3(a, (s * r * 0.22, r * 0.05, 0)), (r * 1.16 * delt, r * 1.25 * delt, r * 1.15 * delt), paint, k=r * 0.6)
    K.egg(add3(e, (s * r * 0.1, 0, -r * 0.34)), (r * 0.42, r * 0.5, r * 0.45), paint, k=r * 0.35)                               # the point of the elbow
    ad = Vector((aim[0] * s, aim[1], aim[2])).normalized(); cu = Vector((curl[0] * s, curl[1], curl[2])); side = Vector((0, 0, 1)).cross(ad); side = (side if side.length > 0.2 else Vector((1, 0, 0))).normalized(); across = side if abs(side.x) > 0.5 else side
    pr = r * 0.62 * palm; pc = Vector(w) + ad * pr * 0.95; K.limb([w, tuple(pc), tuple(pc + ad * pr * 0.55)], [r * 0.5, pr * 0.82, pr * 0.74], paint, k=r * 0.3, wide=(1.2, 1, 0.82))
    ends = []
    def finger(b, d, L, q):
        b, d = Vector(b), Vector(d).normalized(); m = b + d * L * 0.45; t = m + (d + cu).normalized() * L * 0.5; K.limb([tuple(b), tuple(m), tuple(t)], [q, q * 0.98, q * 0.62], paint, k=q * 0.6); K.egg(tuple(m), (q * 1.18,) * 3, paint, k=q * 0.5); ends.append((t, (d * 0.5 + cu).normalized(), q))
    for i in range(fingers):
        t = (i / (fingers - 1) * 2 - 1) if fingers > 1 else 0; finger(pc + ad * pr * 0.75 + across * t * pr * 0.86, ad + across * t * fan, flen * (1 - 0.14 * abs(t)), fr)
    if thumb: finger(pc - across * s * pr * 0.5 + Vector((0, 0, pr * 0.55)), ad * 0.6 + Vector((-s * 0.5, 0, 0.75)), flen * 0.72, fr * 1.05)
    if extra: extra(K, s)
    ob, pf = K.build(tris); P = Part(role or ('ArmFront' if s > 0 else 'ArmBack'), list(X(pivot or sh))); P.add(ob, pf); P.joint = [list(e), list(w)]
    if claws:
        for t, d, q in ends: P.add(skin([tuple(t - d * q * 0.8), tuple(t + d * q * 1.2), tuple(t + (d + cu * 0.7).normalized() * q * 3.4)], [q * 0.66, q * 0.5, 0.12], sub=1, name='claw'), claw or (lambda m, n: mix(ROOT_D, BLACK, 0.6)), 44)
    P.main = ob; P.tips = ends; P.hand = pc; return P

def shroom_cap(M, rim, height, droop=0.25, lip=3.0, seg=72, gills=22, tris=1500, wob=0.05, seed=0, under=0.12, cap=None, gill_a=None, gill_b=None, spot=None):
    """A mushroom cap with a rolled lip and real gills cut under it; M places it (its brim at y 0). -> (object, paint)"""
    prof = [(0, height)] + [(rim * math.sin(t * math.pi / 2) ** 0.92, height * math.cos(t * math.pi / 2) ** (0.85 + droop)) for t in (0.14, 0.28, 0.42, 0.56, 0.7, 0.82, 0.92)] + [(rim, 0), (rim * 1.0, -lip * 0.7), (rim * 0.965, -lip), (rim * 0.92, -lip * 0.6)] + [(rim * k, height * under * (1 - k) / 0.9 + lip * 0.4) for k in (0.86, 0.7, 0.5, 0.3)] + [(0, height * under + lip * 0.4)]
    ob = lathe(prof, seg=seg, name='cap'); inner = rim * 0.88
    def f(v):
        r = math.hypot(v.x, v.z); a = math.atan2(v.z, v.x); w = 1 + wob * (math.sin(3 * a + seed) * 0.6 + math.sin(5 * a + seed * 2.1) * 0.4) * (r / rim) ** 2
        return Vector((v.x * w, v.y - (r / rim) ** 3 * wob * rim * (0.6 + 0.6 * math.sin(2 * a + seed * 1.3)), v.z * w))
    deform(ob, f); ob.matrix_world = M; bake_world(ob); decimate(ob, tris); R = M.to_3x3().inverted(); MI = M.inverted(); ga, gb = gill_a or GILL_A, gill_b or GILL_B; c = cap or CAP(1)
    def paint(m, n):
        q = MI @ m; nn = R @ n; r = math.hypot(q.x, q.z)
        if nn.y < -0.2 and r < rim * 0.93: return gb if math.sin(math.atan2(q.z, q.x) * gills) > 0 else ga
        t = max(0, min(1, (r / rim - 0.72) / 0.28)); p = mix(c, mix(c, C(0x1c120c), 0.45), t * 0.8)
        st = 0.5 + 0.5 * math.sin(math.atan2(q.z, q.x) * gills * 0.5 + 4 * math.sin(r * 0.05)); return mix(p, mix(p, C(0x2a120c), 0.3), st * t)
    return ob, paint

def shag(P, c, rx, rz, L, paint, n=14, r=3.0, seed=3, tilt=0.18, gap=None, drop=0.0):
    """A ragged skirt of hanging root and moss round the hips (or a collar round the neck): flat tapering strands. gap: angles left bare (a0, a1)."""
    import random as _r; g = _r.Random(seed)
    for i in range(n):
        a = 2 * math.pi * (i + g.uniform(-0.25, 0.25)) / n
        if gap and gap[0] < a % (2 * math.pi) < gap[1]: continue
        o = Vector((math.cos(a), 0, math.sin(a))); l = L * g.uniform(0.6, 1.15); b = Vector(c) + Vector((o.x * rx, g.uniform(-1, 1) - drop * abs(o.z), o.z * rz)); w = r * g.uniform(0.8, 1.3)
        K = [tuple(b + Vector((0, 3, 0)) - o * 2), tuple(b + o * l * tilt * 0.6 - Vector((0, l * 0.45, 0))), tuple(b + o * l * tilt - Vector((0, l, 0)) + Vector((g.uniform(-2, 2), 0, 0)))]
        P.add(skin(K, [w, w * 0.75, 0.2], sub=1, name='shag'), paint[i % len(paint)] if isinstance(paint, (list, tuple)) else paint, 26)


def face(P, c, w, h, d, paint, eye=(6, 4, 3.6), brow=1.0, cheek=1.0, mouth=(6, 4, -6), teeth=(6, 4.5), nose=1.0, jaw=1.0, neck=None, extra=None, tris=1300, voxel=0.75, sq=2.2, sad=0.0, tooth=None, inside=None, socket=1.0):
    """A sculpted face on part P: a skull of half sizes w, h, d at c, a brow, sunk sockets, cheekbones, a snub nose, an open mouth with
    a jaw under it and hooked teeth. eye (x, y, r) and mouth (half width, half height, y) from c. sad > 0 turns the brow down at the ends."""
    cx, cy, cz = c; ex, ey, er = eye; K = Clay(voxel); inn = inside or flat(MOUTH)
    K.egg(c, (w, h, d), paint, k=0, e=sq)
    zf = lambda x, y: cz + d * max(0.05, 1 - (abs(x) / w) ** sq - (abs(y) / h) ** sq) ** (1 / sq)
    if brow: K.limb([(cx - ex * 1.55, cy + ey + er * (0.95 + sad * -0.9 + 0.35), zf(ex * 1.5, ey) - 0.5), (cx - ex * 0.75, cy + ey + er * (0.95 + sad * 0.2), zf(ex, ey) + er * 0.42), (cx, cy + ey + er * (0.5 + sad * 0.7), zf(0, ey) + er * 0.35), (cx + ex * 0.75, cy + ey + er * (0.95 + sad * 0.2), zf(ex, ey) + er * 0.42), (cx + ex * 1.55, cy + ey + er * (0.95 + sad * -0.9 + 0.35), zf(ex * 1.5, ey) - 0.5)], [er * 0.5 * brow, er * 0.72 * brow, er * 0.62 * brow, er * 0.72 * brow, er * 0.5 * brow], paint, k=er * 0.5)
    if nose: K.limb([(cx, cy + ey, zf(0, ey)), (cx, cy + (ey + mouth[2]) * 0.5, zf(0, 0) + er * 0.55 * nose)], [er * 0.4, er * 0.72 * nose], paint, k=er * 0.6)
    E = []
    for s in (-1, 1):
        z = zf(ex, ey); K.egg((cx + s * ex, cy + ey, z + er * 0.35), (er * 1.12 * socket, er * 0.9 * socket, er * 0.95 * socket), lambda m, n: mix(paint(m, n), BLACK, 0.6), k=er * 0.35, cut=True)
        if cheek: K.egg((cx + s * ex * 1.25, cy + ey - er * 1.75, zf(ex * 1.25, ey - er * 1.7) - er * 0.1), (er * 1.0 * cheek, er * 0.75 * cheek, er * 0.8 * cheek), paint, k=er * 0.7)
        E.append({'at': [cx + s * ex, cy + ey, z - er * 0.35], 'r': er, 'out': [s * min(0.5, ex / w * 0.5), 0.02, 0.93], 's': s})
    mw, mh, my = mouth; zm = zf(0, my)
    if jaw: K.limb([(cx - w * 0.82, cy + my + mh * 0.4, cz + d * 0.2), (cx - mw * 1.05, cy + my - mh * 0.9, zm - d * 0.18), (cx - mw * 0.55, cy + my - mh * 1.55, zm + d * 0.02), (cx + mw * 0.55, cy + my - mh * 1.55, zm + d * 0.02), (cx + mw * 1.05, cy + my - mh * 0.9, zm - d * 0.18), (cx + w * 0.82, cy + my + mh * 0.4, cz + d * 0.2)], [mh * 0.5 * jaw, mh * 0.6 * jaw, mh * 0.62 * jaw, mh * 0.62 * jaw, mh * 0.6 * jaw, mh * 0.5 * jaw], paint, k=mh * 0.5)
    K.egg((cx, cy + my, zm), (mw, mh, d * 0.62), inn, k=0.8, cut=True, e=2.3)
    for q in neck or []: K.limb(q[0], q[1], paint, k=4)
    if extra: extra(K, zf)
    ob, pf = K.build(tris, 'face'); P.add(ob, pf); P.eyes = E; tn, tl = teeth; tp = tooth or flat(TOOTH)
    pj = projector(ob)
    for i in range(tn):
        x = (i / max(1, tn - 1) * 2 - 1) * mw * 0.82; y0 = mh * math.sqrt(max(0.05, 1 - (x / mw) ** 2)); z = zf(x, my) - er * 0.45; L = tl * (1.15 if i in (0, tn - 1) or i % 3 == 1 else 0.72)
        P.add(skin([(cx + x, cy + my + y0 + 1.2, z - 1.2), (cx + x, cy + my + y0 - L * 0.45, z), (cx + x * 0.97, cy + my + y0 - L, z - 0.4)], [tl * 0.27, tl * 0.19, 0.1], sub=1, name='t'), tp, 22)
        if i % 2 == 0 or tn < 5: P.add(skin([(cx + x * 0.86, cy + my - y0 - 1.2, z - 1.4), (cx + x * 0.86, cy + my - y0 + L * 0.7, z - 0.7)], [tl * 0.25, 0.1], sub=1, name='t'), tp, 18)
    return pj
