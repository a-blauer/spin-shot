# jw_rules.py DIST : what each piece of jewelry of NOTES 595 does, measured in the running game at levels 1, 8 and 15 (20 for the plain numbers)
import asyncio, sys, http.server, threading, functools, json
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
XP = [0, 0]
for L in range(1, 20): XP.append(XP[L] + round(250 * 1.32 ** (L - 1) / 10) * 10)
JS = """async([XP])=>{const g=__dmh,P=g.player,M=__meta.Meta,V=__THREE.Vector3,out=[],say=(...a)=>out.push(a.join(' '));window.__dmhHold=true;__metaOff&&0;
 const D=g.descent;D.setLevel(1);D.enter(1);__sim(3,{});P.god=false;g.godMode=false;g.toSpawn=0;for(const E of g.enemies)E.remove=true;__sim(3,{});
 const wear=(b,L)=>{for(const it of M.worn().slice())M.takeOff(it.u);let it=M.jewelOf(b);if(!it){const r=M.addJewel({b});it=r&&r.it||M.jewelOf(b);}it.x=XP[L];M.wear(it.u);P.recompute();return it;};
 const S=P.slot,mag=P.magSize(S);say('gun',P.W.name,'magazine',mag);
 const fake=(o)=>Object.assign({ai:'Walker',pos:P.pos.clone().add(new V(400,0,0)),money:10,has:()=>false,def:{},type:0,burnT:0,slowT:0,bleedT:0,shockT:0},o);
 // Moss Ring
 for(const L of [1,8,15]){wear('r_moss',L);let n=0,back=0;const E=g.spawnEnemy(0,P.pos.clone().add(new V(500,0,0)),false,-1,1,1,0,false);E.health=E.maxHealth=1e12;for(let i=0;i<3000;i++){S.ammo=1;const C={S,freeCrit:true};P.shotCtx=C;n++;const a0=S.ammo;P.dealDamage(E,1,E.pos.clone(),new V(1,0,0),false,0,false);back+=S.ammo-a0;}P.shotCtx=null;E.remove=true;__sim(1,{});say('Moss L'+L,'refund',(back/n).toFixed(3));}
 // Cartridge Hoop
 for(const L of [1,8,15]){wear('n_works',L);P.hoopT=0;let got=[],t0=g.time;S.ammo=1;for(let i=0;i<600;i++){const a=S.ammo;P.jewelKill(fake({}));if(S.ammo>a)got.push([+(g.time-t0).toFixed(1),S.ammo-a]);S.ammo=1;__sim(3,{},1/60);S.ammo=1;}say('Cartridge L'+L,JSON.stringify(got.slice(0,5)));}
 // Horseshoe Hoop
 for(const L of [1,8,15]){wear('n_vale',L);P.mcd=20;for(let i=0;i<10;i++)P.jewelKill(fake({}));say('Horseshoe L'+L,'10 kills take off',(20-P.mcd).toFixed(2));}
 // Hourglass Hoop
 for(const L of [1,8,15]){wear('n_rot',L);const sp=P.spells,k=[...sp.keys()][0];if(!k){say('no spells');break;}sp.cd[k]=20;P.skT=0;sp.hurting=true;P.jewelKill(fake({}));sp.hurting=false;say('Hourglass L'+L,'1 spell kill takes off',(20-sp.cd[k]).toFixed(2));}
 // Lantern Ring
 for(const L of [1,8,15]){wear('r_lantern',L);P.castReloadT=0;const sp=P.spells,ks=[...sp.keys()];S.ammo=0;S.reserve=500;const t=g.time;let hit=0;const k=ks[0];if(!k){say('no spells');break;}sp.go(k);say('Lantern L'+L,'reloaded',S.ammo>0,'next in',(P.castReloadT-t).toFixed(1));}
 // Last Candle Hoop
 for(const L of [1,20]){wear('n_candle',L);P.candleT=0;P.dead=false;P.invuln=0;P.overshield=0;P.health=P.maxHealth;const hurt=()=>{P.invuln=0;P.overshield=0;P.health=P.maxHealth*0.3;P.receiveDamage(P.maxHealth*0.1+(P.stat('Armor')||0),null,false,0,0,false,'test');return +(P.health/P.maxHealth).toFixed(2);};const a=hurt(),b=hurt();g.time+=121;const c=hurt();say('Candle L'+L,'first',a,'again at once',b,'two minutes later',c);P.health=P.maxHealth;}
 // Echo Crystal
 for(const L of [1,8,15]){const ar0=(()=>{wear('r_heart',1);return P.stat('Armor');})();wear('r_crystal',L);const gun=P.W.name,ids=['rate','reload','crit'].filter(i=>{M.giveMod(i);return M.modLevel(i)>0;});M.modRoom=()=>5;for(const id of ids)if(!M.modsOn(gun).includes(id))M.toggleMod(gun,id);M.modsOn(gun).forEach((id,i,A)=>{if(A.indexOf(id)!==i)M.toggleMod(gun,id);});say('Echo L'+L,'armor',P.stat('Armor')-ar0,'mods',M.modsOn(gun).join(),'room',M.modRoom(gun),'second copy',M.twinMod(gun,ids[0]),'of another',M.twinMod(gun,ids[1]),'on it',M.modsOn(gun).join());}
 // Magpie, Badger, Lark, Weasel
 for(const [b,st] of [['r_magpie','DropLuck'],['r_badger','ProxDamage'],['r_lark','AltDamage'],['r_weasel','SpeedBonus']])for(const L of [1,20]){wear(b,L);say(b,'L'+L,st,P.stat(st).toFixed(3));}
 return out.join('\\n');}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=sys.argv[1])); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio']); pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(280000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)')
        try: print(await pg.evaluate(JS, [XP]))
        except Exception as e: print('ERR', str(e)[:900])
        await b.close()
    s.shutdown()
asyncio.run(main())
