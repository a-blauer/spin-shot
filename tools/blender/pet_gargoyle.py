"""The little gargoyle for a shoulder (level 39's prize): the big one (wax_gargoyle.py), sitting as it sits on its ledge, made lighter and put into the game's code.   python3 pet_gargoyle.py BONES.json TRIANGLES
BONES.json: the 23 bones of the sitting pose, as the game gives them (tests/night/candle_bones.js)"""
import json, base64, zlib, sys, os, numpy as np, bpy
W = os.path.dirname(os.path.abspath(__file__)) + '/../..'; d = json.load(open(W + '/public/folk_wax1.json'))['creatures']['Gargoyle']; L = d['lods'][1]; raw = zlib.decompress(base64.b64decode(L['b64']), -15); o = 0; v = L['v']
def take(t, n):
    global o
    a = np.frombuffer(raw, t, n, o).copy(); o += (a.nbytes + 3) // 4 * 4; return a
def undo(a, k): a = a.reshape(-1, k).astype(np.int64); return np.cumsum(a, 0).astype(np.int16)
P = undo(take('<i2', v * 3), 3) / 32.0; N = take('i1', v * 2); C = take('u1', v * 3).reshape(-1, 3); D = take('u1', v * 2); T = take('<i2', v * 4); Bi = take('u1', v * 4).reshape(-1, 4); Bw = take('u1', v * 4).reshape(-1, 4) / 255.0; I = take('<u2', L['i']).astype(np.int64)
hw = 0
for i in range(len(I)):
    if I[i] == 0: I[i] = hw; hw += 1
    else: I[i] = hw - I[i]
M = np.array(json.load(open(sys.argv[1]))).reshape(-1, 4, 4).transpose(0, 2, 1); print(v, len(I) // 3, len(M), Bi.max(), P.min(0), P.max(0))
# its wings folded back, or they would be in his face
def turn(a, b, p): a, b = np.radians(a), np.radians(b); Y = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); Z = np.array([[np.cos(b), -np.sin(b), 0], [np.sin(b), np.cos(b), 0], [0, 0, 1]]); m = np.eye(4); m[:3, :3] = Z @ Y; m[:3, 3] = np.array(p) - m[:3, :3] @ np.array(p); return m
# (the arms and legs are kept spread apart in the file, for the carving: back to where they belong, as folk_moves.js `turned` does it)
at = {p['role']: np.array(p['pivot'], float) for p in d['parts']}; M = M.copy()
for role, b, sd in (('ArmFront', 7, 1), ('ArmBack', 10, -1), ('LegFront', 13, 1), ('LegBack', 16, -1)):
    a = -np.radians(d['spread'].get(role, 0) * sd); X = np.eye(4); X[:3, :3] = [[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]]; X[:3, 3] = at[role] - X[:3, :3] @ at[role]
    for i in range(3): M[b + i] = M[b + i] @ X
M[21] = M[2] @ turn(42, 10, d['J']['rag']); M[22] = M[2] @ turn(-42, -10, d['J']['cape'])
H = np.c_[P, np.ones(v)]; Q = np.zeros((v, 3)); w = Bw / np.maximum(1e-6, Bw.sum(1, keepdims=True))
for k in range(4): Q += w[:, k:k + 1] * np.einsum('nij,nj->ni', M[Bi[:, k]], H)[:, :3]
K = D.reshape(-1, 2); print('materials', {int(k): int((K[:, 0] == k).sum()) for k in np.unique(K[:, 0])}, {int(k): int((K[:, 1] == k).sum()) for k in np.unique(K[:, 1])}); E_ = [Q[(K[:, 0] == 255) & (Q[:, 0] * e > 0)] for e in (1, -1)]; print('eyes', [(q.mean(0).round(1).tolist(), q.std(0).round(1).tolist(), len(q)) for q in E_ if len(q)])
# one skin again: what was cut for its colors is sewn up
own = Bi[np.arange(v), Bw.argmax(1)]; print('reach', {int(k): (Q[own == k].min(0).round(0).astype(int).tolist(), Q[own == k].max(0).round(0).astype(int).tolist()) for k in np.unique(own)})
key = np.round(Q * 20).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); F = inv[I].reshape(-1, 3); F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; col = np.zeros((len(first), 3)); n = np.zeros(len(first)); np.add.at(col, inv, C); np.add.at(n, inv, 1); col /= n[:, None]
me = bpy.data.meshes.new('g'); me.from_pydata(Q[first].tolist(), [], F.tolist()); me.validate(); at = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[col / 255.0, np.ones(len(col))].astype(np.float32).ravel()); ob = bpy.data.objects.new('g', me); bpy.context.scene.collection.objects.link(ob); want = int(sys.argv[2]); md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = want / len(F); dg = bpy.context.evaluated_depsgraph_get(); m2 = ob.evaluated_get(dg).to_mesh(); m2.calc_loop_triangles()
nv = len(m2.vertices); V = np.zeros(nv * 3, np.float32); m2.vertices.foreach_get('co', V); V = V.reshape(-1, 3); nn = np.zeros(nv * 3, np.float32); m2.vertices.foreach_get('normal', nn); nn = nn.reshape(-1, 3); cc = np.zeros(nv * 4, np.float32); m2.color_attributes['c'].data.foreach_get('color', cc); cc = cc.reshape(-1, 4)[:, :3]; tr = np.zeros(len(m2.loop_triangles) * 3, np.int32); m2.loop_triangles.foreach_get('vertices', tr)
print('now', nv, len(tr) // 3, V.min(0), V.max(0), cc.mean(0)); b = V.astype(np.float32); b = np.round(b * 64).astype('<i2').tobytes() + np.round(nn * 127).astype('i1').tobytes() + np.round(np.clip(cc, 0, 1) * 255).astype('u1').tobytes(); b += b'\0' * (len(b) % 2) + tr.astype('<u2').tobytes()
js = '''// (NOTES 611) The little gargoyle for a gnome's shoulder, level 39's prize: the gargoyle of the Candle Cathedral as it sits on its ledge, made lighter (tools/blender/pet_gargoyle.py writes this file). Places in 64ths, its feet at y 0, its front to +z.
const V = %d, I = %d, D = '%s';
// { pos, nor, col, idx } for a toy's clay()
export const gargoyleMesh = () => { const s = atob(D), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const P = new Int16Array(u.buffer, 0, V * 3), N = new Int8Array(u.buffer, V * 6, V * 3), C = new Uint8Array(u.buffer, V * 9, V * 3), o = V * 12 + (V * 12) %% 2, X = new Uint16Array(u.buffer.slice(o, o + I * 2)); return { pos: Array.from(P, (v) => v / 64), nor: Array.from(N, (v) => v / 127), col: Array.from(C, (v) => v / 255), idx: Array.from(X) }; };
''' % (nv, len(tr), base64.b64encode(b).decode()); open(W + '/src/gargoyle_small.js', 'w').write(js); print(len(js) // 1024, 'KB')
