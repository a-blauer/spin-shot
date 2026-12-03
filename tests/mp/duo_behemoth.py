# (NOTES 228) a Behemoth level with two players: both arrive, both have the fight, the teammate follows the phases and sees the open heart
await H("__dmh.descent.setLevel(6); __dmh.descent.enter(1); 1")
await tick(120)
for f in (H, C): await f("__dmh.player.receiveDamage=()=>{}; 1")
await tick(480)
INFO = "(()=>{const g=__dmh,D=g.descent,R=D.raid,B=g.boss; return JSON.stringify({lvl:D.level&&D.level.key, raid:!!R, ph:R&&R.ph, boss:B?[B.boss&&B.boss.name,Math.round(B.health),Math.round(B.maxHealth),!!B.raidImmune,B.raidSay]:null, hz:g.hazards.list.length})})()"
say('host', await H(INFO)); say('mate', await C(INFO))
await H("__dmh.descent.raid.lit=[1,1,1]; 1")
await tick(300)
say('host open', await H(INFO)); say('mate open', await C(INFO))
await C("(()=>{const g=__dmh,B=g.boss; g.player.dealDamage(B, B.maxHealth*0.1, B.pos, new __THREE.Vector3(0,0,1), false, 1, false); return 1})()")
await tick(60)
say('after mate hit 10%: host', await H("+(__dmh.boss.health/__dmh.boss.maxHealth).toFixed(3)"), 'mate', await C("+(__dmh.boss.health/__dmh.boss.maxHealth).toFixed(3)"))
await H("(()=>{const g=__dmh,B=g.boss; for(let i=0;i<30&&!B.dead;i++) B.takeHit(B.maxHealth,B.pos,new __THREE.Vector3(0,1,0),false); return B.dead})()")
await tick(240)
DONE = "(()=>{const g=__dmh,D=g.descent; return JSON.stringify({cleared:D.cleared, lv:__meta.Meta.levelsCleared(), ph:D.raid&&D.raid.ph})})()"
say('host end', await H(DONE)); say('mate end', await C(DONE))
