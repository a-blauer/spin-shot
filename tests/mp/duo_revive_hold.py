await H("__dmh.descent.setLevel(2); __dmh.descent.enter(1); 1")
await tick(200)
# no enemies in the way
for f in (H, C): await f("(()=>{const g=__dmh; g.toSpawn=0; return 1})()")
await H("(()=>{const g=__dmh; g.toSpawn=g.spawned; for(const E of g.enemies) if(!E.dead) E.takeHit(1e9,E.pos,new __THREE.Vector3(0,1,0),false); return 1})()")
await tick(60)
ST = "(()=>{const g=__dmh,P=g.player; return JSON.stringify({dead:P.dead,downed:!!P.downed,bleed:Math.round(P.bleed||0),rp:+(P.reviveP||0).toFixed(2),hp:Math.round(P.health),phase:g.phase,ghost:[...g.net.ghosts.values()].map(G=>({dead:G.dead,down:G.down,rp:G.rp,rv:G.rv,d:Math.round(G.pos.distanceTo(P.pos))})),rt:!!g.net.reviveTarget})})()"
# the teammate goes down
await C("(()=>{const P=__dmh.player; P.invuln=0; P.safeT=0; P.overshield=0; P.receiveDamage(99999, null, false); return 1})()")
await tick(30)
say('down: mate', await C(ST)); say('down: host', await H(ST))
# the host walks over and holds use
await H("(()=>{const g=__dmh,P=g.player,G=[...g.net.ghosts.values()][0]; P.pos.copy(G.pos); P.pos.x+=80; P.vel.set(0,0,0); return 1})()")
await tick(120, hin='{useHeld:true}')
say('host dbg', await H("(()=>{const g=__dmh,P=g.player; return JSON.stringify({menu:P.menu||null, rv:g.net.rvPeer, useHeld:P.input&&P.input.useHeld, levelDone:!!g.levelDone, victory:!!g.victory})})()"))
say('mate sees', await C("(()=>{const n=__dmh.net; const p=n.room.peers().find(p=>!p.isMe); return JSON.stringify(p.presence)})()"))
say('1s held: mate', await C(ST)); say('1s held: host', await H(ST))
await tick(150, hin='{useHeld:true}')
say('3.5s held: mate', await C(ST)); say('3.5s held: host', await H(ST))
