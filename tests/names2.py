# fields of a level's rule that hide a method or a getter of the classes it is built on (rules.js, rules_journey.js): python3 names2.py [src]
import re,sys,glob
S=sys.argv[1] if len(sys.argv)>1 else '/home/claude/dmh-web/src'
base=set()
for f in ('rules.js','rules_journey.js'):
    t=open(f'{S}/{f}').read()
    base|=set(m.group(2) for m in re.finditer(r'^  (get |set )?([A-Za-z_]\w*)\s*(?:\([^)]*\))\s*\{',t,re.M))
base-={'if','for','while','constructor','switch'}
bad=[]
for f in sorted(glob.glob(f'{S}/rules*.js')):
    t=open(f).read()
    for m in re.finditer(r'\bthis\.([A-Za-z_]\w*)\s*=(?!=)',t):
        if m.group(1) in base: bad.append(f'{f.split("/")[-1]}: this.{m.group(1)} =')
print('\n'.join(sorted(set(bad))) or 'nothing hides anything'); print(len(base),'names')
