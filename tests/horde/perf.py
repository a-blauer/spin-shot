import json, subprocess, sys
NS = [int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else [50, 100, 200, 300]
room = int(sys.argv[2]) if len(sys.argv) > 2 else 3
setup = ("const g=__dmh,D=g.descent;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};D.enter(%d);__sim(90);" % room) + \
  "window.__mix=[0,0,0,1,1,2,3,4,5,5,6,7,8,9,11,12];" + \
  "window.__fill=(n)=>{const g=__dmh;for(const O of g.enemies){O.dead=true;O.remove=true;if(O.puppet)O.puppet.visible=false;}__sim(2);g.toSpawn=g.spawned;let k=0,tries=0;while(k<n&&tries<n*4){tries++;const at=g.pickSpawn(false);if(!at)continue;const E=g.spawnEnemy(__mix[k%__mix.length],at,false,-1,1,1,0,false);if(E)k++;}return k;};" + \
  "window.__perf=(n)=>{const g=__dmh,k=__fill(n);__sim(120);let alive=g.aliveCount();const t=__sim(240)/240;const R=g.renderer;R.info.autoReset=false;R.info.reset();g.render();const info={calls:R.info.render.calls,tris:R.info.render.triangles,b3:g.b3()};R.info.autoReset=true;const t0=performance.now();for(let i=0;i<10;i++)g.render();const tr=(performance.now()-t0)/10;return JSON.stringify({n,spawned:k,alive,stepMs:+t.toFixed(2),renderMs:+tr.toFixed(1),...info});};'ok'"
steps = [{"js": setup}]
for n in NS: steps.append({"js": f"window.__perf({n})"})
json.dump({"w": 1280, "h": 720, "query": "", "steps": steps}, open('/tmp/perf.json', 'w'))
o = subprocess.run(['python3', '/tmp/shot_fl2.py', '/tmp/perf.json'], capture_output=True, text=True, timeout=3000)
for l in o.stdout.split('\n'):
    if l.startswith('js> '): print(l[4:])
for l in o.stderr.split('\n')[-5:]: 
    if l.strip(): print('ERR', l[:200])
