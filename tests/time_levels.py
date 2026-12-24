# the same bot, the same guns and mods, the same level number: how long until the horde is done and until the level is cleared
import asyncio, sys, json, http.server, threading, functools, time
from playwright.async_api import async_playwright
DIST=sys.argv[1]; NS=[int(x) for x in sys.argv[2].split(',')]; SEED=sys.argv[3] if len(sys.argv)>3 else ''
BOT=open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SET="""([n,gl])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<n;k++)M.clearLevel(k);for(const G of ['Copperhead','Quarter Horse'])M.addGunKill(G,gl);
 for(const id of ['rate','reload','mag','crit']){M.giveMod(id);M.addSpores(4000);for(let i=0;i<2;i++)M.upgradeMod(id);for(const G of ['Copperhead','Quarter Horse'])M.toggleMod(G,id);}
 window.__dmhHold=true;M.setLevelPick(n);__beginRun();__bot.reset();const g=__dmh;g.render=()=>{};window.__o={low:0,al:0,an:0,mv:0,at:{},p:null};return [n,g.descent.level.name,g.toSpawn];}"""
STEP="""(secs)=>{const g=__dmh,P=g.player,D=g.descent,B=__bot,o=window.__o;for(let t=0;t<secs;t+=0.1){__sim(6,B.input);if(P.health<P.maxHealth*0.35){o.low++;P.health=P.maxHealth;}if(P.dead){P.dead=false;P.health=P.maxHealth;}if(P.downed){P.downed=false;}
  const L=g.enemies.filter(E=>!E.dead).length;o.al+=L;o.an++;if(o.p)o.mv+=Math.min(200,Math.hypot(P.pos.x-o.p[0],P.pos.z-o.p[1]));o.p=[P.pos.x,P.pos.z];for(const q of [0.25,0.5,0.75,1])if(!o.at[q]&&P.kills>=q*0.985*g.toSpawn)o.at[q]=Math.round(g.time-0);
  if(D.cleared||g.victory)return {done:true,t:Math.round(g.time),kills:P.kills,low:o.low,alive:Math.round(o.al/o.an),speed:Math.round(o.mv/(o.an*0.1)),at:o.at};}return {done:false,t:Math.round(g.time),kills:P.kills,of:g.toSpawn,alive:Math.round(o.al/o.an),low:o.low,at:o.at,phase:g.phase};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for n in NS:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000)
            await pg.evaluate(BOT); a = await pg.evaluate(SET, [n, 900]); t0 = time.time(); r = None
            while time.time() - t0 < 900:
                r = await pg.evaluate(STEP, 20)
                if r['done'] or r['t'] > 1100: break
            print(json.dumps([a, r, round(time.time() - t0)]), flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
