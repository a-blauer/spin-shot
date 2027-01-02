import { execSync } from 'node:child_process';
const mk = (src, out) => execSync(`cd /home/claude/dmh-web && npx esbuild ${src} --bundle --format=esm --platform=node --outfile=${out} --log-level=error`);
mk('/tmp/w33/safe_src_x/casthand.js', '/tmp/perf/ch_a.mjs'); mk('src/casthand.js', '/tmp/perf/ch_b.mjs');
globalThis.window = globalThis; globalThis.document = { createElement: () => ({ getContext: () => null, style: {} }), fonts: null };
const A = await import('/tmp/perf/ch_a.mjs'), B = await import('/tmp/perf/ch_b.mjs'); const K = Object.keys(A).find((k) => /^class/.test(String(A[k])) && A[k].prototype.pose); console.log('class', K);
const THREE = await import('/home/claude/dmh-web/node_modules/three/build/three.module.js');
let seed = 5; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const geo = () => { seed = 9; const g = new THREE.BufferGeometry(), p = [], n = []; for (let i = 0; i < 1500; i++) { p.push(R() * 14 - 7, R() * 22 - 9, R() * 6 - 3); const v = new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize(); n.push(v.x, v.y, v.z); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g; };
const a = new A[K](), b = new B[K](); const ma = a.skin(new THREE.Mesh(geo())), mb = b.skin(new THREE.Mesh(geo())); let worst = 0, n = 0;
for (let t = 0; t < 60; t++) { seed = 100 + t; const S = Array.from({ length: 12 }, () => R() * 1.6 - 0.2), f = new THREE.Vector3(R() - .5, -R(), R() - .5).normalize(); a.pose(S, f); b.pose(S, f); for (const at of ['position', 'normal']) { const x = a.S[0].geo.attributes[at].array, y = b.S[0].geo.attributes[at].array; for (let i = 0; i < x.length; i++) { worst = Math.max(worst, Math.abs(x[i] - y[i])); n++; } } const p = a.tip(t % 5), q = b.tip(t % 5); worst = Math.max(worst, Math.abs(p.x - q.x), Math.abs(p.y - q.y), Math.abs(p.z - q.z)); }
console.log('numbers compared', n, 'largest difference', worst);
