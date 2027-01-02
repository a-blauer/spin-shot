# left_behind.py DIST KEY.. : (NOTES 613) who is left behind in another part of a level, does he come to you? The player stands in each part in turn, two dozen of the horde in the others; 50 s later: who is still far off, and does he move. env KINDS=Pincher,..
import asyncio, sys, http.server, threading, functools, os, json
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1], sys.argv[2:]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
JS = """async([key,kinds])=>{window.__dmhHold=true;__metaOff();const g=__dmh,D=g.descent,P=g.player;g.godMode=true;P.god=true;g.render=()=>{};D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);__sim(3,{});await new Promise(r=>setTimeout(r,4000));__sim(30,{});const R=D.rule,A=D.A();if(!R||D.isRaid&&D.isRaid())return null;let a=77;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
 const E0=__DATA.enemies,L0=kinds.length?kinds:null,out=[];
 for(let k=1;k<3;k++){ if(R.__jump)R.__jump(k); for(const E of g.enemies){E.dead=E.remove=true;} g.toSpawn=g.spawned;__sim(5,{});
  /* the way is open and you are in the next part: what the host does when everybody has crossed */
  const go=window.__go&&window.__go[key]; if(go)go(R,g,k); __sim(40,{});
  const pts=[];for(let i=0;i<9000&&pts.length<700;i++){const x=(rnd()*2-1)*A.hx,y=(rnd()*2-1)*A.hy,[cx,cy]=g.cellOf(A.c[0]+x,A.c[1]+y);if(g.navValid(cx,cy)&&g.navFree(cx,cy))pts.push([x,y]);}
  const part=(x,y)=>R.place?R.place(R.w(x,y,(R.floorAt?0:0)+90)):-1, here=pts.filter(p=>part(...p)===k), there=pts.filter(p=>part(...p)===k-1); if(!here.length||!there.length){out.push([k,'no places',here.length,there.length]);continue;}
  const h=here[Math.floor(rnd()*here.length)],w=R.w(h[0],h[1],0);P.pos.set(w.x,(R.floorAt?R.floorAt(h[0],h[1]):w.y)+95,w.z);P.vel.set(0,0,0);__sim(20,{});
  const names=L0||[...new Set(E0.filter(e=>e.folk&&(D.level.folk||[]).includes&&true).map(e=>e.model))]; const mine=[];
  for(let i=0;i<24;i++){const p=there[Math.floor(rnd()*there.length)],q=R.w(p[0],p[1],96),nm=names[i%names.length],d=E0.findIndex(e=>e.model===nm);if(d<0)continue;const E=g.spawnEnemy(d,q,false,-1,1,1,0,false);if(E){E.fromSpawner=true;g.spawned++;g.toSpawn=g.spawned;mine.push([E,p,nm]);}}
  const t0=g.time;let P10=null;for(let s=0;s<50;s++){P.health=P.maxHealth;P.dead=P.downed=false;__sim(60,{});if(s===39)P10=mine.map(m=>m[0].pos.clone());if(s%5===0)await new Promise(r=>setTimeout(r,0));}
  const far=mine.map((m,i)=>[m,i]).filter(([m,i])=>!m[0].remove&&!m[0].dead&&m[0].pos.distanceTo(P.pos)>1500).map(([m,i])=>{const E=m[0],c=g.cellAt(E.pos.x,E.pos.z),[lx,ly]=R.loc(E.pos);return [m[2],[Math.round(m[1][0]),Math.round(m[1][1])],'->',[Math.round(lx),Math.round(ly)],'d',Math.round(E.pos.distanceTo(P.pos)),'moved',Math.round(E.pos.distanceTo(P10[i])),'nav',g.navDist[c]>1e8?'none':Math.round(g.navDist[c]),'ai',E.ai,'sees',!!E.canSee(P.pos),'stuckT',+(E.stuckT||0).toFixed(1),'lostT',+(E.lostT||0).toFixed(1)].join(' ');});
  out.push({part:k,me:h.map(Math.round),put:mine.length,gone:mine.filter(m=>m[0].remove||m[0].dead).length,far});}
 return out;}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for k in KEYS:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
            try:
                await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('!!(window.__dmh && window.__dmh.player && window.__levels)', timeout=300000)
                await pg.evaluate("async(k)=>{for(const q of k)await __loadFolk(q)}", [q for q in os.environ.get('FOLK','').split(',') if q])
                if os.environ.get('GO'): await pg.evaluate('(s)=>{window.__go=(new Function("return ("+s+")"))();}', os.environ['GO'])
                r = await pg.evaluate(JS, [k, [q for q in os.environ.get('KINDS','').split(',') if q]])
                for q in r or []: print(k, json.dumps({x:y for x,y in q.items() if x!='far'}) if isinstance(q,dict) else q, flush=True); [print('    ', f, flush=True) for f in (q.get('far',[]) if isinstance(q,dict) else [])]
            except Exception as e: print(k, 'FAIL', str(e)[-400:], flush=True)
            await b.close()
    s.shutdown()
asyncio.run(main())
