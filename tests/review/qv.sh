# qv.sh NAME LEVEL VARFILE SECS SEEDS CLASSES
cd /tmp/w35; rm -f v_$1.jsonl; VAR="$(cat $3)" timeout 3400 flock -w 3000 /tmp/heavy.lock timeout 1500 python3 app.py ${DIST:-/tmp/w33/dist} v_$1.jsonl $2 $4 $5 $6 > v_$1.log 2>&1; echo DONE >> v_$1.log
