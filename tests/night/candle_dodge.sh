#!/bin/bash
# candle_dodge.sh: how often each of Father Tallow's blows lands on a player who runs (dodge_g.py), phase by phase
cd /home/claude/spin-shot/tests/review; rm -rf /tmp/h39/ddist; cp -r ${D:-/tmp/w33/dist} /tmp/h39/ddist
f() { grep -v "agent-proxy\|accounts\|If a host\|llowed\|Use the Read"; }
PRE='R.open(0,false);R.open(1,false);R.k=2;R.cxTick=()=>{};R.spawnAt=()=>null;g.pickSpawn=()=>null;g.toSpawn=g.spawned=0;for(const K of R.buds)K.G.visible=false;'
for ph in ${PHS:-1 2 3}; do M=TalFlick,TalReach,TalPour,TalLights,TalClap; [ $ph = 2 ] && M=TalFlick,TalReach,TalPlay,TalMelt; [ $ph = 3 ] && M=TalToccata,TalPour,TalMelt; PH=$ph FOLK=bon1,cul1,wax1,wax2 BOSS=B_Tallow AT=0,7300 PRE="$PRE" timeout 1700 flock -w 1500 /tmp/light.lock timeout 1500 python3 dodge_g.py /tmp/h39/ddist candle $M 12 2>&1 | f; done; echo done
