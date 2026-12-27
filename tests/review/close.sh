#!/bin/bash
timeout 598 /home/claude/hv timeout 560 python3 /tmp/w33/close.py "$1" "$2" 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that\|Shell cwd\|firebaseio" | cut -c1-1500
