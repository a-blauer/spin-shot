# (NOTES 230) the Hive Mind with two players: same phases, the teammate sees cut nodes, can cut one, and the brain takes its damage
await H("__dmh.descent.setLevel(12); __dmh.descent.enter(1); 1")
await tick(120)
for f in (H, C): await f("__dmh.player.receiveDamage=()=>{}; 1")
await tick(480)
INFO = "(()=>{const g=__dmh,D=g.descent,R=D.raid,B=g.boss; return JSON.stringify({raid:R&&R.constructor.name, ph:R&&R.ph, cut:R&&R.cut.map(c=>Math.round(c)), boss:B?[B.boss&&B.boss.name,!!B.raidImmune,B.raidSay]:null, nodes:g.enemies.filter(E=>E.hiveNode!=null&&!E.dead).length, shown:g.enemies.filter(E=>E.hiveNode!=null&&E.puppet&&E.puppet.visible).length})})()"
say('host', await H(INFO)); say('mate', await C(INFO))
# the teammate cuts a node; the host cuts the rest
await C("(()=>{const g=__dmh; const N=g.enemies.find(E=>E.hiveNode===2&&!E.dead); g.player.dealDamage(N, 1e9, N.pos, new __THREE.Vector3(0,0,1), false, 1, false); return 1})()")
await tick(60)
say('after mate cuts node 2: host', await H(INFO)); say('mate', await C(INFO))
await H("(()=>{const R=__dmh.descent.raid; for(let k=0;k<5;k++){ const N=R.nodes[k]; if(N&&!N.dead) N.takeHit(1e9,N.pos,new __THREE.Vector3(0,1,0),false);} return 1})()")
await tick(200)
say('down: host', await H(INFO)); say('mate', await C(INFO))
await C("(()=>{const g=__dmh,B=g.boss; g.player.dealDamage(B, B.maxHealth*0.1, B.pos, new __THREE.Vector3(0,0,1), false, 1, false); return 1})()")
await tick(60)
say('brain after mate 10%: host', await H("+(__dmh.boss.health/__dmh.boss.maxHealth).toFixed(3)"), 'mate', await C("+(__dmh.boss.health/__dmh.boss.maxHealth).toFixed(3)"))
await H("(()=>{const g=__dmh,B=g.boss; for(let i=0;i<40&&!B.dead;i++) B.takeHit(B.maxHealth,B.pos,new __THREE.Vector3(0,1,0),false); return B.dead})()")
await tick(240)
DONE = "(()=>{const g=__dmh,D=g.descent; return JSON.stringify({cleared:D.cleared, lv:__meta.Meta.levelsCleared(), ph:D.raid&&D.raid.ph})})()"
say('host end', await H(DONE)); say('mate end', await C(DONE))
