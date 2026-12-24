# the same first SECS seconds of a level, played by the bot RUNS times, for each variant (javascript run at the start): damage a minute, hits a minute, kills, speed
import asyncio, sys, json, http.server, threading, functools, time
from playwright.async_api import async_playwright
DIST=sys.argv[1]; LV=int(sys.argv[2]); SECS=int(sys.argv[3]); RUNS=int(sys.argv[4]); VARS=json.loads(sys.argv[5]) if len(sys.argv)>5 else {'as is':''}
BOT=open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SET="""([n,gl])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<n;k++)M.clearLevel(k);for(const G of ['Copperhead','Quarter Horse'])M.addGunKill(G,gl);
 for(const id of ['rate','reload','mag','crit']){M.giveMod(id);M.addSpores(4000);for(let i=0;i<2;i++)M.upgradeMod(id);for(const G of ['Copperhead','Quarter Horse'])M.toggleMod(G,id);}window.__dmhHold=true;M.setLevelPick(n);return 1;}"""
RUN="""([seed,secs])=>{let s=seed*7919+13;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 __beginRun();__bot.reset();const g=__dmh,P=g.player,B=__bot;g.render=()=>{};let dmg=0,hits=0,low=0,mv=0,px=P.pos.x,pz=P.pos.z,near=0,n=0;const k0=P.kills;
 for(let f=0;f<secs*60;f++){const h0=P.health+(P.shield||0);__sim(1,B.input);const h1=P.health+(P.shield||0);if(h1<h0-0.01){dmg+=h0-h1;hits++;}if(P.health<P.maxHealth*0.35){low++;P.health=P.maxHealth;}if(P.dead){P.dead=false;P.health=P.maxHealth;}if(P.downed)P.downed=false;mv+=Math.min(60,Math.hypot(P.pos.x-px,P.pos.z-pz));px=P.pos.x;pz=P.pos.z;if(f%15===0){n++;for(const E of g.enemies)if(!E.dead&&Math.hypot(E.pos.x-px,E.pos.z-pz)<230)near++;}}
 if(window.__hits)console.log('HITS '+JSON.stringify(Object.entries(window.__hits).sort((a,b)=>b[1]-a[1]).slice(0,14)));const D=g.descent;const r=[Math.round(dmg/secs*60),+(hits/secs*60).toFixed(1),low,Math.round(mv/secs),P.kills-k0,+(near/n).toFixed(2)];return r;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for name, js in VARS.items():
            tot=[]
            for k in range(RUNS):
                pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('console', lambda m: print(m.text[:900], flush=True) if m.text.startswith('HITS') else None); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
                await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000)
                await pg.evaluate(BOT); await pg.evaluate(SET, [LV, 900]); await pg.evaluate("(js)=>{const g=__dmh;(new Function('g',js))(g);}", js); r = await pg.evaluate(RUN, [k + 1, SECS]); tot.append(r); await pg.close()
            m=[round(sum(q[i] for q in tot)/len(tot),1) for i in range(6)]; print(name, 'dpm %s hpm %s low %s speed %s kills %s near %s' % tuple(m), tot, flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
