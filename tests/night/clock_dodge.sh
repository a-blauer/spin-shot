cd /home/claude/spin-shot/tests/review; rm -rf /tmp/h37/ddist; cp -r ${D:-/tmp/w33/dist} /tmp/h37/ddist
f() { grep -v "agent-proxy\|accounts\|If a host\|llowed\|Use the Read"; }
PRE='R.open(0,false);R.open(1,false);R.k=2;R.cxTick=()=>{};R.spawnAt=()=>null;g.pickSpawn=()=>null;g.toSpawn=g.spawned=0;'
for ph in ${PHS:-1 2 3}; do M=HdlPass,HdlLeap,HdlHead,HdlEmbers,HdlClose; [ $ph = 2 ] && M=HdlCuts,HdlBowl,HdlHunt,HdlPlunge; [ $ph = 3 ] && M=HdlCuts,HdlHunt,HdlPlunge,HdlDash; PH=$ph FOLK=bon1,cul1,bon2 BOSS=B_Knight AT=0,7050 PRE="$PRE" timeout 1700 flock -w 1500 /tmp/light.lock timeout 1500 python3 dodge_g.py /tmp/h37/ddist clock $M 12 2>&1 | f; done; echo done
