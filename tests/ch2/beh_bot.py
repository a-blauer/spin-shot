# the bot in a Behemoth's fight: how long each act lasts, what it is hit by, what the Behemoth does. bf.py DIST LV [GL]
import asyncio, sys, json, http.server, threading, functools, time
from playwright.async_api import async_playwright
DIST=sys.argv[1]; LV=int(sys.argv[2]); GL=int(sys.argv[3]) if len(sys.argv)>3 else 900
BOT=open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SET="""([n,gl])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<n;k++)M.clearLevel(k);for(const G of ['Copperhead','Quarter Horse'])M.addGunKill(G,gl);
 for(const id of ['rate','reload','mag','crit']){M.giveMod(id);M.addSpores(4000);for(let i=0;i<2;i++)M.upgradeMod(id);for(const G of ['Copperhead','Quarter Horse'])M.toggleMod(G,id);}
 window.__dmhHold=true;M.setLevelPick(n);__beginRun();__bot.reset();const g=__dmh;g.render=()=>{};const P=g.player,o=window.__o={hit:{},mv:{},ph:[],n:0,low:0,down:0};
 const rd=P.receiveDamage.bind(P);P.receiveDamage=(k,src,...r)=>{const h0=P.health+(P.shield||0),q=rd(k,src,...r),d=h0-(P.health+(P.shield||0)),nm=(src&&src.label)||(src&&src.isHaz?'haz':'horde');if(d>0.01){o.tot=(o.tot||0)+d;const e=o.hit[nm]||(o.hit[nm]=[0,0]);e[0]++;e[1]+=d;}return q;};return [n,g.descent.level.name,P.maxHealth];}"""
STEP="""(secs)=>{const g=__dmh,P=g.player,D=g.descent,B=__bot,o=window.__o;for(let t=0;t<secs;t+=0.1){const R=D.raid;if(R&&!R.__h){R.__h=1;const c=R.begin1.bind(R);R.begin1=(k,id,p)=>{o.mv[k]=(o.mv[k]||0)+1;return c(k,id,p);};}for(let u=0;u<6;u++){__sim(1,B.input);}if(P.dead){o.down++;} P.health=P.maxHealth;if(P.health<P.maxHealth*0.35)o.low++;
  const RR=D.raid;const E=g.boss,key=RR?RR.ph+'/'+RR.act:'-';const L=o.ph[o.ph.length-1];if(!L||L[0]!==key)o.ph.push([key,Math.round(g.time*10)/10,E?Math.round(E.health/E.maxHealth*100):0,E?Math.round(E.maxHealth):0]);
  if(D.cleared||g.victory)return {done:true,t:Math.round(g.time),o,kills:P.kills};}return {done:false,t:Math.round(g.time),o,kills:P.kills,hp:g.boss?Math.round(g.boss.health/g.boss.maxHealth*100):-1,dead:P.dead};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], (e.stack or '')[:500], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:300], flush=True) if m.type=='error' and '404' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000)
        await pg.evaluate(BOT); a = await pg.evaluate(SET, [LV, GL]); print(json.dumps(a), flush=True); t0 = time.time(); r = None
        while time.time() - t0 < 520:
            r = await pg.evaluate(STEP, 15)
            if r['done'] or r['t'] > 600: break
        o = r['o']; print(json.dumps({k: r[k] for k in r if k != 'o'}), 'acts', json.dumps(o['ph'])); print('hit', json.dumps({k: [v[0], round(v[1])] for k, v in sorted(o['hit'].items(), key=lambda q: -q[1][1])})); T=max(1,r['t']-o['ph'][1][1] if len(o['ph'])>1 else r['t']); print('hits/min', round(sum(v[0] for v in o['hit'].values())/T*60,1), 'dmg/min', round(sum(v[1] for v in o['hit'].values())/T*60)); print('moves', json.dumps(o['mv']), 'low', o['low']); print(round(time.time() - t0), 's')
        await b.close()
    s.shutdown()
asyncio.run(main())
