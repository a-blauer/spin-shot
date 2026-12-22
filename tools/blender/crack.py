from hum import *
def craze(P, ps, O, lit, n=24, seed=9, w=4.4, reach=130, low=-0.45, jitter=0.2):
    """A round skin crazed into plates: a dark split along the edges between them, lit where lit(direction) is true."""
    from scipy.spatial import SphericalVoronoi
    rg = random.Random(seed); cells = np.array([[math.cos(i * 2.39996) * math.sqrt(1 - (1 - 2 * (i + 0.5) / n) ** 2), 1 - 2 * (i + 0.5) / n, math.sin(i * 2.39996) * math.sqrt(1 - (1 - 2 * (i + 0.5) / n) ** 2)] for i in range(n)]) + np.array([[rg.uniform(-jitter, jitter) for _ in range(3)] for _ in range(n)]); cells /= np.linalg.norm(cells, axis=1)[:, None]
    sv = SphericalVoronoi(cells); sv.sort_vertices_of_regions(); seen = set(); O = Vector(O)
    for reg in sv.regions:
        for u, v in zip(reg, reg[1:] + reg[:1]):
            if (min(u, v), max(u, v)) in seen: continue
            seen.add((min(u, v), max(u, v))); a, b2 = Vector(map(float, sv.vertices[u])), Vector(map(float, sv.vertices[v]))
            if max(a.y, b2.y) < low or (a - b2).length < 0.08: continue
            side = a.cross(b2).normalized(); pts = []
            for q in range(4): d = (a.lerp(b2, q / 3) + side * (0.045 * math.sin(q * 2.4 + u) if 0 < q < 3 else 0)).normalized(); h = ps.ray_cast(O + d * reach, -d, reach); (h[0] is not None) and pts.append(h[0])
            if len(pts) < 3: continue
            P.add(ribbon(ps, pts, w, lambda p: p - O, lift=0.3, taper=False), flat(C(0x33211a)))
            if lit(a) and lit(b2): P.add(ribbon(ps, pts, w * 0.48, lambda p: p - O, lift=0.75, taper=False), flat(GLOW(1)))
import random
def maw(P, c, d, r, rows, gum, lip, paint, tooth=None, deep=1.0, seed=0, tris=2400, voxel=1.4, lit=True, n0=17, L0=None, extra=None, thick=0.24):
    """A round mouth at c facing d, of radius r: a swollen lip, a funnel of gum going back to a lit gullet, rows of hooked teeth down it."""
    C0 = Vector(c); D = Vector(d).normalized(); U = Vector((0, 1, 0)).cross(D).normalized(); W = D.cross(U).normalized(); pos = lambda a, q, z: C0 + (U * math.cos(a) + W * math.sin(a)) * q + D * z; L0 = L0 or r * 0.42
    def gp(m, n): t = (m - C0).dot(D) / r; return mix(gum[0], gum[1], max(0, min(1, 0.55 - t * 0.9)))
    K = Clay(voxel); K.limb([tuple(C0 - D * r * 0.95 * deep), tuple(C0 - D * r * 0.3), tuple(C0 + D * r * 0.1)], [r * 0.92, r * 1.08, r * 1.02], paint, k=0)
    for i in range(16): a = i * math.pi / 8 + seed; K.egg(tuple(pos(a, r * 1.02, r * 0.1)), (r * thick * (1 + 0.16 * math.sin(i * 2.3)),) * 3, lip, k=r * 0.12)
    K.limb([tuple(C0 - D * r * 0.8 * deep), tuple(C0 - D * r * 0.3), tuple(C0 + D * r * 0.45)], [r * 0.34, r * 0.66, r * 0.98], gp, k=1.6, cut=True); extra and extra(K, pos)
    ob, pf = K.build(tris, 'maw'); P.add(ob, pf); lit and P.add(blob((0, 0, 0), (r * 0.42, r * 0.12, r * 0.42), seg=14, name='gullet'), flat(GLOW(1)), 50); 
    if lit: g = P.pieces[-1][0]; g.matrix_world = Matrix.Translation(C0 - D * r * 0.7 * deep) @ Vector((0, 1, 0)).rotation_difference(D).to_matrix().to_4x4(); bake_world(g)
    for ring in range(rows):
        t = ring / max(1, rows - 1); n = round(n0 * (1 - 0.38 * t)); z = r * (0.12 - 0.62 * t * deep); q0 = r * (0.95 - 0.46 * t); L = L0 * (1 - 0.34 * t)
        for i in range(n): a = 2 * math.pi * (i + (ring % 2) * 0.5) / n + seed; k = 1 + 0.22 * math.sin(i * 2.9 + ring); q = pos(a, q0, z); inn = -(U * math.cos(a) + W * math.sin(a)); P.add(skin([tuple(q - inn * L * 0.16), tuple(q + inn * L * 0.34 * k + D * L * 0.4 * k), tuple(q + inn * L * 0.86 * k + D * L * 0.36 * k)], [L * 0.17, L * 0.125, L * 0.012], sub=1, name='t'), tooth or (lambda m, nn: mix(TOOTH, C(0xe8dab0), 0.4)), 26)
    return ob, pos
