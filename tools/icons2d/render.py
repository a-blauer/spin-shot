# Renders icons.py's SVGs to 256 px webp with headless Chrome (the wobble and grain filters need a real browser).
#   python3 render.py <out_dir> [id ...]
import sys, os, asyncio, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib
from kit import svg
from playwright.async_api import async_playwright
OUT = sys.argv[1]; SET = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] in ('icons', 'items', 'classes') else 'icons'; ONLY = [a for a in sys.argv[2:] if a != SET]
I = importlib.import_module(SET).I   # (NOTES 269) icons: the mods; items: the Jeweler's and the Lectern's; classes: the class portraits
async def go():
  os.makedirs(OUT, exist_ok=True)
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = await b.new_page(viewport={'width': 256, 'height': 256})
    for i, (k, f) in enumerate(I.items()):
      if ONLY and k not in ONLY: continue
      s = svg(f(), seed=1 + (i % 7))
      open(os.path.join(OUT, k + '.svg'), 'w').write(s)
      await pg.set_content(f'<html><body style="margin:0;background:transparent">{s}</body></html>')
      await pg.screenshot(path=os.path.join(OUT, k + '.png'), omit_background=True, clip={'x': 0, 'y': 0, 'width': 256, 'height': 256})
    await b.close()
asyncio.run(go())
