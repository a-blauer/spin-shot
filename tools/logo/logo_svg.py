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
    # (NOTES 205) A single-action six-shooter drawn as one, muzzle to the right, about 330 long: a long round barrel with
    # its ejector housing, a fluted cylinder in a solid frame, a hammer spur, a bowed trigger guard and a plough-handle
    # grip that sweeps down and back. x, y is the middle of the cylinder.
    m = 'url(#gwsteel)'
    g = '<g transform="translate(%.1f,%.1f) rotate(%.1f) scale(%.2f,%.2f) translate(-123,-46)" stroke="%s" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">' % (x, y, rot, s * flip, s, INK)
    # grip: plough handle, with a butt cap
    g += '<path d="M 84 58 C 66 62 52 78 44 100 C 36 122 26 138 14 148 C 6 156 10 168 22 170 L 52 172 C 64 172 70 164 72 152 C 76 124 86 98 104 76 Z" fill="url(#gwwood)"/>'
    g += '<path d="M 60 84 C 50 108 42 132 30 152 M 76 82 C 66 108 58 136 50 160" stroke="#3a1a0a" stroke-width="2" fill="none" opacity="0.55"/><circle cx="58" cy="118" r="4.5" fill="%s" stroke-width="2.5"/>' % BONE2
    # frame: recoil shield, top strap, the lug the barrel screws into
    g += '<path d="M 74 30 C 70 40 70 52 78 62 L 104 78 L 150 78 C 158 78 166 72 168 64 L 168 26 L 96 26 C 86 26 78 26 74 30 Z" fill="%s"/>' % m
    # hammer and its spur
    g += '<path d="M 82 30 C 76 18 66 10 52 6 C 46 8 48 16 56 20 C 64 24 68 30 70 38 Z" fill="%s"/>' % m
    # trigger guard and trigger
    g += '<path d="M 100 78 C 100 104 136 106 142 78" fill="none" stroke-width="6.5"/><path d="M 118 78 C 118 88 122 94 128 96" fill="none" stroke-width="5"/>'
    # cylinder, fluted
    g += '<rect x="98" y="22" width="52" height="50" rx="9" fill="%s"/>' % m
    g += '<path d="M 106 34 L 142 34 M 106 47 L 142 47 M 106 60 L 142 60" stroke="#565b63" stroke-width="5" opacity="0.8"/><path d="M 104 27 L 144 27" stroke="#f4f6f8" stroke-width="2.5" opacity="0.8"/>'
    # barrel, ejector housing, front sight, muzzle
    g += '<rect x="166" y="26" width="166" height="22" rx="6" fill="%s"/>' % m
    g += '<rect x="170" y="48" width="96" height="11" rx="5.5" fill="%s"/><circle cx="262" cy="53.5" r="3" fill="%s" stroke-width="2"/>' % (m, INK)
    g += '<path d="M 316 26 L 320 14 L 328 26 Z" fill="%s"/>' % m
    g += '<ellipse cx="332" cy="37" rx="3" ry="7" fill="%s" stroke="none"/>' % INK
    g += '<path d="M 172 31 L 326 31" stroke="#f4f6f8" stroke-width="2.5" opacity="0.75"/>'
    return g + '</g>'

def vine(x, y, dirn, s):   # a thorny vine curling out from "with"
    g = '<g transform="translate(%.1f,%.1f) scale(%.2f,%.2f)" fill="none" stroke="%s" stroke-linecap="round">' % (x, y, dirn * s, s, INK)
    g += '<path d="M 0 0 C 30 -18 70 -14 96 4 C 112 16 108 34 94 34 C 84 34 82 22 92 20" stroke-width="7"/>'
    for (px, py, a) in ((26, -10, -0.9), (52, -12, -1.4), (76, -6, -2.0), (40, -12, 0.9), (66, -10, 1.2)):
        g += '<path d="M %.1f %.1f l %.1f %.1f" stroke-width="5"/>' % (px, py, math.cos(a) * 12, math.sin(a) * 12)
    g += '<path d="M 58 -12 q 8 -22 26 -18 q -6 16 -26 18 Z" fill="#3e5a22" stroke-width="4"/>'
    return g + '</g>'

# (NOTES 205) A gnome's hat, not a party hat: tall and soft, leaning, its tip flopped over and curled, a deep rolled
# brim, a fold where it bends, a stitched patch. Drawn about (0, 0) at the middle of the brim; some 190 tall.
HAT = ('<path d="M -78 14 C -64 -40 -40 -98 -2 -138 C 20 -162 52 -170 74 -154 C 92 -140 92 -116 76 -108 C 64 -102 54 -110 58 -122 C 44 -120 34 -108 30 -92 C 44 -60 62 -26 80 12 Z" fill="url(#gwhat)" stroke="%s" stroke-width="7" stroke-linejoin="round"/>' % INK
       + '<path d="M -44 -6 C -30 -48 -12 -92 14 -124" stroke="#ff9a88" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.55"/>'            # the light down its near side
       + '<path d="M 30 -92 C 20 -96 8 -94 -2 -86" stroke="%s" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>' % INK                    # the fold where it flops
       + '<path d="M -96 12 C -60 -6 60 -8 98 10 C 108 16 108 34 98 40 C 58 58 -58 60 -96 42 C -108 36 -108 18 -96 12 Z" fill="#6a3a1c" stroke="%s" stroke-width="7" stroke-linejoin="round"/>' % INK   # the rolled brim
       + '<path d="M -84 22 C -50 10 52 8 86 20" stroke="#a8683a" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>')

def word(txt, x, y, size, rot, ls, cid):
    # (NOTES 205) The lettering used to wear a fat black outline, an offset black copy and a white inline: it read as a
    # sticker. Now: bone letters, a slim ink line, a narrow darker edge along the bottom for a little body, and the soft
    # drop shadow the whole logo has. The light hatching low in the letters stays, fainter.
    common = 'x="%d" y="%d" text-anchor="middle" font-family="Griffy, Georgia, serif" font-size="%d" letter-spacing="%d" transform="rotate(%.1f %d %d)"' % (x, y, size, ls, rot, x, y)
    flat = common.replace(' transform="rotate(%.1f %d %d)"' % (rot, x, y), '')
    o = '<clipPath id="%s"><text %s>%s</text></clipPath>' % (cid, common, txt)
    o += '<text %s fill="%s" stroke="%s" stroke-width="9" stroke-linejoin="round" transform="translate(0,7) rotate(%.1f %d %d)">%s</text>' % (flat, '#5a3a22', INK, rot, x, y, txt)   # the lower edge
    o += '<text %s fill="url(#gwbone)" stroke="%s" stroke-width="9" stroke-linejoin="round" paint-order="stroke">%s</text>' % (common, INK, txt)
    o += '<g clip-path="url(#%s)"><rect x="0" y="%d" width="1000" height="%d" fill="url(#gwhatch)" opacity="0.26"/></g>' % (cid, y - size * 0.2, size * 0.36)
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
    d += splatter(650, 520, 140, 11) + splatter(300, 300, 46, 17)
    d += '<g filter="url(#gwink)">' + word('Gnomes', 500, 268, 228, -4, 4, 'gwc1') + '</g>'
    d += '<g filter="url(#gwink)">' + word('Guns', 512, 626, 278, 3, 8, 'gwc2') + '</g>'
    d += drip(450, 654, 70, 14) + drip(668, 650, 110, 17) + drip(705, 640, 48, 10)
    # the middle line: a six-shooter each side, muzzles out, and "with" between them in the same hand as the title, small,
    # in blood red with a slim ink line, a short tapering rule either side of it
    d += revolver(318, 352, -9, 0.6, -1) + revolver(682, 352, 9, 0.6, 1)
    for sx in (-1, 1):   # a curl of smoke off each muzzle
        mx = 500 + sx * 316; d += '<path d="M %.1f 322 q %.1f -22 %.1f -38 q %.1f -16 %.1f -34" stroke="#e8e2d6" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>' % (mx, sx * -12, sx * 4, sx * 16, sx * 6)
    d += '<text x="500" y="398" text-anchor="middle" font-family="Griffy, Georgia, serif" font-size="84" letter-spacing="4" fill="url(#gwbone)" stroke="%s" stroke-width="7" stroke-linejoin="round" paint-order="stroke" transform="rotate(-1 500 398)">with</text>' % INK
    d += hole(372, 214, 18, 3) + hole(722, 562, 22, 5) + hole(612, 186, 13, 7)
    d += '<g transform="translate(172,126) rotate(-15) scale(0.74,0.86)">' + HAT + hole(4, -44, 11, 9, '#d4443a') + '</g>'
    d += '</g></svg>'
    return d

if __name__ == '__main__':
    p = sys.argv[1]; s = open(p).read()
    a = s.index('<h1 class="gwg"'); b = s.index('</h1>', a) + 5
    s = s[:a] + '<h1 class="gwg" aria-label="Gnomes with Guns">' + build() + '</h1>' + s[b:]
    open(p, 'w').write(s); print('logo written')
