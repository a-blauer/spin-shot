# (NOTES 568) every legendary perk: how much more a gun does with it than without. perks.py TAG [gun,gun..]   env HEAD=1: aims at heads; MODS=a,b
import asyncio, json, os, sys, subprocess
TAG = sys.argv[1]; ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
H = os.path.dirname(os.path.abspath(__file__)); os.environ['DPS_RES'] = f'{H}/perks_{TAG}.jsonl'; os.environ['HARN'] = 'harness_pk.js'
from run import run_jobs, key
W = json.loads(subprocess.run(['node', '/tmp/w33/legidx.mjs'], capture_output=True, text=True).stdout)   # [index of 'Legendary X', X, [perk names]]
MODS = (os.environ.get('MODS') or 'rate,reload,mag').split(','); HEAD = int(os.environ.get('HEAD', 0)); SC = ('single', 'far', 'pack3')
def J(i, pk, s, still=0): return (i, sorted(MODS), s, 1080, dict({'lv': 10, 'gl': 30, 'sig': True, 'pk': pk}, **({'head': 1} if HEAD else {}), **({'still': 1} if still else {})))
G = [w for w in W if not ONLY or w[1] in ONLY]
if __name__ == '__main__':
    R = asyncio.run(run_jobs([J(w[0], pk, s) for w in G for pk in (-1, 0, 1, 2) for s in SC]))
    for i, n, P in G:
        b = {s: R[key(J(i, -1, s))][0] or 1 for s in SC}; print(f"{n:16s}", 'base ' + ' '.join(f"{b[s]}" for s in SC))
        for k in range(3): print('   ', f"{P[k]:20s}", ' '.join(f"{R[key(J(i, k, s))][0] / b[s]:5.2f}" if R[key(J(i, k, s))][0] != 'ERR' else str(R[key(J(i, k, s))])[:160] for s in SC))
