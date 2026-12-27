#!/bin/bash
timeout 598 /home/claude/hv timeout 400 python3 /tmp/w33/move.py "$@" 2>&1 | grep "js>\|shader\|pe\]\|rror" | cut -c1-400
