#!/bin/bash
# run.sh OUT.jpg SCRIPT.js : play a script on level 38 (heavy lane with HV=1), its answer printed a line to an entry
cd /home/claude; L=play2l; [ -n "$HV" ] && L=play2h
FOLK=${FOLK:-bon1,cul1,wax1,wax2} W=${W:-960} H=${H:-540} COLS=${COLS:-2} SECS=${SECS:-560} DIST=${DIST:-/tmp/w33/dist} timeout 598 bash /tmp/h36/$L.sh ${KEY:-candle} $1 $2 > /tmp/candle_run.txt 2>&1
python3 - <<'P'
import json
for l in open('/tmp/candle_run.txt',errors='replace'):
    l=l.strip()
    if any(k in l for k in('agent-proxy','accounts.','If a host','llowed','Use the Read','404')): continue
    if l.startswith('"'):
        try:
            a=json.loads(l)
            if isinstance(a,str):
                try: a=json.loads(a)
                except Exception: pass
            if isinstance(a,list):
                for q in a: print(q if isinstance(q,str) else json.dumps(q))
            else: print(str(a)[:1500])
            continue
        except Exception as e: print('parse',e)
    print(l[:400])
P
