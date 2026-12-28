# memleak.py DIST KEY,KEY|all [ROUNDS=2] : goes into each level, fights a little, looks round, goes home, again and again; what the graphics card still holds that came in the last round (shapes, pictures, surfaces that nobody gave back), by level and by what it hung on
import asyncio, sys, re, os, http.server, threading, functools
from playwright.async_api import async_playwright
src = open('/tmp/w33/rev.py').read(); ENTER = eval(re.search(r'ENTER = (""".*?""" % os\.environ\.get\(\'PERF\', \'0\'\))', src, re.S).group(1))
D, KEYS = sys.argv[1:3]; ROUNDS = int(sys.argv[3]) if len(sys.argv) > 3 else 2
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
HOOK = """()=>{const T=__THREE,P=T.EventDispatcher.prototype,S=window.__held=new Map(),add=P.addEventListener,rem=P.removeEventListener;window.__rd=0;window.__lv='';
 P.addEventListener=function(t,f){if(t==='dispose'&&!S.has(this.uuid))S.set(this.uuid,{r:window.__rd,lv:window.__lv,who:'',w:new WeakRef(this),k:this.isBufferGeometry?'shape':this.isMaterial?'surface':this.isTexture?'picture':this.isInstancedMesh?'many':'?'});return add.call(this,t,f);};
 P.removeEventListener=function(t,f){if(t==='dispose')S.delete(this.uuid);return rem.call(this,t,f);};}"""
PLAY = """()=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3,R=D.roster||{};g.godMode=true;let n=0;for(const c of ['s','m','h','f','o'])for(const i of (R[c]||[]).slice(0,3))g.spawnEnemy(i,P.pos.clone().add(new V((n++%7)*160-480,60,-700)),false,-1,1,1,0,false);
 for(let k=0;k<10;k++){__sim(12,()=>({fire:k%2}));P.yaw+=0.63;P.updateCamera(0.016);g.render();}
 for(const E of g.enemies.slice())if(!E.dead&&E.kill)try{E.kill()}catch(e){} __sim(30,()=>({}));g.render();
 const S=__held,name=(o)=>{const L=[];for(let p=o;p&&L.length<4;p=p.parent){const u=p.userData||{};L.push(p.name||u.k||u.kind||u.part||(u.compact?'gnome':'')||p.type.replace('Object3D','O'));}return L.join('<');};
 g.scene.traverse((o)=>{const q=(x)=>{const e=x&&S.get(x.uuid);if(e&&!e.who)e.who=name(o)+(o.geometry&&o.geometry.attributes.position?' '+o.geometry.attributes.position.count:'');};q(o.geometry);if(o.isInstancedMesh)q(o);for(const m of [].concat(o.material||[]))q(m);});
 if(g.vm&&g.vm.scene)g.vm.scene.traverse((o)=>{const e=o.geometry&&S.get(o.geometry.uuid);if(e&&!e.who)e.who='VM '+name(o);});}"""
HOME = """()=>{const g=__dmh;window.__lv='home';if(g.descent&&g.descent.leave)g.descent.leave();}"""
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc'])
        pg = await b.new_page(viewport={'width': 160, 'height': 90}); pg.set_default_timeout(900000); pg.on('pageerror', lambda e: print('[pe]', str(e)[:200], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate(HOOK)
        ks = await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')
        for r in range(ROUNDS):
            for k in ks:
                await pg.evaluate("([r,k])=>{window.__rd=r;window.__lv=k;}", [r, k]); await pg.evaluate(ENTER, [k, '']); await pg.evaluate(PLAY)
            m = await pg.evaluate("async()=>{const I=__renderer.info;gc();await new Promise(r=>setTimeout(r,50));gc();const S=[...__held.values()],n=(k)=>S.filter(q=>q.k===k).length;return [I.memory.geometries,I.memory.textures,I.programs.length,n('shape'),n('surface'),n('picture'),n('many'),S.filter(q=>!q.w.deref()).length,Math.round(performance.memory.usedJSHeapSize/1e6)];}")
            print('round %d: %d shapes, %d pictures, %d programs on the card; %d shapes, %d surfaces, %d pictures, %d crowds not given back, %d of them forgotten by the program; %d MB' % (r, *m), flush=True)
        # one more level at the end, so that the last one has been left too
        L = await pg.evaluate("""([r])=>{const m=new Map();for(const e of __held.values()){if(e.r<1)continue;const k=e.lv+' | '+e.k+(e.w.deref()?'':' (forgotten)')+' | '+(e.who||'?').replace(/\\d+$/,'');m.set(k,(m.get(k)||0)+1);}return [...m].sort((a,b)=>b[1]-a[1]);}""", [ROUNDS])
        last = ks[-1]
        for k, n in [x for x in L if not x[0].startswith(last + ' ')][:60]: print('  %4d %s' % (n, k[:170]))
        await b.close()
    s.shutdown()
asyncio.run(main())
