# (NOTES 231) the Drowned Bell with two players: two on a valve turn it twice as fast, the teammate sees the water fall, can ring the bell, and hurts it
await H("__dmh.descent.setLevel(18); __dmh.descent.enter(1); 1")
await tick(120)
for f in (H, C): await f("__dmh.player.receiveDamage=()=>{}; 1")
await tick(360)
INFO = "(()=>{const g=__dmh,D=g.descent,R=D.raid,B=g.boss; return JSON.stringify({raid:R&&R.constructor.name, ph:R&&R.ph, valve:R&&R.valve.map(v=>+v.toFixed(2)), level:R&&+R.level.toFixed(2), boss:B?[B.boss&&B.boss.name,!!B.raidImmune]:null})})()"
say('host', await H(INFO)); say('mate', await C(INFO))
await H("(()=>{const R=__dmh.descent.raid; R.slamT=1e9; R.lureT=1e9; R.addT=1e9; return 1})()")
PUT = "(()=>{const g=__dmh,R=g.descent.raid; g.player.pos.copy(R.w(%s,%s,80)); g.player.vel.set(0,0,0); return 1})()"
for i in range(14):
    await H(PUT % (2078, 1200)); await C(PUT % (2078, 1200)); await tick(24)
say('both on valve 0 for 4 s: host', await H(INFO)); say('mate', await C(INFO))
for (x, y) in ((-2078, 1200), (0, -2400)):
    for i in range(12):
        await H(PUT % (x, y)); await C(PUT % (x, y)); await tick(24)
say('all three: host', await H(INFO)); say('mate', await C(INFO))
await C("(()=>{const g=__dmh,R=g.descent.raid; const Bz=g.enemies.find(Z=>Z.id===R.bellId); if(!Bz) return 'no bell'; g.player.dealDamage(Bz, 1e9, Bz.pos, new __THREE.Vector3(0,0,1), false, 1, false); return 'rang'})()")
await tick(90)
say('after the mate rings it: host', await H(INFO)); say('mate', await C(INFO))
await C("(()=>{const g=__dmh,B=g.boss; g.player.dealDamage(B, B.maxHealth*0.1, B.pos, new __THREE.Vector3(0,0,1), false, 1, false); return 1})()")
await tick(60)
say('after mate hit 10%: host', await H("+(__dmh.boss.health/__dmh.boss.maxHealth).toFixed(3)"), 'mate', await C("+(__dmh.boss.health/__dmh.boss.maxHealth).toFixed(3)"))
await H("(()=>{const g=__dmh,B=g.boss; for(let i=0;i<40&&!B.dead;i++) B.takeHit(B.maxHealth,B.pos,new __THREE.Vector3(0,1,0),false); return B.dead})()")
await tick(240)
DONE = "(()=>{const g=__dmh,D=g.descent; return JSON.stringify({cleared:D.cleared, lv:__meta.Meta.levelsCleared(), ph:D.raid&&D.raid.ph})})()"
say('host end', await H(DONE)); say('mate end', await C(DONE))
