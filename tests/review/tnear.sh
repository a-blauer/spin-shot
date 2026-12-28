#!/bin/bash
# tnear.sh OUTPREFIX COLS CW piece… (env DIST W H)
O=$1; C=$2; CW=$3; shift 3; D=${DIST:-/tmp/w33/dist}; python3 /tmp/w33/tnear.py $D $O "$@"; rm -f ${O}[0-9].jpg ${O}[0-9][0-9].jpg
W=${W:-800} H=${H:-560} DIST=$D timeout 598 /home/claude/hv timeout 580 python3 /tmp/w27/town.py $O /tmp/w33/tn.json 2>&1 | grep -v "agent\|proxy\|Allowed\|accounts\|If a host\|Use the" | cut -c1-${CC:-160}
python3 /tmp/w33/tsheet.py $O.jpg $C $CW $O $#
