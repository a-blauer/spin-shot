// (NOTES 583) Worn things out of the same stuff the levels are made of: a shape (propkit.js, props_*.js) with its gold that shines, its cut stones that sparkle, its hewn wood and iron, on a gnome. Plain cloth and leather stay with KIT and MK.
//   worn(parent, pair, s): the mesh, s of its size. Kept as it is: not baked into the body, not thrown away with it (its shape belongs to everybody)
import * as THREE from 'three';
import { PRIM, shapeId } from './world.js';
import { goldMat } from './gilded.js';
export function worn(p, pair, s = 1, o = {}) { const g = PRIM.GEOS[shapeId(pair[0], pair[1])]; g.userData.keep = true; const m = new THREE.Mesh(g, goldMat(g, o)); m.scale.setScalar(s); m.userData.keep = true; p.add(m); return m; }
