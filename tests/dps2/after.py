import asyncio, json
from run import run_jobs, key
W = json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']; ix = {w['name']: i for i, w in enumerate(W)}
C = [('Widowmaker', ['dmg', 'mag', 'rate', 'eldmg', 'blood'], 'single', 3600), ('Widowmaker', ['dmg', 'mag', 'rate', 'eldmg', 'crit'], 'single', 3600), ('Widowmaker', ['blood'], 'single', 900), ('Widowmaker', ['fire'], 'single', 900), ('Widowmaker', [], 'single', 900),
     ('Railroad Spike', ['blood', 'dmg', 'eldmg', 'fire', 'mag'], 'single', 900), ('Railroad Spike', ['crit', 'dmg', 'eldmg', 'mag', 'split'], 'single', 900), ('Railroad Spike', ['fire'], 'single', 900), ('Railroad Spike', [], 'single', 900),
     ('Whaler', ['crit', 'dmg', 'eldmg', 'reload', 'shock'], 'pack3', 900), ('Whaler', ['shock'], 'pack3', 900), ('Whaler', [], 'pack3', 900),
     ('Homing Pigeon', ['blood', 'dmg', 'eldmg', 'fire', 'reload'], 'single', 900), ('Intervention', ['blood', 'dmg', 'eldmg', 'fire', 'rate'], 'single', 900),
     ('Lawman AR', ['blood'], 'single', 900), ('Lawman AR', ['fire'], 'single', 900), ('Lawman AR', [], 'single', 900), ('Hellfire Hose', ['fire'], 'single', 900), ('Hellfire Hose', [], 'single', 900)]
jobs = [(ix[g], sorted(m), s, f, {'v': 256}, r) for g, m, s, f in C for r in range(2)]   # 'v' keeps these apart from the earlier results (the harness ignores it)
R = asyncio.run(run_jobs(jobs))
for g, m, s, f in C:
    v = sorted(R[key((ix[g], sorted(m), s, f, {'v': 256}, r))][0] for r in range(2)); print(f"{g:15s} {'+'.join(m) or '(none)':32s} {s:6s} {f // 60:2d}s  {sum(v) // 2}")
