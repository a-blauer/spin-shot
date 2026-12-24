// (NOTES 456) Limbs that reach: what the giants stand on and hold with (the Keepbreaker, the Old Ones). Two bones and where their end
// should be give the joint between them; a bone's frame has y along it.
import * as THREE from 'three';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// the way a limb bends: from the line between its ends out to its middle joint
export const bend = (a, m, b) => { const d = b.clone().sub(a).normalize(), v = m.clone().sub(a); return v.addScaledVector(d, -v.dot(d)).normalize(); };
// a bone's own frame: along it is y, and ref is kept on its z side
const _X = V3(), _Y = V3(), _Z = V3();
export function frame(m, p0, p1, ref) { _Y.copy(p1).sub(p0).normalize(); _Z.copy(ref).addScaledVector(_Y, -ref.dot(_Y)); if (_Z.lengthSq() < 1e-6) _Z.set(_Y.y, _Y.z, _Y.x).addScaledVector(_Y, -(_Y.y * _Y.x + _Y.z * _Y.y + _Y.x * _Y.z)); _Z.normalize(); _X.crossVectors(_Y, _Z); m.makeBasis(_X, _Y, _Z).setPosition(p0); return m; }
// two bones from s to t: where the joint is, where the end gets to, and which way it bends
export function ik(s, t, a, b, pole) { const d = t.clone().sub(s), L = clamp(d.length(), Math.abs(a - b) + 10, a + b - 8); d.normalize(); const n = pole.clone().addScaledVector(d, -pole.dot(d)); if (n.lengthSq() < 1e-4) n.set(d.y, d.z, d.x).addScaledVector(d, -(d.y * d.x + d.z * d.y + d.x * d.z)); n.normalize(); const c = (a * a + L * L - b * b) / (2 * a * L), q = Math.sqrt(Math.max(0, 1 - c * c)); return [s.clone().addScaledVector(d, a * c).addScaledVector(n, a * q), s.clone().addScaledVector(d, L), n]; }
