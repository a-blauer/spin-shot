# (NOTES 274) Weapon Damage mod gone, gun level gives damage: best builds again without it (endgame: gun level 30,
# mods at rank 10, specials on), then the NOTES 267 stage builds against stages267.json.
import asyncio, json, sys, time, os
os.environ.setdefault('DPS_RES', '/home/claude/dmh-test/dps2/results274.jsonl')
from run import run_jobs, key
W = json.load(open('/home/claude/dmh-web/src/content.json'))['weapons']
GUNS = ['Copperhead', 'Quarter Horse', 'Lawman', 'Sawbuck', 'Iron Mule', 'Intervention', 'Rustler', 'Stampede', 'Tesla Coil', 'Boomtown', 'Homesteader', 'Thresher']
MODS = ['rate', 'reload', 'mag', 'split', 'bounce', 'pierce', 'crit', 'critx', 'size', 'speed', 'range', 'dur', 'fire', 'ice', 'blood', 'shock', 'eldmg', 'kindle', 'brittle', 'hemo', 'overload', 'exploit', 'heavy', 'hair', 'drum', 'light']
CAP = lambda r: 3 if r == 'Common' else 4 if r == 'Uncommon' else 5
SLOT_AT = [1, 1, 8, 16, 24]
STAGE = {1: (1, 1), 4: (6, 3), 7: (10, 5), 10: (15, 6), 13: (20, 8), 16: (24, 9), 19: (30, 10)}   # power: (gun level, mod rank), as in stages.py
TAG = sys.argv[1] if len(sys.argv) > 1 else 'k3'
GLK = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0   # damage per level as a share of the built-in 3%: the harness gets an equivalent level
idx = {w['name']: i for i, w in enumerate(W)}
END = {'lv': 10, 'sig': True, 'gl': 30}
def J(gi, mods, hy): return (gi, sorted(mods), 'single', 600, hy, 0)
def val(R, j): v = R.get(key(j)); return v[0] if isinstance(v, list) and isinstance(v[0], (int, float)) else -1
def eq(gl): return max(1, round(1 + GLK * (gl - 1)))
async def go():
    t = time.time(); best = {}
    BF = f'best274_{TAG}.json'
    if os.path.exists(BF): best = json.load(open(BF))
    else:
        E = dict(END, gl=eq(30))
        R = await run_jobs([J(idx[g], [m], E) for g in GUNS for m in MODS]); print('singles', round(time.time() - t), flush=True)
        top = {g: sorted(MODS, key=lambda m: -val(R, J(idx[g], [m], E)))[:10] for g in GUNS}
        best = {g: [top[g][0]] for g in GUNS}
        for step in range(4):
            live = [g for g in GUNS if len(best[g]) < CAP(W[idx[g]].get('rarity'))]
            if not live: break
            R = await run_jobs([J(idx[g], best[g] + [m], E) for g in live for m in top[g] if m not in best[g]])
            for g in live:
                c = [best[g] + [m] for m in top[g] if m not in best[g]]
                if c: best[g] = max(c, key=lambda S: val(R, J(idx[g], S, E)))
            print('step', step, round(time.time() - t), flush=True)
        json.dump(best, open(BF, 'w'), indent=1)
    plan = {}
    for g in GUNS:
        for p, (gl, rk) in STAGE.items():
            n = min(CAP(W[idx[g]].get('rarity')), sum(1 for a in SLOT_AT if gl >= a))
            plan[(g, p)] = J(idx[g], best[g][:n], {'lv': rk, 'sig': gl >= 30, 'gl': eq(gl)})
    R = await run_jobs(list(plan.values()))
    old = json.load(open('stages267.json'))
    out = {g: {p: val(R, plan[(g, p)]) for p in STAGE} for g in GUNS}
    json.dump({'best': best, 'stages': out}, open(f'stages274_{TAG}.json', 'w'), indent=1)
    print('gun', *[f'p{p:>2}' for p in STAGE])
    rat = {p: [] for p in STAGE}
    for g in GUNS:
        row = []
        for p in STAGE:
            r = out[g][p] / max(1, old[g][str(p)]); rat[p].append(r); row.append(f'{r:4.2f}')
        print(f'{g[:12]:12}', *row, best[g])
    med = lambda L: sorted(L)[len(L) // 2]
    print('median      ', *[f'{med(rat[p]):4.2f}' for p in STAGE])
    print('done', round(time.time() - t), flush=True)
asyncio.run(go())
