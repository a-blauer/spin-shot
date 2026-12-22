# Hanging cloth for the robed ones: a folded, torn-hemmed skirt or mantle that can be seen into (NOTES 365)
from hum import *
from bkit import _obj
def folds(a, k=11, seed=0): return math.sin(a * k + seed) * 0.6 + math.sin(a * (k * 2 + 1) + seed * 2) * 0.25
def gown(prof, seg, seed, hem, c=(0, 0, 0), k=11, deep=0.09, lean=0.0, cols=None):
    """A skirt of cloth: profile (radius, y) from the top down, folded all round, its hem torn; two-faced so it can be seen into."""
    G0, G1, G2, HEM = cols or (C(0x33262c), C(0x1b1216), C(0x4e3c42), ROT2); bm = bmesh.new(); R = []; y0, y1 = prof[0][1], prof[-1][1]
    for q, (r, y) in enumerate(prof):
        t = (y0 - y) / (y0 - y1); row = []
        for j in range(seg):
            a = 2 * math.pi * j / seg; f = folds(a, k, seed); rr = r * (1 + deep * f * (0.25 + t)); yy = y - (hem * (0.5 + 0.5 * math.sin(a * 5 + seed * 3)) * (0.6 + 0.4 * math.sin(a * 13 + seed)) if q == len(prof) - 1 else 0)
            row.append(bm.verts.new((c[0] + rr * math.cos(a), c[1] + yy, c[2] + rr * math.sin(a) * 0.92 + lean * t * t)))
        R.append(row)
    for A, B in zip(R, R[1:]):
        for j in range(seg): bm.faces.new((A[j], A[(j + 1) % seg], B[(j + 1) % seg], B[j]))
    inn = [bm.verts.new((v.co.x * 0.84, v.co.y + 9, v.co.z * 0.84)) for v in R[-1]]
    for j in range(seg): bm.faces.new((R[-1][j], R[-1][(j + 1) % seg], inn[(j + 1) % seg], inn[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); ob = _obj('gown', bm)
    def paint(m, n):
        a = math.atan2((m.z - c[2]) / 0.92, m.x - c[0]); t = (y0 + c[1] - m.y) / (y0 - y1); f = folds(a, k, seed); p = mix(G0, G2, max(0, f) * 0.8) if f > 0 else mix(G0, G1, min(1, -f * 1.4))
        return mix(p, HEM, max(0, t - 0.72) * 1.6 * (0.6 + 0.4 * math.sin(a * 7 + seed)))
    return ob, paint
