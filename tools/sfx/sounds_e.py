"""(NOTES 470) The Graft Sisters: what each of them sounds like, the briar and the bones coming up through the floor, the cord going round,
   a flower's head landing. Run on its own (python3 sounds_e.py): it writes the files and puts their trims into src/audio_trim.js."""
import json, re, os, subprocess
from parts import *
from core import kwin
import core

def knocks(d, n, lo, hi, tau=0.02, sd=0, tail=1.6):
    """n dry things struck, most of them at the start"""
    P = []
    for i in range(n):
        t = d * 0.86 * rng.uniform(0, 1) ** tail; f = np.exp(rng.uniform(np.log(lo), np.log(hi)))
        P.append((nrm(modal(wood(f, 5, tau * rng.uniform(0.6, 1.5)), 0.16)) * rng.uniform(0.35, 1.0), t, 1.0))
    return lay(*P, d=d)

if __name__ == '__main__':
    # Bloom: a girl's voice, two of her a little apart, up and then down past where it should stop
    seed(4700); d = 1.5
    def girl(k, bad):
        f = line([(0, 392 * k), (0.1, 560 * k), (0.42 * d, 640 * k), (0.72 * d, 470 * k), (d, 300 * k)], d, True); e = line([(0, 0), (0.06, 1), (0.6 * d, 0.85), (d, 0)], d)
        return voice(d, f, [(0, 'i'), (0.2, 'e'), (0.5, 'a'), (0.85, 'o'), (1, 'u')], 0.94, breath=0.34, jitter=0.02 + 0.05 * bad, rough=0.12 + 0.4 * bad, rough_hz=38, tilt=2600) * e
    air = tv(noise(d, 'pink'), 'bp', line([(0, 900), (0.5, 3400), (d, 700)], d, True), 1.1) * line([(0, 0), (0.3, 1), (d, 0)], d)
    r = lay((girl(1.0, 0), 0, 1.0), (girl(1.189, 0.6), 0.03, 0.5), (girl(0.5, 1), 0.01, 0.5), (nrm(air), 0, 0.3), d=d + 0.1); out('S_Bloom', verb(hp(sat(r, 1.5), 90, 2), 1.7, 0.4, 0.016, 5200, 1500), r=0.3)
    # Wither: hardly a voice at all, dry in the throat, and her bones going
    seed(4710); d = 1.5
    def crone(k):
        f = line([(0, 150 * k), (0.12, 236 * k), (0.5 * d, 205 * k), (0.8 * d, 172 * k), (d, 110 * k)], d, True); e = line([(0, 0), (0.09, 1), (0.66 * d, 0.9), (d, 0)], d)
        return voice(d, f, [(0, 'uh'), (0.2, 'ae'), (0.55, 'a'), (0.85, 'uh'), (1, 'u')], 1.12, breath=0.85, jitter=0.09, rough=0.85, rough_hz=27, sub=0.3, growl=0.35, tilt=1700) * e
    hiss = tv(noise(d, 'white'), 'bp', line([(0, 1500), (0.3, 2600), (d, 1100)], d, True), 0.9) * line([(0, 0), (0.12, 1), (0.7 * d, 0.7), (d, 0)], d)
    r = lay((crone(1.0), 0, 1.0), (crone(1.41), 0.02, 0.4), (nrm(hiss), 0, 0.26), (nrm(knocks(d, 16, 420, 1500, 0.018)), 0.1, 0.34), d=d + 0.1); out('S_Wither', verb(hp(sat(r, 1.9), 70, 2), 1.5, 0.34, 0.014, 3800, 1000), r=0.3)
    # briar: the floor splits, canes tear up out of it, leaves
    seed(4720); d = 0.85
    crk = lay(*[(nrm(modal(wood(f, 6, 0.03), 0.25)) * a, t, 1.0) for f, t, a in ((190, 0.0, 1), (260, 0.03, 0.8), (150, 0.07, 0.9), (330, 0.12, 0.5), (210, 0.19, 0.5))], d=d)
    snap = bp(dust(d, 900, 0.0016) * perc(d, 0.16, 0.004), 900, 6200); lf = tv(noise(d, 'pink'), 'bp', line([(0, 1200), (0.12, 4200), (d, 1500)], d, True), 0.8) * perc(d, 0.2, 0.03)
    r = lay((crk, 0, 0.9), (nrm(snap), 0, 0.7), (nrm(lf), 0.01, 0.5), (nrm(boom(0.4, 130, 58, 0.09)), 0, 0.9), (nrm(squelch(0.3, 420, 1.2)), 0.02, 0.35), d=d); out('S_Briar', verb(sat(nrm(r), 1.8), 0.7, 0.16, 0.006, 4200, 1100), r=0.1)
    # bones: a rack of them stood up all at once
    seed(4730); d = 0.95; r = lay((nrm(knocks(d, 30, 330, 1700, 0.022, tail=2.2)), 0, 1.0), (nrm(boom(0.4, 120, 52, 0.08)), 0, 0.8), (nrm(debris(d, 1500, 100, 1300)), 0.02, 0.35), d=d); out('S_Bones', verb(sat(nrm(r), 1.6), 0.8, 0.2, 0.008, 4600, 1200), r=0.12)
    # the cord, going past: a rope as thick as a tree under strain
    seed(4740); d = 0.9; f = line([(0, 62), (0.4, 88), (d, 58)], d, True); hum = osc(f, shape='saw') * 0.6 + osc(f * 2.01, shape='saw') * 0.3 + osc(f * 3.02, shape='sine') * 0.3; hum = lp(hum * (1 + 0.5 * osc(13.0, d)), 620, 2) * swell(d, 0.45, 1.3)
    r = lay((nrm(hum), 0, 1.0), (nrm(whoosh(d, 160, 900, 200, 1.2, 0.45)), 0, 0.8), (nrm(voice(d, line([(0, 90), (0.5, 120), (d, 80)], d), [(0, 'u'), (1, 'o')], 1.6, breath=0.05, jitter=0.2, rough=0.9, rough_hz=20)) * swell(d, 0.5, 2), 0, 0.25), d=d); out('S_Cord', verb(sat(nrm(r), 1.4), 0.6, 0.15, 0.006, 2600, 800), r=0.14)
    # a flower as big as a cart coming down and bursting open: soft, with a slap in it
    seed(4750); d = 0.7; r = lay((nrm(boom(0.35, 150, 72, 0.07)), 0, 0.9), (nrm(squelch(0.28, 620, 1.2)), 0, 0.5), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 700), (0.05, 3000), (d, 900)], d, True), 0.8) * perc(d, 0.13, 0.004)), 0, 0.8), (nrm(cloth(0.4)), 0.05, 0.35), d=d); out('S_Petal', verb(sat(nrm(r), 1.4), 0.6, 0.18, 0.006, 5000, 1400), r=0.12)

    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, dtype=np.float32).astype(float))
    for n, tgt in dict(S_Bloom=ref['S_BossRoar'] - 1, S_Wither=ref['S_BossRoar'], S_Briar=ref['S_Slam'], S_Bones=ref['S_Slam'], S_Cord=ref['S_Dash'] + 2, S_Petal=ref['S_Slam'] - 2).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, core.MANIFEST[n])
    open(J, 'w').write(js)
