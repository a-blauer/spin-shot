// Flat-vector rendering (Sulfur-like). Everything is unlit:
//  - toon:   geometry gets a crisp 2-tone sun band + top-face boost + underside darkening, then distance fog
//  - sprite: atlas sprites with alpha-test (creatures, gibs, decals, foliage), tint + white hit flash, fog
//  - fx:     translucent / additive atlas sprites (muzzle stars, puffs, glows, tracers)
// All shading happens directly in sRGB so authored colours land on screen exactly.
import * as THREE from 'three';

export const G = {
  sunDir: { value: new THREE.Vector3(0.45, 0.8, -0.4).normalize() },
  litTint: { value: new THREE.Vector4(1, 0.98, 0.94, 1.07) },
  shadowTint: { value: new THREE.Vector4(0.56, 0.6, 0.76, 0.86) },
  fogColor: { value: new THREE.Color(0x3e7a78) },
  fogParams: { value: new THREE.Vector4(700, 0.0003, 0, 0.9) },
  skyTop: { value: new THREE.Color(0x10303a) },
  spriteTint: { value: new THREE.Color(1, 1, 1) },
  // the grade every built surface goes through, so a room reads as one palette: x how much of the room's air
  // (the fog's hue) is in everything, y the most saturated a painted surface may be, z the knee above which
  // whites are pressed down (nothing painted outshines the lights), w on/off
  grade: { value: new THREE.Vector4(0.14, 0.62, 0.72, 1) },
  // ---- lighting (NOTES 197, 198): x local lights, y sun shadows (off: study only), z sky and ground bounce, w low mist and sun haze
  lx: { value: new THREE.Vector4(1, 0, 1, 0.6) },
  lxPos: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -1e5, 0, 1)) },
  lxCol: { value: Array.from({ length: 8 }, () => new THREE.Vector3(0, 0, 0)) },
  rim: { value: 1 },   // rim light on figures (NOTES 199)
  lxEye: { value: new THREE.Vector3() }, lxEyeDir: { value: new THREE.Vector3(0, 1, 0) },   // what the lamps give at the eye, and from where (view space): for the gun and hands
  shMap: { value: null }, shMat: { value: new THREE.Matrix4() }, shRev: { value: 0 },   // shRev: the renderer keeps depth reversed (near 1, far 0)
};
if (typeof window !== 'undefined') { window.__lxG = G; window.__lxRim = G.rim; }
export const GRADE_GLSL = /* glsl */`
  uniform vec4 uGrade;
  vec3 gradeCol(vec3 c, vec3 air) {
    if (uGrade.w <= 0.0) return c;
    const vec3 W = vec3(0.299, 0.587, 0.114);
    float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), s = mx > 1e-4 ? (mx - mn) / mx : 0.0;
    if (s > uGrade.y) c = mix(vec3(dot(c, W)), c, (uGrade.y + (s - uGrade.y) * 0.35) / s);
    mx = max(c.r, max(c.g, c.b)); if (mx > uGrade.z) c *= (uGrade.z + (mx - uGrade.z) * 0.4) / mx;
    vec3 k = air / max(1e-3, max(air.r, max(air.g, air.b)));
    return mix(c, k * (dot(c, W) / max(dot(k, W), 1e-3)), uGrade.x);
  }`;

// ---- local light, sky and ground bounce (NOTES 198): shared by every lit material
export const LXU = { uLx: G.lx, uLxPos: G.lxPos, uLxCol: G.lxCol, uRim: G.rim };
export const LX_GLSL = /* glsl */`
  uniform vec4 uLx; uniform vec4 uLxPos[8]; uniform vec3 uLxCol[8];
  // what the lamps near this point add to a surface facing n: two steps, as the sun gives, and it cannot pile up to white
  vec3 lxLocal(vec3 n, vec3 wp) {
    vec3 s = vec3(0.0); if (uLx.x <= 0.0) return s;
    for (int i = 0; i < 8; i++) {
      vec3 L = uLxPos[i].xyz - wp; float d = length(L), a = clamp(1.0 - d / uLxPos[i].w, 0.0, 1.0);
      if (a <= 0.0) continue;
      float v = a * a * (max(dot(n, L / max(d, 1.0)), 0.0) * 0.8 + 0.2);
      s += uLxCol[i] * (smoothstep(0.035, 0.06, v) * 0.4 + smoothstep(0.2, 0.26, v) * 0.6);
    }
    return s * uLx.x / (1.0 + dot(s, vec3(0.7)));
  }
  uniform float uRim;
  // a figure's rim light: a bright edge where it turns away from the eye, strongest on top, so it stands off what is behind it
  vec3 lxRim(vec3 n, vec3 wp, vec3 base, vec3 lit) {
    if (uRim <= 0.0) return vec3(0.0);
    float r = 1.0 - max(dot(n, normalize(cameraPosition - wp)), 0.0);
    return (base * 0.45 + lit * 0.14) * smoothstep(0.62, 0.8, r) * clamp(n.y * 0.6 + 0.55, 0.0, 1.0) * uRim;
  }
  // the sky tints what faces up in shade, the ground warms what faces down
  vec3 lxBounce(vec3 n, float band, vec3 air) {
    if (uLx.z <= 0.0) return vec3(0.0);
    return (air * 0.22 * clamp(n.y, 0.0, 1.0) * (1.0 - band) + vec3(0.16, 0.11, 0.06) * clamp(-n.y, 0.0, 1.0)) * uLx.z;
  }`;
export const hex = (h) => new THREE.Color().setHex(h, THREE.NoColorSpace);
export const rgb = (r, g, b) => new THREE.Color(r, g, b);

const FOG = /* glsl */`
  uniform vec3 fogColor;
  uniform vec4 fogParams;
  float fogAmount(vec3 wp) {
    float d = distance(wp, cameraPosition);
    return clamp(1.0 - exp(-max(d - fogParams.x, 0.0) * fogParams.y), 0.0, 1.0) * fogParams.w;
  }
`;

// ------------------------------------------------------------------ toon (geometry)
export function toonMaterial({ color = 0xffffff, glow = 0, instanced = false, double = false, vcol = false, rim = false } = {}) {
  return new THREE.ShaderMaterial({
    defines: rim ? { LX_RIM: 1 } : {},
    side: double ? THREE.DoubleSide : THREE.FrontSide, vertexColors: vcol,
    uniforms: {
      sunDir: G.sunDir, litTint: G.litTint, shadowTint: G.shadowTint, fogColor: G.fogColor, fogParams: G.fogParams,
      uColor: { value: hex(color) }, uGlow: { value: glow }, uGrade: G.grade,
      ...LXU, uShMap: G.shMap, uShMat: G.shMat, uShRev: G.shRev,
    },
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vW; varying vec3 vCol;
      void main() {
        vec4 p = vec4(position, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
          // a stretched instance (a squashed ball, an oval column) keeps true normals: rotate, then divide by scale squared
          mat3 im = mat3(instanceMatrix);
          n = im * (n / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
        #endif
        vec4 w = modelMatrix * p;
        vW = w.xyz;
        #ifdef USE_INSTANCING
          vN = normalize(mat3(modelMatrix) * n);
        #else
          // the normal matrix keeps a stretched shape's normals true (a squashed ball no longer shades like a bead);
          // it works in view space, so turn the result back into the world's frame
          vN = normalize((vec4(normalMatrix * n, 0.0) * viewMatrix).xyz);
        #endif
        vCol = vec3(1.0);
        #ifdef USE_INSTANCING_COLOR
          vCol = instanceColor;
        #endif
        #ifdef USE_COLOR
          vCol *= color;
        #endif
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 sunDir; uniform vec4 litTint; uniform vec4 shadowTint; uniform vec3 uColor; uniform float uGlow;
      varying vec3 vN; varying vec3 vW; varying vec3 vCol;
      ${FOG}
      ${LX_GLSL}
      uniform sampler2D uShMap; uniform mat4 uShMat; uniform float uShRev;
      ${GRADE_GLSL}
      void main() {
        vec3 col = uColor * vCol;
        if (uGlow <= 0.0) col = gradeCol(col, fogColor);   // lights keep their colour; everything painted is graded
        vec3 n = normalize(vN);
        if (!gl_FrontFacing) n = -n;   // two-sided cloth, and sculpted shapes lit the same whichever way they are wound
        float ndl = dot(n, sunDir);
        float band = smoothstep(-0.03, 0.07, ndl);
        if (uLx.y > 0.0 && band > 0.0) {   // the sun's own shadows: hard-edged, and tinted like every other shaded face
          vec4 sc = uShMat * vec4(vW + n * 3.0, 1.0); vec3 sp = sc.xyz / sc.w; sp.xy = sp.xy * 0.5 + 0.5; if (uShRev < 0.5) sp.z = sp.z * 0.5 + 0.5;
          if (sp.x > 0.0 && sp.x < 1.0 && sp.y > 0.0 && sp.y < 1.0 && sp.z < 1.0 && sp.z > 0.0) {
            float lit = 0.0, e = 1.0 / 2048.0;
            for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i - (i / 2) * 2) - 0.5, float(i / 2) - 0.5) * e * 1.6; float d = texture2D(uShMap, sp.xy + o).r; lit += (uShRev > 0.5 ? sp.z + 0.0012 > d : d + 0.0012 > sp.z) ? 0.25 : 0.0; }
            band *= mix(1.0, smoothstep(0.2, 0.8, lit), uLx.y);
          }
        }
        vec3 c = mix(col * shadowTint.rgb, col * litTint.rgb, band);
        float top = clamp((n.y - 0.55) / 0.35, 0.0, 1.0);
        c *= mix(1.0, litTint.a, top * band);
        c *= mix(shadowTint.a, 1.0, clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
        c += col * lxBounce(n, band, fogColor);
        if (uGlow <= 0.0) c += col * lxLocal(n, vW);   // lamps, fires and flashes light what is near them
        #ifdef LX_RIM
          if (uGlow <= 0.0) c += lxRim(n, vW, col, litTint.rgb);
        #endif
        c += col * uGlow;
        float f = fogAmount(vW) * clamp(1.0 - uGlow * 0.2, 0.0, 1.0);
        vec3 fc = fogColor;
        if (uLx.w > 0.0) {   // mist lies low and thickens with distance; looking toward the sun the air takes its warmth
          vec3 vd = vW - cameraPosition; float dist = length(vd); vd /= max(dist, 1.0);
          float low = clamp((120.0 - vW.y) / 260.0, 0.0, 1.0) * clamp(dist / 2600.0, 0.0, 1.0);
          f = clamp(f + low * 0.55 * uLx.w * clamp(1.0 - uGlow * 0.3, 0.0, 1.0), 0.0, 1.0);
          fc = mix(fogColor, fogColor * 0.6 + litTint.rgb * 0.55, pow(max(dot(vd, sunDir), 0.0), 3.0) * 0.7 * uLx.w);
        }
        gl_FragColor = vec4(mix(c, fc, f), 1.0);
      }`,
  });
}

// ------------------------------------------------------------------ sprites (instanced quads)
// per-instance: iUV (u0, v0, u1, v1 in GL texture space), iTint (rgba), iFx (flash, noFog, glow, unused)
function spriteShaders(kind) {
  const vertex = /* glsl */`
    attribute vec4 iUV; attribute vec4 iTint; attribute vec4 iFx;
    varying vec2 vUv; varying vec4 vTint; varying vec4 vFx; varying vec3 vW;
    void main() {
      vUv = vec2(mix(iUV.x, iUV.z, uv.x), mix(iUV.y, iUV.w, uv.y));
      vTint = iTint; vFx = iFx;
      vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  const common = /* glsl */`
    uniform sampler2D map; uniform vec3 spriteTint;
    varying vec2 vUv; varying vec4 vTint; varying vec4 vFx; varying vec3 vW;
    ${FOG}
    ${GRADE_GLSL}`;
  let frag;
  if (kind === 'sprite') {
    frag = common + /* glsl */`
      void main() {
        vec4 t = texture2D(map, vUv);
        float a = t.a * vTint.a;
        if (a < 0.45) discard;
        vec3 c = t.rgb * vTint.rgb * spriteTint;
        if (vFx.z <= 0.0) c = gradeCol(c, fogColor);   // foliage and decals take the room's grade like everything built
        c = mix(c, vec3(1.0, 0.98, 0.92), clamp(vFx.x, 0.0, 1.0));
        float f = fogAmount(vW) * (1.0 - vFx.y);
        gl_FragColor = vec4(mix(c, fogColor, f), 1.0);
      }`;
  } else if (kind === 'fx') {
    frag = common + /* glsl */`
      void main() {
        vec4 t = texture2D(map, vUv);
        float a = t.a * vTint.a;
        if (a < 0.004) discard;
        vec3 c = t.rgb * vTint.rgb * (1.0 + vFx.z);
        float f = fogAmount(vW) * (1.0 - vFx.y) * 0.8;
        gl_FragColor = vec4(mix(c, fogColor, f), a);
      }`;
  } else {
    frag = common + /* glsl */`
      void main() {
        vec4 t = texture2D(map, vUv);
        float f = fogAmount(vW) * (1.0 - vFx.y);
        vec3 c = t.rgb * t.a * vTint.rgb * vTint.a * max(vFx.z, 0.0) * (1.0 - f);
        if (max(c.r, max(c.g, c.b)) < 0.002) discard;
        gl_FragColor = vec4(c, 1.0);
      }`;
  }
  return { vertex, frag };
}

export function spriteMaterial(kind, texture) {
  const s = spriteShaders(kind);
  const m = new THREE.ShaderMaterial({
    uniforms: { map: { value: texture }, spriteTint: G.spriteTint, fogColor: G.fogColor, fogParams: G.fogParams, uGrade: G.grade },
    vertexShader: s.vertex,
    fragmentShader: s.frag,
    side: THREE.DoubleSide,
    transparent: kind !== 'sprite',
    depthWrite: kind === 'sprite',
    blending: kind === 'add' ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  return m;
}

// ------------------------------------------------------------------ atlas
export const Atlas = { meta: null, tex: {} };

export async function loadAtlas(base = '') {
  Atlas.meta = await (await fetch(base + 'atlas.json')).json();
  const loader = new THREE.TextureLoader();
  for (const name of ['creatures', 'fx']) {
    // load through a blob: URL (the artifact frame's CSP allows blob: images)
    const blob = await (await fetch(base + 'atlas_' + name + '.png')).blob();
    const url = URL.createObjectURL(blob);
    Atlas.blobUrl = Atlas.blobUrl || {};
    Atlas.blobUrl[name] = url;
    const t = await loader.loadAsync(url);
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 4;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    Atlas.tex[name] = t;
  }
}

// each map's creatures are their own atlas, fetched the first time that map is played
export async function loadCreaturePack(k, base = '', half = false) {
  if (Array.isArray(k)) { for (let i = 0; i < k.length; i++) await loadCreaturePack(k[i], base, i > 1); return; }   // the Descent: its own two sheets whole, the six maps' sheets at half size to keep the memory down
  const name = 'creatures' + (k || '');
  if (Atlas.tex[name]) return;
  if (!Object.values(Atlas.meta || {}).some((m) => m.atlas === name)) return;   // no such sheet in this build
  if (half) {
    const blob = await (await fetch(base + 'atlas_' + name + '.png')).blob(), bmp = await createImageBitmap(blob), c = document.createElement('canvas');
    c.width = bmp.width >> 1; c.height = bmp.height >> 1; c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); if (bmp.close) bmp.close();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.premultiplyAlpha = false;
    Atlas.tex[name] = t; return;
  }
  const blob = await (await fetch(base + 'atlas_' + name + '.png')).blob();
  const t = await new THREE.TextureLoader().loadAsync(URL.createObjectURL(blob));
  t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  Atlas.tex[name] = t;
}

export function sprite(name) {
  const m = Atlas.meta[name];
  if (!m) { console.warn('missing sprite', name); return Atlas.meta.FX_Disc; }
  if (!m.gl) m.gl = [m.u0, 1 - m.v1, m.u1, 1 - m.v0];
  return m;
}

// Immediate-mode instanced sprite batch: systems push quads each frame (or once, for static batches).
const PLANE = new THREE.PlaneGeometry(1, 1);
const _m = new THREE.Matrix4();
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();

export class SpriteBatch {
  constructor(scene, kind, atlas, capacity, renderOrder = 0) {
    this.capacity = capacity;
    const geo = PLANE.clone();
    this.uv = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    this.tint = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    this.fx = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    for (const a of [this.uv, this.tint, this.fx]) a.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('iUV', this.uv);
    geo.setAttribute('iTint', this.tint);
    geo.setAttribute('iFx', this.fx);
    this.mesh = new THREE.InstancedMesh(geo, spriteMaterial(kind, Atlas.tex[atlas]), capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = renderOrder;
    this.mesh.count = 0;
    scene.add(this.mesh);
    this.n = 0;
  }
  begin() { this.n = 0; }
  // right/up are world axes (unnormalised lengths = half... no: full width/height), center world pos.
  pushBasis(spr, center, right, up, w, h, r = 1, g = 1, b = 1, a = 1, flash = 0, noFog = 0, glow = 0) {
    if (this.n >= this.capacity) return -1;
    const i = this.n++;
    _x.copy(right).multiplyScalar(w);
    _y.copy(up).multiplyScalar(h);
    _z.crossVectors(right, up);
    _m.makeBasis(_x, _y, _z).setPosition(center);
    this.mesh.setMatrixAt(i, _m);
    const uv = spr.gl || sprite(spr.name).gl;
    this.uv.setXYZW(i, uv[0], uv[1], uv[2], uv[3]);
    this.tint.setXYZW(i, r, g, b, a);
    this.fx.setXYZW(i, flash, noFog, glow, 0);
    return i;
  }
  pushMatrix(spr, matrix, r = 1, g = 1, b = 1, a = 1, flash = 0, noFog = 0, glow = 0) {
    if (this.n >= this.capacity) return -1;
    const i = this.n++;
    this.mesh.setMatrixAt(i, matrix);
    const uv = spr.gl;
    this.uv.setXYZW(i, uv[0], uv[1], uv[2], uv[3]);
    this.tint.setXYZW(i, r, g, b, a);
    this.fx.setXYZW(i, flash, noFog, glow, 0);
    return i;
  }
  end() {
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.uv.needsUpdate = true;
    this.tint.needsUpdate = true;
    this.fx.needsUpdate = true;
  }
}

// Camera basis (updated each frame) for billboards.
export const Cam = {
  pos: new THREE.Vector3(),
  right: new THREE.Vector3(1, 0, 0),
  up: new THREE.Vector3(0, 1, 0),
  fwd: new THREE.Vector3(0, 0, -1),
};
export function updateCamBasis(camera) {
  camera.getWorldPosition(Cam.pos);
  Cam.right.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
  Cam.up.setFromMatrixColumn(camera.matrixWorld, 1).normalize();
  Cam.fwd.setFromMatrixColumn(camera.matrixWorld, 2).normalize().negate();
}
