#!/bin/bash
# all.sh OUTDIR W H STEP [SHOT ...] : every shot of cut.json (or those named) to OUTDIR/SHOT, one after the other; what is there already is left out (rm its "ok" to do it again)
cd /home/claude/dmh-web/tools/film; O=$1; W=$2; H=$3; ST=$4; shift 4; L="$@"; [ -z "$L" ] && L=$(python3 -c "import json;print(' '.join(q[0] for q in json.load(open('cut.json'))['cut']))"); mkdir -p $O
for S in $L; do [ -f $O/$S/ok ] && continue; for K in 1 2 3; do STEP=$ST nice -n ${NICE:-5} timeout ${T:-590} ${HV-/home/claude/hv} timeout ${T:-590} python3 film.py shots/$S.js $O/$S $W $H > $O/$S.log 2>&1; grep -q "^done" $O/$S.log && { touch $O/$S/ok; break; }; done; done; echo done > $O/done
