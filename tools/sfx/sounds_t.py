"""(NOTES 518) Chapter 5, the dragon's heart, and who sits in it. Wool: it zips when it runs, it thumps like a pillow, it hums when it is pulled tight. Needles as long as a mast; shears;
   a drop spindle; four Behemoths stuffed with fluff. And the heart itself, its strings, and what they do when she is gone.   python3 sounds_t.py, then pack.py."""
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

TOP = dict(S_HeartBeat=0.30, S_GownThump=0.40, S_PuppetThump=0.42, S_WoolThump=0.45, S_WoolRoll=0.48, S_RugDown=0.45, S_CradleDown=0.52, S_NeedleHit=0.50, S_HeartWake=0.42, S_HeartString=0.40, S_FireUp=0.5, S_KnotBurst=0.5, S_StickTap=0.5, S_SpindleKnock=0.5, S_ShearsSnip=0.6)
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

    # ---- her. She hums while she knits; her neck; her eyes; what she says when she sees you
    seed(6220); T = [(0, 220, 0.42), (0.42, 261.6, 0.42), (0.84, 246.9, 0.21), (1.05, 220, 0.42), (1.47, 164.8, 0.84)]; d = 2.5; f = np.zeros(n_(d)); e = np.zeros(n_(d))
    for q, p, l in T: i = n_(q); j = min(len(f), i + n_(l)); f[i:j] = p; e[i:j] = np.sin(np.pi * np.linspace(0.04, 1, j - i)) ** 0.45
    f[f == 0] = 164.8; f = lp(f - 220, 13, 1) + 220; e = np.maximum(0, lp(e, 22, 1))
    out('S_MoldHum', verb(nrm(lp(voice(d, f * 1.5, [(0, 'u'), (0.5, 'oo'), (1, 'u')], 1.0, 0.18, 0.012, 0.10, 34, 0, 1100, 5), 1500, 2) * e + 0.10 * nrm(bp(noise(d, 'pink'), 900, 2600)) * e), 2.2, 0.32, 0.022, 3000, 1000))
    seed(6222); d = 1.7; T = [0.02 + 0.115 * i + 0.006 * i * i for i in range(10)]; out('S_NeckTurn', verb(sat(lay(*[(nrm(modal(wood(420 + 26 * i, 5, 0.022), 0.14, hp(noise(0.003), 700) * perc(0.003, 0.001))), q, 0.75 - 0.03 * i) for i, q in enumerate(T)], (creak(1.5, 210, 330, swell(1.5, 0.45, 1.3), 0.75), 0.02, 0.42), (cloth(1.3, 300, 1700, 0.5), 0.1, 0.2), d=d), 1.3), 1.4, 0.24, 0.014, 4600, 1300))
    seed(6224); d = 1.2; out('S_MoldEyes', verb(lay((bone(1500, 0.1), 0, 0.7), (bone(1320, 0.1), 0.055, 0.6), (tight(1.0, [(0, 660), (0.06, 932), (1.0, 932)], perc(1.0, 0.33, 0.004), 11), 0.05, 0.55), (chime(1864.7, 0.9, 0.24, 1.6), 0.06, 0.32), (nrm(boom(0.3, 130, 66, 0.06, 0.004)), 0, 0.45), d=d), 1.8, 0.3, 0.016, 5600, 1400))
    for v in range(2):
        seed(6226 + v); d = 1.75; w = np.sin(2 * np.pi * (6.2 + v) * t_(d)); f = line([(0, 330), (0.13, 620), (0.45, 840 + 60 * v), (1.1, 700), (d, 360)], d) * (1 + 0.045 * w); e = env((0, 0), (0.06, 0.9), (0.5, 1), (1.15, 0.6), (d, 0), d)
        out(A('S_MoldCry', v), verb(sat(lay((nrm(voice(d, f, [(0, 'uh'), (0.12, 'ae'), (0.55, 'a'), (1, 'o')], 0.92, 0.26, 0.05, 0.55, 47, 0.0, 3000, 4.5)) * e, 0, 1.0), (nrm(voice(d, f * 0.5, [(0, 'o'), (0.3, 'a'), (1, 'o')], 1.15, 0.24, 0.06, 0.8, 41, 0.3, 1900, 4.5)) * e, 0, 0.5), (nrm(tv(noise(d, 'white'), 'bp', f * 2.6, 2.6)) * e, 0, 0.24), d=d), 1.8), 2.0, 0.30, 0.018, 5000, 1200))
    seed(6229); d = 1.5; T = [0.0, 0.17, 0.33, 0.50, 0.70, 0.95]; out('S_MoldLaugh', verb(sat(lay(*[(nrm(voice(0.17, line([(0, 470 - 24 * i), (0.05, 540 - 30 * i), (0.17, 380 - 22 * i)], 0.17), [(0, 'uh'), (0.5, 'ae'), (1, 'uh')], 0.95, 0.32, 0.04, 0.5, 43, 0, 2600, 5)) * swell(0.17, 0.3, 1.1), q, 0.95 - 0.10 * i) for i, q in enumerate(T)], d=d), 1.5), 1.7, 0.28, 0.016, 4800, 1300))
    seed(6230); d = 2.5; e = env((0, 0), (0.5, 0.6), (1.3, 1), (d, 0), d); out('S_MoldRise', verb(sat(lay((groan(d, 74, 128, e, 0.6), 0, 0.8), (nrm(voice(d, line([(0, 210), (1.2, 420), (1.7, 470), (d, 250)], d), [(0, 'u'), (0.5, 'o'), (0.75, 'ae'), (1, 'u')], 1.1, 0.26, 0.05, 0.6, 37, 0.4, 1900, 5)) * e, 0.05, 0.7), (creak(2.0, 130, 240, swell(2.0, 0.6, 1.3), 0.75), 0.1, 0.45), (cloth(2.0, 220, 1600, 0.6), 0.2, 0.5), (nrm(boom(0.6, 110, 50, 0.13, 0.008)), 1.45, 0.6), d=d), 1.5), 1.8, 0.26, 0.016, 4200, 1100))

    # ---- needles: small ones as she knits, and the same two when they are masts
    for v in range(3): seed(6236 + v); d = 0.22; out(A('S_Needles', v), verb(lay((bone(2300 + 160 * v, 0.06), 0, 0.9), (bone(1850 - 90 * v, 0.06), 0.052 + 0.012 * v, 0.7), (nrm(bp(noise(0.08, 'pink'), 600, 2400)) * swell(0.08, 0.4), 0.02, 0.22), d=d), 0.8, 0.16, 0.01, 6000, 1600))
    seed(6240); d = 0.75; out('S_NeedleUp', verb(lay((nrm(tv(noise(0.5, 'white'), 'bp', line([(0, 900), (0.3, 2400), (0.5, 3000)], 0.5), 5)) * swell(0.5, 0.6, 1.4), 0, 0.5), (nrm(modal([(520, 0.20, 0.6), (1370, 0.14, 0.7), (2600, 0.08, 0.5)], 0.6)), 0.05, 0.35), (gust(0.6, 300, 1200, swell(0.6, 0.55, 1.3), 1.2), 0, 0.6), d=d), 1.0, 0.2, 0.012, 5400, 1400))
    for v in range(2): seed(6242 + v); d = 1.25; out(A('S_NeedleHit', v), verb(sat(lay((nrm(boom(0.55, 150, 56, 0.11, 0.002)), 0, 1.0), (nrm(modal(wood(270 + 24 * v, 5, 0.06), 0.5, hp(noise(0.004), 300) * perc(0.004, 0.0012))), 0, 0.8), (nrm(bp(noise(0.08, 'white'), 500, 4200)) * perc(0.08, 0.012), 0, 0.7), (nrm(modal([(214, 0.30, 0.8), (591, 0.22, 0.6), (1160, 0.12, 0.35)], 0.9)) * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t_(0.9))), 0.01, 0.40), (nrm(debris(0.5, 1500, 100, 1200)), 0.02, 0.26), d=d), 1.6), 1.3, 0.24, 0.012, 4800, 1200))
    for v in range(3): seed(6246 + v); d = 0.4; out(A('S_StickTap', v), verb(sat(lay((nrm(thud(112 - 8 * v, 0.2, 0.6, 0.045, 0.4)), 0, 0.9), (nrm(modal(wood(350 + 34 * v, 5, 0.03), 0.25, hp(noise(0.003), 400) * perc(0.003, 0.001))), 0, 0.8), (bone(1100 + 90 * v, 0.08), 0, 0.3), d=d), 1.4), 1.0, 0.2, 0.012, 4800, 1300))
    for v in range(3): seed(6250 + v); d = 0.52; out(A('S_StitchIn', v), verb(lay((nrm(bp(noise(0.05, 'pink'), 260, 2000)) * perc(0.05, 0.012, 0.002), 0, 0.9), (nrm(thud(140, 0.14, 0.6, 0.03, 0.3)), 0, 0.6), (run(0.32, 60, 130 + 20 * v) * env((0, 0.8), (0.32, 0.2), 0.32), 0.04, 0.55), (nrm(tv(noise(0.3, 'pink'), 'bp', line([(0, 700), (0.3, 1900)], 0.3), 3)) * swell(0.3, 0.4), 0.04, 0.32), d=d), 0.9, 0.18, 0.01, 5000, 1400))
    seed(6254); d = 1.25; out('S_ThreadHum', verb(lay((tight(d, [(0, 150), (0.8, 226), (d, 262)], env((0, 0), (0.9, 0.8), (1.15, 1), (d, 0), d), 9), 0, 0.8), (creak(1.1, 180, 300, swell(1.1, 0.8, 1.3), 0.75), 0.05, 0.3), d=d), 1.2, 0.2, 0.012, 4200, 1200))
    for v in range(3): seed(6256 + v); d = 0.95; out(A('S_ThreadSnap', v), verb(sat(lay((nrm(bp(noise(0.03, 'white'), 1300, 7000)) * perc(0.03, 0.0045), 0, 0.9), (cord(174.6 * (1, 1.06, 0.94)[v], 0.9, 0.30, 0.74, 0.1), 0, 0.85), (nrm(osc(line([(0, 900), (0.16, 220)], 0.16, True), shape='tri')) * perc(0.16, 0.05), 0.002, 0.45), (nrm(boom(0.3, 140, 62, 0.06, 0.003)), 0, 0.6), (run(0.4, 120, 50) * env((0, 0.7), (0.4, 0), 0.4), 0.05, 0.3), d=d), 1.5), 1.2, 0.22, 0.012, 5200, 1300))

    # ---- the cat's cradle; the spindle; the pins out of her hat
    seed(6260); d = 1.3; out('S_CradleUp', verb(lay(*[(tight(1.1, [(0, f * 0.62), (0.7, f), (1.1, f * 1.04)], env((0, 0), (0.6, 0.9), (0.9, 1), (1.1, 0), 1.1), 6 + i), 0.04 * i, 0.32) for i, f in enumerate((220, 277.2, 329.6, 415.3))], (blaze(1.2, swell(1.2, 0.7, 1.4), 1.3, 20), 0, 0.32), (crackle(1.1, 60) * swell(1.1, 0.7), 0.1, 0.18), d=d), 1.4, 0.24, 0.014, 4600, 1200))
    for v in range(2): seed(6262 + v); d = 0.5; out(A('S_CradleTurn', v), verb(lay((gust(0.22, 700, 2300, swell(0.22, 0.4, 1.2), 2.0), 0, 0.7), (cord(329.6 * (1, 1.122)[v], 0.45, 0.13, 0.7, 0.1), 0.06, 0.6), (cord(440 * (1, 1.122)[v], 0.45, 0.11, 0.7), 0.10, 0.4), d=d), 1.0, 0.2, 0.012, 5400, 1400))
    for v in range(2): seed(6264 + v); d = 1.4; e = env((0, 0), (0.03, 1), (0.5, 0.55), (d, 0), d); out(A('S_CradleDown', v), verb(sat(lay((nrm(boom(0.6, 136, 52, 0.13, 0.003)), 0, 1.0), (nrm(bp(noise(0.12, 'white'), 400, 4600)) * perc(0.12, 0.018), 0, 0.7), (blaze(d, e, 1.1, 22), 0, 0.85), (crackle(d, 120) * e, 0.02, 0.35), *[(cord(f, 1.0, 0.28, 0.7), 0.002 * i, 0.22) for i, f in enumerate((146.8, 207.7, 293.7))], d=d), 1.7), 1.4, 0.24, 0.014, 4800, 1200))
    seed(6268); d = 1.3; out('S_SpindleUp', verb(sat(lay((whirl(1.2, [(0, 5), (0.7, 21), (1.2, 24)], env((0, 0), (0.5, 0.8), (0.9, 1), (1.2, 0), 1.2)), 0, 0.8), (nrm(thud(105, 0.25, 0.6, 0.06, 0.5)), 0, 0.8), (nrm(modal(wood(300, 5, 0.04), 0.3)), 0, 0.6), d=d), 1.3), 1.0, 0.2, 0.012, 4600, 1300))
    for v in range(2): seed(6270 + v); d = 1.1; out(A('S_SpindleHum', v), verb(whirl(d, [(0, 22 + v), (d, 20 + 3 * v)], np.sin(np.pi * t_(d) / d) ** 0.8, 1 + 0.08 * v), 0.8, 0.16, 0.01, 4200, 1300))
    for v in range(3): seed(6272 + v); d = 0.5; out(A('S_SpindleKnock', v), verb(sat(lay((nrm(modal(wood(236 + 30 * v, 5, 0.05), 0.4, hp(noise(0.004), 300) * perc(0.004, 0.0012))), 0, 1.0), (nrm(thud(120, 0.18, 0.6, 0.04, 0.4)), 0, 0.7), (nrm(modal(wood(610 + 40 * v, 4, 0.02), 0.2)), 0.045, 0.3), d=d), 1.5), 0.9, 0.18, 0.01, 4800, 1400))
    seed(6276); d = 0.7; out('S_PinDraw', verb(lay(*[(shing(0.4, 2100 + 260 * i, 4200 + 300 * i, 0.10), 0.075 * i, 0.5) for i in range(3)], (cloth(0.3, 400, 2200, 0.3), 0, 0.2), d=d), 1.0, 0.2, 0.012, 6000, 1600))
    for v in range(3): seed(6278 + v); d = 0.55; out(A('S_PinHit', v), verb(sat(lay((nrm(thud(150 - 10 * v, 0.14, 0.6, 0.03, 0.5)), 0, 0.8), (bone(1250 + 120 * v, 0.08), 0, 0.6), (nrm(modal([(790 + 50 * v, 0.12, 0.7), (2130 + 90 * v, 0.10, 0.8), (4080, 0.05, 0.4)], 0.45)) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t_(0.45))), 0.002, 0.42), d=d), 1.4), 1.0, 0.18, 0.01, 5600, 1500))

    # ---- her gown when she vaults; the shears; the ball; the floor itself, when she pulls it
    seed(6284); d = 1.45; out('S_GownWhoosh', verb(lay((gust(1.35, 190, 820, swell(1.35, 0.5, 1.3), 0.9), 0, 1.0), (leather(1.2, 0.7, swell(1.2, 0.5, 1.2), 11), 0.05, 0.55), (cloth(1.2, 260, 1800, 0.45), 0, 0.45), d=d), 1.0, 0.2, 0.012, 4200, 1200))
    seed(6286); d = 1.5; out('S_GownThump', verb(sat(lay((thump(66, 1.1, 1.3), 0, 1.0), (nrm(modal(wood(150, 5, 0.07), 0.5)), 0, 0.42), (leather(0.8, 0.6, env((0, 0), (0.08, 1), (0.8, 0), 0.8), 9), 0.06, 0.4), (nrm(debris(0.5, 900, 70, 900)), 0.03, 0.14), d=d), 1.6), 1.4, 0.24, 0.014, 4000, 1100))
    seed(6288); d = 1.05; out('S_ShearsOpen', verb(lay((shing(0.9, 760, 1650, 0.30), 0, 0.8), (scrape(0.6, 1100, 4200, 140) * swell(0.6, 0.5), 0.02, 0.34), (creak(0.7, 240, 420, swell(0.7, 0.4, 1.2), 0.7), 0, 0.28), d=d), 1.3, 0.22, 0.012, 5600, 1400))
    for v in range(2): seed(6290 + v); d = 1.15; out(A('S_ShearsSnip', v), verb(sat(lay((nrm(tv(noise(0.13, 'white'), 'bp', line([(0, 1200), (0.13, 5200)], 0.13), 4)) * env((0, 0.1), (0.12, 1), (0.13, 0), 0.13), 0, 0.7), (nrm(modal([(410 + 30 * v, 0.24, 0.8), (1030, 0.20, 0.9), (1790 + 60 * v, 0.14, 0.7), (3120, 0.09, 0.45)], 0.9, hp(noise(0.003), 1200) * perc(0.003, 0.001))), 0.115, 0.8), (nrm(bp(noise(0.05, 'white'), 1500, 7000)) * perc(0.05, 0.007), 0.115, 0.7), (nrm(boom(0.5, 142, 56, 0.10, 0.003)), 0.115, 0.9), (cloth(0.4, 300, 2400, 0.2), 0.13, 0.28), d=d), 1.6), 1.3, 0.22, 0.012, 5600, 1300))
    seed(6294); d = 0.85; out('S_WoolUp', verb(lay((gust(0.7, 200, 760, swell(0.7, 0.5, 1.3), 1.0), 0, 0.8), (puff(0.5, 0.9, 0.12), 0, 0.6), (run(0.5, 40, 90, 300, 1500), 0.05, 0.25), d=d), 0.9, 0.18, 0.012, 3800, 1200))
    seed(6295); d = 2.1; m = 0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(line([(0, 4.5), (d, 6.5)], d)) / SR); e = env((0, 0), (0.12, 1), (1.4, 0.8), (d, 0), d); out('S_WoolRoll', verb(sat(lay((nrm(bp(noise(d, 'brown'), 60, 520)) * m * e, 0, 1.0), (nrm(bp(noise(d, 'pink'), 500, 2100)) * m ** 2 * e, 0, 0.34), (nrm(boom(0.4, 110, 52, 0.08, 0.004)), 0, 0.6), d=d), 1.5), 1.2, 0.2, 0.014, 3600, 1100))
    for v in range(3): seed(6296 + v); out(A('S_WoolThump', v), verb(sat(lay((thump(92 - 7 * v, 0.6, 0.8), 0, 1.0), (thump(120 - 6 * v, 0.35, 0.5), 0.17 + 0.02 * v, 0.28), d=0.75), 1.5), 1.1, 0.2, 0.012, 3800, 1200))
    seed(6300); d = 1.8; out('S_RugUp', verb(lay((gust(1.6, 170, 880, swell(1.6, 0.6, 1.4), 0.9), 0, 0.9), (leather(1.5, 0.8, swell(1.5, 0.65, 1.2), 8), 0.05, 0.6), (scrape(1.0, 300, 2200, 50) * swell(1.0, 0.4), 0, 0.28), (creak(1.2, 110, 190, swell(1.2, 0.5, 1.3), 0.7), 0.1, 0.24), d=d), 1.2, 0.22, 0.014, 4000, 1200))
    seed(6302); d = 1.9; out('S_RugDown', verb(sat(lay((nrm(boom(0.9, 128, 46, 0.19, 0.003)), 0, 1.0), (nrm(bp(noise(0.18, 'white'), 300, 3800)) * perc(0.18, 0.030), 0, 0.85), (puff(1.2, 1.0, 0.24), 0.01, 0.7), (leather(1.0, 0.7, env((0, 0), (0.05, 1), (1.0, 0), 1.0), 13), 0.05, 0.45), (nrm(debris(0.9, 1300, 60, 800)), 0.04, 0.2), d=d), 1.8), 1.8, 0.26, 0.016, 4200, 1100))
    seed(6304); d = 0.8; out('S_RugTug', verb(sat(lay((nrm(bp(noise(0.12, 'pink'), 250, 2300)) * perc(0.12, 0.030, 0.004), 0, 0.9), (creak(0.55, 170, 280, swell(0.55, 0.3, 1.2), 0.7), 0.03, 0.55), (nrm(thud(104, 0.25, 0.6, 0.05, 0.4)), 0, 0.7), d=d), 1.4), 0.9, 0.18, 0.012, 4200, 1200))
    seed(6306); d = 1.6; out('S_RugPull', verb(sat(lay((scrape(1.3, 260, 2600, 70) * env((0, 0), (0.10, 1), (0.7, 0.7), (1.3, 0), 1.3), 0, 0.9), (gust(1.3, 260, 1400, swell(1.3, 0.35, 1.3), 1.0), 0, 0.7), (nrm(boom(0.5, 124, 54, 0.10, 0.004)), 0, 0.8), (leather(0.9, 0.9, swell(0.9, 0.4, 1.2), 16), 0.1, 0.4), d=d), 1.5), 1.2, 0.22, 0.014, 4400, 1200))

    # ---- it comes undone
    seed(6310); d = 3.3; e = env((0, 0), (0.15, 0.6), (1.6, 0.9), (2.6, 1), (d, 0), d); out('S_Unravel', verb(sat(lay((run(d, 26, 150), 0, 0.9), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 380), (2.4, 1500), (d, 1900)], d), 2.2)) * e, 0, 0.5), (tight(d, [(0, 165), (1.6, 262), (2.7, 392), (d, 440)], e * 0.9, 13), 0, 0.30), (cloth(d, 260, 1700, 0.6), 0, 0.3), d=d), 1.3), 1.5, 0.22, 0.014, 4800, 1300))
    seed(6312); d = 1.6; e = env((0, 0), (0.3, 0.6), (1.3, 1), (d, 0), d); out('S_KnotCome', verb(sat(lay((creak(1.45, 150, 330, swell(1.45, 0.8, 1.2), 0.8), 0, 0.8), (tight(d, [(0, 196), (1.3, 370), (d, 392)], e, 16), 0, 0.5), (nrm(voice(d, line([(0, 380), (1.2, 760), (d, 820)], d) * (1 + 0.03 * np.sin(2 * np.pi * 9 * t_(d))), [(0, 'uh'), (1, 'ae')], 0.95, 0.3, 0.05, 0.6, 51, 0, 2600, 5)) * e, 0, 0.42), *[(run(0.09, 90, 90), q, 0.5) for q in (0.35, 0.72, 0.98, 1.16, 1.30)], d=d), 1.5), 1.4, 0.22, 0.014, 4800, 1300))
    seed(6314); d = 1.9; e = env((0, 0), (0.03, 1), (0.6, 0.5), (d, 0), d); out('S_KnotBurst', verb(sat(lay((nrm(boom(0.7, 146, 54, 0.15, 0.003)), 0, 1.0), (nrm(bp(noise(0.06, 'white'), 700, 6000)) * perc(0.06, 0.009), 0, 0.7), (blaze(1.2, env((0, 0), (0.03, 1), (1.2, 0), 1.2), 1.2, 24), 0, 0.55), *[(cord(f, 1.6, 0.6, 0.7), 0.01 * i, 0.26) for i, f in enumerate((220, 277.2, 329.6, 440, 554.4))], *[(chime(f, 1.2, 0.4, 1.4), 0.03 + 0.05 * i, 0.12) for i, f in enumerate((1108.7, 1318.5, 1760))], d=d), 1.5), 1.8, 0.28, 0.016, 5000, 1200))
    seed(6316); d = 0.85; out('S_HatDown', verb(sat(lay((nrm(modal(wood(168, 4, 0.05), 0.4)), 0, 0.7), (thump(104, 0.5, 0.7), 0, 0.8), *[(nrm(modal([(2600 + 310 * i, 0.06, 1), (4100 + 240 * i, 0.04, 0.5)], 0.2)), 0.02 + 0.045 * i, 0.12) for i in range(5)], d=d), 1.3), 1.2, 0.22, 0.012, 4600, 1300))

    # ---- the puppets: they come down on their strings, and land like bolsters. The engine has a whistle, and wool in it
    seed(6320); d = 1.2; out('S_PuppetDrop', verb(lay((gust(0.95, 900, 300, swell(0.95, 0.55, 1.3), 1.4), 0, 0.7), (tight(0.9, [(0, 523), (0.6, 262), (0.9, 220)], swell(0.9, 0.5, 1.3), 14), 0, 0.30), (creak(0.9, 260, 160, swell(0.9, 0.5, 1.2), 0.75), 0.05, 0.4), *[(cord(f, 0.7, 0.18, 0.7), 0.62 + 0.03 * i, 0.26) for i, f in enumerate((164.8, 220, 246.9))], d=d), 1.3, 0.22, 0.014, 4600, 1300))
    for v in range(3): seed(6322 + v); out(A('S_PuppetThump', v), verb(sat(lay((thump(70 - 4 * v, 1.0, 1.25), 0, 1.0), (nrm(modal(wood(142 + 12 * v, 5, 0.06), 0.4)), 0, 0.42), (run(0.25, 70, 40, 300, 1500), 0.05, 0.14), d=1.2), 1.7), 1.4, 0.24, 0.014, 3800, 1100))
    seed(6326); d = 1.35; e = env((0, 0), (0.05, 0.9), (0.32, 0.9), (0.38, 0.15), (0.46, 0.9), (1.0, 0.9), (d, 0), d); w = 1 + 0.012 * np.sin(2 * np.pi * 6 * t_(d)); out('S_KnitWhistle', verb(nrm(lp(sum(a * osc(f * w, shape='tri') for f, a in ((392, 0.8), (493.9, 0.7), (587.3, 0.7), (784, 0.25))) * e + 0.5 * nrm(tv(noise(d, 'pink'), 'bp', 900, 1.2)) * e, 1900, 2)), 1.7, 0.28, 0.018, 3600, 1100))
    for v in range(3): seed(6328 + v); d = 0.3; out(A('S_KnitChuff', v), verb(sat(lay((puff(0.24, 1.25 + 0.12 * v, 0.050), 0, 1.0), (nrm(thud(104, 0.12, 0.6, 0.026, 0.3)), 0, 0.45), (nrm(modal(wood(500 + 60 * v, 3, 0.014), 0.1)), 0.09, 0.14), d=d), 1.3), 0.7, 0.15, 0.01, 4200, 1300))
    for v in range(2): seed(6332 + v); d = 1.3; out(A('S_KnitSwim', v), verb(lay((gust(1.2, 160, 640 + 70 * v, swell(1.2, 0.5, 1.3), 1.0), 0, 0.9), (nrm(lp(squelch(0.7, 320, 1.0), 1400)), 0.2, 0.35), (cloth(1.0, 240, 1500, 0.5), 0.05, 0.45), d=d), 1.1, 0.2, 0.012, 3800, 1200))

    # ---- how much of each is cut off, for the game; how many takes there are of it
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    LV = dict(S_AmbHeart=ref['S_AmbWind'], S_HeartBeat=S - 7, S_HeartString=S - 9, S_HeartWake=S, S_HeartOpen=S - 3, S_FireUp=S - 3, S_MoldHum=S - 9, S_NeckTurn=S - 9, S_MoldEyes=S - 8, S_MoldCry=S - 2, S_MoldLaugh=S - 7, S_MoldRise=S - 3, S_Needles=S - 16, S_NeedleUp=S - 11, S_NeedleHit=S - 2, S_StickTap=S - 8, S_StitchIn=S - 9,
              S_ThreadHum=S - 11, S_ThreadSnap=S - 4, S_CradleUp=S - 9, S_CradleTurn=S - 9, S_CradleDown=S - 2, S_SpindleUp=S - 7, S_SpindleHum=S - 13, S_SpindleKnock=S - 6, S_PinDraw=S - 11, S_PinHit=S - 8, S_GownWhoosh=S - 7, S_GownThump=S - 1, S_ShearsOpen=S - 8, S_ShearsSnip=S - 1, S_WoolUp=S - 9, S_WoolRoll=S - 6, S_WoolThump=S - 4,
              S_RugUp=S - 6, S_RugDown=S, S_RugTug=S - 8, S_RugPull=S - 4, S_Unravel=S - 6, S_KnotCome=S - 6, S_KnotBurst=S - 2, S_HatDown=S - 8, S_PuppetDrop=S - 8, S_PuppetThump=S - 2, S_KnitWhistle=S - 7, S_KnitChuff=S - 10, S_KnitSwim=S - 9)
    for n, tgt in LV.items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?\b' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbHeart: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbHeart: [0.5, 12.5], ', 1)
    for n, k in dict(S_MoldCry=2, S_Needles=3, S_NeedleHit=2, S_StickTap=3, S_StitchIn=3, S_ThreadSnap=3, S_CradleTurn=2, S_CradleDown=2, S_SpindleHum=2, S_SpindleKnock=3, S_PinHit=3, S_ShearsSnip=2, S_WoolThump=3, S_PuppetThump=3, S_KnitChuff=3, S_KnitSwim=2).items():
        if re.search(r'VAR = \{[^}]*\b' + n + r':', js) is None: js = js.replace('export const VAR = {', 'export const VAR = {%s: %d, ' % (n, k), 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
