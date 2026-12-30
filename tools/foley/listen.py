"""The bot plays a level or its boss; every sound the game asks for is written down (when, what, how loud, where it is from the listener), with the air of the place, the music, ducking and muffling.
   listen.py DIST OUTDIR SECONDS SESSION...      SESSION = levelnumber[b][:Gun name]   ("12", "4b:Homesteader": b = straight to the boss)   → OUTDIR/12.json, 4b.json"""
import asyncio, sys, json, http.server, threading, functools, os, time
from playwright.async_api import async_playwright
DIST, OUT, SECS, SES = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4:]; os.makedirs(OUT, exist_ok=True)
src = open('/tmp/w24/lbot.py').read(); BOT = eval(src[src.index("BOT=") + 4:src.index("\nclass Q")]); SET = src[src.index('SET="""') + 7:src.index('"""', src.index('SET="""') + 8)]
STEP = """(secs)=>{const g=__dmh,P=g.player,B=__bot;for(let t=0;t<secs;t+=0.1){__sim(6,B.input);if(P.health<=0){P.dead=false;P.health=P.maxHealth;}if(P.health<P.maxHealth*0.3)P.health=P.maxHealth*0.9;}return [+g.time.toFixed(1),window.__ev.length,!!g.descent.cleared,g.enemies.filter(e=>!e.dead).length,g.boss?+(g.boss.health/g.boss.maxHealth).toFixed(2):null];}"""
BOSS = """()=>{const g=__dmh,D=g.descent,P=g.player;for(const E of g.enemies)E.dead=E.remove=true;if(D.raid)return 'raid';const q=D.A().bossAt||[0,0];P.pos.set(D.A().c[0]+q[0],P.pos.y,D.A().c[1]+q[1]-900);const h=g.phys.raycastDown(P.pos.clone().setY((D.A().terrain?D.A().terrain.h(q[0],q[1]-900):0)+600),1500,true);if(h)P.pos.y=h.point.y+90;%PRE%;D.spawnBoss();return g.boss?g.boss.def.name:null;}"""
HOOK = """()=>{const g=__dmh,A=g.audio;window.__ev=[];const P=g.player,V=__THREE.Vector3,L=()=>P.eye();
 const put=(kind,name,vol,pitch,pos,jit)=>{let r=null;if(pos){const e=L(),dx=pos.x-e.x,dz=pos.z-e.z,f=P.forward(),l=Math.hypot(f.x,f.z)||1,fx=f.x/l,fz=f.z/l;r=[Math.round(-dx*fz+dz*fx),Math.round(pos.y-e.y),Math.round(-(dx*fx+dz*fz))];}__ev.push([+g.time.toFixed(3),kind,name,+(+vol).toFixed(3),+(+pitch).toFixed(3),r,+(jit||0).toFixed(3)]);};
 const last=new Map();const thr=(n)=>{const l=last.get(n)??-9;if(g.time-l<0.035)return true;last.set(n,g.time);return false;};
 A.play=(n,v=1,p=1,j=0)=>{if(!thr(n))put('p',n,v,p,null,j);};A.playAt=(n,pos,v=1,p=1,j=0.06)=>{if(pos&&pos.distanceTo(L())>6000)return;if(!thr(n))put(pos?'w':'p',n,v,p,pos,j);};A._play=(n,pos,v,p,j)=>{if(!thr(n))put(pos?'w':'p',n,v,p,pos,j);};
 A.gunSoundLog=(n,v,q,pos)=>put('g',n,v,q?0.5:1,pos||null);A.duck=(to,h)=>put('d','duck',to??0.6,h??0.12);A.preload=()=>{};A.load=()=>Promise.resolve(null);
 let b0='';A.ambience=(n,v,w)=>{const k=n+v+w;if(k!==b0){b0=k;put('a',n,v,1);__ev[__ev.length-1][5]=w;}};const lv={};A.loop=(n,v)=>{const q=Math.round(v*20)/20;if(lv[n]!==q){lv[n]=q;put('l',n,v,1);}};A.space=()=>{};let m0='';A.music=(m)=>{if(m!==m0){m0=m;put('m',m||'off',1,1);}};let k0=0;A.setMuffle=(k)=>{const q=Math.round(k*10)/10;if(q!==k0){k0=q;put('k','muffle',k,1);}};}"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for ses in SES:
            k, _, GUN = ses.partition(':'); boss = k.endswith('b'); N = int(k.rstrip('b')); t0 = time.time(); pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
            try:
                await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000); await pg.evaluate(BOT)
                st = SET.replace('/*VAR*/', ''); st = st.replace("'Copperhead','Quarter Horse'", json.dumps(GUN) + ",'Quarter Horse'") if GUN else st; a = await pg.evaluate(st, [N, 900])
                if GUN: await pg.evaluate("(n)=>{const g=__dmh,P=g.player,i=__DATA.weapons.findIndex(w=>w.name===n);P.slots&&(P.slots[0].def=i);P.slot&&(P.slot.def=i,P.slot.ammo=P.magSize(P.slot));g.vm&&g.vm.setWeapon&&g.vm.setWeapon(__DATA.weapons[i]);}", GUN)
                await pg.evaluate('()=>{for(let i=0;i<10;i++)__sim(6,{});}'); await pg.evaluate(HOOK); bn = None
                if boss: bn = await pg.evaluate(BOSS.replace('%PRE%', "const R=D.rule;R.k=3;R.want=()=>-150;R.level=-150" if N == 7 else ''))
                t = 0; r = None
                while t < SECS: r = await pg.evaluate(STEP, 5); t += 5
                ev = await pg.evaluate("()=>window.__ev"); json.dump(dict(level=N, boss=bn, gun=GUN or 'Copperhead', ev=ev), open(f'{OUT}/{k}.json', 'w')); print(ses, a, bn, r, len(ev), round(time.time() - t0), 's', flush=True)
            except Exception as e: print(ses, 'FAILED', str(e)[:300], flush=True)
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
