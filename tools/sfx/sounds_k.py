"""(NOTES 490) Chapter 4, Copperdeep Mine: the bed of it (drips, picks a long way off, the pump); powder: the handle, the spark, kegs on a chute, the
   blast in a hall of rock, rock coming down; the cages: a bell, the winding engine, a gate, a rope that goes, the bottom of the shaft; and the worm:
   the floor humming, earth being shouldered aside, its voice, and its going back in. python3 sounds_k.py, then pack.py."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop
from sounds_h import chuff, bloop
from sounds_i import links, fireroar, sizzle, env
from core import kwin
import core

if __name__ == '__main__':
    # ---- the bed: a draught in a tunnel, water, somebody's pick three galleries away, a beam that settles, and the pump: a sigh and a thud, four times
    L = 8.0; seed(4900)
    def air(d):
        ch = []
        for c in range(2):
            w = lp(rng.standard_normal(n_(d)), 0.35, 2); w = w / (np.abs(w).max() + 1e-9)
            ch.append(nrm(lp(noise(d, 'brown'), 260)) * (0.2 + 0.07 * w) + nrm(bp(noise(d, 'pink'), 180, 620)) * (0.1 + 0.05 * w) + nrm(bp(noise(d, 'pink'), 1800, 5200)) * 0.012)
        return np.stack(ch, 1)
    P = [(pan(bloop(rng.uniform(560, 1300), 0.08, 1.8, 0.03), rng.uniform(-0.8, 0.8)), rng.uniform(0, L - 0.3), rng.uniform(0.05, 0.13)) for _ in range(13)]
    for t0 in (0.55, 1.12, 1.71, 4.6, 5.18, 5.74, 6.3): P.append((pan(nrm(lp(modal(plate(rng.uniform(1650, 1800), 6, 0.09, 1.0, 0.8), 0.3), 3000)), -0.6 if t0 < 3 else 0.55), t0, 0.05))
    for i in range(4): P += [(pan(nrm(lp(chuff(0.8, 420), 900)), 0.3), i * 2.0 + 0.3, 0.09), (pan(nrm(thud(58, 0.4, 0.6, 0.12)), 0.3), i * 2.0 + 1.25, 0.15)]
    P += [(pan(nrm(modal([(rng.uniform(150, 210), 0.12, 1.0), (rng.uniform(330, 420), 0.07, 0.5)], 0.4)) * env((0, 0), (0.1, 1), (0.4, 0), 0.4), 0.4), t0, 0.07) for t0 in (2.7, 3.02, 7.1)]
    write_loop('S_AmbMine', loopbed(L, air) + wrap(verb(lay(*P, d=L + 0.6), 2.6, 0.55, 0.04, 3600, 1100, stereo=True), L))

    # ---- powder
    seed(4901); d = 0.55; out('S_Handle', verb(lay((nrm(scrape(0.14, 700, 3000, 60)), 0, 0.5), (nrm(modal(plate(410, 8, 0.09, 1.0, 0.8), 0.4)), 0.12, 0.9), (nrm(modal(wood(165, 5, 0.06), 0.25)), 0.125, 0.9), (click(3200, 0.03, 0.003), 0.12, 0.5), d=d), 1.0, 0.2), r=0.2)
    seed(4902); d = 0.62; w = np.abs(lp(rng.standard_normal(n_(d)), 60, 2)); w = w / (w.max() + 1e-9); out('S_Spark', verb((nrm(hp(noise(d, 'white'), 3200)) * (0.35 + 0.65 * w) + nrm(hp(dust(d, 900, 0.0006), 2600)) * 0.7 + nrm(bp(noise(d, 'pink'), 700, 2000)) * 0.2) * env((0, 0), (0.05, 1), (d - 0.16, 0.9), (d, 0), d), 0.7, 0.16), r=0.12)
    seed(4903); d = 1.5; r = line([(0, 5.5), (d, 13)], d); am = 0.45 + 0.55 * np.abs(np.sin(np.pi * np.cumsum(r) / SR)); kn = [(nrm(modal(wood(rng.uniform(120, 190), 5, 0.05), 0.16)), t0, rng.uniform(0.3, 0.7)) for t0 in np.cumsum(np.linspace(0.17, 0.075, 12))]
    out('S_KegRoll', verb((nrm(bp(noise(d, 'brown'), 90, 700)) * 0.9 * am + nrm(rumble(d, 58)) * 0.3) * env((0, 0), (0.1, 0.8), (d - 0.2, 1), (d, 0), d) + lay(*kn, d=d) * 0.6, 1.0, 0.2), r=0.2)
    seed(4904); d = 0.42; out('S_Knock', verb(lay((nrm(modal(wood(128, 5, 0.07), 0.3)), 0, 1.0), (nrm(thud(92, 0.16, 0.5, 0.05)), 0, 0.7), (nrm(modal(plate(720, 6, 0.04, 1.0, 0.7), 0.15)), 0.004, 0.2), (nrm(modal(wood(150, 5, 0.05), 0.2)), 0.12, 0.4), d=d), 0.9, 0.2), r=0.15)
    seed(4905); d = 3.0; rocks = [(nrm(thud(rng.uniform(60, 150), 0.25, 0.5, rng.uniform(0.04, 0.08))), 0.28 + 1.9 * rng.uniform(0, 1) ** 1.4, rng.uniform(0.2, 0.6)) for _ in range(26)]
    out('S_PowderBoom', verb(sat(lay((nrm(hp(noise(0.12, 'white'), 900)) * perc(0.12, 0.018), 0, 1.0), (nrm(boom(1.7, 88, 26, 0.42)), 0, 1.25), (nrm(boom(0.5, 170, 60, 0.1)), 0, 0.8), (nrm(lp(noise(1.5, 'brown'), 900)) * perc(1.5, 0.32), 0.005, 0.95), (nrm(tv(noise(1.3, 'pink'), 'lp', line([(0, 5200), (0.4, 1300), (1.3, 300)], 1.3, True), 0.8)) * perc(1.3, 0.28), 0, 0.7), *rocks, (nrm(debris(2.2, 1700, 60, 900)), 0.2, 0.4), d=d), 1.7), 2.6, 0.32, 0.03, 3400, 800), r=0.7)
    seed(4906); d = 2.4; rk = [(nrm(thud(rng.uniform(55, 160), 0.24, 0.5, rng.uniform(0.03, 0.08))), 1.7 * (i / 34) ** 0.9 * rng.uniform(0.85, 1.1), rng.uniform(0.25, 0.9) * (1 - 0.5 * i / 34)) for i in range(34)]; cl = [(nrm(modal(plate(rng.uniform(500, 1500), 5, 0.03, 1.0, 0.5), 0.1)), rng.uniform(0, 1.8), rng.uniform(0.08, 0.22)) for _ in range(22)]
    out('S_Crumble', verb(lay(*rk, *cl, (nrm(rumble(d, 46)) * env((0, 0), (0.1, 1), (d, 0), d), 0, 0.7), (nrm(lp(noise(d, 'brown'), 700)) * env((0, 0), (0.08, 1), (d, 0), d), 0, 0.5), (nrm(debris(1.9, 2200, 80, 1100)), 0, 0.45), d=d), 1.7, 0.24, 0.015, 3600, 900), r=0.5)

    # ---- the cages
    seed(4907); d = 1.3; out('S_CageBell', verb(lay((nrm(modal([(1046, 0.42, 1.0), (2093, 0.3, 0.55), (2520, 0.22, 0.45), (3140, 0.18, 0.4), (4400, 0.1, 0.25), (523, 0.5, 0.35)], 1.2)), 0, 1.0), (click(4200, 0.02, 0.003), 0, 0.5), d=d), 1.8, 0.28), r=0.4)
    seed(4908); d = 2.2; r = line([(0, 2.5), (0.7, 7), (d, 8.5)], d); am = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(r) / SR); tk = [(nrm(modal(plate(rng.uniform(300, 360), 6, 0.04, 1.0, 0.65), 0.1)), t0, 0.35) for t0 in 0.1 + np.cumsum(np.linspace(0.24, 0.09, 15))]
    out('S_Winder', verb((nrm(rumble(d, 54)) * 0.6 + nrm(bp(noise(d, 'brown'), 110, 900)) * 0.7 * (0.4 + 0.6 * am) + nrm(bp(osc(line([(0, 96), (0.8, 148), (d, 154)], d), shape='saw'), 200, 1300)) * 0.16) * env((0, 0), (0.35, 1), (d - 0.5, 0.9), (d, 0), d) + lay(*tk, *[(chuff(0.3, 620), t0, 0.35) for t0 in (0.15, 0.75, 1.2, 1.6)], d=d) * 0.7, 1.6, 0.24), r=0.45)
    seed(4909); d = 0.9; out('S_CageGate', verb(lay((nrm(scrape(0.12, 900, 3800, 40)), 0, 0.4), (nrm(modal(plate(310, 10, 0.16, 1.0, 0.85), 0.7)), 0.14, 1.0), (nrm(modal(plate(520, 8, 0.1, 1.0, 0.85), 0.4)), 0.155, 0.6), (nrm(thud(84, 0.22, 0.5, 0.06)), 0.14, 0.8), *[(x, t0 + 0.05, a * 0.5) for x, t0, a in links(0.5, 9, 900, 2100)], (nrm(modal(plate(330, 8, 0.07, 1.0, 0.8), 0.3)), 0.31, 0.35), d=d), 1.5, 0.24), r=0.3)
    seed(4910); d = 1.1; out('S_CageSnap', verb(sat(lay((nrm(hp(noise(0.05, 'white'), 1500)) * perc(0.05, 0.006), 0, 1.0), (nrm(modal(plate(690, 9, 0.12, 1.0, 0.95), 0.5)), 0, 0.8), (nrm(osc(line([(0, 420), (0.12, 190), (0.7, 120)], 0.7, True), shape='saw')) * perc(0.7, 0.13), 0.005, 0.5), (nrm(whoosh(0.5, 700, 3200, 1200, 1.2, 0.35, 'white')), 0.03, 0.55), (nrm(thud(100, 0.2, 0.45, 0.05)), 0, 0.7), d=d), 1.6), 1.6, 0.24), r=0.35)
    seed(4911); d = 2.6; cr = [(nrm(modal(plate(rng.uniform(180, 760), 9, rng.uniform(0.08, 0.24), 1.0, 0.8), 0.7)), 0.0 + 0.8 * rng.uniform(0, 1) ** 1.8, rng.uniform(0.3, 0.8)) for _ in range(15)]
    out('S_CageCrash', verb(lp(sat(lay((nrm(boom(1.3, 78, 30, 0.3)), 0, 1.1), *cr, (nrm(hp(noise(0.3, 'white'), 600)) * perc(0.3, 0.06), 0, 0.6), (nrm(debris(1.3, 1500, 70, 800)), 0.08, 0.4), *[(x, t0 + 0.2, a * 0.5) for x, t0, a in links(1.2, 14, 600, 1600)], d=d), 1.4), 3400), 3.0, 0.45, 0.05, 2600, 700), r=0.6)
    seed(4912); d = 2.8; gn = nrm(bp(osc(line([(0, 78), (1.4, 112), (d, 84)], d), shape='saw'), 150, 1400)); w = np.abs(lp(rng.standard_normal(n_(d)), 7, 2)); w = w / (w.max() + 1e-9)
    out('S_DoorUp', verb(lay((nrm(rumble(d, 50)) * env((0, 0), (0.2, 1), (d - 0.4, 0.9), (d, 0), d), 0, 0.7), (gn * w * env((0, 0), (0.2, 1), (d - 0.4, 0.9), (d, 0), d), 0, 0.4), *[(x, t0 * 1.1 + 0.05, a * 0.9) for x, t0, a in links(2.2, 34, 500, 1300)], (nrm(boom(0.5, 92, 40, 0.12)), 2.25, 0.9), (nrm(modal(wood(110, 5, 0.09), 0.4)), 2.25, 0.8), d=d), 1.7, 0.24), r=0.4)

    # ---- the worm
    seed(4913); d = 1.5; w = lp(rng.standard_normal(n_(d)), 5, 2); w = w / (np.abs(w).max() + 1e-9)
    out('S_WormRumble', verb(sat(lay((nrm(rumble(d, 38)) * env((0, 0), (0.9, 1), (d, 0.3), d), 0, 1.0), (nrm(osc(line([(0, 34), (0.95, 62), (d, 48)], d) * (1 + 0.04 * w), shape='saw')) * env((0, 0), (0.95, 0.8), (d, 0), d), 0, 0.35), (nrm(lp(noise(d, 'brown'), 420)) * env((0, 0), (0.9, 1), (d, 0), d), 0, 0.6), (nrm(debris(d, 300, 2200, 900)) * env((0, 0), (0.95, 1), (d, 0), d), 0, 0.35), d=d), 1.4), 1.3, 0.2, 0.02, 2600, 700), r=0.3)
    seed(4914); d = 1.0; out('S_WormDig', verb(lay((nrm(lp(noise(d, 'brown'), 520)) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 2.6 * t_(d)))) * env((0, 0), (0.25, 1), (0.75, 1), (d, 0), d), 0, 0.9), (nrm(rumble(d, 44)) * env((0, 0), (0.25, 1), (0.75, 1), (d, 0), d), 0, 0.6), (nrm(scrape(0.8, 260, 1300, 24)), 0.1, 0.28), (nrm(debris(d, 700, 700, 900)), 0, 0.2), d=d), 0.9, 0.16, 0.01, 2600, 800), r=0.25)
    seed(4915); d = 2.0
    def one(f, t0, path, g, tr): v = voice(d - t0, line([(0, f * 0.55), (0.16, f * 1.25), (0.9, f), (d - t0, f * 0.42)], d - t0), path, tract=tr, breath=0.4, jitter=0.05, rough=0.75, rough_hz=27, sub=0.7, tilt=1500, growl=0.7); return (nrm(v), t0, g)
    v = lay(one(66, 0, [(0, 'o'), (0.2, 'a'), (0.8, 'a'), (1, 'u')], 1.0, 1.7), one(99, 0.03, [(0, 'a'), (0.5, 'e'), (1, 'o')], 0.5, 1.5), one(171, 0.05, [(0, 'e'), (0.4, 'a'), (1, 'o')], 0.25, 1.2), d=d)
    ck = [(nrm(modal(wood(rng.uniform(140, 420), 5, 0.04), 0.14)), t0, rng.uniform(0.15, 0.4)) for t0 in np.sort(rng.uniform(0, 1.3, 26))]
    out('S_WormRoar', verb(sat(lay((v * env((0, 0), (0.06, 1), (1.4, 0.8), (d, 0), d), 0, 1.0), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 700), (0.2, 2600), (d, 500)], d, True), 0.8)) * env((0, 0), (0.08, 1), (d, 0), d), 0, 0.35), (nrm(boom(0.9, 90, 34, 0.2)), 0, 0.8), *ck, (nrm(debris(0.9, 1800, 80, 800)), 0, 0.3), d=d), 2.0), 2.0, 0.28, 0.02, 3600, 900), r=0.5)
    seed(4916); d = 1.6; out('S_WormDive', verb(sat(lay((nrm(boom(1.1, 84, 28, 0.26)), 0, 1.1), (nrm(lp(noise(d, 'brown'), 800)) * env((0, 0), (0.03, 1), (0.6, 0.5), (d, 0), d), 0, 0.9), (nrm(scrape(1.2, 220, 1500, 30)), 0.05, 0.4), (nrm(debris(1.2, 2000, 90, 900)), 0.02, 0.4), *[(nrm(modal(wood(rng.uniform(130, 330), 5, 0.05), 0.16)), t0, 0.3) for t0 in np.linspace(0.08, 1.1, 13)], d=d), 1.4), 1.5, 0.22, 0.02, 3000, 800), r=0.4)

    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    for n, tgt in dict(S_AmbMine=ref['S_AmbCave'] if 'S_AmbCave' in ref else ref['S_AmbWind'], S_Handle=S - 5, S_Spark=S - 11, S_KegRoll=S - 8, S_Knock=S - 7, S_PowderBoom=S + 4, S_Crumble=S, S_CageBell=S - 6, S_Winder=S - 5, S_CageGate=S - 3, S_CageSnap=S - 1, S_CageCrash=S + 1, S_DoorUp=S - 1, S_WormRumble=S - 1, S_WormDig=S - 6, S_WormRoar=ref['S_BossRoar'], S_WormDive=S + 1).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbMine: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbMine: [0.5, 8.5], ', 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
