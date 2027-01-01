# (as dodge_w.py, for any boss: FOLK=its carved set, BOSS=B_Name, AT=x,y where it stands, PRE=code that opens the way, R is the level's rule; says what hit)
# dodge_g.py DIST KEY MOVE,MOVE,... [N]: how hard is a chapter boss's move to get away from? Three sorts of player against it, N times each, nothing drawn: 'late' stands until a mark lies under him, takes a quarter of a second to see it, and runs out of it the short way; 'round' goes round him all the time, turning back now and then; 'back' only backs off. Prints hits taken per time it was done, and how much they took (1 = his attack damage). PH=1..3 his third
import json, asyncio, sys, os, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, KEY, MV = sys.argv[1], sys.argv[2], sys.argv[3].split(','); N = int(sys.argv[4]) if len(sys.argv) > 4 else 24
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rev.py')).read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % '4'
GO = """async()=>{for(const q of "%FOLK%".split(","))await __loadFolk(q);await __loadBoss("%BOSS%");const g=__dmh,D=g.descent,P=g.player,q=[%AT%];{const R=D.rule;%PRE%}for(const E of g.enemies)E.dead=E.remove=true;const H=(x,y)=>{if(D.rule&&D.rule.landed)return g.zoneZ(D.A().c[0]+x,D.A().c[1]+y);const h=g.phys.raycastDown(new __THREE.Vector3(D.A().c[0]+x,(D.A().terrain?D.A().terrain.h(x,y):0)+600,D.A().c[1]+y),1500,true);return h?h.point.y:0;};window.__H=H;P.pos.set(D.A().c[0]+q[0],H(q[0],q[1]-900)+90,D.A().c[1]+q[1]-900);D.spawnBoss();g.render=()=>{};for(let i=0;i<300;i++){P.health=P.maxHealth;__sim(1,{});}g.pickSpawn=()=>null;window.__Q=q;window.__hits=0;const E=g.boss;window.__why={};P.receiveDamage=function(n,src,x,label){if(n>0)window.__dmg=(window.__dmg||0)+n/E.attackDamage;if(n>0&&(this.__hzT||0)<g.time){this.__hzT=g.time+0.25;window.__hits++;const st=new Error().stack.split(String.fromCharCode(10)).slice(2,4).map(l=>(l.match(/at ([A-Za-z0-9_.$]+)/)||[])[1]).join('<');const k=(E.act?E.act.n:'-')+'|'+st+'|'+(src&&src.boss?'boss':src&&src.def?src.def.model:typeof label==='string'?label:'');window.__why[k]=(window.__why[k]||0)+1;}};P.applyKnockback=()=>{};return E.boss.name;}"""
RUN = """async([mv,how,n,ph])=>{const g=__dmh,D=g.descent,P=g.player,E=g.boss,q=__Q,A=D.A(),V=__THREE.Vector3;let hits=0,secs=0,blows=0;
 const ins=(H,x,z)=>{const dx=x-H.pos.x,dz=z-H.pos.z,s=H.sh;if(!s)return Math.hypot(dx,dz)<H.radius+34;const c=Math.cos(s.yaw||0),n=Math.sin(s.yaw||0),u=dx*c+dz*n,v=-dx*n+dz*c;if(s.kind===1)return Math.abs(u)<s.r+30&&Math.abs(v)<s.w+30;if(s.kind===2){const r=Math.hypot(dx,dz);return r<s.r+30&&(Math.abs(Math.atan2(v,u))<s.half+30/Math.max(60,r));}const r=Math.hypot(dx,dz);return r<s.r+30&&r>(s.r0||0)-30;};
 for(let k=0;k<n;k++){for(const e of g.enemies)if(e!==E)e.dead=e.remove=true;E.bossAttack=-1;E.act=null;E.aimAt=null;E.ownNext=null;E.exposedT=0;E.phaseT=0;E.phase=ph;E.ownHist=[];E.collides=true;E.airUp=false;E.stop();g.hazards.clear();E.health=E.maxHealth;const d0=mv==='GateBash'?380:mv==='KeyThrow'?800:470,a0=Math.random()*6.28;const X=A.c[0]+q[0],Z=A.c[1]+q[1];E.pos.set(X,__H(q[0],q[1])+E.half,Z);E.vel.set(0,0,0);let px=X+Math.sin(a0)*d0,pz=Z+Math.cos(a0)*d0;const at=()=>{P.pos.set(px,__H(px-A.c[0],pz-A.c[1])+90,pz);};at();P.vel.set(0,0,0);for(let i=0;i<30;i++){E.bossTimer=9;E.pos.x=X;E.pos.z=Z;at();__sim(1,{});}
  E.ownNext=mv;E.bossTimer=0;window.__hits=0;let seen=0,side=Math.random()<.5?1:-1,tn=1+Math.random(),busy=0,b0=blows,last='';for(let i=0;i<600;i++){P.health=P.maxHealth;P.dead=P.downed=false;const dx=px-E.pos.x,dz=pz-E.pos.z,r=Math.hypot(dx,dz)||1;let vx=0,vz=0;const L=g.hazards.list.filter(H=>H.kind==='Marker'),bad=L.some(H=>ins(H,px,pz));
   if(how==='late'){seen=bad?seen+1/60:0;if(seen>0.25){let best=1e9,ba=null;for(let a=0;a<16;a++){const c=Math.cos(a*.3927),s=Math.sin(a*.3927);for(let u=40;u<=720;u+=40)if(!L.some(H=>ins(H,px+c*u,pz+s*u))){if(u<best){best=u;ba=[c,s];}break;}}if(ba){vx=ba[0]*840;vz=ba[1]*840;}}else if(r<330){vx=dx/r*600;vz=dz/r*600;}}
   else if(how==='round'){tn-=1/60;if(tn<0){tn=.8+Math.random()*1.4;side=-side;}const o=(r-d0)*-1.2;vx=(-dz/r*side*840)+dx/r*o;vz=(dx/r*side*840)+dz/r*o;const m=Math.hypot(vx,vz);if(m>840){vx*=840/m;vz*=840/m;}}
   else {vx=dx/r*840;vz=dz/r*840;}
   px+=vx/60;pz+=vz/60;const lx=px-X,lz=pz-Z,l=Math.hypot(lx,lz);if(l>1500){px=X+lx/l*1500;pz=Z+lz/l*1500;}at();P.vel.set(vx,0,vz);__sim(1,{});at();P.vel.set(vx,0,vz);secs+=1/60;const nm=E.act?E.act.n:'';if(nm&&nm!==last&&!/leap0|vault0|vault1/.test(nm))blows++;last=nm;if(E.bossAttack<0&&!E.ownNext){if(++busy>12)break;}else busy=0;}
  hits+=window.__hits;}
 return [hits/n,secs/n,blows/n];}"""
for k, d in (('FOLK', 'gobwolf'), ('BOSS', 'B_Skarn'), ('AT', '0,0'), ('PRE', '')): GO = GO.replace('%' + k + '%', os.environ.get(k, d))
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 200}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate(ENTER, [KEY, '']); print('js>', await pg.evaluate(GO), flush=True)
        for ph in [int(x) for x in os.environ.get('PH', '1').split(',')]:
            for mv in MV:
                r = []
                for how in ('late', 'round', 'back'):
                    await pg.evaluate('()=>{window.__dmg=0;}'); h, t, n = await pg.evaluate(RUN, [mv, how, N, ph]); dm = await pg.evaluate('()=>window.__dmg'); r.append(f'{how} {h:.2f} hits {dm / N:.2f} dmg in {t:.1f}s ' + json.dumps(await pg.evaluate('()=>{const w=window.__why;window.__why={};return w;}')))
                print('js>', 'third', ph, mv, ' | '.join(r), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
