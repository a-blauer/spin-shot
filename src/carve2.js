// (NOTES 569) What the folk of the other realms are made of (tools/blender/folk.py): a second set of materials for carved pieces, 21 up. render.js puts them in front of
// the first twenty where a model asks for them (its json has "set": 2), folk.js draws the horde with them. They use what the block round them has worked out:
// q (across, along, in strokes), fw, px, fine, broad (how much of it can still be seen), ed (how near an edge), sd (the piece's number), col, chn (what shines).
export const CARVE2 = /* glsl */`
            if (mt == 21.0) {   // skin: blotches a shade darker and lighter, a net of creases, a freckle here and there, paler where it is stretched over a bone
              float bl = svn(vec3(q * 0.085, sd)), cr = abs(svn(vec3(q * vec2(0.42, 0.26), sd + 9.0)) - 0.5); col *= 1.0 + broad * (0.09 * smoothstep(0.53, 0.60, bl) - 0.10 * smoothstep(0.45, 0.38, bl)) - fine * 0.17 * smoothstep(0.036, 0.010, cr);
              vec2 c = q * 0.30, id = floor(c), f = fract(c) - 0.5; vec3 h = vec3(fract(sin(dot(id, vec2(12.9898, 78.233)) + sd) * 43758.5453), fract(sin(dot(id, vec2(39.346, 11.135)) + sd) * 24634.6345), fract(sin(dot(id, vec2(73.156, 52.235)) + sd) * 13758.547)); f += (h.xy - 0.5) * 0.6; col *= 1.0 - fine * 0.20 * step(0.66, h.z) * smoothstep(0.13 + 0.10 * h.x, 0.07, length(f));
              col = mix(col, col * vec3(1.20, 1.17, 1.08) + 0.012, smoothstep(0.80, 0.94, ed) * 0.55 * broad);
            } else if (mt == 22.0 || mt == 27.0) {   // cloth, woven coarse: threads over and under each other, dirt, worn pale and frayed along its edges
              if (mt == 27.0) { float f = abs(fract(q.y * 0.105) - 0.5) - 0.25, w = max(fwidth(q.y) * 0.105, 0.01); col *= mix(vec3(1.0), vec3(0.24, 0.23, 0.26), smoothstep(-w, w, f) * (1.0 - smoothstep(0.2, 0.5, w)) + 0.5 * smoothstep(0.2, 0.5, w)); }      // striped
              vec2 c = q * 1.9, g = fract(c) - 0.5; float ov = mod(floor(c.x) + floor(c.y), 2.0), th = ov > 0.5 ? abs(g.x) : abs(g.y), wv = 1.0 - smoothstep(0.30, 0.75, max(fw.x, fw.y) * 1.9); col *= 1.0 + wv * ((ov - 0.5) * 0.07 - 0.13 * smoothstep(0.30, 0.50, th));
              float dr = svn(vec3(q * 0.07, sd + 2.0)), th2 = svn(vec3(q.x * 0.9, q.y * 0.05, sd + 6.0)); col *= 1.0 + broad * (0.08 * smoothstep(0.55, 0.62, dr) - 0.12 * smoothstep(0.42, 0.34, dr)) - fine * 0.08 * smoothstep(0.62, 0.70, th2);
              float k = ed + (svn(vec3(q.x * 0.8, q.y * 1.3, sd + 31.0)) - 0.5) * 0.5; col = mix(col, col * vec3(1.26, 1.22, 1.12) + 0.02, smoothstep(0.84, 0.92, k) * 0.7 * broad);
            } else if (mt == 23.0) {   // iron, beaten and rusty: dents, rust that creeps in from the edges and out of the hollows, scratches, bare metal along an edge
              vec2 c = q * vec2(0.26, 0.24) + vec2(svn(vec3(q * 0.09, sd)), svn(vec3(q * 0.09, sd + 8.0))) * 1.7; vec2 id = floor(c), f = fract(c) - 0.5; float h = fract(sin(dot(id, vec2(12.9898, 78.233)) + sd) * 43758.5453), h2 = fract(sin(dot(id, vec2(39.346, 11.135)) + sd) * 24634.6345); f += (vec2(h, h2) - 0.5) * 0.4;
              vec3 vv = normalize(cameraPosition - vW), rr = reflect(-vv, normalize(normalize(vN) + vec3(f.x, f.y, -f.x) * 0.16 * fine)); float sp = dot(rr, sunDir), rs = svn(vec3(q * 0.10, sd + 13.0)) * 0.65 + svn(vec3(q * 0.42, sd + 17.0)) * 0.35 + smoothstep(0.55, 1.0, ed) * 0.10, lm = dot(col, vec3(0.33)), ru = smoothstep(0.55, 0.63, rs) * smoothstep(0.23, 0.33, lm);
              col *= 0.80 + 0.30 * smoothstep(-0.5, 0.8, rr.y) + fine * (h - 0.5) * 0.10; col = mix(col, vec3(0.40, 0.225, 0.13) * (0.45 + 1.5 * lm), ru * 0.82 * broad); float sc = svn(vec3(q.x * 1.6 + q.y * 0.5, q.y * 0.07 - q.x * 0.03, sd + 21.0)); col = mix(col, col * 1.5 + 0.04, fine * (1.0 - ru) * smoothstep(0.70, 0.75, sc) * 0.5);
              col += vec3(0.30, 0.31, 0.33) * (smoothstep(0.86, 0.97, sp) * 0.8 + smoothstep(0.5, 0.86, sp) * 0.16) * (1.0 - ru * 0.85); col = mix(col, col * 1.42 + 0.06, smoothstep(0.86, 0.95, ed) * 0.75 * broad * (1.0 - ru * 0.5));
            } else if (mt == 24.0) {   // leather: creased, rubbed pale where it bends, a row of stitches along its edges
              float cr = abs(svn(vec3(q * vec2(0.36, 0.50), sd + 9.0)) - 0.5), pa = svn(vec3(q * 0.08, sd + 1.0)); col *= 1.0 + broad * (pa - 0.5) * 0.26 - fine * 0.20 * smoothstep(0.034, 0.010, cr);
              float st = smoothstep(0.075, 0.030, abs(ed - 0.66)) * step(0.42, fract(q.y * 0.42)); col = mix(col, col * 1.55 + 0.07, st * fine * 0.85); float k = ed + (svn(vec3(q * 0.5, sd + 31.0)) - 0.5) * 0.3; col = mix(col, col * vec3(1.34, 1.26, 1.10) + 0.02, smoothstep(0.86, 0.95, k) * 0.7 * broad);
            } else if (mt == 25.0) {   // rope, bandage: a strand laid round, over and over
              float f = fract(q.y * 0.62 + q.x * 0.42), a = fwidth(q.y * 0.62 + q.x * 0.42), w = 1.0 - smoothstep(0.35, 0.8, a); col *= 1.0 + w * (0.12 * smoothstep(0.15, 0.5, f) * smoothstep(1.0, 0.7, f) - 0.34 * smoothstep(0.16, 0.02, min(f, 1.0 - f)));
            } else if (mt == 26.0) {   // an eye: wet
              vec3 vv = normalize(cameraPosition - vW), rr = reflect(-vv, normalize(vN)); chn = smoothstep(0.90, 0.95, dot(rr, sunDir)) * 0.9 + smoothstep(0.80, 0.86, dot(rr, normalize(sunDir + vec3(0.5, 0.9, 0.2)))) * 0.35;
            } else`;
// what the horde needs of the first set (the same as in render.js, a little shorter): wood, bone, horn, fur, brass, a sawn end
export const CARVE1S = /* glsl */`
            if (mt == 6.0 || mt < 2.5) { float wd = 0.42, x = q.x * wd + (svn(vec3(q.y * 0.045, sd, 1.5)) - 0.5) * 1.6 + (svn(vec3(q.y * 0.013, sd, 7.5)) - 0.5) * 3.0, id = floor(x + 0.5), f = x - id, aa = fw.x * wd + 0.02, on = svn(vec3(id * 3.7 + sd, q.y * 0.04, 3.0)), cw = 0.2 * smoothstep(0.42, 0.74, on), cr = cw > 0.0 ? smoothstep(cw + aa, cw - aa * 0.2, abs(f)) * smoothstep(0.42, 0.5, on) : 0.0, tone = fract(sin(floor(x) * 12.9898 + sd * 7.7) * 43758.5453);
              col *= 1.0 + broad * (tone - 0.5) * 0.12 - fine * 0.24 * cr; float k = ed + (svn(vec3(q.x * 0.5, q.y * 0.17, sd + 31.0)) - 0.5) * 0.36; col = mix(col, col * vec3(1.42, 1.34, 1.18) + vec3(0.035, 0.026, 0.012), smoothstep(0.88, 0.94, k) * 0.8 * broad);
            } else if (mt == 4.0 || mt == 11.0) { float wd = 0.8, x = q.x * wd + (svn(vec3(q.y * 0.05, sd, 2.5)) - 0.5) * 2.0, id = floor(x + 0.5), f = x - id, aa = fw.x * wd + 0.02, on = svn(vec3(id * 3.7 + sd, q.y * 0.055, 5.0)), cw = 0.24 * smoothstep(0.4, 0.75, on), cr = cw > 0.0 ? smoothstep(cw + aa, cw - aa * 0.2, abs(f)) * smoothstep(0.4, 0.5, on) : 0.0, tone = fract(sin(floor(x) * 12.9898 + sd * 7.7) * 43758.5453);
              col *= 1.0 + (broad * (tone - 0.5) * 0.16 - fine * 0.26 * cr) * (mt == 4.0 ? 1.0 : 0.6); col = mix(col, col * 1.16 + 0.015, smoothstep(0.72, 0.95, ed) * 0.6 * broad);
            } else if (mt == 5.0) { float a = svn(vec3(q.x * 0.16, q.y * 0.09, sd)), b = svn(vec3(q * 0.8, sd + 9.0)); col *= 1.0 - fine * (0.34 * smoothstep(0.022, 0.008, abs(a - 0.5)) + 0.2 * smoothstep(0.2, 0.12, b)); col = mix(col, col * 1.14 + 0.03, smoothstep(0.8, 0.9, ed) * broad);
            } else if (mt == 8.0) { float r = svn(vec3(q.x * 0.12, q.y * 0.55, sd)); col *= 1.0 + fine * (smoothstep(0.56, 0.64, r) * 0.14 - smoothstep(0.4, 0.32, r) * 0.18); col = mix(col, col * 1.35 + 0.03, smoothstep(0.86, 0.94, ed) * 0.7 * broad);
            } else if (mt == 17.0) { vec3 vv = normalize(cameraPosition - vW), rr = reflect(-vv, normalize(vN)); float sp = dot(rr, sunDir); col *= 0.8 + 0.3 * smoothstep(-0.5, 0.8, rr.y); col += vec3(0.42, 0.33, 0.16) * (smoothstep(0.86, 0.97, sp) * 0.85 + smoothstep(0.5, 0.86, sp) * 0.2); col = mix(col, col * 1.3 + 0.05, smoothstep(0.84, 0.94, ed) * 0.75 * broad);
            } else if (mt == 12.0) { float r = length(q) + (svn(vec3(q * 0.4, sd)) - 0.5) * 1.1, w = abs(fract(r * 0.62) - 0.5); col *= 1.0 - fine * 0.3 * smoothstep(0.32, 0.44, w); }`;

// skin that is one whole surface (kind 4): vT is where on the body it is (in strokes) and how much of an edge (1) or a hollow (-1) it is. Painted the way a figure is: blotches,
// a net of creases, freckles; dark run into the hollows, light brushed over the edges
export const SKIN3 = /* glsl */`
          vec3 p3 = vT.xyz; float cv = vT.w, px = length(fwidth(p3)), fine = 1.0 - smoothstep(0.25, 0.85, px), broad = 1.0 - smoothstep(1.4, 4.5, px);
          float bl = svn(p3 * 0.075 + 3.0), cr = abs(svn(p3 * vec3(0.36, 0.27, 0.36) + 17.0) - 0.5), fr = svn(p3 * 0.58 + 31.0); col *= 1.0 + broad * (0.07 * smoothstep(0.53, 0.62, bl) - 0.08 * smoothstep(0.46, 0.38, bl)) - fine * (0.07 * smoothstep(0.030, 0.008, cr) + 0.13 * smoothstep(0.73, 0.79, fr));
          col *= mix(vec3(1.0), vec3(0.60, 0.52, 0.50), smoothstep(-0.10, -0.80, cv) * 0.85); col = mix(col, col * vec3(1.32, 1.26, 1.10) + vec3(0.03, 0.026, 0.012), smoothstep(0.22, 0.85, cv) * 0.70);`;
// hide with short hair on it (kind 5): strokes that lie along the body and down the legs, dark in the hollows, worn pale over the edges
export const HIDE3 = /* glsl */`
          vec3 p3 = vT.xyz; float cv = vT.w, px = length(fwidth(p3)), fine = 1.0 - smoothstep(0.35, 1.1, px), broad = 1.0 - smoothstep(1.4, 4.5, px);
          vec3 w3 = p3 + (svn(p3 * 0.13 + 5.0) - 0.5) * 5.0; float hr = svn(vec3(w3.x * 1.25, w3.y * 0.62, w3.z * 0.24)), h2 = svn(vec3(w3.x * 0.55 + 9.0, w3.y * 0.30, w3.z * 0.10)), bl = svn(p3 * 0.07 + 3.0);
          col *= 1.0 + fine * (0.13 * smoothstep(0.54, 0.70, hr) - 0.15 * smoothstep(0.46, 0.30, hr)) + broad * (0.05 * smoothstep(0.50, 0.70, h2) - 0.06 * smoothstep(0.48, 0.30, h2) + 0.03 * smoothstep(0.52, 0.66, bl) - 0.03 * smoothstep(0.46, 0.32, bl));
          col *= mix(vec3(1.0), vec3(0.52, 0.47, 0.47), smoothstep(-0.10, -0.80, cv) * 0.9); col = mix(col, col * vec3(1.42, 1.34, 1.22) + vec3(0.03, 0.026, 0.02), smoothstep(0.20, 0.85, cv) * 0.75);`;
// wax (kind 6, NOTES 605): smooth, a little of the light goes through it: no freckles, no cracks; slow clouds in it, warm in the hollows, pale on the edges
export const WAX3 = /* glsl */`
          vec3 p3 = vT.xyz; float cv = vT.w, px = length(fwidth(p3)), broad = 1.0 - smoothstep(1.4, 4.5, px), fine = 1.0 - smoothstep(0.25, 0.85, px);
          float bl = svn(p3 * 0.060 + 3.0), fl = svn(vec3(p3.x * 0.30, p3.y * 0.06, p3.z * 0.30) + 11.0); col *= 1.0 + broad * (0.05 * smoothstep(0.50, 0.66, bl) - 0.06 * smoothstep(0.48, 0.34, bl)) + fine * (0.05 * smoothstep(0.55, 0.72, fl) - 0.05 * smoothstep(0.45, 0.30, fl));
          col *= mix(vec3(1.0), vec3(0.80, 0.62, 0.46), smoothstep(-0.10, -0.80, cv) * 0.85); col = mix(col, col * vec3(1.20, 1.18, 1.10) + vec3(0.04, 0.036, 0.022), smoothstep(0.18, 0.80, cv) * 0.75);`;
