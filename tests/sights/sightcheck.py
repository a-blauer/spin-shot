# Sight check: every gun at every evolve, aimed down the sights against a bright sky, HUD hidden. Measures how much of
# the view around the point of aim is near-black (what a solid black sight would do) and writes contact sheets.
#   python3 sights/sightcheck.py TAG [ids] [tiers]      ids: 0,1,2 or all; tiers: 0,1,2,3,4
import json, sys, subprocess
from PIL import Image, ImageDraw
tag = sys.argv[1]
ids = list(range(55)) if len(sys.argv) < 3 or sys.argv[2] == 'all' else [int(x) for x in sys.argv[2].split(',')]
tiers = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else [0, 1, 2, 3, 4]
W, H = 800, 450
setup = ("const g=__dmh,D=g.descent,P=g.player;g.godMode=true;g.tip=()=>{};g.banner=()=>{};g.phaseTimer=0;__sim(30);if(D.room!==1){D.enter(1);__sim(5);}"
         "for(const E of g.enemies){E.dead=true;E.remove=true;}g.toSpawn=g.spawned;g.spawnTimer=1e9;__sim(10);g.hud.helpT=-5;g.hud.draw=()=>{};g.hud.cv.style.visibility='hidden';'a'")
steps = [{"js": setup}]; names = []
for gi in ids:
    for t in tiers:
        steps.append({"js": f"window.__dmhHold=false;(()=>{{const g=__dmh,P=g.player,vm=g.vm;vm.inspect=null;P.giveWeapon({gi});__sim(20);const S=P.slot;S.tier={t};S.mods=Array({t}).fill(S.mods[0]||0);vm.setWeapon(S.def,{t},false);P.reloading=false;P.pitch=0.22;__sim(50,{{aim:true}});window.__dmhHold=true;return __DATA.weapons[{gi}].name+' '+vm.weaponTier}})()"})
        nm = f"sc_{tag}_{gi:02d}_{t}"; steps.append({"wait": 30, "shot": nm}); names.append((gi, t, nm))
json.dump({"w": W, "h": H, "query": "&map=6&dest=market", "steps": steps}, open(f'/tmp/sc_{tag}.json', 'w'))
r = subprocess.run(['timeout', '3500', 'python3', 'shot_fl.py', f'/tmp/sc_{tag}.json'], capture_output=True, text=True, cwd='/home/claude/dmh-test')
gnames = [l.split('js> ', 1)[1] for l in r.stdout.splitlines() if l.startswith('js> ') and l != 'js> a']
rows = []
for k, (gi, t, nm) in enumerate(names):
    try: im = Image.open(f'/home/claude/dmh-test/out/{nm}.png').convert('L')
    except Exception: rows.append((gi, t, -1, -1, nm)); continue
    w, h = im.size; px = im.load(); cx, cy = w // 2, h // 2
    def dark(rad):
        n = d = 0
        for y in range(cy - rad, cy + rad + 1, 2):
            for x in range(cx - rad, cx + rad + 1, 2):
                if (x - cx) ** 2 + (y - cy) ** 2 > rad * rad: continue
                n += 1; d += px[x, y] < 40
        return d / max(1, n)
    rows.append((gi, t, round(dark(int(h * 0.05)), 3), round(dark(int(h * 0.16)), 3), nm))
json.dump({'rows': rows, 'names': gnames}, open(f'/tmp/sc_{tag}.out.json', 'w'))
# contact sheets: one row per gun, a column per evolve
tw, th = 320, 180
for s in range(0, len(ids), 11):
    chunk = ids[s:s + 11]; S = Image.new('RGB', (tw * len(tiers), th * len(chunk))); d = ImageDraw.Draw(S)
    for (gi, t, a, b, nm) in rows:
        if gi not in chunk: continue
        try: im = Image.open(f'/home/claude/dmh-test/out/{nm}.png').convert('RGB').resize((tw, th))
        except Exception: continue
        x, y = tiers.index(t) * tw, chunk.index(gi) * th; S.paste(im, (x, y)); d.rectangle((x, y, x + 150, y + 15), fill=(0, 0, 0)); d.text((x + 3, y + 2), f'{gi} t{t} c{a} r{b}', fill=(255, 220, 120))
    S.save(f'/tmp/sc_{tag}_{s // 11}.jpg', quality=80)
bad = [r for r in rows if r[2] > 0.25 or r[3] > 0.35]
print('ok', len(rows), 'flagged', len(bad)); [print(r) for r in bad[:40]]
