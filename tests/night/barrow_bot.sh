#!/bin/bash
# bot.sh "LEVELS" "SEEDS" : the bot's fights to the end, short
cd /tmp/w24; for L in $1; do for S in $2; do echo "== $L seed $S"; FOLK=bonmar,gobking,cul1,seaclat LANE=${LANE:-hv2} DIST=${DIST:-/tmp/w33/dist} TAILS=1 DMGX=${DMGX:-1} REACT=${REACT:-0.4} CUT=5200 timeout 280 bash /tmp/w40/cbf.sh $L $S 900 | python3 -c "
import sys,json
for l in sys.stdin:
    l=l.strip()
    if l.startswith('{\"mv'):
        d=json.loads(l) if l.endswith('}') else None
        if d: print('mv',d['mv']); print('acts',d['acts'],'hpB',d['hpB'],'died',d['died']); print('by',{k:v for k,v in sorted(d['by'].items(),key=lambda q:-q[1][0])})
        else: print(l[:900])
    elif l.startswith('['): print(l[:300])
    else: print(l[:300])
"; done; done
