# Grip check: the gun in its real hip pose, the view camera moved round the hands.
#   python3 hands/grip.py TAG idx,idx,... [views]
#   views (default all): fp (as played), R (shooting hand, right), L (its thumb side), F (fingers round the front strap),
#   B (from below), S (off hand from its far side), U (off hand from below), T (from above)
import json, sys, subprocess
from PIL import Image, ImageDraw
tag = sys.argv[1]; ids = [int(x) for x in sys.argv[2].split(',')]
views = sys.argv[3].split(',') if len(sys.argv) > 3 else ['fp', 'R', 'L', 'F', 'B', 'S', 'U', 'T']
setup = "const g=__dmh,P=g.player;g.godMode=true;g.hud.helpT=-5;g.hud.draw=()=>{};g.hud.cv.style.visibility='hidden';g.tip=()=>{};g.phase='Intermission';g.phaseTimer=1e9;for(const E of g.enemies)E.dead=true;P.pos.set(-1500,114,0);P.yaw=1.1;P.pitch=0.0;__sim(10);1"
# camera offsets in the gun's own axes: [forward, right, up] from the target, and which target (grip hand or off hand)
CAM = {
  'R': ('h', [-4, 24, 5]), 'L': ('h', [-4, -24, 5]), 'F': ('h', [22, 10, -4]), 'B': ('h', [3, 5, -24]),
  'S': ('s', [-3, 22, 4]), 'U': ('s', [-4, -12, -20]), 'T': ('m', [0, 0, 46]),
  'SL': ('s', [-2, -20, 6]), 'SF': ('s', [20, -6, 2]),
}
steps = [{"js": setup}]
names = []
for gi in ids:
    steps.append({"js": f"window.__dmhHold=false;(()=>{{const P=__dmh.player,vm=__dmh.vm;vm.inspect=null;P.giveWeapon({gi});P.reloading=false;__sim(70);window.__dmhHold=true;return __DATA.weapons[{gi}].name}})()"})
    for vw in views:
        if vw.startswith('r') and vw[1:].isdigit():   # a frame part-way through a reload, seen as played
            f = int(vw[1:]) / 100
            steps.append({"js": f"window.__dmhHold=false;(()=>{{const P=__dmh.player,vm=__dmh.vm,C=vm.camera;C.position.set(0,0,0);C.quaternion.set(0,0,0,1);C.up.set(0,1,0);P.reloading=false;__sim(30);P.slot.ammo=0;P.slot.reserve=999;P.startReload();const n=Math.max(1,Math.round(P.reloadDur*60*{f}));__sim(n);window.__dmhHold=true;return n}})()"})
            nm = f"gr_{tag}_{gi:02d}_{vw}"; steps.append({"wait": 40, "shot": nm}); names.append((gi, vw, nm))
            steps.append({"js": "window.__dmhHold=false;(()=>{const P=__dmh.player;__sim(Math.round((P.reloadDur||1)*60)+20);P.reloading=false;return 1})()"})
            continue
        if vw == 'ads':
            steps.append({"js": "window.__dmhHold=false;(()=>{const C=__dmh.vm.camera;C.position.set(0,0,0);C.quaternion.set(0,0,0,1);C.up.set(0,1,0);__sim(45,{aim:true});window.__dmhHold=true;return 1})()"})
            nm = f"gr_{tag}_{gi:02d}_{vw}"; steps.append({"wait": 40, "shot": nm}); names.append((gi, vw, nm))
            steps.append({"js": "window.__dmhHold=false;__sim(30);1"})
            continue
        if vw == 'fp':
            js = "(()=>{const C=__dmh.vm.camera;C.position.set(0,0,0);C.quaternion.set(0,0,0,1);C.up.set(0,1,0);return 1})()"
        else:
            tgt, off = CAM[vw]
            js = ("(()=>{const vm=__dmh.vm,C=vm.camera,V3=C.position.constructor;vm.gun.updateMatrixWorld(true);"
                  "const q=vm.gun.getWorldQuaternion(C.quaternion.clone()),U=new V3(0,1,0).applyQuaternion(q);"
                  f"let T;if('{tgt}'==='h')T=new V3(0.5,-1,3);else if('{tgt}'==='s')T=vm.support?vm.support.position.clone().add(new V3(0,-1,1)):new V3(0,0,-16);else T=new V3(0,2,-8);"
                  f"const Cl=T.clone().add(new V3({off[1]},{off[2]},{-off[0]}));"
                  "C.position.copy(vm.gun.localToWorld(Cl));C.up.copy(U);C.lookAt(vm.gun.localToWorld(T.clone()));C.updateMatrixWorld(true);return 1})()")
        steps.append({"js": js})
        nm = f"gr_{tag}_{gi:02d}_{vw}"; steps.append({"wait": 40, "shot": nm}); names.append((gi, vw, nm))
    steps.append({"js": "(()=>{const C=__dmh.vm.camera;C.position.set(0,0,0);C.quaternion.set(0,0,0,1);C.up.set(0,1,0);window.__dmhHold=false;return 1})()"})
json.dump({"w": 960, "h": 600, "steps": steps}, open(f'/tmp/gr_{tag}.json', 'w'))
r = subprocess.run(['timeout', '1700', 'python3', 'shot_fl.py', f'/tmp/gr_{tag}.json'], capture_output=True, text=True, cwd='/home/claude/dmh-test')
errs = [l for l in r.stdout.splitlines() if 'rror' in l][:5]
W, H = 480, 300; cols = len(views); rows = len(ids)
S = Image.new('RGB', (W * cols, H * rows)); d = ImageDraw.Draw(S)
for k, (gi, vw, nm) in enumerate(names):
    try: im = Image.open(f'/home/claude/dmh-test/out/{nm}.png').resize((W, H))
    except Exception: continue
    x, y = (k % cols) * W, (k // cols) * H; S.paste(im, (x, y)); d.rectangle((x, y, x + 70, y + 16), fill=(0, 0, 0)); d.text((x + 3, y + 2), f'{gi} {vw}', fill=(255, 220, 120))
S.save(f'/tmp/gr_{tag}.jpg', quality=84); print('ok', f'/tmp/gr_{tag}.jpg', len(names), errs)
