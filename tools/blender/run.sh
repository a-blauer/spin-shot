#!/bin/bash
# run.sh name(s): sculpt, and a picture of each: /tmp/pv_name.png
cd "$(dirname "$0")"; for n in "$@"; do python3 $n.py | grep -v "^Info\|render" | awk '/tris/{t+=$2;gsub(",","",$3);f+=$5} /rror|FLOAT/{print} END{print "near",t,"far",f}'; J=$(python3 - "$n" <<'P'
import sys,re;print(re.findall(r"(?:^|; )export\('(\w+)'",open(sys.argv[1]+'.py').read(),re.M)[0])
P
); python3 pv.py $J /tmp/pv_$n.png ${Y:-0.5,1.57,3.6} 0.06 ${ST:-0} > /dev/null; done
