import json
steps=["~window.EN=(k)=>{const L=__levels().find(q=>q.key===k);D.setLevel(L.n);D.enter(1);__sim(10,{});return g.scene.children.length;};const o=[];for(let i=0;i<4;i++){o.push([EN('kingsroad'),EN('bough'),g.renderer?g.renderer.info.memory.geometries:0]);}return o;",
"~const m={};for(const c of g.scene.children){const k=c.type+(c.isInstancedMesh?'(i)':'')+(c.visible?'':' hid')+' '+(c.children.length?'n':'');m[k]=(m[k]||0)+1;}return m;"]
json.dump(steps,open('/tmp/w4/two.json','w'))
