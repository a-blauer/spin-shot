"""(NOTES 569) The carved folk (tools/blender/out/folk) as PLY for the menu pictures, standing at rest.   folkply.py Boar Basher ...  ->  ply/f_<name>.ply"""
import sys, os, json, struct; import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(H, '..', 'blender'); sys.path.insert(0, B); import folk_whole as fw
lin = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.clip(c, 0, 1), 1 / 2.4) - 0.055)
for n in sys.argv[1:]:
    q = json.load(open(f'{B}/out/folk/{n}.json'))['lod'][0]; P = np.array(q['pos'], float).reshape(-1, 3); C = np.array(q['rgb'], float).reshape(-1, 3); C = C / 255 if C.max() > 1.5 else C; F = np.array(q['idx']).reshape(-1, 3)
    bi, bw = np.array(q['bi']).reshape(-1, 4), np.array(q['bw']).reshape(-1, 4); W = np.zeros((len(P), len(fw.BONES))); [np.add.at(W, (np.arange(len(P)), bi[:, j]), bw[:, j] / 255.0) for j in range(4)]; R = fw.rest(P, W) if hasattr(fw, 'rest') else P
    V = R; col = np.clip(lin(C) * 255, 0, 255).astype('u1')
    with open(f'{H}/ply/f_{n}.ply', 'wb') as f:
        f.write(f"ply\nformat binary_little_endian 1.0\nelement vertex {len(V)}\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nelement face {len(F)}\nproperty list uchar int vertex_indices\nend_header\n".encode())
        a = np.zeros(len(V), dtype=[('p', '<f4', 3), ('c', 'u1', 3)]); a['p'] = V; a['c'] = col; f.write(a.tobytes()); b = np.zeros(len(F), dtype=[('n', 'u1'), ('i', '<i4', 3)]); b['n'] = 3; b['i'] = F; f.write(b.tobytes())
    print(n, len(V), len(F), V.min(0).round(), V.max(0).round(), C.min().round(2), C.max().round(2))
