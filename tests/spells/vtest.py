# Spell stills: each spell (full power by default) set off in front of a frozen crowd, caught mid-effect, HUD hidden.
#   python3 spells/vtest.py TAG [keys|all] [stage] [hud]
import json, sys, subprocess, re
tag = sys.argv[1]
keys = sys.argv[2] if len(sys.argv) > 2 else 'all'
stage = int(sys.argv[3]) if len(sys.argv) > 3 else 2
hud = len(sys.argv) > 4 and sys.argv[4] == 'hud'
runner = 'shot_fl.py'
src = open('/home/claude/dmh-web/src/spells.js').read()
allk = re.findall(r"\{ key: '([a-z0-9]+)'", src)
ks = allk if keys == 'all' else keys.split(',')
# frames to run after casting, camera pitch, and anything to do first
ACT = {
  'fireball': (12, -0.04), 'chain': (4, -0.04), 'nova': (8, -0.3), 'knives': (8, -0.04), 'boomerang': (16, -0.04), 'mend': (30, -0.2), 'thorns': (10, -0.3), 'flash': (26, -0.15),
  'wisps': (24, -0.1), 'ward': (6, -0.2), 'spikes': (30, -0.12), 'ram': (24, -0.15), 'hook': (40, 0.05), 'cloud': (12, 0.3), 'saws': (30, -0.35), 'totem': (40, -0.12), 'stone': (8, -0.2), 'chains': (20, -0.15),
  'orb': (50, -0.06), 'inferno': (30, -0.3), 'second': (8, -0.2), 'overcharge': (30, -0.04), 'timewarp': (30, -0.2), 'bell': (40, 0.2), 'tornado': (70, -0.05), 'blackhole': (80, -0.5), 'orbital': (60, -0.1),
  'frenzy': (30, -0.04), 'meteors': (90, -0.05), 'dragon': (60, 0.25), 'quickhands': (4, -0.04), 'fan': (20, -0.04), 'ricochet': (30, -0.04), 'highnoon': (30, -0.04), 'haymaker': (10, -0.12), 'whirlwind': (25, -0.35),
  'battlecry': (8, -0.25), 'bloodrage': (8, -0.2), 'hornets': (30, -0.04), 'mines': (70, -0.45), 'repair': (40, 0), 'tesla': (60, 0), 'snare': (50, -0.3), 'rail': (3, 0.12), 'owl': (40, 0.2), 'eagle': (20, -0.04),
  'cluster': (75, -0.15), 'napalm': (60, -0.15), 'mortar': (75, -0.1), 'carpet': (55, 0.5),
}
NEAR = ['nova', 'thorns', 'saws', 'whirlwind', 'battlecry', 'haymaker', 'stone', 'inferno', 'bell']
setup = r"""(()=>{const g=__dmh,D=g.descent,P=g.player;g.godMode=true;g.tip=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);if(D.room!==1){D.enter(1);__sim(5);}
for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned+1e6;g.spawnTimer=1e9;g.phase='Round';D.cleared=false;__sim(10);g.hud.helpT=-5;""" + ("" if hud else "g.hud.draw=()=>{};g.hud.cv.style.visibility='hidden';") + r"""
P.giveWeapon(7);P.giveWeapon(2);__sim(20);window.__home=P.pos.clone();window.__yaw=P.yaw;
window.__crowd=(n)=>{for(const E of g.enemies){E.dead=true;E.remove=true;}__sim(2);const d=new (g.camera.position.constructor)();g.camera.getWorldDirection(d);d.y=0;d.normalize();
  for(let i=0;i<n;i++){const r=(window.__near?190:420)+(i%5)*(window.__near?110:170), a=((i/5|0)-1)*0.32+(i%2?0.1:-0.1);const p=P.pos.clone().add(new (d.constructor)(d.x*Math.cos(a)-d.z*Math.sin(a),0,d.x*Math.sin(a)+d.z*Math.cos(a)).multiplyScalar(r));p.y=P.pos.y;
    const E=g.spawnEnemy(0,p,false,-1,1,60);if(E){E.emerging=false;E.emerge=0;E.burrowed=false;E.baseSpeed=0;}}
  __sim(20);for(const E of g.enemies){E.emerging=false;}};
return 'ok'})()"""
steps = [{"js": setup}]
for k in ks:
    fr, pitch = ACT.get(k, (30, -0.05))
    near = 'true' if k in NEAR else 'false'
    js = (f"window.__dmhHold=false;(()=>{{const g=__dmh,P=g.player,D=g.descent;const B0=P.spells;g.scene.remove(B0.root);B0.room();P.spells=new B0.constructor(P);for(let s=0;s<{stage};s++)P.spells.add('{k}');"
          f"P.pos.copy(window.__home);P.vel.set(0,0,0);P.yaw=window.__yaw;P.refillAll();P.setWield&&P.wield&&P.setWield(false);g.phase='Round';D.cleared=false;P.pitch={pitch};window.__near={near};__crowd(14);__sim(10);P.health=P.maxHealth*0.4;"
          f"const sp=__SPELLS['{k}'];let ok='';if(sp.kind==='active')ok=P.spells.cast(0)+' '+P.spells.ui[0].note;else if(sp.on==='hurt')P.spells.onHurt(5);else if(sp.on==='low'){{P.health=P.maxHealth*0.2;}}else if(sp.on==='reload'){{P.slot.ammo=1;P.startReload();}}else if(sp.on==='grenade'){{P.grenades.push(0);P.grenadeCd=0;P.throwGrenade();}}"
          f"__sim({fr},(i)=>({{fire:['overcharge','frenzy','ricochet','eagle','quickhands'].includes('{k}')}}));window.__dmhHold=true;return '{k} '+ok}})()")
    steps.append({"js": js}); steps.append({"wait": 120, "shot": f"sv_{tag}_{k}"})
json.dump({"w": 800, "h": 450, "query": "&map=6&dest=market", "steps": steps}, open(f'/tmp/sv_{tag}.json', 'w'))
r = subprocess.run(['timeout', '3000', 'python3', runner, f'/tmp/sv_{tag}.json'], capture_output=True, text=True, cwd='/home/claude/dmh-test')
print('\n'.join(l for l in r.stdout.splitlines() if l.startswith('js>'))[:4000])
from PIL import Image, ImageDraw
ims = []
for k in ks:
    try: im = Image.open(f'/home/claude/dmh-test/out/sv_{tag}_{k}.png').convert('RGB').resize((400, 225))
    except Exception: continue
    d = ImageDraw.Draw(im); d.rectangle([0, 0, 100, 16], fill=(0, 0, 0)); d.text((4, 2), k, fill=(255, 255, 0)); ims.append(im)
for i in range(0, len(ims), 9):
    sheet = Image.new('RGB', (1200, 675))
    for j, im in enumerate(ims[i:i + 9]): sheet.paste(im, ((j % 3) * 400, (j // 3) * 225))
    sheet.save(f'/home/claude/dmh-test/out/sv_{tag}_sheet{i // 9}.png'); print('sheet', i // 9)
