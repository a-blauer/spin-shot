"""(NOTES 551) The Gunslinger's golden revolver and the Mage's Wild Magic. The revolver is a big one, and it is gold: under the shot there is a ring, as if a coin had been struck; it is
   twirled when it comes out and when it goes back; at High Noon its cylinder runs free, a clock ticks once for everyone it picks, and the bell of a tower strikes. Wild Magic starts with the ground
   bursting, sends bolts that chirp, draws breath before the great ones, and ends with everything it has.   python3 sounds_v.py, then pack1.py cast"""
import json, re, os, subprocess
from parts import *
from sounds_c import pluck, chime
from sounds_i import env, anvil
from sounds_n import bone, ring, shing, choir
from sounds_r import leather, creak, gust
from sounds_s import crackle, blaze
from core import kwin
import core

GUNS = os.path.dirname(os.path.abspath(__file__)) + '/../../public/audio/guns/'
def rec(name):
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', GUNS + name + '.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; x = np.frombuffer(raw, np.float32).astype(float); i = int(np.argmax(np.abs(x) > 0.05 * np.abs(x).max())); return nrm(x[max(0, i - 40):])
def gold(f, tau, d, a=1.0):
    """a struck coin, as big as a plate"""
    return nrm(modal([(f, tau, 1.0), (f * 1.0035, tau * 0.9, 0.6), (f * 1.52, tau * 0.7, 0.55), (f * 2.31, tau * 0.5, 0.42), (f * 3.17, tau * 0.33, 0.26), (f * 4.4, tau * 0.2, 0.16)], d, hp(noise(0.004), 900) * perc(0.004, 0.0012, 0.0002))) * a * np.minimum(1, (1 - t_(d) / d) / 0.45)
def twirl(n, step, slow=1.0, f=1.0):
    """a gun going round on a finger: the air each time it comes past, and the finger in the guard"""
    L, t = [], 0.0
    for i in range(n):
        s = step * slow ** i; L += [(whoosh(s * 1.25, 520 * f, 1900 * f, 700 * f, 2.2, 0.45), t, 0.9 - 0.05 * i), (click(2500 * f * (1 + 0.04 * i), 0.03, 0.0035, 5, 0.7), t + s * 0.42, 0.24)]; t += s
    return L, t
def out(n, x, **k): q = TOP.get(re.sub(r'_\d$', '', n)); core.out(n, top_share(hp(x, 48), q) if q else x, **k)
TOP = dict(S_GoldShot=0.55, S_GoldLast=0.5, S_WildUp=0.5, S_WildBig=0.5, S_WildEnd=0.46, S_NoonBell=0.6)

if __name__ == '__main__':
    A = lambda name, v: name + ('_%d' % v if v else '')
    # ---- out of the holster: leather, round the finger, and the hammer comes back
    seed(6601); T, t = twirl(3, 0.062, 1.0); out('S_GoldDraw', verb(lay((leather(0.20, 0.9, swell(0.20, 0.4)), 0, 0.55), *[(x, q + 0.05, g) for x, q, g in T], (gold(1568, 0.10, 0.4), 0.06, 0.13), (click(2300, 0.05, 0.007, 7, 0.8), t + 0.055, 0.85), (click(3300, 0.05, 0.006, 7, 0.8), t + 0.095, 1.0), (nrm(thud(240, 0.06, 0.7, 0.014, 0.8)), t + 0.095, 0.4), d=0.55), 0.35, 0.12, 0.006, 5600, 1800))
    # ---- the shot: the .45 of the Saloon Six, heavier, and gold rings with it
    src = [rec('G_A0'), rec('G_A1')]
    for v in range(3):
        seed(6604 + v); d = 0.72; g = pitch(src[v % 2], [0.93, 0.90, 0.96][v]); g = g[:n_(d)] * perc(len(g[:n_(d)]) / SR, 0.24, 0.0002, 0.05)
        out(A('S_GoldShot', v), sat(lay((nrm(g), 0, 1.0), (nrm(boom(0.34, 142 - 6 * v, 48, 0.075, 0.0015)), 0, 0.85), (nrm(hp(noise(0.03, 'white'), 2600)) * perc(0.03, 0.006), 0, 0.40), (gold([1760, 1865, 1661][v], 0.12, 0.5), 0.002, 0.20), d=d), 3.0))
    # ---- the last of them: all of that, larger, and it rings on
    seed(6608); d = 2.0; g = pitch(src[0], 0.80); g = g[:n_(1.1)]; g = g * perc(len(g) / SR, 0.42, 0.0002, 0.08)
    out('S_GoldLast', verb(sat(lay((nrm(g), 0, 1.0), (nrm(boom(0.9, 118, 36, 0.20, 0.0015)), 0, 1.15), (nrm(hp(noise(0.05, 'white'), 1900)) * perc(0.05, 0.010), 0, 0.5), (gold(1174.7, 0.55, 1.7), 0.003, 0.30), (gold(1760, 0.40, 1.3), 0.02, 0.18), (nrm(tv(noise(0.9, 'pink'), 'lp', line([(0, 2600), (0.9, 260)], 0.9, True), 0.8)) * perc(0.9, 0.22), 0.01, 0.55), d=d), 3.4), 1.1, 0.20, 0.010, 5200, 1500))
    # ---- and back: twice round, slower, and home
    seed(6611); T, t = twirl(5, 0.056, 1.13, 0.9); out('S_GoldAway', verb(lay(*T, (gold(1396.9, 0.10, 0.4), 0.03, 0.10), (leather(0.24, 0.8, swell(0.24, 0.35)), t - 0.03, 0.75), (nrm(thud(150, 0.14, 0.6, 0.03, 0.5)), t + 0.06, 0.8), (click(1900, 0.05, 0.008, 6, 0.7), t + 0.075, 0.5), d=t + 0.45), 0.35, 0.12, 0.006, 5200, 1700))
    # ---- the cylinder let go: it ticks, and runs down
    seed(6614); L, t, s = [], 0.0, 0.0165
    while t < 0.70: L.append((click(3300 * rng.uniform(0.96, 1.04), 0.022, 0.0028, 6, 0.75), t, 0.95 - 0.55 * t)); t += s; s *= 1.052
    out('S_GoldSpin', verb(lay(*L, (nrm(bp(noise(0.75, 'pink'), 900, 3800)) * env((0, 0), (0.03, 1), (0.6, 0.35), (0.75, 0), 0.75), 0, 0.22), (gold(2093, 0.16, 0.6), 0, 0.10), d=0.95), 0.35, 0.10, 0.006, 5600, 1800))
    # ---- noon
    seed(6618); d = 3.0; e = np.minimum(1, (1 - t_(d) / d) / 0.7) ** 1.3; out('S_NoonBell', verb(sat(lay((modal([(g * 174.6, t0 * 2.2, a) for g, t0, a in core.BELL], d, lp(noise(0.010), 3600) * perc(0.010, 0.003, 0.0004)) * e, 0, 1.0), (modal([(g * 349.2, t0 * 1.1, a) for g, t0, a in core.BELL], d, lp(noise(0.006), 5200) * perc(0.006, 0.002, 0.0003)) * e, 0, 0.28), (nrm(thud(110, 0.2, 0.7, 0.04, 0.4)), 0, 0.45), d=d), 1.3), 1.8, 0.28, 0.020, 4200, 1200))
    seed(6621); out('S_NoonTick', lay((click(2700, 0.05, 0.007, 7, 0.75), 0, 1.0), (nrm(modal(wood(980, 4, 0.012), 0.08, noise(0.002))), 0, 0.7), (gold(2637, 0.05, 0.16), 0, 0.22), d=0.17))

    # ---- Wild Magic: up. The ground goes; fire, ice, lightning and blood at once; and a chord that lifts you off it
    seed(6630); d = 2.3
    out('S_WildUp', verb(sat(lay((nrm(boom(1.0, 112, 36, 0.26, 0.002)), 0, 1.25), (nrm(tv(noise(1.2, 'pink'), 'lp', line([(0, 4200), (1.2, 240)], 1.2, True), 0.8)) * perc(1.2, 0.22), 0, 0.8), (gust(1.4, 260, 2300, swell(1.4, 0.35, 1.3), 1.4), 0.04, 0.75), (shing(0.6, 2300, 4700, 0.2), 0.05, 0.28), (nrm(hp(noise(0.07, 'white'), 1500)) * perc(0.07, 0.010), 0.10, 0.55), (nrm(hp(noise(0.05, 'white'), 2200)) * perc(0.05, 0.008), 0.15, 0.38), (squelch(0.24, 460), 0.08, 0.4), (nrm(debris(0.9, 1500, 90, 900)), 0.05, 0.28), (blaze(1.0, env((0, 0), (0.08, 1), (1.0, 0), 1.0), 1.2), 0.03, 0.45),
        (choir(1.9, (220, 277.2, 329.6, 440), 'a', env((0, 0), (0.30, 1), (0.9, 0.7), (1.9, 0), 1.9)), 0.05, 0.62), d=d), 2.6), 1.9, 0.26, 0.012, 5200, 1400))
    # ---- a bolt: it chirps off the hand
    for v in range(3):
        seed(6634 + v); d = 0.36; k = [1.0, 1.12, 0.92][v]; f = line([(0, 520 * k), (0.045, 1480 * k), (0.30, 640 * k), (d, 600 * k)], d)
        out(A('S_WildBolt', v), lay((whoosh(0.18, 700 * k, 2900 * k, 900 * k, 1.5, 0.12), 0, 0.85), (nrm(osc(f) + 0.4 * osc(f * 2.005) + 0.22 * osc(f * 3.01)) * perc(d, 0.060, 0.004), 0, 0.50), (nrm(thud(170 * k, 0.10, 0.5, 0.022, 0.5)), 0, 0.85), (nrm(hp(dust(0.3, 900, 0.0006), 3000)) * perc(0.3, 0.07), 0.02, 0.20), d=d))
    # ---- breath drawn for a great one, and the great one
    seed(6638); d = 0.36; e = env((0, 0.05), (0.27, 1), (0.30, 0.9), (d, 0), d); out('S_WildDraw', lay((nrm(tv(noise(d, 'pink'), 'bp', line([(0, 260), (0.28, 2900), (d, 3000)], d, True), 2.0)) * e, 0, 1.0), (nrm(osc(line([(0, 170), (0.29, 700), (d, 720)], d), shape='tri')) * e, 0, 0.45), (nrm(hp(dust(d, line([(0, 200), (d, 1800)], d), 0.0006), 2600)) * e, 0, 0.25), d=d))
    seed(6640); d = 1.3; f = line([(0, 1150), (0.10, 520), (0.5, 170), (d, 120)], d)
    out('S_WildBig', verb(sat(lay((nrm(boom(0.9, 138, 42, 0.17, 0.0015)), 0, 1.2), (whoosh(0.6, 420, 2300, 380, 1.1, 0.16), 0, 1.0), (nrm(osc(f, shape='tri') + 0.5 * osc(f * 1.503)) * perc(d, 0.13, 0.002), 0, 0.42), (nrm(hp(noise(0.05, 'white'), 1700)) * perc(0.05, 0.009), 0, 0.42), (crackle(0.7, 60, 1200, 5200) * perc(0.7, 0.2), 0.04, 0.3), (gold(880, 0.2, 0.7), 0.01, 0.12), d=d), 1.6), 0.9, 0.18, 0.008, 5200, 1500))
    # ---- everything it has, drawn together: it climbs, it shakes, it stops
    seed(6643); d = 0.80; e = env((0, 0.06), (0.35, 0.5), (0.70, 1), (0.74, 0.9), (d, 0), d); tr = 0.72 + 0.28 * np.sin(2 * np.pi * np.cumsum(line([(0, 9), (d, 34)], d)) / SR)
    out('S_WildGather', lay((nrm(tv(noise(d, 'pink'), 'bp', line([(0, 200), (0.7, 3300), (d, 3400)], d, True), 1.6)) * e * tr, 0, 1.0), (choir(d, (220, 277.2, 330, 440), 'o', e), 0, 0.6), (nrm(osc(line([(0, 110), (0.7, 440), (d, 445)], d), shape='saw')) * e * tr, 0, 0.26), (crackle(d, 90, 1300, 6000) * e, 0, 0.35), (nrm(rumble(d, 52)) * e, 0, 0.5), d=d))
    # ---- and let go
    seed(6646); d = 4.4
    out('S_WildEnd', verb(sat(lay((nrm(boom(2.0, 122, 30, 0.44, 0.002)), 0, 1.5), (nrm(boom(1.0, 84, 34, 0.26, 0.003)), 0.10, 0.7), (nrm(tv(noise(2.2, 'pink'), 'lp', line([(0, 5200), (0.5, 1500), (2.2, 180)], 2.2, True), 0.8)) * perc(2.2, 0.42), 0, 1.0), (nrm(hp(noise(0.10, 'white'), 1300)) * perc(0.10, 0.014), 0, 0.75), (nrm(hp(noise(0.09, 'white'), 1900)) * perc(0.09, 0.012), 0.11, 0.6), (nrm(hp(noise(0.07, 'white'), 2300)) * perc(0.07, 0.010), 0.17, 0.42),
        (shing(1.0, 2100, 5200, 0.34), 0.05, 0.34), *[(gold(rng.uniform(1900, 4200), 0.10, 0.4), 0.16 + 0.9 * q, 0.09 * (1 - 0.7 * q)) for q in np.sort(rng.uniform(0, 1, 16) ** 1.5)], (squelch(0.4, 380), 0.07, 0.5), (nrm(debris(1.9, 1700, 60, 700)), 0.06, 0.42), (blaze(2.0, env((0, 0), (0.06, 1), (2.0, 0), 2.0), 0.9), 0.02, 0.6),
        (choir(2.8, (110, 220, 277.2, 329.6, 440), 'a', env((0, 0), (0.05, 1), (0.9, 0.55), (2.8, 0), 2.8)), 0.02, 0.6), d=d), 3.6), 2.6, 0.28, 0.014, 5200, 1300))

    # ---- how much of each is cut off, for the game; how many takes there are of it
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    LV = dict(S_GoldDraw=S - 9, S_GoldShot=S - 1, S_GoldLast=S - 1, S_GoldAway=S - 10, S_GoldSpin=S - 12, S_NoonBell=S - 5, S_NoonTick=S - 11, S_WildUp=S - 1, S_WildBolt=S - 6, S_WildDraw=S - 9, S_WildBig=S - 1, S_WildGather=S - 5, S_WildEnd=S + 0)
    for n, tgt in LV.items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?\b' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    for n, k in dict(S_GoldShot=3, S_WildBolt=3).items():
        if re.search(r'VAR = \{[^}]*\b' + n + r':', js) is None: js = js.replace('export const VAR = {', 'export const VAR = {%s: %d, ' % (n, k), 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
