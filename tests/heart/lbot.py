# the same bot, the same guns and mods, the same level number: how long until the horde is done and until the level is cleared
import asyncio, sys, json, http.server, threading, functools, time
from playwright.async_api import async_playwright
import os
SEED=int(os.environ.get('SEED','0'));DIST=sys.argv[1]; NS=[int(x) for x in sys.argv[2].split(',')]; VAR=sys.argv[3] if len(sys.argv)>3 else ''
BOT=open('/tmp/w18/bot_way.js').read().replace("const u = M.u, z = u.sz.value","if (M.kind === 3) { if (M.age > window.__react && M.age < M.life && M.test(P.pos.x, P.pos.z)) { const V = window.__way(); if (V) { ex += V.x * 3; ez += V.z * 3; if (V.left < 0.5) urgent = 1; } } continue; } const u = M.u, z = u.sz.value").replace("if (M.age > M.life + 0.1) continue;","if (M.age > M.life + (window.__tails && M.tail > 0.6 ? M.tail : 0.1)) continue; if (M.age < window.__react) continue;")+"\nwindow.__dodge='%s';window.__tails=%s;window.__react=%s;"%(os.environ.get('DODGE','own'),os.environ.get('TAILS','0'),os.environ.get('REACT','0'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
SET="""([n,gl])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<n;k++)M.clearLevel(k);for(const G of ['Copperhead','Quarter Horse'])M.addGunKill(G,gl);
 for(const id of ['rate','reload','mag','crit']){M.giveMod(id);M.addSpores(4000);for(let i=0;i<2;i++)M.upgradeMod(id);for(const G of ['Copperhead','Quarter Horse'])M.toggleMod(G,id);}
 window.__dmhHold=true;M.setLevelPick(n);__beginRun();__bot.reset();const g=__dmh;g.render=()=>{};/*VAR*/const rd=g.player.receiveDamage.bind(g.player);window.__hits=[];g.playerDied=()=>{const P=g.player;P.dead=false;P.downed=false;P.health=P.maxHealth;g.vm.hidden=false;const o=window.__o;o.low++;o.died=(o.died||0)+1;};g.player.receiveDamage=(a,...r)=>{const h0=g.player.health,s0=g.player.shield||0;const q=rd(a,...r);const L=g.descent.rule?g.descent.rule.loc(g.player.pos):[0,0];const d=(h0+s0)-(g.player.health+(g.player.shield||0));if(d>0.5)window.__hits.push([Math.round(g.time*10)/10,Math.round(d),String(r[5]||(r[0]&&(r[0].name||r[0].ai))||''),Math.round(g.player.health),L.map(Math.round)]);return q;};window.__o={dmg:0,hits:0,low:0,al:0,an:0,mv:0,at:{},p:null};return [n,g.descent.level.name,g.toSpawn];}"""
STEP="""(secs)=>{const g=__dmh,P=g.player,D=g.descent,B=__bot,o=window.__o,R=D.raid;for(let t=0;t<secs;t+=0.1){for(let u=0;u<6;u++){const h0=P.health+(P.shield||0);__sim(1,B.input);const h1=P.health+(P.shield||0);if(h1<h0-0.01){o.dmg+=h0-h1;o.hits++;}}if(P.health<P.maxHealth*0.35){o.low++;P.health=P.maxHealth;}const Z=g.boss;if(Z&&!window.__bt){window.__bt=g.time;window.__bh=Math.round(Z.maxHealth);}
  if(R){for(const M of R.mv||[])if(!M.__s){M.__s=1;const n=M.k.slice(2);__mv[n]=(__mv[n]||0)+1;__seq.push(n+'@'+Math.round(g.time-(window.__bt||g.time))+'/'+Math.round((Z?Z.health/Z.maxHealth:0)*100));}if(R.act!==window.__ac){window.__ac=R.act;__acts.push([R.act,Math.round(g.time-(window.__bt||0))]);}const n=R.lv?R.lv.at:R.w(0,0,300);if(!isFinite(n.x+n.y+n.z))return {done:true,NAN:true,mv:R.mv.map(m=>m.k)};const u=Math.abs(n.x-R.c[0]),v=Math.abs(n.z-R.c[1]);if(R.ph===1&&(u>5700||v>5700||n.y<100||n.y>3700))__odd.push([R.mv.map(m=>m.k+m.t.toFixed(1)).join(),Math.round(u),Math.round(n.y),Math.round(v)]);const q=R.loc(P.pos);o.x=q.map(Math.round);if(Math.max(Math.abs(q[0]),Math.abs(q[1]))>5950&&R.ph===1)__odd.push(['player out',...o.x]);
   if(R.mv.length===0&&R.ph===1)o.idle=(o.idle||0)+0.1;o.vis=(o.vis||0)+0.1;}
  if(o.p)o.mv+=Math.min(200,Math.hypot(P.pos.x-o.p[0],P.pos.z-o.p[1]));o.p=[P.pos.x,P.pos.z];o.an++;
  if(D.cleared||g.victory)return {done:true,t:Math.round(g.time),fight:Math.round(g.time-(window.__bt||0)),low:o.low,dpm:Math.round(o.dmg/(o.an*0.1)*60),hpm:Math.round(o.hits/(o.an*0.1)*60),idle:Math.round(o.idle||0)};}return {done:false,t:Math.round(g.time),hp:g.boss?+(g.boss.health/g.boss.maxHealth).toFixed(2):null,low:o.low,dpm:Math.round(o.dmg/(o.an*0.1)*60),phase:g.phase,odd:window.__odd.length,at:o.x};}"""
SUM="""()=>{const g=__dmh,H=window.__hits,by={};for(const h of H){const k=h[2];by[k]=by[k]||[0,0];by[k][0]+=h[1];by[k][1]++;}for(const k in by)by[k]=by[k].map(Math.round);return {mv:window.__mv,acts:window.__acts,seq:window.__seq.join(' '),hpB:window.__bh,died:window.__o.died||0,by,odd:window.__odd.slice(0,12),maxHp:g.player.maxHealth};}"""
SKIP="()=>{window.__acts=[];window.__odd=[];window.__mv=window.__mv||{};window.__seq=window.__seq||[];}"
KS=float(os.environ.get('KS','0'))
BOT+='''
(()=>{const f=__bot.aimPt.bind(__bot);__bot.aimPt=(E)=>{const R=__dmh.descent&&__dmh.descent.raid;if(E&&E.isBoss&&R&&R.mo&&(R.mo.heart||R.mo.knot)&&((__dmh.time*0.37)%%1)<%s){const k=(R.mo.heart||R.mo.knot).position;return k.clone();}return f(E);};})();'''%KS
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
                if os.environ.get('DBG'): print(json.dumps(await pg.evaluate("""()=>{const g=__dmh,P=g.player,E=g.boss,B=__bot,R=g.descent.raid;if(!E)return 'no boss';if(!E.__c){E.__c=1;const f=E.takeHit.bind(E);window.__th=[0,0];E.takeHit=(a,...r)=>{const h=E.health,q=f(a,...r);__th[0]++;__th[1]+=h-E.health;return q;};}const a=B.aimPt(E),e=P.eye();if(!R.__sh){R.__sh=1;window.__ro={};const f=R.shape.bind(R);R.shape=(...q)=>{const v=f(...q);if(v!==null){const k=E.rayRole;__ro[k]=(__ro[k]||0)+1;}else __ro.miss=(__ro.miss||0)+1;return v;};}const o=[Math.round(g.time),'P',R.loc(P.pos).map(Math.round),'E',R.loc(E.pos).map(Math.round),Math.round(E.health/E.maxHealth*100),'tgt',B.tgt&&(B.tgt.isBoss?'BOSS':B.tgt.ai),B.tgt&&B.sees(g,e,B.tgt),'aim',Math.round(a.y-E.pos.y),'hits',__th.map(Math.round),'alive',g.aliveCount(),'slot',P.slot&&[P.slot.mag,P.slot.res,P.slot.def],JSON.stringify(window.__ro||{}),'dist',Math.round(Math.hypot(P.pos.x-E.pos.x,P.pos.z-E.pos.z)),'arm',E.armorK,R.mode];__th[0]=__th[1]=0;return o;}""")), flush=True)
                if r['done'] or r['t'] > float(os.environ.get('TMAX','1100')) or r.get('phase')=='GameOver': print(json.dumps(await pg.evaluate(SUM)), flush=True); break
            print(json.dumps([a, r, round(time.time() - t0)]), flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
