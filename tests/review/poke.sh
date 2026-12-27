#!/bin/bash
timeout 598 /home/claude/hv timeout 590 python3 /tmp/w33/poke.py "$@" 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read\|android\|host that\|Shell cwd\|firebaseio" | cut -c1-260
