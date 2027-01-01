# late.py DIST KEY,KEY|all : which programs the graphics card still has to make in the middle of a level, after its loading screen: when its creatures come, die, when it is shot at, when spells go off, when the boss comes. One page for all the levels, so each program is told of once
import asyncio, sys, os, re, json, http.server, threading, functools
from playwright.async_api import async_playwright
D, KEYS = sys.argv[1:3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
PR = "()=>__renderer.info.programs.map(p=>p.cacheKey)"
def lab(c):
    q = c.split(','); d = []; k = 2
    while k < len(q) - 1 and re.match(r'^[A-Z][A-Z0-9_]*$', q[k]): d.append(q[k].replace('LX_', '') + ('=' + q[k + 1] if q[k + 1] != '1' else '')); k += 2
    r = q[k:]; return q[0] + '/' + q[1] + ' ' + ' '.join(d) + ' [' + r[-4] + ' ' + r[-3] + ' ' + r[-2] + ']'
ACT = [('creatures', "const R=D.roster;for(const k of ['s','m','h','f','o'])for(const i of (R[k]||[])){const at=P.pos.clone().add(new V(Math.random()*600-300,60,-700));g.spawnEnemy(i,at,false,-1,1,1,0,false);}__sim(24);"),
  ('shooting', "__sim(24,(i)=>({fire:true,firePressed:i%8===0?1:0}));"),
  ('killing', "for(const E of g.enemies)if(!E.dead)E.takeHit&&E.takeHit(1e6,E.pos,new V(0,0,-1),false);__sim(24);"),
  ('blast', "g.fx.explosion(P.pos.clone().add(new V(0,0,-600)),300,[1,.6,.2],true,true);__sim(6);"),
  ('spells', "if(P.classSpells)P.classSpells();for(let k=0;k<4;k++){try{P.castSlot&&P.castSlot(k);}catch(e){}__sim(16);}"),
  ('boss', "try{D.spawnBoss();}catch(e){}__sim(30);await new Promise(r=>setTimeout(r,900));for(let i=0;i<6;i++){__sim(40);g.render();}")]
if os.environ.get('ACTS'): ACT += [tuple(x) for x in json.load(open(os.environ['ACTS']))]      # what only this level has: [[name, js], ...]
async def main():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 320, 'height': 180}); pg.set_default_timeout(900000); pg.on('console', lambda m: print('[c]', m.text[:300], flush=True) if m.type in ('error','warning') and 'accounts' not in m.text and '403' not in m.text and 'ERR_' not in m.text else None); pg.on('pageerror', lambda e: print('[pe]', str(e)[:300], flush=True))
        await pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player && window.__levels', timeout=240000); await pg.evaluate("()=>{for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements'])WebGL2RenderingContext.prototype[n]=function(){};const P=__THREE.Material.prototype,f=P.setValues;P.setValues=function(v){Error.stackTraceLimit=9;this.__at=new Error().stack.split('\\n').slice(2).map(q=>(q.match(/at (?:new )?([\\w.$<>]+).*?:(\\d+):\\d+\\)?$/)||[]).slice(1,3).join(':')).filter(q=>!/^(ShaderMaterial|_Material|MeshBasic|Material)/.test(q)).slice(0,4).join('<');return f.call(this,v);};}"); had = set(await pg.evaluate(PR)); print('start', len(had), flush=True); LATE = []
        ks = await pg.evaluate('__levels().map(q=>q.key)') if KEYS == 'all' else KEYS.split(',')
        for k in ks:
            await pg.evaluate("""(key)=>{window.__curtain=true;window.__loaded=null;window.__dmhHold=false;const g=__dmh,D=g.descent;g.godMode=true;__metaOff();D.setLevel(__levels().find(q=>q.key===key).n);D.enter(1);}""", k)
            await pg.wait_for_function('window.__loaded', timeout=60000); w = await pg.evaluate('__loaded'); n = set(await pg.evaluate(PR)); print(k, 'behind the screen', len(n - had), 'in', round(w['all'] / 1000, 1), 's', flush=True); had |= n
            for nm, js in ACT:
                try: await pg.evaluate("async(js)=>{const g=__dmh,D=g.descent,P=g.player,V=__THREE.Vector3;window.__dmhHold=true;await (new (Object.getPrototypeOf(async()=>{}).constructor)('g','D','P','V',js))(g,D,P,V);for(let i=0;i<3;i++)g.render();}", js)
                except Exception as e: print('   ', nm, 'FAIL', str(e)[:160], flush=True)
                n = set(await pg.evaluate(PR)); new = n - had; had |= n
                for c in new:
                    who = await pg.evaluate("""(key)=>{const g=__dmh,R=__renderer,out=new Set();const name=(o)=>{const L=[];for(let p=o;p&&L.length<5;p=p.parent){const u=p.userData||{};L.push(p.name||u.k||u.kind||u.part||p.type+(Object.keys(u).length?'{'+Object.keys(u).slice(0,4)+'}':''));}return L.join('<')+' v'+(o.geometry&&o.geometry.attributes.position?o.geometry.attributes.position.count:0);};const go=(sc,t)=>sc&&sc.traverse((o)=>{for(const m of [].concat(o.material||[])){const q=R.properties.get(m);if(q&&q.programs&&q.programs.has(key))out.add(t+' '+name(o)+' '+m.type+' transp='+m.transparent+' tone='+m.toneMapped+' AT '+(m.__at||'?')+' col='+(m.color?m.color.getHexString():m.uniforms&&m.uniforms.uColor?m.uniforms.uColor.value.getHexString?.():''));}});go(g.scene,'world');go(g.vm&&g.vm.scene,'hands');return [...out].slice(0,4);}""", c)
                    src = await pg.evaluate("(key)=>{const R=__renderer,p=R.info.programs.find(q=>q.cacheKey===key),G=R.getContext();if(!p)return '';const L=G.getAttachedShaders(p.program).map(x=>G.getShaderSource(x));return L.map(t=>t.slice(t.indexOf('void main')-900,t.indexOf('void main')+300)).join(' ##### ');}", c); print('SRC', src[:2600].replace('\n',' ')) if os.environ.get('SRC') else None; LATE.append([k, nm, c, who]); print('   ', nm, lab(c), ' || '.join(who)[:700], flush=True)
        json.dump(LATE, open('/tmp/w33/late.json', 'w')); print('all', len(had), 'late', len(LATE)); await b.close()
    s.shutdown()
asyncio.run(main())
