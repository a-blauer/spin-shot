# fields set in a rule (or fight) that hide a method of the same name in the class it comes from
import re,glob,os
os.chdir('/home/claude/dmh-web/src')
src={f:open(f).read() for f in glob.glob('*.js')}
cls={}
for f,t in src.items():
    for m in re.finditer(r'(?:export )?class (\w+)(?: extends (\w+))? \{',t):
        # body
        i=m.end(); d=1; j=i
        while d and j<len(t):
            c=t[j]
            if c=='{': d+=1
            elif c=='}': d-=1
            j+=1
        body=t[i:j]; meth=set(re.findall(r'\n  (?:static |async |get |set )?([a-zA-Z_]\w*)\([^\n]*?\) \{',body)); fld=set(re.findall(r'\bthis\.([a-zA-Z_]\w*) = (?!this\.\1)',body)); cls[m.group(1)]=(m.group(2),meth,fld,f)
for c,(p,meth,fld,f) in cls.items():
    q=c; M=set()
    while q in cls: M|=cls[q][1]; q=cls[q][0]
    hit=(fld&M)
    if hit: print(f,c,sorted(hit))

# fields of the class above that a class sets to something of its own (a number the network sends over, for one: NOTES 594, `gr`). Those it is meant to set are listed
OK=set('off fr g A D R o t st n T root host pos vel yaw dead kind x y z i k p L G m cap own size phase act look bones hand mesh group mat rig'.split())
for c,(p,meth,fld,f) in cls.items():
    q=p; M=set()
    while q in cls: M|=cls[q][2]; q=cls[q][0]
    hit=(fld&M)-OK
    if hit: print('own field over the class above:',f,c,sorted(hit))

# things that fly which a guest would only see as a ball of light (net.js THROWN), and falls given in units a second squared where nothing makes them right (entities.js spawn)
i=src['entities.js'].index('switch (P.kind) {'); K=set(re.findall(r"case '(\w+)'",src['entities.js'][i:src['entities.js'].index('P.glowSize =',i)])); T=set(re.findall(r"'(\w+)'",re.search(r"const THROWN = new Set\(\[(.*?)\]\)",src['net.js']).group(1)))
if K-T: print('a guest does not know:',sorted(K-T))
