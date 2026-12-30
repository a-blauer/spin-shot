mk () 
{ 
    python3 - "$1" "$2" "$3" <<'E'
import sys
s=open('/tmp/gob/king2.js').read().replace('__ACT',sys.argv[1]).replace('__LIST',sys.argv[2]); open(sys.argv[3],'w').write(s)
E

}
