await H("__dmh.descent.setLevel(2); __dmh.descent.enter(1); 1")
await tick(120)
for f in (H, C): await f("__dmh.player.receiveDamage=()=>{}; 1")
await H("__dmh.toSpawn=70; 1")
ST = "(()=>{const g=__dmh,P=g.player,M=__meta.Meta,D=g.descent; const c=M.cls?M.cls():(P.cls||''); return JSON.stringify({stage:D.stage,depth:D.depth,cleared:!!D.cleared,done:!!D.done,levelDone:!!g.levelDone,clsRounds:M.clsRounds(P.classId||c),cls:P.classId||c,unlocked:M.levelsOpen?M.levelsOpen():(M.levelMax?M.levelMax():null),spores:M.spores(),mods:(P.modsRun||[]).length,kills:P.kills|0,alive:g.enemies.filter(e=>!e.dead).length,rem:g.remaining()})})()"
say('start H', await H(ST)); say('start C', await C(ST))
for r in range(90):
    await H("(()=>{const g=__dmh; for(const E of g.enemies) if(!E.dead&&!E.emerging) E.takeHit(1e9,E.pos,new __THREE.Vector3(0,1,0),false); return 1})()")
    await tick(60)
    if await H("!!__dmh.descent.cleared"): break
say('cleared after rounds', r)
await tick(60)
say('cleared H', await H(ST)); say('cleared C', await C(ST))
await H("__dmh.descent.next(); 1"); await tick(90)
say('done H', await H(ST)); say('done C', await C(ST))
