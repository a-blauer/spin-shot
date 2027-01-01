const out=[]; const RR=window.__renderer; const meas=async(l,x,y,z,ax,ay,az)=>{ RR.info.autoReset=false; RR.info.reset(); await v(l,x,y,z,ax,ay,az); out.push([l,RR.info.render.calls,Math.round(RR.info.render.triangles/1000)]); RR.info.autoReset=true; };
const time=(l,n)=>{ const rr=g.render; g.render=()=>{}; const t=performance.now(); for(let i=0;i<n;i++){hold();__sim(1,{});} out.push([l,'ms/step',+((performance.now()-t)/n).toFixed(2)]); g.render=rr; };
await sim(1,hold); await meas('asleep',0,-1500,150,0,2600,400); time('asleep',200);
await awake(); await meas('act1',0,-1500,150,0,2600,400); await go('m_swat',[3,0],[0.3],[0,-900],null); time('swat',120); await go('m_poke',[5,0],[0.3],[0,-900],null); time('poke',120); time('idle',200);
await act(2); await go('m_wolf',[3],[0.5],[0,-900],null); await meas('wolf',0,-1500,150,0,2600,400); time('wolf',160); await go('m_spider',[900,900,-2,4],[0.5],[0,-900],null); time('spider',200);
await act(3); await go('m_breath',[2],[1.6],[0,-900],null); await meas('breath',0,-1900,150,0,2600,400); time('breath',100); await go('m_beat',[6],[1.0],[0,-900],null); time('beat',100); await go('m_hug',[],[1.0],[0,-900],null); time('hug',100);
await meas('act3 from the back',0,2000,300,0,-3000,300);
const E0=F.bossE(); E0.health=E0.maxHealth*0.02; await sim(0.1,hold); E0.takeHit(1e12,P.pos,V(0,0,1),false); await sim(4,hold); time('end 4s',100); await sim(8,hold); await meas('end',0,-1500,150,0,2600,400); time('end 12s',100);
return JSON.stringify(out);
