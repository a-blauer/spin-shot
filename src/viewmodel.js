// First-person view model (port of UDMHViewModel): chunky 2-tone guns built from toon primitives held in
// gloved hands, rendered in a separate overlay pass. Procedural sway, bob, sprint pose, ADS, spring recoil,
// reload choreography with sound cues, weapon switch, landing dip, slide/wall-run tilt, muzzle flash, shells.
import * as THREE from 'three';
import { toonMaterial, hex, sprite, Atlas, G, SHOULDER } from './render.js';
import { PRIM } from './world.js';
import { URot } from './mapkit.js';
import { buildGun, dressGun, gunFeel } from './guns.js';
import { gripHandParts, cupHandParts, fistParts, clawParts, overHandParts, leftGripParts, stockGrip, STD_GRIP, handMesh, handKey, ringSpots } from './hands.js';
import { GunLife } from './gunlife.js';   // (NOTES 539)
import { GoldGun } from './goldgun.js';
import { paintHand, gloveBits, gloveOver, gloveMetal } from './gloves.js';
import { ringGeo, fingerPlan } from './jewels3d.js';
if (typeof window !== 'undefined') window.__fist = { fistParts, handMesh, handKey };   // tests: look at a hand on its own
import { Meta } from './meta.js';
import { COSMETICS } from './cosmetics.js';
import { SKIN_GLSL } from './gunskins.js';
import { buildCharacter } from './character.js';
import { strainRGB } from './blight.js';
import { FEAT } from './data.js';
import { flashMat } from './fxmat.js';
import { CastFx, BladeTrail, CastArcs, CastEmbers } from './castfx.js';
import { CastArm, SHAPE, NSH } from './casthand.js';
import { LoadHand, LS, poseOf, moved, solidOf, tilt, mirrored } from './loadhand.js';
import { RELOADS } from './reloads.js';
import { CASTS, ROW } from './castmoves.js';
import { MOVES } from './reload_moves.js';
import { SORTS } from './sorts.js';
import { wristHook } from './gear_models.js';
import { chamferBox, chamferRod, markEdges, occlusion, bindOcc, Occ } from './gunlook.js';

const d2r = (d) => d * Math.PI / 180;
const V = (x, y, z) => (y === undefined ? { X: x, Y: x, Z: x } : { X: x, Y: y, Z: z });
const R = (p, y, r) => new URot(p, y, r);
// (NOTES 565) an empty case: a rim, a groove, the body and a mouth you can see into. One unit long, one round
let BRASS = null, HULL = null; const hullGeo = () => HULL || (HULL = new THREE.LatheGeometry([[0, -0.46], [1, -0.46], [1, 0.46], [0.93, 0.5], [0.8, 0.5], [0.78, -0.3], [0, -0.3]].map((p) => new THREE.Vector2(p[0], p[1])), 14)); const brassGeo = () => BRASS || (BRASS = new THREE.LatheGeometry([[0, -0.5], [1.08, -0.5], [1.08, -0.42], [0.86, -0.4], [0.86, -0.34], [1, -0.3], [0.97, 0.5], [0.78, 0.5], [0.76, -0.2], [0, -0.2]].map((p) => new THREE.Vector2(p[0], p[1])), 12));
// view space mapping: UE-local (X fwd, Y right, Z up) -> three camera-local (x right, y up, -z fwd)
const P3a = (a) => [a[1], a[2], -a[0]];   // the same for an array
const P3 = (v) => new THREE.Vector3(v.Y, v.Z, -v.X);
function quatVM(rot) {
  const [a, b, c] = rot.rows;
  const m = new THREE.Matrix4().makeBasis(P3(b), P3(c), P3(a).negate());
  return new THREE.Quaternion().setFromRotationMatrix(m);
}
const ADS_PITCH = -2.5;   // degrees the gun tips down when aimed through an optic
const HAND_LAG = 0.05;   // how long after its mark the hand gets there, in seconds
const ViewScale = 0.31;   // smaller in the frame so the gun does not crowd the view
const HipPos = { X: 37, Y: 14, Z: -16.5 };   // held a little further off, so the gun leaves more of the view
const HIP_BIG = { LMG: [10, 2, -3.5], Launcher: [10, 2, -3.5], Wonder: [8, 1.5, -3], Shotgun: [4, 0.5, -1.5], Sniper: [5, 0.5, -1.5], Rifle: [3, 0, -1], Energy: [4, 0.5, -1.5] };   // the big ones further still
const Metal = hex(0x4C4E5C), MetalDark = hex(0x2A2A33), MetalLight = hex(0x8C90A0), Wood = hex(0x7A4528), WoodLight = hex(0xA8643A);
const Glove = hex(0x4E3324), GloveLight = hex(0x6E4A32), Cuff = hex(0xC9A46A), Sleeve = hex(0xB0603A), SleeveStripe = hex(0xE8C24A), Brass = hex(0xE0A83A);
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// (NOTES 382) motion. A value that follows a target the way a held thing does: it takes up speed, and it arrives. w: how
// quick (per second), z: how damped (1 comes to rest without passing the mark, under 1 passes it a little and settles).
// Worked out exactly for any length of frame, so it looks the same at 30 and at 240 frames a second.
function glide(S, i, target, w, z, dt) {
  const X = S.x, U = S.v, d = X[i] - target, v = U[i];
  if (z >= 0.999) { const e = Math.exp(-w * dt), j = v + w * d; X[i] = target + (d + j * dt) * e; U[i] = (v - w * j * dt) * e; }
  else { const a = z * w, wd = w * Math.sqrt(1 - z * z), e = Math.exp(-a * dt), c = Math.cos(wd * dt), n = Math.sin(wd * dt); X[i] = target + e * (d * c + ((v + a * d) / wd) * n); U[i] = e * (v * c - ((a * v + w * w * d) / wd) * n); }
  return X[i];
}
const gst = (n) => ({ x: new Float64Array(n), v: new Float64Array(n) });
// a smooth line through keyframes [[t, ...values]]: it runs through a point without stopping there, holds still between two
// equal ones and never swings past what the keys say (monotone cubic)
function keyAt(K, t, k) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const g = (q) => K[Math.max(0, Math.min(K.length - 1, q))], val = (q) => g(q)[k] || 0, sl = (q) => (q < 0 || q >= K.length - 1 ? 0 : (val(q + 1) - val(q)) / Math.max(1e-6, g(q + 1)[0] - g(q)[0]));
  const m = (q) => { if (q <= 0 || q >= K.length - 1) return 0; const a = sl(q - 1), b = sl(q); return a * b <= 0 ? 0 : (2 * a * b) / (a + b) * 1.0; };
  const h = Math.max(1e-6, K[i + 1][0] - K[i][0]), u = Math.max(0, Math.min(1, (t - K[i][0]) / h)), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * val(i) + (u3 - 2 * u2 + u) * h * m(i) + (3 * u2 - 2 * u3) * val(i + 1) + (u3 - u2) * h * m(i + 1);
}
const interp = (cur, target, dt, speed) => cur + (target - cur) * Math.min(1, dt * speed);

export const vmSun = { value: new THREE.Vector3(0, 1, 0) };
const matCache = new Map();
const extCache = new Map();
const TAPER = new THREE.CylinderGeometry(0.5, 0.62, 1, 16);   // sleeve: wider toward the elbow (bottom = first point)
const worldMats = new Map();
const flatCache = new WeakMap();
const BOXG = new THREE.BoxGeometry(1, 1, 1);
// View-model shading: the world's two-tone look plus what makes a held object read up close: a second, brighter
// band where a face turns to the light, a hard specular glint on metal, and a cool rim along edges facing away.
const gunInv = { value: new THREE.Matrix4() };
// (NOTES 425) the light held in a casting hand: where it is and its colour. It falls on the hand, the sleeves and the gun.
const CASTP = { value: new THREE.Vector3(0, 0, -1e4) }, CASTC = { value: new THREE.Color(0, 0, 0) };
const CAST_GLSL = SHOULDER + 'uniform vec3 uCastP; uniform vec3 uCastC; vec3 castLight(vec3 n, vec3 w, vec3 base) { vec3 d = uCastP - w; float q = dot(d, d); return (base * 0.9 + 0.05) * uCastC * (0.22 + 1.1 * max(0.0, dot(n, d / sqrt(q + 0.01)))) / (1.0 + q * 0.085); }';
// Infection's growths: a knot, a lit pore, and small mushrooms (stalk, cap, glowing gills underneath)
const LUMP_GEO = new THREE.IcosahedronGeometry(1, 1), PORE_GEO = new THREE.IcosahedronGeometry(1, 0), STALK_GEO = new THREE.CylinderGeometry(1, 1.2, 1, 6), CAP_GEO = new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), GILL_GEO = new THREE.CircleGeometry(1, 8);
// Infection (NOTES 108): one set of uniforms shared by every gun and glove material. uInf grows with the level: first
// thin glowing veins, then round colonies of mould that spread and fruit into tiny caps, in the strain's colours.
const HOTV = new THREE.Vector3(), HOTG = new THREE.Vector3();
const INF = { uHot: { value: new THREE.Vector4(0, 0, 0, 0) }, uHotC: { value: new THREE.Vector4(1, 0.42, 0.1, 14) }, uInf: { value: 0 }, uInfGlow: { value: new THREE.Color(0.77, 1, 0.35) }, uInfCap: { value: new THREE.Color(0.64, 0.26, 0.16) }, uInfFlesh: { value: new THREE.Color(0.89, 0.85, 0.75) }, uInfT: { value: 0 }, uLegT: { value: 0 } };   // uLegT: the legendary finish's clock (NOTES 283)
function gunMaterial(color, glow, metal, grain = 0, disp = null) {   // disp: a gun on show (menus): its own block of cells, and its corners already in the gun's frame
  return new THREE.ShaderMaterial({
    defines: disp ? { DISPLAY: 1 } : {},
    uniforms: { ...INF, uArt: G.art, uLxEye: G.lxEye, uLxEyeDir: G.lxEyeDir, sunDir: vmSun, litTint: G.litTint, shadowTint: G.shadowTint, uColor: { value: color.clone() }, uGlow: { value: glow }, uMetal: { value: metal }, uGunInv: gunInv, uGrain: { value: grain }, uRnd: G.rnd, uOcc: Occ.tex, uOccLo: Occ.lo, uOccInv: Occ.inv, uOccCell: Occ.cell, uOccOn: Occ.on, uCastP: CASTP, uCastC: CASTC, ...(disp || {}) },
    vertexShader: /* glsl */`
      attribute float aEdge; attribute float aAO; attribute vec3 aTint; varying float vE; varying float vA; varying vec3 vTint;
      uniform mat4 uGunInv; varying vec3 vN; varying vec3 vW; varying vec3 vL; varying vec3 vNL;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vL = (uGunInv * w).xyz; vE = aEdge; vA = 1.0 - aAO; vTint = 1.0 - aTint; vN = normalize((vec4(normalMatrix * normal, 0.0) * viewMatrix).xyz); vNL = (uGunInv * vec4(vN, 0.0)).xyz;
        #ifdef DISPLAY
          vL = position; vNL = normal; vW = w.xyz - cameraPosition;
        #endif
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      precision highp sampler3D;
      ${CAST_GLSL}
      uniform sampler3D uRnd; uniform sampler3D uOcc; uniform vec3 uOccLo; uniform vec3 uOccInv; uniform float uOccCell; uniform float uOccOn; varying float vE; varying float vA; varying vec3 vTint; varying vec3 vNL;
      float svn(vec3 x) { vec3 i = floor(x), f = x - i; return texture(uRnd, (i + f * f * (3.0 - 2.0 * f) + 0.5) * 0.015625).r; }
      uniform vec3 uLxEye; uniform vec3 uLxEyeDir; uniform vec4 uArt;
      uniform vec3 sunDir; uniform vec4 litTint; uniform vec4 shadowTint; uniform vec3 uColor; uniform float uGlow; uniform float uMetal; uniform float uGrain;
      uniform vec4 uHot; uniform vec4 uHotC; uniform float uInf; uniform vec3 uInfGlow; uniform vec3 uInfCap; uniform vec3 uInfFlesh; uniform float uInfT; uniform float uLegT;
      varying vec3 vN; varying vec3 vW; varying vec3 vL;
      float h31(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h31(i), h31(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 0.0)), h31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
                   mix(mix(h31(i + vec3(0.0, 0.0, 1.0)), h31(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 1.0)), h31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
      // cells: distance to the nearest and the second nearest scattered point, and the nearest one's own random number
      vec3 cells(vec3 x) {
        vec3 p = floor(x), f = fract(x); float d1 = 9.0, d2 = 9.0, id = 0.0;
        for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          vec3 b = vec3(float(i), float(j), float(k)), q = p + b;
          vec3 r = b + vec3(h31(q), h31(q + 17.31), h31(q + 41.73)) * 0.8 + 0.1 - f;
          float d = dot(r, r);
          if (d < d1) { d2 = d1; d1 = d; id = h31(q + 3.17); } else if (d < d2) { d2 = d; }
        }
        return vec3(sqrt(d1), sqrt(d2), id);
      }
      ${SKIN_GLSL}
      void main() {
        vec3 n = normalize(vN), v = normalize(-vW);
        vec3 L = normalize(sunDir + vec3(-0.25, 0.55, 0.45));          // the key light is pulled up and toward the shooter so the gun is never a silhouette
        float ndl = dot(n, L);
        float b1 = smoothstep(-0.04, 0.06, ndl), b2 = smoothstep(0.62, 0.7, ndl);
        vec3 base = uColor * vTint, infLight = vec3(0.0); float metal = uMetal;   // aTint: (NOTES 486) paint, kept as what is taken from white, so a mesh without it is plain
        if (uInf > 0.001 && uGlow < 0.01) {   // Infection, fixed to the gun so it doesn't swim: round colonies of mould
          vec3 cc = cells(vL * 0.15);         // that grow and multiply with the level, glowing threads running out from them,
          float live = step(cc.z, 0.3 + 0.9 * uInf);   // and their old middles fruiting into tiny caps in the strain's colours
          float R = live * (0.14 + 0.8 * uInf) * (0.7 + 0.3 * fract(cc.z * 7.13)) + (vn(vL * 0.8) - 0.5) * 0.14;
          float crust = 1.0 - smoothstep(R - 0.025, R, cc.x);
          float stain = (1.0 - smoothstep(R, R + 0.1, cc.x)) * (1.0 - crust) * live;
          float ridge = abs(vn(vL * 0.7 + 11.0) - 0.5), vw = 0.016 + 0.04 * uInf;
          float vein = smoothstep(vw, vw * 0.3, ridge) * (1.0 - smoothstep(R, R + 0.32, cc.x)) * live * (1.0 - crust);
          float pulse = 0.72 + 0.28 * sin(uInfT * 3.0 + cc.z * 20.0);
          base *= 1.0 - 0.32 * stain;
          if (crust > 0.0) {
            float k = cc.x / max(R, 0.02), ripe = 1.0 - smoothstep(0.1, 0.8, k);
            vec3 cl = cells(vL * 0.62);
            float dr = 0.08 + 0.22 * ripe * (0.6 + 0.4 * cl.z), dot_ = (1.0 - smoothstep(dr - 0.04, dr, cl.x)) * step(0.15, ripe);
            vec3 mould = uInfFlesh * (0.8 + 0.1 * sin(k * 18.0) + 0.1 * vn(vL * 1.9)) * (1.0 - 0.18 * smoothstep(0.75, 1.0, k));
            vec3 cap = uInfCap * (0.78 + 0.42 * (1.0 - cl.x * cl.x / (dr * dr)));
            base = mix(base, mix(mould, cap, dot_), crust);
            metal *= 1.0 - crust;
            infLight += uInfGlow * step(0.84, cl.z) * (1.0 - smoothstep(0.03, 0.07, cl.x)) * ripe * crust * 1.5 * pulse;
          }
          infLight += uInfGlow * vein * 0.85 * pulse;
        }
        // (NOTES 367) how shut in this spot is, from the block of cells the gun was filled into: close by, and round about
        float occ = vA;
        if (uOccOn > 0.5) { vec3 nl = normalize(vNL), p0 = vL - uOccLo; float d1 = texture(uOcc, (p0 + nl * uOccCell * 1.6) * uOccInv).r, d2 = texture(uOcc, (p0 + nl * uOccCell * 4.2) * uOccInv).g;
          occ *= (1.0 - 0.62 * smoothstep(0.13, 0.5, d1)) * (1.0 - 0.45 * smoothstep(0.12, 0.6, d2)); }
        float worn = 0.0, scr = 0.0;
        vec3 plain = base; float fine = uArt.x > 0.5 ? 0.3 : 1.0;   // (NOTES 378) a painted toy: a third of the grain, wear and grime
        if (uGlow < 0.01 && uGrain < 1.5) {
          if (uGrain < -0.5) { base *= 0.94 + 0.1 * svn(vL * 1.1); base = mix(base, base * vec3(1.05, 0.72, 0.6), (1.0 - occ) * 0.85); }   // a hand: warm where it is shut in
          else if (uGrain > 0.5) {   // timber: rings cut through lengthwise, pores, a darker figure here and there; pale where the edges are rubbed
            vec3 wl = vE > 1.5 ? vec3(vL.x, vL.z * 0.95 + vL.y * 0.3, vL.y * 0.95 - vL.z * 0.3) : vL; float w0 = svn(vec3(wl.xy * 0.42, wl.z * 0.045)), w1 = svn(vec3(wl.xy * 1.3 + 9.0, wl.z * 0.11)); float ring = abs(fract(w0 * 5.0 + w1 * 0.9 + wl.y * 0.16) * 2.0 - 1.0);
            base *= 0.8 + 0.34 * smoothstep(0.12, 0.88, ring); base *= 1.0 - 0.2 * smoothstep(0.6, 0.78, svn(vec3(wl.xy * 5.5, wl.z * 0.5))); base = mix(base, base * vec3(1.16, 0.98, 0.8), smoothstep(0.5, 0.8, w1) * 0.6);
            worn = step(vE, 1.5) * vE * (0.4 + 0.6 * smoothstep(0.3, 0.7, svn(vL * 0.4 + 4.0))); base = mix(base, base * 1.5 + vec3(0.05, 0.035, 0.015), worn * 0.6); base *= mix(0.72, 1.0, occ);
          } else {
            float bl = svn(vL * 0.34), fi = svn(vL * 1.7 + 7.0);   // the finish: cloudy patches, fine unevenness
            scr = smoothstep(0.7, 0.84, svn(vec3(vL.x * 5.0, vL.y * 5.0 + vL.z * 0.9, vL.z * 0.35))) * smoothstep(0.45, 0.7, bl);   // long light scratches, in patches
            base *= 0.86 + 0.2 * bl + 0.1 * fi; worn = step(vE, 1.5) * vE * (0.45 + 0.55 * smoothstep(0.3, 0.68, svn(vL * 0.38 + 2.0)));
            vec3 bare = mix(base * 1.35 + 0.03, mix(vec3(0.62, 0.62, 0.66), base * 1.7, smoothstep(0.1, 0.45, max(base.r, max(base.g, base.b)) - min(base.r, min(base.g, base.b)))), smoothstep(0.3, 0.65, metal));   // rubbed down to the metal (brass stays brass)
            base = mix(base, bare, worn * 0.75 + scr * 0.22 * metal); base = mix(base, base * vec3(0.66, 0.56, 0.46), (1.0 - occ) * 0.7);   // grime gathers where a rag does not reach
          }
        }
        base = mix(plain, base, fine); if (uArt.x > 0.5 && uGlow < 0.01) { float g = dot(base, vec3(0.3, 0.55, 0.15)); base = max(mix(vec3(g), base, uGrain < -0.5 ? 1.05 : 1.22), 0.0); b1 = smoothstep(-0.45, 0.5, ndl); }
        vec3 skinLit = vec3(0.0); if (uGrain > 9.0 && uGlow < 0.01) base = skinPaint(base, uGrain, vL, normalize(vNL), step(vE, 1.5) * vE, pow(1.0 - max(dot(n, v), 0.0), 1.5), metal, skinLit);   // (NOTES 432) a gun skin
        vec3 c = mix(base * mix(shadowTint.rgb, vec3(1.0), 0.25), base * litTint.rgb, b1);
        c *= 1.0 + b2 * mix(0.12, 0.3, metal);
        c *= mix(0.84, 1.0, clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
        if (metal > 0.3 && uGlow < 0.01) {   // metal shows what is round it: ground below, a pale sky above a soft horizon, one bright band where the sky is brightest
          vec3 r = reflect(-v, n); float rough = (svn(vec3(vL.xy * 3.0, vL.z * 0.6)) - 0.5) * 0.16, up = r.y + rough;
          vec3 env = mix(mix(vec3(0.2, 0.18, 0.15), vec3(0.46, 0.4, 0.32), smoothstep(-0.9, -0.05, up)), mix(vec3(0.92, 0.95, 1.0), vec3(0.55, 0.62, 0.76), smoothstep(0.1, 0.95, up)), smoothstep(-0.1, 0.12, up));
          env += vec3(0.75, 0.72, 0.66) * smoothstep(0.3, 0.36, up) * (1.0 - smoothstep(0.5, 0.6, up)) * (0.4 + 0.6 * b1);
          vec3 tint = mix(vec3(0.5), base / max(0.06, max(base.r, max(base.g, base.b))), 0.75);
          c = mix(c, (base * 0.75 + tint * 0.11) * env * mix(shadowTint.rgb, litTint.rgb, 0.35 + 0.65 * b1) * 1.35, smoothstep(0.3, 0.9, metal) * (uArt.x > 0.5 ? 0.42 : 0.72));
        }
        if (uGrain < -0.5) c = mix(base * mix(shadowTint.rgb, vec3(1.0), 0.35) * vec3(1.06, 0.92, 0.88), base * litTint.rgb, smoothstep(-0.25, 0.3, ndl)) * (1.0 + 0.1 * smoothstep(0.5, 0.95, ndl)) * mix(0.86, 1.0, clamp(n.y * 0.5 + 0.5, 0.0, 1.0));   // skin turns softly from light to shade
        c *= mix(uGrain < -0.5 ? vec3(0.62, 0.5, 0.48) : vec3(0.42, 0.4, 0.46), vec3(1.0), occ);
        if (uGrain > 1.5 && uGrain < 9.0) {   // (NOTES 283) a legendary gun. 2: black enamel with gold scrollwork and molten veins; 3: pearl ivory
          // with gold inlay lines; 4: polished gold that glints. A bright sheen sweeps the length of the gun every few seconds.
          vec3 q = vL * 0.9; vec3 gold = vec3(1.0, 0.8, 0.36) * (0.62 + 0.75 * b1);
          if (uGrain > 4.5) { float a5 = sin(q.x * 3.3 + sin(q.y * 2.7 + q.z * 2.2) * 2.1), b5 = sin(q.z * 4.1 + sin(q.x * 1.7) * 1.8); c *= 1.0 - 0.20 * smoothstep(0.30, 0.04, abs(a5)) - 0.10 * smoothstep(0.24, 0.04, abs(b5)); c += vec3(1.0, 0.95, 0.8) * step(0.9975, h31(floor(vL * 1.6) + floor(uLegT * 5.0))) * 1.1; }   // (NOTES 551) 5: the Gunslinger's own revolver: gold with scrollwork cut into it
          else if (uGrain > 3.5) { float sp2 = step(0.9965, h31(floor(vL * 1.6) + floor(uLegT * 5.0))); c += vec3(1.0, 0.95, 0.8) * sp2 * 1.4 + vec3(1.0, 0.6, 0.15) * (0.12 + 0.12 * sin(uLegT * 2.6)); }   // glints, and a slow warm pulse
          else if (uGrain > 2.5) { vec3 r = q * 1.4; float st = max(smoothstep(0.975, 0.995, abs(sin(r.x * 0.5 + r.y * 0.5))), smoothstep(0.975, 0.995, abs(sin(r.x * 0.5 - r.y * 0.5 + r.z * 0.3)))); c = mix(c, gold, st * 0.9);   // a fine gold lattice inlaid in the ivory
            float fr = pow(1.0 - max(dot(n, v), 0.0), 2.2); c += vec3(0.22, 0.16, 0.34) * fr * 0.9 + vec3(0.1, 0.2, 0.22) * fr * fr; }
          else { float a = sin(q.x * 0.9 + sin(q.y * 0.7 + q.z * 0.5) * 2.6), vine = smoothstep(0.1, 0.0, abs(a));
            vec2 cell = fract(q.xz * 0.17) - 0.5; float rr = length(cell), curl = smoothstep(0.12, 0.0, abs(sin(rr * 30.0 + atan(cell.y, cell.x)))) * smoothstep(0.42, 0.22, rr) * 0.8;
            c = mix(c, gold, max(vine, curl) * 0.95);
            float vein = smoothstep(0.06, 0.0, abs(sin(q.z * 1.3 + sin(q.x * 0.45 + uLegT * 0.5) * 2.0))) * (0.45 + 0.55 * sin(uLegT * 2.4 + q.x * 0.35));
            c += vec3(1.0, 0.42, 0.08) * max(0.0, vein) * 1.7; }
          float sw = smoothstep(0.86, 1.0, sin(vL.x * 0.05 - uLegT * 1.6)); c += vec3(1.0, 0.93, 0.72) * sw * (uGrain > 4.5 ? 0.09 : 0.45);
        }
        float sp = pow(max(dot(n, normalize(L + v)), 0.0), mix(14.0, 48.0, metal));
        c += mix(base, vec3(1.0, 0.97, 0.9), 0.65) * smoothstep(0.52, 0.6, sp) * metal * 0.5 * occ;
        float rim = pow(1.0 - max(dot(n, v), 0.0), 2.6) * smoothstep(-0.3, 0.5, n.y);
        if (uGrain < -0.5) c *= mix(vec3(1.0), vec3(0.78, 0.6, 0.55), pow(1.0 - max(dot(n, v), 0.0), 1.8) * 0.75);   // (NOTES 510) every knuckle and finger rounds off into a warmer shade
        c += uGrain < -0.5 ? (base * 0.6 + vec3(0.1, 0.08, 0.06)) * smoothstep(0.3, 0.95, rim) * 0.24 * occ : (base * 0.5 + vec3(0.1, 0.12, 0.18)) * smoothstep(0.42, 0.55, rim) * (0.3 + 0.35 * metal) * occ;   // and has no hard shine along its edge
        if (uGlow < 0.01) c += base * uLxEye * (smoothstep(-0.15, 0.2, dot(n, uLxEyeDir)) * 0.75 + 0.25);   // the lamps near the shooter light the gun too (NOTES 199)
        #ifndef DISPLAY
          if (uGlow < 0.01) c += castLight(n, vW, base) * (0.4 + 0.6 * occ);
        #endif
        #ifndef DISPLAY
          if (uHot.w > 0.01 && uGlow < 0.01 && uGrain > -0.5) {   // (NOTES 499) the metal glows from the muzzle back: how hot (w), how far along (uHotC.w)
            float hh = uHot.w * (1.0 - smoothstep(0.5, uHotC.w, distance(vW, uHot.xyz) + (svn(vL * 0.8) - 0.5) * 3.4)) * smoothstep(0.02, 0.2, uMetal + (uGrain > 0.5 ? -0.12 : 0.0));
            vec3 hc = mix(uHotC.rgb * uHotC.rgb * 0.62, uHotC.rgb, smoothstep(0.22, 0.42, hh)); hc = mix(hc, mix(uHotC.rgb, vec3(1.0, 0.95, 0.8), 0.6), smoothstep(0.62, 0.86, hh)); c = mix(c, hc * (0.8 + 0.3 * b1), smoothstep(0.06, 0.34, hh) * 0.94); }
        #endif
        c += uColor * uGlow + infLight + skinLit; if (uGrain < -0.5 && uGlow < 0.01) c = keepShape(c);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}
// Your gnome's arms without their hands, built once per look (NOTES 187): the sleeve group and the wrist group of each
// arm, to be cloned onto the forearms behind the gun hands.
let ARMKIT = null;
// A sleeve or a cuff of it as one mesh with its colours per vertex, and one more for what glows (NOTES 486: the rivets, laces and
// buckles of a cuff were a draw call each).
function armFlat(g) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), M = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), B = new Map(), keep = [];
  g.traverseVisible((m) => {
    if (!m.isMesh) return; const U = m.material && m.material.uniforms, G0 = m.geometry, P = G0.attributes.position, N = G0.attributes.normal; if (!U || !U.uColor || U.map || m.material.transparent || !N) { keep.push(m); return; }
    const gl = U.uGlow ? U.uGlow.value : 0, K = U.uColor.value, CA = m.material.vertexColors ? G0.attributes.color : null; if (!B.has(gl)) B.set(gl, { pos: [], nor: [], col: [], idx: [] });
    const b = B.get(gl), vo = b.pos.length / 3, n = G0.index ? G0.index.count : P.count; M.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(M); const flip = M.determinant() < 0;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); b.pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); b.nor.push(v.x, v.y, v.z); b.col.push(K.r * (CA ? CA.getX(i) : 1), K.g * (CA ? CA.getY(i) : 1), K.b * (CA ? CA.getZ(i) : 1)); }
    for (let i = 0; i < n; i += 3) { const q = [0, 1, 2].map((k) => vo + (G0.index ? G0.index.getX(i + k) : i + k)); b.idx.push(q[0], flip ? q[2] : q[1], flip ? q[1] : q[2]); }
  });
  const list = keep.map((m) => { const c = m.clone(false); M.multiplyMatrices(inv, m.matrixWorld).decompose(c.position, c.quaternion, c.scale); return c; });
  for (const [gl, b] of B) { const geo = new THREE.BufferGeometry(); for (const [k, a] of [['position', b.pos], ['normal', b.nor], ['color', b.col]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); geo.setIndex(b.idx); list.push(new THREE.Mesh(geo, vmClothMat(new THREE.Color(1, 1, 1), gl, true))); }
  g.clear(); for (const m of list) g.add(m);
}
function armKit() {
  const L = Meta.lookStr().split('|^')[0]; if (ARMKIT && ARMKIT.look === L) return ARMKIT.kit;
  let kit = null;
  try {
    const body = buildCharacter(Meta.look(), { vm: true }), RR = body.userData.rig; if (RR.gun) RR.gun.removeFromParent();
    for (const s of ['L', 'R']) RR['hand' + s].removeFromParent();
    const pick = (slot) => (COSMETICS[slot] || []).find((it) => it.id === Meta.look()[slot]) || {}, cloth = new THREE.Color(pick('outfit').style === 'singlet' ? (pick('tone').c != null ? pick('tone').c : 0xe2b48a) : Meta.skin().sleeve);   // what the upper sleeve is made of
    kit = { slL: RR.sleeveL, slR: RR.sleeveR, wrL: RR.wristL, wrR: RR.wristR, aK: RR.sleeveR.scale.y || 1, cloth };
    for (const k of ['slL', 'slR', 'wrL', 'wrR']) { kit[k].removeFromParent(); armFlat(kit[k]); }
    if (ARMKIT && ARMKIT.kit) for (const k of ['slL', 'slR', 'wrL', 'wrR']) ARMKIT.kit[k].traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
  } catch (e) { kit = null; }
  ARMKIT = { look: L, kit }; return kit;
}
// The gnome's own cloth and skin seen up close (the cast arm, NOTES 163): the gun's lighting (key light pulled toward the
// eye, a second lit band, a cool rim) without metal or infection, and the vertex colours the character's pieces are painted with.

const skinMats = new Map();
function vmClothMat(color, glow, vcol) {
  const key = color.getHexString() + '|' + glow + '|' + (vcol ? 1 : 0);
  if (skinMats.has(key)) return skinMats.get(key);
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, vertexColors: !!vcol,
    uniforms: { uLxEye: G.lxEye, uLxEyeDir: G.lxEyeDir, sunDir: vmSun, litTint: G.litTint, shadowTint: G.shadowTint, uColor: { value: color.clone() }, uGlow: { value: glow }, uCastP: CASTP, uCastC: CASTC },
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vW; varying vec3 vCol;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize((vec4(normalMatrix * normal, 0.0) * viewMatrix).xyz); vCol = vec3(1.0);
        #ifdef USE_COLOR
          vCol = color;
        #endif
        gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uLxEye; uniform vec3 uLxEyeDir;
      uniform vec3 sunDir; uniform vec4 litTint; uniform vec4 shadowTint; uniform vec3 uColor; ${CAST_GLSL} uniform float uGlow;
      varying vec3 vN; varying vec3 vW; varying vec3 vCol;
      void main() {
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(-vW);
        vec3 L = normalize(sunDir + vec3(-0.25, 0.55, 0.45));
        float ndl = dot(n, L), b1 = smoothstep(-0.04, 0.06, ndl), b2 = smoothstep(0.62, 0.7, ndl);
        vec3 base = uColor * vCol;
        vec3 c = mix(base * mix(shadowTint.rgb, vec3(1.0), 0.25), base * litTint.rgb, b1);
        c *= 1.0 + b2 * 0.12;
        c *= mix(0.84, 1.0, clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
        float rim = pow(1.0 - max(dot(n, v), 0.0), 2.6) * smoothstep(-0.3, 0.5, n.y);
        c += (base * 0.55 + vec3(0.1, 0.1, 0.12)) * smoothstep(0.2, 0.95, rim) * 0.24;
        if (uGlow < 0.01) c += base * uLxEye * (smoothstep(-0.15, 0.2, dot(n, uLxEyeDir)) * 0.75 + 0.25);
        c += base * uGlow; if (uGlow < 0.01) c = keepShape(c + castLight(n, vW, base));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  skinMats.set(key, m); return m;
}
// a polygon with each corner rounded off: cut back along both edges by up to r (a third of the shorter edge at most) and
// joined with a short curve
function softCorners(pts, r) {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), d = Math.min(r, la / 3, lb / 3);
    const A = [p[0] + ((a[0] - p[0]) / la) * d, p[1] + ((a[1] - p[1]) / la) * d], B = [p[0] + ((b[0] - p[0]) / lb) * d, p[1] + ((b[1] - p[1]) / lb) * d];
    for (let k = 0; k <= 3; k++) { const t = k / 3, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); }
  }
  return out;
}
// The gun grade: takes the toy-box edge off the paint. Strong colours keep their hue but are pulled toward what a real
// finish would be (enamel, lacquer, dyed leather, case-hardened or blued steel); candy pastels are deepened; everything
// gets a thin warm film of use. Gold and brass keep more of their colour so they still read as metal. Glowing parts are
// left alone: they are light, not paint.
const gradeCache = new Map(), _hsl = {};
const GRIME = new THREE.Color(0x4a4238);
function gunGrade(color, glow) {
  if (glow > 0 || color.grain > 9) return color;   // (a skin's colours are as painted, NOTES 432)
  const metal = color.metal === undefined ? 0.2 : color.metal, key = color.getHexString() + '|' + metal;
  let g = gradeCache.get(key);
  if (!g) {
    color.getHSL(_hsl); let { h, s, l } = _hsl;
    const gold = metal >= 0.6 && h > 0.07 && h < 0.17;
    const keep = gold ? 0.72 : 0.42, knee = gold ? 0.35 : 0.24;
    if (s > knee) s = knee + (s - knee) * keep;
    if (!gold && _hsl.s > 0.3 && l > 0.5) l -= (l - 0.5) * 0.35;             // pastels and candy brights deepen
    if (!gold && h > 0.8 && _hsl.s > 0.4) h = Math.min(0.985, h + 0.035);   // magentas lean toward rose
    if (gold) { h += (0.118 - h) * 0.45; l = Math.min(l, 0.6); }   // warm, deep gold rather than lemon
    g = new THREE.Color().setHSL(h, s, l).lerp(GRIME, gold ? 0 : 0.07);
    gradeCache.set(key, g);
  }
  const out = g.clone(); out.metal = color.metal; out.grain = color.grain; return out;
}
const ATK = {
  lash: [[0, 0, 0, 0, 0, 0, 0], [0.24, -6, 2, 10, 72, -10, 10], [0.29, -5, 2, 9, 66, -9, 9], [0.36, 7, -1, -5, -38, 6, -6], [0.46, 5, 0, -4, -26, 4, -3], [0.66, 0, 0, 0, 0, 0, 0]],   // up and back over the shoulder, a beat, then the stroke forward that stops dead
  smash: [[0, 0, 0, 0, 0, 0, 0], [0.13, -3, 0, 8, 48, 0, 4], [0.23, 5, 0, -7, -42, 0, -2], [0.34, 4, 0, -6, -36, 0, 0], [0.6, 0, 0, 0, 0, 0, 0]],
  throw: [[0, 0, 0, 0, 0, 0, 0], [0.08, -6, 2.5, 3, 22, -10, 6], [0.17, 9, -1.5, 1, -14, 8, -4], [0.42, 0, 0, 0, 0, 0, 0]],
  flick: [[0, 0, 0, 0, 0, 0, 0], [0.06, -1.5, 0, 1.5, 12, -12, -14], [0.13, 3, 0, -1, -16, 10, 16], [0.32, 0, 0, 0, 0, 0, 0]],
};
// where each kind of gun comes up from as it is drawn: forward, right, up, pitch, yaw, roll
const ENTER = { Pistol: [-9, 5, -25, 46, -14, -34], SMG: [-7, 9, -23, 26, -30, -24], Shotgun: [-6, -4, -27, -30, 16, 26], Sniper: [-10, 7, -27, 34, -24, -30], LMG: [-6, 3, -30, -26, 8, 14], Launcher: [-10, 8, -26, 30, -16, 26], long: [-6, 6, -26, -32, 16, 28], big: [-8, 4, -29, 26, -12, 18] };
function atkPose(k, t) {
  const K = ATK[k]; if (!K || t >= K[K.length - 1][0]) return null;
  return [1, 2, 3, 4, 5, 6].map((j) => keyAt(K, t, j));
}
function vmMat(color, glow) {
  const metal = color.metal === undefined ? 0.2 : color.metal;
  const grain = color.grain > 1 || color.grain < 0 ? color.grain : color.grain ? 1 : 0;   /* -1: the hand's own skin or leather */   // 2-4: the legendary finish (NOTES 283)
  const key = color.getHexString() + glow + '|' + metal + '|' + grain;
  if (!matCache.has(key)) matCache.set(key, gunMaterial(color, glow, metal, grain));
  return matCache.get(key);
}

// (NOTES 367) a gun on show, welded together by finish and lit as it is in the hand: grain, wear, reflections, dark corners
const dispMats = new Map(), DOCC = { uOcc: { value: null }, uOccLo: { value: new THREE.Vector3() }, uOccInv: { value: new THREE.Vector3() }, uOccCell: { value: 1 }, uOccOn: { value: 0 }, uInf: { value: 0 }, uLxEye: { value: new THREE.Vector3() }, uGunInv: { value: new THREE.Matrix4() }, sunDir: { value: new THREE.Vector3(0.45, 0.75, 0.6).normalize() }, litTint: { value: new THREE.Vector4(1.02, 1, 0.96, 1.05) }, shadowTint: { value: new THREE.Vector4(0.6, 0.62, 0.72, 0.86) } };
// (NOTES 432) the same on a gun out in the world (a teammate's, your gnome's in the menus): lit by the place it is in. For guns with a painted skin, whose pattern the world's own material cannot draw
const WOCC = { uOcc: { value: null }, uOccOn: { value: 0 }, uInf: { value: 0 }, uLxEye: { value: new THREE.Vector3() }, uGunInv: { value: new THREE.Matrix4() } };
const MEAS = new Map(), welded = new Map();   // (NOTES 590) mergeStatic's meshes, by what they were made of
function fineDisplay(g, key, world = false) {
  g.position.set(0, 0, 0); g.quaternion.identity(); g.scale.set(1, 1, 1); g.updateMatrixWorld(true);
  const by = new Map(), list = [], go = (o) => { if (!o.visible) return; if (o.isMesh && o.geometry.attributes.normal && o.material.uniforms && o.material.uniforms.uColor) { list.push(o); if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); } for (const c of o.children) go(c); }; go(g);
  let occ = null; if (!world) try { occ = occlusion(list, new THREE.Matrix4(), 'show' + key); } catch (e) { occ = null; }
  const out = new THREE.Group(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const [mat, L] of by) {
    const src = L.map((m) => { let f = flatCache.get(m.geometry); if (!f) { f = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry; flatCache.set(m.geometry, f); } return f; }), n = src.reduce((a, f) => a + f.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), edg = new Float32Array(n); let k = 0;
    L.forEach((m, i) => { nm.getNormalMatrix(m.matrixWorld); const p = src[i].attributes.position, q = src[i].attributes.normal, e = src[i].attributes.aEdge; if (e) edg.set(e.array, k / 3); for (let j = 0; j < p.count; j++, k += 3) { v.fromBufferAttribute(p, j).applyMatrix4(m.matrixWorld); pos[k] = v.x; pos[k + 1] = v.y; pos[k + 2] = v.z; v.fromBufferAttribute(q, j).applyMatrix3(nm).normalize(); nor[k] = v.x; nor[k + 1] = v.y; nor[k + 2] = v.z; } });
    const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G2.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G2.setAttribute('aEdge', new THREE.BufferAttribute(edg, 1));
    const U = mat.uniforms, mk = U.uColor.value.getHexString() + '|' + (U.uGlow ? U.uGlow.value : 0) + '|' + (U.uMetal ? U.uMetal.value : 0.2) + '|' + (U.uGrain ? U.uGrain.value : 0) + (world ? 'w' : ''); let M2 = dispMats.get(mk); if (!M2) { M2 = gunMaterial(U.uColor.value, U.uGlow ? U.uGlow.value : 0, U.uMetal ? U.uMetal.value : 0.2, U.uGrain ? U.uGrain.value : 0, world ? WOCC : DOCC); dispMats.set(mk, M2); }
    const mesh = new THREE.Mesh(G2, M2); if (!world) mesh.onBeforeRender = () => { DOCC.uOccOn.value = occ ? 1 : 0; if (occ) { DOCC.uOcc.value = occ.tex; DOCC.uOccLo.value.copy(occ.lo); DOCC.uOccInv.value.copy(occ.inv); DOCC.uOccCell.value = occ.cell; } M2.uniformsNeedUpdate = true; }; out.add(mesh);
  }
  return out;
}

// the Descent's elements on the gun: the colours its flash and motes take (player.recompute sets vm.elems)
const EL_RGB = { fire: [1, 0.55, 0.2], ice: [0.5, 0.92, 1], blood: [1, 0.25, 0.28], shock: [0.72, 0.55, 1] };
const EL_HEX = { fire: 0xFF8A2A, ice: 0xBFEFFF, blood: 0xC81E2A, shock: 0xB8A8FF };
// small sprite quad (muzzle flash) using the fx atlas
function flashMesh(name, additive) {
  const s = sprite(name);
  const m = new THREE.ShaderMaterial({
    uniforms: { map: { value: Atlas.tex.fx }, uv4: { value: new THREE.Vector4(...s.gl) }, tint: { value: new THREE.Vector4(1, 1, 1, 1) }, glow: { value: additive ? 1.5 : 0.8 } },
    vertexShader: `varying vec2 vUv; uniform vec4 uv4; void main(){ vUv = vec2(mix(uv4.x, uv4.z, uv.x), mix(uv4.y, uv4.w, uv.y)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: additive
      ? `uniform sampler2D map; uniform vec4 tint; uniform float glow; varying vec2 vUv; void main(){ vec4 t = texture2D(map, vUv); gl_FragColor = vec4(t.rgb * t.a * tint.rgb * tint.a * glow, 1.0); }`
      : `uniform sampler2D map; uniform vec4 tint; uniform float glow; varying vec2 vUv; void main(){ vec4 t = texture2D(map, vUv); float a = t.a * tint.a; if (a < 0.01) discard; gl_FragColor = vec4(t.rgb * tint.rgb * (1.0 + glow), a); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
  q.renderOrder = 10;
  q.visible = false;
  return q;
}

// (NOTES 486) A hand in the glove you wear: the sculpted hand in the glove's colours with whatever is sewn, laced or riveted
// onto it (gloves.js; the gnome's own fists wear the same), in as few meshes as it takes: [{ geo, mat }]
const gloveOf = () => (COSMETICS.gloves || []).find((i) => i.id === Meta.look().gloves) || {}, gloved = new Map();
function handWear(geo) {
  const GL = gloveOf(), sk = Meta.skin(); if (GL.a === undefined || !geo.userData.hand) return [{ geo, mat: vmMat(Object.assign(hex(sk.glove), { grain: -1 }), 0) }];
  const tone = ((COSMETICS.tone || []).find((i) => i.id === Meta.look().tone) || {}).c || 0xe2b48a, key = [geo.userData.sculpt, GL.id, tone].join('|'); if (gloved.has(key)) return gloved.get(key);
  const paint = paintHand(geo, GL, tone), bits = gloveBits(geo, GL, tone), P = geo.attributes.position, N = geo.attributes.normal, A = geo.attributes.aAO, white = () => new THREE.Color(1, 1, 1), out = [];
  // a glove's pieces come in the hand's own coordinates (x, y, z); a sculpted mesh has them as (y, z, -x), which turns a face over
  const join = (L, base) => { const n = L.reduce((q, B) => q + B.pos.length / 3, base ? P.count : 0), p = new Float32Array(n * 3), q = new Float32Array(n * 3), t = new Float32Array(n * 3), e = new Float32Array(n * 3), o = new Float32Array(n), I = base ? Array.from(geo.index.array) : []; let k = 0;
    if (base) { p.set(P.array); e.set(P.array); q.set(N.array); o.set(A.array); for (let i = 0; i < P.count * 3; i++) t[i] = 1 - paint[i]; k = P.count; }
    for (const B of L) { for (let i = 0; i < B.pos.length; i += 3) { const j = k * 3 + i; p[j] = B.pos[i + 1]; p[j + 1] = B.pos[i + 2]; p[j + 2] = -B.pos[i]; q[j] = B.nor[i + 1]; q[j + 1] = B.nor[i + 2]; q[j + 2] = -B.nor[i]; e[j] = B.on[i + 1]; e[j + 1] = B.on[i + 2]; e[j + 2] = -B.on[i]; for (let c = 0; c < 3; c++) t[j + c] = 1 - B.col[i + c]; } for (let i = 0; i < B.idx.length; i += 3) I.push(k + B.idx[i], k + B.idx[i + 2], k + B.idx[i + 1]); k += B.pos.length / 3; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('aTint', new THREE.BufferAttribute(t, 3)); g.setAttribute('aAO', new THREE.BufferAttribute(o, 1)); g.setIndex(I); g.userData.sculpt = key; g.userData.on = e; return g; };   // on: where each point is fixed to the hand (casthand.js bends it from there)
  const metal = gloveMetal(GL); out.push({ geo: join(bits.filter((B) => B.k === 'c'), true), mat: vmMat(Object.assign(white(), metal ? { metal } : { grain: -1 }), 0) });
  const m = bits.filter((B) => B.k === 'm'), g = bits.filter((B) => B.k === 'g'); if (m.length) out.push({ geo: join(m), mat: vmMat(Object.assign(white(), { metal: 0.8 }), 0) }); if (g.length) out.push({ geo: join(g), mat: vmMat(new THREE.Color(g[0].col[0], g[0].col[1], g[0].col[2]), 0.85) });
  gloved.set(key, out); return out;
}
// your rings on the fingers they are on: side 0 the right hand, 1 the left (NOTES 410)
function handRings(grp, parts, side, gk = 1) { const plan = fingerPlan(Meta.jewelLook()), out = [], WHITE = new THREE.Color(1, 1, 1), FN = ['index', 'middle', 'ring', 'pinky']; if (!plan.length) return out; const S = ringSpots(parts);
      for (const q of plan) { if (Math.floor(q.at / 4) !== side) continue; const F = Array.from({ length: q.f }, (_, k) => S[FN[q.at % 4 + k]]).filter(Boolean); if (F.length < q.f) continue;
      const P = F.map((f) => new THREE.Vector3(...P3a(f.p))), O_ = new THREE.Vector3(), Z = new THREE.Vector3(), at = new THREE.Vector3(); F.forEach((f, i) => { O_.add(new THREE.Vector3(...P3a(f.out))); Z.add(new THREE.Vector3(...P3a(f.root))); at.addScaledVector(P[i], 1 / F.length); });
      const nb = S[FN[q.at % 4 + (q.at % 4 < 3 ? 1 : -1)]], gap = q.f > 1 ? P[0].distanceTo(P[q.f - 1]) / (q.f - 1) : nb ? P[0].distanceTo(new THREE.Vector3(...P3a(nb.p))) : 2.2, r = Math.max(...F.map((f) => f.r)) * 1.06 + gloveOver(gloveOf()), geo = ringGeo(q.id, r, Math.max(r * 1.7, Math.min(gap * gk, r * 2.6))); if (!geo) continue;
      Z.normalize(); let X = q.f > 1 ? P[q.f - 1].clone().sub(P[0]).normalize() : null; if (X) { if (X.dot(O_.clone().cross(Z)) < 0) X.negate(); Z.addScaledVector(X, -Z.dot(X)).normalize(); O_.copy(Z).cross(X); } else { O_.addScaledVector(Z, -O_.dot(Z)).normalize(); X = O_.clone().cross(Z); }
      const m = new THREE.Mesh(geo, vmClothMat(WHITE, 0, true)); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, O_, Z)); m.position.copy(at); m.userData.ring = q.id; grp.add(m); out.push(m); }
  return out; }
// a thing from the world put in the hand: the same model in the view's own light, made to fit the palm
const propMats = new Map(); const PROP = 7.2;
function castProp(o) { o.traverse((m) => { if (m.isMesh && m.material && m.material.transparent) m.visible = false; }); const b = new THREE.Box3(), v = new THREE.Vector3(); o.position.set(0, 0, 0); o.updateMatrixWorld(true); o.traverse((m) => { if (m.isMesh && m.visible) b.expandByObject(m); }); b.getSize(v); const k = (o.userData.castSize || PROP) / Math.max(1, v.x, v.y, v.z); b.getCenter(v); o.scale.multiplyScalar(k); o.position.copy(v).multiplyScalar(-k);
  o.traverse((m) => { if (!m.isMesh) return; m.frustumCulled = false; m.castShadow = false; const U = m.material && m.material.uniforms; if (!U || !U.uColor || m.material.transparent) return; const vc = !!m.material.vertexColors, gl = Math.min(0.7, U.uGlow ? U.uGlow.value : 0), key = U.uColor.value.getHexString() + gl + vc; if (!propMats.has(key)) propMats.set(key, vc ? vmClothMat(U.uColor.value, gl, true) : vmMat(U.uColor.value.clone(), gl)); m.material = propMats.get(key); }); }
// where the elbow of a casting arm is, off the lower left of the view, for a hand at P: it goes with the hand a little
const castElbow = (P) => new THREE.Vector3(-13.5 + 0.3 * (P.x + 4), -16.5 + 0.3 * (P.y + 4), -3 + 0.3 * (P.z + 18));

// (NOTES 541) the arm after a throw: [seconds, forward, right, up, nose up, nose right, roll], for the right hand
const THROW = [[0, 5, -1, 3.4, 8, 6, -8], [0.045, 13, -4, 1.5, -34, -14, -38], [0.1, 12, -6.5, -4, -52, -22, -52], [0.18, 6, -5, -6, -34, -14, -34], [0.32, 0, 0, 0, 0, 0, 0], [9, 0, 0, 0, 0, 0, 0]];
const keyRow = (t, K) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++; const a = K[i], b = K[i + 1], q = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1))), e = q * q * (3 - 2 * q); return [1, 2, 3, 4, 5, 6].map((j) => a[j] + (b[j] - a[j]) * e); };
// (NOTES 540) a throwing knife, for the ones that fall out of the Fan of Knives: a pointed blade with a waist and a ringed tang
let KNIFE = null;
function knifeGeo() {
  if (KNIFE) return KNIFE; const P = [[4.4, 0], [2.2, 0.95], [-0.4, 0.8], [-0.9, 0.42], [-3.4, 0.5], [-4.1, 0], [-3.4, -0.5], [-0.9, -0.42], [-0.4, -0.8], [2.2, -0.95]], pos = [], h = 0.22;
  for (const s of [1, -1]) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; const t = [0, h * s, 0], A3 = [a[1], 0, -a[0]], B3 = [b[1], 0, -b[0]]; pos.push(...t, ...(s > 0 ? [...A3, ...B3] : [...B3, ...A3])); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.setAttribute('aEdge', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); return (KNIFE = g);
}
// (NOTES 540) a length of sleeve, 1 long along y, a little under 6 thick, wider toward the shoulder: folds that run round it and pull to one side, darker in the creases
let SLEEVE = null;
function sleeveGeo() {
  if (SLEEVE) return SLEEVE; const S = 36, N = 44, pos = [], col = [], idx = [], L = 6.5;   // L: how long it is for its thickness, as a rule
  for (let i = 0; i <= N; i++) for (let j = 0; j < S; j++) {
    const t = i / N, h = j / S * Math.PI * 2, e = Math.exp(-t * 6), q = t * 26 + 1.9 * Math.sin(h + 0.6) + 0.9 * Math.sin(2 * h + t * 6), f = Math.sin(q), g = Math.max(0, f) ** 1.6, w = 0.45 + 0.55 * Math.sin(h * 1.5 + t * 8 + 0.4) ** 2;
    const r = 5.6 + 1.2 * t + 0.45 * Math.sin(h * 2 + 1) * t + 0.34 * g * w + 0.5 * e * Math.max(0, Math.sin(q * 1.15 + 1)) - 0.12;
    pos.push(Math.cos(h) * r, t, Math.sin(h) * r); const c = Math.max(0.55, Math.min(1, 0.8 + 0.2 * g * w - 0.14 * Math.max(0, -f) * w - 0.12 * t)); col.push(c, c, c);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + ((j + 1) % S), c = a + S, d = b + S; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  // its light: as it lies when it is about seven times as long as it is thick (it is stretched to its length)
  { const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) * L * 6); g.computeVertexNormals(); for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) / (L * 6)); }
  return (SLEEVE = g);
}
// (NOTES 565) the gun's path when the left hand has a gun of its own: down out of the view and up again
const LOWR = [[0, 0, 0, 0, 0, 0, 0], [0.07, 0, 0.4, 1.6, 6, 3, -8], [0.24, -7, 4, -30, -26, 14, 26], [0.66, -7, 4, -30, -30, 14, 30], [0.84, -1, 0.4, 2.2, 10, -4, -10], [0.93, 0.4, 0, -0.8, -3, 1.4, 3], [1, 0, 0, 0, 0, 0, 0]];
export class ViewModel {
  constructor(game) {
    this.game = game;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(72, 1, 0.45, 400);
    this.root = new THREE.Group();
    this.root.scale.setScalar(ViewScale);
    this.scene.add(this.root);
    this.gun = new THREE.Group();
    this.root.add(this.gun);
    this.parts = [];
    this.weaponDef = 0; this.weaponTier = 0; this.pendingDef = -1; this.pendingTier = 0;
    this.cls = 'Pistol';
    this.swayPos = new THREE.Vector3(); this.swayVel = new THREE.Vector3();
    this.swayRot = new THREE.Vector3(); this.swayRotVel = new THREE.Vector3();
    this.life = new GunLife(); this.recoilPos = new THREE.Vector3(); this.recoilPosVel = new THREE.Vector3();
    this.recoilRot = new THREE.Vector3(); this.recoilRotVel = new THREE.Vector3();
    this.landZ = 0; this.landVel = 0; this.bobPhase = 0; this.bobAmp = 0;
    this.setZ = 0; this.setV = 0;   // the gun settling against the cheek as it comes up to the sights
    this.sprintA = 0; this.aimA = 0; this.slideA = 0; this.wallA = 0; this.airA = 0;
    this.switchT = 0; this.swapped = false; this.flashTime = 0; this.lastReload = 0; this.spinSpeed = 0; this.time = 0;
    this.scoped = false; this.A = {}; this.cyc = 9; this.cycDur = 0.1; this.shots = 0; this.drawT = 9; this.spool = 0; this.chargeA = 0;
  }

  // ---------------------------------------------------------------- Infection (NOTES 108)
  // The level sets how far the mould has spread (the shader above) and, from III, how many growths stand on the gun and
  // the gloves: little clusters of mushrooms, placed where the eye sees them at the hip and never in the aimed view.
  setInfection(lv) {
    this.infLv = lv; INF.uInf.value = Math.min(0.62, 0.062 * lv);
    if (lv < 3) this.growLumps(); else this.lumpsDirty = true;   // grown once the gun is at rest at the hip (update)
  }
  growLumps() {
    for (const m of this.lumps || []) m.removeFromParent(); this.lumps = []; this.lumpJob = null;
    const lv = this.infLv || 0, n = lv >= 3 ? Math.min(7, 1 + Math.floor((lv - 3) / 1.3)) : 0;
    if (!n || !this.gun.children.length) return;
    this.gun.updateMatrixWorld(true);
    const V3 = THREE.Vector3, toGun = this.gun.matrixWorld.clone().invert(), W = this.gun.matrixWorld;
    // The gun's body as it stands: not the hands, the flash or the magazine (a revolver's speed loader waits out of view),
    // nothing hidden and nothing lit; the glove too. Each growth sits on the part it was cast at, so it moves with that part.
    const under = (o, set) => { for (let p = o; p && p !== this.gun; p = p.parent) if (set.has(p)) return true; return false; };
    const shown = (o) => { for (let p = o; p && p !== this.gun; p = p.parent) if (p.visible === false) return false; return true; };
    const handRoots = new Set([this.hand, this.support].filter(Boolean)), off = new Set([this.MagRoot, this.muzzle, this.eject, ...(this.flash || [])].filter(Boolean));
    for (const C of this.Cards || []) { off.add(C.c); off.add(C.pp); }   // cards fly
    for (const k in this.A) if (this.A[k] && this.A[k].isObject3D) off.add(this.A[k]);   // nor anything that moves: magazines, drums, cylinders,
    for (const o of [this.adsHide, this.SpinPart, this.CylPart, this.PumpRoot, this.DoorRoot, this.WhipCoil]) if (o && o.isObject3D) off.add(o);   // pumps, what steps aside to aim
    const body = [], hand = [], fingers = [], box = new THREE.Box3();
    this.gun.traverse((o) => {
      if (!o.isMesh || !shown(o)) return;
      if (under(o, handRoots)) {   // the glove: what covers the gun, and the small pieces a growth must not poke through
        hand.push(o); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        const sp = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld).applyMatrix4(toGun); if (sp.radius < 6) fingers.push(sp);
        return;
      }
      const u = o.material.uniforms;
      if (under(o, off) || !u || !u.uMetal || u.uGlow.value > 0.005) return;
      body.push(o); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).applyMatrix4(toGun));
    });
    if (!body.length) return;
    // gun frame: y up, -z toward the muzzle, x across. Spots are picked on the body's own faces by area: faces turned to
    // the eye at the hip, off the top (the sights), the muzzle end and flat tops.
    const size = box.getSize(new V3()), top = box.max.y - size.y * 0.25, front = box.min.z + size.z * 0.15;
    const tris = [], A = new V3(), B = new V3(), Cc = new V3(), N = new V3(), E = new V3(), M4 = new THREE.Matrix4(), S = new V3(); let area = 0;
    this.camera.updateMatrixWorld(true);
    const camG = this.camera.getWorldPosition(new V3()).applyMatrix4(toGun), toCam = new V3();
    for (const m of body.concat(hand)) {
      const pos = m.geometry.attributes.position, ix = m.geometry.index, cnt = ix ? ix.count : pos.count, onHand = !body.includes(m);
      M4.multiplyMatrices(toGun, m.matrixWorld);
      for (let i = 0; i + 2 < cnt; i += 3) {
        A.fromBufferAttribute(pos, ix ? ix.getX(i) : i).applyMatrix4(M4); B.fromBufferAttribute(pos, ix ? ix.getX(i + 1) : i + 1).applyMatrix4(M4); Cc.fromBufferAttribute(pos, ix ? ix.getX(i + 2) : i + 2).applyMatrix4(M4);
        N.subVectors(B, A).cross(E.subVectors(Cc, A)); const ar = N.length() / 2; if (ar < 0.05) continue;
        N.normalize(); if (N.y > 0.75) continue;   // flat tops
        const cy = (A.y + B.y + Cc.y) / 3, cz = (A.z + B.z + Cc.z) / 3; if (cy > top || cz < front) continue;
        toCam.set((A.x + B.x + Cc.x) / 3, cy, cz).negate().add(camG); if (N.dot(toCam) < 0.25 * toCam.length()) continue;   // facing away from the eye at the hip
        S.set((A.x + B.x + Cc.x) / 3, cy, cz).applyMatrix4(W).project(this.camera); if (Math.abs(S.x) > 0.92 || Math.abs(S.y) > 0.9 || S.z < 0 || S.z > 1) continue;   // in view at the hip
        area += onHand ? ar * 0.5 : ar; tris.push({ m, onHand, a: A.clone(), b: B.clone(), c: Cc.clone(), n: N.clone(), acc: area });   // the glove takes smaller ones, less often
      }
    }
    if (!tris.length) return;
    const R0 = Math.min(2.1, Math.max(1.1, size.y * 0.08)) * (1 + 0.05 * (lv - 3)), far = size.length();
    let seed = (this.weaponDef * 977 + 13) >>> 0; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    // where the eye is, in gun terms, when this gun is aimed (the pose update() takes): growths stay out of the middle of
    // the view from there
    const cant = (this.feel && this.feel.cant) || this.autoCant || null;
    const ads = cant ? { X: 25, Y: cant[1], Z: cant[2] } : this.adsPose || { X: ((typeof window !== "undefined" && window.__adsX) || this.feel.adsX) || 26, Y: 0, Z: -(this.sightTop ?? this.sightZ) - 0.45 };
    const qi = quatVM(R(this.adsPose && !cant ? this.adsPose.P : 0, cant ? (cant[3] || 0) : 0, cant ? cant[0] : 0)).invert();
    const eyeG = P3(ads).negate().applyQuaternion(qi), fwdG = new V3(0, 0, -1).applyQuaternion(qi), rightG = new V3(1, 0, 0).applyQuaternion(qi), upG = new V3(0, 1, 0).applyQuaternion(qi);
    const inSights = (p, nrm, r) => { const v = p.clone().addScaledVector(nrm, r).sub(eyeG), dz = v.dot(fwdG); if (dz < 1) return false; const m = 1.3 * r / dz; return Math.abs(v.dot(rightG)) / dz < 0.14 + m && Math.abs(v.dot(upG)) / dz < 0.1 + m; };   // aimed, the view narrows to about 50 degrees
    const col = (c) => { const k = c.clone(); k.metal = 0; return k; };
    const C = { capC: col(INF.uInfCap.value), fleshC: col(INF.uInfFlesh.value), knotC: col(INF.uInfFlesh.value.clone().multiplyScalar(0.78)), glowC: col(INF.uInfGlow.value) };
    this.lumpJob = { n, lv, tris, area, fingers, inSights, rnd, R0, C, targets: body.concat(hand), placed: [], far, tries: 0 };
  }
  // About a millisecond of tries a frame, so fitting them never costs a frame (they grow in over a second or so): each
  // picks a spot by area and keeps it if it is on the outside (looking back down the face's normal, the first thing met
  // is this spot, not another part or the glove) and the eye can see it.
  stepLumps(ms) {
    const J = this.lumpJob, V3 = THREE.Vector3, W = this.gun.matrixWorld, ws = this.gun.getWorldScale(new V3()).x, rc = new THREE.Raycaster(), E = new V3(), N = new V3(), t0 = performance.now();
    for (let i = 0; (i === 0 || performance.now() - t0 < ms) && this.lumps.length < J.n && J.tries < 160; i++, J.tries++) {
      const pick = J.rnd() * J.area; let lo = 0, hi = J.tris.length - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (J.tris[md].acc < pick) lo = md + 1; else hi = md; }
      const T = J.tris[lo]; let u = J.rnd(), v = J.rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const p = T.a.clone().addScaledVector(E.subVectors(T.b, T.a), u).addScaledVector(N.subVectors(T.c, T.a), v), r = J.R0 * (0.65 + 0.35 * J.rnd()) * (T.onHand ? 0.6 : 1);
      if ((!T.onHand && J.fingers.some((sp) => sp.center.distanceTo(p) < sp.radius + r * 0.9)) || J.placed.some((q) => q.distanceTo(p) < r * 2.2) || J.inSights(p, T.n, r)) continue;
      const pW = p.clone().applyMatrix4(W), nW = T.n.clone().transformDirection(W);
      rc.set(pW.clone().addScaledVector(nW, J.far * ws), nW.clone().negate());
      const hit = rc.intersectObjects(J.targets, false)[0];
      if (!hit || hit.object !== T.m || hit.point.distanceTo(pW) > 0.4 * ws) continue;
      const eye = this.camera.getWorldPosition(new V3()); rc.set(eye, pW.clone().sub(eye).normalize());   // and seen from the eye
      const seen = rc.intersectObjects(J.targets, false)[0]; if (!seen || seen.object !== T.m || seen.point.distanceTo(pW) > 0.4 * ws) continue;
      const L = this.lumpAt(r, J.lv, J.rnd, J.C);
      L.position.copy(pW).addScaledVector(nW, -r * ws * 0.2); L.quaternion.setFromUnitVectors(new V3(0, 1, 0), nW); L.rotateY(J.rnd() * 6.28); L.scale.setScalar(ws);
      T.m.parent.attach(L); this.lumps.push(L); J.placed.push(p);
    }
    if (this.lumps.length >= J.n || J.tries >= 160) this.lumpJob = null;
  }
  // One growth, standing on +y: a low knot of pale mould with a lit pore and a cluster of small mushrooms (more with the level)
  // leaning out from it. Their materials carry a trace of glow, which keeps the crust overlay off them.
  lumpAt(r, lv, rnd, C) {
    const L = new THREE.Group(); L.userData.lump = true;
    const add = (geo, c, glow, x, y, z, sx, sy, sz, parent = L) => { const m = new THREE.Mesh(geo, vmMat(c, glow)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m; };
    add(LUMP_GEO, C.knotC, 0.012, 0, 0, 0, r * 0.85, r * 0.42, r * 0.85);
    const pa = rnd() * 6.28; add(PORE_GEO, C.glowC, 1.0, Math.cos(pa) * r * 0.4, r * 0.3, Math.sin(pa) * r * 0.4, r * 0.16, r * 0.12, r * 0.16);
    const nm = 1 + Math.floor(rnd() * Math.min(3, 1 + (lv - 3) * 0.4));
    for (let i = 0; i < nm; i++) {
      const a = rnd() * 6.28, d = i ? r * (0.35 + 0.25 * rnd()) : r * 0.1, k = i ? 0.55 + 0.25 * rnd() : 1;
      const h = r * (0.55 + 0.35 * rnd()) * k, cr = r * (0.6 + 0.2 * rnd()) * k;
      const M = new THREE.Group(); M.position.set(Math.cos(a) * d, r * 0.2, Math.sin(a) * d); L.add(M);
      M.rotation.set(Math.sin(a) * (d / r) * 0.9, 0, -Math.cos(a) * (d / r) * 0.9);   // leaning out from the knot
      add(STALK_GEO, C.fleshC, 0.012, 0, h / 2, 0, cr * 0.3, h, cr * 0.3, M);
      add(CAP_GEO, C.capC, 0.012, 0, h * 0.9, 0, cr, cr * 0.72, cr, M);
      add(GILL_GEO, C.glowC, 0.7, 0, h * 0.89, 0, cr * 0.9, cr * 0.9, 1, M).rotation.x = Math.PI / 2;
    }
    return L;
  }
  // ---------------------------------------------------------------- building
  Part(parent, meshId, loc, size, color, rot = null, glow = 0) {
    const gl = glow > 0 ? Math.min(1.3, glow * 0.45) : 0, m = new THREE.Mesh((meshId === 0 ? chamferBox(size.Y, size.Z, size.X) : meshId === 1 && Math.abs(size.X - size.Y) < 0.01 ? chamferRod(size.X, size.Z) : null) || PRIM.GEOS[meshId], vmMat(this.grading ? gunGrade(color, gl) : color, gl));
    m.position.copy(P3(loc));
    if (rot) m.quaternion.copy(quatVM(rot));
    m.scale.set(size.Y, size.Z, size.X);
    (parent || this.gun).add(m);
    this.parts.push(m);
    return m;
  }
  // Side profile ([x forward, z up] points) extruded across the gun to width w, with chamfered edges.
  // round: the edges are rounded over instead of chamfered (wood, polymer, leather); soft: the outline's corners are
  // rounded too, by up to that distance.
  Ext(pts, w, color, o = {}) {
    const bevel = Math.min(o.bevel === undefined ? 0.4 : o.bevel, w * (o.round ? 0.42 : 0.35));
    if (o.soft) pts = softCorners(pts, o.soft);
    const key = JSON.stringify([pts, w, bevel, o.holes || 0, o.round || 0]);
    let g = extCache.get(key);
    if (!g) {
      const sh = new THREE.Shape(pts.map((q) => new THREE.Vector2(q[0], q[1])));
      for (const h of o.holes || []) sh.holes.push(new THREE.Path(h.map((q) => new THREE.Vector2(q[0], q[1]))));
      g = new THREE.ExtrudeGeometry(sh, { depth: w - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: o.round ? 4 : 1, curveSegments: 6 });
      if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); markEdges(g);
      g.translate(0, 0, -(w - 2 * bevel) / 2);
      g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1));   // (x fwd, z up, depth) -> view (right, up, -fwd)
      extCache.set(key, g);
    }
    const gl = o.glow > 0 ? Math.min(1.3, o.glow * 0.45) : 0, m = new THREE.Mesh(g, vmMat(this.grading ? gunGrade(color, gl) : color, gl));
    m.position.set(o.y || 0, 0, 0);
    (o.parent || this.gun).add(m);
    this.parts.push(m);
    return m;
  }
  // A sculpted piece (its geometry already in viewmodel coordinates) placed at pos in the given parent.
  Mesh(parent, geo, color, glow, pos) { const m = new THREE.Mesh(geo, vmMat(this.grading ? gunGrade(color, glow) : color, glow)); m.position.copy(pos); (parent || this.gun).add(m); this.parts.push(m); return m; }
  // The forearm behind a hand on the gun is your gnome's own (NOTES 187, the user: show the outfit at the hands): the
  // sleeve with its stripes, bands, buttons and rolled cuffs, the cuff, the glove's cuff or gauntlet and the wraps round
  // the wrist, taken off the gnome (character.js) as the cast arm's are (NOTES 163). `at`: the wrist, `to`: the elbow,
  // both in the gun's coordinates (V); the sleeve runs from the wrist toward the elbow at the gnome's own proportions and
  // a plain run of the sleeve's cloth carries on to the elbow below the screen. Returns false if the gnome could not be built.
  gnomeForearm(parent, side, at, to, wK = 1) {
    const kit = armKit(); if (!kit) return false;
    const K = 0.41, W3 = P3(at), d3 = P3(to).sub(W3), dist = d3.length(); d3.normalize();
    const fa = new THREE.Group(), src = side > 0 ? 'R' : 'L', sl = kit['sl' + src].clone(true), wr = kit['wr' + src].clone(true);
    fa.add(sl); fa.add(wr); fa.scale.set(K * wK, K, K * wK);
    const q0 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d3);
    // turn it about its own length so the back of the sleeve (its buttons) is uppermost
    const v = new THREE.Vector3(0, 0, -1).applyQuaternion(q0), up = new THREE.Vector3(0, 1, 0).addScaledVector(d3, -d3.y); if (up.lengthSq() > 1e-4) { up.normalize(); const ang = Math.atan2(new THREE.Vector3().crossVectors(v, up).dot(d3), v.dot(up)); q0.premultiply(new THREE.Quaternion().setFromAxisAngle(d3, ang)); }
    fa.quaternion.copy(q0); const yW = 44.2 * kit.aK * K; fa.position.copy(W3).addScaledVector(d3, yW);
    fa.traverse((o) => { if (!o.isMesh) return; o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; const U = o.material && o.material.uniforms; if (U && U.uColor) o.material = vmClothMat(U.uColor.value, U.uGlow ? U.uGlow.value : 0, o.material.vertexColors); });
    parent.add(fa);
    if (dist > yW + 2) {   // (NOTES 540) the sleeve above the elbow: cloth that bunches and creases. It was a smooth pipe, and near the eye it filled the view like a tube of plaster
      const m = new THREE.Mesh(sleeveGeo(), vmClothMat(kit.cloth, 0, true)); m.position.copy(W3).addScaledVector(d3, yW - 2.4); m.quaternion.copy(q0); m.scale.set(wK, dist - yW + 2.4, wK); m.castShadow = m.receiveShadow = false; m.frustumCulled = false; parent.add(m); this.parts.push(m); }
    return true;
  }
  // (NOTES 539) the gun hand's forearm: from the wrist, wherever the gun has taken it, toward an elbow that keeps its place in the view (armP, armQ: the gun held quietly). A wrist bends so far and no farther; past that the arm goes along
  poseGunArm(armP, armQ) {
    const A = this.gunArm; if (!A || !this.hand || !this.hand.visible) return; const T = this.tq || (this.tq = [0, 1, 2, 3].map(() => new THREE.Vector3())), Q = this.tQ || (this.tQ = [0, 1].map(() => new THREE.Quaternion())), [w, e, d, g] = T, G = this.gun, H = this.hand;
    w.copy(this.handWrist).applyQuaternion(H.quaternion).add(H.position).applyQuaternion(G.quaternion).add(G.position); e.copy(this.gunElbow).applyQuaternion(armQ).add(armP).addScaledVector(g.copy(G.position).sub(armP), 0.7);
    d.copy(e).sub(w).applyQuaternion(Q[0].copy(G.quaternion).invert()).applyQuaternion(Q[1].copy(H.quaternion).invert()).normalize(); const an = d.angleTo(this.gunArmDir), mx = 0.5; if (an > mx) d.lerp(this.gunArmDir, 1 - mx / an).normalize();
    A.quaternion.setFromUnitVectors(this.gunArmDir, d);
  }
  // (NOTES 539) of a pair of pistols each has an arm of its own: the second one hangs on the first (it is part of the same model), so what the first one does is taken off it and its own put on. Not while they are being loaded: that is one move of both
  holdPair(dt, In, quietQ, lr, ll) {
    const B = this.A.twin; if (!B || !this.feel.twin || !this.support) return; const free = !In.reloading && !(this.toss || this.cToss); this.pairK = Math.max(0, Math.min(1, (this.pairK === undefined ? 1 : this.pairK) + (free ? dt * 5 : -dt * 9)));
    const k = this.pairK * this.pairK * (3 - 2 * this.pairK), S = B.userData.rest, G = this.gun, iq = G.quaternion.clone().invert(), q = iq.clone().multiply(quietQ).multiply(quatVM(R(ll[3], ll[4], ll[5])));
    const p = S.clone().applyQuaternion(quietQ).add(P3({ X: ll[0] - lr[0], Y: ll[1] - lr[1], Z: ll[2] - lr[2] })).applyQuaternion(iq); const drop = S.y - B.position.y;   // (drop: put down for a throw)
    if (k > 0.999) { B.position.copy(p); B.quaternion.copy(q); } else { B.position.lerp(p, k); B.quaternion.slerp(q, k); } if (free && drop > 0.01) B.position.y -= drop;
    const sp = this.supportRest.clone().sub(S).applyQuaternion(q).add(p); if (free && drop > 0.01) sp.y -= drop; this.support.position.lerp(sp, k); if (this.supHand && k > 0.001) this.supHand.quaternion.slerp(q, k); this.poseSupArm();
    if (this.flashTime > 0 && this.muzzle && this.twinLeft(this.shots)) this.muzzle.position.copy(this.muzzleRest).applyQuaternion(B.quaternion).add(B.position);
  }
  // the off hand's forearm, from its wrist (turned as the hand is turned) to the elbow
  poseSupArm() {
    if (!this.supArm || !this.supWrist) return;
    const wp = this.supWrist.clone(); if (this.supHand) wp.applyQuaternion(this.supHand.quaternion);
    this.supArm.position.copy(wp); const dir = this.supElbow.clone(); if (this.kickQ) dir.applyQuaternion(this.kickQ); dir.sub(wp).normalize(); if (this.cantR) dir.applyQuaternion(quatVM(R(0, 0, this.cantR)).invert()); /* a gun laid over on its side to aim it: the elbow stays where an elbow is, low and to the left (it went round with the gun, and the left arm came up from the right) */ if (this.elbowK > 0.001) { const w = wp.clone().applyQuaternion(this.support.quaternion).add(this.support.position), d2 = this.elbowG.clone().sub(w).applyQuaternion(this.support.quaternion.clone().invert()).normalize(); dir.lerp(d2, this.elbowK).normalize(); } if (this.pairK > 0.01 && this.feel && this.feel.twin && this.supHand) { const r = this.supElbow.clone().sub(this.supWrist).applyQuaternion(this.supHand.quaternion).normalize(), an = dir.angleTo(r), mx = 0.5; if (an > mx) dir.lerp(r, (1 - mx / an) * this.pairK).normalize(); }   /* a wrist bends so far and no farther (as poseGunArm) */ const tn = this.armTurn(dir, false);   // (NOTES 539) kickQ: the elbow does not go up and down with the shots
    if (tn) { this.supHand.quaternion.premultiply(tn); const w2 = this.supWrist.clone().applyQuaternion(this.supHand.quaternion); this.supArm.position.copy(w2); dir.applyQuaternion(tn); }
    this.supArm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); if (this.supArm.visible) (this.armWas || (this.armWas = new THREE.Vector3())).copy(dir);
  }
  // (NOTES 382) The off hand changes its hold (from the grip to a magazine and back) with a hand of another shape. The new one
  // takes over with the forearm just where the old one had it and turns to its own hold from there, so the arm never jumps.
  // dir: where the forearm wants to point now. Returns the turn to put on hand and arm this frame, or null.
  armTurn(dir, carrying) {
    if (this.armSide !== carrying) { this.armT = this.armSide === undefined || !this.armWas ? 1 : 0; this.armSide = carrying; if (this.armWas) this.armFrom = this.armWas.clone(); }
    const k = 1 - sstep(0, 0.17, this.armT || 0); if (k <= 0.001 || !this.armFrom) return null;
    return new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(dir, this.armFrom), k);
  }
  // Capsule between two points (fingers, wrists, sleeves).
  Cap(parent, a, b, r, color, r2 = r) {
    const A = P3(a), Bv = P3(b), d = Bv.clone().sub(A), len = d.length();
    const m = new THREE.Mesh(r2 === r ? PRIM.GEOS[1] : TAPER, vmMat(color, 0));
    m.position.copy(A).add(Bv).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    m.scale.set(r * 2, len, r * 2);
    (parent || this.gun).add(m); this.parts.push(m);
    for (const [q, rr] of [[A, r2], [Bv, r]]) { const sph = new THREE.Mesh(PRIM.GEOS[2], vmMat(color, 0)); sph.position.copy(q); sph.scale.setScalar(rr * 2); (parent || this.gun).add(sph); this.parts.push(sph); }
    return m;
  }
  Box(loc, size, color, rot = null, glow = 0, parent = null) { return this.Part(parent || this.gun, 0, loc, size, color, rot, glow); }
  Tube(loc, d, len, color, glow = 0, parent = null) { return this.Part(parent || this.gun, 1, loc, V(d, d, len), color, R(90, 0, 0), glow); }
  scene_(loc) {
    const g = new THREE.Group();
    g.position.copy(P3(loc));
    g.userData.rest = P3(loc);
    this.gun.add(g);
    this.parts.push(g);
    return g;
  }
  clear() {
    for (const m of this.lumps || []) m.removeFromParent(); this.lumps = []; this.lumpJob = null;   // Infection's growths go with the gun they were fitted to
    for (const p of this.parts) { p.removeFromParent(); if (p.userData.merged && !p.geometry.userData.kept) p.geometry.dispose(); }
    this.parts = [];
    this.bow = null; this.bowStr = null;
    this.supWrist = null; this.MagRoot = this.PumpRoot = this.SpinPart = this.CylPart = this.DoorRoot = this.support = this.supHand = this.muzzle = this.eject = this.hand = null; this.WhipCoil = null; this.whipPts = null;
    this.A = {};   // named moving parts: slide, hammer, bolt, lever, barrels, cover, charge, crank, emit, mag, pump, cyl...
    this.Cards = null; this.cardT = 9;
    for (const f of this.flyers || []) f.m.removeFromParent(); this.flyers = []; this.dropOld(); this.toss = this.cToss = 0;
    this.flash = [];
  }
  // ---- melee: the off hand whips a weapon across the view. Built once per weapon, in camera space (x right, y up, -z forward).
  // the weapon itself, handle up from the origin, with nothing holding it: used in the hand and on display
  static meleeTool(W) {
    const tool = new THREE.Group();
    const M = (c, glow = 0) => vmMat(new THREE.Color(c), glow);
    const box = (w, h, d, c, x, y, z, glow = 0) => { const m = new THREE.Mesh(BOXG, M(c, glow)); m.scale.set(w, h, d); m.position.set(x, y, z); tool.add(m); return m; };
    const cyl = (r, h, c, x, y, z, glow = 0, r2 = r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 10), M(c, glow)); m.position.set(x, y, z); tool.add(m); return m; };
    const steel = 0xb9bec8, dark = 0x3c3d46, wood = 0x6a4a32, woodD = 0x4a3222, edge = 0xf4f6fa, brass = 0xd9a441, leather = 0x2c2228, iron = 0x26262c;
    // ---- shaping kit. Blades are cut from an outline, not built from boxes: a thick body up to the grind line and a thin
    // bright strip from there to the edge, so every blade has a visible bevel. Metal uses the gun shader (it glints).
    const Mm = (c) => gunMaterial(new THREE.Color(c), 0, 1), Mw = (c) => vmMat(new THREE.Color(c), 0);
    const put = (m, x, y, z) => { m.position.set(x, y, z); tool.add(m); return m; };
    const mbox = (w, h, d, c, x, y, z, rz = 0) => { const m = new THREE.Mesh(BOXG, Mm(c)); m.scale.set(w, h, d); m.rotation.z = rz; return put(m, x, y, z); };
    const ball = (r, c, x, y, z, glow = 0, metal = false) => put(new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), metal ? Mm(c) : M(c, glow)), x, y, z);
    const mcyl = (r, h, c, x, y, z, r2 = r, seg = 12) => put(new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), Mm(c)), x, y, z);
    const ringY = (r, t, c, y, metal = false, x = 0, z = 0) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 14), metal ? Mm(c) : Mw(c)); m.rotation.x = Math.PI / 2; return put(m, x, y, z); };
    const outline = (pts, t, c, metal = true, hole = null) => {
      const s = new THREE.Shape(); pts.forEach(([x, y], k) => (k ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
      if (hole) { const h = new THREE.Path(); h.absarc(hole[0], hole[1], hole[2], 0, Math.PI * 2, true); s.holes.push(h); }
      const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: Math.min(0.05, t * 0.3), bevelSize: 0.05, bevelSegments: 1, curveSegments: 10 }); g.translate(0, 0, -t / 2);
      const m = new THREE.Mesh(g, metal ? Mm(c) : Mw(c)); tool.add(m); return m;
    };
    // a blade from samples [y, spineX, edgeX]: `grind` is how wide the bright bevel is
    const blade = (S, tBody, grind, cBody = steel, cEdge = edge, hole = null) => {
      const inner = S.map(([y, a, b]) => [Math.max(a + 0.02, b - grind * Math.min(1, (b - a) / (grind * 1.6))), y]);
      outline([...S.map(([y, a]) => [a, y]), ...inner.slice().reverse()], tBody, cBody, true, hole);
      outline([...inner, ...S.slice().reverse().map(([y, , b]) => [b, y])], tBody * 0.35, cEdge);
    };
    // a turned handle: rings of grip wrap, a butt cap, and the option of grain
    const grip = (r, h, c, y0 = -1.1, wraps = 0, cWrap = leather) => { cyl(r, h, c, 0, y0 + h / 2, 0, 0, r * 0.92); for (let k = 0; k < wraps; k++) ringY(r * 1.02, 0.09, cWrap, y0 + 0.35 + k * (h - 0.7) / Math.max(1, wraps - 1)); };
    const rivet = (x, y, z, c = brass) => { for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 8), Mm(c)); m.rotation.x = Math.PI / 2; put(m, x, y, s * z); } };
    // handle runs up from the fist at the origin; the business end is at +y, the cutting edge faces +x
    switch (W.model) {
      case 'knife': {   // Bowie: stacked-leather grip, brass guard and pommel, a clip point and a fuller
        grip(0.56, 3.5, 0x5a3a26, -1.1, 6, 0x33201a); mcyl(0.66, 0.45, brass, 0, -1.25, 0); ball(0.34, brass, 0, -1.6, 0, 0, true);
        mbox(3.0, 0.42, 1.0, brass, 0.15, 2.62, 0); ball(0.3, brass, 1.7, 2.62, 0, 0, true); ball(0.3, brass, -1.4, 2.62, 0, 0, true);
        blade([[2.8, -0.72, 0.95], [3.4, -0.75, 1.1], [6.5, -0.75, 1.2], [8.6, -0.72, 1.1], [10.0, -0.42, 0.72], [11.0, -0.02, 0.3], [11.7, 0.05, 0.07]], 0.3, 0.55);
        mbox(0.22, 4.4, 0.34, 0x8d939e, -0.3, 6.0, 0);   // fuller
        break;
      }
      case 'wrench': {   // (NOTES 372) the Engineer's pipe wrench: a red iron handle with a web let into it, a hooked jaw that slides on its screw, teeth in both
        const red = 0xb0382a, redD = 0x7a241c;
        outline([[-0.62, -1.9], [0.62, -1.9], [0.72, 1.0], [0.62, 5.2], [0.95, 7.2], [1.0, 8.6], [-1.15, 8.6], [-1.1, 7.0], [-0.7, 5.2], [-0.72, 1.0]], 0.95, red); mbox(0.5, 5.4, 1.06, redD, 0, 2.0, 0); mcyl(0.5, 1.2, steel, 0, -1.55, 0); { const r = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.17, 6, 14), Mm(steel)); r.position.set(0, -2.35, 0); tool.add(r); }
        for (let k = 0; k < 7; k++) ringY(0.84, 0.13, k % 2 ? 0x2c2228 : 0x40323a, -0.95 + k * 0.52);
        outline([[1.0, 7.0], [2.9, 7.0], [3.1, 7.5], [2.9, 8.2], [1.0, 8.3]], 1.15, steel); for (let k = 0; k < 5; k++) mbox(0.2, 0.26, 1.16, dark, 1.25 + k * 0.38, 8.28, 0, 0.6);   // the fixed jaw
        outline([[-1.0, 8.4], [-0.1, 8.4], [-0.05, 11.2], [0.5, 11.9], [2.7, 11.9], [3.1, 11.2], [3.35, 11.4], [3.3, 12.7], [2.6, 13.4], [0.2, 13.5], [-0.8, 12.7], [-1.05, 11.4]], 1.0, steel); for (let k = 0; k < 6; k++) mbox(0.2, 0.26, 1.02, dark, 0.75 + k * 0.38, 11.84, 0, 0.6);   // the hook that slides
        mcyl(0.86, 1.5, brass, -0.55, 9.4, 0, 0.86, 16); for (let k = 0; k < 4; k++) ringY(0.86, 0.09, 0x9a6f24, 8.85 + k * 0.36, true, -0.55, 0); rivet(-0.1, 7.7, 0.52);
        break;
      }
      case 'knuckles': {   // (NOTES 372) the Brawler's knuckle-duster: a brass bar cast over the four fingers, a stud on each, a palm grip behind
        const bw = 0xe0ac48; mbox(0.7, 5.5, 2.7, brass, 2.35, 0.55, 0); mbox(0.3, 5.0, 1.9, 0xb07c28, 2.7, 0.55, 0);
        for (let k = 0; k < 4; k++) { const y = -1.35 + k * 1.27, c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.62, 1.25, 4), Mm(steel)); c.rotation.z = -Math.PI / 2; c.rotation.x = Math.PI / 4; put(c, 3.35, y, 0); const r = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.24, 6, 12), Mm(bw)); r.rotation.y = 0; put(r, 1.55, y, 0); r.scale.set(1.2, 0.72, 1.6); }
        for (const y of [-2.05, 3.15]) mbox(2.6, 0.42, 1.3, brass, 1.0, y, 0); mcyl(0.5, 5.0, 0x5a3a26, -0.35, 0.55, 0); for (let k = 0; k < 5; k++) ringY(0.52, 0.08, leather, -1.4 + k * 0.95, false, -0.35, 0);
        break;
      }
      case 'hatchet': {   // a curved hickory haft, a wedged eye, and a bearded bit with a real edge
        cyl(0.52, 5.2, wood, 0.0, 1.4, 0, 0, 0.48); const up = cyl(0.48, 5.4, wood, 0.18, 6.3, 0, 0, 0.46); up.rotation.z = -0.07; ball(0.62, woodD, 0, -1.25, 0); for (let k = 0; k < 4; k++) ringY(0.56, 0.09, leather, -0.6 + k * 0.5);
        outline([[-1.0, 7.0], [-1.05, 8.6], [0.9, 8.7], [2.3, 9.3], [3.3, 9.9], [3.3, 5.6], [2.4, 6.5], [0.9, 6.95]], 1.0, dark);
        outline([[3.3, 9.9], [4.25, 10.25], [4.6, 8.9], [4.6, 6.9], [4.2, 5.2], [3.3, 5.6]], 0.3, edge);
        mbox(0.7, 0.35, 0.75, 0xd8c8a0, 0.2, 8.82, 0); mbox(1.9, 1.5, 1.12, iron, -0.1, 7.8, 0);   // wedge, and the eye collar
        break;
      }
      case 'staff': {   // the Mage's staff (NOTES 154): a crooked length of blackthorn, a leather wrap, and a lump of violet quartz caught in its own roots
        const pts = []; for (let k = 0; k <= 12; k++) { const y = -2 + k * 1.55; pts.push(new THREE.Vector3(Math.sin(k * 1.3) * 0.22, y, Math.cos(k * 0.9) * 0.18)); }
        const crook = new THREE.CatmullRomCurve3(pts); put(new THREE.Mesh(new THREE.TubeGeometry(crook, 40, 0.5, 8, false), Mw(0x4a3426)), 0, 0, 0);
        for (let k = 0; k < 4; k++) ball(0.62, 0x3a281c, Math.sin(k * 2.1) * 0.35, 2 + k * 3.4, Math.cos(k * 2.1) * 0.3);   // knots
        for (let k = 0; k < 7; k++) ringY(0.56, 0.08, k % 2 ? 0x5a3a26 : 0x3a2418, -0.9 + k * 0.42);
        for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + 0.4, c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 15.4, 0), new THREE.Vector3(Math.cos(a) * 0.75, 16.4, Math.sin(a) * 0.75), new THREE.Vector3(Math.cos(a + 0.5) * 0.95, 17.9, Math.sin(a + 0.5) * 0.95), new THREE.Vector3(Math.cos(a + 1) * 0.55, 19.1, Math.sin(a + 1) * 0.55), new THREE.Vector3(Math.cos(a + 1.4) * 0.15, 19.6, Math.sin(a + 1.4) * 0.15)]);
          put(new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.17, 6, false), Mw(0x4a3426)), 0, 0, 0); }   // three roots wrap round the stone and meet over it
        const gem = put(new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshBasicMaterial({ color: 0xd8b8ff })), 0, 17.9, 0); gem.scale.set(0.8, 1.3, 0.8); gem.rotation.y = 0.5;
        put(new THREE.Mesh(new THREE.SphereGeometry(1.9, 12, 10), new THREE.MeshBasicMaterial({ color: 0xb98cff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })), 0, 17.9, 0);
        break;
      }
      case 'bat': {   // turned ash, taped grip, three wraps of wire and nails driven through the barrel
        const pts = [[0, -1.5], [0.78, -1.45], [0.82, -1.1], [0.5, -0.75], [0.46, 4.5], [0.6, 8], [0.92, 11.5], [1.06, 14.2], [0.98, 15.3], [0.55, 15.9], [0, 16.0]].map(([x, y]) => new THREE.Vector2(x, y));
        put(new THREE.Mesh(new THREE.LatheGeometry(pts, 14), Mw(0xc9a46a)), 0, 0, 0);
        for (let k = 0; k < 9; k++) ringY(0.5, 0.075, k % 2 ? 0x1c1a20 : 0x34303a, -0.5 + k * 0.5);
        for (let k = 0; k < 3; k++) { const y = 10.6 + k * 1.5, r = 0.92 + k * 0.06; const w = ringY(r + 0.06, 0.07, 0x8a8f99, y, true); w.rotation.z = 0.25 * (k - 1); }
        for (let k = 0; k < 7; k++) { const a = k * 2.4, y = 10.2 + k * 0.72, r = 0.9 + (y - 10) * 0.03; const n = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.03, 1.5, 6), Mm(0xa9aeb8)); n.rotation.z = Math.PI / 2; n.rotation.y = -a; put(n, Math.cos(a) * (r + 0.45), y, Math.sin(a) * (r + 0.45)); ball(0.14, 0x8a8f99, Math.cos(a) * (r - 0.02), y, Math.sin(a) * (r - 0.02), 0, true); }
        break;
      }
      case 'prod': {   // ribbed grip, a battery box with a switch, hazard-banded pole, coil and a forked tip with a live spark
        grip(0.62, 4.6, 0x1c1a20, -1.2, 7, 0x34303a); mcyl(0.72, 0.4, iron, 0, -1.35, 0);
        mbox(1.5, 2.3, 1.3, 0x2f3a2c, 0, 4.7, 0); mbox(0.3, 0.5, 0.3, 0xc8211b, 0.9, 5.2, 0); mbox(1.56, 0.25, 1.36, 0x1c1a20, 0, 5.75, 0); mbox(1.56, 0.25, 1.36, 0x1c1a20, 0, 3.65, 0);
        cyl(0.36, 9.6, 0xe8c81e, 0, 10.6, 0); for (let k = 0; k < 4; k++) cyl(0.375, 0.7, 0x1c1a20, 0, 7.2 + k * 2.2, 0);
        for (let k = 0; k < 8; k++) { const r = ringY(0.52, 0.07, 0xc97a3a, 13.4 + k * 0.24, true); r.rotation.z = 0.12; }
        mcyl(0.5, 0.7, iron, 0, 15.6, 0);
        for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 2.4, 6), Mm(0xd08a4a)); t.rotation.z = -s * 0.22; put(t, s * 0.62, 17.0, 0); ball(0.13, 0xe8eef8, s * 0.88, 18.15, 0, 0, true); }
        ball(0.34, 0x9fe2ff, 0, 18.1, 0, 2.6); ball(0.2, 0xffffff, 0, 18.1, 0, 3);
        break;
      }
      case 'machete': {   // a long belly-heavy blade, riveted scales and a hooked pommel
        outline([[-0.62, -1.5], [0.2, -1.6], [0.9, -1.2], [0.62, -0.4], [0.6, 2.9], [-0.6, 2.9]], 0.95, 0x1c1a20, false);
        rivet(0, 0.0, 0.5); rivet(0, 1.1, 0.5); rivet(0, 2.2, 0.5); mbox(1.5, 0.3, 1.05, iron, 0, 3.05, 0);
        blade([[3.2, -0.72, 0.62], [6.0, -0.78, 0.85], [10.0, -0.82, 1.35], [14.0, -0.7, 1.95], [16.4, -0.3, 2.2], [17.6, 0.5, 1.95], [18.3, 1.2, 1.45]], 0.26, 0.75);
        for (let k = 0; k < 3; k++) mbox(0.12, 0.5, 0.3, 0x8d939e, -0.45, 4.2 + k * 0.7, 0);   // spine notches
        break;
      }
      case 'sledge': {   // a long haft with tape and a flared butt, a chamfered steel head with struck faces and a wedge
        cyl(0.55, 14.6, wood, 0, 5.9, 0, 0, 0.5); ball(0.7, woodD, 0, -1.45, 0); for (let k = 0; k < 7; k++) ringY(0.58, 0.085, leather, -0.7 + k * 0.52); ringY(0.6, 0.1, iron, 11.6, true);
        mbox(5.4, 3.5, 3.5, dark, 0, 14.6, 0);
        for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.35, 0.9, 8), Mm(0x6a6d78)); c.rotation.z = -s * Math.PI / 2; c.rotation.x = Math.PI / 8; put(c, s * 3.15, 14.6, 0); const f = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.22, 8), Mm(0xc9cdd6)); f.rotation.z = Math.PI / 2; f.rotation.x = Math.PI / 8; put(f, s * 3.7, 14.6, 0); }
        mbox(1.5, 0.3, 1.5, 0x77452a, 0, 16.42, 0); mbox(0.9, 0.36, 0.5, 0xd8c8a0, 0, 16.5, 0);
        for (const [x, z] of [[-1.6, 1.78], [1.6, 1.78], [-1.6, -1.78], [1.6, -1.78]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 8), Mm(0x8a8f99)); r.rotation.x = Math.PI / 2; put(r, x, 14.6, z); }
        mbox(2.2, 0.5, 3.56, 0x7a3b24, 0.4, 13.2, 0);   // rust along the bottom edge
        break;
      }
      case 'brand': {   // a wrapped wooden grip, a hand guard, a twisted iron shank and a head that is still glowing
        grip(0.52, 4.0, wood, -1.1, 5, leather); ball(0.42, woodD, 0, -1.3, 0); { const lp = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.06, 5, 12), Mw(leather)); put(lp, 0.5, -1.9, 0); }
        mcyl(1.3, 0.16, iron, 0, 3.1, 0); cyl(0.26, 3.2, iron, 0, 4.9, 0);
        for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(BOXG, Mm(k > 5 ? 0x7a3a22 : iron)); b.scale.set(0.5, 0.52, 0.5); b.rotation.y = k * 0.5; put(b, 0, 6.7 + k * 0.5, 0); }
        cyl(0.24, 3.4, 0xa8421c, 0, 12.6, 0, 0.5); cyl(0.26, 0.8, 0xff7a2a, 0, 14.0, 0, 1.4);
        { const r = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.28, 8, 20), M(0xff8a2a, 2.2)); put(r, 0, 16.1, 0); const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.14, 6, 20), M(0xffe9a0, 3)); put(r2, 0, 16.1, 0); }
        box(0.36, 3.3, 0.5, 0xffb347, 0, 16.1, 0, 2.6); box(2.2, 0.36, 0.5, 0xffb347, 0, 16.6, 0, 2.6); box(1.5, 0.36, 0.5, 0xffb347, 0, 15.4, 0, 2.6);   // the mark: a barred D
        break;
      }
      case 'cleaver': {   // a full-tang block of steel: riveted scales, a bolster, a hang hole and old stains
        outline([[-0.6, -1.5], [0.55, -1.6], [0.7, -0.6], [0.6, 2.7], [-0.6, 2.7]], 1.0, 0x5a3a26, false); rivet(0, -0.4, 0.52); rivet(0, 1.4, 0.52); mbox(1.5, 0.5, 1.1, iron, 0, 2.95, 0);
        blade([[3.2, -0.75, 3.9], [3.6, -0.78, 4.9], [8.6, -0.78, 5.1], [10.0, -0.7, 4.85], [10.5, -0.3, 4.0], [10.6, 0.6, 3.0]], 0.42, 0.8, 0xa9aeb8, edge, [3.4, 9.2, 0.42]);
        for (const [x, y, w, h] of [[3.0, 5.0, 1.5, 0.9], [3.9, 6.2, 0.8, 1.7], [2.2, 7.6, 1.1, 0.6]]) for (const s of [-1, 1]) { const b = new THREE.Mesh(BOXG, Mw(0x6e1418)); b.scale.set(w, h, 0.02); put(b, x, y, s * 0.27); }
        mbox(0.3, 6.6, 0.5, 0x7d838e, -0.6, 6.6, 0);   // the thick spine
        break;
      }
      case 'katana': {   // wrapped hilt with a cap, a round guard and collar, and a long blade with a real curve and a ridge line
        // (NOTES 224) the hilt is long enough for two fists, one under the other, with the guard clear above the top one
        cyl(0.5, 7.6, 0x7a1b20, 0, 0.4, 0); mcyl(0.6, 0.5, brass, 0, -3.55, 0);
        for (let k = 0; k < 11; k++) { const d = new THREE.Mesh(BOXG, Mw(0x16131a)); d.scale.set(0.62, 0.34, 1.06); d.rotation.z = k % 2 ? 0.55 : -0.55; put(d, 0, -2.9 + k * 0.66, 0); }
        ball(0.18, brass, 0.5, 1.5, 0.3, 0, true);
        mcyl(1.45, 0.2, 0x2a2430, 0, 4.4, 0); mcyl(1.3, 0.24, brass, 0, 4.4, 0); mbox(1.0, 0.9, 0.6, brass, 0.1, 5.0, 0);
        { const S = []; for (let k = 0; k <= 16; k++) { const y = 5.4 + k * 1.2, c = -0.0075 * (y - 5.4) * (y - 5.4), w = k > 14 ? 1.25 * (16 - k) / 2 + 0.04 : 1.25; S.push([y, -0.6 + c + (k > 14 ? (k - 14) * 0.32 : 0), -0.6 + c + w + (k > 14 ? (k - 14) * 0.05 : 0)]); } blade(S, 0.24, 0.42); }
        break;
      }
      default: {   // the gravedigger's shovel: a D-grip, a long shaft into a socket, and a pointed spade with stepped shoulders and grave dirt on it
        { const d = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.24, 8, 14, Math.PI), Mw(woodD)); d.rotation.z = Math.PI; put(d, 0, -0.2, 0); cyl(0.24, 2.3, woodD, 0, -0.2, 0).rotation.z = Math.PI / 2; mbox(0.5, 0.9, 0.6, iron, -1.15, -0.1, 0); mbox(0.5, 0.9, 0.6, iron, 1.15, -0.1, 0); }
        cyl(0.48, 11.4, wood, 0, 5.6, 0, 0, 0.44); mcyl(0.62, 2.6, 0x8a6a28, 0, 12.4, 0, 0.5); rivet(0, 12.0, 0.6, iron); rivet(0, 13.0, 0.56, iron);
        outline([[-2.6, 13.6], [-2.95, 14.3], [-2.7, 18.4], [-1.6, 20.6], [0, 21.9], [1.6, 20.6], [2.7, 18.4], [2.95, 14.3], [2.6, 13.6]], 0.26, 0xc9982a);
        outline([[-2.7, 18.4], [-1.6, 20.6], [0, 21.9], [1.6, 20.6], [2.7, 18.4], [2.1, 18.5], [1.25, 20.2], [0, 21.2], [-1.25, 20.2], [-2.1, 18.5]], 0.1, 0xfff0c8);
        mbox(0.5, 5.6, 0.42, 0xa67c1e, 0, 16.3, 0); for (const s of [-1, 1]) mbox(1.3, 0.36, 0.7, 0x8a6a28, s * 2.2, 13.75, 0);
        for (const [x, y, w, h] of [[-0.9, 20.0, 1.6, 1.1], [0.9, 19.2, 1.2, 1.3], [0, 20.8, 1.0, 0.7]]) for (const s of [-1, 1]) { const b = new THREE.Mesh(BOXG, Mw(0x3d2a1c)); b.scale.set(w, h, 0.02); put(b, x, y, s * 0.16); }
        break;
      }
    }
    return tool;
  }
  // a melee weapon for the world to show (the mystery box, the wheel, the shop shelf): the same model, lit by the world, standing on its butt, centred
  static meleeDisplay(W, size = 70) {
    const tool = ViewModel.meleeTool(W);
    tool.traverse((o) => {
      if (!o.isMesh) return; const src = o.material, key = src.uniforms.uColor.value.getHexString() + '|' + src.uniforms.uGlow.value;
      if (!worldMats.has(key)) { const m = toonMaterial({ glow: src.uniforms.uGlow.value }); m.uniforms.uColor.value.copy(src.uniforms.uColor.value); worldMats.set(key, m); }
      o.material = worldMats.get(key);
    });
    const b = new THREE.Box3().setFromObject(tool), c = b.getCenter(new THREE.Vector3()), h = b.max.y - b.min.y; tool.position.sub(c);
    const g = new THREE.Group(); g.add(tool); g.scale.setScalar(size / h); return g;
  }
  meleeBuild(W) {
    if (this.mg) { this.scene.remove(this.mg); this.mg.traverse((o) => { if (o.geometry && o.geometry !== BOXG && o.isMesh) o.geometry.dispose(); }); }
    const g = new THREE.Group(), tool = ViewModel.meleeTool(W); g.add(tool);
    const sk = Meta.skin(), M = (c, glow = 0) => vmMat(new THREE.Color(c), glow);
    // The weapon sits in a fist at the end of a full arm. The arm hangs off a shoulder pivot below the screen, so the
    // swing is the arm rotating about that shoulder, never a weapon sliding through the air.
    // the body you built shows in the arm: its length carries the weapon further out, its weight thickens the sleeve
    const shp = Meta.shape(), wK = shp.weight > 0 ? 1 + 0.22 * shp.weight : 1 + 0.14 * shp.weight;
    const ARM = 21 * (1 + 0.1 * shp.arms), pivot = new THREE.Group(), hand = new THREE.Group(); hand.position.set(0, 0, -ARM); pivot.add(hand);
    g.remove(tool); hand.add(tool); tool.scale.setScalar(0.62); this.mtool = tool; this.mhand = hand;
    // The handle passes through the fist and the butt shows below it. `shaft` carries the model so the fist stays put
    // while the weapon is slid down in the grip.
    const shaft = new THREE.Group(); while (tool.children.length) shaft.add(tool.children[0]); { const bb = new THREE.Box3().setFromObject(shaft); this.mBlade = [Math.max(1, bb.max.y * 0.32), Math.max(2, bb.max.y * 0.98)]; } shaft.position.y = -0.75; tool.add(shaft); this.mshaft = shaft;
    // (NOTES 226) the fists are the same sculpted hand the guns are held with (hands.js fistParts: four jointed fingers
    // round the handle, a thumb over them, the back of the hand and a wrist), not a stack of rings. side 1 is the right
    // hand, -1 the left (the same hand mirrored). The handle runs up the fist's own Y; the wrist leaves toward +Z.
    const HK = 0.24, AD = [-0.71, -0.5, -0.5];   // hand units to fist units; the way the forearm leaves the wrist (back toward you, out to the side, down), in the hand builder's own axes: its (x, y, z) come out here as (y, z, -x), and what it builds is a left hand
    const fistOn = (parent, y, scale = 1, side = 1) => {
      const F = new THREE.Group(); F.position.set(0, y, 0); F.scale.set(-scale * side, scale, scale); parent.add(F);
      const H = fistParts([0, 0, 0], [0, 0, 1], 1.15, [1, 0, 0]), m = new THREE.Group(); for (const q of handWear(handMesh(H.parts, 'mfist' + handKey(H.parts), { arm: { w: H.wrist, dir: AD, reach: 2.2 } }))) m.add(new THREE.Mesh(q.geo, q.mat)); m.scale.setScalar(HK); F.add(m);
      F.userData.wrist = new THREE.Vector3((H.wrist[1] + AD[1] * 1.6) * HK, (H.wrist[2] + AD[2] * 1.6) * HK, -(H.wrist[0] + AD[0] * 1.6) * HK);
      return F;
    };
    // the fists ride the tool, not the arm, so the fingers stay round the handle however the wrist turns
    const fist = fistOn(tool, -0.25, 1.12 / 0.62, 1); this.mhand1 = fist;
    // long tools are swung with both hands: the second closes on the haft further up (only with the blade drawn; a quick swing is one-handed)
    const TWO = { bat: 2.3, katana: 2.2, sledge: 3.6, shovel: 3.8 }[W.model] || 0;
    if (TWO) {
      // A right-hander's strong hand goes on top: with both hands on, the weapon slides down through the right fist and the
      // left closes on the butt end below it. (Hafts only: a sword's grip is too short to give up that much.)
      this.mTwoDrop = ['bat', 'sledge', 'shovel'].includes(W.model) ? TWO / 0.62 : W.model === 'katana' ? 1.55 : 0;   // the katana slides down just far enough to put its guard on top of the right fist
      this.mhand2 = fistOn(tool, W.model === 'katana' ? -3.6 : this.mTwoDrop ? -this.mTwoDrop : TWO / 0.62, 1.08 / 0.62, -1);
      // its arm is not part of the tool: it is strung each frame from the left shoulder to wherever that fist is, so it
      // reads as an arm in every pose
      const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.6 * wK, 1.1 * wK, 1, 18), M(sk.sleeve)); g.add(a2); this.marm2 = a2;
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.76 * wK, 0.8 * wK, 1.1, 18), M(sk.cuff)); g.add(c2); this.mcuff2 = c2;
    } else { this.mhand2 = null; this.marm2 = null; this.mcuff2 = null; this.mTwoDrop = 0; }
    this.mModel = W.model || 'shovel';
    // the forearm is strung each frame from the elbow to the right fist's wrist (meleeArms), so it always meets the hand
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.6 * wK, 1.05 * wK, 1, 18), M(sk.sleeve)); g.add(fore); this.marm1 = fore; this.mElbow = new THREE.Vector3(0, 0, -ARM * 0.47);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(1.5 * wK, 1.05 * wK, ARM * 0.6, 18), M(sk.sleeve)); upper.rotation.x = Math.PI / 2; upper.position.set(0, 0, -ARM * 0.25); pivot.add(upper);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.76 * wK, 0.8 * wK, 1.1, 18), M(sk.cuff)); g.add(cuff); this.mcuff1 = cuff;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(1.07 * wK, 1.1 * wK, 0.7, 18), M(sk.stripe)); stripe.rotation.x = Math.PI / 2; stripe.position.set(0, 0, -ARM * 0.47); pivot.add(stripe);
    pivot.rotation.order = 'YXZ'; g.add(pivot); this.mpivot = pivot;
    g.visible = false; this.scene.add(g); this.mg = g; this.mgName = W.name;
    if (!this.mtrail) this.mtrail = new BladeTrail(this.scene); this.mtrail.clear();
  }
  // string the second arm from the off-side shoulder to the second fist (view space)
  // (NOTES 227) A hand can turn round the handle it holds. Each frame each fist is rolled about the hilt so its wrist faces
  // its own elbow, and tipped a little toward it, so the forearm always leaves in the line of the wrist; what is left
  // over is an ordinary bend of the wrist. Before, the fist was fixed to the sword and the forearm met it at any angle.
  meleeAim(F, elbowWorld) {
    const e = F.parent.worldToLocal(elbowWorld.clone()).sub(F.position), w = F.userData.wrist, sx = Math.sign(F.scale.x) || 1;
    let want = Math.atan2(e.x, e.z) - Math.atan2(w.x * sx, w.z), d = want - F.rotation.y; d -= Math.round(d / 6.2832) * 6.2832;
    F.rotation.y += F.userData.aimed ? d * 0.4 : d;
    // tip: how far above or below the fist the elbow sits, against the slope the wrist is built with; kept small, a wrist only bends so far
    const flat = Math.hypot(e.x, e.z) || 1, slope = Math.atan2(e.y, flat) - Math.atan2(w.y, Math.hypot(w.x, w.z) || 1), tip = Math.max(-0.4, Math.min(0.4, slope * 0.6));
    const ax = Math.cos(F.rotation.y), az = -Math.sin(F.rotation.y);   // the axis across the hand, level with the hilt's cross-section
    const tx = -tip * ax, tz = -tip * az; F.rotation.x += ((tx) - F.rotation.x) * (F.userData.aimed ? 0.4 : 1); F.rotation.z += ((tz) - F.rotation.z) * (F.userData.aimed ? 0.4 : 1);
    F.rotation.order = 'YXZ'; F.userData.aimed = true;
  }
  meleeArm2() {
    if (this.mg && this.mg.visible && this.mhand1 && this.mhand1.userData.wrist) { this.mg.updateMatrixWorld(true); this.meleeAim(this.mhand1, this.mpivot.localToWorld(this.mElbow.clone())); if (this.mhand2 && this.wield) this.meleeAim(this.mhand2, new THREE.Vector3(-8.5, -19, 4)); }
    if (this.marm1 && this.mg && this.mg.visible) {   // the right forearm: elbow (on the shoulder pivot) to the right fist's wrist
      this.mg.updateMatrixWorld(true); const to = this.mhand1.localToWorld(this.mhand1.userData.wrist.clone()), from = this.mpivot.localToWorld(this.mElbow.clone()), d = to.clone().sub(from), len = d.length(); d.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); this.marm1.position.copy(from).addScaledVector(d, len * 0.5); this.marm1.quaternion.copy(q); this.marm1.scale.set(1, Math.max(1, len), 1);
      this.mcuff1.position.copy(to).addScaledVector(d, -0.7); this.mcuff1.quaternion.copy(q); }
    const F = this.mhand2, A = this.marm2, C = this.mcuff2; if (!A) return;
    const both = !!this.wield && this.mg.visible, on = both && !this.castUp && !this.goldUp; A.visible = C.visible = F.visible = on;   // (NOTES 517) the left hand is off it while it throws or casts
    if (this.mshaft) this.mshaft.position.y = -0.75 - (both ? this.mTwoDrop || 0 : 0);   // a quick one-handed swing holds it by the end, as before
    if (!on) return;
    this.mg.updateMatrixWorld(true);
    const to = F.localToWorld(F.userData.wrist.clone()), from = new THREE.Vector3(-8.5, -19, 4), d = to.clone().sub(from), len = d.length(); d.normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    A.position.copy(from).addScaledVector(d, len * 0.5); A.quaternion.copy(q); A.scale.set(1, Math.max(1, len), 1);
    C.position.copy(to).addScaledVector(d, -0.7); C.quaternion.copy(q);
  }
  meleeShow(W) { this.meleeBuild(W); this.mT = 0; this.mDur = 0.5; this.mStep = 3; }   // new weapon: flourish it once
  meleeSwing(W, step, dur) { if (!this.wield && this.castUp && this.cT > this.cM.let) this.cT = this.cDur; if (this.mgName !== W.name || !this.mg) this.meleeBuild(W); this.mT = 0; this.mDur = dur; this.mStep = step; this.mReach = W.range; }
  tickMelee(dt) {
    if (typeof window !== "undefined" && window.__mFreeze != null) { this.mT = window.__mFreeze; this.mDur = 1; }   // tests: hold a swing at one point
    if (!this.mg) { this.mDip = 0; return; }
    const active = this.mT !== undefined && this.mT < this.mDur && !this.hidden && !this.scoped;
    this.mDip = glide(this.mDS || (this.mDS = gst(1)), 0, active ? 1 : 0, active ? 60 : 22, 1, dt);   // gun drops out of the way, then comes back up
    const P = this.mpivot, tool = this.mtool, EDGED = { knife: 1, hatchet: 1, machete: 1, cleaver: 1, katana: 1 }[this.mModel];
    // Every frame works out where the arm should be, then the arm is eased there. Nothing snaps: a swing grows out of the
    // rest pose and settles back into it, and one swing runs straight into the next.
    const TP = this.mTP || (this.mTP = [0, 0, 0, 0, 0, 0, 0]);   // pivot x y z, pivot rx ry, tool rx rz
    const apply = (flip, ease) => {
      this.mg.visible = true; this.mg.position.set(0, 0, 0); this.mg.rotation.set(0, 0, 0);
      if (!this.mCur) { this.mCur = TP.slice(); this.mVel = [0, 0, 0, 0, 0, 0, 0]; } const C = this.mCur, G = { x: C, v: this.mVel || (this.mVel = [0, 0, 0, 0, 0, 0, 0]) };
      for (let k = 0; k < 7; k++) glide(G, k, TP[k], ease * 1.9, active ? 0.92 : 0.8, dt);   // (NOTES 382) the arm takes up speed into the swing and settles out of it
      P.position.set(C[0], C[1], C[2]); P.rotation.set(C[3], C[4], 0); tool.rotation.set(C[5], 0, C[6]);
      { let d = flip - (this.mFlip || 0); d -= Math.round(d / 6.2832) * 6.2832; this.mFlip = (this.mFlip || 0) + d * (1 - Math.exp(-dt * 24)); this.mshaft.rotation.y = this.mFlip; }   // the blade turns over in the hand; it used to snap
    };
    if (!active) {
      if (this.mtrail) this.mtrail.tick(dt, null, null);
      if (!(this.wield && !this.hidden)) { this.mg.visible = false; this.wRaise = 0; this.mCur = null; this.meleeArm2(); return; }
      // blade in hand: it rests in the right fist, low and angled across the view, and rides the walk
      this.wRaise = Math.min(1, (this.wRaise || 0) + dt * 5);
      const r = this.wRaise, e = 1 - (1 - r) * (1 - r), bob = Math.sin((this.bobPhase || 0) * 2) * 0.3 * (this.bobAmp || 0);
      // winding up a heavy blow: the arm comes up and back over the shoulder, and trembles when it is as far as it goes
      const c = this.mCharge || 0, cs = c * c * (3 - 2 * c), sh = c >= 1 ? Math.sin(performance.now() * 0.06) * 0.25 : 0;
      // (NOTES 225) the rest pose: the right arm comes in from the right and the blade stands nearly upright, so both fists
      // show one under the other with an arm to each. Before, you looked straight down the right forearm and the left hand hid behind it.
      TP[0] = 15 - cs * 1.5 + sh; TP[1] = -12.5 - (1 - e) * 10 + bob + cs * 4 - 30 * (this.wildDown || 0); TP[2] = -1 + cs * 2; TP[3] = 0.5 + cs * 0.62; TP[4] = 0.6 - cs * 0.3; TP[5] = -0.4 + cs * 1.2; TP[6] = 0.3 - cs * 0.2;
      if (r < 1) this.mCur = null;   // still coming up from below: follow exactly
      apply(EDGED ? Math.PI / 2 : 0, 15);   // (NOTES 227) at rest the cutting edge faces out, away from you, and the blade curves back toward you
      this.meleeArm2();
      return;
    }
    if (this.wield) this.wRaise = 1;
    this.mT += dt;
    // wind back a touch, whip through, then follow through
    const t = Math.min(1, this.mT / this.mDur), w = Math.min(1, t / 0.6), wb = (this.mReach || 240) > 280 ? 0.22 : 0.12, s = w < 0.16 ? -wb * Math.sin(w / 0.16 * Math.PI) : 1 - Math.pow(1 - (w - 0.16) / 0.84, 2.4), out = Math.max(0, (t - 0.72) / 0.28);
    const L = (a, b) => a + (b - a) * s;
    // The last number in each move is which way the cutting edge has to face: 0 leads to the right, 1 to the left, 2 forward
    // and down (chops and thrusts). The blade is turned in the hand to suit, so the edge always leads the cut.
    // Every weapon has its own three moves (two in the chain and a finisher). They are written for the left arm, which
    // throws a quick swing with a gun in the other hand; with the blade drawn they are mirrored onto the right.
    const MOVE = {
      slashA: () => [-8, -15, -1, L(0.8, 0.66), L(0.9, -0.8), 0, -0.5, 0, L(0.5, -1.25), 0],              // flat, left to right
      slashB: () => [-8, -15, -1, L(0.66, 0.8), L(-0.8, 0.9), 0, -0.5, 0, L(-1.25, 0.5), 1],              // flat, back across
      diagA: () => [-7, -15, -1, L(1.08, 0.36), L(0.75, -0.6), 0, L(-0.15, -0.95), 0, L(0.4, -0.95), 0],  // chop, high left to low right
      diagB: () => [-7, -15, -1, L(1.08, 0.36), L(-0.6, 0.7), 0, L(-0.15, -0.95), 0, L(-0.95, 0.4), 1],   // chop, high right to low left
      rise: () => [-7, -15.5, -1, L(0.3, 1.02), L(-0.7, 0.55), 0, L(-1.05, -0.2), 0, L(-1.2, 0.3), 1],    // rising cut
      haul: () => [-6, -15, -1, L(0.74, 0.6), L(1.15, -1.0), 0, -0.32, 0, L(0.75, -1.5), 0],              // two hands, all the way round
      haulB: () => [-6, -15, -1, L(0.6, 0.74), L(-1.0, 1.15), 0, -0.32, 0, L(-1.5, 0.75), 1],
      over: () => [-5, -16, -1, L(1.25, 0.08), L(-0.1, 0), 0, L(0.3, -1.1), 0, 0.1, 2],                   // overhead
      smash: () => [-4, -16, -1, L(1.42, 0.0), 0, 0, L(0.55, -1.25), 0, 0, 2],                            // overhead, from as far back as it goes
      punch: () => [-5.5, -13, L(8, -11), 0.5, L(0.34, 0.03), 0, L(-0.7, -0.4), 0, -1.35, 3],                   // a straight punch, knuckles first
      hook: () => [-7, -14, L(2, -7), L(0.7, 0.56), L(0.95, -0.35), 0, L(-0.6, -0.35), 0, L(-1.0, -1.5), 3],       // a hook across
      stab: () => [-5.5, -13.5, L(7, -8.5), 0.4, L(0.3, 0.06), 0, -1.5, 0, L(0.5, 0.1), 2],               // drawn back, then straight out
    };
    const SETS = { wrench: ['diagA', 'diagB', 'over'], knuckles: ['punch', 'hook', 'punch'], staff: ['stab', 'haul', 'stab'], knife: ['slashA', 'slashB', 'stab'], hatchet: ['diagA', 'diagB', 'over'], bat: ['haul', 'haulB', 'over'], prod: ['stab', 'stab', 'slashA'], machete: ['diagA', 'slashB', 'over'],
      sledge: ['haul', 'haulB', 'smash'], brand: ['stab', 'slashA', 'over'], cleaver: ['diagA', 'diagB', 'over'], katana: ['diagA', 'rise', 'over'], shovel: ['stab', 'haul', 'smash'] };
    const name = this.mStep < 3 ? (SETS[this.mModel] || SETS.knife)[this.mStep] : null;
    let edgeTo = -1;
    // with the blade drawn the arc is kept inside the view, so you watch the weapon go through them
    const sweep = this.wield ? 0.78 : 1;
    if (name) { const m = MOVE[name](); TP[0] = m[0]; TP[1] = m[1] - out * (name === 'stab' || name === 'punch' ? 5 : 9); TP[2] = m[2]; TP[3] = m[3]; TP[4] = m[4] * sweep; TP[5] = m[6]; TP[6] = m[8]; edgeTo = m[9]; }
    else { TP[0] = -8; TP[1] = -15 - out * 9; TP[2] = -1; TP[3] = 0.6 + Math.sin(t * Math.PI) * 0.2; TP[4] = 0.3; TP[5] = -0.4; TP[6] = -0.2; }                // new weapon: show it off
    this.mMove = name;
    const mir = this.wield ? -1 : 1;
    if (mir < 0) { TP[0] = -TP[0]; TP[4] = -TP[4]; TP[6] = -TP[6]; TP[1] += out * 9 * 0.8; }   // right hand, and it does not drop out of sight after
    let flip = 0;
    if (!name) flip = t * 6.28;                                                                       // the flourish turns it over once
    else if (edgeTo === 3) flip = Math.PI / 2;                                                      // knuckles forward, palm down
    else if (edgeTo === 2) { flip = Math.PI / 2; TP[5] += TP[6]; TP[6] = 0; }                          // edge forward and down
    else if (edgeTo >= 0 && (edgeTo === 1) !== (mir < 0)) flip = Math.PI;                             // cutting to the left: turn the blade over
    if (!this.mCur && !this.wield) { this.mCur = TP.slice(); this.mCur[1] -= 7; this.mVel = [0, 0, 0, 0, 0, 0, 0]; }                     // the quick swing comes up from under the view
    if (this.mBite > 0) { this.mBite = Math.max(0, this.mBite - dt * 7); TP[2] += this.mBite * 2.2; TP[3] -= this.mBite * 0.07; }   // the hit lands: the arm checks against the body before it carries through
    apply(flip, 46 - 30 * (this.mBite || 0));
    if (this.mStep < 3) { this.mg.updateMatrixWorld(true); this.mtrail.tick(dt, this.mshaft.localToWorld(new THREE.Vector3(0, this.mBlade[0], 0)), this.mshaft.localToWorld(new THREE.Vector3(0, this.mBlade[1], 0))); } else this.mtrail.tick(dt, null, null);   // (NOTES 382) the streak is where the blade has been
    this.meleeArm2();
  }
  // ---- Dual Wield (NOTES 157): the other gun comes up in the left hand, held the way the right holds its own, and kicks
  // on its own shots. The left hand leaves the main gun's fore grip to hold it.
  dualOn(def, tier = 0) {
    if (this.offG && this.dualDef === def && !this.offOut) return; this.dualOff(true); const B = this.offBuild(def, tier); if (!B) return;
    this.offM = B.m; this.offArm = B.arm; this.offW = B.W; this.dualFeel = B.feel; this.offTip = B.tip; this.offFl = B.fl; this.offFS = B.FS; this.root.add(B.g); this.offG = B.g; this.dualDef = def; this.offT = 0; this.offOut = 0; this.offFlash = 0;
  }
  // a gun for the left hand: the model, a fist round its grip, the arm down out of the picture, where its muzzle is and a flash of its own. gold: the finish (goldgun.js)
  offBuild(def, tier = 0, gold = false) {
    let m; try { m = ViewModel.displayModel(this.game, def, tier, null, gold, false, undefined, true); } catch (e) { return null; }
    const g = new THREE.Group(), sk = Meta.skin(); g.add(m);
    // (NOTES 551) a left hand round this gun's own grip, its finger on the trigger and its thumb along the side you see, as the right hand holds the other one. (It was a fist made for a bar, and the wrong way round: a right hand on the left.)
    // (NOTES 195) one skinned hand, the gnome's own sleeve, cuff and wrist band, the forearm carrying on from the wrist to an elbow down and to the left
    const H = m.userData.hold || {}, F = leftGripParts(H.gs || STD_GRIP, { x: 0, y: 0, z: 0 }, H.ts || null), dE = [-46 - F.wrist[0], -13.2 - F.wrist[1], -50 - F.wrist[2]], lE = Math.hypot(dE[0], dE[1], dE[2]) || 1, an = [dE[0] / lE, dE[1] / lE, dE[2] / lE];
    for (const q of handWear(handMesh(F.parts, 'offgrip' + handKey(F.parts), { arm: { w: F.wrist, dir: an } }))) g.add(new THREE.Mesh(q.geo, q.mat)); handRings(g, F.parts, 1);
    const Wv = { X: F.wrist[0], Y: F.wrist[1], Z: F.wrist[2] }, Ev = { X: F.wrist[0] + an[0] * 60, Y: F.wrist[1] + an[1] * 60, Z: F.wrist[2] + an[2] * 60 };
    const ga = new THREE.Group(), feel = gunFeel(this.game.data.weapons[def]); g.add(ga);   // (NOTES 539) the forearm on a joint of its own at the wrist
    if (!this.gnomeForearm(ga, -1, { X: Wv.X + an[0] * 0.2, Y: Wv.Y + an[1] * 0.2, Z: Wv.Z + an[2] * 0.2 }, Ev, 1)) {
      const W0 = P3(Wv), E = P3(Ev), d = E.clone().sub(W0), L = d.length();
      const sl = new THREE.Mesh(TAPER, vmMat(hex(sk.sleeve), 0)); sl.position.copy(W0).add(E).multiplyScalar(0.5); sl.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize()); sl.scale.set(9, L, 9); ga.add(sl);
    }
    // where its muzzle is: the front of the model
    const bb = new THREE.Box3().setFromObject(m), tip = new THREE.Object3D(); tip.position.set(0, (bb.max.y + bb.min.y) / 2 + 2, bb.min.z); if (m.userData.hold && m.userData.hold.muzzle) tip.position.copy(m.userData.hold.muzzle); g.add(tip);
    // (NOTES 539) and a flash of its own at the end of the barrel
    let fl = null, FS = 0; if (feel.flash > 0) { const c = this.game.data.weapons[def].cls, t = c === 'Energy' || c === 'Wonder' ? hex(this.game.data.weapons[def].color).clone().lerp(new THREE.Color(1, 1, 1), 0.35) : new THREE.Color(1, 1, 1), F = fl = [flashMesh('FX_Star', false), flashMesh('FX_Flame', false), flashMesh('FX_Glow', true)]; F[0].material = flashMat('star'); F[1].material = flashMat('flame'); for (const q of [F[0], F[1]]) q.material.uniforms.tint.value.set(t.r, t.g, t.b, 1); F[2].material.uniforms.tint.value.set(1, 0.7, 0.35, 0.6);
      FS = ['Shotgun', 'Sniper', 'Launcher'].includes(c) ? 21 : c === 'Pistol' ? 14 : 17; F[1].quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0))); F[1].position.set(0, 0, -FS * 0.3); for (const q of F) { q.visible = false; tip.add(q); } }
    return { g, m, arm: ga, W: P3(Wv), an: P3({ X: an[0], Y: an[1], Z: an[2] }), feel, tip, fl, FS };
  }
  // (NOTES 551) the golden revolver: made with the arms (castFresh), kept, and drawn when it is asked for
  goldMake() { if (this.gold && this.gold.arms === this.cArms) return this.gold; if (this.gold) this.gold.g.removeFromParent(); this.gold = null; const d = this.game.data.weapons.findIndex((w) => w.name === 'Saloon Six'), B = d < 0 ? null : this.offBuild(d, 0, 'noon'); if (!B) return null; this.root.add(B.g); this.gold = new GoldGun(this, B, (p, y, r) => quatVM(R(p, y, r))); this.gold.arms = this.cArms; return this.gold; }
  goldDraw(how, at, n, gap) { this.castFresh(); const G = this.goldMake(); if (G) G.draw(how, at, n, gap); return G; }
  get goldUp() { return !!this.gold && this.gold.up; }
  dualOff(now = false) { if (!this.offG) return; if (now) { this.offG.removeFromParent(); this.offG = null; this.dualDef = -1; return; } this.offOut = 1e-3; }
  offKick(k = 1) {
    if (this.goldUp) return; this.life.shot2(Math.min(3, Math.max(0.3, k)), this.dualFeel || this.feel, this.aimA); this.offFlash = 0.05; if (!this.offFl) return;
    const [star, flame, glow] = this.offFl, S = this.offFS, f = this.dualFeel.flash, J = (0.8 + Math.random() * 0.5) * f; star.rotation.z = Math.random() * Math.PI * 2; star.material.uniforms.uT.value = flame.material.uniforms.uT.value = Math.random() * 60;
    star.scale.set(S * J * 1.05, S * J * 1.05, 1); flame.scale.set(S * 0.8 * J, S * 0.34 * J * (0.8 + Math.random() * 0.4), 1); glow.scale.set(S * 2.6 * f, S * 2.6 * f, 1);
  }
  offMuzzle() { if (!this.offG) return this.muzzleWorld(); this.offG.updateMatrixWorld(true); return this.toWorld(this.offTip, 60); }
  tickDual(dt) {
    const g = this.offG; if (!g) return;
    this.offT += dt; if (this.offOut) this.offOut += dt;
    const up = Math.min(1, this.offT / 0.25) * (this.offOut ? Math.max(0, 1 - this.offOut / 0.25) : 1), s = up * up * (3 - 2 * up);
    if (this.offOut && this.offOut > 0.25) { g.removeFromParent(); this.offG = null; this.dualDef = -1; return; }
    const o = this.life.outL, r = this.life.outR, p = this.gun.position.clone().sub(P3({ X: r[0], Y: r[1], Z: r[2] })), busy = this.goldUp || this.leftBusy; this.offLow = busy ? Math.min(1, (this.offLow || 0) + dt * (this.goldUp ? 11 : 19)) : Math.max(0, (this.offLow || 0) - dt * 6.5); const lo = this.offLow * this.offLow * (3 - 2 * this.offLow);   /* (NOTES 517) */
    const q = this.gun.quaternion.clone(); { const D = this.offStay || (this.offStay = { p: p.clone(), q: q.clone(), w: 0 }), rl = this.lowR && this.lastReload > 0; D.w = rl ? 1 : Math.max(0, D.w - dt * 7); if (!rl && D.w <= 0) { D.p.copy(p); D.q.copy(q); } else { p.lerp(D.p, D.w); q.slerp(D.q, D.w); } }   // (NOTES 565) the right one goes down to be loaded: this one stays up, it can still fire
    g.position.set(-p.x - 4 - 5 * lo + o[1], p.y - 22 * (1 - s) - 30 * lo + 0.5 + o[2], p.z - o[0]); g.scale.setScalar(0.92);
    { if (this.kickQ) q.multiply(this.kickQ); const l = quatVM(R(o[3], o[4], o[5])); g.quaternion.set(q.x, -q.y, -q.z, q.w).multiply(l);   // the main gun's hold, mirrored to the left; but its kick, its breath and its lean are its own (NOTES 539)
      if (this.offArm) { this.offArm.quaternion.copy(l).invert(); this.offArm.position.copy(this.offW).sub(this.offW.clone().applyQuaternion(this.offArm.quaternion)); } }   // the wrist gives, the forearm stays
    if (this.offFl) for (const q of this.offFl) q.visible = this.offFlash > 0; this.offFlash = Math.max(0, (this.offFlash || 0) - dt); g.visible = s > 0.02 && lo < 0.97 && !this.hidden;
  }
  // ---- (NOTES 517) You have one left arm, and there is always something for it: the gun's fore grip, the second gun, the haft of a blade, one half of Wild Magic. When it is
  // wanted for a throw or a spell, or for a quick blow, it leaves what it is doing, does that, and goes back; what was in it goes down out of sight meanwhile. The last thing
  // asked of it is the one it does. (It was a third arm that came out.)
  get leftBusy() { return (this.castUp && this.cT < this.cDur - 0.13) || (this.jabUp && this.mT < this.mDur * 0.8); }
  get castUp() { return !!this.cM && this.cT < this.cDur && !this.hidden && !this.scoped && this.cK !== 'unload' && this.cK !== 'bstorm'; }   // it casts or throws
  get jabUp() { return !this.wield && this.mT !== undefined && this.mT < this.mDur && !this.hidden && !this.scoped; }                       // it strikes, with a gun in the other hand
  // ---- spell casts in first person (NOTES 139, made again in NOTES 425): the off arm comes up for the class's Q or F and
  // each active spell. The arm is casthand.js CastArm (a jointed hand on your gnome's own sleeve), what it does for each
  // ability is castmoves.js CASTS, the light in it castfx.js. The gun hand eases aside while the off arm is up.
  castBuild() {
    if (this.cArms) return;
    const arm = (side, S) => this.armNew(side, S);
    const L = arm(1), R = arm(0), mirror = new THREE.Group(); mirror.scale.x = -1; mirror.add(R.root); this.scene.add(L.root); this.scene.add(mirror); L.root.visible = R.root.visible = false; this.cArms = [L, R]; this.cMirror = mirror; { const Q = arm(1, LS); this.root.add(Q.root); this.LD = new LoadHand(Q); }   // (NOTES 565) and the same left arm once more, as big as the one on the gun: it loads
    // the Sniper's wrist launcher, strapped to the back of the forearm (gear_models.js)
    { const g = this.cLaunch = wristHook(); this.cHook = g.userData.hook; g.scale.setScalar(1 / 3); g.rotation.y = Math.PI; g.visible = false; L.fore.add(g); }
    if (this.cfx) { for (const F of this.cfx) F.dispose(this.scene); this.cArc.dispose(); this.cEmb.dispose(); } this.cfx = [new CastFx(this.scene), new CastFx(this.scene)]; this.cArc = new CastArcs(this.scene); this.cEmb = new CastEmbers(this.scene);
    if (!this.cTrail) this.cTrail = new BladeTrail(this.scene, 64, 0.17); this.CS = null;
  }
  // an arm with a jointed hand, dressed as your gnome is. side 1 the left, 0 the right (to be hung in a mirror)
  armNew(side, S) {
    const sk = Meta.skin(), shp = Meta.shape(), wK = shp.weight > 0 ? 1 + 0.22 * shp.weight : 1 + 0.14 * shp.weight, keep = this.parts;
    return new CastArm({ S, wear: handWear,
      dress: (g, parts) => { handRings(g, parts, side, 0.86); }   /* (its fingers are modelled splayed: a ring is as wide as they really stand) */,
      sleeve: (g) => { this.parts = []; try { const dl = 92; if (!this.gnomeForearm(g, side ? -1 : 1, V(0, 0, 0.2), V(0, 0, dl), wK)) { this.Cap(g, V(0, 0, 0.4), V(0, 0, 3.4), 3.6, hex(sk.cuff)); this.Cap(g, V(0, 0, dl), V(0, 0, 3.0), 4.2 * wK, hex(sk.sleeve), 5.6 * wK); } } finally { this.parts = keep; } } });
  }
  // (NOTES 565) the right hand that loads (a pair of pistols): made when it is first wanted
  loadRight() { if (this.LR) return this.LR; const Q = this.armNew(0, LS), g = this.LRg = new THREE.Group(); g.scale.x = -1; g.add(Q.root); this.root.add(g); return this.LR = new LoadHand(Q, true); }
  castFresh() {   // the arm is your gnome's: build it again when the look has changed since
    const L = Meta.lookStr(); if (this.cArms && this.cLook !== L) { for (const A of this.cArms) A.root.removeFromParent(); this.cMirror.removeFromParent(); this.cArms = null; if (this.LD) { this.endLoad(); this.LD.arm.root.removeFromParent(); this.LD = null; } if (this.LR) { this.LRg.removeFromParent(); this.LR = null; } }
    this.cLook = L; this.castBuild();
  }
  // kind: a move in castmoves.js. prop: what the hand holds and lets go of (a model in the world's own size)
  cast(kind, hx, prop = null) {
    this.cKeep = kind === 'toss' && this.cK === 'ready' && this.cT > 0.1;   // (NOTES 515) it is in the hand already
    if (this.hidden || kind === 'none') return; this.castFresh(); if (this.jabUp && kind !== 'ready') { this.mT = this.mDur; if (this.mg) this.mg.visible = false; }
    if (this.wild) { if (kind === 'unload' || kind === 'bstorm') return; if (CASTS[kind] && (CASTS[kind].gun || CASTS[kind].grip)) kind = 'push'; }   // (NOTES 517) there is no gun up to lay a hand on
    if (kind === 'wild') { this.wildOn(hx); return; }
    const toss = kind === 'unload' || kind === 'bstorm'; this.cK = toss || CASTS[kind] ? kind : 'push'; const M = toss ? { dur: kind === 'unload' ? 0.5 : 0.45, let: 9 } : CASTS[this.cK];
    if (!(this.cT < this.cDur) || !this.cArms[0].root.visible) this.CS = null;   // cut in on another cast: the arm goes on from where it is
    this.cM = M; this.cKeys = null; this.cT = 0; this.cDur = M.dur; this.cRel = false; this.cBeat = 0; this.cHeld = 0; const col = new THREE.Color(hx || '#ffcd5a'); this.cCol = col; if (toss) return;
    this.cfx[0].begin(M.fire ? 0xff7a1a : col, { fire: M.fire, pull: M.pull, wide: M.wide }); this.cTrail.clear(); this.cTrail.m.material.uniforms.uC.value.copy(this.cfx[0].core.material.uniforms.uC.value).lerp(new THREE.Color(1, 1, 1), 0.25);
    this.cLaunch.visible = !!M.launcher; this.cHook.visible = true;
    const A = this.cArms[0]; A.prop.clear(); A.prop.visible = !!prop; if (prop) { castProp(prop); A.prop.add(prop); A.prop.position.set(...(M.prop || [0, -2.4, -4])); A.prop.rotation.set(...(M.turn || [0, 0, 0])); }
  }
  // where the hand is in the world: a thing thrown by it starts here. side 1: the right hand (Wild Magic)
  castPoint(side = -1, dist = 62) { const A = this.cArms && this.cArms[side > 0 ? 1 : 0]; if (!A || !A.root.visible || this.hidden) return null; A.root.updateWorldMatrix(true, true); return this.toWorld(this.cM && this.cM.launcher ? this.cHook : A.palm, dist); }
  // Wild Magic (NOTES 154): the gun goes down, both hands come up and take turns throwing bolts for six seconds
  wildOn(hx) { this.castFresh(); this.wild = { t: 0, push: [0, 0], n: [0, 0], sent: [0, 0], col: [new THREE.Color(hx || 0xff7ad8), new THREE.Color(hx || 0xff7ad8)], S: [gst(26), gst(26)] }; this.cK = this.cM = null; }
  wildPush(s, rgb) { if (!this.wild) return; const i = s > 0 ? 1 : 0; this.wild.push[i] = 0.15; this.wild.n[i]++; this.wild.col[i].setRGB(rgb[0], rgb[1], rgb[2]); }
  wildHold(rgb) { const W = this.wild; if (!W) return; W.hold = 1; for (const c of W.col) c.setRGB(rgb[0], rgb[1], rgb[2]); }   // (NOTES 499) Prism Beams: both hands held out wide, so that the rays between them can be seen
  // (NOTES 551) both hands come together round something that grows between them, for T seconds, and thrust it away
  wildBig(rgb, T) { const W = this.wild; if (!W) return; W.big = { t: 0, T }; W.hold = 0; for (const c of W.col) c.setRGB(rgb[0], rgb[1], rgb[2]); }
  wildEnd() { if (this.wild) this.wild.out = 0; }
  tickWild(dt) {
    const W = this.wild; if (!W) return false; const sm = sstep, A = this.cArms;
    W.t += dt; if (W.out !== undefined) W.out += dt;
    const up = sm(0, 0.25, W.t) * (W.out !== undefined ? 1 - sm(0, 0.3, W.out) : 1);
    if ((W.out !== undefined && W.out > 0.3) || this.hidden) { this.wild = null; for (const a of A) a.root.visible = false; for (const X of this.cfx) { X.hide(); X.pts.visible = X.rune.visible = false; } this.cDip = 0; this.wildDown = 0; CASTC.value.setRGB(0, 0, 0); return false; }
    let gk = 0, tk = 0; if (W.big) { const B = W.big; B.t += dt; gk = sm(0, 0.12, B.t) * (1 - sm(B.T + 0.16, B.T + 0.36, B.t)); tk = sm(B.T - 0.02, B.T + 0.06, B.t); if (B.t > B.T + 0.36) W.big = null; }
    this.wildDown = up; this.cDip = 0; const cast = this.castUp, jab = this.jabUp; W.rise = jab ? 0 : Math.min(1, (W.rise ?? 1) + dt * 5); if (cast) W.re = true;
    const lerpN = (a, b, t) => a + (b - a) * t;
    for (let i = 0; i < 2; i++) { const a = A[i], S = W.S[i]; W.push[i] = Math.max(0, W.push[i] - dt);   // each hand: gathered in a claw by the shoulder, thrown out open, drawn back
      const mine = i === 0 && (cast || jab), th = glide(S, 0, W.push[i] > 0 ? 1 : 0, W.push[i] > 0 ? 46 : 20, W.push[i] > 0 ? 0.8 : 0.9, dt), alt = W.n[i] % 2 ? 1 : -1, sway = Math.sin(W.t * 4.6 + i * 2.4), low = 1 - up * (i ? 1 : sm(0, 1, W.rise)), e = Math.max(0, Math.min(1.15, th));
      const l = (u, v) => u + (v - u) * e, P = W.hold ? new THREE.Vector3(-9.6 + sway * 0.18 + (Math.random() - 0.5) * 0.12, -5.8 + 0.3 * Math.cos(W.t * 3.8 + i) - 13 * low, -20.5) : new THREE.Vector3(l(-10.8, -8.0) + sway * 0.25, l(-6.6, -3.0 + 0.7 * alt) + 0.35 * Math.cos(W.t * 3.8 + i) - 13 * low, l(-16.5, -23.5)), f = W.hold ? new THREE.Vector3(-0.42, 0.9, 0.05) : new THREE.Vector3(l(0.32, 0.14), l(0.72, 0.98), l(-0.6, 0.1)), n = W.hold ? new THREE.Vector3(0.42, 0.12, -0.9) : new THREE.Vector3(l(0.5, 0.06), l(0.25, 0.08), l(0.55, -1)), sh = SHAPE.claw.map((v, k) => glide(S, 1 + k, v + (SHAPE.open[k] - v) * (W.hold ? 0.62 : Math.min(1, e * 1.2)), 44, 0.75, dt));
      if (gk > 0) { const q = W.big ? Math.min(1, W.big.t / W.big.T) : 1, j = 0.16 * q * (1 - tk); P.lerp(new THREE.Vector3(lerpN(-7.2 - 1.2 * q, -5.0, tk) + (Math.random() - 0.5) * j, lerpN(-7.4, -3.6, tk) + (Math.random() - 0.5) * j - 13 * low, lerpN(-19.5, -26, tk)), gk); f.lerp(new THREE.Vector3(lerpN(0.34, 0.10, tk), lerpN(0.84, 0.97, tk), lerpN(-0.36, 0.14, tk)), gk); n.lerp(new THREE.Vector3(lerpN(0.9, 0.08, tk), lerpN(0.16, 0.10, tk), lerpN(-0.36, -1, tk)), gk); }
      if (!i) this.wildRow = [0, P.x, P.y, P.z, f.x, f.y, f.z, n.x, n.y, n.z, ...sh, 0, 0, 0, 0];   /* where it is, for a cast to begin from and to end in */
      if (mine) { if (jab && !cast) { a.root.visible = false; const X = this.cfx[0]; X.tick(dt, null, 0, 0, false); X.hide(); } continue; }
      a.root.visible = up > 0.01; a.set(P, f, n, sh, castElbow(P)); const root = i ? this.cMirror : this.scene; root.updateMatrixWorld(true); const at = a.palm.getWorldPosition(new THREE.Vector3()), N = n.normalize().clone(); if (i) N.x *= -1; at.addScaledVector(N, 1.1);
      const X = this.cfx[i]; if (!W.on || (!i && W.re)) { X.begin(W.col[i], {}); if (!i) W.re = false; } const u3 = X.core.material.uniforms.uC.value; u3.lerp(W.col[i], Math.min(1, dt * 14)); for (const q of [X.rune, X.pts, X.shock]) q.material.uniforms.uC.value.copy(u3);
      if (e > 0.72 && W.sent[i] !== W.n[i]) { W.sent[i] = W.n[i]; X.loose = -1; X.release(at, { shock: 6, dur: 0.2, vz: 24 }); } else if (X.loose > 0.16) { X.loose = -1; X.t = 0; }
      X.tick(dt, at, up * Math.min(1, X.loose < 0 ? X.t * 9 : 1), up * (X.loose < 0 ? Math.min(1, X.t * 9) * 0.95 : 0), e < 0.3 || X.loose >= 0, { n: N }); if (i) { W.on = true; CASTP.value.copy(at); CASTC.value.copy(W.col[1]).multiplyScalar(0.5 * up); } else CASTC.value.setRGB(0, 0, 0); }
    return true;
  }
  tickCast(dt) {
    if (!this.cArms) { this.cDip = 0; this.cRoll = 0; return; }
    const wild = this.tickWild(dt); if (wild && !this.castUp) { this.cM = this.cK = null; this.cHide = false; this.cKeys = null; this.cAt = null; this.cArc.tick(dt, [], null, 0); this.cEmb.tick(dt, null, 0); this.cTrail.tick(dt, null, null); if (this.cArms[0].prop.visible) this.cArms[0].prop.visible = false; return; }
    const FX = this.cfx[0], A = this.cArms[0], M = this.cM, P0 = this.game.player; if (!wild) { if (this.cArms[1].root.visible) this.cArms[1].root.visible = false; if (this.cfx[1].busy || this.cfx[1].core.visible) this.cfx[1].tick(dt, null, 0, 0, false); }
    const on = !!M && this.cT < this.cDur && !this.hidden && !this.scoped, toss = this.cK === 'unload' || this.cK === 'bstorm';
    if (on) { const was = this.cT; this.cT += dt; if (M.hold && was <= M.hold && this.cT > M.hold && ((this.cK === 'grapple' && (P0.grappling || P0.towE)) || (this.cK === 'ram' && P0.rushT > 0) || (this.cK === 'ready' && P0.held))) { this.cT = M.hold; this.cHeld += dt; } }   // the arm stays out for as long as the line or the charge lasts
    const t = this.cT, let2 = on && t >= M.let, end = on ? sstep(this.cDur - 0.2, this.cDur - 0.03, t) : 1, arm = on && !toss;
    { const S = this.cDS || (this.cDS = gst(1)), up = arm ? (M.dip === undefined ? 1 : M.dip) * (1 - end) : 0; this.cDip = glide(S, 0, up, up > 0.1 ? 36 : 20, 1, dt); const W = this.cSS || (this.cSS = gst(1)); this.cShow = glide(W, 0, arm && M.show ? M.show * (1 - end) : 0, 22, 1, dt); const T = this.cTT || (this.cTT = gst(1)); this.cTurn = glide(T, 0, arm && M.gun ? 1 - end : 0, 22, 1, dt); }
    this.cRoll = 0; this.cToss = 0; const uC = FX.core.material.uniforms.uC.value;
    if (toss && on) { const u = t / this.cDur; this.cToss = u < 0.86 ? u / 0.86 : 0; }   // the gun is thrown up and caught (NOTES 420)
    if (!arm) { A.root.visible = false; this.cHide = false; this.cKeys = null; if (!on) this.cM = this.cK = null; if (FX.busy) FX.tick(dt, null, 0, 0, false, null); else { FX.hide(); FX.pts.visible = FX.rune.visible = false; } this.cArc.tick(dt, [], null, 0); this.cEmb.tick(dt, null, 0); this.cTrail.tick(dt, null, null); CASTC.value.multiplyScalar(Math.exp(-14 * dt)); this.cAt = null; return; }
    // the move's path, smoothed over by the arm's own weight
    const S = this.CS || (this.CS = gst(ROW.N)), first = !S.on; if (first && !M.grip) { this.cFrom = this.castHold(); this.cKeys = M.keys.map((r) => r.slice()); if (this.cFrom) this.cKeys[0] = this.cFrom; } else if (first || !this.cKeys) { this.cFrom = null; this.cKeys = M.keys; }
    const K = this.cKeys; if (this.cFrom && this.cKeys !== M.keys && !M.gun) { const h = this.castHold(); if (h) { h[0] = M.dur; K[K.length - 1] = h; } } this.cHide = !!this.cFrom;   /* from the gun it was holding, and back to it */
    if (first) { S.on = true; for (let q = 1; q < ROW.N; q++) S.x[q] = K[0][q]; }
    if (A.prop.visible) A.prop.scale.setScalar(this.cKeep ? 1 : Math.max(0.01, sstep(0.03, 0.065, t)));   /* taken from the belt */
    const g = (q, w, z) => glide(S, q, keyAt(K, t, q), w, z, dt), P = new THREE.Vector3(g(1, 60, 0.8), g(2, 60, 0.8), g(3, 60, 0.8)), f = new THREE.Vector3(g(4, 52, 0.85), g(5, 52, 0.85), g(6, 52, 0.85)), n = new THREE.Vector3(g(7, 52, 0.85), g(8, 52, 0.85), g(9, 52, 0.85)), sh = [];
    for (let q = 0; q < NSH; q++) sh.push(g(ROW.s + q, (q < 8 ? 50 - 3 * (q >> 1) : 44), 0.68));
    const e = new THREE.Vector3(g(22, 26, 1), g(23, 26, 1), g(24, 26, 1)), late = t - M.let + this.cHeld;
    if (M.gun || M.grip) this.castAlong(P, f, n, t, M);
    { const T = this.time, k = let2 ? (M.shake || 0) * Math.exp(-late * 11) : 0; P.x += Math.sin(T * 91) * 0.32 * k + Math.sin(T * 2.3) * 0.08; P.y += Math.cos(T * 113) * 0.36 * k + Math.sin(T * 3.1) * 0.09; if (this.cHeld > 0 && this.cK === 'grapple') { P.x += Math.sin(T * 47) * 0.05; P.y += Math.sin(T * 61) * 0.06; } }   // what is let go shakes the arm; a hand in the air is never quite still
    A.root.visible = true; A.set(P, f, n, sh, castElbow(P).add(e)); A.root.updateMatrixWorld(true);
    const N = n.normalize(), palm = A.palm.getWorldPosition(new THREE.Vector3()), tipAt = (i) => A.hand.g.localToWorld(A.hand.tip(i));
    // the light: held off the palm, or on the fingertips of a pointing hand
    const o = Math.max(0, keyAt(K, t, ROW.o)), at = M.tipOrb ? tipAt(0).addScaledVector(f.normalize(), 0.5) : palm.clone().addScaledVector(N, 0.7 + 0.55 * Math.min(2, o)); this.cAt = at; this.cPalm = palm;
    let size = o * (M.tipOrb ? 0.62 : 1); if (let2 && !M.held && !M.beats) size *= Math.max(0, 1 - (t - M.let) * 16);
    if (M.beats) { const B = M.beats, due = B[this.cBeat]; size = t < B[B.length - 1] ? o : 0; if (due !== undefined && t >= due) { this.cBeat++; FX.loose = -1; if (this.cBeat < B.length) { FX.release(at, M.shock); FX.loose = -1; this.jolt(0.3); } } for (const b of B) if (t >= b) size *= Math.min(1, (t - b) * 14); }   // three flames, one after another
    if (this.cK === 'heal') size *= 0.8;
    if (first) FX.t = 0; FX.tick(dt, at, M.lit ? Math.min(1, t / Math.max(0.05, M.let * 0.8)) : 0, size, M.rune && !(M.gun || M.grip), { n: N });
    { const lit = (this.cK === 'heal' || M.gun ? 0.45 : 1) * Math.min(1.6, o) * (let2 && !M.held ? Math.max(0, 1 - (t - M.let) * 5) : 1); CASTP.value.copy(at); CASTC.value.copy(uC).multiplyScalar(lit * (M.fire ? 0.95 + 0.16 * Math.sin(this.time * 37) : 0.7)); }
    this.cArc.tick(dt, M.arcs ? [0, 1, 2, 3, 4].map(tipAt) : [], size > 0.05 ? at : null, M.arcs ? (1 - sstep(M.let + 0.25, M.let + 0.5, t)) * Math.min(1, t * 14) : 0, uC, !!M.sky && t > 0.06 && t < 0.4);
    this.cEmb.tick(dt, M.embers && t < M.let + 0.16 ? at : null, 90, uC, M.fire ? 9 : 4);
    { const tr = M.trail && t > M.let * 0.4 && end < 0.3; this.cTrail.tick(dt, tr ? tipAt(3).lerp(palm, 0.35) : null, tr ? tipAt(0) : null); }
    if (let2 && !this.cRel) { this.cRel = true; if (M.shock) FX.release(at, M.shock); else if (M.lit) FX.loose = 0; A.prop.visible = false; if (M.launcher) this.cHook.visible = false; if (M.jolt) this.jolt(M.jolt); }   // the push comes back through the arms into the gun
  }
  // the off hand on the gun just now, as a row of a move: under a handguard or on a fore grip. null: it holds nothing (one hand,
  // a pair of pistols, half way through a reload)
  castHold() {
    if (this.wild) return this.wildRow ? this.wildRow.slice() : null;
    if (this.wield && this.mhand2 && this.mg && this.mg.visible) { const p = this.mhand2.getWorldPosition(new THREE.Vector3()); if (Math.abs(p.x) < 30 && p.y > -30) return [0, p.x, p.y, p.z, 0.72, 0.42, -0.55, 0.42, 0.88, 0.2, ...SHAPE.grip, 0, 0, 0, 0]; return null; }
    if (!this.support || !this.supHand || (this.feel && this.feel.twin) || this.offG || this.goldUp || this.game.player.reloading || (this.supCarry && this.supCarry.visible) || (this.cM && this.cM.gun)) return null;
    const p = this.support.getWorldPosition(new THREE.Vector3()); if (Math.abs(p.x) > 30 || p.y < -30) return null; const r = [0, p.x - 0.5, p.y - 1.25, p.z + 0.3, 0.72, 0.42, -0.55, 0.42, 0.88, 0.2, ...SHAPE.grip, 0, 0, 0, 0]; return r;
  }
  // a hand that goes along the gun: its path is given from the gun's own middle line, from behind the sights to the muzzle
  castAlong(P, f, n, t, M) {
    if (M.grip) { const s = this.support || this.hand; const q = s ? s.getWorldPosition(new THREE.Vector3()) : this.gun.position.clone(); P.add(q).add(new THREE.Vector3(0, -1.2, 0)); return; }
    const a = this.gun.getWorldPosition(new THREE.Vector3()), Q = this.gun.getWorldQuaternion(new THREE.Quaternion()), m = this.muzzle ? this.muzzle.getWorldPosition(new THREE.Vector3()) : a.clone().add(new THREE.Vector3(-1, 1, -8)), u = this.cK === 'imbue' ? sstep(0.15, 0.6, t) : 0.3, L = Math.min(11, a.distanceTo(m));
    const up = m.clone().sub(a).applyQuaternion(Q.clone().invert()).y; P.add(new THREE.Vector3(-1.75, up, -L * (0.1 + 0.82 * u))).applyQuaternion(Q).add(a); f.applyQuaternion(Q); n.applyQuaternion(Q);
  }
  setWeapon(def, tier, animate) {
    if (!this.game.data.weapons[def]) return;   // an empty slot has no model to show
    if (animate && this.parts.length) {
      this.switchDur = 0.3 + 0.1 * gunFeel(this.game.data.weapons[def]).weight;
      this.pendingDef = def; this.pendingTier = tier; this.switchT = this.switchDur; this.swapped = false;
      return;
    }
    this.weaponDef = def; this.weaponTier = tier;
    this.build();
    if (!animate) this.switchT = 0;
  }
  build() {
    this.clear();
    const W = this.game.data.weapons[this.weaponDef];
    this.cls = W.feelCls || W.cls;   // the Intervention is a sniper but keeps the sight it always had (NOTES 168)
    const Accent = hex(W.color);
    const Trim = this.weaponTier > 0 ? hex(0xF2C43A) : MetalLight;
    const TrimGlow = this.weaponTier > 0 ? 0.6 + 0.25 * this.weaponTier : 0;
    this.spinAxis = null;
    this.feel = gunFeel(W); this.cyc = 9; this.cylTarget = 0; this.cylAngle = 0; this.shots = 0; this.emitK = 1; this.reelSpin = 0; this.crankA = 0; this.th = null;
    this.gripSpecs = []; this.trigSpecs = []; this.stockSpecs = []; this.handFit = null;
    this.grading = true; let spec; try { spec = buildGun(this, W, W.legend && !this.goldGun ? 5 : this.weaponTier, this.goldGun ? (typeof this.goldGun === 'string' ? this.goldGun : 'gold') : this.finish !== undefined ? (this.finishId = this.finish) : (this.finishId = Meta.gunSkin(W.name)));   /* (NOTES 283) a legendary gun's finish */ } finally { this.grading = false; }
    const sk = Meta.skin();
    const handOn = (grp, parts, arm) => { if (this.noHands) return;   /* (NOTES 537) a gun by itself (a rack, a picture) had both its hands modelled first, and then taken off again: four fifths of the time */ for (const q of handWear(handMesh(parts, handKey(parts), { arm }))) { const m = new THREE.Mesh(q.geo, q.mat); grp.add(m); this.parts.push(m); } };   // one whole hand in its glove, its wrist running on into the forearm (NOTES 187, 482)
    // (NOTES 410) your rings, on the fingers they are on: right hand first (side 0), then the left (side 1)
    const ringsOn = (grp, parts, side) => { for (const m of handRings(grp, parts, side)) this.parts.push(m); };
    const Cuff = hex(sk.cuff), Sleeve = hex(sk.sleeve), SleeveStripe = hex(sk.stripe);
    const SightZ = spec.Sight, MuzzleAt = spec.Muzzle, EjectAt = spec.Eject, SupportRest = spec.Support;
    // Parts fitted at the bench no longer change the model (it made the guns look cluttered); evolving is what changes it.
    this.gunPartCount = this.parts.length;
    if (this.PumpRoot) this.A.pump = this.PumpRoot;
    if (!this.A.mag) this.A.mag = this.MagRoot;
    this.magRest = this.MagRoot.position.clone();
    this.muzzleRest = P3(MuzzleAt);
    this.sightZ = SightZ;
    // A gun with an optic is aimed by putting the eye behind it, close enough that its window fills the middle of the view.
    // The gun is tipped down a touch so its own barrel and furniture sit low in that window instead of across it.
    this.optic = spec.Optic || null; this.adsPose = null;
    if (this.optic) {
      const o = this.optic, D = Math.max(5, Math.min(14, o.r / (o.ang || 0.155))), p = o.pitch === undefined ? ADS_PITCH : o.pitch;
      const t = P3(V(D, 0, 0)).sub(P3(V(o.x, o.y, o.z)).applyQuaternion(quatVM(R(p, 0, 0))));
      this.adsPose = { X: -t.z, Y: t.x, Z: t.y, P: p };
    }
    this.supportRest = P3(SupportRest);
    this.bowStr = null;
    if (this.bow) {   // a crossbow's string: two straight runs from the tips of the prod to wherever its middle is held (update moves them)
      const mk = () => { const h = new THREE.Group(), m = new THREE.Mesh(PRIM.GEOS[1], vmMat(this.bow.col, 0)); h.add(m); this.gun.add(h); this.parts.push(h, m); return m; };   // (each in a group of its own, so the gun's static parts are not welded to it)
      this.bowStr = { segs: [mk(), mk()], tips: this.bow.tips.map(P3), nut: P3(this.bow.nut), rest: P3(this.bow.rest), k: 1 };
      this.gunPartCount = this.parts.length; this.setBow(1);
    }
    this.muzzle = this.scene_(MuzzleAt);
    this.eject = this.scene_(EjectAt);
    // --- hands: gloves fitted to what they hold, cuffs, sleeves (hands.js) -------------------------------------
    // The shooting hand closes on the grip this gun was drawn with and puts its index finger on this gun's trigger;
    // the off hand takes the shape of whatever is under it, measured from the model itself.
    const near = (L, f) => { let b = null, bd = 1e9; for (const q of L || []) { const d = f(q); if (d < bd) { bd = d; b = q; } } return bd < 6 ? b : null; };
    const st = near(this.stockSpecs, (q) => Math.hypot(q.x + 6, q.zTop - 9.5));   // no pistol grip: the stock's wrist
    const gs = near(this.gripSpecs, (q) => Math.hypot(q.x + 1.6, q.z - 3.6)) || (st ? stockGrip(st) : STD_GRIP);
    const ts = (this.handFit && this.handFit.trig) || near(this.trigSpecs, (q) => Math.hypot(q.x - (gs.x + 6.2), q.z - (gs.z - 1.8))) || { x: gs.x + 6.2, z: gs.z - 1.8 };
    {   // where a third-person gnome takes hold of this gun (NOTES 171): the middle of the grip, and the support
      const rk = ((gs.rake || 14) * Math.PI) / 180, dn = (gs.len || 11.4) * 0.38;
      this.holdSpec = { grip: P3(V(gs.x - Math.sin(rk) * dn, 0, gs.z - Math.cos(rk) * dn)), support: this.supportRest.clone(), gs, ts: this.handFit && this.handFit.trigger === false ? null : ts };
    }
    const g = this.hand = this.scene_(V(0, 0, 0)), O = new THREE.Vector3();
    const RH = gripHandParts({ grip: gs, trig: ts, trigger: !(this.handFit && this.handFit.trigger === false) });
    // The same hand open (NOTES 420), for a gun that is thrown up and caught: made once on the standard grip and moved so its wrist is this hand's wrist, so the arm never shows a seam
    const openHand = (grp, side, wrist, dir, at) => { const OH = gripHandParts({ open: 1, side }), h = new THREE.Group(); h.visible = false; grp.add(h); const a = P3(V(wrist[0], wrist[1], wrist[2])), b = P3(V(OH.wrist[0], OH.wrist[1], OH.wrist[2])); h.position.copy(a).sub(b);
      handOn(h, OH.parts, { w: OH.wrist, dir }); ringsOn(h, OH.parts, at); return h; };
    const hg = this.handGrip = new THREE.Group(); g.add(hg); this.handWrist = P3(V(RH.wrist[0], RH.wrist[1], RH.wrist[2])); this.handOpen = openHand(g, 1, RH.wrist, [-0.66, 0.16, -0.73], 0);
    { const E0 = [-46, 13.2, -50], W = RH.wrist; handOn(hg, RH.parts, { w: W, dir: [E0[0] - W[0], E0[1] - W[1], E0[2] - W[2]] }); } ringsOn(hg, RH.parts, 0);   // one whole hand, its wrist running on into the forearm (NOTES 187)
    // the body shows in the arms: weight thickens the sleeve (the hand stays the size the grip was made for), and long
    // arms hold the gun further out at the hip. Down the sights it comes back to the same place whatever the arm.
    const shp = Meta.shape(), wK = shp.weight > 0 ? 1 + 0.22 * shp.weight : 1 + 0.14 * shp.weight; this.armOff = shp.arms * 2.4;
    {   // the glove's cuff at the wrist, then the sleeve back to the elbow below the screen
      const E = [-46, 13.2, -50], W0 = RH.wrist, dl = Math.hypot(E[0] - W0[0], E[1] - W0[1], E[2] - W0[2]), dir = [(E[0] - W0[0]) / dl, (E[1] - W0[1]) / dl, (E[2] - W0[2]) / dl];
      const at = (k) => V(W0[0] + dir[0] * k, W0[1] + dir[1] * k, W0[2] + dir[2] * k);
      // (NOTES 539) it hangs on the wrist and turns there: the gun and the hand tip up, the forearm stays with the body (poseGunArm)
      const ga = this.gunArm = new THREE.Group(), gi = new THREE.Group(); ga.position.copy(this.handWrist); gi.position.copy(this.handWrist).negate(); ga.add(gi); g.add(ga); this.gunElbow = P3(V(E[0], E[1], E[2])); this.gunArmDir = this.gunElbow.clone().sub(this.handWrist).normalize();
      if (!this.gnomeForearm(gi, 1, at(0.2), V(E[0], E[1], E[2]), wK)) {
        this.Cap(gi, at(0.4), at(3.6), 3.8, Cuff);
        this.Cap(gi, V(E[0], E[1], E[2]), at(3.2), 5.0 * wK, Sleeve, 6.6 * wK);
        this.Cap(gi, at(6.4), at(7.6), 5.5 * wK, SleeveStripe); }
    }
    this.support = this.scene_(SupportRest);
    const sp = this.support;
    // the hand itself (palm, fingers, thumb) is its own group on the wrist, so it can turn to take hold of things while
    // the forearm keeps coming up from below
    const hp = this.supHand = new THREE.Group(); sp.add(hp);
    let LH; const SR = SupportRest, fl = gunFeel(W);
    if (fl.action === 'crank') LH = fistParts([0, 0, 0], [0, 1, 0], 0.95);   // a crank is held in a fist round its handle, which runs sideways
    else if (spec.twoHandPistol) LH = overHandParts(gs, { x: SR.X, y: SR.Y, z: SR.Z });                   // a pistol held in both hands: the left over the right
    else if (fl.twin && this.A.twin) { const tp = this.A.twin.position; LH = leftGripParts(gs, { x: SR.X + tp.z, y: SR.Y - tp.x, z: SR.Z - tp.y }, this.handFit && this.handFit.trigger === false ? null : ts); }   // the second of a pair, held like the first
    else {
      const mk = [this.weaponDef, this.weaponTier, this.goldGun || '', SR.X.toFixed(1), SR.Y.toFixed(1), SR.Z.toFixed(1)].join('|'), had = MEAS.get(mk), post = had ? had[0] : this.measurePost(SR), held = had ? had[1] : post ? null : this.measureHeld(SR); if (!had) MEAS.set(mk, [post, held]);   /* (NOTES 590) measured once: measured anew at a swap it was the same but for the last digits, and one time in six that was another hand, to be carved from the start (0.15 s) */   // an upright fore grip is held like a pistol grip; anything else is cupped from below
      LH = post ? leftGripParts({ x: post.cx, z: 0.8, len: 10.5, rake: 3, th: Math.max(2.2, post.th), w: Math.max(2, post.w) }, { x: 0, y: 0, z: 0 }) : cupHandParts(held);
    }
    // Where the off arm's elbow is. Under a handguard or on a fore grip the forearm comes up from below. A hand on a
    // pistol's grip (both hands on one pistol, or the second pistol of a pair) is held as the shooting hand is, so its
    // forearm runs back and down from the wrist in line with the hand, a little out to the left (NOTES 188, the user:
    // the arm stood upright under the hand and did not meet it).
    const EL = fl.action === 'crank' ? [-14, -33, -57] : [LH.wrist[0] - 0.6 * 70, LH.wrist[1] - 0.36 * 70, LH.wrist[2] - 0.72 * 70];   // (NOTES 190: under a handguard and on a fore grip too; the arm stood upright under the hand there as well)
    const hl = this.offGrip = new THREE.Group(); hp.add(hl); this.offOpen = fl.twin && this.A.twin ? openHand(hp, -1, LH.wrist, [-0.6, -0.36, -0.72], 1) : null;
    { const E0 = EL, W = LH.wrist; handOn(hl, LH.parts, { w: W, dir: [E0[0] - W[0], E0[1] - W[1], E0[2] - W[2]] }); } ringsOn(hl, LH.parts, 1);   // one whole hand, its wrist running on into the forearm (NOTES 187)
    { const q = poseOf(LH.parts, LH.wrist); this.poseRest = q ? moved(q, P3(SR)) : null; if (fl.twin) { const h = mirrored(RH); this.poseRight = poseOf(h.parts, h.wrist); } else this.poseRight = null; this.poseHold = null; this.endLoad(); }   // (NOTES 565) how it lies there, for the hand that loads
    const armG = this.supArm = new THREE.Group(); sp.add(armG);
    {   // the forearm comes up from below, so it never crosses the view when the hand works the gun (a hand on a pistol's grip: see EL).
      // It is built along its own length and posed every frame (update) from the wrist, wherever the hand has turned to,
      // back to the elbow: when the hand rolls over to take hold of a magazine or a shell its wrist swings round the
      // point it holds, and the arm must follow it (NOTES 189: the hand came away from its arm in reloads).
      const W0 = LH.wrist, dl = Math.hypot(EL[0] - W0[0], EL[1] - W0[1], EL[2] - W0[2]);
      if (!this.gnomeForearm(armG, -1, V(0, 0, 0.2), V(0, 0, dl), wK)) { this.Cap(armG, V(0, 0, 0.4), V(0, 0, 3.4), 3.6, Cuff); this.Cap(armG, V(0, 0, dl), V(0, 0, 3.0), 4.2 * wK, Sleeve, 5.6 * wK); }
      this.supWrist = P3(V(W0[0], W0[1], W0[2])); this.supElbow = P3(V(EL[0], EL[1], EL[2])); this.poseSupArm();
    }
    // The hand that carries a magazine (NOTES 177). Whatever the off hand is shaped to at rest (a fist on a fore grip, a
    // cup under a handguard), a magazine or a cell is carried in a hand made for it: measured from the magazine itself,
    // laid against its left side with the fingers under its foot and the thumb over, with its own cuff and sleeve. It
    // takes the place of the resting hand while the hand is away from the gun.
    this.supCarry = null; this.magGrab = null; this.carryView = false;
    if (['mag', 'cell', 'muzzle', 'revolver', 'break', 'shell', 'box', 'drumtop', 'taped', 'clip', 'sixer', 'topbox', 'ram', 'tank', 'lamp', 'saw', 'dice', 'deck', 'bow'].includes(fl.reload) && this.MagRoot && fl.carry !== false) {
      const CM = fl.reload === 'deck' && this.A.deck ? this.A.deck : fl.reload === 'bow' && this.A.quarrel ? this.A.quarrel : this.MagRoot;   // what the hand carries
      this.gun.updateMatrixWorld(true);
      const bx = new THREE.Box3(), inv = new THREE.Matrix4().copy(CM.matrixWorld).invert(), bb = new THREE.Box3();
      CM.traverse((o) => { if (o.isMesh && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bb.copy(o.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); bx.union(bb); } });
      if (!bx.isEmpty()) {
        const h = bx.max.y - bx.min.y, wd = bx.max.x - bx.min.x, hd = Math.max(1.6, Math.min(4.2, (bx.max.z - bx.min.z) / 2));
        const bar = fl.reload === 'muzzle' || fl.reload === 'revolver' || fl.reload === 'break' || fl.reload === 'shell' || fl.reload === 'clip' || fl.reload === 'sixer' || fl.reload === 'ram' || fl.reload === 'tank' || fl.reload === 'lamp' || fl.reload === 'bow', br = Math.max(1.6, Math.min(3.6, wd / 2));   // a rocket or a harpoon lies along the bore: it is carried from underneath, the fingers over its far side
        // What the hand does with it (NOTES 191, the user: the left hand kept doing things palm up, which is not how a hand
        // takes hold of anything). A round, a shell, a pair of shells or a speedloader lies along the bore: it is held in a
        // fist round its body, the hand in its natural turn (palm facing in toward the gun, thumb on top, fingers curled
        // under it, the index finger foremost), the wrist out to the left where the forearm comes from. A magazine is held
        // upright the same way: the palm on its left side, the fingers round its front, the thumb up its back.
        const fr = Math.max(0.9, Math.min(3.2, Math.min(wd, h) / 2));
        // (NOTES 194) The fist is turned so that its own forearm runs toward the elbow, wherever that is: the hand is built
        // for the arm it is on, and the wrist never has to bend to reach it. ax: the thing's axis; el: toward the elbow
        // (gun coordinates: forward, right, up); palm: the way the palm must face.
        const EL_L = [-16, -60, -50], EL_D = [-30, -42, -48], EL_G = [-26, -42, -64], EL_T = [-22, 24, -60], v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
        const fistFor = (ax0, el0, palm, r) => {
          let ax = v3(ax0).normalize(); const el = v3(el0).normalize();
          let w = el.clone().addScaledVector(ax, -el.dot(ax)).normalize().negate();
          const fOf = (a) => new THREE.Vector3(a.y * w.z - a.z * w.y, a.z * w.x - a.x * w.z, a.x * w.y - a.y * w.x);
          if (fOf(ax).dot(v3(palm)) < 0) ax.negate();
          const ph = Math.max(-0.55, Math.min(0.55, Math.asin(Math.max(-1, Math.min(1, el.dot(ax))))));   // the thing lies obliquely in the fist, as it does in a real one
          const w2 = w.clone().multiplyScalar(Math.cos(ph)).addScaledVector(ax, -Math.sin(ph)), ax2 = ax.clone().multiplyScalar(Math.cos(ph)).addScaledVector(w, Math.sin(ph));
          return fistParts([0, 0, 0], [ax2.x, ax2.y, ax2.z], r, [w2.x, w2.y, w2.z]);
        };
        // (NOTES 540) the jar-lid hand turned to push across the gun from its left: the knob of a pack of blades in its fingers, the arm coming from behind and below
        const sawHand = () => { const H = clawParts(1.7), S = [[1, 0, 0], [0, -0.906, -0.423], [0, 0.423, -0.906]], D = [[0, 1, 0], [-0.64, 0, -0.77], [-0.77, 0, 0.64]], m = (v) => { const k = S.map((q) => q[0] * v[0] + q[1] * v[1] + q[2] * v[2]); return [0, 1, 2].map((i) => D[0][i] * k[0] + D[1][i] * k[1] + D[2][i] * k[2]); };
          return { parts: H.parts.map((q) => Object.assign({}, q, { pts: q.pts.map(m) }, q.up ? { up: m(q.up) } : {})), wrist: m(H.wrist), arm: m(H.arm) }; };
        const belly = fl.reload === 'shell', left = fl.reload === 'revolver' || fl.reload === 'sixer' || (bar && !belly);
        const CH = fl.reload === 'saw' ? sawHand() : fl.reload === 'dice' ? cupHandParts({ yR: 3.4, yL: -3.4, zB: 0, zT: 6 }) : fl.reload === 'revolver' || fl.reload === 'sixer' ? clawParts(Math.max(1.6, Math.min(3.4, Math.min(wd, h) / 2)))
          : fl.reload === 'lamp' ? fistFor([1, 0, 0], EL_T, [0, 1, 0], 4.1) : fl.reload === 'tank' ? fistFor([1, 0, 0], EL_T, [0, 1, 0], 2.1)   /* a jar as thick as a mug, a tank: the palm on its outer side. The gun lies on its other side while it is changed, so the arm comes up from below it */
          : belly ? fistFor([1, 0, 0], fl.gate ? EL_G : EL_D, [0, 0, 1], fr)                 /* a round for a port or a gate: palm up, the round lying in the curled fingers where you see it (NOTES 540: a gate was fed overhand, and the back of the hand hid the round) */
          : bar ? fistFor([1, 0, 0], fl.reload === 'shell' ? EL_G : EL_L, [0, 0.4, -1], fr)   /* a side gate, an open breech, a muzzle, a drum on top: overhand */
          : fistFor([0, 0, 1], EL_D, [0, 1, 0], Math.max(1.4, Math.min(3.3, hd)));   /* a magazine, a cell or a box: the palm on its left side, the fingers around its front */
        if (!CH.arm) CH.arm = [-0.42, -0.3, -0.86];
        this.carryView = fl.reload === 'dice' || (belly && !fl.gate);   // the hand keeps its own turn, however far the gun is rolled over
        { const e = fl.reload === 'tank' || fl.reload === 'lamp' ? EL_T : fl.reload === 'shell' && fl.gate ? EL_G : left ? EL_L : EL_D;   /* (a lever rifle's gate is high and near the eye: its arm comes up more steeply, so it does not fill the screen) */ this.carryElT = new THREE.Vector3(e[1], e[2], -e[0]).normalize(); this.carryArm = new THREE.Vector3(CH.arm[1], CH.arm[2], -CH.arm[0]).normalize(); }
        this.carryQ = new THREE.Quaternion();
        const cg = this.supCarry = new THREE.Group(); cg.visible = false; sp.add(cg);
        handOn(cg, CH.parts, { w: CH.wrist, dir: CH.arm, reach: 0.5 }); ringsOn(cg, CH.parts, 1);   // one whole hand (NOTES 187)
        // its forearm is posed each frame (update): from the wrist, wherever the hand has been turned to, back to the elbow below the screen
        const ca = this.supCarryArm = new THREE.Group(); ca.visible = false; sp.add(ca); this.carryWrist = P3(V(CH.wrist[0], CH.wrist[1], CH.wrist[2]));
        if (!this.gnomeForearm(ca, -1, V(0, 0, 0.2), V(0, 0, 76), wK)) {
          this.Cap(ca, V(0, 0, 0.4), V(0, 0, 3.4), 3.6, Cuff);
          this.Cap(ca, V(0, 0, 76), V(0, 0, 3.0), 4.2 * wK, Sleeve, 5.6 * wK); }
        this.magGrab = new THREE.Vector3((bx.min.x + bx.max.x) / 2, bx.min.y + Math.min(4.2, h * 0.45), (bx.min.z + bx.max.z) / 2);   // round its lower half
        if (bar) this.magGrab.set((bx.min.x + bx.max.x) / 2, (bx.min.y + bx.max.y) / 2, Math.max((bx.min.z + bx.max.z) / 2, bx.max.z - 3.6));   // round its body, toward its tail
        if (!bar && wd > 2 * Math.max(1.4, Math.min(3.3, hd)) + 1.2) { const r0 = Math.max(1.4, Math.min(3.3, hd)); this.magGrab.x = bx.min.x + r0 * 0.9; this.magGrab.z = Math.min(this.magGrab.z, bx.min.z + r0 + 0.4); }   // a wide box or drum is taken by its near left corner: the palm on its left face, the fingers round its front (NOTES 193)
        if (fl.reload === 'drumtop') { const r0 = Math.max(1.4, Math.min(3.3, hd)); this.magGrab.set(bx.min.x + r0 * 0.7, (bx.min.y + bx.max.y) / 2 + 0.6, bx.min.z + r0 - 0.4); }   // (NOTES 540) the palm on its near face, the fingers round its front edge: you see the drum, not the back of a hand
        if (fl.grab) this.magGrab.copy(P3(V(fl.grab[0], fl.grab[1], fl.grab[2])));   // a magazine that slants: where along it the hand goes
        if (fl.reload === 'taped') this.magGrab.set(bx.min.x + 1.4, (bx.min.y + bx.max.y) / 2 - 1, (bx.min.z + bx.max.z) / 2);   // round the tape
        if (fl.reload === 'clip') this.magGrab.set((bx.min.x + bx.max.x) / 2 - 0.4, bx.min.y + 1.2, bx.min.z + 2);   // by its nose and its foot, the brass standing out of the fist toward you
        if (fl.reload === 'topbox') this.magGrab.y = bx.min.y + h * 0.55;
        if (belly) this.magGrab.z = Math.max((bx.min.z + bx.max.z) / 2 + 1.7, bx.max.z - 2.6);   // by its tail: the nose stands out past the fingers
        if (fl.reload === 'tank') this.magGrab.set((bx.min.x + bx.max.x) / 2, (bx.min.y + bx.max.y) / 2, (bx.min.z + bx.max.z) / 2 - 2.6);   // round its middle, a little to the front
        if (fl.reload === 'lamp') this.magGrab.set((bx.min.x + bx.max.x) / 2, (bx.min.y + bx.max.y) / 2, (bx.min.z + bx.max.z) / 2 + 1.5);
        if (fl.reload === 'saw') this.magGrab.set(bx.min.x, 0, 0);   // the knob at its left end
        if (fl.reload === 'dice') this.magGrab.set(0, 0, 0);
        if (fl.reload === 'bow') this.magGrab.set((bx.min.x + bx.max.x) / 2, (bx.min.y + bx.max.y) / 2, bx.max.z - 5.4);   // by its shaft, just ahead of the feathers
        if (fl.reload === 'deck') this.magGrab.set(bx.min.x + 1.2, (bx.min.y + bx.max.y) / 2 - 0.4, (bx.min.z + bx.max.z) / 2 - 1.5);
        if (fl.reload === 'revolver' || fl.reload === 'sixer') this.magGrab.set((bx.min.x + bx.max.x) / 2, (bx.min.y + bx.max.y) / 2, bx.max.z);   // over its tail: the palm behind it, the fingers round its rim (NOTES 192)
        this.magDims = [bx.max.x - bx.min.x, bx.max.y - bx.min.y, bx.max.z - bx.min.z]; this.magBox = bx.clone(); { const q = poseOf(CH.parts, CH.wrist); this.poseHold = q ? moved(q, this.magGrab) : null; }
      }
    }
    // muzzle flash: star facing the camera, flame along the barrel, additive glow
    const big = ['Shotgun', 'Sniper', 'Launcher'].includes(this.cls);
    this.FS = big ? 21 : (this.cls === 'Pistol' ? 14 : 17);
    const tint = (this.cls === 'Energy' || this.cls === 'Wonder') ? Accent.clone().lerp(new THREE.Color(1, 1, 1), 0.35) : new THREE.Color(1, 1, 1);
    const star = flashMesh('FX_Star', false); star.material = flashMat('star'); star.material.uniforms.tint.value.set(tint.r, tint.g, tint.b, 1);
    const flame = flashMesh('FX_Flame', false); flame.material = flashMat('flame'); flame.material.uniforms.tint.value.set(tint.r, tint.g, tint.b, 1);
    const glow = flashMesh('FX_Glow', true); glow.material.uniforms.tint.value.set(1, 0.7, 0.35, 0.6);
    // lies flat along the barrel: texture +X -> forward (-z), normal up
    flame.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));
    flame.position.set(0, 0, -this.FS * 0.3);
    for (const q of [star, flame, glow]) { this.muzzle.add(q); this.parts.push(q); }
    this.flash = [star, flame, glow]; this.flashBase = null;
    // Aiming down sights puts the highest point on the gun's centre line just under the crosshair, measured from the
    // finished model, so no sight, rail or hammer ever sits on top of the aim point.
    this.gun.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.gun.matrixWorld).invert(), v = new THREE.Vector3(); let top = -1e9;
    const skip = new Set(this.flash); if (this.support) this.support.traverse((o) => skip.add(o)); if (this.adsHide && spec.SightExact) this.adsHide.traverse((o) => skip.add(o));
    this.gun.traverse((o) => {
      if (!o.isMesh || skip.has(o) || !o.geometry || !o.geometry.attributes.position) return;
      const a = o.geometry.attributes.position, m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); if (Math.abs(v.x) < 1.6 && v.z < 6 && v.y > top) top = v.y; }
    });
    this.sightTop = spec.SightExact ? this.sightZ : top > -1e8 ? top : this.sightZ;   // the oddities say where the eye goes: their tops are wide and flat, and nothing on the centre line marks them
    // Is anything in the way down the sights? Every vertex of the gun in front of the eye that comes up into a narrow cone
    // round the line of sight blocks it. A gun that is blocked is not sighted down at all: it is turned on its side and held
    // low and to the right (its cant), so nothing is hidden and the middle of the view stays clear.
    { const eye = this.sightTop + 0.45, ex = -26; let blocked = false; const sk = new Set(this.flash); if (this.support) this.support.traverse((o) => sk.add(o)); if (this.hand) this.hand.traverse((o) => sk.add(o));
      this.gun.traverse((o) => {
        if (blocked || !o.isMesh || sk.has(o) || !o.geometry || !o.geometry.attributes.position) return;
        const a = o.geometry.attributes.position, m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
        for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); const X = -v.z, ahead = X - ex; if (ahead < 8) continue; const r = 0.035 * ahead; if (Math.abs(v.x) < r && v.y > eye - 0.15 && v.y < eye + r) { blocked = true; return; } }
      });
      // A flat face across the line of sight (a shield, a plate, a bar) has its corners out wide, where the cone never
      // looks; so four lines are also traced from the eye down the barrel, and a face any of them crosses blocks it too.
      // What steps aside when you aim (adsHide) is not in the way.
      this.blockedBy = null;
      if (!blocked && !this.adsPose) {
        if (this.adsHide) this.adsHide.traverse((o) => sk.add(o));
        const A = new THREE.Vector3(), B = new THREE.Vector3(), Cc = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), pv = new THREE.Vector3(), tv = new THREE.Vector3(), qv = new THREE.Vector3();
        const O = new THREE.Vector3(0, eye, -ex - 8), dirs = [[0, 0], [0.02, 0], [-0.02, 0], [0, 0.02]].map(([a, b]) => new THREE.Vector3(a, b, -1).normalize());
        const hit = (D) => { pv.crossVectors(D, e2); const det = e1.dot(pv); if (Math.abs(det) < 1e-9) return false; const id = 1 / det; tv.subVectors(O, A); const u = tv.dot(pv) * id; if (u < 0 || u > 1) return false; qv.crossVectors(tv, e1); const w = D.dot(qv) * id; if (w < 0 || u + w > 1) return false; return e2.dot(qv) * id > 0; };
        this.gun.traverse((o) => {
          if (blocked || !o.isMesh || sk.has(o) || !o.geometry || !o.geometry.attributes.position) return;
          const a = o.geometry.attributes.position, ix = o.geometry.index, m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), n = ix ? ix.count : a.count;
          for (let i = 0; i + 2 < n; i += 3) {
            A.fromBufferAttribute(a, ix ? ix.getX(i) : i).applyMatrix4(m); B.fromBufferAttribute(a, ix ? ix.getX(i + 1) : i + 1).applyMatrix4(m); Cc.fromBufferAttribute(a, ix ? ix.getX(i + 2) : i + 2).applyMatrix4(m);
            if (A.z > O.z && B.z > O.z && Cc.z > O.z) continue;   // all of it behind the start of the look
            e1.subVectors(B, A); e2.subVectors(Cc, A);
            for (const D of dirs) if (hit(D)) { blocked = true; this.blockedBy = o; return; }
          }
        });
      }
      this.autoCant = blocked ? [-50, 10, -14 - Math.max(0, ((spec.Muzzle && spec.Muzzle.Z) || 7.4) - 7.4)] : null; }
    if (!this.noMerge) { this.fillOcc(); this.mergeStatic(); }
    if (this.scene) { const was = this.cArms; try { this.castFresh(); } catch (e) { console.error(e); } if (this.cArms !== was) this.castCold = true; const P = this.game.player; if (P && P.cls && P.cls.id === 'gunslinger') this.goldMake(); }   // (NOTES 425) the casting arm is made with the gun, not at the first cast
    this.lumpsDirty = (this.infLv || 0) >= 3;   // Infection's growths are fitted to the finished gun once it is up (update)
  }
  // What the off hand closes on: the gun's own extent across and up around the point S (gun coordinates), taken from
  // the finished model's vertices. Relative to S: { yR, yL, zB, zT } of the body above the point, or null.
  // the crossbow's string with its middle k of the way from loosed (straight between the tips) to drawn (on the nut)
  setBow(k) {
    const B = this.bowStr; if (!B) return; B.k = k; const mid = B.rest.clone().lerp(B.nut, k), up = new THREE.Vector3(0, 1, 0);
    B.mid = mid;
    for (let i = 0; i < 2; i++) { const d = mid.clone().sub(B.tips[i]), L = d.length(), m = B.segs[i]; m.position.copy(B.tips[i]).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(up, d.normalize()); m.scale.set(0.36, L, 0.36); }
  }
  measureHeld(S) {
    this.gun.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.gun.matrixWorld).invert(), v = new THREE.Vector3(), m = new THREE.Matrix4(), skip = new Set();
    if (this.hand) this.hand.traverse((o) => skip.add(o));
    let yR = -1e9, yL = 1e9, zB = 1e9, zT = -1e9, n = 0;
    this.gun.traverse((o) => {
      if (!o.isMesh || skip.has(o) || !o.visible || !o.geometry || !o.geometry.attributes.position) return;
      const a = o.geometry.attributes.position; m.multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(m);
        const X = -v.z - S.X, Y = v.x - S.Y, Z = v.y - S.Z;   // view (right, up, back) to gun (forward, right, up), from S
        if (Math.abs(X) > 1.3 || Math.abs(Y) > 6.5 || Z < -0.6 || Z > 9) continue;
        if (Y > yR) yR = Y; if (Y < yL) yL = Y; if (Z < zB) zB = Z; if (Z > zT) zT = Z; n++;
      }
    });
    return n > 6 ? { yR, yL, zB, zT } : null;
  }
  // An upright fore grip under the point S: a narrow body hanging below it. Returns its centre (forward of S), depth and
  // width, or null.
  measurePost(S) {
    this.gun.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.gun.matrixWorld).invert(), v = new THREE.Vector3(), m = new THREE.Matrix4(), skip = new Set();
    if (this.hand) this.hand.traverse((o) => skip.add(o));
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, n = 0;
    this.gun.traverse((o) => {
      if (!o.isMesh || skip.has(o) || !o.visible || !o.geometry || !o.geometry.attributes.position) return;
      const a = o.geometry.attributes.position; m.multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(m);
        const X = -v.z - S.X, Y = v.x - S.Y, Z = v.y - S.Z;
        if (Math.abs(X) > 3.5 || Math.abs(Y) > 3 || Z < -4.5 || Z > -0.8) continue;
        if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; n++;
      }
    });
    return n > 24 && x1 - x0 < 7 ? { cx: (x0 + x1) / 2, th: x1 - x0, w: y1 - y0 } : null;
  }
  // the block of cells that tells how shut in each spot of the gun is (gunlook.js): everything but the hands, the flash and what flies off
  fillOcc() {
    const skip = new Set([...(this.flash || []), this.hand, this.support, this.supArm].filter(Boolean)), L = []; for (const C of this.Cards || []) { skip.add(C.c); skip.add(C.pp); }
    this.gun.updateMatrixWorld(true); const go = (o) => { if (skip.has(o) || !o.visible) return; if (o.isMesh && o.geometry && o.geometry.attributes.position && !(o.material.uniforms && o.material.uniforms.uGlow && o.material.uniforms.uGlow.value > 0.5)) L.push(o); for (const c of o.children) go(c); }; go(this.gun);
    let h = 7; for (const m of L) { const e = m.matrixWorld.elements; h = (Math.imul(h, 31) + m.geometry.attributes.position.count + Math.round((m.position.x + m.position.y * 3 + m.position.z * 7 + m.scale.x * 11 + m.scale.y * 13) * 50)) | 0; }
    try { this.occ = occlusion(L, new THREE.Matrix4().copy(this.gun.matrixWorld).invert(), this.weaponDef + '|' + this.weaponTier + '|' + h); } catch (e) { this.occ = null; }
  }
  // A detailed gun is a couple of hundred small meshes. Everything that shares a parent and a material is welded into
  // one, so the whole gun draws in a few dozen calls. Moving parts keep their own groups and still animate.
  mergeStatic() {
    const keep = new Set(this.flash); for (const C of this.Cards || []) { keep.add(C.c); keep.add(C.pp); }
    const groups = []; this.gun.traverse((o) => { if (!o.isMesh) groups.push(o); });
    const nm = new THREE.Matrix3(), v = new THREE.Vector3();
    for (const P of groups) {
      const by = new Map();
      for (const m of P.children) { if (!m.isMesh || keep.has(m) || m.children.length || !m.material.uniforms || !m.material.uniforms.uMetal) continue; if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); }
      for (const [mat, list] of by) {
        if (list.length < 2) continue;
        // (NOTES 590) the same parts in the same places are the same mesh: it is kept, not welded again at every swap
        let hk = list.length + '|'; { let a = 7, b = 11; for (const m of list) { m.updateMatrix(); a = (Math.imul(a, 31) + m.geometry.id) | 0; const e = m.matrix.elements; for (let q = 0; q < 16; q++) b = (Math.imul(b, 33) + Math.round(e[q] * 512) + q) | 0; } hk += a + '|' + b; }
        const had = welded.get(hk); if (had) { welded.delete(hk); welded.set(hk, had); for (const m of list) m.removeFromParent(); const M = new THREE.Mesh(had, mat); M.userData.merged = true; P.add(M); this.parts.push(M); continue; }
        let n = 0; const src = list.map((m) => { let g = flatCache.get(m.geometry); if (!g) { g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry; flatCache.set(m.geometry, g); } n += g.attributes.position.count; return g; });
        const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), edg = new Float32Array(n); let k = 0;
        list.forEach((m, i) => {
          m.updateMatrix(); nm.getNormalMatrix(m.matrix);
          const p = src[i].attributes.position, q = src[i].attributes.normal, e = src[i].attributes.aEdge; if (e) edg.set(e.array, k / 3);
          for (let j = 0; j < p.count; j++, k += 3) {
            v.fromBufferAttribute(p, j).applyMatrix4(m.matrix); pos[k] = v.x; pos[k + 1] = v.y; pos[k + 2] = v.z;
            v.fromBufferAttribute(q, j).applyMatrix3(nm).normalize(); nor[k] = v.x; nor[k + 1] = v.y; nor[k + 2] = v.z;
          }
          m.removeFromParent();
        });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aEdge', new THREE.BufferAttribute(edg, 1));
        g.userData.kept = true; welded.set(hk, g); if (welded.size > 260) { const k = welded.keys().next().value; welded.get(k).dispose(); welded.delete(k); }
        const M = new THREE.Mesh(g, mat); M.userData.merged = true; P.add(M); this.parts.push(M);
      }
    }
  }

  // (NOTES 590) a display model with one mesh for each sort of surface, not one for each of its parts (50 to 110): for the gun in a teammate's hands, which is drawn in every picture and in every shadow
  static weld(g) {
    g.updateMatrixWorld(true); const by = new Map(), go = (o) => { if (!o.visible) return; if (o.isMesh && o.geometry.attributes.normal && !Array.isArray(o.material)) { if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); } for (const c of o.children) go(c); }; go(g);
    const out = new THREE.Group(), inv = g.matrixWorld.clone().invert(), M = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(); out.userData.hold = g.userData.hold;
    for (const [mat, L] of by) {
      let n = 0, ni = 0; for (const m of L) { const c = m.geometry.attributes.position.count; n += c; ni += m.geometry.index ? m.geometry.index.count : c; }
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let k = 0, q = 0;
      for (const m of L) { M.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(M); const P = m.geometry.attributes.position, N = m.geometry.attributes.normal, I = m.geometry.index, c = P.count, flip = M.determinant() < 0;
        for (let i = 0; i < c; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M).toArray(pos, (k + i) * 3); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(nor, (k + i) * 3); }
        const T = I ? I.count : c; for (let i = 0; i < T; i += 3) { const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, d = I ? I.getX(i + 2) : i + 2; idx[q++] = k + a; idx[q++] = k + (flip ? d : b); idx[q++] = k + (flip ? b : d); } k += c; }
      const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G2.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G2.setIndex(new THREE.BufferAttribute(idx, 1)); out.add(new THREE.Mesh(G2, mat));
    }
    return out;
  }

  // Static copy of a weapon model (no hands, no flash) lit like the world: for wall-buy plaques.
  static skinClock(dt) { INF.uLegT.value += Math.max(0, Math.min(dt, 0.05)); }   // (NOTES 432) a skin's lights run on in the menus
  static displayModel(game, def, tier = 0, cores = null, gold = false, fine = false, finish, one = false) {   // finish: someone else's skin on it ('' for none); left out, your own
    const vm = new ViewModel(game); vm.coresOverride = cores || []; vm.goldGun = typeof gold === 'string' ? gold : !!gold; if (finish !== undefined) vm.finish = finish;   // (NOTES 338) the golden finish, for the Gunslinger's left-hand revolver
    vm.weaponDef = def; vm.weaponTier = tier; vm.noMerge = true; vm.noHands = true;
    vm.build(); if (one && vm.A.twin) vm.A.twin.removeFromParent();   // (one: of a pair only the first, for the left hand of Dual Wield)
    vm.parts.forEach((o, i) => { o.userData.extra = i >= vm.gunPartCount; });
    if (vm.A.husk) vm.A.husk.visible = false; if (['revolver', 'sixer', 'ram'].includes(vm.feel.reload) && vm.A.mag) vm.A.mag.visible = false;   // no speedloader on a display piece
    for (const k in vm.A) if (vm.A[k] && vm.A[k].isObject3D) vm.A[k].name = 'A_' + k;   /* (so that they can be found on the copy) */
    const g = vm.gun.clone(true);
    const drop = [];
    g.traverse((o) => { if (o !== g && o.userData.extra) drop.push(o); });
    for (const o of drop) o.removeFromParent();
    const pat = !gold && vm.finishId && vm.finishId !== 'gold';   // (NOTES 432)
    if (fine || pat) { const F = fineDisplay(g, def + '|' + tier + '|' + (cores || []).join() + '|' + gold + (one ? '|1' : ''), !fine); if (vm.holdSpec) F.userData.hold = { gs: vm.holdSpec.gs, ts: vm.holdSpec.ts, grip: vm.holdSpec.grip.clone(), support: vm.holdSpec.support.clone(), pistol: (game.data.weapons[def] || {}).cls === 'Pistol', twin: !!vm.feel.twin, muzzle: vm.muzzle ? vm.muzzle.userData.rest.clone() : null }; return F; }
    if (!one) g.traverse((o) => {   // (in the left hand it is lit as the one in the right is: as a thing in the world it was dull and purple beside it)
      if (!o.isMesh) return;
      const src = o.material;
      const mt = src.uniforms.uMetal && src.uniforms.uGlow.value < 0.01 && src.uniforms.uMetal.value > 0.45 ? src.uniforms.uMetal.value : 0, key = src.uniforms.uColor.value.getHexString() + '|' + src.uniforms.uGlow.value + '|' + mt;
      if (!worldMats.has(key)) { const m = toonMaterial({ glow: src.uniforms.uGlow.value, metal: mt }); m.uniforms.uColor.value.copy(src.uniforms.uColor.value); worldMats.set(key, m); }
      o.material = worldMats.get(key);
    });
    g.position.set(0, 0, 0); g.quaternion.identity();
    if (vm.holdSpec) g.userData.hold = { gs: vm.holdSpec.gs, ts: vm.holdSpec.ts, grip: vm.holdSpec.grip.clone(), support: vm.holdSpec.support.clone(), pistol: (game.data.weapons[def] || {}).cls === 'Pistol', twin: !!vm.feel.twin, muzzle: vm.muzzle ? vm.muzzle.userData.rest.clone() : null };   // the hands' places, in the model's own space
    return g;
  }

  // ---------------------------------------------------------------- events
  twinLeft(n) { return !!this.feel.twin && !this.offG && !this.goldUp && n % 2 === 0; }   // (with another gun in the left hand the pair is one)
  // The whip's thong. At rest it is the coil on the model. On a lash the coil is hidden and one tapering tube takes its
  // place: it starts in the coil's exact shape, unrolls from the handle outward with a wave running down it, snaps
  // straight at the crack, then falls and rolls back into the coil.
  // The lash, the way a bullwhip is actually cracked. The arm takes the stock up and back over the shoulder and the
  // thong uncoils and trails out straight behind. Then the stroke forward, stopped dead: that turns the thong over into a
  // U-shaped loop by the handle, and the loop rolls out along it (the part it has passed lies straight out in front,
  // the part still to come trails back above it), going faster and getting tighter as the thong thins, until it reaches
  // the end and turns the cracker over: the crack. The thong hangs out in front for a moment, sags, and is drawn back
  // into the coil. It is all worked out from the time, so every lash is the same clean shape.
  whipThong(t) {
    const pts = this.whipPts, coil = this.WhipCoil;
    if (!pts || !coil) { if (this.thong) this.thong.visible = false; if (this.thongTip) this.thongTip.visible = false; return; }
    const END = 0.66, on = t >= 0 && t < END;
    coil.visible = !on; if (this.thong) this.thong.visible = on; if (this.thongTip) this.thongTip.visible = on;
    if (!on) { this.cracked = false; return; }
    const N = 56, SIDES = 7;
    if (!this.thong) {
      const g = new THREE.BufferGeometry(), idx = [];
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * SIDES * 3), 3));
      for (let i = 0; i < N - 1; i++) for (let j = 0; j < SIDES; j++) { const a = i * SIDES + j, b2 = i * SIDES + (j + 1) % SIDES, c = a + SIDES, d = b2 + SIDES; idx.push(a, b2, c, b2, d, c); }
      g.setIndex(idx);
      this.thong = new THREE.Mesh(g, vmMat(new THREE.Color(0x6A4226))); this.thong.frustumCulled = false; this.root.add(this.thong);
      this.thongTip = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), vmMat(new THREE.Color(0xE2D6BC))); this.thongTip.frustumCulled = false; this.root.add(this.thongTip);
    }
    { const M = []; coil.traverse((o) => { if (o.isMesh) M.push(o.material); }); if (M[0]) this.thong.material = M[0]; if (M[2]) this.thongTip.material = M[2]; }
    this.gun.updateMatrix();
    if (!this.whipRest || this.whipRest.src !== pts) {
      const P = pts.map((q) => P3(V(q[0], q[1], q[2]))), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]));
      const tot = cum[cum.length - 1], out = [];
      for (let i = 0; i < N; i++) { const s = (i / (N - 1)) * tot; let k = 1; while (k < cum.length - 1 && cum[k] < s) k++; const f = (s - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]); out.push(P[k - 1].clone().lerp(P[k], f)); }
      this.whipRest = { src: pts, P: out, len: tot };
    }
    const C = this.whipRest.P.map((p) => p.clone().applyMatrix4(this.gun.matrix)), A = C[0];
    // the frame it all happens in (the view's own: -z ahead, +y up): out ahead a little right and up, back over the shoulder
    // out along the line of the crosshair: the tip lands dead on the view's centre line, a thong's length from the hand
    const L = 210, Dt = -A.z + Math.sqrt(Math.max(1, L * L - A.x * A.x - A.y * A.y)), F = new THREE.Vector3(-A.x, -A.y, -Dt - A.z).normalize(), Up = new THREE.Vector3(0, 1, 0), Nn = Up.clone().addScaledVector(F, -Up.dot(F)).normalize();
    const BACK = new THREE.Vector3(0.12, 0.5, 0.86).normalize(), TOP = F.clone().negate().addScaledVector(Nn, 0.12).normalize();
    const T0 = 0.29, T1 = 0.405;   // the stroke starts, the loop reaches the end
    const Q = [];
    if (t < T0) {
      // up and back: the thong uncoils and trails out behind, sagging a little in the middle
      const k = sstep(0.04, 0.22, t);
      for (let i = 0; i < N; i++) { const u = i / (N - 1), p = A.clone().addScaledVector(BACK, u * L).addScaledVector(Up, -Math.sin(u * Math.PI) * 18 - u * u * 10); Q.push(C[i].clone().lerp(p, k)); }
    } else if (t < T1 + 0.02) {
      // the loop rolls out: s is how far it has got, faster and faster; r its radius, tightening toward the tip
      const f = Math.min(1, (t - T0) / (T1 - T0)), s = L * Math.pow(f, 1.55), r = Math.max(1.2, 22 * Math.pow(1 - s / L, 0.8));
      const top = TOP.clone().lerp(BACK, 1 - sstep(0, 0.35, f)).normalize(), base = A.clone().addScaledVector(F, s), ctr = base.clone().addScaledVector(Nn, r);
      for (let i = 0; i < N; i++) {
        const u = (i / (N - 1)) * L;
        if (u <= s) Q.push(A.clone().addScaledVector(F, u).addScaledVector(Nn, -Math.sin((u / Math.max(s, 1)) * Math.PI) * 3 * (1 - f)));
        else if (u <= s + Math.PI * r) { const th = (u - s) / r; Q.push(ctr.clone().addScaledVector(F, Math.sin(th) * r).addScaledVector(Nn, -Math.cos(th) * r)); }
        else Q.push(ctr.clone().addScaledVector(Nn, r).addScaledVector(top, u - s - Math.PI * r));
      }
      if (t >= T1 && !this.cracked) { this.cracked = true; this.crackT = 0; if (this.game && this.game.audio) { this.game.audio.play('S_Crit', 0.7, 1.9); this.game.audio.play('S_HitWall', 0.5, 2.2); } }
    } else {
      // out straight in front for a moment, then it sags and is drawn back into the coil
      const g = sstep(T1 + 0.05, 0.58, t), back = sstep(0.52, END, t);
      for (let i = 0; i < N; i++) { const u = i / (N - 1), wave = Math.sin(u * 9 - (t - T1) * 40) * 4 * u * (1 - g); const p = A.clone().addScaledVector(F, u * L * (1 - 0.12 * g)).addScaledVector(Nn, -g * 70 * u * u + wave); Q.push(p.lerp(C[i], back)); }
    }
    // the cracker turns over at the end of the loop
    this.crackT = this.cracked ? (this.crackT || 0) + 0.016 : 0;
    const pos = this.thong.geometry.attributes.position, Tt = new THREE.Vector3(), Na = new THREE.Vector3(), Bb = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), r = 1.05 * (1 - u) + 0.3;
      Tt.copy(Q[Math.min(N - 1, i + 1)]).sub(Q[Math.max(0, i - 1)]); if (Tt.lengthSq() < 1e-8) Tt.set(0, 0, -1); Tt.normalize();
      Na.crossVectors(Tt, Math.abs(Tt.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : Up).normalize(); Bb.crossVectors(Tt, Na);
      for (let j = 0; j < SIDES; j++) { const a = (j / SIDES) * Math.PI * 2, c = Math.cos(a) * r, s2 = Math.sin(a) * r; pos.setXYZ(i * SIDES + j, Q[i].x + Na.x * c + Bb.x * s2, Q[i].y + Na.y * c + Bb.y * s2, Q[i].z + Na.z * c + Bb.z * s2); }
    }
    pos.needsUpdate = true; this.thong.geometry.computeVertexNormals(); this.thong.geometry.computeBoundingSphere();
    const fl = this.cracked ? Math.max(0, 1 - (t - T1) / 0.06) : 0;
    this.thongTip.position.copy(Q[N - 1]); this.thongTip.scale.setScalar(1.1 + fl * 3);
  }
  fire(kick, continuous, T = null) {
    const K = Math.min(3, Math.max(0.05, kick)) * (T ? T.k : 1);   // (NOTES 411) the gun jumps more, the aim less
    if (T && T.heat) { this.heat = Math.min(1.25, (this.heat || 0) + T.heat); this.coolT = 0; }
    if (continuous) this.streamT = 0.16;   // a stream is running (a hose, a jet)
    if ((this.hotA || 0) > 0.5 && !this.hotCool && !continuous && this.eject) this.ejectShell();   // (NOTES 499) Unload: brass pours out of it
    const f = this.feel;
    this.shots++;
    const left = this.twinLeft(this.shots);
    if (!f.thrown) this.life.shot(K, f, this.aimA, continuous, left);   // (NOTES 539) what it does to the gun and the arms
    if (f.atk && !continuous) {
      const K = ATK[f.atk], dur = K ? K[K.length - 1][0] : 0.4, P = this.game.player, rate = P && P.W ? P.W.rate * Math.max(0.2, 1 + P.stat('FireRate')) : 2;
      this.atk = { k: f.atk, t: 0, spd: Math.max(1, dur * rate / 0.9) };
    }
    if (f.shake > 0 && !continuous) this.game.player.addShake(f.shake * 0.8 * (this.game.player.shotSoft ?? 1));
    if (!continuous) { this.cyc = 0; this.cycDur = Math.max(0.03, f.cycle); this.cycSnd = false; this.cycShell = !f.shell; }
    this.cylTurn = f.action === 'revolver' || f.action === 'drum';
    if (f.action === 'reels') this.reelSpin = (this.reelSpin || 0) + 1;
    this.emitP = 1;
    if (this.muzzle) { this.muzzle.position.copy(this.muzzleRest); if (left && this.A.twin) this.muzzle.position.add(this.A.twin.userData.rest); }
    if (f.flash > 0 && (!continuous || Math.random() < 0.5)) {
      this.flashTime = continuous ? 0.03 : 0.05;
      const K = 1 - 0.55 * this.aimA;   // through an optic, and at the end of a pair of iron sights, the flash is right on what you shoot at, so it is kept small
      const J = (0.8 + Math.random() * 0.5) * f.flash * K;
      const [star, flame, glow] = this.flash;
      for (const q of this.flash) q.visible = !this.scoped;
      star.userData.spin = Math.random() * Math.PI * 2; star.material.uniforms.uT.value = flame.material.uniforms.uT.value = Math.random() * 60;
      star.scale.set(this.FS * J * 1.05, this.FS * J * 1.05, 1);
      flame.scale.set(this.FS * 0.8 * J, this.FS * 0.34 * J * (0.8 + Math.random() * 0.4), 1);
      glow.scale.set(this.FS * 2.6 * f.flash * K, this.FS * 2.6 * f.flash * K, 1);
      // a gun carrying elements (Descent parts) flashes in their colours, one shot each in turn
      const E = this.elems && this.elems.length ? this.elems[(this.elK = (this.elK || 0) + 1) % this.elems.length] : null, base = this.flashBase || (this.flashBase = [star, flame, glow].map((q) => q.material.uniforms.tint.value.clone()));
      [star, flame, glow].forEach((q, i) => { const b = base[i], c = E ? EL_RGB[E] : null, k = i === 2 ? 0.75 : 0.45; q.material.uniforms.tint.value.set(c ? b.x + (c[0] - b.x) * k : b.x, c ? b.y + (c[1] - b.y) * k : b.y, c ? b.z + (c[2] - b.z) * k : b.z, b.w); });
    }
    if (this.cls === 'LMG' || this.cls === 'Wonder') this.spinSpeed = Math.min(this.spinSpeed + 400, 1800);
    this.fireExtras(continuous);
  }
  // (NOTES 411) after the shooting: a hot barrel smokes for a moment, more the longer you held it. Not while aiming.
  // (NOTES 499) the glow on the barrel: full while Unload lasts (blue for Steady Hands), a little of it when a gun has been held down for long
  glowing(dt) {
    const P = this.game.player, S = P && P.spells, on = S && S.on && S.on('unload') && P.cls.id === 'gunner', v = on ? P.vari('1') : '', to = on ? (v === 'bstorm' ? 1 : 0.88) : Math.min(0.42, Math.max(0, (this.heat || 0) - 0.72) * 0.9); this.hotA = (this.hotA || 0) + (to - (this.hotA || 0)) * Math.min(1, dt * (on ? 5 : 2.4));
    const U = INF.uHot.value; if (on) this.hotCool = v === 'steady'; if (this.hotA < 0.02 || !this.muzzle || this.weaponDef < 0) { U.w = 0; if (this.hotA < 0.02) this.hotCool = false; return; }
    const m = this.muzzle.getWorldPosition(HOTV), g = this.gun.getWorldPosition(HOTG); U.set(m.x, m.y, m.z, this.hotA * (0.94 + 0.06 * Math.sin(this.time * 23))); INF.uHotC.value.set(...(this.hotCool ? [0.36, 0.78, 1] : [1, 0.42, 0.1]), Math.max(on ? 9.5 : 6, m.distanceTo(g) * (on ? 0.8 : 0.5)));
    if (on && !this.scoped && Math.random() < dt * 26) { const F = this.game.fx, p = this.toWorld(this.muzzle, 74); F.recIn = (F.recIn || 0) + 1; F.add({ mode: 'streak', pos: p, vel: new THREE.Vector3((Math.random() - 0.5) * 40, 50 + Math.random() * 70, (Math.random() - 0.5) * 40).add(P.vel), gravity: -60, drag: 0.8, life: 0.3 + Math.random() * 0.3, size0: 1.6, size1: 0.6, stretch: 3, c0: this.hotCool ? [0.8, 0.95, 1, 1] : [1, 0.85, 0.45, 1], c1: this.hotCool ? [0.3, 0.6, 1, 0] : [1, 0.3, 0.05, 0], tex: 'FX_Spark', kind: 'add', glow: 1.6 }); F.recIn--; }
  }
  aftermath(dt) {
    this.glowing(dt); const h = this.heat || 0; if (h <= 0) return; this.coolT = (this.coolT || 0) + dt; this.heat = Math.max(0, h - dt * (this.coolT > 0.25 ? 0.55 : 0.1));
    if (h < 0.28 || this.coolT < 0.1 || !this.muzzle || this.aimA > 0.3 || this.scoped) return; this.smkT = (this.smkT || 0) - dt; if (this.smkT > 0) return; this.smkT = 0.05;
    const G0 = this.game, p = this.toWorld(this.muzzle, 78), q = Math.min(1, h); G0.fx.puff(p, [0.8, 0.78, 0.75], 5 + 7 * q, 0.42 + 0.3 * q, new THREE.Vector3((Math.random() - 0.5) * 16, 46 + 26 * q, (Math.random() - 0.5) * 16).add(G0.player.vel));
  }
  // A spent case out of the port: small brass for pistols, long brass for rifles, a fat red hull for shotguns.
  ejectShell() {
    if (!this.eject) return;
    const cam = this.game.camera, kind = this.feel.shell;
    if (this.twinLeft(this.shots) && this.A.twin) this.eject.position.copy(this.eject.userData.rest).add(this.A.twin.userData.rest); else this.eject.position.copy(this.eject.userData.rest);
    const p = this.toWorld(this.eject, 70);
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    const fwd = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).negate();
    const hard = kind === 'rifle' ? 1.25 : kind === 'shot' ? 0.8 : 1;
    const vel = right.multiplyScalar((180 + Math.random() * 80) * hard).add(up.multiplyScalar(160 + Math.random() * 100)).addScaledVector(fwd, kind === 'shot' ? -90 : -40).add(this.game.player.vel);
    this.game.fx.debris('FX_Shell', p, vel, kind === 'shot' ? 5.4 : kind === 'rifle' ? 3.8 : 2.7, 3, Math.random() * 1800 - 900, true);
    const nw = this.game.time; if (nw - (this.casT || -9) > 0.11) { this.casT = nw; (this.casQ || (this.casQ = [])).push([nw + 0.42 + Math.random() * 0.12, kind === 'shot' ? 'S_HullDrop' : 'S_ShellDrop', kind === 'rifle' ? 0.9 : 1.15]); }   // (NOTES 411) and it lands
  }
  // ---- (NOTES 541) a pair that is thrown and caught (the Come-Back Kid). h: 0 the right hand, 1 the left
  handAt(h) { const o = this.A[h ? 'boom2' : 'boom']; if (!o || !this.gun) return this.muzzleWorld(); o.updateWorldMatrix(true, false); return this.toWorld(o, 60); }
  throwHand(h) { const T = this.th || (this.th = [{ t: 9, c: 9 }, { t: 9, c: 9 }]); T[h].t = 0; T[h].c = 9; T[h].away = true; this.life.quiet = 0; this.life.fid = null; }
  catchHand(h, hot = 0) { const T = this.th && this.th[h]; if (!T || !T.away) return; T.c = 0; T.away = false; T.hot = hot; T.sp = 1; }
  lineIn() { this.jolt(-1.4); this.lineOut = 0; }   // the harpoon comes home into the barrel
  handsBack() { if (this.th) for (const T of this.th) { T.away = false; T.t = T.c = 9; } }
  // what a throw and a catch do to a hand: [forward, right, up, nose up, nose right, roll]. It is let go at once, so what you see is the follow-through: out, down and across, then the open hand waits a little low until it is back
  thrownPose(T, h, o) {
    const sd = h ? -1 : 1, k = 1 - 0.45 * this.aimA, A = keyRow(T.t, THROW), w = T.away ? sstep(0.1, 0.34, T.t) : 0, c = T.c < 0.5 ? Math.exp(-T.c * 9) * Math.cos(T.c * 15) * (1 - sstep(0.32, 0.5, T.c)) : 0, i = T.away ? 1 : Math.max(0, 1 - T.c * 8);
    const add = [A[0] * i - 1.5 * w - 6.5 * c, (A[1] * i + 0.8 * w + 1.4 * c) * sd, A[2] * i - 3.4 * w + 2.2 * c, A[3] * i + 16 * w + 24 * c, (A[4] * i + 4 * w - 9 * c) * sd, (A[5] * i + 24 * w + 16 * c) * sd];
    for (let j = 0; j < 6; j++) o[j] += add[j] * k; const wa = w * this.aimA; if (wa > 0) { o[2] += 3.4 * wa; o[3] += 9 * wa; o[5] += 16 * wa * sd; }   // (aiming, the hands are lower in the view: the one that waits comes up to where it is seen)
  }
  // ---- small things thrown off the gun when it fires: cards, coins, chips, sparks. They live in the gun's own space. ----
  fling(geo, size, color, glow, from, vel, spin, life = 0.7, grav = 260) {
    if (!this.gun || this.flyers.length > 40) return;
    const m = new THREE.Mesh(typeof geo === 'object' ? geo : PRIM.GEOS[geo], vmMat(new THREE.Color(color), glow));
    m.scale.set(size[0], size[1], size[2]);
    m.position.copy(from); m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    m.position.applyMatrix4(this.gun.matrix); m.quaternion.premultiply(this.gun.quaternion); this.gun.parent.add(m);   // it leaves the gun: what the gun does next is nothing to it (NOTES 419)
    this.flyers.push({ m, vel: vel.applyQuaternion(this.gun.quaternion), spin, life, t: 0, grav, s: m.scale.clone() });
  }
  // a part of the gun let go of (a magazine, a cell, a loader): it goes from where it was last seen, turning about its middle
  throwOff(M, vel, spin, life = 0.85, grav = 300) {
    if (!this.gun || !M || this.flyers.length > 40) return;
    const P = this.gun.parent, m = new THREE.Group(), c = M.clone(true), mid = (M === this.MagRoot || M === this.oldMag) && this.magGrab ? this.magGrab : new THREE.Vector3(); c.visible = true; c.traverse((o) => { o.castShadow = false; });
    new THREE.Matrix4().copy(P.matrixWorld).invert().multiply(M.matrixWorld).decompose(m.position, m.quaternion, m.scale);
    m.position.add(mid.clone().multiply(m.scale).applyQuaternion(m.quaternion)); c.position.copy(mid).negate(); c.rotation.set(0, 0, 0); c.scale.setScalar(1); m.add(c); P.add(m);
    this.flyers.push({ m, vel, spin, life, t: 0, grav, s: m.scale.clone() });
  }
  // The gun in the air (NOTES 420), w 0 (let go) to 1 (caught). It turns over once about its own middle. The hands are not
  // on it: each keeps its own place in the view, turns palm up as it opens, sinks, and comes back up to meet the grip.
  tossTick(w) {
    const air = w > 0.03 && w < 0.94;
    const T = this.feel && this.feel.thrown ? this.th : null, gone = (h) => !!(T && T[h].away);
    if (this.handGrip) { const o = air || gone(0); this.handGrip.visible = !o; this.handOpen.visible = o; }
    if (this.offOpen) { const o = air || gone(1); this.offGrip.visible = !o; this.offOpen.visible = o; }
    if (!(w > 0) || !this.hand) return;
    const X1 = new THREE.Vector3(1, 0, 0), sq = new THREE.Quaternion().setFromAxisAngle(X1, Math.PI * 2 * w), iq = sq.clone().invert(), mid = new THREE.Vector3(0, 3, Math.min(-4, this.supportRest.z * 0.42)), h = 4 * w * (1 - w);
    const off = new THREE.Vector3(0, 10 * h, -2.5 * h), un = (v) => v.sub(off).sub(mid).applyQuaternion(iq).add(mid);
    this.gun.position.add(off.clone().add(mid).sub(mid.clone().applyQuaternion(sq)).applyQuaternion(this.gun.quaternion)); this.gun.quaternion.multiply(sq);
    const open = sstep(0, 0.22, w) * (1 - sstep(0.62, 0.97, w)), flick = sstep(0, 0.1, w) * (1 - sstep(0.14, 0.4, w)), sink = Math.sin(Math.PI * Math.min(1, Math.max(0, (w - 0.1) / 0.9)));
    const move = (grp, wrist, sd) => {   // turned about the line of its own forearm, so the arm stays where it is
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(sd * -0.16, 0.73, -0.66).normalize(), sd * -0.95 * open).premultiply(new THREE.Quaternion().setFromAxisAngle(X1, 0.42 * flick - 0.12 * sink));
      const W = wrist.clone().applyQuaternion(grp.quaternion).add(grp.position), pr = this.offOpen ? sstep(0, 0.07, w) * (1 - sstep(0.8, 0.98, w)) : 0, d = new THREE.Vector3(sd * 2.6 * pr, 2.5 * flick * (1 - 0.9 * pr) - 5.5 * sink - 2.4 * pr, 1.5 * sink + 1.6 * pr);   /* (a pair: the hands part a little, so neither gun turns through a palm) */
      grp.position.copy(un(grp.position.clone().sub(W).applyQuaternion(q).add(W).add(d))); grp.quaternion.premultiply(q).premultiply(iq);
    };
    move(this.hand, this.handWrist, 1);
    if (this.support) { if (this.offOpen) move(this.support, this.supWrist, -1); else { this.support.position.copy(un(this.support.position.clone().add(new THREE.Vector3(0, -3 * sink, 0)))); this.support.quaternion.premultiply(iq); } }
  }
  // (NOTES 565) a pose on the gun, as it will be in the view when the gun has got to t on its path
  inView(rows, t, P, mir = false) { const q = this.gun.quaternion.clone().multiply(tilt(keyAt(rows, t, 4), keyAt(rows, t, 5), keyAt(rows, t, 6))), p = this.gun.position.clone().add(new THREE.Vector3(keyAt(rows, t, 2), keyAt(rows, t, 3), -keyAt(rows, t, 1))); if (mir) { p.x = -p.x; q.y = -q.y; q.z = -q.z; }   /* a right hand: all in the mirror */ return { k: P.k.clone().applyQuaternion(q).add(p), q: q.multiply(P.q), a: P.a, v: true }; }
  // (NOTES 565) what a reload needs to know of this gun (reloads.js)
  reloadCtx(f, empty) {
    const vm = this, A = this.A, W = this.game.data.weapons[this.weaponDef] || {}, K = this.solids && this.solids.src === A ? this.solids : (this.solids = { src: A, m: new Map() });
    const C = { vm, f, name: W.name, empty, dur: (this.game.player && this.game.player.reloadDur) || 2, rest: this.poseRest, restR: this.poseRight, home: this.magRest.clone(), cyl: A.cyl ? A.cyl.userData.rest : null, gone: 0, extra: [] };
    C.solid = (node) => { let G = K.m.get(node); if (!G) K.m.set(node, G = solidOf(node)); return G; };
    // the middle of a part, where it rests, on the gun
    C.spot = (n) => { const o = A[n], G = C.solid(o), p = G.mid.clone(), was = o.position.clone(); if (o.userData.rest) o.position.copy(o.userData.rest); o.updateMatrixWorld(true); p.applyMatrix4(o.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(this.gun.matrixWorld).invert()); o.position.copy(was); o.updateMatrixWorld(true); return [-p.z, p.x, p.y]; };
    // a direction in the view, as the gun (turned as its path has it at t) sees it
    C.dir = (t, d, on = null) => { const R0 = typeof C.RS.gun === 'function' ? C.RS.gun(C) : C.RS.gun, v = new THREE.Vector3(d[1], d[2], -d[0]).applyQuaternion(tilt(keyAt(R0, t, 4), keyAt(R0, t, 5), keyAt(R0, t, 6)).invert()); if (on) v.applyQuaternion(on.clone().invert()); return [-v.z, v.x, v.y]; };
    C.brass = (from, r, len, vel, col = 0xC48A2E, life = 0.85) => { this.fling(brassGeo(), [r, len, r], col, 0.06, from, vel, new THREE.Vector3(Math.random() * 14 - 4, Math.random() * 8, Math.random() * 14 - 7), life, 330); };
    C.knife = () => knifeGeo();
    C.vapour = (n, up = 1) => { const q = this.toWorld(this.MagRoot || this.gun, 60); for (let i = 0; i < n; i++) this.game.fx.puff(q, [0.9, 0.94, 0.97], 9 + i * 4, 0.32 + i * 0.07, new THREE.Vector3(0, up * (30 + i * 20), 0).add(this.game.player.vel)); };
    C.spill = () => { this.game.audio.play('S_Splat', 0.3, 0.7); const p = this.toWorld(this.muzzle || this.gun, 60), fw = new THREE.Vector3(0, 0, -1).applyQuaternion(this.game.camera.quaternion); for (let i = 0; i < 6; i++) this.game.fx.add({ pos: p.clone(), vel: fw.clone().multiplyScalar(90 + i * 40).add(new THREE.Vector3((Math.random() - 0.5) * 60, 90 + Math.random() * 60, (Math.random() - 0.5) * 60)).add(this.game.player.vel), drag: 1, gravity: -520, life: 0.4 + i * 0.03, size0: 5, size1: 9, rot: Math.random() * 360, c0: [0.07, 0.06, 0.05, 1], c1: [0.05, 0.04, 0.035, 0], fadeOut: 0.6 }); };   // the first of the oil slops out
    // a fired shell: its brass foot and its case, thrown together. col null: brass all the way
    C.hull = (from, r, len, col, vel, q = null) => { const g = new THREE.Group(), m = new THREE.Mesh(hullGeo(), vmMat(new THREE.Color(col === null ? 0xA67A30 : col), 0.05)), b = new THREE.Mesh(brassGeo(), vmMat(new THREE.Color(0xC9963E), 0.12)); m.scale.set(r, len, r); b.scale.set(r * 1.07, len * 0.3, r * 1.07); b.position.y = -len * 0.36; g.add(m, b); g.position.copy(from).applyMatrix4(this.gun.matrix); g.quaternion.copy(this.gun.quaternion); if (q) g.quaternion.multiply(q); g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)); this.gun.parent.add(g); if (this.flyers.length < 40) this.flyers.push({ m: g, vel: vel.applyQuaternion(this.gun.quaternion), spin: new THREE.Vector3(5 + Math.random() * 6, 0, Math.random() * 6 - 3), life: 0.85, t: 0, grav: 310, s: g.scale.clone() }); else g.removeFromParent(); };
    return C;
  }
  // (NOTES 565) the hand that loads: put where its keys say, with what it holds. When the reload is over it is exactly where the hand on the gun is, and that one takes over; broken off, it drops out of sight
  endLoad() { const C = this.RL; if (C) { for (const m of C.extra) m.removeFromParent(); if (C.plan && C.plan.right && this.hand) this.hand.visible = true; } this.RL = null; if (this.LD) this.LD.hide(); if (this.LR) this.LR.hide(); }
  loadTick(dt, In) {
    const C = this.RL, H = this.LD; if (!H || !C || !C.plan) { this.endLoad(); return; } if (C.extra.length && !(In.reloading && C.T < 0.985)) { for (const m of C.extra) m.removeFromParent(); C.extra.length = 0; }
    const back = C.plan.back || 0.955, busy = this.castUp || this.jabUp || this.hidden || this.scoped || !this.support || !this.support.visible;   // (whatever hides the hand on the gun hides this one too: there is only one left arm)
    H.drop = C.sunk = busy ? 1 : Math.max(0, (C.sunk || 0) - dt * 6.5);   // free again in the middle of it: it comes back up from below
    if (In.reloading) {
      const T = C.T, on = T < back && !busy, two = C.plan.right;
      if (busy) C.fly = null; if (C.fly) { const mid = new THREE.Vector3(-7.5, 1.6, -4), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), C.fly.a); this.gun.position.add(mid.clone().sub(mid.clone().applyQuaternion(q)).applyQuaternion(this.gun.quaternion)); this.gun.position.y += C.fly.h; this.gun.quaternion.multiply(q); }   // both pistols in the air
      if (two) { const R2 = this.loadRight(); if (on) { R2.at(two, T, this.gun.position, this.gun.quaternion); for (const h of C.plan.holdR) if (T >= h.t0 && T < h.t1) R2.carry(h, T, this.gun); R2.draw(new THREE.Vector3(-20 + 0.34 * (R2.k.x + 5), -56 + 0.25 * (R2.k.y + 20), -8 + 0.2 * (R2.k.z + 45))); } else R2.hide(); if (this.hand && !this.inspect) this.hand.visible = !on; }
      H.at(C.plan.keys, T, this.gun.position, this.gun.quaternion);
      for (const h of C.plan.hold) if (T >= h.t0 && T < h.t1) { H.carry(h, T, this.gun); if (busy) h.node.visible = false; }
      if (on) { const k = H.k; const up = Math.min(1, Math.max(0, (k.y + 16) / 16)); H.draw(new THREE.Vector3(-20 + 0.34 * (k.x + 5) - 16 * up, -56 + 0.25 * (k.y + 20) + 20 * up, -8 + 0.2 * (k.z + 45) - 9 * up)); } else H.hide(); if (this.support && (on || T < back && !two)) this.support.visible = false; C.last = T; return;
    }
    if (!H.shown || busy || C.gone >= 1) { this.endLoad(); return; }
    if (C.plan.right) { this.endLoad(); return; }
    C.gone += dt / 0.13; H.k.y -= dt * 230 * (0.4 + C.gone); H.k.x -= dt * 40; H.draw(new THREE.Vector3(-20, -62, -8)); if (this.support) this.support.visible = false;
  }
  dropOld() { if (this.oldMag) { this.oldMag.removeFromParent(); this.oldMag = null; } }
  tickFlyers(dt) {
    for (let i = this.flyers.length - 1; i >= 0; i--) {
      const f = this.flyers[i]; f.t += dt;
      if (f.t >= f.life) { f.m.removeFromParent(); this.flyers.splice(i, 1); continue; }
      f.vel.y -= f.grav * dt; f.m.position.addScaledVector(f.vel, dt);
      f.m.rotation.x += f.spin.x * dt; f.m.rotation.y += f.spin.y * dt; f.m.rotation.z += f.spin.z * dt;
      const k = Math.min(1, (f.life - f.t) / 0.15); f.m.scale.copy(f.s).multiplyScalar(k);
    }
    // Dead Man's Hand: the fanned hand is thrown, then five new cards are dealt up out of the shoe one after another
    if (this.Cards) {
      this.cardT += dt; const t = this.cardT;
      for (const C of this.Cards) {
        const i = C.k + 2; let z = 0, y = 0, x = 0, s = 1, vis = true;
        if (t < 0.08) { const u = t / 0.08; z = -46 * u; x = C.k * 5 * u; y = 2 * u; }
        else { const d0 = 0.11 + i * 0.035; if (t < d0) vis = false; else { const u = Math.min(1, (t - d0) / 0.07); z = 7 * (1 - u); y = -3 * (1 - u); s = 0.4 + 0.6 * u; } }
        for (const [m, r] of [[C.c, C.cr], [C.pp, C.pr]]) { m.visible = vis; m.position.set(r.x + x, r.y + y, r.z + z); }
        C.c.scale.setScalar(1).multiply(C.cs || (C.cs = C.c.scale.clone())); if (s !== 1) C.c.scale.multiplyScalar(s);
      }
    }
  }
  fireExtras(continuous) {
    // the gun's elements leave the muzzle with the round: an ember, a fleck of frost, a drop of blood, a spark
    if (this.elems && this.elems.length && this.muzzle && (!continuous || Math.random() < 0.35)) {
      const mz0 = this.gun.worldToLocal(this.muzzle.getWorldPosition(new THREE.Vector3())), q = (a, b) => a + Math.random() * (b - a);
      for (const el of this.elems.slice(0, 2)) {
        const c = EL_HEX[el];
        if (el === 'fire') this.fling(2, [1.1, 1.1, 1.1], c, 1.4, mz0.clone(), new THREE.Vector3(q(-20, 20), q(40, 90), q(-30, 0)), new THREE.Vector3(0, 0, 0), 0.45, -60);
        else if (el === 'ice') this.fling(2, [1, 1, 1], c, 1.2, mz0.clone(), new THREE.Vector3(q(-30, 30), q(-10, 30), q(-40, -10)), new THREE.Vector3(3, 3, 0), 0.5, 120);
        else if (el === 'blood') this.fling(2, [0.9, 1.3, 0.9], c, 0.6, mz0.clone(), new THREE.Vector3(q(-15, 15), q(10, 30), q(-30, -10)), new THREE.Vector3(0, 0, 0), 0.5, 420);
        else if (el === 'shock') this.fling(2, [0.8, 0.8, 0.8], c, 1.6, mz0.clone(), new THREE.Vector3(q(-70, 70), q(-30, 70), q(-40, 20)), new THREE.Vector3(0, 0, 0), 0.18, 0);
      }
    }
    const name = (() => { const W0 = this.game.data.weapons[this.weaponDef] || {}; return W0.legendOf || W0.name; })(), cls = this.cls, G0 = this.game, r = (a, b) => a + Math.random() * (b - a);
    const ej = this.eject ? this.gun.worldToLocal(this.eject.getWorldPosition(new THREE.Vector3())) : new THREE.Vector3(), mz = this.muzzle ? this.gun.worldToLocal(this.muzzle.getWorldPosition(new THREE.Vector3())) : new THREE.Vector3();
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
    if (this.Cards) { this.cardT = 0; for (const q of this.flash) q.visible = false; return; }
    else if (name === 'Thunderhead') for (let i = 0; i < 3; i++) this.fling(2, [1, 1, 1], 0xBFEFFF, 1.3, mz, V3(r(-60, 60), r(-20, 90), r(-30, 30)), V3(0, 0, 0), 0.25, 120);   // sparks
    else if (name === 'Fireworks Finale') for (let i = 0; i < 5; i++) this.fling(2, [1.3, 1.3, 1.3], [0xFF5078, 0xFFE070, 0x60E0FF, 0x90FF70, 0xFFA040][i], 1.2, mz, V3(r(-70, 70), r(-20, 90), r(-40, 40)), V3(0, 0, 0), 0.4, 200);
    else if (cls === 'Energy' && !continuous) for (let i = 0; i < 3; i++) this.fling(2, [1, 1, 1], (this.game.data.weapons[this.weaponDef] || {}).color || 0x9CE8FF, 1.3, mz, V3(r(-60, 60), r(-30, 70), r(-30, 30)), V3(0, 0, 0), 0.22, 120);   // sparks off the emitter
    // smoke rolls off anything with a big charge
    if (!continuous && (cls === 'Launcher' || cls === 'Shotgun' || cls === 'Sniper' || name === 'Saloon Six') && this.muzzle) {
      const p = this.toWorld(this.muzzle, 80), cam = G0.camera, fwd = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).negate();
      const n = cls === 'Launcher' ? 3 : 2;
      for (let i = 0; i < n; i++) G0.fx.puff(p.clone().addScaledVector(fwd, i * 14), [0.78, 0.76, 0.72], cls === 'Launcher' ? 34 : 20, 0.5 + i * 0.12, fwd.clone().multiplyScalar(60 + i * 50).add(G0.player.vel));
      if (cls === 'Launcher') { const ep = this.toWorld(this.eject || this.muzzle, 60); G0.fx.puff(ep.addScaledVector(fwd, -30), [0.6, 0.58, 0.55], 30, 0.45, fwd.clone().multiplyScalar(-160).add(G0.player.vel)); }   // backblast
    }
  }
  // every moving part and the off hand, followed together during a reload (see update)
  followParts(dt, In, supPos, magOff, handOff, exact = false) {
    const A = this.A, names = this.HN && this.HN.src === A ? this.HN : (this.HN = Object.assign(Object.keys(A), { src: A }));
    const n = names.length * 6 + 9; let H = this.HS; if (!H || H.x.length !== n) { H = this.HS = gst(n); H.vis = {}; H.on = 0; H.fresh = true; }
    const rl = In.reloading, T = [];
    for (const k of names) { const g = A[k], r = g.userData.rest; T.push(g.position.x - r.x, g.position.y - r.y, g.position.z - r.z, g.rotation.x, g.rotation.y, g.rotation.z); }
    const M = this.MagRoot; T.push(supPos.x, supPos.y, supPos.z, magOff.x, magOff.y, magOff.z, M ? M.rotation.x : 0, handOff.x, handOff.y);
    const h0 = names.length * 6;
    if (rl && magOff.lengthSq() > 0) H.mo = true;   // this reload moves the magazine by its offset (others place it themselves)
    if (H.fresh) { for (let i = 0; i < n; i++) { H.x[i] = T[i]; H.v[i] = 0; } H.fresh = false; }
    if (rl) {
      // something that has just come into the hand out of sight starts where the hand is, not where it was last seen
      const join = (key, vis, i, k) => { if (vis && H.vis[key] === false) for (let q = 0; q < k; q++) { H.x[i + q] = T[i + q] + (q < 3 ? H.x[h0 + q] - T[h0 + q] : 0); H.v[i + q] = q < 3 ? H.v[h0 + q] : 0; } H.vis[key] = vis; };
      names.forEach((k, j) => join(k, A[k].visible, j * 6, 6)); if (M && H.mo) join('_mag', M.visible, h0 + 3, 4);
      const W2 = 2 / HAND_LAG; if (exact) for (let i = 0; i < n; i++) { H.x[i] = T[i]; H.v[i] = 0; } else for (let i = 0; i < n; i++) { if (Math.abs(T[i] - H.x[i]) < 1e-6 && Math.abs(H.v[i]) < 1e-5) { H.x[i] = T[i]; H.v[i] = 0; } else glide(H, i, T[i], W2, 1, dt); }
      H.off = null;
    } else {
      // in the hand and firing: exact; only what a reload left over is worked off
      if (!H.off) { H.off = gst(n); for (let i = 0; i < n; i++) { H.off.x[i] = H.on ? H.x[i] - T[i] : 0; H.off.v[i] = H.on ? H.v[i] : 0; } H.live = H.on ? 0.5 : 0; }
      if (H.live > 0) { H.live -= dt; for (let i = 0; i < n; i++) H.x[i] = T[i] + glide(H.off, i, 0, 26, 1, dt); } else { for (let i = 0; i < n; i++) { H.x[i] = T[i]; H.v[i] = 0; } H.on = 0; H.mo = false; H.vis = {}; return; }
    }
    if (rl) H.on = 1;
    names.forEach((k, j) => { const g = A[k], r = g.userData.rest, i = j * 6; g.position.set(r.x + H.x[i], r.y + H.x[i + 1], r.z + H.x[i + 2]); g.rotation.set(H.x[i + 3], H.x[i + 4], H.x[i + 5]); });
    supPos.set(H.x[h0], H.x[h0 + 1], H.x[h0 + 2]); magOff.set(H.x[h0 + 3], H.x[h0 + 4], H.x[h0 + 5]); if (M && this.MagRoot.userData.follow !== false) M.rotation.x = H.x[h0 + 6]; handOff.x = H.x[h0 + 7]; handOff.y = H.x[h0 + 8];
  }
  land(impact) { this.landVel -= Math.min(1.5, Math.max(0, impact)) * 60; }
  aimSettle() { this.setV -= 26; }   // brought up to the eye: a small dip that springs back
  jolt(a) {
    this.recoilPosVel.add(new THREE.Vector3(0, -10, 20).multiplyScalar(a));
    this.recoilRotVel.add(new THREE.Vector3(-40, 0, 25).multiplyScalar(a));
  }
  // world position of a view-model point: project through the overlay camera, unproject into the world camera
  toWorld(obj, dist = 45) {
    const p = new THREE.Vector3();
    obj.getWorldPosition(p);
    p.project(this.camera);
    const cam = this.game.camera;
    const w = new THREE.Vector3(p.x, p.y, 0.5).unproject(cam);
    const o = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld);
    return o.clone().add(w.sub(o).normalize().multiplyScalar(dist));
  }
  muzzleWorld() {
    if (!this.muzzle) return this.game.player.eye();
    if (this.feel.twin && this.A.twin) { this.muzzle.position.copy(this.muzzleRest); if (this.twinLeft(this.shots + 1)) this.muzzle.position.add(this.A.twin.userData.rest); this.muzzle.updateMatrixWorld(true); }   // the pistol about to fire
    return this.toWorld(this.muzzle, 60);
  }

  // ---------------------------------------------------------------- per frame
  update(dt, In) {
    INF.uLegT.value += Math.max(0, Math.min(dt, 0.05));   // (NOTES 283)
    if (dt <= 0) return;
    dt = Math.min(dt, 0.05);
    this.time += dt;
    const f = this.feel, w = f.weight, A = this.A, audio = this.game.audio;
    const hs = Math.hypot(In.localVel.x, In.localVel.z);
    const PS = this.PS || (this.PS = gst(6)), ease = (i, key, target, w2) => { PS.x[i] = this[key] || 0; this[key] = glide(PS, i, target, w2, 1, dt); };   // the poses it moves between: each takes up speed and arrives, no jerk at the start
    ease(0, 'sprintA', (In.sprinting && !In.aiming && !In.reloading && In.grounded) ? 1 : 0, 15);
    ease(1, 'aimA', (In.aiming && !In.reloading && this.switchT <= 0) ? 1 : 0, 25 / Math.pow(w, 0.7));   // heavy guns come up to the eye slower
    ease(2, 'slideA', In.sliding ? 1 : 0, 17); ease(3, 'wallA', In.wallSide, 14); ease(4, 'airA', In.grounded ? 0 : 1, 11);
    this.scoped = this.cls === 'Sniper' && this.aimA > 0.92;
    // the Barn Door: low on the off side at the hip; aimed, it swings round in front of the gun, dipping under the barrels on
    // the way so they drop into its notch as it comes up. Gun space: hip (21, -10, 3) -> aimed (35, 0, 0), turned a quarter.
    if (this.DoorRoot) {
      const a = this.aimA, k = a * a * (3 - 2 * a), b = Math.sin(Math.PI * k), r = this.DoorRoot.userData.rest;
      const dx = -14 * (1 - k), dy = -10 * (1 - k) - 8 * b, dz = 3 * (1 - k) - 18 * b;   // at the hip it is turned a little out, so you see its face
      this.DoorRoot.position.set(r.x + dy, r.y + dz, r.z - dx); this.DoorRoot.rotation.set(0, 0.5 * (1 - k) - (Math.PI / 2) * k, 0);
    }

    // sway (UE: Y right, Z up) -> view x, y. A heavy gun lags further behind the hand and takes longer to settle.
    const sm = 1 - this.aimA * 0.94, still = 1 - this.aimA * 0.92;   // down the sights the gun is locked to the eye: it barely lags the hand, and nothing you do with your feet moves it off the target
    const lx = Math.max(-6, Math.min(6, In.look.x)), ly = Math.max(-6, Math.min(6, In.look.y));
    this.swayVel.add(new THREE.Vector3(-lx * 0.9 * sm, -ly * 0.7 * sm, 0).multiplyScalar(40));
    spring(this.swayPos, this.swayVel, 160 / w, 18 / Math.sqrt(w), dt);
    const lx8 = Math.max(-8, Math.min(8, In.look.x)), ly8 = Math.max(-8, Math.min(8, In.look.y));
    this.swayRotVel.add(new THREE.Vector3(ly8 * 1.4, -lx8 * 1.6, -lx8 * 2.4).multiplyScalar(22 * sm));
    spring(this.swayRot, this.swayRotVel, 140 / w, 16 / Math.sqrt(w), dt);
    this.swayPos.clampScalar(-5, 5);
    this.swayRot.clampScalar(-12, 12);

    const bobT = In.grounded && !In.sliding ? Math.min(1.6, hs / 640) : 0;
    this.bobAmp = interp(this.bobAmp, bobT, dt, 8);
    this.bobPhase += dt * (6 + hs * 0.0105);
    const bm = this.bobAmp * (1 - this.aimA * 0.96) * (1 + this.sprintA * 0.6) * (0.7 + 0.32 * w);
    const bob = new THREE.Vector3(Math.sin(this.bobPhase) * 1.6 * bm, -(0.5 + 0.5 * Math.cos(this.bobPhase * 2)) * 1.4 * bm + Math.sin(this.time * 1.6) * 0.25 * still, 0);
    const bobRot = new THREE.Vector3((0.5 + 0.5 * Math.cos(this.bobPhase * 2 - 0.5)) * 1.2 * bm, Math.sin(this.bobPhase - 0.35) * 0.8 * bm, Math.sin(this.bobPhase) * 1.6 * bm);

    spring(this.recoilPos, this.recoilPosVel, f.k, f.d, dt);
    spring(this.recoilRot, this.recoilRotVel, f.k * 0.92, f.d * 0.9, dt);
    { const a = (0 - this.landZ) * 120 - this.landVel * 13; this.landVel += a * dt; this.landZ += this.landVel * dt; }
    { const a = (0 - this.setZ) * 170 - this.setV * 15; this.setV += a * dt; this.setZ += this.setV * dt; }

    // positions in UE-local terms (x fwd, y right, z up) then mapped
    const hipK = 1 - this.aimA, hip = f.hip || [0, 0, 0, 0, 0, 0];
    // A gun with something big on top of it (a drum, a tank, a saw arm) is not sighted down: it is rolled onto its side and
    // held low and to the right, so the middle of the view is clear and the barrel still points where you look.
    const cant = f.cant || this.autoCant || null;
    const ads = cant ? { X: 25, Y: cant[1], Z: cant[2] } : this.adsPose || { X: ((typeof window !== "undefined" && window.__adsX) || this.feel.adsX) || 26, Y: 0, Z: -(this.sightTop ?? this.sightZ) - 0.45 };
    const hb = HIP_BIG[this.cls] || [0, 0, 0], hp = { X: HipPos.X + hb[0] + (this.armOff || 0), Y: HipPos.Y + hb[1], Z: HipPos.Z + hb[2] };
    const pos = { X: hp.X + (ads.X - hp.X) * this.aimA, Y: hp.Y + (ads.Y - hp.Y) * this.aimA, Z: hp.Z + (ads.Z - hp.Z) * this.aimA };
    const rot = { P: this.adsPose && !cant ? this.adsPose.P * this.aimA : 0, Y: cant ? (cant[3] || 0) * this.aimA : 0, R: cant ? cant[0] * this.aimA : 0 }; this.cantR = rot.R;
    // a pair of pistols is held as a pair: one each side of the middle, at the hip and when aimed
    if (this.feel.twin && this.A.twin) { const mid = -this.A.twin.userData.rest.x / 2; pos.Y = mid; pos.Z -= 1.4 * this.aimA; }
    const baseP = P3(pos), baseQ = quatVM(R(rot.P, rot.Y, rot.R));
    const ext = [0, 0, 0, 0, 0, 0];   // what the moves ask of the gun this frame: forward, right, up, pitch, yaw, roll
    const add = (x, y, z, k) => { ext[0] += x * k; ext[1] += y * k; ext[2] += z * k; };
    const rel = { P: 0, Y: 0, R: 0 }; let relOn = false;   // how far a reload has turned the gun: the off hand does not turn with it
    const addR = (p, y, r, k) => { ext[3] += p * k; ext[4] += y * k; ext[5] += r * k; if (relOn) { rel.P += p * k; rel.Y += y * k; rel.R += r * k; } };
    pos.X += hip[0] * hipK; pos.Y += hip[1] * hipK; pos.Z += hip[2] * hipK; rot.P += hip[3] * hipK; rot.Y += hip[4] * hipK; rot.R += hip[5] * hipK;
    const armP = P3(pos), armQ = quatVM(R(rot.P, rot.Y, rot.R));   // (NOTES 539) how the arms come to it when nothing is going on: the elbows stay about there
    add(-6, -2, -6, this.sprintA); addR(-16, -32, -24, this.sprintA);
    add(-2, -2, -3, this.slideA * still); addR(4, 0, -16, this.slideA * still);
    rot.R += -this.wallA * 10 * still;
    pos.Z += this.airA * 1.2 * still; rot.P += this.airA * 3 * still;
    pos.Z += Math.sin(this.time * 1.4) * 0.3 * (1 - this.aimA);

    // ---- moving parts: everything starts the frame at rest, then the action, the reload and the draw move it ----
    for (const k in A) { const g = A[k]; g.position.copy(g.userData.rest); g.rotation.set(0, 0, 0); g.scale.setScalar(1); g.visible = true; }
    const U = (fw, rt = 0, up = 0) => new THREE.Vector3(rt, up, -fw);
    const mv = (n, fw, rt = 0, up = 0) => { const g = A[n]; if (g) { g.position.x += rt; g.position.y += up; g.position.z -= fw; } };
    const rx = (n, deg) => { const g = A[n]; if (g) g.rotation.x += d2r(deg); };
    const rz = (n, deg) => { const g = A[n]; if (g) g.rotation.z += d2r(deg); };
    const supPos = this.supportRest.clone(), handOff = new THREE.Vector3(); let handRot = 0;
    const supTo = (t, k) => { if (k > 0) supPos.lerp(t, Math.min(1, k)); };
    const magOff = new THREE.Vector3();
    let carry = false;   // the off hand is carrying a magazine this frame (NOTES 177)
    const bump = (x, a, b, c, d) => sstep(a, b, x) * (1 - sstep(c, d, x));
    const OFF = In.reloading ? new THREE.Vector3(-7, -47, -36).sub(this.gun.position).applyQuaternion((this.gunQ0 || this.gun.quaternion).clone().invert()) : U(6, -12, -38);   // where the off hand goes when it leaves the view: below the screen, however the gun is turned (NOTES 419)
    const play = (n, v = 0.8, p = 1) => audio.play(n, v, p);

    const pumpCycle = (r) => { mv('pump', -7 * r); };
    const leverCycle = (r) => { rx('lever', 46 * r); handOff.add(U(1.6 * r, 0, -4.4 * r)); handRot += 16 * r; const q = In.reloading ? 1 : 1 - this.aimA * 0.93; addR(9, 0, 0, r * q); add(-1.5, 0, 0.6, r * q); };   // works the lever straight down and back: no cant or drift to the right (NOTES 143). The muzzle rides up as the lever goes down (NOTES 393): it dipped, and at the speed it is fired that was all you saw of the kick
    const boltCycle = (u) => {
      const reach = bump(u, 0, 0.16, 0.84, 1), lift = bump(u, 0.14, 0.28, 0.7, 0.84), pull = bump(u, 0.26, 0.42, 0.5, 0.7), mid = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI);
      rz('bolt', 58 * lift); mv('bolt', -7.5 * pull);
      handOff.add(U(1, 4.2, 6.2).multiplyScalar(reach)).add(U(-7.5 * pull, -1.6 * lift, 2.6 * lift));
      addR(5, -4, 15, mid); add(-2, 0, -1.2, mid);
      { const dn = bump(u, 0.02, 0.2, 0.72, 0.98); this.lockOff = dn; add(0, 1.4, -5.4, dn * this.aimA); addR(-4, 2, 5, dn * this.aimA); }   // (NOTES 537) down the sights the rifle comes away from the eye while the hand works the bolt, and back up to it: the hand went right across the glass
    };
    // the off hand racks the handle on the receiver's left side: the gun dips and turns its flank to the hand, so the
    // arm comes up from below and to the left, under the sights, instead of across the eye
    const chargeCycle = (u) => {
      const reach = bump(u, 0, 0.3, 0.72, 1), pull = bump(u, 0.28, 0.5, 0.56, 0.7);
      const cp = (A.charge ? A.charge.userData.rest : this.magRest).clone();
      mv('charge', -5.5 * pull);
      add(1.5, 0.5, -3.2, reach); addR(-3, 4, -12, reach);
      supTo(cp.add(U(-1 - 5.5 * pull, -2.6, -1.4)), reach);
    };

    // ---- the action cycling after a shot
    this.cyc += dt; this.lockOff = 0;
    const u = this.cyc / this.cycDur, act = f.action;
    const RT = In.reloading ? Math.min(1, Math.max(0, In.reloadFrac)) : -1;
    if (In.reloading && this.lastReload === 0) this.reloadFrom = In.ammo || 0;        // what was left when the reload began
    const wasEmpty = (this.reloadFrom || 0) <= 0;
    const manual = !In.reloading;                                                     // a reload takes over from the hand that works the action
    const blow = u < 0.26 ? Math.sin((u / 0.26) * Math.PI * 0.5) : u < 0.8 ? 0.5 + 0.5 * Math.cos(((u - 0.26) / 0.54) * Math.PI) : u < 1 ? 0.09 * Math.sin(((u - 0.8) / 0.2) * Math.PI) : 0;     // thrown back, run home, a small bounce off the front
    if (!this.cycShell && u >= f.shellAt && this.cyc < this.cycDur + 0.25 && (manual || f.shellAt === 0)) { this.cycShell = true; this.ejectShell(); }
    const rackSnd = (at, v = 0.75, p = 1) => { if (!this.cycSnd && u >= at && u < 1.5) { this.cycSnd = true; play('S_Rack', v, p); } };
    if (act === 'slide') {
      const cur = this.twinLeft(this.shots) ? 'slide2' : 'slide';
      if (In.empty && f.lock) { mv('slide', -3.4); mv('slide2', -3.4); } else mv(cur, -3.4 * blow);
      rx(this.twinLeft(this.shots) ? 'hammer2' : 'hammer', 30 * blow);
    } else if (act === 'recip') mv('charge', -3.2 * blow);
    else if (act === 'revolver') {
      // The hammer falls with the shot and is thumbed back for the next, turning the cylinder one chamber as it comes.
      // It stays down through a reload and is cocked again at the end, and it is cocked as the gun is drawn.
      let h = u < 0.2 ? 0 : 36 * Math.min(1, (u - 0.2) / 0.5);
      if (RT >= 0) h = 36 * sstep(0.86, 0.96, RT); else if (this.drawT < 0.5) h = Math.min(h, 36 * sstep(0.22, 0.4, this.drawT));
      rx('hammer', h);
      if (this.cylTurn && u >= 0.25) { this.cylTurn = false; this.cylTarget += Math.PI / 3; }
      if (this.drawT >= 0.3 && this.drawClick !== this.weaponDef) { this.drawClick = this.weaponDef; play('S_Rack', 0.35, 1.9); }
    }
    else if (act === 'hammers') rx('hammer', RT >= 0 ? 30 * sstep(0.78, 0.86, RT) : (In.empty || u < 0.5) ? 0 : 30 * Math.min(1, (u - 0.5) / 0.4));   // cocked when the gun is snapped shut
    else if (act === 'drum') { if (this.cylTurn && u >= 0.2) { this.cylTurn = false; this.cylTarget += Math.PI / 3; play('S_Rack', 0.3, 1.7); } }   // (NOTES 431) sprung: the next chamber comes round by itself
    else if (act === 'flint') rx('hammer', -36 * (RT >= 0 ? 1 - sstep(0.86, 0.94, RT) : In.empty ? 1 : 0));
    else if (act === 'pump') { if (u < 1 && manual) { pumpCycle(u > 0.18 ? Math.sin(((u - 0.18) / 0.82) * Math.PI) : 0); rackSnd(0.3); } }
    else if (act === 'lever') { rx('hammer', u < 0.3 ? 0 : 30 * Math.min(1, (u - 0.3) / 0.3)); if (u < 1 && manual) { leverCycle(Math.sin(u * Math.PI)); rackSnd(0.25, 0.5, 1.3); } }
    else if (act === 'bolt') { if (u < 1 && manual) { boltCycle(u); rackSnd(0.32, 0.8, 0.85); } }
    else if (act === 'load' && manual && A.mag) {
      // a launcher holds one round in the tube: after the shot the off hand fetches the next and seats it
      if (In.empty) A.mag.visible = false;
      else if (u < 1) {
        const front = this.magRest.clone().add(U(15, 0, 0));
        const mp = U(26, -16, -30).lerp(front, sstep(0.22, 0.6, u)).lerp(this.magRest, sstep(0.52, 0.84, u));
        A.mag.position.copy(mp); A.mag.visible = u > 0.22;
        supTo(mp.clone().add(this.supCarry && this.magGrab ? this.magGrab : U(3, -2.5, -3)), bump(u, 0.04, 0.22, 0.88, 1)); carry = true;
        if (!this.cycSnd && u >= 0.84) { this.cycSnd = true; play('S_ShellIn', 0.7, 0.8); this.jolt(0.5); }
      }
    }
    if (A.husk) A.husk.visible = false;
    // glowing emitters swell with every shot and breathe at rest; the rail gun's swells as it charges
    this.emitP = Math.max(0, (this.emitP || 0) - dt * 7);
    this.chargeA = interp(this.chargeA, In.charge || 0, dt, 30);
    let emitScale = 1 + 0.06 * Math.sin(this.time * 5.5) + 0.45 * this.emitP + 1.4 * this.chargeA;
    if (this.chargeA > 0.02) { { pos.Y += Math.sin(this.time * 61) * 0.16 * this.chargeA; pos.Z += Math.sin(this.time * 73 + 1) * 0.16 * this.chargeA; } add(-2.5, 0, 0, this.chargeA); }   // drawn back and humming
    if (f.winch && this.lineOut && this.lineV < 0) { const q = Math.sin(this.time * 52); pos.X += 0.3 * q; pos.Z += 0.16 * Math.sin(this.time * 71); rot.R += 0.5 * q; }   // the winch shudders as it winds
    if (f.action === 'reels' || f.reload === 'charge') {
      // three reels: each shot knocks them on a third of a turn, one after another
      this.reelA = this.reelA || [0, 0, 0];
      for (let i = 0; i < 3; i++) { const target = (this.reelSpin || 0) * 120; this.reelA[i] += (target - this.reelA[i]) * Math.min(1, dt * (16 - i * 4)); rx('reel' + i, this.reelA[i]); }
    }

    // ---- reload choreography
    this.ride = null;
    if (In.reloading) {
      relOn = true;
      const T = Math.min(1, Math.max(0, In.reloadFrac)), last = this.lastReload;
      const now = (m, fn) => { if (last < m && T >= m) fn(); };   // on the frame itself: something leaves the gun
      // The hand and the parts follow their marks a moment late (glide, below), so a sound waits for the part it belongs to.
      const Tc = T > 0.985 ? T : Math.max(0, T - (this.reloadRate || 0) * HAND_LAG), lastC = this.lastCue || 0; if (dt > 1e-3 && T > last) this.reloadRate = (T - last) / dt;
      const cue = (m, fn) => { if (lastC < m && Tc >= m) fn(); };
      const lockCyl = this.lockCyl || (this.lockCyl = () => { if (this.cylFree) { this.cylFree = false; this.cylTarget = Math.ceil(this.cylTarget / (Math.PI / 3)) * (Math.PI / 3); } });
      const sty = f.sty || {}, KP = (rows, t) => new THREE.Vector3(keyAt(rows, t, 1), keyAt(rows, t, 2), keyAt(rows, t, 3)), kp = (t, v) => [t, v.x, v.y, v.z];   // a hand's way through its marks, rounded
      const path = (K, t = T, sd = 1) => { add(keyAt(K, t, 1), keyAt(K, t, 2) * (sd < 0 ? 0.25 : 1), keyAt(K, t, 3), 1); addR(keyAt(K, t, 4), keyAt(K, t, 5) * sd, keyAt(K, t, 6) * sd, 1); };   // the gun's own part (NOTES 419): never held still
      const held = !!(this.supCarry && this.magGrab);
      // Thrown up and caught (NOTES 420, the user: the gun flipped through a hand that did not move). The hand dips, flicks the gun up and opens; the gun turns over once in the air; the hand comes up under it, closes and gives with the weight.
      const tossGun = (a, b) => {
        const D = (this.game.player && this.game.player.reloadDur) || 2; if (D * (b - a) < 0.24) { add(0, 0, 3, bump(T, a, (a + b) / 2, (a + b) / 2, b)); addR(14, 0, 0, bump(T, a, (a + b) / 2, (a + b) / 2, b)); return; }   // a very quick reload has no time for it
        const t = (T - a) / (b - a), e = 0.05 / D; this.toss = t > 0 && t < 1 ? t : 0;
        const d = bump(T, a - 3.4 * e, a - 1.5 * e, a - 1.3 * e, a), c = bump(T, b - 0.6 * e, b + 0.8 * e, b + e, b + 4 * e);
        add(0, 0, -4.4, d); addR(-10, 0, 0, d); add(-1, 0, -4, c); addR(9, 0, 0, c);
        now(a, () => play('S_Switch', 0.4, 1.7)); now(b, () => { play('S_MagIn', 0.35, 1.5); this.jolt(-0.5); });
      };
      const lick = () => { play('S_Flame', 0.5, 1.1); const p = this.toWorld(this.muzzle || this.gun, 60), fw = new THREE.Vector3(0, 0, -1).applyQuaternion(this.game.camera.quaternion); for (let i = 0; i < 5; i++) this.game.fx.add({ pos: p.clone(), vel: fw.clone().multiplyScalar(60 + i * 45).add(new THREE.Vector3(0, 40, 0)).add(this.game.player.vel), drag: 2, gravity: -160, life: 0.22 + i * 0.05, size0: 8, size1: 26 + i * 5, rot: Math.random() * 360, c0: [1, 0.85, 0.4, 0.9], c1: [1, 0.3, 0.06, 0], fadeOut: 0.6, tex: 'FX_Flame', glow: 0.9 }); };
      const finish = (a, b) => {
        const v = (T - a) / (b - a), on = v > 0 && v < 1;
        if (!wasEmpty && !['slap', 'rev'].includes(f.charge)) return;      // there is still a round in the chamber: nothing to rack
        if (['bolt', 'pump', 'lever'].includes(f.charge) && !this.cycShell) cue(a + (b - a) * 0.42, () => { this.cycShell = true; this.ejectShell(); });   // the last empty comes out now
        switch (f.charge) {
          case 'slide': { const s = 1 - sstep(a, a + (b - a) * 0.3, T); mv('slide', -3.4 * s); mv('slide2', -3.4 * s); cue(a + 0.01, () => { play('S_Rack', 0.6, 1.4); this.jolt(0.5); }); break; }
          case 'handle': if (on) { chargeCycle(v); add(-1.8, 0, -0.6, bump(v, 0.28, 0.5, 0.52, 0.66)); addR(4, 0, 0, bump(v, 0.28, 0.5, 0.52, 0.66)); add(1.6, 0, 0.8, bump(v, 0.56, 0.68, 0.7, 0.95)); } cue(a + (b - a) * 0.5, () => { play('S_Rack', 0.8); this.jolt(0.6); }); break;   // hauled back against the pull, and it runs home
          case 'bolt': if (on) boltCycle(v); cue(a + (b - a) * 0.35, () => { play('S_Rack', 0.8, 0.85); this.jolt(0.4); }); break;
          case 'pump': if (on) { pumpCycle(Math.sin(v * Math.PI)); add(-2, 0, 5.5, bump(v, 0, 0.42, 0.5, 1)); addR(20, 0, 0, bump(v, 0, 0.42, 0.5, 1)); } cue(a + (b - a) * 0.4, () => { play('S_Rack', 0.8); this.jolt(0.6); }); if (f.lick) cue(a + (b - a) * 0.72, lick); break;   // racked on the way up, home on the way down
          case 'slap': supTo(this.magRest.clone().add(U(0, -1, -12 + 7.4 * bump(v, 0.28, 0.46, 0.5, 0.75))), bump(v, 0, 0.28, 0.7, 1)); add(0, 0, 2.4, bump(v, 0.42, 0.52, 0.54, 0.9)); addR(-3, 0, -6, bump(v, 0.42, 0.52, 0.54, 0.9)); cue(a + (b - a) * 0.46, () => { play('S_MagIn', 0.6, 0.8); this.jolt(0.8); }); break;
          case 'rev': cue(a + (b - a) * 0.3, () => { this.spinSpeed = 2600; play('S_Saw', 0.5, 1.2); this.jolt(0.6); }); if (on) { add(0, 0, 2.2, bump(v, 0.2, 0.45, 0.6, 1)); addR(7, 0, 0, bump(v, 0.2, 0.45, 0.6, 1)); } break;
          default: break;
        }
      };
      const md = f.magDir ? U(f.magDir[0], f.magDir[1], f.magDir[2]) : U(-3, -9, -28);
      // A magazine or a cell (NOTES 419). The old one is thrown out by the turn of the gun itself (flick, whip) or swept out by
      // the lip of the fresh one (knock), so the off hand is already on its way with the next: there is no wait in the middle.
      // Some are tossed: the fresh one leaves the hand, turns over once and the gun takes it out of the air, the palm behind it.
      const swapMag = (md, M, inSnd = 'S_MagIn', cant = -16) => {
        const tac = !wasEmpty, kn = sty.mag === 'knock' || (tac && (sty.mag || 'flick') === 'flick' && !sty.toss), wh = sty.mag === 'whip', sd = sty.side || 1, toss = !!sty.toss && !kn;
        const s = tac && !sty.spin && !['slap', 'rev'].includes(f.charge) ? 1.14 : 1, B = 0.56, x = T < B * s ? T / s : B + (T - B * s) * (1 - B) / (1 - B * s), rt = (q) => q < B ? q * s : B * s + (q - B) * (1 - B * s) / (1 - B);   // with nothing to rack the swap takes its time
        path(wh ? MOVES.whip : kn ? MOVES.knock : MOVES.flick, x, sd);
        const grab = held ? this.magGrab : U(0, -0.5, -5.5), home = this.magRest, gate = home.clone().add(md.clone().multiplyScalar(0.34)), low = md.clone().normalize();
        const tRel = kn ? 0.385 : 0.115, up0 = kn ? 0.13 : 0.165, tIn = 0.535, hidOld = kn && x > 0.015 && x < tRel;
        if (kn) now(rt(0.015), () => { this.dropOld(); const c = this.oldMag = M.clone(true); c.visible = true; c.position.copy(home); c.rotation.set(0, 0, 0); this.gun.add(c); });   // the old one waits in the well while the hand fetches the new
        if (this.oldMag && x > 0.33) { this.oldMag.position.copy(home).addScaledVector(low, 5 * sstep(0.345, tRel, x)); this.oldMag.rotation.x = d2r(24) * sstep(0.345, tRel, x); }
        now(rt(tRel), () => {
          if (this.oldMag) { this.oldMag.updateMatrixWorld(true); this.throwOff(this.oldMag, new THREE.Vector3(-46 * sd, 6, -58), new THREE.Vector3(-9, 2, 3 * sd)); this.dropOld(); }
          else this.throwOff(M, wh ? new THREE.Vector3(-10, -46, 14) : new THREE.Vector3(-105 * sd, 34, -16), wh ? new THREE.Vector3(3, 1, 2) : new THREE.Vector3(3, 1.5, 11 * sd));
          play('S_MagOut', 0.8, kn ? 1 : 1.12);
        });
        // the hand
        const arc = U(3, -7, -2), tap = gate.clone().add(U(3, -3, 6)), P0 = home.clone().addScaledVector(md, 0.95).add(U(3, -5, 0));
        const hand = toss ? KP([kp(up0, OFF), kp(0.26, P0), kp(0.33, P0.clone().addScaledVector(low, 5)), kp(0.47, gate.clone().addScaledVector(low, 5)), kp(tIn, home.clone().addScaledVector(low, 1.2)), kp(0.56, home)], x)
          : kn ? KP([kp(up0, OFF), kp(0.24, OFF.clone().lerp(gate, 0.7).add(arc)), kp(0.33, gate.clone().add(U(-7, -3, -2))), kp(0.4, gate.clone().add(U(6, -1, 1))), kp(0.465, gate), kp(tIn, home)], x)
          : KP([kp(up0, OFF), kp(0.25, OFF.clone().lerp(gate, 0.8).add(arc)), kp(0.345, tap), kp(0.44, gate.clone().add(U(0, 0, 3))), kp(tIn, home)], x);
        if (!toss && !kn && !wh) { const b = bump(x, 0.32, 0.35, 0.355, 0.44); add(0.6, 1, 0.8, b); addR(2, 0, 7 * sd, b); cue(rt(0.345), () => { play('S_ShellIn', 0.5, 0.8); this.jolt(0.3); }); }   // rapped on the side of the gun to settle the rounds
        if (x < up0) supTo(OFF, sstep(0.015, up0 - 0.01, x));
        else { supTo(hand.clone().add(grab), 1 - sstep(0.565, sty.spin ? 0.66 : 0.68, x)); if (sty.spin) supTo(OFF, bump(x, 0.56, 0.66, 0.84, 0.95)); }
        if (held) carry = x > up0 - 0.03 && x < 0.6;
        // the magazine
        if (x < tRel && !kn) { M.visible = true; magOff.copy(low).multiplyScalar(7 * sstep(0.075, tRel, x) + 1e-4); }
        else if (x < up0 || hidOld && x < up0) { M.visible = false; this.magHid = true; magOff.copy(OFF).sub(home); }
        else {
          M.visible = true; this.magHid = false; let p = hand, tilt = d2r(cant) * sstep(up0, 0.36, x) * (1 - sstep(0.44, tIn, x));
          if (toss && x > 0.26) {
            const w = Math.min(1, (x - 0.26) / 0.21), at = gate.clone(), h = 13; tilt = 0;
            if (x < 0.47) { p = P0.clone().lerp(at, w).add(U(0, -4 * Math.sin(Math.PI * w), h * 4 * w * (1 - w))); }
            else p = at.lerp(home, sstep(0.455, tIn, x));
            const a = -Math.PI * 2 * (1 - sstep(0, 1, w)) * (x < 0.47 ? 1 : 0); tilt = a;
            const c = held ? this.magGrab : grab; if (a) p.add(c).sub(c.clone().applyAxisAngle(new THREE.Vector3(1, 0, 0), a));   // it turns about its middle
          }
          magOff.copy(p).sub(home); if (magOff.lengthSq() < 1e-8) magOff.set(0, 1e-4, 0); M.rotation.x = tilt;
        }
        if (toss) addR(0, 0, 16 * sd, bump(x, 0.26, 0.4, 0.5, 0.58));
        now(rt(up0 + 0.04), () => play('S_Switch', 0.35, 1.3));
        cue(rt(tIn), () => { play(inSnd, 0.95); this.jolt(1); });
        if (sty.spin) tossGun(rt(0.655), rt(0.88));
        return rt;
      };
      // (NOTES 540) The part that has run out comes off where it sits, and a full one goes on there. off: [the hand has it, it is let go]; out: the way it comes away;
      // way: the marks the next one comes in by, [when, how far from its place] (first when the hand comes back into view, last when it is home)
      const swapPart = (off, out, way, keep = 0.05) => {
        const M = this.MagRoot, home = this.magRest, gr = held ? this.magGrab : new THREE.Vector3(), t0 = way[0][0], t1 = way[way.length - 1][0], set = (v) => { magOff.copy(v); if (magOff.lengthSq() < 1e-8) magOff.set(0, 1e-4, 0); };
        if (T < off[1]) { M.visible = true; this.magHid = false; set(out.clone().multiplyScalar(sstep(off[0], off[1], T))); supTo(home.clone().add(magOff).add(gr), sstep(off[0] - 0.085, off[0] - 0.01, T)); }
        else {
          const p = KP([kp(t0, OFF), ...way.slice(1).map(([t, v]) => kp(t, v ? home.clone().add(v) : home))], T); M.visible = T > t0 + 0.005; this.magHid = !M.visible; set(p.clone().sub(home));
          supTo(home.clone().add(out).add(gr).lerp(OFF, sstep(off[1] + 0.005, t0 - 0.01, T)), 1 - sstep(t0 - 0.005, t0, T)); supTo(p.clone().add(gr), sstep(t0 - 0.005, t0, T) * (1 - sstep(t1 + 0.012, t1 + keep, T)));
        }
        carry = held && ((T > off[0] - 0.05 && T < off[1] + 0.025) || (T > t0 - 0.01 && T < t1 + 0.03));
      };
      const vents = f.vent !== undefined ? f.vent : this.cls === 'Energy' || this.cls === 'Wonder';   // a spent cell vents and the new one hums; a box of nails does not
      if (last === 0) this.lowR = !!this.offG && f.reload !== 'none';
      const RS = this.LD && this.poseRest && !this.noHands ? RELOADS[f.reload] : null;
      if (this.lowR) {   // another gun in the left hand (Dual Wield): this one dips to the belt and comes up full. Its magazine went out and in by itself in front of you
        path(LOWR); supPos.copy(this.supportRest); carry = false; now(0.03, () => play('S_Switch', 0.4, 1.2)); now(0.24, () => play('S_MagOut', 0.8)); now(0.5, () => play('S_MagIn', 0.9)); now(0.64, () => { play('S_Rack', 0.7, 1.2); this.jolt(0.6); });
      } else if (RS && RS.ok !== false) {   // (NOTES 565) by its keys: reloads.js
        if (!this.RL || last === 0) { this.endLoad(); this.RL = this.reloadCtx(f, wasEmpty); if (last > 0) this.RL.T = last; }
        const C = this.RL; if (!C.plan) { C.RS = RS; Object.assign(C, { A, sstep, play, jolt: (k) => this.jolt(k), lockCyl, vents, lick }); C.plan = RS.plan(C); }
        // its own time: a reload with a round still in the chamber leaves out the last pull, and the rest takes that time over
        const W = C.plan.warp, wp = (t, a, b) => { if (!W) return t; let i = 0; while (i < W.length - 2 && t > W[i + 1][a]) i++; return W[i][b] + (t - W[i][a]) * (W[i + 1][b] - W[i][b]) / (W[i + 1][a] - W[i][a]); }, x = wp(T, 0, 1), was = C.T === undefined ? -1 : C.T; C.T = x; C.dt = dt;
        C.now = (m, fn) => { if (was < m && x >= m) fn(); }; C.at0 = (fn) => { if (was < 0) fn(); }; C.toss = (a, b) => tossGun(wp(a, 1, 0), wp(b, 1, 0)); if (this.MagRoot) this.magHid = true; C.push = (d, r, k) => { add(d[0], d[1], d[2], k); addR(r[0], r[1], r[2], k); }; C.rx = rx; C.rz = rz; C.lever = leverCycle; C.finish = (a, b) => finish(wp(a, 1, 0), wp(b, 1, 0));
        path(typeof RS.gun === 'function' ? RS.gun(C) : RS.gun, x); RS.tick(C); if (C.emit) emitScale = C.emit(emitScale); supPos.copy(T < C.plan.back && !C.plan.right ? OFF : this.supportRest); carry = false;
      } else switch (f.reload) {
        case 'twin': {   // no free hand: both guns are thrown outward and their magazines fly, they drop to the belt for the next pair, and come up turning on the fingers
          path(MOVES.pair);
          const out = -38 * bump(T, 0.05, 0.13, 0.17, 0.3) + 12 * bump(T, 0, 0.05, 0.05, 0.11), t2 = A.twin;
          addR(0, 0, out, 1);
          if (t2) { const r = t2.userData.rest, a = d2r(out); t2.position.set(r.x * Math.cos(a) - r.y * Math.sin(a), r.x * Math.sin(a) + r.y * Math.cos(a), r.z); t2.rotation.z += 2 * a; }   // the left one is the right one's mirror
          for (const [n, sd] of [['mag', 1], ['mag2', -1]]) if (A[n]) { A[n].position.y -= 5 * sstep(0.08, 0.13, T) * (T < 0.3 ? 1 : 0); now(0.13, () => { this.throwOff(A[n], new THREE.Vector3(66 * sd, 26, -30), new THREE.Vector3(2, 1, -8 * sd)); }); A[n].visible = !(T >= 0.13 && T < 0.33); }
          if (wasEmpty) { mv('slide', -3.4 * (1 - sstep(0.79, 0.82, T))); mv('slide2', -3.4 * (1 - sstep(0.84, 0.87, T))); }
          tossGun(0.49, 0.74);
          now(0.13, () => play('S_MagOut', 0.85, 1.1)); cue(0.34, () => { play('S_MagIn', 0.8); this.jolt(0.5); }); cue(0.38, () => play('S_MagIn', 0.7, 1.1));
          if (wasEmpty) { cue(0.8, () => { play('S_Rack', 0.6, 1.4); this.jolt(0.4); }); cue(0.85, () => { play('S_Rack', 0.6, 1.5); this.jolt(-0.4); }); }
          supPos.copy(this.supportRest);
          break;
        }
        case 'revolver': {
          // Rolled over so the cylinder falls open, thrown nose up to spill the brass, nosed down onto a full loader, the
          // cylinder set spinning with the palm, snapped shut with the wrist, and once round the finger (NOTES 419).
          path(MOVES.revolver);
          const open = sstep(0.075, 0.135, T) * (1 - sstep(0.635, 0.68, T)), swing = U(0, -5.2, -1.6);
          if (A.cyl) A.cyl.position.add(swing.clone().multiplyScalar(open));
          if (A.rims) A.rims.visible = T < 0.2 || T >= 0.51;                               // out with the empties, in with the loader's six
          now(0.2, () => { play('S_ShellDrop', 0.9); this.jolt(-0.6); const at = A.cyl ? A.cyl.position.clone() : new THREE.Vector3(); for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3; this.fling(1, [0.9, 2.4, 0.9], 0xD9A03A, 0.3, at.clone().add(U(-3, Math.cos(w) * 2, Math.sin(w) * 2)), new THREE.Vector3(Math.cos(w) * 10 - 6, Math.random() * 12 - 4, 26 + Math.random() * 26), new THREE.Vector3(Math.random() * 12, Math.random() * 12, Math.random() * 12), 0.8, 300); } });
          const cylAt = (A.cyl ? A.cyl.userData.rest : this.magRest).clone().add(swing), back = cylAt.clone().add(U(-8, 0, 0)), gr = held ? this.magGrab : U(-4, -1.5, -2);
          // the loader is thrown up, turns over, and the open cylinder is put under it: no arm across the gun (NOTES 419)
          const P0 = cylAt.clone().add(U(2, -15, -17)), w = Math.min(1, Math.max(0, (T - 0.28) / 0.155)), a = -Math.PI * 2 * (1 - sstep(0, 1, w));
          const hp = KP([kp(0.16, OFF), kp(0.28, P0), kp(0.33, P0.clone().add(U(0, 0, 3))), kp(0.44, OFF)], T), mp = T < 0.28 ? hp.clone() : T < 0.435 ? P0.clone().lerp(back, w).add(U(0, -3 * Math.sin(Math.PI * w), 52 * w * (1 - w))) : back.clone().lerp(cylAt, sstep(0.425, 0.485, T));
          if (A.loaderRounds) A.loaderRounds.visible = T < 0.51;                            // the rounds stay in the cylinder (before the loader is thrown off, NOTES 540: it flew away with them still in it)
          if (A.mag) { A.mag.position.copy(mp); if (T < 0.435) A.mag.rotation.x = T < 0.28 ? -Math.PI * 2 : a; A.mag.visible = T > 0.17 && T < 0.545; now(0.545, () => { this.throwOff(A.mag, new THREE.Vector3(-52, 30, 14), new THREE.Vector3(5, 3, 7)); }); }   // the empty loader is shaken off
          supTo(OFF, bump(T, 0.02, 0.15, 0.17, 0.19)); supTo(hp.clone().add(gr), bump(T, 0.17, 0.18, 0.43, 0.45)); supTo(OFF, bump(T, 0.42, 0.44, 0.86, 0.97)); carry = T > 0.17 && T < 0.44;   // the loader is held round its body (NOTES 191)
          now(0.29, () => play('S_Switch', 0.35, 1.4));
          if (T > 0.55 && T < 0.88) this.cylFree = true, this.cylTarget += dt * 26 * (1 - sstep(0.66, 0.88, T) * 0.75);   // ticking round
          cue(0.485, () => { play('S_ShellIn', 0.9); this.jolt(0.6); }); cue(0.57, () => play('S_Chain', 0.4, 1.7));
          cue(0.665, () => { play('S_Rack', 0.8, 1.35); this.jolt(0.9); });
          tossGun(0.705, 0.89);
          if (T >= 0.88) lockCyl(); cue(0.92, () => play('S_Rack', 0.35, 1.9));
          break;
        }
        case 'break': {
          path(f.big ? MOVES.heave : MOVES.break);
          const open = sstep(0.075, 0.14, T) * (1 - sstep(f.big ? 0.62 : 0.595, f.big ? 0.685 : 0.645, T)), droop = 5 * bump(T, 0.14, 0.17, 0.17, 0.24);
          rx('barrels', -44 * open - droop);
          const B = A.barrels, q = B ? B.quaternion.clone().setFromEuler(B.rotation) : new THREE.Quaternion(), piv = B ? B.userData.rest : new THREE.Vector3();
          const home = this.magRest.clone().sub(piv).applyQuaternion(q).add(piv), axis = new THREE.Vector3(0, 0, -1).applyQuaternion(q);
          const mp = KP([kp(0.2, OFF), kp(0.32, OFF.clone().lerp(home.clone().addScaledVector(axis, -11), 0.7).add(U(0, -4, 2))), kp(0.42, home.clone().addScaledVector(axis, -9)), kp(0.505, home)], T);
          if (A.mag) { A.mag.position.copy(T < 0.2 ? home : mp); A.mag.quaternion.copy(q); A.mag.visible = T < 0.165 || T > 0.21; }
          now(0.165, () => { play('S_HullDrop', 0.9); this.jolt(-0.6); for (const s of [-1, 1]) this.fling(1, f.big ? [4, 7.4, 4] : [3.2, 5.2, 3.2], f.big ? 0xA67A30 : 0xB0262C, 0.2, home.clone().add(new THREE.Vector3(s * 2, 0, 0)), new THREE.Vector3(s * 16 - 8, 78 + Math.random() * 30, 62 + Math.random() * 30), new THREE.Vector3(6 + Math.random() * 8, 0, Math.random() * 8), 0.8, 300); const p = this.toWorld(this.eject, 60); this.game.fx.puff(p, [0.75, 0.73, 0.7], 18, 0.5, this.game.player.vel); });
          const g0 = held ? this.magGrab.clone().applyQuaternion(q) : U(-4, -1.5, -2);
          supTo(OFF, bump(T, 0.1, 0.19, 0.2, 0.24)); supTo(mp.clone().add(g0), bump(T, 0.19, 0.24, 0.53, 0.6)); if (!f.big) supTo(OFF.clone().add(U(4, 0, 12)), bump(T, 0.54, 0.6, 0.66, 0.78)); carry = T > 0.19 && T < (f.big ? 0.57 : 0.62);   // shut one-handed; the off hand meets the barrels as they come down
          const sr = this.supportRest.clone().sub(piv).applyQuaternion(q).add(piv); this.ride = { p: sr, q }; if (T < 0.12) supPos.lerp(sr, 1 - sstep(0.08, 0.12, T)); if (f.big) supTo(sr, sstep(0.56, 0.62, T));   /* both hands to it */
          cue(0.505, () => { play('S_ShellIn', 0.8); this.jolt(0.5); }); cue(0.53, () => play('S_ShellIn', 0.7, 1.15));
          cue(f.big ? 0.675 : 0.635, () => { play('S_Rack', 0.9, f.big ? 0.7 : 0.9); this.jolt(f.big ? 1.6 : 1.2); });
          break;
        }
        case 'shell': {
          path(f.gate ? MOVES.shell : MOVES.belly);
          const lever = f.charge === 'lever', end = lever || wasEmpty ? 0.75 : 0.86;
          const n = f.shells || 3, w0 = 0.1, len = (end - w0) / n, gate = f.gate ? P3(V(f.gate[0], f.gate[1], f.gate[2])) : null, port = gate || (f.port ? P3(V(f.port[0], f.port[1], f.port[2] + 0.6)) : this.magRest.clone().add(U(0, 0, -3.6))), from = gate ? U(-6, -4.5, -2.5) : U(-3.4, 0, -8.5), hold = gate ? U(-2.5, -2.2, -2.6) : U(-3, -1.5, -3.5);   // fed up through the gate in its belly, or (a lever rifle) pressed in through the gate in its side (NOTES 177)
          let vis = false; const mp = OFF.clone(), rows = [kp(w0 - 0.03, OFF)], dip = port.clone().lerp(OFF, 0.72);
          for (let i = 0; i < n; i++) {
            const a = w0 + i * len, v = (T - a) / len; if (i) rows.push(kp(a + 0.1 * len, dip));   /* just under the edge of the view, for the next */
            rows.push(kp(a + 0.46 * len, port.clone().add(from)), kp(a + 0.7 * len, port)); if (v > 0.12 && v < 0.74) vis = true;
            const b = bump(T, a + 0.5 * len, a + 0.72 * len, a + 0.74 * len, a + 1.08 * len), c = bump(T, a - 0.1 * len, a + 0.25 * len, a + 0.3 * len, a + 0.6 * len);
            add(0.8, 0, 2, b); addR(-4, 1.5, -7, b); add(0, 0, -1.2, c); addR(2, -1, 6, c);   // the gun rolls to each shell and is nudged by the thumb: a beat, not three stops
            cue(a + 0.7 * len, () => { play('S_ShellIn', 0.75, 0.95 + i * 0.06); this.jolt(0.35); });
          }
          mp.copy(KP(rows, T)); let tilt = 0; for (let i = 0; i < n; i++) { const v = (T - w0 - i * len) / len; if (v > 0 && v < 0.75) tilt = 1 - sstep(0.44, 0.62, v); }
          if (A.mag) { A.mag.position.copy(mp); A.mag.visible = vis; A.mag.rotation.set(d2r(gate ? 24 : 12) * tilt, d2r(gate ? 26 : 30) * tilt, 0); }   // turned to show its side on the way, laid level as it goes in (NOTES 540)
          supTo(mp.clone().add(held ? this.magGrab : hold), bump(T, 0.03, 0.11, end - 0.04, end + 0.05)); carry = T > 0.05 && T < end + 0.02;   // each shell lies in the cupped fingers, the thumb behind it (NOTES 191)
          if (lever) {   // worked one-handed: the gun is swung up, its own weight throws the lever open, and it is snapped shut on the way down. Hand and gun go together (NOTES 420)
            const o = bump(T, 0.775, 0.82, 0.84, 0.9), up = bump(T, 0.75, 0.83, 0.845, 0.925); leverCycle(o); add(-3, -1, 7, up); addR(30, 0, 10, up); add(1, 0, -3, bump(T, 0.89, 0.93, 0.935, 0.99)); addR(-7, 0, 0, bump(T, 0.89, 0.93, 0.935, 0.99)); supTo(OFF, bump(T, 0.74, 0.79, 0.88, 0.97));
            cue(0.81, () => { play('S_Rack', 0.6, 1.2); if (wasEmpty && !this.cycShell) { this.cycShell = true; this.ejectShell(); } }); cue(0.895, () => { play('S_Rack', 0.7, 1.4); this.jolt(0.9); });
          } else finish(0.78, 0.96);
          break;
        }
        case 'box': {
          path(MOVES.box);
          const lid = sstep(0.085, 0.13, T) * (1 - sstep(0.655, 0.695, T)); rx('cover', -58 * lid - 9 * bump(T, 0.125, 0.145, 0.145, 0.19) - 5 * bump(T, 0.235, 0.255, 0.255, 0.31));
          const latch = (A.cover ? A.cover.userData.rest : this.magRest).clone().add(U(-8, -4.6, -0.5));   // the near edge of the cover, well forward of the eye
          const M = this.MagRoot, home = this.magRest, grab = held ? this.magGrab : U(0, -3, -5), out = U(-1, -20, -14);
          supTo(latch.clone().add(U(0, 0, 4 * lid)), bump(T, 0.03, 0.08, 0.12, 0.17));
          if (T < 0.24) { const k = sstep(0.18, 0.24, T); magOff.copy(out).multiplyScalar(0.7 * k + 1e-4); M.visible = true; supTo(home.clone().add(magOff).add(grab), sstep(0.12, 0.175, T)); carry = T > 0.15 && held; }
          else {
            const p = KP([kp(0.28, OFF), kp(0.35, home.clone().add(U(0, -17, -13))), kp(0.45, home.clone().add(U(-1, -10, -8))), kp(0.55, home)], T);
            M.visible = T > 0.28; this.magHid = !M.visible; magOff.copy(p).sub(home); if (magOff.lengthSq() < 1e-8) magOff.set(0, 1e-4, 0); M.rotation.x = d2r(-20) * sstep(0.28, 0.35, T) * (1 - sstep(0.45, 0.54, T));
            supTo(home.clone().addScaledVector(out, 0.7).add(grab).lerp(OFF, sstep(0.24, 0.28, T)), 1 - sstep(0.28, 0.29, T)); supTo(p.clone().add(grab), sstep(0.28, 0.29, T) * (1 - sstep(0.56, 0.62, T))); carry = held && T > 0.28 && T < 0.59;
          }
          now(0.24, () => { this.throwOff(M, new THREE.Vector3(-88, 26, -18), new THREE.Vector3(2.5, 1, 6)); play('S_MagOut', 0.8, 0.85); });
          { const h = latch.clone().add(U(2, 1, 13 * (1 - sstep(0.655, 0.695, T)))); supTo(h, bump(T, 0.57, 0.645, 0.7, 0.76)); }   // the fist comes down on the cover
          cue(0.09, () => play('S_Rack', 0.5, 1.5)); cue(0.55, () => { play('S_MagIn', 0.9, 0.85); this.jolt(1); }); cue(0.69, () => { play('S_Rack', 0.9, 0.75); this.jolt(1.3); });
          finish(0.74, 0.93);
          break;
        }
        case 'drumtop': {
          path(MOVES.drum);
          const M = this.MagRoot, home = this.magRest, grab = held ? this.magGrab : U(-1, -4.5, -2);
          if (T < 0.185) { const k = sstep(0.13, 0.185, T); magOff.copy(U(-1, -8, 7)).multiplyScalar(k + 1e-4); M.visible = true; if (A.wheel) A.wheel.rotation.x = -0.9 * sstep(0.08, 0.16, T); supTo(home.clone().add(magOff).add(grab), sstep(0.02, 0.08, T)); }   // a turn on its axle frees it
          else {
            const p = KP([kp(0.25, OFF), kp(0.35, U(4, -20, -14).add(home)), kp(0.45, home.clone().add(U(1, -7, 5))), kp(0.525, home)], T);
            M.visible = T > 0.25; this.magHid = !M.visible; magOff.copy(p).sub(home); if (magOff.lengthSq() < 1e-8) magOff.set(0, 1e-4, 0);
            if (A.wheel) { const k = sstep(0.53, 0.76, T); A.wheel.rotation.x = -Math.PI * 4 * k * (2 - k); }   // set going round with the palm (NOTES 540: on its own axle; it went round like a coin on its edge)
            supTo(home.clone().add(U(-1, -8, 7)).add(grab).lerp(OFF, sstep(0.185, 0.24, T)), 1 - sstep(0.24, 0.26, T));
            const brush = U(-6 * sstep(0.53, 0.6, T), -7 * sstep(0.53, 0.6, T), -3 * sstep(0.55, 0.62, T)); supTo(p.clone().add(grab).add(brush), sstep(0.24, 0.26, T) * (1 - sstep(0.6, 0.7, T)));
          }
          carry = held && T > 0.05 && T < 0.62 && !(T > 0.19 && T < 0.25);
          now(0.185, () => { this.throwOff(M, new THREE.Vector3(-96, 66, -20), new THREE.Vector3(1.5, 9, 3)); play('S_MagOut', 0.8, 0.9); });
          cue(0.525, () => { play('S_MagIn', 0.9, 0.85); this.jolt(1); }); cue(0.56, () => play('S_Chain', 0.45, 1.4));
          if (T > 0.76 && T < 0.95) { this.crankA = (this.crankA || 0) + dt * 620; this.spinSpeed = Math.max(this.spinSpeed, 500); }   // a turn of the crank to seat the first round
          cue(0.78, () => play('S_Rack', 0.7, 0.9)); cue(0.88, () => play('S_Rack', 0.4, 1.6));
          break;
        }
        case 'muzzle': {   // (NOTES 177) the gun is drawn back and its muzzle swung up and across to the middle of the view. The round is tossed up, turns over once, and the off hand takes it out of the air, runs it down the tube and drives it home with the palm (NOTES 419)
          path(MOVES.muzzle);
          const front = this.magRest.clone().add(U(17, 0, 0)), gr = held ? this.magGrab : U(3, -2.5, -3), P0 = front.clone().add(U(4, -13, -17));
          if (wasEmpty) {
            const w = Math.min(1, Math.max(0, (T - 0.18) / 0.16)), fly = T > 0.18 && T < 0.34, c = gr, a = -Math.PI * 2 * (1 - sstep(0, 1, w));
            const hold = front.clone().add(U(1, -1.5, 1)), way = KP([kp(0.1, U(30, -20, -36)), kp(0.18, P0), kp(0.25, P0.clone().add(U(0, 1, -3))), kp(0.34, hold), kp(0.42, front), kp(0.545, this.magRest)], T);
            const mp = fly ? P0.clone().lerp(hold, w).add(U(0, 2 * Math.sin(Math.PI * w), 26 * w * (1 - w))) : way.clone();
            if (T > 0.18 && T < 0.34) mp.add(c).sub(c.clone().applyAxisAngle(new THREE.Vector3(1, 0, 0), a));
            if (A.mag) { A.mag.position.copy(mp); A.mag.visible = T > 0.1; if (fly) A.mag.rotation.x = a; }
            const palm = front.clone().add(U(3, -1, 0)), seat = this.magRest.clone().add(U(11, -1, 0));
            supTo(OFF, bump(T, 0.02, 0.09, 0.1, 0.13)); supTo(way.clone().add(gr), bump(T, 0.1, 0.13, 0.5, 0.56)); supTo(palm.lerp(seat, sstep(0.55, 0.6, T)).add(gr), bump(T, 0.5, 0.55, 0.62, 0.74)); carry = held && T > 0.08 && T < 0.68;
            now(0.18, () => play('S_Switch', 0.35, 1.5)); cue(0.34, () => play('S_Switch', 0.5, 0.9));
            if (f.beats) for (let i = 0; i < f.beats; i++) cue(0.44 + i * 0.04, () => { play('S_ShellIn', 0.8, 0.9 + i * 0.08); this.jolt(0.4); });
            cue(0.6, () => { play('S_MagIn', 0.9, 0.8); this.jolt(1.1); });
          } else {   // the round in the tube stays where it is: a palm on its nose to be sure
            const out = bump(T, 0.28, 0.42, 0.45, 0.515); carry = held && T > 0.14 && T < 0.7;   /* drawn half out, turned, and slammed home */
            if (A.mag) { A.mag.position.add(U(11 * out, 0, 0)); A.mag.rotation.z = Math.PI * sstep(0.28, 0.43, T); }
            supTo(this.magRest.clone().add(U(8 + 11 * out, -1, 0)).add(gr), bump(T, 0.1, 0.28, 0.56, 0.74));
            cue(0.29, () => play('S_MagOut', 0.4, 0.8)); cue(0.51, () => { play('S_MagIn', 0.7, 0.8); this.jolt(1); });
          }
          cue(0.86, () => { play('S_Rack', 0.5, 0.7); this.jolt(0.4); });
          break;
        }
        case 'taped': {   // (NOTES 431) two magazines bound back to back. The pair is drawn down, rolled over between the fingers and the full one goes up the well: nothing is thrown away
          path(MOVES.taped);
          const M = this.MagRoot, home = this.magRest, grab = held ? this.magGrab : U(0, -2, -6), low = U(4, -9, -8.5), mid = new THREE.Vector3(0, -6.2, 0);
          const p = KP([kp(0.14, home), kp(0.235, home.clone().add(low)), kp(0.31, home.clone().add(low).add(U(2, -2, 3))), kp(0.385, home.clone().add(low).add(U(1, 0, 1))), kp(0.45, home.clone().add(U(0, 0, -5))), kp(0.505, home)], T);
          const ang = Math.PI * sstep(0.225, 0.375, T), done = T >= 0.9, c = p.clone().add(grab);
          if (!done && T > 0.14) p.add(mid).sub(mid.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), ang));   // about its own middle
          magOff.copy(p).sub(home); if (done || T < 0.14) magOff.set(0, 1e-4, 0); if (A.mag) A.mag.rotation.z = done ? 0 : ang; M.rotation.z = done ? 0 : ang;
          now(0.9, () => { const i = this.HN ? this.HN.indexOf('mag') : -1; if (i >= 0 && this.HS) { this.HS.x[i * 6 + 5] = 0; this.HS.v[i * 6 + 5] = 0; } });   // the pair looks the same either way up: it is quietly turned back for next time
          supTo(c, bump(T, 0.03, 0.12, 0.53, 0.63)); carry = held && T > 0.07 && T < 0.58;
          now(0.15, () => play('S_MagOut', 0.8, 1.05)); cue(0.3, () => play('S_Switch', 0.4, 1.5)); cue(0.505, () => { play('S_MagIn', 0.95, 1.05); this.jolt(1); });
          finish(0.6, 0.86);
          break;
        }
        case 'clip': {   // the empty clip jumps out of the top with a ring; eight fresh rounds are pressed down with the thumb and the bolt runs home as it leaves
          path(MOVES.clip);
          const M = A.mag, home = this.magRest, gr = held ? this.magGrab : U(-1, -2, 1), over = home.clone().add(U(-1, -2.4, 10));
          mv('slide', -5.6 * (T < 0.5 ? sstep(wasEmpty ? 0 : 0.05, wasEmpty ? 0.01 : 0.09, T) : 1 - sstep(0.565, 0.59, T)));
          const p = KP([kp(0.16, OFF), kp(0.27, home.clone().add(U(3, -15, -1))), kp(0.37, over), kp(0.44, home.clone().add(U(0, 0, 4.4))), kp(0.475, home.clone().add(U(0, 0, 3.4))), kp(0.535, home)], T);
          if (M) { M.visible = T < 0.095 ? !wasEmpty : T > 0.2; M.position.copy(T < 0.12 ? home : p); M.rotation.x = d2r(-26) * sstep(0.2, 0.3, T) * (1 - sstep(0.38, 0.44, T)); }
          now(wasEmpty ? 0.03 : 0.095, () => { if (!wasEmpty) this.throwOff(M, new THREE.Vector3(-26, 118, 12), new THREE.Vector3(-9, 2, 4)); else if (A.husk) { A.husk.visible = true; this.throwOff(A.husk, new THREE.Vector3(26, 112, 6), new THREE.Vector3(-12, 3, 6)); A.husk.visible = false; } play('S_Coin', 0.5, 2.1); play('S_ShellDrop', 0.5, 1.7); this.jolt(-0.5); });   // the ring everyone knows
          const thumb = home.clone().add(U(0, 0, 1.6)).add(gr);
          supTo(OFF, bump(T, 0.02, 0.12, 0.16, 0.18)); supTo(p.clone().add(gr), bump(T, 0.16, 0.18, 0.54, 0.56)); if (T > 0.53) { supTo(thumb.lerp(home.clone().add(U(7, -13, 4)), sstep(0.548, 0.6, T)), 1 - sstep(0.61, 0.76, T)); }   // snatched away before the bolt bites it
          carry = held && T > 0.16 && T < 0.6;
          now(0.24, () => play('S_Switch', 0.35, 1.4)); cue(0.44, () => play('S_ShellIn', 0.5, 1.3)); cue(0.535, () => { play('S_MagIn', 0.9, 1.15); this.jolt(0.9); }); cue(0.585, () => { play('S_Rack', 0.95, 1.05); this.jolt(-1); });
          break;
        }
        case 'sixer': {   // a drum of six grenades: swung out, emptied over the shoulder, fed all at once from a ring, set turning with the palm and flicked shut
          path(MOVES.sixer);
          const open = sstep(0.075, 0.14, T) * (1 - sstep(0.7, 0.745, T)), swing = U(1.5, -13, -3.4);
          if (A.cyl) A.cyl.position.add(swing.clone().multiplyScalar(open)); if (A.rims) A.rims.visible = T < 0.195 || T >= 0.5;
          const cylAt = (A.cyl ? A.cyl.userData.rest : this.magRest).clone().add(swing), gr = held ? this.magGrab : U(-6, -2, -2);
          now(0.195, () => { play('S_HullDrop', 1, 0.8); this.jolt(-0.9); const at = A.cyl ? A.cyl.position.clone() : new THREE.Vector3(); for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3 + Math.PI / 2; this.fling(1, [4.2, 5, 4.2], 0xC9963E, 0.15, at.clone().add(U(-9, Math.cos(w) * 5.4, Math.sin(w) * 5.4)), new THREE.Vector3(Math.cos(w) * 16 - 14, 20 + Math.random() * 22, 58 + Math.random() * 34), new THREE.Vector3(4 + Math.random() * 8, Math.random() * 6, Math.random() * 8), 0.9, 300); } });
          const mp = KP([kp(0.22, OFF), kp(0.33, cylAt.clone().add(U(-20, -7, -13))), kp(0.41, cylAt.clone().add(U(-15, 0, 0))), kp(0.49, cylAt)], T);
          if (A.loaderRounds) A.loaderRounds.visible = T < 0.5;
          if (A.mag) { A.mag.position.copy(mp); A.mag.visible = T > 0.22 && T < 0.56; A.mag.rotation.z = (1 - sstep(0.3, 0.47, T)) * -1.6; now(0.56, () => this.throwOff(A.mag, new THREE.Vector3(-70, 24, 30), new THREE.Vector3(4, 3, 7))); }
          const rim = cylAt.clone().add(U(6, -6.4, 3)), spin = sstep(0.585, 0.65, T);
          supTo(OFF, bump(T, 0.02, 0.14, 0.22, 0.24)); supTo(mp.clone().add(gr), bump(T, 0.22, 0.24, 0.51, 0.56)); supTo(rim.add(U(0, -1 * spin, -10 * spin)), bump(T, 0.54, 0.59, 0.65, 0.72)); carry = held && T > 0.22 && T < 0.55;
          if (T > 0.59 && T < 0.82) { this.cylFree = true; this.cylTarget += dt * 20 * (1 - sstep(0.62, 0.82, T) * 0.8); }
          cue(0.485, () => { play('S_MagIn', 0.95, 0.75); this.jolt(1); }); for (let i = 0; i < 4; i++) cue(0.6 + i * 0.026, () => play('S_Rack', 0.32, 1.7 + i * 0.12));
          cue(0.74, () => { play('S_Rack', 0.95, 0.8); this.jolt(1.4); }); if (T >= 0.82) lockCyl();
          break;
        }
        case 'topbox': {   // the box is rocked forward off its lug and thrown back over the shoulder, the next hooked in at the front and slapped flat, the big handle hauled
          path(MOVES.topbox);
          const M = this.MagRoot, home = this.magRest, gr = held ? this.magGrab : U(-1, -3, 5), hold = (at, a) => at.clone().add(gr.clone().applyAxisAngle(new THREE.Vector3(1, 0, 0), a));
          if (T < 0.2) {
            const k = sstep(0.115, 0.19, T), a = -d2r(34) * k; M.visible = true; magOff.copy(U(2.4, -1, 4.6)).multiplyScalar(k); if (magOff.lengthSq() < 1e-8) magOff.set(0, 1e-4, 0); M.rotation.x = a; supTo(hold(home.clone().add(magOff), a), sstep(0.02, 0.1, T));
          } else {
            const p = KP([kp(0.27, OFF), kp(0.36, home.clone().add(U(4, -17, -4))), kp(0.45, home.clone().add(U(3, -4, 8))), kp(0.5, home.clone().add(U(1.6, 0, 2.2))), kp(0.55, home)], T), a = -d2r(30) * sstep(0.3, 0.42, T) * (1 - sstep(0.5, 0.56, T));
            M.visible = T > 0.27; this.magHid = !M.visible; magOff.copy(p).sub(home); if (magOff.lengthSq() < 1e-8) magOff.set(0, 1e-4, 0); M.rotation.x = a;
            supTo(hold(home.clone().add(U(2.4, -1, 4.6)), -d2r(34)).add(U(-10 * sstep(0.2, 0.24, T), -8 * sstep(0.2, 0.24, T), 6 * sstep(0.2, 0.24, T))).lerp(OFF, sstep(0.215, 0.27, T)), 1 - sstep(0.27, 0.28, T)); supTo(hold(p, a), sstep(0.27, 0.28, T) * (1 - sstep(0.545, 0.57, T)));
            const top = home.clone().add(U(-3, -1, 15)), hit = sstep(0.585, 0.605, T); supTo(top.add(U(0, 0, 7 * (1 - hit))), bump(T, 0.55, 0.585, 0.62, 0.67));   // the flat of the hand on its lid
          }
          carry = held && T > 0.06 && T < 0.56 && !(T > 0.205 && T < 0.27);
          now(0.2, () => { this.throwOff(M, new THREE.Vector3(-96, 74, 4), new THREE.Vector3(6, 1, 3));   /* (NOTES 540: it came past the end of your nose) */ play('S_MagOut', 0.95, 0.75); });
          cue(0.5, () => play('S_Rack', 0.4, 1.3)); cue(0.55, () => { play('S_MagIn', 1, 0.72); this.jolt(0.9); }); cue(0.6, () => { play('S_ShellIn', 0.9, 0.6); this.jolt(1.1); });
          finish(0.67, 0.9);
          break;
        }
        case 'ram': {   // loaded from the mouth: a bag of powder and shot dropped down the bell, two strokes of the ramrod, and back to the shoulder with the lock drawn. Hurried, the rod stays where it is and the butt is thumped instead
          path(MOVES.ram);
          const D = (this.game.player && this.game.player.reloadDur) || 2, quick = D < 1.05, M = A.mag, home = this.magRest, gr = held ? this.magGrab : U(1, -2, 1), mouth = home.clone().add(U(15, 0, 0)), rod = A.rod, rr = rod ? rod.userData.rest : home;
          const p = KP([kp(0.13, OFF), kp(0.24, mouth.clone().add(U(3, -12, -6))), kp(0.32, mouth.clone().add(U(3, -1, 1)))], T), fall = Math.pow(sstep(0.33, 0.42, T), 1.4);
          if (M) { M.visible = T > 0.14 && T < 0.43; M.position.copy(T < 0.33 ? p : mouth.clone().add(U(3, -1, 1)).lerp(home.clone().add(U(-3, 0, 0)), fall)); M.rotation.z = 0.5 * Math.sin(T * 40) * (1 - sstep(0.2, 0.32, T)); }
          supTo(OFF, bump(T, 0.02, 0.1, 0.13, 0.15)); supTo(p.clone().add(gr), bump(T, 0.13, 0.15, 0.35, 0.4)); carry = held && T > 0.13 && T < 0.36;
          now(0.18, () => play('S_Switch', 0.35, 1.2)); cue(0.4, () => { play('S_ShellIn', 0.8, 0.55); this.jolt(0.4); });
          if (rod && !quick) {
            // drawn out forward from under the barrel, swung onto the bore, down twice, and slid back where it lives
            const bore = home.clone().sub(rr).setX(0), out = U(26, 0, 0), up = U(36, 0, 0).add(new THREE.Vector3(0, bore.y + 0.2, 0)), down = U(9, 0, 0).add(new THREE.Vector3(0, bore.y + 0.2, 0));
            const q = KP([kp(0.39, U(0, 0, 0)), kp(0.445, out.clone()), kp(0.485, up), kp(0.545, down), kp(0.605, up.clone().add(U(-4, 0, 0))), kp(0.665, down), kp(0.72, up.clone().add(U(1, 0, 0))), kp(0.755, out.clone()), kp(0.805, U(0, 0, 0))], T);
            rod.position.add(q); const grip2 = rr.clone().add(q).add(U(11.5, -0.4, -0.6)); supTo(grip2, bump(T, 0.37, 0.41, 0.79, 0.86));
            cue(0.4, () => play('S_Chain', 0.3, 1.5)); cue(0.545, () => { play('S_ShellIn', 0.85, 0.7); this.jolt(0.9); }); cue(0.665, () => { play('S_MagIn', 0.8, 0.7); this.jolt(1.1); }); cue(0.8, () => play('S_Rack', 0.4, 1.5));
          } else { supTo(OFF, bump(T, 0.36, 0.46, 0.5, 0.7)); cue(0.56, () => { play('S_Blunt', 0.6, 0.8); this.jolt(1.2); }); }
          cue(0.9, () => { play('S_Rack', 0.7, 1.25); this.jolt(0.4); });
          break;
        }
        case 'bow': {   // a crossbow (NOTES 177): the off hand takes the string at its middle and hauls it back onto the nut, then lays a bolt in the groove
          path(MOVES.bow);
          const B = this.bowStr, draw = sstep(0.14, 0.44, T);
          if (B) { this.setBow(draw); supTo(B.mid.clone().add(U(0.6, 0, -1.2)), bump(T, 0.03, 0.13, 0.46, 0.53)); }
          cue(0.15, () => play('S_Chain', 0.3, 0.8)); cue(0.44, () => { play('S_Rack', 0.7, 1.2); this.jolt(0.7); });
          const Q = A.quarrel;
          if (Q) { const home = Q.userData.rest, qp = KP([kp(0.5, OFF.clone().add(U(14, 0, 6))), kp(0.62, home.clone().add(U(2, -7, 1))), kp(0.72, home.clone().add(U(-3, -2.5, 6))), kp(0.82, home)], T); Q.position.copy(qp); Q.visible = T > 0.51; Q.rotation.z = Math.PI * 2 * sstep(0.52, 0.76, T);   // rolled between the fingers on its way
            supTo(qp.clone().add(held ? this.magGrab : U(-4, -1, -1.6)), bump(T, 0.48, 0.55, 0.84, 0.94)); carry = held && T > 0.52 && T < 0.86; }
          cue(0.82, () => { play('S_ShellIn', 0.7, 1.3); this.jolt(0.4); });
          break;
        }
        case 'cell': {
          const M = this.MagRoot; if (!M) { path(MOVES.knock); break; }
          const rt = swapMag(U(-2, -8, -28), M, 'S_MagIn', -10); if (A.mag) A.mag.rotation.y = d2r(90) * (T < rt(0.3) ? sstep(rt(0.06), rt(0.115), T) : 1 - sstep(rt(0.49), rt(0.57), T));   // a spent cell is twisted free; the fresh one is twisted home
          if (vents) now(rt(0.13), () => { play('S_Flame', 0.4, 1.6); const p = this.toWorld(this.muzzle || this.gun, 60), q = this.toWorld(this.gun, 60); q.lerp(p, 0.25); for (let i = 0; i < 3; i++) this.game.fx.puff(q, [0.85, 0.9, 0.95], 10 + i * 4, 0.35 + i * 0.08, new THREE.Vector3(0, -40 - i * 20, 0).add(this.game.player.vel)); });   // spent cell vents
          emitScale = T < 0.12 ? emitScale : T < 0.6 ? 0.12 : emitScale + 1.1 * (1 - sstep(0.6, 0.9, T));
          if (vents) cue(0.62, () => { play('S_PowerUp', 0.35, 1.6); this.jolt(0.5); });
          break;
        }
        case 'charge': {   // throw the lever, take the spent capacitor stack out from under the gun, seat a fresh one, and it hums back to life
          path(MOVES.charge);
          const lev = A.lever ? A.lever.userData.rest.clone().add(U(0, 0.5, 6)) : this.magRest.clone();
          const pull = bump(T, 0.11, 0.2, 0.24, 0.32) - 0.16 * bump(T, 0.3, 0.33, 0.33, 0.38);
          rx('lever', 66 * pull);
          supTo(lev.add(U(-5.4 * pull, 0, -2 * pull)), bump(T, 0.02, 0.1, 0.24, 0.34));
          cue(0.13, () => play('S_Rack', 0.8, 0.7));
          this.reelA = this.reelA || [0, 0, 0];
          for (let i = 0; i < 3; i++) if (T > 0.17 && T < 0.6 + i * 0.09) this.reelA[i] += dt * 1400;
          for (let i = 0; i < 3; i++) cue(0.6 + i * 0.09, () => { play('S_Chain', 0.35, 1 + i * 0.15); this.jolt(0.3); this.reelA[i] = Math.round(this.reelA[i] / 120) * 120; this.reelSpin = Math.round(this.reelA[i] / 120); });
          const M = A.mag || this.MagRoot, home = this.magRest, g0 = U(0, -0.5, -6);
          if (M) {
            now(0.45, () => { this.throwOff(M, new THREE.Vector3(-80, 20, -14), new THREE.Vector3(3, 1, 8)); play('S_MagOut', 0.8); });
            const p = T < 0.45 ? home.clone().add(U(-1, -3, -9).multiplyScalar(sstep(0.39, 0.45, T))) : KP([kp(0.52, OFF), kp(0.62, home.clone().add(U(-2, -9, -15))), kp(0.72, home)], T);
            magOff.copy(p).sub(home); if (magOff.lengthSq() < 1e-8) magOff.set(0, 1e-4, 0); M.visible = !(T > 0.45 && T < 0.52); this.magHid = !M.visible;
            supTo((T < 0.45 ? p : p.clone()).add(g0), bump(T, 0.3, 0.39, 0.74, 0.84)); if (T > 0.45 && T < 0.52) supTo(OFF, bump(T, 0.44, 0.5, 0.52, 0.53));
          }
          cue(0.72, () => { play('S_MagIn', 0.8, 0.9); this.jolt(0.9); });
          cue(0.84, () => { play('S_PowerUp', 0.4, 1.3); this.jolt(0.8); this.emitP = 1.5; });
          break;
        }
        case 'tank': {   // (NOTES 540) the tank on its left side is pulled out of its clips and a full one snapped in. Then the valve on top is opened and it lights (Hellfire Hose), or the beam is worked until the oil comes (Gusher)
          path(MOVES.tank);
          swapPart([0.105, 0.155], U(-1, -6.5, 2.4), [[0.215], [0.32, U(4, -18, -13)], [0.42, U(2.5, -9, -1.5)], [0.485, U(0.6, -4, 0.9)], [0.53]]);
          now(0.11, () => play('S_Switch', 0.6, 0.8)); now(0.155, () => { this.throwOff(this.MagRoot, new THREE.Vector3(-112, 46, -16), new THREE.Vector3(1.4, 2.4, 7)); play('S_MagOut', 0.9, 0.7); this.jolt(-0.6); });
          cue(0.485, () => play('S_Switch', 0.5, 0.7)); cue(0.53, () => { play('S_MagIn', 1, 0.7); this.jolt(1.3); });
          if (f.pumps) {
            const L = A.lever, a = 0.61, b = 0.88, v = (T - a) / (b - a), on = v > 0 && v < 1, ang = on ? -17 * Math.sin(v * f.pumps * Math.PI * 2) : 0; rx('lever', ang);
            if (L) { const q = d2r(ang), at = L.userData.rest.clone().add(U(11.5 * Math.cos(q) - 1.4 * Math.sin(q), -0.8, 11.5 * Math.sin(q) + 1.4 * Math.cos(q) + 0.8)); supTo(at, bump(T, 0.555, 0.605, 0.87, 0.95)); }
            if (on) { const k = Math.sin(v * f.pumps * Math.PI * 2); add(0, 0, -1.6 * k, 1); addR(-3 * k, 0, 0, 1); }
            for (let i = 0; i < f.pumps; i++) cue(a + (b - a) * (i + 0.2) / f.pumps, () => { play('S_ShellIn', 0.85, 0.5 + i * 0.08); this.jolt(-0.6); });
            cue(a + (b - a) * (f.pumps - 0.45) / f.pumps, () => { play('S_Splat', 0.3, 0.7); const p = this.toWorld(this.muzzle || this.gun, 60), fw = new THREE.Vector3(0, 0, -1).applyQuaternion(this.game.camera.quaternion); for (let i = 0; i < 6; i++) this.game.fx.add({ pos: p.clone(), vel: fw.clone().multiplyScalar(90 + i * 40).add(new THREE.Vector3((Math.random() - 0.5) * 60, 90 + Math.random() * 60, (Math.random() - 0.5) * 60)).add(this.game.player.vel), drag: 1, gravity: -520, life: 0.4 + i * 0.03, size0: 5, size1: 9, rot: Math.random() * 360, c0: [0.07, 0.06, 0.05, 1], c1: [0.05, 0.04, 0.035, 0], fadeOut: 0.6 }); });   // the first of it slops out
          } else {
            if (A.valve) { A.valve.rotation.y = Math.PI * 1.7 * sstep(0.62, 0.75, T); supTo(A.valve.userData.rest.clone().add(U(-0.4, -2.2 + 1.6 * sstep(0.62, 0.75, T), 1.3)), bump(T, 0.56, 0.61, 0.76, 0.86)); }
            now(0.12, () => { play('S_Flame', 0.32, 2.2); const q = this.toWorld(this.MagRoot, 60); for (let i = 0; i < 3; i++) this.game.fx.puff(q, [0.93, 0.95, 0.97], 9 + i * 4, 0.3 + i * 0.07, new THREE.Vector3(0, 30 + i * 20, 0).add(this.game.player.vel)); });   // what was left in it lets go
            for (let i = 0; i < 3; i++) cue(0.63 + i * 0.035, () => play('S_Chain', 0.35, 1.3 + i * 0.12));
            emitScale = T < 0.1 ? emitScale : T < 0.77 ? 0.05 : emitScale + 1.6 * (1 - sstep(0.77, 0.95, T)); cue(0.775, () => { lick(); this.jolt(0.6); });   // and it lights
          }
          break;
        }
        case 'lamp': {   // (NOTES 540) a lantern: the door in the cage falls open, the dead jar hops out, one with a live wisp in it goes in, and the door is flipped shut
          path(MOVES.lamp);
          const open = sstep(0.045, 0.1, T) * (1 - sstep(0.585, 0.64, T)); if (A.door) A.door.rotation.z = d2r(112 * open + 9 * Math.sin(T * 60) * bump(T, 0.1, 0.12, 0.13, 0.2));
          swapPart([0.115, 0.165], U(0, -8, 5), [[0.215], [0.315, U(-2, -19, -9)], [0.405, U(-1, -11, 5)], [0.46, U(-0.4, -6, 3.2)], [0.52]]);
          const fl2 = this.magRest.clone().add(U(0, -9.6 + 5 * sstep(0.59, 0.635, T), -3 + 6.4 * sstep(0.59, 0.635, T))); supTo(fl2, bump(T, 0.545, 0.585, 0.645, 0.72));
          now(0.05, () => play('S_Switch', 0.6, 1.4)); now(0.165, () => { this.throwOff(this.MagRoot, new THREE.Vector3(-84, 78, 6), new THREE.Vector3(4, 1, 6)); play('S_MagOut', 0.6, 1.5); });
          cue(0.52, () => { play('S_MagIn', 0.8, 1.25); this.jolt(0.8); }); cue(0.64, () => { play('S_Rack', 0.7, 1.6); this.jolt(0.6); }); cue(0.66, () => play('S_PowerUp', 0.35, 1.7));
          emitScale = T < 0.165 ? Math.max(0.05, 1 - sstep(0, 0.05, T)) : emitScale + 1.1 * bump(T, 0.6, 0.68, 0.7, 0.95);
          break;
        }
        case 'saw': {   // (NOTES 540) what is left on the arbor is pulled off and thrown, a fresh pack of blades slid on by its knob, slapped home, and it is run up
          path(MOVES.saw);
          swapPart([0.11, 0.155], U(0, -7, 0.4), [[0.215], [0.33, U(-6, -19, -10)], [0.42, U(-1, -11.5, -1)], [0.465, U(0, -7.4, 0)], [0.52]], 0.04);
          if (wasEmpty) { if (T < 0.21) { this.MagRoot.visible = false; this.magHid = true; supTo(OFF, sstep(0.02, 0.12, T)); carry = false; } } else now(0.155, () => { this.throwOff(this.MagRoot, new THREE.Vector3(-120, 40, -40), new THREE.Vector3(16, 1, 3)); play('S_MagOut', 0.8, 1.1); });
          supTo(this.magRest.clone().add(U(0, -6.2 - 7 * bump(T, 0.53, 0.56, 0.565, 0.59), 0)), bump(T, 0.525, 0.545, 0.6, 0.68));   // the flat of the hand on the knob
          cue(0.465, () => play('S_Blade', 0.4, 1.6)); cue(0.52, () => { play('S_MagIn', 0.9, 1.1); this.jolt(0.8); }); cue(0.59, () => { play('S_ShellIn', 0.8, 0.8); this.jolt(0.9); });
          finish(0.66, 0.92);
          break;
        }
        case 'dice': {   // (NOTES 540) the cup is held up, two dice are shaken in the hand and tossed into it, and it is given a swirl
          path(MOVES.dice);
          const home = this.magRest, H = home.clone().add(U(-9, -12.5, -5)), shake = bump(T, 0.26, 0.3, 0.41, 0.45), toss = bump(T, 0.4, 0.44, 0.455, 0.54);
          const hand = KP([kp(0.14, OFF), kp(0.27, H), kp(0.42, H.clone().add(U(-1, 0, -1.4))), kp(0.47, H.clone().add(U(3, 1, 3))), kp(0.56, H.clone().add(U(-2, -4, -5))), kp(0.7, OFF)], T).add(U(1.6 * Math.sin(T * 118) * shake, 0.7 * Math.cos(T * 118) * shake, 2.2 * Math.sin(T * 118 + 0.6) * shake + 2 * toss));
          supTo(hand, bump(T, 0.03, 0.13, 0.62, 0.74)); carry = held && T > 0.13 && T < 0.62;
          for (let i = 0; i < 2; i++) { const g = A['die' + i]; if (!g) continue; const t0 = 0.45 + i * 0.03, t1 = 0.6 + i * 0.045, w = Math.min(1, Math.max(0, (T - t0) / (t1 - t0))), rest = g.userData.rest, inHand = hand.clone().add(U(1.6 - i * 3.4, (i ? 1.4 : -1.2) + 0.5 * Math.sin(T * 90 + i * 2) * shake, 2.4 + 0.8 * Math.abs(Math.sin(T * 118 + i)) * shake)).sub(home);
            if (T < 0.14) { g.visible = !wasEmpty; continue; }
            g.visible = true; if (w >= 1) continue;   // in the cup, as it lies there
            const from = H.clone().add(U(3, 1, 3)).add(U(1.6 - i * 3.4, i ? 1.4 : -1.2, 5)).sub(home); g.position.copy(w <= 0 ? inHand : from.lerp(rest, w).add(U(44 * w * (1 - w), 0, 24 * w * (1 - w))));
            const q = w <= 0 ? 0.6 * Math.sin(T * 80 + i * 2) * shake + 0.5 : (1 - w) * 11 + (w < 0.05 ? 0 : 0); g.rotation.set(q * (i ? 1 : 0.7), q * 0.8, q * (i ? 0.4 : 1.1));
          }
          for (let i = 0; i < 4; i++) cue(0.285 + i * 0.036, () => play('S_ShellIn', 0.35, 1.7 + (i % 2) * 0.25)); cue(0.6, () => { play('S_ShellIn', 0.8, 1.35); this.jolt(0.4); }); cue(0.645, () => { play('S_ShellIn', 0.85, 1.15); this.jolt(0.5); }); for (let i = 0; i < 3; i++) cue(0.69 + i * 0.045, () => play('S_ShellIn', 0.45 - i * 0.08, 1.5 + i * 0.1));
          break;
        }
        case 'deck': {   // the spent cassette is flicked off the top, a fresh one spun up and slapped on, and five new blades spring into the mouth
          path(MOVES.deck);
          const D = A.deck, home = D ? D.userData.rest.clone() : this.magRest.clone();
          const dp = KP([kp(0.2, OFF), kp(0.32, home.clone().add(U(2, -20, -9))), kp(0.47, home.clone().add(U(0, -7, 9))), kp(0.6, home)], T);
          if (D) {
            if (T < 0.2) { const off = sstep(0.09, 0.125, T); D.position.copy(home).add(U(1 * off, -5 * off, 3 * off)); D.rotation.z = d2r(20 * off); D.visible = T < 0.125; now(0.125, () => this.throwOff(D, new THREE.Vector3(-100, 62, -20), new THREE.Vector3(2, 6, 9))); }
            else { D.position.copy(dp); D.visible = T > 0.22; D.rotation.y = Math.PI * 2 * (sstep(0.26, 0.54, T) - 1); }
          }
          now(0.125, () => { play('S_Switch', 0.8, 0.8); if (!wasEmpty) for (let i = 0; i < 3; i++) this.fling(knifeGeo(), [1, 1, 1], 0xC9CED8, 0.1, home.clone(), new THREE.Vector3(-60 - Math.random() * 60, 30 + Math.random() * 60, Math.random() * 30 - 20), new THREE.Vector3(Math.random() * 8 - 4, 10 + Math.random() * 12, Math.random() * 8 - 4), 0.8, 200); });
          supTo(OFF, bump(T, 0.05, 0.16, 0.2, 0.22)); supTo(dp.clone().add(held ? this.magGrab : U(-1, -4, -0.5)), bump(T, 0.2, 0.22, 0.63, 0.76)); carry = held && T > 0.2 && T < 0.65;
          cue(0.6, () => { play('S_MagIn', 0.8, 1.2); this.jolt(0.9); });
          if (A.mag) A.mag.visible = wasEmpty ? T > 0.7 : (T < 0.1 || T > 0.7);          // an empty gun has no hand of cards left to show
          cue(0.71, () => { this.cardT = 0.09; for (let i = 0; i < 5; i++) setTimeout(() => play('S_Rack', 0.3, 1.8 + i * 0.1), i * 35); });
          break;
        }
        default: {   // box magazines, drums and stick mags
          if (this.MagRoot) { const rt = swapMag(md, this.MagRoot); if (f.hiss) now(rt(0.09), () => { play('S_Flame', 0.32, 2.3); const q = this.toWorld(this.gun, 60); for (let i = 0; i < 3; i++) this.game.fx.puff(q, [0.93, 0.95, 0.97], 9 + i * 4, 0.3 + i * 0.07, new THREE.Vector3(0, 30 + i * 20, 0).add(this.game.player.vel)); });   /* the air let out of the line */ if (sty.spin) finish(rt(0.575), rt(0.7)); else finish(rt(0.6), rt(['slap', 'rev'].includes(f.charge) ? 0.8 : 0.86)); }
          else { path(MOVES.flick); finish(0.6, 0.86); }
        }
      }
      this.lastReload = T; this.lastCue = Tc; relOn = false;
    } else {
      this.lastReload = 0; this.lastCue = 0; this.dropOld(); if (this.cylFree) this.lockCyl();
      if (this.toss) { this.toss += dt * 3.2; if (this.toss >= 1) this.toss = 0; }   // broken off while the gun was in the air: it is caught first
      if (this.magHid && this.MagRoot) { this.MagRoot.visible = true; this.MagRoot.rotation.set(0, 0, 0); this.magHid = false; }   // a reload broken off while the magazine was out
      else if (this.MagRoot && (f.reload === undefined || f.reload === 'mag') && this.MagRoot.rotation.x) this.MagRoot.rotation.x = 0;
      if ((f.reload === 'revolver' || f.reload === 'sixer' || f.reload === 'ram') && A.mag) A.mag.visible = false;                    // the speedloader lives in a pocket
      if (f.reload === 'clip' && A.mag && In.empty) A.mag.visible = false; 
      if (f.reload === 'muzzle' && A.mag && In.empty) A.mag.visible = false;          // nothing left in the tube
      if (f.reload === 'deck' && A.mag && In.empty) A.mag.visible = false;            // the last hand has been thrown
      if (this.bowStr) { this.setBow(In.empty ? 0 : 1); if (A.quarrel) A.quarrel.visible = !In.empty; }   // loosed: the string is forward and the groove is bare
    }
    if (A.emit) { A.emit.scale.setScalar(Math.max(0.05, emitScale)); if (this.cls === 'Energy') A.emit.position.y += Math.sin(this.time * 2.3) * 0.35; }

    // ---- bringing a gun up
    if (this.switchT > 0) {
      const half = (this.switchDur || 0.36) / 2;
      this.switchT -= dt;
      if (this.switchT <= half && !this.swapped && this.pendingDef >= 0) {
        this.swapped = true;
        this.weaponDef = this.pendingDef; this.weaponTier = this.pendingTier; this.pendingDef = -1;
        this.build();
        this.drawT = 0;
        { const f2 = this.feel, kind = ENTER[this.cls] || (f2.weight > 1.25 ? ENTER.big : ENTER.long), E = this.ES; if (E) for (let i = 0; i < 6; i++) { E.x[i] = kind[i]; E.v[i] = 0; } this.HS = null; }
        audio.play('S_Switch', 0.7);
        return this.update(1e-4, In);          // pose the new gun this frame
      }
    }
    {
      const dur = this.switchDur || 0.36, half = dur / 2;
      // put away: it falls off to the side, faster and faster; drawn: it comes up from where its own kind is carried (ENTER) and settles
      const dropU = this.switchT > half ? (dur - this.switchT) / half : 0, drop = this.switchT > half ? Math.pow(Math.min(1, dropU * 1.12), 1.7) : 0;
      add(-4, 3, -26, drop); addR(-38, 12, 24, drop);
      // each kind of gun arrives its own way
      this.drawT += dt;
      const d = this.feel.draw, t = this.drawT;
      if (d === 'heavy' && t < 0.5) { const s = bump(t, 0.12, 0.26, 0.3, 0.5); add(0, 0, -3.5, s); addR(-5, 0, 0, s); if (this.drawSnd !== this.weaponDef && t > 0.2) { this.drawSnd = this.weaponDef; this.game.player.addShake(0.12); } }   // it lands in the hands with a thud
    }
    if (this.CylPart) { this.cylAngle += (this.cylTarget - this.cylAngle) * Math.min(1, dt * 30); this.CylPart.rotation.z = this.cylAngle; }
    if (f.action === 'crank') { this.crankA = (this.crankA || 0) + this.spinSpeed * dt * 0.3; this.spinSpeed = Math.max(this.spinSpeed, (In.spool || 0) * 1700); }
    rx('crank', this.crankA || 0);
    if (f.action === 'crank' && A.crank && (!In.reloading || RT > 0.76)) {   // the hand stays on the handle and goes round with it
      const arm = this.supportRest.clone().sub(A.crank.userData.rest).applyEuler(A.crank.rotation).add(A.crank.userData.rest);
      supPos.lerp(arm, In.reloading ? sstep(0.7, 0.78, RT) : 1);
    }

    // a weapon that is swung or thrown goes through its move: wound back, sent forward, brought home
    if (this.atk) {
      this.atk.t += dt * this.atk.spd; const o = atkPose(this.atk.k, this.atk.t);
      if (!o) this.atk = null;
      else { const s = 1 - this.aimA * 0.4; pos.X += o[0] * s; pos.Y += o[1] * s; pos.Z += o[2] * s; rot.P += o[3] * s; rot.Y += o[4] * s; rot.R += o[5] * s; }
    }
    this.whipThong(this.atk && this.atk.k === 'lash' ? this.atk.t : -1);
    // (NOTES 382) The gun follows what its moves ask of it with its own weight: it takes up speed, passes the mark by a hair and
    // settles. The turn a reload gives it (rel) goes through the same follow, so the off arm still undoes exactly that much.
    {
      const E = this.ES || (this.ES = gst(9)), cyc = u < 1 && !In.reloading, w2 = (In.reloading ? 25 : cyc ? 46 : this.switchT > 0 ? 38 : 27) / Math.pow(w, 0.35), z2 = 0.74;
      const want = [ext[0], ext[1], ext[2], ext[3], ext[4], ext[5], rel.P, rel.Y, rel.R], g2 = want.map((q, i) => glide(E, i, q, w2, z2, dt));
      pos.X += g2[0]; pos.Y += g2[1]; pos.Z += g2[2]; rot.P += g2[3]; rot.Y += g2[4]; rot.R += g2[5]; rel.P = g2[6]; rel.Y = g2[7]; rel.R = g2[8];
    }
    // The hand's path and the parts it works are followed too, all by the same amount, so a hand stays on what it holds and
    // every corner in a path is rounded. When a reload ends or is broken off nothing snaps: what is left over fades out.
    this.followParts(dt, In, supPos, magOff, handOff, !!(this.RL && In.reloading));
    // (NOTES 539) the life in it: shots, breath, a lean into a step, a shift of the grip (gunlife.js)
    const LF = this.life.tick(dt, f, { dual: this.offG && !f.twin ? this.dualFeel || f : null, vx: In.localVel.x, vz: -In.localVel.z, ground: In.grounded, aim: this.aimA, hose: (this.streamT = Math.max(0, (this.streamT || 0) - dt)) > 0, free: !In.reloading && this.switchT <= 0 && this.drawT > 0.9 && !this.castUp && !this.offG && !this.goldUp && (this.sprintA || 0) < 0.02 }), lr = LF.outR;
    if (f.thrown) { const T = this.th || (this.th = [{ t: 9, c: 9 }, { t: 9, c: 9 }]); for (let h = 0; h < 2; h++) { T[h].t += dt; T[h].c += dt; this.thrownPose(T[h], h, h ? LF.outL : LF.outR); if (A[h ? 'boom2' : 'boom']) A[h ? 'boom2' : 'boom'].visible = !T[h].away; } }
    pos.X += lr[0]; pos.Y += lr[1]; pos.Z += lr[2]; rot.P += lr[3]; rot.Y += lr[4]; rot.R += lr[5];
    if (!In.reloading && !f.supOn && !f.twin && f.action !== 'crank') supPos.z += Math.max(-1.6, lr[0] * 0.3);   // the gun slides back a little through the hand that carries it
    // How much the gun moves about in the hand: sway, the walk, a shot and a landing, all at half what they were.
    const MOVE = 0.5;
    const p3 = P3(pos).addScaledVector(this.swayPos, still * MOVE).addScaledVector(bob, MOVE).addScaledVector(this.recoilPos, MOVE).add(new THREE.Vector3(0, (this.landZ * (1 - this.aimA * 0.8) + this.setZ) * MOVE, 0));
    this.gun.position.copy(p3);
    { const dip = Math.max(this.mDip || 0, this.cDip || 0); if (dip > 0.001) { this.gun.position.y -= dip * 4; this.gun.position.x += dip * 3; } if (this.cShow > 0.001) { this.gun.position.x -= this.cShow * 3.4; this.gun.position.y += this.cShow * 2.6; this.gun.position.z -= this.cShow * 1.5; } }   /* (NOTES 425) held up to the hand that works on it */   // gun hand eases aside to make room
    { const q = this.stowK = Math.max(0, Math.min(1, (this.stowK || 0) + (this.game.player.held ? dt * 5 : -dt * 5))), k = q * q * (3 - 2 * q); if (k > 0.001) { this.gun.position.y -= k * 30; this.gun.position.x += k * 7; this.gun.rotation.x -= k * 0.7; } }   // (NOTES 515) something else in your hands: the gun is put away
    { const on = this.goldUp, k = this.goldK = on ? Math.min(1, (this.goldK || 0) + dt * 11) : Math.max(0, (this.goldK || 0) - dt * 6), away = this.goldAway = Math.max(0, Math.min(1, (this.goldAway || 0) + (on && (In.reloading || f.action === 'crank') ? dt * 8 : -dt * 5))), a = away * away * (3 - 2 * away), e = k * k * (3 - 2 * k) * (1 - this.aimA);   // (NOTES 551) the golden revolver is in the left hand: there is nobody to load this one, so it is let down until there is
      if (k > 0.001 || a > 0.001) { this.gun.position.y -= e * 1.6 + a * 32; this.gun.position.x += e * 1.8 + a * 6; this.gun.rotation.x -= a * 0.5; } }
    if (this.wildDown > 0.001) { this.gun.position.y -= this.wildDown * 26; this.gun.position.x += this.wildDown * 6; this.gun.rotation.x -= this.wildDown * 0.6; }   // Wild Magic: the gun is let down out of the way
    if (this.support) this.support.visible = !(Math.max(this.mDip || 0, this.cHide ? 0 : this.cDip || 0, this.wildDown || 0, this.stowK || 0) > 0.15) && !this.cHide && !this.offG && (this.goldK || 0) < 0.95 && !(this.feel && this.feel.adsNoHand && this.aimA > 0.85);   // looking down the Intervention's scope, the hand on its tall handguard would show through it   // the left hand is busy swinging
    // (NOTES 517) a magazine the left hand has in it goes with the hand, when that is wanted for something else in the middle of a reload
    if (this.MagRoot) { const off = !!(In.reloading && carry && this.supCarry && (this.castUp || this.jabUp)); if (off && this.MagRoot.visible) { this.MagRoot.visible = false; this.magAway = true; } else if (!off && this.magAway) { this.magAway = false; this.MagRoot.visible = !this.magHid; } }
    // UE pitch (nose up) -> rotation about view x; yaw (right) -> about -y; roll -> about -z
    const P = rot.P + (this.cTurn || 0) * 9 + (this.swayRot.x * still + bobRot.x + this.recoilRot.x) * MOVE;
    const cT = this.cTurn || 0;   /* (NOTES 425) turned to show its side */
    const Y = rot.Y - cT * 40 + (this.swayRot.y * still + bobRot.y + this.recoilRot.y) * MOVE;
    const Rr = rot.R + (this.swayRot.z * still + bobRot.z + this.recoilRot.z) * MOVE;
    this.gun.quaternion.copy(quatVM(R(P, Y, Rr)));
    const quietQ = quatVM(R(P - lr[3], Y - lr[4], Rr - lr[5]));   // the same gun if nobody shook it
    (this.kickQ || (this.kickQ = new THREE.Quaternion())).copy(this.gun.quaternion).invert().multiply(quietQ);
    // (NOTES 537) Down the sights the front of the gun stays on the mark. A shot, the lever, the pump and the walk tip and shove the gun as they always did, but about its front sight (or the glass it is aimed through):
    // the stock and the hands give, and what you shoot at stays in the clear. The quicker a gun fires, the firmer
    if (this.aimA > 0.02 && !cant && !(this.feel.twin && this.A.twin)) {
      const O = this.optic, F = (this.lockF || (this.lockF = new THREE.Vector3())), G0 = (this.lockG || (this.lockG = new THREE.Vector3())), D0 = this.game.data.weapons[this.weaponDef]; if (O) F.copy(P3(V(O.x, O.y, O.z))); else F.set(0, this.sightTop ?? this.sightZ, this.muzzleRest.z);
      G0.copy(F).applyQuaternion(baseQ).add(baseP); F.applyQuaternion(this.gun.quaternion).add(this.gun.position).sub(G0); const k = this.aimA * this.aimA * Math.min(0.94, 0.5 + 0.09 * (D0 ? D0.rate : 3)) * (1 - (this.lockOff || 0));
      this.gun.position.x -= F.x * k; this.gun.position.y -= (F.y > 0 ? F.y : F.y * 0.5) * k;
    }
    // what the reload's turn of the gun comes to, exactly (the three angles do not simply add): the off arm is turned back by it, so the forearm keeps coming from the body however far the gun is rolled (NOTES 177)
    const unRel = this.gun.quaternion.clone().invert().multiply(quatVM(R(P - rel.P, Y - rel.Y, Rr - rel.R)));
    if (this.cRoll) this.gun.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), this.cRoll));   // a cast turns the gun (NOTES 139)
    this.tickDual(dt); if (this.gold && this.gold.on) this.gold.tick(dt, this.leftBusy);
    if (this.inspect) { this.gun.position.copy(P3({ X: this.inspect[0], Y: this.inspect[1], Z: this.inspect[2] })); this.gun.quaternion.copy(quatVM(R(this.inspect[3], this.inspect[4], this.inspect[5]))); if (!this.inspectHands) { if (this.hand) this.hand.visible = false; if (this.support) this.support.visible = false; } }   // (inspectHands: a test hook that keeps the hands on to check grips from the side)
    (this.gunQ0 || (this.gunQ0 = new THREE.Quaternion())).copy(this.gun.quaternion);
    if (this.support) this.support.quaternion.copy(unRel);   // the forearm keeps coming from the body, however the gun is turned
    // (NOTES 540) where the off arm's elbow is once its hand has left the gun: low, to the left and a little behind you, under the edge of the picture. The forearm comes up from there; it used to come straight back past your eye
    (this.elbowG || (this.elbowG = new THREE.Vector3())).set(-15, -48, 8).sub(this.gun.position).applyQuaternion(this.kickQ2 ? this.kickQ2.copy(this.gun.quaternion).invert() : (this.kickQ2 = this.gun.quaternion.clone().invert()));
    this.elbowK = (this.elbowK || 0) + ((In.reloading ? sstep(2, 11, supPos.distanceTo(this.supportRest)) : 0) - (this.elbowK || 0)) * Math.min(1, dt * 14);
    if (this.MagRoot && magOff.lengthSq() > 0) this.MagRoot.position.copy(this.magRest).add(magOff);
    // the off hand rides whatever it is holding (a pump, the barrels) and goes wherever the reload sent it
    if (this.support) {
      const on = f.supOn && A[f.supOn];
      if (on && !In.reloading) supPos.add(on.position).sub(on.userData.rest);
      else if (on && In.reloading && f.charge === 'pump') supPos.add(on.position).sub(on.userData.rest);
      this.support.position.copy(supPos); { { const q = this.goldK || 0; if (q > 0 && !(this.feel.twin && this.A.twin)) this.support.position.y -= q * q * 40; } const k = this.feel.twin && this.A.twin ? Math.max(this.mDip || 0, this.cDip || 0, this.goldUp ? 1 : 0) : 0, d = this.twinDrop || 0; this.twinDrop = k > 0.4 ? Math.min(1, d + dt * 11) : Math.max(0, d - dt * 6); if (this.twinDrop > 0 && this.A.twin) { const q = this.twinDrop * this.twinDrop * (3 - 2 * this.twinDrop) * 46; this.support.position.y -= q; if (!In.reloading) this.A.twin.position.y = this.A.twin.userData.rest.y - q; } else if (d > 0 && !In.reloading) this.A.twin.position.y = this.A.twin.userData.rest.y; }   /* (NOTES 425) */
      if (this.supHand) this.supHand.quaternion.identity();
      if ((!on || In.reloading) && !(f.action === 'crank' && !In.reloading)) {   // (a fist on a crank goes round with the handle, unturned)
        // Off the grip the hand turns to take hold: cupped palm-up under the handguard at rest, it rolls palm-in to the
        // gun's flank as it leaves (thumb over the top, fingers under), so what you see is the back of the hand round a
        // magazine, a handle, a rocket, never an open palm held up beside the gun.
        const Rd = this.ride, away = sstep(0, 1, Math.min(1, Math.min(supPos.distanceTo(this.supportRest), Rd ? supPos.distanceTo(Rd.p) : 1e9) / 7));
        if (away > 0.001 && this.supHand) this.supHand.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), d2r(-90 * away));
        if (Rd && this.supHand && away < 1) this.supHand.quaternion.premultiply(new THREE.Quaternion().slerp(Rd.q, 0.4 * (1 - away)));   // on the barrels it tips with them
        const cOn = carry && away > 0.5 && !!this.supCarry;
        if (this.supCarry) { this.supCarry.visible = cOn; this.supHand.visible = !cOn; this.supArm.visible = !cOn;
          this.supCarryArm.visible = cOn;
          if (cOn) { if (this.carryView) this.supCarry.quaternion.copy(this.carryQ); else this.supCarry.quaternion.copy(unRel).invert().multiply(this.carryQ);   // square to the gun: palm flat on the magazine's left side, fingers round its front, wrist below
            const wp = this.carryWrist.clone().applyQuaternion(this.supCarry.quaternion), el = this.carryArm.clone().applyQuaternion(this.supCarry.quaternion); { const tg = this.elbowG.clone().sub(supPos).applyQuaternion(this.support.quaternion.clone().invert()).sub(wp).normalize(), ang = el.angleTo(tg), mx = this.feel.reload === 'revolver' || this.feel.reload === 'sixer' ? 1.1 : 0.85; if (ang > 1e-3) el.lerp(tg, Math.min(1, mx / ang) * 0.999).normalize(); }   /* the elbow stays where it is while the hand travels, so the forearm swings about it */   /* the forearm carries on from the hand, eased up to 23 degrees toward the elbow; the hand over a speedloader bends more at the wrist, as it does (NOTES 194) */
            { const tn = this.armTurn(el, true); if (tn) { this.supCarry.quaternion.premultiply(tn); wp.copy(this.carryWrist).applyQuaternion(this.supCarry.quaternion); el.applyQuaternion(tn); } (this.armWas || (this.armWas = new THREE.Vector3())).copy(el); }
            this.supCarryArm.position.copy(wp); this.supCarryArm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), el); } }
      } else if (this.supCarry) { this.supCarry.visible = false; this.supCarryArm.visible = false; this.supHand.visible = true; this.supArm.visible = true; }
      this.armT = (this.armT || 0) + dt; if (!(this.supCarry && this.supCarry.visible)) this.poseSupArm();
    }
    if (this.hand) { this.hand.position.copy(handOff); this.hand.rotation.set(d2r(handRot), 0, 0); }
    if (this.RL) this.loadTick(dt, In);
    this.holdPair(dt, In, quietQ, lr, LF.outL);
    this.tossTick(this.toss || this.cToss || 0);
    this.poseGunArm(armP, armQ);
    if (this.offG && this.A.twin) this.A.twin.visible = false;   // (Dual Wield: the other gun is in that hand)
    if (f.winch) {   // (NOTES 541) the line runs off the drum as the harpoon flies and is wound in again with it; while it is out the barrel is empty
      const out = this.lineOut ? 1 : 0; this.lineK = interp(this.lineK || 0, out, dt, out ? 9 : 5); this.winchA = (this.winchA || 0) + (this.lineV || 0) * dt * 40; if (A.winch) A.winch.rotation.x = this.winchA; if (A.coil) { const k = 1 - 0.42 * this.lineK; A.coil.scale.set(1, k, k); }
      if (this.MagRoot) this.MagRoot.visible = !out; if (A.line) A.line.visible = !out;
    }
    if (f.kettle) {   // (NOTES 541) the pressure: the needle climbs round the dial, the lid lifts and rattles, the whistle blows; when it goes off the lid jumps
      const h = this.pressA = interp(this.pressA || 0, this.press || 0, dt, this.boil > 0.6 ? 5 : 14), t = this.time; this.boil = Math.max(0, (this.boil || 0) - dt * 1.6); const b = this.boil, jump = b > 0 ? Math.abs(Math.sin((1 - b) * 9.4)) * b : 0, shake = Math.max(0, h - 0.35) * 1.5;
      if (A.needle) A.needle.rotation.z = d2r(120 - 240 * h + 4 * h * Math.sin(t * 47)); const up = 0.35 * shake * Math.abs(Math.sin(t * 41)) + 5 * jump, tip = 0.07 * shake * Math.sin(t * 37) + 0.4 * jump * Math.sin(t * 13);
      for (const n of ['lid', 'lidtop']) if (A[n]) { A[n].position.y += up; A[n].rotation.x += tip; A[n].rotation.z += tip * 0.6; }
      this.hissT = (this.hissT || 0) - dt; if ((h > 0.45 || b > 0.2) && this.hissT <= 0 && !this.hidden && this.aimA < 0.5) { this.hissT = 0.05; const q = this.toWorld(A.lidtop || this.gun, 60), v = this.game.player.vel; this.game.fx.add({ pos: q, vel: new THREE.Vector3((Math.random() - 0.5) * 30, 90 + 120 * h, (Math.random() - 0.5) * 30).add(v), drag: 2, gravity: -60, life: 0.3, size0: 3 + 3 * h, size1: 12 + 12 * h, rot: Math.random() * 360, c0: [1, 1, 1, 0.8], c1: [0.9, 0.95, 1, 0], fadeOut: 0.7, tex: 'FX_Puff' }); }
    }
    if (f.pumps && A.lever && !In.reloading) { const k = this.donkK = interp(this.donkK || 0, this.streamT > 0 ? 1 : 0, dt, 5); this.donkA = (this.donkA || 0) + dt * 11 * k; rx('lever', -9 * k * Math.sin(this.donkA)); }   // (NOTES 540) the beam nods for as long as the oil runs
    if (this.SpinPart && f.action === 'saw') {   // (NOTES 540) the outer blade is the one that is thrown; the rest move up along the arbor. Four show, and the last four are counted one by one
      const am = In.ammo === undefined ? 4 : In.ammo, n = RT > 0.2 ? 4 : Math.min(4, am), k = u < 1 && !In.reloading && n > 0 ? 1 - sstep(0.25, 0.75, u) : 0;
      for (let i = 0; i < 4; i++) if (A['bl' + i]) A['bl' + i].visible = i < n;
      this.SpinPart.position.x = this.SpinPart.userData.rest.x + 1.2 * k;
      if (RT >= 0 && RT < 0.62) this.spinSpeed = 0;
    }
    if (this.SpinPart) {
      this.spinSpeed = interp(this.spinSpeed, this.cls === 'Wonder' ? 600 : 0, dt, 1.5);
      const a = this.spinSpeed * dt * Math.PI / 180;
      if (this.spinAxis === 'x') this.SpinPart.rotateX(a); else this.SpinPart.rotateZ(a);
    }
    if (this.flashTime > 0) {
      this.flashTime -= dt;
      if (this.flashTime <= 0) for (const q of this.flash) q.visible = false;
    }
    // star and glow always face the overlay camera
    if (this.flash.length) {
      const inv = this.muzzle.getWorldQuaternion(new THREE.Quaternion()).invert();
      const spin = this.flash[0].userData.spin || 0;
      this.flash[0].quaternion.copy(inv).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), spin));
      this.flash[2].quaternion.copy(inv);
    }
    this.gun.updateMatrixWorld(true); gunInv.value.copy(this.gun.matrixWorld).invert(); bindOcc(this.occ);
    { const g = this.game, P = g.player, lv = FEAT.sporeLook && g.descent && P && P.inf ? P.inf.lv : 0;   // Infection on the gun and gloves (off: FEAT.sporeLook)
      const st = lv > 0 && g.strainNow ? g.strainNow() : this.infStrain;
      if (st !== this.infStrain && st !== undefined) {   // the growth takes the colours of the strain in this part of the Descent
        this.infStrain = st; const S = strainRGB(st);
        INF.uInfCap.value.setRGB(S[0][0], S[0][1], S[0][2]); INF.uInfFlesh.value.setRGB(S[1][0], S[1][1], S[1][2]); INF.uInfGlow.value.setRGB(S[2][0], S[2][1], S[2][2]);
        this.lumpsDirty = true;
      }
      if (lv !== this.infLv) this.setInfection(lv);
      INF.uInfT.value += dt;
      if (this.lumpsDirty && this.switchT <= 0 && this.drawT > 0.5 && this.aimA < 0.3 && !this.inspect) { this.lumpsDirty = false; this.growLumps(); }
      if (this.lumpJob) this.stepLumps(1); }
    this.tickFlyers(dt); this.aftermath(dt); if (this.casQ && this.casQ.length && this.game.time >= this.casQ[0][0]) { const q = this.casQ.shift(); this.game.player.play(q[1], 0.16, q[2], 0.12); }
    if (this.adsHide) this.adsHide.visible = this.aimA < 0.8;   // a scope's body and an iron sight's ears drop away once the eye is behind them
    this.root.visible = !this.scoped && !this.hidden && !this.wield;
    this.tickMelee(dt);
    this.tickCast(dt);
  }
}

function spring(x, v, k, damp, dt0) {
  const n = Math.max(1, Math.ceil(dt0 * 240)), dt = dt0 / n; if (n > 1) { for (let i = 0; i < n; i++) spring(x, v, k, damp, dt); return; }
  const ax = -x.x * k - v.x * damp, ay = -x.y * k - v.y * damp, az = -x.z * k - v.z * damp;
  v.x += ax * dt; v.y += ay * dt; v.z += az * dt;
  x.addScaledVector(v, dt);
}
SORTS.push(() => [new THREE.Mesh(BOXG, new THREE.MeshBasicMaterial({ color: 0xffffff })), new THREE.Mesh(BOXG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }))]);
