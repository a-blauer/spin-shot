# (NOTES 401) parchment with a worn edge, to stretch as nine pieces, and a tileable dark board
import numpy as np, sys
from PIL import Image, ImageFilter
R = np.random.RandomState(5); S = 640
def fbm(s, o, seed, tile=False):
    r = np.random.RandomState(seed); a = np.zeros((s, s))
    for k in range(o): n = 4 * 2 ** k; g = r.rand(n, n); g = np.pad(g, ((0, 1), (0, 1)), mode='wrap'); a += np.asarray(Image.fromarray((g * 255).astype('u1')).resize((s, s), Image.BICUBIC, box=(0, 0, n, n))) / 255 * .55 ** k
    return (a - a.min()) / (a.max() - a.min())
y, x = np.mgrid[0:S, 0:S].astype(float); m = 16; e = np.minimum(np.minimum(x, S - 1 - x), np.minimum(y, S - 1 - y)); cx = np.minimum(x, S - 1 - x); cy = np.minimum(y, S - 1 - y); r = 30; co = np.where((cx < m + r) & (cy < m + r), r - np.hypot(np.maximum(0, m + r - cx), np.maximum(0, m + r - cy)) + m, e)
j = fbm(S, 6, 2) * 13 + fbm(S, 7, 9) * 5; a = np.clip((co - j) / 1.6, 0, 1); d = co - j; n = fbm(S, 6, 3); f = fbm(S, 8, 4); t = np.clip(d / 46, 0, 1)
hi, lo, burn = np.array([247, 231, 194.]), np.array([232, 206, 156.]), np.array([176, 124, 68.]); c = hi * (1 - n[..., None] * .75) + lo * n[..., None] * .75; c = c * t[..., None] ** .55 + burn * (1 - t[..., None] ** .55); c *= (.955 + .07 * f)[..., None]
Image.fromarray(np.dstack([np.clip(c, 0, 255), a * 255]).astype('u1')).save('parts/paper.png')
