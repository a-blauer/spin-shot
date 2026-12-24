# walk into every kind of creature and boss for a while: how often is something of it nearer to the eye than the near plane's corner?
import asyncio, sys, json, http.server, threading, functools, os
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS="""async([key,kind,secs])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.render=()=>{};if(!D.level||D.level.key!==key||window.__k!==key){window.__k=key;D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);}g.tip=()=>{};g.godMode=true;g.pickSpawn=()=>null;g.toSpawn=1e6;__sim(10,{});for(const E of g.enemies)E.dead=E.remove=true;__sim(3,{});
 const A=D.A(),T=A.terrain,tri=new __THREE.Triangle(),q=new V(),out=[];
 const dist=(E,eye)=>{const B=E.puppet;if(!B||!B.hitReady||!B.hitReady())return [1e9];let best=1e9,role='';for(const h of B.hitPose()){const e=eye.clone().applyMatrix4(h.I),r=60/h.sc;for(const b of h.K.slices){if(h.low!==undefined&&b.low!==h.low)continue;if(e.x<b.min.x-r||e.x>b.max.x+r||e.y<b.min.y-r||e.y>b.max.y+r||e.z<b.min.z-r||e.z>b.max.z+r)continue;const t=b.tri;for(let i=0;i<t.length;i+=9){tri.a.fromArray(t,i);tri.b.fromArray(t,i+3);tri.c.fromArray(t,i+6);tri.closestPointToPoint(e,q);const d=q.distanceTo(e)*h.sc;if(d<best){best=d;role=h.role;}}}}return [best,role];};
 const uniq=new Set(),list0=kind==='boss'?__DATA.bosses.map((b,i)=>[i,b]).filter(([i,b])=>b.own):g.map.enemies.map(i=>[i,__DATA.enemies[i]]);
 const list=list0.filter(([i,d])=>{const k=kind==='boss'?i:d.name+d.scale;if(uniq.has(d.name))return false;uniq.add(d.name);return true;});for(const [i,def] of list){if(kind==='boss'){try{await __loadBo(def.model||'');}catch(e){}}const S=A.spots.spawn,x0=window.__at?A.c[0]+__at[0]:S[0],z0=window.__at?A.c[1]+__at[1]:S[1];P.pos.set(x0,T.H(x0,z0)+95,z0);const at=new V(x0+(window.__at?0:300),T.H(x0,z0)+100,z0+620);const E=g.spawnEnemy(kind==='boss'?0:i,at,false,kind==='boss'?i:-1,1,1,0,false);if(!E)continue;E.maxHealth=E.health=1e9;let n=0,near=0,min=1e9;const roles={};
  for(let f=0;f<secs*60;f++){const dx=E.pos.x-P.pos.x,dz=E.pos.z-P.pos.z;P.yaw=Math.atan2(-dx,-dz)+Math.sin(f*0.013)*0.35;P.pitch=0;P.health=P.maxHealth;__sim(1,{fwd:1,sprint:f%200<100});P.updateCamera(0.001);if(E.dead)break;if(f%3||E.emerge>0||E.burrowed)continue;n++;const [d,r]=dist(E,g.camera.position);if(d<min)min=d;if(d<17){near++;roles[r]=(roles[r]||0)+1;}}
  out.push([def.name,Math.round(E.radius),n?+(100*near/n).toFixed(1):-1,+min.toFixed(0),roles]);E.dead=E.remove=true;for(const Z of g.enemies)Z.dead=Z.remove=true;__sim(3,{});}
 return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:400], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=60000)
        for k, kind in [q.split(':') for q in sys.argv[1].split(',')]:
            r = await pg.evaluate(JS, [k, kind, float(sys.argv[2]) if len(sys.argv) > 2 else 12]); print(k, kind); [print('  ', json.dumps(q)) for q in sorted(r, key=lambda q: -q[2])]
        await b.close()
    s.shutdown()
asyncio.run(main())
