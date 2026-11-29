# Spell test: every Descent spell at stage 1 and 2, against a crowd, cast the way it is meant to go off.
# Prints per spell: casts that went off, the word shown when one did not, damage done by spells (as a share of a basic
# enemy's health), enemies touched, health healed (% of max), shield gained (% of max), what its timed effect does
# (taken / rate / pierce / free / melee), errors.
#   python3 spells/stest.py TAG [keys|all] [stages] [port-script]
import json, sys, subprocess, re
tag = sys.argv[1]
keys = sys.argv[2] if len(sys.argv) > 2 else 'all'
stages = sys.argv[3] if len(sys.argv) > 3 else '1,2'
runner = sys.argv[4] if len(sys.argv) > 4 else 'shot_fl.py'
cls = sys.argv[5] if len(sys.argv) > 5 else ''
setup = r"""(()=>{const g=__dmh,D=g.descent,P=g.player;g.godMode=true;g.tip=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);if(D.room!==1){D.enter(1);__sim(5);}
for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned+1e6;g.spawnTimer=1e9;g.phase='Round';D.cleared=false;__sim(10);
window.__errs=[];const oe=console.error;console.error=(...a)=>{window.__errs.push(String(a[0]&&a[0].stack||a[0]).slice(0,300));oe(...a);};
window.__dmg=0;window.__hitSet=new Set();window.__healed=0;const dd=P.dealDamage.bind(P);P.dealDamage=(E,b,at,dir,h,pc,fp,...r)=>{const v=dd(E,b,at,dir,h,pc,fp,...r);if(fp&&window.__counting){window.__dmg+=v||0;window.__hitSet.add(E);}return v;};
const hh=P.heal.bind(P);P.heal=(a)=>{const b=P.health;hh(a);if(window.__counting)window.__healed+=Math.max(0,P.health-b);};
const ch=P.combatHeal.bind(P);P.combatHeal=(a)=>{const b=P.health;const v=ch(a);if(window.__counting)window.__healed+=Math.max(0,P.health-b);return v;};
P.giveWeapon(7);P.giveWeapon(2);__sim(20);window.__home=P.pos.clone();window.__yaw=P.yaw;
window.__crowd=(n,near)=>{for(const E of g.enemies){E.dead=true;E.remove=true;}__sim(2);const d=new (g.camera.position.constructor)();g.camera.getWorldDirection(d);d.y=0;d.normalize();
  for(let i=0;i<n;i++){const r=near?150+(i%4)*40:320+(i%5)*140, a=near?i/n*6.283:((i/5|0)-1)*0.35+(i%2?0.12:-0.12);const p=P.pos.clone().add(new (d.constructor)(d.x*Math.cos(a)-d.z*Math.sin(a),0,d.x*Math.sin(a)+d.z*Math.cos(a)).multiplyScalar(r));p.y=P.pos.y;
    const E=g.spawnEnemy(0,p,false,-1,1,40);if(E){E.emerging=false;E.emerge=0;E.burrowed=false;}}
  __sim(30);for(const E of g.enemies){E.emerging=false;}};
window.__one=(key,st)=>{const sp=__SPELLS[key];const B0=P.spells;g.scene.remove(B0.root);B0.room();P.spells=new B0.constructor(P);for(let k=0;k<st;k++)P.spells.add(key);
  P.pos.copy(window.__home);P.vel.set(0,0,0);P.yaw=window.__yaw;P.pitch=-0.25;P.refillAll();P.health=P.maxHealth;P.overshield=0;if(P.wield)P.setWield(false);g.phase='Round';D.cleared=false;
  __crowd(14,sp.on==='hurt');window.__dmg=0;window.__hitSet=new Set();window.__healed=0;window.__counting=true;const e0=window.__errs.length;let casts=0;const why=[];let fx='';let sh=0;
  const look=()=>{const B=P.spells;const s=[];if(B.taken()<1)s.push('taken '+B.taken().toFixed(2));if(B.rate()>1)s.push('rate '+B.rate().toFixed(2));if(B.pierce())s.push('pierce '+B.pierce());if(B.free())s.push('free');if(B.meleeMult()>1)s.push('melee x'+B.meleeMult());if(s.length)fx=s.join(' ');};
  const cast=()=>{const s0=P.overshield;const ok=P.spells.cast(0);if(ok)casts++;else why.push(P.spells.ui[0].note||'cd');sh+=Math.max(0,P.overshield-s0);__sim(2);look();};
  try{
    if(sp.kind==='active'){
      if(sp.heal)P.health=P.maxHealth*0.3;
      cast();__sim(150,(i)=>({fire:i%40<25}));look();P.spells.cd[key]=0;P.pos.copy(window.__home);P.vel.set(0,0,0);P.yaw=window.__yaw;P.pitch=-0.25;__crowd(10);if(sp.heal)P.health=P.maxHealth*0.3;
      cast();__sim(220,(i)=>({fire:i%40<25}));
      if(key==='bloodrage'||key==='whirlwind'||key==='haymaker'){P.meleeCd=0;P.meleeSwing(false);__sim(30);}
    } else if(sp.on==='timer'){ __sim(320,(i)=>({fire:i%40<25}));casts=-1;P.pos.copy(window.__home);P.vel.set(0,0,0);__crowd(10);__sim(220);
    } else if(sp.on==='hurt'){ P.spells.onHurt(5);casts+=P.spells.ready(key)?0:1;__sim(60);P.spells.cd[key]=0;P.spells.onHurt(5);casts+=P.spells.ready(key)?0:1;__sim(60);
    } else if(sp.on==='low'){ P.health=P.maxHealth*0.2;__sim(4);casts+=P.spells.ready(key)?0:1;look();for(let k=0;k<4;k++){P.meleeCd=0;P.meleeSwing(false);__sim(25);}look();
    } else if(sp.on==='reload'){ P.slot.ammo=1;P.startReload();fx='reloadT '+(P.reloading?P.reloadT.toFixed(2):'done');casts+=P.spells.ready(key)?0:1;__sim(3);look();__sim(30,{fire:true});
    } else if(sp.on==='grenade'){ for(let k=0;k<2;k++){P.grenades.push(0);P.grenadeCd=0;P.throwGrenade();__sim(160);casts+=P.spells.ready(key)?0:1;P.spells.cd[key]=0;} }
  }catch(x){window.__errs.push('THROW '+String(x&&x.stack||x).slice(0,400));}
  window.__counting=false;const R=P.spells.ref();return [key,st,casts,why.join('/'),+(window.__dmg/R).toFixed(1),window.__hitSet.size,Math.round(window.__healed/P.maxHealth*100),Math.round(sh/P.maxHealth*100),fx,window.__errs.slice(e0)];};
return 'ok '+g.enemies.length+' '+P.cls.id})()"""
steps = [{"js": setup}]
src = open('/home/claude/dmh-web/src/spells.js').read()
allk = re.findall(r"\{ key: '([a-z0-9]+)'", src)
ks = allk if keys == 'all' else keys.split(',')
for k in ks:
    for st in [int(x) for x in stages.split(',')]:
        steps.append({"js": f"JSON.stringify(__one('{k}',{st}))"})
q = "&map=6&dest=market" + (f"&cls={cls}" if cls else '')
json.dump({"w": 640, "h": 360, "query": q, "steps": steps}, open(f'/tmp/st_{tag}.json', 'w'))
r = subprocess.run(['timeout', '7000', 'python3', runner, f'/tmp/st_{tag}.json'], capture_output=True, text=True, cwd='/home/claude/dmh-test')
out = [l[4:] for l in r.stdout.splitlines() if l.startswith('js> ')]
rows = []
for l in out[1:]:
    try: rows.append(json.loads(json.loads(l)) if l.startswith('"') else json.loads(l))
    except Exception: rows.append(l)
json.dump(rows, open(f'/tmp/st_{tag}.out.json', 'w'))
print(out[0] if out else 'NO OUTPUT')
for x in rows: print(x)
errs = [l for l in r.stdout.splitlines() if 'pageerror' in l or '[error]' in l]
print('page errors:', len(errs)); print('\n'.join(errs[:12]))
if not out: print(r.stdout[-3000:], r.stderr[-2000:])
