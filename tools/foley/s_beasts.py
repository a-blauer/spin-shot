"""Voices. The Blight's folk are walking fungus: a hollow stalk for a throat, gills that flutter, spit and spores. No singing vowels: they wheeze, gurgle and rasp. Bosses with a voice of their own have it with their level."""
from kit import *
def am(d, a=0.06, hold=0.6, top_=0.8): return soft([(0, 0), (a, 1), (d * hold, top_), (d, 0)], d)
def wheeze(d, f, e, k=1.0): return nrm(reed(np.asarray(f, float) * np.ones(n_(d)), 0.70 * e * (1 - 0.18 * np.abs(nrm(lp(R.standard_normal(n_(d)), 11, 1)))), -0.40, 0.62, breath=2.2)) * k
def gills(d, e, rate=520): return nrm(tear(d, rate, size=1.3, kind='spore', press=np.interp(np.linspace(0, 1, 12), np.linspace(0, 1, len(e)), e)))[:n_(d)]
def fungus(d, f, path, size=1.55, rough=0.5, chaos=0.5, wet=0.4, breath=0.35, tense=0.35, reedy=0.0, gill=0.18, e=None, stalk=0.0):
    e = am(d) if e is None else e; x = [(throat(d, f, path, size, breath, rough, chaos, wet, tense, e), 0, 1.0), (gills(d, e), 0, gill)]
    if reedy: x.append((wheeze(d, np.asarray(f) * 1.0, e), 0, reedy))
    if stalk: x.append((creak(np.asarray(f) * 0.32 * np.ones(n_(d)), lump(420, 'stalk', 16, 1.4), jit=0.35), 0, stalk))
    return nrm(lay(*x, d=d))
def g0(i): d = u(.74, .92); k = u(.88, 1.12); return fungus(d, soft([(0, 78 * k), (d * .3, 92 * k), (d, 62 * k)], d), [(0, 'u'), (.4, (.42, .7, .7, 1)), (1, 'o')], u(1.5, 1.75), .5, .6, .3, .4, .3, 0.22)
def g1(i): d = u(.9, 1.1); k = u(.9, 1.12); return fungus(d, soft([(0, 60 * k), (d * .5, 96 * k), (d, 58 * k)], d), [(0, 'm'), (.35, 'uh'), (.7, 'er'), (1, 'm')], u(1.6, 1.85), .55, .8, .35, .3, .4, 0.15, stalk=.16)
def g2(i): d = u(1.0, 1.2); k = u(.9, 1.1); return nrm(lay((fungus(d, soft([(0, 72 * k), (d, 54 * k)], d), [(0, 'o'), (.5, 'u'), (1, 'uh')], 1.8, .6, .7, 1.0, .3, .25), 0, 1), (nrm(bubbles(d, 26, (6, 17), 14, 0.06, 0.35)), 0, 0.5)))
def g3(i): d = u(1.1, 1.35); k = u(.9, 1.12); e = am(d, .22, .5); return nrm(lay((fungus(d, soft([(0, 104 * k), (d * .3, 96 * k), (d, 70 * k)], d), [(0, 'er'), (.6, 'uh'), (1, 'u')], 1.45, .4, .5, .2, .9, .15, 0.6, .3, e), 0, .8), (blow(d, e, ((520, 2.6), (1350, 3), (2700, 3)), .2, .1), 0, .6)))
for q, f in enumerate((g0, g1, g2, g3)): S(f'S_Groan{q}', 3, f, air=0.66, r=0.05)
def snarl(i): d = u(.42, .52); k = u(.9, 1.12); f = soft([(0, 122 * k), (.08, 150 * k), (d, 92 * k)], d); e = am(d, .03, .6, .85); return drive(nrm(lay((fungus(d, f, [(0, 'rr'), (.4, 'ae'), (1, 'er')], 1.3, .8, .9, .2, .45, .75, 0.35, .3, e), 0, 1), (nrm(tear(d, 900, size=1.2, press=[.3, 1, .8, .1], kind='fibre')), 0, .28))), 1.8)
S('S_Snarl', 3, snarl, air=0.75, r=0.04)
def screech(i):
    d = u(.75, .95); k = u(.9, 1.15); f = soft([(0, 430 * k), (.07, 720 * k), (d * .55, 640 * k), (d, 380 * k)], d) * (1 + 0.04 * np.sin(2 * np.pi * 27 * t_(d))); e = am(d, .04, .7, .9)
    return drive(nrm(lay((throat(d, f, [(0, 'e'), (.3, 'ae'), (1, 'er')], .72, .5, .8, 1.0, .1, .85, e, nose=.4), 0, 1), (throat(d, f * .497, [(0, 'ae'), (1, 'uh')], 1.1, .3, .8, 1.0, .3, .8, e), 0, .55), (wheeze(d, f * .75, e), 0, .3), (gills(d, e, 900), 0, .22))), 1.8)
S('S_Screech', 3, screech, air=0.92, r=0.05)
def attack(i): d = u(.24, .30); k = u(.88, 1.14); f = soft([(0, 118 * k), (.04, 168 * k), (d, 96 * k)], d); e = am(d, .018, .45, .6); return lay((fungus(d, f, [(0, 'uh'), (.3, 'a'), (1, 'o')], 1.35, .6, .7, .2, .6, .7, .2, .2, e), 0, 1), (swish(.24, arc(.24, 34, .5), .03), .02, .42), (cloth(.12, 90, 1, 'fibre'), .04, .12))
S('S_Attack', 4, attack, air=0.68, r=0.04)
def die(i):
    d = u(.44, .60); k = u(.88, 1.15); f = soft([(0, 112 * k), (.05, 138 * k), (d, 46 * k)], d); e = am(d, .015, .35, .55); pth = [[(0, 'a'), (1, 'u')], [(0, 'ae'), (1, 'o')], [(0, 'er'), (1, 'm')], [(0, 'o'), (1, 'u')], [(0, 'uh'), (1, 'o')]][i % 5]
    return lay((fungus(d, f, pth, u(1.35, 1.7), .6, .8, .5, .6, .4, .3, .3, e), 0, .9), (snap(lump(u(300, 400), 'stalk', 18, 1.3), 11, .06, .5, 'fibre', .05, 1.2), .02 + d * .35, .6), (thud(u(74, 92), 'cap', 9, 16), d * .72, .8), (puff(.34, 1.4), d * .72, .7), (nrm(strew('blob', .2, 34, 10, .8)), d * .74, .2))
S('S_EnemyDie', 5, die, air=0.62, r=0.06)
S('S_Wings', 3, lambda i: flap(u(78, 90), 3, .15, 9, .55, 'leather'), air=0.5, r=0.04)
def bossroar(i):
    d = (2.0, 1.8, 2.2)[i]; k = (1, 1.12, .9)[i]; f = soft([(0, 52 * k), (.22, 78 * k), (d * .55, 70 * k), (d, 40 * k)], d); e = am(d, .10, .62, .9)
    x = lay((throat(d, f, [(0, 'u'), (.18, 'a'), (.7, 'ae'), (1, 'o')], 2.9, .3, .7, 1.0, .35, .6, e), 0, 1), (throat(d, f * 1.503, [(0, 'o'), (.25, 'ae'), (1, 'uh')], 1.9, .4, .85, 1.0, .1, .8, e), .015, .5), (wheeze(d, f * 1.0, e), 0, .35), (nrm(ring(cup(96, 'pot', 1.4, 5), nrm(throat(d, f, [(0, 'u'), (1, 'o')], 2.9, .2, .7, 1, 0, .6, e)) * .02, d)), 0, .3), (blow(d, e, ((300, 1.3), (900, 1.5), (2300, 1.5)), .25, .2), 0, .35))
    return place(drive(nrm(x), 2.2), (18, 14, 8), .7, .5, .22, tail=.9, stereo=False)
S('S_BossRoar', 3, bossroar, air=0.7, r=0.25, dense=0.4)
def stomp(i, f=54, k=1.0): return lay((thud(f * u(.95, 1.05), 'cork', 15, 16), 0, 1), (nrm(hit(lump(f * 3.3, 'stone', 22, .8, .5), 2.4, None, .6)), 0, .55), (nrm(strew('rock', .22, 60, 12, .7, .08)), .01, .28 * k), (nrm(strew('pebble', .4, 170, 16, .8, .12)), .02, .26 * k), (puff(.4, 2.2), .01, .45))
S('S_Stomp', 4, stomp, air=0.42, dense=0.6, r=0.06)
def slam(i): return place(lay((thud(u(44, 50), 'cork', 20, 18), 0, 1), (snap(lump(u(210, 260), 'stone', 26, 1.1), 10, .012, .8, 'rock', .10, .9), 0, .85), (nrm(strew('rock', .7, 90, 7, 1.0, .22)), .015, .5), (nrm(strew('pebble', 1.0, 420, 18, .9, .26)), .02, .36), (nrm(strew('grit', .8, 3000, 120, 1.2, .2)), .01, .2), (puff(.7, 3.0), .01, .55)), (14, 12, 6), .7, .5, .22, tail=.6, stereo=False)
S('S_Slam', 4, slam, air=0.5, dense=0.7, r=0.12)
