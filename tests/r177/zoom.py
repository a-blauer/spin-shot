# close stills of one gun at chosen moments: python3 zoom.py "<gun>" idle aim r0.2 r0.5 d0.3 s3 ...   (r = reload fraction, d = seconds into the draw, s = frames after a shot; add 'part' to reload with a round left)
import asyncio, sys, json, base64, re
sys.path.insert(0, '/tmp'); import shot_fl2 as H
from playwright.async_api import async_playwright
JS = r"""
([name, marks, part, box]) => {
  const g = __dmh, P = g.player, def = g.data.weapons.findIndex((w) => w.name === name); window.__dmhHold = true; g.godMode = true; g.tip = () => {};
  const cv = document.querySelector('canvas'), W = 900, Hh = 620, cols = Math.min(3, marks.length), shots = [];
  const snap = (label) => { g.render(); { const R = g.renderer; R.setClearColor(0x7c8794, 1); R.clear(); R.render(g.vm.scene, g.vm.camera); } const c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d'); x.drawImage(cv, cv.width * box[0], cv.height * box[1], cv.width * box[2], cv.width * box[2] * Hh / W, 0, 0, W, Hh); x.fillStyle = '#fff'; x.font = '16px sans-serif'; x.fillText(name + '  ' + label, 6, 18); shots.push(c); };
  const fresh = () => { for (const s of P.weapons) s.def = -1; P.active = 0; P.reloading = false; P.giveWeapon(def); __sim(70); return P.slot; };
  for (const m of marks) {
    const S = fresh(), v = parseFloat(m.slice(1));
    if (m[0] === 'x') { window.__adsX = v; __sim(40, () => ({ aim: true })); snap('aimed, gun ' + v + ' ahead'); __sim(20); window.__adsX = undefined; }
    else if (m === 'idle') snap('idle');
    else if (m === 'aim') { __sim(40, () => ({ aim: true })); snap('aimed'); __sim(20); }
    else if (m[0] === 'd') { for (const s of P.weapons) s.def = -1; P.giveWeapon(def); __sim(Math.round(v * 60)); snap('draw ' + v + 's'); }
    else if (m[0] === 's') { __sim(1, { fire: true, firePressed: 1 }); __sim(Math.max(1, v)); snap('shot +' + v + 'f'); }
    else if (m[0] === 'e') { S.ammo = 1; __sim(1, { fire: true, firePressed: 1 }); P.reloading = false; P.reloadT = 0; S.reserve = 0; __sim(Math.max(1, v)); snap('empty +' + v + 'f'); }
    else if (m[0] === 'r') { S.ammo = part ? 1 : 0; S.reserve = 200; P.startReload(); const n = Math.max(1, Math.round(P.reloadDur * 60 * v)); __sim(n); snap('reload ' + Math.round(100 * (1 - P.reloadT / P.reloadDur)) + '%' + (part ? ' (round left)' : '')); }
  }
  const out = document.createElement('canvas'); out.width = W * cols; out.height = Hh * Math.ceil(shots.length / cols); const o = out.getContext('2d'); shots.forEach((c, i) => o.drawImage(c, (i % cols) * W, Math.floor(i / cols) * Hh));
  return out.toDataURL('image/jpeg', 0.9);
}
"""
async def main(a):
    name = a[0]; marks = [m for m in a[1:] if m != 'part' and not m.startswith('box=')]; part = 'part' in a
    box = [0.3, 0.13, 0.7]
    for m in a:
        if m.startswith('box='): box = [float(x) for x in m[4:].split(',')]
    srv = H.serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1600, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8772/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
        r = await pg.evaluate(JS, [name, marks, part, box])
        open(f'{H.OUT}/z.jpg', 'wb').write(base64.b64decode(r.split(',')[1])); print('ok', errs[:3]); await b.close()
    srv.shutdown()
asyncio.run(main(sys.argv[1:]))
