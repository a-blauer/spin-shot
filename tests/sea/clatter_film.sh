#!/bin/bash
# mk.sh NAME : film /tmp/w40/NAME.js (after lib.js) into /tmp/w40/NAME.jpg (env W H COLS)
cat /tmp/w40/lib.js /tmp/w40/$1.js > /tmp/w40/_$1.js; cd /tmp/w40; FOLK=gobking,seaclat SECS=${SECS:-570} W=${W:-800} H=${H:-450} COLS=${COLS:-4} bash /home/claude/gob/play2.sh wrecks /tmp/w40/$1.jpg /tmp/w40/_$1.js 2>&1 | grep "LOG\|\[pe\]\|jpg (\|rror\|^\[\|^{" | grep -v "status of 404" | cut -c1-900
