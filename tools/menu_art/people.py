# (NOTES 407) people on their own, for the cards that say something has opened: people.py [names]
import sys; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from kit import *
for n in sys.argv[1].split(','):
    reset(); world('#ffffff', .45); lo, hi = dims(n); h = 1.0; put(n, (0, 0, 0), 24, h=1.6, mat=vmat(.6, 0, True, 1.1)); area((-2.6, -3.6, 4.2), (0, 0, .9), 1.8, 330, '#fff0d8'); area((3, -2.4, 1.6), (0, 0, .8), 1.6, 70, '#ffcf98'); area((1.4, 2.6, 3.4), (0, 0, 1.0), 1.4, 260, '#ffe0a0')
    camera((0, -7.5, 1.35), (0, 0, .84), 14.6); render(HERE + f'/parts/p_{n.split("_", 1)[1]}.png', 620, 760, 48, alpha=True)
