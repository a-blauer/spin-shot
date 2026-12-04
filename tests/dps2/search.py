# DPS search (NOTES 255): every gun, every damage mod at rank 10, specials on. See the plan in NOTES.
import asyncio, json, itertools, sys, time
from run import run_jobs, key
W = json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']
MODS = ['rate', 'reload', 'mag', 'split', 'bounce', 'pierce', 'crit', 'critx', 'dmg', 'size', 'speed', 'range', 'dur', 'fire', 'ice', 'blood', 'shock', 'eldmg']
ELEM = ['fire', 'ice', 'blood', 'shock']
CAP = lambda r: 3 if r == 'Common' else 4 if r == 'Uncommon' else 5
SCEN = sys.argv[1].split(',') if len(sys.argv) > 1 else ['single', 'pack']; F = 600
GUNS = list(range(len(W)))
def J(gi, mods, sc, fr=F, rep=0): return (gi, sorted(mods), sc, fr, None, rep)
def val(R, j): v = R.get(key(j)); return v[0] if isinstance(v, list) and isinstance(v[0], (int, float)) else -1
async def go():
    t = time.time()
    # stage 1: baseline and each mod alone
    jobs = [J(g, [], s) for g in GUNS for s in SCEN] + [J(g, [m], s) for g in GUNS for s in SCEN for m in MODS]
    R = await run_jobs(jobs); print('stage1 done', round(time.time() - t), flush=True)
    best = {(g, s): max([[m] for m in MODS], key=lambda S: val(R, J(g, S, s))) for g in GUNS for s in SCEN}
    # stage 2: greedy
    for step in range(2, 6):
        live = [(g, s) for g in GUNS for s in SCEN if len(best[(g, s)]) < CAP(W[g].get('rarity')) and len(best[(g, s)]) == step - 1]
        jobs = [J(g, best[(g, s)] + [m], s) for (g, s) in live for m in MODS if m not in best[(g, s)]]
        R = await run_jobs(jobs)
        for (g, s) in live:
            cur = val(R, J(g, best[(g, s)], s)); cand = max(([best[(g, s)] + [m] for m in MODS if m not in best[(g, s)]]), key=lambda S: val(R, J(g, S, s)))
            if val(R, J(g, cand, s)) > cur: best[(g, s)] = sorted(cand)
        print(f'stage2 step {step} done', round(time.time() - t), flush=True)
    # stage 3: element pairs swapped in for the two weakest members
    jobs = []; alt = {}
    for (g, s), S in best.items():
        if len(S) < 2: continue
        gains = sorted(S, key=lambda m: val(R, J(g, [m], s)))
        keep = [m for m in S if m not in gains[:2]]
        alt[(g, s)] = [sorted(keep + list(p)) for p in itertools.combinations(ELEM, 2) if not set(p) & set(keep)]
        jobs += [J(g, A, s) for A in alt[(g, s)]]
    R = await run_jobs(jobs)
    for k, L in alt.items():
        for A in L:
            if val(R, J(k[0], A, k[1])) > val(R, J(k[0], best[k], k[1])): best[k] = A
    print('stage3 done', round(time.time() - t), flush=True)
    # stage 4: confirm, 3 repeats, 15 s
    jobs = [J(g, S, s, 900, r) for (g, s), S in best.items() for r in range(3)] + [J(g, [], s, 900, r) for g in GUNS for s in SCEN for r in range(3)]
    R = await run_jobs(jobs)
    out = {}
    for (g, s), S in best.items():
        b = [val(R, J(g, [], s, 900, r)) for r in range(3)]; m = [val(R, J(g, S, s, 900, r)) for r in range(3)]
        out[f'{g}|{s}'] = {'gun': W[g]['name'], 'rarity': W[g].get('rarity'), 'scen': s, 'mods': S, 'base': sorted(b)[1], 'best': sorted(m)[1], 'spread': [min(m), max(m)], 'singles': {mm: val(R, J(g, [mm], s)) for mm in MODS}, 'base600': val(R, J(g, [], s))}
    json.dump(out, open('summary_' + '_'.join(SCEN) + '.json', 'w'), indent=1); print('all done', round(time.time() - t), flush=True)
asyncio.run(go())
