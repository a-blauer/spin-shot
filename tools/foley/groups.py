"""Which job a sound has in the mix (render.py --stems, mixrep.py)."""
G = dict(
 hit='HitMarker HitFlesh HitFlesh2 Headshot Crit Kill HitWall HitWood Ricochet Blunt Spark Clank',
 death='EnemyDie Gib Splat',
 voice='Groan0 Groan1 Groan2 Groan3 Wings Snarl',
 attack='Attack Spit Screech',
 steps='Stomp Tramp',
 foley='Jump AirJump Dash AimIn AimOut Switch Rack MagIn MagOut ShellIn ShellDrop HullDrop Swing SwingBig Blade Slide Wallrun Chain Saw Grapple',
 me='Hurt Heartbeat Shield ShieldBreak Lose Revive',
 reward='Coin Cash PowerUp LevelUp Upgrade Luck Pickup Part Fit Unfit Win Clear Jackpot RoundStart RoundEnd Phase Enter Buy Bench UISelect UIMove SlotTick SlotPull SlotStop',
 boom='Explosion Slam Zap Frost Flame PowderBoom Energy Plasma Beam')
M = {'S_' + n: g for g, L in G.items() for n in L.split()}
import re
ACC = {(n, float(v), float(p)) for n, v, p in re.findall(r"snd: \['(S_\w+)', ([\d.]+), ([\d.]+)\]", open('/home/claude/dmh-web/src/feel.js').read())}   # what a gun adds to its hits (feel.js)
SKIP = {'S_Deny', 'S_Dry'}   # the bot leans on keys that are not ready; nobody does that
def group(e):
    k, n = e[1], e[2]
    if k == 'g': return 'gun' if not e[5] else 'mate'
    if k in 'al': return 'air'
    if k == 'm': return 'music'
    if k in 'dk' or n in SKIP: return None
    if k == 'w' and (n, round(e[3], 3), round(e[4], 3)) in ACC: return 'hit'
    if n[:6] == 'S_Step' or n == 'S_Land': return 'foley' if k == 'p' else 'steps'
    if k == 'w' and M.get(n) == 'foley': return 'attack' if n in ('S_Dash', 'S_Swing', 'S_SwingBig', 'S_Blade', 'S_Chain', 'S_Saw') else 'place'
    return M.get(n, 'place')
