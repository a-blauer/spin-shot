# strip_wip.py FILES…: the files of a build without what stands between /*WIP*/ and /*END*/ (levels that are not finished), put into /home/claude/hotover
import re,sys,os
os.makedirs('/home/claude/hotover',exist_ok=True)
for f in ('dest.js','rules_all.js','levels.js','descent.js'):
    s=open('/home/claude/dmh-web/src/'+f).read(); t=re.sub(r'\n? *,?/\*WIP\*/.*?/\*END\*/','',s,flags=re.S); assert 'WIP' not in t,f; open('/home/claude/hotover/'+f,'w').write(t); print(f,len(s)-len(t),'taken out')
