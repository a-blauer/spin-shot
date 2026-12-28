# ctx.py PATTERN BEFORE AFTER FILE...: every place a word stands, with so many letters before and after it (the lines are far too long to print)
import re, sys, os
pat, b, a = re.compile(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])
for f in sys.argv[4:]:
    s = open(f).read(); last = -1
    for m in pat.finditer(s):
        if m.start() < last: continue
        n = s.count('\n', 0, m.start()) + 1; i = max(s.rfind('\n', 0, m.start()) + 1, m.start() - b); e = s.find('\n', m.end()); e = len(s) if e < 0 else e; j = min(e, m.end() + a); last = j
        print(f'{os.path.basename(f)}:{n}: {s[i:j]}')
