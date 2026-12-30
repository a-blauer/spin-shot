#!/bin/bash
# lvm.sh OUT.jpg MOVES_JSON [cols w h]
python3 - "$2" <<'P' > /tmp/w33/lvm_run.js
import sys,json
print('const MOVES='+json.dumps(sys.argv[1])+';'); print(open('/tmp/w33/lvm.js').read())
P
cd /home/claude; FOLK= W=${4:-640} H=${5:-360} COLS=${3:-6} /home/claude/gob/play.sh cistern $1 /tmp/w33/lvm_run.js 2>&1 | grep -v "^    at\|404" | head -6 | cut -c1-600
