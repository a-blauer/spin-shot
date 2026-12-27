# fang.py DIST: can the gold fang be hit from where one stands, by a bullet, and by a mage's spells
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS="""async()=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;g.godMode=true;const M=__Meta;for(let k=1;k<25;k++)M.clearLevel(k);D.setLevel(25);D.enter(1);g.tip=()=>{};g.render=()=>{};__sim(30,{});const R=D.rule,A=D.A(),out=[];R.spawnAt=()=>null;g.pickSpawn=()=>null;for(const E of g.enemies)E.remove=true;__sim(5,{});
 for(const f of R.sk.fangs){if(Math.abs(2*f.s/22504-1)>=0.86)continue;R.go(1,f.i);__sim(3,{});const T=R.T_;let n=0,ok=0;const bad=[];for(let x=-4400;x<=4400;x+=400)for(let y=-4800;y<=5900;y+=400){const p=R.w(x,y,R.gh(x,y)+150),c=g.cellOf(p.x,p.z);if(!g.navFree(c[0],c[1])||!(g.navDist[c[1]*g.navW+c[0]]<1e8))continue;n++;let h=false;for(const v of [0,0.34,-0.34]){const q=T.pos.clone();q.y+=v*T.h;const d=q.sub(p).normalize(),w=g.phys.raycast(p,d,30000),far=w?w.distance:30000;const s=R.shot?1:0;if(g.rayCyl(p,d,far+60,T.pos.x,T.pos.z,T.r+10,T.pos.y-T.h/2-10,T.pos.y+T.h/2+10)!==null){h=true;break;}}if(h)ok++;}out.push([f.i,Math.round(T.pos.y),Math.round(100*ok/n)]);R.go(0,30);}
 return out;}"""
SP="""async()=>{const g=__dmh,D=g.descent,P=g.player,R=D.rule,out=[];const M=__Meta;M.setUnlockAll(true);M.setCls('mage');M.clsLevel=()=>10;P.setClass('mage');__sim(10,{});const aim=()=>{const e=P.eye(),q=R.T_.pos,dx=q.x-e.x,dy=q.y-e.y,dz=q.z-e.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(dy,Math.hypot(dx,dz));P.updateCamera(0.016);};
 for(const dist of [1500,3200])for(let i=0;i<P.spells.slots.length;i++){R.go(1,20);__sim(30,{});const [x,y]=R.loc(R.T_.pos),l=Math.hypot(x,y),k=Math.max(0,1-dist/l);const pos=R.w(x*k,y*k,R.gh(x*k,y*k)+92);for(const q in P.spells.cd||{})P.spells.cd[q]=0;let t=0,ok=false;P.pos.copy(pos);aim();__sim(4,{});aim();ok=P.spells.cast(i);for(;t<420&&R.ph===1;t++){if(!P.spells.lift)P.pos.copy(pos);P.vel.set(0,0,0);aim();__sim(1,{});}out.push([dist,P.spells.slots[i],ok?'cast':'no',R.ph!==1?'BITES after '+(t/60).toFixed(1)+' s':'nothing']);R.go(0,30);__sim(200,{});}
 // a grenade and a blast
 R.go(1,20);__sim(30,{});const at=R.T_.pos.clone();at.y-=R.T_.h*0.4;R.blast&&R.blast(at,300,500,'x');__sim(3,{});out.push(['blast at its tip',R.ph!==1?'BITES':'nothing']);return out;}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':160,'height':90}); pg.set_default_timeout(1200000); pg.on('pageerror',lambda e:print('[pe]',str(e)[:300],flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta',timeout=240000)
        print('fang, how high, seen from % of the floor:', json.dumps(await pg.evaluate(JS)),flush=True)
        for q in await pg.evaluate(SP): print('  ',q)
        await b.close()
    s.shutdown()
asyncio.run(main())
