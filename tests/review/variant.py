# variant.py NAME: a build with parts of the shader switched off, to see what they cost
import re, sys, shutil, subprocess, os
N=sys.argv[1]; R='/tmp/w33/v/'+N; shutil.rmtree(R,ignore_errors=True); os.makedirs(R); shutil.copytree('/home/claude/dmh-web/src',R+'/src'); shutil.copytree('/tmp/w33/dist',R+'/dist')
f=R+'/src/render.js'; s=open(f).read()
if N in('V1','V2','V3'):
    for fn in ('caveFace','dressFace','limeFace','boneFace','looseFace','castFace','scaleFace','feltFace','fleshFace','clayFace','coinTop','coinBed'):
        s,k=re.subn(r'(vec3 '+fn+r'\(vec3 col[^{]*\{)',r'\1 return col;',s,count=1); assert k==1,fn
if N in('V2','V3'): a='if (m0 > th - 0.035) {'; assert s.count(a)==1; s=s.replace(a,'if (false) {')
if N=='V3': a='if (hewn === null) hewn = own_ ? 2 : 0; }'; assert s.count(a)==1; s=s.replace(a,'hewn = 0; }')
if N=='V4': a='if (m0 > th - 0.035) {'; assert s.count(a)==1; s=s.replace(a,'if (false) {')
open(f,'w').write(s)
nm='/home/claude/dmh-web/node_modules'
if os.path.isdir(nm) and not os.path.exists(R+'/node_modules'): os.symlink(nm,R+'/node_modules')
print(subprocess.run(f'cd /home/claude/dmh-web && npx --no-update-notifier esbuild {R}/src/main.js --bundle --format=iife --target=es2020 --outfile={R}/dist/game.js --log-level=warning',shell=True,capture_output=True,text=True).stderr[:600])
