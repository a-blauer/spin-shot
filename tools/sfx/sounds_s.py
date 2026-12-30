"""(NOTES 511) Chapter 5, inside her ribs. Shell that cracks; a small dragon that squeaks, and a big one that does not; fire: in a stream, in dry mould, up a wall as high as a church;
   the last of hers as it runs out of a gland. The wind goes through the ribs and they hum.   python3 sounds_s.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop, cyc
from sounds_i import env
from sounds_n import bone
from sounds_q import groan
from sounds_r import leather, creak, gust
from core import kwin
import core

def crackle(d, rate, lo=900, hi=5200, tau=0.0016):
    """dry stuff that burns: small snaps, thick and thin, never two alike"""
    return nrm(bp(dust(d, rate, tau, 0.95), lo, hi)) + 0.55 * nrm(bp(dust(d, rate * 0.22, tau * 3.2, 0.9), lo * 0.45, hi * 0.5))
def blaze(d, e, f=1.0, flut=21):
    """the body of a fire: air that is torn, and flaps while it is"""
    m = lp(np.abs(rng.standard_normal(n_(d))), flut, 2); m = m / (m.max() + 1e-9); x = nrm(bp(noise(d, 'brown'), 70 * f, 620 * f)) * (0.35 + 0.95 * m) + 0.55 * nrm(tv(noise(d, 'pink'), 'bp', (620 + 900 * m) * f, 0.8)) * (0.25 + m) + 0.20 * nrm(bp(noise(d, 'white'), 2200 * f, 6400)) * (0.3 + m)
    return nrm(x * e)

TOP = dict(S_WallBurn=0.55, S_GlandBurst=0.52, S_DrakeRoar=0.60, S_DrakeFire=0.62, S_DrakeWing=0.55, S_FluffBurn=0.7, S_DrakeSleep=0.55, S_DrakeGrow=0.6)
_out = out
def out(n, x, **k): q = TOP.get(re.sub(r'_\d$', '', n)); _out(n, top_share(hp(x, 50), q) if q else x, **k)

if __name__ == '__main__':
    A = lambda name, v: name + ('_%d' % v if v else '')
    # ---- the bed: a hall of bones in the evening wind. Each rib has a note of its own; the hide between them stirs; far off something settles
    L = 12.0; seed(6101)
    def air(d):
        ch = []
        for c in range(2):
            w = lp(rng.standard_normal(n_(d)), 0.2, 2); w = w / (np.abs(w).max() + 1e-9); x = nrm(tv(noise(d, 'pink'), 'bp', 240 + 90 * w, 0.8)) * (0.15 + 0.09 * np.maximum(0, w)) + nrm(bp(noise(d, 'pink'), 700, 2800)) * (0.018 + 0.030 * np.maximum(0, w))
            for i, (f, a) in enumerate([(110, 0.050), (165, 0.034), (220 if c else 196, 0.026), (330, 0.014)]): g = lp(rng.standard_normal(n_(d)), 0.35, 2); g = np.maximum(0, g / (np.abs(g).max() + 1e-9)); x = x + nrm(tv(noise(d, 'pink'), 'bp', f * (1 + 0.004 * c), 42)) * a * (0.25 + 1.5 * g)
            ch.append(x)
        return np.stack(ch, 1)
    P = [(pan(creak(1.5, 88, 112, swell(1.5, 0.5, 1.4), 0.75), p), q, a) for q, p, a in [(2.1, 0.65, 0.022), (8.3, -0.6, 0.020)]]
    for q, p in [(0.9, -0.5), (5.2, 0.6), (9.9, 0.1)]: P.append((pan(nrm(modal([(174, 0.35, 1), (262, 0.22, 0.5), (437, 0.12, 0.35)], 1.2, hp(noise(0.004), 300) * perc(0.004, 0.0012))), p), q, 0.030))
    for q, p in [(3.6, 0.3), (6.9, -0.3), (11.0, 0.5)]: P.append((pan(leather(0.9, 0.7, swell(0.9, 0.4, 1.5), 8), p), q, 0.020))
    write_loop('S_AmbRibs', loopbed(L, air) + wrap(verb(lay(*P, d=L), 2.6, 0.45, 0.03, 3400, 900, stereo=True), L))

    # ---- the egg
    seed(6110); d = 1.5; T = [0.0, 0.14, 0.42, 0.50, 0.74, 0.90, 0.98, 1.12]
    out('S_EggCrack', verb(sat(lay(*[(bone(rng.uniform(1300, 2700), 0.10), t, 0.35 + 0.08 * i) for i, t in enumerate(T)], *[(nrm(bp(noise(0.03, 'white'), 1800, 7000)) * perc(0.03, 0.004), t + 0.002, 0.30 + 0.07 * i) for i, t in enumerate(T)], *[(nrm(modal(wood(300 + 30 * i, 4, 0.04), 0.2)), t, 0.35) for i, t in enumerate(T[::2])], (scrape(0.5, 900, 3600, 90) * swell(0.5), 0.55, 0.22), d=d), 1.4), 0.9, 0.2, 0.01, 5200, 1300))
    seed(6112); d = 1.7
    out('S_EggBreak', verb(sat(lay((nrm(boom(0.5, 150, 62, 0.09, 0.002)), 0, 0.8), (nrm(bp(noise(0.12, 'white'), 700, 6000)) * perc(0.12, 0.018), 0, 1.0), (nrm(debris(0.7, 2600, 160, 1400)), 0.01, 0.8), *[(nrm(modal(plate(rng.uniform(1300, 2600), 5, 0.05, 1.0, 0.7), 0.25)), rng.uniform(0.03, 0.9) ** 1.2, rng.uniform(0.12, 0.34)) for _ in range(15)], *[(bone(rng.uniform(900, 2200), 0.1), rng.uniform(0.02, 0.8), rng.uniform(0.2, 0.5)) for _ in range(11)], (blaze(0.8, env((0, 0), (0.05, 1), (0.8, 0), 0.8), 1.2), 0.02, 0.45), d=d), 1.6), 1.1, 0.22, 0.012, 5200, 1300))

    # ---- his voice. The first thing he says; what he says when he has grown; and that he sleeps
    for v in range(3):
        seed(6120 + v); d = 0.62; g = (1.0, 1.16, 0.9)[v]; f = line([(0, 330 * g), (0.10, 640 * g), (0.24, 820 * g), (0.42, 560 * g), (d, 380 * g)], d); e = env((0, 0), (0.04, 0.8), (0.22, 1), (0.42, 0.5), (d, 0), d)
        out(A('S_DrakeCry', v), verb(sat(lay((nrm(voice(d, f, [(0, 'u'), (0.25, 'ae'), (0.6, 'i'), (1, 'u')], 0.62, 0.22, 0.05, 0.45, 58, 0.25, 3200, 5.0)) * e, 0, 1.0), (nrm(tv(noise(d, 'white'), 'bp', f * 3.1, 3.0)) * e, 0, 0.28), (crackle(0.4, 70) * env((0, 0), (0.05, 1), (0.4, 0), 0.4), 0.24, 0.20), d=d), 1.6), 0.8, 0.18, 0.01, 5600, 1500))
    for v in range(2):
        seed(6126 + v); d = 2.1; f = line([(0, 128), (0.22, 214 + 14 * v), (0.7, 236), (1.3, 176), (d, 96)], d); e = env((0, 0), (0.07, 0.85), (0.6, 1), (1.4, 0.55), (d, 0), d)
        out(A('S_DrakeRoar', v), verb(sat(lay((nrm(voice(d, f, [(0, 'o'), (0.2, 'a'), (0.6, 'ae'), (1, 'o')], 1.35, 0.34, 0.05, 0.85, 39, 0.75, 2400, 5.0, 0.35)) * e, 0, 1.0), (nrm(voice(d, f * 1.51, [(0, 'uh'), (0.4, 'ae'), (1, 'uh')], 1.0, 0.3, 0.07, 0.7, 61, 0.0, 3000, 5.0)) * e, 0, 0.38), (blaze(d, e, 1.3, 27), 0.02, 0.42), (nrm(tv(noise(d, 'pink'), 'bp', f * 2.0, 2.2)) * e, 0, 0.4), d=d), 2.0), 1.9, 0.28, 0.018, 4600, 1200))
    seed(6130); d = 3.4; e = env((0, 0), (0.9, 0.7), (1.2, 0.4), (2.2, 1), (d, 0), d); pr = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(line([(0, 17), (d, 13)], d)) / SR)
    out('S_DrakeSleep', verb(sat(lay((nrm(voice(d, line([(0, 92), (1.0, 104), (1.3, 88), (d, 62)], d), [(0, 'u'), (0.5, 'o'), (1, 'u')], 1.6, 0.6, 0.04, 0.5, 30, 0.6, 1200)) * e * (0.45 + 0.55 * pr), 0, 0.9), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 420), (0.9, 700), (1.3, 380), (2.2, 620), (d, 260)], d), 0.9)) * e, 0, 0.7), d=d), 1.3), 1.6, 0.22, 0.014, 3600, 1000))
    # he drinks: great swallows, and what he swallows is hot
    seed(6132); d = 2.1; T = [0.04, 0.36, 0.66, 0.95, 1.22, 1.47, 1.70]
    out('S_DrakeDrink', verb(sat(lay(*[(nrm(osc(line([(0, 120 + 10 * i), (0.09, 250 + 26 * i), (0.16, 150)], 0.16, True), shape='tri')) * env((0, 0), (0.03, 1), (0.16, 0), 0.16), q, 0.85) for i, q in enumerate(T)], *[(nrm(squelch(0.15, 460 + 60 * i, 1.0)), q + 0.01, 0.45) for i, q in enumerate(T)], (blaze(d, env((0, 0), (0.2, 0.7), (1.5, 1), (d, 0), d), 0.9, 14), 0, 0.38), (nrm(tone(110, d, 1.6, 'tri', 0.4)) * swell(d, 0.7, 1.3), 0, 0.22), d=d), 1.4), 0.8, 0.16, 0.01, 4400, 1200))
    # and grows
    seed(6134); d = 2.3; e = env((0, 0), (1.1, 0.8), (1.5, 1), (d, 0), d); gl = lambda s: line([(0, N(s) / 2), (1.3, N(s) * 0.98), (d, N(s))], d)
    out('S_DrakeGrow', verb(sat(lay(*[(nrm(lp(osc(gl(s) * q, shape='saw'), 1700)) * e, 0, a) for s, a in ((0, 0.30), (7, 0.22), (12, 0.20)) for q in (0.997, 1.003)], (blaze(d, e, 1.0, 18), 0, 0.6), (creak(1.6, 140, 260, swell(1.6, 0.7, 1.4), 0.8), 0.1, 0.42), (crackle(1.6, 110) * swell(1.6, 0.8), 0.4, 0.25), (nrm(boom(0.8, 120, 46, 0.18, 0.006)), 1.32, 0.85), *[(nrm(modal([(N(s) * 2, 0.7, 1), (N(s) * 4.02, 0.3, 0.3)], 1.0)), 1.32 + 0.05 * i, 0.16) for i, s in enumerate((0, 3, 7, 12))], d=d), 1.5), 1.6, 0.26, 0.016, 5000, 1200))

    # ---- his fire (it lasts about as long as the shortest of his breaths; the long ones take two)
    for v in range(3):
        seed(6140 + v); d = 1.55; e = env((0, 0), (0.05, 1), (0.9, 0.85), (1.2, 0.5), (d, 0), d)
        out(A('S_DrakeFire', v), verb(sat(lay((blaze(d, e, 1.15, 24), 0, 1.0), (nrm(tv(noise(d, 'white'), 'bp', line([(0, 900), (0.12, 2600 + 200 * v), (1.0, 1900), (d, 700)], d), 0.9)) * e, 0, 0.42), (nrm(bp(noise(0.10, 'white'), 300, 3000)) * perc(0.10, 0.02, 0.002), 0, 0.6), (nrm(boom(0.4, 130, 60, 0.08, 0.006)), 0.01, 0.55), (crackle(d, 85) * e, 0, 0.22), (nrm(voice(d, line([(0, 118), (d, 86)], d), [(0, 'a'), (1, 'o')], 1.5, 0.4, 0.05, 0.8, 34, 0.6, 1300)) * e, 0, 0.26), d=d), 1.7), 1.1, 0.2, 0.012, 5200, 1200))
    # mould that burns (one of these about every half second, each over the next)
    for v in range(3): seed(6146 + v); d = 1.25; h = np.sin(np.pi * t_(d) / d) ** 1.4; out(A('S_FluffBurn', v), verb(lay((blaze(d, h, 0.95, 15), 0, 0.75), (crackle(d, 150 + 20 * v, 1100, 6000) * h, 0, 0.62), *[(nrm(bp(noise(0.05, 'pink'), 300, 1900)) * perc(0.05, 0.012, 0.003), rng.uniform(0.1, 1.0), rng.uniform(0.2, 0.5)) for _ in range(6)], d=d), 0.7, 0.14, 0.008, 5200, 1300))
    # a wall of it: it catches, it takes hold, it goes up to the spine, and the threads let go one after another
    seed(6152); d = 5.2; e = env((0, 0), (0.05, 0.5), (0.5, 0.45), (1.7, 1), (3.2, 0.7), (d, 0), d); r = line([(0, 30), (0.8, 160), (2.0, 620), (3.4, 240), (d, 12)], d); k = (rng.uniform(0, 1, n_(d)) < r / SR) * rng.uniform(0.3, 1, n_(d)); snaps = nrm(bp(signal.lfilter([1], [1, -np.exp(-1 / (0.0018 * SR))], k), 500, 4600))
    out('S_WallBurn', verb(sat(lay((nrm(boom(0.9, 110, 40, 0.2, 0.008)), 0, 0.9), (blaze(d, e, 0.85, 17), 0, 1.0), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 260), (1.8, 1400), (3.4, 800), (d, 300)], d), 0.8)) * e, 0, 0.6), (snaps * e, 0, 0.6), *[(nrm(modal([(90 + 12 * i, 0.16, 1), (171 + 17 * i, 0.09, 0.6), (330, 0.05, 0.4)], 0.5, hp(noise(0.004), 200) * perc(0.004, 0.001))), q, 0.5) for i, q in enumerate((0.9, 1.35, 1.7, 2.0, 2.45, 3.0, 3.6))], d=d), 1.8), 2.4, 0.3, 0.02, 4600, 1100))
    # the gland: it bursts, and an old fire runs out of it as thick as honey
    seed(6154); d = 3.3; e = env((0, 0), (0.10, 0.4), (0.5, 1), (2.3, 0.75), (d, 0), d); bub = 0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(line([(0, 8), (1.0, 13), (d, 7)], d) * (1 + 0.3 * lp(rng.standard_normal(n_(d)), 4) * 12)) / SR)
    out('S_GlandBurst', verb(sat(lay((nrm(squelch(0.34, 300, 1.0)), 0, 1.0), (nrm(boom(0.6, 124, 48, 0.13, 0.003)), 0, 0.9), (nrm(bp(noise(0.10, 'white'), 400, 3600)) * perc(0.10, 0.016), 0, 0.7), (nrm(tv(noise(d, 'pink'), 'bp', 340 + 260 * bub, 1.6)) * e * bub, 0.1, 0.85), (blaze(d, e, 0.8, 12), 0.1, 0.6), *[(nrm(tone(f, d, 2.4, 'tri', 0.5, 0.004)) * swell(d, 0.4, 1.4), 0, a) for f, a in ((110, 0.20), (164.8, 0.14), (220, 0.10))], d=d), 1.6), 1.6, 0.24, 0.014, 4400, 1100))

    # ---- his wings; claws on bone; the mould as it comes up again
    for v in range(3): seed(6160 + v); d = 0.55; out(A('S_DrakeWing', v), verb(sat(lay((gust(0.42, 170, 640 + 60 * v, swell(0.42, 0.4, 1.4)), 0, 1.0), (leather(0.34, 0.8, perc(0.34, 0.10, 0.03), 15 + v), 0.10, 0.7), (nrm(boom(0.24, 108, 52, 0.05, 0.02)), 0.11, 0.55), d=d), 1.3), 0.7, 0.16, 0.01, 3800, 1100))
    for v in range(3): seed(6164 + v); d = 0.62; T = np.cumsum(rng.uniform(0.045, 0.085, 7)); out(A('S_RibRun', v), verb(lay(*[(bone(rng.uniform(1100, 2100), 0.07), q, 0.4 + 0.5 * rng.uniform()) for q in T], *[(nrm(bp(noise(0.03, 'white'), 1500, 5200)) * perc(0.03, 0.006), q, 0.3) for q in T], d=d), 0.9, 0.24, 0.012, 4800, 1300))
    seed(6168); d = 2.4; h = env((0, 0), (0.9, 1), (d, 0), d); out('S_MouldGrow', verb(lay((nrm(bp(dust(d, 420, 0.0024, 0.9), 700, 3800)) * h, 0, 0.8), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 380), (1.0, 900), (d, 460)], d), 1.2)) * h, 0, 0.7), *[(nrm(osc(line([(0, 300 + 40 * i), (0.05, 560 + 50 * i)], 0.06, True)) * perc(0.06, 0.02, 0.006)), 0.15 + 0.26 * i + rng.uniform(0, 0.1), 0.28) for i in range(7)], d=d), 1.2, 0.26, 0.014, 4200, 1200))

    # ---- how much of each is cut off, for the game; how many takes there are of it
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    LV = dict(S_AmbRibs=ref['S_AmbWind'], S_EggCrack=S - 7, S_EggBreak=S - 3, S_DrakeCry=S - 6, S_DrakeRoar=S - 1, S_DrakeSleep=S - 8, S_DrakeDrink=S - 6, S_DrakeGrow=S - 4, S_DrakeFire=S - 5, S_FluffBurn=S - 11, S_WallBurn=S - 1, S_GlandBurst=S - 2, S_DrakeWing=S - 9, S_RibRun=S - 13, S_MouldGrow=S - 12)
    for n, tgt in LV.items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbRibs: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbRibs: [0.5, 12.5], ', 1)
    for n, k in dict(S_DrakeCry=3, S_DrakeRoar=2, S_DrakeFire=3, S_FluffBurn=3, S_DrakeWing=3, S_RibRun=3).items():
        if re.search(r'VAR = \{[^}]*\b' + n + r':', js) is None: js = js.replace('export const VAR = {', 'export const VAR = {%s: %d, ' % (n, k), 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
