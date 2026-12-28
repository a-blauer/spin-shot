# crowd.py DIST KEY,KEY SECS [DMGK] : the bot plays; how many creatures are about it, in the horde before the last wave and in the last wave, and how fast they come. env PRESS=0.5 (how well the player is doing, held), GOD=0: it can be hurt, and what it loses a second is counted
import asyncio, sys, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); K = float(sys.argv[4]) if len(sys.argv) > 4 else 3; BOT = open('/home/claude/dmh-test/bot/bot.js').read(); PRESS = os.environ.get('PRESS', '0.6')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
RUN = """async([key,secs,K,press])=>{const g=__dmh,D=g.descent,P=g.player,B=window.__bot;window.__dmhHold=true;__metaOff();g.render=()=>{};g.tip=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);B.reset();for(let i=0;i<30;i++)__sim(2,{});await new Promise(r=>setTimeout(r,2500));
 const Pr=Object.getPrototypeOf(P);if(!P.__dd){P.__dd=P.dealDamage;P.dealDamage=function(E,a,...r){return P.__dd.call(this,E,a*(window.__K||1),...r);};}window.__K=K*(1+0.11*Math.max(0,D.depth-2));let lost=0,by={};const rd=P.__rd||(P.__rd=P.receiveDamage);P.receiveDamage=function(a,...r){const h=this.health+(this.overshield||0);const q=rd.call(this,a,...r);const d=Math.max(0,h-this.health-(this.overshield||0));lost+=d;const s=r[0],n=String(r[5]||(s&&(s.name||s.kind||(s.data&&s.data.name)||(s.displayName&&s.displayName())))||'?');by[n]=(by[n]||0)+d;return q;};
 const phase={};let boss=null;const T0=g.time;for(let i=0;i<secs*60;i++){__sim(1,B.input);P.slot.ammo=Math.max(P.slot.ammo,2);P.slot.reserve=Math.max(P.slot.reserve,200);if(P.health<P.maxHealth*0.5)P.health=P.maxHealth;if(P.dead){P.dead=false;P.health=P.maxHealth;}g.press=press;
  const R=D.rule,k=g.boss&&!g.boss.dead?'boss':D.beats&&D.beats.on&&D.beats.ended?'last':D.cleared?'done':'horde';if(k==='done'||g.victory)break;const q=phase[k]||(phase[k]={n:0,a:0,max:0,s0:g.spawned,k0:g.killed,lost0:lost,near:0});q.n++;const al=g.aliveCount();q.a+=al;q.max=Math.max(q.max,al);let nr=0;if(i%10===0){for(const E of g.enemies)if(!E.dead&&E.pos.distanceTo(P.pos)<900)nr++;q.near+=nr*10;}q.s1=g.spawned;q.k1=g.killed;q.lost1=lost;if(i%600===0)await new Promise(r=>setTimeout(r,0));}
 const out={lvl:D.level.n,pow:D.level.power,cap:g.capNow(),of:g.toSpawn,max:P.maxHealth};for(const k in phase){const q=phase[k],s=q.n/60;out[k]={s:Math.round(s),avg:+(q.a/q.n).toFixed(1),max:q.max,near:+(q.near/q.n).toFixed(1),in_s:+((q.s1-q.s0)/s).toFixed(2),kill_s:+((q.k1-q.k0)/s).toFixed(2),lost_s:+((q.lost1-q.lost0)/s).toFixed(2)};}out.by=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([n,v])=>n+' '+Math.round(v)).join(', ');return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for k in KEYS.split(','):
            pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(1800000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(BOT); await pg.evaluate('__diffTest.setDifficulty(0)')
            try: print(k, json.dumps(await pg.evaluate(RUN, [k, SECS, K, float(PRESS)])), flush=True)
            except Exception as e: print(k, 'FAIL', str(e)[:300], flush=True)
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
