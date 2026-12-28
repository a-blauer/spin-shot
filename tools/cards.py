# cards.py DIR : DIR/<key>_0.png -> public/ui/places/<key>.webp (as it is) and public/ui/levels/<key>.webp (960 x 540)
import sys, os, glob
from PIL import Image
D = sys.argv[1]; P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'ui'); os.makedirs(P + '/places', exist_ok=True); T = 0
for f in sorted(glob.glob(D + '/*_0.png')):
    k = os.path.basename(f)[:-6]; im = Image.open(f).convert('RGB'); im.save(f'{P}/places/{k}.webp', quality=80, method=6); im.resize((960, 540), Image.LANCZOS).save(f'{P}/levels/{k}.webp', quality=84, method=6)
    a, b = os.path.getsize(f'{P}/places/{k}.webp'), os.path.getsize(f'{P}/levels/{k}.webp'); T += a; print(k, a // 1024, 'KB', b // 1024, 'KB', flush=True)
print('all', T // 1024, 'KB')
