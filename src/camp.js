// (NOTES 569) Three more surfaces for what levels are made of (render.js LX_HEWN, propkit.js mt): 23 sackcloth and tent cloth, 24 scrap iron, 25 the red rock of the hills, in beds.
// Only a shape that has one of them carries this (world.js: userData.camp), so no other level pays for it.
export const CAMP = /* glsl */`
      // cloth that has been out in all weathers: a coarse weave, a thicker thread here and there, stains with an edge to them, bleached where the sun gets at it
      vec3 sackFace(vec3 col, vec3 p, vec3 n, vec2 uv, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(7.0, 24.0, px); if (vis <= 0.0) return col;
        vec2 c = uv * 0.70 + (vec2(svn(p * 0.05), svn(p * 0.05 + 9.0)) - 0.5) * 0.9, g = fract(c) - 0.5, id = floor(c); float fine = 0.46 * (1.0 - smoothstep(0.14, 0.46, px * 0.70)), ov = mod(id.x + id.y, 2.0), th = ov > 0.5 ? abs(g.x) : abs(g.y);
        col *= 1.0 + fine * ((ov - 0.5) * 0.10 - 0.17 * smoothstep(0.28, 0.50, th) + 0.10 * step(0.86, hh(ov > 0.5 ? id.x : id.y, 5.0)));
        float a = svn(p * 0.0105 + 4.0), b = svn(p * 0.034 + 17.0), s = a + (b - 0.5) * 0.22, w = svn(vec3(uv.x * 0.030, uv.y * 0.0042, 3.0));
        col *= 1.0 + vis * (0.085 * smoothstep(0.585, 0.60, s) - 0.13 * smoothstep(0.43, 0.415, s) - 0.07 * smoothstep(0.375, 0.365, s) + 0.05 * (w - 0.5) * 2.0);
        rockB += (vec3(svn(p * 0.026), svn(p * 0.026 + 7.0), svn(p * 0.026 + 13.0)) - 0.5) * 0.42 * vis;
        return mix(col, col * vec3(1.13, 1.09, 1.0) + 0.012, smoothstep(0.25, 0.9, n.y) * vis * 0.8); }
      // sheet iron beaten flat again: dents, rust that eats in from somewhere, scratches, dull daylight on it
      float campGl = 0.0;
      vec3 scrapFace(vec3 col, vec3 p, vec3 n, vec2 uv, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(6.0, 20.0, px); vec4 c = cell2v(uv * 0.028, 33); vec3 r = rnd3(c.z); r -= n * dot(r, n); vec3 nn = normalize(n + r * 0.34 * vis), vv = normalize(cameraPosition - vW), rr = reflect(-vv, nn);
        float sp = dot(rr, sunDir), lm = dot(col, vec3(0.33)), rs = svn(p * 0.019 + 5.0) * 0.62 + svn(p * 0.075 + 21.0) * 0.38, ru = smoothstep(0.555, 0.60, rs) * vis;
        rockB += r * 0.30 * vis; col *= 0.80 + 0.30 * smoothstep(-0.6, 0.7, rr.y) + (hh(c.z, 3.0) - 0.5) * 0.10 * vis;
        float sc = svn(vec3(uv.x * 0.22 + uv.y * 0.05, uv.y * 0.014 - uv.x * 0.006, 21.0)); col = mix(col, col * 1.42 + 0.03, smoothstep(0.70, 0.74, sc) * (1.0 - smoothstep(1.2, 4.0, px)) * 0.55);
        vec3 rc = mix(vec3(0.46, 0.225, 0.115), vec3(0.62, 0.33, 0.15), smoothstep(0.62, 0.70, svn(p * 0.12))) * (0.55 + 1.05 * lm); col = mix(col, rc, ru * 0.88); col = mix(col, col * 0.72, smoothstep(0.525, 0.555, rs) * (1.0 - ru) * vis * 0.6);
        campGl = (smoothstep(0.88, 0.965, sp) * 0.34 + smoothstep(0.5, 0.88, sp) * 0.08) * (1.0 - ru * 0.9); return col; }
      // beds of sandstone, one on the other: every hill shows the same ones at the same height. Which bed a height is in: redland.js bedOf says the same
      float bedOf(float y) { float k = y * 0.0094; return k + 0.42 * sin(k * 1.2 + 1.0) + 0.16 * sin(k * 2.7); }
      vec3 bedFace(vec3 col, vec3 p, vec3 n, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(26.0, 90.0, px), up = smoothstep(0.62, 0.80, n.y);
        float y = p.y + (svn(vec3(p.x * 0.00085, 3.0, p.z * 0.00085)) - 0.5) * 150.0 + (svn(p * vec3(0.0075, 0.0030, 0.0075)) - 0.5) * 34.0, b = bedOf(y), id = floor(b), f = b - id, aa = clamp(fwidth(b), 0.004, 0.5), h = hh(id, 3.0), h2 = hh(id, 9.0);
        vec3 c = col * (0.86 + 0.26 * h); c = mix(c, vec3(0.93, 0.72, 0.50) * (0.7 + 0.5 * dot(col, vec3(0.33))), step(0.80, h2) * 0.62); c = mix(c, col * vec3(0.74, 0.60, 0.62), step(h2, 0.22) * 0.75); c = mix(col, c, 1.0 - 0.5 * smoothstep(20.0, 120.0, px));
        c = caveFace(c, p, n, dist);
        float k5 = b * 4.0 + 0.7 * svn(p * vec3(0.004, 0.02, 0.004) + 3.0), f5 = fract(k5), a5 = fwidth(k5); c *= 1.0 - 0.11 * step(0.4, hh(floor(k5), 1.0)) * (1.0 - smoothstep(0.10, 0.10 + a5 + 0.04, f5)) * (1.0 - smoothstep(0.15, 0.5, a5)) * vis;
        float lip = 1.0 - smoothstep(0.07, 0.07 + aa, f), und = smoothstep(0.93 - aa, 0.93, f); c *= 1.0 + (0.15 * lip - 0.30 * und) * (1.0 - smoothstep(0.12, 0.5, aa)) * vis; rockB.y += (0.35 * lip - 0.5 * und) * vis * (1.0 - up);
        vec3 dust = col * vec3(1.10, 1.02, 0.94) * (1.0 + 0.07 * (smoothstep(0.55, 0.57, svn(p * 0.011)) - smoothstep(0.43, 0.41, svn(p * 0.011 + 3.0)))); return mix(c, dust, up * 0.85); }
`;
