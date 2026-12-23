# (NOTES 431) every gun that can be owned, over ten builds, against one target and against a crowd. balance.py [tag] [gun,gun..]
import asyncio, json, os, sys, statistics as st
TAG = sys.argv[1] if len(sys.argv) > 1 else 'a'; ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
os.environ['DPS_RES'] = f'/home/claude/dmh-test/dps2/balance_{TAG}.jsonl'; os.environ['HARN'] = 'harness3.js'
from run import run_jobs, key
import re
W = json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']; idx = {w['name']: i for i, w in enumerate(W)}
out = set(re.findall(r"'([^']+)'|\"([^\"]+)\"", re.search(r'GUNS_OUT = new Set\(\[(.*?)\]\)', open('/home/claude/dmh-web/src/data.js').read()).group(1)).__iter__() and [a or b for a, b in re.findall(r"'([^']+)'|\"([^\"]+)\"", re.search(r'GUNS_OUT = new Set\(\[(.*?)\]\)', open('/home/claude/dmh-web/src/data.js').read()).group(1))])
LIVE = [w['name'] for w in W if w['name'] not in out and not w.get('cash')]
L = {'lv': 10, 'gl': 30, 'sig': True}
B = {'bare': ([], {'lv': 1, 'gl': 1, 'sig': False}), 'mid': (['rate', 'crit', 'reload'], {'lv': 5, 'gl': 15, 'sig': False}), 'special': ([], L), 'handling': (['rate', 'reload', 'mag', 'crit', 'critx'], L), 'crowd': (['split', 'pierce', 'bounce', 'rate', 'size'], L), 'fire': (['fire', 'kindle', 'eldmg', 'exploit', 'rate'], L),
     'storm': (['shock', 'overload', 'eldmg', 'ice', 'brittle'], L), 'blood': (['blood', 'hemo', 'exploit', 'eldmg', 'rate'], L), 'heavy': (['heavy', 'critx', 'crit', 'light', 'split'], L), 'drum': (['drum', 'mag', 'rate', 'crit', 'exploit'], L), 'blast': (['range', 'size', 'reload', 'split', 'heavy'], L)}
SC = ('single', 'pack2')
J = lambda g, b, s: (idx[g], sorted(B[b][0]), s, 720, B[b][1])
G = [g for g in LIVE if not ONLY or g in ONLY]
if __name__ == '__main__':
    R = asyncio.run(run_jobs([J(g, b, s) for g in G for b in B for s in SC]))
    json.dump({g: {b: {s: R[key(J(g, b, s))] for s in SC} for b in B} for g in G}, open(f'balance_{TAG}.json', 'w'))
    print('done', len(G))
