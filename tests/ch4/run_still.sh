#!/bin/bash
# run.sh OUTPREFIX STEPS.json [KEY]
cd /tmp/w14; timeout ${T:-285} python3 /tmp/ng/tt.py "$1" ${3:-market} "$2" 2>&1 | grep -v "agent-proxy\|accounts\|allowed\|Allowed\|README\|host that\|MeshBVH\|Shell cwd" | cut -c1-${C:-1400} | head -${N:-40}
