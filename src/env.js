// Per-zone monochrome atmosphere (blended as you move) + gradient sky dome with moon and paper clouds.
import * as THREE from 'three';
import { G, hex, sprite } from './render.js';

const C = (h) => hex(h);
const ue2three = (x, y, z) => new THREE.Vector3(x, z, y).normalize();

export function base() {
  return {
    fog: C(0x4e6a6a), sky: C(0x142430),
    lit: new THREE.Vector4(1, 0.98, 0.94, 1.07), shadow: new THREE.Vector4(0.56, 0.6, 0.76, 0.86),
    sprite: new THREE.Color(1, 1, 1), sun: ue2three(0.45, -0.4, 0.8), fogStart: 700, fogDensity: 0.0003, fogMax: 0.9, dusk: 0, storm: 0,
  };
}

export function zonePalette(zone, casinoNight) {
  const P = base();
  switch (zone) {
    case 0: P.fog = C(0x3e7a78); P.sky = C(0x10303a); P.shadow.set(0.5, 0.62, 0.72, 0.85); P.sprite.setRGB(0.92, 1, 1); P.sun = ue2three(-0.35, 0.5, 0.78); break;
    case 1: P.fog = C(0xc0844e); P.sky = C(0x4e3e5e); P.lit.set(1.05, 0.96, 0.86, 1.06); P.shadow.set(0.58, 0.5, 0.66, 0.86); P.sun = ue2three(0.6, 0.3, 0.55); break;
    case 2: P.fog = C(0x6e4c74); P.sky = C(0x1e1432); P.shadow.set(0.5, 0.46, 0.7, 0.84); P.sprite.setRGB(1, 0.95, 1); break;
    case 3: P.fog = C(0x6a8a5e); P.sky = C(0x1c2e24); P.shadow.set(0.52, 0.6, 0.6, 0.85); P.sun = ue2three(-0.5, -0.3, 0.8); break;
    case 4: P.fog = C(0x6a2c52); P.sky = C(0x180c24); P.lit.set(1, 0.94, 0.98, 1.06); P.shadow.set(0.56, 0.44, 0.7, 0.85); P.sprite.setRGB(1, 0.94, 1); break;
    case 5: P.fog = C(0xd27a3c); P.sky = C(0x7a3424); P.lit.set(1.06, 0.96, 0.86, 1.06); P.shadow.set(0.64, 0.44, 0.46, 0.86); P.sun = ue2three(0.2, -0.7, 0.6); P.fogDensity = 0.00026; break;
    case 6: P.fog = C(0x4e1622); P.sky = C(0x2a0a12); P.lit.set(1.02, 0.92, 0.86, 1.04); P.shadow.set(0.6, 0.42, 0.5, 0.84); P.sprite.setRGB(1, 0.9, 0.88); P.fogStart = 300; P.fogDensity = 0.00055; P.fogMax = 0.8; break;
    case 7: P.fog = C(0x5a0c14); P.sky = C(0x12040a); P.lit.set(1.08, 0.9, 0.8, 1.05); P.shadow.set(0.62, 0.36, 0.4, 0.82); P.sprite.setRGB(1.05, 0.9, 0.86); P.fogStart = 1100; P.fogDensity = 0.00021; P.fogMax = 0.8; P.sun = ue2three(0.2, 0.3, 0.9); break;   // the vault
    default: break;
  }
  if (casinoNight && zone !== 6 && zone !== 7) {
    P.fog.lerp(C(0x5a1e4a), 0.45);
    P.sky.lerp(C(0x12061c), 0.5);
    P.shadow.lerp(new THREE.Vector4(0.55, 0.4, 0.7, P.shadow.w), 0.4);
    P.fogDensity *= 1.15;
  }
  return P;
}

const _haze = new THREE.Color().setRGB(0.68, 0.8, 0.86, THREE.NoColorSpace);
export class Environment {
  constructor(scene, fxBatch) {
    this.scene = scene;
    this.cur = zonePalette(0, false);
    this.casino = false;
    this.zone = 0;
    // sky dome
    const geo = new THREE.SphereGeometry(150000, 32, 16);
    this.sky = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { fogColor: G.fogColor, skyTop: G.skyTop, sunDir: G.sunDir, uSurf: G.surf, uDusk: G.dusk, uMoon: G.moon, uBlood: G.blood, uStorm: G.storm },
      vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      // (NOTES 364) a painted sky: the air's colour rising into the sky's, a sun (or, in a dark place, a moon) with its glow,
      // two layers of clouds with a lit side and flat bellies drifting over, and stars where it is dark
      fragmentShader: `uniform vec3 fogColor; uniform vec3 skyTop; uniform vec3 sunDir; uniform vec4 uSurf; uniform float uDusk; uniform float uStorm; uniform vec4 uMoon; uniform float uBlood; varying vec3 vD;   // (NOTES 457) uDusk 1: the clouds take the air's colour, not white. uMoon: a great moon, where it is and how far it is up (a level's rule sets it)
        float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float vn(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
        float fbm(vec2 p) { return vn(p) * 0.5 + vn(p * 2.03 + 7.1) * 0.26 + vn(p * 4.1 + 3.3) * 0.15 + vn(p * 8.3 + 1.7) * 0.09; }
        // a heaped cloud: a row of round puffs on a flat base; xyz the way its face is turned, w how much it covers
        vec4 cloud(vec2 p, float id) { if (abs(p.x) > 1.15 || p.y < -0.12 || p.y > 0.95) return vec4(0.0);
          p += (vec2(vn(p * 5.0 + id), vn(p * 5.0 + id + 9.0)) - 0.5) * 0.09 + (vec2(vn(p * 13.0 + id), vn(p * 13.0 + id + 4.0)) - 0.5) * 0.035;
          float best = -1.0, cov = 0.0; vec3 n = vec3(0.0);
          for (int i = 0; i < 9; i++) { float fi = float(i), a = h2(vec2(id, fi + 10.0)), b = h2(vec2(id, fi + 30.0)), cx = i < 6 ? mix(-0.78, 0.78, fi / 5.0) + (a - 0.5) * 0.18 : (a - 0.5) * 0.8;
            float r = (0.17 + 0.17 * b) * (1.0 - 0.55 * cx * cx) * (i < 6 ? 1.0 : 1.15), cy = i < 6 ? r * 0.45 : 0.26 + 0.2 * b; vec2 q = p - vec2(cx, cy); float d = length(q);
            cov = max(cov, smoothstep(0.014, -0.014, d - r)); if (d < r) { float z = sqrt(r * r - d * d) + (i < 6 ? 0.1 : 0.0) * (1.0 - cy); if (z > best) { best = z; n = vec3(q, sqrt(r * r - d * d)) / r; } } }
          cov *= smoothstep(-0.015, 0.02, p.y); n.y -= smoothstep(0.16, 0.0, p.y) * 0.9; return vec4(n, cov); }
        void main(){ vec3 d = normalize(vD); float t = smoothstep(-0.02, 0.55, d.y);
          float day = smoothstep(0.12, 0.42, dot(skyTop, vec3(0.3, 0.5, 0.2)));
          float clear = smoothstep(-0.02, 0.1, skyTop.b - skyTop.r) * day * (1.0 - uDusk) * (1.0 - uStorm);      // a clean blue sky has white clouds, foul air has murky ones
          vec3 top = mix(skyTop, vec3(0.36, 0.58, 0.86), 0.4 * clear), haze = mix(fogColor, vec3(0.8, 0.88, 0.93), 0.45 * clear); t = mix(t, smoothstep(-0.02, 0.38, d.y), clear);
          vec3 c = mix(mix(fogColor, haze, smoothstep(0.0, 0.1, d.y)), top, t); float sd = max(dot(d, sunDir), 0.0);
          vec3 warm = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.9, 0.68), day);
          c += warm * (pow(sd, 5.0) * 0.1 + pow(sd, 40.0) * 0.2);
          float up = max(d.y, 0.0);
          if (day < 0.8) { vec2 g = d.xz / (0.35 + up) * 60.0, gi = floor(g), gf = fract(g) - 0.5; float r = h2(gi); vec2 o = vec2(h2(gi + 3.1), h2(gi + 8.7)) - 0.5; float tw = 0.7 + 0.3 * sin(uSurf.w * (1.0 + r * 3.0) + r * 40.0);
            c += vec3(0.9, 0.95, 1.0) * smoothstep(0.11, 0.0, length(gf - o * 0.7)) * step(0.86, r) * tw * (1.0 - day / 0.8) * smoothstep(0.08, 0.35, up) * 0.9; }
          c = mix(c, warm * 1.02 + 0.05, smoothstep(0.99925, 0.9995, sd) * mix(0.92, 1.0, day) * (1.0 - uMoon.w));
          if (uMoon.w > 0.001) { vec3 mz = normalize(uMoon.xyz), mx = normalize(cross(vec3(0.0, 1.0, 0.0), mz)), my = cross(mz, mx); float md = dot(d, mz);
            if (md > 0.0) { vec2 mp = vec2(dot(d, mx), dot(d, my)) / (0.088 * max(0.5, length(uMoon.xyz)));   /* (NOTES 470) how long the arrow to it is says how big it is; 1 is what it was */ float ml = length(mp); c += mix(vec3(0.86, 0.82, 0.66), vec3(0.95, 0.24, 0.16), uBlood) * (pow(md, 60.0) * 0.2 + pow(md, 420.0) * 0.3 + uBlood * pow(md, 9.0) * 0.16) * uMoon.w;
              float cr = 0.0; cr = max(cr, smoothstep(0.30, 0.26, length(mp - vec2(-0.34, 0.26)))); cr = max(cr, smoothstep(0.20, 0.17, length(mp - vec2(0.30, 0.44)))); cr = max(cr, smoothstep(0.25, 0.21, length(mp - vec2(0.36, -0.24)))); cr = max(cr, smoothstep(0.14, 0.11, length(mp - vec2(-0.16, -0.42)))); cr = max(cr, smoothstep(0.10, 0.08, length(mp - vec2(0.02, 0.06)))); cr = max(cr, smoothstep(0.12, 0.09, length(mp - vec2(-0.62, -0.18))));
              vec3 mc = mix(mix(vec3(1.0, 0.965, 0.84), vec3(0.87, 0.81, 0.66), cr * 0.75), mix(vec3(0.97, 0.37, 0.26), vec3(0.74, 0.22, 0.18), cr * 0.85), uBlood); mc *= 1.0 - 0.13 * smoothstep(0.4, 1.0, ml) - 0.05 * smoothstep(0.0, 0.9, dot(mp, vec2(0.6, -0.7))); c = mix(c, mc, smoothstep(1.012, 0.985, ml) * uMoon.w); } }
          if (d.y > 0.015) {
            vec2 q = d.xz / (d.y + 0.16), w = vec2(uSurf.w * 0.004, uSurf.w * 0.0016);
            vec3 hi = mix(mix(fogColor, skyTop, 0.3) * 1.16 + 0.05, vec3(1.0, 0.99, 0.965), 0.08 + 0.8 * clear), lo = mix(hi * 0.9, mix(fogColor, skyTop, 0.55), 0.5);
            float az = atan(d.x, d.z) / 6.2831853 + 0.5, el = d.y;
            for (int L = 0; L < 2; L++) { float fl = float(L), N = L == 0 ? 17.0 : 9.0, u = az * N + uSurf.w * (L == 0 ? 0.0011 : 0.0024) * (N / 9.0) + fl * 0.37, id = mod(floor(u), N) + fl * 31.0, x = fract(u) - 0.5;
              if (uStorm > 0.97 || h2(vec2(id, 5.0)) < (L == 0 ? 0.22 : 0.3)) continue;
              float wd = (L == 0 ? 0.62 : 0.8) * (0.65 + 0.35 * h2(vec2(id, 1.0))), base = (L == 0 ? 0.075 : 0.2) + (L == 0 ? 0.075 : 0.17) * h2(vec2(id, 2.0)), hs = N * 0.159 / sqrt(max(1.0 - el * el, 0.1));
              vec4 K = cloud(vec2(x / wd * 2.0 + (h2(vec2(id, 3.0)) - 0.5) * 0.3, (el - base) * hs / wd * 2.0), id); if (K.w <= 0.0) continue;
              vec3 sL = normalize(vec3(sin(atan(sunDir.x, sunDir.z) - atan(d.x, d.z)), max(sunDir.y, 0.25) * 1.3, 0.55));
              float k = dot(K.xyz, sL), lit = smoothstep(-0.02, 0.1, k) * 0.6 + smoothstep(0.42, 0.52, k) * 0.4;
              vec3 cl = mix(lo, hi, lit) + warm * pow(sd, 6.0) * 0.12; c = mix(c, cl, K.w * (1.0 - uStorm) * (L == 0 ? 0.72 : 0.93) * mix(0.55, 1.0, day) * smoothstep(0.02, 0.09, el)); }
            float m = 0.0, fade = smoothstep(0.1, 0.4, d.y);
            float ci = fbm(vec2(q.x * 0.55 + q.y * 0.35, q.y * 2.6 - q.x) * 0.8 + w * 0.6 + 40.0); c = mix(c, mix(c, vec3(1.0), 0.4), smoothstep(0.55, 0.75, ci) * 0.22 * (1.0 - m) * fade * (0.35 + 0.65 * day));
          }
          // (NOTES 584) a storm: heaped slate from the zenith down, in flat steps, its edges lit from where the sun is; it ends a little over the horizon, and in that gap, widest toward the sun, the sky is gold
          if (uStorm > 0.001 && d.y > -0.02) {
            vec2 sx = normalize(sunDir.xz + 1e-4), q = d.xz / (max(d.y, 0.0) + 0.13), w = vec2(uSurf.w * 0.016, uSurf.w * 0.006); float to = 0.5 + 0.5 * dot(normalize(d.xz + 1e-4), sx);
            float n1 = fbm(q * 0.62 + w), n2 = fbm(q * 1.7 - w * 1.4 + 11.0), n3 = vn(q * 5.2 + w * 3.0), h = n1 * 0.62 + n2 * 0.30 + n3 * 0.08, e = 0.05; float g1 = fbm((q + sx * 0.34) * 0.62 + w) * 0.62 + fbm((q + sx * 0.34) * 1.7 - w * 1.4 + 11.0) * 0.30 + 0.04, rim = clamp((h - g1) * 5.5 + 0.42, 0.0, 1.0);
            float gap = 0.075 + 0.20 * pow(to, 5.0), cov = smoothstep(gap, gap + 0.06, d.y + (h - 0.5) * 0.26) * uStorm; vec3 dk = mix(fogColor, skyTop, 0.86) * vec3(0.50, 0.56, 0.64), md = mix(fogColor, skyTop, 0.72) * vec3(0.72, 0.78, 0.84), lt = mix(fogColor, vec3(0.86, 0.90, 0.90), 0.3) * 0.86;
            vec3 s = mix(dk, md, smoothstep(0.30, 0.36, rim) * 0.5 + smoothstep(0.50, 0.55, rim) * 0.5); s = mix(s, mix(lt, warm, pow(to, 3.0) * 0.8), smoothstep(0.70, 0.76, rim) * (0.22 + 0.62 * pow(to, 2.0)) * (1.0 - 0.8 * smoothstep(0.22, 0.6, d.y))); s = mix(s, warm * vec3(1.0, 0.86, 0.66), (1.0 - smoothstep(gap + 0.02, gap + 0.22, d.y + (h - 0.5) * 0.26)) * pow(to, 4.0) * 0.55);
            vec3 low = mix(mix(fogColor, vec3(0.80, 0.88, 0.88), 0.35), warm * vec3(1.02, 0.86, 0.58), 0.25 + 0.70 * pow(to, 3.0)); low += warm * pow(sd, 24.0) * 0.35; low = mix(low, warm * 1.02 + 0.05, smoothstep(0.9990, 0.9993, sd)); low = mix(fogColor, low, smoothstep(0.0, 0.06, d.y)); c = mix(mix(c, low, uStorm), s, cov);
          }
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false,
    }));
    this.sky.renderOrder = 1;   // after the world: only the sky that shows is painted
    this.sky.frustumCulled = false;
    scene.add(this.sky);
    // moon + clouds (static directions, drawn through the fx batch each frame)
    this.skySprites = [];   // (NOTES 364) the moon and the paper clouds are in the dome's own paint now
    this.fxBatch = fxBatch;
  }

  setCasinoMood(on) { this.casino = on; }

  update(dt, camPos, zone) {
    if (zone >= 0 || typeof zone === 'string') this.zone = zone;
    const T = this.palette ? this.palette(base(), this.zone) : zonePalette(this.zone, this.casino);
    if (this.mood) this.mood(T);   // (NOTES 451) a level's rule may change its air: a dark house as its lamps are lit
    const k = this.at ? 1 : Math.min(1, dt * 1.6); this.at = false;   // (NOTES 550) at: behind the loading screen the light of the new place is there at once; else it could still be seen turning from the last place's when the screen had gone
    const P = this.cur;
    P.fog.lerp(T.fog, k); P.sky.lerp(T.sky, k); P.lit.lerp(T.lit, k); P.shadow.lerp(T.shadow, k); P.sprite.lerp(T.sprite, k);
    P.sun.copy(T.sun).normalize();   // the sun is where the place has it at once (NOTES 204): eased, its shadows were seen sliding into place on arrival. The air's colours still ease.
    P.fogStart += (T.fogStart - P.fogStart) * k; P.fogDensity += (T.fogDensity - P.fogDensity) * k; P.fogMax += (T.fogMax - P.fogMax) * k; P.dusk = (P.dusk || 0) + ((T.dusk || 0) - (P.dusk || 0)) * k; G.dusk.value = P.dusk; P.storm = (P.storm || 0) + ((T.storm || 0) - (P.storm || 0)) * k; G.storm.value = P.storm;
    // (NOTES 372) under a clean blue sky the far air is blue too, as the dome's own horizon is: a wood across the valley pales, it does not go tan
    { const s = P.sky, day = Math.min(1, Math.max(0, (s.r * 0.3 + s.g * 0.5 + s.b * 0.2 - 0.12) / 0.3)), clear = Math.min(1, Math.max(0, (s.b - s.r + 0.02) / 0.12)) * day * (1 - P.dusk) * (1 - 0.7 * P.storm); G.fogColor.value.copy(P.fog).lerp(_haze, 0.42 * clear); }
    G.skyTop.value.copy(P.sky);
    G.litTint.value.copy(P.lit);
    G.shadowTint.value.copy(P.shadow);
    G.spriteTint.value.copy(P.sprite);
    G.sunDir.value.copy(P.sun);
    G.fogParams.value.set(P.fogStart, P.fogDensity, 0, P.fogMax);
    this.sky.position.copy(camPos);
  }

  drawSky(batch, camPos) {
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3(), u = new THREE.Vector3(), c = new THREE.Vector3();
    const cloud = this.cur.fog.clone().lerp(new THREE.Color(1, 1, 1), 0.35);
    if (this.noSky) return;
    for (const s of this.skySprites) {
      right.crossVectors(up, s.dir).normalize();
      u.crossVectors(s.dir, right).normalize();
      c.copy(s.dir).multiplyScalar(70000).add(camPos);
      if (s.cloud) batch.pushBasis(s.spr, c, right, u, s.size, s.size * (s.spr.h / s.spr.w), cloud.r, cloud.g, cloud.b, 0.45, 0, 1, 0);
      else batch.pushBasis(s.spr, c, right, u, s.size, s.size, 1, 0.98, 0.9, 1, 0, 1, 0);
    }
  }
}
