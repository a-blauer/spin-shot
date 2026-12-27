#!/bin/bash
# rev.sh KEY [N] [what]
timeout 595 /home/claude/hv timeout 500 python3 /tmp/w33/rev.py $1 /tmp/w33/$1 ${2:-12} ${3:-both} 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that\|Shell cwd\|firebaseio" | cut -c1-300
