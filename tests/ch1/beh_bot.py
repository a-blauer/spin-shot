# a Behemoth played by the bot: bot.py KEY SECS [GUNLV] ; DIST. How long, what it did, what hit, whether feet slide and blows land on their marks
import asyncio, sys, json, os, http.server, threading, functools, random
from playwright.async_api import async_playwright
PORT = random.randint(20000, 40000); KEY = sys.argv[1]; SECS = float(sys.argv[2]); GL = int(sys.argv[3]) if len(sys.argv) > 3 else 900
BOT = open('/home/claude/dmh-test/bot/bot.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,secs,gl])=>{const M=__Meta;__metaOff();M.setCreated&&M.setCreated();const L=__levels().find(q=>q.key===key);for(let n=1;n<L.n;n++)M.clearLevel(n);for(const G of ['Copperhead','Quarter Horse'])M.addGunKill(G,gl);
 for(const id of ['rate','reload','mag','crit']){M.giveMod(id);M.addSpores(4000);for(let i=0;i<2;i++)M.upgradeMod(id);for(const G of ['Copperhead','Quarter Horse'])M.toggleMod(G,id);}
 window.__dmhHold=true;M.setLevelPick(L.n);__beginRun();__bot.reset();const g=__dmh,P=g.player,D=g.descent,B=__bot;g.render=()=>{};const o={key,mv:{},ph:[],hits:{},dmg:0,slide:0,slideN:0,off:[],hp:[],deaths:0};
 let R=null,ph=-1,last=null;const t0=()=>+g.time.toFixed(1);const rd=P.receiveDamage;P.receiveDamage=function(a,s,...r){const h=this.health+(this.shield||0);const v=rd.call(this,a,s,...r);const d=h-this.health-(this.shield||0);if(d>0){const n=(s&&s.label)||(s&&s.displayName&&s.displayName())||'?';o.hits[n]=(o.hits[n]||0)+Math.round(d);o.dmg+=d;}return v;};
 for(let t=0;t<secs;t+=0.1){R=D.raid;if(R&&!R.__w){R.__w=1;const b0=R.begin1.bind(R);R.begin1=(k,...a)=>{(o.seq=o.seq||[]).push(t.toFixed(0)+k.slice(2));o.mv[k]=(o.mv[k]||0)+1;return b0(k,...a);};
    if(R.feet){const an=R.animate.bind(R);R.animate=(dt,ti)=>{const w=R.feet.map(F=>[F.x,F.y,F.z]);const mvs=R.mv.map(m=>m.k).join();an(dt,ti);};const tk=R.tick.bind(R);let pf=null;R.tick=(dt)=>{tk(dt);const nf=R.feet.map(F=>[F.x,F.y,F.z]);if(pf&&R.ph===1)nf.forEach((f,i)=>{const p=pf[i],d=Math.hypot(f[0]-p[0],f[1]-p[1]);if(d>2&&f[2]<12&&p[2]<12&&R.kneel===0){o.slide+=d;o.slideN++;const k=R.mv.map(m=>m.k).join()||'none';(o.sl=o.sl||{})[k]=Math.round(((o.sl||{})[k]||0)+d);}});pf=nf;};
     const hd=R.hitDisc.bind(R);R.hitDisc=(x,y,r,k,n,...a)=>{if(/jaws/.test(n)){const q=R.loc(R.head.localToWorld(R.w(0,0,0).set(0,-100,500)));o.off.push(['jaws',Math.round(Math.hypot(q[0]-x,q[1]-y))]);}if(/fist/.test(n)){const q=R.arms.map(A=>{const p=A.w.clone().addScaledVector(A.d,400),l=R.loc(p);return [Math.hypot(l[0]-x,l[1]-y),p.y];}).sort((a,b)=>a[0]-b[0])[0];o.off.push(['fist',Math.round(q[0]),Math.round(q[1])]);}return hd(x,y,r,k,n,...a);};}}
  __sim(6,B.input);if(P.health<P.maxHealth*0.35){o.deaths++;P.health=P.maxHealth;}if(P.dead){P.dead=false;P.health=P.maxHealth;}
  if(R&&R.ph!==ph){ph=R.ph;o.ph.push([t0(),ph]);}if(g.boss&&Math.round(t*10)%150===0)o.hp.push([Math.round(t),Math.round(g.boss.health/g.boss.maxHealth*100),P.weapons.reduce((a,W)=>a+(W.def>=0?W.ammo+W.reserve:0),0),B.tgt?(B.tgt.isBoss?'B':B.tgt.sac!==undefined?'S':'e'):'-']);
  if(D.cleared||g.victory){o.cleared=t0();break;}}
 o.dmg=Math.round(o.dmg);o.bossHp=g.boss?Math.round(g.boss.health):0;o.max=g.boss?Math.round(g.boss.maxHealth):0;o.pmax=P.maxHealth;o.atk=g.boss?Math.round(g.boss.attackDamage):0;o.R=P.damageReport?P.damageReport().slice(0,5).map(r=>r.who+' '+r.total):0;if(o.seq)o.seq=o.seq.join(' ');return o;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(Q, directory=os.environ.get('DIST', '/tmp/fldist'))); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(1200000)
        pg.on('pageerror', lambda e: print('[pageerror]', e, (e.stack or '')[:600], flush=True)); pg.on('console', lambda m: print('[err]', m.text[:700], flush=True) if m.type == 'error' and '404' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__Meta', timeout=60000)
        await pg.evaluate(BOT); await pg.evaluate('(m)=>{window.__mouth=m}', float(os.environ.get('MOUTH','0')))
        r = await pg.evaluate(JS, [KEY, SECS, GL]); print(json.dumps(r), flush=True)
        await b.close()
    s.shutdown()
asyncio.run(main())
