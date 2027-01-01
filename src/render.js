// Flat-vector rendering (Sulfur-like). Everything is unlit:
//  - toon:   geometry gets a crisp 2-tone sun band + top-face boost + underside darkening, then distance fog
//  - sprite: atlas sprites with alpha-test (creatures, gibs, decals, foliage), tint + white hit flash, fog
//  - fx:     translucent / additive atlas sprites (muzzle stars, puffs, glows, tracers)
// All shading happens directly in sRGB so authored colours land on screen exactly.
import { CARVE2 } from './carve2.js';
import { CAMP } from './camp.js';
import * as THREE from 'three';

export const G = {
  sunDir: { value: new THREE.Vector3(0.45, 0.8, -0.4).normalize() },
  litTint: { value: new THREE.Vector4(1, 0.98, 0.94, 1.07) },
  shadowTint: { value: new THREE.Vector4(0.56, 0.6, 0.76, 0.86) },
  fogColor: { value: new THREE.Color(0x3e7a78) },
  fogParams: { value: new THREE.Vector4(700, 0.0003, 0, 0.9) },
  skyTop: { value: new THREE.Color(0x10303a) }, mist: { value: new THREE.Vector4(120, 260, 2600, 0.55) }, dusk: { value: 0 }, storm: { value: 0 },   // (NOTES 584) storm: a ceiling of slate cloud over everything, open along the horizon   (NOTES 458) mist: where low mist starts, how far down it is at its thickest, how far off, how thick
  moon: { value: new THREE.Vector4(0, 1, 0, 0) }, blood: { value: 0 },   // (NOTES 612) blood 1: the great moon is red
  spriteTint: { value: new THREE.Color(1, 1, 1) },
  // the grade every built surface goes through, so a room reads as one palette: x how much of the room's air
  // (the fog's hue) is in everything, y the most saturated a painted surface may be, z the knee above which
  // whites are pressed down (nothing painted outshines the lights), w on/off
  grade: { value: new THREE.Vector4(0.14, 0.62, 0.72, 1) },
  // ---- lighting (NOTES 197, 198): x local lights, y sun shadows (off: study only), z sky and ground bounce, w low mist and sun haze
  lx: { value: new THREE.Vector4(1, 0, 1, 0.6) },
  // (NOTES 472) what runs past a train (railside.js). bend: ground that falls away with distance along the line [how much, from how far]. sweep: the shade of what
  // goes by, on everything the sun lights [how deep, how far it has gone, how much of the ground is under it (-1 to 1)]
  bend: { value: new THREE.Vector4(0, 15000, 0, 0) }, sweep: { value: new THREE.Vector4(0, 0, 0, 0) },
  lxPos: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -1e5, 0, 1)) },
  lxCol: { value: Array.from({ length: 8 }, () => new THREE.Vector3(0, 0, 0)) },
  // ---- surfaces (NOTES 200): x how much big painted patches vary a flat colour, y how much small pieces differ from
  // their neighbours, z how far the Blight has crept over this room (0 none), w time
  surf: { value: new THREE.Vector4(1, 1, 0, 0) },
  blCap: { value: new THREE.Color(0.64, 0.26, 0.16) }, blFlesh: { value: new THREE.Color(0.89, 0.85, 0.75) }, blGlow: { value: new THREE.Color(0.77, 1, 0.35) },
  rnd: { value: (() => {   // 64 to a side of plain random numbers, wrapping: what the painted surfaces' noise is read from
    const d = new Uint8Array(64 * 64 * 64 * 4); let x = 0x9e3779b9; for (let i = 0; i < d.length; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; d[i] = x & 255; }
    const t = new THREE.Data3DTexture(d, 64, 64, 64); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 4; t.needsUpdate = true; return t; })() },
  // ---- the art direction (NOTES 378): a toy box. x on (0 off), y how much fine surface detail shows (0 none), z colour,
  // w how far shade goes to its own colour; artShade: that colour, each region's own (game.js).
  art: { value: new THREE.Vector4(1, 0.06, 1.24, 0.3) }, artShade: { value: new THREE.Color(0.36, 0.26, 0.46) },
  rim: { value: 1 },   // rim light on figures (NOTES 199)
  // (NOTES 596) a level under water (under.js): x how strong the net of light is that the waves throw down on everything (0: dry land), y how high the water stands, z how far down that light still reaches, w time; seaC: what the water looks like toward the light
  sea: { value: new THREE.Vector4(0, 0, 1, 0) }, seaC: { value: new THREE.Color(0.5, 0.85, 0.85) },
  lxEye: { value: new THREE.Vector3() }, lxEyeDir: { value: new THREE.Vector3(0, 1, 0) },   // what the lamps give at the eye, and from where (view space): for the gun and hands
  terr: { value: null }, terrB: { value: new THREE.Vector4(0, 0, 100, 0) }, terrL: { value: -1e9 },   // (NOTES 446) the heights of the ground here, for what is laid on it: x, z of its corner, its step, on or off
  shMap: { value: null }, shMat: { value: new THREE.Matrix4() }, shMap2: { value: null }, shMat2: { value: new THREE.Matrix4() }, shRev: { value: 0 },   // shRev: the renderer keeps depth reversed (near 1, far 0)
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
export const LXU = { uLx: G.lx, uLxPos: G.lxPos, uLxCol: G.lxCol, uRim: G.rim, uArt: G.art, uShade: G.artShade, uSea: G.sea, uSeaC: G.seaC };
export const LX_GLSL = /* glsl */`
  uniform vec4 uSea; uniform vec3 uSeaC;
  // under water: a net of bright lines that wanders, on whatever looks up at the light
  float seaNet(vec3 wp, vec3 n, vec3 sd) {
    vec2 p = (wp.xz + (uSea.y - wp.y) * sd.xz / max(sd.y, 0.3)) * 0.0118; float t = uSea.w * 0.5, d = distance(wp, cameraPosition);
    p += 0.62 * vec2(sin(p.y * 1.13 + t * 1.31), sin(p.x * 1.27 - t * 1.07)); p += 0.27 * vec2(sin(p.y * 2.9 - t * 1.9), cos(p.x * 2.6 + t * 1.6));
    vec2 a = abs(sin(p)), b = abs(sin(p.yx * 0.71 + vec2(t * 0.35, 1.7 - t * 0.28) + a.yx * 0.5)); float v = 1.0 - min(min(a.x, a.y), min(b.x, b.y) + 0.09), w = 0.16 * smoothstep(400.0, 3200.0, d);
    return (smoothstep(0.76 - w, 0.92, v) * 0.5 + smoothstep(0.92 - w, 0.985, v) * 0.5) * (1.0 - smoothstep(3200.0, 6400.0, d)) * clamp(n.y * 0.75 + 0.45, 0.0, 1.0) * uSea.x * clamp(1.0 - (uSea.y - wp.y) / uSea.z, 0.15, 1.0);
  }
  uniform vec4 uLx; uniform vec4 uLxPos[8]; uniform vec3 uLxCol[8];
  // what the lamps near this point add to a surface facing n: two steps, as the sun gives, and it cannot pile up to white
  vec3 lxLocal(vec3 n, vec3 wp) {
    vec3 s = vec3(0.0); if (uLx.x <= 0.0) return s;
    for (int i = 0; i < 8; i++) {
      vec3 L = uLxPos[i].xyz - wp; float d = dot(L, L), R = uLxPos[i].w; if (d >= R * R) continue;
      d = sqrt(d); float a = 1.0 - d / R;
      float v = a * a * (max(dot(n, L / max(d, 1.0)), 0.0) * 0.8 + 0.2);
      s += uLxCol[i] * (smoothstep(0.035, 0.06, v) * 0.4 + smoothstep(0.2, 0.26, v) * 0.6);
    }
    return s * uLx.x / (1.0 + dot(s, vec3(0.7)));
  }
  uniform vec4 uArt; uniform vec3 uShade;
  // painted clay under a soft lamp: a slow turn from light to shade, shade leaning to the region's own colour, a small soft shine.
  // band: the sun, 0 to 1, with cast shadows in it. fig: 1 on a figure, which is a step brighter and stronger than what it stands before
  vec3 artLight(vec3 col, vec3 n, float ndl, float band, vec3 lit, vec3 sh, vec3 V, float fig) {
    float l = dot(col, vec3(0.3, 0.55, 0.15)), w = clamp(ndl * 0.5 + 0.5, 0.0, 1.0); w = w * w * (3.0 - 2.0 * w) * mix(0.55, 1.0, band);
    vec3 s = mix(col * sh, uShade * (0.3 + 1.2 * l), uArt.w * (1.0 - 0.45 * fig)), c = mix(s, col * lit * 1.06, w);
    float sp = pow(max(0.0, dot(n, normalize(V + vec3(0.35, 0.8, -0.3)))), 26.0), fr = pow(1.0 - max(0.0, dot(n, V)), 3.0); c += vec3(1.0, 0.97, 0.9) * (sp * 0.2 * band + fr * 0.1) * (0.4 + l);
    float g = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(g), c, uArt.z * (1.0 + 0.12 * fig)); return max(c, vec3(max(c.r, max(c.g, c.b)) * mix(0.06, 0.13, fig))) * (1.0 + 0.1 * fig);   // (NOTES 529) no colour goes all the way to one channel: a red hat was as flat as a traffic light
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
// (NOTES 510) pale skin and white wool keep their shape in the full sun instead of burning out: the brightest colours are brought in under white
export const SHOULDER = 'vec3 keepShape(vec3 c) { float pk = max(c.r, max(c.g, c.b)); return pk > 0.74 ? c * (0.74 + 0.3 * (1.0 - exp((0.74 - pk) / 0.42))) / pk : c; } ';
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
// (NOTES 534) a material's twin, for the third of a second in which a thing goes over from one step of detail to the next (lod.js): uFade 0 to 1 comes in, 2 to 3 goes out, dot by dot, and together they are whole
const FADES = new WeakMap(); export const fadeOf = (m) => { let f = FADES.get(m); if (f) return f; f = new THREE.ShaderMaterial({ defines: { ...m.defines, LX_FADE: 1 }, uniforms: { ...m.uniforms, uFade: { value: 1 } }, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, side: m.side, vertexColors: m.vertexColors, transparent: m.transparent, depthWrite: m.depthWrite }); FADES.set(m, f); return f; };
export function toonMaterial({ color = 0xffffff, glow = 0, instanced = false, double = false, vcol = false, rim = false, surface = false, leaf = false, water = false, grass = false, ground = false, paint = false, cloth = false, metal = 0, hide = false, carve = false, own = false, flood = false, bend = false, coins = false, gold = false, rock = false, stones = false, bark = 0, dry = 0, grain = 0, wall = 0, cut = null, brick = 0, only = 0, hewn = null, thin = 0, camp = 0 } = {}) {
  // (NOTES 525) what moves about is made as the world is: unless somebody says otherwise, it shows the marks of the tool its corners carry (a corner that carries none has none)
  { const own_ = vcol && !(surface || leaf || water || grass || ground || paint || cloth || metal > 0 || hide || carve || flood || coins || stones || glow > 0.001); if (cut === null) cut = own_ ? 1 : 0; if (hewn === null) hewn = own_ ? 2 : 0; }
  return new THREE.ShaderMaterial({
    defines: Object.assign(vcol && !(water || grass || ground || paint || cloth || metal > 0 || hide || carve || flood) ? { LX_LAY: 1 } : {}, rim ? { LX_RIM: 1 } : {}, surface ? { LX_SURF: 1 } : {}, leaf ? { LX_LEAF: 1 } : {}, water ? { LX_WATER: 1 } : {}, grass ? { LX_GRASS: 1 } : {}, ground ? { LX_GROUND: 1 } : {}, paint ? { LX_PAINT: 1 } : {}, cloth ? { LX_CLOTH: 1 } : {}, metal > 0 ? { LX_METAL: 1 } : {}, hide ? { LX_HIDE: 1 } : {}, carve ? { LX_CARVE: carve === 2 ? 2 : 1 } : {}, leaf && own ? { LX_LEAFM: 1 } : {}, flood ? { LX_FLOOD: 1 } : {}, bend ? { LX_BEND: 1 } : {}, coins ? { LX_COINS: 1 } : {}, gold ? { LX_GOLD: 1 } : {}, rock ? { LX_ROCK: 1 } : {}, stones ? { LX_STONES: 1 } : {}, bark ? { LX_BARK: 1 } : {}, dry ? { LX_DRY: 1 } : {}, grain ? { LX_GRAIN: 1 } : {}, cut ? { LX_CUT: 1 } : {}, brick ? { LX_BRICKS: 1 } : {}, only ? { LX_ONLY: 1 } : {}, wall ? { LX_WALL: wall } : {}, hewn ? { LX_HEWN: hewn } : {}, camp ? { LX_CAMP: 1 } : {}, thin ? { LX_THIN: 1 } : {}),
    side: double ? THREE.DoubleSide : THREE.FrontSide, vertexColors: vcol, transparent: flood, depthWrite: !flood,
    uniforms: {
      sunDir: G.sunDir, litTint: G.litTint, shadowTint: G.shadowTint, fogColor: G.fogColor, fogParams: G.fogParams, uMist: G.mist,
      uColor: { value: hex(color) }, uGlow: { value: glow }, uKnob: { value: new THREE.Vector3(Number(bark) || 1, Number(rock) || 1, metal) }, uGrade: G.grade, uSweep: G.sweep, ...(bend ? { uBend: G.bend } : {}),
      ...LXU, uShMap: G.shMap, uShMat: G.shMat, uShMap2: G.shMap2, uShMat2: G.shMat2, uShRev: G.shRev,
      uSurf: G.surf, uRnd: G.rnd, uBlCap: G.blCap, uBlFlesh: G.blFlesh, uBlGlow: G.blGlow, ...(hide ? { uHurt: { value: new THREE.Vector4(0, 0, 0, 0) }, uLamp: { value: new THREE.Vector4(0, 0, 0, 0) }, uLampC: { value: new THREE.Vector4(1, 0.7, 0.3, 40) } } : {}),
    },
    vertexShader: /* glsl */`
      uniform vec4 uSea;
      varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying float vJ; varying float vGr;
      #ifdef LX_LAY
        uniform float uGlow;
      #endif
      #if defined(LX_CLOTH) || defined(LX_HIDE) || defined(LX_LEAFM) || defined(LX_LEAFM)
        varying vec3 vP;
      #endif
      #ifdef LX_HIDE
        attribute vec3 aRest;
      #endif
      #ifdef LX_CARVE
        attribute vec4 aTex; varying vec4 vT;
      #endif
      #if defined(LX_LEAF) || defined(LX_WATER) || defined(LX_GOLD) || defined(LX_WALL)
        attribute float aKind; varying float vKind;
      #endif
      #if defined(LX_WALL) || (defined(LX_BRICKS) && !defined(LX_PAINT))
        varying vec3 vQP; varying vec3 vQN;
      #endif
      #ifdef LX_GRAIN
        attribute vec3 aGrn; varying vec3 vGrn;
      #endif
      #ifdef LX_CUT
        attribute vec4 aCut; varying vec4 vCut; varying vec3 vCp; varying float vCs;
      #endif
      #ifdef LX_HEWN
        attribute vec4 aMat; varying float vMat; varying vec3 vHp; varying vec3 vHn;
      #endif
      #if defined(LX_LEAF) || defined(LX_GRASS)
        uniform vec4 uSurf;
      #endif
      #ifdef LX_BEND
        uniform vec4 uBend;
      #endif
      void main() {
        vGr = 0.0;
        #ifdef LX_GROUND
          vGr = 1.0;
        #endif
        vec4 p = vec4(position, 1.0); vJ = 0.5;
        #if defined(LX_CLOTH) || defined(LX_LEAFM)
          vP = position;
        #endif
        #ifdef LX_HIDE
          vP = aRest;
        #endif
        #ifdef LX_CARVE
          vT = vec4(aTex.xy * 0.03125, aTex.z, aTex.w * 0.01);
        #endif
        vec3 n = normal;
        #ifdef USE_INSTANCING
          #ifdef LX_SURF
          { // a small piece (a plank, a stone, a crate) is a touch its own shade; big pieces that make up one wall are left alike
            vec3 ip = vec3(instanceMatrix[3]); float sz = max(length(vec3(instanceMatrix[0])), max(length(vec3(instanceMatrix[1])), length(vec3(instanceMatrix[2]))));
            vJ = mix(0.5, fract(sin(dot(ip, vec3(12.9898, 78.233, 37.719))) * 43758.5453), 1.0 - smoothstep(90.0, 150.0, sz));
            // (NOTES 364) the ground itself: the great slab under a place, and the thin flat patches laid on it
            vec3 is = vec3(length(vec3(instanceMatrix[0])), length(vec3(instanceMatrix[1])), length(vec3(instanceMatrix[2])));
            float wide = min(is.x, is.z); if (wide > 2500.0 || (is.y < 2.5 && wide > 250.0)) vGr = 1.0;
          }
          #endif
          p = instanceMatrix * p;
          // a stretched instance (a squashed ball, an oval column) keeps true normals: rotate, then divide by scale squared
          mat3 im = mat3(instanceMatrix);
          n = im * (n / vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
        #endif
        vec4 w = modelMatrix * p;
        #if defined(LX_LEAF) || defined(LX_WATER) || defined(LX_GOLD) || defined(LX_WALL)
          vKind = aKind;
        #endif
        #if defined(LX_WALL) || (defined(LX_BRICKS) && !defined(LX_PAINT))
          vQP = position; vQN = normal;
        #endif
        #ifdef LX_GRAIN
          vGrn = aGrn;
        #endif
        #ifdef LX_CUT
          vCut = aCut * 0.25; vCp = position; vCs = 0.0;
          #ifdef USE_INSTANCING
            vCs = fract(dot(instanceMatrix[3].xyz, vec3(0.0137, 0.0271, 0.0193)));
          #endif
        #endif
        #ifdef LX_HEWN   // 1: it stays where it is, and its grain goes on from piece to piece; 2: it moves, and takes its grain with it
          vMat = aMat.x; vHp = w.xyz; vHn = vec3(0.0);
          #if LX_HEWN > 1
            vHp = position * length(modelMatrix[0].xyz); vHn = normal;
          #endif
        #endif
        #ifdef LX_LEAF   // crowns breathe in the wind, a hand's width, each its own time
          if (aKind > 0.5 && aKind < 1.5) { float ph = dot(w.xyz, vec3(0.011, 0.007, 0.013)); w.xyz += vec3(sin(uSurf.w * 1.1 + ph), sin(uSurf.w * 1.7 + ph * 1.6) * 0.5, cos(uSurf.w * 0.9 + ph * 1.3)) * min(6.0, max(0.0, w.y) * 0.012); }
        #endif
        #ifdef LX_GRASS   // a tuft bends at its tip; far off it sinks into the ground
          { vec3 o = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz; float d = distance(o.xz, cameraPosition.xz), k = 1.0 - smoothstep(3300.0, 4300.0, d); w.xyz = mix(o, w.xyz, k); w.y -= (1.0 - k) * 3.0;
            float tip = color.r, ph = dot(o.xz, vec2(0.0061, 0.0083)), g = sin(uSurf.w * 1.5 + ph) * 0.6 + sin(uSurf.w * 3.7 + ph * 5.1) * 0.25 + 0.3;
            w.xz += vec2(0.8, 0.45) * g * tip * tip * 7.0 * k; vJ = tip; }
        #endif
        #ifdef LX_BEND
          { float bd = max(0.0, abs(w.z - cameraPosition.z) - uBend.y); w.y -= uBend.x * bd * bd; }
        #endif
        if (uSea.x > 0.0) w.y = min(w.y, uSea.y);   // (NOTES 596) seen from under water nothing sticks out of the top of the sea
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
        #ifdef LX_GRASS
          vN = normalize(vec3(0.0, 1.0, 0.0) + vN * 0.25);
          vCol = color.b > 0.5 ? mix(vCol, vCol * 1.32 + vec3(0.05, 0.05, 0.0), color.r) : vec3(0.95, 0.9, 0.72) * (0.8 + 0.2 * fract(vCol.r * 91.7)) * mix(vec3(1.0), vec3(1.0, 0.72, 0.3), step(0.5, fract(vCol.g * 57.3)));
        #elif defined(USE_COLOR)
          vCol *= color;
        #endif
        vec4 vv = viewMatrix * w; gl_Position = projectionMatrix * vv;
        #ifdef LX_LAY   // (NOTES 533) two faces of one piece in one plane took turns to be on top as you moved. Every four corners lie a hair nearer or farther than the next four, in depth only: which is on top is settled, and stays so. What is alight lies on top of what is not
          if (vv.z < -8.0) { bool rv = projectionMatrix[2][2] > 0.0; float q = rv ? (float((gl_VertexID >> 2) & 31) * 0.006 + step(0.001, uGlow) * 0.2) * (1.0 - vv.z / 1200.0) : (float((gl_VertexID >> 2) & 7) * 0.04 + step(0.001, uGlow) * 0.3) * (1.0 + vv.z * vv.z * 4e-7), z = vv.z + q; gl_Position.z = (projectionMatrix[2][2] * z + projectionMatrix[3][2]) * (vv.z / z); }
        #endif
      }`,
    fragmentShader: /* glsl */`
      #ifdef LX_FADE
        uniform float uFade;
      #endif
      #ifdef LX_RIM
        #define FIG 1.0
      #else
        #define FIG 0.0
      #endif
      uniform vec3 sunDir; uniform vec4 litTint; uniform vec4 shadowTint; uniform vec3 uColor; uniform float uGlow; uniform vec3 uKnob; uniform vec4 uMist; uniform vec4 uSweep;
      varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying float vGr;
      #if defined(LX_LEAF) || defined(LX_WATER) || defined(LX_GOLD) || defined(LX_WALL)
        varying float vKind;
      #endif
      ${SHOULDER}
      ${FOG}
      ${LX_GLSL}
      uniform sampler2D uShMap; uniform mat4 uShMat; uniform sampler2D uShMap2; uniform mat4 uShMat2; uniform float uShRev;
      // how much of the sun reaches this point by one shadow map (1 lit, 0 shaded), and how near the map's edge it is (0.5 at the edge)
      float shLook(sampler2D m, mat4 M, vec3 wp, float bias, out float edge) {
        vec4 sc = M * vec4(wp, 1.0); vec3 sp = sc.xyz / sc.w; sp.xy = sp.xy * 0.5 + 0.5; if (uShRev < 0.5) sp.z = sp.z * 0.5 + 0.5;
        edge = max(abs(sp.x - 0.5), abs(sp.y - 0.5));
        if (edge >= 0.5 || sp.z >= 1.0 || sp.z <= 0.0) { edge = 0.5; return 1.0; }
        float lit = 0.0, e = 1.6 / 2048.0;
        for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i - (i / 2) * 2) - 0.5, float(i / 2) - 0.5) * e; float d = texture2D(m, sp.xy + o).r; lit += (uShRev > 0.5 ? sp.z + bias > d : d + bias > sp.z) ? 0.25 : 0.0; }
        return smoothstep(0.2, 0.8, lit);
      }
      uniform vec4 uSurf; uniform vec3 uBlCap; uniform vec3 uBlFlesh; uniform vec3 uBlGlow; varying float vJ;
      #ifdef LX_LEAFM
        varying vec3 vP;
      #endif
      #ifdef LX_CARVE
        varying vec4 vT;
        #define HIDE_N 0.0   // a carved hide has its own grain, and flat planes: no mottling, no pits, no dark veins
      #else
        #define HIDE_N 1.0
      #endif
      #if defined(LX_CLOTH) || defined(LX_HIDE) || defined(LX_CARVE)
      uniform highp sampler3D uRnd;
      #if defined(LX_CLOTH) || defined(LX_HIDE)
        varying vec3 vP;
      #endif
      #ifdef LX_HIDE
        uniform vec3 uHide; uniform vec3 uVein; uniform vec4 uHurt; uniform vec4 uLamp; uniform vec4 uLampC;   // uHurt: a colour laid over all of it, or (its w below 0) along its edge. uLamp: a light inside it, where (as it was sculpted) and how strong; uLampC its colour and reach
      #endif
      float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }
      #endif
      #ifdef LX_SURF
      float sh31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      // (NOTES 364) the noise is looked up, not worked out: one small block of random numbers. Smooth noise is one filtered look (it was eight sums), the nearest scattered point eight plain looks (it was a hundred)
      uniform highp sampler3D uRnd;
      float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }
      // the nearest scattered point: its distance and its own random number
      vec2 scell(vec3 x) { vec3 p = floor(x), f = x - p; ivec3 c = ivec3(p) - ivec3(lessThan(f, vec3(0.5))); vec3 g = x - vec3(c); float d1 = 9.0, id = 0.0;
        for (int k = 0; k < 8; k++) { ivec3 o = ivec3(k & 1, (k >> 1) & 1, k >> 2); vec4 h = texelFetch(uRnd, (c + o) & 63, 0); vec3 r = vec3(o) + h.gba * 0.7 + 0.15 - g; float d = dot(r, r); if (d < d1) { d1 = d; id = fract(h.r + h.g * 7.13); } }
        return vec2(sqrt(d1), id); }
      // the nearest scattered point: the way to it, and its number
      vec4 scellv(vec3 x) { vec3 p = floor(x), f = x - p; ivec3 c = ivec3(p) - ivec3(lessThan(f, vec3(0.5))); vec3 g = x - vec3(c), b = vec3(0.0); float d1 = 9.0, id = 0.0;
        for (int k = 0; k < 8; k++) { ivec3 o = ivec3(k & 1, (k >> 1) & 1, k >> 2); vec4 h = texelFetch(uRnd, (c + o) & 63, 0); vec3 r = vec3(o) + h.gba * 0.7 + 0.15 - g; float d = dot(r, r); if (d < d1) { d1 = d; b = r; id = fract(h.r + h.g * 7.13); } }
        return vec4(b, id); }
      float blightAt(vec3 p) { return svn(p * 0.0021 + 7.0) * 0.62 + svn(p * 0.0063 + 1.7) * 0.38; }
      // the same on the flat
      vec2 scell2(vec2 x) { vec2 p = floor(x), f = x - p; ivec2 c = ivec2(p) - ivec2(lessThan(f, vec2(0.5))); vec2 g = x - vec2(c); float d1 = 9.0, id = 0.0;
        for (int k = 0; k < 4; k++) { ivec2 o = ivec2(k & 1, k >> 1); vec4 h = texelFetch(uRnd, ivec3((c + o) & 63, 9), 0); vec2 r = vec2(o) + h.gb * 0.7 + 0.15 - g; float d = dot(r, r) + h.a * 0.06; if (d < d1) { d1 = d; id = fract(h.r + h.g * 7.13); } }
        return vec2(sqrt(d1), id); }
      #endif
      ${GRADE_GLSL}
      #if (defined(LX_WALL) || defined(LX_ROCK) || defined(LX_BARK) || defined(LX_CUT) || defined(LX_BRICKS) || defined(LX_HEWN)) && !defined(LX_SURF) && !defined(LX_CLOTH) && !defined(LX_HIDE) && !defined(LX_CARVE)
      uniform highp sampler3D uRnd;
      float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }
      #endif
      #ifdef LX_WALL   // (NOTES 522) squared stone laid in courses of uneven height. q: along the wall and up it (round a tower: nb stones to a turn, so that the last meets the first); one: this is a stone by itself
      varying vec3 vQP; varying vec3 vQN; vec3 wallB = vec3(0.0);
      float wh(float a, float b) { return fract(sin(a * 127.1 + b * 311.7) * 43758.5453); }
      vec3 wallFace(vec3 col, vec2 q, vec3 n, vec3 t, float dist, float w, float nb, float one) {
        vec3 fw = fwidth(vQP); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(8.0, 26.0, px); if (vis <= 0.0) return col;
        float near = 1.0 - smoothstep(500.0, 1700.0, dist), id, e = 99.0, dn = 99.0; vec2 c = q;
        if (one > 0.5) id = wh(floor(vQP.x * 0.013 + vQP.z * 0.017 + 0.5), floor(vQP.y * 0.021)); else {
          float y = q.y / 94.0, i = floor(y), f = y - i, h = 0.42 + 0.16 * wh(i, 3.0), sb = step(h, f), bi = i * 2.0 + sb, th = (sb > 0.5 ? 1.0 - h : h) * 94.0, fi = sb > 0.5 ? (f - h) / (1.0 - h) : f / h;
          float x = q.x / w + 0.5 * mod(bi, 2.0) + 0.14 * wh(bi, 9.0), k = floor(x), j0 = 0.30 * (wh(mod(k, nb), bi) - 0.5), j1 = 0.30 * (wh(mod(k + 1.0, nb), bi) - 0.5); if (x - k < j0) { k -= 1.0; j1 = j0 + 0.0; j0 = 0.30 * (wh(mod(k, nb), bi) - 0.5); j1 = 0.30 * (wh(mod(k + 1.0, nb), bi) - 0.5); } else if (x - k - 1.0 > j1) { k += 1.0; j0 = j1; j1 = 0.30 * (wh(mod(k + 1.0, nb), bi) - 0.5); }
          float a = (x - k - j0) * w, b = (k + 1.0 + j1 - x) * w, up = fi * th; dn = (1.0 - fi) * th; e = min(min(a, b), min(up, dn)); id = wh(mod(k, nb) + 0.37, bi * 1.3 + 0.7); c = vec2(k, bi);
          float cn = max(0.0, 9.0 - min(a, b)) + max(0.0, 9.0 - min(up, dn)); if (wh(id * 31.0, step(a, b) + 2.0 * step(up, dn)) > 0.62) e -= max(0.0, cn - 9.0) * 0.9; }   // a corner knocked off here and there
        vec3 r = vec3(fract(id * 17.3), fract(id * 41.7), fract(id * 73.9)) - 0.5; r -= n * dot(r, n); wallB = r * 0.42 * vis; float lam = dot(normalize(n + r * 0.9), sunDir) - dot(n, sunDir);
        col *= 1.0 + (lam * 0.60 + (fract(id * 5.1) - 0.5) * 0.17) * vis; if (fract(id * 9.7) > 0.86) col = mix(col, col * vec3(0.88, 0.90, 0.94), vis);
        float nz = svn(vQP * 0.075); e += (nz - 0.5) * 3.2 * near; float aa = px * 0.8 + 0.3;
        col = mix(col, col * 1.20 + 0.012, (1.0 - smoothstep(4.6, 5.6 + aa, e)) * vis * (dn < 9.0 ? 0.9 : 0.42));   // its edge catches the light, the upper one most
        col *= 1.0 - 0.46 * vis * (1.0 - smoothstep(1.7, 2.3 + aa, e));   // the joint
        if (near > 0.0) { float p1 = svn(vQP * 0.21 + id * 9.0), p2 = svn(vec3(vQP.x * 0.05, vQP.y * 0.017, vQP.z * 0.05) + id * 5.0), cr = abs(fract(dot(q, vec2(cos(id * 9.0), sin(id * 9.0))) * 0.0072 + id * 3.0 + (svn(vec3(q * 0.045, id * 7.0)) - 0.5) * 0.35) - 0.5) / 0.0072; col *= 1.0 + (smoothstep(0.69, 0.74, p1) * -0.09 + smoothstep(0.60, 0.68, p2) * -0.06 + smoothstep(0.34, 0.28, p2) * 0.05 - 0.30 * step(0.84, fract(id * 23.9)) * (1.0 - smoothstep(0.9, 1.7 + px, cr))) * near * vis; }   // pits, the marks of weather, a crack through one in six
        return col; }
      #endif
      #if defined(LX_ROCK) || defined(LX_PAINT) || defined(LX_BARK) || defined(LX_CUT) || defined(LX_HEWN)   // (NOTES 521) rock: broken along its joints into blocks, each a plane and a shade of its own; dark where two part, light along the edge that looks up, and close to chips struck off it
      // the nearest scattered point: how far off it is, its number, how much farther the next one is
      vec3 rcell(vec3 x) { vec3 p = floor(x), f = x - p; ivec3 c = ivec3(p) - ivec3(lessThan(f, vec3(0.5))); vec3 g = x - vec3(c); float d1 = 9.0, d2 = 9.0, id = 0.0;
        for (int k = 0; k < 8; k++) { ivec3 o = ivec3(k & 1, (k >> 1) & 1, k >> 2); vec4 h = texelFetch(uRnd, (c + o) & 63, 0); vec3 r = vec3(o) + h.gba * 0.7 + 0.15 - g; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; id = fract(h.r + h.g * 7.13); } else if (d < d2) d2 = d; }
        return vec3(sqrt(d1), id, sqrt(d2) - sqrt(d1)); }
      vec4 tuft3(vec3 x) { vec3 p = floor(x), f = x - p; ivec3 c = ivec3(p) - ivec3(lessThan(f, vec3(0.5))); vec3 g = x - vec3(c), b = vec3(0.0); float d1 = 9.0, id = 0.0;   // where one is in the nearest cushion, from its middle, and its number
        for (int k = 0; k < 8; k++) { ivec3 o = ivec3(k & 1, (k >> 1) & 1, k >> 2); vec4 h = texelFetch(uRnd, (c + o) & 63, 0); vec3 r = vec3(o) + h.gba * 0.7 + 0.15 - g; float d = dot(r, r); if (d < d1) { d1 = d; b = -r; id = fract(h.r + h.g * 7.13); } }
        return vec4(b, id); }
      #ifdef LX_GRAIN   // (NOTES 523) the plates of a limb, laid round it and along it: n go round and close
        varying vec3 vGrn;
        vec3 gcell(vec2 x, float n) { vec2 p = floor(x), f = x - p, c = p - vec2(lessThan(f, vec2(0.5))), g = x - c; float d1 = 9.0, d2 = 9.0, id = 0.0; int N = int(n + 0.5); ivec2 ci = ivec2(floor(c + 0.5));
          for (int k = 0; k < 4; k++) { vec2 o = vec2(float(k & 1), float(k >> 1)); int wx = ((ci.x + (k & 1)) % N + N) % N; vec4 h = texelFetch(uRnd, ivec3(wx & 63, (ci.y + (k >> 1)) & 63, 21), 0); vec2 r = o + h.gb * 0.7 + 0.15 - g; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; id = fract(h.r + h.g * 7.13); } else if (d < d2) d2 = d; }
          return vec3(sqrt(d1), id, sqrt(d2) - sqrt(d1)); }
      #endif
      vec3 rockB = vec3(0.0); vec2 rockK = vec2(0.0);   // (rockK: the number of the block of rock one is on, and how plainly the blocks are seen from here)
      #ifdef LX_BARK
      float bh(float a, float b) { return fract(sin(a * 127.1 + b * 311.7) * 43758.5453); }
      // (NOTES 533) bark: long ridges that run the way the limb grows, each a shade of its own, with furrows between them that come and go, finer lines in them, and here and there a knot they flow round. (It was plates with
      // dark lines round them, and looked like cobbles.) p: where on it, across and along, one a ridge wide; n: how many ridges go round, 0 if it has no end; aa: how much of a ridge a dot covers. Gives how light, how far in a furrow, which way it leans
      vec3 ridges(vec2 p, float n, float aa) {
        float a = p.x + (svn(vec3(p.y * 0.10, p.x * 0.23, 3.0)) - 0.5) * 1.1, kd = 9.0;
        { float w = n > 0.5 ? n / max(1.0, floor(n / 4.0)) : 4.0, cx = floor(p.x / w), cy = floor(p.y / 15.0 + bh(cx, 2.0)), h = bh(cx * 1.3 + 4.0, cy); if (h > 0.55) { vec2 e = vec2(p.x - (cx + 0.30 + 0.4 * fract(h * 57.3)) * w, p.y - (cy + 0.5 - bh(cx, 2.0) + (fract(h * 91.7) - 0.5) * 0.4) * 15.0); kd = length(e / vec2(0.50, 1.05)); a += exp(-kd * kd * 0.42) * 0.95 * sign(e.x); } }
        float id = floor(a), fr = a - id, i0 = n > 0.5 ? mod(id, n) : id, i1 = n > 0.5 ? mod(id - 1.0, n) : id - 1.0;
        float wr = 0.17 * smoothstep(0.36, 0.70, svn(vec3(p.y * 0.33 + i0 * 5.3, i0 * 3.7, 11.0))), wl = 0.17 * smoothstep(0.36, 0.70, svn(vec3(p.y * 0.33 + i1 * 5.3, i1 * 3.7, 11.0)));
        float fur = max(smoothstep(wr + aa, wr - aa * 0.4, 1.0 - fr) * smoothstep(0.0, 0.05, wr), smoothstep(wl + aa, wl - aa * 0.4, fr) * smoothstep(0.0, 0.05, wl)), lean = smoothstep(0.68, 0.80, fr) - smoothstep(0.32, 0.20, fr);
        float x = a * 3.0 + (svn(vec3(p.y * 0.22, a * 0.7, 23.0)) - 0.5) * 1.5, f = floor(x), cw = 0.15 * smoothstep(0.50, 0.76, svn(vec3(p.y * 0.55 + f * 1.9, (n > 0.5 ? mod(f, n * 3.0) : f) * 3.7, 31.0))), a3 = aa * 3.0, ln = smoothstep(cw + a3, cw - a3 * 0.4, abs(x - f - 0.5)) * smoothstep(0.0, 0.05, cw) * (1.0 - smoothstep(0.25, 0.7, a3));
        float sh = 1.0 + (bh(i0, 7.0) - 0.5) * 0.15 + (svn(vec3(p.y * 0.14 + i0 * 9.1, i0 * 2.3, 47.0)) - 0.5) * 0.16; sh *= 1.0 - 0.20 * ln;
        if (kd < 1.5) { sh *= 1.0 - 0.42 * smoothstep(0.62, 0.46, kd) - 0.20 * smoothstep(0.16, 0.05, abs(kd - 0.82)); fur *= smoothstep(0.5, 0.9, kd); lean *= smoothstep(0.4, 0.9, kd); }
        return vec3(sh, fur, lean); }
      #endif
      // moss and short turf: cushions, each lit on top and dark at its foot
      vec3 mossFace(vec3 col, vec3 p, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), nr = (1.0 - smoothstep(1300.0, 3000.0, dist)) * (1.0 - smoothstep(7.0, 26.0, px)); if (nr <= 0.0) return col;
        vec4 k = tuft3(p * vec3(0.066, 0.058, 0.066) + (vec3(svn(p * 0.12), svn(p * 0.12 + 5.0), svn(p * 0.12 + 9.0)) - 0.5) * 0.85); float cu = clamp(dot(k.xyz, normalize(sunDir * 0.6 + vec3(0.0, 1.0, 0.0))), -0.6, 0.6);
        col *= 1.0 + ((fract(k.w * 7.7) - 0.5) * 0.15 + cu * 0.62) * nr; rockB += k.xyz * 0.36 * nr; return mix(col, col * vec3(1.14, 1.05, 0.66), step(0.80, fract(k.w * 31.7)) * 0.5 * nr); }
      vec3 rockFace(vec3 col, vec3 p, vec3 n, float dist, float on) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = (1.0 - smoothstep(14.0, 42.0, px)) * on * 0.8; if (vis <= 0.0) return col;
        // beds of uneven height, lying a little aslant; in each its own blocks
        float yb = p.y * 0.0072 + (svn(vec3(p.x, 0.0, p.z) * 0.0029) - 0.5) * 1.3 + p.x * 0.0010 - p.z * 0.0007, i = floor(yb), f = yb - i, h = 0.20 + 0.60 * fract(sin(i * 12.9898) * 43758.5453), one = step(0.66, fract(sin(i * 78.233) * 12345.678)), sb = step(h, f) * (1.0 - one), fi = one > 0.5 ? f : sb > 0.5 ? (f - h) / (1.0 - h) : f / h, th = (one > 0.5 ? 1.0 : sb > 0.5 ? 1.0 - h : h) * 139.0, bi = i * 2.0 + sb;
        vec3 c = rcell(vec3(p.x * 0.0047 + bi * 3.7, bi * 0.61, p.z * 0.0047)), r = vec3(fract(c.y * 17.3), fract(c.y * 41.7), fract(c.y * 73.9)) - 0.5; r -= n * dot(r, n); float du = fi * th, dn = (1.0 - fi) * th, a = 0.22 + px * 0.95, k1 = fract(c.y * 5.1), k2 = fract(c.y * 9.7), ln = svn(p * 0.0105), farK = 1.0 - 0.55 * smoothstep(1500.0, 5200.0, dist);
        rockK = vec2(fract(c.y * 63.71), vis / (0.8 * on)); rockB = r * 0.55 * vis; float lam = dot(normalize(n + r * 1.5), sunDir) - dot(n, sunDir);   // each block a plane of its own: what turns to the sun is lighter
        col *= 1.0 + (lam * 0.66 + (k1 - 0.5) * 0.12 + (fi - 0.55) * 0.13) * vis;
        float nr = (1.0 - smoothstep(600.0, 1500.0, dist)) * vis; if (nr > 0.0) { vec3 k = rcell(p * vec3(0.017, 0.023, 0.017)), t = vec3(fract(k.y * 13.7), fract(k.y * 37.9), fract(k.y * 91.3)) - 0.5; float chip = step(0.42, fract(k.y * 7.7)); t -= n * dot(t, n); col *= 1.0 + dot(t, sunDir) * 0.24 * nr * chip; rockB += t * 0.12 * nr * chip; }
        col = mix(col, col * 1.34 + 0.015, (1.0 - smoothstep(3.0 + 4.0 * ln, 3.1 + 4.0 * ln + a * 2.0, dn)) * 0.8 * vis * farK);          // the lip of a bed catches the light
        float sw = 13.0 * k2 * smoothstep(0.30, 0.62, ln) + 1.5; col *= 1.0 - 0.42 * vis * farK * (1.0 - smoothstep(sw, sw + a * 2.0, du));          // and what lies on it throws a shadow over it
        col *= 1.0 - 0.36 * vis * farK * step(0.42, fract(c.y * 23.3)) * (1.0 - smoothstep(2.4, 2.5 + a * 1.8, c.z / 0.0094));   // joints, not every one of them open
        return col; }
      #endif
      #ifdef LX_BRICKS   // (NOTES 524) brick, for people to whom one is a wall of its own: courses 78 high, each brick its own shade and a little its own way, a corner gone here and there. q: along the wall and up it, p: where in the piece
      #if !defined(LX_PAINT) && !defined(LX_WALL)
        varying vec3 vQP; varying vec3 vQN;
      #endif
      vec3 brickB = vec3(0.0); float bkh(float a, float b) { return fract(sin(a * 127.1 + b * 311.7) * 43758.5453); }
      vec3 brickFace(vec3 col, vec2 q, vec3 n, vec3 p, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(11.0, 34.0, px); if (vis <= 0.0) return col;
        float j = floor(q.y / 78.0), fy = q.y - j * 78.0, x = q.x + 117.0 * mod(j, 2.0) + 16.0 * (bkh(j, 5.0) - 0.5), i = floor(x / 234.0), fx = x - i * 234.0, id = bkh(i, j), side = min(fx, 234.0 - fx), dn = 78.0 - fy, ud = min(fy, dn), e = min(side, ud) + (svn(p * 0.05) - 0.5) * 4.5, aa = 0.3 + px * 0.9;
        if (fract(id * 31.7) > 0.62) e -= max(0.0, max(0.0, 11.0 - side) + max(0.0, 11.0 - ud) - 11.0) * 0.9;
        vec3 r = vec3(fract(id * 17.3), fract(id * 41.7), fract(id * 73.9)) - 0.5; r -= n * dot(r, n); brickB = r * 0.32 * vis; float lam = dot(normalize(n + r * 0.8), sunDir) - dot(n, sunDir);
        vec3 c = col * (1.0 + (lam * 0.55 + (fract(id * 5.1) - 0.5) * 0.24) * vis); float red = smoothstep(1.2, 1.35, col.r / max(col.g, 0.01)), fr = red * vis * (1.0 - 0.55 * smoothstep(3.0, 12.0, px)); if (fract(id * 9.7) > 0.88) c = mix(c, c * vec3(0.76, 0.72, 0.76), fr); if (fract(id * 23.3) > 0.90) c = mix(c, c * vec3(1.14, 1.06, 0.95), fr);
        c = mix(c, c * 1.20 + 0.012, (1.0 - smoothstep(8.4, 8.7 + aa, e)) * vis * (dn < 15.0 ? 0.85 : 0.32));
        c = mix(c, mix(vec3(dot(c, vec3(0.36, 0.46, 0.18))), c, 0.5) * 0.58, (1.0 - smoothstep(4.1, 4.4 + aa, e)) * vis);
        float near = 1.0 - smoothstep(600.0, 1900.0, dist); if (near > 0.0) { float p1 = svn(p * 0.15 + id * 9.0), p2 = svn(p * 0.05 + id * 5.0); c *= 1.0 - (0.12 * smoothstep(0.66, 0.71, p1) + 0.07 * smoothstep(0.58, 0.66, p2)) * near; }
        return c; }
      #endif
      #if defined(LX_COINS) || defined(LX_HEWN)   // (NOTES 507) a hill of coins: three layers of them lying over one another. xy: from the middle of the uppermost one here, in its own radius; z its number, below 0 where there is none; w how near the next edge is
      vec4 coinLay(vec2 x, int l, out vec2 tl) { vec2 p = floor(x), f = x - p; ivec2 c = ivec2(p) - ivec2(lessThan(f, vec2(0.5))); vec2 g = x - vec2(c); vec4 b = vec4(9.0, 9.0, -1.0, 9.0); tl = vec2(0.0);
        for (int k = 0; k < 4; k++) { ivec2 o = ivec2(k & 1, k >> 1); vec4 h = texelFetch(uRnd, ivec3((c + o) & 63, 21 + l), 0); vec2 r = g - vec2(o) - 0.5 - (h.gb - 0.5) * 0.52, t = (vec2(fract(h.r * 57.3), fract(h.a * 41.9)) - 0.5) * 2.0; t *= abs(t); r += t * dot(r, t) * 0.55; float d = length(r) / (0.52 + 0.14 * h.a); b.w = min(b.w, d); if (d < 1.0 && h.r > b.z) { b.xyz = vec3(r / (0.52 + 0.14 * h.a), h.r); tl = t; } }
        return b; }
      #endif
      #ifdef LX_HEWN   // (NOTES 525) stone, by what each corner says it is (world.js HEWN): 1 rock as it broke (rockFace), 2 dressed with a chisel, 3 limewashed, 4 old bone
      varying float vMat; varying vec3 vHp; varying vec3 vHn;
      float hh(float a, float b) { return fract(sin(a * 127.1 + b * 311.7) * 43758.5453); }
      vec3 rnd3(float a) { return vec3(fract(a * 17.3), fract(a * 41.7), fract(a * 73.9)) - 0.5; }
      vec3 warp3(vec3 p, float f, float k) { return p + (vec3(svn(p * f), svn(p * f + 7.0), svn(p * f + 13.0)) - 0.5) * k; }
      // (NOTES 527) the nearest scattered point on the flat: the way to it, its number, how much farther the next one is
      vec4 cell2v(vec2 x, int l) { vec2 p = floor(x), f = x - p; ivec2 c = ivec2(p) - ivec2(lessThan(f, vec2(0.5))); vec2 g = x - vec2(c); float d1 = 9.0, d2 = 9.0; vec3 b = vec3(0.0);
        for (int k = 0; k < 4; k++) { ivec2 o = ivec2(k & 1, k >> 1); vec4 h = texelFetch(uRnd, ivec3((c + o) & 63, l), 0); vec2 r = vec2(o) + h.gb * 0.7 + 0.15 - g; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; b = vec3(r, h.r); } else if (d < d2) d2 = d; }
        return vec4(b, sqrt(d2) - sqrt(d1)); }
      // rock as it broke, whichever way it looks (rockFace has beds that lie level: over one's head they run in rings): blocks, dark where two part and light along the lip, chips, a stain here and there
      vec3 caveFace(vec3 col, vec3 p, vec3 n, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(13.0, 40.0, px); if (vis <= 0.0) return col;
        float near = (1.0 - smoothstep(700.0, 1900.0, dist)) * vis; vec3 q = warp3(p, 0.0105, 64.0), c = rcell(q * vec3(0.0052, 0.0038, 0.0052)), r = rnd3(c.y); r -= n * dot(r, n);
        rockB += r * 0.50 * vis; float lam = dot(normalize(n + r * 1.2), sunDir) - dot(n, sunDir); col *= 1.0 + (lam * 0.42 + (fract(c.y * 5.1) - 0.5) * 0.15) * vis;
        float w1 = svn(vec3(p.x * 0.012, p.y * 0.0046, p.z * 0.012) + 3.0); col *= 1.0 + (smoothstep(0.60, 0.62, w1) * -0.07 + smoothstep(0.39, 0.37, w1) * 0.05) * vis;
        float cd = c.z * 104.0; if (cd < 9.0 + px) { float on = smoothstep(0.50, 0.60, svn(p * 0.0042 + 31.0)) * vis, w = 0.6 + 3.6 * svn(p * 0.026 + 3.0); col = mix(col, col * 1.20 + 0.01, (1.0 - smoothstep(w + 3.0, w + 3.8 + px, cd)) * on * 0.75); col *= 1.0 - 0.46 * (1.0 - smoothstep(w, w + 0.6 + px * 0.8, cd)) * on; }
        if (near > 0.0) { vec3 k = rcell(p * 0.0215), t = rnd3(k.y); t -= n * dot(t, n); float chip = step(0.36, fract(k.y * 7.7)); rockB += t * 0.24 * near * chip; col *= 1.0 + (dot(t, sunDir) * 0.22 + (fract(k.y * 3.3) - 0.5) * 0.09) * near * chip; col *= 1.0 - 0.09 * smoothstep(0.735, 0.765, svn(p * 0.17)) * near * (1.0 - smoothstep(1.5, 4.5, px)); }
        return col; }
      // p: where in the stone; uv: where on its face, along and up; ed: how far its nearest edge is (99: nobody knows); sd: its own number
      vec3 dressFace(vec3 col, vec3 p, vec3 n, vec2 uv, float ed, float sd, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(9.0, 28.0, px); if (vis <= 0.0) return col;
        bool one = ed < 98.0; float near = (1.0 - smoothstep(700.0, 1900.0, dist)) * vis, flatK = one ? 0.45 : 1.0;
        // struck off in planes, each its own shade
        vec4 c = cell2v(uv * 0.0086 + sd * 11.0, 37); vec3 r = rnd3(c.z); r -= n * dot(r, n);
        rockB += r * 0.30 * flatK * vis; float lam = dot(normalize(n + r * flatK), sunDir) - dot(n, sunDir); col *= 1.0 + (lam * 0.34 + (fract(c.z * 5.1) - 0.5) * 0.09 * flatK) * vis;
        // weather: patches a step darker or lighter, that end where they end
        float w1 = svn(vec3(p.x * 0.021, p.y * 0.0085, p.z * 0.021) + sd * 5.0), w2 = svn(p * 0.052 + sd * 9.0); col *= 1.0 + (smoothstep(0.60, 0.62, w1) * -0.038 + smoothstep(0.39, 0.37, w1) * 0.032 + smoothstep(0.66, 0.68, w2) * 0.03) * vis;
        // a crack through one in four: it goes straight, and turns, and forks
        if (near > 0.0 && hh(sd, 3.0) > (one ? 0.74 : 0.0)) { float on = smoothstep(0.54, 0.60, svn(p * 0.0062 + 31.0 + sd * 3.0)) * near; if (on > 0.0) { vec4 k = cell2v(uv * 0.0056 + sd * 7.0, 39); float cd = k.w * 96.0, w = 0.5 + 1.9 * svn(p * 0.045 + 3.0); col = mix(col, col * 1.16 + 0.01, (1.0 - smoothstep(w + 1.8, w + 2.3 + px, cd)) * on * 0.8); col *= 1.0 - 0.50 * (1.0 - smoothstep(w, w + 0.4 + px * 0.8, cd)) * on; } }
        // the marks of the chisel, in rows; none along its edge, and none where it has weathered
        float fine = (1.0 - smoothstep(1.7, 4.4, px)) * smoothstep(7.0, 9.0, ed); if (fine > 0.0) { float an = (hh(sd, 7.0) > 0.5 ? 1.0 : -1.0) * (0.75 + 0.35 * hh(sd, 9.0)); vec2 d = vec2(cos(an), sin(an)), e = vec2(-d.y, d.x), st = vec2(dot(uv, d), dot(uv, e)); st.y += (svn(vec3(st.x * 0.016, st.y * 0.016, sd * 23.0)) - 0.5) * 9.0; float R = 17.0, L = 54.0, row = floor(st.y / R), sg = st.x / L + hh(row, sd * 31.0) * 7.0, ks = floor(sg), fs = sg - ks, h = hh(row * 0.37 + sd * 13.0, ks), h2 = fract(h * 57.3);
          float pat = smoothstep(0.42, 0.47, svn(p * 0.0125 + 5.0 + sd * 7.0)), sh = 1.0 - pow(abs(fs * 2.0 - 1.0), 1.7), wd = 1.9 * sh, off = st.y - (row + 0.5) * R + (h2 - 0.5) * 6.0, on = step(0.38, h) * pat * fine * smoothstep(0.0, 0.2, sh);
          col *= 1.0 + 0.10 * (1.0 - smoothstep(wd * 0.8, wd * 0.8 + 0.5 + px, abs(off - wd * 1.5))) * on; col *= 1.0 - 0.20 * (1.0 - smoothstep(wd, wd + 0.35 + px * 0.8, abs(off))) * on; }
        // pits
        if (near > 0.0) { float p1 = svn(p * 0.21 + sd * 9.0); col *= 1.0 - 0.09 * smoothstep(0.735, 0.765, p1) * near * (1.0 - smoothstep(1.5, 4.0, px)); }
        return col; }
      // limewash on lath: laid on in strokes, a hair crack here and there, and where it has come away the laths behind it
      vec3 limeFace(vec3 col, vec3 p, vec3 n, vec2 uv, float ed, float sd, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(7.0, 22.0, px); if (vis <= 0.0) return col;
        float near = (1.0 - smoothstep(700.0, 1900.0, dist)) * vis, a = svn(vec3(uv * vec2(0.021, 0.034), sd * 9.0 + 2.0)), b = svn(vec3(uv * vec2(0.055, 0.080), sd * 7.0 + 9.0)); vec3 c0 = col;
        col *= 1.0 + (smoothstep(0.56, 0.58, a) * 0.040 - smoothstep(0.42, 0.40, a) * 0.045 + smoothstep(0.62, 0.64, b) * 0.028 - smoothstep(0.36, 0.34, b) * 0.025) * vis;
        float on = near > 0.0 ? smoothstep(0.56, 0.61, svn(p * 0.0068 + 11.0 + sd * 5.0)) * near : 0.0; if (on > 0.0) { vec4 k = cell2v(uv * 0.0064 + sd * 7.0 + (svn(p * 0.03) - 0.5) * 0.09, 41); float cd = k.w * 83.0, w = 0.3 + 1.2 * svn(p * 0.05 + 3.0); col *= 1.0 - 0.36 * (1.0 - smoothstep(w, w + 0.4 + px * 0.8, cd)) * on; }
        // gone: more of it low down than high up
        float g = svn(vec3(uv * 0.0082, sd * 13.0 + 21.0)) + (svn(vec3(uv * 0.045, sd * 5.0)) - 0.5) * 0.085, e = (g - 0.755) * 260.0; if (ed > 6.0 && e > -7.0 && vis > 0.05) { float aa = 0.6 + px; vec2 l = vec2(uv.x * 0.0046 + hh(floor(uv.y / 19.0), sd) * 3.0, uv.y / 19.0); float f = fract(l.y), id = hh(floor(l.y), floor(l.x)), gap = 1.0 - smoothstep(0.10, 0.10 + px * 0.05 + 0.03, min(f, 1.0 - f)), gr = svn(vec3(uv.x * 0.018, uv.y * 0.42, id * 40.0));
          vec3 lath = vec3(0.60, 0.43, 0.275) * (0.82 + 0.32 * id) * (1.0 - 0.16 * smoothstep(0.55, 0.62, gr)) * mix(1.0, 0.46, gap); lath *= mix(0.66, 1.0, smoothstep(3.0, 9.0, e)); col = mix(col, c0 * 1.10 + 0.02, smoothstep(-6.0, -5.0 + aa * 0.3, e) * vis * 0.8); col = mix(col, lath, smoothstep(-aa * 0.5, aa * 0.5, e) * vis); }
        return col; }
      // (NOTES 528) limewash somebody looks after: strokes of the brush, a hair crack in few places, a little green and splashed at its foot
      vec3 keptFace(vec3 col, vec3 p, vec3 n, vec2 uv, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(7.0, 22.0, px); if (vis <= 0.0) return col;
        float near = (1.0 - smoothstep(700.0, 1900.0, dist)) * vis, a = svn(p * vec3(0.022, 0.036, 0.022) + 2.0), b = svn(p * vec3(0.058, 0.090, 0.058) + 9.0);
        col *= 1.0 + (smoothstep(0.55, 0.575, a) * 0.045 - smoothstep(0.43, 0.405, a) * 0.050 + smoothstep(0.61, 0.635, b) * 0.034 - smoothstep(0.38, 0.355, b) * 0.030) * vis;
        float on = near > 0.0 ? smoothstep(0.66, 0.70, svn(p * 0.0068 + 11.0)) * near : 0.0; if (on > 0.0) { vec4 k = cell2v(uv * 0.0064 + (svn(p * 0.03) - 0.5) * 0.09, 41); float cd = k.w * 83.0, w = 0.2 + 0.9 * svn(p * 0.05 + 3.0); col *= 1.0 - 0.28 * (1.0 - smoothstep(w, w + 0.4 + px * 0.8, cd)) * on; }
        col = mix(col, col * vec3(0.80, 0.82, 0.62), (1.0 - smoothstep(16.0, 62.0, p.y + (svn(p * 0.045 + 3.0) - 0.5) * 70.0)) * 0.55 * vis); return col; }
      // mushroom: fibres from the foot to the rim, a speck here and there
      vec3 capFace(vec3 col, vec2 uv, vec3 p, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(5.0, 18.0, px); if (vis <= 0.0) return col;
        float f = svn(vec3(uv.x * 0.095, uv.y * 0.010, floor(uv.x * 0.004) * 3.0)), g = svn(p * 0.026 + 7.0), fine = vis * (1.0 - smoothstep(1.5, 4.5, px));
        col *= 1.0 + (smoothstep(0.59, 0.64, f) * 0.060 - smoothstep(0.41, 0.36, f) * 0.065) * fine + (smoothstep(0.57, 0.60, g) - smoothstep(0.43, 0.40, g)) * 0.030 * vis; if (fine > 0.0) col *= 1.0 - 0.15 * smoothstep(0.78, 0.82, svn(p * 0.13)) * fine; return col; }
      // earth with stones in it, as it was thrown down: a stone in every third place, round, lit on top and dark at its foot; between them the earth in dabs
      vec3 looseFace(vec3 col, vec3 p, vec3 n, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(5.0, 16.0, px); if (vis <= 0.0) return col;
        vec3 up = normalize(sunDir * 0.7 + vec3(0.0, 0.8, 0.0)); vec4 k = tuft3(p * 0.037 + (vec3(svn(p * 0.07), svn(p * 0.07 + 5.0), svn(p * 0.07 + 9.0)) - 0.5) * 0.5), g = tuft3(p * 0.066 + 5.0); float r = 0.20 + 0.24 * fract(k.w * 5.3), rho = length(k.xyz), st = step(0.52, fract(k.w * 7.7)) * (1.0 - smoothstep(r - px * 0.02, r + px * 0.02, rho)), sh = step(0.52, fract(k.w * 7.7)) * (1.0 - smoothstep(r, r + 0.10, rho)) * (1.0 - st);
        float cu = clamp(dot(g.xyz, up), -0.6, 0.6), hl = clamp(dot(k.xyz / r, up), -1.0, 1.0), lum = dot(col, vec3(0.36, 0.46, 0.18)); vec3 ea = col * (1.0 + 0.15 * (fract(g.w * 5.1) - 0.5) + cu * 0.10) * (1.0 - 0.30 * sh), stn = mix(vec3(lum), col, 0.5) * (1.12 + 0.26 * (fract(k.w * 3.3) - 0.5) + 0.26 * hl);
        rockB += (g.xyz * 0.13 * (1.0 - st) + k.xyz / r * 0.42 * st) * vis; return mix(col, mix(ea, stn, st), vis); }
      // cast metal: the ground and the sky in it, pits from the sand it was cast in, its edges rubbed bright
      float hewnGl = 0.0;
      #ifdef LX_CAMP
${CAMP}
      #endif
      vec3 castFace(vec3 col, vec3 p, vec3 n, float ed) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(4.0, 14.0, px); vec3 vv = normalize(cameraPosition - vW), rr = reflect(-vv, n); float sp = dot(rr, sunDir); col *= 0.76 + 0.32 * smoothstep(-0.7, 0.6, rr.y); col += col * vec3(0.30, 0.27, 0.20) * smoothstep(0.1, 0.45, rr.y) * smoothstep(0.95, 0.6, rr.y); hewnGl = smoothstep(0.90, 0.965, sp) * 0.45 + smoothstep(0.55, 0.9, sp) * 0.11;
        hewnGl *= smoothstep(0.50, 0.78, max(col.r, max(col.g, col.b))); if (vis <= 0.0) return col; float w = svn(p * 0.035 + 3.0), q = svn(p * 0.17); col *= 1.0 + (smoothstep(0.60, 0.63, w) * -0.06 + smoothstep(0.38, 0.35, w) * 0.05 - 0.13 * smoothstep(0.71, 0.75, q) * (1.0 - smoothstep(1.2, 3.4, px))) * vis; return mix(col, col * 1.32 + 0.04, (1.0 - smoothstep(2.4, 3.2 + px, ed + (svn(p * 0.06) - 0.5) * 4.0)) * vis * 0.8); }
      // (NOTES 527) a dragon's scale. q: where on it, across from its middle and down from its root; wl: how wide and how long it is. It grew as horn does, a ring at a time, each let down
      // under the last; its tip is worn light, its root is in the dust; scratches, a chip off its edge, a round of lichen on one in three; a dull shine
      vec3 scaleFace(vec3 col, vec2 q, vec2 wl, vec3 p, vec3 n, float dist) {
        vec2 fw = fwidth(q); float px = max(fw.x, fw.y); vec3 vv = normalize(cameraPosition - vW), rr = reflect(-vv, n); float sp = dot(rr, sunDir); hewnGl = smoothstep(0.90, 0.97, sp) * 0.20 + smoothstep(0.55, 0.92, sp) * 0.09;
        float x = q.x / max(wl.x, 1.0) * 2.0, y = q.y / max(wl.y, 1.0), t = y + 0.17 * x * x, vis = 1.0 - smoothstep(9.0, 30.0, px); col *= 0.94 + 0.12 * smoothstep(-0.5, 0.7, rr.y); if (vis <= 0.0) return col;
        float id = fract(sin(dot(floor(wl * 4.0 + 0.5), vec2(12.9898, 78.233))) * 43758.5453), r = t * wl.y / 27.0 + (svn(p * 0.011 + id * 9.0) - 0.5) * 1.7, k = floor(r), f = r - k, h = fract(sin(k * 12.9898 + id * 71.7) * 43758.5453), fine = vis * (1.0 - smoothstep(1.6, 5.0, px)), aa = fwidth(r) * 0.8 + 0.02, on = step(0.22, h) * fine;
        col *= 1.0 + (h - 0.5) * 0.13 * vis; col *= 1.0 - 0.30 * smoothstep(0.90 - aa, 0.965, f) * on; col += (col * 0.15 + 0.014) * (1.0 - smoothstep(0.05, 0.15 + aa, f)) * on;
        float g = q.x * 0.115 + (svn(vec3(q.y * 0.018, k * 0.7, id * 31.0)) - 0.5) * 1.6, gi = floor(g), gf = abs(g - gi - 0.5); col *= 1.0 + (fract(sin(gi * 78.233 + id * 9.1) * 24634.6345) - 0.5) * 0.07 * fine;   // the fibres of it, from root to tip
        col = mix(col, col * vec3(1.24, 1.20, 1.10) + 0.025, smoothstep(0.80, 0.86, t + (svn(p * 0.035 + 3.0) - 0.5) * 0.30) * 0.6 * vis);   // the tip
        if (fine > 0.0) { float a = id * 6.2832 + 0.7, u = q.x * cos(a) + q.y * sin(a), w = q.y * cos(a) - q.x * sin(a), s = u * 0.021 + (svn(vec3(w * 0.012, id * 17.0, floor(u * 0.021))) - 0.5) * 0.5, si = floor(s), sd = abs(s - si - 0.5) / 0.021; col = mix(col, col * 1.18 + 0.015, (1.0 - smoothstep(0.7, 1.2 + px, sd)) * smoothstep(0.62, 0.68, svn(vec3(w * 0.010, si * 3.7, id * 5.0))) * step(0.45, fract(id * 7.3 + si * 0.37)) * fine * 0.8); }   // scratches
        { float m = smoothstep(0.62, 0.66, svn(p * 0.0042 + 11.0)); if (m > 0.0) { vec3 c = rcell(p * 0.0125 + 3.0); float rd = 0.10 + 0.20 * fract(c.y * 9.7), e = (c.x - rd) * 80.0; if (fract(c.y * 5.3) > 0.45) { float in_ = 1.0 - smoothstep(-0.6, 0.6 + px, e + (svn(p * 0.16) - 0.5) * 9.0), rim = smoothstep(-7.0, -3.0, e); col = mix(col, mix(vec3(0.42, 0.55, 0.50), vec3(0.74, 0.78, 0.62), rim) * (0.55 + 0.55 * dot(col, vec3(0.6))), in_ * m * vis * 0.85); } } }   // lichen
        return col; }
      // what colour the corners give the place r away from here (r in the units of uv): a shade that runs from corner to corner, laid down in dabs, each of one colour
      vec3 colAt(vec2 uv, vec2 r) { vec2 dx = dFdx(uv), dy = dFdy(uv); float det = dx.x * dy.y - dy.x * dx.y; if (abs(det) < 1e-9) return vCol; vec2 s = vec2(dy.y * r.x - dy.x * r.y, dx.x * r.y - dx.y * r.x) / det; return clamp(vCol + clamp(dFdx(vCol) * s.x + dFdy(vCol) * s.y, -0.22, 0.22), 0.0, 1.0); }
      // old felt, matted by the weather: big dabs, tufts on them that hang down over one another, the hairs in them
      vec3 feltFace(vec3 col, vec2 uv, vec3 p, float dist, float m) {   // m: how rough it is
        vec2 fw = fwidth(uv); float px = max(fw.x, fw.y), vis = 1.0 - smoothstep(14.0, 44.0, px); if (vis <= 0.0) return col;
        vec2 w = uv + (vec2(svn(p * 0.013), svn(p * 0.013 + 31.0)) - 0.5) * 46.0; vec4 a = cell2v(w * vec2(0.0150, 0.0105), 33); vec3 c1 = colAt(uv, a.xy / vec2(0.0150, 0.0105)); c1 *= 1.0 + (a.z - 0.5) * 0.17 * m;
        float mid = vis * (1.0 - smoothstep(3.5, 9.0, px)); if (mid > 0.0) { vec2 t = uv + (vec2(svn(p * 0.05 + 7.0), svn(p * 0.05 + 43.0)) - 0.5) * 12.0; vec4 b = cell2v(t * vec2(0.055, 0.030), 35); vec3 c2 = colAt(uv, b.xy / vec2(0.055, 0.030)); float dn = b.y / 0.030; vec3 cc = mix(c1, c2, 0.55) * (1.0 + (b.z - 0.5) * 0.20 * m); cc *= 1.0 + (0.17 * smoothstep(4.0, 13.0, dn) - 0.24 * smoothstep(0.16, 0.02, b.w) * step(dn, 0.0)) * m; c1 = mix(c1, cc, mid);
          float fine = mid * (1.0 - smoothstep(1.0, 2.6, px)); if (fine > 0.0) { float x = uv.x * 0.42 + (svn(vec3(uv.y * 0.05, b.z * 19.0, 3.0)) - 0.5) * 5.0 + b.z * 7.0, k = floor(x), f = abs(x - k - 0.5), on = svn(vec3(k * 3.7, uv.y * 0.07, 5.0)); c1 *= 1.0 + fine * m * (0.22 * smoothstep(0.56, 0.66, on) * (1.0 - smoothstep(0.10, 0.10 + fw.x * 0.5, f)) - 0.16 * smoothstep(0.42, 0.34, on) * (1.0 - smoothstep(0.14, 0.14 + fw.x * 0.5, f))); } }
        return mix(col, uColor * c1, vis); }
      // (NOTES 527) flesh as somebody would carve it out of cedar: bundles of fibre side by side, each its own shade, a groove between two of them that comes and goes, fine strokes along it,
      // a pale sinew here and there; damp. q: across the fibres and along them
      vec3 fleshFace(vec3 col, vec2 q, vec3 p, vec3 n, float dist) {
        vec2 fw = fwidth(q); float px = max(fw.x, fw.y * 0.12), vis = 1.0 - smoothstep(12.0, 40.0, px); vec3 vv = normalize(cameraPosition - vW), rr = reflect(-vv, n); float sp = dot(rr, sunDir); col *= 0.92 + 0.16 * smoothstep(-0.6, 0.7, rr.y); if (vis <= 0.0) { hewnGl = 0.0; return col; }
        float x = q.x / 58.0 + (svn(vec3(q.y * 0.0021, q.x * 0.0011, 1.5)) - 0.5) * 2.4 + (svn(vec3(q.y * 0.0085, q.x * 0.0045, 7.5)) - 0.5) * 0.5, id = floor(x + 0.5), f = x - id, aa = fw.x / 58.0 + 0.01, h = fract(sin(floor(x) * 12.9898) * 43758.5453), on = svn(vec3(id * 3.7, q.y * 0.0065, 3.0)), cw = 0.085 * smoothstep(0.34, 0.66, on);
        col *= 1.0 + (h - 0.5) * 0.20 * vis; float cr = cw > 0.0 ? smoothstep(cw + aa, cw - aa * 0.2, abs(f)) * smoothstep(0.34, 0.44, on) : 0.0, lp = smoothstep(cw + 0.10 + aa, cw + 0.03, f) * step(0.0, f) * (1.0 - cr) * smoothstep(0.38, 0.5, on); col *= 1.0 - 0.46 * cr * vis; col *= 1.0 + 0.24 * lp * vis;
        float fine = vis * (1.0 - smoothstep(1.6, 4.6, px)); if (fine > 0.0) { float y = q.x / 13.0 + (svn(vec3(q.y * 0.011, id * 5.0, 2.0)) - 0.5) * 2.4, k = floor(y + 0.5), g = y - k, a2 = fw.x / 13.0 + 0.02, o2 = svn(vec3(k * 5.3 + 9.0, q.y * 0.019, 8.0)), w2 = 0.12 * smoothstep(0.50, 0.78, o2); col *= 1.0 - 0.20 * (w2 > 0.0 ? smoothstep(w2 + a2, w2 - a2 * 0.2, abs(g)) * smoothstep(0.50, 0.58, o2) : 0.0) * fine; }
        float sn = step(0.86, fract(h * 7.31)) * smoothstep(0.52, 0.60, svn(vec3(floor(x) * 2.3, q.y * 0.0036, 14.0))), c2 = abs(x - floor(x) - 0.5); col = mix(col, mix(col, vec3(0.86, 0.66, 0.54) * (0.35 + max(col.r, max(col.g, col.b))), 0.55), sn * smoothstep(0.10 + aa, 0.07, c2) * vis);
        float wt = smoothstep(0.42, 0.6, svn(p * 0.006 + 21.0)); hewnGl = (smoothstep(0.86, 0.95, sp) * 0.34 + smoothstep(0.55, 0.9, sp) * 0.10) * wt * (1.0 - cr) * (0.6 + 0.8 * h) * vis; col += col * vec3(0.30, 0.24, 0.26) * smoothstep(0.30, 0.55, rr.y) * smoothstep(0.95, 0.65, rr.y) * wt * vis;
        return col; }
      // clay off the wheel, fired and glazed: rings round it, a cloud or two from the kiln, a chip, a light on its shoulder
      vec3 clayFace(vec3 col, vec3 p, vec3 n, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(4.0, 14.0, px); vec3 vv = normalize(cameraPosition - vW), rr = reflect(-vv, n); hewnGl = smoothstep(0.93, 0.965, dot(rr, sunDir)) * 0.30 + smoothstep(0.62, 0.95, dot(rr, sunDir)) * 0.07; col *= 0.93 + 0.12 * smoothstep(-0.3, 0.8, rr.y); if (vis <= 0.0) return col;
        float w = svn(vec3(p.x * 0.017, p.y * 0.011, p.z * 0.017) + 3.0), y = p.y * 0.115 + (svn(p * 0.02) - 0.5) * 0.7, f = abs(fract(y) - 0.5), fine = vis * (1.0 - smoothstep(1.2, 3.4, px)); col *= 1.0 + (smoothstep(0.60, 0.62, w) * -0.075 + smoothstep(0.38, 0.36, w) * 0.055) * vis; col *= 1.0 + ((fract(sin(floor(y + 0.5) * 12.9898) * 43758.5453) - 0.5) * 0.05 - 0.07 * smoothstep(0.42, 0.47, f)) * fine;
        vec3 k = rcell(warp3(p, 0.09, 7.0) * 0.030 + 7.0); if (fract(k.y * 13.7) > 0.93) { float e = (0.30 - k.x) * 33.0, aa = 0.4 + px; vec3 raw = vec3(0.70, 0.52, 0.38); col = mix(col, col * 0.62, smoothstep(-2.2, -1.2, e) * vis); col = mix(col, raw * (0.9 + 0.2 * svn(p * 0.2)), smoothstep(-aa * 0.5, aa * 0.5, e) * vis); hewnGl *= 1.0 - smoothstep(-1.0, 1.0, e) * vis; }
        return col; }
      // a struck coin, q: where on it in its own radius, r its radius: a rim, a line inside that, a star
      vec3 coinTop(vec3 col, vec2 q, float r, vec3 n) {
        float rho = length(q), aa = max(length(fwidth(q)), 1e-4), on = 1.0 - smoothstep(0.07, 0.24, aa), th = atan(q.y, q.x), st = 0.36 + 0.13 * cos(5.0 * th); vec3 vv = normalize(cameraPosition - vW), rr = reflect(-vv, n); float sp = dot(rr, sunDir); hewnGl = smoothstep(0.90, 0.965, sp) * 0.55 + smoothstep(0.62, 0.92, sp) * 0.12;
        col *= 0.84 + 0.26 * smoothstep(-0.2, 0.8, rr.y); if (on <= 0.0) return col; col *= 1.0 + (smoothstep(0.775 - aa * 0.5, 0.775 + aa * 0.5, rho) * 0.15 - 0.36 * (1.0 - smoothstep(0.018, 0.018 + aa * 1.2, abs(rho - 0.765)))) * on;
        col *= 1.0 + (0.17 * (1.0 - smoothstep(st - aa * 0.5, st + aa * 0.5, rho)) - 0.24 * (1.0 - smoothstep(0.016, 0.016 + aa * 1.2, abs(rho - st)))) * on; return col; }
      // the ground of a heap of them: three layers lying over one another (as LX_COINS has it)
      vec3 coinBed(vec3 col, vec3 p, vec3 n) {
        vec2 q0 = p.xz * 0.0165, fw = fwidth(q0); float px = max(max(abs(fw.x), abs(fw.y)), 1e-4), near = 1.0 - smoothstep(0.10, 0.42, px); if (near <= 0.0) return col; vec2 sf = normalize(sunDir.xz + 1e-4); vec3 vv = normalize(cameraPosition - vW), cc = col * vec3(0.34, 0.23, 0.13); float sd = 1.0; bool hit = false;
        for (int l = 0; l < 3 && !hit; l++) { float an = float(l) * 1.13; vec2 tl, q = mat2(cos(an), sin(an), -sin(an), cos(an)) * q0 * (1.0 + 0.10 * float(l)) + float(l) * 17.37; vec4 b = coinLay(q, l, tl);
          if (b.z >= 0.0) { hit = true; float rho = length(b.xy), id = fract(b.z * 91.7), aa = clamp(px * 1.8, 0.02, 0.4), th = atan(b.y, b.x), st = 0.34 + 0.12 * cos(5.0 * th + b.z * 40.0); mat2 bk = mat2(cos(an), -sin(an), sin(an), cos(an)); vec2 dir = bk * (b.xy / max(rho, 0.01)); tl = bk * tl;
            cc = col * (0.76 + 0.42 * id); cc *= 1.0 + 0.34 * dot(tl, sf); cc *= 1.0 + smoothstep(0.76 - aa, 0.80, rho) * (0.12 + 0.42 * dot(dir, sf)); cc *= 1.0 - 0.34 * smoothstep(0.055 + aa * 0.6, 0.0, abs(rho - 0.745)); cc *= 1.0 + 0.18 * smoothstep(st + 0.03 + aa * 0.4, st - 0.03, rho) - 0.16 * smoothstep(0.05 + aa * 0.4, 0.0, abs(rho - st)); cc *= sd; cc *= 1.0 - 0.30 * smoothstep(1.0 - aa, 1.0, rho);
            vec3 rr = reflect(-vv, normalize(vec3(tl.x * 0.55, 1.0, tl.y * 0.55) + (n - vec3(0.0, 1.0, 0.0)))); hewnGl = (smoothstep(0.90, 0.965, dot(rr, sunDir)) * 0.5 + smoothstep(0.62, 0.92, dot(rr, sunDir)) * 0.1) * sd * near; }
          sd *= mix(0.46, 1.0, smoothstep(0.98, 1.42, b.w)) * 0.93; }
        return mix(col, cc, near); }
      // old bone: pores, a skin that has come off in flakes, cracks that run its way
      vec3 boneFace(vec3 col, vec3 p, vec3 n, float dist) {
        vec3 fw = fwidth(p); float px = max(fw.x, max(fw.y, fw.z)), vis = 1.0 - smoothstep(9.0, 28.0, px); if (vis <= 0.0) return col;
        float near = (1.0 - smoothstep(700.0, 2000.0, dist)) * vis; vec3 q = warp3(p, 0.012, 40.0), c = rcell(q * 0.0072), r = rnd3(c.y); r -= n * dot(r, n); rockB += r * 0.20 * vis; col *= 1.0 + (fract(c.y * 5.1) - 0.5) * 0.055 * vis;
        float f = svn(p * 0.0135 + 5.0) + (svn(p * 0.052) - 0.5) * 0.16, e = (f - 0.58) * 150.0, aa = 0.5 + px; col = mix(col, col * vec3(0.905, 0.875, 0.815), smoothstep(-aa * 0.5, aa * 0.5, e) * vis); col *= 1.0 - 0.17 * (1.0 - smoothstep(0.8, 1.6 + aa, abs(e - 1.0))) * near; col = mix(col, col * 1.07 + 0.01, (1.0 - smoothstep(1.4, 2.4 + aa, abs(e + 3.0))) * near);   // the flake's edge, dark under it and light upon it
        if (near > 0.0) { float on = smoothstep(0.53, 0.59, svn(p * 0.0060 + 17.0)) * near; if (on > 0.0) { vec3 k = rcell(q * 0.0068 + 9.0); float w = 0.4 + 1.9 * svn(p * 0.04 + 3.0), cd = k.z * 74.0; col = mix(col, col * vec3(0.50, 0.42, 0.34), (1.0 - smoothstep(w, w + 0.4 + px * 0.8, cd)) * on); }
          float pm = px < 3.6 ? smoothstep(0.52, 0.60, svn(p * 0.0105 + 41.0)) : 0.0; if (pm > 0.0) { vec3 o = rcell(p * 0.078); col *= 1.0 - 0.34 * (1.0 - smoothstep(0.15, 0.15 + 0.03 + px * 0.07, o.x)) * step(0.50, fract(o.y * 9.7)) * pm * near * (1.0 - smoothstep(1.4, 3.6, px)); } }
        return col; }
      #endif
      #ifdef LX_CUT
      varying vec4 vCut; varying vec3 vCp; varying float vCs;
      float ch(float a, float b) { return fract(sin(a * 127.1 + b * 311.7) * 43758.5453); }
      // grain on a sawn or whittled face: s along it, t across it, hw half as wide as it is, sd its own number, on how clear. Lines that begin and end in a point, each strip its own shade, and here and there a knot they flow round
      vec3 grainOn(vec3 col, float s, float t, float hw, float sd, float on, float px) { { float gs = clamp(hw / 46.0, 0.72, 2.8); s /= gs; t /= gs; hw /= gs; px /= gs; }   /* a great board has a great tree's grain */
        float i = floor(s / 190.0 + sd * 5.0), h = ch(i, sd * 9.0), x = 0.0, kd = 9.0;
        if (h > 0.62 && hw > 11.0) { vec2 e = vec2(s - (i + 0.5 - sd * 5.0 + (fract(h * 57.3) - 0.5) * 0.5) * 190.0, t - (fract(h * 91.7) - 0.5) * hw * 1.1); vec2 q = e / vec2(17.0, 8.5); kd = length(q); x += exp(-kd * kd * 0.55) * 1.25 * sign(e.y); }
        x += t * 0.086 + (svn(vec3(s * 0.0052, t * 0.012, sd * 37.0)) - 0.5) * 2.6 + sd * 7.0; float id = floor(x), f = abs(x - id - 0.5), r = svn(vec3(s * 0.0125, id * 3.7, sd * 61.0)), cw = 0.17 * smoothstep(0.42, 0.72, r), aa = px * 0.09 + 0.015;
        float ln = cw > 0.002 ? smoothstep(cw + aa, cw - aa * 0.4, f) * smoothstep(0.0, 0.05, cw) : 0.0; col *= 1.0 + ((ch(id, sd) - 0.5) * 0.085 - 0.27 * ln) * on;
        if (kd < 1.4) { float k = smoothstep(0.62, 0.50, kd), rg = smoothstep(0.13, 0.05, abs(kd - 0.80)); col *= 1.0 - (0.40 * k + 0.20 * rg) * on; }
        return col; }
      float cutGl = 0.0;
      // (NOTES 530) every board's own number: from its colour, or, where that runs from light to dark over it (each shade would have a number, and the grain comes apart into dashes), from its size
      float ownNo(vec3 c, vec4 K, float cs) { vec3 f = fwidth(c); vec2 h = vec2(fwidth(K.z) > 0.001 ? 0.0 : K.z, fwidth(K.w) > 0.001 ? 0.0 : abs(K.w)); float a = max(f.r, max(f.g, f.b)) > 4e-6 ? dot(floor(h * 4.0 + 0.5), vec2(0.1271, 0.3117)) : dot(floor(c * 255.0 + 0.5), vec3(0.1271, 0.3117, 0.0747)); return floor(fract(floor(fract(a) * 64.0) / 64.0 + cs) * 64.0 + 0.5) / 64.0; }
      float woodOn = 1.0;   // (NOTES 525) brown stone and brick have no grain
      // (NOTES 523) things that were cut: boards and blocks have worn edges and grain, what is round is whittled to flat sides, what is soft has facets
      vec3 cutLook(vec3 col, vec4 K, vec3 n) {
        vec3 fw = fwidth(vW), p1 = dFdx(vW), p2 = dFdy(vW), r1 = cross(p2, n), r2 = cross(n, p1); float px = max(fw.x, max(fw.y, fw.z)), sg = dot(p1, r1) < 0.0 ? -1.0 : 1.0; vec2 dx = dFdx(K.xy), dy = dFdy(K.xy); float cs = floor(vCs * 64.0 + 0.5) / 64.0;   // (its own number in whole steps: a hash of anything less is noise)
        float mx = max(col.r, max(col.g, col.b)), mn = min(col.r, min(col.g, col.b)), sat = (mx - mn) / max(mx, 0.01), rg = col.r / max(col.g, 0.01), gb = col.g / max(col.b, 0.01);
        float wood = smoothstep(1.08, 1.2, rg) * smoothstep(1.06, 1.18, gb) * (1.0 - smoothstep(1.9, 2.3, rg)) * (1.0 - smoothstep(2.2, 2.7, gb)) * woodOn;
        float dull = smoothstep(0.14, 0.24, sat) * (1.0 - smoothstep(2.05, 2.3, gb) * (1.0 - smoothstep(1.45, 1.6, rg)) * smoothstep(0.5, 0.62, mx));   // neither bare metal nor china nor brass
        float brs = smoothstep(2.05, 2.3, gb) * (1.0 - smoothstep(1.45, 1.6, rg)) * smoothstep(0.5, 0.62, mx), pnt = smoothstep(0.42, 0.55, sat) * (1.0 - wood) * (1.0 - brs);
        if (brs > 0.0) { vec3 vv = normalize(cameraPosition - vW), rr = reflect(-vv, n); float sp = dot(rr, sunDir); col = mix(col, col * (0.76 + 0.32 * smoothstep(-0.7, 0.6, rr.y)) + vec3(0.16, 0.125, 0.06) * smoothstep(0.12, 0.45, rr.y) * smoothstep(0.95, 0.6, rr.y), brs); cutGl = (smoothstep(0.90, 0.965, sp) * 0.5 + smoothstep(0.55, 0.9, sp) * 0.10) * brs; }   // (NOTES 525) brass: the sky over it and the ground under it
        if (K.z > 0.2) { bool end = K.w < 0.0, fan = K.w < -7990.0; float a = K.z, b = fan ? a : abs(K.w), sd = ownNo(uColor * vCol, K, cs), eu = a - abs(K.x), ev = b - abs(K.y), ed = fan ? a - length(K.xy) : min(eu, ev), hw = min(a, b), w = clamp(hw * 0.17, 0.7, 4.4 + hw * 0.032), vis = 1.0 - smoothstep(w * 0.7, w * 2.2, px), fine = wood * (1.0 - smoothstep(1.5, 3.6, px));
          if (fine > 0.0 && hw > 2.5) {
            if (!end) col = a >= b ? grainOn(col, K.x, K.y, b, sd, fine, px) : grainOn(col, K.y, K.x, a, sd, fine, px);
            else { vec2 c = (vec2(ch(sd, 3.0), ch(sd, 7.0)) - 0.5) * vec2(a, b) * (fan ? 0.3 : 0.9); float gs = clamp(hw / 26.0, 0.75, 7.0), r = length(K.xy - c) / gs, q = r * 0.17 + (svn(vec3(K.xy * 0.045 / gs, sd * 30.0)) - 0.5) * 1.3, f = abs(fract(q) - 0.5), pg = px / gs; col *= 1.0 + (0.09 - 0.24 * smoothstep(0.17 + pg * 0.12, 0.05, f) * (1.0 - smoothstep(1.2, 2.6, pg))) * fine; } }
          if (vis > 0.0 && ed < w * 1.5 + px) { vec3 T = (r1 * dx.x + r2 * dy.x) * sg, B = (r1 * dx.y + r2 * dy.y) * sg, D = fan ? T * K.x + B * K.y : eu < ev ? T * sign(K.x) : B * sign(K.y); D /= max(length(D), 1e-7);
            float nk = svn(vec3(K.xy * 0.055, sd * 40.0)), k = 1.0 - smoothstep(w * 0.8, w * 0.95 + px * 0.9, ed + (nk - 0.5) * w * 0.55); rockB += D * k * 0.85 * vis; col = mix(col, col * 1.17 + 0.014, k * vis * 0.6);
            if (pnt > 0.0 && hw > 9.0) { float nw = svn(vec3(K.xy * 0.043, sd * 21.0)), pc = (1.0 - smoothstep(w * (0.2 + 1.7 * smoothstep(0.52, 0.72, nw)), w * (0.2 + 1.7 * smoothstep(0.52, 0.72, nw)) + 0.5 + px * 0.8, ed)) * smoothstep(0.50, 0.56, nw); col = mix(col, vec3(0.42, 0.29, 0.18) * (0.55 + 0.75 * mx), pc * pnt * vis * 0.85); } } }   // (NOTES 525) paint goes first where one knocks against it
        else if (K.z < -0.2) { float ln = max(length(K.xy), 1.0), n1 = -K.z; vec2 q = K.xy / ln; float th = atan(q.y, q.x) * 0.159155 + 0.5, f = th * n1, id = min(floor(f), n1 - 1.0), fr = f - id; vec3 G = (r1 * (q.x * dx.y - q.y * dx.x) + r2 * (q.x * dy.y - q.y * dy.x)) / (ln * max(abs(dot(p1, r1)), 1e-9)) * sg; float gl = max(length(G), 1e-6), R = 1.0 / gl, arc = 6.2832 * R / n1; vec3 T = G * R;
          float on = max(dull * (1.0 - smoothstep(75.0, 120.0, R)), wood * (1.0 - smoothstep(130.0, 190.0, R))) * (1.0 - smoothstep(arc * 0.2, arc * 0.65, px)); if (on > 0.0) { float sl = arc * 3.4 + 30.0, sj = K.w / sl + ch(id, cs * 7.0 + 3.0) * 5.0, h = ch(id + floor(sj) * 13.0, cs * 7.0), h2 = fract(h * 57.3), de = min(min(fr, 1.0 - fr) * arc, min(fract(sj), 1.0 - fract(sj)) * sl);
            rockB += (T * (sin((0.5 - fr) * 6.2832 / n1) + (h2 - 0.5) * 0.16) + cross(n, T) * (h - 0.5) * 0.26) * on; col *= 1.0 + ((h - 0.5) * 0.11 + 0.11 * (1.0 - smoothstep(0.6, 1.3 + px, de))) * on;
            float fine = wood * on * (1.0 - smoothstep(1.2, 3.0, px)); if (fine > 0.0 && arc > 5.0) col = grainOn(col, K.w, (fr - 0.5) * arc, arc * 0.5, fract(cs + id * 0.375), fine * 0.8, px); } }
        else { float sz = K.w, on = dull * (1.0 - smoothstep(sz * 0.2, sz * 0.7, px)) * smoothstep(0.05, 0.16, length(fwidth(n)) * sz / max(px, 1e-4)); if (on > 0.0) {   /* what is flat has no facets */ vec3 c = rcell(vCp / sz + cs * 9.0), r = vec3(fract(c.y * 17.3), fract(c.y * 41.7), fract(c.y * 73.9)) - 0.5; r -= n * dot(r, n); rockB += r * 0.50 * on; col *= 1.0 + ((fract(c.y * 5.1) - 0.5) * 0.09 + 0.02 * (1.0 - smoothstep(0.02, 0.06 + px / sz, c.z))) * on; } }
        return col; }
      #endif
      #ifdef LX_FLOOD   // (NOTES 457) open water over real ground (flood.js): it knows how deep it is everywhere
      uniform sampler2D uBed; uniform vec4 uBedB; uniform float uLvl; uniform vec3 uTop; uniform vec4 uRip[16]; uniform vec4 uTone;
      float bedAt(vec2 p) { ivec2 m = textureSize(uBed, 0); vec2 g = clamp((p - uBedB.xy) / uBedB.z, vec2(0.0), vec2(m) - 1.001); ivec2 i = ivec2(g); vec2 f = g - vec2(i);
        float a = texelFetch(uBed, i, 0).r, b = texelFetch(uBed, i + ivec2(1, 0), 0).r, c = texelFetch(uBed, i + ivec2(0, 1), 0).r, d = texelFetch(uBed, i + ivec2(1, 1), 0).r; return f.x > f.y ? a + (b - a) * f.x + (d - b) * f.y : a + (d - c) * f.x + (c - a) * f.y; }
      #endif
      #ifdef LX_PAINT
      uniform sampler2D uPaint; uniform vec4 uPaintB; uniform vec3 uRock; uniform vec3 uRock2;
      // the nearest scattered point on the flat: how far to it (xy), its number, how much farther the next one is
      vec4 dab(vec2 x, int l) { vec2 p = floor(x), f = x - p; ivec2 c = ivec2(p) - ivec2(lessThan(f, vec2(0.5))); vec2 g = x - vec2(c); float d1 = 9.0, d2 = 9.0; vec3 b = vec3(0.0);
        for (int k = 0; k < 4; k++) { ivec2 o = ivec2(k & 1, k >> 1); vec4 h = texelFetch(uRnd, ivec3((c + o) & 63, l), 0); vec2 r = vec2(o) + h.gb * 0.7 + 0.15 - g; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; b = vec3(r, fract(h.r + h.g * 7.13)); } else if (d < d2) d2 = d; }
        return vec4(b, sqrt(d2) - sqrt(d1)); }
      #endif
      #ifdef LX_STONES
      uniform sampler2D uJoint;
      #ifdef LX_SANDY
        uniform vec3 uSandy;
      #endif
      // the field of distances between its dots, without the steps a plain look has: four looks weighted as a spline
      float jointAt(vec2 uv, vec2 sz) { vec2 p = uv * sz - 0.5, f = fract(p), i = p - f, f2 = f * f, f3 = f2 * f, o = 1.0 - f, w0 = o * o * o / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0, w3 = f3 / 6.0, w2 = 1.0 - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, h0 = (i - 0.5 + w1 / g0) / sz, h1 = (i + 1.5 + w3 / g1) / sz;
        return (textureLod(uJoint, vec2(h0.x, h0.y), 0.0).r * g0.x + textureLod(uJoint, vec2(h1.x, h0.y), 0.0).r * g1.x) * g0.y + (textureLod(uJoint, vec2(h0.x, h1.y), 0.0).r * g0.x + textureLod(uJoint, vec2(h1.x, h1.y), 0.0).r * g1.x) * g1.y; }
      #endif
      void main() {
        vec3 col = uColor * vCol;
        #ifdef LX_FADE
          { float h = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); if (uFade < 1.5 ? h >= uFade : h < uFade - 2.0) discard; }
        #endif
        #ifdef LX_THIN   // (NOTES 525) what one runs through does not stand before one's eyes: it thins out from close by
          { float td = distance(vW, cameraPosition); if (td < 190.0 && fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) > smoothstep(45.0, 190.0, td) * 0.96 + 0.06) discard; }
        #endif
        #ifdef LX_PAINT   // (NOTES 446) the ground: its picture from above; where it is steep, beds of rock
          col = texture2D(uPaint, (vW.xz - uPaintB.xy) / uPaintB.zw).rgb; float dabK = 0.0;   // (dabK: a number of its own for each dab, -0.5 to 0.5)
          { float px = max(length(fwidth(vW.xz)) * 0.7, 0.3), near = 1.0 - smoothstep(5.0, 13.0, px);   // (NOTES 522) what is not laid: put on in dabs, one colour to a dab, so where grass meets earth there is an edge to be seen and not a smear
            #ifdef LX_STONES
              { vec2 J = texture2D(uJoint, (vW.xz - uPaintB.xy) / uPaintB.zw).rg; if (J.r < 0.996 || J.g > 0.002) near = 0.0; }
            #endif
            if (near > 0.0) { vec4 b = dab(vW.xz * 0.043, 9), k = dab(vW.xz * 0.094 + 11.3, 14); vec2 q = k.z > 0.62 ? vW.xz + k.xy / 0.094 : vW.xz + b.xy / 0.043, uv = (q - uPaintB.xy) / uPaintB.zw; float id = k.z > 0.62 ? k.z : b.z;
              #ifdef LX_STONES
                { vec2 J = texture2D(uJoint, uv).rg; if (J.r < 0.996 || J.g > 0.002) near = 0.0; }
              #endif
              vec3 dc = texture2D(uPaint, uv).rgb * (1.0 + (fract(id * 57.3) - 0.5) * 0.07); dabK = (fract(id * 91.7) - 0.5) * near; col = mix(col, dc, near); } }
          #ifdef LX_STONES   // (NOTES 521) laid stones: red how far it is to the edge of this one, green its number. Their colour right up to the edge, a joint between them, an edge that catches the light
            { vec2 uv = (vW.xz - uPaintB.xy) / uPaintB.zw; vec2 J = texture2D(uJoint, uv).rg;
              if (J.r < 0.996 || J.g > 0.002) { vec2 sz = vec2(textureSize(uJoint, 0)), t = 1.0 / sz; float px = max(length(fwidth(vW.xz)) * 0.7, 0.4), near = 1.0 - smoothstep(7.0, 16.0, px), d = J.r; vec2 g = vec2(0.0), uu = uv; vec3 sc = col;
                if (near > 0.0) { d = mix(d, jointAt(uv, sz), near); g = vec2(texture2D(uJoint, uv + vec2(t.x, 0.0)).r - texture2D(uJoint, uv - vec2(t.x, 0.0)).r, texture2D(uJoint, uv + vec2(0.0, t.y)).r - texture2D(uJoint, uv - vec2(0.0, t.y)).r); float gl = length(g); g = gl > 0.02 ? g / gl : vec2(0.0); uu = uv + g * t * 0.95 * smoothstep(0.66, 0.22, d); sc = mix(col, texture2D(uPaint, uu).rgb, near); }
                float id = (floor(texelFetch(uJoint, clamp(ivec2(uu * sz), ivec2(0), ivec2(sz) - 1), 0).g * 31.875) + 0.5) / 32.0, k1 = fract(id * 47.3), k2 = fract(id * 91.7), k3 = fract(id * 23.9), aa = clamp(px * 0.042, 0.012, 0.55), jt = 1.0 - smoothstep(0.178 - aa, 0.178 + aa, d), rim = (1.0 - jt) * (1.0 - smoothstep(0.22, 0.42, d)) * near; vec2 sf = normalize(sunDir.xz + 1e-4);
                sc *= 1.0 + ((k1 - 0.5) * 0.10 + dot(vec2(k2, k3) - 0.5, sf) * 0.16) * near; sc *= 1.0 - dot(g, sf) * rim * 0.24 + rim * 0.06;   // each lies a little its own way
                float fn = (1.0 - smoothstep(500.0, 1500.0, distance(vW, cameraPosition))) * near * 0.7; if (fn > 0.0) { vec3 w = vec3(vW.x, id * 40.0, vW.z); float c1 = svn(w * 0.055), c2 = svn(w * 0.16 + 5.0), ca = cos(id * 97.0), si = sin(id * 97.0), cr = abs(fract((vW.x * ca + vW.z * si) * 0.0058 + id * 7.7 + (svn(vec3((vW.z * ca - vW.x * si) * 0.045, id * 31.0, 2.0)) - 0.5) * 0.24) - 0.5) / 0.0058; sc *= 1.0 + ((smoothstep(0.60, 0.70, c1) * -0.08 + smoothstep(0.70, 0.75, c2) * 0.06) - 0.30 * step(0.80, k3) * (1.0 - smoothstep(1.2, 2.2 + px, cr))) * fn; }   // pits, pale chips, a crack through one in five
                #ifdef LX_SANDY   // (NOTES 596) sand has settled in the joints
                  sc = mix(sc, uSandy * (0.93 + 0.14 * svn(vW * 0.05)), jt * 0.9);
                #else
                  sc = mix(sc, sc * vec3(0.50, 0.465, 0.455), jt * 0.94);
                #endif
                col = sc; } }
          #endif
          float wallish = 0.0;
          { float ny = normalize(vN).y;
            #ifdef LX_BRICKS   // (NOTES 523) a wall begins where it begins: its bricks ran out into the floor in a smear
              float na = fwidth(ny) * 0.8 + 0.003, st = 1.0 - smoothstep(0.885 - na, 0.885 + na, ny);
            #else
              float st = 1.0 - smoothstep(0.62, 0.78, ny + (svn(vW * 0.013) - 0.5) * 0.16);
              #ifdef LX_COINS   // (NOTES 560) coins lie on a slope as they lie on the flat (the beds of rock showed through them as brown sticks); only what stands like a wall is rock
                st = mix(st, 1.0 - smoothstep(0.36, 0.50, ny), max(smoothstep(0.20, 0.34, col.r - col.b), smoothstep(0.50, 0.62, col.b / max(col.r, 1e-3))));
              #endif
            #endif
            float sw = clamp(fwidth(st) * 0.8, 0.004, 0.5);
            if (st > 0.0) { float b = vW.y * 0.017 + (svn(vec3(vW.x, 0.0, vW.z) * 0.006) - 0.5) * 2.4, f = fract(b), lay = fract(sin(floor(b) * 12.9898) * 43758.5453); vec3 rk = mix(uRock, uRock2, smoothstep(0.38, 0.52, lay) * 0.45); rk *= 0.92 + 0.16 * svn(vW * vec3(0.021, 0.006, 0.021)); 
            #ifdef LX_BRICKS
              vec3 wn = normalize(vN); float wa = floor(atan(wn.x, -wn.z) / 0.3927 + 0.5) * 0.3927; vec2 wh2 = vec2(cos(wa), sin(wa)); rk = brickFace(mix(uRock, uRock2, 0.35), vec2(dot(vW.xz, wh2), vW.y), wn, vW, distance(vW, cameraPosition));
            #else
              rk = rockFace(rk, vW, normalize(vN), distance(vW, cameraPosition), 1.0);   // (NOTES 560) it comes out of the turf block by block, each with an edge of its own: the two ran into one another in a grey smear
              { float tw = 0.14 + 0.72 * rockK.x; st = mix(st, smoothstep(tw - sw, tw + sw, st + dabK * 0.22 * smoothstep(0.0, 0.3, st) * smoothstep(1.0, 0.7, st)), rockK.y); rockB *= st; }
              #ifdef LX_COINS
                wallish = st;
              #endif
            #endif
            col = mix(col, rk, st); } }
        #endif
        float chn = 0.0;
        #ifdef LX_COINS
          { float gd = smoothstep(0.20, 0.34, col.r - col.b), on = max(gd, smoothstep(0.50, 0.62, col.b / max(col.r, 1e-3))); vec2 q0 = vW.xz * 0.0208, fw = fwidth(q0);
            #ifdef LX_PAINT
              on *= 1.0 - wallish;
            #endif
            float px = max(max(abs(fw.x), abs(fw.y)), 1e-4), near = 1.0 - smoothstep(0.10, 0.46, px); vec3 vv = normalize(cameraPosition - vW), base = col; vec2 sf = normalize(sunDir.xz + 1e-4);
            if (on > 0.0) { float sd = 1.0, gk = gd; vec3 cc = base * vec3(0.30, 0.20, 0.12); bool hit = near <= 0.0;
              for (int l = 0; l < 3 && !hit; l++) { float an = float(l) * 1.13, big = 1.0 + 0.10 * float(l); vec2 q = mat2(cos(an), sin(an), -sin(an), cos(an)) * q0 * big + float(l) * 17.37, tl; vec4 b = coinLay(q, l, tl);
                if (b.z >= 0.0) { hit = true; float rho = length(b.xy), id = fract(b.z * 91.7), aa = clamp(px * 1.8, 0.02, 0.4); vec2 dir = b.xy / max(rho, 0.01); mat2 bk = mat2(cos(an), -sin(an), sin(an), cos(an)); dir = bk * dir; tl = bk * tl; float lit = dot(tl, sf), rim = smoothstep(0.76 - aa, 0.80, rho), th = atan(b.y, b.x);
                  #ifdef LX_PAINT   // one coin, one colour: what the ground is at its middle. Gold, or grown over
                    { vec3 pc = texture2D(uPaint, (vW.xz - dir * rho * 0.59 / (0.0208 * big) - uPaintB.xy) / uPaintB.zw).rgb; if (max(pc.r - pc.b - 0.2, 0.34 * pc.r - (pc.r - pc.b)) > 0.0) { gk = step(0.20 + 0.16 * id, pc.r - pc.b); base = pc; } }
                  #endif
                  cc = base * (0.74 + 0.42 * id); cc = mix(cc, cc * vec3(1.10, 1.02, 0.62), step(0.72, fract(b.z * 37.1))); cc = mix(cc, vec3(dot(cc, vec3(0.36, 0.40, 0.24))) * vec3(1.06, 1.05, 1.02), step(0.955, fract(b.z * 13.7))); cc *= 1.0 + 0.34 * lit; cc *= 1.0 + rim * (0.12 + 0.42 * dot(dir, sf)); cc *= 1.0 - 0.34 * smoothstep(0.055 + aa * 0.6, 0.0, abs(rho - 0.745));
                  float st = 0.30 + 0.11 * cos(5.0 * th + b.z * 40.0); cc *= 1.0 + 0.20 * smoothstep(st + 0.03 + aa * 0.4, st - 0.03, rho) - 0.16 * smoothstep(0.05 + aa * 0.4, 0.0, abs(rho - st)); cc *= sd; cc *= 1.0 - 0.30 * smoothstep(1.0 - aa, 1.0, rho);
                  vec3 nc = normalize(vec3(tl.x * 0.55, 1.0, tl.y * 0.55)), rr = reflect(-vv, normalize(nc + (normalize(vN) - vec3(0.0, 1.0, 0.0)))); float sp = dot(rr, sunDir); chn = (smoothstep(0.90, 0.965, sp) * 0.60 + smoothstep(0.62, 0.92, sp) * 0.13) * sd * near * (0.55 + 0.45 * step(rho, 0.76)); cc += vec3(0.16, 0.13, 0.08) * smoothstep(0.25, 0.75, rr.y) * smoothstep(0.98, 0.75, rr.y) * sd;
                  if (gk < 0.5) {   // grown over: only the shape of it is left, under a pale felt, with threads that run from one to the next
                    float fz = svn(vec3(vW.x * 0.11, 3.0, vW.z * 0.11)), th1 = abs(svn(vec3(vW.x * 0.019, 9.0, vW.z * 0.019)) - 0.5), th2 = abs(svn(vec3(vW.x * 0.034 + 40.0, 5.0, vW.z * 0.034)) - 0.5); vec3 bl = max(base.r - base.b, 0.0) > 0.12 ? vec3(dot(base, vec3(0.5, 0.4, 0.1))) * vec3(0.92, 0.98, 0.96) : base;
                    cc = bl * (0.80 + 0.16 * id + 0.22 * fz) * (1.0 + 0.20 * lit) * (1.0 + rim * 0.22 * dot(dir, sf)) * mix(1.0, sd, 0.55) * (1.0 - 0.20 * smoothstep(1.0 - aa * 2.0, 1.0, rho)); cc = mix(cc, vec3(0.84, 0.86, 0.80), max(smoothstep(0.050, 0.018, th1), smoothstep(0.034, 0.012, th2) * 0.7) * 0.62); chn = 0.0; } }
                sd *= mix(0.46, 1.0, smoothstep(0.98, 1.42, b.w)) * 0.93; }
              // further off: heaps of them, a grain, and here and there one that catches the sun
              float gr = svn(vec3(vW.xz * 0.030, 2.0)) * 0.55 + svn(vec3(vW.xz * 0.075, 7.0)) * 0.45; vec3 fr = base * (0.86 + 0.18 * smoothstep(0.40, 0.46, gr) - 0.16 * smoothstep(0.40, 0.34, gr) + 0.16 * smoothstep(0.58, 0.62, gr));
              { vec2 g2 = vW.xz * 0.0125; vec4 h = texelFetch(uRnd, ivec3(ivec2(floor(g2)) & 63, 40), 0); vec2 f2 = fract(g2) - 0.5 - (h.gb - 0.5) * 0.6; float tw = sin(dot(vv, vec3(61.0, 37.0, 83.0) * (0.6 + h.r)) + h.a * 40.0); chn += (1.0 - near) * gd * smoothstep(0.93, 0.99, tw) * smoothstep(0.34, 0.10, length(f2)) * 1.1 * step(0.35, h.r); }
              col = mix(col, mix(fr, cc, hit ? near : 0.0), on); if (!hit) col = mix(col, cc, on * near); chn *= on; } }
        #endif
        #ifdef LX_WALL   // what is stone-coloured in it, and stands up
          { float mx = max(col.r, max(col.g, col.b)), mn = min(col.r, min(col.g, col.b)); vec3 wn = normalize(vN); if (!gl_FrontFacing) wn = -wn;
            if (mx - mn < 0.36 * mx && mx > 0.27 && col.r >= col.b && col.g > col.b * 0.98 && abs(vQN.y) < 0.55 * length(vQN)) { vec2 h = normalize(vec2(-vQN.z, vQN.x) + 1e-5); vec3 tn = normalize(vec3(-wn.z, 0.0, wn.x)); float R = length(vQP.xz);
              #if LX_WALL > 2   // seen from afar and always from the south: joints by x alone
                col = wallFace(col, vec2(vQP.x, vQP.y), wn, tn, distance(vW, cameraPosition), 92.0, 4096.0, 0.0);
              #elif LX_WALL > 1
                float nb = max(6.0, 2.0 * floor(R / 29.3 + 0.5)); col = wallFace(col, vec2(atan(vQP.z, vQP.x) * 0.159155 * nb * 92.0, vQP.y), wn, tn, distance(vW, cameraPosition), 92.0, nb, step(2.1, vKind) * step(vKind, 2.3));
              #else
                col = wallFace(col, vec2(dot(vQP.xz, h), vQP.y), wn, tn, distance(vW, cameraPosition), 92.0, 4096.0, step(2.1, vKind) * step(vKind, 2.3));
              #endif
            } }
        #endif
        #if defined(LX_BRICKS) && !defined(LX_PAINT)   // whatever of it is a wall and not a thing by itself
          { float mx = max(col.r, max(col.g, col.b)); bool on = uGlow <= 0.0 && mx > 0.17 && mx < 0.86 && abs(vQN.y) < 0.5 * length(vQN) && !(col.r > col.g * 1.22 && col.g > col.b * 1.47);   // (oak is not brick)
            #ifdef LX_CUT
              on = on && abs(vCut.z) < 0.2 && vCut.w < 2.0;
            #endif
            if (on) { vec3 wn = normalize(vN); if (!gl_FrontFacing) wn = -wn; vec2 h = normalize(vec2(-vQN.z, vQN.x) + 1e-5); col = brickFace(col, vec2(dot(vQP.xz, h), vQP.y), wn, vQP, distance(vW, cameraPosition)); } }
        #endif
        #ifdef LX_ROCK
          if (!(col.g > col.r * 1.04 && col.g > col.b * 1.12)) { vec3 rn = normalize(vN); if (!gl_FrontFacing) rn = -rn; col = rockFace(col, vW * uKnob.y, rn, distance(vW, cameraPosition) * uKnob.y, 1.0); } else col = mossFace(col, vW * uKnob.y, distance(vW, cameraPosition) * uKnob.y);
        #endif
        #ifdef LX_BARK   // (NOTES 521) a great trunk: plates of bark that stand on end with dark between them, and moss that ends where it ends, in tufts. The corners only say roughly where it grows
          bool bky = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b)) < 0.56 * max(col.r, max(col.g, col.b)) || (col.g > col.r && col.b < col.r * 1.1);
          #ifdef LX_LEAF
          bky = bky && vKind < 0.5;
          #endif
          #ifdef LX_ONLY   // only what knows where it is on a limb
          bky = bky && vGrn.z > 0.5;
          #endif
          bky = bky && max(col.r, max(col.g, col.b)) < 0.71;   // (NOTES 522) a thorn's tip and what grows on it are not bark
          if (bky) { vec3 fw = fwidth(vW); float px = max(fw.x, max(fw.y, fw.z)), vis = (1.0 - smoothstep(7.0, 26.0, px * uKnob.x)) * 0.85, lum = dot(col, vec3(0.36, 0.46, 0.18));
            vec3 bn = normalize(vN); if (!gl_FrontFacing) bn = -bn; float g0 = (col.g - col.r) / max(lum, 0.02);
            float ms = smoothstep(0.42, 0.42 + 0.10 + px * 0.012, clamp(g0 * 1.7 + 0.40, 0.0, 1.0) + (svn(vW * 0.021) - 0.5) * 0.62 + (svn(vW * 0.0075 + 4.0) - 0.5) * 0.40); ms = mix(smoothstep(-0.10, 0.20, g0), ms, vis);
            #ifdef LX_DRY   // (NOTES 523) dead wood: nothing grows on it but where the corners say so
              ms *= smoothstep(0.03, 0.16, g0);
            #endif
           
            vec3 bk = mix(col, lum * vec3(1.22, 0.98, 0.72) * 0.86, smoothstep(-0.12, 0.12, g0)), mo = mix(lum * vec3(0.86, 1.16, 0.44), col, smoothstep(0.02, 0.25, g0));
            #ifdef LX_DRY
              bk = col;
            #endif
           
            { float n = 0.0; vec2 p = (abs(bn.x) > abs(bn.z) ? vW.zy : vW.xy) * uKnob.x * 0.030; if (abs(bn.y) > 0.80) p = vW.xz * uKnob.x * 0.030; vec3 T = abs(bn.x) > abs(bn.z) ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
              #ifdef LX_GRAIN
                if (vGrn.z > 0.5) { p = vGrn.xy * vec2(2.0, 6.6); n = floor(vGrn.z + 0.5) * 2.0; vec3 p1 = dFdx(vW), p2 = dFdy(vW), g1 = cross(p2, bn), g2 = cross(bn, p1); T = (g1 * dFdx(vGrn.x) + g2 * dFdy(vGrn.x)) * (dot(p1, g1) < 0.0 ? -1.0 : 1.0); T /= max(length(T), 1e-9); }
              #endif
              float aa = fwidth(p.x) * 0.75, on = 1.0 - smoothstep(0.30, 0.95, aa); if (on > 0.0) { vec3 q = ridges(p, n, aa); bk *= mix(0.95, q.x * (1.0 - 0.52 * q.y), on); rockB = T * q.z * 0.36 * on * (1.0 - ms); } else bk *= 0.95;
              float nd = distance(vW, cameraPosition), nr = 1.0 - smoothstep(1800.0, 4200.0, nd); if (nr > 0.0 && ms > 0.01) { vec4 k = tuft3(vW * vec3(0.066, 0.058, 0.066) + (vec3(svn(vW * 0.12), svn(vW * 0.12 + 5.0), svn(vW * 0.12 + 9.0)) - 0.5) * 0.85); float cu = clamp(dot(k.xyz, normalize(sunDir * 0.6 + vec3(0.0, 1.0, 0.0))), -0.6, 0.6); mo *= 1.0 + ((fract(k.w * 7.7) - 0.5) * 0.15 + cu * 0.72) * nr; mo = mix(mo, mo * vec3(1.14, 1.05, 0.66), step(0.80, fract(k.w * 31.7)) * 0.5 * nr); rockB += k.xyz * 0.40 * nr * ms; }   /* (NOTES 523) cushions: each lit on top and dark at its foot */ }
            col = mix(bk, mo, ms); }
        #endif
        #ifdef LX_CUT
          { bool on = abs(vCut.z) > 0.2 || vCut.w > 2.0;
            #if defined(LX_LEAF) || defined(LX_WATER) || defined(LX_GOLD) || defined(LX_WALL)
              on = on && vKind < 0.3;
            #endif
            #ifdef LX_HEWN
              woodOn = vMat > 0.5 ? 0.0 : 1.0; on = on && (vMat < 9.5 || vMat > 21.5);
            #endif
            if (on && uGlow <= 0.0) { vec3 cn = normalize(vN); if (!gl_FrontFacing) cn = -cn; col = cutLook(col, vCut, cn); chn = max(chn, cutGl); } }
        #endif
        #ifdef LX_HEWN
          if (vMat > 0.5 && uGlow <= 0.0) { vec3 hn = normalize(vN); if (!gl_FrontFacing) hn = -hn; vec3 pn = hn; float hd = distance(vW, cameraPosition), ed = 99.0, sd = 0.0; vec3 c0 = uColor * vCol;
            #if LX_HEWN > 1
              pn = normalize(vHn);
            #endif
            vec3 pf = fwidth(pn); vec2 uv = abs(pn.y) > 0.72 ? vHp.xz : max(pf.x, max(pf.y, pf.z)) > 2e-5 ? (abs(pn.x) > abs(pn.z) ? vHp.zy : vHp.xy) : vec2(dot(vHp.xz, normalize(vec2(-pn.z, pn.x) + 1e-5)), vHp.y);   // (NOTES 530) what is round has no one way across: it is looked at from the side it faces most (turned bit by bit, so far from the middle of the map, the marks came apart into dots)
            #ifdef LX_CUT
              if (vMat < 9.5 && vCut.z > 0.2 && vCut.w > -7990.0) { ed = min(vCut.z - abs(vCut.x), abs(vCut.w) - abs(vCut.y)); uv = vCut.xy; sd = ownNo(c0, vCut, floor(vCs * 64.0 + 0.5) / 64.0); }
            #endif
            #ifdef LX_CAMP
              if (vMat > 25.5) { } else if (vMat > 24.5) col = bedFace(col, vHp, hn, hd); else if (vMat > 23.5) { col = scrapFace(col, vHp, hn, uv, hd); chn = max(chn, campGl); } else if (vMat > 22.5) col = sackFace(col, vHp, hn, uv, hd);
            #endif
            if (vMat > 21.5) { /* (NOTES 530) leather, painted plate: brown, and no wood */ } else if (vMat < 1.5) col = caveFace(col, vHp, hn, hd); else if (vMat < 2.5) col = dressFace(col, vHp, hn, uv, ed, sd, hd); else if (vMat < 3.5) col = limeFace(col, vHp, hn, uv, ed, sd, hd); else if (vMat < 4.5) col = boneFace(col, vHp, hn, hd); else if (vMat < 5.5) col = looseFace(col, vHp, hn, hd); else if (vMat < 6.5) col = clayFace(col, vHp, hn, hd);
            else if (vMat > 20.5) col = mossFace(col, vHp, hd); else if (vMat > 19.5) col = capFace(col, uv, vHp, hd); else if (vMat > 14.5) col = keptFace(col, vHp, hn, uv, hd);
            else if (vMat > 13.5) col = feltFace(col, uv * 1.6, vHp, hd, 0.42); else if (vMat > 12.5) col = feltFace(col, uv * vec2(1.25, 0.60), vHp, hd, 0.95); else if (vMat > 11.5) col = feltFace(col, vec2(vHp.x + vHp.z * 0.6, vHp.y), vHp, hd, 1.0);
            #ifdef LX_CUT
              else if (vMat < 7.5) col = coinTop(col, vCut.xy / max(vCut.z, 0.1), vCut.z, hn);
              else if (vMat > 10.5) col = fleshFace(col, vCut.xy, vHp, hn, hd);
              else if (vMat > 9.5) col = scaleFace(col, vCut.xy, vCut.zw, vHp, hn, hd);
            #endif
            else if (vMat > 8.5) col = castFace(col, vHp, hn, ed);
            else col = coinBed(col, vHp, hn);
            chn = max(chn, hewnGl); }
        #endif
        #ifdef LX_GOLD   // (NOTES 507) gold (3): the sky over it and the ground under it are in it, and the sun, a face at a time. A cut stone (4): dark in the middle, light at its edges, and the sun
          if (vKind > 2.5) { vec3 vv = normalize(cameraPosition - vW), nn = normalize(vN); if (!gl_FrontFacing) nn = -nn; vec3 rr = reflect(-vv, nn); float sp = dot(rr, sunDir), nv = clamp(dot(vv, nn), 0.0, 1.0);
            #if defined(LX_CUT) || defined(LX_HEWN)
              if (vKind < 3.5) {   // (NOTES 527) beaten: dent beside dent, each a little hollow with a light of its own. A whole flat face used to go white at once
                #ifdef LX_HEWN
                  vec3 gp = vHp;
                #else
                  vec3 gp = vW;
                #endif
                vec3 gf = fwidth(gp); float gx = max(gf.x, max(gf.y, gf.z)), gv = 1.0 - smoothstep(6.0, 20.0, gx); if (gv > 0.0) { vec4 k = tuft3(gp * 0.024 + 5.0); vec3 t = k.xyz - nn * dot(k.xyz, nn); nn = normalize(nn + t * 0.42 * gv); rr = reflect(-vv, nn); sp = dot(rr, sunDir); col *= 1.0 + (fract(k.w * 5.1) - 0.5) * 0.045 * gv; } }
            #endif
            if (vKind < 3.5) { col *= 0.74 + 0.36 * smoothstep(-0.7, 0.7, rr.y); col = mix(col, col * vec3(1.02, 0.78, 0.52), smoothstep(0.05, -0.75, rr.y) * 0.6); col += vec3(0.20, 0.16, 0.09) * smoothstep(0.15, 0.5, rr.y) * smoothstep(0.96, 0.66, rr.y); chn = smoothstep(0.90, 0.955, sp) * 0.62 + smoothstep(0.55, 0.9, sp) * 0.18; }
            else { col = col * (0.42 + 0.75 * (1.0 - nv) + 0.30 * smoothstep(0.0, 0.8, rr.y)); col += col * 1.1 * smoothstep(0.35, 0.95, dot(refract(-vv, nn, 0.66), sunDir)); chn = smoothstep(0.93, 0.97, sp) * 1.0 + smoothstep(0.7, 0.93, sp) * 0.14; } }
        #endif
        #ifdef LX_CARVE   // (NOTES 487) what a carved piece is made of, drawn along its own grain. vT: across and along (in strokes), its material and number, how near an edge
          { float mt = floor(vT.z / 256.0 + 0.001), sd = floor(vT.z - mt * 256.0 + 0.5), ed = abs(vT.w); vec2 q = vT.xy, fw = fwidth(q); float px = max(fw.x, fw.y * 0.2), fine = 1.0 - smoothstep(0.22, 0.62, px), broad = 1.0 - smoothstep(0.8, 2.4, px);
            #if LX_CARVE > 1
${CARVE2}
            #endif
            if (mt < 2.5 || mt == 6.0) {   // bark, root, timber: strokes cut along it that begin and end in a point, a light lip beside each, the strip between two of them its own shade; wear along the edges
              float wd = mt == 6.0 ? 0.42 : mt == 2.0 ? 0.38 : 0.5, x = q.x * wd + (svn(vec3(q.y * 0.045, sd, 1.5)) - 0.5) * 1.6 + (svn(vec3(q.y * 0.013, sd, 7.5)) - 0.5) * 3.0, id = floor(x + 0.5), f = x - id, aa = fw.x * wd + 0.02;
              float on = svn(vec3(id * 3.7 + sd, q.y * 0.04, 3.0)), cw = 0.2 * smoothstep(0.42, 0.74, on), cr = cw > 0.0 ? smoothstep(cw + aa, cw - aa * 0.2, abs(f)) * smoothstep(0.42, 0.5, on) : 0.0, lp = smoothstep(cw + 0.13 + aa, cw + 0.05, f) * step(0.0, f) * (1.0 - cr) * smoothstep(0.44, 0.56, on);
              float tone = fract(sin(floor(x) * 12.9898 + sd * 7.7) * 43758.5453); col *= 1.0 + (broad * (tone - 0.5) * 0.15 + fine * (0.16 * lp - 0.42 * cr)) * (mt == 6.0 ? 0.36 : mt == 2.0 ? 0.72 : 1.0);
              if (mt == 2.0) { vec2 c = vec2(q.x * 0.17, q.y * 0.13); float h = fract(sin(floor(c.x) * 78.233 + sd) * 43758.5453); c.y += h; float g = fract(sin(floor(c.x) * 12.9898 + floor(c.y) * 37.719 + sd) * 24634.6345); vec2 e = fract(c) - 0.5; float y = e.y + (0.6 + 0.5 * g) * e.x * e.x - 0.1; col *= 1.0 - fine * 0.24 * step(0.58, g) * smoothstep(0.034, 0.012, abs(y)) * smoothstep(0.47, 0.3, abs(e.x)); }   // a root is wrinkled across as well: short creases
              float k = ed + (svn(vec3(q.x * 0.5, q.y * 0.17, sd + 31.0)) - 0.5) * 0.36; col = mix(col, col * vec3(1.42, 1.34, 1.18) + vec3(0.035, 0.026, 0.012), smoothstep(0.88, 0.94, k) * 0.8 * broad);
            } else if (mt == 3.0) {   // moss: short tufts lying downhill over one another, dark where they come out from under, light at the tip
              float cx = q.x * 1.05 + (svn(vec3(q * 0.33, sd)) - 0.5) * 1.8, i = floor(cx), f = cx - i - 0.5, cy = q.y * 0.4 + fract(sin(i * 12.9898 + sd) * 43758.5453) + abs(f) * 0.62, j = floor(cy), t = cy - j, id = fract(sin(i * 78.233 + j * 37.7 + sd) * 24634.6345), w = 1.0 - smoothstep(0.3, 0.9, max(fw.x, fw.y * 0.5)), pt = svn(vec3(q * 0.1, sd + 5.0));
              col *= 1.0 + w * ((id - 0.5) * 0.16 + 0.13 * smoothstep(0.5, 0.95, t) - 0.26 * smoothstep(0.26, 0.02, t)) + broad * (smoothstep(0.54, 0.6, pt) - smoothstep(0.44, 0.38, pt)) * 0.12; col = mix(col, col * vec3(1.16, 1.1, 0.78), step(0.82, id) * 0.6 * w);
            } else if (mt == 4.0 || mt == 11.0) {   // hair, lying the way it grows
              float wd = 0.8, x = q.x * wd + (svn(vec3(q.y * 0.05, sd, 2.5)) - 0.5) * 2.0, id = floor(x + 0.5), f = x - id, aa = fw.x * wd + 0.02, on = svn(vec3(id * 3.7 + sd, q.y * 0.055, 5.0)), cw = 0.24 * smoothstep(0.4, 0.75, on), cr = cw > 0.0 ? smoothstep(cw + aa, cw - aa * 0.2, abs(f)) * smoothstep(0.4, 0.5, on) : 0.0, tone = fract(sin(floor(x) * 12.9898 + sd * 7.7) * 43758.5453), b = svn(vec3(q.x * 0.22, q.y * 0.035, sd + 5.0));
              col *= 1.0 + (broad * ((tone - 0.5) * 0.16 + (smoothstep(0.55, 0.6, b) - smoothstep(0.45, 0.4, b)) * 0.06) - fine * 0.26 * cr) * (mt == 4.0 ? 1.0 : 0.6); col = mix(col, col * 1.16 + 0.015, smoothstep(0.72, 0.95, ed) * 0.6 * broad);
            } else if (mt == 5.0) {   // bone: a hairline crack, a pit, worn pale at the edges
              float a = svn(vec3(q.x * 0.16, q.y * 0.09, sd)), b = svn(vec3(q * 0.8, sd + 9.0)); col *= 1.0 - fine * (0.34 * smoothstep(0.022, 0.008, abs(a - 0.5)) + 0.2 * smoothstep(0.2, 0.12, b)); col = mix(col, col * 1.14 + 0.03, smoothstep(0.8, 0.9, ed) * broad);
            } else if (mt == 7.0) {   // birch: white paper, dark marks lying across it
              vec2 c = vec2(q.x * 0.085, q.y * 0.3); float row = floor(c.y), h = fract(sin(row * 12.9898 + sd) * 43758.5453); c.x += h * 7.0; float cl = floor(c.x), h2 = fract(sin(cl * 78.233 + row * 37.7 + sd) * 24634.6345); vec2 f = vec2(fract(c.x), fract(c.y)) - 0.5; float ln = 0.12 + 0.34 * fract(h2 * 7.31), m = step(0.56, h2) * smoothstep(1.0, 0.7, length(vec2(f.x / ln, f.y / (0.16 + 0.2 * fract(h2 * 3.7)))));
              col = mix(col, vec3(0.2, 0.15, 0.13), m * 0.85 * broad); float g = svn(vec3(q.x * 0.05, q.y * 0.4, sd + 3.0)); col *= 1.0 - fine * 0.1 * smoothstep(0.56, 0.62, g); col = mix(col, col * vec3(1.05, 0.9, 0.72), smoothstep(0.86, 0.93, ed) * 0.6 * broad);
            } else if (mt == 8.0) {   // horn, hoof, claw: rings of growth, a light edge
              float r = svn(vec3(q.x * 0.12, q.y * 0.55, sd)); col *= 1.0 + fine * (smoothstep(0.56, 0.64, r) * 0.14 - smoothstep(0.4, 0.32, r) * 0.18); col = mix(col, col * 1.35 + 0.03, smoothstep(0.86, 0.94, ed) * 0.7 * broad);
            } else if (mt == 10.0) { col *= 1.0 - fine * 0.25 * smoothstep(0.5, 0.2, abs(q.x));   // a leaf: its rib
            } else if (mt == 13.0) {   // (NOTES 489) a toad's hide: beads of all sizes, lit on top and dark at the foot, close here and few there
              vec2 c = q * vec2(0.62, 0.54); c.x += 0.5 * mod(floor(c.y), 2.0); vec2 id = floor(c), f = fract(c) - 0.5; vec3 h = vec3(fract(sin(dot(id, vec2(12.9898, 78.233)) + sd) * 43758.5453), fract(sin(dot(id, vec2(39.346, 11.135)) + sd) * 24634.6345), fract(sin(dot(id, vec2(73.156, 52.235)) + sd) * 13758.547));
              f += (h.xy - 0.5) * 0.42; float cl = svn(vec3(q * 0.09, sd + 3.0)), r = 0.09 + 0.24 * h.z * h.z, d = length(f), aa = max(fw.x, fw.y) * 0.6 + 0.02, on = step(0.62 - 0.55 * smoothstep(0.35, 0.65, cl), h.x), dt = smoothstep(r + aa, r - aa * 0.4, d) * on, rg = smoothstep(r + 0.1 + aa, r + 0.02, d) * (1.0 - dt) * on;
              col *= 1.0 + fine * (dt * (0.08 + 0.12 * clamp(f.y / r, -1.0, 1.0)) - rg * 0.1) + broad * (smoothstep(0.55, 0.6, cl) - smoothstep(0.42, 0.37, cl)) * 0.07; col = mix(col, col * 1.2 + 0.015, smoothstep(0.86, 0.94, ed) * 0.22 * broad);
            } else if (mt == 14.0) {   // scales in rows, each lapping over the next, a light rim and the shade under it
              vec2 c = vec2(q.x * 0.5, q.y * 0.56); float w = fract(c.y), i = floor(c.y), x = fract(c.x + 0.5 * mod(i, 2.0)) - 0.5, b = 0.92 - 2.2 * x * x, x2 = fract(c.x + 0.5 * mod(i + 1.0, 2.0)) - 0.5, aa = max(fw.x, fw.y) * 0.5 + 0.03; bool up2 = w > b; float e = up2 ? w - b : b - w, k = up2 ? i + 1.0 : i, id = fract(sin((floor(c.x + 0.5 * mod(k, 2.0)) * 12.9898 + k * 78.233) + sd) * 43758.5453);
              col *= 1.0 + fine * ((id - 0.5) * 0.2 + (up2 ? -0.42 * smoothstep(0.3, 0.02, e) : 0.26 * smoothstep(0.14 + aa, 0.05, e))) + broad * (id - 0.5) * 0.06; col = mix(col, col * 1.2 + 0.02, smoothstep(0.86, 0.94, ed) * 0.5 * broad);
            } else if (mt == 15.0) {   // a petal: veins that run out from its foot, a paler edge
              float f = abs(fract(q.x * 0.42 + (svn(vec3(q.y * 0.06, sd, 1.0)) - 0.5) * 0.9) - 0.5), v = smoothstep(0.09 + fw.x * 0.42, 0.02, 0.5 - f); col *= 1.0 - fine * 0.17 * v; col *= 1.0 + broad * (svn(vec3(q.x * 0.12, q.y * 0.07, sd + 5.0)) - 0.5) * 0.12; col = mix(col, col * 1.12 + 0.03, smoothstep(0.8, 0.95, ed) * 0.7 * broad);
            } else if (mt == 16.0) {   // (NOTES 501) hewn stone: the short strokes of a toothed chisel, each patch of them its own way; a pit here and there, a vein, worn pale along the edges
              #ifdef LX_HEWN   // (NOTES 525) a statue is worked as the walls round it are, whatever its size: along its own grain the strokes ran as long as planks
                { vec3 hn = normalize(vN), an = normalize(vHn); if (!gl_FrontFacing) hn = -hn; float a = floor(atan(an.z, an.x) * 1.2732 + 0.5) * 0.7854; col = dressFace(col, vHp, hn, abs(an.y) > 0.72 ? vHp.xz : vec2(dot(vHp.xz, vec2(-sin(a), cos(a))), vHp.y), 30.0, fract(sd * 0.0737 + 0.11), distance(vW, cameraPosition)); }
              #else
              float pa = svn(vec3(q * 0.055, sd + 2.0)), an = floor(pa * 6.0) * 0.9 + sd * 0.37; vec2 r = vec2(cos(an) * q.x - sin(an) * q.y, sin(an) * q.x + cos(an) * q.y); vec2 fr = vec2(abs(cos(an)) * fw.x + abs(sin(an)) * fw.y, abs(sin(an)) * fw.x + abs(cos(an)) * fw.y); float ok = 1.0 - smoothstep(0.24, 0.62, fr.x);
              float x = r.x * 0.8 + (svn(vec3(r.y * 0.06, sd, 1.5)) - 0.5) * 0.9, id = floor(x + 0.5), f = x - id, aa = fr.x * 0.8 + 0.03, on = svn(vec3(id * 3.7 + sd, r.y * 0.17, 3.0)), cw = 0.2 * smoothstep(0.46, 0.76, on), cr = cw > 0.0 ? smoothstep(cw + aa, cw - aa * 0.2, abs(f)) * smoothstep(0.46, 0.56, on) : 0.0, lp = smoothstep(cw + 0.16 + aa, cw + 0.04, f) * step(0.0, f) * (1.0 - cr) * smoothstep(0.5, 0.6, on);
              float pit = svn(vec3(q * 0.62, sd + 9.0)), vn = svn(vec3(q.x * 0.06 + q.y * 0.03, q.y * 0.045 - q.x * 0.02, sd + 14.0)), pc = svn(vec3(q * 0.028, sd + 21.0)); col *= 1.0 + ok * (0.06 * lp - 0.13 * cr) + broad * ((pc - 0.5) * 0.2 - 0.12 * smoothstep(0.24, 0.16, pit)) + broad * 0.1 * smoothstep(0.03, 0.01, abs(vn - 0.52));
              #endif
              float k = ed + (svn(vec3(q * 0.3, sd + 31.0)) - 0.5) * 0.4; col = mix(col, col * vec3(1.2, 1.18, 1.12) + 0.03, smoothstep(0.84, 0.94, k) * 0.75 * broad);
            } else if (mt == 17.0) {   // (NOTES 501) brass, beaten: dents that catch the light, brighter the more it looks at a lamp
              vec2 c = q * vec2(0.3, 0.27) + vec2(svn(vec3(q * 0.09, sd)), svn(vec3(q * 0.09, sd + 8.0))) * 1.7; c.x += 0.5 * mod(floor(c.y), 2.0); vec2 id = floor(c), f = fract(c) - 0.5; float h = fract(sin(dot(id, vec2(12.9898, 78.233)) + sd) * 43758.5453), h2 = fract(sin(dot(id, vec2(39.346, 11.135)) + sd) * 24634.6345); f += (vec2(h, h2) - 0.5) * 0.4; vec3 vv = normalize(cameraPosition - vW), rr = reflect(-vv, normalize(vN)); float s1 = smoothstep(0.62, 0.98, dot(rr, normalize(vec3(0.34, 0.8, 0.5)))), s2 = smoothstep(0.7, 0.99, dot(rr, normalize(vec3(-0.6, 0.35, -0.7))));
              col *= 0.8 + 0.3 * smoothstep(-0.5, 0.8, rr.y) + fine * (h - 0.5) * 0.08 + fine * 0.07 * smoothstep(0.5, 0.2, length(f)); col += vec3(0.42, 0.33, 0.16) * (s1 * 0.85 + s2 * 0.4); col = mix(col, col * 1.3 + 0.05, smoothstep(0.84, 0.94, ed) * 0.75 * broad);
            } else if (mt == 18.0) {   // (NOTES 507) glazed china: a net of fine cracks with the years in it, the paint not quite even under the glaze, chipped to the clay along its edges, and the sky and the sun on it
              vec2 c = q * 0.40 + sd * 0.13, p0 = floor(c), f = fract(c); float d1 = 9.0, d2 = 9.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), id = p0 + g; vec2 o = vec2(fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453), fract(sin(dot(id, vec2(269.5, 183.3))) * 43758.5453)); float d = length(g + o * 0.9 - f); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
              float cr = smoothstep(0.045 + px * 0.22, 0.012, d2 - d1) * fine * smoothstep(0.36, 0.6, svn(vec3(q * 0.07, sd + 12.0))); vec3 vv = normalize(cameraPosition - vW), nn = normalize(vN), rr = reflect(-vv, nn); float fr = pow(1.0 - clamp(dot(vv, nn), 0.0, 1.0), 3.0);
              col *= 0.95 + 0.10 * svn(vec3(q * 0.16, sd + 2.0)) * broad; col = mix(col, col * vec3(0.60, 0.48, 0.42), cr * 0.8); float k = ed + (svn(vec3(q * 0.55, sd + 31.0)) - 0.5) * 0.5, mx = max(col.r, max(col.g, col.b)); col = mix(col, vec3(0.80, 0.47, 0.31) * (0.30 + 0.72 * mx), smoothstep(1.075, 1.11, k) * 0.9 * broad);
              chn = smoothstep(0.952, 0.968, dot(rr, sunDir)) * 0.75 + smoothstep(0.86, 0.95, dot(rr, sunDir)) * 0.07; col = mix(col, vec3(0.80, 0.92, 1.0), fr * 0.34 * smoothstep(-0.1, 0.5, rr.y)); col += vec3(0.10, 0.12, 0.14) * smoothstep(0.52, 0.60, rr.y) * smoothstep(0.86, 0.80, rr.y) * smoothstep(-0.7, 0.4, rr.x);
            } else if (mt == 19.0) {   // (NOTES 507) cast gold: the sky over it, the ground under it and the sun are in it, a little out of true; dull in the hollows, and worn along its edges to the red it was laid on
              float w1 = svn(vec3(q * 0.11, sd)), w2 = svn(vec3(q * 0.36, sd + 5.0)); vec3 vv = normalize(cameraPosition - vW), nn = normalize(normalize(vN) + (vec3(w1, svn(vec3(q * 0.11, sd + 19.0)), w2) - 0.5) * 0.30 * broad), rr = reflect(-vv, nn); float sp = dot(rr, sunDir), mx = max(col.r, 0.05);
              col *= 0.72 + 0.38 * smoothstep(-0.7, 0.7, rr.y); col = mix(col, col * vec3(1.03, 0.78, 0.52), smoothstep(0.05, -0.75, rr.y) * 0.6); col += vec3(0.20, 0.155, 0.08) * mx * smoothstep(0.15, 0.5, rr.y) * smoothstep(0.96, 0.66, rr.y); chn = (smoothstep(0.905, 0.955, sp) * 0.85 + smoothstep(0.55, 0.9, sp) * 0.20) * smoothstep(0.1, 0.5, mx);
              col *= 1.0 - fine * 0.13 * smoothstep(0.60, 0.70, w2) - broad * 0.10 * smoothstep(0.42, 0.30, w1); float k = ed + (svn(vec3(q * 0.55, sd + 31.0)) - 0.5) * 0.5; col = mix(col, col * 1.22 + 0.05, smoothstep(0.80, 0.92, ed) * 0.55 * broad); col = mix(col, vec3(0.45, 0.24, 0.11) * (0.35 + 0.75 * mx), smoothstep(1.155, 1.20, k) * 0.85 * broad);
            } else if (mt == 20.0) {   // a cut stone set in it
              vec3 vv = normalize(cameraPosition - vW), nn = normalize(vN), rr = reflect(-vv, nn); float nv = clamp(dot(vv, nn), 0.0, 1.0), sp = dot(rr, sunDir); col = col * (0.45 + 0.80 * (1.0 - nv) + 0.28 * smoothstep(0.0, 0.8, rr.y)) + col * 0.7 * smoothstep(0.35, 0.95, dot(refract(-vv, nn, 0.66), sunDir)); chn = smoothstep(0.93, 0.97, sp) + smoothstep(0.7, 0.93, sp) * 0.12;
            } else if (mt == 12.0) { float r = length(q) + (svn(vec3(q * 0.4, sd)) - 0.5) * 1.1, w = abs(fract(r * 0.62) - 0.5); col *= 1.0 - fine * 0.3 * smoothstep(0.32, 0.44, w); col = mix(col, col * 0.6, smoothstep(0.78, 0.86, ed + (svn(vec3(q * 0.7, sd + 3.0)) - 0.5) * 0.2) * broad); } }   // sawn or broken across: rings, and the bark round it
        #endif
        if (uGlow <= 0.0) col = gradeCol(col, fogColor);   // lights keep their colour; everything painted is graded
        vec3 blightGlow = vec3(0.0), nBend = vec3(0.0); float eyeD = distance(vW, cameraPosition), gloss = chn;
        #ifdef LX_LEAF   // (NOTES 364) a crown is leaves, not a green balloon: dabs of leaf each its own shade, dark between, ragged at the outline
        if (vKind > 0.5 && vKind < 1.5) {
          float ls = 1.0 + clamp((vKind - 1.0) * 20.0, 0.0, 9.0), eL = eyeD / ls;   // (NOTES 523) how much bigger than a tree's its leaves are
          #ifdef LX_LEAFM   // (NOTES 456) a crown that walks about takes its leaves with it
            vec3 lW = vP / ls;
          #else
            vec3 lW = vW / ls;
          #endif
          float near = 1.0 - smoothstep(2600.0, 5200.0, eL); if (near > 0.0) { vec2 lf = scell(lW * vec3(0.034, 0.042, 0.034));
          float gap = smoothstep(0.42, 0.72, lf.x); float r = abs(dot(normalize(vN), normalize(cameraPosition - vW)));
          if (r < 0.36 * near * smoothstep(0.3, 0.62, lf.x) + 0.05 * near) discard;
          col *= mix(1.0, (0.84 + 0.34 * lf.y) * (1.0 - 0.3 * gap), (0.35 + 0.65 * near) * mix(0.45, 1.0, uArt.y));
          col = mix(col, col * vec3(1.16, 1.06, 0.7), step(0.82, lf.y) * 0.6 * near);
          nBend = (vec3(sh31(vec3(lf.y, 1.7, 4.1)), sh31(vec3(lf.y, 7.3, 2.2)), sh31(vec3(lf.y, 3.9, 9.4))) - 0.5) * 0.9 * near; }   // each leaf catches the sun its own way
          else col *= 0.9;
          float cl = 1.0 - smoothstep(500.0, 1300.0, eL); if (cl > 0.0) { vec4 h = vec4(scell(lW * vec3(0.098, 0.118, 0.098) + 4.7), 0.0, 0.0); col *= 1.0 + ((h.y - 0.5) * 0.30 - 0.20 * smoothstep(0.50, 0.74, h.x)) * cl; col = mix(col, col * vec3(1.14, 1.08, 0.72), step(0.80, fract(h.y * 7.3)) * 0.5 * cl); nBend = nBend * (1.0 - 0.35 * cl) + (vec3(sh31(vec3(h.y, 2.7, 5.1)), sh31(vec3(h.y, 8.3, 1.2)), sh31(vec3(h.y, 4.9, 7.4))) - 0.5) * 1.05 * cl; }   // (NOTES 523) and from close by, the leaves of each spray
          float mid = smoothstep(1700.0, 3600.0, eL) * (1.0 - smoothstep(9000.0, 16000.0, eL)); if (mid > 0.0) {   // (NOTES 372) far crowns: the same, in whole sprays of leaf, so a wood across the valley is not a row of smooth lumps
            vec2 lb = scell(lW * vec3(0.0105, 0.0135, 0.0105)); float r2 = abs(dot(normalize(vN), normalize(cameraPosition - vW))); if (r2 < 0.3 * mid * smoothstep(0.34, 0.66, lb.x)) discard;
            col *= mix(1.0, (0.84 + 0.36 * lb.y) * (1.0 - 0.26 * smoothstep(0.42, 0.74, lb.x)), mid); nBend += (vec3(sh31(vec3(lb.y, 1.7, 4.1)), sh31(vec3(lb.y, 7.3, 2.2)), sh31(vec3(lb.y, 3.9, 9.4))) - 0.5) * 0.8 * mid; }
          col *= 0.86 + 0.28 * svn(lW * 0.011 + 3.7);   // whole boughs a step lighter or darker
          { float lm = dot(col, vec3(0.3, 0.6, 0.1)); col *= mix(1.0, 0.42 / max(lm, 0.42), 0.8); }   // (NOTES 523) however light its green, a leaf in the sun is not a lamp
        }
        #endif
        #ifdef LX_WATER   // slow bands of ripple, the sky in it at a low angle, glints toward the sun, a pale line where it meets the bank
        if (vKind > 0.3) {
          float w = smoothstep(0.3, 1.2, vKind), t = uSurf.w; vec2 q = vW.xz * 0.011;
          float a1 = svn(vec3(q * vec2(1.0, 2.3) + vec2(t * 0.09, t * 0.05), t * 0.12)), a2 = svn(vec3(q * vec2(2.9, 1.4) - vec2(t * 0.12, t * 0.07), 5.0 + t * 0.1)), rp = a1 * 0.6 + a2 * 0.4;
          float ln = smoothstep(0.03, 0.0, abs(rp - 0.52)) + 0.6 * smoothstep(0.02, 0.0, abs(rp - 0.63));
          vec3 vd = normalize(cameraPosition - vW); float fr = pow(1.0 - clamp(vd.y, 0.0, 1.0), 3.0); vec3 sky = mix(mix(fogColor, vec3(0.62, 0.98, 1.36) * dot(fogColor, vec3(0.333)), 0.75), vec3(1.0), 0.08);
          col = mix(col, col * (0.82 + 0.36 * rp), w); col = mix(col, sky, w * (0.1 + 0.44 * fr)); col += sky * ln * w * 0.22 * (1.0 - smoothstep(1800.0, 4200.0, eyeD));
          vec3 nn = normalize(vec3((a1 - 0.5) * 0.5, 1.0, (a2 - 0.5) * 0.5)); gloss = pow(max(dot(reflect(-sunDir, nn), vd), 0.0), 60.0) * w * 0.9;
          float edge = smoothstep(0.35, 0.6, vKind) * (1.0 - smoothstep(0.75, 1.05, vKind)); col = mix(col, vec3(0.86, 0.92, 0.9), edge * (0.35 + 0.25 * sin(t * 1.3 + vW.x * 0.02 + vW.z * 0.017)));
        }
        #endif
        #ifdef LX_FLOOD
        float wa = 1.0;
        { float t = uSurf.w, dep = uLvl - bedAt(vW.xz); if (dep < -3.0) discard; float nr = 1.0 - smoothstep(2200.0, 6500.0, eyeD);
          vec2 wp = vW.xz - vec2(0.0, uTone.w), q = wp * 0.0054; float a1 = svn(vec3(q * vec2(1.0, 2.1) + vec2(t * 0.11, t * 0.05), t * 0.15)), a2 = svn(vec3(q * vec2(2.7, 1.3) - vec2(t * 0.13, t * 0.07), 5.0 + t * 0.12)), a3 = svn(vec3(wp * 0.023 + vec2(t * 0.16, -t * 0.12), t * 0.28)), rp = a1 * 0.6 + a2 * 0.4;
          float ring = 0.0; for (int i = 0; i < 16; i++) { vec4 R = uRip[i]; if (R.w <= 0.0) continue; float r = distance(vW.xz, R.xy), k = 1.0 - R.z; ring += k * smoothstep(7.0 + 9.0 * R.z, 0.0, abs(r - R.w * (0.22 + 0.78 * R.z))) + 0.55 * k * smoothstep(6.0, 0.0, abs(r - R.w * (0.1 + 0.5 * R.z))); }
          float cm = mix(0.1, 0.27, nr); vec3 nn = normalize(vec3((a1 - 0.5) * cm + (a3 - 0.5) * 0.12 * nr, 1.0, (a2 - 0.5) * cm - (a3 - 0.5) * 0.1 * nr)), vd = normalize(cameraPosition - vW), rr = reflect(-vd, nn); float fr = pow(1.0 - clamp(dot(vd, nn), 0.0, 1.0), 3.0);
          vec3 sky = mix(fogColor * 1.04, uTop, smoothstep(0.03, 0.55, abs(rr.y)));
          vec3 deep = vec3(0.07, 0.165, 0.17) * uTone.rgb, mid = vec3(0.15, 0.28, 0.225) * uTone.rgb, shal = vec3(0.36, 0.38, 0.23) * uTone.rgb; vec3 base = mix(mix(shal, mid, smoothstep(6.0, 66.0, dep)), deep, smoothstep(50.0, 230.0, dep));
          base *= 0.9 + (0.12 * smoothstep(0.45, 0.49, rp) + 0.1 * smoothstep(0.57, 0.61, rp)) * (0.35 + 0.65 * nr);
          float refl = 0.08 + 0.72 * fr, ln = (smoothstep(0.02, 0.0, abs(rp - 0.53)) + 0.6 * smoothstep(0.014, 0.0, abs(rp - 0.63))) * (1.0 - smoothstep(1300.0, 5200.0, eyeD));
          // where it meets the land: a pale edge, and a second line that comes and goes
          float ed = dep + (a3 - 0.5) * 18.0, br = 5.0 * sin(t * 0.8 + a1 * 11.0), foam = clamp(smoothstep(9.0, 5.0, ed) + 0.6 * smoothstep(4.5, 1.5, abs(ed - 21.0 - br)) + min(1.0, ring) * 0.8, 0.0, 1.0);
          col = base * (1.0 - refl); blightGlow += sky * (refl + ln * 0.16) * 0.92; col = mix(col, vec3(0.92, 0.9, 0.82), foam * 0.72); blightGlow *= 1.0 - foam * 0.6;
          gloss = pow(max(dot(rr, sunDir), 0.0), 120.0) * 1.3 + pow(max(dot(rr, sunDir), 0.0), 12.0) * 0.26;
          wa = clamp(max(mix(0.5, 0.985, smoothstep(0.0, 110.0, dep)), max(foam * 0.85, 0.3 + fr)), 0.0, 1.0) * smoothstep(-3.0, 1.0, dep); }
        #endif
        #ifdef LX_SURF
        if (uGlow <= 0.0) {
          #ifdef LX_LEAFM   // (NOTES 472) what moves takes its grain with it
            vec3 sW = vP;
          #else
            vec3 sW = vW;
          #endif
          // painted, not printed: broad patches a step lighter or darker, and each small piece its own shade (NOTES 200)
          float m = svn(sW * 0.0045) * 0.65 + svn(sW * 0.017 + 3.1) * 0.35;
          col *= 1.0 + (smoothstep(0.4, 0.44, m) * 0.5 + smoothstep(0.56, 0.6, m) * 0.5 - 0.5) * 0.09 * uSurf.x;
          col *= 1.0 + (vJ - 0.5) * 0.09 * uSurf.y;
          // (NOTES 364) up close each surface is what it is made of: turf, trodden earth with stones in it, sawn grain, chipped stone
          float fine = (1.0 - smoothstep(900.0, 2600.0, eyeD)) * uArt.y;
          #ifdef LX_OLDGRAIN   // (NOTES 523) uArt.y is 0.06: this came to one part in a hundred and cost a fifth of every picture
          #ifdef LX_LEAF
            if (vKind > 0.5) fine = 0.0;
          #endif
          { float far = uArt.y * smoothstep(700.0, 1700.0, eyeD) * (1.0 - smoothstep(7000.0, 12000.0, eyeD));   // (NOTES 372) great trunks and dark timber keep their furrows from afar
            if (far > 0.0 && col.r > col.g * 1.12 && col.g > col.b * 1.08 && col.r < 0.44 && abs(vN.y) < 0.5) { float gf = svn(vec3(sW.x * 0.021, sW.y * 0.0026, sW.z * 0.021)); col *= 1.0 + far * (smoothstep(0.52, 0.66, gf) * 0.2 - smoothstep(0.09, 0.0, abs(gf - 0.46)) * 0.3); } }
          if (fine > 0.0) {
            float mxc = max(col.r, max(col.g, col.b)), mnc = min(col.r, min(col.g, col.b)), sat = (mxc - mnc) / max(mxc, 1e-3);
            bool green = col.g > col.r * 1.04 && col.g > col.b * 1.15, up = vN.y > (vGr > 0.5 ? 0.8 : 0.94), brown = !green && col.r >= col.g && col.g > col.b * 1.12;
            #ifdef LX_COINS
              if (vGr > 0.5) fine = 0.0;
            #endif
            if (up && vGr > 0.5) {
              if (green) { vec2 gc = scell2(vec2(sW.x * 0.045 + sW.z * 0.012, sW.z * 0.03 - sW.x * 0.009)); col *= 1.0 + ((gc.y - 0.5) * 0.12 - smoothstep(0.45, 0.75, gc.x) * 0.07) * fine; }
              else { vec3 sq = vec3(sW.x, 0.0, sW.z) * 0.0165; sq += (svn(sq * 7.0) - 0.5) * 0.16; vec2 st = scell2(sq.xz); float r = 0.06 + 0.13 * fract(st.y * 13.7), on = step(0.8, st.y) * fine;   // stones trodden into it, lit on top and dark at the foot
                col = mix(col, col * 0.66, on * (1.0 - smoothstep(r + 0.03, r + 0.09, st.x))); col = mix(col, vec3(dot(col, vec3(0.4, 0.4, 0.2))) * 1.35 + 0.03, on * (1.0 - smoothstep(r - 0.02, r + 0.01, st.x)));
                float gr = svn(vec3(sW.x * 0.021 + sW.z * 0.013, 0.0, sW.z * 0.024 - sW.x * 0.011)) * 0.6 + svn(vec3(sW.x * 0.05 - sW.z * 0.031, 3.0, sW.z * 0.047 + sW.x * 0.029)) * 0.4; col *= 1.0 + (smoothstep(0.42, 0.47, gr) * 0.5 + smoothstep(0.55, 0.6, gr) * 0.5 - 0.5) * 0.12 * fine; }
            } else if ((brown || (!green && col.r > col.b * 1.04 && mxc < 0.42)) && sat > 0.28 && mxc < 0.72) {   // timber: long grain, a ring here and there
              vec3 q = up ? vec3(sW.x * 0.02, sW.y * 0.1, sW.z * 0.16) : vec3(sW.x * 0.14, sW.y * 0.016, sW.z * 0.14); float gr = svn(q), g2 = svn(q * 2.7 + 5.0);
              col *= 1.0 - (smoothstep(0.035, 0.0, abs(gr - 0.5)) * 0.16 + step(0.66, g2) * 0.07) * fine;
            } else if (sat < 0.3 && mxc > 0.03) {   // stone and plaster: pits and pale chips
              float c1 = svn(sW * 0.07), c2 = svn(sW * 0.19 + 11.0); col *= 1.0 - (smoothstep(0.62, 0.66, c1) * step(0.45, c2) * 0.1 - smoothstep(0.7, 0.74, c2) * 0.06) * fine;
            }
          }
          #endif
          vec3 bfw = fwidth(sW); if (uSurf.z > 0.0) {   // (NOTES 525) the Blight creeps over the room: a felt of mould that ends in tufts, damp ground inside it, caps standing in that, threads that glow. Each dab of it is one colour and has an edge (it was a smear with a ring round it)
            float m0 = blightAt(sW), th = 1.0 - 0.6 * uSurf.z; if (m0 > th - 0.035) {
              float px = max(bfw.x, max(bfw.y, bfw.z)), nr = 1.0 - smoothstep(6.0, 15.0, px); vec4 k = nr > 0.0 ? scellv(sW * 0.031) : vec4(0.0, 0.0, 0.0, 0.5); vec3 up = normalize(sunDir * 0.7 + vec3(0.0, 0.8, 0.0));
              float d = mix(m0, (nr > 0.0 && m0 < th + 0.075 ? blightAt(sW + k.xyz / 0.031) : m0) + (k.w - 0.5) * 0.014, nr) - th - 0.3 * smoothstep(0.075, 0.04, max(col.r, max(col.g, col.b))), inn = mix(smoothstep(0.0, 0.012, d), step(0.0, d), nr), rim = mix(1.0 - smoothstep(0.022, 0.04, d), step(d, 0.016 + 0.018 * fract(k.w * 7.3)), nr);
              if (inn > 0.0) {
                float cu = clamp(dot(-k.xyz, up), -0.6, 0.6) * nr, lum = dot(col, vec3(0.36, 0.46, 0.18));
                vec3 felt = mix(uBlFlesh * 0.60, vec3(lum), 0.28) * (0.92 + 0.34 * (k.w - 0.5) * nr + cu * 0.55), wet = (col * 0.56 + uBlCap * 0.05) * (1.0 + (k.w - 0.5) * 0.22 * nr + cu * 0.16);
                col = mix(col, mix(wet, felt, rim), inn * mix(0.92, 0.80, rim)); nBend += -k.xyz * mix(0.10, 0.40, rim) * nr * inn;
                float nc = d > 0.012 ? 1.0 - smoothstep(4.0, 11.0, px) : 0.0; if (nc > 0.0) {   // (what is dear is only worked out where it can be seen)
                  // threads, all of one width, deep inside it
                  float ra = svn(sW * 0.0105 + 11.0) - 0.5, rd = abs(ra) / max(fwidth(ra), 1e-5) * px, on = smoothstep(0.075, 0.085, d) * step(abs(ra), 0.10) * nc; if (on > 0.0) { col *= 1.0 - 0.30 * (1.0 - smoothstep(3.6, 4.4 + px, rd)) * on; blightGlow = uBlGlow * (1.0 - smoothstep(1.5, 1.9 + px * 0.8, rd)) * on * (0.42 + 0.22 * sin(uSurf.w * 2.2 + m0 * 40.0)); }
                  // caps: a ball let into the ground, dark where it stands, lit on the side to the sun, with a few pale spots
                  vec4 c = scellv(sW * 0.0135 + 3.3); float cx = length(c.xyz), r = 0.17 + 0.20 * fract(c.w * 5.7); if (c.w > 0.38 && cx < r + 0.05 && blightAt(sW + c.xyz / 0.0135) - th > 0.045) { float e = px * 0.0135; vec3 cn = -c.xyz / r; float h = clamp(dot(cn, up), -1.0, 1.0), in_ = 1.0 - smoothstep(r - e, r, cx);
                    vec3 cap = max(uBlCap, vec3(0.17)) * (0.92 + 0.42 * h) * (0.9 + 0.3 * fract(c.w * 23.1)); if (in_ > 0.0) { vec4 sp = scellv(c.xyz * 9.0 / (r * 4.0) + c.w * 40.0); cap = mix(cap, uBlFlesh * (0.95 + 0.25 * h), (1.0 - smoothstep(0.21, 0.21 + e * 6.0, length(sp.xyz))) * step(0.42, sp.w) * smoothstep(r * 0.98, r * 0.86, cx)); }
                    cap *= 1.0 - 0.45 * smoothstep(r - 0.035, r, cx); col = mix(col * mix(1.0, 0.55, (1.0 - smoothstep(r, r + 0.05, cx)) * nc), cap, in_ * nc); nBend = mix(nBend, cn * 0.75, in_ * nc); blightGlow *= 1.0 - in_ * nc; } }
              } }
          }
        }
        #endif
        vec3 n = normalize(vN);
        if (!gl_FrontFacing) n = -n;
        #ifdef LX_WALL
          nBend += wallB;
        #endif
        #ifdef LX_BRICKS
          nBend += brickB;
        #endif
        #if defined(LX_ROCK) || defined(LX_PAINT) || defined(LX_BARK) || defined(LX_CUT) || defined(LX_HEWN)
          nBend += rockB;
        #endif
        n = normalize(n + nBend);   // two-sided cloth, and sculpted shapes lit the same whichever way they are wound
        #ifdef LX_HIDE
          vec3 hideGlow = vec3(0.0); { vec3 q = vP * uHide.x; float mid = svn(q * 6.0);
            #ifndef LX_CARVE   // (NOTES 523) a carved one has its own grain: what came to nothing is not worked out any more
              float big = svn(q * 1.7 + 2.0), sm = svn(q * 19.0); col *= mix(1.0, 0.76 + 0.26 * big + 0.16 * mid + 0.1 * sm, 0.3); n = normalize(n + (vec3(svn(q * 8.0), svn(q * 8.0 + 17.0), svn(q * 8.0 + 31.0)) - 0.5) * 0.1);
            #endif
            #ifdef LX_CARVE
            if (uVein.r + uVein.g + uVein.b > 0.001)
            #endif
            { float a = abs(svn(q * 2.3 + (mid - 0.5) * 0.5 + 7.0) * 2.0 - 1.0), on = smoothstep(0.5, 0.72, svn(q * 0.9 + 3.0)), pulse = 0.45 + 0.55 * sin(uSurf.w * 1.6 - (vP.y + vP.z * 0.6) * uHide.x * 3.0); float vein = smoothstep(0.07, 0.015, a) * on; hideGlow = uVein * vein * (0.35 + 0.65 * max(0.0, pulse)) * (1.0 - smoothstep(0.55, 0.8, max(col.r, max(col.g, col.b)))); col *= 1.0 - 0.35 * smoothstep(0.16, 0.05, a) * on * HIDE_N; } }
        #endif
        float ndl = dot(n, sunDir);
        float band = smoothstep(-0.03, 0.07, ndl);
        #ifdef LX_CLOTH   // (NOTES 369) a gnome up close: cloth, felt and hair. Cloudy wear, fibres running down it, a soft turn from light to shade, fuzz at the edge
          {
            #ifdef LX_OLDGRAIN
            float dc = distance(cameraPosition, vW), fine = (1.0 - smoothstep(260.0, 700.0, dc)) * uArt.y;
            col *= mix(1.0, 0.9 + 0.13 * svn(vP * 0.11 + 3.0) + 0.09 * svn(vP * 0.4), uArt.y);
            if (fine > 0.0) col *= 1.0 + fine * ((svn(vec3(vP.x * 1.1, vP.y * 0.2, vP.z * 1.1)) - 0.5) * 0.17 + (svn(vP * 2.6) - 0.5) * 0.12);
            #endif
            band = smoothstep(-0.16, 0.2, ndl); float fz = 1.0 - max(0.0, dot(n, normalize(cameraPosition - vW))); col *= 1.0 + 0.32 * fz * fz * fz; }
        #endif
        if (uLx.y > 0.0 && band > 0.0) {   // the sun's own shadows: hard-edged, and tinted like every other shaded face
          float e1, e2 = 0.0, lit = shLook(uShMap, uShMat, vW + n * 3.0, 0.0012, e1);
          if (e1 > 0.4) lit = mix(lit, shLook(uShMap2, uShMat2, vW + n * 9.0, 0.0022, e2), smoothstep(0.4, 0.49, e1));          // the close map hands over to the wide one before its own edge
          lit = mix(lit, 1.0, smoothstep(0.4, 0.49, e2));                  // and the wide one fades out, far off, instead of stopping at a line
          band *= mix(1.0, lit, uLx.y);
        }
        if (uSweep.x > 0.0 && band > 0.0) { float sz = vW.z + uSweep.y, sq = sin(sz * 0.0019 + vW.x * 0.0008) * 0.5 + sin(sz * 0.0043 - vW.x * 0.0021 + 1.3) * 0.34 + sin(sz * 0.00093 + 2.0) * 0.36 + sin(sz * 0.0101 + vW.x * 0.006) * 0.14; band *= 1.0 - uSweep.x * smoothstep(0.0, 0.16, sq + uSweep.z); }   // (NOTES 472)
        vec3 c = mix(col * shadowTint.rgb, col * litTint.rgb, band);
        float top = clamp((n.y - 0.55) / 0.35, 0.0, 1.0);
        c *= mix(1.0, litTint.a, top * band);
        c *= mix(shadowTint.a, 1.0, clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
        if (uArt.x > 0.5 && uGlow <= 0.0) c = artLight(col, n, ndl, band, litTint.rgb * mix(1.0, litTint.a, top), shadowTint.rgb * shadowTint.a, normalize(cameraPosition - vW), FIG);
        #ifdef LX_HIDE   // (NOTES 370) a Behemoth's hide: mottled, pitted, veins with light moving in them, wet where it is wet, and an edge of light that lifts it off the dark
          { vec3 V = normalize(cameraPosition - vW); float fr = pow(1.0 - max(0.0, dot(n, V)), 2.6); c += (litTint.rgb * 0.34 + fogColor * 0.5) * (col * 1.4 + 0.06) * fr * 1.5 * uHide.z;
            if (uLamp.w > 0.0) { float lk = 1.0 - smoothstep(uLampC.w * 0.45, uLampC.w, distance(vP, uLamp.xyz)); c += (col * 0.85 + 0.12) * uLampC.rgb * lk * uLamp.w * (0.55 + 0.45 * max(0.0, dot(n, V))); }
            c += hideGlow; if (uHurt.w > 0.0) c = mix(c, uHurt.rgb, uHurt.w); else c += uHurt.rgb * fr * -2.2 * uHurt.w;
            if (uHide.y > 0.0) { float sp = pow(max(0.0, dot(n, normalize(V + vec3(0.25, 0.85, 0.35)))), 36.0); c += (litTint.rgb * 0.6 + fogColor * 0.4) * smoothstep(0.35, 0.65, sp) * 0.4 * uHide.y; } }
        #endif
        #ifdef LX_METAL   // (NOTES 369) bare metal shows what is round it: ground below, the pale far air, one bright band of sky
          { vec3 r = reflect(normalize(vW - cameraPosition), n); float up = r.y; vec3 sky = mix(fogColor * 1.05 + 0.08, litTint.rgb * vec3(0.55, 0.62, 0.76), smoothstep(0.1, 0.95, up)), env = mix(mix(vec3(0.17, 0.155, 0.13), vec3(0.42, 0.37, 0.3), smoothstep(-0.9, -0.05, up)), sky, smoothstep(-0.1, 0.12, up));
            env += vec3(0.75, 0.72, 0.66) * smoothstep(0.3, 0.36, up) * (1.0 - smoothstep(0.5, 0.6, up)) * (0.35 + 0.65 * band); vec3 tint = mix(vec3(0.5), col / max(0.06, max(col.r, max(col.g, col.b))), 0.75);
            c = mix(c, (col * 0.75 + tint * 0.11) * env * mix(shadowTint.rgb, litTint.rgb, 0.35 + 0.65 * band) * 1.35, uKnob.z * 0.75 * mix(0.35, 1.0, uArt.y)); }
        #endif
        c += col * lxBounce(n, band, fogColor);
        if (uSea.x > 0.0 && uGlow <= 0.0) c += col * litTint.rgb * seaNet(vW, n, sunDir) * band;   // (NOTES 596)
        #ifdef LX_HEWN
          if (vMat > 25.5 && uGlow <= 0.0) c += col * litTint.rgb * vec3(1.08, 1.0, 0.50) * (0.44 * smoothstep(0.05, -0.75, ndl) + 0.06);   // (NOTES 579) 26, a leaf or a petal: thin enough for the sun to come through from behind
        #endif
        if (uGlow <= 0.0) c += col * lxLocal(n, vW);   // lamps, fires and flashes light what is near them
        #ifdef LX_RIM
          if (uGlow <= 0.0) c += lxRim(n, vW, col, litTint.rgb);
        #endif
        #ifdef LX_CLOTH   // (NOTES 510) pale skin and white wool keep their shape in the full sun instead of burning out
          if (uGlow <= 0.0) c = keepShape(c);
        #endif
        #ifndef LX_SURF
          if (uGlow > 1.05 && uGlow < 1.15) { vec3 V = normalize(cameraPosition - vW); float fc = abs(dot(n, V)); col *= mix(vec3(0.80, 0.66, 0.58), vec3(1.10, 1.08, 1.04), smoothstep(0.10, 0.85, fc)); }   // (NOTES 525) what burns in a level is lightest where one looks into it
        #endif
        c += col * uGlow + blightGlow + litTint.rgb * gloss * band;
        if (uGlow > 0.0) { float mg = max(c.r, max(c.g, c.b)); if (mg > 1.0) c = mix(c / mg, vec3(1.0), min(0.4, (mg - 1.0) * 0.28)); }   // (NOTES 522) what is alight goes to white by its own colour: a flame ran to yellow and green, one channel after the other
        float f = fogAmount(vW) * clamp(1.0 - uGlow * 0.2, 0.0, 1.0);
        vec3 fc = fogColor;
        if (uLx.w > 0.0) {   // mist lies low and thickens with distance; looking toward the sun the air takes its warmth
          vec3 vd = vW - cameraPosition; float dist = length(vd); vd /= max(dist, 1.0);
          float low = clamp((uMist.x - vW.y) / uMist.y, 0.0, 1.0) * clamp(dist / uMist.z, 0.0, 1.0);
          f = clamp(f + low * uMist.w * uLx.w * clamp(1.0 - uGlow * 0.3, 0.0, 1.0), 0.0, 1.0);
          fc = mix(fogColor, fogColor * 0.6 + litTint.rgb * 0.55, pow(max(dot(vd, sunDir), 0.0), 3.0) * 0.7 * uLx.w);
          if (uSea.x > 0.0) fc = mix(fogColor, uSeaC, smoothstep(-0.05, 0.95, vd.y));
        }
        gl_FragColor = vec4(mix(c, fc, f), 1.0);
        #ifdef LX_FLOOD
          gl_FragColor.a = wa;
        #endif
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

export class SpriteBatch {
  constructor(scene, kind, atlas, capacity, renderOrder = 0) {
    this.capacity = capacity;
    // (NOTES 606) all about one lies together (its place 16, its picture 4, its tint 4, its light 4), and only as many as there are go to the card: it was four lists, each sent whole, over a megabyte for every picture
    const geo = PLANE.clone(), buf = this.buf = new THREE.InstancedInterleavedBuffer(new Float32Array(capacity * 28), 28), at = (n, o) => new THREE.InterleavedBufferAttribute(buf, n, o); buf.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('iUV', at(4, 16)); geo.setAttribute('iTint', at(4, 20)); geo.setAttribute('iFx', at(4, 24));
    this.mesh = new THREE.InstancedMesh(geo, spriteMaterial(kind, Atlas.tex[atlas]), 1); { const A = this.mesh.instanceMatrix = at(16, 0); A.dispose = () => {}; }   // (three.js throws an instanced mesh's own list away with it: this one goes with the shape)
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
    const i = this.n++, D = this.buf.array; let o = i * 28; const rx = right.x, ry = right.y, rz = right.z, ux = up.x, uy = up.y, uz = up.z;
    D[o] = rx * w; D[o + 1] = ry * w; D[o + 2] = rz * w; D[o + 3] = 0; D[o + 4] = ux * h; D[o + 5] = uy * h; D[o + 6] = uz * h; D[o + 7] = 0; D[o + 8] = ry * uz - rz * uy; D[o + 9] = rz * ux - rx * uz; D[o + 10] = rx * uy - ry * ux; D[o + 11] = 0; D[o + 12] = center.x; D[o + 13] = center.y; D[o + 14] = center.z; D[o + 15] = 1;
    this.rest(D, o + 16, spr, r, g, b, a, flash, noFog, glow); return i;
  }
  pushMatrix(spr, matrix, r = 1, g = 1, b = 1, a = 1, flash = 0, noFog = 0, glow = 0) {
    if (this.n >= this.capacity) return -1;
    const i = this.n++, D = this.buf.array, o = i * 28, e = matrix.elements; for (let k = 0; k < 16; k++) D[o + k] = e[k];
    this.rest(D, o + 16, spr, r, g, b, a, flash, noFog, glow); return i;
  }
  rest(D, o, spr, r, g, b, a, flash, noFog, glow) { const uv = spr.gl || sprite(spr.name).gl; D[o] = uv[0]; D[o + 1] = uv[1]; D[o + 2] = uv[2]; D[o + 3] = uv[3]; D[o + 4] = r; D[o + 5] = g; D[o + 6] = b; D[o + 7] = a; D[o + 8] = flash; D[o + 9] = noFog; D[o + 10] = glow; D[o + 11] = 0; }
  end() { const B = this.buf; this.mesh.count = this.n; if (!this.n) return; B.clearUpdateRanges(); B.addUpdateRange(0, this.n * 28); B.needsUpdate = true; }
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
