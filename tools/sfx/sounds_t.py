"""(NOTES 518, 550) Chapter 5, the dragon's heart, and who sits in it. The Mother Mold is wood, earth and fire: roots as thick as a tree that come up through the floor and are torn out of it, fire out of
   cracks, a body that weighs what a house weighs; a toadstool that spins; four Behemoths grown of mold. And the heart itself, its strings, and what they do when she is gone.   python3 sounds_t.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop, cyc, pluck, chime
from sounds_i import env
from sounds_n import bone, ring, shing, choir
from sounds_q import groan
from sounds_r import leather, creak, gust
from sounds_s import crackle, blaze
from core import kwin
import core

def earth(d, tau=0.08, lo=110, hi=1500, a=0.004):
    """soil that is burst open: a dull tearing, and clods"""
    return nrm(nrm(bp(noise(d, 'brown'), lo, hi)) * perc(d, tau, a) + 0.45 * nrm(lp(dust(d, line([(0, 900), (d, 60)], d, True), 0.0016), 2600)) * perc(d, tau * 2.2, a))
def snap(f=150, d=0.5, tau=0.07):
    """green wood as thick as a man, breaking"""
    return nrm(nrm(modal(wood(f, 6, tau), d, hp(noise(0.005), 260) * perc(0.005, 0.0014))) + 0.7 * nrm(bp(noise(d, 'white'), 600, 5200)) * perc(d, 0.010, 0.0004) + 0.35 * nrm(bp(noise(d, 'pink'), 300, 2400)) * perc(d, 0.05, 0.002))
def beast(d, f, path, tract=1.8, e=None, rough=0.8, hz=33):
    """a throat as wide as a barrel"""
    return nrm(voice(d, f, path, tract, 0.30, 0.06, rough, hz, 0.55, 1500, 5, 0.45)) * (1 if e is None else e)
def run(d, r0, r1, lo=480, hi=2700, tau=0.0035):
    """stitches that come undone one after another: a zip, made of wool"""
    n = n_(d); y = np.zeros(n); t = 0.004; u0 = d
    while t < d - 0.02:
        u = t / u0; r = r0 + (r1 - r0) * u; m = n_(0.016); p = nrm(bp(noise(0.016, 'pink'), lo * (1 + 0.5 * u) * rng.uniform(0.9, 1.1), hi * (1 + 0.3 * u))) * perc(0.016, tau, 0.0008); i = n_(t); j = min(n, i + m); y[i:j] += p[:j - i] * rng.uniform(0.55, 1.0); t += 1 / r * rng.uniform(0.9, 1.1)
    return nrm(y)
def puff(d, f=1.0, tau=0.10):
    """the air that is pressed out of something stuffed"""
    return nrm(bp(noise(d, 'pink'), 150 * f, 1300 * f, 1) * perc(d, tau, 0.006))
def thump(f=78, d=0.8, big=1.0):
    """something big and soft comes down"""
    return lay((nrm(boom(d * 0.7, f * 1.5, f * 0.72, 0.13 * big, 0.005)), 0, 1.0), (puff(d * 0.8, 0.9, 0.10 * big), 0.004, 0.62), (nrm(bp(noise(0.05, 'brown'), 160, 900)) * perc(0.05, 0.014, 0.002), 0, 0.5), (cloth(d * 0.6, 260, 1900, 0.3), 0.05, 0.22), d=d)
def cord(f, d, tau, soft=0.7, buzz=0.0):
    """a string as thick as an arm"""
    return modal([(f * k * (1 + 0.0004 * k * k), tau / (1 + 0.55 * (k - 1)), soft ** (k - 1) / k ** 0.3) for k in range(1, 11)], d, lp(noise(0.012, 'pink'), 1500) * perc(0.012, 0.004, 0.001)) + buzz * nrm(bp(noise(d, 'pink'), 900, 3000)) * perc(d, tau * 0.12, 0.002)
def tight(d, pts, e, beat=5.0):
    """a thread that is drawn until it sings"""
    f = line(pts, d); return nrm(sum(a * osc(f * q, shape='tri') for q, a in ((1, 0.5), (1.004 + 0.002, 0.5), (2.003, 0.22), (3.01, 0.10))) * e * (0.8 + 0.2 * np.sin(2 * np.pi * beat * t_(d))))
def whirl(d, r, e, f=1.0):
    """a wooden top on a floor: the air it turns, and what is not quite round about it"""
    ph = 2 * np.pi * np.cumsum(line(r, d)) / SR; m = 0.55 + 0.45 * np.sin(ph); return nrm((nrm(tv(noise(d, 'pink'), 'bp', (320 + 240 * m) * f, 1.8)) * m + 0.45 * nrm(bp(osc(line(r, d) * 9, shape='saw'), 160, 1500)) + 0.25 * nrm(bp(noise(d, 'white'), 1400, 4200)) * m ** 3) * e)

TOP = dict(S_HeartBeat=0.30, S_MoldSlam=0.40, S_CopyHit=0.42, S_CoalHit=0.45, S_CoalRoll=0.48, S_FloorDown=0.45, S_FireBurst=0.52, S_RootsFall=0.50, S_HeartWake=0.42, S_HeartString=0.40, S_FireUp=0.5, S_HeartBreak=0.5, S_RootStep=0.5, S_TopKnock=0.5, S_WhipHit=0.6, S_MoldCry=0.62, S_MoldRise=0.55, S_MoldSleep=0.6, S_RootsRear=0.55, S_RootOut=0.55, S_RootRip=0.62, S_RootPull=0.6, S_CoalUp=0.55, S_CopyGrow=0.55, S_CapDown=0.5, S_RootsFly=0.6)
_out = out
def out(n, x, **k): q = TOP.get(re.sub(r'_\d$', '', n)); _out(n, top_share(hp(x, 50), q) if q else x, **k)

if __name__ == '__main__':
    A = lambda name, v: name + ('_%d' % v if v else '')
    # ---- the bed: inside something as big as a church that is not quite dead. A fire that has been banked; the strings, each by itself, hardly to be heard; wool that settles
    L = 12.0; seed(6201)
    def air(d):
        ch = []
        for c in range(2):
            w = 0.5 + 0.5 * np.sin(2 * np.pi * t_(d) / 6.0 + 0.4 * c); x = nrm(tv(noise(d, 'brown'), 'bp', 150 + 90 * w, 0.7)) * (0.15 + 0.10 * w) + nrm(bp(noise(d, 'pink'), 500, 1700)) * (0.014 + 0.016 * w)
            for i, (f, a) in enumerate([(110, 0.060), (164.8, 0.040), (220.0 if c else 196.0, 0.024), (329.6, 0.012)]): g = lp(rng.standard_normal(n_(d)), 0.3, 2); g = np.maximum(0, g / (np.abs(g).max() + 1e-9)); x = x + (osc(f * (1 + 0.0015 * c) * np.ones(n_(d)), shape='tri') * 0.7 + 0.3 * osc(f * 1.0035 * np.ones(n_(d)))) * a * (0.35 + 0.9 * g)
            x = x + crackle(d, 5, 700, 3800, 0.0022) * 0.030; ch.append(x)
        return np.stack(ch, 1)
    P = [(pan(cord(f, 2.6, 0.9, 0.55), p), q, a) for q, p, f, a in [(1.4, -0.6, 110, 0.020), (4.9, 0.5, 164.8, 0.016), (8.8, -0.2, 130.8, 0.017)]] + [(pan(creak(1.2, 96, 118, swell(1.2, 0.5, 1.4), 0.7), p), q, 0.014) for q, p in [(3.2, 0.6), (10.3, -0.5)]] + [(pan(cloth(0.8, 260, 1500), p), q, 0.018) for q, p in [(2.4, -0.3), (6.7, 0.4), (9.5, 0.1)]]
    write_loop('S_AmbHeart', loopbed(L, air) + wrap(verb(lay(*P, d=L), 2.8, 0.45, 0.03, 3000, 900, stereo=True), L))

    # ---- the heart, and its strings
    seed(6206); d = 0.72; out('S_HeartBeat', verb(sat(lay((nrm(boom(0.55, 88, 50, 0.13, 0.010)), 0, 1.0), (nrm(lp(noise(0.24, 'brown'), 260)) * swell(0.24, 0.2, 1.2), 0, 0.5), (puff(0.3, 0.55, 0.06), 0.01, 0.22), d=d), 1.8), 0.9, 0.2, 0.014, 1800, 700))
    seed(6208); d = 2.9; out('S_HeartString', verb(sat(lay((cord(110, d, 1.15, 0.72, 0.05), 0, 1.0), (cord(110.5, d, 0.9, 0.6), 0.004, 0.5), (nrm(boom(0.3, 120, 62, 0.06, 0.004)), 0, 0.35), d=d), 1.3), 2.2, 0.26, 0.016, 3400, 1000))
    seed(6210); d = 3.9; e = env((0, 0), (0.5, 0.5), (1.4, 1), (2.6, 0.75), (d, 0), d)
    out('S_HeartWake', verb(sat(lay((nrm(boom(0.9, 104, 48, 0.22, 0.008)), 0, 1.0), (nrm(boom(0.8, 92, 48, 0.17, 0.008)), 0.34, 0.8), *[(nrm(tone(f, d, 3.0, 'tri', 0.6, 0.004, 0.004)) * e, 0.05, a) for f, a in ((110, 0.34), (164.8, 0.26), (220, 0.24), (277.2, 0.22), (329.6, 0.18), (440, 0.12))], (choir(d, (220, 277.2, 329.6), 'a', e), 0.1, 0.42), (blaze(d, e, 0.9, 12), 0.1, 0.34), *[(cord(f, 2.4, 0.9, 0.62), 0.12 * i, 0.20) for i, f in enumerate((110, 138.6, 164.8, 220, 277.2, 329.6, 440, 554.4))], d=d), 1.5), 2.6, 0.32, 0.02, 4600, 1100))
    seed(6212); d = 3.1; out('S_HeartOpen', verb(sat(lay(*[(creak(1.1, 92 + 14 * i, 150 + 20 * i, swell(1.1, 0.45, 1.3), 0.6), 0.28 * i, 0.55) for i in range(3)], *[(cloth(0.9, 240, 2100, 0.4), 0.1 + 0.28 * i, 0.4) for i in range(3)], (gust(2.6, 260, 1100, swell(2.6, 0.5, 1.3), 0.9), 0.3, 0.55), *[(chime(f, 1.4, 0.5, 1.2), 0.9 + 0.13 * i, 0.10) for i, f in enumerate((880, 1108.7, 1318.5, 1760))], (nrm(boom(0.6, 96, 50, 0.13, 0.01)), 0.02, 0.5), d=d), 1.4), 2.2, 0.28, 0.018, 4600, 1200))
    seed(6214); d = 2.0; e = env((0, 0), (0.05, 0.8), (0.4, 1), (1.1, 0.5), (d, 0), d); out('S_FireUp', verb(sat(lay((nrm(boom(0.7, 122, 50, 0.16, 0.004)), 0, 0.95), (blaze(d, e, 1.05, 18), 0, 1.0), (nrm(tv(noise(d, 'white'), 'bp', line([(0, 500), (0.35, 2300), (d, 700)], d), 0.9)) * e, 0, 0.34), (crackle(d, 90) * e, 0.05, 0.3), d=d), 1.7), 1.5, 0.24, 0.014, 4600, 1100))

    # ---- her. She sleeps, and breathes like a bellows; her neck; her eyes; her voice, which is a big beast's
    seed(6220); d = 3.7; e1 = env((0, 0), (0.25, 0.35), (1.25, 1), (1.55, 0), (d, 0), d); e2 = env((0, 0), (1.75, 0), (2.0, 0.9), (2.7, 0.55), (3.5, 0), (d, 0), d)
    out('S_MoldSleep', verb(sat(lay((nrm(tv(noise(d, 'pink'), 'bp', line([(0, 260), (1.3, 620), (1.7, 520), (2.0, 420), (d, 210)], d), 1.3)) * (e1 + e2), 0, 1.0), (beast(d, line([(0, 46), (1.3, 62), (1.7, 58), (d, 44)], d), [(0, 'u'), (0.4, 'o'), (1, 'u')], 2.0, e1 * 0.9 + e2 * 0.6, 0.9, 27), 0, 0.55), (creak(1.2, 92, 150, swell(1.2, 0.6, 1.3), 0.75), 0.2, 0.22), (crackle(d, 9, 700, 3600), 0, 0.10), d=d), 1.3), 2.0, 0.26, 0.018, 3400, 1000))
    seed(6222); d = 1.7; T = [0.02 + 0.115 * i + 0.006 * i * i for i in range(10)]; out('S_NeckTurn', verb(sat(lay(*[(nrm(modal(wood(420 + 26 * i, 5, 0.022), 0.14, hp(noise(0.003), 700) * perc(0.003, 0.001))), q, 0.75 - 0.03 * i) for i, q in enumerate(T)], (creak(1.5, 210, 330, swell(1.5, 0.45, 1.3), 0.75), 0.02, 0.42), (cloth(1.3, 300, 1700, 0.5), 0.1, 0.2), d=d), 1.3), 1.4, 0.24, 0.014, 4600, 1300))
    seed(6224); d = 1.5; e = env((0, 0), (0.02, 1), (0.30, 0.45), (1.2, 0), (d, 0), d); out('S_MoldEyes', verb(sat(lay((nrm(boom(0.6, 104, 50, 0.12, 0.003)), 0, 0.9), (blaze(1.2, env((0, 0), (0.02, 1), (0.25, 0.4), (1.2, 0), 1.2), 1.5, 22), 0, 0.8), (blaze(1.1, env((0, 0), (0.02, 1), (0.25, 0.4), (1.1, 0), 1.1), 1.7, 24), 0.085, 0.7), *[(nrm(tone(f, d, 0.7, 'tri', 0.02, 0.006, 0.006)) * e, 0, a) for f, a in ((92.5, 0.40), (138.6, 0.28), (196.0, 0.20))], (crackle(1.0, 60) * perc(1.0, 0.3), 0.02, 0.22), d=d), 1.6), 1.9, 0.28, 0.016, 4600, 1200))
    for v in range(2):
        seed(6226 + v); d = 2.5; e = env((0, 0), (0.09, 0.8), (0.35, 1), (1.5, 0.85), (2.1, 0.35), (d, 0), d); k = 1 + 0.06 * v; w = 1 + 0.02 * np.sin(2 * np.pi * (5.2 + v) * t_(d))
        out(A('S_MoldCry', v), verb(sat(lay((beast(d, line([(0, 74), (0.35, 128), (1.2, 118), (d, 62)], d) * k * w, [(0, 'o'), (0.15, 'a'), (0.6, 'ae'), (1, 'o')], 1.9, e, 0.85, 31), 0, 1.0), (nrm(voice(d, line([(0, 170), (0.30, 318), (0.9, 344), (1.6, 290), (d, 150)], d) * k * w, [(0, 'uh'), (0.15, 'a'), (0.6, 'ae'), (1, 'o')], 1.35, 0.32, 0.05, 0.65, 43, 0.4, 2300, 4.5)) * e, 0.02, 0.62), (nrm(voice(d, line([(0, 420), (0.35, 812), (0.9, 880), (1.6, 700), (d, 380)], d) * k * w, [(0, 'uh'), (0.3, 'ae'), (1, 'a')], 1.0, 0.4, 0.05, 0.6, 51, 0.0, 3000, 4.5)) * e, 0.05, 0.20), (blaze(d, e, 1.1, 19), 0.03, 0.34), (nrm(tv(noise(d, 'white'), 'bp', line([(0, 700), (0.4, 1900), (d, 800)], d), 1.6)) * e, 0, 0.16), (nrm(boom(0.8, 110, 48, 0.18, 0.006)), 0, 0.5), d=d), 2.0), 2.4, 0.28, 0.02, 4600, 1100))
    seed(6229); d = 3.0; e = env((0, 0), (0.25, 0.7), (1.2, 1), (2.2, 0.45), (d, 0), d); out('S_MoldAsh', verb(lay((nrm(hp(dust(d, line([(0, 500), (1.1, 2600), (d, 120)], d, True), 0.0008), 900)) * e, 0, 0.7), (nrm(bp(noise(d, 'pink'), 260, 2100)) * e, 0, 0.55), (groan(d, 84, 58, e * 0.9, 0.7), 0, 0.55), *[(snap(120 + 30 * (i % 3), 0.35, 0.04), 0.15 + 0.31 * i + 0.05 * (i % 2), 0.42 - 0.03 * i) for i in range(7)], (crackle(d, 50) * e, 0, 0.3), d=d), 1.6, 0.24, 0.016, 4600, 1200))
    seed(6230); d = 2.7; e = env((0, 0), (0.5, 0.6), (1.4, 1), (d, 0), d); out('S_MoldRise', verb(sat(lay((groan(d, 54, 96, e, 0.6), 0, 0.9), (beast(d, line([(0, 58), (1.3, 104), (1.8, 112), (d, 60)], d), [(0, 'u'), (0.5, 'o'), (0.75, 'a'), (1, 'u')], 2.0, e, 0.8, 29), 0.05, 0.75), (creak(2.2, 96, 190, swell(2.2, 0.6, 1.3), 0.75), 0.1, 0.5), (earth(2.0, 0.6, 90, 1100, 0.3), 0.2, 0.45), (nrm(debris(1.6, 700, 90, 1000)), 0.5, 0.16), (nrm(boom(0.8, 108, 48, 0.17, 0.008)), 1.45, 0.65), d=d), 1.6), 1.9, 0.26, 0.016, 4200, 1100))

    # ---- her roots. Two great ones that rear up and fall; the one that comes at you through the floor, and is torn out of it; her own tread
    seed(6240); d = 1.2; out('S_RootsRear', verb(sat(lay((creak(1.05, 78, 168, swell(1.05, 0.65, 1.3), 0.78), 0, 0.85), (groan(1.1, 52, 88, swell(1.1, 0.6, 1.3), 0.6), 0, 0.6), (earth(0.8, 0.20, 90, 1300, 0.02), 0, 0.8), (gust(1.0, 240, 900, swell(1.0, 0.7, 1.3), 1.1), 0.05, 0.4), (nrm(debris(0.7, 1200, 100, 1000)), 0.03, 0.2), d=d), 1.5), 1.2, 0.22, 0.014, 4400, 1200))
    for v in range(2): seed(6242 + v); d = 1.6; out(A('S_RootsFall', v), verb(sat(lay((nrm(boom(0.85, 136, 46, 0.19, 0.002)), 0, 1.0), (snap(112 + 14 * v, 0.6, 0.11), 0, 0.85), (earth(0.7, 0.15, 90, 1500, 0.003), 0.004, 0.75), (snap(190 + 20 * v, 0.35, 0.05), 0.055, 0.35), (nrm(debris(0.9, 1900, 90, 900)), 0.03, 0.30), (creak(0.7, 130, 88, perc(0.7, 0.22, 0.02), 0.7), 0.08, 0.2), d=d), 1.8), 1.5, 0.24, 0.014, 4400, 1100))
    for v in range(3): seed(6246 + v); d = 0.45; out(A('S_RootStep', v), verb(sat(lay((nrm(thud(104 - 7 * v, 0.24, 0.6, 0.05, 0.4)), 0, 0.95), (nrm(modal(wood(232 + 26 * v, 5, 0.035), 0.28, hp(noise(0.003), 300) * perc(0.003, 0.001))), 0, 0.7), (earth(0.25, 0.035, 140, 1500, 0.002), 0.002, 0.45), d=d), 1.4), 1.0, 0.2, 0.012, 4400, 1300))
    for v in range(3): seed(6250 + v); d = 0.85; out(A('S_RootOut', v), verb(sat(lay((nrm(boom(0.4, 122 - 7 * v, 50, 0.075, 0.003)), 0, 0.9), (earth(0.5, 0.085, 120, 1700, 0.003), 0, 0.95), (snap(158 + 22 * v, 0.4, 0.05), 0.004, 0.55), (creak(0.55, 150 + 18 * v, 330, swell(0.55, 0.3, 1.2), 0.7), 0.03, 0.42), (gust(0.42, 360, 1500, swell(0.42, 0.4, 1.3), 1.4), 0, 0.35), (nrm(debris(0.5, 1500, 120, 900)), 0.05, 0.28), d=d), 1.6), 1.0, 0.2, 0.012, 4800, 1300))
    seed(6254); d = 1.35; out('S_RootPull', verb(sat(lay((creak(1.2, 104, 214, swell(1.2, 0.8, 1.3), 0.8), 0, 0.75), (beast(1.25, line([(0, 66), (1.0, 96), (1.25, 90)], 1.25), [(0, 'u'), (1, 'o')], 1.9, swell(1.25, 0.75, 1.2), 0.85, 30), 0, 0.7), (gust(1.1, 200, 760, swell(1.1, 0.8, 1.4), 1.0), 0.05, 0.3), d=d), 1.4), 1.2, 0.2, 0.012, 4200, 1200))
    for v in range(3): seed(6256 + v); d = 1.3; out(A('S_RootRip', v), verb(sat(lay((nrm(boom(0.5, 140, 56, 0.09, 0.003)), 0, 0.9), (earth(0.9, 0.24, 130, 2100, 0.004), 0, 1.0), (scrape(0.6, 240, 2700, 85) * env((0, 0.6), (0.18, 1), (0.6, 0), 0.6), 0, 0.6), *[(snap(170 + 30 * i + 12 * v, 0.3, 0.04), 0.02 + 0.085 * i, 0.5 - 0.09 * i) for i in range(4)], (whoosh(0.5, 420, 2300, 700, 1.6, 0.55), 0.10, 0.45), (nrm(debris(0.9, 1500, 90, 900)), 0.16, 0.36), d=d), 1.7), 1.2, 0.22, 0.012, 4800, 1300))

    # ---- the fire: she draws breath and it draws with her; the cracks that run; and up it comes. The toadstool; the spikes out of her cap
    seed(6260); d = 1.5; out('S_FireDraw', verb(sat(lay((nrm(tv(noise(1.35, 'pink'), 'bp', line([(0, 240), (1.2, 1250), (1.35, 1300)], 1.35), 1.5)) * swell(1.35, 0.86, 1.8), 0, 0.85), (blaze(1.4, swell(1.4, 0.85, 1.6), 1.1, 16), 0, 0.75), (groan(1.35, 58, 104, swell(1.35, 0.8, 1.4), 0.6), 0, 0.55), (crackle(1.3, 60) * swell(1.3, 0.8), 0.1, 0.22), d=d), 1.4), 1.4, 0.22, 0.014, 4400, 1200))
    for v in range(2): seed(6262 + v); d = 1.05; out(A('S_FireCracks', v), verb(sat(lay(*[(nrm(bp(noise(0.05, 'white'), 500 + 90 * i, 4800)) * perc(0.05, 0.0045, 0.0004) + 0.5 * nrm(modal(wood(300 + 34 * i, 4, 0.016), 0.05)), 0.62 * (i / 13) ** 0.85 + rng.uniform(0, 0.012), 0.95 - 0.045 * i) for i in range(13)], (blaze(0.95, env((0, 0), (0.15, 0.5), (0.6, 1), (0.95, 0), 0.95), 1.4, 24), 0, 0.42), (nrm(bp(noise(0.9, 'white'), 2600, 7000)) * swell(0.9, 0.5, 1.2), 0, 0.10), (nrm(boom(0.4, 118, 54, 0.07, 0.004)), 0, 0.5), d=d), 1.5), 1.1, 0.2, 0.012, 5400, 1400))
    for v in range(2): seed(6264 + v); d = 1.8; e = env((0, 0), (0.025, 1), (0.45, 0.8), (1.0, 0.35), (d, 0), d); out(A('S_FireBurst', v), verb(sat(lay((nrm(boom(0.9, 142, 46, 0.18, 0.003)), 0, 1.0), (nrm(bp(noise(0.14, 'white'), 400, 4600)) * perc(0.14, 0.020), 0, 0.6), (blaze(d, e, 1.0 + 0.06 * v, 20), 0, 1.0), (nrm(tv(noise(d, 'white'), 'bp', line([(0, 420), (0.22, 1900), (d, 520)], d), 0.9)) * e, 0, 0.42), (crackle(d, 130) * e, 0.02, 0.36), (nrm(debris(0.8, 1300, 90, 900)), 0.03, 0.18), d=d), 1.8), 1.5, 0.24, 0.014, 4800, 1200))
    seed(6268); d = 1.3; out('S_TopThrow', verb(sat(lay((whirl(1.2, [(0, 5), (0.7, 21), (1.2, 24)], env((0, 0), (0.5, 0.8), (0.9, 1), (1.2, 0), 1.2)), 0, 0.8), (nrm(thud(105, 0.25, 0.6, 0.06, 0.5)), 0, 0.8), (nrm(modal(wood(300, 5, 0.04), 0.3)), 0, 0.6), d=d), 1.3), 1.0, 0.2, 0.012, 4600, 1300))
    for v in range(2): seed(6270 + v); d = 1.1; out(A('S_TopHum', v), verb(whirl(d, [(0, 22 + v), (d, 20 + 3 * v)], np.sin(np.pi * t_(d) / d) ** 0.8, 1 + 0.08 * v), 0.8, 0.16, 0.01, 4200, 1300))
    for v in range(3): seed(6272 + v); d = 0.5; out(A('S_TopKnock', v), verb(sat(lay((nrm(modal(wood(236 + 30 * v, 5, 0.05), 0.4, hp(noise(0.004), 300) * perc(0.004, 0.0012))), 0, 1.0), (nrm(thud(120, 0.18, 0.6, 0.04, 0.4)), 0, 0.7), (nrm(modal(wood(610 + 40 * v, 4, 0.02), 0.2)), 0.045, 0.3), d=d), 1.5), 0.9, 0.18, 0.01, 4800, 1400))
    for v in range(3): seed(6276 + 40 * v); d = 0.5; out(A('S_SpikePop', v), verb(sat(lay((nrm(osc(line([(0, 210 + 20 * v), (0.045, 600 + 50 * v), (0.13, 430)], 0.13, True))) * perc(0.13, 0.034, 0.002), 0, 0.9), (puff(0.32, 1.7, 0.05), 0, 0.8), (nrm(bp(noise(0.4, 'white'), 2400, 7200)) * perc(0.4, 0.075, 0.004), 0.01, 0.30), (nrm(modal(wood(420 + 40 * v, 3, 0.02), 0.15)), 0, 0.4), d=d), 1.4), 0.9, 0.18, 0.01, 5400, 1500))
    for v in range(3): seed(6278 + v); d = 0.55; out(A('S_SpikeHit', v), verb(sat(lay((nrm(thud(150 - 10 * v, 0.14, 0.6, 0.03, 0.5)), 0, 0.9), (nrm(modal(wood(430 + 36 * v, 5, 0.035), 0.3, hp(noise(0.003), 400) * perc(0.003, 0.001))), 0, 0.7), (nrm(lp(squelch(0.2, 500 + 60 * v, 1.0), 2600)), 0.01, 0.42), d=d), 1.4), 1.0, 0.18, 0.01, 5000, 1500))

    # ---- all her weight; the whips; the coal; the floor itself, when she pulls it
    seed(6284); d = 1.5; out('S_MoldLeap', verb(sat(lay((gust(1.4, 170, 820, swell(1.4, 0.45, 1.3), 0.9), 0, 1.0), (leather(1.2, 0.6, swell(1.2, 0.5, 1.2), 9), 0.05, 0.4), (beast(0.8, line([(0, 90), (0.2, 132), (0.8, 84)], 0.8), [(0, 'o'), (0.4, 'a'), (1, 'o')], 1.9, swell(0.8, 0.3, 1.2), 0.85, 31), 0, 0.5), (creak(0.9, 120, 210, swell(0.9, 0.4, 1.2), 0.7), 0, 0.3), d=d), 1.4), 1.0, 0.2, 0.012, 4200, 1200))
    for v in range(3): seed(6286 + 50 * v); d = 1.4; out(A('S_MoldSlam', v), verb(sat(lay((nrm(boom(0.85, 124 - 6 * v, 46, 0.18, 0.003)), 0, 1.0), (snap(98 + 9 * v, 0.6, 0.10), 0, 0.6), (earth(0.7, 0.13, 100, 1600, 0.003), 0.002, 0.8), (thump(82 - 4 * v, 0.7, 0.9), 0, 0.5), (nrm(debris(0.8, 1500, 80, 900)), 0.03, 0.26), d=d), 1.7), 1.3, 0.22, 0.014, 4200, 1100))
    seed(6288); d = 1.05; out('S_WhipUp', verb(sat(lay((creak(0.95, 108, 236, swell(0.95, 0.55, 1.2), 0.8), 0, 0.75), (creak(0.7, 180, 330, swell(0.7, 0.45, 1.2), 0.7), 0.12, 0.4), (earth(0.7, 0.16, 120, 1700, 0.02), 0.16, 0.7), (snap(184, 0.35, 0.05), 0.18, 0.4), (scrape(0.7, 260, 2200, 70) * swell(0.7, 0.4), 0.2, 0.3), d=d), 1.4), 1.2, 0.2, 0.012, 4400, 1200))
    for v in range(2): seed(6290 + v); d = 1.25; out(A('S_WhipHit', v), verb(sat(lay((gust(0.15, 600, 3600, swell(0.15, 0.9, 1.6), 1.6), 0, 0.7), (nrm(hp(noise(0.05, 'white'), 1300)) * perc(0.05, 0.0065, 0.0003), 0.115, 0.95), (snap(196 + 18 * v, 0.45, 0.06), 0.115, 0.8), (snap(268 + 22 * v, 0.3, 0.04), 0.142, 0.45), (nrm(boom(0.6, 140, 52, 0.12, 0.003)), 0.115, 0.95), (earth(0.5, 0.10, 120, 1700, 0.003), 0.118, 0.6), (nrm(debris(0.6, 1400, 80, 1000)), 0.14, 0.26), d=d), 1.7), 1.2, 0.22, 0.012, 4800, 1200))
    seed(6294); d = 1.2; e = env((0, 0), (0.10, 0.8), (0.5, 1), (d, 0), d); out('S_CoalUp', verb(sat(lay((nrm(boom(0.6, 122, 50, 0.11, 0.004)), 0, 0.8), (snap(92, 0.5, 0.08), 0, 0.6), (earth(0.8, 0.18, 100, 1500, 0.006), 0, 0.8), (blaze(d, e, 1.05, 18), 0.04, 0.75), (nrm(debris(0.7, 1300, 90, 900)), 0.05, 0.25), d=d), 1.5), 1.0, 0.2, 0.012, 4400, 1200))
    seed(6295); d = 2.1; m = 0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(line([(0, 4.5), (d, 6.5)], d)) / SR); e = env((0, 0), (0.12, 1), (1.4, 0.8), (d, 0), d); out('S_CoalRoll', verb(sat(lay((nrm(bp(noise(d, 'brown'), 60, 620)) * m * e, 0, 1.0), (nrm(scrape(d, 420, 2600, 70)) * m ** 2 * e, 0, 0.4), (blaze(d, e, 1.1, 20), 0, 0.5), (crackle(d, 70) * e, 0, 0.22), (nrm(boom(0.5, 116, 52, 0.09, 0.004)), 0, 0.7), d=d), 1.6), 1.2, 0.2, 0.014, 4200, 1100))
    for v in range(3): seed(6296 + v); d = 1.1; out(A('S_CoalHit', v), verb(sat(lay((nrm(boom(0.6, 130 - 7 * v, 52, 0.11, 0.003)), 0, 1.0), (snap(120 + 12 * v, 0.4, 0.06), 0, 0.6), (blaze(0.8, env((0, 0), (0.02, 1), (0.25, 0.5), (0.8, 0), 0.8), 1.2, 22), 0, 0.6), (nrm(debris(0.7, 1700, 100, 1000)), 0.02, 0.34), d=d), 1.6), 1.1, 0.2, 0.012, 4400, 1200))
    seed(6300); d = 1.8; out('S_FloorUp', verb(sat(lay((earth(1.5, 0.55, 100, 1900, 0.25), 0, 0.9), (gust(1.6, 170, 880, swell(1.6, 0.6, 1.4), 0.9), 0, 0.8), (leather(1.5, 0.8, swell(1.5, 0.65, 1.2), 8), 0.05, 0.5), (scrape(1.0, 300, 2200, 50) * swell(1.0, 0.4), 0, 0.35), (groan(1.4, 56, 98, swell(1.4, 0.6, 1.3), 0.6), 0, 0.4), d=d), 1.4), 1.2, 0.22, 0.014, 4000, 1200))
    seed(6302); d = 1.9; out('S_FloorDown', verb(sat(lay((nrm(boom(0.9, 128, 46, 0.19, 0.003)), 0, 1.0), (nrm(bp(noise(0.18, 'white'), 300, 3800)) * perc(0.18, 0.030), 0, 0.85), (puff(1.2, 1.0, 0.24), 0.01, 0.7), (leather(1.0, 0.7, env((0, 0), (0.05, 1), (1.0, 0), 1.0), 13), 0.05, 0.45), (nrm(debris(0.9, 1300, 60, 800)), 0.04, 0.2), d=d), 1.8), 1.8, 0.26, 0.016, 4200, 1100))
    seed(6304); d = 0.8; out('S_FloorGrab', verb(sat(lay((nrm(bp(noise(0.12, 'pink'), 250, 2300)) * perc(0.12, 0.030, 0.004), 0, 0.9), (creak(0.55, 170, 280, swell(0.55, 0.3, 1.2), 0.7), 0.03, 0.55), (nrm(thud(104, 0.25, 0.6, 0.05, 0.4)), 0, 0.7), d=d), 1.4), 0.9, 0.18, 0.012, 4200, 1200))
    seed(6306); d = 1.6; out('S_FloorPull', verb(sat(lay((scrape(1.3, 260, 2600, 70) * env((0, 0), (0.10, 1), (0.7, 0.7), (1.3, 0), 1.3), 0, 0.9), (gust(1.3, 260, 1400, swell(1.3, 0.35, 1.3), 1.0), 0, 0.7), (nrm(boom(0.5, 124, 54, 0.10, 0.004)), 0, 0.8), (leather(0.9, 0.9, swell(0.9, 0.4, 1.2), 16), 0.1, 0.4), d=d), 1.5), 1.2, 0.22, 0.014, 4400, 1200))

    # ---- up among the strings: her roots fly out, and catch hold; and her heart gives way
    seed(6310); d = 2.7; out('S_RootsFly', verb(sat(lay((nrm(boom(0.8, 126, 48, 0.16, 0.003)), 0, 0.9), (earth(0.8, 0.18, 100, 1600, 0.004), 0, 0.7), *[(whoosh(0.34, 420 + 40 * i, 2100 + 130 * i, 900, 1.6, 0.6), 0.16 + 0.125 * i, 0.5) for i in range(8)], *[(snap(200 + 22 * i, 0.3, 0.04), 0.42 + 0.125 * i + 0.02 * (i % 3), 0.42) for i in range(8)], (creak(2.2, 96, 230, swell(2.2, 0.6, 1.3), 0.75), 0.2, 0.55), (groan(2.0, 58, 100, swell(2.0, 0.55, 1.3), 0.6), 0.3, 0.4), d=d), 1.5), 1.6, 0.24, 0.014, 4600, 1200))
    seed(6312); d = 1.6; e = env((0, 0), (0.3, 0.6), (1.3, 1), (d, 0), d); out('S_HeartCrack', verb(sat(lay((creak(1.45, 130, 300, swell(1.45, 0.8, 1.2), 0.8), 0, 0.7), (beast(d, line([(0, 90), (1.2, 150), (d, 162)], d) * (1 + 0.03 * np.sin(2 * np.pi * 9 * t_(d))), [(0, 'uh'), (1, 'ae')], 1.8, e, 0.85, 35), 0, 0.75), (blaze(d, e, 1.3, 26), 0, 0.5), *[(snap(230 + 40 * i, 0.25, 0.03), q, 0.5 + 0.08 * i) for i, q in enumerate((0.35, 0.72, 0.98, 1.16, 1.30))], d=d), 1.6), 1.4, 0.22, 0.014, 4800, 1300))
    seed(6314); d = 1.9; e = env((0, 0), (0.03, 1), (0.6, 0.5), (d, 0), d); out('S_HeartBreak', verb(sat(lay((nrm(boom(0.7, 146, 54, 0.15, 0.003)), 0, 1.0), (nrm(bp(noise(0.06, 'white'), 700, 6000)) * perc(0.06, 0.009), 0, 0.7), (blaze(1.2, env((0, 0), (0.03, 1), (1.2, 0), 1.2), 1.2, 24), 0, 0.55), *[(cord(f, 1.6, 0.6, 0.7), 0.01 * i, 0.26) for i, f in enumerate((220, 277.2, 329.6, 440, 554.4))], *[(chime(f, 1.2, 0.4, 1.4), 0.03 + 0.05 * i, 0.12) for i, f in enumerate((1108.7, 1318.5, 1760))], d=d), 1.5), 1.8, 0.28, 0.016, 5000, 1200))
    seed(6316); d = 1.1; out('S_CapDown', verb(sat(lay((thump(78, 0.8, 1.1), 0, 1.0), (nrm(modal(wood(118, 5, 0.09), 0.6)), 0, 0.65), (earth(0.5, 0.09, 110, 1300, 0.003), 0.002, 0.5), (thump(104, 0.4, 0.6), 0.26, 0.35), (nrm(debris(0.5, 900, 60, 900)), 0.03, 0.16), d=d), 1.4), 1.3, 0.22, 0.014, 3800, 1100))

    # ---- what she grows: it comes up out of the floor wet, and lands like the thing it was. The engine has a whistle
    seed(6320); d = 1.7; out('S_CopyGrow', verb(sat(lay((earth(1.1, 0.30, 90, 1500, 0.03), 0, 0.9), *[(nrm(lp(squelch(0.3, 300 + 70 * i, 1.0), 2400)), 0.12 + 0.19 * i, 0.5 - 0.04 * i) for i in range(5)], (groan(1.5, 50, 92, swell(1.5, 0.6, 1.3), 0.65), 0, 0.75), (creak(1.3, 90, 176, swell(1.3, 0.6, 1.3), 0.75), 0.1, 0.45), (nrm(boom(0.6, 112, 50, 0.12, 0.006)), 0, 0.6), d=d), 1.5), 1.5, 0.24, 0.014, 4200, 1200))
    for v in range(3): seed(6322 + v); out(A('S_CopyHit', v), verb(sat(lay((nrm(boom(0.95, 128 - 6 * v, 44, 0.20, 0.003)), 0, 1.0), (snap(88 + 8 * v, 0.6, 0.11), 0, 0.7), (earth(0.8, 0.15, 90, 1400, 0.003), 0.003, 0.7), (nrm(lp(squelch(0.3, 340, 1.0), 2000)), 0.01, 0.25), (nrm(debris(0.9, 1700, 80, 900)), 0.03, 0.30), d=1.5), 1.8), 1.5, 0.24, 0.014, 4000, 1100))
    seed(6326); d = 1.35; e = env((0, 0), (0.05, 0.9), (0.32, 0.9), (0.38, 0.15), (0.46, 0.9), (1.0, 0.9), (d, 0), d); w = 1 + 0.012 * np.sin(2 * np.pi * 6 * t_(d)); out('S_CopyWhistle', verb(nrm(lp(sum(a * osc(f * w, shape='tri') for f, a in ((392, 0.8), (493.9, 0.7), (587.3, 0.7), (784, 0.25))) * e + 0.5 * nrm(tv(noise(d, 'pink'), 'bp', 900, 1.2)) * e, 1900, 2)), 1.7, 0.28, 0.018, 3600, 1100))
    for v in range(3): seed(6328 + v); d = 0.3; out(A('S_CopyChuff', v), verb(sat(lay((puff(0.24, 1.25 + 0.12 * v, 0.050), 0, 1.0), (nrm(thud(104, 0.12, 0.6, 0.026, 0.3)), 0, 0.45), (nrm(modal(wood(500 + 60 * v, 3, 0.014), 0.1)), 0.09, 0.14), d=d), 1.3), 0.7, 0.15, 0.01, 4200, 1300))
    for v in range(2): seed(6332 + v); d = 1.3; out(A('S_CopySwim', v), verb(lay((gust(1.2, 160, 640 + 70 * v, swell(1.2, 0.5, 1.3), 1.0), 0, 0.9), (nrm(lp(squelch(0.7, 320, 1.0), 1400)), 0.2, 0.35), (cloth(1.0, 240, 1500, 0.5), 0.05, 0.45), d=d), 1.1, 0.2, 0.012, 3800, 1200))

    # ---- how much of each is cut off, for the game; how many takes there are of it
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    LV = dict(S_AmbHeart=ref['S_AmbWind'], S_HeartBeat=S - 7, S_HeartString=S - 9, S_HeartWake=S, S_HeartOpen=S - 3, S_FireUp=S - 3, S_MoldSleep=S - 8, S_NeckTurn=S - 9, S_MoldEyes=S - 8, S_MoldCry=S - 1, S_MoldAsh=S - 6, S_MoldRise=S - 3, S_RootsRear=S - 7, S_RootsFall=S - 2, S_RootStep=S - 8, S_RootOut=S - 7,
              S_RootPull=S - 9, S_RootRip=S - 4, S_FireDraw=S - 8, S_FireCracks=S - 9, S_FireBurst=S - 2, S_TopThrow=S - 7, S_TopHum=S - 13, S_TopKnock=S - 6, S_SpikePop=S - 9, S_SpikeHit=S - 8, S_MoldLeap=S - 7, S_MoldSlam=S - 1, S_WhipUp=S - 8, S_WhipHit=S - 1, S_CoalUp=S - 7, S_CoalRoll=S - 6, S_CoalHit=S - 4,
              S_FloorUp=S - 6, S_FloorDown=S, S_FloorGrab=S - 8, S_FloorPull=S - 4, S_RootsFly=S - 6, S_HeartCrack=S - 6, S_HeartBreak=S - 2, S_CapDown=S - 5, S_CopyGrow=S - 6, S_CopyHit=S - 2, S_CopyWhistle=S - 7, S_CopyChuff=S - 10, S_CopySwim=S - 9)
    for n, tgt in LV.items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?\b' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbHeart: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbHeart: [0.5, 12.5], ', 1)
    for n, k in dict(S_MoldCry=2, S_MoldSlam=3, S_SpikePop=3, S_RootsFall=2, S_RootStep=3, S_RootOut=3, S_RootRip=3, S_FireCracks=2, S_FireBurst=2, S_TopHum=2, S_TopKnock=3, S_SpikeHit=3, S_WhipHit=2, S_CoalHit=3, S_CopyHit=3, S_CopyChuff=3, S_CopySwim=2).items():
        if re.search(r'VAR = \{[^}]*\b' + n + r':', js) is None: js = js.replace('export const VAR = {', 'export const VAR = {%s: %d, ' % (n, k), 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
