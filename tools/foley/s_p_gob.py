"""Chapter 6: the goblins. Small cracked throats that talk through the nose, an ogre, boars, drums, doors, bombs, a stampede."""
from kit import *
from s_p_works import plate_, tickle
from s_p_hill import rockfall
P3 = dict(stereo=False)
SY = [('uh', 'i'), ('ae', 'e'), ('o', 'ae'), ('er', 'uh'), ('i', 'a'), ('u', 'e'), ('a', 'er'), ('e', 'o')]
def gab(d, f0, f1, v, size=.62, rough=.5, chaos=.5, nose=1.0, loud=1.0, tense=.85): return nrm(throat(d, soft([(0, f0), (d * .35, (f0 + f1) * .54), (d, f1)], d), [(0, v[0]), (.45, v[1]), (1, 'uh')], size, .4, rough, chaos, .15, tense, E_(d, .012, .55, .75), nose=nose)) * loud
def talk(i, n, base=265):
    o, t = [], 0.0
    for k in range(n): d = u(.07, .15); f = base * u(.8, 1.3); o.append((gab(d, f, f * u(.75, 1.2), SY[int(R.integers(8))]), t, u(.6, 1))); o.append((nrm(hit(lump(u(1500, 2600), 'flesh', 8, .5), .2)), t, .10)); t += d + u(.0, .04)
    return lay(*o)
for q in range(4): S(f'S_GobTalk{q}', 1, lambda i, q=q: talk(i, (4, 5, 3, 6)[q], (260, 300, 235, 280)[q]), air=.95, r=.04)
S('S_GobAtk', 3, lambda i: lay((gab(.16, u(300, 360), u(230, 270), SY[i], tense=.95), 0, 1), (swish(.18, arc(.18, 34, .5), .02), .03, .3)), air=.93, r=.03)
S('S_GobDie', 3, lambda i: lay((gab(.42, u(390, 450), u(120, 150), SY[i + 2], chaos=.8, rough=.7), 0, 1), (thud(110, 'flesh', 7), .40, .7), (nrm(strew('link', .2, 30, 10)), .4, .1)), air=.88, r=.05)
S('S_GobLaugh', 2, lambda i: lay(*[(gab(.09, (430, 380)[i] - 16 * k, (330, 290)[i] - 14 * k, SY[(i + k) % 3], .58), k * .115 * u(.92, 1.08), 1 - .07 * k) for k in range(6)]), air=.95, r=.04)
S('S_GobPanic', 2, lambda i: lay(*[(gab(u(.13, .2), u(430, 560), u(380, 620), SY[int(R.integers(8))], .55, .6, .7), k * .19 * u(.9, 1.1), u(.7, 1)) for k in range(5)]), air=.95, r=.05)
S('S_GobShout', 2, lambda i: lay((gab(.22, u(300, 340), u(400, 460), SY[i], .66), 0, .9), (gab(.36, u(420, 480), u(240, 280), SY[i + 3], .66, .6), .22, 1)), air=.94, r=.05)
def ogre(d, f, e, path=((0, 'o'), (.3, 'a'), (1, 'uh'))): return lay((throat(d, f, list(path), 2.2, .35, .65, .8, .3, .7, e, nose=.4), 0, 1), (throat(d, np.asarray(f) * 1.5, list(path), 1.6, .3, .7, .9, .2, .8, e), .01, .35))
S('S_OgreGrunt', 2, lambda i: (lambda d: ogre(d, sag_(u(88, 100), u(58, 66), d), E_(d, .04, .5, .7), ((0, 'm'), (.3, 'uh'), (1, 'm'))))(.6), air=.8, r=.06)
S('S_OgreRoar', 1, lambda i: (lambda d: place(ogre(d, soft([(0, 66), (.2, 112), (.8, 100), (d, 56)], d), E_(d, .08, .65, .9)), (30, 24, 12), .5, .5, .2, tail=.6, **P3))(1.4), air=.82, r=.2)
S('S_OgreDie', 1, lambda i: lay((ogre(1.1, sag_(112, 40, 1.1), E_(1.1, .05, .5, .7), ((0, 'a'), (.5, 'uh'), (1, 'u'))), 0, 1), (thud(42, 'cork', 21, 16), 1.05, 1), (rockfall(.6, .8), 1.06, .3), (nrm(strew('link', .4, 50, 10, 1.5)), 1.06, .12)), air=.62, r=.12)
def pig(d, f, e, size=1.1): return lay((throat(d, f, [(0, 'm'), (.4, 'uh'), (1, 'm')], size, .8, .9, 1, .5, .5, e, nose=1.1), 0, 1), (blow(d, e, ((640, 2.4), (1500, 2.6)), .1, .1), 0, .6))
S('S_BoarGrunt', 2, lambda i: lay((pig(.24, u(84, 100), E_(.24, .02, .5, .7)), 0, 1), (pig(.28, u(74, 88), E_(.28, .02, .5, .7)), .28, .8)), air=.85, r=.05)
S('S_BoarSqueal', 1, lambda i: (lambda d: lay((throat(d, soft([(0, 520), (.15, 980), (.6, 860), (d, 480)], d), [(0, 'i'), (.5, 'e'), (1, 'ae')], .7, .5, .7, .9, .1, .95, E_(d, .04, .7, .9), nose=1.0), 0, 1), (pig(d, 130, E_(d, .04, .7, .9)), 0, .4)))(.95), air=.97, r=.06)
S('S_BoarDie', 1, lambda i: lay((throat(.8, soft([(0, 900), (.2, 760), (.8, 190)], .8), [(0, 'i'), (1, 'uh')], .8, .5, .8, 1, .2, .9, E_(.8, .03, .5, .7), nose=1), 0, 1), (thud(56, 'cork', 16), .72, 1), (pig(.3, 70, E_(.3, .04, .4, .5)), .8, .4)), air=.8, r=.08)
S('S_BoarHit', 1, lambda i: lay((nrm(hit(lump(170, 'leather', 16, 1.4), 2.6, None, .5)), 0, 1), (pig(.22, 120, E_(.22, .01, .4, .6)), .01, .6)), air=.7, dense=.3, r=.05)
S('S_BoarHoof', 3, lambda i: lay((thud(u(84, 104), 'cork', 8, 14), 0, 1), (nrm(hit(lump(u(640, 800), 'horn', 14, .8), .35)), 0, .4), (nrm(strew('pebble', .14, 140, 30, .8)), .005, .3)), air=.5, dense=.3, r=.04)
S('S_SaddleUp', 1, lambda i: lay((creak(soft([(0, 26), (.25, 70)], .28), lump(360, 'leather', 16, 1.3), jit=.25), 0, .8), (thud(120, 'leather', 7), .1, .9), (nrm(strew('link', .2, 70, 20)), .1, .25)), air=.7, r=.05)
S('S_GobDrum', 1, lambda i: lay((drum(62, 1, .2, ms=3.4), 0, 1), (nrm(hit(join(cup(170, 'oak', .8, 6), tube(74, 7, 4)), 2)), 0, .5), (drum(96, .5, .7), .30, .5)), air=.5, r=.12)
S('S_GobHorn', 1, lambda i: (lambda d: (lambda f, e: place(lay((nrm(horn(f, 1.1 * e + .001, bell=1.5)), 0, 1), (nrm(horn(f * 1.012, 1.1 * e + .001, bell=1.5)), .03, .6)), (60, 40, 16), .6, .5, .35, tail=1.3, **P3))(np.where(t_(d) < .55, 110., 131.) * (1 + .006 * np.sin(2 * np.pi * 6 * t_(d))), soft([(0, 0), (.06, 1), (.5, .8), (.56, .5), (.64, 1), (1.5, .85), (d, 0)], d)))(1.8), air=.8, r=.4)
S('S_DoorHit', 2, lambda i: lay((nrm(hit(board(u(120, 140), 'oak', 1.6), 1.4, None, .5)), 0, 1), (plate_(420, 'iron', .2, .2), .002, .3), (nrm(strew('chip', .3, 50, 10)), .01, .2)), air=.6, dense=.3, r=.05)
S('S_DoorBreak', 1, lambda i: lay((snap(board(120, 'oak', 1.7), 12, .012, 1, 'stick', .12, 1.2), 0, 1), (nrm(strew('chip', .7, 120, 12, 1.4, .25)), .012, .5), (thud(62, 'cork', 13), .01, .7)), air=.6, dense=.3, r=.08)
S('S_StakesBreak', 1, lambda i: lay(*[(snap(bar(u(180, 300), 'pine', u(.2, .4)), 8, .01, .8, 'stick', .08), .10 * k * u(.8, 1.2), u(.6, 1)) for k in range(6)], (nrm(strew('chip', 1.1, 120, 12, 1.4, .4)), .05, .4), (thud(54, 'cork', 15), 0, .8)), air=.62, dense=.2, r=.1)
S('S_BombFall', 1, lambda i: (lambda d: lay((swish(d, env([(0, 26), (d, 44)], d), .03, (.9, 1), 5, 3, by=False) * np.linspace(.2, 1, n_(d)), 0, 1), (nrm(strew('spark', d, 500, 900)), 0, .4)))(.8), air=.85, r=.05)
S('S_FuseHiss', 1, lambda i: lay((nrm(strew('spark', .8, 1000, 1000, .8)), 0, 1), (blow(.8, E_(.8, .05, .8, .9), ((2600, 1.6), (5400, 1.6)), 0, .3, .5), 0, .4)), air=.97, r=.08)
S('S_ClothRip', 1, lambda i: lay((tear(.35, 2000, size=1.2, press=[.3, 1, 1, .4]), 0, 1), (flap(120, 1, .1, 6, .4), .25, .4)), air=.88, r=.04)
S('S_HexCast', 1, lambda i: (lambda d: lay((gab(.5, 210, 300, ('u', 'er'), .75), 0, .4), (gab(.7, 280, 170, ('ae', 'o'), .75), .5, .5), (nrm(bubbles(d, 40, (6, 20), 90, .03, .6)), .2, .8), (puff(.6, 2.2, 0, .01), 1.1, .7), (nrm(strew('bone', .9, 26, 10, .6)), .1, .3)))(1.4), air=.82, r=.15)
S('S_GobGrow', 1, lambda i: (lambda d: lay((creak(soft([(0, 14), (d, 70)], d), lump(300, 'leather', 18, 1.8), jit=.3), 0, .8), (slime(d, 1.8), 0, .5), (throat(d, soft([(0, 330), (d, 104)], d), [(0, 'e'), (.5, 'ae'), (1, 'o')], 1.3, .4, .7, .8, .2, .8, soft([(0, 0), (.7, 1), (d, 0)], d), nose=.8), 0, .7)))(1.0), air=.82, r=.08)
S('S_LockHit', 2, lambda i: lay((plate_(u(620, 700), 'iron', .3, .14), 0, 1), (nrm(strew('link', .3, 60, 14, 1.5)), .01, .4)), air=.93, dense=.3, r=.06)
S('S_LockBreak', 1, lambda i: lay((plate_(520, 'iron', .4, .2), 0, 1), (nrm(hit(tine(230, 'steel', k=.12, bright=1.3), .15)), .01, .4), (rattle(lambda v, j: plate_(640, 'iron', .2, .2), bounces(.09, .45, 5, .16, .2)), 0, .6), (chain_(.6, 90, 14, 1.4), .02, .4)), air=.92, dense=.2, r=.08)
def herd(d): g = [lay((thud(u(70, 110), 'cork', u(7, 11), 12), 0, 1), (nrm(hit(lump(u(520, 800), 'horn', 12, .7), .35)), 0, .25)) for _ in range(16)]; t = when(d, 58); x = crowd([nrm(q) for q in g], t, R.uniform(.25, 1, len(t)), d); return nrm(lay((x[:n_(d)], 0, 1), (nrm(strew('pebble', d, 260, 260, .9))[:n_(d)], 0, .3), (quake(d, np.ones(n_(d)), 48, 30)[:n_(d)], 0, .6), (nrm(lay(*[(pig(.3, u(80, 130), E_(.3, .03, .5, .6)), u(0, d - .4), u(.3, .8)) for _ in range(9)], d=d)), 0, .22)))
S('S_Stampede', 1, lambda i: (lambda y: np.concatenate([y[-n_(.5):], y, y[:n_(.5)]]))(loop(4.0, herd)), air=.5, loops=True, br='96k')
S('S_RiverSplash', 1, lambda i: lay((splash(2.2, 4.0, 1.4), 0, 1), (thud(40, 'cork', 22, 16), .02, .9), (nrm(hit(lump(66, 'flesh', 22, 1.8), 9, None, .6)), 0, .6), (nrm(bubbles(2.4, 260, (3, 22), 40, .03, .5)), .35, .5), (snap(bar(180, 'pine', .4), 6, .02, .8, 'stick', .1), .05, .35)), level=-9, air=.6, dense=.3, r=.3)
