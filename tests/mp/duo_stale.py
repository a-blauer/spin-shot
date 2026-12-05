await H("__dmh.descent.setLevel(2); __dmh.descent.enter(1); 1")
await tick(120)
for f in (H, C): await f("__dmh.player.receiveDamage=()=>{}; 1")
await H("__dmh.descent.cleared=true; 1")
await tick(30)
say('cleared', await H("!!__dmh.descent.cleared"), 'ghosts', await H("__dmh.net.ghosts.size"))
await H("__dmh.descent.ready('host'); 1")
say('after host at door: done', await H("!!__dmh.descent.done"), 'need', await H("JSON.stringify(__dmh.descent.need())"))
# the mate's tab freezes: no more presence, but the room still lists it
await C("(()=>{const n=__dmh.net; clearInterval(n.hbT); n.room.presence=()=>Promise.resolve(); window.__dmhFrozen=1; return 1})()")
import time
t0=time.time()
while time.time()-t0 < 24:
    await H("__sim(6,{})"); await asyncio.sleep(0.25)
say('after 24 s: ghosts', await H("__dmh.net.ghosts.size"), 'stale', await H("__dmh.net.stale.size"), 'done', await H("!!__dmh.descent.done"), 'lobby', await H("__dmh.net.lobbyList().length"))
