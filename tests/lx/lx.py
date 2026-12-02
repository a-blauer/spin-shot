# lighting study stills: python3 lx/lx.py out "<query>" "<camera js>" ["label:{opts json}" ...]  -> out/<out>.jpg
import json, sys, subprocess
from PIL import Image, ImageDraw
out, query, camjs = sys.argv[1], sys.argv[2], sys.argv[3]; sets = [a.split(':', 1) for a in sys.argv[4:]]
steps = [{"js": "const g=__dmh;g.godMode=true;g.tip=()=>{};g.hud.toast=()=>{};g.banner=()=>{};__sim(10);" + camjs + ";document.getElementById('hud').style.visibility='hidden';g.vm.hidden=true;window.__dmhHold=true;'cam'"}, {"wait": 1200}, {"js": open('lx/setup.js').read()}]
for n, o in sets: steps += [{"js": "JSON.stringify(__lx(%s))" % o}, {"wait": 500}, {"shot": "lx_" + out + "_" + n.replace(' ', '_')}]
json.dump({"w": 1120, "h": 630, "query": query, "steps": steps}, open('/tmp/lx.json', 'w'))
r = subprocess.run(['python3', '/tmp/shot_fl2.py', '/tmp/lx.json'], capture_output=True, text=True, timeout=900).stdout
print([l[:200] for l in r.splitlines() if 'js>' in l or 'pageerror' in l or 'ERROR' in l][:12])
cols = 2; rows = (len(sets) + 1) // 2; g = Image.new('RGB', (1120 * cols, 630 * rows)); d = ImageDraw.Draw(g)
for i, (n, _) in enumerate(sets):
    try: g.paste(Image.open('out/lx_%s_%s.png' % (out, n.replace(' ', '_'))).convert('RGB'), ((i % cols) * 1120, (i // cols) * 630))
    except Exception as e: print('missing', n)
    d.rectangle([(i % cols) * 1120, (i // cols) * 630, (i % cols) * 1120 + 12 + 11 * len(n), (i // cols) * 630 + 30], fill=(0, 0, 0)); d.text(((i % cols) * 1120 + 8, (i // cols) * 630 + 8), n, fill=(255, 255, 255))
g.save('out/%s.jpg' % out, quality=88)
