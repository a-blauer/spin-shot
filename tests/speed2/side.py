# side.py DIST KEY [ONLY] : (NOTES 615) what else happens in a fight besides the shooting: level-ups, loot of every kind dropped and taken, saving, notices, being hit. Each is done three times in the game's own loop (loading screen and all);
# the longest picture in the half second after it, and its own share. env MIN=9: only what is longer
import asyncio, sys, os, re, json, http.server, threading, functools, collections
from playwright.async_api import async_playwright
D, KEY = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] else None
src = open('/tmp/perf/hitch.py').read(); STUB = re.search(r'STUB = """(.*?)"""', src, re.S).group(1); WAIT = re.search(r'await pg\.wait_for_function\("(\(\(\)=>\{const g=window\.__dmh,c=.*?)", timeout', src, re.S).group(1)
ACTS = r"""(()=>{const g=()=>__dmh,P=()=>__dmh.player,V=__THREE.Vector3,M=__Meta,at=(d=260,h=40)=>{const p=P(),f=new V(-Math.sin(p.yaw),0,-Math.cos(p.yaw));return p.pos.clone().addScaledVector(f,d).add(new V(0,h,0));};
 const gun=()=>{const W=P().cur||P().weapon;return (W&&(W.def&&W.def.name||W.name))||'Copperhead';},loot=(L)=>g().pickups.spawn('Loot',at(300+Math.random()*120),L),take=(L)=>{try{__lootGrant(P(),L);}catch(e){window.__aerr=(window.__aerr||'')+' '+e;}};
 const mods=['rate','reload','mag','crit','pierce','fire','shock','adren','air','ice'],jw=Object.keys(window.__jewels?__jewels():{}),J=(i)=>{const K=window.__JW;return K[i%K.length];};
 return {
  'gun level up':(i)=>M.addGunKill('Copperhead',[300,900,2500][i]),
  'gun to level 30':(i)=>{if(!i)M.addGunKill('Copperhead',4e5);else M.addGunKill('Quarter Horse',i===1?4e5:1);},
  'class level up':(i)=>{const c=M.cls?M.cls():'gunslinger';M.addClsXp(c,[4000,9000,20000][i]);},
  'mod drops':(i)=>loot({kind:'mod',id:mods[i],name:'A mod'}),'mod taken':(i)=>take({kind:'mod',id:mods[i],name:'A mod'}),
  'jewelry drops':(i)=>loot({kind:'jewel',it:{b:J(i*7),x:0},name:'A ring'}),'jewelry taken':(i)=>take({kind:'jewel',it:{b:J(i*7),x:0},name:'A ring'}),
  'clothes drop':(i)=>loot({kind:'cos',id:['hat:tophat','hat:crown','face:monocle'][i],name:'A hat'}),'clothes taken':(i)=>take({kind:'cos',id:['hat:tophat','hat:crown','face:monocle'][i],name:'A hat'}),
  'gun drops':(i)=>loot({kind:'gun',id:['Tesla Coil','Buzzsaw','Thumper'][i],name:'A gun'}),'gun taken':(i)=>take({kind:'gun',id:['Tesla Coil','Buzzsaw','Thumper'][i],name:'A gun'}),
  'shard drops':(i)=>loot({kind:'shard',n:1,name:'Psiloshard'}),'shard taken':(i)=>take({kind:'shard',n:1,name:'Psiloshard'}),
  'xp ball drops':(i)=>loot({kind:'xp',id:i,name:'XP ball'}),'xp ball taken':(i)=>take({kind:'xp',id:i,name:'XP ball'}),
  'ammo drops':()=>g().pickups.spawn('Ammo',at()),'grenade drops':(i)=>g().pickups.spawn('Grenade',at(),i),
  'save':()=>{M.bump&&M.bump('kills',1);M.save();},'toast':(i)=>g().hud.toast('Reward earned: Doorknocker can drop '+i,'#ffd24d'),'banner':(i)=>g().banner('Mastery Level '+(i+3),[1,.8,.2],4),'tip':(i)=>g().hud.tip('Tip number '+i+': a swarm of six weak enemies in a line'),
  'hurt':()=>{const p=P();p.god=g().godMode=false;p.receiveDamage(20,g().enemies[0]||null,true);p.health=p.maxHealth;p.god=g().godMode=true;},'nearly dead':()=>{const p=P();p.health=p.maxHealth*0.15;setTimeout(()=>{p.health=p.maxHealth;},400);},
  'crit kills':()=>{const L=g().enemies.filter(E=>!E.dead&&!E.isBoss).slice(0,10);for(const E of L)E.takeHit(1e9,E.pos.clone(),new V(0,1,0),true);},
  'reload':()=>{const p=P();p.ammo&&(p.ammo[p.slot||0]=3);p.reload&&p.reload();},'swap':()=>{const p=P();p.swap?p.swap():p.switchWeapon&&p.switchWeapon();},
  'spell':(i)=>{const p=P();try{p.castSpell?p.castSpell(0):p.useSpell&&p.useSpell(0);}catch(e){}},
 };})()"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300])); pg.on('console', lambda q: print('[c]', q.text[:200]) if q.type == 'error' and '403' not in q.text and 'ERR_' not in q.text else None)
        await pg.add_init_script(STUB); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=240000); await pg.wait_for_timeout(int(os.environ.get('TOWN', '3000')))
        await pg.evaluate("""([key])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const n=__levels().find(q=>q.key===key).n;for(let k=1;k<n;k++)M.clearLevel(k);M.setLevelPick(n);__beginRun();}""", [KEY])
        await pg.wait_for_function(WAIT, timeout=300000); await pg.wait_for_timeout(7000)
        print(await pg.evaluate("()=>{const G=__dmh,P=G.player;P.god=G.godMode=true;window.__rec=true;const A=window.__A=" + ACTS + ";window.__JW=window.__JEWEL?Object.keys(__JEWEL):null;setInterval(()=>{P.health=Math.max(P.health,P.maxHealth*0.1);P.dead=P.downed=false;const V=__THREE.Vector3;for(const E of G.enemies)if(!E.dead&&!E.isBoss&&E.pos.distanceTo(P.pos)<900)E.takeHit(1e9,E.pos.clone(),new V(0,1,0),false);},900);return Object.keys(A).length+' things, jewelry '+(window.__JW?window.__JW.length:'not known');}"))
        names = ONLY or await pg.evaluate("()=>Object.keys(__A)"); base = None; out = []
        for n in ['(nothing)'] + names:
            r = []
            for i in range(3):
                v = await pg.evaluate("""([n,i])=>new Promise(r=>{const a=__fr.length;let own=0;requestAnimationFrame(()=>{const t=performance.now();window.__aerr='';if(n!=='(nothing)')try{__A[n](i);}catch(e){window.__aerr=String(e).slice(0,90);}own=performance.now()-t;setTimeout(()=>{const L=__fr.slice(a).map(x=>x[1]-x[0]).sort((x,y)=>y-x);r([+own.toFixed(1),+(L[0]||0).toFixed(1),+(L[1]||0).toFixed(1),window.__aerr]);},650);});})""", [n, i]); r.append(v)
            out.append((n, r))
        for n, r in out: print('  %-18s %s %s' % (n, '   '.join('%5.1f own, then %5.1f %5.1f' % (v[0], v[1], v[2]) for v in r), ' '.join(sorted({v[3] for v in r if v[3]}))[:160]))
        await b.close()
    s.shutdown()
asyncio.run(main())
