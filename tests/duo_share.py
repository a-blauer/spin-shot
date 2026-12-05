await H("__dmh.descent.setLevel(2); __dmh.descent.enter(1); 1")
await tick(200)
for f in (H, C): await f("__dmh.player.receiveDamage=()=>{}; 1")
STAT = "(()=>{const g=__dmh,P=g.player,M=__meta.Meta; const I=M.gunLevelInfo(P.W.name); return JSON.stringify({kills:P.kills|0,gameKilled:g.killed,spores:M.spores(),gun:P.W.name,gunLv:I.level,gunInto:Math.round(I.into),clsXp:(M.classXp?M.classXp(M.cls&&M.cls()):null),dmg:Math.round(P.dmgAll||0),loot:g.pickups.list.filter(k=>k.loot).length,mods:(P.modsRun||[]).length, alive:g.enemies.filter(e=>!e.dead).length})})()"
say('before H', await H(STAT)); say('before C', await C(STAT))
KILL = "(()=>{const g=__dmh,P=g.player; let n=0; for(const E of g.enemies){ if(E.dead||E.emerging||E.isBoss) continue; if(n>=%d) break; if((E.eid||E.id||0)%%2!==%d) continue; P.dealDamage(E, 1e7, E.pos, new __THREE.Vector3(0,0,1), false, 1, false); n++; } return n})()"
for r in range(5):
    a = await H(KILL % (5, 0)); await tick(40)
say('host killed: H', await H(STAT)); say('host killed: C', await C(STAT))
for r in range(5):
    b = await C(KILL % (5, 1)); await tick(40)
say('client killed: H', await H(STAT)); say('client killed: C', await C(STAT))
