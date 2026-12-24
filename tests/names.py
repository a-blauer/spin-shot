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
