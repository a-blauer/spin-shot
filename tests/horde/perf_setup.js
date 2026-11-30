(()=>{const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};D.enter(3);__sim(90);
window.__mix=[0,0,0,1,1,2,3,4,5,5,6,7,8,9,11,12];
window.__fill=(n)=>{const g=__dmh;for(const O of g.enemies){O.dead=true;O.remove=true;if(O.puppet)O.puppet.visible=false;}__sim(2);g.toSpawn=g.spawned;let k=0,tries=0;while(k<n&&tries<n*4){tries++;const at=g.pickSpawn(false);if(!at)continue;const E=g.spawnEnemy(__mix[k%__mix.length],at,false,-1,1,1,0,false);if(E)k++;}return k;};
return 'setup';})()
