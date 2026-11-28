import json, os, sys
# ez/fight.py -> ez/fight.json : a real fight to judge clutter. An SMG (Rustler) with Fire, Frost, Shock, Mark and Pin at
# rank III (the Tempest trio), fully evolved, against a pack of walkers coming at you. Stills from your own eye, HUD off,
# gun on, taken mid-fight; and the same fight with a plain gun for comparison.
which = sys.argv[1] if len(sys.argv) > 1 else 'loaded'; dest = sys.argv[2] if len(sys.argv) > 2 else 'market'; room = 2
pre = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);"
       "if(D.room!==%d){D.enter(%d);__sim(5);}document.getElementById('hud').style.visibility='hidden';window.__errs=[];const oe=console.error;console.error=(...a)=>{__errs.push(String(a[0]).slice(0,160));oe(...a)};"
       "window.addEventListener('error',(e)=>__errs.push('ERR '+e.message));const P=g.player,V=P.pos.constructor;window.__V=V;__meta.Meta.machineOn=()=>true;"
       "window.__rings={};for(const k of ['ring','rune','decal']){const o=g.fx[k].bind(g.fx);g.fx[k]=(...a)=>{const st=(new Error().stack||'').split('\\n').slice(2,4).map(x=>x.replace(/^.*game\\.js:/,'').replace(/\\)$/,'')).join('<');const key=k+' '+st;__rings[key]=(__rings[key]||0)+1;return o(...a)}};window.__open=(p,r)=>!g.phys.overlapsCapsule(new V(p.x,p.y+200,p.z),r,140);"
       # a fight: clear, stand on an open spot, a pack of `n` walkers 700-1000 out in front, the gun with `parts`
       "window.__fight=(parts,n)=>{window.__dmhHold=false;P.fzones=[];for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned+9999;g.spawnTimer=1e9;g.boss=null;__sim(2);const A=D.A();let c=null;"
       "for(let k=0;k<300&&!c;k++){const q=g.findFreeLocationNear(new V(A.c[0],0,A.c[1]),0,Math.min(A.hx,A.hy)*0.7);if(q&&__open(q,110))c=q;}if(!c)return 'no spot';"
       "P.pos.set(c.x,c.y+90,c.z);P.giveWeapon(6);__sim(2);const U=g.data.upgrades,fam=(k,r)=>U.findIndex(x=>x.fam===k&&x.rank===r),S=P.slot;S.cores=[];for(let i=0;i<4;i++)P.evolve(S);S.cores=parts.map(k=>fam(k,3));P.recompute();"
       "const wi=g.data.enemies.findIndex(e=>e.ai==='Walker'&&e.map===6);const a0=Math.random()*6.283;const Es=[];for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*0.09,r=700+(i%%3)*130;const q=g.findFreeLocationNear(new V(c.x+Math.cos(a)*r,c.y,c.z+Math.sin(a)*r),0,120);if(!q)continue;const E=g.spawnEnemy(wi,q.clone().add(new V(0,60,0)),false,-1,1,8,0,false);if(E){E.emerge=0;Es.push(E);}}"
       "window.__F={c,Es};P.yaw=Math.atan2(-Math.cos(a0),-Math.sin(a0));P.pitch=0;__sim(10);return Es.length+' '+JSON.stringify(g.vm.elems)};"
       # shoot at the nearest for `fr` frames, then freeze
       "window.__shootFor=(fr)=>{window.__dmhHold=false;const F=__F;for(let f=0;f<fr;f++){const L=F.Es.filter(e=>!e.dead);if(!L.length)break;let T=L[0],bd=1e18;for(const E of L){const d=E.pos.distanceToSquared(P.pos);if(d<bd){bd=d;T=E;}}"
       "const dx=T.pos.x-P.pos.x,dz=T.pos.z-P.pos.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(T.pos.y+20-(P.pos.y+60),Math.hypot(dx,dz));P.health=P.maxHealth;P.pos.x=F.c.x;P.pos.z=F.c.z;if(P.mag!==undefined&&P.slot)P.slot.mag=Math.max(P.slot.mag||0,5);__sim(1,{fire:true});}window.__dmhHold=true;"
       "return F.Es.filter(e=>!e.dead).length};'a'" % (room, room))
steps = [{"js": pre}]
def js(x): steps.append({"js": "(()=>{const g=__dmh,P=g.player,V=__V;" + x + "})()"})
def shot(n): steps.append({"wait": 300, "shot": n})
for tag, parts in [x for x in [('plain', []), ('loaded', ['fire', 'frost', 'shock', 'mark', 'pin'])] if x[0] == which]:
    js("return __fight(%s,10)" % json.dumps(parts))
    for k, fr in enumerate([50, 45, 60]):
        js("return __shootFor(%d)" % fr); shot("f_%s_%d" % (tag, k + 1))
steps.append({"js": "window.__dmhHold=false;JSON.stringify({rings:__rings,errs:__errs.slice(0,4),dmhErr:!!window.__dmhErr})"})
json.dump({"w": 1000, "h": 560, "query": "&map=6&dest=" + dest, "steps": steps}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fight_%s.json' % which), 'w'))
print(len(steps))
