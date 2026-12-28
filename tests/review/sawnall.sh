#!/bin/bash
for K in kingsroad,gate,wards,keep,court,wood,reed,bough,oak,crown depot,market,brew,iron,web,mine,caves,hold sporefall,abbey,garden,pit,root,cata,cistern; do timeout 598 /home/claude/hv timeout 590 python3 /tmp/w33/sawn.py /tmp/w33/dist $K; done 2>&1 | grep --line-buffered -v "agent\|proxy\|account"; echo done
