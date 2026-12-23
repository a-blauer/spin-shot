// (NOTES 432) Gun skins. A gun at level 30 can wear any skin its owner has the mastery level for. A skin is a palette for
// the gun's materials (guns.js PAL) and a pattern painted on them in the gun's shader (viewmodel.js): `n` picks the pattern,
// and each part takes it by what it is made of: 1 the metal, 2 the furniture, 3 the trim, 4 the coloured panels.
// at: the mastery level that opens it. sw: three colours for its button.
export const SKINS_G = [
  { id: 'gold', name: 'Gilded', n: 0, at: 0, sw: ['#e2b23a', '#5a4a2a', '#7a4528'], text: 'Gold fittings.' },
  { id: 'toad', name: 'Toadstool', n: 1, at: 1, accent: 0x5f8f3a, sw: ['#c42a1e', '#f4ead2', '#c42a1e'], text: 'Red as a toadstool, white spots and all.',
    pal: { steel: 0xc42a1e, steelD: 0x8e1c16, black: 0x3c1512, steelL: 0xf0e2c2, brass: 0xe0ac48, wood: 0xe9dcbc, woodD: 0xc9b790, woodL: 0xf8f0da, bone: 0xfffaf0, red: 0x5f8f3a, rubber: 0x4a1a16 } },
  { id: 'leaf', name: 'Autumn', n: 2, at: 2, accent: 0xb8481e, sw: ['#3c2c1c', '#d8781e', '#b8321c'], text: 'Fallen leaves painted over dark lacquer.',
    pal: { steel: 0x3e2d1d, steelD: 0x2a1e14, black: 0x1c140e, steelL: 0xc87a3c, brass: 0xd8923c, wood: 0x9a5a26, woodD: 0x70401c, woodL: 0xb87434, bone: 0xf0dcae, red: 0xb8321c, rubber: 0x2c2018 } },
  { id: 'frost', name: 'First Frost', n: 3, at: 4, accent: 0x5ab4d8, sw: ['#9ccbe0', '#f4fbff', '#2e5470'], text: 'Iced over, with rime along the top.',
    pal: { steel: 0x7fb2cc, steelD: 0x3f6c88, black: 0x1f3a50, steelL: 0xe6f6fc, brass: 0xc4e4f0, wood: 0x35566c, woodD: 0x243f52, woodL: 0x55809a, bone: 0xffffff, red: 0x4aa8d8, rubber: 0x22384a } },
  { id: 'rune', name: 'Runeforged', n: 4, at: 6, accent: 0x3c4a44, sw: ['#33363a', '#8affc1', '#8a6434'], text: 'Black iron cut with old runes. They light up along the barrel.',
    pal: { steel: 0x3b3f44, steelD: 0x26292d, black: 0x16181b, steelL: 0xa87e46, brass: 0xb88a48, wood: 0x33261c, woodD: 0x231a13, woodL: 0x49372a, bone: 0xd8ccb0, red: 0x4a5a50, rubber: 0x1c1a18 } },
  { id: 'moon', name: 'Moonlit', n: 5, at: 9, accent: 0x2c4a7c, sw: ['#17264a', '#e8eef8', '#3a5a90'], text: 'A clear night: silver stars that twinkle, and a moon or two.',
    pal: { steel: 0x1c2c54, steelD: 0x121d3a, black: 0x0b1226, steelL: 0xd4deec, brass: 0xe4e8f0, wood: 0x26406e, woodD: 0x1a2d50, woodL: 0x3a5a90, bone: 0xf4f6fa, red: 0x3a62a8, rubber: 0x121a30 } },
  { id: 'ember', name: 'Emberwood', n: 6, at: 12, accent: 0x5a1e10, sw: ['#1e1815', '#ff7a1e', '#3a2a22'], text: 'Burnt black, still glowing in the cracks.',
    pal: { steel: 0x2a221e, steelD: 0x1c1613, black: 0x100c0a, steelL: 0x6a5a50, brass: 0xa86030, wood: 0x2c1f18, woodD: 0x1e1510, woodL: 0x3e2c22, bone: 0x8a7a6a, red: 0x7a2410, rubber: 0x16110e } },
  { id: 'scale', name: 'Dragonscale', n: 7, at: 16, accent: 0x8a1e1a, sw: ['#1f7a5a', '#e8b84a', '#7a1c1c'], text: 'Green scales edged in gold.',
    pal: { steel: 0x1f8060, steelD: 0x155844, black: 0x0e2e28, steelL: 0xe8ba50, brass: 0xf0c65c, wood: 0x6a2018, woodD: 0x4a1610, woodL: 0x8a3022, bone: 0xf4e6c0, red: 0xa82420, rubber: 0x1a2420 } },
  { id: 'glass', name: 'Stained Glass', n: 8, at: 20, accent: 0xb83a2a, sw: ['#c8302a', '#2a8ac0', '#e8a82a'], text: 'Chapel glass in lead, lit from inside.',
    pal: { steel: 0x8a8a8a, steelD: 0x6c6c70, black: 0x1a1a1e, steelL: 0xb08c50, brass: 0xc09a58, wood: 0x3c2a20, woodD: 0x281c15, woodL: 0x523a2c, bone: 0xf0e6cc, red: 0xc8302a, rubber: 0x1c1a1a } },
  { id: 'geode', name: 'Geode', n: 9, at: 25, accent: 0x2a9a94, sw: ['#8a8278', '#3ad0c4', '#e8c060'], text: 'Rough stone, split open on the crystal inside.',
    pal: { steel: 0x8c847a, steelD: 0x645e57, black: 0x38342f, steelL: 0xe6bc5a, brass: 0xf0c866, wood: 0x7a6f64, woodD: 0x575049, woodL: 0x9a8e82, bone: 0xeae2d4, red: 0x2a9a94, rubber: 0x2e2b28 } },
  { id: 'king', name: 'The Old Hold', n: 10, at: 30, accent: 0x8e1a26, sw: ['#f0ebe2', '#f0c050', '#7e1622'], text: 'White marble veined with gold, red leather and a king\u2019s gilding.',
    pal: { steel: 0xeee9e0, steelD: 0xc6bfb2, black: 0x4a1218, steelL: 0xffd560, brass: 0xffdf80, wood: 0x7e1622, woodD: 0x580e18, woodL: 0xa0242e, bone: 0xfffdf6, red: 0xb01c2a, rubber: 0x3c1014 } },
];
export const skinOf = (id) => SKINS_G.find((s) => s.id === id) || null;
export const ROLE = { steel: 1, steelD: 1, black: 1, rubber: 2, wood: 2, woodD: 2, woodL: 2, bone: 2, steelL: 3, brass: 3, red: 4 };

// The patterns. q: a place on the gun laid flat on whichever way its surface faces (along it, across it); returns the paint,
// and `lit`, the light it gives off. ed: how much of a corner this is (corners are where paint is thin and metal shows).
export const SKIN_GLSL = /* glsl */`
  float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
  float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1147) + 0.37); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 57.3); }
  mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  vec3 skinPaint(vec3 base, float code, vec3 P, vec3 nl, float ed, float vf, inout float metal, out vec3 lit) {
    lit = vec3(0.0); float k = floor(code / 10.0 + 0.01), role = floor(code - k * 10.0 + 0.5), T = uLegT; vec3 a = abs(nl);
    vec2 q = a.x >= max(a.y, a.z) ? P.zy : a.y >= a.z ? P.zx : P.xy + 40.0; q += 60.0;
    float n1 = svn(P * 0.5), n2 = svn(P * 1.6 + 5.0);
    base *= 0.93 + 0.12 * n1;
    if (k < 1.5) {   // toadstool: raised white spots; the stock is a stalk, ribbed along its length
      if (role < 1.5 || role > 3.5) { vec2 g = q * 0.34, id = floor(g); float s = 0.0, sh = 0.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c = id + vec2(float(i), float(j)); float r = 0.14 + 0.24 * h21(c + 3.1); vec2 o = c + 0.28 + 0.44 * vec2(h21(c), h21(c + 7.7)) - g; float d = length(o * vec2(1.0, 1.08)) + 0.03 * (n2 - 0.5); if (h21(c + 1.7) < 0.86) { s = max(s, 1.0 - smoothstep(r - 0.03, r, d)); sh = max(sh, 1.0 - smoothstep(r, r + 0.09, d)); } }
        base *= 1.0 - 0.34 * sh * (1.0 - s); base = mix(base, vec3(0.97, 0.93, 0.83) * (0.94 + 0.08 * n2), s); metal *= 1.0 - s; }
      else if (role < 2.5) { float r = abs(fract(q.y * 0.75 + 0.35 * n1) - 0.5) * 2.0; base *= 0.84 + 0.18 * smoothstep(0.1, 0.55, r); base = mix(base, base * vec3(0.98, 0.84, 0.62), smoothstep(0.55, 0.85, n1) * 0.6); }
    } else if (k < 2.5) {   // autumn: leaves, each its own colour, with a midrib and veins
      if (role != 3.0) { vec2 g = q * (role == 2.0 ? 0.13 : 0.17), id = floor(g); float best = 0.0; vec3 lc = base;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c = id + vec2(float(i), float(j)); float h = h21(c + 2.3); if (h > (role == 2.0 ? 0.4 : 0.8)) continue;
          vec2 o = rot2(h21(c + 9.1) * 6.283) * (g - c - 0.25 - 0.5 * vec2(h21(c), h21(c + 5.5))); o *= 1.1 - 0.35 * h; float u = o.x * 1.25 + 0.5, w = u > 0.0 && u < 1.0 ? 0.25 * pow(sin(3.1416 * pow(u, 0.75)), 0.75) * (1.0 + 0.24 * sin(u * 23.0 + 1.0)) : 0.0;
          float in1 = smoothstep(0.0, 0.03, w - abs(o.y)); float rib = 1.0 - smoothstep(0.008, 0.024, abs(o.y)); float vn1 = 1.0 - smoothstep(0.03, 0.09, abs(fract(u * 5.0 - abs(o.y) * 7.0) - 0.5)); float stem = (1.0 - smoothstep(0.01, 0.022, abs(o.y))) * step(u, 0.05) * step(-0.22, u);
          vec3 col = h < 0.2 ? vec3(0.88, 0.42, 0.08) : h < 0.42 ? vec3(0.74, 0.17, 0.08) : h < 0.62 ? vec3(0.94, 0.66, 0.14) : vec3(0.6, 0.3, 0.1);
          if (role == 2.0) col = base * 0.62;
          col *= 0.86 + 0.28 * u; col = mix(col, col * 0.62, max(rib, vn1 * 0.55)); float m = max(in1, stem); lc = mix(lc, col, m); best = max(best, m); }
        base = lc; metal *= 1.0 - 0.8 * best; }
      if (role == 2.0) { float ring = abs(fract(svn(vec3(P.xy * 0.42, P.z * 0.045)) * 5.0 + P.y * 0.16) * 2.0 - 1.0); base *= 0.84 + 0.24 * smoothstep(0.12, 0.88, ring); }
    } else if (k < 3.5) {   // frost: ice crazed through, white rime wherever it faces up
      vec3 c = cells(P * vec3(0.42, 0.42, 0.3)); float crack = 1.0 - smoothstep(0.02, 0.075, c.y - c.x); float plate = c.z;
      base *= 0.82 + 0.36 * plate; base = mix(base, vec3(0.92, 0.98, 1.0), crack * 0.75);
      float rime = smoothstep(0.25, 0.7, nl.y * 0.75 + n2 * 0.55 + (n1 - 0.5) * 0.7 - 0.18 + ed * 0.35); base = mix(base, vec3(0.95, 0.985, 1.0) * (0.9 + 0.12 * n2), rime * 0.92); metal *= 1.0 - rime;
      float gl = step(0.988, h31(floor(P * 1.9) + floor(T * 2.4))); lit = vec3(0.85, 0.96, 1.0) * gl * 0.8 + vec3(0.2, 0.62, 0.8) * (0.1 + 0.16 * vf);
    } else if (k < 4.5) {   // runeforged: hammered iron, a line of cut runes with a light that runs along them; knotwork on the stock
      base *= 0.8 + 0.34 * smoothstep(0.2, 0.7, svn(P * 1.1)); 
      if (role < 1.5) { vec2 g = vec2(q.x / 2.5, (q.y - 2.2) / 4.4), id = floor(g), f = (fract(g) - 0.5) * vec2(3.0, 5.2); float h = h21(id + 4.0);
        float d = seg(f, vec2(-0.45, -1.5), vec2(-0.45, 1.5)); float h2 = h21(id + 11.0), h3 = h21(id + 19.0);
        d = min(d, seg(f, vec2(-0.45, 1.4 - 0.9 * h2), vec2(0.75, 0.7 - 0.9 * h2))); d = min(d, h3 > 0.5 ? seg(f, vec2(-0.45, -0.4), vec2(0.75, 0.3)) : seg(f, vec2(0.75, 0.7 - 0.9 * h2), vec2(-0.45, -0.4)));
        if (h > 0.6) d = min(d, seg(f, vec2(0.75, -1.5), vec2(0.75, 1.5)));
        float on = step(0.12, h21(id + 27.0)) * step(0.5, max(a.x, a.y)) * step(0.5, mod(id.y, 2.0)), cut = (1.0 - smoothstep(0.2, 0.3, d)) * on, halo = (1.0 - smoothstep(0.1, 1.1, d)) * on;
        float run = 0.55 + 0.45 * sin(q.x * 0.16 + T * 1.7); base = mix(base, vec3(0.05, 0.09, 0.07), cut); lit = vec3(0.42, 1.0, 0.66) * (cut * (0.45 + 1.0 * run) + halo * 0.13 * run); }
      else if (role < 2.5) { float w1 = abs(q.y * 0.5 - 0.55 * sin(q.x * 0.7)) , w2 = abs(q.y * 0.5 + 0.55 * sin(q.x * 0.7)); float ln = 1.0 - smoothstep(0.1, 0.2, min(abs(fract(w1 * 0.55) - 0.5), abs(fract(w2 * 0.55) - 0.5)) * 2.0); base = mix(base, base * 1.9 + 0.03, ln * 0.7); }
      else base = mix(base, base * vec3(0.55, 0.72, 0.62), smoothstep(0.55, 0.75, n1) * 0.6);
    } else if (k < 5.5) {   // moonlit: night sky, stars of three sizes that twinkle, now and then a crescent
      float neb = svn(P * 0.22 + 3.0); base = mix(base, base * vec3(1.2, 1.5, 1.7), smoothstep(0.45, 0.8, neb) * 0.7);
      if (role != 3.0) { vec2 g = q * 0.5, id = floor(g); float s = 0.0;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c = id + vec2(float(i), float(j)); float h = h21(c + 6.0); vec2 o = abs(g - c - 0.2 - 0.6 * vec2(h21(c), h21(c + 8.8))); float sz = h < 0.12 ? 0.34 : h < 0.45 ? 0.17 : h < 0.75 ? 0.09 : 0.0; if (sz == 0.0) continue; float tw = 0.65 + 0.35 * sin(T * (1.2 + 2.0 * h21(c + 2.0)) + h * 40.0);
          s = max(s, (1.0 - smoothstep(sz * 0.55, sz, pow(o.x, 0.6) * pow(o.y, 0.6) * 1.5 + (o.x + o.y) * 0.62)) * tw); }
        vec2 g2 = q * 0.105, i2 = floor(g2); float hm = h21(i2 + 13.0); vec2 o2 = g2 - i2 - 0.35 - 0.3 * vec2(h21(i2 + 1.0), h21(i2 + 2.0)); float m = hm > 0.5 ? (1.0 - smoothstep(0.17, 0.182, length(o2))) * smoothstep(0.135, 0.15, length(o2 - vec2(0.075, 0.035))) : 0.0; float around = hm > 0.5 ? 1.0 - smoothstep(0.2, 0.27, length(o2)) : 0.0; s *= 1.0 - around;
        base = mix(base, vec3(0.92, 0.95, 1.0), max(s, m)); lit = vec3(0.72, 0.84, 1.0) * (s * 0.75 + m * 0.38 + around * 0.05); metal *= 1.0 - max(s, m); }
    } else if (k < 6.5) {   // ember: charcoal split into blocks, the cracks between them alight and breathing
      vec3 sc = role == 2.0 ? vec3(0.5, 0.5, 0.16) : vec3(0.36, 0.36, 0.26); vec3 c = cells(P * sc + 0.12 * vec3(n1, n2, n1)); float e = c.y - c.x, br = 0.55 + 0.45 * sin(T * 1.3 + c.z * 6.0 + P.z * 0.08), hot = smoothstep(0.25, 0.8, svn(P * 0.13 + vec3(0.0, 0.0, T * 0.12)));
      base *= 0.7 + 0.5 * n2; base = mix(base, vec3(0.42, 0.4, 0.38), smoothstep(0.62, 0.85, svn(P * 0.8 + 2.0)) * 0.22);
      float w = 0.032 + 0.036 * hot, cr = (1.0 - smoothstep(w * 0.5, w, e)) * (0.35 + 0.65 * hot), gl = (1.0 - smoothstep(0.0, 0.3, e)) * hot;
      if (role == 3.0) { cr *= 0.35; gl *= 0.5; } lit = mix(vec3(1.0, 0.22, 0.03), vec3(1.0, 0.72, 0.22), cr * hot) * (cr * (0.8 + 0.7 * br) + gl * 0.2 * br); base *= 1.0 - cr; metal *= 0.6;
    } else if (k < 7.5) {   // dragonscale: overlapping rows, each scale darker at its root and gold at its lip
      if (role != 3.0) { vec2 g = q * vec2(0.42, 0.36) * (role == 2.0 ? 1.5 : 1.0); const float R = 0.64; float r0 = ceil((g.x - R) / 0.5), d0 = 9.0, idc = 0.0, dn = 0.0;
        for (int j = 0; j < 3; j++) { float row = r0 + float(j), v1 = g.y + 0.5 * mod(row, 2.0); vec2 o = vec2(g.x - row * 0.5, fract(v1) - 0.5); float d = length(o); if (d < R && d0 > 8.0) { d0 = d; idc = h21(vec2(row, floor(v1))); dn = o.x; } }   // each scale lies over the root of the one behind it
        float lip = smoothstep(R - 0.13, R - 0.07, d0), rootd = smoothstep(0.5, -0.05, dn);
        base *= (0.75 + 0.45 * idc) * (1.15 - 0.6 * rootd * (1.0 - lip)); base = mix(base, base * vec3(0.6, 1.25, 1.7), smoothstep(0.35, 0.95, vf + 0.2 * idc) * 0.75);
        base = mix(base, role == 2.0 ? base * 1.7 + 0.03 : vec3(0.95, 0.74, 0.3), lip * (role == 2.0 ? 0.6 : 0.85)); lit = vec3(0.12, 0.5, 0.36) * pow(vf, 3.0) * 0.5; metal = max(metal, 0.55); }
    } else if (k < 8.5) {   // stained glass: panes in jewel colours between lines of lead, a light moving behind them
      if (role < 1.5 || role > 3.5) { vec3 c = cells(P * vec3(0.34, 0.34, 0.24)); float e = c.y - c.x, lead = 1.0 - smoothstep(0.06, 0.1, e), h = fract(c.z * 5.0);
        vec3 g = h < 0.36 ? vec3(0.4, 0.025, 0.03) : h < 0.56 ? vec3(0.62, 0.3, 0.03) : h < 0.78 ? vec3(0.03, 0.13, 0.3) : h < 0.93 ? vec3(0.03, 0.22, 0.12) : vec3(0.75, 0.6, 0.3);
        g *= 0.7 + 0.45 * svn(P * 0.7 + c.z * 9.0); float bh = 0.55 + 0.45 * sin(P.z * 0.09 - T * 0.9 + c.z * 2.0); base = mix(g, vec3(0.1, 0.1, 0.12), lead); metal = mix(0.35, 0.5, lead); lit = g * (1.0 - lead) * (0.12 + 0.42 * bh) * (0.7 + 0.3 * smoothstep(0.08, 0.4, e)); }
      else if (role < 2.5) { float r = svn(vec3(P.xy * 0.42, P.z * 0.045)); base *= 0.82 + 0.34 * abs(fract(r * 5.0) * 2.0 - 1.0); }
    } else if (k < 9.5) {   // geode: rough grey stone, broken open here and there on a bed of turquoise crystal with a gold seam round it
      float m = svn(P * vec3(0.2, 0.2, 0.13) + 8.0) + (n1 - 0.5) * 0.12, open = smoothstep(0.555, 0.57, m), seam = smoothstep(0.52, 0.535, m) * (1.0 - open);
      if (role == 3.0) open = seam = 0.0; base *= 0.7 + 0.5 * svn(P * 1.3); base = mix(base, base * vec3(0.82, 0.86, 0.9), step(0.55, n2) * 0.6);
      vec3 c = cells(P * 0.85); vec3 cr = mix(vec3(0.05, 0.36, 0.4), vec3(0.5, 0.98, 0.9), c.z * 0.8 + 0.25 * smoothstep(0.56, 0.7, m)) * (0.7 + 0.5 * smoothstep(0.0, 0.25, c.y - c.x));
      base = mix(base, vec3(0.96, 0.76, 0.32), seam); base = mix(base, cr, open); metal = mix(metal * 0.3, 0.9, max(seam, open * 0.6)); float gl = step(0.93, fract(c.z * 13.0 + T * 0.23)); lit = cr * open * (0.2 + 0.9 * gl);
    } else {   // the old hold: white marble with veins of gold, quilted red leather
      if (role < 1.5) { float w = svn(P * 0.17 + 2.0) * 9.0 + svn(P * 0.55) * 2.6 + P.z * 0.07, v1 = abs(fract(w * 0.5) - 0.5) * 2.0, v2 = abs(fract(w * 0.85 + 0.3) - 0.5) * 2.0; float g = 1.0 - smoothstep(0.05, 0.11, v1), gr = 1.0 - smoothstep(0.0, 0.3, v2);
        base = mix(base, base * vec3(0.78, 0.78, 0.8), gr * 0.55); float sh = 0.5 + 0.5 * sin(P.z * 0.1 - T * 1.1); base = mix(base, vec3(1.0, 0.78, 0.32), g); metal = mix(0.25, 1.0, g); lit = vec3(1.0, 0.7, 0.22) * g * (0.08 + 0.3 * sh * sh); }
      else if (role < 2.5) { vec2 g = vec2(q.x + q.y, q.x - q.y) * 0.26; vec2 f = abs(fract(g) - 0.5); float st = 1.0 - smoothstep(0.42, 0.5, max(f.x, f.y)); base *= 0.72 + 0.36 * st; float stud = 1.0 - smoothstep(0.1, 0.13, length(0.5 - f)); base = mix(base, vec3(1.0, 0.8, 0.36), stud); metal = mix(0.1, 1.0, stud); }
      else { float gl = step(0.9955, h31(floor(P * 1.7) + floor(T * 4.0))); lit = vec3(1.0, 0.92, 0.7) * gl; }
    }
    return mix(base, base * 1.35 + 0.02, ed * 0.45);
  }`;
