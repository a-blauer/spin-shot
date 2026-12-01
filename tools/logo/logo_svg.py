# The title logotype (NOTES 167): "grim fairy tale". Writes the SVG that index.html's #title h1.gwg holds.
# Curly storybook letters (Griffy) in bone white with a hand-inked outline and an offset ink shadow, light hatching low in
# each letter, a wet blood splatter with drips, splintered bullet holes, two crossed six-shooters, "with" in crimson script
# between thorny vines, and the gnome hat tipped on the G with a bullet hole through it.
import math, random, sys
BONE, BONE2, INK, BLOOD, BLOOD2 = '#f4e9d2', '#d9c9a6', '#130a09', '#9a0f17', '#5e070c'

def blob(cx, cy, r, n, j, seed):
    rr = random.Random(seed); pts = []
    for i in range(n):
        a = i / n * 2 * math.pi; k = r * (1 + rr.uniform(-j, j)); pts.append((cx + math.cos(a) * k, cy + math.sin(a) * k * 0.82))
    d = 'M %.1f %.1f ' % ((pts[0][0] + pts[-1][0]) / 2, (pts[0][1] + pts[-1][1]) / 2)
    for i in range(n):
        p0 = pts[i]; p1 = pts[(i + 1) % n]; d += 'Q %.1f %.1f %.1f %.1f ' % (p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2)
    return d + 'Z'

def splatter(cx, cy, r, seed):
    rr = random.Random(seed); o = '<g class="blood">'
    o += '<path d="%s" fill="%s"/>' % (blob(cx, cy, r * 1.04, 26, 0.38, seed), BLOOD2)
    o += '<path d="%s" fill="%s"/>' % (blob(cx - 3, cy - 4, r, 26, 0.36, seed), BLOOD)
    for i in range(9):   # thrown streaks ending in a bead
        a = rr.uniform(0, 2 * math.pi); d1 = r * rr.uniform(1.35, 2.2); w = r * rr.uniform(0.05, 0.09)
        x1, y1 = cx + math.cos(a) * d1, cy + math.sin(a) * d1 * 0.8
        o += '<path d="M %.1f %.1f L %.1f %.1f" stroke="%s" stroke-width="%.1f" stroke-linecap="round"/><circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (cx + math.cos(a) * r * 0.7, cy + math.sin(a) * r * 0.55, x1, y1, BLOOD, w, x1, y1, w * 1.2, BLOOD)
    for i in range(34):
        a = rr.uniform(0, 2 * math.pi); d = r * rr.uniform(1.05, 2.6); s = r * rr.uniform(0.025, 0.11)
        o += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (cx + math.cos(a) * d, cy + math.sin(a) * d * 0.8, s, BLOOD)
    for i in range(5):   # wet highlights
        a = rr.uniform(3.5, 5.5); d = r * rr.uniform(0.2, 0.6)
        o += '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#ff8a80" opacity="0.45"/>' % (cx + math.cos(a) * d, cy + math.sin(a) * d * 0.8, r * 0.08, r * 0.04)
    return o + '</g>'

def drip(x, y, L, w):   # a run of blood from a letter's foot, a bead at the end, a glint
    return ('<path d="M %.1f %.1f C %.1f %.1f %.1f %.1f %.1f %.1f" stroke="%s" stroke-width="%.1f" stroke-linecap="round" fill="none"/>' % (x, y, x - 2, y + L * 0.4, x + 3, y + L * 0.7, x, y + L, BLOOD, w)
            + '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s"/>' % (x, y + L + w * 0.3, w * 0.95, BLOOD)
            + '<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="#ff9a90" opacity="0.6"/>' % (x - w * 0.3, y + L, w * 0.25, w * 0.4))

def hole(cx, cy, r, seed, ring=BONE):
    rr = random.Random(seed); s = '<g class="hole">'
    for i in range(7):
        a = rr.uniform(0, 2 * math.pi); L = r * rr.uniform(1.8, 3.0); b = rr.uniform(-0.3, 0.3)
        s += '<path d="M %.1f %.1f L %.1f %.1f L %.1f %.1f" stroke="%s" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' % (cx + math.cos(a) * r, cy + math.sin(a) * r, cx + math.cos(a + b) * L * 0.6, cy + math.sin(a + b) * L * 0.6, cx + math.cos(a - b * 0.5) * L, cy + math.sin(a - b * 0.5) * L, INK)
    pts = ' '.join('%.1f,%.1f' % (cx + math.cos(i / 16 * 2 * math.pi) * r * rr.uniform(1.12, 1.55), cy + math.sin(i / 16 * 2 * math.pi) * r * rr.uniform(1.12, 1.55)) for i in range(16))   # chipped, ragged
    s += '<polygon points="%s" fill="%s" stroke="%s" stroke-width="3" stroke-linejoin="round"/>' % (pts, ring, INK)
    s += '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#0b0505"/><circle cx="%.1f" cy="%.1f" r="%.1f" fill="#3a2016"/>' % (cx, cy, r, cx + r * 0.25, cy + r * 0.25, r * 0.45)
    return s + '</g>'

def revolver(x, y, rot, s, flip=1):
    # muzzle to the right; about 330 long. Steel frame and barrel, a fluted cylinder, hammer, trigger and guard, a walnut grip
    m = 'url(#gwsteel)'
    g = '<g transform="translate(%.1f,%.1f) rotate(%.1f) scale(%.2f,%.2f) translate(-80,-40)" stroke="%s" stroke-width="5" stroke-linejoin="round">' % (x, y, rot, s * flip, s, INK)
    g += '<path d="M 70 52 Q 40 60 30 100 Q 18 150 26 176 Q 32 190 50 186 L 74 182 Q 86 178 84 160 Q 80 120 98 74 Z" fill="url(#gwwood)"/>'   # grip
    g += '<path d="M 40 120 Q 44 140 40 168 M 58 100 Q 62 130 58 172 M 72 90 Q 74 120 70 170" stroke="#3a1a0a" stroke-width="2" fill="none" opacity="0.6"/><circle cx="58" cy="140" r="5" fill="#d9c9a6"/>'
    g += '<path d="M 60 20 L 190 20 L 190 62 L 150 62 Q 130 64 118 76 L 96 92 Q 80 70 66 58 Z" fill="%s"/>' % m   # frame
    g += '<rect x="120" y="14" width="64" height="54" rx="12" fill="%s"/>' % m   # cylinder
    g += '<path d="M 132 22 L 132 60 M 152 20 L 152 62 M 172 22 L 172 60" stroke="#4a4e56" stroke-width="3"/>'
    g += '<rect x="186" y="22" width="150" height="24" rx="5" fill="%s"/><rect x="190" y="48" width="104" height="11" rx="5" fill="%s"/>' % (m, m)   # barrel, ejector rod
    g += '<path d="M 326 22 L 330 8 L 336 22 Z" fill="%s"/>' % m   # front sight
    g += '<path d="M 66 20 Q 50 0 34 -4 Q 30 6 44 16 Q 52 22 60 30 Z" fill="%s"/>' % m   # hammer
    g += '<path d="M 98 72 Q 108 104 136 100 Q 150 96 148 70" fill="none" stroke-width="7"/><path d="M 112 70 Q 116 86 124 90" fill="none" stroke-width="6"/>'   # guard, trigger
    g += '<path d="M 192 27 L 330 27" stroke="#eef0f4" stroke-width="3" opacity="0.7"/><path d="M 126 20 L 178 20" stroke="#eef0f4" stroke-width="3" opacity="0.6"/>'
    return g + '</g>'

def vine(x, y, dirn, s):   # a thorny vine curling out from "with"
    g = '<g transform="translate(%.1f,%.1f) scale(%.2f,%.2f)" fill="none" stroke="%s" stroke-linecap="round">' % (x, y, dirn * s, s, INK)
    g += '<path d="M 0 0 C 30 -18 70 -14 96 4 C 112 16 108 34 94 34 C 84 34 82 22 92 20" stroke-width="7"/>'
    for (px, py, a) in ((26, -10, -0.9), (52, -12, -1.4), (76, -6, -2.0), (40, -12, 0.9), (66, -10, 1.2)):
        g += '<path d="M %.1f %.1f l %.1f %.1f" stroke-width="5"/>' % (px, py, math.cos(a) * 12, math.sin(a) * 12)
    g += '<path d="M 58 -12 q 8 -22 26 -18 q -6 16 -26 18 Z" fill="#3e5a22" stroke-width="4"/>'
    return g + '</g>'

HAT = ('<path d="M-70 60 C-40 18 -12 -40 34 -104 C44 -62 54 -10 80 54 Z" fill="url(#gwhat)" stroke="%s" stroke-width="10" stroke-linejoin="round"/>' % INK
       + '<path d="M-30 30 C-10 0 6 -40 24 -74" stroke="#ff9a88" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/>'
       + '<path d="M-88 56 Q0 86 96 50 Q102 70 94 80 Q0 112 -92 80 Q-98 68 -88 56 Z" fill="#6a3a1c" stroke="%s" stroke-width="9" stroke-linejoin="round"/>' % INK
       + '<circle cx="38" cy="-104" r="13" fill="%s" stroke="%s" stroke-width="7"/>' % (BONE, INK))

def word(txt, x, y, size, rot, ls, cid):
    common = 'x="%d" y="%d" text-anchor="middle" font-family="Griffy, Georgia, serif" font-size="%d" letter-spacing="%d" transform="rotate(%.1f %d %d)"' % (x, y, size, ls, rot, x, y)
    o = '<clipPath id="%s"><text %s>%s</text></clipPath>' % (cid, common, txt)
    o += '<text %s fill="%s" stroke="%s" stroke-width="30" stroke-linejoin="round" transform="translate(9,11) rotate(%.1f %d %d)">%s</text>' % (common.replace(' transform="rotate(%.1f %d %d)"' % (rot, x, y), ''), INK, INK, rot, x, y, txt)   # the offset ink shadow
    o += '<text %s fill="none" stroke="%s" stroke-width="26" stroke-linejoin="round">%s</text>' % (common, INK, txt)
    o += '<text %s fill="url(#gwbone)">%s</text>' % (common, txt)
    o += '<g clip-path="url(#%s)"><rect x="0" y="%d" width="1000" height="%d" fill="url(#gwhatch)" opacity="0.5"/></g>' % (cid, y - size * 0.22, size * 0.4)   # hatching low in the letters
    o += '<text %s fill="none" stroke="#fffaf0" stroke-width="3" opacity="0.7" clip-path="url(#%s)" transform="translate(-3,-4) rotate(%.1f %d %d)">%s</text>' % (common.replace(' transform="rotate(%.1f %d %d)"' % (rot, x, y), ''), cid, rot, x, y, txt)
    return o

def build():
    d = '<svg viewBox="0 0 1000 720" role="img" aria-hidden="true" overflow="visible"><defs>'
    d += '<linearGradient id="gwbone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="0.55" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (BONE, BONE2)
    d += '<linearGradient id="gwsteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e5ea"/><stop offset="0.45" stop-color="#9aa0a8"/><stop offset="1" stop-color="#4e535b"/></linearGradient>'
    d += '<linearGradient id="gwwood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a0602e"/><stop offset="1" stop-color="#5a2e12"/></linearGradient>'
    d += '<linearGradient id="gwhat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8503c"/><stop offset="1" stop-color="#8e1c14"/></linearGradient>'
    d += '<pattern id="gwhatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="2.2" height="9" fill="%s"/></pattern>' % INK
    d += '<filter id="gwink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>'
    d += '<filter id="gwdrop" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="12" stdDeviation="10" flood-color="#000" flood-opacity="0.5"/></filter>'
    d += '</defs><g filter="url(#gwdrop)">'
   # crossed behind "Guns", muzzles up and out past its ends
    d += splatter(640, 500, 140, 11) + splatter(300, 300, 46, 17)
    d += '<g filter="url(#gwink)">' + word('Gnomes', 500, 268, 228, -4, 4, 'gwc1') + '</g>'
    d += '<g filter="url(#gwink)">' + word('Guns', 512, 612, 278, 3, 8, 'gwc2') + '</g>'
    d += drip(450, 640, 70, 14) + drip(668, 636, 110, 17) + drip(705, 626, 48, 10)
    d += revolver(420, 372, -6, 0.74, -1) + revolver(580, 372, 6, 0.74, 1)   # two six-shooters either side of "with", pointing out
    for sx in (-1, 1):   # a curl of smoke off each muzzle
        mx = 500 + sx * 262; d += '<path d="M %.1f 346 q %.1f -26 %.1f -44 q %.1f -18 %.1f -40" stroke="#e8e2d6" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.75"/>' % (mx, sx * -14, sx * 4, sx * 18, sx * 6)
    d += '<text x="500" y="404" text-anchor="middle" font-family="Yesteryear, Georgia, cursive" font-size="92" fill="%s" stroke="%s" stroke-width="16" stroke-linejoin="round" paint-order="stroke" transform="rotate(-4 500 404)">with</text>' % (BLOOD, BONE)
    d += '<text x="500" y="404" text-anchor="middle" font-family="Yesteryear, Georgia, cursive" font-size="92" fill="none" stroke="%s" stroke-width="5" transform="rotate(-4 500 404)">with</text>' % INK
    d += '<text x="500" y="404" text-anchor="middle" font-family="Yesteryear, Georgia, cursive" font-size="92" fill="%s" transform="rotate(-4 500 404)">with</text>' % BLOOD
    d += hole(372, 214, 18, 3) + hole(722, 548, 22, 5) + hole(612, 186, 13, 7)
    d += '<g transform="translate(176,98) rotate(-22) scale(0.66)">' + HAT + hole(4, -20, 13, 9, '#d4443a') + '</g>'
    d += '</g></svg>'
    return d

if __name__ == '__main__':
    p = sys.argv[1]; s = open(p).read()
    a = s.index('<h1 class="gwg"'); b = s.index('</h1>', a) + 5
    s = s[:a] + '<h1 class="gwg" aria-label="Gnomes with Guns">' + build() + '</h1>' + s[b:]
    open(p, 'w').write(s); print('logo written')
