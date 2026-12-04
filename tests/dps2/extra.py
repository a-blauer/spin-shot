import asyncio, json
from run import run_jobs, key
W = json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']; ix = {w['name']: i for i, w in enumerate(W)}
J = lambda g, m, s, f, hy=None, rep=0: (ix[g], sorted(m), s, f, hy, rep)
jobs = []
# bleed over fight length (single target)
L = [('Widowmaker', ['dmg', 'mag', 'rate', 'eldmg', 'blood']), ('Widowmaker', ['dmg', 'mag', 'rate', 'eldmg', 'crit']), ('Railroad Spike', ['blood', 'dmg', 'eldmg', 'fire', 'mag']), ('Railroad Spike', ['crit', 'dmg', 'eldmg', 'fire', 'mag']), ('Lawman AR', ['dmg', 'rate', 'crit', 'critx']), ('Lawman AR', ['dmg', 'rate', 'crit', 'blood']), ('House Edge', ['crit', 'critx', 'dmg', 'rate', 'split'])]
for g, m in L:
    for f in (600, 1800, 3600): jobs.append(J(g, m, 'single', f))
# everything stacked: best five + a hybrid of two more at rank 10 (+ the Crystal Ring's second copy)
X = [('House Edge', ['crit', 'critx', 'dmg', 'rate', 'split'], {'a': 'dmg', 'b': 'rate', 'lv': 10}), ('House Edge', ['crit', 'critx', 'dmg', 'dmg', 'rate'], {'a': 'split', 'b': 'rate', 'lv': 10}),
     ('Railroad Spike', ['blood', 'dmg', 'eldmg', 'fire', 'mag'], {'a': 'dmg', 'b': 'eldmg', 'lv': 10}), ('Rustler', ['crit', 'critx', 'dmg', 'rate', 'split'], {'a': 'dmg', 'b': 'crit', 'lv': 10})]
for g, m, h in X:
    for r in range(2): jobs.append(J(g, m, 'single', 900, h, r)); jobs.append(J(g, m, 'single', 900, None, r))
R = asyncio.run(run_jobs(jobs))
for j in jobs: print(W[j[0]]['name'], '+'.join(j[1]), j[2], f'{j[3] // 60}s', 'hybrid ' + j[4]['a'] + '+' + j[4]['b'] if j[4] else '', R[key(j)])
