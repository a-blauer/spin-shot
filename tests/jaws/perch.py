# perch.py DIST: stand on things, and see how much the horde gets at you there (a minute each)
import asyncio, sys, json, http.server, threading, functools
from playwright.async_api import async_playwright
DIST=sys.argv[1]; SECS=float(sys.argv[2]) if len(sys.argv)>2 else 30
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
SET="""(n)=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<n;k++)M.clearLevel(k);window.__dmhHold=true;M.setLevelPick(n);__beginRun();const g=__dmh;g.render=()=>{};__sim(20,{});g.playerDied=()=>{const P=g.player;P.dead=false;P.downed=false;P.health=P.maxHealth;};const rd=g.player.receiveDamage.bind(g.player);window.__d=0;window.__by={};g.player.receiveDamage=(a,...r)=>{const h=g.player.health;const q=rd(a,...r);const d=Math.max(0,h-g.player.health);window.__d+=d;const k=String(r[5]||(r[0]&&(r[0].name||r[0].ai))||'?');window.__by[k]=(window.__by[k]||0)+d;return q;};}"""
RUN="""([x,y,z,secs])=>{const g=__dmh,P=g.player,R=g.descent.rule;P.pos.copy(R.w(x,y,(z===null?R.gh(x,y):z)+92));P.vel.set(0,0,0);for(let i=0;i<240;i++){P.health=P.maxHealth;__sim(1,{});}window.__d=0;window.__by={};let hz=0,nr=0,k=0;for(let t=0;t<secs;t+=0.1){__sim(6,{});if(P.health<P.maxHealth*0.4)P.health=P.maxHealth;if(R.lift)hz++;k++;nr+=g.enemies.filter(E=>!E.dead&&E.pos.distanceTo(P.pos)<260).length;}return {at:R.loc(P.pos).map(Math.round),y:Math.round(P.pos.y-90),dpm:Math.round(window.__d/secs*60),near:+(nr/k).toFixed(1),alive:g.enemies.length,lift:hz,by:Object.fromEntries(Object.entries(__by).map(([a,b])=>[a,Math.round(b)]))};}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':160,'height':90}); pg.set_default_timeout(1200000); pg.on('pageerror',lambda e:print('[pe]',str(e)[:300],flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta',timeout=240000); await pg.evaluate(SET,25)
        for n,a in [('open ground',[0,-300,None]),('on the jaw, front',[330,6330,250]),('on the jaw, side',[4880,400,250]),('a stack of 7 coins',[2450,-4060,330]),('a stack of 5',[-4250,1500,240]),('the tongue bone',[0,-1740,190]),('in the throat',[0,-5380,None]),('back corner',[4250,-3100,None])]: print(n, json.dumps(await pg.evaluate(RUN,[*a,SECS])),flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
