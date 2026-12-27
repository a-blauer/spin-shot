# ls.py DIST SEEDS SECS: the Last Stand with the test player: how much it is hurt and how much it kills, step by step, and when it would have died for the first time. It does not die.
import asyncio, sys, json, http.server, threading, functools, os
from playwright.async_api import async_playwright
DIST,SEEDS,SECS=sys.argv[1],[int(x) for x in sys.argv[2].split(',')],float(sys.argv[3]); PULL=float(os.environ.get('PULL','4'))
BOT=open('/tmp/w18/bot_way.js').read().replace("const u = M.u, z = u.sz.value","if (M.kind === 3) { if (M.age > window.__react && M.age < M.life && M.test(P.pos.x, P.pos.z)) { const V = window.__way(); if (V) { ex += V.x * 3; ez += V.z * 3; if (V.left < 0.5) urgent = 1; } } continue; } const u = M.u, z = u.sz.value").replace("if (M.age > M.life + 0.1) continue;","if (M.age > M.life + 0.1) continue; if (M.age < window.__react) continue;")+"\nwindow.__dodge='own';window.__tails=0;window.__react=0.4;"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
SET="""([n,gl])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();for(let k=1;k<n;k++)M.clearLevel(k);for(const G of ['Copperhead','Quarter Horse'])M.addGunKill(G,gl);
 for(const id of ['rate','reload','mag','crit']){M.giveMod(id);M.addSpores(4000);for(let i=0;i<2;i++)M.upgradeMod(id);for(const G of ['Copperhead','Quarter Horse'])M.toggleMod(G,id);}
 window.__dmhHold=true;M.setLevelPick(n);__beginRun();__bot.reset();const g=__dmh;g.render=()=>{};const o=window.__o={dmg:0,low:0,first:0,k:0,L:[],an:0};g.playerDied=()=>{const P=g.player;P.dead=false;P.downed=false;P.health=P.maxHealth;g.vm.hidden=false;o.low++;if(!o.first)o.first=g.descent.ls?g.descent.ls.t:g.time;};
 window.__by={};const rd=g.player.receiveDamage.bind(g.player);g.player.receiveDamage=(a,...r)=>{const h0=g.player.health,s0=g.player.shield||0,q=rd(a,...r),d=(h0+s0)-(g.player.health+(g.player.shield||0));if(d>0.5){const k=String(r[5]||(r[0]&&(r[0].name||r[0].ai))||'?');window.__by[k]=(window.__by[k]||0)+d;}return q;};return [n,g.descent.level.name];}"""
STEP="""([secs,pull])=>{const g=__dmh,P=g.player,D=g.descent,B=__bot,o=window.__o,R=D.rule;for(let t=0;t<secs;t+=0.1){for(let u=0;u<6;u++){const h0=P.health+(P.shield||0);__sim(1,B.input);const h1=P.health+(P.shield||0);if(h1<h0-0.01)o.dmg+=h0-h1;}
  if(R&&R.choose&&R.ph===1&&R.pt>pull)R.go(2,R.arg);
  o.alive=(o.alive||0)+g.enemies.length;o.an++;const LS=D.ls;if(LS&&LS.min!==o.m){if(o.m!==undefined)o.L.push([Math.round(o.dmg-(o.d0||0)),(g.kills||P.kills||0)-(o.k0||0),o.low-(o.l0||0),Math.round(o.alive/o.an)]);o.m=LS.min;o.d0=o.dmg;o.k0=g.kills||P.kills||0;o.l0=o.low;o.alive=0;o.an=0;}}
  return {t:D.ls?Math.round(D.ls.t):0,L:o.L,first:Math.round(o.first),by:window.__by,phase:g.phase,maxHp:P.maxHealth};}"""
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=DIST)); threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for seed in SEEDS:
            pg=await b.new_page(viewport={'width':160,'height':90}); pg.set_default_timeout(1200000); pg.on('pageerror',lambda e:print('[pe]',str(e)[:300],flush=True))
            await pg.add_init_script("(()=>{let a=%d;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})()"%(seed*7919+13))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta',timeout=240000)
            await pg.evaluate(BOT); a=await pg.evaluate(SET,[25,int(os.environ.get('GK','900'))]); r=None; n=0
            while n<SECS*1.4:
                r=await pg.evaluate(STEP,[[10,PULL]] and [10,PULL]); n+=10
                if r['t']>=SECS or r['phase']=='GameOver': break
            print(json.dumps([DIST.split('/')[-1] if 'hotfix' not in DIST else 'OLD',seed,a[1],'t',r['t'],'first',r['first'],'hp',r['maxHp'],'steps [hurt,kills,deaths,alive]',r['L'],{k:round(v) for k,v in sorted(r['by'].items(),key=lambda q:-q[1])[:8]}]),flush=True); await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
