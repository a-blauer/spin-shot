# Behemoth modelling kit (NOTES 236): one solid, sculpted, painted, boned model per Behemoth, built in Blender (bpy).
#
# The way of working, the same for every Behemoth:
#   1. BLOCK OUT   pieces (skin tubes, blobs, lathes from bkit) laid out in the bind pose, in game space (x right, y up,
#                  z toward the players), in world units. Every piece says which paint REGION it is and which BONE it
#                  follows (a name, or a function of position that returns {bone: weight}).
#   2. FUSE        all pieces are joined and voxel-remeshed into one watertight skin, then smoothed: no seams, no
#                  shapes poking through each other.
#   3. SCULPT      displacement passes over the dense skin (grooves, flutes, pits, warts, wrinkles), each a function.
#   4. RETOPO      decimated to a game budget; hard details too thin for the voxels (teeth, claws, threads) are added
#                  as separate small meshes and travel with the same bones.
#   5. PAINT       per vertex: the region's base colour blended softly across region borders, large and small mottling,
#                  a height gradient, baked ambient occlusion, cavity dirt and edge wear.
#   6. SKIN        bone weights from the pieces each vertex came from, blended across joints and smoothed over the mesh.
#   7. EXPORT      beh_<name>.json: positions, normals, colours, 4 bone indices and weights per vertex, the bone names.
# The game (src/rigged.js) skins it on the CPU from the matrices the fight already computes for its parts.
import bpy, bmesh, math, json, base64, random
from array import array
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
import bkit


def hexc(h): return ((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255
def lerp(a, b, t): return tuple(x + (y - x) * t for x, y in zip(a, b))
def sstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))) if b != a else float(x >= b); return t * t * (3 - 2 * t)
def fbm(p, scale, oct=4): return noise.fractal(Vector(p) / scale, 1.0, 2.0, oct, noise_basis='PERLIN_ORIGINAL')
def ridged(p, scale, oct=4): return noise.ridged_multi_fractal(Vector(p) / scale, 1.0, 2.0, oct, 1.0, 2.0, noise_basis='PERLIN_ORIGINAL')
def cells(p, scale): return noise.cell(Vector(p) / scale)
def voronoi(p, scale):
    d, _ = noise.voronoi(Vector(p) / scale); return d[0], d[1]


class Piece:
    def __init__(self, ob, region, bone, hard=False, prio=0):
        self.ob, self.region, self.bone, self.hard, self.prio = ob, region, bone, hard, prio
        bkit.bake_world(ob)
        self.vs = [v.co.copy() for v in ob.data.vertices]; self.fs = [tuple(p.vertices) for p in ob.data.polygons]
        self.bvh = BVHTree.FromPolygons(self.vs, self.fs)
        self.lo = [min(v[k] for v in self.vs) for k in range(3)]; self.hi = [max(v[k] for v in self.vs) for k in range(3)]
    def weights(self, p): return self.bone(p) if callable(self.bone) else {self.bone: 1.0}


class Model:
    def __init__(self, name):
        bkit.reset(); self.name = name; self.pieces = []; self.hard = []; self.body = None
    def add(self, ob, region, bone, hard=False, prio=0):
        """prio: where pieces meet, only the highest-priority ones nearby decide the bone weights (a limb beats the body it hangs beside)"""
        P = Piece(ob, region, bone, hard, prio); (self.hard if hard else self.pieces).append(P); return P

    # ---- 2. fuse
    def fuse(self, voxel, smooth=4, factor=0.5):
        dup = []
        for P in self.pieces:
            me = P.ob.data.copy(); o = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(o); dup.append(o)
        bpy.ops.object.select_all(action='DESELECT')
        for o in dup: o.select_set(True)
        bpy.context.view_layer.objects.active = dup[0]; bpy.ops.object.join()
        ob = bpy.context.view_layer.objects.active; ob.name = self.name
        m = ob.modifiers.new('re', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.adaptivity = 0
        if smooth: s = ob.modifiers.new('sm', 'SMOOTH'); s.factor = factor; s.iterations = smooth
        bkit._apply(ob); self.body = ob; self.voxel = voxel
        for P in self.pieces: bpy.data.objects.remove(P.ob)
        return ob

    # ---- 3. sculpt: fn(co, normal) -> new co (or a distance to move along the normal)
    def sculpt(self, fn, ob=None):
        ob = ob or self.body; me = ob.data
        cos = [v.co.copy() for v in me.vertices]; nrm = [v.normal.copy() for v in me.vertices]; flat = []   # read first: asking for a normal after moving a vertex recomputes them all
        for co, n in zip(cos, nrm):
            r = fn(co, n)
            if r is not None: co = co + n * r if isinstance(r, (int, float)) else Vector(r)
            flat.extend(co)
        me.vertices.foreach_set('co', flat); me.update()
    def relax(self, it=2, factor=0.5):
        s = self.body.modifiers.new('sm', 'SMOOTH'); s.factor = factor; s.iterations = it; bkit._apply(self.body)

    # ---- 4. retopo
    def retopo(self, tris): bkit.decimate(self.body, tris)

    # ---- geometry gathered for paint, skin and export
    def _gather(self):
        V, N, F, src = [], [], [], []
        for ob, P in [(self.body, None)] + [(P.ob, P) for P in self.hard]:
            me = ob.data; base = len(V)
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
            bm = bmesh.new(); bm.from_mesh(me); bm.normal_update()
            for v in bm.verts: V.append(v.co.copy()); N.append(v.normal.copy()); src.append(P)
            for f in bm.faces: F.append(tuple(base + v.index for v in f.verts))
            bm.free()
        self.V, self.N, self.F, self.src = V, N, F, src
        adj = [set() for _ in V]
        for a, b, c in F: adj[a].update((b, c)); adj[b].update((a, c)); adj[c].update((a, b))
        self.adj = adj

    def _near(self, p, margin=600.0):
        """the fused pieces near p, nearest first: [(d, piece)] (pieces whose box is further than the best + margin are skipped)"""
        cand = []
        for P in self.pieces:
            dx = max(P.lo[0] - p.x, 0.0, p.x - P.hi[0]); dy = max(P.lo[1] - p.y, 0.0, p.y - P.hi[1]); dz = max(P.lo[2] - p.z, 0.0, p.z - P.hi[2])
            cand.append((math.sqrt(dx * dx + dy * dy + dz * dz), P))
        cand.sort(key=lambda x: x[0]); out = []; best = 1e18
        for db, P in cand:
            if db > best + margin: break
            h = P.bvh.find_nearest(p)
            if h[0] is not None: out.append((h[3], P)); best = min(best, h[3])
        out.sort(key=lambda x: x[0]); return out
    def region(self, p, cell=260.0):
        """the region of the piece nearest p (candidates cached per grid cell, so sculpting a dense skin stays quick)"""
        if not hasattr(self, '_grid'): self._grid = {}
        k = (int(p.x // cell), int(p.y // cell), int(p.z // cell)); c = self._grid.get(k)
        if c is None:
            q = Vector(((k[0] + 0.5) * cell, (k[1] + 0.5) * cell, (k[2] + 0.5) * cell)); c = [P for _, P in self._near(q, cell * 1.8)]; self._grid[k] = c
        best, r = 1e18, None
        for P in c:
            h = P.bvh.find_nearest(p)
            if h[0] is not None and h[3] < best: best, r = h[3], P.region
        return r

    # ---- 5 and 6
    def finish(self, palette, bones, blend=90.0, joint=260.0, ao_reach=900.0, wsmooth=3, detail=None):
        """palette: {region: fn(p, n) -> (r,g,b)}; bones: [names] in the game's order.
        detail(p, n, region, col, ao, cav) -> col may repaint anything last."""
        self._gather(); V, N, F, src, adj = self.V, self.N, self.F, self.src, self.adj
        bvh = BVHTree.FromPolygons(V, F); nb = len(bones); bi = {b: i for i, b in enumerate(bones)}
        rnd = random.Random(7); dirs = []
        while len(dirs) < 14:
            d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
            if 0.1 < d.length < 1: dirs.append(d.normalized())
        col, W, reg = [], [], []
        for i, p in enumerate(V):
            n = N[i]; P0 = src[i]
            if P0 is not None:                                   # a hard part: its own region and bone
                c = palette[P0.region](p, n); w = P0.weights(p); r0 = P0.region
            else:
                near = self._near(p); d0, A = near[0]; r0 = A.region
                c = palette[A.region](p, n)
                for d1, B in near[1:4]:                          # soft border with the next regions
                    if B.region == A.region or d1 - d0 > blend: continue
                    c = lerp(c, palette[B.region](p, n), 0.5 * (1 - (d1 - d0) / blend)); break
                w = {}; pm = max(Pc.prio for d, Pc in near if d - d0 <= joint)
                for d, Pc in near:
                    if d - d0 > joint * 2: break
                    if Pc.prio < pm: continue
                    k = math.exp(-((d - d0) / joint) ** 2)
                    for b, x in Pc.weights(p).items(): w[b] = max(w.get(b, 0.0), k * x)
            # ambient occlusion and cavity
            hit = 0.0; o = p + n * (self.voxel * 0.6)
            for d in dirs:
                dd = d if d.dot(n) > 0 else -d
                h = bvh.ray_cast(o, dd, ao_reach)
                if h[0] is not None: hit += 1 - h[3] / ao_reach
            ao = 1 - hit / len(dirs)
            cav = 0.0
            if adj[i]:
                m = Vector((0, 0, 0)); L = 0.0
                for j in adj[i]: m += V[j]; L += (V[j] - p).length
                m /= len(adj[i]); L /= len(adj[i]); cav = (m - p).dot(n) / max(1e-6, L)     # + in a crease, - on a ridge
            k = (0.42 + 0.58 * ao ** 1.3) * (1 - 0.35 * sstep(0.05, 0.5, cav)) * (1 + 0.16 * sstep(0.05, 0.45, -cav))
            c = tuple(min(1.0, x * k) for x in c)
            if detail: c = detail(p, n, r0, c, ao, cav)
            col.append(c); reg.append(r0)
            row = [0.0] * nb
            for b, x in w.items(): row[bi[b]] = x
            W.append(row)
        for _ in range(wsmooth):                                 # smooth the weights over the surface
            W2 = []
            for i, row in enumerate(W):
                if src[i] is not None or not adj[i]: W2.append(row); continue
                acc = [x * 2 for x in row]
                for j in adj[i]:
                    for k2, x in enumerate(W[j]): acc[k2] += x
                W2.append(acc)
            W = W2
        self.col, self.W, self.bones, self.reg = col, W, bones, reg

    # ---- 7
    def export(self, path, points=None, unit=1):
        # unit: how many steps to one unit of the sculpt (a small body sculpted in centimetres is stored in tenths; rigged.js divides it out)
        V, N, F = self.V, self.N, self.F
        pos = array('h'); nrm = array('b'); colb = array('B'); bidx = array('B'); bw = array('B')
        for i, p in enumerate(V):
            pos.extend((int(round(p.x * unit)), int(round(p.y * unit)), int(round(p.z * unit))))
            n = N[i]; nrm.extend((int(round(n.x * 127)), int(round(n.y * 127)), int(round(n.z * 127))))
            colb.extend(int(round(max(0, min(1, x)) * 255)) for x in self.col[i])
            top = sorted(range(len(self.W[i])), key=lambda k: -self.W[i][k])[:4]; s = sum(self.W[i][k] for k in top) or 1.0
            q = [int(round(self.W[i][k] / s * 255)) for k in top]; q[0] += 255 - sum(q)
            while len(top) < 4: top.append(0); q.append(0)
            bidx.extend(top); bw.extend(q)
        idx = array('I'); [idx.extend(f) for f in F]
        b64 = lambda a: base64.b64encode(a.tobytes()).decode()
        out = {'name': self.name, 'bones': self.bones, 'n': len(V), 'tris': len(F), 'pos': b64(pos), 'nrm': b64(nrm), 'col': b64(colb), 'bi': b64(bidx), 'bw': b64(bw), 'idx': b64(idx), 'points': points or {}}
        if unit != 1: out['u'] = unit
        json.dump(out, open(path, 'w'), separators=(',', ':'))
        print(f'{self.name}: {len(V)} verts, {len(F)} tris, {len(self.bones)} bones -> {path}')


    # ---- 8. what a shot can hit (NOTES 457): the skin cut up by the bone each triangle mostly follows, one plain piece to a bone, in the form
    # sculpt_blight.mjs bakes for a boss (public/bl_B_<Name>.json). The game never draws them (body3d.js, proxy)
    def proxies(self, path, roles, pivots, height, tris=260):
        top = [max(range(len(w)), key=lambda k: w[k]) for w in self.W]; parts = []
        for b, role in roles.items():
            k = self.bones.index(b); F = [f for f in self.F if sorted(top[i] == k for i in f)[1]]
            if not F: continue
            used = sorted({i for f in F for i in f}); at = {v: i for i, v in enumerate(used)}; bm = bmesh.new(); vs = [bm.verts.new(self.V[i]) for i in used]
            for f in F:
                try: bm.faces.new([vs[at[i]] for i in f])
                except ValueError: pass
            ob = bkit._obj('px', bm); n = len(ob.data.polygons); bkit.decimate(ob, min(n, tris)); T = bkit.tri_faces(ob); pos, nor = [], []
            for a, c, d in T:
                n_ = (c - a).cross(d - a)
                if n_.length < 1e-6: continue
                n_.normalize()
                for v in (a, c, d): pos += [round(v.x, 2), round(v.y, 2), round(v.z, 2)]; nor += [round(n_.x * 127), round(n_.y * 127), round(n_.z * 127)]
            m = len(pos) // 3; mesh = {'pos': pos, 'nor': nor, 'rgb': [128, 132, 70] * m, 'w': [0, 0, 0] * m, 'ao': [255] * m, 'idx': list(range(m))}; parts.append({'role': role, 'pivot': list(pivots[b]), 'eyes': None, 'teeth': None, 'joint': None, 'flat': True, 'proxy': 1, 'mesh': mesh, 'lod': None}); print(f'  {role}: {m // 3} tris to hit')
            bpy.data.objects.remove(ob)
        json.dump({'height': height, 'beast': False, 'scale': 1.0, 'lean': 0, 'reach': 1.0, 'parts': parts}, open(path, 'w'))


# ---- shapes on top of bkit (everything in world units)
def tube(points, radii, sub=2): return bkit.skin([Vector(p) for p in points], radii, sub=sub)
def ball(c, r, e=1.0, rot=(0, 0, 0), seg=28): return bkit.blob(Vector(c), r, e=e, rot=rot, seg=seg)
def cone(base, tip, r, seg=8):
    """a hard spike from base to tip"""
    base, tip = Vector(base), Vector(tip); ax = (tip - base); L = ax.length; ax.normalize()
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r * 0.04, depth=L)
    q = Vector((0, 0, 1)).rotation_difference(ax)
    for v in bm.verts: v.co = q @ (v.co + Vector((0, 0, L / 2))) + base
    return bkit._obj('cone', bm)
def strand(points, r0, r1, seg=6):
    """a hard thin thread through points"""
    n = len(points); ob = bkit.skin([Vector(p) for p in points], [r0 + (r1 - r0) * i / (n - 1) for i in range(n)], sub=1); return bkit.decimate(ob, 90 + 30 * n)
def helix(p0, p1, off, turns, phase, n=14, bulge=0.0):
    """points of a strand wound round the line p0-p1 at distance off"""
    p0, p1 = Vector(p0), Vector(p1); ax = (p1 - p0).normalized()
    u = ax.cross(Vector((0, 1, 0)));
    if u.length < 0.1: u = ax.cross(Vector((1, 0, 0)))
    u.normalize(); v = ax.cross(u); out = []
    for i in range(n + 1):
        t = i / n; a = phase + t * turns * math.tau; o = off * (1 + bulge * math.sin(t * math.pi))
        out.append(p0.lerp(p1, t) + (u * math.cos(a) + v * math.sin(a)) * o)
    return out
def oball(c, X, Y, Z, r, e=1.0, seg=24):
    """an ellipsoid with radii r along the given axes X, Y, Z"""
    from mathutils import Matrix
    ob = bkit.blob((0, 0, 0), r, e=e, seg=seg); X, Y, Z = Vector(X).normalized(), Vector(Y).normalized(), Vector(Z).normalized(); c = Vector(c)
    ob.matrix_world = Matrix(((X.x, Y.x, Z.x, c.x), (X.y, Y.y, Z.y, c.y), (X.z, Y.z, Z.z, c.z), (0, 0, 0, 1))); return ob
def membrane(rows, t=14.0):
    """a hard thin skin through a grid of points rows[i][j] (a fin, a sail), t thick, closed all round"""
    R, Cn = len(rows), len(rows[0]); P = [[Vector(p) for p in r] for r in rows]; bm = bmesh.new(); nrm = [[Vector((0, 0, 0)) for _ in r] for r in rows]
    for i in range(R - 1):
        for j in range(Cn - 1):
            n = (P[i + 1][j] - P[i][j]).cross(P[i][j + 1] - P[i][j])
            for a, b in ((i, j), (i + 1, j), (i, j + 1), (i + 1, j + 1)): nrm[a][b] += n
    A = [[bm.verts.new(P[i][j] + nrm[i][j].normalized() * t / 2) for j in range(Cn)] for i in range(R)]
    B = [[bm.verts.new(P[i][j] - nrm[i][j].normalized() * t / 2) for j in range(Cn)] for i in range(R)]
    for i in range(R - 1):
        for j in range(Cn - 1):
            bm.faces.new((A[i][j], A[i + 1][j], A[i + 1][j + 1], A[i][j + 1])); bm.faces.new((B[i][j], B[i][j + 1], B[i + 1][j + 1], B[i + 1][j]))
    for i in range(R - 1):
        bm.faces.new((A[i][0], B[i][0], B[i + 1][0], A[i + 1][0])); bm.faces.new((A[i][-1], A[i + 1][-1], B[i + 1][-1], B[i][-1]))
    for j in range(Cn - 1):
        bm.faces.new((A[0][j], A[0][j + 1], B[0][j + 1], B[0][j])); bm.faces.new((A[-1][j], B[-1][j], B[-1][j + 1], A[-1][j + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return bkit._obj('membrane', bm)
def fan(root, tips, t=14.0, steps=5, sag=0.0):
    """a fin: a membrane from one root point out to a row of ray tips, sagging between the rays"""
    root = Vector(root); tips = [Vector(p) for p in tips]; rows = []
    for i in range(steps + 1):
        v = i / steps; rows.append([root.lerp(q, 0.04 + 0.96 * v) for q in tips])
    return membrane(rows, t)
