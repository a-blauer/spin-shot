import json, sys
# usage: mkcos.py out.json tab slot:id ...
out, tab, items = sys.argv[1], sys.argv[2], sys.argv[3:]
steps=[{"js":"(()=>{__meta.Meta.setUnlockAll(true);window.__village.onVillage('shop');return 1;})()"},{"wait":1200},
 {"js":"(()=>{for(let i=0;i<3;i++){const b=[...document.querySelectorAll('button')].find(x=>/Continue/.test(x.textContent)&&x.offsetParent);if(b)b.click();}document.querySelector('[data-tab=\"%s\"]').click();return 1;})()"%tab},{"wait":600}]
for side,ang in (('f',0.0),('s',0.9)):
  for k in items:
    steps.append({"js":"(()=>{const e=document.querySelector('[data-key=\"%s\"]');if(!e)return 'missing %s';e.click();window.__vstage.fixed=%s;return 1;})()"%(k,k,ang)})
    steps.append({"wait":450,"shot":"cs_%s_%s"%(side,k.replace(':','_'))})
json.dump({"w":1440,"h":900,"query":"","steps":steps},open(out,'w'))
