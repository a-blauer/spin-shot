"""The Gunslinger's golden revolver and high noon, the Mage's wild magic."""
from kit import *
import s_guns
from s_magic import sparks, frost, flame, roarer
from s_p_works import tickle, cogs
P3 = dict(stereo=False)
def gring(f, k=1.0, d=1.2): return nrm(hit(join(cup(f, 'gold', k, 8, .008), gain(disc(f * 1.9, 'gold', k * .6), .4)), .08, d, .2, .06))
S('S_GoldDraw', 1, lambda i: lay((rub(arc(.12, 90, .5), np.hanning(n_(.12)), lump(640, 'leather', 14), .95, None, 4400), 0, .6), (cogs(.24, 34, 26, 1900, 'gold', .2), .08, .4), (swish(.24, arc(.24, 14, .5), .02), .08, .3), (tickle(1500, 'brass', .15), .34, .9), (gring(1650, .3, .3), .34, .3)), air=.9, r=.06)
S('S_GoldShot', 3, lambda i: lay((REG['G_SaloonSix'][1](i), 0, 1), (gring(u(780, 830), 1.0, .9), .003, .34), (gring(1560, .5, .5), .003, .16)), air=.68, r=.12)
S('S_GoldLast', 1, lambda i: place(lay((REG['G_Mammoth'][1](0), 0, 1), (gring(560, 2.0, 1.8), .004, .5), (gring(840, 1.4, 1.4), .010, .3), (gring(1120, 1.0, 1.0), .014, .2)), (30, 24, 12), .6, .5, .2, tail=.9, **P3), air=.66, r=.3)
S('S_GoldAway', 1, lambda i: lay((cogs(.4, 22, 14, 1700, 'gold', .2), 0, .5), (swish(.4, arc(.4, 13, .4), .02), 0, .4), (thud(180, 'leather', 5), .46, .8), (tickle(1300, 'brass', .15), .47, .5), (rub(arc(.1, 60), np.hanning(n_(.1)), lump(600, 'leather', 12), .95, None, 4000), .40, .4)), air=.85, r=.06)
S('S_GoldSpin', 1, lambda i: lay((rattle(lambda v, j: tickle(2100, 'gold', .2, .06), [(t, .9 - .03 * k) for k, t in enumerate(np.cumsum(np.geomspace(.018, .09, 16)))]), 0, 1), (gring(1350, .4, .6), 0, .2)), air=.95, r=.05)
S('S_NoonBell', 1, lambda i: place(lay((nrm(hit(join(cup(262, 'brass', 3.4, 9, .009), gain(cup(131, 'brass', 2.6, 3, .006), .5)), .8, 3.0, .25, .08)), 0, 1), (thud(90, 'cork', 8), 0, .2)), (60, 40, 20), .6, .5, .3, tail=1.4, **P3), air=.82, r=.6)
S('S_NoonTick', 2, lambda i: lay((nrm(hit(lump(1150, 'oak', 12, .5), .2)), 0, 1), (tickle(2600, 'brass', .1, .05), 0, .4)), air=.95, dense=.4, r=.01)
S('S_WildUp', 1, lambda i: place(lay((powder(.9, 4, .6, fall=.05, tail=.2, hold=.03), 0, .8), (thud(44, 'cork', 19), 0, .9), (flame(0), .02, .5), (frost(1), .05, .5), (sparks(26, .5), .08, .5), (roarer(1.5, 4, 11, 16, 42), .1, .6), (nrm(hit(cup(330, 'glass', 2, 7, .006), .2, 2.0)), .1, .35), (nrm(hit(cup(471, 'glass', 1.8, 7, .006), .2, 1.8)), .16, .25)), (24, 20, 12), .6, .5, .22, tail=.9, **P3), air=.6, r=.4)
S('S_WildBolt', 3, lambda i: lay((sparks(8, .09), 0, .7), (cork(u(430, 520)), 0, .8), (swish(.24, arc(.24, 52, .3), .014, (.7, 1), 6, 3), 0, .6), (nrm(hit(cup(u(1250, 1500), 'glass', .5, 6), .06)), .002, .3)), air=.86, r=.04)
S('S_WildDraw', 1, lambda i: lay((blow(.38, np.linspace(0, 1, n_(.38)) ** 2, ((380, 1.6), (1200, 1.7), (3100, 1.6)), 0, .15), 0, .9), (roarer(.4, 8, 20, 22, 60), 0, .6)), air=.8, r=.02)
S('S_WildBig', 1, lambda i: lay((powder(.7, 3, .8, fall=.035, tail=.14), 0, .9), (sparks(24, .3), 0, .6), (nrm(hit(cup(520, 'glass', 1.4, 7, .006), .1, 1.0)), .005, .5), (thud(52, 'cork', 16), 0, .8), (swish(.7, arc(.7, 40, .2), .05), 0, .4)), air=.65, dense=.3, r=.15)
S('S_WildGather', 1, lambda i: (lambda d: lay((roarer(d, 6, 26, 18, 68) * np.linspace(.2, 1, n_(d)), 0, 1), (nrm(sparks(40, d)[:n_(d)]) * np.linspace(.1, 1, n_(d)), 0, .5), (creak(soft([(0, 20), (d, 170)], d), cup(620, 'glass', .3, 6), jit=.05, catch=0), 0, .3)))(.75), air=.82, r=.02)
S('S_WildEnd', 1, lambda i: place(lay((powder(1.6, 6, .5, fall=.08, tail=.35, hold=.05), 0, 1), (thud(40, 'cork', 22, 16), 0, .9), (sparks(60, .9), 0, .5), (flame(1), .02, .5), (frost(2), .06, .4), (nrm(hit(cup(220, 'glass', 3, 8, .006), .5, 2.8)), .01, .5), (nrm(hit(cup(330, 'glass', 2.6, 8, .006), .4, 2.4)), .02, .35), (nrm(strew('glass', 1.8, 60, 8, 1.4, .6)), .2, .25)), (30, 24, 14), .65, .5, .25, tail=1.4, **P3), air=.58, r=.6)
