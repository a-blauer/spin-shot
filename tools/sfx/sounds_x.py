"""(NOTES 572) The Leviathan is half as long as it was, and awake: it shakes itself like a wet dog, collar and all, and it yawns.   python3 sounds_x.py, then pack1.py cist"""
import json, os, re, subprocess
from parts import *
from sounds_h import bloop
from sounds_i import env
from sounds_n import ring
from sounds_o import splash
from core import kwin
import core

def flap(sd, wet=1.0):
    """a fold of wet skin thrown against the side of a head"""
    seed(sd); d = 0.085; return lay((nrm(tv(noise(d, 'pink'), 'bp', line([(0, 520 * rng.uniform(0.85, 1.2)), (d, 260)], d, True), 1.1)) * perc(d, 0.020, 0.004), 0, 1.0), (nrm(hp(noise(0.05, 'white'), 2600)) * perc(0.05, 0.010, 0.002), 0.004, 0.26 * wet), (nrm(modal(wood(150 * rng.uniform(0.9, 1.15), 3, 0.022), 0.08)), 0, 0.5), d=0.10)

if __name__ == '__main__':
    # twelve times a second, there and back; its collar goes with it, and the water leaves in sheets
    seed(7201); d = 1.45; T, t, k = [], 0.06, 0
    while t < 0.98: T.append((t, 0.35 + 0.65 * np.sin(np.pi * min(1, t / 0.98)) ** 0.7)); t += 0.080 + 0.014 * (k % 2) + (0.02 if t > 0.75 else 0); k += 1
    L = [(flap(7210 + i), q, a) for i, (q, a) in enumerate(T)]
    L += [(nrm(modal([(f * rng.uniform(0.995, 1.005), 0.10 * g, a) for f, g, a in ((2210, 1.0, 1.0), (3740, 0.6, 0.5), (5480, 0.4, 0.35), (1290, 0.5, 0.3))], 0.22)), q + 0.012, 0.16 * a) for i, (q, a) in enumerate(T) if i % 2 == 0]
    L += [(splash(0.42, 0.5, 700, 6400), q, 0.30 * a) for i, (q, a) in enumerate(T) if i % 3 == 0]
    L += [(bloop(rng.uniform(700, 2200), rng.uniform(0.03, 0.07), 1.6, 0.02), rng.uniform(0.3, 1.35), rng.uniform(0.05, 0.16)) for _ in range(22)]
    core.out('S_LevShake', verb(sat(lay(*L, d=d), 1.3), 1.0, 0.14, 0.008, 5200, 1300))
    # breath in through a wide mouth, up and over, and let go; and it smacks its lips
    seed(7202); d = 1.55; b = env((0, 0), (0.10, 0.5), (0.42, 1), (0.60, 0.35), (1.15, 0.16), (d, 0), d); v = env((0, 0), (0.24, 0), (0.42, 0.7), (0.62, 1), (0.92, 0.55), (1.18, 0), (d, 0), d)
    vo = voice(d, line([(0, 128), (0.35, 150), (0.56, 262), (0.74, 214), (1.18, 92), (d, 86)], d, True), [(0, 'o'), (0.30, 'a'), (0.52, 'ae'), (0.74, 'o'), (1, 'u')], 1.30, 0.34, 0.05, 0.34, 33, 0.35, 1500)
    core.out('S_LevYawn', verb(sat(lay((nrm(tv(noise(d, 'white'), 'bp', line([(0, 700), (0.42, 2500), (0.7, 1500), (d, 600)], d, True), 1.5)) * b, 0, 0.50), (nrm(vo) * v, 0, 1.0), (nrm(squelch(0.12, 760, 1.0)), 1.22, 0.32), (nrm(modal(wood(420, 4, 0.016), 0.08)), 1.30, 0.26), d=d), 1.3), 1.7, 0.22, 0.012, 4600, 1200))
    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read(); S = ref['S_Slam']
    def level(n): raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    for n, tgt in dict(S_LevShake=S - 5, S_LevYawn=S - 6).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?\b' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    open(J, 'w').write(js.replace('{, ', '{')); print()
