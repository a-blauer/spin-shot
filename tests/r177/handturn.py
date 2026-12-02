# a gun's hands alone (or with the gun: add 'gun'), from eight sides: python3 r177/handturn.py "<Gun>" [gun] [left]   -> out/ht.jpg
import asyncio, sys, json, base64
sys.path.insert(0, '/tmp'); import shot_fl2 as H
from playwright.async_api import async_playwright
JS = r"""
([name, withGun, left, look]) => {
  for (const [k, v] of look) __meta.Meta.setLook(k, v);
  const g = __dmh, P = g.player, T = __THREE, def = g.data.weapons.findIndex((w) => w.name === name); window.__dmhHold = true; g.godMode = true; g.tip = () => {};
  for (const s of P.weapons) s.def = -1; P.active = 0; P.giveWeapon(def); __sim(70);
  const vm = g.vm, cv = document.querySelector('canvas'), W = 420, Hh = 420, shots = [];
  if (!withGun) for (let i = 0; i < vm.gunPartCount; i++) vm.parts[i].visible = false;
  let hm = null; (left ? vm.supHand : vm.hand).traverse((o) => { if (o.isMesh && o.geometry.userData.sculpt && String(o.geometry.userData.sculpt).startsWith('hmesh')) hm = o; });
  vm.scene.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(hm), c = bb.getCenter(new T.Vector3()), r = bb.getSize(new T.Vector3()).length() * 0.5;
  const cam = new T.PerspectiveCamera(30, 1, 0.01, 500), R = g.renderer;
  const views = [[0, 0.2], [45, 0.2], [90, 0.2], [135, 0.2], [180, 0.2], [225, 0.2], [270, 0.2], [315, 0.2], [0, 1.3], [0, -1.3]];
  for (const [az, el] of views) { const a = az * Math.PI / 180, d = r * 4.6; cam.position.set(c.x + Math.sin(a) * Math.cos(el) * d, c.y + Math.sin(el) * d, c.z + Math.cos(a) * Math.cos(el) * d); cam.up.set(0, 1, 0); cam.lookAt(c); cam.updateMatrixWorld();
    R.setClearColor(0x7c8794, 1); R.clear(); R.render(vm.scene, cam); const k = document.createElement('canvas'); k.width = W; k.height = Hh; const x = k.getContext('2d'); const s = Math.min(cv.width, cv.height); x.drawImage(cv, (cv.width - s) / 2, (cv.height - s) / 2, s, s, 0, 0, W, Hh); x.fillStyle = '#fff'; x.font = '14px sans-serif'; x.fillText(az + ' / ' + el, 6, 16); shots.push(k); }
  const o = document.createElement('canvas'); o.width = W * 5; o.height = Hh * 2; const x = o.getContext('2d'); shots.forEach((k, i) => x.drawImage(k, (i % 5) * W, Math.floor(i / 5) * Hh));
  return o.toDataURL('image/jpeg', 0.9);
}
"""
async def main():
    a = sys.argv[1:]; name = a[0]; srv = H.serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 900, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8772/index.html?test'); await pg.wait_for_function('window.__dmh && window.__dmh.player', timeout=180000)
        d = await pg.evaluate(JS, [name, 'gun' in a, 'left' in a, [x.split('=') for x in a[1:] if '=' in x]]); open(f'{H.OUT}/ht.jpg', 'wb').write(base64.b64decode(d.split(',')[1])); print('ok', errs[:3]); await b.close()
    srv.shutdown()
asyncio.run(main())
