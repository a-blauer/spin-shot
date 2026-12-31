cd /home/claude/spin-shot/tests/review
rm -rf /tmp/w39/ddist; cp -r /tmp/w33/dist /tmp/w39/ddist
for ph in ${PHS:-1 2 3}; do PH=$ph FOLK=sea1,sea2,seacap BOSS=B_Captain AT=0,7350 PRE='for(const K of R.buds)Object.defineProperty(K,"gone",{get:()=>true,set(){}});R.fore(false);R.ropes(false);R.capEnter=null;' timeout 1700 flock -w 1500 /tmp/heavy.lock timeout 1200 python3 dodge_g.py /tmp/w39/ddist fleet ${MV:-CapCut,CapShoot,CapJet,CapRum,CapAnchor,CapSlap} ${N:-14} 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|llowed\|Use the Read" ; done; echo done
