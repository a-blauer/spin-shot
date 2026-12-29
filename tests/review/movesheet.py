# movesheet.py OUT N 'ACT:move:[params]:T' … : several of the Mother Mold's moves, N pictures of each in a row, from where you stand while you run round her (NOTES 553)
import json, sys, os
out, n = sys.argv[1], int(sys.argv[2]); S = [["return FIGHT()", None, 'fight']]; was = 0
for q in sys.argv[3:]:
    a, mv, p, T = q.split('|'); a = int(a); T = float(T)
    if a != was: S.append([("R.act=3;R.hx=0;R.hy=760;R.hung(true);R.mo.snap();HX(60);return R.mode" if a == 3 else "ACT(%d);HX(10);return R.mode" % a), None, 'act %d' % a]); was = a
    S.append(["window.__orb={x:0,y:%d,r:%d,w:%s,a:-1.7};HX(20);%sMV('%s',%s);return TO(0.05)" % ((-300, 1900, '0.36', '', mv, p) if a < 3 else (300, 1750, '0.4', '', mv, p)), [140, 0, 260, 9999, 300, 560 if a < 3 else 760], '%d %s' % (a, mv)])
    for i in range(1, n): S.append(["return TO(%.3f)" % (0.05 + (T - 0.05) * i / (n - 1)), [140, 0, 260, 9999, 300, 560 if a < 3 else 760], '%.2f' % (0.05 + (T - 0.05) * i / (n - 1))])
    S.append(["let i=0;while(R.mv.length&&i++<400)HX(1);HX(20);return 0", None, 'rest'])
json.dump(S, open('/tmp/w33/movesheet.json', 'w')); os.system(f'NB=1 TL=4 bash /tmp/w33/mov.sh /tmp/w33/movesheet.json {out} {n} {os.environ.get("CW", "340")}')
