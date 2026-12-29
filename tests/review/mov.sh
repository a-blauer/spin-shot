# mov.sh STEPS.json OUT.jpg [COLS CW] : build and take stills of the fight
cd /home/claude/dmh-web && [ -z "$NB" ] && bash /tmp/w33/b.sh 2>&1 | tail -3 | cut -c1-300; COLS=${3:-3} CW=${4:-800} timeout 598 /home/claude/hv timeout 570 python3 /tmp/w33/mo.py $2 $1 2>&1 | grep -v "agent-proxy\|accounts\|If a host\|Allowed\|Use the Read" | tail -${TL:-14} | cut -c1-260
