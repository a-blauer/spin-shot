# a first-person filmstrip of one gun: draw, idle, aimed, a shot, and the whole reload: out/f_<n>.png
import asyncio, sys, json, base64, re
sys.path.insert(0, '/tmp'); import shot_fl2 as H
from playwright.async_api import async_playwright
JS = r"""
(name) => {
  const g = __dmh, P = g.player, def = g.data.weapons.findIndex((w) => w.name === name); window.__dmhHold = true; g.godMode = true; g.tip = () => {};
  const cv = document.querySelector('canvas'), W = 560, Hh = 400, cols = 5, out = document.createElement('canvas'), shots = [];
  const snap = (label) => { g.render(); { const R = g.renderer; R.setClearColor(0x7c8794, 1); R.clear(); R.render(g.vm.scene, g.vm.camera); } const c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d'); const sw = cv.width * 0.78, sh = sw * Hh / W; x.drawImage(cv, cv.width * 0.22, cv.height - sh, sw, sh, 0, 0, W, Hh); x.fillStyle = '#fff'; x.font = '15px sans-serif'; x.fillText(label, 6, 18); shots.push(c); };
  for (const s of P.weapons) s.def = -1; P.active = 0; P.giveWeapon(def); const S = P.slot; P.pitch = 0.12;
  g.vm.setWeapon(def, 0, true);
  let f = 0; const sim = (n, inp) => { __sim(n, inp || {}); f += n; };
  for (const k of [3, 6, 6, 9]) { sim(k); snap('draw ' + (f / 60).toFixed(2) + 's'); }
  sim(50); snap('idle');
  sim(30, () => ({ aim: true })); snap('aimed'); { g.render(); const R = g.renderer; R.setClearColor(0x7c8794, 1); R.clear(); R.render(g.vm.scene, g.vm.camera); const c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d'); const sw = cv.width * 0.6, sh = sw * Hh / W; x.drawImage(cv, cv.width * 0.2, (cv.height - sh) / 2, sw, sh, 0, 0, W, Hh); x.fillStyle = '#fff'; x.fillText('aimed, centre of view', 6, 18); shots.push(c); } sim(25);
  sim(1, { fire: true, firePressed: 1 }); sim(1); snap('shot +2f'); sim(5); snap('shot +7f'); sim(14); snap('shot +21f'); sim(50);
  S.ammo = 0; S.reserve = Math.max(S.reserve, 200); P.reloading = false; P.startReload(); const D = P.reloadDur, N = 15; let t = 0;
  for (let i = 1; i <= N; i++) { const want = Math.round(D * 60 * (i - 0.5) / N), n = Math.max(1, want - t); sim(n); t += n; snap('reload ' + Math.round(100 * (1 - P.reloadT / P.reloadDur)) + '%' + (P.reloading ? '' : ' done')); }
  sim(40); snap('after');
  out.width = W * cols; out.height = Hh * Math.ceil(shots.length / cols); const o = out.getContext('2d'); shots.forEach((c, i) => o.drawImage(c, (i % cols) * W, Math.floor(i / cols) * Hh));
  return { url: out.toDataURL('image/jpeg', 0.9), dur: D, feel: { reload: g.vm.feel.reload, action: g.vm.feel.action, charge: g.vm.feel.charge } };
}
"""
async def main(only):
    srv = H.serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1600, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8772/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
        names = await pg.evaluate("__dmh.data.weapons.filter(w=>!w.out).map(w=>w.name)")
        for n in names:
            if only and not any(o.lower() in n.lower() for o in only): continue
            r = await pg.evaluate(JS, n)
            f = re.sub(r'[^a-z0-9]+', '_', n.lower())
            open(f'{H.OUT}/f_{f}.jpg', 'wb').write(base64.b64decode(r['url'].split(',')[1]))
            print(n, r['dur'], r['feel'])
        print(errs[:3]); await b.close()
    srv.shutdown()
asyncio.run(main(sys.argv[1:]))
