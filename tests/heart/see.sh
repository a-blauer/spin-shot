#!/bin/bash
# see.sh NAME cols width : build, stills of /tmp/w31/NAME.json, one sheet
python3 /tmp/w31/mk.py; [ -n "$NB" ] || bash /home/claude/build.sh 2>&1 | grep -A8 -i error | head -20; rm -f /tmp/w31/$1_*.jpg; DIST=/tmp/fldist C=${C:-700} W=${W:-1100} H=${H:-620} T=${T:-420} timeout 595 /tmp/w24/run.sh /tmp/w31/$1_ /tmp/w31/$1.json pit 2>&1 | grep -v "^\[agent\|^- \|^If\|^Allowed\|^Use\|^Shell\|^$" | tail -${N:-14}; python3 /tmp/mb/sh.py /tmp/w31/$1.jpg $2 $3 $(ls -v /tmp/w31/$1_*.jpg)
