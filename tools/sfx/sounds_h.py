"""(NOTES 474) Chapter 3, Barleymow: a brewery with everything in it running. The turner in the malt loft and its bell, barley let go down a chute,
   froth coming up a drain and the bubbles it leaves, two belts, the cap presses, glass, the great door, the engine and its wheel. Run on its own
   (python3 sounds_h.py): it writes the files and puts their trims and loop into src/audio_trim.js."""
import json, re, os, subprocess
from parts import *
from sounds_c import loopbed, wrap, write_loop
from core import kwin
import core

def bloop(f, d=0.16, up=1.9, tau=0.05):
    """a bubble going: a note that slides up as it closes"""
    return osc(line([(0, f), (d, f * up)], d, True), shape='sine') * perc(d, tau, 0.006)

def grain(d, rate, lo=1800, hi=9000):
    """barley running over barley: thousands of small dry ticks"""
    return nrm(bp(dust(d, rate, 0.0006), lo, hi)) * 0.8 + nrm(bp(noise(d, 'pink'), lo * 0.7, hi)) * 0.35

def chuff(d=0.34, f=520):
    return nrm(tv(noise(d, 'white'), 'bp', line([(0, f * 2.4), (0.06, f * 1.5), (d, f * 0.7)], d, True), 0.8)) * line([(0, 0), (0.015, 1), (0.1, 0.55), (d, 0)], d)

if __name__ == '__main__':
    # ---- the bed: a big room with an engine two walls off, straps slapping round, something always on the boil, and bottles touching a long way down a line
    L = 8.0; B = 1.0; seed(4740)
    def air(d):
        ch = []; hum = nrm(osc(49.0, d, 'tri') + 0.5 * osc(98.0, d) + 0.22 * osc(147.0, d)) * 0.16
        for c in range(2): ch.append(nrm(lp(noise(d, 'brown'), 200)) * 0.13 + hum * 0.42 + nrm(bp(noise(d, 'pink'), 220, 820)) * 0.15 + nrm(bp(noise(d, 'pink'), 900, 2600)) * 0.05 + nrm(bp(noise(d, 'pink'), 2600, 8000)) * 0.026)
        return np.stack(ch, 1)
    P = []
    for i in range(8):
        P.append((pan(lp(chuff(0.36, 420), 1800), -0.25), i * B, 0.2)); P.append((pan(lp(chuff(0.3, 360), 1500), -0.25), i * B + 0.5, 0.12)); P.append((pan(nrm(boom(0.3, 104, 60, 0.07)), -0.2), i * B + 0.02, 0.07))
        P.append((pan(nrm(modal(wood(300 if i % 2 else 270, 4, 0.02), 0.1)) * 0.8, 0.35), i * B + 0.27, 0.08))
    for i in range(70): P.append((pan(bloop(rng.uniform(150, 420), rng.uniform(0.09, 0.2), rng.uniform(1.4, 2.1)), rng.uniform(-0.7, 0.4)), rng.uniform(0, L - 0.05), rng.uniform(0.02, 0.07)))
    for i in range(11):
        f = rng.choice([1720, 1930, 2210, 2480]); g = nrm(modal([(f, 0.09, 1.0), (f * 2.41, 0.05, 0.5), (f * 3.9, 0.03, 0.25)], 0.3)); P.append((pan(g, rng.uniform(0.2, 0.8)), rng.uniform(0, L - 0.05), rng.uniform(0.024, 0.06)))
    for t0 in (1.7, 6.1): d = 1.5; P.append((pan(nrm(bp(noise(d, 'white'), 1500, 6000)) * line([(0, 0), (0.2, 1), (0.8, 0.5), (d, 0)], d), 0.6), t0, 0.035))
    write_loop('S_AmbBrew', loopbed(L, air) + wrap(verb(lay(*P, d=L + 0.6), 1.7, 0.45, 0.02, 3800, 1200, stereo=True), L))

    # ---- the turner: iron rollers on a rail, a train of cogs, and the malt going over; about as long as the gap between two of them
    seed(4741); d = 1.35; e = line([(0, 0), (0.18, 1), (d - 0.3, 1), (d, 0)], d); cogs = [(nrm(modal(plate(rng.uniform(520, 640), 6, 0.018, 1.0, 0.7), 0.07)), i * 0.0835 + rng.uniform(-0.006, 0.006), rng.uniform(0.28, 0.5)) for i in range(16)]
    out('S_Turner', verb((nrm(rumble(d, 110)) * 0.75 + nrm(bp(noise(d, 'pink'), 160, 700)) * 0.3 + grain(d, 2600) * 0.34) * e + lay(*cogs, d=d) * 0.55 * e, 0.5, 0.14), r=0.25)
    seed(4742); bell = lambda f: nrm(modal([(f, 0.5, 1.0), (f * 2.0, 0.34, 0.6), (f * 2.98, 0.24, 0.5), (f * 4.16, 0.14, 0.35), (f * 5.43, 0.09, 0.25)], 1.1))
    out('S_TurnBell', verb(lay((bell(1180), 0, 0.9), (bell(1180), 0.17, 0.8), (click(5200, 0.02, 0.002), 0, 0.3), (click(5200, 0.02, 0.002), 0.17, 0.3), d=1.3), 0.8, 0.18), r=0.35)
    seed(4743); d = 0.95; r = [(nrm(modal(plate(1300 - 30 * i, 5, 0.012, 1.0, 0.8), 0.05)), 0.03 + i * 0.052, 0.4) for i in range(12)]
    out('S_ScrewDown', verb(lay(*r, (scrape(0.62, 300, 1600, 44) * 0.4, 0.03, 0.5), (nrm(modal(plate(290, 9, 0.1, 1.0, 0.7), 0.5)), 0.67, 0.8), (nrm(thud(84, 0.22, 0.5, 0.07)), 0.67, 1.0), d=d + 0.3), 0.6, 0.18), r=0.2)
    seed(4744); d = 0.4; out('S_Mince', verb(lay((grain(0.3, 5200, 1400, 7000) * perc(0.3, 0.09, 0.004), 0, 0.8), (nrm(squelch(0.24, 420)), 0.01, 0.9), (nrm(thud(120, 0.14, 0.5, 0.04)), 0, 0.7), (nrm(modal(plate(760, 6, 0.03, 1.0, 0.7), 0.16)), 0.004, 0.3), d=d), 0.3, 0.1), r=0.1)

    # ---- the shutter run up on its chain; the malt that was behind it
    seed(4745); d = 1.75; ch = [(nrm(modal(plate(rng.uniform(1500, 2100), 5, 0.012, 1.0, 0.8), 0.05)), 0.05 + i * 0.043, rng.uniform(0.2, 0.42)) for i in range(34)]; wd = [(nrm(modal(wood(rng.uniform(150, 260), 5, 0.03), 0.12)), 0.08 + i * 0.13 + rng.uniform(-0.02, 0.02), rng.uniform(0.3, 0.6)) for i in range(11)]
    out('S_Shutter', verb(lay(*ch, *wd, (nrm(bp(noise(1.5, 'pink'), 180, 1100)) * line([(0, 0), (0.1, 1), (1.3, 0.7), (1.5, 0)], 1.5), 0.02, 0.4), (nrm(modal(wood(150, 6, 0.06), 0.3)), 1.5, 1.0), (nrm(boom(0.3, 100, 50, 0.07)), 1.5, 0.4), d=d + 0.2), 0.8, 0.22), r=0.25)
    seed(4746); d = 5.2; e = line([(0, 0), (0.25, 1), (2.2, 0.8), (d, 0)], d); out('S_GrainRush', verb((grain(d, 5200, 1500, 8500) * 0.9 + nrm(bp(noise(d, 'pink'), 240, 1100)) * 0.38 + nrm(rumble(d, 120)) * 0.26) * e, 0.7, 0.16), r=0.5)

    # ---- the drain: it gurgles, and it blows; then the bubbles
    seed(4747); d = 1.8; g = [(bloop(rng.uniform(70, 190) * (1 + 0.6 * i / 46), rng.uniform(0.12, 0.26), rng.uniform(1.5, 2.3), 0.08), 0.02 + 1.6 * (i / 46) ** 0.75, 0.3 + 0.5 * i / 46) for i in range(46)]
    out('S_FrothUp', verb(lay(*g, (nrm(rumble(d, 60)) * line([(0, 0), (d, 1)], d), 0, 0.5), (nrm(tv(noise(d, 'pink'), 'bp', line([(0, 300), (d, 1700)], d, True), 0.9)) * line([(0, 0), (d, 1)], d), 0, 0.6), *[(bloop(rng.uniform(420, 1300), rng.uniform(0.05, 0.11), 1.8, 0.03), 0.2 + 1.5 * rng.uniform(0, 1) ** 0.6, rng.uniform(0.15, 0.4)) for i in range(38)], (nrm(hp(dust(d, 900, 0.0006), 2500)) * line([(0, 0), (d, 1)], d), 0, 0.3), d=d), 0.6, 0.2), r=0.06)
    seed(4748); d = 1.5; f = [(bloop(rng.uniform(300, 1200), rng.uniform(0.05, 0.12), 1.8, 0.03), rng.uniform(0.05, 1.1), rng.uniform(0.08, 0.2)) for i in range(60)]
    out('S_FrothBlow', verb(lay((nrm(boom(0.7, 96, 38, 0.2)), 0, 1.0), (nrm(tv(noise(d, 'white'), 'bp', line([(0, 420), (0.12, 2300), (0.7, 1500), (d, 700)], d, True), 0.7)) * line([(0, 0), (0.03, 1), (0.5, 0.6), (d, 0)], d), 0, 0.9), (nrm(hp(dust(d, 2400, 0.0005), 3000)) * line([(0, 0), (0.1, 1), (d, 0)], d), 0, 0.35), *f, d=d), 0.8, 0.2), r=0.3)
    seed(4749); out('S_BubbleIn', verb(lay((bloop(210, 0.2, 2.6, 0.09), 0, 1.0), (bloop(430, 0.16, 2.2, 0.05), 0.03, 0.4), (nrm(squelch(0.12, 900)), 0, 0.2), d=0.26), 0.4, 0.16), r=0.08)
    seed(4750); out('S_BubblePop', verb(lay((nrm(bp(noise(0.05, 'white'), 900, 7000)) * perc(0.05, 0.007), 0, 0.8), (osc(line([(0, 1500), (0.05, 520)], 0.05, True), shape='sine') * perc(0.05, 0.014), 0, 1.0), (nrm(hp(dust(0.18, 260, 0.0008), 2200)) * perc(0.18, 0.06), 0.01, 0.35), d=0.2), 0.3, 0.14), r=0.06)

    # ---- the hall: a belt going by, the presses, a bottle, the door
    seed(4751); d = 1.9; e = line([(0, 0), (0.25, 1), (d - 0.35, 1), (d, 0)], d); sl = [(nrm(modal(wood(rng.uniform(240, 300), 4, 0.018), 0.08)), i * 0.3 + (0.045 if i % 2 else 0), 0.5) for i in range(6)] + [(nrm(modal(plate(rng.uniform(900, 1100), 4, 0.014, 1.0, 0.7), 0.06)), i * 0.15 + 0.07, 0.16) for i in range(12)]
    out('S_Belt', verb((nrm(rumble(d, 140)) * 0.5 + nrm(bp(noise(d, 'pink'), 200, 900)) * 0.3) * e + lay(*sl, d=d) * e * 0.8, 0.4, 0.12), r=0.35)
    seed(4752); d = 0.5; out('S_PressHiss', verb(nrm(tv(noise(d, 'white'), 'bp', line([(0, 5200), (0.12, 3600), (d, 2600)], d, True), 0.7)) * line([(0, 0), (0.02, 1), (0.3, 0.5), (d, 0)], d) + nrm(modal(plate(1500, 5, 0.02, 1.0, 0.7), d)) * 0.3, 0.4, 0.12), r=0.12)
    seed(4753); out('S_PressHit', verb(lay((nrm(boom(0.7, 92, 40, 0.13)), 0, 0.8), (nrm(modal(plate(236, 11, 0.13, 1.0, 0.8), 0.8)), 0, 0.95), (nrm(modal(plate(1240, 8, 0.05, 1.1, 0.9), 0.3)), 0, 0.7), (click(3600, 0.03, 0.003), 0, 0.7), (chuff(0.4, 900) * 0.7, 0.09, 0.4), d=0.95), 0.8, 0.2), r=0.25)
    seed(4754); d = 1.3; gl = [(nrm(modal([(f, 0.05, 1.0), (f * 1.83, 0.035, 0.6), (f * 2.9, 0.02, 0.4)], 0.2)), t0, a) for f, t0, a in [(rng.uniform(1900, 6400), 0.02 + 0.95 * rng.uniform(0, 1) ** 2, rng.uniform(0.1, 0.42)) for _ in range(44)]]
    out('S_GlassSmash', verb(lay((nrm(hp(noise(0.22, 'white'), 1800)) * perc(0.22, 0.05), 0, 0.8), (nrm(modal([(820, 0.09, 1.0), (1510, 0.07, 0.8), (2380, 0.05, 0.7)], 0.3)), 0, 0.7), (nrm(thud(105, 0.2, 0.5, 0.05)), 0, 0.8), *gl, (nrm(bp(noise(0.9, 'pink'), 1400, 6500)) * line([(0, 0), (0.05, 1), (0.9, 0)], 0.9), 0.05, 0.22), d=d), 0.7, 0.18), r=0.3)
    seed(4755); d = 2.6; e = line([(0, 0), (0.25, 1), (2.2, 0.85), (2.45, 0)], d); whl = [(nrm(modal(plate(rng.uniform(420, 520), 6, 0.02, 1.0, 0.6), 0.09)), 0.15 + i * 0.105, rng.uniform(0.2, 0.36)) for i in range(20)]
    out('S_SlideDoor', verb((nrm(rumble(d, 100)) * 0.8 + nrm(tv(noise(d, 'pink'), 'bp', line([(0, 260), (1.2, 520), (d, 300)], d), 1.0)) * 0.4 + nrm(osc(line([(0, 160), (0.6, 210), (1.8, 190), (d, 150)], d) * (1 + 0.01 * np.sin(2 * np.pi * 7 * t_(d))), shape='saw')) * 0.07) * e + lay(*whl, d=d) * 0.6, 0.9, 0.22), r=0.3)

    # ---- the engine, a turn of it; its wheel by itself
    seed(4756); d = 1.3; out('S_Engine', verb(lay((chuff(0.42, 460), 0, 0.8), (nrm(boom(0.3, 104, 50, 0.09)), 0, 0.7), (chuff(0.36, 380), 0.6, 0.55), (nrm(modal(plate(720, 6, 0.04, 1.0, 0.6), 0.2)), 0.02, 0.25), (nrm(modal(plate(560, 6, 0.04, 1.0, 0.6), 0.2)), 0.62, 0.2), (nrm(scrape(1.1, 200, 900, 24)) * 0.5, 0.05, 0.2), d=d), 0.6, 0.18), r=0.25)
    seed(4757); d = 0.85; out('S_WheelRoll', verb((nrm(rumble(d, 70)) + nrm(bp(noise(d, 'pink'), 160, 900)) * 0.9 + nrm(scrape(d, 500, 2600, 40)) * 0.3) * line([(0, 0), (0.1, 1), (d - 0.3, 0.9), (d, 0)], d) + 0.6 * nrm(modal(plate(210, 10, 0.3, 1.0, 0.8), d)) * line([(0, 0), (0.02, 1), (d, 0)], d), 0.8, 0.2), r=0.3)

    here = os.path.dirname(os.path.abspath(__file__)); ref = json.load(open(here + '/reference_levels.json')); J = here + '/../../src/audio_trim.js'; js = open(J).read()
    def level(n):
        raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(core.OUT, n + '.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; return kwin(np.frombuffer(raw, np.float32).astype(float))
    S = ref['S_Slam']
    for n, tgt in dict(S_AmbBrew=ref['S_AmbWind'] + 3, S_Turner=S - 5, S_TurnBell=S - 6, S_ScrewDown=S - 4, S_Mince=S - 5, S_Shutter=S - 1, S_GrainRush=S - 3, S_FrothUp=S - 5, S_FrothBlow=S, S_BubbleIn=S - 8, S_BubblePop=S - 7, S_Belt=S - 11, S_PressHiss=S - 9, S_PressHit=S + 1, S_GlassSmash=S - 1, S_SlideDoor=S, S_Engine=S - 7, S_WheelRoll=S + 1).items():
        v = round(10 ** ((tgt - level(n)) / 20), 2); js = re.sub(r'(, )?' + n + r': [\d.]+(?=[,}])', '', js, count=1); js = js.replace('export const TRIM = {', 'export const TRIM = {%s: %s, ' % (n, v), 1); print(n, v, end='  ')
    if 'S_AmbBrew: [' not in js: js = js.replace('export const LOOPS = {', 'export const LOOPS = {S_AmbBrew: [0.5, 8.5], ', 1)
    js = js.replace('{, ', '{'); open(J, 'w').write(js); print()
