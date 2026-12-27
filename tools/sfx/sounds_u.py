"""(NOTES 519) Chapter 5, the last map: in her mouth. The night wind over the teeth, as over the mouths of bottles; a jaw as big as a harbour, that gapes, and comes down, and goes up
   again on its old hinge; a fang that has turned to gold; the light that creeps along the bone.   python3 sounds_u.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop, chime
from sounds_i import env
from sounds_n import bone, ring, choir
from sounds_q import groan, coins
from sounds_r import creak, gust
from sounds_s import crackle, blaze
from core import kwin
import core

TOP = dict(S_JawRoar=0.52, S_JawSnap=0.42, S_JawOpen=0.5, S_VeinRun=0.55, S_FangHit=0.7, S_RimClimb=0.65)
_out = out
def out(n, x, **k): q = TOP.get(re.sub(r'_\d$', '', n)); _out(n, top_share(hp(x, 46), q) if q else x, **k)

if __name__ == '__main__':
    A = lambda name, v: name + ('_%d' % v if v else '')
    # ---- the bed: wind through a skull. Each of the gaps between her teeth has a note, and they come and go; candles; coins that settle; a long way down, her heart
    L = 12.0; seed(6401)
    def air(d):
        ch = []
        for c in range(2):
            w = 0.5 + 0.5 * np.sin(2 * np.pi * t_(d) / 6.0 + 0.9 * c); x = nrm(tv(noise(d, 'pink'), 'bp', 240 + 190 * w, 0.8)) * (0.10 + 0.13 * w) + nrm(bp(noise(d, 'pink'), 700, 2600)) * (0.010 + 0.022 * w) + nrm(lp(noise(d, 'brown'), 130)) * 0.09
            for i, (f, a) in enumerate([(98, 0.075), (147, 0.050), (196, 0.040), (233 if c else 294, 0.024), (392, 0.012)]): g = lp(rng.standard_normal(n_(d)), 0.3, 2); g = np.maximum(0, g / (np.abs(g).max() + 1e-9)); x = x + nrm(tv(noise(d, 'pink'), 'bp', f * (1 + 0.012 * (w - 0.5)), 26)) * a * (0.25 + 1.3 * g)
            x = x + crackle(d, 4, 900, 4200, 0.0018) * 0.018; ch.append(x)
        return np.stack(ch, 1)
    P = [(pan(coins(0.9, 7, lambda q: q ** 0.7), p), q, a) for q, p, a in [(2.2, -0.6, 0.020), (6.9, 0.5, 0.016), (9.9, 0.1, 0.022)]] + [(pan(creak(1.6, 62, 78, swell(1.6, 0.5, 1.4), 0.8), p), q, 0.020) for q, p in [(4.1, 0.3), (8.3, -0.4)]] + [(pan(nrm(boom(0.5, 84, 48, 0.12, 0.010)), 0), q, 0.05) for q in (1.2, 1.55, 5.2, 5.55, 9.2, 9.55)]
    write_loop('S_AmbJaws', loopbed(L, air) + wrap(verb(lay(*P, d=L), 2.8, 0.45, 0.03, 3200, 900, stereo=True), L))

    # ---- she gapes, a little wider, and draws in the whole night: 0.72 s, and then it comes down
    seed(6404); d = 1.5; e = env((0, 0), (0.12, 0.7), (0.62, 1), (0.85, 0.8), (d, 0), d); f = line([(0, 50), (0.55, 92), (0.8, 84), (d, 46)], d)
    out('S_JawRoar', verb(sat(lay((nrm(voice(d, f, [(0, 'u'), (0.3, 'o'), (0.6, 'a'), (1, 'u')], 1.7, 0.42, 0.05, 0.8, 34, 0.9, 1900, 4.6, 0.3)) * e, 0, 1.0), (creak(0.9, 74, 122, swell(0.9, 0.75, 1.2), 0.75), 0, 0.8), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 200), (0.7, 1300), (d, 420)], d), 1.0)) * e, 0, 0.7), (nrm(rumble(d, 48)) * e, 0, 0.5), d=d), 1.9), 2.0, 0.28, 0.018, 4200, 1100))
    # ---- and comes down
    for v in range(2):
        seed(6406 + v); d = 3.4; T = np.sort(rng.uniform(0, 0.16, 18) ** 1.2)
        out(A('S_JawSnap', v), verb(sat(lay((nrm(boom(1.5, 118 - 6 * v, 38, 0.32, 0.002)), 0, 1.4), (nrm(boom(0.8, 74, 34, 0.24, 0.004)), 0.17, 0.55), *[(bone(rng.uniform(300, 900), 0.16), q, rng.uniform(0.4, 1.0)) for q in T], (nrm(modal(wood(96, 6, 0.10), 0.7, hp(noise(0.005), 300) * perc(0.005, 0.0014))), 0, 0.9), (nrm(hp(noise(0.05, 'white'), 1500)) * perc(0.05, 0.006), 0, 0.6), (nrm(tv(noise(1.6, 'pink'), 'lp', line([(0, 3200), (1.6, 200)], 1.6, True), 0.8)) * perc(1.6, 0.30), 0, 0.7),
            (coins(1.9, 46, lambda q: 0.12 + 0.88 * q ** 1.6), 0.18, 0.34), (nrm(debris(1.6, 1300, 90, 800)), 0.05, 0.30), d=d), 1.8), 2.6, 0.26, 0.012, 4200, 1000))
    # ---- up again: a hinge as big as a house, that has not been oiled for a thousand years
    seed(6410); d = 4.6; e = env((0, 0), (0.25, 0.8), (1.6, 1), (3.4, 0.6), (d, 0), d)
    out('S_JawOpen', verb(sat(lay((groan(d, 44, 66, e), 0, 0.9), *[(creak(1.3, 58 + 9 * i, 84 + 12 * i, swell(1.3, 0.4, 1.2), 0.85), 0.75 * i, 0.6 - 0.05 * i) for i in range(5)], (nrm(rumble(d, 44)) * e, 0, 0.5), *[(bone(rng.uniform(260, 620), 0.18), q, rng.uniform(0.2, 0.55)) for q in (0.05, 0.9, 1.3, 2.4, 3.1)], (gust(3.6, 170, 620, swell(3.6, 0.6, 1.4), 1.0), 0.6, 0.45), (coins(2.0, 16, lambda q: q), 0.3, 0.14), d=d), 1.5), 2.4, 0.28, 0.018, 3600, 1000))

    # ---- the light in the bone: it starts to creep; it is there, and a fang is gold; the fang is hit
    seed(6414); d = 2.4; e = env((0, 0), (0.5, 0.8), (1.4, 1), (d, 0), d); out('S_VeinRun', verb(lay((blaze(d, e, 1.5, 15), 0, 0.7), (crackle(d, 46, 1100, 5200) * e, 0, 0.4), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 420), (d, 1500)], d), 3)) * e, 0, 0.3), (choir(d, (147, 220), 'u', e), 0, 0.28), d=d), 1.8, 0.28, 0.016, 4600, 1200))
    seed(6416); d = 2.8; e = env((0, 0), (0.06, 0.8), (0.7, 1), (d, 0), d)
    out('S_FangGold', verb(lay(*[(ring(f, 0.9, 2.2, 0.5), 0.07 * i, 0.42 - 0.05 * i) for i, f in enumerate((587.3, 880, 1174.7, 1480, 1760))], (choir(d, (293.7, 440, 587.3), 'a', e), 0, 0.55), (nrm(tone(146.8, d, 1.6, 'tri', 0.05, 0.004, 0.004)) * e, 0, 0.4), (coins(0.8, 12, lambda q: q ** 0.8), 0.05, 0.16), (nrm(boom(0.5, 110, 52, 0.12, 0.005)), 0, 0.4), d=d), 2.4, 0.32, 0.018, 5600, 1500))
    for v in range(2): seed(6418 + v); d = 1.3; out(A('S_FangHit', v), verb(sat(lay((modal([(g * (420 + 34 * v), t0 * 0.55, a) for g, t0, a in core.BELL], d, lp(noise(0.004), 6000) * perc(0.004, 0.0011, 0.0002)), 0, 1.0), (bone(760, 0.12), 0, 0.6), (nrm(thud(120, 0.18, 0.6, 0.04, 0.4)), 0, 0.6), (nrm(debris(0.4, 1900, 160, 2200)), 0.01, 0.16), d=d), 1.4), 1.6, 0.24, 0.010, 5600, 1500))
    # ---- claws on bone, over the edge
    for v in range(3): seed(6422 + v); d = 0.62; out(A('S_RimClimb', v), verb(lay(*[(bone(rng.uniform(900, 1900), 0.08), 0.02 + 0.085 * i + rng.uniform(0, 0.03), rng.uniform(0.4, 0.9)) for i in range(5)], (scrape(0.45, 900, 4200, 60) * swell(0.45, 0.5), 0.03, 0.4), (nrm(thud(130, 0.14, 0.6, 0.03, 0.4)), 0.40, 0.5), d=d), 1.0, 0.2, 0.010, 4600, 1300))

    # ---- how much of each is cut off, for the game; how many takes there are of it
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    LV = dict(S_AmbJaws=ref['S_AmbWind'], S_JawRoar=S - 3, S_JawSnap=S + 1, S_JawOpen=S - 6, S_VeinRun=S - 9, S_FangGold=S - 7, S_FangHit=S - 6, S_RimClimb=S - 13)
    for n, tgt in LV.items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?\b' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbJaws: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbJaws: [0.5, 12.5], ', 1)
    for n, k in dict(S_JawSnap=2, S_FangHit=2, S_RimClimb=3).items():
        if re.search(r'VAR = \{[^}]*\b' + n + r':', js) is None: js = js.replace('export const VAR = {', 'export const VAR = {%s: %d, ' % (n, k), 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
