await H("__dmh.descent.setLevel(5); __dmh.descent.enter(1); 1")
await tick(120)
for f in (H, C): await f("__dmh.player.receiveDamage=()=>{}; 1")
await H("(()=>{const g=__dmh,D=g.descent; g.toSpawn=g.spawned; for(const E of g.enemies) E.dead=true; D.bossPick=[31]; D.spawnBoss(); const P=g.player; const E=g.spawnEnemy(g.map.enemies[0], P.pos.clone().add(new __THREE.Vector3(400,0,300)), true, -1, 1, 1, 0, false); return g.boss.boss.name})()")
await tick(420)
INFO = "(()=>{const g=__dmh; const B=g.boss, L=g.enemies.find(e=>e.elite&&!e.dead&&!e.isBoss); return JSON.stringify({boss:B?[Math.round(B.health),Math.round(B.maxHealth)]:null, elite:L?[L.eliteName(),Math.round(L.health),Math.round(L.maxHealth),L.champion?'champ':'']:null})})()"
say('host', await H(INFO)); say('mate', await C(INFO))
# the teammate shoots the boss for 5% of its real health; watch the teammate's bar over the next second and a half
fr = []
await C("(()=>{const g=__dmh,B=g.boss; g.player.dealDamage(B, B.maxHealth*0.05, B.pos, new __THREE.Vector3(0,0,1), false, 1, false); return 1})()")
for i in range(8):
    fr.append(await C("+(__dmh.boss.health/__dmh.boss.maxHealth).toFixed(3)")); await tick(12)
say('mate boss bar after its own 5% hit, every 0.2 s:', fr, '| host:', await H("+(__dmh.boss.health/__dmh.boss.maxHealth).toFixed(3)"))
# the host hurts the elite: the teammate's bar should pick it
await H("(()=>{const g=__dmh,L=g.enemies.find(e=>e.elite&&!e.dead&&!e.isBoss); L.takeHit(L.maxHealth*0.3, L.pos, new __THREE.Vector3(0,0,1), false); return 1})()")
await tick(40)
await C("window.__dmhHold=false; 1"); await asyncio.sleep(2.5); await shot('mate', 's216_elite_mate'); await C("window.__dmhHold=true; 1")
