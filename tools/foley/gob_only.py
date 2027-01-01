"""The sounds of the realms beyond the valley (which have no older version) into the game that keeps the old set: a pack for each script, its places in audio_packs.json, its levels in audio_trim.js.   gob_only.py"""
import json, re, os, sys, importlib; os.chdir(os.path.dirname(os.path.abspath(__file__))); import kit
PK = [('s_p_gob', 'pk_gob'), ('s_p_fling', 'pk_fling'), ('s_p_bowl', 'pk_bowl'), ('s_p_granny', 'pk_granny'), ('s_p_king', 'pk_king'), ('s_p_sea', 'pk_sea'), ('s_p_fleet', 'pk_fleet'), ('s_p_reef', 'pk_reef'), ('s_p_stage', 'pk_stage'), ('s_p_wreck', 'pk_wreck'), ('s_p_hollow', 'pk_hollow'), ('s_p_clock', 'pk_clock'), ('s_p_mirror', 'pk_mirror'), ('s_p_candle', 'pk_candle'), ('s_p_barrow', 'pk_barrow')]
W = os.environ.get('WEB', '/home/claude/dmh-web'); M = json.load(open('made.json')); L = json.load(open('levels.json')); P = json.load(open(W + '/src/audio_packs.json')); js = open(W + '/src/audio_trim.js').read(); T, V, O = {}, {}, {}
ONLY = sys.argv[1:]      # gob_only.py s_p_x: only that one is packed (what has been shipped stays as it is)
for mod, pk in PK:
    importlib.import_module(mod)
    if ONLY and mod not in ONLY: continue
    if pk not in P['files']: P['files'].append(pk)
    i = P['files'].index(pk); P['at'] = {k: v for k, v in P['at'].items() if v[0] != i}; b = b''; c = 0
    for n, (k, f, o) in kit.REG.items():
        if f.__module__ != mod: continue
        lk = o.get('like'); lv = o.get('level'); lv = lv if lv is not None else (L[lk[0]] + lk[1]) if lk else L[n]
        if k > 1: V[n] = k
        if o.get('loops'): O[n] = [0.5, round(M[n]['d'] - .5, 3)]
        for q in range(k): m = f'{n}_{q}' if q else n; d = open(f'out/{m}.mp3', 'rb').read(); P['at'][m] = [i, len(b), len(d)]; b += d; T[m] = round(10 ** ((lv - M[m]['k']) / 20), 2); c += 1
    open(W + f'/public/audio/{pk}.mp3', 'wb').write(b); print(pk, c, 'sounds,', len(b) // 1024, 'KB')
json.dump(P, open(W + '/src/audio_packs.json', 'w'), separators=(',', ':'))
def put(s, head, D):
    i = s.index(head + ' = {') + len(head) + 4; j = s.index('};', i); cur = s[i:j]; cur = re.sub(r'(?:^|, )(?:' + '|'.join(sorted(map(re.escape, D), key=len, reverse=True)) + r'): (?:\[[^\]]*\]|[\d.]+)', '', cur).strip(', ') if D else cur
    return s[:i] + ', '.join([cur] * bool(cur) + [f'{k}: {json.dumps(v)}' for k, v in D.items()]) + s[j:]
js = put(put(put(js, 'TRIM', T), 'VAR', V), 'LOOPS', O); open(W + '/src/audio_trim.js', 'w').write(js)
