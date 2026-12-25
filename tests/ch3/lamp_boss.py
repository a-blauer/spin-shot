# the same bot, the same guns and mods, the same level number: how long until the horde is done and until the level is cleared
import asyncio, sys, json, http.server, threading, functools, time
from playwright.async_api import async_playwright
import os
SEED=int(os.environ.get('SEED','0'));DIST=sys.argv[1]; NS=[int(x) for x in sys.argv[2].split(',')]; VAR=sys.argv[3] if len(sys.argv)>3 else ''
BOT=open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SET="""([n,gl])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<n;k++)M.clearLevel(k);for(const G of ['Copperhead','Quarter Horse'])M.addGunKill(G,gl);
 for(const id of ['rate','reload','mag','crit']){M.giveMod(id);M.addSpores(4000);for(let i=0;i<2;i++)M.upgradeMod(id);for(const G of ['Copperhead','Quarter Horse'])M.toggleMod(G,id);}
 window.__dmhHold=true;M.setLevelPick(n);__beginRun();__bot.reset();const g=__dmh;g.render=()=>{};/*VAR*/const rd=g.player.receiveDamage.bind(g.player);window.__hits=[];g.playerDied=()=>{const P=g.player;P.dead=false;P.downed=false;P.health=P.maxHealth;g.vm.hidden=false;const o=window.__o;o.low++;o.died=(o.died||0)+1;};g.player.receiveDamage=(a,...r)=>{const h0=g.player.health,s0=g.player.shield||0;const q=rd(a,...r);const L=g.descent.rule?g.descent.rule.loc(g.player.pos):[0,0];const d=(h0+s0)-(g.player.health+(g.player.shield||0));if(d>0.5)window.__hits.push([Math.round(g.time*10)/10,Math.round(d),String(r[5]||(r[0]&&(r[0].name||r[0].ai))||''),Math.round(g.player.health),L.map(Math.round)]);return q;};window.__o={dmg:0,hits:0,low:0,al:0,an:0,mv:0,at:{},p:null};return [n,g.descent.level.name,g.toSpawn];}"""
STEP="""(secs)=>{const g=__dmh,P=g.player,D=g.descent,B=__bot,o=window.__o;for(let t=0;t<secs;t+=0.1){for(let u=0;u<6;u++){const h0=P.health+(P.shield||0);__sim(1,B.input);const h1=P.health+(P.shield||0);if(h1<h0-0.01){o.dmg+=h0-h1;o.hits++;}}if(P.health<P.maxHealth*0.35){o.low++;P.health=P.maxHealth;}if(g.boss&&!window.__bt)window.__bt=g.time;if(P.health<P.maxHealth*0.36)0;if(P.dead){P.dead=false;P.health=P.maxHealth;}if(P.downed){P.downed=false;}
  const L=g.enemies.filter(E=>!E.dead).length;o.al+=L;o.an++;if(o.p)o.mv+=Math.min(200,Math.hypot(P.pos.x-o.p[0],P.pos.z-o.p[1]));o.p=[P.pos.x,P.pos.z];for(const q of [0.25,0.5,0.75,1])if(!o.at[q]&&P.kills>=q*0.985*g.toSpawn)o.at[q]=Math.round(g.time-0);
  if(D.cleared||g.victory)return {done:true,t:Math.round(g.time),kills:P.kills,low:o.low,dpm:Math.round(o.dmg/(o.an*0.1)*60),hpm:Math.round(o.hits/(o.an*0.1)*60),alive:Math.round(o.al/o.an),speed:Math.round(o.mv/(o.an*0.1)),at:o.at};}return {done:false,t:Math.round(g.time),kills:P.kills,of:g.toSpawn,alive:Math.round(o.al/o.an),low:o.low,dpm:Math.round(o.dmg/(o.an*0.1)*60),at:o.at,phase:g.phase};}"""
SUM="""()=>{const g=__dmh,D=g.descent,R=D.rule,P=g.player,H=window.__hits,by={};for(const h of H){const k=h[2];by[k]=by[k]||[0,0];by[k][0]+=h[1];by[k][1]++;}return {died:window.__o.died||0,horde:(()=>{let d=0;for(const h of H)if(!window.__bt||h[0]<=window.__bt)d+=h[1];return Math.round(d/((window.__bt||g.time)/60));})(),bossDps:(()=>{if(!window.__bt)return 0;let d=0;for(const h of H)if(h[0]>window.__bt)d+=h[1];return [Math.round(d/((g.time-window.__bt)/60)),Math.round(g.time-window.__bt)];})(),last:H.slice(-1),by:Object.entries(by).sort((a,b)=>b[1][0]-a[1][0]).slice(0,14),byBoss:(()=>{const q={};for(const h of H)if(window.__bt&&h[0]>window.__bt){q[h[2]]=q[h[2]]||[0,0];q[h[2]][0]+=h[1];q[h[2]][1]++;}return Object.entries(q).sort((a,b)=>b[1][0]-a[1][0]).slice(0,10);})(),bt:window.__bt,maxH:P.maxHealth,t:Math.round(g.time),k:R&&R.k,buds:R&&R.buds&&R.buds.map(K=>[K.T.st,Math.round(K.T.hp*10)/10]),left:R&&R.budLeft&&R.budLeft(),alive:g.aliveCount()};}"""
SKIP="()=>{const g=__dmh,R=g.descent.rule,D=g.descent;R.gate.c=R.door.c=1;R.cue('gate');R.cue('door');R.set(R.buds[0].T,1,[0,0]);R.set(R.buds[1].T,1,[0,0]);for(const E of g.enemies)E.dead=E.remove=true;const w=R.abs(200,5600,0);g.player.pos.set(w.x,95,w.z);g.toSpawn=g.spawned=g.hordeK=1;D.hordeDone();return [R.k,g.toSpawn];}"
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for n in NS:
            pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
            if SEED: await pg.add_init_script("(()=>{let a=%d;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})()" % (SEED * 7919 + 13))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=240000)
            await pg.evaluate(BOT); a = await pg.evaluate(SET.replace('/*VAR*/', VAR), [n, int(os.environ.get('GK','900'))]); await pg.evaluate("()=>{for(let i=0;i<10;i++)__sim(6,{});}"); print('skip', json.dumps(await pg.evaluate(SKIP)), flush=True); t0 = time.time(); r = None
            while time.time() - t0 < 900:
                r = await pg.evaluate(STEP, 20)
                if r['done'] or r['t'] > 1100 or r.get('phase')=='GameOver': print(json.dumps(await pg.evaluate(SUM)), flush=True); break
            print(json.dumps([a, r, round(time.time() - t0)]), flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
