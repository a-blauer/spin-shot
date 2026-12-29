# (NOTES 557) the elements against each other: every set of one to four of them on a gun, each with the boosters that suit it best, against one target (a boss) and a tough crowd, with the reactions on.
# elem.py TAG [gun,gun..] [sig]   -> elem_TAG.jsonl (kept, so it can be stopped and gone on with), then the table: each set's damage over that of the same gun with a plain build
import asyncio, json, os, sys, itertools, statistics as st
TAG = sys.argv[1] if len(sys.argv) > 1 else 'a'; ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else None; SIG = len(sys.argv) > 3
os.environ['DPS_RES'] = f'/home/claude/dmh-test/dps2/elem_{TAG}.jsonl'; os.environ['HARN'] = 'harness_el.js'
H = open('/home/claude/dmh-test/dps2/harness3.js').read(); a = "  M.gunLevel = () => window.__GL || 30;"; assert a in H
open('/home/claude/dmh-test/dps2/harness_el.js', 'w').write(H.replace(a, "  M.machineOn = () => true; M.upgradeLocked = () => false;\n" + a, 1))
from run import run_jobs, key
W = json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']; idx = {w['name']: i for i, w in enumerate(W)}
G = ONLY or ['Rustler', 'Quarter Horse', 'William Tell', 'Hellfire Hose', 'Old Faithful', 'Gusher', 'Sawbuck', 'Saloon Six']
O = {'lv': 10, 'gl': 30, 'sig': SIG}; E = ['fire', 'ice', 'blood', 'shock']; BO = {'fire': 'kindle', 'ice': 'brittle', 'blood': 'hemo', 'shock': 'overload'}; N = 5
def fills(C):   # what goes in the slots that are left: everything of use to that set, best found by trying
    left = N - len(C); own = [BO[c] for c in C]; pool = own + ['eldmg', 'exploit', 'rate', 'dur']; L = []
    if left <= 0: return [()]
    if left == 1: return [(p,) for p in ('eldmg', 'exploit')] + [(own[0],)]
    if left == 2: return [('eldmg', 'exploit'), ('eldmg', 'rate'), tuple(own[:2]) if len(own) > 1 else ('eldmg', own[0])]
    if left == 3: return [tuple(own[:2]) + ('eldmg',), ('eldmg', 'exploit', 'rate'), ('eldmg', 'exploit', own[0])]
    return [(own[0], 'eldmg', 'exploit', 'rate'), (own[0], 'eldmg', 'dur', 'rate')]
SETS = {}
for n in range(1, 5):
    for C in itertools.combinations(E, n): SETS['+'.join(C)] = [tuple(C) + f for f in fills(C)]
PLAIN = {'plain crit': [('rate', 'crit', 'critx', 'reload', 'mag')], 'plain pack': [('rate', 'split', 'pierce', 'crit', 'critx')], 'nothing': [()]}
SC = ('single', 'pack3'); J = lambda g, b, s: (idx[g], sorted(b), s, 720, O)
if __name__ == '__main__':
    jobs = [J(g, b, s) for g in G for L in list(SETS.values()) + list(PLAIN.values()) for b in L for s in SC]
    R = asyncio.run(run_jobs(jobs)); v = lambda g, b, s: (R.get(key(J(g, b, s))) or [0])[0]
    base = {(g, s): max(v(g, b, s) for L in PLAIN.values() for b in L) or 1 for g in G for s in SC}
    print(f"{'set':24}" + ''.join(f"{s:>28}" for s in SC) + '   per gun (single / pack), best filling')
    rows = []
    for k, L in {**SETS, **PLAIN}.items():
        q = {s: [max(v(g, b, s) for b in L) / base[g, s] for g in G] for s in SC}; rows.append((k, q))
    for k, q in rows: print(f"{k:24}" + ''.join(f"{st.mean(q[s]):>14.2f} (max {max(q[s]):.2f})" + ' ' * 3 for s in SC) + '  ' + '  '.join(f"{g[:9]} {q['single'][i]:.2f}/{q['pack3'][i]:.2f}" for i, g in enumerate(G)))
