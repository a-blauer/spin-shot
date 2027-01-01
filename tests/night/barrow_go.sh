#!/bin/bash
# go.sh OUT.jpg NAME : /tmp/h40/lib.js + /tmp/h40/NAME.js played on level 40 (env W H COLS HV HUD DIST)
cat /tmp/h40/lib.js /tmp/h40/$2.js > /tmp/h40/_$2.js; KEY=${KEY:-barrow} FOLK=${FOLK:-bonmar,cul1,gobking} COLS=${COLS:-2} W=${W:-960} H=${H:-540} bash /tmp/h39/run.sh $1 /tmp/h40/_$2.js 2>&1 | tail -${TAIL_:-8} | cut -c1-900
