s=open('/tmp/w33/steps.py').read()
s=s.replace("# steps.py DIST KEY,KEY|all SECS [TOP] :","# whole.py DIST KEY,KEY|all SECS [TOP] : steps.py for whole levels: a bot that is helped along (what is near it drops dead now and then, it goes where the level wants it) plays each from its start to its end, boss and all, SECS of the game's time at most (NOTES 553). As")
a=s.index(" for(let i=0;i<N&&!D.cleared&&!g.victory;i++){"); b=s.index("if(i===120&&window.__boss)",a)
s=s[:a]+""" const V=__THREE.Vector3,A=D.A();const help=(i)=>{const R=D.rule;const b=R&&R.bot?R.bot():null;if(b){const dx=b.x-P.pos.x,dz=b.z-P.pos.z,d=Math.hypot(dx,dz);if(d>250){const s=Math.min(d,900*0.1);P.pos.x+=dx/d*s;P.pos.z+=dz/d*s;const TT=A.terrain;P.pos.y=(TT?TT.H(P.pos.x,P.pos.z):0)+95;P.vel.set(0,0,0);}}
  let n=0;for(const E of g.enemies){if(E.dead||E.burrowed||E.emerge>0.4)continue;if(E.isBoss){E.health-=E.maxHealth*0.0035;if(E.health<=0)E.takeHit(1e9,E.pos,new V(0,0,1),false);continue;}const d=Math.hypot(E.pos.x-P.pos.x,E.pos.z-P.pos.z);if(d<1300&&n<2&&Math.random()<0.5){n++;E.takeHit(1e9,P.pos,new V(0,0,1),false);}}
  if(g.boss&&g.boss.parts)for(const q of g.boss.parts)if(!q.dead&&q.hp>0)q.hp-=q.maxHp*0.002;if(D.rule&&D.rule.hurtAll)D.rule.hurtAll(0.002);};
 for(let i=0;i<N&&!D.cleared&&!g.victory;i++){if(i%%6===0)help(i);"""+s[b:]
s=s.replace("if(draw){const t1=performance.now();window.__rn();","if(draw&&i%%4===0){const t1=performance.now();window.__rn();").replace("n = len(q) // (2 if DRAW else 1)","n = int(len(q) / (1.25 if DRAW else 1))")
open('/tmp/w33/whole.py','w').write(s)
s=open('/tmp/w33/whole.py').read()
s=s.replace("const c0=performance.now();__calib__();","{const G=g.world.constructor.PRIM_GEOS;window.__ls=[];if(!G.__p){G.__p=1;const p=Array.prototype.push;G.push=function(x){if(window.__ls){const q=Error.stackTraceLimit;Error.stackTraceLimit=12;const st=new Error().stack.split('\\\\n').slice(2).map(l=>(l.match(/at (?:new )?([\\\\w.$]+)/)||[])[1]||'').filter(n=>n&&!/^(shapeId|shp|mesh|Object|Array|eval)/.test(n)).slice(0,4).join('<');Error.stackTraceLimit=q;window.__ls.push([x.userData.shape,st]);}return p.call(this,x);};}}const c0=performance.now();__calib__();",1)
s=s.replace(" return {enter,c0,T,ev,"," return {ls:window.__ls.splice(0),enter,c0,T,ev,",1)
s=s.replace("            # the profile's clock","            if r['ls']: print('    shapes made in the middle of it (%d): %s' % (len(r['ls']), '; '.join('%s [%s]' % (a, b) for a, b in r['ls'][:40])), flush=True)\n            # the profile's clock",1)
open('/tmp/w33/whole.py','w').write(s)
s=open('/tmp/w33/whole.py').read()
s=s.replace("window.__ls=[];if(!G.__p)","window.__ls=[];if(window.__fdHook){__fdHook();if(!window.__upk){window.__upk=1;for(const n of ['texSubImage2D','texImage2D','texStorage2D','bufferData']){const o=WebGL2RenderingContext.prototype[n];WebGL2RenderingContext.prototype[n]=function(...a){const t=performance.now(),r=o.apply(this,a),d=performance.now()-t;if(window.__upl&&d>6)window.__upl.push([n,Math.round(d),window.__fdObj||'?']);return r;};}}__fd.log.length=0;__fd.on=true;window.__upl=[];}if(!G.__p)",1)
s=s.replace(" return {ls:window.__ls.splice(0),"," if(window.__fd)__fd.on=false;return {fd:window.__fd?__fd.log.splice(0):[],up:(window.__upl||[]).splice(0),ls:window.__ls.splice(0),",1)
s=s.replace("            # the profile's clock","            for q in r.get('fd', [])[:16]: print('    first drawn in the middle of it: %s %s %s' % (q[0], q[2], q[1][:240]), flush=True)\n            for q in r.get('up', [])[:10]: print('    sent in the middle of it: %s %d ms %s' % (q[0], q[1], q[2][:200]), flush=True)\n            # the profile's clock",1)
s=s.replace("await pg.goto(f'http://127.0.0.1:","await pg.add_init_script(path='/tmp/w33/firstdraw.js'); await pg.goto(f'http://127.0.0.1:",1)
s=s.replace("window.__stub=1;for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements'])WebGL2RenderingContext.prototype[n]=function(){};","window.__stub=1;window.__fd.stub=true;",1)
open('/tmp/w33/whole.py','w').write(s)
