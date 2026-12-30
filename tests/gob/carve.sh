#!/bin/bash
# carve.sh name ...: sculpts the named goblins, two at a time, logs to /tmp/gob/log_<name>
cd /home/claude/dmh-web/tools/blender; mkdir -p /tmp/gob
printf '%s\n' "$@" | xargs -P 2 -I{} sh -c 'python3 gob_{}.py > /tmp/gob/log_{} 2>&1; grep -a "wrote\|rror" /tmp/gob/log_{} | tail -2 | cut -c1-200'
