"""Powder, fire, frost, sparks, and the players' tricks. Each is a thing that could be made on a bench: a jar of lightning, a whirled slat, a pot that breaks, a bellows, lake ice."""
from kit import *
def explode(i, k=1.0):
    p = powder(1.5, 4.6 * k, 0.62, 9000, 0.055 * k, 0.30 * k, 0.034 * k ** .5, 1.1, .4, .16); o = nrm(0.6 * hp(p, 800, 1)) * 0.55
    for f, q, g in ((190 * u(.93, 1.07) / k, 1.4, 1), (520 * u(.93, 1.07) / k, 1.6, .75), (1300, 1.6, .35)): o = o + g * nrm(sweep(p, f, q))
    x = drive(squash(nrm(o + 0.9 * boom(p, 50 / k, 1.6)), .5), 2.8, .1)
    return place(lay((x, 0, 1), (nrm(strew('rock', 1.3, 55, 5, .9 * k, .45)), .10, .20), (nrm(strew('pebble', 1.5, 230, 14, .9, .5)), .12, .17), (nrm(strew('grit', 1.2, 1700, 90, 1.1, .4)), .05, .09)), (30, 24, 12), .6, .5, .16, tail=.9, stereo=False)
S('S_Explosion', 4, explode, air=0.62, dense=0.4, r=0.25)
S('S_Launcher', 3, lambda i: drive(nrm(lay((nrm(drive(nrm(ring(tube(118 * u(.95, 1.05), 7, 7, True, .86), push(1.6, .6), .3)), 3)), 0, 1), (nrm(hit(board(190, 'oak', 1.8), .9, None, .4)), 0, .4), (swish(.28, arc(.28, 30, .3), .026), .01, .28), (puff(.22, 1.2), .0, .35))), 1.8), air=0.55, dense=0.4, r=0.04)
def sparks(n=14, d=.16, jar=1500, big=1.0):
    t = np.concatenate([[0], np.sort(R.exponential(d * .33, n))]); t = t[t < d]; A = np.concatenate([[1.3 * big], R.uniform(.2, .9, len(t) - 1) * np.exp(-t[1:] / (d * .6))]); o = np.zeros(n_(d + .06))
    for q, a in zip(t, A): z = powder(.014, .32 * u(.8, 1.4), 1.5, 26000, .0018, .004, .0010); j = int(q * SR); m = min(len(z), len(o) - j); o[j:j + m] += a * z[:m]
    return lay((nrm(o), 0, 1), (nrm(hit(cup(jar * u(.95, 1.05), 'glass', .35, 6), .05)), .001, .22), (nrm(hit(lump(jar * .45, 'brass', 12, .10, .3), .12)), 0, .2))
S('S_Zap', 6, lambda i: drive(nrm(lay((sparks(int(u(9, 18)), u(.12, .2)), 0, 1), (thud(130, 'cork', 3, 10), 0, .3))), 1.6), air=0.85, dense=0.3, r=0.02)
S('S_Chain', 5, lambda i: lay((nrm(strew('link', .26, 95, 26, u(.9, 1.3), .16, 12, 1.8)), 0, 1), (nrm(hit(lump(u(700, 840), 'iron', 16, .12, .3), .25)), 0, .5), (rub(arc(.2, 90, .3), np.hanning(n_(.2)), lump(1700, 'iron', 14, .3), .8, None, 7000), .01, .12)), air=0.93, dense=0.4, r=0.04)
def glassharp(d, f, e): x = wheel(np.full(n_(d), f), .16 * e + .0005, 4.2, .08, .2, .6); return nrm(ring(cup(f, 'glass', 2.2, 6, .003), x * .05, d + .1)[:n_(d)]) * e
S('S_Beam', 2, lambda i: (lambda d, e: lay((glassharp(d, 293, e), 0, .7), (glassharp(d, 293 * 1.4142, e), .02, .5), (nrm(sparks(60, d, 1700)[:n_(d)]) * e, 0, .35), (blow(d, e, ((620, 2), (2300, 2)), 0, .2), 0, .3)))(.62, soft([(0, 0), (.06, 1), (.42, .9), (.62, 0)], .62)), air=0.8, r=0.08)
def roarer(d, r0, r1, v0, v1, dia=.022, deep=.75):
    """a flat bit of wood whirled on a string"""
    r = env([(0, r0), (d, r1)], d); ph = 2 * np.pi * np.cumsum(r) / SR; v = env([(0, v0), (d, v1)], d) * (1 + .22 * np.sin(ph)); s = swish(d, v, dia, (.92, 1.02), 5, 7, .5, .04, False); tw = 1 + deep * np.sin(ph * 5.02); return nrm(s * tw * (1 + .35 * np.sin(ph + 1)))
S('S_Energy', 3, lambda i: (lambda d: lay((roarer(d, 5, 13, 20, 52) * soft([(0, 0), (.05, .5), (d * .85, 1), (d, .15)], d), 0, 1), (swish(d, env([(0, 14), (d, 40)], d), .03, (.8, 1), 5, 2.4), 0, .3), (creak(soft([(0, 26), (d, 120)], d), lump(880, 'rope', 12), jit=.12), 0, .14)))(.40), air=0.8, r=0.04)
def flame(i): d = u(.62, .78); e = soft([(0, 0), (.05, 1), (.22, .62), (d, 0)], d); w = .55 + .45 * np.clip(np.abs(lp(R.standard_normal(n_(d)), 17, 1)) * 30, 0, 1.4); return lay((blow(d, e * w, ((105, 1), (300, 1.1), (820, 1.2), (2000, 1.2)), .25, .12), 0, 1), (puff(.3, 2.4, 0, .012), 0, .8), (nrm(strew('spark', d, 330, 60, 1.1, .35)), .03, .3), (flap(70, 1, .1, 14, .3), .02, .4))
S('S_Flame', 5, flame, air=0.52, r=0.08)
def saw(i): d = .52; b = disc(540 * u(.97, 1.03), 'steel', .35, 1.2, .005); b[2] *= (b[0] / 540) ** .8; r = env([(0, 40), (.12, 92), (d, 78)], d); tk = creak(r, b, jit=.02, catch=0, own=.3); return lay((tk[:n_(d)] * soft([(0, 0), (.04, 1), (.4, .85), (d, 0)], d), 0, .8), (swish(d, env([(0, 30), (.12, 74), (d, 60)], d), .006, (.9, 1), 5, 3), 0, .5), (nrm(hit(lump(900, 'iron', 14, .1, .3), .2)), 0, .4))
S('S_Saw', 3, saw, air=0.9, r=0.05)
S('S_Plasma', 3, lambda i: lay((bottle(u(205, 235), soft([(0, 0), (.02, 1), (.12, .4), (.34, 0)], .34), 8, 2.4), 0, 1), (cork(u(300, 340)), 0, .7), (nrm(hit(cup(2100, 'glass', .3, 5), .06)), .004, .16), (puff(.3, 1.4), 0, .5)), air=0.62, r=0.05)
def frost(i): return lay((nrm(crowd(grains('ice', 14, 1.0), np.sort(R.exponential(.05, 26)), heavy(26, 1.3, .15), .42)), 0, 1), (snap(lump(u(900, 1200), 'ice', 18, .35), 8, .02, .10, 'ice', .05), 0, .8), (blow(.4, soft([(0, 0), (.02, 1), (.4, 0)], .4), ((2300, 1.8), (5200, 1.6)), 0, .3), .01, .2), (thud(190, 'ice', 1.4, 14, .15), .02, .4))
S('S_Frost', 4, frost, air=0.92, dense=0.3, r=0.05)
S('S_Blink', 2, lambda i: lay((blow(.15, np.linspace(0, 1, n_(.15)) ** 3, ((260, 1.4), (800, 1.6), (2100, 1.6)), .1, .2), 0, .8), (cork(u(210, 240)), .15, 1), (puff(.26, 1.6), .152, .7), (jingle(4, .06, 4200), .155, .14)), air=0.55, r=0.05)
S('S_Shield', 2, lambda i: lay((nrm(hit(join(board(150, 'oak', 1.1), gain(cup(330, 'brass', .6, 6, .01), .55)), 1.2, None, .3)), .03, 1), (rub(arc(.06, 70, .7), np.hanning(n_(.06)), lump(620, 'leather', 12), .9, None, 4400), 0, .3), (drum(82, .8), .03, .6), (nrm(strew('link', .10, 50, 14, 1.2)), .035, .12)), air=0.62, r=0.1)
S('S_ShieldBreak', 3, lambda i: lay((snap(join(cup(430, 'clay', .5, 7), lump(560, 'clay', 18, .3)), 9, .012, .3, 'clay', .10, 1.2), 0, 1), (nrm(strew('clay', .55, 95, 10, 1.1, .18)), .012, .7), (snap(board(180, 'oak', 1.4, k=.6), 6, .010, .5, 'stick', .06), 0, .6), (thud(84, 'cork', 8, 14), .01, .6)), air=0.8, dense=0.4, r=0.06)
def bellows(d, f0=300, f1=900): e = np.linspace(0, 1, n_(d)) ** 1.4; return lay((sweep(blow(d, e, ((500, 1.2), (1500, 1.4)), .15, .3), soft([(0, f0), (d, f1)], d), 1.6), 0, 1), (creak(soft([(0, 18), (d, 60)], d), lump(330, 'leather', 16, 1.3), jit=.25), 0, .3))
S('S_PowerUp', 3, lambda i: wide(lay((nrm(bellows(.26)), 0, .7), (drum(78, 1), .27, .95), (nrm(hit(lump(520, 'brass', 16, .14, .3), .3)), .27, .45), (puff(.35, 2.2, 0, .01), .27, .6), (twang(104, .55, [(0, 330, 950), (.3, 900, 2200), (1, 480, 1500)], .8, .7), .272, .34), (nrm(strew('spark', .4, 160, 30)), .28, .12)), 7, .3), air=0.6, r=0.12)
def inhale(d): e = np.linspace(0, 1, n_(d)) ** 1.2 * np.minimum(1, np.linspace(9, 0, n_(d))); return blow(d, e, ((620, 3), (1500, 3.4), (2600, 3)), .05, .1)
S('S_Revive', 1, lambda i: place(lay((nrm(inhale(.46)), 0, .75), (nrm(hit(join(skin(50, 'flesh', 3, .2), lump(104, 'flesh', 9, 2.4)), 18)), .02, .6), (nrm(hit(join(skin(58, 'flesh', 2.6, .2), lump(120, 'flesh', 9, 2.2)), 13)), .26, .5), (drum(88, .9), .47, .7), (mbira(deg(10), .9, .2, .6), .47, .6), (mbira(deg(13), .8, .2, .6), .478, .5), (mbira(deg(15), .7, .2, .6), .488, .4)), (6, 5, 3), .65, .5, .3, tail=.5), air=0.6, r=0.25)
def phase(i): d = 1.0; roll = np.cumsum(np.linspace(.12, .034, 14)); return place(lay((rattle(lambda v, j: drum(60, .8, .2) * 1.0, [(q, .25 + .055 * k) for k, q in enumerate(roll)]), 0, .8), (creak(soft([(0, 10), (.9, 46)], .95), lump(140, 'stone', 26, 1.6), jit=.3), .05, .4), (blow(.98, np.linspace(0, 1, n_(.98)) ** 2, ((200, 1.3), (620, 1.4)), .3, .1), .02, .5), (slam(1), .98, 1.0), (hornc_(78, 1.2), .98, .5)), (20, 16, 9), .72, .5, .3, tail=1.2)
def hornc_(f, d): return horn(np.full(n_(d), f), 1.05 * soft([(0, 0), (.05, 1), (d * .6, .85), (d, 0)], d), bell=1.3)
from s_beasts import slam
S('S_Phase', 1, phase, air=0.5, r=0.4, dense=0.3, up=-1)
def door(i): return place(lay((nrm(hit(lump(900, 'iron', 14, .15, .3), .25)), 0, .4), (creak(soft([(0, 26), (.16, 62), (.42, 30)], .46), board(150, 'oak', 2.0), jit=.22), .04, .5), (rub(arc(.42, 40, .4), np.hanning(n_(.42)), board(120, 'oak', 2.0), 1.0, None, 2600), .03, .2), (nrm(hit(board(74, 'oak', 2.1), 3.2, None, .5)), .50, 1), (nrm(hit(lump(640, 'iron', 14, .15, .3), .35)), .505, .4), (nrm(hit(lump(1100, 'iron', 12, .12, .3), .2)), .56, .25)), (6, 5, 3), .7, .5, .25, tail=.35, stereo=False)
S('S_Door', 2, door, air=0.5, r=0.12, dense=0.3)
S('S_Bell', 2, lambda i: lay((nrm(hit(join(cup(498 * u(.99, 1.01), 'brass', 1.3, 8, .011), gain(cup(249, 'brass', .7, 3, .01), .35)), .25, 2.2, .2, .06)), 0, 1), (nrm(hit(lump(1500, 'iron', 10, .1), .1)), 0, .16)), air=0.85, r=0.4)
import s_guns
S('S_Revolver', 3, lambda i: REG['G_SaloonSix'][1](i), air=0.62, r=0.06)
S('S_Shotgun', 3, lambda i: REG['G_Sawbuck'][1](i), air=0.62, r=0.06)
