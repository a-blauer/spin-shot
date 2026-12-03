await H("__dmh.descent.setLevel(2); __dmh.descent.enter(1); 1")
await tick(200)
for f in (H, C): await f("(()=>{const g=__dmh; g.toSpawn=g.spawned; return 1})()")
await H("(()=>{const g=__dmh; for(const E of g.enemies) if(!E.dead) E.takeHit(1e9,E.pos,new __THREE.Vector3(0,1,0),false); g.player.receiveDamage=()=>{}; return 1})()")
await tick(60)
ST = "(()=>{const g=__dmh,P=g.player; return JSON.stringify({dead:P.dead,downed:!!P.downed,bleed:Math.round(P.bleed||0),rp:+(P.reviveP||0).toFixed(2),hp:Math.round(P.health),spec:g.net.spec?g.net.spec.name:null,cam:g.camera.position.toArray().map(Math.round)})})()"
await C("(()=>{const P=__dmh.player; P.invuln=0; P.safeT=0; P.overshield=0; P.receiveDamage(99999, null, false); return 1})()")
await tick(30)
# 1. revive by standing close, nothing held
await H("(()=>{const g=__dmh,P=g.player,G=[...g.net.ghosts.values()][0]; P.pos.copy(G.pos); P.pos.x+=90; P.vel.set(0,0,0); return 1})()")
await tick(240)
say('stood close 4s: mate', await C(ST))
# 2. down again, nobody comes: bleeds out, then spectates
await H("(()=>{const g=__dmh,P=g.player; P.pos.x+=1500; return 1})()")
await tick(20)
await C("(()=>{const P=__dmh.player; P.invuln=0; P.safeT=0; P.overshield=0; P.receiveDamage(99999, null, false); P.bleed=1.5; return 1})()")
await tick(200)
say('bled out: mate', await C(ST)); say('host pos', await H("JSON.stringify(__dmh.player.pos.toArray().map(Math.round))"))
await C("window.__dmhHold=false; 1"); await asyncio.sleep(2.5); await shot('mate', 's214_spectate'); await C("window.__dmhHold=true; 1")
