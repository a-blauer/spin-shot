# pairs.py A B [A B ...] : two films under each other -> rl1/_A.jpg
import sys
from PIL import Image
L = sys.argv[1:]
for a, b in zip(L[::2], L[1::2]):
    A, B = Image.open(f'/tmp/w33/rl1/{a}.jpg'), Image.open(f'/tmp/w33/rl1/{b}.jpg'); R = Image.new('RGB', (max(A.width, B.width), A.height + B.height + 6)); R.paste(A, (0, 0)); R.paste(B, (0, A.height + 6)); R.save(f'/tmp/w33/rl1/_{a}.jpg', quality=84)
