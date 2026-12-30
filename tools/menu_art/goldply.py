"""(NOTES 580) A figure cast in gold: the same PLY with its colours taken for how deep in the gold they lie.   goldply.py IN OUT (names in ply/)"""
import sys, os, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); a, b = sys.argv[1:3]; d = open(f'{H}/ply/{a}.ply', 'rb').read(); i = d.index(b'end_header\n') + 11; h = d[:i].decode(); n = int(h.split('element vertex ')[1].split()[0])
T = [('x', '<f4'), ('y', '<f4'), ('z', '<f4'), ('r', 'u1'), ('g', 'u1'), ('b', 'u1')] + ([('a', 'u1')] if 'property uchar alpha' in h else []); V = np.frombuffer(d, np.dtype(T), n, i).copy(); f = d[i + V.nbytes:]
c = np.stack([V['r'], V['g'], V['b']], 1) / 255.; c = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055); red = np.clip((c[:, 0] - c[:, 1] * 1.75) * 3.2, 0, 1) * (c[:, 1] < .42); l = c @ [.3, .55, .15]
def ramp(L, k): L = np.array([[(q >> s & 255) / 255 for s in (16, 8, 0)] for q in L]); x = np.clip(k, 0, .9999) * (len(L) - 1); j = x.astype(int); t = (x - j)[:, None]; return L[j] * (1 - t) + L[j + 1] * t
g = ramp([0x6e4418, 0xb07424, 0xe2a432, 0xf2bc42, 0xffdc80], .1 + 1.05 * l); r = ramp([0x5c141c, 0xa81e2c, 0xd8404a], .2 + 1.1 * l); o = g + (r - g) * red[:, None]; o = np.where(o <= .04045, o / 12.92, ((o + .055) / 1.055) ** 2.4)
for k, q in enumerate('rgb'): V[q] = np.clip(o[:, k] * 255, 0, 255)
open(f'{H}/ply/{b}.ply', 'wb').write(d[:i] + V.tobytes() + f); print(b, n)
