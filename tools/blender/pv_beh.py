# python3 pv_beh.py keep out.png [yaws] [el] [zoom]: a boned model (public/beh_NAME.json) as it was sculpted, painted
import sys, os, json, base64, struct
from array import array
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import preview
name, out = sys.argv[1], sys.argv[2]; J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/beh_%s.json' % name)))
def arr(t, s): a = array(t); a.frombytes(base64.b64decode(s)); return a
P, C, I = arr('h', J['pos']), arr('B', J['col']), arr('H', J['ix']) if 'ix' in J else arr('I', J['idx']); pos, rgb = [], []
for i in I: pos += [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; rgb += [C[i * 3], C[i * 3 + 1], C[i * 3 + 2]]
n = len(I); json.dump({'parts': [{'role': 'Body', 'mesh': {'pos': pos, 'rgb': rgb, 'w': [0] * (n * 3), 'ao': [255] * n}}]}, open('/tmp/_pvb.json', 'w'))
preview('/tmp/_pvb.json', out, [float(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '0.5,1.57,3.6').split(',')], float(sys.argv[4]) if len(sys.argv) > 4 else 0.06, 0, zoom=float(sys.argv[5]) if len(sys.argv) > 5 else 1.0)
