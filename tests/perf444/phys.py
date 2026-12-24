B='/home/claude/dmh-web/src/'
def sub(f,pairs):
    s=open(B+f).read()
    for a,b,*k in pairs:
        n=s.count(a); assert n==(k[0] if k else 1),(f,n,a[:110]); s=s.replace(a,b)
    open(B+f,'w').write(s)
sub('physics.js',[
 ("  overlapsCapsule(pos, radius, halfHeight) {",
  "  // (NOTES 444) is this patch of floor flat and bare? A square about (x, z), reach out from the middle: its ground height, or null\n"
  "  // if anything stands on it, hangs lower than a creature's head over it, or it is not level\n"
  "  bare(x, z, y, reach, high) {\n"
  "    if (!this.move) return null; let h = null;\n"
  "    for (const [a, b] of BARE) { _v.set(x + a * reach, y, z + b * reach); const q = this.raycastDown(_v, 500, true); if (!q || q.door || q.normal.y < 0.995) return null; if (h === null) h = q.point.y; else if (Math.abs(q.point.y - h) > 0.6) return null; }\n"
  "    _box.min.set(x - reach, h + 1.5, z - reach); _box.max.set(x + reach, h + high, z + reach); return this.move.intersectsBox(_box, IDENT) ? null : h;\n"
  "  }\n"
  "  // a shut door or anything put there since the level was built, within r of a place\n"
  "  doorNear(x, z, r) { for (const D of this.doors) { if (!D.enabled) continue; const b = D.box; if (x > b.min.x - r && x < b.max.x + r && z > b.min.z - r && z < b.max.z + r) return true; } return false; }\n\n"
  "  overlapsCapsule(pos, radius, halfHeight) {"),
])
s=open(B+'physics.js').read(); i=s.index("export class") if "export class" in s else -1; assert i>0
s=s[:i]+"const BARE = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]], IDENT = new THREE.Matrix4();\n"+s[i:]; open(B+'physics.js','w').write(s)
sub('game.js',[
 ("  navOpenAround(x, z, R) {",
  "  // (NOTES 444) the ground height at a place if its walking cell is level, bare floor with room to spare all round, else null. Worked out once a\n"
  "  // cell, a few a frame. On such floor a creature is simply moved along it: the full collision work was a third of what a crowd cost\n"
  "  bareAt(x, z, y) {\n"
  "    if (!this.navW) return null; if (this._bareN !== this.navBlock || this._bareM !== this.phys.move) { this._bareN = this.navBlock; this._bareM = this.phys.move; this._bareH = new Float32Array(this.navBlock.length).fill(NaN); }\n"
  "    const [cx, cy] = this.cellOf(x, z); if (!this.navFree(cx, cy)) return null; const i = cy * this.navW + cx; let h = this._bareH[i];\n"
  "    if (h !== h) { if (this._bareT !== this.time) { this._bareT = this.time; this._bareK = 10; } if (this._bareK-- <= 0) return null; const c = this.cellCenter(cx, cy), q = this.phys.bare(c[0], c[1], y + 60, this.navCell / 2 + 66, 230); h = this._bareH[i] = q === null ? -1e9 : q; }\n"
  "    return h > -1e8 ? h : null;\n"
  "  }\n"
  "  navOpenAround(x, z, R) {"),
])
sub('enemies.js',[
 ("      } else {\n        // big bodies walk on a slimmer, shorter capsule",
  "      } else if (wasG && !this.launched && !this.isBoss && this.radius <= 66 && this.half <= 112 && this.vel.y <= 0 && this.onBare(dt)) return this.faceWay();   // (NOTES 444)\n"
  "      else {\n        // big bodies walk on a slimmer, shorter capsule"),
 ("    const sp = Math.hypot(this.vel.x, this.vel.z);\n    if (sp > 30) this.yaw = Math.atan2(this.vel.x, this.vel.z);\n  }\n",
  "    this.faceWay();\n  }\n"
  "  faceWay() { if (Math.hypot(this.vel.x, this.vel.z) > 30) this.yaw = Math.atan2(this.vel.x, this.vel.z); }\n"
  "  // standing on level, bare floor and stepping to more of the same: just go there\n"
  "  onBare(dt) {\n"
  "    const G = this.game, x = this.pos.x + this.vel.x * dt, z = this.pos.z + this.vel.z * dt, h = G.bareAt(this.pos.x, this.pos.z, this.pos.y); if (h === null || Math.abs(this.pos.y - this.half - h) > 5) return false;\n"
  "    const h2 = G.bareAt(x, z, this.pos.y); if (h2 === null || Math.abs(h2 - h) > 0.6 || G.phys.doorNear(x, z, this.radius + 4)) return false;\n"
  "    this.pos.x = x; this.pos.z = z; this.pos.y = h2 + this.half; this.vel.y = 0; this.grounded = true; this.groundY = this.pos.y - this.feetOffset; this.belowT = 0; this.inT = 0; return true;\n"
  "  }\n"),
])
