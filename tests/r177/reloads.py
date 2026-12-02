# every gun's reload in first person, eight moments a row, seven guns a sheet: python3 r177/reloads.py [names...] -> out/rl_<n>.jpg
import asyncio, sys, json, base64
sys.path.insert(0, '/tmp'); import shot_fl2 as H
from playwright.async_api import async_playwright
JS = r"""
(names) => {
  const g = __dmh, P = g.player; window.__dmhHold = true; g.godMode = true; g.tip = () => {};
  const cv = document.querySelector('canvas'), W = 300, Hh = 214, N = 8, out = document.createElement('canvas'); out.width = W * N; out.height = Hh * names.length; const o = out.getContext('2d'), info = [];
  names.forEach((name, row) => {
    const def = g.data.weapons.findIndex((w) => w.name === name); for (const s of P.weapons) s.def = -1; P.active = 0; P.reloading = false; P.giveWeapon(def); P.pitch = 0.12; __sim(70);
    const S = P.slot; S.ammo = 0; S.reserve = Math.max(S.reserve || 0, 200); P.reloading = false; P.startReload(); const D = P.reloadDur || 0; let t = 0; info.push(name + ' ' + g.vm.feel.reload + ' ' + D.toFixed(2));
    for (let i = 0; i < N; i++) { const want = Math.round(D * 60 * (i + 0.6) / N), n = Math.max(1, want - t); __sim(n); t += n;
      g.render(); const R = g.renderer; R.setClearColor(0x7c8794, 1); R.clear(); R.render(g.vm.scene, g.vm.camera);
      const sw = cv.width * 0.8, sh = sw * Hh / W; o.drawImage(cv, cv.width * 0.2, cv.height - sh, sw, sh, i * W, row * Hh, W, Hh);
      o.fillStyle = '#fff'; o.font = '12px sans-serif'; o.fillText((i ? '' : name + ' [' + (g.vm.feel.reload || 'mag') + '] ') + Math.round(100 * (1 - P.reloadT / (P.reloadDur || 1))) + '%', i * W + 4, row * Hh + 13); }
    __sim(60);
  });
  return { url: out.toDataURL('image/jpeg', 0.85), info };
}
"""
async def main(only):
    srv = H.serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1600, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
        await pg.goto('http://127.0.0.1:8772/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
        names = only or await pg.evaluate("__dmh.data.weapons.filter(w => w.name && w.cls).map(w => w.name)")
        for k in range(0, len(names), 7):
            r = await pg.evaluate(JS, names[k:k + 7]); open(f'{H.OUT}/rl_{k // 7}.jpg', 'wb').write(base64.b64decode(r['url'].split(',')[1])); print(k // 7, r['info'])
        print('errs', errs[:4]); await b.close()
    srv.shutdown()
asyncio.run(main(sys.argv[1:]))
