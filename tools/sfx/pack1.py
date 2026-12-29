"""(NOTES 551) One pack anew (or a new one), out of the single files in out/, without the others: pack1.py cast"""
import sys, re, os, json
H = os.path.dirname(os.path.abspath(__file__)); k = sys.argv[1]; J = H + '/../../src/audio_packs.json'; P = json.load(open(J)); PACKS = eval(re.search(r'PACKS = (\{.*?\n\})', open(H + '/pack.py').read(), re.S).group(1))
if 'pk_' + k not in P['files']: P['files'].append('pk_' + k)
i = P['files'].index('pk_' + k); P['at'] = {n: v for n, v in P['at'].items() if v[0] != i}; b = b''
for n in ['S_' + q for q in PACKS[k].split()]: d = open(f'{H}/out/{n}.mp3', 'rb').read(); P['at'][n] = [i, len(b), len(d)]; b += d
open(f'{H}/../../public/audio/pk_{k}.mp3', 'wb').write(b); json.dump(P, open(J, 'w'), separators=(',', ':')); print('pk_' + k, len(PACKS[k].split()), 'sounds', len(b) // 1024, 'KB')
