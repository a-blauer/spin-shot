import sys,re
p=sys.argv[1]; s=open(p).read(); i=s.index('function generateUUID()'); j=s.index('\n  }',i); b=s[i:j]; n=b.count('Math.random()'); s=s[:i]+b.replace('Math.random()','__uR()')+s[j:]
if '__uR=' not in s[:400]: s='var __uRs=1234567;var __uR=()=>{__uRs=(__uRs*48271)%2147483647;return __uRs/2147483647;};\n'+s
import re as _r
# the sheet of bodies (window.__bodySheet): dist = how far the camera is, with a lens to match, so that the coarser steps of detail are seen too
if 'Q_DIST' not in s:
    i=s.index('bodies3dBegin(null);'); q=_r.search(r'bodySheet", e\.stack\);\s*\}\s*bodies3dEnd\(\);\s*const \w+ = \((\w+)\.heightCm \|\| 200\) \* \((\w+)\.hk \|\| 1\)', s[i:i+900]); P,Q=q.group(1),q.group(2)
    s=s[:i]+'/* Q_DIST */ { let c0 = null; if (%s.dist) { const h = (%s.heightCm || 200), y = %s.yaw || 0, p = %s.pitch === void 0 ? 0.12 : %s.pitch, d = %s.dist; c0 = new PerspectiveCamera(Math.atan(h * 0.67 / d) * 114.6, 1, 5, 6e4); c0.position.set(Math.sin(y) * Math.cos(p) * d, h * 0.5 + Math.sin(p) * d, Math.cos(y) * Math.cos(p) * d); c0.lookAt(0, h * 0.5, 0); c0.updateMatrixWorld(true); } window.__c0 = c0; bodies3dBegin(c0); }'%(Q,P,Q,Q,Q,Q)+s[i+len('bodies3dBegin(null);'):]
    k=s.index('studio.on(yaw);', i); s=s[:k]+'if (window.__c0) { cam.copy(window.__c0); } '+s[k:]
open(p,'w').write(s); print('dice apart',n)
