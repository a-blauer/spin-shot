#!/bin/bash
# still.sh SHOT SECONDS OUT.jpg [W H] : one picture of a shot
cd /home/claude/dmh-web/tools/film; O=/tmp/film/still_$1; F=$(python3 -c "print(round($2*60)/60-0.0187)"); T=$(python3 -c "print(round($2*60)/60+0.012)"); FROM=$F TO=$T STEP=1 timeout 598 /home/claude/hv timeout 300 python3 film.py shots/$1.js $O ${4:-1920} ${5:-804} > /tmp/film/still_$1.log 2>&1; f=$(ls $O/0*.jpg 2>/dev/null | tail -1); [ -n "$f" ] && cp $f $3 && echo "$3" || tail -3 /tmp/film/still_$1.log
