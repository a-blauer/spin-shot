# subs.py PATCH : "@file" then LINE|old piece|new piece (the old piece must stand exactly once on that line; LINE* = every time it stands there)
import sys
SRC='/home/claude/dmh-web/src/'; f=None; L=None; bad=0; n=0; files={}
for raw in open(sys.argv[1]).read().split('\n'):
    if not raw.strip() or raw.startswith('//'): continue
    if raw[0]=='@': f=raw[1:].strip()+'.js'; files.setdefault(f,open(SRC+f).read().split('\n')); continue
    p=raw.split('|')
    if len(p)!=3: print('?',raw[:90]); bad+=1; continue
    all_=p[0].endswith('*'); i=int(p[0].rstrip('*'))-1; L=files[f]; ok=False
    for a,b in ((p[1],p[2]),(p[1].replace("'","\\'"),p[2])):
        c=L[i].count(a)
        if c==1 or (all_ and c): L[i]=L[i].replace(a,b); n+=1; ok=True; break
    if not ok: print('no',f,i+1,c,p[1][:70]); bad+=1
if bad: print(bad,'bad, nothing written'); sys.exit(1)
for f,L in files.items(): open(SRC+f,'w').write('\n'.join(L))
print(n,'done')
