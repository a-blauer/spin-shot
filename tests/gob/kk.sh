#!/bin/bash
# kk.sh ACT LIST OUT [COLS] : a move of the king's, in pictures
. /tmp/gob/mk.sh; mk "$1" "$2" /tmp/gob/kk_$$.js
W=${W:-900} H=${H:-600} COLS=${4:-4} FOLK=gobking SECS=560 bash /home/claude/gob/play.sh bigthrone $3 /tmp/gob/kk_$$.js 2>&1 | grep -v "404 (File\|agent-proxy\|google\|If a host\|Allowed\|Use the\|Shell cwd" | cut -c1-900 | head -20
