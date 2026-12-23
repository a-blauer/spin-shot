# (NOTES 410) every ring and necklace, for its picture: jewelry.py [ids] -> parts/jw/<id>.png
import sys; sys.path.insert(0, '/home/claude/dmh-web/tools/menu_art'); from kit import *; import json
ALL = json.load(open(HERE + '/jewels.json')); _A = [a for a in sys.argv[1:] if a[:2] != '--']; ONLY = _A[0].split(',') if _A else None; os.makedirs(HERE + '/parts/jw', exist_ok=True)
MET = {'copper': ('#a9502c', .5), 'iron': ('#737a86', .55), 'silver': ('#a9b8c6', .46), 'gold': ('#eeb02a', .45), 'brass': ('#c08c2c', .5), 'blackiron': ('#45424d', .55)}
def metal(k):
    if k[0] == '#': return cmat(k, .5)
    if k in SOFT: return cmat(SOFT[k][0], SOFT[k][1], glow=1.2 if k == 'fire' else 0, bump=.5 if k in ('oak', 'rock', 'rock2') else 0, scale=12)
    c, r = MET.get(k, ('#8a6a48', .8)); return cmat(c, r, metal=.12) if k in MET else (cmat('#7a5230', .85, bump=.5, scale=14) if k == 'twig' else cmat('#8f887c', .9, bump=.5, scale=8) if k == 'stone' else cmat('#cfcac4', .4, alpha=.55))
def gemm(c, glow=.0, rough=.22):
    k = ('gem', c, glow)
    if k in __import__('kit')._mat: return __import__('kit')._mat[k]
    m = bpy.data.materials.new('gem'); m.use_nodes = True; N, L = nt(m); b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (*[v ** 1.35 * .85 for v in srgb(c)], 1); b.inputs['Roughness'].default_value = rough; b.inputs['Transmission Weight'].default_value = 0; b.inputs['IOR'].default_value = 1.6; b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .12; b.inputs['Emission Color'].default_value = (*srgb(c), 1); b.inputs['Emission Strength'].default_value = .1 + glow; __import__('kit')._mat[k] = m; return m
def tor(x, y, z, R, r, m, rot=(90, 0, 0), sc=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=72, minor_segments=20, location=(x, y, z), rotation=[math.radians(a) for a in rot]); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    if sc: o.scale = sc
    return o
def facet(x, y, z, r, m, sq=1.0, n=8, up=True):   # a cut stone: a table, a crown and a point below
    V, F = [(0, 0, -r * .75)], []; rings = [(r, 0), (r * .96, r * .12), (r * .6, r * .42)]
    for q, h in rings: V += [(q * math.cos(2 * math.pi * (i + .5) / n) * sq, q * math.sin(2 * math.pi * (i + .5) / n), h) for i in range(n)]
    F += [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)]
    for k in range(2): F += [(1 + k * n + i, 1 + k * n + (i + 1) % n, 1 + (k + 1) * n + (i + 1) % n, 1 + (k + 1) * n + i) for i in range(n)]
    F += [tuple(1 + 2 * n + i for i in range(n))]; me = bpy.data.meshes.new('f'); me.from_pydata(V, [], F); me.materials.append(m); o = link(bpy.data.objects.new('f', me)); o.location = (x, y, z); o.rotation_euler = (math.radians(12), 0, 0); return o
def cone(x, y, z, r, h, m, rot=(0, 0, 0), r2=0, n=20): return cyl(x, y, z, r, h, m, rot, n=n, r2=r2)
def setting(x, z, r, M): tor(x, 0, z, r, r * .17, M, (0, 0, 0)); [ball(x + r * math.cos(a), r * math.sin(a), z + r * .16, r * .17, M, n=12) for a in [i * math.pi / 2 + .78 for i in range(4)]]
def prism(x, y, z, r, h, m, rot): o = cyl(x, y, z, r, h, m, rot, n=6); o2 = cone(0, 0, 0, r, r * 1.5, m, (0, 0, 0), n=6); o2.parent = o; o2.location = (0, 0, h / 2 + r * .75); return o
def flat(pts, th, m, loc, rot=(0, 0, 0), bev=.02):   # a shape cut from sheet metal, standing up
    import bmesh; bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, -th / 2, z)) for x, z in pts]); e = bmesh.ops.extrude_face_region(bm, geom=[f]); [setattr(v, 'co', v.co + Vector((0, th, 0))) for v in e['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('fl'); bm.to_mesh(me); bm.free(); me.materials.append(m); o = link(bpy.data.objects.new('fl', me)); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 6; b.limit_method = 'ANGLE'; [setattr(p, 'use_smooth', True) for p in me.polygons]; o.modifiers.new('w', 'WEIGHTED_NORMAL'); return o
def antler(x, z, s, side, m, k=1.0): tube([(x, 0, z), (x + side * .16 * s, 0, z + .3 * s), (x + side * .42 * s, 0, z + .52 * s), (x + side * .4 * s, 0, z + .95 * s)], .045 * s * k, m); tube([(x + side * .2 * s, 0, z + .34 * s), (x + side * .12 * s, 0, z + .66 * s)], .035 * s * k, m); tube([(x + side * .42 * s, 0, z + .55 * s), (x + side * .72 * s, 0, z + .78 * s)], .035 * s * k, m)
def mush(x, y, z, s, c, m=None): cyl(x, y, z + .16 * s, .1 * s, .34 * s, cmat('#f4e8cc', .7), n=20, r2=.075 * s); ball(x, y, z + .3 * s, .3 * s, cmat(c, .25), (1, 1, .72), 32); [ball(x + .24 * s * math.cos(a) * q, y + .24 * s * math.sin(a) * q - .02, z + .3 * s + .2 * s * math.sqrt(max(0, 1 - (q * .82) ** 2)), .045 * s, cmat('#fff6e0', .5), n=10) for a, q in ((-1.6, .55), (-.4, .8), (-2.8, .8), (.9, .7), (2.2, .75), (0, 0))]
def wing(x, z, s, m, side=1): [flat([(0, 0), (.18, .06), (.5 - k * .06, .2 + k * .02), (.62 - k * .1, .34), (.42 - k * .08, .3), (.1, .16)], .05, m, (x, -.04 * k, z + k * .13 * s), (0, -side * (18 + 16 * k), 0 if side > 0 else 180), .012).__setattr__('scale', (s, 1, s)) for k in range(3)]
def leafm(x, y, z, s, c, r=(90, 0, 0), kind='ivy'): leaf((x, y, z), s, c, Euler([math.radians(a) for a in r]), kind)
LOD = 0
from mathutils import Matrix
def rad(a): return math.radians(a)
def loft(x, R, wf, tf, M, n=96, yf=None, e=.34, m=16):   # a band: wf(a) its width, tf(a) its thickness and yf(a) how far to the side, round the circle (a = 0 at the top)
    if LOD: n, m = 14, 6
    V, F = [], []
    for i in range(n):
        a = i / n * 6.2832; w, t, y0 = wf(a) / 2, tf(a) / 2, (yf(a) if yf else 0)
        for j in range(m): b = (j + (.5 if LOD else 0)) / m * 6.2832; c, s_ = math.cos(b), math.sin(b); q = R + math.copysign(abs(c) ** e, c) * t; V.append((x + q * math.sin(a), y0 + math.copysign(abs(s_) ** e, s_) * w, q * math.cos(a)))
    for i in range(n):
        for j in range(m): F.append((i * m + j, i * m + (j + 1) % m, ((i + 1) % n) * m + (j + 1) % m, ((i + 1) % n) * m + j))
    me = bpy.data.meshes.new('l'); me.from_pydata(V, [], F); me.materials.append(M); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = link(bpy.data.objects.new('l', me)); o.modifiers.new('w', 'WEIGHTED_NORMAL'); return o
# ---- the dwarven band: a wide body with a sunk channel, raised rims, and what is worked into the channel
R0 = .6
class Band:
    def __init__(b, x, wide=1.0, R=R0): b.x, b.R, b.k = x, R, wide
    def c(b, a): return max(0, math.cos(a))
    def W(b, a): return (.56 + .3 * b.c(a) ** 2) * b.k
    def T(b, a): return .15 + .07 * b.c(a) ** 3
    def ro(b, a): return b.R + b.T(a) / 2
    def at(b, a, u=0, v=0, h=0, tw=0):   # a place in the channel: a round the ring, u along it, v across it, h out from it, tw turned about its own up
        return Matrix.Translation((b.x, 0, 0)) @ Matrix.Rotation(a, 4, 'Y') @ Matrix.Translation((u, v, b.ro(a) + h)) @ Matrix.Rotation(tw, 4, 'Z')
def bx(M4, sx, sy, sz, m, bev=.012):
    o = box(0, 0, 0, sx, sy, sz, m, bev, seg=1 if LOD else 2); o.matrix_world = M4; return o
def dome(M4, r, m, sc=(1, 1, .7), n=16): o = ball(0, 0, 0, r, m, (1, 1, 1), 8 if LOD else n); o.matrix_world = M4 @ Matrix.Diagonal((*sc, 1)); return o
def pin(M4, r, h, m, n=24, r2=None, bev=.01): o = cyl(0, 0, 0, r, h, m, (0, 0, 0), n if not LOD else min(n, 8), bev, r2); o.matrix_world = M4; return o
RUNE = [[(0, -1, 0, 1), (0, 1, .7, .4), (0, .35, .7, -.25)], [(-.45, -1, -.45, 1), (.45, -1, .45, 1), (-.45, .35, .45, -.35)], [(0, -1, 0, 1), (0, 1, .6, .45), (0, 1, -.6, .45)], [(-.5, -1, .5, 1), (.5, -1, -.5, 1)], [(0, -1, 0, 1), (-.55, .1, 0, -.4), (.55, .1, 0, -.4)], [(-.4, -1, -.4, 1), (-.4, 1, .45, .3), (.45, .3, -.4, -.2), (-.4, -.2, .45, -1)], [(0, 1, -.5, 0), (-.5, 0, 0, -1), (0, 1, .5, 0), (.5, 0, 0, -1)]]
def rune(b, a, g, s, m, h=.012, th=.05):
    for (u0, v0, u1, v1) in RUNE[g % len(RUNE)]: du, dv = (u1 - u0) * s, (v1 - v0) * s; bx(b.at(a, (u0 + u1) / 2 * s, (v0 + v1) / 2 * s, h, math.atan2(dv, du)), math.hypot(du, dv) + th * .6, th, .05, m, .012)
def motif(b, kind, m, m2, spread=(46, 314), seed=1):
    if LOD: spread = (spread[0], 180 + (180 - spread[0]))
    lo, hi = spread; mid = lambda n, pad=0: [rad(lo + pad + (hi - lo - 2 * pad) * (i + .5) / n) for i in range(n)]
    if kind == 'runes': [rune(b, a, i + seed, .17 * b.k, m, .015, .075) for i, a in enumerate(mid(7))]
    if kind == 'knot':
        for q in (0, 1): tube([(b.x + (b.ro(a) + .012 + .035 * math.cos(6 * a + q * math.pi)) * math.sin(a), .15 * b.k * math.sin(6 * a + q * math.pi), (b.ro(a) + .012 + .035 * math.cos(6 * a + q * math.pi)) * math.cos(a)) for a in np.linspace(rad(lo - 8), rad(hi + 8), 60 if LOD else 130)], .065, m, 2 if LOD else 6, False)
    if kind == 'nails': [(bx(b.at(a, 0, 0, .02, rad(45)), .23, .23, .12, m, .05)) for a in mid(8)]
    if kind == 'chevron': [bx(b.at(a, 0, s_ * .085 * b.k, .012, s_ * rad(-42)), .085, .27 * b.k, .07, m, .03) for a in mid(9) for s_ in (-1, 1)]
    if kind == 'scales': [dome(b.at(a + (rad(hi - lo) / 22 if k % 2 else 0), 0, (k - 1) * .125 * b.k, .0), .15, m if (i + k) % 3 else m2, (1, 1, .42)) for i, a in enumerate(mid(11)) for k in range(3)]
    if kind == 'laurel':
        tube([tuple(b.at(a).translation) for a in np.linspace(rad(lo), rad(hi), 40)], .035, m2, 2, False)
        for i, a in enumerate(mid(10)):
            for s_ in (-1, 1): dome(b.at(a, 0, s_ * .1 * b.k, .015, s_ * rad(-38) * (1 if a < math.pi else -1)), .15, m, (.5, 1, .42), 18)
    if kind == 'waves': tube([(b.x + (b.ro(a) + .012) * math.sin(a), .12 * b.k * math.sin(7 * a), (b.ro(a) + .012) * math.cos(a)) for a in np.linspace(rad(lo - 5), rad(hi + 5), 100)], .065, m, 3, False)
    if kind == 'bricks': [bx(b.at(a + (rad(hi - lo) / 18 if k % 2 else 0), 0, (k - .5) * .2 * b.k, .0), .24, .17 * b.k, .1, m if (i * 3 + k) % 4 else m2, .045) for i, a in enumerate(mid(9)) for k in range(2)]
    if kind == 'gears':
        for i, a in enumerate(mid(6)): pin(b.at(a, 0, 0, .01), .15, .08, m, bev=.02); pin(b.at(a, 0, 0, .05), .065, .06, m2, bev=.02); [bx(b.at(a, 0, 0, .01, q * math.pi / 3 + i * .5) @ Matrix.Translation((.16, 0, 0)), .09, .09, .08, m, .02) for q in range(6)]
    if kind == 'gems': [(pin(b.at(a, 0, 0, .0), .17, .07, m, bev=.03), dome(b.at(a, 0, 0, .03), .12, m2, (1, 1, .8), 24)) for i, a in enumerate(mid(7))]
    if kind == 'teeth': [bx(b.at(a, 0, s_ * .15 * b.k, .0, rad(45)), .18, .18, .1, m if s_ > 0 else m2, .03) for a in mid(10) for s_ in (-1, 1)]
    if kind == 'dimples': [dome(b.at(a + (rad(hi - lo) / 22 if k % 2 else 0), 0, (k - .5) * .17 * b.k, -.01), .075, m, (1, 1, .6), 16) for a in mid(11) for k in range(2)]
    if kind == 'thorns': [pin(b.at(a, 0, v * b.k, .1), .09, .28, m, 16, .004, .02) for i, a in enumerate(mid(9)) for v in ((-.1, .1) if i % 2 else (0,))]
    if kind == 'grooves': [loft(b.x, b.ro(0) - .0, lambda a: .1, lambda a: .08, m, yf=lambda a, v=v: v * b.k, e=.8) for v in (-.1, .1)]
def ring(x, sp, G, wide=1.0, R=R0, head=True, spread=None, seed=1):
    M1, M2, ch, mo, mc, mc2 = (metal(sp[0]), metal(sp[1]), chan(sp[2]), sp[3], metal(sp[4]) if sp[4] in MET or sp[4] in SOFT else gemm(sp[4], .25), metal(sp[5]) if sp[5] in MET or sp[5] in SOFT else gemm(sp[5], .1)); b = Band(x, wide, R)
    loft(x, R, lambda a: b.W(a) - .06, b.T, ch)
    if not LOD: loft(x, R - .055, lambda a: b.W(a) - .02, lambda a: b.T(a) * .75, M1)
    for s_ in (-1, 1): loft(x, R + .022, lambda a: .19, lambda a: b.T(a) + .1, M2 if sp[6] else M1, yf=lambda a, s_=s_: s_ * (b.W(a) / 2 - .02), e=.62)
    if not LOD: [ball(x + (R + .02) * math.sin(a), -(b.W(a) / 2 + .06), (R + .02) * math.cos(a), .062, M1 if sp[6] else M2, (1, .7, 1), 16) for a in [(i + .5) / 10 * 6.2832 for i in range(10)]]
    motif(b, mo, mc, mc2, spread or (48, 312), seed)
    if head:
        for s_ in (-1, 1): bx(b.at(s_ * rad(42)), .2, b.W(.7) + .16, .22, M1, .07)
    return b
def plinth(kind, M1, M2, z, k=1.0):   # the stepped seat the stone or the figure sits in, beaded round the edge
    n = {'oct': 8, 'hex': 6, 'round': 48, 'square': 4}[kind]; tw = math.pi / n if n != 48 else 0; r = .44 * k * (1.12 if n == 4 else 1)
    for q, h, zz, m in ((1.06, .2, .0, M1), (.82, .16, .13, M2)): o = cyl(0, 0, z + zz, r * q, h, m, (0, 0, 0), n if not LOD else min(n, 12), .05); o.rotation_euler = (0, 0, tw)
    return z + .2
def claws(M, z, r, h=.26):
    for i in range(4): a = math.pi / 4 + i * math.pi / 2; tube([(r * 1.12 * math.cos(a), r * 1.12 * math.sin(a), z - .06), (r * 1.2 * math.cos(a), r * 1.2 * math.sin(a), z + h * .55), (r * .86 * math.cos(a), r * .86 * math.sin(a), z + h)], .075, M, 3 if LOD else 6)
SOFT = {'oak': ('#7a4c28', .75), 'moss': ('#6a8a34', .85), 'bone': ('#ecdcb4', .5), 'leaf': ('#7fa63a', .6), 'fire': ('#ff8a30', .4), 'rock': ('#8f887c', .85), 'rock2': ('#6f685e', .85), 'cord': ('#6a3a20', .8)}
def chan(c): return metal(c) if c in MET or c in SOFT else cmat(c, .6)   # what fills the channel: a metal, or enamel of a colour
def _x(): pass
def flamey(x, y, z, r, h, m, lean=0):   # a fat drop of fire
    V, F, n, k = [], [], 24, 16
    for i in range(k + 1):
        t = i / k; q = r * math.sin(math.pi * min(1, t ** .62)) ** .9 if 0 < t < 1 else 0
        for j in range(n): a = j / n * 6.2832; V.append((q * math.cos(a) + lean * t * t * h, q * math.sin(a), h * t))
    for i in range(k):
        for j in range(n): F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    me = bpy.data.meshes.new('fl'); me.from_pydata(V, [], F); me.materials.append(m); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = link(bpy.data.objects.new('fl', me)); o.location = (x, y, z); return o
def fit(pad=1.1):   # what the camera should frame
    bpy.context.view_layer.update(); D = bpy.context.evaluated_depsgraph_get(); lo, hi = Vector((9, 9, 9)), Vector((-9, -9, -9))
    for o in bpy.context.scene.objects:
        if o.type not in ('MESH', 'CURVE'): continue
        E = o.evaluated_get(D); me = E.to_mesh(); A = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', A); A = A.reshape(-1, 3) @ np.array(E.matrix_world)[:3, :3].T + np.array(E.matrix_world)[:3, 3]; lo = Vector(np.minimum(lo, A.min(0))); hi = Vector(np.maximum(hi, A.max(0))); E.to_mesh_clear()
    return (lo.x + hi.x) / 2, (lo.z + hi.z) / 2, max(hi.x - lo.x, hi.z - lo.z) * pad
def grow(before, k, z):   # everything made since `before`, k times the size about a point on the band
    P_ = Vector((0, 0, z))
    for o in list(bpy.context.scene.objects):
        if o in before or o.parent or o.type not in ('MESH', 'CURVE'): continue
        o.location = P_ + (o.location - P_) * k; o.scale = o.scale * k
# metal, second metal, channel, what is worked into it, its colour, a second colour, rims in the second metal; the seat (or none); how big the top is
SPEC = {
 'r_heart': ('gold', '#a8281c', '#7a1c18', 'laurel', 'leaf', 'gold', 1, 'round', 1.35), 'r_iron': ('iron', 'blackiron', 'blackiron', 'nails', 'silver', 'iron', 1, 'plate', 1),
 'r_ward': ('silver', '#2a6a96', '#1f5a86', 'waves', 'silver', '#a8dcf0', 1, 'oct', 1.35), 'r_swift': ('silver', 'gold', '#1f5a5a', 'chevron', 'silver', 'gold', 1, 'hex', 1.6),
 'r_hands': ('brass', '#8a2c2c', '#5a2a1a', 'dimples', 'brass', 'copper', 1, 'hex', 1.35), 'r_match': ('oak', 'blackiron', '#2a1a12', 'runes', 'fire', 'iron', 1, 'round', 1.3),
 'r_clock': ('brass', '#2f5a5a', '#2c2420', 'gears', 'brass', 'copper', 1, 'round', 1.35), 'r_casing': ('brass', 'copper', 'brass', 'grooves', 'copper', 'brass', 1, 'square', 1.35),
 'r_hearth': ('gold', '#4a4048', '#2a2420', 'bricks', 'rock', '#a8502a', 1, 'square', 1.55), 'r_snow': ('silver', '#3a7ab0', '#2a6a9a', 'knot', 'silver', '#c8f0ff', 1, 'oct', 1.55),
 'r_tortoise': ('brass', 'brass', '#2f4a24', 'scales', '#5f8a3a', '#8aa850', 0, 'round', 1.35), 'r_twig': ('oak', '#5f7a2e', '#4a2e18', 'laurel', 'leaf', 'gold', 1, 'round', 1.4),
 'r_acorn': ('copper', '#6a4424', '#4a2e18', 'knot', 'gold', 'copper', 1, 'hex', 1.35), 'r_clover': ('silver', 'gold', '#1f5a2e', 'knot', 'silver', 'gold', 1, 'square', 1.45),
 'r_copper': ('copper', '#3a4a5a', '#2a1c18', 'chevron', 'copper', 'gold', 1, 'oct', 1.55), 'r_amber': ('gold', '#8a4414', '#5a2a10', 'knot', 'gold', 'copper', 1, 'round', 1.5),
 'r_moss': ('iron', 'silver', '#2f4a24', 'knot', 'silver', 'moss', 0, 'oct', 1.5), 'r_lantern': ('brass', 'iron', '#1c1a22', 'runes', '#ffd060', 'brass', 1, 'hex', 1.4),
 'r_brass': ('iron', 'rock', '#4a5660', 'waves', 'silver', '#c8d8e0', 1, 'round', 1.3), 'r_jade': ('silver', 'gold', '#2f5a24', 'gems', 'silver', '#9ad86a', 1, 'round', 1.35),
 'r_crystal': ('silver', 'gold', '#14343c', 'runes', '#5fe0ff', 'silver', 1, 'hex', 1.4), 'r_silver': ('silver', 'copper', '#5a1c1c', 'chevron', 'silver', 'copper', 0, 'square', 1.3),
 'r_garnet': ('gold', '#2a2420', '#1e1a18', 'dimples', 'bone', 'gold', 1, 'square', 1.35), 'r_bramble': ('oak', 'blackiron', '#3a2430', 'thorns', 'blackiron', 'oak', 1, 'round', 1.4),
 'r_dandelion': ('copper', '#5f7a2e', '#4a5a1e', 'laurel', 'leaf', 'gold', 1, 'round', 1.4), 'r_magpie': ('blackiron', 'silver', '#1c2a4a', 'gems', 'silver', '#5fc0ff', 1, 'oct', 1.25),
 'r_hare': ('copper', '#3f7a6a', '#5a3a1e', 'laurel', 'gold', 'copper', 1, 'round', 1.4), 'r_smoke': ('silver', 'iron', '#5a5660', 'waves', 'silver', '#e6e2de', 1, 'round', 1.3),
 'r_badger': ('iron', 'silver', '#1c1a20', 'teeth', 'silver', 'iron', 1, 'square', 1.35), 'r_hawk': ('gold', '#2f4a6a', '#5a2a14', 'chevron', 'gold', 'copper', 1, 'hex', 1.6),
 'r_lark': ('silver', '#2f6aa6', '#1f4a86', 'chevron', 'silver', 'gold', 1, 'hex', 1.6), 'r_weasel': ('copper', '#2f5a4a', '#4a2414', 'knot', 'copper', 'gold', 1, 'round', 1.35),
 'r_bear': ('blackiron', 'copper', '#5a1a12', 'teeth', 'copper', 'blackiron', 1, 'square', 1.35), 'r_heron': ('silver', '#2f7a86', '#1f5a6a', 'waves', 'silver', '#8ac8d8', 1, 'round', 1.35),
 'r_stag': ('gold', '#3a5a2a', '#3a4a1e', 'runes', 'gold', 'copper', 1, 'hex', 1.5), 'r_owl': ('brass', '#4a5a2a', '#3a2414', 'scales', 'brass', 'copper', 1, 'round', 1.4),
 'r_fox': ('copper', '#3a2a26', '#7a2a14', 'chevron', 'gold', 'copper', 1, 'round', 1.4), 'r_robin': ('gold', '#4a8a9a', '#7a2414', 'runes', 'gold', 'copper', 1, 'oct', 1.5),
 'r_mole': ('iron', 'copper', '#2a2220', 'nails', 'copper', 'iron', 0, 'round', 1.35), 'r_ember': ('blackiron', 'copper', '#1c1418', 'runes', 'fire', 'copper', 0, 'oct', 1.35),
 # earrings (NOTES 412): the same bands, a charm hung from each
 'n_heart': ('gold', '#a8281c', '#7a1c18', 'laurel', 'leaf', 'gold', 0), 'n_iron': ('iron', 'blackiron', '#4a1c18', 'nails', 'silver', 'iron', 1), 'n_dew': ('silver', '#2a6a96', '#1f5a86', 'waves', 'silver', '#a8dcf0', 0),
 'n_vale': ('iron', 'copper', '#6a3a1c', 'chevron', 'silver', 'copper', 0), 'n_wood': ('oak', '#5f7a2e', '#3a5a24', 'laurel', 'leaf', 'gold', 1), 'n_works': ('brass', 'copper', '#4a2414', 'dimples', 'brass', 'copper', 0),
 'n_hill': ('silver', '#2a7a8a', '#14404a', 'runes', '#5fe0ff', 'silver', 0), 'n_rot': ('gold', '#6a4424', '#4a3a1c', 'waves', 'gold', 'copper', 0), 'n_candle': ('brass', '#8a2c2c', '#7a2a1c', 'gems', 'brass', '#ffd060', 0),
 'n_bell': ('brass', 'oak', '#5a2a1a', 'nails', 'brass', 'copper', 0), 'n_egg': ('oak', 'copper', '#1f6a6a', 'knot', 'gold', 'copper', 0), 'n_lode': ('iron', '#a8281c', '#2a2220', 'teeth', 'silver', '#c8281c', 0),
 'n_king': ('gold', '#7a1f18', '#6a1420', 'runes', 'gold', 'copper', 0),
 'r2_toad': ('gold', '#a8281c', '#7a1c18', 'laurel', 'leaf', 'gold', 1), 'r2_bridge': ('iron', 'copper', '#3a362e', 'bricks', 'rock', 'rock2', 0), 'r2_specs': ('gold', '#2f5a6a', '#1f4a5a', 'knot', 'gold', 'copper', 1),
 'r2_bellows': ('brass', '#5a2a1a', '#5a2414', 'runes', 'fire', 'brass', 1), 'r2_moon': ('silver', '#24386a', '#1c2a5a', 'waves', 'silver', '#c8e8ff', 1),
 'r3_stag': ('gold', '#7a1f18', '#5a1a14', 'runes', 'gold', 'copper', 1), 'r3_wyrm': ('blackiron', 'copper', '#2a1418', 'scales', 'iron', '#a83a18', 1), 'r3_court': ('gold', '#4a7a2e', '#2f5a24', 'laurel', 'leaf', 'gold', 1) }
def top(t, look, M, z=.74, x=0):
    c, G = look['gem'], gemm(look['gem']); W = cmat('#fff6e0', .5)
    if t == 'cab': setting(x, z + .06, .25, M); ball(x, 0, z + .12, .25, G, (1, 1, .82), 40)
    elif t == 'facet': setting(x, z + .08, .27, M); facet(x, 0, z + .14, .3, G)
    elif t == 'drop': setting(x, z + .06, .22, M); ball(x, 0, z + .16, .24, G, (.92, .92, 1.05), 40); cone(x, 0, z + .44, .12, .2, G, r2=.0)
    elif t == 'wing': wing(x - .06, z - .02, .95, cmat(c, .35, metal=.3), 1); wing(x + .06, z - .02, .95, cmat(c, .35, metal=.3), -1); ball(x, -.08, z + .06, .1, M, n=20)
    elif t == 'thimble': cyl(x, 0, z + .2, .25, .42, M, n=40, bev=.03, r2=.2); [ball(x + .235 * math.cos(a) * (1 - .1 * k), .235 * math.sin(a) * (1 - .1 * k), z + .14 + .11 * k, .022, cmat('#8a6018', .5, metal=.12), n=8) for k in range(3) for a in np.linspace(0, 6.28, 15)[:-1] + k * .2]
    elif t in ('flame', 'ember'): [flamey(x + dx, dy, z + .1, r, h, gemm(q, 1.6 if q != c else .9), le) for dx, dy, r, h, q, le in ((0, .03, .2, .62, c, 0), (-.13, -.06, .12, .36, '#ffb030', -.25), (.12, -.08, .11, .32, '#ffd060', .25))]; cyl(x, 0, z + .08, .23, .14, cmat('#5a2a18' if t == 'flame' else '#3a3640', .6), n=24, bev=.03)
    elif t == 'gear': cyl(x, 0, z + .26, .24, .13, M, (90, 0, 0), 40, .02); [box(x + .28 * math.sin(a), 0, z + .26 + .28 * math.cos(a), .11, .13, .12, M, .015, (0, math.degrees(a), 0)) for a in [i * math.pi / 4 for i in range(8)]]; cyl(x, -.05, z + .26, .1, .1, gemm('#c8281c'), (90, 0, 0), 24)
    elif t == 'shellback': ball(x, 0, z + .04, .34, cmat(c, .35), (1.05, .9, .72), 32); [ball(x + dx, -.18 * (1 if dz < .2 else .6), z + .04 + dz, .085, cmat('#8aa850' if c == '#5f7a3a' else '#7a6a58', .35), (1, .5, 1), 14) for dx, dz in ((0, .2), (-.18, .12), (.18, .12), (-.09, .02), (.09, .02))]; ball(x + .36, -.05, z + .02, .09, cmat('#a8b060' if c == '#5f7a3a' else '#5a4a40', .5), n=16)
    elif t == 'leaf': leafm(x - .16, -.05, z + .18, .5, '#6a9a34', (70, -28, 0), 'oak'); leafm(x + .18, -.05, z + .2, .5, '#8ab84a', (70, 30, 0), 'oak'); ball(x, -.08, z + .06, .07, cmat('#c8281c', .3), n=14)
    elif t == 'acorn': ball(x, 0, z + .24, .2, cmat('#c08a48', .3), (1, 1, 1.25), 32); ball(x, 0, z + .37, .23, cmat('#6a4424', .8, bump=.6, scale=20), (1, 1, .6), 32); cyl(x, 0, z + .55, .03, .14, cmat('#4a3018'), n=10)
    elif t == 'clover': [ball(x + .15 * math.cos(a), -.03, z + .24 + .15 * math.sin(a), .145, gemm(c, .05, .2), (1, .45, 1), 24) for a in [math.pi / 4 + i * math.pi / 2 for i in range(4)]]; ball(x, -.09, z + .24, .06, M, n=14)
    elif t == 'lantern': cyl(x, 0, z + .26, .16, .3, gemm(c, 2.4), n=8); cyl(x, 0, z + .08, .2, .07, M, n=8, bev=.01); cyl(x, 0, z + .46, .21, .13, M, n=8, r2=.06); tor(x, 0, z + .58, .07, .02, M); [cyl(x + .18 * math.cos(a), .18 * math.sin(a), z + .26, .018, .32, M, n=8) for a in [i * math.pi / 2 + .5 for i in range(4)]]
    elif t == 'stone': ball(x, 0, z + .08, .36, cmat(c, .5, bump=.25, scale=5), (1.1, .9, .5), 32); [tor(x, 0, z + .16, q, .012, cmat('#c8d4dc', .4), (0, 0, 0)) for q in (.12, .2, .28)]
    elif t == 'spores': [ball(x + dx, dy, z + .14 + dz, r, gemm(c, .35), n=20) for dx, dy, dz, r in ((0, 0, .1, .2), (-.24, -.04, .02, .13), (.23, -.03, .03, .14), (-.12, -.12, .3, .09), (.15, -.1, .32, .075), (.3, -.06, .3, .05), (-.32, -.05, .26, .055))]
    elif t == 'crystal': [prism(x + dx, dy, z + .12 + h / 2, r, h, gemm(c, .3), (0, a, 0)) for dx, dy, r, h, a in ((0, 0, .12, .42, 0), (-.17, -.03, .085, .28, -22), (.17, -.02, .09, .3, 24), (.05, -.12, .06, .16, 8))]; tor(x, 0, z + .06, .22, .05, M, (0, 0, 0))
    elif t == 'needle': o = flat([(0, 0), (.06, .1), (.09, .42), (.05, .72), (0, .8), (-.05, .72), (-.09, .42), (-.06, .1)], .08, M, (x, 0, z - .06)); ball(x, -.03, z + .46, .05, cmat('#1a1410', .8), (.7, 1.5, 1.6), 16); tube([(x, -.08, z + .46), (x - .22, -.06, z + .36), (x - .3, -.04, z + .1), (x - .12, -.06, z - .04)], .018, cmat('#c8281c', .8))
    elif t == 'domino': box(x, -.02, z + .24, .5, .16, .72, cmat('#f6ecd2', .3), .05, (0, 18, 0)); [ball(x + (dx * math.cos(.314) + dz * math.sin(.314)), -.11, z + .24 + (-dx * math.sin(.314) + dz * math.cos(.314)), .045, cmat('#1e1a18', .5), (1, .4, 1), 14) for dx, dz in ((-.13, .25), (.13, .07), (0, .16), (-.13, -.07), (.13, -.07), (-.13, -.25), (.13, -.25))]; o = box(x, -.1, z + .24, .4, .02, .03, cmat('#1e1a18'), .004, (0, 18, 0))
    elif t == 'berry': [ball(x + dx, dy, z + .16 + dz, .095, gemm(c, .05, .15), n=16) for dx, dy, dz in ((0, -.1, .0), (-.1, -.06, .08), (.1, -.06, .08), (0, -.08, .17), (-.08, 0, .2), (.09, 0, .2), (0, 0, .29))]; leafm(x - .24, -.02, z + .1, .34, '#5c7a2e', (80, -40, 0)); leafm(x + .25, -.02, z + .1, .34, '#7f9a3e', (80, 40, 0))
    elif t == 'puff':
        R2 = random.Random(5); cyl(x, 0, z + .1, .03, .3, cmat('#7fa63a'), n=10); ball(x, 0, z + .36, .06, cmat('#a88a5c'), n=14)
        for _ in range(22 if LOD else 90): v = Vector((R2.gauss(0, 1), R2.gauss(0, 1), R2.gauss(0, 1))).normalized(); tube([(x + v.x * .05, v.y * .05, z + .36 + v.z * .05), (x + v.x * .29, v.y * .29, z + .36 + v.z * .29)], .004, W, 4, False); ball(x + v.x * .3, v.y * .3, z + .36 + v.z * .3, .04 if LOD else .02, cmat('#ffffff', .8, glow=.2), n=8)
    elif t == 'eye': ball(x, 0, z + .16, .26, cmat('#f4ecd8', .15), (1.15, .8, .85), 32); ball(x, -.13, z + .17, .14, gemm(c), (1, .7, 1), 28); ball(x, -.21, z + .17, .065, cmat('#0c0a0c', .1), (1, .6, 1), 18); [tor(x, -.0, z + .16, .3, .035, M, (90, 0, 0), (1.1, .8, 1))]
    elif t in ('ears', 'tail'):
        f = cmat(c, .55); ball(x, 0, z + .1, .24, f, (1, .85, .8), 28)
        if t == 'ears': fox = c == '#e8782a'; [flat([(-.1, 0), (.1, 0), (.09, .22 if fox else .42), (0, .36 if fox else .62), (-.09, .22 if fox else .42)], .09, f, (x + s * .13, 0, z + .22), (0, s * (16 if fox else 10), 0), .035) for s in (-1, 1)]; [flat([(-.05, .03), (.05, .03), (.04, .2 if fox else .38), (0, .28 if fox else .5), (-.04, .2 if fox else .38)], .04, cmat('#3a2018' if fox else '#e8a8a0', .7), (x + s * .13, -.05, z + .22), (0, s * (16 if fox else 10), 0), .01) for s in (-1, 1)]
        else: tube([(x + .1, .0, z + .1), (x + .42, 0, z + .1), (x + .48, 0, z + .42), (x + .2, 0, z + .56)], .09, f); ball(x + .18, 0, z + .57, .1, cmat('#fff2dc', .6), n=16); [ball(x + s * .11, 0, z + .28, .07, f, n=14) for s in (-1, 1)]
        [ball(x + s * .09, -.18, z + .14, .035, cmat('#120c08', .1), n=12) for s in (-1, 1)]; ball(x, -.22, z + .05, .045, cmat('#3a2018', .3), n=12)
    elif t == 'head': cyl(x, -.06, z + .2, .3, .16, M, (62, 0, 0), n=48, bev=.02); tor(x, -.1, z + .235, .25, .025, M, (62 - 0, 0, 0)); cyl(x, -.135, z + .245, .1, .05, cmat('#c8693a', .25, metal=.12), (62, 0, 0), n=28, bev=.01)
    elif t == 'smoke': [tor(x + .03 * k, 0, z + .1 + .13 * k, .3 - .07 * k, .075 - .008 * k, cmat(['#d0ccc8', '#e6e2de', '#f4f0ec'][k], .6, glow=.1), (0, 8 * k, 0)) for k in range(3)]
    elif t == 'claws': box(x, -.02, z - .02, .56, .34, .14, M, .05); [cone(x + dx, -.2, z + .12, .06, .42, cmat(c, .25), (38, 0, 0), n=16) for dx in (-.18, 0, .18)]
    elif t == 'reeds': [cyl(x + dx, dy, z + .2 + h / 2, .018, h, cmat('#7f9a3e'), (0, a, 0), n=8) for dx, dy, h, a in ((-.12, 0, .5, -8), (0, -.03, .62, 0), (.13, 0, .46, 10))]; [ball(x + dx, dy, z + h, .055, cmat('#7a4a26', .8), (1, 1, 2.2), 16) for dx, dy, h in ((-.155, 0, .64), (0, -.03, .78), (.17, 0, .6))]; ball(x, 0, z + .08, .22, gemm(c), (1.2, 1, .45), 28)
    elif t == 'antlers': [antler(x + s * .05, z + .08, .8, s, cmat('#e8d2a8', .5)) for s in (-1, 1)]; ball(x, -.04, z + .1, .12, gemm('#7fa63a'), n=24)
    elif t == 'eyes': [(tor(x + s * .17, -.02, z + .2, .17, .045, M), ball(x + s * .17, -.02, z + .2, .15, gemm(c, .4), (1, .7, 1), 28), ball(x + s * .17, -.13, z + .2, .065, cmat('#0c0a0c', .1), (1, .6, 1), 16)) for s in (-1, 1)]; cone(x, -.12, z + .07, .05, .13, cmat('#e8a030', .4), (150, 0, 0), n=10); [cone(x + s * .25, 0, z + .42, .06, .16, M, (0, s * 24, 0)) for s in (-1, 1)]
def grand(t, look, M, xs, z=.82):
    c = look['gem']; X0, X1 = xs[0], xs[-1]; w = X1 - X0
    if t == 'toadstools': mush(X0 * .72, 0, z + .04, 1.55, c); mush(X1 * .8, -.05, z + .02, 1.1, '#e8a030'); mush(.08, -.2, z + .06, .7, c); leafm(-.95, -.12, z + .02, .36, '#7f9a3e', (80, -50, 0)); leafm(1.0, -.12, z + .0, .36, '#5c7a2e', (80, 50, 0))
    elif t == 'bridge':
        st = [cmat(q, .9, bump=.6, scale=7) for q in ('#8f887c', '#a39b8c', '#7a746a')]; [box(x, 0, .84 + .32 * math.cos(x * 1.25), .31, .5, .3, st[i % 3], .05, (0, math.degrees(math.atan(.37 * math.sin(x * 1.25))), 0)) for i, x in enumerate(np.linspace(-1.25, 1.25, 9))]; [box(x, -.18, 1.08 + .32 * math.cos(x * 1.25), .16, .1, .16, st[(i + 1) % 3], .03) for i, x in enumerate(np.linspace(-1.2, 1.2, 8))]; ball(0, -.12, .74, .27, cmat('#5f7a4a', .7), (1.1, .9, .85), 28); [ball(s * .11, -.34, .8, .055, gemm('#ffd040', 2.5), n=14) for s in (-1, 1)]; ball(0, -.38, .7, .085, cmat('#7a8f5a', .6), n=16); [leafm(x, -.29, .84, .3, q, (92, a, 0)) for x, q, a in ((-.9, '#7fa63a', 20), (.95, '#5c7a2e', -30), (-.55, '#5c7a2e', 100))]
    elif t == 'specs': [(tor(s * .5, -.08, z + .34, .38, .06, M), ball(s * .5, -.06, z + .34, .35, gemm(c, .1, .03), (1, .22, 1), 40)) for s in (-1, 1)]; tube([(-.14, -.08, z + .4), (0, -.1, z + .5), (.14, -.08, z + .4)], .05, M); [ball(s * .88, -.08, z + .4, .08, gemm('#c8281c'), n=16) for s in (-1, 1)]
    elif t == 'bellows': [flat([(-.78 + .0, 0), (-.5, .26), (.3, .2), (.6, .05), (.3, -.1), (-.5, -.16)], .12, cmat('#7a4a26', .5), (0, dy, z + .28), (0, -4 * k, 0), .03) for k, dy in ((1, -.16), (-1, .16))]; [box(-.2 + i * .12, 0, z + .32, .06, .3 + .02 * (i % 2), .3 - .03 * abs(i - 2), cmat('#a8502a', .8), .02) for i in range(6)]; cone(.82, 0, z + .33, .1, .4, M, (0, 90, 0), r2=.05); ball(1.1, 0, z + .33, .09, gemm('#ff9a30', 3), n=16); [ball(x, -.25, z + .3, .035, M, n=10) for x in (-.6, -.3, .1, .35)]
    elif t == 'moon':
        flat([(.42 * math.cos(a), .42 * math.sin(a)) for a in np.linspace(math.radians(60), math.radians(300), 24)] + [(.17 + .33 * math.cos(a), .33 * math.sin(a)) for a in np.linspace(math.radians(270), math.radians(90), 20)], .16, cmat('#f0e8c8', .2, metal=.4, glow=.12), (-.42, -.04, z + .46), (0, 20, 0), .04); tor(.6, 0, z + .12, .42, .06, M, (14, 0, 0)); ball(.6, 0, z + .12, .4, gemm(c, .2, .03), (1, 1, .22), 40); [ball(.6 + dx, -.12, z + .2, .028, W2, n=8) for W2 in [cmat('#ffffff', .3, glow=1.0)] for dx in (-.14, .05, .2)]
    elif t == 'bigantlers': [antler(s * .2, z + .36, 1.9, s, M, 1.25) for s in (-1, 1)]; [ball(s * .42, .02, z + .5, .13, cmat('#8a5a30', .5), (1.6, .6, .8), 18) for s in (-1, 1)]; ball(0, -.02, z + .34, .42, cmat('#8a5a30', .5), (1, .9, 1.15), 32); [ball(s * .18, -.34, z + .46, .07, cmat('#120c08', .1), n=14) for s in (-1, 1)]; ball(0, -.3, z + .16, .24, cmat('#c89a68', .6), (1, .9, .8), 22); ball(0, -.5, z + .22, .1, cmat('#2a1a10', .2), n=16); [(setting(s * 1.35, z + .06, .23, M), facet(s * 1.35, 0, z + .12, .26, gemm(c))) for s in (-1, 1)]
    elif t == 'wyrm':
        pts = [(x, -.06 + .06 * math.sin(x * 3), z + .22 + .16 * math.sin(x * 3.1)) for x in np.linspace(-1.75, 1.3, 26)]; m = cmat('#3a3440', .3, metal=.7)
        [ball(p[0], p[1], p[2], .2 + .07 * math.sin(i / 25 * math.pi) - .1 * (1 - min(1, i / 8)), m, n=20) for i, p in enumerate(pts)]; [cone(p[0], p[1], p[2] + .26, .07, .22, gemm(c, 1.0), n=10) for p in pts[4::3]]; ball(1.55, -.1, z + .42, .3, m, (1.3, .9, .85), 28); [ball(1.66, -.1 + s * .2, z + .54, .06, gemm('#ffd040', 3), n=12) for s in (-1, 1)]; [cone(1.36, -.1 + s * .16, z + .74, .06, .32, cmat('#e8d2a8', .4), (0, -40, 0), n=12) for s in (-1, 1)]; cone(1.95, -.1, z + .36, .1, .3, gemm('#ff9a30', 3), (0, 90, 0), n=12)
    elif t == 'court':
        mush(0, 0, z + .02, 1.9, c); mush(-1.25, 0, z, 1.35, '#e8a030'); mush(1.25, 0, z, 1.35, '#6a9a3e'); [ball(.0 + .24 * math.cos(a), .24 * math.sin(a), z + 1.02, .05, M, n=12) for a in np.linspace(0, 6.28, 9)[:-1]]; tor(0, 0, z + .96, .24, .05, M, (0, 0, 0)); [cone(.24 * math.cos(a), .24 * math.sin(a), z + 1.12, .05, .2, M, n=10) for a in np.linspace(0, 6.28, 7)[:-1]]; mush(-.62, -.22, z + .06, .6, c); mush(.62, -.22, z + .06, .6, c)
def neck(look, M):
    b, t, c, G = look['band'], look['top'], look['gem'], gemm(look['gem']); arc = lambda q: (1.12 * math.sin(q), -.1 * math.cos(q), .92 - 1.18 * math.cos(q) ** 1 if False else .55 - 1.0 * math.cos(q)); A = np.linspace(-2.15, 2.15, 60)
    if b == 'cord': [tube([tuple(Vector(arc(q)) + Vector((.05 * math.cos(11 * q + k * 3.1416) * math.cos(q), .05 * math.sin(11 * q + k * 3.1416), .05 * math.cos(11 * q + k * 3.1416) * math.sin(q)))) for q in np.linspace(-2.15, 2.15, 90)], .07, cmat('#6a3a20', .8), 4, False) for k in (0, 1)]; [ball(*arc(q), .15, cmat(z, .5), n=18) for q, z in ((-.42, '#c8281c'), (.42, '#c8281c'), (-.62, '#f0c050'), (.62, '#f0c050'), (-.82, '#5a8a9a'), (.82, '#5a8a9a'))]
    elif b == 'beads': [ball(*arc(q), .13 + .025 * (i % 2), gemm('#e8f4f8' if i % 2 else c), n=16) for i, q in enumerate(np.linspace(-2.15, 2.15, 21))]
    else:
        n = 19 if b == 'chain' else 14; R_ = .13 if b == 'chain' else .18
        for i, q in enumerate(np.linspace(-2.15, 2.15, n)): p = arc(q); tor(p[0], p[1], p[2], R_, R_ * .36, M, (90, 0, 0), (1.35, 1, .8)).rotation_euler = Euler((math.radians(90 if i % 2 else 20), math.radians(-90 if False else 0), 0)) if False else Euler((math.radians(90 if i % 2 else 25), -q, 0))
    z = -.5; tor(0, -.12, z + .02, .13, .05, M); B6 = set(bpy.context.scene.objects)
    if t == 'heart': P_ = [(16 * math.sin(a) ** 3 / 40, (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) / 40) for a in np.linspace(0, 6.2832, 41)[:-1]]; flat(P_, .3, M, (0, -.1, z - .5), bev=.09).scale = (1.25, 1, 1.25); flat(P_, .4, G, (0, -.2, z - .5), bev=.17).scale = (.98, 1, .98)
    elif t == 'shield': P_ = [(-.42, .42), (.42, .42), (.42, 0), (.28, -.32), (0, -.55), (-.28, -.32), (-.42, 0)]; flat(P_, .16, M, (0, -.1, z - .5), bev=.05).scale = (1.15, 1, 1.15); [ball(x * .95, -.22, z - .5 + y * .95, .05, cmat('#f0f2f6', .15, metal=.12), n=12) for x, y in ((-.36, .36), (.36, .36), (0, .36), (-.36, 0), (.36, 0), (0, -.46), (-.22, -.26), (.22, -.26))]; ball(0, -.2, z - .46, .17, M, (1, .6, 1), 24)
    elif t == 'drop': ball(0, -.12, z - .5, .33, G, (1, .8, 1), 40); cone(0, -.12, z - .15, .2, .5, G, r2=.02); cyl(0, -.12, z + -.0, .07, .14, M, n=16)
    elif t == 'horseshoe': tube([(.36 * math.sin(a), -.12, z - .42 - .4 * math.cos(a) * (-1)) for a in np.linspace(-2.5, 2.5, 30)], .11, M); [ball(.36 * math.sin(a), -.22, z - .42 + .4 * math.cos(a), .03, cmat('#2a2420', .7), n=8) for a in np.linspace(-2.2, 2.2, 7)]
    elif t == 'leaves': [leafm(.24 * math.cos(a), -.14, z - .42 + .24 * math.sin(a), .52, q, (90, -math.degrees(a) + 90, 0), 'oak') for a, q in ((.78, '#7fa63a'), (2.36, '#f2bb3c'), (3.93, '#d9541e'), (5.5, '#bfe0ee'))]; ball(0, -.22, z - .42, .09, cmat('#c8281c', .3), n=16)
    elif t == 'cartridges': [(cyl(dx, -.1, z - .3 - dz, .085, .5, M, n=24, bev=.01), cone(dx, -.1, z - .68 - dz, .085, .26, cmat('#c8693a', .25, metal=.12), (180, 0, 0), n=20, r2=.02), cyl(dx, -.1, z - .06 - dz, .1, .04, M, n=24)) for dx, dz in ((-.46, -.06), (-.23, .05), (0, .12), (.23, .05), (.46, -.06))]; tube([(-.56, -.1, z - .02), (-.23, -.1, z - .12), (0, -.1, z - .18), (.23, -.1, z - .12), (.56, -.1, z - .02)], .05, M)
    elif t == 'crystal': prism(0, -.12, z - .42, .2, .55, gemm(c, .3), (180, 0, 0)); cyl(0, -.12, z - .1, .23, .14, M, n=6, bev=.02); [prism(s * .2, -.12, z - .3, .08, .24, gemm(c, .3), (180, s * 18, 0)) for s in (-1, 1)]
    elif t == 'hourglass': [cone(0, -.12, z - .45 + s * .18, .25, .36, gemm('#f4ecd8', .0, .04), (180 if s > 0 else 0, 0, 0), n=32, r2=.03) for s in (-1, 1)]; cone(0, -.12, z - .57, .2, .2, cmat('#e8b850', .7, glow=.3), n=24); [cyl(0, -.12, z - .45 + s * .4, .3, .08, M, n=32, bev=.02) for s in (-1, 1)]; [cyl(s * .26, -.12, z - .45, .03, .76, M, n=10) for s in (-1, 1)]
    elif t == 'candle': cyl(0, -.12, z - .68, .26, .08, M, n=32, bev=.02); tor(0, -.12, z - .64, .25, .035, M, (0, 0, 0)); cyl(0, -.12, z - .46, .13, .4, cmat('#f6ead0', .5), n=24, bev=.03); ball(0, -.12, z - .13, .075, gemm('#ffc040', 5), (1, 1, 1.9), 20); tube([(-.26, -.12, z - .64), (-.38, -.12, z - .3), (0, -.12, z + .04), (.38, -.12, z - .3), (.26, -.12, z - .64)], .03, M)
    elif t == 'bell': cyl(0, -.12, z - .46, .36, .52, M, n=4, r2=.24, bev=.05).rotation_euler = Euler((0, 0, math.radians(45))); tor(0, -.12, z - .74, .33, .045, M, (0, 0, 0)); ball(0, -.12, z - .8, .1, cmat('#3a2a1a', .4, metal=.8), n=20)
    elif t == 'egg': ball(0, -.12, z - .42, .3, cmat(c, .25), (1, 1, 1.28), 40); [ball(.29 * math.sin(a) * math.sin(b_), -.12 - .29 * math.sin(a) * math.cos(b_), z - .42 + .37 * math.cos(a), .022, cmat('#4a5a5a', .6), n=8) for a, b_ in ((.7, .2), (1.1, -.5), (1.5, .4), (1.9, -.2), (1.3, .9), (2.2, .5), (.9, -1.0))]; [tube([(.34 * math.cos(q) , -.12 + .34 * math.sin(q), z - .62 + .05 * math.sin(q * 5 + k) - .05 * k) for q in np.linspace(0, 6.28, 40)], .028, cmat('#7a5230', .9)) for k in range(3)]
    elif t == 'magnet': tube([(.3 * math.sin(a), -.12, z - .34 + .3 * math.cos(a)) for a in np.linspace(-1.57, 1.57, 20)], .12, cmat('#c8281c', .3)); [(cyl(s * .3, -.12, z - .46, .12, .24, cmat('#c8281c', .3), n=24), cyl(s * .3, -.12, z - .66, .121, .18, cmat('#e6e8ee', .2, metal=.12), n=24, bev=.01)) for s in (-1, 1)]
    elif t == 'collar':
        for q in (-.72, -.36, 0, .36, .72): p = arc(q); box(p[0], p[1] - .1, p[2] - .12, .34, .12, .44, M, .05, (0, math.degrees(-q), 0)); facet(p[0], p[1] - .2, p[2] - .12, .13, gemm(c if q else '#5fe0ff')).rotation_euler = Euler((math.radians(90), 0, 0))
        tube([(arc(q)[0], arc(q)[1] - .02, arc(q)[2] - .12) for q in np.linspace(-.82, .82, 14)], .07, M); prism(0, -.12, z - .42, .15, .34, gemm(c, .2), (180, 0, 0)); cyl(0, -.12, z - .2, .17, .1, M, n=6, bev=.02)
    return B6
def slab(xs, M1, M2, z):   # the plate over the knuckles: two steps, nails at the ends, a sunk row of runes on its front
    X = xs[-1] - xs[0] + 1.02; box(0, 0, z, X, .92, .22, M1, .09); box(0, 0, z + .13, X - .2, .7, .14, M2, .06); [ball(x, -.44, z, .06, M2, n=14) for x in np.linspace(-X / 2 + .35, X / 2 - .35, 3 if len(xs) == 2 else 5)]; return z + .17
def hoop(J):   # (NOTES 412) an earring: the same band stood up, turned a little so its face shows, and the charm hung from the bottom of it
    ring(0, SPEC[J['id']], None, .74, .62, False, (4, 356), 1); o0 = set(bpy.context.scene.objects); bpy.context.view_layer.update()
    for o in o0:
        if not o.parent: o.matrix_world = Matrix.Rotation(rad(-34), 4, 'Z') @ o.matrix_world
    B6 = neck(J['look'], metal(J['look']['metal'])); [bpy.data.objects.remove(o) for o in B6 if o not in o0]; new = [o for o in bpy.context.scene.objects if o not in o0]; bpy.context.view_layer.update(); D = bpy.context.evaluated_depsgraph_get(); P = []
    for o in new: E = o.evaluated_get(D); me = E.to_mesh(); P += [E.matrix_world @ v.co for v in me.vertices]; E.to_mesh_clear()
    A = np.array(P); lo, hi = A.min(0), A.max(0); c = (lo + hi) / 2; k = min(1.7 / (hi[2] - lo[2]), 1.9 / (hi[0] - lo[0])); T_ = Matrix.Translation((0, -.34, -.62)) @ Matrix.Diagonal((k, k, k, 1)) @ Matrix.Translation((-c[0], -c[1], -hi[2]))
    for o in new:
        if not o.parent: o.matrix_world = T_ @ o.matrix_world
    tor(0, -.34, -.62, .17, .06, metal(J['look']['metal'] if J['look']['metal'] in MET else 'gold'), (90, 0, 0))
def build(J):
    look = J['look']
    if J['k'] == 'neck': hoop(J); return
    sp = SPEC[J['id']]; M1, M2 = metal(sp[0]), metal(sp[1])
    if J['f'] == 1:
        b = ring(0, sp, None); hd = sp[7]
        if hd == 'plate': bx(Matrix.Translation((0, 0, .75)), .86, .92, .16, M1, .04); bx(Matrix.Translation((0, 0, .84)), .7, .76, .1, M2, .03); [bx(Matrix.Translation((x, y, .93)) @ Matrix.Rotation(rad(45), 4, 'Z'), q, q, .14, metal('silver'), .04) for x, y, q in ((0, 0, .27), (-.23, -.25, .17), (.23, -.25, .17), (-.23, .25, .17), (.23, .25, .17))]; return
        z = plinth(hd, M1, M2, .74); t = 'head' if look['band'] == 'shell' else 'smoke' if look['band'] == 'smoke' else look['top']; B4 = set(bpy.context.scene.objects)
        if t in ('cab', 'facet', 'drop'): claws(M1, z, .34, .34)
        B5 = set(bpy.context.scene.objects); top(t, look, M1, z - .03); grow(B5, sp[8], z - .03); return
    n = J['f']; xs = [-.72, .72] if n == 2 else [-1.42, 0, 1.42]; [ring(x, sp, None, .94, .58, False, (62, 298), seed=1 + 3 * i) for i, x in enumerate(xs)]; z = slab(xs, M1, M2, .74) if look['top'] != 'bridge' else .82; B4 = set(bpy.context.scene.objects); grand(look['top'], look, M1, xs, z - .02); grow(B4, 1.12, z)
# ---- the same pieces for the game (jewelry.py --mesh): few triangles, colours in the vertices, all in one file. A ring
# whole, a necklace only what hangs from it (the chain is made on the gnome, over the beard). Axes: x along the knuckles,
# y out from the hand, z toward the finger's root, one unit = the ring's own.
def export():
    global LOD, ONLY
    import struct, kit; LOD = 1; B0, K0, S0 = ball, cyl, None; head, blob, tot = {}, b'', 0
    g = globals(); g['ball'] = lambda x, y, z, r, mat, sc=(1, 1, 1), n=24: B0(x, y, z, r, mat, sc, 6 if r < .08 else 10 if r < .3 else 12); g['cyl'] = lambda x, y, z, r, h, mat, rot=(0, 0, 0), n=32, bev=0.0, r2=None: K0(x, y, z, r, h, mat, rot, min(n, 6 if r < .12 else 10), 0, r2)
    T0 = tube
    def tb(pts, r, mat, res=6, bez=True):
        P_ = [pts[int(round(i))] for i in np.linspace(0, len(pts) - 1, min(len(pts), 18))] if len(pts) > 18 else pts; o = T0(P_, r, mat, 0, bez); o.data.bevel_resolution = 0; o.data.resolution_u = 2; o.data.splines[0].resolution_u = 2; return o
    g['tube'] = tb; X0 = box; g['box'] = lambda x, y, z, w, d, h, mat, bev=0.02, rot=(0, 0, 0), seg=3, rough=0.0, name='box': X0(x, y, z, w, d, h, mat, bev * 1.2 if min(w, d, h) > .09 else 0, rot, 1)
    def tor_(x, y, z, R, r, m, rot=(90, 0, 0), sc=None):
        bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=12, minor_segments=5, location=(x, y, z), rotation=[math.radians(a) for a in rot]); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
        if sc: o.scale = sc
        return o
    g['tor'] = tor_
    for J in ALL:
        if ONLY and J['id'] not in ONLY: continue
        reset(); kit._leaf.clear(); skip = set()
        if J['k'] == 'neck': skip = neck(J['look'], metal(J['look']['metal']))
        else: build(J)
        bpy.context.view_layer.update(); D = bpy.context.evaluated_depsgraph_get(); V, C, N, I, seen = [], [], [], [], {}
        L_ = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE') and o not in skip]; M_ = []   # everything as plain meshes, then thinned to what the piece may cost
        for o in L_: me = bpy.data.meshes.new_from_object(o.evaluated_get(D)); me.calc_loop_triangles(); q = bpy.data.objects.new('m', me); q.matrix_world = o.matrix_world.copy(); M_.append((q, len(me.loop_triangles)))
        want = 850 if J['f'] == 1 else 1500 if J['f'] == 2 else 2000; want = 420 if J['k'] == 'neck' else want; small = sum(n for _, n in M_ if n <= 44); big = sum(n for _, n in M_ if n > 44); r_ = max(.12, min(1, (want - small) / max(1, big)))
        for q, n in M_:
            link(q)
            if n > 44 and r_ < 1: q.modifiers.new('t', 'TRIANGULATE'); d_ = q.modifiers.new('d', 'DECIMATE'); d_.ratio = max(r_, 30 / n)
        bpy.context.view_layer.update(); D = bpy.context.evaluated_depsgraph_get()
        for o in [q for q, _ in M_]:
            E = o.evaluated_get(D); me = E.to_mesh(); me.calc_loop_triangles(); W = np.array(E.matrix_world); NM = np.linalg.inv(W[:3, :3]).T; cn = me.corner_normals if len(me.corner_normals) else None; flipd = np.linalg.det(W[:3, :3]) < 0
            for t in me.loop_triangles:
                mt = (o.data.materials[t.material_index] if len(o.data.materials) else None); b_ = mt.node_tree.nodes['Principled BSDF'] if mt else None; col = tuple(b_.inputs['Base Color'].default_value)[:3] if b_ else (.5, .5, .5); em = b_.inputs['Emission Strength'].default_value if b_ else 0
                ids = []
                for li in t.loops:
                    p = W[:3, :3] @ np.array(me.vertices[me.loops[li].vertex_index].co) + W[:3, 3]; n = NM @ np.array(cn[li].vector if cn else t.normal); n = n / (np.linalg.norm(n) + 1e-9); q = (p[0], p[2], -p[1]); m = (n[0], n[2], -n[1]); k = (*[round(v, 3) for v in q], *[round(v, 1) for v in m], *[round(v, 3) for v in col])
                    if k not in seen: seen[k] = len(V); V.append(q); N.append(m); C.append((*col, min(1, em)))
                    ids.append(seen[k])
                if len(set(ids)) == 3: I += ids if not flipd else [ids[0], ids[2], ids[1]]
            E.to_mesh_clear()
        V, N, C = np.array(V), np.array(N), np.array(C); lo, hi = V.min(0), V.max(0); sc = max(hi - lo) / 65535; q = np.round((V - lo) / sc).astype('<u2').tobytes(); srg = np.where(C[:, :3] <= .0031308, C[:, :3] * 12.92, 1.055 * np.power(np.maximum(C[:, :3], 1e-6), 1 / 2.4) - .055)
        c8 = np.clip(np.round(np.concatenate([srg, C[:, 3:]], 1) * 255), 0, 255).astype('u1').tobytes(); n8 = np.clip(np.round(N * 127), -127, 127).astype('i1').tobytes(); pad = lambda b: b + b'\0' * (-len(b) % 4); off = len(blob); blob += pad(q) + pad(c8) + pad(n8) + pad(np.array(I, '<u2').tobytes())
        head[J['id']] = [off, len(V), len(I), [round(float(v), 5) for v in lo], float(sc)]; tot += len(I) // 3; print(J['id'], len(V), 'v', len(I) // 3, 't')
    h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); json.dump({'h': head, 'd': __import__('base64').b64encode(blob).decode()}, open(HERE + '/../../public/ui/jewels_3d.json', 'w'), separators=(',', ':')); print('total', tot, 'tris', (len(h) + len(blob)) // 1024, 'KB')
if __name__ == '__main__' and '--mesh' in sys.argv: export(); sys.exit()
if __name__ == '__main__' and '--top' in sys.argv:   # rings as they lie on the hands of the Jeweler's page: straight from above, all at one scale (133 px a unit)
    os.makedirs(HERE + '/parts/jt', exist_ok=True)
    for J in ALL:
        if J['k'] == 'neck' or (ONLY and J['id'] not in ONLY): continue
        reset(); __import__('kit')._leaf.clear(); world('#f4e6d0', .72); build(J); area((-3.4, -4, 6), (0, 0, 0), 4.5, 300, '#fff0d8'); area((4.6, -1.5, 3.4), (0, 0, 0), 3.5, 90, '#ffd2a0'); area((0, 4, 3.6), (0, 0, 0), 3, 120, '#eef4ff')
        camera((0, -9 * math.sin(.34), 9 * math.cos(.34)), (0, 0, 0), ortho=1080 / 200); render(f"{HERE}/parts/jt/{J['id']}.png", 1080, 480, 32, alpha=True, scale=.5)
    sys.exit()
if __name__ == '__main__':
  for J in ALL:
    if ONLY and J['id'] not in ONLY: continue
    if not ONLY and os.path.exists(f"{HERE}/parts/jw/{J['id']}.png"): continue
    reset(); __import__('kit')._leaf.clear(); world('#f4e6d0', .72); build(J); cx, cz, w = fit(); N = J['k'] == 'neck'
    area((-3.4, -5, 5.5), (cx, 0, cz), 4.5, 520, '#fff0d8'); area((5, -2, 2.6), (cx, 0, cz), 3.5, 150, '#ffd2a0'); area((-.5, 3.8, 4), (cx, 0, cz + .3), 3, 170, '#eef4ff')
    yaw, pit = (0, .12) if N else (.86, .44) if J['f'] == 1 else (.5, .4); d = 9; camera((cx + d * math.sin(yaw) * math.cos(pit), -d * math.cos(yaw) * math.cos(pit), cz + d * math.sin(pit)), (cx, 0, cz), ortho=w * (1.0 if N else 1.12)); render(f"{HERE}/parts/jw/{J['id']}.png", 448, 448, 40, alpha=True)
  print('done')
