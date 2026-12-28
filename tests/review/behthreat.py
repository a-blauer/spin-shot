# behthreat.py DIST KEY SECS [ACTS=1,2,3] : a Behemoth against somebody who keeps moving: he goes round it at 1,500 to 2,200 units, turning back now and then, and runs out of a mark a quarter of a second after it lies under him, the short way. What hits him, and how often it was done. (threat.py is the same for the chapters' bosses)
import asyncio, sys, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST, KEY, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); ACTS = os.environ.get('ACTS', '1,2,3'); AWAY = float(os.environ.get('DIST_AWAY', 1500)); REACT = float(os.environ.get('REACT', 0.25))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rev.py')).read(); ENTER = src[src.index('ENTER = """') + 11:src.index('""" % os.environ')] % '4'
GO = """async()=>{const g=__dmh,D=g.descent,P=g.player;g.render=()=>{};g.godMode=false;P.god=false;window.__log=[];const rd=P.receiveDamage;P.receiveDamage=function(a,...r){this.health=this.maxHealth;const h=this.health+(this.overshield||0);const o=rd.call(this,a,...r);const d=Math.max(0,h-this.health-(this.overshield||0));if(d>0)window.__log.push([g.time,d,String(r[5]||(r[0]&&(r[0].label||(r[0].data&&r[0].data.name)))||'?')]);this.health=this.maxHealth;this.dead=false;return o;};const F=D.raid;for(let i=0;i<900&&F.ph===0;i++){P.health=P.maxHealth;__sim(1,{});}const E=F.bossE?F.bossE():g.boss;return [D.level.name,F.ph,E&&Math.round(E.maxHealth),E&&Math.round(E.attackDamage),P.maxHealth];}"""
RUN = """async([act,secs,away,react])=>{const g=__dmh,D=g.descent,P=g.player,F=D.raid,E=F.bossE?F.bossE():g.boss,A=D.A();const want=[0,.95,.5,.2][act];const casts={};if(!F.__c){F.__c=F.begin1;F.begin1=function(k,...r){(window.__casts=window.__casts||{})[k]=(window.__casts[k]||0)+1;return F.__c.call(this,k,...r);};}window.__casts={};window.__log.length=0;const ONLY=__ONLY__;if(ONLY.length&&!F.__cc){F.__cc=F.cast;F.cast=function(k,...r){if(!ONLY.includes(k)&&!/scream|tear/.test(k)){F.cd=0.02;return;}return F.__cc.call(this,k,...r);};}
 let seen=0,side=1,tn=1,n=0,dashT=0,way=0,lx=P.pos.x,lz=P.pos.z;const by={};
 const danger=(x,z)=>{for(const M of F.marks){if(M.age>M.life+.1||!M.u||!M.u.sz||!M.G||M.u.col.value.g>.5)continue;const u=M.u,s=u.sz.value,y=-M.G.rotation.y,dx=x-M.G.position.x,dz=z-M.G.position.z,a=dx*Math.cos(y)+dz*Math.sin(y),b=-dx*Math.sin(y)+dz*Math.cos(y);if(u.kind.value===1){if(Math.abs(a)<s.x+40&&Math.abs(b)<s.y+40)return M;}else{const r=Math.hypot(a,b),an=Math.atan2(b,a);if(r<s.x+40&&r>s.z-40&&(u.kind.value!==2||Math.abs(an)<s.w+40/Math.max(60,r)))return M;}}return null;};
 const free=(x,z)=>{try{const [cx,cy]=g.cellOf(x,z);return g.navFree(cx,cy);}catch(e){return true;}};
 for(let i=0;i<secs*60;i++){for(const e of g.enemies)if(!e.dead&&!e.isBoss&&!e.raidHeart)e.dead=e.remove=true;E.health=E.maxHealth*want;P.health=P.maxHealth;P.dead=P.downed=false;P.slot.ammo=Math.max(1,P.slot.ammo);
  const B=F.B?F.w(F.B.x,F.B.y,0):E.pos,dx=P.pos.x-B.x,dz=P.pos.z-B.z,r=Math.hypot(dx,dz)||1;P.yaw=Math.atan2(dx,dz);let vx,vz,jump=0,dash=0;const M=danger(P.pos.x,P.pos.z);seen=M?seen+1/60:0;tn-=1/60;if(tn<0){tn=1+Math.random()*2.2;side=-side;}
  const o=Math.max(-1,Math.min(1,(away-r)/400));vx=-dz/r*side+dx/r*o;vz=dx/r*side+dz/r*o;
  if(seen>react){let best=1e9,ba=null;for(let a=0;a<16;a++){const c=Math.cos(a*.3927),s=Math.sin(a*.3927);if(!free(P.pos.x+c*170,P.pos.z+s*170))continue;for(let u=40;u<=1300;u+=60)if(!danger(P.pos.x+c*u,P.pos.z+s*u)){if(u<best){best=u;ba=[c,s];}break;}}if(ba){vx=ba[0];vz=ba[1];}if(M&&M.life-M.age<.35&&(dashT-=1/60)<=0){dash=1;dashT=1;}}
  const m=Math.hypot(vx,vz)||1;vx/=m;vz/=m;if(!free(P.pos.x+vx*170,P.pos.z+vz*170)){for(const a of [.6,-.6,1.2,-1.2,1.8,-1.8,2.6]){const c=Math.cos(a),s=Math.sin(a),x=vx*c-vz*s,z=vx*s+vz*c;if(free(P.pos.x+x*170,P.pos.z+z*170)){vx=x;vz=z;break;}}}
  const f=P.forward(),q=P.right();__sim(1,{fwd:vx*f.x+vz*f.z,right:vx*q.x+vz*q.z,jump,dash,sprint:1,fire:false});n++;way+=Math.min(60,Math.hypot(P.pos.x-lx,P.pos.z-lz));lx=P.pos.x;lz=P.pos.z;while(window.__log.length){const h=window.__log.shift();(by[h[2]]=by[h[2]]||[0,0])[0]++;by[h[2]][1]+=h[1];}if(i%600===0)await new Promise(r=>setTimeout(r,0));}
 const mins=n/3600;let hits=0,dmg=0;for(const k in by){hits+=by[k][0];dmg+=by[k][1];}return {hits:+(hits/mins).toFixed(1),dmg:Math.round(dmg/mins/200*100),speed:Math.round(way/n*60),by:Object.entries(by).sort((a,b)=>b[1][1]-a[1][1]).map(([k,v])=>`${k} ${v[0]} (${Math.round(v[1]/v[0])})`).join(', '),casts:Object.entries(window.__casts).map(([k,v])=>k.slice(2)+' '+v).join(', ')};}"""
RUN = RUN.replace('__ONLY__', json.dumps([k for k in os.environ.get('ONLY', '').split(',') if k]))
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 200}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000)
        await pg.evaluate('__diffTest.setDifficulty(0)'); await pg.evaluate(ENTER, [KEY, '']); print(KEY, await pg.evaluate(GO), flush=True)
        for a in [int(x) for x in ACTS.split(',')]:
            r = await pg.evaluate(RUN, [a, SECS, AWAY, REACT]); print(f"  act {a}: {r['hits']} hits, {r['dmg']}% a minute, you {r['speed']} u/s | {r['by']} | {r['casts']}", flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
