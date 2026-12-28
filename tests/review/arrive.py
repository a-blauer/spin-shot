# arrive.py DIST KEY,KEY SECS [DMGK] : where a level's creatures come in, seen from the player: how near, how many behind his back; and from how many sides he is pressed. The bot plays
import asyncio, sys, os, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS, SECS = sys.argv[1], sys.argv[2], float(sys.argv[3]); K = float(sys.argv[4]) if len(sys.argv) > 4 else 5; BOT = open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
RUN = """async([key,secs,K])=>{const g=__dmh,D=g.descent,P=g.player,B=window.__bot;window.__dmhHold=true;__metaOff();g.render=()=>{};g.tip=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);B.reset();for(let i=0;i<30;i++)__sim(2,{});await new Promise(r=>setTimeout(r,2500));
 if(!P.__dd){P.__dd=P.dealDamage;P.dealDamage=function(E,a,...r){return P.__dd.call(this,E,a*(window.__K||1),...r);};}window.__K=K*(1+0.11*Math.max(0,D.depth-2));let lost=0,shots=0;const rd=P.receiveDamage;P.receiveDamage=function(a,...r){const h=this.health+(this.overshield||0);const q=rd.call(this,a,...r);const d=Math.max(0,h-this.health-(this.overshield||0));lost+=d;if(d>0)shots++;return q;};
 const seen=new WeakSet(),A={n:0,near:0,back:0,nearback:0,d:0,emerge:0};let sides=0,sn=0,sp=0,wet=0;const kinds={};const T0=g.time;
 for(let i=0;i<secs*60;i++){__sim(1,B.input);P.slot.ammo=Math.max(P.slot.ammo,2);P.slot.reserve=Math.max(P.slot.reserve,200);if(P.health<P.maxHealth*0.5)P.health=P.maxHealth;if(P.dead){P.dead=false;P.health=P.maxHealth;}g.press=0.6;if(g.phase!=='Round')break;
  const f=P.forward();const fl=Math.hypot(f.x,f.z)||1;for(const E of g.enemies){if(E.dead||seen.has(E))continue;seen.add(E);const dx=E.pos.x-P.pos.x,dz=E.pos.z-P.pos.z,d=Math.hypot(dx,dz)||1,c=(dx*f.x+dz*f.z)/d/fl;A.n++;A.d+=d;if(d<1400)A.near++;if(c<-0.2)A.back++;if(d<1600&&c<-0.2)A.nearback++;const k=E.data&&E.data.name||E.ai;kinds[k]=(kinds[k]||0)+1;}
  if(i%15===0){const S=new Set();let any=0;for(const E of g.enemies)if(!E.dead){const dx=E.pos.x-P.pos.x,dz=E.pos.z-P.pos.z;if(Math.hypot(dx,dz)<1500){S.add(Math.floor((Math.atan2(dz,dx)+Math.PI)/(Math.PI/4)));any++;}}sides+=S.size;sp+=any;sn++;}
  if(i%600===0)await new Promise(r=>setTimeout(r,0));}
 const s=g.time-T0;return {n:A.n,dist:Math.round(A.d/A.n),within1400:Math.round(100*A.near/A.n)+'%',behind:Math.round(100*A.back/A.n)+'%',behind_near:Math.round(100*A.nearback/A.n)+'%',sides:+(sides/sn).toFixed(1),within1500:+(sp/sn).toFixed(1),lost_s:+(lost/s).toFixed(2),hits_min:Math.round(shots/s*60),s:Math.round(s),killed:g.killed,kinds:Object.entries(kinds).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(', ')};}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for k in KEYS.split(','):
            pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(1800000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
            await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(BOT); await pg.evaluate('__diffTest.setDifficulty(0)')
            try: print(k, json.dumps(await pg.evaluate(RUN, [k, SECS, K])), flush=True)
            except Exception as e: print(k, 'FAIL', str(e)[:300], flush=True)
            await pg.close()
        await b.close()
    s.shutdown()
asyncio.run(main())
