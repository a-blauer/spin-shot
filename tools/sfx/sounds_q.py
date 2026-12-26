"""(NOTES 507) Chapter 5, the dragon's hoard. Coins, thousands of them: they run, they rain, they slide away under a boot. Great stones in bands of gold that roll over them and meet; a tail and a claw as heavy
   as a street; a chest that bites; a king all of gold, hollow by now; and her heart, a long way in.   python3 sounds_q.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop, cyc
from sounds_i import env, anvil
from sounds_l import gem
from sounds_m import stone, grind
from sounds_n import ring, bone, shing, choir
from sounds_o import bell
from core import kwin
import core

def coins(d, k, when=None, lo=2100, hi=6400, tau=(0.012, 0.055), g=(0.15, 1.0)):
    """k coins, each a small disc with a note of its own; when: a function that says how late each of them falls (0..1 to 0..1)"""
    P = []
    for i in range(k):
        f, tt = rng.uniform(lo, hi), rng.uniform(*tau); q = rng.uniform(0, 1); q = when(q) if when else q
        P.append((nrm(modal([(f, tt, 1.0), (f * rng.uniform(1.42, 1.62), tt * 0.8, 0.7), (f * rng.uniform(2.1, 2.6), tt * 0.5, 0.45)], 0.24, noise(0.0012) * perc(0.0012, 0.0004, 0.0001))), q * (d - 0.24), rng.uniform(*g) * rng.uniform(0.4, 1)))
    return nrm(lay(*P, d=d))
def slither(d, e, lo=1700, hi=7600, rate=900):
    """so many that there is no single one to be heard: a dry, bright rush"""
    return nrm((nrm(bp(noise(d, 'white'), lo, hi)) * 0.6 + nrm(hp(dust(d, rate, 0.0009), lo)) * 0.9) * e)
def groan(d, f0, f1, e, rough=0.5):
    """something enormous that has not moved for a hundred years, and does"""
    f = line([(0, f0), (d * 0.35, f1), (d * 0.7, f0 * 1.12), (d, f0 * 0.8)], d) * (1 + 0.02 * lp(rng.standard_normal(n_(d)), 6) * 8); x = osc(f, shape='saw'); m = 0.45 + 0.55 * (lp(np.abs(rng.standard_normal(n_(d))), 34) > 0.0135)
    return nrm(lp(x * (1 - rough + rough * m), 900) * e + 0.5 * bp(noise(d, 'brown'), 60, 420) * e)
fall = lambda q: q ** 2.2
late = lambda q: 1 - (1 - q) ** 1.6

# what is too low for a small speaker to give: as much of the sound as this is to lie above 250 Hz
TOP = dict(S_TailWake=0.45, S_TailLift=0.48, S_PawWake=0.45, S_PawOpen=0.45, S_BallRoll=0.52, S_BallSquash=0.45, S_HammerDown=0.45, S_HeartFar=0.30, S_EggKnock=0.40, S_EggRoll=0.50, S_MimicShut=0.42)
_out = out
def out(n, x, **k): q = TOP.get(re.sub(r'_\d$', '', n)); _out(n, top_share(hp(x, 52), q) if q else x, **k)

if __name__ == '__main__':
    A = lambda name, v: name + ('_%d' % v if v else '')
    # ---- the bed: wind over the crater, and what it finds to play on: the strings of a harp nobody has touched for a hundred years. A coin slides now and then
    L = 12.0; seed(5701)
    def air(d):
        ch = []
        for c in range(2): w = lp(rng.standard_normal(n_(d)), 0.2, 2); w = w / (np.abs(w).max() + 1e-9); ch.append(nrm(tv(noise(d, 'pink'), 'bp', 330 + 110 * w, 1.1)) * (0.13 + 0.07 * np.maximum(0, w)) + nrm(bp(noise(d, 'pink'), 900, 4200)) * (0.028 + 0.022 * np.maximum(0, w)))
        return np.stack(ch, 1)
    t = t_(L); H = []
    for i, (semi, p, k, ph, a) in enumerate([(-12, -0.3, 2, 0.0, 0.050), (-5, 0.4, 3, 1.1, 0.036), (0, -0.55, 1, 2.6, 0.034), (3, 0.6, 2, 4.0, 0.026), (7, -0.1, 3, 5.2, 0.022), (12, 0.3, 1, 0.8, 0.014)]):
        f = round(N(semi) * L) / L; H.append((pan((np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t + 1)) * np.maximum(0, cyc(L, k, ph)) ** 2, p), 0, a))
    C = [(pan(coins(0.7, 7, late, 2600, 6200), p), q, a) for q, p, a in [(1.6, -0.7, 0.030), (5.1, 0.6, 0.026), (8.4, -0.2, 0.034), (10.6, 0.85, 0.022)]]
    write_loop('S_AmbHoard', loopbed(L, air) + wrap(verb(lay(*H, *C, d=L), 2.2, 0.45, 0.03, 4200, 900, stereo=True), L))

    # ---- under foot, and over the edge
    for v in range(4): seed(5710 + v); d = 0.2; out(A('S_CoinStep', v), verb(lay((nrm(coins(0.2, 7, fall, 2300, 5600, (0.008, 0.026))), 0, 1.0), (slither(0.12, perc(0.12, 0.026, 0.003)), 0, 0.42), (nrm(thud(150, 0.08, 0.6, 0.016, 0.3)), 0, 0.5), d=d), 0.3, 0.08, 0.004, 5200, 1500))
    for v in range(3): seed(5715 + v); d = 0.75; e = env((0, 0), (0.05, 1), (0.3, 0.6), (d, 0), d); out(A('S_CoinSlide', v), verb(lay((slither(d, e, 1500, 6800), 0, 0.8), (coins(d, 26, fall), 0, 0.8), (nrm(bp(noise(d, 'brown'), 90, 500)) * e, 0, 0.35), d=d), 0.5, 0.12, 0.006, 5200, 1400))
    for v in range(3): seed(5720 + v); d = 0.55; out(A('S_ScaleClaw', v), verb(lay(*[(nrm(tv(noise(0.11, 'white'), 'bp', line([(0, 2600), (0.11, 1300 + 260 * i)], 0.11, True), 2.4)) * perc(0.11, 0.030, 0.002), 0.02 + 0.10 * i + rng.uniform(0, 0.03), rng.uniform(0.5, 1)) for i in range(4)], *[(bone(rng.uniform(700, 1100), 0.09), 0.02 + 0.1 * i, 0.5) for i in range(4)], d=d), 0.5, 0.12, 0.006, 4800, 1300))
    for v in range(2): seed(5725 + v); d = 1.3; out(A('S_CoinRain', v), verb(lay((coins(d, 64, late, 1900, 6400), 0, 1.0), (slither(d, env((0, 0), (0.2, 0.8), (0.6, 0.7), (d, 0), d), 1900, 7200, 700), 0, 0.5), d=d + 0.2), 0.8, 0.18, 0.01, 5600, 1500))

    # ---- the great stones
    for v in range(2): seed(5730 + v); d = 0.6; out(A('S_Clack', v), verb(sat(lay((stone(720 + 90 * v, 0.035, 0.4, 1.0), 0, 1.0), (gem(1480 + 170 * v, 0.10, 0.5, 0.9), 0, 0.55), (nrm(thud(170, 0.12, 0.5, 0.026, 0.8)), 0, 0.8), (ring(2900, 0.10, 0.4), 0.004, 0.22), d=d), 1.5), 0.6, 0.14, 0.006, 5600, 1500))
    seed(5733); d = 1.7; out('S_Hoop', verb(lay((bell(880, 1.6, 0.55, 6200), 0, 1.0), (bell(1318.5, 1.4, 0.4, 6400), 0.03, 0.42), (shing(0.5, 2400, 6200, 0.12), 0, 0.22), (coins(0.8, 16, fall, 3000, 6800), 0.04, 0.28), d=d), 1.0, 0.24, 0.01, 6400, 1800))
    seed(5735); d = 0.5; out('S_BallUp', verb(lay((nrm(thud(130, 0.16, 0.5, 0.045, 0.6)), 0, 1.0), (gem(990, 0.14, 0.45, 0.35), 0.004, 0.45), (coins(0.4, 14, fall), 0.01, 0.45), d=d), 0.4, 0.1, 0.005, 5200, 1500))
    for v in range(3): seed(5737 + v); d = 0.36; e = swell(d, 0.45, 1.1); out(A('S_BallRoll', v), verb(lay((grind(d, 60, 620, 30, e), 0, 1.0), (slither(d, e, 1500, 5600, 700), 0, 0.42), (coins(d, 12, None, 2000, 5200, (0.008, 0.03)) * e, 0, 0.55), d=d), 0.4, 0.08, 0.005, 4200, 1300))
    for v in range(3): seed(5740 + v); d = 0.42; out(A('S_BallSquash', v), verb(sat(lay((nrm(boom(0.24, 150, 62, 0.055)), 0, 1.0), (nrm(squelch(0.24, 520 + 90 * v, 1.0)), 0.004, 0.85), (nrm(coins(0.36, 16, fall)), 0.02, 0.45), (bone(620 + 80 * v, 0.1), 0, 0.4), d=d), 1.5), 0.4, 0.1, 0.005, 4600, 1300))

    # ---- her tail and her claw
    seed(5750); d = 2.0; e = env((0, 0), (0.35, 0.8), (1.1, 1), (d, 0), d); out('S_TailWake', verb(sat(lay((groan(d, 62, 88, e), 0, 1.0), (grind(d, 70, 700, 17, e), 0, 0.6), *[(bone(rng.uniform(420, 900), 0.12), rng.uniform(0.2, 1.6), rng.uniform(0.2, 0.55)) for _ in range(16)], (coins(d, 50, late), 0.1, 0.4), d=d), 1.6), 1.6, 0.26, 0.016, 4200, 1000))
    seed(5752); d = 4.4; e = env((0, 0), (0.3, 1), (1.6, 0.9), (2.9, 0.5), (3.5, 0), 3.5); T = np.sort(rng.uniform(0, 2.6, 46))
    out('S_TailLift', verb(sat(lay((groan(3.5, 54, 96, e, 0.7), 0, 1.0), (nrm(boom(0.9, 90, 34, 0.24)), 0, 0.9), (whoosh(3.0, 70, 360, 130, 1.0, 0.5, 'brown'), 0.1, 0.8), *[(bone(rng.uniform(360, 980), 0.13), q, 0.22 + 0.4 * rng.uniform(0, 1)) for q in T], (slither(3.6, env((0, 0), (0.3, 0.8), (1.6, 1), (3.6, 0), 3.6), 1400, 6400, 1200), 0.2, 0.5), (coins(4.0, 150, late, 1800, 6200), 0.2, 0.62), d=d), 1.8), 1.8, 0.26, 0.018, 4600, 1000))
    seed(5754); d = 1.9; e = env((0, 0), (0.3, 0.8), (1.0, 1), (d, 0), d); out('S_PawWake', verb(sat(lay((groan(d, 70, 58, e, 0.6), 0, 1.0), *[(nrm(osc(line([(0, 300 + 90 * i), (0.4, 420 + 110 * i)], 0.4), shape='saw') * (lp(np.abs(rng.standard_normal(n_(0.4))), 60) > 0.012)) * swell(0.4), 0.15 + 0.28 * i, 0.16) for i in range(5)], *[(bone(rng.uniform(300, 620), 0.16), rng.uniform(0.1, 1.5), 0.5) for _ in range(7)], d=d), 1.6), 1.5, 0.24, 0.016, 3800, 1000))
    seed(5756); d = 1.3; T = np.sort(rng.uniform(0, 0.95, 30)); out('S_WebTear', verb(lay((nrm(tv(noise(1.1, 'white'), 'bp', line([(0, 900), (0.4, 2600), (1.1, 1500)], 1.1, True), 0.9)) * env((0, 0), (0.05, 1), (0.6, 0.7), (1.1, 0), 1.1) * (0.4 + 0.6 * (lp(np.abs(rng.standard_normal(n_(1.1))), 50) > 0.0125)), 0, 0.9), *[(nrm(hp(noise(0.02, 'white'), rng.uniform(700, 2400))) * perc(0.02, 0.005), q, rng.uniform(0.3, 1)) for q in T], (cloth(1.0, 300, 1800, 0.3), 0, 0.5), d=d), 0.9, 0.18, 0.01, 5000, 1200))
    for v in range(2): seed(5758 + v); d = 1.0; out(A('S_ClawPull', v), verb(sat(lay((nrm(tv(noise(0.4, 'white'), 'bp', line([(0, 700), (0.4, 2400)], 0.4, True), 1.8)) * swell(0.4, 0.7), 0, 0.7), (nrm(boom(0.4, 110, 50, 0.1)), 0.24, 0.9), (coins(0.9, 60, fall), 0.24, 1.0), (slither(0.6, perc(0.6, 0.14, 0.01)), 0.24, 0.6), d=d + 0.2), 1.4), 0.9, 0.18, 0.01, 5000, 1200))
    seed(5762); d = 3.4; e = env((0, 0), (0.4, 1), (1.8, 0.8), (2.8, 0), 2.8); out('S_PawOpen', verb(sat(lay((groan(2.8, 58, 84, e, 0.7), 0, 1.0), *[(lay((bone(260 + 60 * i, 0.2), 0, 1.0), (nrm(boom(0.3, 120, 60, 0.07)), 0, 0.7)), 0.25 + 0.31 * i + rng.uniform(0, 0.08), 0.75) for i in range(7)], (whoosh(2.2, 80, 420, 160, 1.0, 0.6, 'brown'), 0.6, 0.9), (coins(2.6, 80, late), 0.5, 0.45), d=d), 1.7), 1.7, 0.26, 0.018, 4200, 1000))

    # ---- a chest that is not one
    seed(5770); d = 1.1; out('S_MimicWake', verb(sat(lay((click(1500, 0.05, 0.008), 0, 0.8), (nrm(osc(line([(0, 260), (0.24, 560)], 0.26), shape='saw') * (lp(np.abs(rng.standard_normal(n_(0.26))), 70) > 0.011)) * swell(0.26), 0.03, 0.4), (nrm(modal(wood(210, 5, 0.09), 0.4)), 0.26, 1.0), (nrm(voice(0.75, line([(0, 120), (0.2, 190), (0.75, 95)], 0.75), [(0, 'a'), (1, 'o')], 1.5, 0.3, 0.05, 0.8, 38, 0.5)) * env((0, 0), (0.05, 1), (0.4, 0.7), (0.75, 0), 0.75), 0.26, 0.85), (coins(0.7, 26, fall), 0.26, 0.4), d=d), 1.6), 0.7, 0.16, 0.008, 4600, 1200))
    for v in range(3): seed(5773 + v); d = 0.5; out(A('S_MimicLick', v), verb(lay((whoosh(0.3, 300, 1500 + 200 * v, 500, 1.3, 0.5), 0, 1.0), (nrm(squelch(0.26, 700 + 120 * v, 1.0)), 0.10, 0.8), (nrm(bp(noise(0.05, 'white'), 500, 2800)) * perc(0.05, 0.010), 0.2, 0.7), d=d), 0.5, 0.1, 0.005, 4600, 1200))
    for v in range(2): seed(5777 + v); d = 0.8; out(A('S_MimicChomp', v), verb(sat(lay((nrm(modal(wood(250 + 40 * v, 5, 0.06), 0.3)), 0, 1.0), *[(bone(rng.uniform(1500, 2600), 0.06), rng.uniform(0, 0.02), 0.5) for _ in range(5)], (nrm(squelch(0.2, 380, 1.0)), 0.03, 0.6), (nrm(voice(0.34, line([(0, 150), (0.34, 70)], 0.34), [(0, 'o'), (1, 'u')], 1.6, 0.3, 0.05, 0.5)) * swell(0.34, 0.3), 0.26, 0.7), (coins(0.4, 10, fall), 0.02, 0.35), d=d), 1.6), 0.5, 0.12, 0.006, 4600, 1200))
    seed(5780); d = 0.9; out('S_MimicShut', verb(sat(lay((nrm(modal(wood(170, 5, 0.10), 0.4)), 0, 1.0), (nrm(boom(0.3, 120, 58, 0.07)), 0, 0.8), (click(1700, 0.05, 0.008), 0.10, 0.8), (coins(0.7, 22, fall), 0.02, 0.5), d=d), 1.5), 0.6, 0.14, 0.008, 4600, 1200))

    # ---- the king
    for v in range(3): seed(5790 + v); d = 0.4; out(A('S_GoldTink', v), verb(lay((ring(1900 + 310 * v, 0.07, 0.3), 0, 1.0), (nrm(hp(noise(0.006, 'white'), 3000)) * perc(0.006, 0.0015, 0.0002), 0, 0.5), d=d), 0.4, 0.1, 0.005, 6000, 1700))
    hollow = lambda f, tau, d, k=0.9: nrm(modal([(f, tau, 1.0), (f * 1.51, tau * 0.8, 0.8), (f * 2.07, tau * 0.7, 0.6), (f * 2.74, tau * 0.5, 0.5), (f * 3.9, tau * 0.35, 0.35 * k), (f * 5.6, tau * 0.25, 0.25 * k)], d))
    seed(5794); d = 0.5; out('S_GoldHop', verb(lay((hollow(410, 0.07, 0.4), 0, 0.9), (coins(0.36, 16, fall), 0, 0.8), (nrm(thud(120, 0.14, 0.4, 0.04)), 0, 0.8), d=d), 0.5, 0.12, 0.006, 5200, 1400))
    seed(5795); d = 0.5; out('S_GoldStop', verb(lay((hollow(300, 0.055, 0.4), 0, 1.0), (nrm(thud(95, 0.16, 0.3, 0.04, 0.8)), 0, 0.9), (coins(0.3, 9, fall), 0.01, 0.4), d=d), 0.5, 0.12, 0.006, 4800, 1300))
    for v in range(3): seed(5796 + v); d = 0.5; out(A('S_GoldStep', v), verb(sat(lay((nrm(thud(92 + 6 * v, 0.2, 0.4, 0.05, 0.6)), 0, 1.0), (hollow(350 + 30 * v, 0.045, 0.3), 0, 0.55), (coins(0.42, 22, fall, 2000, 5200), 0.005, 0.7), d=d), 1.4), 0.5, 0.12, 0.006, 4800, 1300))
    seed(5800); d = 1.7; out('S_GoldLand', verb(sat(lay((nrm(boom(0.9, 112, 40, 0.2)), 0, 1.2), (hollow(190, 0.22, 0.9), 0, 0.9), (nrm(bp(noise(0.16, 'white'), 300, 3000)) * perc(0.16, 0.03), 0, 0.8), (coins(1.4, 90, fall), 0.01, 0.95), (slither(0.8, perc(0.8, 0.16, 0.004)), 0, 0.6), d=d), 1.8), 1.0, 0.2, 0.012, 4800, 1100))
    for v in range(2): seed(5802 + v); d = 0.8; out(A('S_GoldCrack', v), verb(sat(lay((nrm(hp(noise(0.05, 'white'), 900)) * perc(0.05, 0.008), 0, 1.0), (ring(1240 + 160 * v, 0.12, 0.5), 0, 0.8), (stone(420, 0.05, 0.3), 0, 0.7), *[(nrm(hp(noise(0.012, 'white'), 1800)) * perc(0.012, 0.003), 0.05 + 0.05 * i + rng.uniform(0, 0.03), 0.5 - 0.06 * i) for i in range(6)], d=d), 1.6), 0.7, 0.16, 0.008, 5600, 1500))
    seed(5805); d = 2.7; P = [(hollow(rng.uniform(210, 620), rng.uniform(0.08, 0.2), 0.6), q, g) for q, g in [(0, 1.0), (0.16, 0.7), (0.31, 0.9), (0.44, 0.6), (0.62, 0.75), (0.83, 0.5), (1.05, 0.55), (1.38, 0.35), (1.7, 0.25)]]
    out('S_GoldFall', verb(sat(lay((nrm(boom(1.0, 100, 38, 0.24)), 0, 1.0), *P, *[(nrm(thud(rng.uniform(80, 130), 0.2, 0.4, 0.05)), q + 0.01, g * 0.8) for _, q, g in P], (coins(2.3, 140, fall), 0.05, 0.9), (slither(1.4, perc(1.4, 0.35, 0.01)), 0, 0.5), d=d), 1.7), 1.2, 0.22, 0.014, 5000, 1200))
    for v in range(2): seed(5807 + v); d = 0.9; out(A('S_GiltOff', v), verb(lay((ring(980 + 140 * v, 0.16, 0.6), 0, 1.0), (nrm(hp(noise(0.03, 'white'), 1400)) * perc(0.03, 0.006), 0, 0.8), *[(ring(1500 + 230 * i, 0.05, 0.2), 0.22 + 0.13 * i * (1 - 0.08 * i), 0.5 - 0.11 * i) for i in range(4)], (coins(0.5, 14, fall), 0.24, 0.5), d=d), 0.7, 0.16, 0.008, 5600, 1500))
    for v in range(3): seed(5810 + v); d = 0.55; out(A('S_ShardDrop', v), verb(lay((hollow(560 + 120 * v, 0.05, 0.3), 0, 0.9), (coins(0.45, 18, fall), 0, 0.9), (nrm(thud(140, 0.1, 0.4, 0.025)), 0, 0.6), d=d), 0.5, 0.12, 0.006, 5200, 1500))
    seed(5814); d = 2.0; T = [0.62, 0.86, 1.06, 1.22, 1.35, 1.45, 1.53, 1.60]; out('S_CrownPop', verb(lay((nrm(thud(240, 0.1, 0.3, 0.02, 0.9)), 0, 0.9), (shing(0.6, 1800, 5200, 0.16), 0, 0.6), (ring(1320, 0.3, 0.8), 0.01, 0.8), *[(ring(1180 + 26 * i, 0.07, 0.3), q, 0.62 - 0.06 * i) for i, q in enumerate(T)], (coins(0.9, 20, fall), 0.62, 0.4), d=d), 0.9, 0.2, 0.01, 5600, 1500))
    seed(5816); d = 0.62; out('S_HammerSwing', verb(lay((whoosh(0.55, 110, 620, 190, 1.2, 0.55, 'pink'), 0, 1.0), (whoosh(0.5, 300, 1500, 420, 1.4, 0.58), 0.02, 0.32), d=d), 0.5, 0.1, 0.006, 4200, 1200))
    seed(5817); d = 1.1; out('S_HammerHit', verb(sat(lay((stone(560, 0.05, 0.5, 1.0), 0, 1.0), (gem(1180, 0.16, 0.7, 1.0), 0, 0.7), (hollow(330, 0.14, 0.6), 0, 0.8), (nrm(boom(0.4, 150, 60, 0.09)), 0, 0.9), (coins(0.6, 20, fall), 0.02, 0.35), d=d), 1.8), 0.9, 0.2, 0.01, 5600, 1400))
    seed(5818); d = 1.5; out('S_HammerDown', verb(sat(lay((nrm(boom(0.8, 124, 42, 0.17)), 0, 1.2), (hollow(260, 0.12, 0.6), 0, 0.7), (nrm(bp(noise(0.12, 'white'), 400, 3600)) * perc(0.12, 0.022), 0, 0.9), (coins(1.2, 80, fall), 0.005, 0.95), (slither(0.6, perc(0.6, 0.12, 0.003)), 0, 0.6), d=d), 1.8), 0.9, 0.18, 0.01, 5000, 1200))
    # his voice: a big man in an empty pot
    pot = lambda x: nrm(0.62 * nrm(x) + 0.30 * nrm(comb(x, 232, 0.72)) + 0.24 * nrm(comb(x, 347, 0.66)) + 0.14 * nrm(comb(x, 611, 0.6)))
    seed(5820); d = 1.9; H = [(nrm(voice(0.24, line([(0, 178 - 9 * i), (0.05, 205 - 11 * i), (0.24, 128 - 7 * i)], 0.24), [(0, 'o'), (0.5, 'a'), (1, 'o')], 1.35, 0.2, 0.03, 0.3, 40, 0.4)) * env((0, 0), (0.02, 1), (0.12, 0.7), (0.24, 0), 0.24), 0.02 + 0.235 * i * (1 + 0.02 * i), (0.9, 1.0, 0.95, 0.85, 0.7, 0.5)[i]) for i in range(6)]
    out('S_GiltLaugh', verb(sat(pot(lay(*H, d=d)), 1.4), 1.1, 0.22, 0.012, 4600, 1200))
    for v in range(2): seed(5822 + v); d = 1.7; e = env((0, 0), (0.08, 0.9), (0.6, 1), (1.1, 0.6), (d, 0), d); out(A('S_GiltRoar', v), verb(sat(pot(nrm(voice(d, line([(0, 118), (0.3, 176 + 12 * v), (0.9, 150), (d, 82)], d), [(0, 'o'), (0.3, 'a'), (0.8, 'a'), (1, 'u')], 1.55, 0.3, 0.04, 0.9, 33, 0.6, growl=0.5)) * e), 1.9), 1.2, 0.24, 0.014, 4200, 1100))
    for v in range(2): seed(5825 + v); d = 1.5; out(A('S_Bonk', v), verb(sat(lay((hollow(168 + 14 * v, 0.42, 1.3, 0.5), 0, 1.0), (gem(900, 0.10, 0.4, 1.0), 0, 0.5), (nrm(thud(130, 0.2, 0.5, 0.05, 1.0)), 0, 1.0), (coins(0.6, 18, fall), 0.02, 0.3), d=d), 1.6), 0.9, 0.2, 0.01, 5000, 1200))
    seed(5828); d = 1.1; out('S_RingUp', verb(lay((coins(0.7, 44, fall), 0, 0.9), (slither(0.5, perc(0.5, 0.12, 0.02)), 0, 0.5), (bell(520, 1.0, 0.35, 5200), 0.06, 0.8), (shing(0.6, 900, 3400, 0.18), 0.02, 0.4), d=d), 0.8, 0.18, 0.01, 5400, 1500))
    for v in range(2): seed(5830 + v); d = 1.3; out(A('S_RingIn', v), verb(sat(lay((nrm(boom(0.5, 130, 50, 0.11)), 0, 1.0), (bell(430 + 46 * v, 1.2, 0.32, 5200, hum=0.6), 0, 0.9), (coins(0.9, 50, fall), 0.005, 0.8), (nrm(bp(noise(0.08, 'white'), 500, 3600)) * perc(0.08, 0.014), 0, 0.7), d=d), 1.5), 0.9, 0.18, 0.01, 5200, 1400))
    seed(5834); d = 1.5; out('S_PegOut', verb(lay((slither(0.9, env((0, 0), (0.1, 0.7), (0.6, 1), (0.9, 0), 0.9), 1300, 6200), 0, 0.6), (coins(1.1, 50, late), 0, 0.7), (shing(0.9, 500, 1900, 0.3), 0.1, 0.5), (ring(740, 0.24, 0.6), 0.62, 0.8), (nrm(thud(110, 0.2, 0.4, 0.05)), 0.62, 0.7), d=d), 0.8, 0.18, 0.01, 5000, 1300))

    # ---- hers: the heart, and the egg
    seed(5840); d = 0.9; out('S_HeartFar', verb(sat(lay((nrm(boom(0.55, 78, 46, 0.15, 0.012)), 0, 1.0), (nrm(lp(noise(0.2, 'brown'), 260)) * perc(0.2, 0.05, 0.01), 0, 0.5), (nrm(thud(112, 0.2, 0.4, 0.05, 0.2)), 0.004, 0.5), d=d), 1.8), 1.6, 0.34, 0.02, 1500, 600))
    seed(5842); d = 0.9; out('S_EggKnock', verb(lay(*[(lay((bone(330 + 30 * i, 0.14), 0, 1.0), (nrm(thud(150, 0.12, 0.3, 0.03, 0.8)), 0, 0.8)), 0.01 + 0.17 * i, (0.8, 1.0, 0.7)[i]) for i in range(3)], d=d), 0.8, 0.2, 0.01, 3600, 1100))
    seed(5844); d = 4.6; e = env((0, 0), (0.6, 0.7), (2.4, 1), (3.9, 0.6), (4.4, 0), 4.4); w = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(line([(0, 0.7), (2.2, 2.6), (4.4, 1.7)], 4.4)) / SR); out('S_EggRoll', verb(lay((grind(4.4, 60, 520, 26, e) * (0.4 + 0.6 * w), 0, 1.0), (slither(4.4, e * (0.3 + 0.7 * w), 1500, 5600, 800), 0, 0.5), (coins(4.4, 120, None, 2000, 5400, (0.008, 0.03)), 0, 0.5), d=d), 0.8, 0.16, 0.01, 4400, 1200))

    # ---- how much of each is cut off, for the game; how many takes there are of it
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    LV = dict(S_AmbHoard=ref['S_AmbWind'], S_CoinStep=S - 17, S_CoinSlide=S - 11, S_ScaleClaw=S - 12, S_CoinRain=S - 9, S_Clack=S - 7, S_Hoop=S - 6, S_BallUp=S - 10, S_BallRoll=S - 14, S_BallSquash=S - 9, S_TailWake=S - 4, S_TailLift=S - 1, S_PawWake=S - 4, S_WebTear=S - 7, S_ClawPull=S - 6, S_PawOpen=S - 1,
              S_MimicWake=S - 6, S_MimicLick=S - 10, S_MimicChomp=S - 7, S_MimicShut=S - 8, S_GoldTink=S - 14, S_GoldHop=S - 9, S_GoldStop=S - 8, S_GoldStep=S - 10, S_GoldLand=S - 2, S_GoldCrack=S - 7, S_GoldFall=S - 2, S_GiltOff=S - 9, S_ShardDrop=S - 13, S_CrownPop=S - 7, S_HammerSwing=S - 10, S_HammerHit=S - 4, S_HammerDown=S - 2,
              S_GiltLaugh=S - 5, S_GiltRoar=S - 3, S_Bonk=S - 4, S_RingUp=S - 9, S_RingIn=S - 5, S_PegOut=S - 8, S_HeartFar=S - 7, S_EggKnock=S - 9, S_EggRoll=S - 9)
    for n, tgt in LV.items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbHoard: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbHoard: [0.5, 12.5], ', 1)
    for n, k in dict(S_CoinStep=4, S_CoinSlide=3, S_ScaleClaw=3, S_CoinRain=2, S_Clack=2, S_BallRoll=3, S_BallSquash=3, S_ClawPull=2, S_MimicLick=3, S_MimicChomp=2, S_GoldTink=3, S_GoldStep=3, S_GoldCrack=2, S_GiltOff=2, S_ShardDrop=3, S_GiltRoar=2, S_Bonk=2, S_RingIn=2).items():
        if re.search(r'VAR = \{[^}]*\b' + n + r':', js) is None: js = js.replace('export const VAR = {', 'export const VAR = {%s: %d, ' % (n, k), 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
