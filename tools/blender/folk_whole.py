# (NOTES 569) "When modeling our enemies they need to be whole shapes rather than overlapping objects" (the player, 2026-12-29). folk.py says a body in simple solids: a skull, a
# brow, a nose, an upper arm, a palm, four fingers. Here they become one closed surface: Blender's voxel remesh joins them (nothing is left inside), then every hollow where two of
# them meet is filled until it flows (fill(): only hollows are filled, so edges stay edges and it does not turn into clay), and what is left is cut down to as many facets as it is
# worth, each corner of a facet turned the way the fine surface looks a little way in from that corner: planes stay planes and round stays round. Colours run over from one solid to
# the next. Which bone a corner follows is worked out on the same surface: every solid has its bone, and the borders between bones are let run into each other (weights()).
import bpy, bmesh, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import ConvexHull, cKDTree
from scipy import sparse
BONES = ['Root', 'Hip', 'Chest', 'Head', 'Jaw', 'EarF', 'EarB', 'ArmF1', 'ArmF2', 'ArmF3', 'ArmB1', 'ArmB2', 'ArmB3', 'LegF1', 'LegF2', 'LegF3', 'LegB1', 'LegB2', 'LegB3', 'Tail', 'Prop', 'Rag', 'Cape']; BI = {b: i for i, b in enumerate(BONES)}
# how far the hollow beside a solid is filled, against the rest of a body: fingers stay fingers
SOFT = {'lidf': 0.70, 'bagf': 0.70, 'mound': 1.0, 'rim': 0.60, 'finger': 0.006, 'thumb': 0.012, 'toe': 0.035, 'palm': 0.45, 'lid': 0.22, 'bag': 0.25, 'lip': 0.35, 'nose': 0.55, 'brow': 0.60, 'ear': 0.55, 'jaw': 0.55, 'cheek': 1.0, 'wart': 0.5, 'horn': 0.3, 'rib': 0.4, 'chest': 0.5, 'mane': 0.05, 'fur': 0.08, 'tuft': 0.06, 'knee': 0.8, 'tail_': 0.3, 'fin': 0.05,
        'cavity': 0.0, 'nostril_': 0.0, 'socket_': 0.0, 'lip_l': 0.40, 'fold': 0.55, 'crease': 0.30, 'brow': 0.85, 'jaw': 0.80}
unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)

def solid_loft(A, ends, C=None):
    """rings of corners (m, k, 3) into a closed solid with both ends shut"""
    m, k = A.shape[:2]; V = [tuple(p) for r in A for p in r]; F = []
    for i in range(m - 1):
        for j in range(k): j2 = (j + 1) % k; F.append((i * k + j, i * k + j2, (i + 1) * k + j2, (i + 1) * k + j))
    c = A.mean(1)
    for e, i, sg in ((ends[0], 0, -1), (ends[1], m - 1, 1)):
        y = unit(c[min(i + 1, m - 1)] - c[max(i - 1, 0)]) * sg; r = float(np.linalg.norm(A[i] - c[i], axis=1).mean()); V.append(tuple(c[i] + y * r * (1.6 if e == 'point' else 0.55 if e == 'round' else 0.0))); o = len(V) - 1
        for j in range(k): j2 = (j + 1) % k; F.append((i * k + j2, i * k + j, o) if sg < 0 else (i * k + j, i * k + j2, o))
    return np.array(V, float), F
def solid_ring(A):
    """rings that close on themselves: a collar, a belt"""
    m, k = A.shape[:2]; return np.array([tuple(p) for r in A for p in r], float), [(i * k + j, i * k + (j + 1) % k, ((i + 1) % m) * k + (j + 1) % k, ((i + 1) % m) * k + j) for i in range(m) for j in range(k)]
def solid_hull(P): H = ConvexHull(P); u = {v: i for i, v in enumerate(H.vertices)}; return P[H.vertices], [tuple(u[i] for i in s) for s in H.simplices]
def solid_leaf(pts, w, T, up, n=7):
    """a tuft of hair or a fin: a closed leaf along pts, w wide, T thick, its back toward up"""
    p = np.array(pts, float); s = np.linspace(0, len(p) - 1, n); C = [];
    for x in s:      # through the points, smoothly
        i = min(int(x), len(p) - 2); t = x - i; a, b_, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]; C.append(0.5 * ((2 * b_) + (c - a) * t + (2 * a - 5 * b_ + 4 * c - d) * t * t + (3 * b_ - a - 3 * c + d) * t ** 3))
    C = np.array(C); R = []
    for i in range(n):
        t = i / (n - 1); y = unit(C[min(i + 1, n - 1)] - C[max(i - 1, 0)]); u = np.asarray(up(C[i], t) if callable(up) else up, float); z = u - y * (u @ y); z = unit(z) if np.linalg.norm(z) > 1e-6 else unit(np.cross(y, [1, 0, 0.1])); x = np.cross(y, z); k = w / 2 * (0.70 + 0.30 * math.sin(min(1, t / 0.45) * math.pi / 2)) * (1 - max(0, (t - 0.4) / 0.6) ** 1.6); h = T * (0.55 + 0.45 * math.sin(math.pi * min(1, t + 0.2))) * (1 - 0.75 * max(0, (t - 0.6) / 0.4)); k = max(k, w * 0.03); R.append([C[i] + x * k, C[i] + x * k * 0.45 + z * h * 0.8, C[i] + z * h, C[i] - x * k * 0.45 + z * h * 0.8, C[i] - x * k, C[i] - z * h * 0.7])
    return solid_loft(np.array(R), ('round', 'point'))
def _object(V, F, name='w'):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V], [], [tuple(int(i) for i in f) for f in F]); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob
def _apply(ob):
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); n = len(me.vertices); V = np.empty(n * 3); me.vertices.foreach_get('co', V); F = [tuple(p.vertices) for p in me.polygons]; return V.reshape(-1, 3), F, me
def tris(F): return np.array([(f[0], f[i], f[i + 1]) for f in F for i in range(1, len(f) - 1)])
def vnormals(V, T): n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V); [np.add.at(N, T[:, k], n) for k in range(3)]; return unit(N)
def ring_of(n, F):
    """the mean of a corner's neighbours, as a matrix"""
    E = set()
    for f in F:
        for i in range(len(f)): a, b = f[i], f[(i + 1) % len(f)]; E.add((a, b) if a < b else (b, a))
    E = np.array(sorted(E)); r = np.concatenate([E[:, 0], E[:, 1]]); c = np.concatenate([E[:, 1], E[:, 0]]); A = sparse.csr_matrix((np.ones(len(r)), (r, c)), shape=(n, n)); d = np.asarray(A.sum(1)).ravel(); return sparse.diags(1 / np.maximum(d, 1)) @ A

def fill(V, T, A, s, n=240, lam=0.62, relax=0.05):
    """hollows are filled, a little every time and more where they are sharp; s: how much of it each corner takes. relax: the steps the voxels leave are smoothed away with it"""
    for i in range(n):
        if i % 4 == 0: N = vnormals(V, T)
        L = A @ V - V; h = (L * N).sum(1); V = V + N * (np.maximum(h, 0) * s * lam)[:, None]
        if i % 12 == 0: V = V + (A @ V - V) * (relax * 4 * np.clip(s * 2.5, 0.06, 1))[:, None]
    return V
def make(src, vox, X=None, n=240, soft=1.0, floor=None):
    """src: [{V, F, bone (name or fn(p) -> name), col (colour or fn(p, n, t)), tag, soft}] -> the fine surface with everything known at each of its corners"""
    Vs, Fs, o = [], [], 0; S = []
    for q in src:
        V = q['V'] if X is None or q['role'] not in X else X[q['role']](q['V']); S.append(V)
        if q.get('cut'): continue
        Vs.append(V); Fs += [tuple(i + o for i in f) for f in q['F']]; o += len(V)
    ob = _object(np.vstack(Vs), Fs); m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox; m.adaptivity = 0.0; V, F, me = _apply(ob); bpy.data.objects.remove(ob); T = tris(F)
    cuts = [(q, W) for q, W in zip(src, S) if q.get('cut')]
    if cuts:      # (NOTES 588) what is hollow: a mouth, nostrils, the holes the eyes sit in. Taken out of the finished surface, so that a hollow has walls of its own and may be thinner than a voxel
        a = _object(V, F); L = []
        for q, W in cuts:
            c = _object(W, q['F']); m = c.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = min(vox * 0.8, float((W.max(0) - W.min(0)).min()) / 5); m.adaptivity = 0.0
            if not q.get('thin'): V2, F2, me = _apply(c); bpy.data.objects.remove(c); c = _object(V2, F2)
            else: c.modifiers.clear(); m = c.modifiers.new('t', 'TRIANGULATE'); m = c.modifiers.new('s', 'SUBSURF'); m.subdivision_type = 'SIMPLE'; m.levels = m.render_levels = q['thin']; V2, F2, me = _apply(c); bpy.data.objects.remove(c); c = _object(V2, F2)
            L.append(c); m = a.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'MANIFOLD'
        V, F, me = _apply(a); [bpy.data.objects.remove(z) for z in [a] + L]; T = tris(F); ar = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); T = T[ar > 1e-9]
    if float(np.einsum('ij,ij->i', V[T[:, 0]], np.cross(V[T[:, 1]], V[T[:, 2]])).sum()) < 0: F = [f[::-1] for f in F]; T = tris(F); ar = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); T = T[ar > 1e-9]      # (NOTES 605) what was cut can come back inside out
    # loose crumbs (a piece that touched nothing) are kept: they are ears, teeth that stand alone; only what is smaller than a few voxels goes
    N = vnormals(V, T); D = np.full((len(V), len(src)), 1e3, np.float32)
    for j, (q, W) in enumerate(zip(src, S)):
        b = BVHTree.FromPolygons([tuple(p) for p in W], q['F']); lo, hi = W.min(0) - vox * 5, W.max(0) + vox * 5; ids = np.where(((V > lo) & (V < hi)).all(1))[0]
        for i in ids: h = b.find_nearest(Vector(V[i]), vox * 8); D[i, j] = h[3] if h[0] is not None else 1e3
    A = ring_of(len(V), F); near = np.argsort(D, axis=1)[:, :2]; sf = np.array([q.get('soft', SOFT.get(q['tag'], 1.0)) for q in src]); d2 = D[np.arange(len(V)), near[:, 1]] if len(src) > 1 else np.full(len(V), 1e3); s1 = sf[near[:, 0]]; s2 = np.where(d2 < vox * 6, sf[near[:, 1]] if len(src) > 1 else 1, s1); s = np.minimum(s1, s2) * soft
    for _ in range(3): s = np.minimum(A @ s, s * 1.6 + 0.004)
    V2 = fill(V.copy(), T, A, s, n)
    if floor is not None: V2[:, 1] = np.maximum(V2[:, 1], floor)
    return dict(V=V2, V0=V, F=F, T=T, A=A, D=D, near=near, src=src, vox=vox, N=vnormals(V2, T), X=X)
def solid(H): return BVHTree.FromPolygons([tuple(p) for p in H['V']], [tuple(t) for t in H['T'].tolist()])
def tuck(H, G, m, reach):
    """skin that lies under a garment G stays under it: whatever comes nearer than m to its surface, or through it, is pressed in. What comes out of a sleeve or a collar crosses
    the garment instead of lying along it, and is left alone. -> how far each corner lies inside the garment (0 outside)"""
    b = solid(G); fn = unit(np.cross(G['V'][G['T'][:, 1]] - G['V'][G['T'][:, 0]], G['V'][G['T'][:, 2]] - G['V'][G['T'][:, 0]])); V, N = H['V'], H['N']; lo, hi = G['V'].min(0) - reach, G['V'].max(0) + reach; s = np.zeros(len(V)); D = np.zeros((len(V), 3)); deep = np.zeros(len(V))
    tk = np.array([q['tag'] in ('nape', 'neck') or (q['role'] != 'Head' and q['role'] != 'Ears' and q['tag'] not in ('face', 'nose_', 'palm', 'finger', 'thumb', 'toe', 'foot')) for q in H['src']])[H['near'][:, 0]]
    for i in np.where(((V > lo) & (V < hi)).all(1) & tk)[0]:
        h = b.find_nearest(Vector(V[i]), reach * 3)
        if h[0] is None: continue
        n = fn[h[2]]; d = float((V[i] - np.array(h[0])) @ n); al = float(N[i] @ n); deep[i] = max(0.0, -d)
        if al > 0.35 and -m < d < reach: s[i] = (d + m) * min(1.0, (al - 0.35) / 0.25); D[i] = n
    q = s.copy(); E = D.copy()
    for _ in range(4): E = E * 0.4 + (H['A'] @ E) * 0.6; q = np.maximum(s, H['A'] @ q)
    H['V'] = V - unit(E) * q[:, None]; H['N'] = vnormals(H['V'], H['T']); return deep
def shell(V, F, vox):
    """one closed surface round whatever it is given"""
    ob = _object(V, F); m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox; m.adaptivity = 0.0; V, F, me = _apply(ob); bpy.data.objects.remove(ob); T = tris(F); A = ring_of(len(V), F); V = V + (A @ V - V) * 0.4; return dict(V=V, F=F, T=T, A=A, N=vnormals(V, T))
def colours(H, blur=9):
    """each corner's colour is that of the solid it came from; the borders are let run"""
    src, D, V = H['src'], H['D'], H['V0']; w = np.exp(-np.maximum(D - D.min(1, keepdims=True), 0) / (H['vox'] * 1.6)); w[D > 900] = 0; w /= np.maximum(w.sum(1, keepdims=True), 1e-9); C = np.zeros((len(V), 3)); N = H['N']; un = H.get('Xinv')
    for j, q in enumerate(src):
        ids = np.where(w[:, j] > 0.02)[0]; c = q['col']; P = un[q['role']](V[ids]) if un and q['role'] in un else V[ids]
        if callable(c):
            for a, i in enumerate(ids): C[i] += w[i, j] * np.asarray(c(P[a], N[i], None), float)
        else: C[ids] += w[ids, j][:, None] * np.asarray(c, float)
    C /= np.maximum(w[:, :].sum(1, keepdims=True), 1e-6)
    for _ in range(blur): C = C * 0.5 + (H['A'] @ C) * 0.5
    return np.clip(C, 0, 1)
def weights(H, bone_of, n=70, slow=None):
    """bone_of(j, p) -> the bone a corner that came from solid j follows; the borders between bones run into each other for n rounds. slow: bones whose border stays narrow"""
    V = H['V0']; un = H.get('Xinv'); W = np.zeros((len(V), len(BONES)), np.float32); j = H['near'][:, 0]
    for i in range(len(V)): q = H['src'][j[i]]; p = un[q['role']](V[i:i + 1])[0] if un and q['role'] in un else V[i]; b = bone_of(q, p); W[i, [BI[a] for a in b] if isinstance(b, dict) else BI[b]] = list(b.values()) if isinstance(b, dict) else 1
    A = H['A'].astype(np.float32); W1 = W.copy()
    for k in range(n):
        W = W * 0.4 + (A @ W) * 0.6
        if k == 14: W1 = W.copy()
    if slow:      # the mouth: a jaw's border must not reach the cheeks
        ids = [BI[b] for b in slow]; f = np.clip(W1[:, ids].sum(1) * 1.0, 0, 1); oth = [i for i in range(len(BONES)) if i not in ids]; rest = W[:, oth]; rest = rest / np.maximum(rest.sum(1, keepdims=True), 1e-6) * (1 - f)[:, None]; W[:, oth] = rest; W[:, ids] = W1[:, ids]
    return W / np.maximum(W.sum(1, keepdims=True), 1e-9)
def unstep(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def seen(H, bvh, far, rays=12, step=3):
    """how much of the open air each corner sees, 0 to 1: what stands under a helmet or a shirt needs no facets"""
    V, N = H['V'], H['N']; D = [];
    for i in range(rays): y = 1 - 2 * (i + 0.5) / rays; r = math.sqrt(1 - y * y); a = i * math.pi * (3 - math.sqrt(5)); D.append(np.array([math.cos(a) * r, y, math.sin(a) * r]))
    s = np.zeros(len(V)); w = np.zeros(len(V))
    for i in range(0, len(V), step):
        o = Vector(V[i] + N[i] * far * 0.012); g = 0
        for d in D:
            d = d if d @ N[i] > 0 else -d
            h = bvh.ray_cast(o, Vector(d), far); g += 1.0 if h[0] is None else 0.0
        s[i] = g / rays; w[i] = 1
    for _ in range(5): s = H['A'] @ s + s; w = H['A'] @ w + w
    return s / np.maximum(w, 1e-9)
def cavity(H, n=10):
    """-1 in a hollow, 1 on an edge: at two sizes"""
    V, N, A = H['V'], H['N'], H['A']; h = -((A @ V - V) * N).sum(1) / H['vox']; out = np.zeros(len(V))
    for r, g in ((3, 7.0), (n, 13.0)):
        q = h.copy()
        for _ in range(r): q = q * 0.4 + (A @ q) * 0.6
        out = out + np.tanh(q * g) * 0.6
    return np.clip(out, -1, 1)
def aright(H, V, T):
    """(NOTES 605) Blender turns a closed piece outward by guessing, and with deep hollows in it it guesses wrong now and then: every piece is turned the way the fine surface looks"""
    from scipy.sparse.csgraph import connected_components
    E = np.vstack([T[:, [0, 1]], T[:, [1, 2]]]); _, l = connected_components(sparse.coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), shape=(len(V), len(V))), directed=False); kt = cKDTree(H['V']); _, ix = kt.query(V[T].mean(1)); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); d = (f * H['N'][ix]).sum(1); own = l[T[:, 0]]; T = T.copy()
    for c in np.unique(own):
        m = own == c
        if d[m].sum() < 0: T[m] = T[m][:, ::-1]
    return T
def cut(H, target, dense=None):
    """as many facets as it is worth. dense: how much more each corner is worth. -> (V, T) of the coarse one"""
    ob = _object(H['V'], H['F']); t = ob.modifiers.new('t', 'TRIANGULATE'); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1.0, target / max(1, len(H['T']))); m.use_collapse_triangulate = True
    if dense is not None:
        g = ob.vertex_groups.new(name='w'); q = np.clip(dense, 0.06, 0.94); lv = np.round(q * 20).astype(int)      # (never quite 0 or 1: Blender then leaves an edge alone altogether)
        for k in range(1, 21): ids = np.where(lv == k)[0]; (len(ids)) and g.add([int(i) for i in ids], k / 20, 'REPLACE')
        m.vertex_group = 'w'; m.invert_vertex_group = True; m.vertex_group_factor = 9.0
    V, F, me = _apply(ob); bpy.data.objects.remove(ob); T = tris(F); a = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); return V, aright(H, V, T[a > 1e-6])
def corners(H, V, T, attrs, inset=0.30, nq=0.22):
    """every facet's corners, each with the fine surface's own normal a little way in from it, and attrs (arrays by fine corner) read off the fine surface there; equal ones made one"""
    b = BVHTree.FromPolygons([tuple(p) for p in H['V']], [tuple(t) for t in H['T'].tolist()]); TT, VV, NN = H['T'], H['V'], H['N']; fn = unit(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])); at = {}; oP, oN, oA, idx = [], [], [[] for _ in attrs], []
    def bary(p, t): a, b_, c = VV[TT[t]]; v0, v1, v2 = b_ - a, c - a, p - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; k = d00 * d11 - d01 * d01; v = (d11 * d20 - d01 * d21) / k if abs(k) > 1e-12 else 0; w = (d00 * d21 - d01 * d20) / k if abs(k) > 1e-12 else 0; return np.array([1 - v - w, v, w])
    for f, t in enumerate(T):
        c = V[t].mean(0)
        for i in t:
            p = V[i]; q = p + (c - p) * inset; h = b.find_nearest(Vector(q)); w = bary(np.array(h[0]), h[2]); n = unit(w @ NN[TT[h[2]]])
            if n @ fn[f] < 0.35: n = unit(n + fn[f] * 0.8)
            h2 = b.find_nearest(Vector(p)); w2 = bary(np.array(h2[0]), h2[2]); k = (int(i), *(np.round(n / nq).astype(int)))
            if k not in at:
                at[k] = len(oP); oP.append(p); oN.append(n)
                for a, o in zip(attrs, oA): o.append(w2 @ a[TT[h2[2]]])
            idx.append(at[k])
    return np.array(oP), np.array(oN), [np.array(o) for o in oA], np.array(idx).reshape(-1, 3)
