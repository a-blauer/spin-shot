# Item stills: each room chest item at full power, set off in front of a crowd, frozen mid-effect.
#   python3 items/vtest.py TAG [keys|all] [stage] [port-script]
import json, sys, subprocess, re
from PIL import Image, ImageDraw
tag = sys.argv[1]; keys = sys.argv[2] if len(sys.argv) > 2 else 'all'; stage = int(sys.argv[3]) if len(sys.argv) > 3 else 2
runner = sys.argv[4] if len(sys.argv) > 4 else 'shot_fl.py'
src = open('/home/claude/dmh-web/src/items.js').read()
ALL = re.findall(r"\{ key: '([a-z0-9]+)'", src)
ks = ALL if keys == 'all' else keys.split(',')
PER = {'top': 6, 'flare': 10, 'cloud': 2.5, 'betty': 5, 'lance': 4, 'boomerang': 3, 'pinwheel': 8, 'hook': 6, 'mortar': 4, 'orb': 8, 'inferno': 10, 'chains': 6, 'ram': 10,
       'orbital': 12, 'tesla': 15, 'blizzard': 15, 'bell': 10, 'spikes': 12, 'tornado': 12, 'meteors': 15}
# what sets each one off, and how many frames to run before the still; pitch for the camera
ACT = {
  'arc': ("__sim(70,{fire:true});", 2, 0), 'shards': ("P.S.CritChance=(P.S.CritChance||0)+1;__sim(40,{fire:true});", 1, 0), 'thorns': ("P.items.onHurt(5);", 9, -0.25),
  'nova': ("P.slot.ammo=1;P.startReload();", 8, -0.2), 'firedash': ("__sim(1,{dash:1,fwd:1});__sim(30,{fwd:1});P.yaw+=Math.PI;", 4, -0.25), 'knives': ("P.meleeCd=0;P.meleeSwing(false);", 6, 0),
  'hotmag': ("P.slot.ammo=1;P.startReload();", 38, -0.1), 'rockets': ("__sim(60,{fire:true});", 3, 0), 'top': ("", 22, -0.05), 'flare': ("", 30, -0.05),
  'slidekick': ("__sim(1,{slide:1,fwd:1,sprint:true});", 10, -0.1), 'seeds': ("__sim(40,{fire:true});", 62, -0.1), 'wisps': ("__sim(40);", 1, -0.3), 'sticky': ("P.grenades.push(0);P.grenadeCd=0;P.throwGrenade();", 30, -0.05),
  'drone': ("__sim(30,{fire:true});", 2, 0.05), 'saws': ("__sim(20);", 1, -0.45), 'rungun': ("__sim(1,{slide:1,fwd:1,sprint:true});__sim(10,{slideHeld:true,fwd:1,fire:true});", 3, 0),
  'cluster': ("P.grenades.push(0);P.grenadeCd=0;P.throwGrenade();", 92, -0.05), 'hammer': ("__sim(50,{fire:true});", 4, 0), 'cloud': ("__sim(10);", 4, 0.18), 'betty': ("__sim(30);", 1, -0.4),
  'marks': ("P.items.ability();__sim(250,{fire:true});", 10, 0), 'spores': ("P.items.onHurt(5);", 20, -0.2), 'lance': ("", 6, 0), 'boomerang': ("", 18, 0), 'pinwheel': ("", 70, -0.05), 'hook': ("", 34, 0.1),
  'phantom': ("__sim(30,{fire:true});", 2, 0), 'mortar': ("__sim(250,{fire:true});", 40, 0), 'overcharge': ("P.items.ability();__sim(40,{fire:true});", 2, 0), 'bladewave': ("P.setWield(true);__sim(25);P.meleeCd=0;P.meleeSwing(false);", 10, -0.05),
  'blackhole': ("P.grenades.push(0);P.grenadeCd=0;P.throwGrenade();", 120, 0), 'orb': ("", 50, 0), 'inferno': ("", 22, -0.2), 'owl': ("__sim(100);", 30, 0.12), 'swapburst': ("P.switchTo(P.active===0?1:0);", 18, 0),
  'chains': ("", 12, -0.05), 'ram': ("", 18, -0.1), 'orbital': ("", 40, 0), 'comet': ("__sim(120,{fire:true});", 6, 0), 'tesla': ("", 60, 0), 'wildfire': ("for(const E of g.enemies)if(!E.dead&&Math.random()<0.3)E.applyBurn(50,6);__sim(120);", 1, 0),
  'blizzard': ("", 90, 0), 'bell': ("", 38, 0.15), 'spikes': ("", 22, -0.05), 'tornado': ("", 80, 0.05), 'dragon': ("__sim(150);", 40, 0.15), 'airship': ("__sim(150);", 60, 0.2), 'meteors': ("", 70, 0.08),
  'frenzy': ("P.items.st.fzC=99;__sim(5);", 20, 0),
}
setup = r"""(()=>{const g=__dmh,D=g.descent,P=g.player;g.godMode=true;g.tip=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);if(D.room!==1){D.enter(1);__sim(5);}
for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned+1e6;g.spawnTimer=1e9;g.phase='Round';D.cleared=false;__sim(10);g.hud.helpT=-5;g.hud.draw=()=>{};g.hud.cv.style.visibility='hidden';
P.giveWeapon(7);P.giveWeapon(2);__sim(20);window.__home=P.pos.clone();window.__yaw=P.yaw;
window.__crowd=(n)=>{for(const E of g.enemies){E.dead=true;E.remove=true;}__sim(2);const d=new (g.camera.position.constructor)();g.camera.getWorldDirection(d);d.y=0;d.normalize();
  for(let i=0;i<n;i++){const r=(window.__near?160:330)+(i%5)*(window.__near?110:170), a=((i/5|0)-1)*0.32+(i%2?0.1:-0.1);const p=P.pos.clone().add(new (d.constructor)(d.x*Math.cos(a)-d.z*Math.sin(a),0,d.x*Math.sin(a)+d.z*Math.cos(a)).multiplyScalar(r));p.y=P.pos.y;
    const E=g.spawnEnemy(0,p,false,-1,1,60);if(E){E.emerging=false;E.emerge=0;E.burrowed=false;E.baseSpeed=0;}}
  __sim(20);for(const E of g.enemies){E.emerging=false;}};
return 'ok'})()"""
steps = [{"js": setup}]
for k in ks:
    act, fr, pitch = ACT.get(k, ("", 30, 0))
    per = PER.get(k)
    pre = f"P.items.st['{k}T']={per}-0.02;" if per else ""
    js = (f"window.__dmhHold=false;(()=>{{const g=__dmh,P=g.player,D=g.descent;const R0=P.items;g.scene.remove(R0.root);R0.room();P.items=new R0.constructor(P);for(let s=0;s<{stage};s++)P.items.add('{k}');"
          f"P.pos.copy(window.__home);P.vel.set(0,0,0);P.yaw=window.__yaw;P.refillAll();P.setWield&&P.wield&&P.setWield(false);g.phase='Round';D.cleared=false;P.pitch={pitch};window.__near=['saws','wisps','thorns','slidekick','spores','nova','knives','bladewave','hammer'].includes('{k}');__crowd(14);__sim(20);{pre}{act}__sim({fr});window.__dmhHold=true;return '{k} '+g.enemies.filter(E=>!E.dead).length}})()")
    steps.append({"js": js}); steps.append({"wait": 60, "shot": f"iv_{tag}_{k}"})
json.dump({"w": 800, "h": 450, "query": "&map=6&dest=market", "steps": steps}, open(f'/tmp/iv_{tag}.json', 'w'))
r = subprocess.run(['timeout', '3000', 'python3', runner, f'/tmp/iv_{tag}.json'], capture_output=True, text=True, cwd='/home/claude/dmh-test')
print('\n'.join(l for l in r.stdout.splitlines() if l.startswith('js>'))[:3000])
errs = [l for l in r.stdout.splitlines() if 'pageerror' in l]
print('page errors:', len(errs)); print('\n'.join(errs[:8]))
tw, th = 400, 225
for s in range(0, len(ks), 12):
    chunk = ks[s:s + 12]; S = Image.new('RGB', (tw * 3, (th + 18) * 4), (16, 12, 14)); d = ImageDraw.Draw(S)
    for i, k in enumerate(chunk):
        try: im = Image.open(f'/home/claude/dmh-test/out/iv_{tag}_{k}.png').convert('RGB').resize((tw, th))
        except Exception: continue
        x, y = (i % 3) * tw, (i // 3) * (th + 18); S.paste(im, (x, y + 18)); d.text((x + 4, y + 3), k, fill=(255, 210, 90))
    S.save(f'/tmp/iv_{tag}_{s // 12}.jpg', quality=88)
print('sheets', (len(ks) + 11) // 12)
