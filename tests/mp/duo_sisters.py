# (NOTES 234) the Graft Sisters with two players: health doubles for two, immunity is judged where the shooter stands, the teammate's hits count, both clear
await H("__dmh.descent.setLevel(23); __dmh.descent.enter(1); 1")
await tick(120)
for f in (H, C): await f("__dmh.player.receiveDamage=()=>{}; 1")
await tick(420)
INFO = "(()=>{const g=__dmh,D=g.descent,R=D.raid; if(!R||!R.sis) return 'no raid'; const B=R.sis(0),W=R.sis(1); return JSON.stringify({raid:R.constructor.name, ph:R.ph, hp:[B&&Math.round(B.maxHealth),W&&Math.round(W.maxHealth)], pc:R.hpS.map(v=>+v.toFixed(3)), say:g.boss&&g.boss.raidSay})})()"
say('host', await H(INFO)); say('mate', await C(INFO))
await H("(()=>{const R=__dmh.descent.raid; R.addT=1e9; R.atk=[1e9,1e9]; R.atk2=[1e9,1e9]; return 1})()")
PUT = "(()=>{const g=__dmh,R=g.descent.raid; g.player.pos.copy(R.w(%s,%s,80)); g.player.vel.set(0,0,0); return 1})()"
HIT = "(()=>{const g=__dmh,R=g.descent.raid,E=R.sis(%d); return g.player.dealDamage(E, E.maxHealth*0.1, E.pos, new __THREE.Vector3(0,0,1), false, 1, false)?1:0})()"
# host stands west (can hurt Wither), mate stands east (can hurt Bloom)
await H(PUT % (-2000, 0)); await C(PUT % (2000, 0)); await tick(30)
await C(HIT % 0); await C(HIT % 1); await tick(60)
say('mate in the east hit both: host', await H(INFO))
await H(HIT % 0); await H(HIT % 1); await tick(60)
say('host in the west hit both: host', await H(INFO)); say('mate', await C(INFO))
await H("(()=>{const R=__dmh.descent.raid,B=R.sis(0),W=R.sis(1); B.health=B.maxHealth*0.2; W.health=W.maxHealth*0.2; return 1})()")
await tick(240)
say('open: host', await H(INFO)); say('mate', await C(INFO))
await C(HIT % 1); await tick(60)
say('mate hits Wither in the open: host', await H(INFO))
await H("(()=>{const R=__dmh.descent.raid,B=R.sis(0); for(let i=0;i<60&&!B.dead;i++) B.takeHit(B.maxHealth,B.pos,new __THREE.Vector3(0,1,0),false); return B.dead})()")
await tick(300)
DONE = "(()=>{const g=__dmh,D=g.descent; return JSON.stringify({cleared:D.cleared, lv:__meta.Meta.levelsCleared(), ph:D.raid&&D.raid.ph})})()"
say('host end', await H(DONE)); say('mate end', await C(DONE))
