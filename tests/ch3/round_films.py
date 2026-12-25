# films.py OUTPREFIX SPEC.json [KEY=web] : SPEC = [[name, pre, "start js", "L(...)", [t0, t1, ...]], ...] ; one contact sheet each: OUTPREFIX_name.jpg
import sys, json, subprocess, os
out, spec = sys.argv[1], json.loads(open(sys.argv[2]).read()); W, H = os.environ.get('W', '640'), os.environ.get('H', '400'); cols = os.environ.get('COLS', '3')
BASE = "R.mv=[];for(const m of R.marks)m.free();R.marks=[];R.bits.forEach(b=>{if(b.o&&b.o.parent)b.o.parent.remove(b.o)});R.bits=[];R.q=[];R.away=false;R.near=true;R.B.x=0;R.B.y=0;R.B.a=Math.PI;R.da=0;R.bump=0;for(const a in R.sg)R.sg[a].on=false;for(const Q of R.sl){Q.s=0;Q.wake=0};R.spill=0;R.grow=1;R.stood=0;R.act=1;R.wilt=undefined;R.lit=undefined;R.cold=false;R.L.lift=0;R.L.pt=0;"
LEG = "R.stood=1;R.act=2;R.L.lift=1080;R.feet.forEach((F,k)=>{[F.x,F.y]=R.home(k);F.z=F.p=F.roll=0;F.n=null;});"; GROWN = "R.act=3;R.spill=1;R.grow=1.27;for(const Q of R.sl)Q.wake=1;"
S = ["~VM(false);S(190);g.pickSpawn=()=>null;for(const E of g.enemies)if(!E.isBoss)E.dead=E.remove=true;R.run=()=>{};R.entrance=()=>{};R.go(1);if(g.boss)g.boss.emerge=0;"]; idx = 0; parts = []
for name, pre, js, cam, ts in spec:
    S.append('~' + BASE + (LEG if pre != 'rail' else '') + (GROWN if pre == 'grown' else '') + cam + ";S(70);" + cam + ";" + js + ";"); t = 0; L = []
    for x in ts: n = max(1, round((x - t) * 60)); t = x; S.append(f"{cam};S({n});{cam};VM(false)"); L.append(idx); idx += 1
    parts.append((name, L))
f = out + '_steps.json'; json.dump(S, open(f, 'w')); r = subprocess.run(['bash', '/tmp/w14/run.sh', out + '_q', f, sys.argv[3] if len(sys.argv) > 3 else 'web'], env={**os.environ, 'W': W, 'H': H, 'T': '540', 'N': '60'}, capture_output=True, text=True); print('\n'.join(l for l in r.stdout.split('\n') if l and not any(k in l for k in ('accounts', 'llowed', 'Shell', 'fixes', 'proxy')))[:2500])
for name, L in parts: subprocess.run(['python3', '/tmp/mb/sh.py', f'{out}_{name}.jpg', cols, W] + [f'{out}_q{i}.jpg' for i in L])
