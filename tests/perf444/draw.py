B='/home/claude/dmh-web/src/'
def sub(f,pairs):
    s=open(B+f).read()
    for a,b,*k in pairs:
        n=s.count(a); assert n==(k[0] if k else 1),(f,n,a[:110]); s=s.replace(a,b)
    open(B+f,'w').write(s)
sub('body3d.js',[
 # ---- a fourth, coarsest mesh: what casts a shadow, and what stands far back in a crowd
 ("g.boundingSphere = F.boundingSphere; K.vfar = { geo: g, thick: 0, tris: t.length / 3, atlas: 'blight', blight: true, n: 0 }; makeMesh(K.vfar, 24); } }\n",
  "g.boundingSphere = F.boundingSphere; K.vfar = { geo: g, thick: 0, tris: t.length / 3, atlas: 'blight', blight: true, n: 0 }; makeMesh(K.vfar, 24); }\n"
  "        // (NOTES 444) and the coarsest: at the back of a crowd, and for every creature's shadow\n"
  "        const t2 = thin({ attributes: { position: A.position }, index: F.index }, Math.max(6, (BL.height || 200) / 23)); if (t2.length && t2.length < F.index.count * 0.6) { const g = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'color', 'aW', 'aAo']) g.setAttribute(a, A[a]); g.setIndex(t2); g.boundingSphere = F.boundingSphere; K.dot = { geo: g, thick: 0, tris: t2.length / 3, atlas: 'blight', blight: true, n: 0 }; makeMesh(K.dot, 24); }\n"
  "        { const sg = (K.dot || K.vfar || K.far).geo; for (const q of [K, K.far, K.vfar, K.dot]) if (q) q.shade = sg; for (const q of [K, K.far, K.vfar, K.dot]) if (q) q.mesh.userData.shade = sg; } }\n"),
 ("  K.oldTint = K.tint.array; K.oldStat = K.stat.array; K.mesh = mesh; K.cap = cap; SCENE.add(mesh);","  K.oldTint = K.tint.array; K.oldStat = K.stat.array; K.mesh = mesh; K.cap = cap; if (K.shade) mesh.userData.shade = K.shade; SCENE.add(mesh);"),
 # ---- no outline twin: the look has none (it was queued, hidden)
 ("if (K.far) K.far.n = 0; if (K.vfar) K.vfar.n = 0; }","if (K.far) K.far.n = 0; if (K.vfar) K.vfar.n = 0; if (K.dot) K.dot.n = 0; }"),
 ("  const flush = (K) => { K.mesh.count = K.n; if (K.line) K.line.count = K.n; if (K.n) { K.mesh.instanceMatrix.needsUpdate = true; K.tint.needsUpdate = true; K.stat.needsUpdate = true; if (K.blight) { K.iCap.needsUpdate = true; K.iFlesh.needsUpdate = true; K.iGlow.needsUpdate = true; K.bend.needsUpdate = true; } } };",
  "  // only what is in use is sent to the card, not the whole of each list (NOTES 444)\n  const flush = (K) => { K.mesh.count = K.n; K.mesh.visible = K.n > 0; if (K.line) K.line.count = K.n; if (K.n) { send(K.mesh.instanceMatrix, K.n); send(K.tint, K.n); send(K.stat, K.n); if (K.blight) { send(K.iCap, K.n); send(K.iFlesh, K.n); send(K.iGlow, K.n); send(K.bend, K.n); } } };"),
 ("if (K.far) flush(K.far); if (K.vfar) flush(K.vfar); }\n}","if (K.far) flush(K.far); if (K.vfar) flush(K.vfar); if (K.dot) flush(K.dot); }\n  // how near a creature must be for its finest mesh, and its second: the nearest few get them, however packed it is\n  DL.sort((a, b) => a - b); const kk = Eye.k; NEAR = settle(NEAR, FAR_D / kk, DL[Math.round(NEAR_N / kk)], 420); MID = settle(MID, FAR_D * 2.3 / kk, DL[Math.round(MID_N / kk)], 900); LOW = settle(LOW, 9000 / kk, DL[Math.round(LOW_N / kk)], 1500); DL.length = 0;\n}\n"
  "const send = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; };\n"
  "// (NOTES 444) with a crowd on the screen the creatures were four fifths of everything drawn. The finest mesh goes to the nearest\n"
  "// NEAR_N, the next to MID_N, the next to LOW_N, the coarsest to the rest; with fewer about, the distances are what they were.\n"
  "const NEAR_N = 14, MID_N = 46, LOW_N = 110, DL = []; let NEAR = 1200, MID = 2760, LOW = 9000;\n"
  "const settle = (now, far, d, least) => { const want = d === undefined ? far : Math.max(least, Math.min(far, d)); return now + (want - now) * (want < now ? 0.2 : 0.04); };"),
 ("if (K && K.vfar && K.vfar.n) { calls++; tris += K.vfar.tris * K.vfar.n; far += K.vfar.n; }","for (const q of [K && K.vfar, K && K.dot]) if (q && q.n) { calls++; tris += q.tris * q.n; far += q.n; }"),
 ("    let far = false, vfar = false;\n","    let far = false, vfar = false, dot = false;\n"),
 ("      const d2 = _sph.center.distanceToSquared(CAMP), fd = FAR_D / Eye.k; far = d2 > (fd + h) * (fd + h); vfar = d2 > (fd * 2.3 + h * 2) * (fd * 2.3 + h * 2); }",
  "      const d = _sph.center.distanceTo(CAMP), dn = d - h; DL.push(dn); far = dn > NEAR; vfar = d - h * 2 > MID; dot = d - h * 2 > LOW; }"),
 ("    this.rootMatrix();\n    if (this.sculpted) this.keepOnFloor();\n    for (let i = 0;","    DRAWING = this; TB_OK = false; this.rootMatrix();\n    if (this.sculpted) this.keepOnFloor(far);\n    for (let i = 0;"),
 ("      const K = vfar && K0.vfar ? K0.vfar : far && K0.far ? K0.far : K0;","      const K = dot && K0.dot ? K0.dot : vfar && K0.vfar ? K0.vfar : far && K0.far ? K0.far : K0;"),
 ("for (const m of E.parts) _eye.toArray(m.instanceMatrix.array, E.n * 16);","_eye.toArray(E.parts[0].instanceMatrix.array, E.n * 16);   /* both parts read this one list */"),
 ("w, h, r, g, b, a, 0, 0, 1.6)); }\n  }","w, h, r, g, b, a, 0, 0, 1.6)); }\n    DRAWING = null;\n  }"),
 # ---- eyes: enough sides for what they are, one list of places for both parts
 ("almond(new THREE.SphereGeometry(1, 20, 12), 0.56,","almond(new THREE.SphereGeometry(1, 12, 7), 0.56,"),
 ("almond(new THREE.SphereGeometry(1, 20, 12), 0.74,","almond(new THREE.SphereGeometry(1, 12, 7), 0.74,"),
 ("  for (const m of EYES.parts) SCENE.add(m);\n","  EYES.parts[1].instanceMatrix = EYES.parts[0].instanceMatrix; for (const m of EYES.parts) SCENE.add(m);\n"),
 ("    SCENE.remove(old); old.dispose(); SCENE.add(m); return m; });\n  E.cap = cap;","    SCENE.remove(old); old.dispose(); SCENE.add(m); return m; });\n  E.parts[1].instanceMatrix = E.parts[0].instanceMatrix; E.cap = cap;"),
 ("  if (EYES) for (const m of EYES.parts) { m.count = EYES.n; if (EYES.n) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }","  if (EYES) { for (const m of EYES.parts) m.count = EYES.n; if (EYES.n) { send(EYES.parts[0].instanceMatrix, EYES.n); send(EYES.parts[0].instanceColor, EYES.n); } }"),
 # ---- the trunk's turn is the same for every part of a creature in one drawing
 ("      if (B) { const t = this.trunk(); _e.set(t[0] * D2R, t[1] * D2R, t[2] * D2R, 'YXZ'); _b.makeRotationFromEuler(_e); const x = B.rest[0], y = B.rest[1], z = B.rz || 0, e = _b.elements;",
  "      if (B && DRAWING === this && TB_OK) out.premultiply(_b);\n      else if (B) { TB_OK = DRAWING === this; const t = this.trunk(); _e.set(t[0] * D2R, t[1] * D2R, t[2] * D2R, 'YXZ'); _b.makeRotationFromEuler(_e); const x = B.rest[0], y = B.rest[1], z = B.rz || 0, e = _b.elements;"),
 ("const _root = new THREE.Matrix4(), _b =","let DRAWING = null, TB_OK = false;   // the creature being drawn, and whether _b holds its trunk's turn\nconst _root = new THREE.Matrix4(), _b ="),
 # ---- lifting it off the floor: farther off, looked at every fourth frame
 ("  keepOnFloor() {\n    const S = this.S || {};\n    if (this.dying || S.flying || (S.sink || 0) > 0.001 || S.grounded === false || !this.feet) return;\n",
  "  keepOnFloor(far = false) {\n    const S = this.S || {};\n    if (this.dying || S.flying || (S.sink || 0) > 0.001 || S.grounded === false || !this.feet) return;\n    if (far && this._low !== undefined && ((FRAME + (this.fl4 ?? (this.fl4 = Math.floor(Math.random() * 4)))) & 3)) { if (this._low < 0) { _a.makeTranslation(0, Math.min(-this._low, (this.heightCm || 200) * 0.25), 0); _root.premultiply(_a); } return; }\n"),
 ("    if (low < 0) { _a.makeTranslation(0, Math.min(-low,","    this._low = low; if (low < 0) { _a.makeTranslation(0, Math.min(-low,"),
])
sub('shadow.js',[
 ("    for (const m of hid) m.visible = false;\n","    for (const m of hid) m.visible = false;\n    // (NOTES 444) a creature's shadow is cast by its coarsest mesh: the crowd used to be drawn again, as fine as on the screen, for each map\n    const sw = this.sw || (this.sw = []); sw.length = 0; scene.traverseVisible((m) => { const s = m.userData.shade; if (s && s !== m.geometry) sw.push(m, m.geometry); }); for (let i = 0; i < sw.length; i += 2) sw[i].geometry = sw[i].userData.shade;\n"),
 ("scene.overrideMaterial = om; for (const m of hid) m.visible = true;","scene.overrideMaterial = om; for (const m of hid) m.visible = true; for (let i = 0; i < sw.length; i += 2) sw[i].geometry = sw[i + 1];"),
])
