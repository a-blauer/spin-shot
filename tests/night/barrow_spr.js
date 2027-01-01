const W0=console.warn,S={}; console.warn=(...a)=>{ if(String(a[0]).includes('missing')||String(a[1]).includes('undefined')){ const q=new Error().stack.split('\n').slice(2,7).map(x=>x.trim().slice(0,90)).join(' < '); S[q]=(S[q]||0)+1; } };
D.bossT=0.01; await sim(9,hold); g.render(); F.next=()=>{};
const cast=async(k,p,n)=>{F.stop();F.mv.length=0;F.cast(k,p);for(let i=0;i<n;i++){await sim(0.2,hold);g.render();}};
await cast('m_swat',[3,0],14);S['-swat']=Object.keys(S).length;await cast('m_poke',[5,0],14);await cast('m_scratch',[1,1],10);await cast('m_brush',[0],14);await cast('m_bite',[1],8);S['-act1']=Object.keys(S).length;
await act(2);await cast('m_idea',[1],26);await cast('m_wolf',[2],14);await cast('m_bird',[2],16);await cast('m_spider',[900,900,-2,2],20);S['-act2']=Object.keys(S).length;
globalThis.__open=1;await cast('m_cage',[],36);S['-cage']=Object.keys(S).length;F.act=3;await cast('m_breath',[1],12);await cast('m_beat',[6],16);await cast('m_stab',[5],14);await cast('m_hug',[],18);await cast('m_reach',[2,0],14);S['-act3']=Object.keys(S).length;
const E0=F.bossE();E0.health=1;E0.takeHit(1e12,P.pos,V(0,0,1),false);for(let i=0;i<70;i++){await sim(0.2,hold);g.render();}
return JSON.stringify(Object.entries(S));
