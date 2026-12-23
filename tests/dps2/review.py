# (NOTES 398) every live gun at three stages: early (level 1, nothing fitted), mid (level 15, damage + fire rate + crit at rank 5), late (level 30, evolved, its best build at rank 10)
import asyncio, json, os
os.environ.setdefault('DPS_RES', '/home/claude/dmh-test/dps2/review.jsonl'); os.environ['HARN']='harness3.js'
from run import run_jobs, key
W = json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']; idx = {w['name']: i for i, w in enumerate(W)}
B = json.load(open('summary266b.json')); G = sorted({v['gun'] for v in B.values()} | {'House Edge'}); B['House Edge|single'] = B['Loaded Dice|single']
SC = ('single', 'pack2', 'far', 'move')
J = lambda g, st, sc: (idx[g], [] if st == 'early' else ['dmg', 'rate', 'crit'] if st == 'mid' else sorted(B[f'{g}|single']['mods']), sc, 720, {'lv': 1, 'gl': 1, 'sig': False} if st == 'early' else {'lv': 5, 'gl': 15, 'sig': False} if st == 'mid' else {'lv': 10, 'gl': 30, 'sig': True})
jobs = [J(g, st, sc) for g in G for st in ('early', 'mid', 'late') for sc in SC]
R = asyncio.run(run_jobs(jobs)); out = {g: {st: {sc: R[key(J(g, st, sc))] for sc in SC} for st in ('early', 'mid', 'late')} for g in G}
json.dump(out, open('review.json', 'w'), indent=1)
