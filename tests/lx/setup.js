window.__lx = (o) => {
  const g = __dmh, T = __THREE, G = __lxG, R = g.renderer, cam = g.camera, scene = g.scene || g.world.scene;
  cam.updateMatrixWorld();
  const tgt = cam.position.clone().add(cam.getWorldDirection(new T.Vector3()).multiplyScalar(o.reach || 500));
  if (!window.__lxSrc) { const src = []; scene.traverse((m) => { const u = m.material && m.material.uniforms; if (!u || !u.uGlow || u.uGlow.value <= 0) return; for (let a = m; a; a = a.parent) if (!a.visible) return;
      const add = (p, c, s) => { if (s > 300) return; if (src.some((q) => q.p.distanceTo(p) < 70)) return; src.push({ p, c, s }); };
      if (m.isInstancedMesh) { const M = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), c = new T.Color(); for (let i = 0; i < m.count; i++) { const p = new T.Vector3(); m.getMatrixAt(i, M); M.premultiply(m.matrixWorld); M.decompose(p, q, s); if (m.instanceColor) m.getColorAt(i, c); else c.set(1, 1, 1); add(p, u.uColor ? c.clone().multiply(u.uColor.value) : c.clone(), Math.max(s.x, s.y, s.z)); } }
      else { const p = new T.Vector3(); m.getWorldPosition(p); if (u.uColor) add(p, u.uColor.value.clone(), 10); } }); window.__lxSrc = src; }
  const near = window.__lxSrc.slice().sort((a, b) => a.p.distanceTo(tgt) - b.p.distanceTo(tgt)).slice(0, 8);
  for (let i = 0; i < 8; i++) { const s = near[i]; if (!s) { G.lxPos.value[i].set(0, -1e5, 0, 1); continue; } G.lxPos.value[i].set(s.p.x, s.p.y, s.p.z, o.rad || 560); const mx = Math.max(s.c.r, s.c.g, s.c.b, 1e-3), k = (o.pow || 0.9) / mx; G.lxCol.value[i].set(s.c.r * k, s.c.g * k, s.c.b * k); }
  G.lx.value.set(o.l || 0, 0, o.b || 0, o.m || 0);
  if (o.s) {
    if (!window.__lxRT) { const rt = new T.WebGLRenderTarget(2048, 2048); rt.depthTexture = new T.DepthTexture(2048, 2048); rt.depthTexture.type = T.UnsignedIntType; window.__lxRT = rt; }
    const rt = window.__lxRT, W = o.span || 1500, sc = new T.OrthographicCamera(-W, W, W, -W, 10, 8000); sc.position.copy(tgt).addScaledVector(G.sunDir.value, 4000); sc.lookAt(tgt); sc.updateMatrixWorld(); sc.updateProjectionMatrix();
    const hid = []; scene.traverse((m) => { if (!m.isMesh && !m.isPoints && !m.isLine) return; const u = m.material && m.material.uniforms; if (m.visible && (!u || !u.sunDir || (u.uGlow && u.uGlow.value > 0))) { hid.push(m); m.visible = false; } });
    G.shMap.value = null; R.setRenderTarget(rt); R.clear(); R.render(scene, sc); R.setRenderTarget(null); for (const m of hid) m.visible = true;
    G.shMap.value = rt.depthTexture; G.shMat.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse); G.lx.value.y = o.s;
  }
  // bloom: lights bleed a soft halo into what is around them (bright pass, two blurs at quarter size, added back)
  if (!g.__r0) g.__r0 = g.render.bind(g);
  if (o.g) {
    if (!window.__lxPost) { const w = R.domElement.width, h = R.domElement.height, mk = (W, H) => new T.WebGLRenderTarget(W, H, { minFilter: T.LinearFilter, magFilter: T.LinearFilter });
      const quad = new T.Mesh(new T.PlaneGeometry(2, 2), null), cam2 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc2 = new T.Scene(); sc2.add(quad); quad.frustumCulled = false;
      const M = (fs, u) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: fs });
      const P = { A: mk(w, h), B: mk(w >> 2, h >> 2), C: mk(w >> 2, h >> 2), D: mk(w >> 3, h >> 3), E: mk(w >> 3, h >> 3), quad, cam2, sc2 };
      P.bright = M('uniform sampler2D t; varying vec2 v; void main(){ vec3 c = texture2D(t, v).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.78, 0.98, l), 1.0); }', { t: { value: null } });
      P.blur = M('uniform sampler2D t; uniform vec2 d; varying vec2 v; void main(){ vec3 c = texture2D(t, v).rgb * 0.227; c += (texture2D(t, v + d * 1.38).rgb + texture2D(t, v - d * 1.38).rgb) * 0.316; c += (texture2D(t, v + d * 3.23).rgb + texture2D(t, v - d * 3.23).rgb) * 0.07; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, d: { value: new T.Vector2() } });
      P.mix = M('uniform sampler2D a; uniform sampler2D b; uniform sampler2D c; uniform float k; varying vec2 v; void main(){ vec3 s = texture2D(a, v).rgb, g = texture2D(b, v).rgb * 0.6 + texture2D(c, v).rgb * 0.9; gl_FragColor = vec4(s + g * k, 1.0); }', { a: { value: null }, b: { value: null }, c: { value: null }, k: { value: 1 } });
      window.__lxPost = P; }
    const P = window.__lxPost, pass = (m, to) => { P.quad.material = m; R.setRenderTarget(to); R.render(P.sc2, P.cam2); };
    g.render = () => { const st0 = R.setRenderTarget.bind(R); R.setRenderTarget(P.A); R.setRenderTarget = (t) => st0(t || P.A); try { g.__r0(); } finally { R.setRenderTarget = st0; }
      P.bright.uniforms.t.value = P.A.texture; pass(P.bright, P.B);
      const bl = (src, tmp, dst, px) => { P.blur.uniforms.t.value = src.texture; P.blur.uniforms.d.value.set(px / tmp.width, 0); pass(P.blur, tmp); P.blur.uniforms.t.value = tmp.texture; P.blur.uniforms.d.value.set(0, px / dst.height); pass(P.blur, dst); };
      bl(P.B, P.C, P.B, 1.0); bl(P.B, P.E, P.D, 1.0); bl(P.D, P.E, P.D, 1.6);
      P.mix.uniforms.a.value = P.A.texture; P.mix.uniforms.b.value = P.B.texture; P.mix.uniforms.c.value = P.D.texture; P.mix.uniforms.k.value = o.g; pass(P.mix, null); };
  } else g.render = g.__r0;
  return [window.__lxSrc.length, near.length];
};
'ok'
