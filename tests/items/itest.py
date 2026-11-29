# Item test: every room chest item at stage 1 and 2, against a crowd, with every trigger the items listen for.
# Prints per item: damage done by items (as a share of a basic enemy's health), how many enemies it touched, errors.
#   python3 items/itest.py TAG [keys|all] [stages]
import json, sys, subprocess
tag = sys.argv[1]
keys = sys.argv[2] if len(sys.argv) > 2 else 'all'
stages = sys.argv[3] if len(sys.argv) > 3 else '1,2'
setup = r"""(()=>{const g=__dmh,D=g.descent,P=g.player;g.godMode=true;g.tip=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);if(D.room!==1){D.enter(1);__sim(5);}
for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned+1e6;g.spawnTimer=1e9;g.phase='Round';D.cleared=false;__sim(10);
window.__errs=[];const oe=console.error;console.error=(...a)=>{window.__errs.push(String(a[0]&&a[0].stack||a[0]).slice(0,300));oe(...a);};
window.__dmgItems=0;window.__hitSet=new Set();const dd=P.dealDamage.bind(P);P.dealDamage=(E,b,at,dir,h,pc,fp,...r)=>{const v=dd(E,b,at,dir,h,pc,fp,...r);if(fp&&window.__counting){window.__dmgItems+=v||0;window.__hitSet.add(E);}return v;};
P.giveWeapon(7);P.giveWeapon(2);__sim(20);window.__home=P.pos.clone();window.__yaw=P.yaw;
window.__crowd=(n)=>{for(const E of g.enemies){E.dead=true;E.remove=true;}__sim(2);const d=new (g.camera.position.constructor)();g.camera.getWorldDirection(d);d.y=0;d.normalize();
  for(let i=0;i<n;i++){const r=320+ (i%5)*140, a=((i/5|0)-1)*0.35+(i%2?0.12:-0.12);const p=P.pos.clone().add(new (d.constructor)(d.x*Math.cos(a)-d.z*Math.sin(a),0,d.x*Math.sin(a)+d.z*Math.cos(a)).multiplyScalar(r));p.y=P.pos.y;
    const E=g.spawnEnemy(0,p,false,-1,1,40);if(E){E.emerging=false;E.emerge=0;E.burrowed=false;}}
  __sim(30);for(const E of g.enemies){E.emerging=false;}};
window.__one=(key,st)=>{const R0=P.items;g.scene.remove(R0.root);R0.room();P.items=new R0.constructor(P);for(let k=0;k<st;k++)P.items.add(key);
  P.pos.copy(window.__home);P.vel.set(0,0,0);P.yaw=window.__yaw;P.pitch=0;P.refillAll();if(P.wield)P.setWield(false);g.phase='Round';D.cleared=false;__crowd(14);window.__dmgItems=0;window.__hitSet=new Set();window.__counting=true;const e0=window.__errs.length;
  try{
    __sim(90,{fire:true});P.slot.ammo=1;P.startReload();__sim(40);P.refillAll();
    P.grenades.push(0);P.grenadeCd=0;P.throwGrenade();__sim(150);
    P.items.onHurt(5);__sim(30);
    P.meleeCd=0;P.meleeSwing(false);__sim(30);
    __sim(20,{fwd:1,sprint:true});__sim(1,{dash:1,fwd:1});__sim(25,{fwd:1});__sim(12,{fwd:1,sprint:true});__sim(1,{slide:1,fwd:1,sprint:true});__sim(30,{slideHeld:true,fwd:1,fire:true});P.pos.copy(window.__home);P.vel.set(0,0,0);P.yaw=window.__yaw;__crowd(14);
    if(P.setWield){P.setWield(true);__sim(20);P.meleeCd=0;P.meleeSwing(false);__sim(30);P.setWield(false);__sim(20);}
    P.items.ability();__sim(10,{fire:true});
    P.switchTo(P.active===0?1:0);__sim(40);P.switchTo(P.active===0?1:0);__sim(30);
    for(let k=0;k<12;k++){P.pos.copy(window.__home);P.vel.set(0,0,0);P.yaw=window.__yaw;__crowd(10);__sim(90,(i)=>({fire:i%40<25}));}
  }catch(x){window.__errs.push('THROW '+String(x&&x.stack||x).slice(0,400));}
  window.__counting=false;const R=zhp();return [key,st,+(window.__dmgItems/R).toFixed(1),window.__hitSet.size,window.__errs.slice(e0)];};
window.zhp=()=>{const L=g.enemies.filter(E=>!E.dead);return P.items.ref();};
return 'ok '+g.enemies.length})()"""
steps = [{"js": setup}]
ks = None
if keys == 'all':
    import re
    src = open('/home/claude/dmh-web/src/items.js').read()
    ks = re.findall(r"\{ key: '([a-z0-9]+)'", src)
else:
    ks = keys.split(',')
for k in ks:
    for st in [int(x) for x in stages.split(',')]:
        steps.append({"js": f"JSON.stringify(__one('{k}',{st}))"})
json.dump({"w": 640, "h": 360, "query": "&map=6&dest=market", "steps": steps}, open(f'/tmp/it_{tag}.json', 'w'))
r = subprocess.run(['timeout', '7000', 'python3', 'shot_fl.py', f'/tmp/it_{tag}.json'], capture_output=True, text=True, cwd='/home/claude/dmh-test')
out = [l[4:] for l in r.stdout.splitlines() if l.startswith('js> ')]
rows = []
for l in out[1:]:
    try: rows.append(json.loads(json.loads(l)) if l.startswith('"') else json.loads(l))
    except Exception: rows.append(l)
json.dump(rows, open(f'/tmp/it_{tag}.out.json', 'w'))
print(out[0] if out else 'NO OUTPUT')
for x in rows: print(x)
errs = [l for l in r.stdout.splitlines() if 'pageerror' in l or '[error]' in l]
print('page errors:', len(errs)); print('\n'.join(errs[:12]))
