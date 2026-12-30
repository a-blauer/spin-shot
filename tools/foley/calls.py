"""Where the code asks for each sound and how loud (the numbers written there).   calls.py → /tmp/snd/calls.json"""
import re, glob, json, collections, os
W = '/home/claude/dmh-web/src/'; C = collections.defaultdict(list)
def args(s, i):   # the arguments of the call whose bracket opens at i
    d = 0; o = []; a = i + 1; q = None; k = i
    while k < len(s):
        c = s[k]
        if q:
            if c == '\\': k += 1
            elif c == q: q = None
        elif c in '\'"`': q = c
        elif c in '([{': d += 1
        elif c in ')]}':
            d -= 1
            if d == 0: o.append(s[a:k]); return o
        elif c == ',' and d == 1: o.append(s[a:k]); a = k + 1
        k += 1
    return o
num = lambda t: float(t) if re.fullmatch(r'\s*[\d.]+\s*', t or '') else None
for f in sorted(glob.glob(W + '*.js')):
    b = os.path.basename(f)
    if b.startswith('audio') or b == 'score.js': continue
    s = open(f).read()
    for m in re.finditer(r"'(S_\w+)'", s):
        n = m.group(1); i = m.start(); j = s.rfind('(', max(0, i - 160), i); v = None; how = ''
        if j > 0:
            h = re.search(r'([\w.$]+)$', s[max(0, j - 40):j]); how = h.group(1).split('.')[-1] if h else ''; A = args(s, j); at = next((k for k, x in enumerate(A) if "'" + n + "'" in x), None)
            if at is not None:
                rest = A[at + 1:]; nums = [num(x) for x in rest]
                if how == 'loud' and b[:-3] in ('leviathan', 'hivemind', 'mothermold', 'graftsisters', 'keepbreaker', 'beh'): v = nums[2] if len(nums) > 2 else 1.0
                elif how in ('playAt', 'loud', 'sndAt', 'at'): v = next((x for x in nums[1:4] if x is not None), None) if len(rest) > 1 else 1.0
                else: v = nums[0] if nums and nums[0] is not None else (next((x for x in nums if x is not None), None) if rest else 1.0)
                w = re.search(r"'" + n + r"'\s*,\s*([\d.]+)\s*[,\]]", s[i:i + 60]); v = v if v is not None else float(w.group(1)) if w else None
        C[n].append((b[:-3], how, v))
json.dump(C, open('/tmp/snd/calls.json', 'w'))
if __name__ == '__main__':
    from table import own
    O = own(); P = json.load(open(W + 'audio_packs.json')); core = {P['files'].index(k) for k in ('pk_core', 'pk_guns', 'pk_ui', 'pk_band', 'pk_gob')}
    for n in sorted(O, key=lambda n: (P['at'][n][0] if n in P['at'] else 99, n)):
        if n not in P['at'] or P['at'][n][0] in core: continue
        L = C.get(n, []); v = sorted(x[2] for x in L if x[2] is not None); fs = collections.Counter(x[0] for x in L if x[0] != 'main')
        print(n[2:], f'{O[n][0]:.0f}', len(L), '/'.join(f'{x:g}' for x in v[:4]) or '?', ','.join(f for f, _ in fs.most_common(2)))
