# (NOTES 267) a typical build at each stage of the game against the live enemy health: time to kill
import asyncio, json, os
os.environ.setdefault('DPS_RES', '/home/claude/dmh-test/dps2/results267.jsonl')
from run import run_jobs, key
W = json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']
BEST = json.load(open('summary266b.json'))
GUNS = ['Copperhead', 'Quarter Horse', 'Lawman', 'Sawbuck', 'Iron Mule', 'Intervention', 'Rustler', 'Stampede', 'Tesla Coil', 'Boomtown', 'Homesteader', 'Thresher']
SLOT_AT = [1, 1, 8, 16, 24]; CAP = lambda r: 3 if r == 'Common' else 4 if r == 'Uncommon' else 5
STAGE = {1: (1, 1), 4: (6, 3), 7: (10, 5), 10: (15, 6), 13: (20, 8), 16: (24, 9), 19: (30, 10)}   # power: (gun level, mod rank)
idx = {w['name']: i for i, w in enumerate(W)}
def J(gi, mods, hy): return (gi, sorted(mods), 'single', 600, hy, 0)
jobs, plan = [], {}
for g in GUNS:
  gi = idx[g]; full = BEST[f'{g}|single']['mods']
  for p, (gl, rk) in STAGE.items():
    n = min(CAP(W[gi].get('rarity')), sum(1 for a in SLOT_AT if gl >= a)); mods = full[:n]; hy = {'lv': rk, 'sig': gl >= 30}
    plan[(g, p)] = J(gi, mods, hy); jobs.append(plan[(g, p)])
  plan[(g, 0)] = J(gi, [], {'lv': 1, 'sig': False}); jobs.append(plan[(g, 0)])
R = asyncio.run(run_jobs(jobs))
out = {g: {p: R[key(plan[(g, p)])][0] for p in [0] + list(STAGE)} for g in GUNS}
json.dump(out, open('stages267.json', 'w'), indent=1); print(json.dumps(out))
