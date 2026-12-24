# the same frozen crowd in both builds: triangles, calls, the software renderer's time, and a picture
import asyncio,http.server,threading,functools,random,json,sys
from playwright.async_api import async_playwright
DIST,LV=sys.argv[1],int(sys.argv[2]); PORT=random.randint(20000,40000)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS="""(lv)=>{window.requestAnimationFrame=()=>0;window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player,V=P.pos.constructor;g.godMode=true;g.tip=()=>{};D.setLevel(lv);D.enter(1);g.capNow=()=>0;for(let k=0;k<8;k++)__sim(30,{});g._pool=g.enemies.filter(E=>!E.isBoss&&!E.elite).map(E=>g.data.enemies.indexOf(E.def)).filter(i=>i>=0);for(const E of g.enemies){E.dead=true;E.remove=true;}__sim(1,{});P.receiveDamage=()=>{};
 let s=777;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
 // the way with the most open floor ahead
 let best=0,bn=-1;for(let k=0;k<24;k++){const a=k*Math.PI/12;let n=0;for(let d=300;d<3600;d+=150)for(const o of [-0.35,0,0.35])if(D.openAt(P.pos.x+Math.sin(a+o)*d,P.pos.z+Math.cos(a+o)*d))n++;if(n>bn){bn=n;best=a;}}
 P.yaw=Math.atan2(-Math.sin(best),-Math.cos(best));P.pitch=-0.03;P.updateCamera(0.016);
 const pool=[];for(const a of ['Shambler','Sprinter','Crawler','Bloater','Spitter','Leaper','Brute','Screamer','Riot','Burrower','Priest','Wisp']){const i=g.data.enemies.findIndex(q=>q.art===a);if(i>=0)pool.push(i);}let t=0,n=0;const L=[];while(n<230&&t++<6000){const a=best+(rnd()-0.5)*1.5,d=330+Math.pow(rnd(),0.75)*3300,x=P.pos.x+Math.sin(a)*d,z=P.pos.z+Math.cos(a)*d;const kd=Math.floor(rnd()*pool.length),sd=rnd();if(!D.openAt(x,z)||L.some(q=>Math.hypot(q[0]-x,q[1]-z)<95))continue;L.push([x,z]);const mr=Math.random;Math.random=()=>sd;const E=g.spawnEnemy(pool[kd],new V(x,P.pos.y,z),false,-1,1,1,0,false);Math.random=mr;if(!E)continue;E.emerge=0;E.introDone=true;n++;}
 for(const E of g.enemies){E.think=()=>{};E.yaw=Math.atan2(P.pos.x-E.pos.x,P.pos.z-E.pos.z);E.desiredSpeed=0;}for(let i=0;i<20;i++)__sim(1,{});g.hud.roundBanner=null;g.hud.bossIntro=null;for(let i=0;i<150;i++){__sim(1,{});}
 return [n,D.level.key,bn];}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'])
        pg=await b.new_page(viewport={'width':1280,'height':720}); pg.set_default_timeout(600000); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=240000)
        st=await pg.evaluate(JS,LV)
        r=await pg.evaluate("""()=>{const g=__dmh,R=g.renderer,gl=R.getContext(),px=new Uint8Array(4),I=R.info,rd=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const M=(n,w)=>{for(let i=0;i<w;i++)g.render();rd();I.autoReset=false;I.reset();let mn=1e9;for(let i=0;i<n;i++){const t=performance.now();g.render();rd();mn=Math.min(mn,performance.now()-t);}I.autoReset=true;return [Math.round(mn),Math.round(I.render.calls/n),Math.round(I.render.triangles/n/1000)];};const a=M(12,60),L=g.enemies;g.enemies=[];const b=M(12,4);g.enemies=L;for(let i=0;i<40;i++)g.render();return {all:a,world:b,crowd:a.map((x,i)=>x-b[i])};}""")
        print(DIST.split('/')[-1],LV,st,'[ms, calls, k tris]',json.dumps(r)); await pg.screenshot(path=f"/tmp/ng/pf/st_{DIST.split('/')[-1]}_{LV}.png"); await b.close()
    s.shutdown()
asyncio.run(main())
