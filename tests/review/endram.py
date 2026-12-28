import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/tmp/w33/dist')); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1000,'height':620}); pg.set_default_timeout(400000); pg.on('pageerror',lambda e:print('[pe]',str(e)[:300])); await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels',timeout=240000); await pg.add_style_tag(content='#hud,.hud,#mb,canvas:not(:first-of-type){visibility:hidden!important}')
        r=await pg.evaluate("""async()=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;P.god=true;D.setLevel(1);D.enter(1);__sim(5,{});const R=D.rule,o=[];const A=D.A();R.s=R.stop()-10;for(let i=0;i<3;i++){R.cue('brk',i);}__sim(30,{});R.s=10700+0;const at=()=>[Math.round(R.s),Math.round(R.v),R.k,R.on,Math.round(R.stop()),R.loc(R.ram.position).map(Math.round),+R.roll.toFixed(2)];R.s=R.stop()-700;P.pos.copy(R.ram.position).add(new __THREE.Vector3(0,120,-900));__sim(60,{});o.push(at());for(const E of g.enemies)E.dead=E.remove=true;D.cleared=true;for(let i=0;i<10;i++){__sim(60,{});o.push(at());}window.__R=R;return [o,D.spots&&D.spots.exit,A.spots&&A.spots.exit];}"""); print(json.dumps(r)[:1500])
        await pg.evaluate("""()=>{const g=__dmh,R=__R,P=g.player,p=R.ram.position;P.pos.set(p.x-900,p.y+140,p.z-1100);P.yaw=Math.atan2(-(p.x-P.pos.x),-(p.z-P.pos.z));P.pitch=-0.05;P.updateCamera(0.016);g.render(0.016);}"""); await pg.screenshot(path='/tmp/w33/lo/ram.jpg',type='jpeg',quality=88)
        await b.close()
    s.shutdown()
asyncio.run(main())
