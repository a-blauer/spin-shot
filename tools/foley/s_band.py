"""The band: single notes and strokes for the game's own music (src/score.js puts them together). Notes are numbered as in kit.deg: five to an octave, 5 = 278 Hz."""
from kit import *
P = dict(room=(6, 5, 3), wet=.24, tail=.45)
def rm(x, p=0.0, **k): q = {**P, **k}; return place(pan(nrm(x), p) if np.ndim(x) == 1 else x, q['room'], .62, .5, q['wet'], tail=q['tail'])
N_ = dict(level=-15, r=.12, br='96k', pack='band')
for k in (5, 8, 10, 12, 15, 18): S(f'M_Tine{k}', 2, lambda i, k=k: rm(mbira(deg(k), (.75, 1.0)[i], (.10, .24)[i], .62), -.25), **N_)
def lute(f, d=1.3, v=1.0): f = f * 2 ** (.0325 * f / 1200); x = gut(np.full(n_(d), f), d, .16 + .1 * (1 - v), .28 + .15 * (1 - v), .85, .1, .7); b = ring(join(board(196, 'box', 1.4), tube(118, 5, 3)), x * .05, d); return nrm(nrm(x) + .55 * nrm(b)[:len(x)]) * v
for k in (0, 3, 5, 8, 10, 13): S(f'M_Lute{k}', 2, lambda i, k=k: rm(lute(deg(k), 1.4, (.8, 1.0)[i]), .3), **N_)
S('M_Low', 3, lambda i: rm(drum(u(62, 66), 1.0, .15, ms=3.6), 0), **{**N_, 'air': .4})
S('M_Mid', 3, lambda i: rm(drum(u(112, 120), .85, .35), .15), **N_)
S('M_Slap', 3, lambda i: rm(lay((drum(u(150, 170), .7, .95, ms=.5), 0, 1), (nrm(hit(lump(1100, 'skin', 12, .4), .2)), 0, .5)), .2), **N_)
S('M_Spoon', 3, lambda i: rm(spoons(1), .45), **N_)
S('M_Shake', 3, lambda i: rm(nrm(strew('seed', .09, 1500, 300, 1.2, None, shape=[.1, 1, .5, .05])), -.45), **N_)
S('M_Jingle', 2, lambda i: rm(jingle(6, .05, 3400), -.35), **N_)
S('M_Harp', 4, lambda i: rm(twang(deg(-5), .75, [[(0, 420, 1250), (.25, 900, 2200), (1, 380, 1100)], [(0, 900, 2300), (.3, 480, 1400), (1, 420, 1200)], [(0, 380, 1150), (.4, 620, 1700), (1, 980, 2400)], [(0, 640, 1800), (1, 640, 1800)]][i], .9, .8), -.5), **N_)
def bow(notes, d, v=.2): e = soft([(0, 0), (.25, 1), (d - .4, .95), (d, 0)], d); w = 1 + .16 * np.maximum(0, np.sin(2 * np.pi * 2.0 * t_(d))) ** 6; return lay(*[(nrm(wheel(np.full(n_(d), deg(k) * u(.999, 1.001)), v * e * w + .0004, 3.2)) * e, 0, g) for k, g in notes])
S('M_Drone', 1, lambda i: (lambda y: np.concatenate([y[-n_(.5):], y, y[:n_(.5)]]))(loop(6.0, lambda d: wide(nrm(lay(*[(nrm(wheel(np.full(n_(d), deg(k)), .2 * np.ones(n_(d)) * (1 + .12 * np.sin(2 * np.pi * .33 * t_(d) + k)), 3.2)), 0, g) for k, g in ((0, 1), (3, .7), (5, .45))])), 11, .4))), level=-17, loops=True, br='96k', pack='band')
for k in (10, 13, 15): S(f'M_Pipe{k}', 1, lambda i, k=k: rm(bottle(np.full(n_(1.5), deg(k)) * (1 + .006 * np.sin(2 * np.pi * 5 * t_(1.5)) * np.clip(t_(1.5) - .3, 0, 1)), soft([(0, 0), (.07, 1), (.9, .8), (1.5, 0)], 1.5), 20, 1.4), .1), **{**N_, 'r': .2})
S('M_Horn', 2, lambda i: rm(horn(np.full(n_(2.0), deg((-5, -2)[i])), 1.06 * soft([(0, 0), (.12, 1), (1.3, .9), (2.0, 0)], 2.0) + .001, bell=1.3), -.1, room=(14, 10, 6), wet=.35, tail=1.0), **{**N_, 'r': .3})
