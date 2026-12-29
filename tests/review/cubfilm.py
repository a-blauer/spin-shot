# cubfilm.py T0 T1 N OUT.jpg [COLS CW] ['x,y,z' or 'eye'] : the dragon after the Mother Mold's death, N frames from T0 to T1 (seconds after she died); the camera beside him, turning with where he is, or from where you stand
import json, sys, os
t0, t1, n, out = float(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; cols = sys.argv[5] if len(sys.argv) > 5 else '6'; cw = sys.argv[6] if len(sys.argv) > 6 else '430'; cam = sys.argv[7] if len(sys.argv) > 7 else '1100,-500,420'
C = [9998, *[float(q) for q in cam.split(',')], 0, 0] if cam != 'eye' else [60, 0, 170, 9997, 0, 0]
PRE = os.environ.get('PRE', "AT(700,-2900)")
S = [["FIGHT();ACT(3);" + PRE + ";R.mv=[];R.go(%s);while(R.t<%.3f)HX(1);return [R.cb&&R.cb.st,R.t]" % (os.environ.get('DEAD', '2'), t0), C, '%.2f' % t0]] + [["while(R.t<%.3f)HX(1);return [R.cb&&R.cb.st,Math.round(R.cb?R.cb.v:0)]" % (t0 + (t1 - t0) * i / (n - 1)), C, '%.2f' % (t0 + (t1 - t0) * i / (n - 1))] for i in range(1, n)]
json.dump(S, open('/tmp/w33/cubfilm.json', 'w')); os.system(f'NB=1 TL=60 bash /tmp/w33/mov.sh /tmp/w33/cubfilm.json {out} {cols} {cw}')
