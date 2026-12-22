from hum import *
def fan(P, c, r, th, d, seed, tris=120, tilt=0.12):
    """A bracket fungus: a thick half disc, ringed on top, pale lip, standing out along d."""
    d = Vector(d).normalized(); side = Vector((0, 1, 0)).cross(d); side = (side if side.length > 0.05 else Vector((1, 0, 0))).normalized(); up = d.cross(side)
    ob = lathe([(0, th), (r * 0.4, th * 0.95), (r * 0.75, th * 0.62), (r * 0.96, th * 0.1), (r, -th * 0.2), (r * 0.9, -th * 0.42), (r * 0.3, -th * 0.7), (0, -th * 0.8)], seg=24, name='fan'); deform(ob, lambda v: Vector((v.x * (1 + 0.07 * math.sin(math.atan2(v.z, v.x) * 5 + seed)), v.y + tilt * v.z, max(v.z, -r * 0.25) * (0.86 + 0.06 * math.sin(math.atan2(v.z, v.x) * 3 + seed)))))
    M = Matrix(((side.x, up.x, d.x, c[0]), (side.y, up.y, d.y, c[1]), (side.z, up.z, d.z, c[2]), (0, 0, 0, 1))); ob.matrix_world = M; bake_world(ob); MI = M.inverted()
    def paint(m, n):
        q = MI @ m; t = math.hypot(q.x, q.z) / r
        if (MI.to_3x3() @ n).y < -0.25: return mix(FLESH(0.75), C(0x5a4030), 0.35)
        if t > 0.92: return mix(CAP(0.6), FLESH(1), 0.5)
        return mix(CAP(1), C(0x2a120c), 0.42 if int(t * 5.5 + 0.35 * math.sin(math.atan2(q.z, q.x) * 3)) % 2 else 0.06)
    P.add(ob, paint, tris); return ob
