# (NOTES 298) the Hive Mind: a guest can hit the brain (its own hit shape), the brain shoulders you out, the edge holds you
await H("__dmh.descent.setLevel(12); __dmh.descent.enter(1); 1")
await tick(120)
for f in (H, C): await f("__dmh.player.receiveDamage=()=>{}; 1")
await tick(480)
await H("(()=>{const R=__dmh.descent.raid; for(let k=0;k<5;k++){ const N=R.nodes[k]; if(N&&!N.dead) N.takeHit(1e9,N.pos,new __THREE.Vector3(0,1,0),false);} return 1})()")
await tick(240)
RAY = "(()=>{const g=__dmh,B=g.boss; if(!B) return 'no boss'; const R=g.descent.raid; const c=R.brain.position.clone(); let hit=0,n=0; for(let a=0;a<12;a++){ for(const off of [-500,-250,0,250,500]){ const ang=a/12*6.283; const o=c.clone().add(new __THREE.Vector3(Math.cos(ang)*2200, 200, Math.sin(ang)*2200)); const tgt=c.clone().add(new __THREE.Vector3(-Math.sin(ang)*off, 0, Math.cos(ang)*off)); const d=tgt.sub(o).normalize(); n++; if(g.rayEnemy(o,d,6000,B)!==null) hit++; } } return JSON.stringify({ph:R.ph, hitR:B.hitR, hitH:B.hitH, own:!!B.ownHit, remote:!!B.remote, hits:hit+'/'+n})})()"
say('host rays', await H(RAY)); say('mate rays', await C(RAY))
# inside the brain: shouldered out
INS = "(()=>{const g=__dmh,R=g.descent.raid,P=g.player; const c=R.brain.position; P.pos.set(c.x+60, c.y, c.z+30); P.vel.set(0,0,0); return 1})()"
OUT = "(()=>{const g=__dmh,R=g.descent.raid,P=g.player; const c=R.brain.position; return JSON.stringify({ph:R.ph, d:Math.round(Math.hypot(P.pos.x-c.x,P.pos.z-c.z)), dy:Math.round(P.pos.y-c.y), bodyR:R.bodyR&&R.bodyR.map(Math.round)})})()"
await H(INS); await tick(12); say('host after 12 frames inside', await H(OUT)); await tick(30); say('host after 42', await H(OUT))
await C(INS); await tick(42); say('mate after 42 inside', await C(OUT))
# the edge: walk off pod 2 outward
EDGE = "(()=>{const g=__dmh,R=g.descent.raid,P=g.player; const [px,py]=[R.c[0],R.c[1]]; const a=Math.PI/2+2*6.283/5; const ux=Math.cos(a),uy=Math.sin(a); const pr=3500, r=950; P.pos.set(px+ux*(pr+r-100), 300, py+uy*(pr+r-100)); P.vel.set(ux*900,0,uy*900); window.__e0=P.health; return 1})()"
ECHK = "(()=>{const g=__dmh,R=g.descent.raid,P=g.player; const l=R.loc(P.pos); return JSON.stringify({fromPod:Math.round(Math.hypot(l[0]-Math.cos(Math.PI/2+2*6.283/5)*3500, l[1]-Math.sin(Math.PI/2+2*6.283/5)*3500)), y:Math.round(P.pos.y), vel:Math.round(Math.hypot(P.vel.x,P.vel.z))})})()"
await H(EDGE)
for i in range(8):
    await H("(()=>{const P=__dmh.player; const a=Math.PI/2+2*6.283/5; P.vel.x+=Math.cos(a)*400; P.vel.z+=Math.sin(a)*400; return 1})()"); await tick(6)
    say('host at edge', await H(ECHK))
