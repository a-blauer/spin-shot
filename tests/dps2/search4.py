# (NOTES 266) DPS check after the build-craft expansion: live guns only, the new gun mods, element payoff pairs, keystones.
import asyncio, json, sys, time, os
os.environ.setdefault('DPS_RES', '/home/claude/dmh-test/dps2/results266b.jsonl')
from run import run_jobs, key
W = json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']
LIVE = ['Saloon Six','Copperhead','Sidewinders','Rustler','Quarter Horse','Lawman','Sawbuck','Homesteader','Stampede','Iron Mule','Thresher','Dynamite Dan','Boomtown','Tesla Coil',"Will-o'-Wisp",'Hellfire Hose','Buzzsaw','Thunderhead','Fan of Knives','Intervention','Come-Back Kid','Whaler','Bear Trap','William Tell','Loaded Dice','Gusher','Old Faithful']
GUNS = [i for i, w in enumerate(W) if w['name'] in LIVE]
MODS = ['rate', 'reload', 'mag', 'split', 'bounce', 'pierce', 'crit', 'critx', 'dmg', 'size', 'speed', 'range', 'dur', 'fire', 'ice', 'blood', 'shock', 'eldmg', 'kindle', 'brittle', 'hemo', 'overload', 'exploit', 'heavy', 'hair', 'drum', 'light']
PAIRS = [['fire', 'kindle'], ['ice', 'brittle'], ['blood', 'hemo'], ['shock', 'overload'], ['fire', 'exploit'], ['blood', 'exploit']]
KEYS = ['k_glass', 'k_bottom', 'k_through', 'k_sat', 'k_cull', 'k_marks', 'k_focus', 'k_spin']
CAP = lambda r: 3 if r == 'Common' else 4 if r == 'Uncommon' else 5
SCEN = ['single', 'pack3']; F = 600
def J(gi, mods, sc, hy=None): return (gi, sorted(mods), sc, F, hy, 0)
def val(R, j): v = R.get(key(j)); return v[0] if isinstance(v, list) and isinstance(v[0], (int, float)) else -1
async def go():
    t = time.time()
    R = await run_jobs([J(g, [], s) for g in GUNS for s in SCEN] + [J(g, [m], s) for g in GUNS for s in SCEN for m in MODS]); print('stage1', round(time.time() - t), flush=True)
    top = {(g, s): sorted(MODS, key=lambda m: -val(R, J(g, [m], s)))[:10] for g in GUNS for s in SCEN}
    best = {(g, s): [top[(g, s)][0]] for g in GUNS for s in SCEN}
    for step in range(4):
        live = [(g, s) for (g, s) in best if len(best[(g, s)]) < CAP(W[g].get('rarity'))]
        if not live: break
        R = await run_jobs([J(g, best[(g, s)] + [m], s) for (g, s) in live for m in top[(g, s)] if m not in best[(g, s)]])
        for (g, s) in live:
            c = [best[(g, s)] + [m] for m in top[(g, s)] if m not in best[(g, s)]]
            if c: best[(g, s)] = max(c, key=lambda S: val(R, J(g, S, s)))
        print('step', step, round(time.time() - t), flush=True)
    # element payoff pairs: swap the last two mods for a pair
    cand = {}
    for (g, s), S in best.items():
        for P in PAIRS:
            if set(P) & set(S): continue
            cand.setdefault((g, s), []).append(S[:-2] + P)
    R = await run_jobs([J(g, S, s) for (g, s), L in cand.items() for S in L])
    for (g, s), L in cand.items():
        b = max(L + [best[(g, s)]], key=lambda S: val(R, J(g, S, s))); best[(g, s)] = b
    print('pairs', round(time.time() - t), flush=True)
    R = await run_jobs([J(g, best[(g, s)], s, {'key': k}) for (g, s) in best for k in KEYS])
    print('keys', round(time.time() - t), flush=True)
    out = {}
    for (g, s), S in best.items():
        ks = {k: val(R, J(g, S, s, {'key': k})) for k in KEYS}
        out[f'{W[g]["name"]}|{s}'] = {'gun': W[g]['name'], 'scen': s, 'mods': S, 'base': val(R, J(g, [], s)), 'best': val(R, J(g, S, s)), 'keys': ks, 'singles': {m: val(R, J(g, [m], s)) for m in MODS}}
    json.dump(out, open('/home/claude/dmh-test/dps2/summary266b.json', 'w'), indent=1); print('done', round(time.time() - t), flush=True)
asyncio.run(go())
