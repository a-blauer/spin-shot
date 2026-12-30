"""(NOTES 501) Chapter 4, the Old Hold. Stone as big as a house: how a man of the King's Table goes over the floor, stops, is struck, is let down through it
   and put up again; a hare of stone that leaps and lands; the arm of a king twenty paces high; coins by the handful, and one as high as a house that rolls;
   oak doors going to pieces; the door to the tombs; fires; the bed of the place.   python3 sounds_m.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop, coin
from sounds_h import bloop
from sounds_i import env, fireroar
from core import kwin
import core

def stone(f, tau=0.05, d=0.5, hard=0.8):
    """two stones, knocked together"""
    s = hp(noise(0.006), 500 + 1800 * hard) * perc(0.006, 0.0014, 0.0002); return nrm(modal([(f * r * rng.uniform(0.98, 1.02), tau * k, a) for r, k, a in ((1, 1, 1), (1.83, 0.7, 0.8), (2.71, 0.5, 0.55), (4.13, 0.34, 0.4), (6.2, 0.22, 0.25))], d, s))
def grind(d, lo=70, hi=900, rate=24, e=None):
    """a great weight of stone dragged over stone: it catches and lets go, many times a second"""
    n = n_(d); g = np.zeros(n); t = 0.0
    while t < d: i = int(t * SR); g[i:i + 1] = rng.uniform(0.3, 1.0); t += rng.exponential(1 / rate)
    k = np.exp(-np.arange(n_(0.09)) / (0.018 * SR)); w = np.convolve(g, k)[:n]; w = w / (w.max() + 1e-9); x = nrm(bp(noise(d, 'brown'), lo, hi)) * (0.35 + 0.65 * w) + 0.5 * nrm(bp(noise(d, 'pink'), hi, hi * 5)) * w ** 2 + 0.6 * nrm(rumble(d, 44)) * (0.5 + 0.5 * w); return nrm(x * (e if e is not None else 1))

if __name__ == '__main__':
    # ---- the bed: air that stands in great halls, a draught under a door a long way off, stone that ticks as it settles, a drip, and very low the note such a room has
    L = 9.0; seed(5201)
    def air(d):
        ch = []
        for c in range(2):
            w = lp(rng.standard_normal(n_(d)), 0.25, 2); w = w / (np.abs(w).max() + 1e-9); ch.append(nrm(lp(noise(d, 'brown'), 170)) * (0.2 + 0.07 * w) + nrm(bp(noise(d, 'pink'), 180, 520)) * (0.085 + 0.05 * w) + nrm(bp(noise(d, 'pink'), 1800, 4200)) * 0.006)
        return np.stack(ch, 1)
    t = t_(L); P = []
    for f, a, p, k in ((N(-24, 220), 0.05, -0.3, 1), (N(-17, 220), 0.034, 0.35, 2), (N(-12, 220), 0.02, 0.0, 3), (N(-5, 220), 0.009, -0.7, 2), (N(3, 220), 0.005, 0.7, 1)): f = round(f * L) / L; P.append((pan(np.sin(2 * np.pi * f * t) * (0.6 + 0.4 * np.sin(2 * np.pi * k * t / L + p * 7)) + 0.35 * np.sin(2 * np.pi * (f + 1 / L * k) * t), p), 0, a))
    Q = [(pan(stone(rng.uniform(260, 760), 0.03, 0.3, 0.3), rng.uniform(-0.9, 0.9)), rng.uniform(0, L - 0.4), rng.uniform(0.012, 0.03)) for _ in range(6)] + [(pan(bloop(rng.uniform(600, 1100), 0.09, 1.7, 0.03), rng.uniform(-0.8, 0.8)), rng.uniform(0, L - 0.4), rng.uniform(0.02, 0.04)) for _ in range(3)] + [(pan(nrm(fireroar(1.6)) * env((0, 0), (0.5, 1), (1.6, 0), 1.6), rng.uniform(-0.6, 0.6)), rng.uniform(0, L - 1.7), 0.02) for _ in range(3)]
    write_loop('S_AmbHold', loopbed(L, air) + lay(*P, d=L) + wrap(verb(lay(*Q, d=L + 0.8), 4.2, 0.7, 0.06, 3600, 1100, stereo=True), L))

    # ---- the men
    seed(5202); d = 1.5; out('S_ManGo', verb(sat(lay((stone(92, 0.09, 0.6, 1), 0, 0.9), (nrm(thud(64, 0.3, 0.5, 0.09)), 0, 0.9), (grind(1.4, 60, 760, 30, env((0, 0.2), (0.1, 1), (0.9, 0.85), (1.4, 0), 1.4)), 0.02, 1.0), (nrm(debris(1.1, 900, 80, 1300)), 0.05, 0.22), d=d), 1.4), 1.5, 0.2, 0.012, 3400, 900), r=0.3)
    seed(5203); d = 1.1; out('S_ManStop', verb(sat(lay((nrm(boom(0.7, 98, 38, 0.15)), 0, 1.1), (stone(118, 0.08, 0.6, 1), 0, 1.0), (stone(176, 0.06, 0.5, 1), 0.012, 0.6), (stone(143, 0.05, 0.4, 0.8), 0.11, 0.34), (nrm(debris(0.8, 1400, 60, 1100)), 0.02, 0.3), d=d), 1.5), 1.7, 0.24, 0.014, 3600, 900), r=0.3)
    seed(5204); d = 1.3; hum = nrm(lp(osc(line([(0, 54), (1.1, 82), (1.3, 70)], d), shape='saw'), 420)); w = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(line([(0, 9), (1.1, 19), (d, 19)], d)) / SR)
    out('S_ManAim', verb(sat(lay((hum * (0.45 + 0.55 * w) * env((0, 0), (0.25, 0.7), (1.1, 1), (d, 0), d), 0, 0.9), (grind(1.15, 90, 1100, 40, env((0, 0), (0.3, 0.5), (1.05, 1), (1.15, 0), 1.15)), 0, 0.55), *[(stone(rng.uniform(200, 330), 0.03, 0.2, 0.7), 0.1 + 0.085 * i, 0.16 + 0.03 * i) for i in range(12)], d=d), 1.5), 1.4, 0.2, 0.012, 3200, 900), r=0.12)
    seed(5205); d = 0.28; out('S_ManHit', verb(lay((stone(rng.uniform(520, 600), 0.02, 0.2, 1), 0, 0.9), (nrm(hp(noise(0.05, 'white'), 1800)) * perc(0.05, 0.007), 0, 0.5), (nrm(debris(0.2, 1500, 200, 2200)), 0.01, 0.3), d=d), 0.8, 0.14, 0.008, 4600, 1300), r=0.08)
    seed(5206); d = 0.5; out('S_ManCrush', verb(sat(lay((nrm(thud(84, 0.2, 0.5, 0.06)), 0, 0.9), (nrm(squelch(0.22, 420, 0.8)), 0.01, 0.6), *[(nrm(modal(wood(rng.uniform(240, 700), 4, 0.03), 0.12)), rng.uniform(0, 0.09), rng.uniform(0.3, 0.7)) for _ in range(5)], (stone(210, 0.03, 0.2, 0.6), 0, 0.35), d=d), 1.5), 0.9, 0.14, 0.008, 3800, 1000), r=0.12)
    seed(5207); d = 1.25; e = env((0, 0), (0.12, 1), (0.95, 0.8), (1.1, 0), 1.1); out('S_ManLift', verb(lay((grind(1.1, 70, 620, 20, e), 0, 0.9), (nrm(osc(line([(0, 60), (1.1, 48)], 1.1), shape='tri')) * e, 0, 0.4), *[(nrm(modal([(f, 0.03, 1), (f * 2.7, 0.02, 0.6)], 0.12)), 0.08 + i * 0.105, 0.22) for i, f in enumerate([410, 398, 415, 402, 420, 396, 411, 404, 418])], (stone(130, 0.06, 0.4, 0.8), 1.02, 0.7), d=d), 1.4, 0.2, 0.012, 3200, 900), r=0.2)
    # ---- the hare
    seed(5208); d = 0.8; out('S_HareGo', verb(lay((grind(0.26, 120, 1400, 40, env((0, 0.4), (0.18, 1), (0.26, 0), 0.26)), 0, 0.7), (stone(150, 0.05, 0.4, 1), 0.22, 0.8), (nrm(thud(76, 0.25, 0.6, 0.06)), 0.22, 0.8), (whoosh(0.55, 180, 900, 420, 1.0, 0.35, 'brown'), 0.24, 0.8), d=d), 1.3, 0.2, 0.01, 3600, 1000), r=0.15)
    seed(5209); d = 1.3; out('S_HareLand', verb(sat(lay((nrm(boom(0.9, 86, 30, 0.2)), 0, 1.25), (stone(104, 0.09, 0.6, 1), 0, 0.9), (stone(166, 0.06, 0.4, 1), 0.015, 0.6), (stone(134, 0.05, 0.4, 0.7), 0.13, 0.4), (nrm(lp(noise(0.7, 'brown'), 600)) * perc(0.7, 0.14), 0, 0.6), (nrm(debris(1.0, 1900, 70, 1000)), 0.02, 0.4), d=d), 1.6), 1.8, 0.25, 0.015, 3400, 850), r=0.35)
    # ---- the kings
    seed(5210); d = 2.2; e = env((0, 0), (0.35, 1), (1.5, 0.8), (d, 0), d); out('S_KingMove', verb(sat(lay((grind(d, 40, 420, 13, e), 0, 1.0), (nrm(lp(osc(line([(0, 41), (0.8, 57), (d, 38)], d) * (1 + 0.02 * np.sin(2 * np.pi * 6 * t_(d))), shape='saw'), 260)) * e, 0, 0.7), (nrm(rumble(d, 33)) * e, 0, 0.6), (nrm(debris(1.7, 500, 120, 900)), 0.2, 0.25), (stone(70, 0.14, 0.8, 0.8), 1.62, 0.6), d=d), 1.5), 2.6, 0.3, 0.03, 2600, 700), r=0.5)
    # ---- gold
    def ring(f, tau=0.16, d=0.5): return nrm(modal([(f, tau, 0.7), (f * 1.52, tau * 0.9, 0.8), (f * 2.41, tau * 0.7, 1.0), (f * 3.87, tau * 0.45, 0.5)], d, hp(noise(0.002), 3000) * perc(0.002, 0.0006, 0.0001)))
    seed(5211); d = 0.95; out('S_Coins', verb(lay(*[(ring(rng.uniform(1900, 4200), rng.uniform(0.04, 0.13), 0.35), 0.6 * rng.uniform(0, 1) ** 1.5, rng.uniform(0.18, 0.55)) for _ in range(20)], (nrm(debris(0.6, 900, 200, 3000)), 0, 0.12), d=d), 1.0, 0.18, 0.008, 6500, 2000), r=0.2)
    seed(5212); d = 3.6; e = env((0, 0), (0.6, 0.8), (1.8, 1), (3.1, 0.35), (d, 0), d); sw = 0.62 + 0.38 * np.sin(2 * np.pi * np.cumsum(line([(0, 1.0), (1.4, 3.4), (3.2, 0.8), (d, 0.5)], d)) / SR)
    hum = nrm(modal([(61, 1.6, 1), (98, 1.3, 0.8), (163, 1.0, 0.7), (247, 0.8, 0.5), (391, 0.5, 0.35), (640, 0.3, 0.2)], d, noise(d, 'white') * 0.02 + dust(d, 60, 0.001)))
    out('S_CoinRoll', verb(sat(lay((stone(84, 0.12, 0.8, 1), 0, 0.8), (nrm(rumble(d, 40)) * e * sw, 0, 1.0), (grind(d, 60, 520, 26, e * sw), 0, 0.6), (hum * e, 0, 0.55), (ring(420, 0.7, 1.6), 0.02, 0.3), (nrm(boom(0.7, 90, 36, 0.16)), 3.05, 0.7), (ring(330, 0.6, 0.55), 3.05, 0.3), d=d), 1.4), 2.2, 0.26, 0.02, 3600, 900), r=0.5)
    # ---- doors
    seed(5213); d = 2.4; cr = [(nrm(modal(wood(rng.uniform(90, 340), 5, 0.07), 0.3)), t0, rng.uniform(0.4, 1.0)) for t0 in np.sort(np.r_[rng.uniform(0, 0.06, 5), 0.06 + 1.3 * rng.uniform(0, 1, 16) ** 1.8])]
    out('S_DoorsDown', verb(sat(lay((nrm(boom(1.4, 96, 28, 0.32)), 0, 1.25), (nrm(hp(noise(0.16, 'white'), 700)) * perc(0.16, 0.03), 0, 0.9), (nrm(tv(noise(1.0, 'pink'), 'lp', line([(0, 4200), (0.4, 1100), (1.0, 300)], 1.0, True), 0.8)) * perc(1.0, 0.2), 0, 0.7), *cr, (ring(230, 0.4, 0.9), 0.03, 0.3), (nrm(debris(1.9, 1500, 60, 900)), 0.08, 0.35), d=d), 1.7), 2.4, 0.3, 0.025, 3600, 850), r=0.6)
    seed(5214); d = 0.6; out('S_WoodDrop', verb(lay((nrm(modal(wood(128, 5, 0.06), 0.3)), 0, 1.0), (nrm(thud(88, 0.18, 0.5, 0.05)), 0, 0.7), (nrm(modal(wood(171, 5, 0.05), 0.25)), 0.12, 0.5), (nrm(modal(wood(150, 5, 0.04), 0.2)), 0.2, 0.28), d=d), 1.2, 0.18, 0.01, 3600, 1000), r=0.12)
    seed(5215); d = 3.0; e = env((0, 0), (0.25, 1), (1.7, 0.85), (2.1, 0), 2.1); out('S_TombDoor', verb(sat(lay((stone(78, 0.12, 0.8, 1), 0, 0.7), (grind(2.1, 45, 560, 16, e), 0, 1.0), (nrm(rumble(2.1, 36)) * e, 0, 0.7), (whoosh(1.9, 130, 620, 220, 0.8, 0.4, 'brown'), 0.5, 0.8), (stone(66, 0.16, 0.8, 1), 1.92, 0.9), (nrm(boom(0.8, 84, 34, 0.18)), 1.92, 0.8), d=d), 1.4), 3.0, 0.32, 0.03, 2800, 750), r=0.6)
    seed(5216); d = 1.0; out('S_FireCrackle', verb(lay((nrm(fireroar(d)) * env((0, 0), (0.2, 1), (0.8, 0.8), (d, 0), d), 0, 0.35), *[(nrm(hp(noise(0.02, 'white'), rng.uniform(900, 2600))) * perc(0.02, rng.uniform(0.002, 0.006)), rng.uniform(0, 0.9), rng.uniform(0.1, 0.6)) for _ in range(17)], d=d), 0.9, 0.15, 0.008, 4600, 1300), r=0.2)

    # ---- how much of each is cut off, for the game
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    for n, tgt in dict(S_AmbHold=ref['S_AmbCave'] if 'S_AmbCave' in ref else ref['S_AmbWind'], S_ManGo=S - 5, S_ManStop=S - 2, S_ManAim=S - 6, S_ManHit=S - 12, S_ManCrush=S - 6, S_ManLift=S - 8, S_HareGo=S - 7, S_HareLand=S, S_KingMove=S - 3, S_Coins=S - 13, S_CoinRoll=S, S_DoorsDown=S + 2, S_WoodDrop=S - 8, S_TombDoor=S - 1, S_FireCrackle=S - 14).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbHold: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbHold: [0.5, 9.5], ', 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
