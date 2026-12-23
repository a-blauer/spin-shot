import asyncio,http.server,threading,functools,random,json,sys
from playwright.async_api import async_playwright
PORT=random.randint(20000,40000); LV=int(sys.argv[1]); DIST=sys.argv[2] if len(sys.argv)>2 else '/tmp/fldist'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
JS="""async(lv)=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;g.tip=()=>{};D.setLevel(lv);D.enter(1);const R=D.raid;const ys=[];const y0=()=>R.king?Math.round(R.king.position.y):0;
 for(let k=0;k<60;k++){__sim(12,{});if(k%4===0)ys.push([+(k*0.2).toFixed(1),R.ph,+R.t.toFixed(1),y0()]);}
 const bad=[];let n=0;for(let a=0;a<360;a+=1){const r=4000,x=Math.cos(a*Math.PI/180)*r,y=1600+Math.sin(a*Math.PI/180)*r;if(Math.abs(x)<900&&y>0)continue;R.mv=[];R.cd=99;P.dead=false;P.health=P.maxHealth;P.pos.copy(R.w(x,y,100));P.vel.set(0,0,0);__sim(1,{});const l0=R.loc(P.pos);__sim(20,{});const s=P.pos.clone();const m=[];for(const yaw of [0,0.785,1.57,2.36,3.14,3.93,4.71,5.5]){P.yaw=yaw;P.vel.set(0,0,0);P.pos.copy(s);__sim(24,{fwd:1});m.push(Math.round(Math.hypot(P.pos.x-s.x,P.pos.z-s.z)));}P.pos.copy(s);
  n++;const ok=m.filter(q=>q>70).length;if(ok<5||s.y>250)bad.push([a,l0.map(Math.round),m.join(),Math.round(s.y)]);}
 return {key:D.level.key,ys,n,bad};}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio'])
        pg=await b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(500000); pg.on('pageerror',lambda e: print('[pe]',str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player',timeout=180000)
        print(json.dumps(await pg.evaluate(JS,LV)))
        await b.close()
    s.shutdown()
asyncio.run(main())
