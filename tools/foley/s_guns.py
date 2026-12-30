"""The guns. Black powder made by gnomes: a hard front and a crowd of small blasts after it, in a barrel of a certain length and make, with a lock, a spring and a stock round it.
   Each gun is its own list of things; nothing is shared but the powder. Takes: the same shot fired again."""
from kit import *
# ---------------------------------------------------------------- what a shot is put together from
def blast(size=1.0, sharp=1.0, fall=0.012, tail=0.05, chest=95, body_=((520, 1.6, 1.0), (1250, 1.8, 0.6)), low=0.8, bite=1.0, hold=1.0):
    """size: the charge. body_: the hollows of this gun, (Hz, how sharp, how much). chest: the room of air it shoves"""
    d = min(1.1, 0.10 + tail * 5.5); p = powder(d, size, sharp, 14000, fall * 0.82, tail, 0.0125 * hold * size ** 0.3); n = len(p); rms = np.sqrt(np.mean(p[:n_(0.015)] ** 2)); o = 0.66 * bite * hp(p, 900, 1)
    for f, q, g in body_: f = f * u(0.985, 1.015); y = sweep(p, f, q * 0.8); o = o + g * y * rms / (np.sqrt(np.mean(y[:n_(0.015)] ** 2)) + 1e-9) * 0.8
    c = boom(p, chest, 1.5); o = o + low * 0.98 * c * rms / (np.sqrt(np.mean(c[:n_(0.03)] ** 2)) + 1e-9); k = n_(0.0034 * size ** 0.4); g = np.zeros(n); g[k:] = lp(o, 2600, 1)[:-k]; return nrm(o - 0.4 * g)      # the floor gives it back a moment later
def add(x, *more):
    """the blast and what else is heard, pressed together as a loud thing is in an ear"""
    x = x[0] if isinstance(x, tuple) else x; y = drive(squash(nrm(x), 0.55), 2.6, 0.08); return drive(nrm(lay(y, *more)), 2.1)
def thing(*parts, k=1.6, sq=0.35):
    """a gun with no powder in it"""
    return drive(squash(nrm(lay(*parts)), sq), k, 0.05)
def metal(kind, f, at=0.0, loud=0.1, k=1.0, ms=0.08):
    b = dict(bar=lambda: bar(f, 'steel', u(0.15, 0.4), k=k), brass=lambda: bar(f, 'brass', u(0.15, 0.4), k=k), copper=lambda: cup(f, 'copper', k, 5), tin=lambda: cup(f, 'tin', k, 6), iron=lambda: lump(f, 'iron', 16, 0.22 * k, 0.25), bell=lambda: cup(f, 'brass', k, 7), cog=lambda: disc(f, 'steel', k, 0.8), spring=lambda: tine(f, 'steel', k=k, n=7, bright=1.25))[kind](); return (nrm(hit(b, ms, None, 0.3)), at, loud)
def tick(f=2600, at=0.05, loud=0.10, m='iron', ms=0.09, k=0.22): return (nrm(hit(lump(f, m, 10, k), ms, None, 0.4, 0.3)), at, loud)
def clack(f=700, at=0.06, loud=0.14, m='oak', ms=0.35): return (nrm(hit(lump(f, m, 16, 0.16 if m == 'iron' else 0.8, 0.3), ms, None, 0.3, 0.2)), at, loud)
def ratchet(n, step, f=2300, at=0.04, loud=0.08, m='iron', grow=1.0): return (rattle(lambda v, i: nrm(hit(lump(f * u(0.94, 1.06), m, 8, 0.16), 0.08, None, 0.3, 0.2)), [(i * step * u(0.93, 1.07), grow ** i) for i in range(n)]), at, loud)
def slide_(d, v=40, at=0.02, loud=0.05, b=None, top_=7000): return (rub(arc(d, v), np.hanning(n_(d)), lump(1900, 'iron', 12, 0.3) if b is None else b, 0.7, None, top_), at, loud)
def gas(d, at=0.01, loud=0.08, c=((900, 1.2), (2600, 1.5))): return (blow(d, np.exp(-t_(d) / (d * 0.28)) * (1 - np.exp(-t_(d) / 0.006)), c, 0.0, 0.3), at, loud)
def thump(f=70, ms=6, loud=0.5, at=0.0, m='skin'): return (nrm(hit(skin(f, m, 0.7, 0.2), ms, None, 0.3)), at, loud)
LEVEL = {'TeslaCoil': -12.5, 'Thunderhead': -11.5, 'WilloWisp': -17.5, 'HellfireHose': -17, 'Buzzsaw': -12.5, 'FanofKnives': -14, 'Carpenter': -15, 'ComeBackKid': -14.5, 'WilliamTell': -12, 'LoadedDice': -15, 'Gusher': -19, 'OldFaithful': -19}      # how loud those are that had no recording before
def gun(name, n=3, dense=0.0, air=0.62): k = re.sub(r'[^A-Za-z]', '', name); return S('G_' + k, n, dense=dense, air=air, r=0.06, br='112k', up=2.0 if name == 'Copperhead' else 1.0, **({'level': LEVEL[k]} if k in LEVEL else {}))
# ---------------------------------------------------------------- pistols
@gun('Saloon Six', 3)
def _(i): return add(blast(1.5, 0.95, 0.017, 0.085, 82, ((380, 1.6, 1), (980, 1.7, .7)), 1.0), metal('bar', 720, 0.006, 0.08, 0.6), clack(520, 0.13, 0.10), ratchet(2, 0.045, 2100, 0.15, 0.09), gas(0.22, 0.012, 0.10))
@gun('Copperhead', 4)
def _(i): return add(blast(0.55, 1.5, 0.0085, 0.028, 150, ((860, 2.2, 1), (2150, 2.4, .8)), 0.55), metal('copper', 1560, 0.002, 0.16, 0.5), tick(3600, 0.030, 0.09, 'copper'))
@gun('Sidewinders', 3)
def _(i): return add(blast(0.7, 1.25, 0.0095, 0.035, 128, ((720, 1.9, 1), (1800, 2, .7))), (blast(0.66, 1.3, 0.009, 0.035, 136, ((790, 1.9, 1), (1990, 2, .7))), 0.036 * u(0.92, 1.08), 0.9), metal('brass', 1330, 0.004, 0.07, 0.4), tick(2700, 0.07, 0.07))
# ---------------------------------------------------------------- SMGs
@gun('Back-Alley', 4)
def _(i): return add(blast(0.68, 1.15, 0.009, 0.03, 126, ((610, 2.0, 1), (1500, 2.2, .75)), 0.7), tick(2300, 0.028, 0.13), clack(880, 0.036, 0.09, 'iron', 0.2))
@gun('Rustler', 4, 0.0, 0.6)
def _(i): return add(0.8 * lp(blast(0.6, 0.9, 0.009, 0.03, 140, ((430, 1.8, 1), (1150, 2, .6)), 0.7, 0.4), 3000, 1), slide_(0.045, 90, 0.004, 0.16, lump(1500, 'leather', 12), 5000), tick(2500, 0.026, 0.17), clack(640, 0.034, 0.10, 'leather', 0.5))
@gun('Chatterbox', 4)
def _(i): return add(blast(0.85, 0.95, 0.010, 0.034, 108, ((470, 1.9, 1), (1230, 2, .7)), 0.85), clack(1050, 0.034, 0.18, 'bone', 0.16), clack(840, 0.052, 0.10, 'bone', 0.18))
# ---------------------------------------------------------------- rifles
@gun('Quarter Horse', 3)
def _(i): return add(blast(1.15, 1.1, 0.014, 0.065, 98, ((470, 1.7, 1), (1180, 1.8, .7)), 0.95), metal('bar', 640, 0.004, 0.09, 0.5), clack(760, 0.095, 0.10), tick(2200, 0.105, 0.10), gas(0.18, 0.012, 0.07))
@gun('Long Rider', 3)
def _(i): return add(blast(1.2, 1.1, 0.0135, 0.06, 94, ((430, 1.6, 1), (1090, 1.9, .75)), 1.0), metal('bar', 540, 0.004, 0.07, 0.5), slide_(0.05, 80, 0.045, 0.07), tick(1900, 0.085, 0.10))
@gun('Lawman', 4)
def _(i): return add(blast(1.0, 1.15, 0.0115, 0.045, 104, ((500, 1.9, 1), (1320, 1.9, .75)), 0.9), metal('bell', 1240, 0.003, 0.055, 0.25), tick(2100, 0.044, 0.12), clack(930, 0.054, 0.08, 'iron', 0.2))
@gun('Triple Crown', 3)
def _(i): return add(blast(0.75, 1.35, 0.009, 0.034, 130, ((690, 2, 1), (1760, 2.2, .8)), 0.65), metal('bell', 1970, 0.002, 0.08, 0.3), tick(3200, 0.036, 0.09))
@gun('Surveyor', 3)
def _(i): return add(blast(1.25, 1.35, 0.0125, 0.07, 90, ((520, 1.5, 1), (1560, 1.8, .9)), 0.9, 1.2), metal('brass', 1510, 0.003, 0.09, 0.8), tick(2400, 0.10, 0.10), slide_(0.06, 50, 0.10, 0.05), gas(0.24, 0.015, 0.07))
@gun('Mammoth', 3)
def _(i): return add(blast(3.0, 0.8, 0.026, 0.15, 58, ((230, 1.4, 1), (640, 1.6, .75), (1500, 1.6, .35)), 1.25), (blast(2.4, 0.8, 0.022, 0.1, 64, ((280, 1.4, 1), (760, 1.6, .7))), 0.013, 0.7), metal('bar', 330, 0.006, 0.08, 0.8), thump(52, 9, 0.4), gas(0.5, 0.02, 0.10, ((420, 1.2), (1300, 1.4))))
# ---------------------------------------------------------------- shotguns
@gun('Sawbuck', 3)
def _(i): return add(blast(2.1, 0.9, 0.021, 0.11, 70, ((300, 1.5, 1), (820, 1.7, .8), (1900, 1.6, .4)), 1.15), (strew('pebble', 0.05, 500, 100, 0.6), 0.004, 0.10), clack(430, 0.012, 0.12), gas(0.35, 0.015, 0.11, ((600, 1.2), (1700, 1.4))))
@gun('Homesteader', 3)
def _(i): return add(blast(1.9, 0.95, 0.019, 0.10, 74, ((340, 1.5, 1), (900, 1.7, .8), (2100, 1.6, .4)), 1.1), metal('bar', 480, 0.005, 0.05, 0.5), (strew('pebble', 0.05, 420, 90, 0.6), 0.004, 0.08), gas(0.3, 0.015, 0.10, ((700, 1.2), (1900, 1.4))))
@gun('Stampede', 4)
def _(i): return add(blast(1.35, 1.05, 0.014, 0.055, 90, ((410, 1.7, 1), (1060, 1.8, .75)), 1.0), (strew('pebble', 0.04, 420, 90, 0.55), 0.003, 0.07), clack(620, 0.06, 0.14, 'oak', 0.4), tick(1800, 0.07, 0.10))
@gun("Dragon's Breath", 3)
def _(i): return add(blast(1.8, 0.8, 0.020, 0.12, 74, ((310, 1.4, 1), (760, 1.6, .7)), 1.1), (blow(0.75, soft([(0, 0), (0.05, 1), (0.2, .6), (0.75, 0)], 0.75), ((260, 1.0), (720, 1.2), (1500, 1.2)), 0.3, 0.15), 0.01, 0.42), (strew('spark', 0.6, 420, 60, 1.0, 0.3), 0.03, 0.16))
@gun('Blunderbuss', 3)
def _(i): return add(blast(2.6, 0.75, 0.027, 0.15, 60, ((210, 1.5, 1), (560, 1.8, .9), (1300, 1.6, .5)), 1.15), (nrm(ring(tube(148, 7, 6, True, 0.8), push(1.2, 0.5), 0.3)), 0.0, 0.45), (strew('nail', 0.10, 260, 60, 0.9), 0.004, 0.12), metal('bell', 520, 0.004, 0.08, 0.4), gas(0.5, 0.02, 0.12, ((380, 1.2), (1100, 1.4))))
@gun('Doorknocker', 3)
def _(i): return add(blast(2.0, 0.95, 0.020, 0.10, 66, ((290, 1.6, 1), (740, 1.7, .8), (1700, 1.6, .35)), 1.2), (nrm(hit(board(84, 'oak', 2.0), 1.6, None, 0.4)), 0.002, 0.45), clack(560, 0.13, 0.09, 'iron', 0.25))
# ---------------------------------------------------------------- LMGs
@gun('Iron Mule', 4)
def _(i): return add(blast(1.15, 1.0, 0.0115, 0.045, 92, ((400, 1.9, 1), (1040, 1.9, .75)), 1.0), metal('iron', 700, 0.012, 0.13, 0.8), clack(560, 0.048, 0.12, 'iron', 0.3))
@gun('Thresher', 4)
def _(i): return add(blast(0.7, 1.2, 0.0075, 0.024, 118, ((560, 2.2, 1), (1420, 2.2, .7)), 0.7), tick(2000, 0.018, 0.12), metal('cog', 1450, 0.008, 0.08, 0.1))
@gun('Thumper', 4)
def _(i): return add(blast(1.7, 0.8, 0.014, 0.055, 72, ((250, 2.0, 1), (640, 2, .7)), 1.15, 0.7), thump(88, 3.5, 0.5), clack(470, 0.075, 0.15, 'iron', 0.4), tick(1500, 0.09, 0.08))
# ---------------------------------------------------------------- snipers
@gun('Intervention', 3)
def _(i): return add(blast(2.7, 1.05, 0.021, 0.15, 62, ((300, 1.4, 1), (900, 1.6, .85), (2200, 1.6, .4)), 1.2, 1.1), metal('bar', 410, 0.004, 0.09, 1.2), thump(56, 8, 0.35), gas(0.55, 0.018, 0.11), (lp(powder(1.1, 4.0, 0.4, 5000, 0.16, 0.36, 0.06), 560, 2), 0.05, 0.12))
# ---------------------------------------------------------------- launchers

@gun('Dynamite Dan', 3, 0.0, 0.6)
def _(i): p = ring(tube(126 * u(.97, 1.03), 7, 7, True, 0.86), push(1.5, 0.7), 0.3); return thing((nrm(drive(nrm(p), 3)), 0, 1.0), (0.5 * lp(blast(1.4, 0.6, 0.010, 0.04, 84, ((330, 1.6, 1), (900, 1.8, .6))), 2600, 1), 0), (swish(0.22, arc(0.22, 30, 0.3), 0.022), 0.012, 0.22), (strew('spark', 0.3, 300, 60, 0.9), 0.02, 0.15), clack(520, 0.0, 0.3, 'oak', 0.4), k=2.4)
@gun('Boomtown', 3, 0.0, 0.6)
def _(i): return add(blast(2.4, 0.6, 0.022, 0.13, 60, ((220, 1.5, 1), (600, 1.8, .8), (1400, 1.8, .4)), 1.1, 0.7), (nrm(ring(tube(92, 6, 6, True, 0.8), push(2.4, 0.5), 0.4)), 0, 0.45), (blow(0.85, soft([(0, 0), (0.07, 1), (0.3, .55), (0.85, 0)], 0.85), ((420, 1.2), (1100, 1.4), (2900, 1.2)), 0.1, 0.25), 0.03, 0.30), (strew('spark', 0.7, 260, 40, 1.0, 0.3), 0.05, 0.12))
@gun('Windfall', 3, 0.0, 0.6)
def _(i): p = ring(tube(184 * u(.97, 1.03), 7, 7, True, 0.88), push(1.1, 0.6), 0.3); return thing((nrm(drive(nrm(p), 3)), 0, 1.0), (0.5 * lp(blast(1.1, 0.8, 0.009, 0.034, 100, ((420, 1.7, 1), (1100, 2, .6))), 3200, 1), 0), clack(610, 0.09, 0.18, 'oak', 0.4), (strew('leaf', 0.18, 300, 60, 1.1), 0.01, 0.16), k=2.2)
@gun('Carpenter', 4, 0.0, 0.7)
def _(i): return thing((blow(0.045, np.exp(-t_(0.045) / 0.009), ((1500, 1.6), (4200, 1.6)), 0, 0.5), 0, 0.6), (nrm(hit(board(230 * u(.95, 1.05), 'pine', 1.4), 0.35, None, 0.4, 0.3)), 0.002, 1.0), metal('bar', 2350, 0.002, 0.30, 0.12, 0.05), (nrm(hit(tube(410, 5, 4, True), 0.5)), 0.0, 0.5), tick(3000, 0.034, 0.12), k=2.6)
@gun('House Edge', 4, 0.0, 0.7)
def _(i): return thing((crowd(grains('scale', 10, 0.9), np.sort(R.exponential(0.006, 9)), R.uniform(.4, 1, 9), 0.09), 0, 0.9), (blast(0.5, 1.2, 0.007, 0.02, 150, ((1000, 2.2, 1), (2500, 2, .7)), 0.6), 0, 0.7), clack(1300, 0.03, 0.2, 'bone', 0.12))
@gun('Come-Back Kid', 3, 0.0, 0.6)
def _(i): d = 0.42; s = swish(d, arc(d, 30, 0.35, 1.6), 0.016, (0.4, 1), 7, 2.4, 0.3); t = t_(d); w = 0.35 + 0.65 * np.abs(np.sin(np.pi * np.cumsum(env([(0, 21), (d, 27)], d)) / SR + u(0, 3))) ** 1.6; return thing((s * w, 0, 1.0), (nrm(hit(bar(520 * u(.96, 1.04), 'oak', 0.3), 0.5)), 0.0, 0.30), (tear(0.05, 700), 0.0, 0.10))
@gun('William Tell', 3, 0.0, 0.6)
def _(i): f = 92 * u(.98, 1.02); s = gut(soft([(0, f * 1.22), (0.03, f * 1.05), (0.12, f)], 0.45), 0.45, 0.31, 0.12, 0.26, 0.1, 0.35); return thing((nrm(hp(s, 90)), 0.0, 0.9), (nrm(hit(board(170, 'oak', 2.2), 0.8, None, 0.4)), 0.001, 0.9), clack(980, 0.0, 0.35, 'horn', 0.2), (swish(0.2, arc(0.2, 62, 0.2, 1.4), 0.011, (0.8, 1), 5, 3, 0.15), 0.004, 0.45), (nrm(hit(tine(196, 'steel', k=0.12, bright=1.3), 0.15)), 0.004, 0.16), k=2.0)
@gun('Loaded Dice', 3, 0.0, 0.6)
def _(i): t = np.sort(R.uniform(0, 0.10, 7)); return thing((crowd(grains('bone', 9, 0.75), t, R.uniform(.4, 1, 7), 0.2), 0, 1.0), (nrm(hit(cup(330, 'leather', 1, 5), 1.2)), 0.10, 0.5), (swish(0.24, arc(0.24, 27, 0.5), 0.02), 0.06, 0.6))
@gun('Tesla Coil', 4, 0.0, 0.7)
def _(i):
    n = 34; dt = 1 / env([(0, 230), (1, 120)], 1)[::max(1, SR // n)][:n] * (1 + 0.22 * R.standard_normal(n)); t = np.cumsum(np.maximum(dt, 0.0015)); t = t[t < 0.24]; A = np.exp(-t / 0.10) * R.uniform(.35, 1, len(t)); arcs = np.zeros(n_(0.30))
    for q, a in zip(np.concatenate([[0], t]), np.concatenate([[1.6], A])): z = powder(0.012, 0.35, 1.6, 26000, 0.0016, 0.003, 0.0012); j = int(q * SR); m = min(len(z), len(arcs) - j); arcs[j:j + m] += a * z[:m]
    return thing((nrm(arcs), 0, 1.0), (nrm(hit(cup(1480 * u(.97, 1.03), 'glass', 0.5, 6), 0.05)), 0.001, 0.30), (nrm(hit(cup(640, 'copper', 0.4, 5), 0.2)), 0.0, 0.22), (thump(78, 5, 1)[0], 0, 0.35), k=2.2)
@gun('Thunderhead', 4, 0.0, 0.65)
def _(i):
    t = np.sort(R.exponential(0.013, 26)); z = np.zeros(n_(0.55))
    for q in t: p = powder(0.03, u(0.5, 1.3), 1.2, 20000, 0.004, 0.008, 0.002); j = int(q * SR); m = min(len(p), len(z) - j); z[j:j + m] += u(.3, 1) * p[:m]
    return thing((nrm(z), 0, 1.0), (blast(1.4, 0.8, 0.018, 0.12, 74, ((330, 1.5, 1), (900, 1.6, .7))), 0.012, 0.75), (lp(powder(0.5, 3.0, 0.5, 5000, 0.08, 0.16, 0.05), 620, 2), 0.03, 0.35), k=2.4)
@gun("Will-o'-Wisp", 5, 0.0, 0.7)
def _(i): f = (318, 352, 286, 334, 302)[i % 5] * u(.99, 1.01); d = 0.26; return thing((bottle(f, soft([(0, 0), (0.018, 1), (0.09, .45), (d, 0)], d), 9, 2.2), 0, 1.0), (blow(0.16, soft([(0, 0), (0.012, 1), (0.16, 0)], 0.16), ((620, 1.4), (1700, 1.6)), 0.1, 0.3), 0, 0.55), (nrm(hit(cup(2350 * u(.96, 1.04), 'glass', 0.25, 5), 0.05)), 0.0, 0.16))
@gun('Hellfire Hose', 5, 0.0, 0.5)
def _(i): d = 0.42; e = soft([(0, 0), (0.09, 1), (0.22, .8), (d, 0)], d); fl = 0.6 + 0.4 * np.abs(nrm(lp(R.standard_normal(n_(d)), 26, 1))); return thing((blow(d, e * fl, ((210, 1.0), (640, 1.1), (1700, 1.2)), 0.15, 0.2), 0, 1.0), (strew('spark', d, 330, 330, 1.0), 0.0, 0.16), sq=0)
@gun('Gusher', 5, 0.0, 0.6)
def _(i): d = 0.36; e = soft([(0, 0), (0.06, 1), (0.2, .85), (d, 0)], d); return thing((bubbles(d - 0.05, 330, (1.2, 8), 200, 0.03)[:n_(d)] * e, 0, 1.0), (blow(d, e, ((880, 1.4), (2300, 1.5)), 0.1, 0.2), 0, 0.40), (nrm(tear(d, 500, size=1.6, press=[0, 1, .8, 0])), 0, 0.22), sq=0)
@gun('Old Faithful', 5, 0.0, 0.6)
def _(i): d = 0.36; e = soft([(0, 0), (0.05, 1), (0.2, .85), (d, 0)], d); v = 0.72 + 0.28 * np.sin(2 * np.pi * np.cumsum(env([(0, 34), (d, 41)], d)) / SR); return thing((blow(d, e * v, ((1250, 2.2), (2900, 2.4), (4700, 1.6)), 0, 0.25), 0, 1.0), (nrm(hit(cup(900, 'copper', 0.4, 6), 0.3)), 0.0, 0.10), (bubbles(d - 0.05, 120, (3, 9), 60, 0.03)[:n_(d)] * e, 0, 0.35), sq=0)
@gun('Buzzsaw', 3, 0.0, 0.7)
def _(i):
    d = 0.75; b = disc(620 * u(.98, 1.02), 'steel', 0.45, 1.3, 0.006); b[2] *= (b[0] / 620) ** 0.9; r = nrm(hit(b, 0.10, d, 0.3)); t = t_(len(r) / SR); r = r * (0.62 + 0.38 * np.sin(2 * np.pi * np.cumsum(env([(0, 27), (d, 40)], len(r) / SR)) / SR)); return thing((r, 0.012, 0.8), (nrm(hit(tine(150, 'steel', k=0.08, bright=1.25), 0.25)), 0.0, 0.4), clack(430, 0.0, 0.8, 'iron', 0.5), (swish(0.4, arc(0.4, 60, 0.25, 1.3), 0.008, (0.7, 1), 5, 3, 0.2), 0.01, 0.4), k=2.0)
@gun('Fan of Knives', 3, 0.0, 0.7)
def _(i): return thing(*[(nrm(hit(bar(1900 * u(.85, 1.2), 'steel', u(.1, .3), k=u(.2, .5), n=6), 0.05)), 0.012 * k * u(.8, 1.2), 0.34 * u(.6, 1)) for k in range(5)], *[(swish(0.19, arc(0.19, u(44, 58), u(.3, .5), 1.7), 0.006, (0.6, 1), 5, 2.8, 0.35), 0.014 * k, 0.55) for k in range(5)], slide_(0.07, 90, 0.0, 0.30, lump(900, 'leather', 12), 6000), k=1.8)
