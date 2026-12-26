# ab.sh OUTDIR JOBS.json SHEET.jpg cols
rm -rf $1; DIST=${DIST:-/tmp/w20/kdist} timeout 590 /home/claude/hv timeout 400 python3 /tmp/w20/pvm.py $1 1600 900 "$(cat $2)" 2>&1 | grep -v "proxy\|accounts\|allowed\|Allowed\|README\|android\|toNonIndexed\|missing sprite" | grep -i "err\|after\|fail" | cut -c1-300 | head -5
python3 - "$1" "$2" "$3" "$4" <<'P'
import sys,json,os
from PIL import Image,ImageDraw
d,j,o,c=sys.argv[1],json.load(open(sys.argv[2])),sys.argv[3],int(sys.argv[4]); W=640; T=[]
for cls,k,f,a,ts in j:
    for t in ts:
        p=f'{d}/{cls}_{k}_{f or "std"}{"_"+a if a else ""}_{t}.jpg'
        if not os.path.exists(p): continue
        im=Image.open(p).convert('RGB'); im=im.resize((W,round(im.height*W/im.width))); ImageDraw.Draw(im).text((8,6),f'{cls} {k} {f or "std"} {a} {t}s',fill=(255,240,120)); T.append(im)
h=max(i.height for i in T); S=Image.new('RGB',(W*c,h*-(-len(T)//c)))
for i,im in enumerate(T): S.paste(im,(i%c*W,i//c*h))
S.save(o,quality=88); print(o,S.size)
P
