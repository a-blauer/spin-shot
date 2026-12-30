"""Make sounds: build.py [names or parts of names …]  (nothing: all of them)   -s MODULE: only one script's   -j 2   -l OUT.png: draw them after.  Writes out/NAME.mp3 and made.json"""
import sys, glob, os, importlib, time, json, re
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); os.chdir(H)
import kit
def mods(only=None):
    for f in sorted(glob.glob(H + '/s_*.py')):
        m = os.path.basename(f)[:-3]
        if only and m not in only: continue
        importlib.import_module(m)
LV = json.load(open(H + '/levels.json'))
def level(n, o): lk = o.get('like'); v = o.get('level'); v = v if v is not None else (LV[lk[0]] + lk[1]) if lk else LV.get(n); return None if v is None else v + o.get('up', 0)
def one(a):
    n, i = a; k, f, o = kit.REG[n]; kit.seed(n, i); t = time.time()
    try: x = f(i); kit.out(n + (f'_{i}' if i else ''), x, want=level(n, o), **{q: v for q, v in o.items() if q in ('r', 'dense', 'air', 'low', 'loops', 'br', 'a', 'keep', 'peak_')})
    except Exception as e: import traceback; return n, i, None, ' | '.join(l.strip()[:150] for l in traceback.format_exc().strip().split('\n')[-1:]) + ' @ ' + ' '.join(re.findall(r'line (\d+)', traceback.format_exc())[-3:])
    return n, i, kit.MADE[n + (f'_{i}' if i else '')], round(time.time() - t, 2)
if __name__ == '__main__':
    A = sys.argv[1:]; only = None; pic = None; J = 2
    if '-s' in A: q = A.index('-s'); only = A[q + 1].split(','); del A[q:q + 2]
    if '-l' in A: q = A.index('-l'); pic = A[q + 1]; del A[q:q + 2]
    if '-j' in A: q = A.index('-j'); J = int(A[q + 1]); del A[q:q + 2]
    mods(only); N = [n for n in kit.REG if not A or any(n == a or (a.endswith('*') and n.startswith(a[:-1])) for a in A)]; todo = [(n, i) for n in N for i in range(kit.REG[n][0])]; t0 = time.time(); bad = 0
    if J > 1 and len(todo) > 3:
        import multiprocessing as mp
        with mp.get_context('fork').Pool(J) as P: res = P.map(one, todo, chunksize=2)
    else: res = [one(a) for a in todo]
    old = json.load(open('made.json')) if os.path.exists('made.json') else {}
    for n, i, m, t in res:
        if m is None: bad += 1; print('!!', n, i, t)
        else: old[n + (f'_{i}' if i else '')] = m
    json.dump(old, open('made.json', 'w'), indent=0); print(len(todo) - bad, 'made', bad, 'bad', round(time.time() - t0, 1), 's', sum(m['kb'] for _, _, m, _ in res if m), 'KB')
    if pic: import look; look.sheet([(n + (f'_{i}' if i else ''), look.load(f'out/{n}' + (f'_{i}' if i else '') + '.mp3')) for n, i, m, t in res if m][:63], pic, 9, None, 2.4, 1.9)
