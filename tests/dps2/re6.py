import asyncio, json, os, sys, statistics as st
os.environ['DPS_RES']='/home/claude/dmh-test/dps2/re6.jsonl'; os.environ['HARN']='harness3.js'
if os.path.exists(os.environ['DPS_RES']): os.remove(os.environ['DPS_RES'])
from run import run_jobs, key
W = json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']; idx = {w['name']: i for i, w in enumerate(W)}; B = json.load(open('summary266b.json')); O=json.load(open('review.json')); SC=('single','pack2','far','move')
G=sys.argv[1].split(','); J = lambda g, st_, sc: (idx[g], [] if st_ == 'early' else ['dmg', 'rate', 'crit'] if st_ == 'mid' else sorted(B[f'{g}|single']['mods']), sc, 720, {'lv': 1, 'gl': 1, 'sig': False} if st_ == 'early' else {'lv': 5, 'gl': 15, 'sig': False} if st_ == 'mid' else {'lv': 10, 'gl': 30, 'sig': True})
R=asyncio.run(run_jobs([J(g,s,c) for g in G for s in ('early','mid','late') for c in SC])); med={(s,c):st.median(O[g][s][c][0] for g in O if g!='House Edge') for s in ('early','mid','late') for c in SC}
for g in G: print(f'{g:14s}', '  '.join(f"{s}: "+' '.join(f"{c} {R[key(J(g,s,c))][0]/med[(s,c)]:.2f}({O[g][s][c][0]/med[(s,c)]:.2f})" for c in SC) for s in ('early','mid','late')))
