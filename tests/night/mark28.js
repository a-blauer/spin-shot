async()=>{const g=__dmh,M=__Meta,P=g.player,V=__THREE.Vector3,out=[];__metaOff();for(let k=1;k<=40;k++)M.clearLevel(k);
 const kill=()=>{for(const E of g.enemies)if(!E.dead&&!E.isBoss)E.takeHit(1e12,E.pos,new V(0,1,0),false);};
 M.setLevelPick(28);__beginRun();__sim(20);const R=g.descent.rule;const c=g.descent.A().c;g.godMode=true;P.god=true;g.phaseTimer=0;let bad=0,run=0;
 for(let n=0;n<7000&&!R.won;n++){const m=R.mark();if(m&&Math.hypot(m.pos.x-c[0],m.pos.z-c[1])>30000){bad++;run++;if(run===1||run===100){const K=R.budNow;out.push(JSON.stringify([n,'knot',K.i,'lit',K.lit,'st',K.T.st,'sat',R.sat,'panel',(R.panel()||{}).text,'pos',K.T.pos.toArray().map(Math.round),'age',K.age,'t',K.t]));}}else{if(run)out.push('wrong for '+run+' frames, k '+R.k+' at frame '+n);run=0;}
  if(n%60===0){kill();let b=R.bot();if(b&&b.at)b=b.at;if(b){P.pos.set(b.x,b.y+60,b.z);P.vel.set(0,0,0);}}const T=R.budLit&&R.budLit.T;if(T&&n%90===89)R.took(T,3,new V(0,0,1),T.pos.clone(),1e6);P.health=P.maxHealth;__sim(1);if(R.budNow&&R.budNow.i>=1&&(R.sat===undefined||R.sat>0.3)&&(window.__rn=(window.__rn||0)+1)<60)g.render(0.016);}
 out.push('bad '+bad+(R.won?' won':' k '+R.k));return out;}
