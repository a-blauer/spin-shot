import re
p='/tmp/perf/dbg/game.js'; s=open(p).read()
m=re.search(r'function uploadTexture\(textureProperties, texture(\w*), slot\w*\) \{',s); v='texture'+m.group(1)
s=s[:m.end()]+" { const im_ = %s.image; (window.__tx = window.__tx || []).push([Math.round(performance.now()), im_ ? im_.width + 'x' + im_.height + (im_.depth > 1 ? 'x' + im_.depth : '') : '?', %s.constructor.name, %s.name || '', window.__co ? (window.__co.name || window.__co.type) + '{' + Object.keys(window.__co.userData || {}).slice(0, 4).join(',') + '}' + (window.__co.parent ? '<' + (window.__co.parent.name || window.__co.parent.type) + '{' + Object.keys(window.__co.parent.userData || {}).slice(0, 4).join(',') + '}' : '') : '', im_ && im_.src ? im_.src.slice(-40) : '']); }"%(v,v,v)+s[m.end():]
m=re.search(r'\.renderBufferDirect = function\((\w+), (\w+), (\w+), (\w+), (\w+), (\w+)\) \{',s); s=s[:m.end()]+' window.__co = %s;'%m.group(5)+s[m.end():]
m=re.search(r'function createBuffer\(attribute, bufferType\) \{',s); s=s[:m.end()]+' if (window.__cb) window.__cb(attribute);'+s[m.end():]
m=re.search(r'function update(\w*)\(object\) \{\s*const frame',s); k=s.index('{',m.start())+1; s=s[:k]+' window.__cu = object;'+s[k:]
open(p,'w').write(s)
