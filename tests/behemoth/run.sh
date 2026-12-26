#!/bin/bash
# run.sh OUTPREFIX STEPS.json KEY: stills, with the noise taken out of what is printed
cd /tmp/w20; DIST=${DIST:-/tmp/w22/dist} W=${W:-1200} H=${H:-720} T=${T:-420} timeout 595 /home/claude/hv bash /tmp/w14/run.sh "$1" "$2" ${3:-cistern} 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that\|Shell cwd" | cut -c1-${C:-1600}
