# 40-room Descent build (in progress)
- Engine done: world.chunk + showChunk(i) (only current arena drawn), arenas on a 7-col grid (SP 13200), N_ROOMS from ROOM_DIMS, descent.order = 16 random of N_ROOMS, bosses at arena N_ROOMS, N_ROOMS+1.
- Rooms 0-7 in src/descent_rooms.js (craftRoom switch). Rooms 8+ come from EXTRA = ROOMS_A..D in src/descent_rooms_{a,b,c,d}.js: each { theme:{name,floor,floor2,wall,trim,glow,lamp,fog,sh}, dims:[hx,hy,H], wall:{panel,hang,corner,c1,c2,glow,n}, build(K,Q,P) }.
  Q = kit (descent_rooms.js: hit/solid/deco use BASE z; plat, platOct, lowWall, crate, barrel, ring, slabs, tall, L). P = props (descent_props.js).
  wall.panel: niche|window|pipes|banner|shelf|bars|planks|arch ; hang: lamp|chain|spike|vine|cloth|star ; corner: crates|rubble|barrels
- Rules: keep clear the strip within 450 of both end walls for x in [-1300,2700]; wall guns at (+-hx, +-500); doors at (0,+-hy); nothing solid on side walls; raised things via plat (stepped) only.
- Planned 32 themes: Clockwork Hall, Sunken Library, Ash Chapel, Meat Locker, Bone Orchard, Big Top, Pump Station, Crystal Cavern | Fungal Grotto, Sewer Junction, Powder Magazine, The Vault, Opera House, Cell Block, Glasshouse, Observatory | Apothecary, Armory, Magma Chamber, Warehouse, Throne Room, Bathhouse, Feast Hall, Salt Mine | Webbed Den, Scrapyard, Stables, Hall of Statues, Cistern, Sand Tomb, Distillery, Toy Workshop
- Tests (/home/claude/dmh-test): chk.json (spawns/stations reachable, uses arenas 0..N), nav2.json (__room(i)), mkrv2.py + grid.py (stills), boss.json, tip.json, d8.json. Tests must call g.world.showChunk(i) after setting D.arena.
- Publish: artifact slug e5dd3f5c-743a-43c6-a567-a73ae54acbe6 (base_version = last publish; latest 1795559179-67dc, commit 05d7c52), then tar-copy to /home/claude/spin-shot, cp dist to docs, commit with attribution, push.
- checkpoint: 24 rooms published (version after 1795543090-ef45: see last publish), rooms_a + rooms_b done. Remaining: rooms_c (Apothecary, Armory, Magma Chamber, Warehouse, Throne Room, Bathhouse, Feast Hall, Salt Mine), rooms_d (Webbed Den, Scrapyard, Stables, Hall of Statues, Cistern, Sand Tomb, Distillery, Toy Workshop)
- rooms_c, rooms_d written (all 40 exist). If a room errors at build: missing helper in its destructure list. boot2.py prints first console errors.
- DONE: all 40 rooms published (artifact version 1795546xxx after 1795545064-4414) and pushed.
- DEEP REVIEW (user asked rooms 8-39 be brought to standard of first 8): upgraded P.gear, P.column bands, dressWall motifs (pilasters, dentils, richer panels). Reviewing rooms with mkdeep.py <rooms> (4 views/room -> grid.py -> out/gridN.png), fixing per room. Progress noted below.
- Deep review DONE and published (after 1795546172-14f0). NOTE: stills must sim ~200 steps in a room before shooting or the previous room's palette shows (mkov.py does this).
- AUDIO: all non-gun SFX resynthesised by tools/sfx (core.py, parts.py, sounds_a/b/c.py, check.py, calib.py, build_all.sh). src/audio_trim.js is generated. S_ShellDrop/S_HullDrop and guns/ untouched. Published + pushed.
- WEAPON SIGNATURES (in progress): src/signatures.js = one signature per gun (SIG[name]: name/short/text/play/fav/aff/proc + hooks shot/pre/crit/post/kill/reload/tick/hud/after, and params ric/chain/pierceGain/flameEnd/bounceGain/sawBounces/selfLaunch/fullMulti/critCap/critAdd/noCrit/mag/sheet/spread/rate). player.js: shotCtx `C` set in fireWeapon, carried on projectiles as P.sx; dealDamage calls hooks; recompute applies sig.aff; runProcs uses sigProc; sigTick/sigDeath global. hud.js shows sig line at y-150; craft.js shows .sig box + "suits" chips. Backups /tmp/player.bak. TODO: per-gun test (sig.json), tip.json, d8.json, publish over 1795553398-3434, push.
- SIGNATURES DONE + published + pushed. Tests: mksig.py <out.json> <gun ids> (damage on dummies with/without rule via globalThis.__nosig, kill run), sigf.json (functional checks per mechanic), sigui.json (workbench + HUD stills). __sim(n,{right:1}) moves the player. Dummies must finish emerging before near()-based effects see them. Balance is by measurement on dummies only; noisy (+-15%).
- 25 ODDITIES added (weapons 30-54, cls 'Oddity' mostly, mode 'Special'): rules in src/signatures2.js (SIG2 merged into SIG; sig2Tick/sig2Amp/sig2After global), helpers src/sigkit.js. New hooks: fire/free/ammo/can/charge/rkey/hurt/bar/snd + projectile pTick/pHit/pWall/pEnd/pGone (entities.js; P.sx = shot ctx, P.stuck, P.spin, projectiles.kill). content.json fields: pk (projectile kind), cont (continuous). Models in guns.js (cases before default), FEEL_GUN entries flagged odd:true => spec.SightExact: ADS eye height = Sight exactly (auto top-of-centre-line is wrong for wide flat tops) and hideAds parts are skipped. Keep Sight >= visible top + ~2 (more for parts near the muzzle).
- Tests: rev4.py <tag> <ids> (side, 3/4, in hand, aimed sheet -> /tmp/r4_<tag>.png), fp.py, sigg1/2/4.json (functional; NOTE player drifts between tests, so run suspicious ones alone), gall55.json (all 55 fire/aim/reload via real input), world.json (trap/box/rods still).
- Melee: two-handed hafts (bat, sledge, shovel) now right hand on top, left at the butt (viewmodel mTwoDrop); katana unchanged.
- PENDING (user asked): replayability hook for the Descent. Proposed 'Notches + Ante' (per-weapon completion grid, opt-in stakes, exclusive part per gun, daily descent); waiting for the user's go-ahead before building.
- CHARACTER CREATOR (2026-11-24): src/headkit.js = sculpted head per `jaw` id (FACES: oval square round narrow heart strong soft gaunt diamond), fz(x,y)/fx/pt/domeY place things on the skin, shell({k,kin,a0,a1,top,bot,fall,lift}) makes hair/stubble/bandana/mask sheets (pl([[angle,y]...]) for hairlines), tube() for cornrows. character.js: body from frame (body: regular|fem, f) + 10 sliders (cosmetics.js SHAPES; look.shape, -1..1; chest/rear/groin default -1 = none). Limbs: `sl`/`up` groups scale with length, `wr`/`ft` carry hand/gun/boot; boots are in ankle space (y 0 ankle, -21 ground). Bust helpers vband/hband/bz lay outfit strips over the chest. Hats: origin y 42 on head (open ones in a map). bodyStats(look) -> player.body {reach,spread,jump,dash,speed,health,hit,evade}; player.setBody(look) at run start. Look string: 23 slots + '|~' + 10 letters (a..u). FACE_PRESETS. Non-human bodies and 'andro' removed; facial hair is slot fhair (old face stache/beard migrate).
  Tests: cc.py <tag> @file.js (one sheet -> /tmp/cc_<tag>.jpg), cc2.py <tag> @file.js (array of sheets), window.__charSheet(base, slot, view, cols) views head|face|side|rear|torso|legs|full, window.__lookSheet([{label,look,yaw,view}], cols, cw, ch); cb1/cb2.json (stats), ccui.json (creator UI), fpb.py (first-person by body).
- DESCENT PROGRESSION: src/deeds.js (DEEDS, EVO_NEED 30/90/180/300, TEMPERS, ATTUNES). No money in Descent (addMoney no-op, spend true). P.boxRolls per room. Guns evolve via player.creditKill/evolve (S.evoK). descent.reward() ascends top-damage gun not yet marked on this difficulty (Meta.asc/ascend/ascPick/carry/keepsake). Recycler/reroll/banish in craft.js. W.cash guns (Gold Rush, House Edge) kept out. Tests dd1.json, dd2.json (__meta.Meta.*; ?test has unlockAll on so every deed reads as earned).
- Published 1795563415-645e, pushed 9d396af.
- Progress screen has RESET PROGRESS (two presses; Meta.reset + reload). Test rst.json.
- FACE STYLE PROTOTYPES (not live): src/proto_head.js (TEST only, window.__proto(char, 'A'|'B'|'C'|'D', look); __lookSheet entries take post:'B'). Sheet script /tmp/s_p.js -> cc.py proto. User asked for less cartoony, truly sculpted faces; awaiting their pick.
- GNOMES (2026-11-24, replaces the humanoid heads; headkit.js and proto_head.js deleted): character.js head = skin ball + ears + nose (slot nose, blush) + beard group (slot beard; tilted to lie on the chest, more for a poncho) + moustache (stache) + hair under hat (hair) + hat at head y 21 covering everything above the nose. Gnome hats use cone(h, n, r0, r1, bend(i), p0, col) (segments up a leaning spine, returns tip {p,q}), brim(), scatter() for spots/stars/patches; old hats reuse their code with HA/HB colours. Slots now: tone hair haircol outfit legs boots gloves hat face neck shoulder waist back hatcol hatpat hattip nose blush beard stache. SHAPES: arms legs weight (stat) head hatH hatF brim nose beardL beardW (each has a page). Legs base 0.64, arms 0.88. Sheets: /tmp/s_g1.js, /tmp/s_g2.js via cc.py.
- FITTED PARTS (dressGun in guns.js) rewritten: ray probes top/bot/side/front on the built gun (gun.updateWorldMatrix(true,true) first: the gun's parent is scaled 0.31), ring(x) = section round the bore, collar/stud/flank/mount helpers, mag pieces in MagRoot's frame, pieces attach() to the group of the mesh they sit on, top pieces go in adsHide on SightExact guns. Contact test: set window.__dressCheck=[] before a build, failures are pushed as 'Gun:tag'. Tests: /tmp/s_chk.js (55 guns x 18 parts x1/x4 via cc.py), /tmp/s_chk2.js (all parts x1/x3/x6 + sheets via cc3.py), dg.json (live first person, fire/aim/reload). window.__gunSheet([{def,cores,yaw,pitch}]).
- 2026-11-25: BENCH PARTS NO LONGER CHANGE THE GUN MODEL (dressGun call removed from viewmodel build; dressGun still exported). Evolution carries the visuals: tier IV added (TIER_PAL[4] white-gold/pearl/teal, TIER_GLOW[4] cyan; setWeapon/displayModel use Math.min(4, tier)); all 25 oddities have tier I-III cases in guns.js vault tier switch. __floatScan clean tiers 0-4. Sheet: /tmp/s_ev.js.
- Reward-claim glitch fixed: craft.js had its own @keyframes cpop (scale 16 fade) overriding index.html's claim popup cpop. Renamed benchpop / claimpop.
- GNOME FACE REWORK: character.js sweep(p, c, pts, rads, {ref, cap}) = smooth swept oval-section body (cached in geo by key). Noses = sweep + nostril wings + nostrils (nose sits lower with bigger nose slider; NC rosier than skin so it reads in toon shading). Beards = mass(K) knots [y,z,halfW,halfD] + lock() strands + sideburns flat on face; curly = puffs + CURL coils; braid = leaning lobes; bz(y) straightens beards below a poncho; cap(L,k) keeps long beards off the ground. Moustache sweeps (pale hair: beard shaded down, moustache bright). Hair: tufts/braids(plait helper, over the chest)/pigtails/long/pony rebuilt. Test hooks: window.__buildChar, window.__faceSheet([{label,look,yaw,dist,dy,up}]) frames heads like the NOSE AND BEARD page. Sheets: /tmp/s_nb.js, /tmp/s_nb2.js, /tmp/s_hr.js, /tmp/s_hr2.js, /tmp/s_bo.js, /tmp/s_cu.js (cc3.py).
- 2026-11-25 (2): BEARDS/HAIR AS SHELLS. character.js shell(p, c, key, nu, nv, F(u,v)->[x,y,z,nx,ny,nz,thick,shade]) builds one closed carved piece (front + shallow back, zero thickness at the edge), vertex-coloured grooves via matV (render.js toon shader now multiplies vertex colour when USE_COLOR). headPt(th, y, lift) = point on the head egg. Beard styles = table ST0 {L, W width profile, T thickness profile, N locks, hem(u), A groove depth, S hem scallop, curly}; top edge under the nose rising to the brim at the ears (top(u)), blends from the face to a curtain on the chest (wraps back 17u^2). Moustache z pushed in front of the beard via frontZ() over the shell's front points. Hair = skirt() under the brim (y 20.6) from behind one ear round the back; nape(side, mid) lengths; long hair hangs (hang=true). Braids/pigtails start behind the ears. Nose wings/nostrils and potato lump removed; button nose spine fixed. __faceSheet takes noArms (doesn't hide raised preview arms). Sheets: /tmp/s_bc.js /tmp/s_pf.js /tmp/s_ns.js /tmp/s_hr3.js /tmp/s_fin.js /tmp/s_hats.js.
- 2026-11-25 (3): SOFT HATS. character.js clothTube(p, key, spine, radAt, colAt, edges) = smooth parallel-transport swept cloth (vertex colours, crisp colour edges via doubled rings, soft creases inside bends, closed tip); returns {p tip, surf(s, dir)->{p,n}} for things sewn on (n includes the taper). clothRing(p, key, profile[[r,y]], closed, colAt, mod) = lathe with vertex colours/waves/ribs (brims, knit cuffs, beanie). Hat cone() keeps its old (h, n, r0, r1, bend, p0, col) signature and builds via clothTube; band pattern painted + buckle via surf. Gnome hat spike flaps removed; brim = felt roll with wavy edge; wizard brim droops/waves; stocking = knit cuff + tip flop capped so it never loops over the face; beanie = ribbed crown + folded cuff. NOTE: toon shader transforms normals by modelMatrix, so non-uniformly squashed spheres shade like beads - use real flat geometry (cyl discs) for flat decals. Sheets /tmp/s_sh.js /tmp/s_sh2.js /tmp/s_sh3.js /tmp/s_allh.js.
- 2026-11-25 (4): CLOTHING. character.js: TPROF torso profile + torsoAt(ph, y, lift) (superellipse SUP 2.6, numeric normal), torsoPh(x, y); cprof() cubic profile; wrapSurf(p, key, ys, S, pt, colAt) round surfaces with vertex colours; rowsOf(a,b,step,edges) doubles rows at colour edges. Inside buildCharacter: torso(top, colAt, edges), panel(key,c,y0,y1,xr(y),th,back,lift), strip(key,c,path,w,th,back,lift), wrapPanel(key,c,y0,y1,xo(y),th,colFn) (coat/vest wrapped round from a front opening), pin()/disc() for flat things, lapels/pocket/placket/collar. Things laid on a coat/vest use lift ~1.5. Coats/vests stop at y 10.6 (above the belt; tails hang from y 9 under it). Poncho = wrapSurf with folds + diamonds + fringe; coat tails = two shells split up the back. Sleeves = clothTube (open end, elbow fold mod, bands). Neckwear rebuilt on the torso (neckBand, hang strips, onShirt lift). Cape = cloth shell on R.cape pivot. shell(c=null) takes per-vertex hex in f[7]. Build cost 12-150 ms uncached, ~1 ms cached. Sheets /tmp/s_oc.js /tmp/s_out.js /tmp/s_ow.js /tmp/s_nk.js /tmp/s_bk.js /tmp/s_cape.js /tmp/s_fin2.js.
- 2026-11-25 (5): TROUSERS + BOOTS + SHADER. Trouser legs = clothTube in `up` (open end; tucked vs hem profiles; knee fold mod; hem band), legAt/legPanel/legDisc lay seams, stripes, knee patch, studs, chaps (+fringe) on the leg. Boots: shaft() = clothTube sized by needR() to contain the trouser at every height (tall boots min(23, 0.6*legLen), spur min(18, 0.52*legLen)); vamp() = sweepAB foot (ankle->heel->instep->toe, floor-clamped, toe cap colour, pointed for spur); sole() = sweepAB oval following the foot outline; sneaker rim line likewise. Mushroom cap = clothRing lathe with flat disc spots. render.js toon vertex shader now uses normalMatrix (view space) turned back to world for non-instanced meshes, so non-uniformly scaled primitives shade correctly everywhere. Sheets /tmp/s_leg.js /tmp/s_boot.js /tmp/s_mu.js.
- 2026-11-25 (6): HANDS + SHOULDERS. Hands = sweepAB palm + 4 curled fingers + thumb (loose fist, palm facing in, IN = -s); boxing = sweepAB mitt + thumb lobe + laces; glove cuff = clothTube flaring over the sleeve cuff; gauntlet (long) = clothTube up the forearm; wraps = elliptical bands on wrist and knuckles. Shoulder caps (patch, spikes, pauldron, fur) = clothRing hugging the shoulder ball (capP/capAt/RX/RY, group capG tilted -s*0.5 outward), rim tori; epaulette board in the capG group, fringe in arm space via g.matrix; crow/parrot = sweepAB body, wings, tail, beak + head ball, eyes, feet; lantern = base/post/frame/glass/cap/bail; roll = cylinder + spiral end tori + straps. __faceSheet accepts dx. Sheets /tmp/s_hand.js /tmp/s_bird.js /tmp/s_gh.js.
- 2026-11-25 (7): SCULPTED GUN FURNITURE. guns.js module helpers: sweepSide(c(t)->[x,z], sec(t,a)->[halfAcross, halfInPlane], n superellipse, M, S, t0, t1) (flat ends), sweepPath(pts3D, r(t), S, M, flat(t)) (round ends, optional flattened section), sculptGeo(key, build) (gun->view coords, wound out, cached, geometry.userData.sculpt = key), cprofG. In buildGunWith: sculpt(key, build, col, glow) via vm.Mesh(parent, geo, col, glow, pos) (new ViewModel method). grip(): sculpted, flat sides at the old width (panels sit on them), palm swell at the back, 3 finger grooves at the front, tucks in where it enters the frame, darker butt cap. stock(): sculpted, flat sides at full width (n 3.4), wrist eases to 0.88, spacer + rubber pad cut to the butt, pad screws, swivel, collar; sets lastStock.plate(col, th) for a butt plate cut to the outline (Quarter Horse brass). hose() = one smooth sweepPath. Boomerang (Come-Back Kid mag) = flattened sweepPath with painted tips; Lariat coil = helix hose; Bullwhip handle = round plaited sweepSide + ferrule. Gun shader now uses normalMatrix too. Tests: window.__sculptGapScan(def, tier) (things set against sculpted stock/grip that float off or sink into its real surface; skips parts touching other parts; Sidewinders twin confuses it), /tmp/s_gap.js, /tmp/s_gt.js /tmp/s_gt2.js (rear: zoom option in __gunSheet), /tmp/s_org.js. Known pre-existing: Copperhead mag window inside grip, Quarter Horse saddle ring.
- 2026-11-25 (8): CUSTOM FURNITURE. viewmodel Ext options round (bevelSegments 4: edges rounded over) and soft (softCorners(pts, r): outline corners rounded by up to r). Applied (round: true, soft: 1.2) to the non-metal custom stocks: Gold Rush, Stampede, Widowmaker, Dynamite Dan, Frostbite Beam, Buzzsaw, Thunderhead, Black Cat, Jack-in-the-Box, Wrecking Ball, Lariat, Loaded Dice, Hocus Pocus; fore grips: Copperhead, Back-Alley, High Striker, Tilt flipper; tier cheek pieces Stampede/Long Rider (soft 0.6). Steel stocks (Railroad Spike, Hellfire Hose, Gusher), magazines and machined parts stay crisp. Sheet /tmp/s_cs.js.
- 2026-11-25 (9): GUN COLOUR GRADE. viewmodel gunGrade(color, glow): applied in Part/Ext/Mesh only while this.grading (set around buildGun in build), so hands/skin/melee untouched; glowing parts skipped. Saturation compressed above 0.24 (x0.42), bright pastels deepened, magentas lean rose, 7% warm grime. Gold (metal>=0.6, hue .07-.17) keeps more saturation, hue warmed toward .118, no grime. Tier trim gold tagged metal 1. PAL steel less blue, brass aged, red deeper. Tier III accent lerp to white 0.1 (was .25), tier IV accent lerp to teal 0x2a7480 0.3 (was cyan .35). Sheets /tmp/s_all.js, /tmp/s_tg.js.
- 2026-11-25 (10): DESCENT SCULPTED PROPS. world.js: shapeId(key, build) registers a cached sculpted geometry (built in UE coords, vertex colours) as a new GEOS entry; world.Shape(key, build, center, rot, color, scale) instances it (no collision: props add their own hit/Solid). Shapes render double-sided with vertex colours. render.js toon: instanced normals divided by scale^2 (stretched instances shade true, all maps), and normals flipped on back faces. src/propkit.js: Geo with surf/fan/tube/lathe (runs of one colour smooth, colour change = crisp edge)/blob (superellipsoid + warp)/place/map. src/descent_shapes.js: banner, rug, barrel, cushion, blanket, awning, hay, deadTree, mushroom, statue, chain, vine, web, curtain, valance, canopy, bunting, webSheet. Used in descent_props (banner, rug, bed, throne cushions, hay, deadTree, statue, mushroom (one shape per kind, scaled), stall awning), kit barrel/chain, dressWall (banner panels, hung cloth, chains, vines (2 lengths stretched), corner barrels), Big Top (canopy + bunting, hang none), Opera House (curtains with tie-backs, swag valance), Webbed Den (webSheet). Test hooks: window.__shapeSpots(prefix), window.__worldSheet([{chunk, at, look, fov, label}]). cc4.py <tag> <js> <query> (cc3 with a URL query), cc5.py/shot_old.py run against /tmp/oldsite (previous build). Perf: avg draws/room 7 -> 12 (worst 36), avg tris 90k -> 117k. d11.json is stale (chest index) on old build too; /tmp/dall.json visits all 42 arenas.
- 2026-11-25 (11): SCOPE FIX: commit 37830c5 had dropped `if (this.adsHide) this.adsHide.visible = this.aimA < 0.8;` from ViewModel.tick, so every scope's tube/caps filled the eyepiece while aiming (27 of 37 optic gun/tier combos blocked; snipers use the full-screen scope so were fine). Restored after tickFlyers. Test: /tmp/scopeaudit.json casts a 5x5 cone of rays from vm.camera while aimed for every optic gun x tier; expect 0/25 everywhere. DRAGON'S BREATH: tier II wings removed (user disliked the side flames), replaced by a brass pilot-light feed under the barrel with two clamps and a blue glow tip. DESCENT SOLIDS: world.recordProps (set per room in map_descent) records draw + collision bounds; world.solidify(ch) after dress() adds a nav-blocking Solid for every non-shape, non-glow, non-ring piece with footprint >=40, height >=40 in the body slab (floor+20..floor+170), bottom within 150 of the floor below it, fill >=0.45 (skips slanted beams), and <60% already inside collision. ~2000 bodies over 42 rooms; stations (spawn/bench/chest/box/exit) checked clear; records freed per room. Small mushrooms (h<260) get a full cap-sized body. world.solidified lists them; world.roomNames[i]. ?scan=1 keeps the records. /tmp/s_solv.js draws them as red boxes.
- 2026-11-25 (12): DESCENT-FIRST PROGRESSION. Lobby defaults to the Descent (Meta.map() returns -1 until a map is picked after this change: S.mapPick2). RANKS (meta.js) rewritten: 31 ranks; rewards = 25 oddities (commonest first) + machines {compressor r2, showcase r5, recycler r9, fortune r13, fusion r17} + 3 skins; STARTERS all open; challenges no longer lock guns. Meta.machineOn(id)/machineRank(id). deeds.js now MACHINES/machine() (old deeds bless/roll2/eye/recycle/reroll/banish/keep removed incl. keepsake UI). cores.js: Pressed X (x1.5, counts ceil, noDrop) + 6 FUSIONS (fx 'Fuse', U.fuse 'a+b', Epic, noDrop) with BLADE entries; player.fuseProc/tickFuseZones (steam, cloud zones in P.fzones), boilT/shatterT death hooks. player: compress, scrapOf/makeCost/scrapPart/makePart (scrap 1/2/4/8, cost 4/8/16/32), fortuneReroll/fortuneTrade (P.fortuneUsed reset per room in descent.open). Compressor station (interact type 'Compressor', craft mode 'press') every 3rd room beside the bench. Showcase: box.prize2 + B.pick by gaze. Sig affinities halved at load (signatures.js). Wall guns removed (World.WallBuy no-op; Descent no longer places them). Ammo box: P.ammoReady 90s. Gunslinger cd 40. Sniper starts + Widowmaker; Brawler katana. ENGINEER: ShoulderTurret (turret.js; TURRET_TYPES sentry/scatter/tesla/flamer; turretStats from P.turretCores), cls cd 30, 10s out; craft TURRET tab (onTurret) with type picker (.tt). dg.json now needs &map=0 (dg0.json). /tmp/mach.json, /tmp/mach2.json, /tmp/tur.json test machines/bench/turret.
- 2026-11-25 (13): 38 UNLOCKABLE PARTS (cores.js, after Whetstone / before passives; icons in a K map before the pressed-symbol loop). Stats appended to STATS in data.js (StatusTime..Lantern). Locked via RANKS[].parts -> lockedUps; rollCore/rollCoreAt/rollPassive/makePart/recycler list skip Meta.upgradeLocked. Batches of 5 at ranks 3,6,8,11,14,18 and 4 at 22,26 (Ranch Hand, Trailblazer, Regulator, Outrider, Desperado, Gravewalker, Gravedigger, Deep Walker). Hooks in player.js: ridersOnHit (from dealDamage after takeHit), tetherShare (dealDamage + enemy DoT), ridersOnKill (after buildKill), Catalyst in creditKill, Bank Shot in fireHitscan wall branch (C.banked guard), BlastStun in explodeAt, Undertow = wells entry with dmg 0, Heat Sink heatSink() 0.25s throttle, Conductor in Chain case (+1 jump, carries burn/bleed, sets shockT), Quick Swap swapGuardT/swapBoost (proc chance x2 for 3s), onDashBuffs (Kinetic, Ember Dash gzones, Smoke/Decoy -> P.lure read by net.targetOf), afterHurt (Backlash, Last Stand), body-buff reductions in receiveDamage, Grounding Rod cap, staticLanding (slAir flag / wrEnd), tickBodyBuffs (Frost Wake, Holster Loader Q.holT, Bloodbank, Heat Shield, Lantern, tether arcs), onRoomClear (Quartermaster; called from descent.clear and the net path). maxSlots is now a getter: slotBase + ExtraSlot (weapons array has 4). Enemy statusK() for Lingering. Test: /tmp/buffs.json.
- 2026-11-25 (14): UI POLISH. index.html ends with a "polish layer" CSS block (:root tokens --panel/--gold/--line/--edge/--scrim; menu windows solid + box-shadow 100vmax scrim; button hover/active/focus-visible; settings two-column .pcols/.psec; progress .tg reward tags + .pc.next; title .tfoot rank line from progBadge()). Settings: SET_GROUPS + fmtSet in main.js (%, degrees). Progress rw() uses rewardTags(), no "Locked" label. Lobby lists The Descent first. craft.js: short header hints with <kbd>, quieter panels (accent bar instead of loud outline) for recycler/press, evolve heading on one line. hud.js: bottom vitals/weapon y = H-92*S (was 64, labels clipped), pip/evolve labels bigger, minFs 13, room banner/tips/toasts/"nothing can touch you" hidden while a menu/craft/pause is open (busy flag; banner is ended), toasts wrap in a 27%W column, inventory empty-state moved below the suit row, Descent death card shows ROOM and PARTS instead of PURSE. Screenshot tour: dmh-test/tour.py <prefix> [W H] -> out/tour/.
- 2026-11-25 (15): BOSSES. descent.js BOSS_HP = [2.3,2.5,2.7,2.9] by tier (was flat 1.4), +60% per extra co-op player (was +0.5 flat), twin gets 0.72 of it. bossx.js: hitX no longer returns 0 during phaseT; phaseT 2.4 -> 1.4 (a roar you can shoot through); each act: scale x1.07, speed x1.08, hitstop 0.3, explosion, sets hud.bossAct (replaces the act banner). enemies.js takeHit: ward multiplies by 0.3 instead of returning 0 (Titan, Leviathan). hud.js drawBoss rewritten: 980*S bar with plate, chip trail (bossTrail drains 0.45/s after 0.5s without hits), ACT n + act name, name only (no title). drawBossCards: bossIntro (auto when game.boss changes; letterbox, BOSS / name / title / desc, 4.2s), bossAct (2.6s), bossDown (4s, set in game.js on the last piece's death with hitstop 0.8 + 5 explosions). Cards cancel each other and the room banner. Burst gate (10% max HP per second, then 30%) unchanged. Test: /tmp/boss.json.
- 2026-11-25 (16): REWARDS + SHAKE. meta.js: CLASS_META rewards = renown 500/1500/4000; ACHIEVEMENTS lose upgrades/skin, gain renown (blades kept: Katana, Shovel); RANKS lose skin; map 'h:' milestone pays renown 500 (heirlooms retired: lobby HEIRLOOM row and run-start handover removed). Renown paid on claim via payClaim(). Meta.skin() now derives first-person hand colours from look (gloves a/b, else skin tone; sleeve/stripe from outfit). Hands tab removed (SKINS kept only as data). data.js CUT += Twin Mount, Remote Detonator. player.js chestOffers skips moneyOnly() buffs in the Descent. Shake: addShake merges asks within one step (game.stepN) at the max, diminishing toward CAP 1.2 (was 1.6, additive); decay uses game.rawDt (unscaled by hit-stop) and is faster when high; camKickVel clamped ±70; fovKick capped 8; game.step cuts chained small hit-stops after 0.3 s (hsRun). Tests: /tmp/shake2.json (stress), /tmp/prog.json.

## (17) Class sets, Descent challenges, attack motions, room plans
- Class rewards are 3-piece cosmetic sets (gunslinger gambler/duster/quickdraw; brawler flatcap/knuckles/singlet; engineer welder/apron/toolpack; sniper boonie/ghillie/spyglass; bomber blasthood/quilted/keg) + renown. Claims set stat `claim:<key>`; cosmetics unlock on those stats.
- Challenges regrouped: Combat / The Descent / The Workshop / Survival. New parts as challenge rewards: Grapeshot, Echo Chamber, Death Mark, Hollow Charge, Pinning Bolt, Static Build (logic in player.ridersOnHit).
- viewmodel ATK table (lash/smash/throw/flick) via FEEL_GUN.atk; Bullwhip thong is a live tube (whipThong) that unrolls from vm.whipPts and snaps back.
- Wall run: holding jump keeps the run while looking anywhere. Tab shows a kills/damage leaderboard (net presence sends kl/dm). Title has CHARACTER; lobby draws a 3D lineup (#lbline) from lookStr.
- Descent rooms: roomPlan(i) picks one of 10 plans (cross, octagon, hourglass, ell, ell2, ring, serpent, tee, hex, diamond); walls are built first, full height, and world.carve drops any later prop/solid/lamp that would stand in them. Doorways and the bench end (|x| < E) stay open. Tests: /tmp/shp.json (+/tmp/shpdraw.py), /tmp/spots.json.
- world.solidify also bodies hung props (lanterns, beams; nav off) so they can be grappled.

## (18) Barn Door, turret model, portals, square-lid audit
- Barn Door: the door is vm.DoorRoot (guns.js), a notched board door; viewmodel swings it from the hip (21,-10,3, turned out 0.5) to in front at (35,0,0) a quarter turn round, dipping 18 under the barrels mid-swing so they drop into the notch. Tier dressing builds into DoorRoot.
- Turret: turret.js turretBody()/dressTurret()/turretModel() shared by the shoulder turret and the workbench (craft.js shows it at x2.4). The old barrels were flat discs (cylinder scaled on the wrong axis).
- Square on barrels: the Distillery wash tubs had a full-bright box (meshId 0) as liquid, wider than the round tub. Now round discs. Audit: world.js logs every piece in ?scan=1 (scanAll); /tmp/sq*.json finds flat boxes on round tops. Only other hit: wharf relic cap (now an Oct). Frost turntable deck overhang is intended.
- Portals: portal.js (arch, whirl shader, floor runes, motes, open-out). Stands PORTAL_Y in front of the room's doorway; pillars and crown are solid (I.solids, cleared in wipe).

## (19) Thimblewick: the village lobby
- PLAY puts you in Thimblewick, a playable village built as chunk VILLAGE_IDX (= N_ROOMS+2) of the Descent map (map_village.js, shapes in village_shapes.js). Runtime: village.js (Village: enter/leave/tick, NPCs via buildCharacter, Quest interactables that call game.onVillage(kind)). Palette zone 'village' in maps.js; env.noSky off in the village. game.step strips combat input while village.on; Descent.tick idles in phase 'Village'.
- Windows: village_ui.js (#vpanel, scoped CSS) for shop / board / slots / roulette / blackjack / dice; the Way Down reuses #lobby (renderLobby: contract fixes mode/diff/muts, starting gun = owned guns); the wardrobe is #locker showing owned items only.
- Economy (meta.js): S.gold (start 300), S.owned {guns, cos}. Gold per room 12 / round 8 / boss 40 / final 150 / win 250, x[1,1.5,2] by difficulty. Gun prices by rarity; cosmetics: BODY_SLOTS free, STARTER_COS free, need-gated earned free, rest priced. Contracts: boardFor(dayKey) six a day; runWon() pays once (idempotent per run).
- Casino edges: slots RTP 96.96% (REEL weights 7/6/5/4/3/2/1, PAY3/PAY2), roulette single zero, dice 0.98/p, blackjack 3:2, S17, no split.
- Descent: no Mystery Box; The Showcase machine now = half the time the room chest is a grade better. restartRun() goes home to the village (keeps the party); restartRun('title') quits. Net presence 'run' flag drives hostStarted(); onState ignored while in the village.
- /tmp/mach.json's box step is obsolete (no box in the Descent).

## (20) Cosier Thimblewick
- Village type: Fraunces (700/900/600i) + Nunito (700/800), OFL, embedded in index.html. Used by #vpanel, #lobby, #locker and the HUD while in the village (hud.vfont swaps F_BIG/F_TXT in text()). The run HUD and title keep Big Shoulders/Barlow.
- Painted signs: village_signs.js (canvas boards: 'wood', 'marquee' with chasing bulbs, 'stone'); map pushes VSPOTS.signs, village.js hangs them after document.fonts load. VSPOTS.signs/smoke are reset at the start of buildVillage.
- Way Down knoll: boulders sit wholly behind the arch (front > 60 behind the pillars) or wholly beside it (|x| > 340 + 1.2r); the slab behind is now an invisible Solid.
- Golden hour palette; every cottage window lit; chimney smoke; fairy lights; campfire (VSPOTS.fire) with fx; lantern stakes; toadstool clusters; ~900 grass tufts.

## (21) Live casino, the Hollow King raid, room quality, cozy village
- Casino: games play on the tables in the world (casino_world.js CasinoRigs); the window is a bet bar docked at the bottom.
  Each play is told to the party through presence `cz` {k, s, ...}; peers replay it on the same table with a name label.
- Final boss (room 20, arena N_ROOMS+1 "The Bottom", now reserved for it; rooms 5/10/15 use arena N_ROOMS): raid.js.
  Loop: rise -> gather (Bearers (elite Wraiths) climb up; each drops a cinder; carry it onto an unlit pyre plate) -> 3 lit
  -> kneel -> 22s damage phase (heart exposed at the rim) -> purge shockwave (jump it), pyres out -> repeat. Under 12% HP:
  30s final stand. Enrage clock 8:00 for the whole fight. Wipe = lethal markers over the island.
  Heart = boss entry "The Hollow King" (raid: true, map 99) driven by raidHeart (fixed to the King's chest), immune via
  raidImmune. Arms animate from SLAM markers in g.hazards (so guests match), beam from BEAM markers. Raid state rides
  Descent.state()[9]. Off the island: the deep throws you back (25% HP). Abyss is nav-blocked row by row.
  Hands only slam where they can reach (reach ~6600); further off, the King's gaze drops bolts instead.
- Rooms: bookcase/pew/table/bench/car/guardian sculpted shapes (descent_shapes.js); floors are near-tone laid stone; inner
  walls get plinths, coursing, pilasters with lamps.
- Village: earthier ground, dusk palette, ferns, mossy logs, overgrown verges, lamp pools along the road.
- HUD measures text in the village fonts; menus clamp/ellipsis long labels. /tmp/flow.json is obsolete (old one-step gate).
- (21b) The Hollow King is sculpted: tools/sculpt_king.mjs (SDF smooth unions -> surface nets, baked AO in vertex colours)
  writes public/king.json (torso, head, upper, fore, hand). raid.js fetches it and swaps it in (old primitive King is the
  fallback while it loads). IK targets are now where the fingertips land; the wrist rides 1250 up and 900 back.
  Rebuild the sculpt after editing it: node tools/sculpt_king.mjs (about 40s).
- (22) Cowboy/white hat: one clothRing felt surface (brim curl, crown crease, front pinches). Villagers: animateCharacter
  opts.rest (arms at the sides, gun hidden). Mushroom doors sit on stemR's skin (the stem used to poke through the top).
  Bullwhip lash: kinematic, not physics (vm.whipThong): raise back (thong trails along BACK), stroke at 0.29, a U loop rolls
  out to the tip by 0.405 (the crack), hangs, sags, back into the coil by 0.66; ATK.lash pose matches those times; the thongTip ball is hidden between lashes (it used to
  float under the whip). Circus: SH.beastWagon replaces box cage + slab.
- Old Ironhide: sculpted at run time by src/ironhide.js (src/sdf.js = the runtime SDF kit, same as tools/sculpt_king.mjs);
  Body3D uses it when creature === 'Ironhide' (this.custom). New mechanic ('front'): 4 plates; armoured takes 20-100% by
  plates left; a missed charge winds it 4s; damage while winded cracks a plate per 6% max HP.
- Light show: removed at the user's request (lightshow.js deleted, settings sliders gone).
- (23) Wardrobe: each piece has a picture (main.js cosThumbs: your gnome wearing it, framed by COS_FRAME, drawn a few a
  frame, cached per piece + Meta.lookStr()); colour-only slots keep swatches.
  Village flicker: paths are one ribbon Shape each (were overlapping coplanar discs); ground patches 0.55 apart in height;
  the extra window Glows laid on the houses' own lit glass removed; the floating door-lamp dot removed; the door step is stone.
  Slots: a WILD (1 stop in 57) completes any three of a kind (three wilds x1400); pays re-tuned, RTP 96.7% (exact).
- (24) Shop cosmetics show the same pictures (H.cosThumbs(el), H.cosPic(slot)). Village collision: every meadow rock,
  bushes 90+, pond stones, hay by the fire and the gate bushes have bodies; a Blocker the width of the village sits just
  behind the Way Down (y = GATE + 260), so nobody walks past the portal.
- (25) Crawler models: the crawler arm override (pitch -95..-150, root +8) bent the arms of every Crawler/Burrower
  without legs up and over the body (Contortionist, Gutter/Pale/Rime Crawler, Burrower, Crab, Jack). Their art already has
  the arms down on the ground as legs, so now they paw in a short stride and rise only into the strike. Matches the flat art.
  King Ooze: split pieces carry splitRoot + introDone (no new entrance card, net.js too); one bar for the whole King
  (root + 2 halves + 4 quarters, estimated from hpMul, never climbs back); every piece is noLoot except the last one alive,
  which drops the boss buffs once (game.enemyKilled `rest`). Widowmaker First Blood: a headshot kill returns the round but
  no longer works the bolt instantly. Scrapyard rebuilt: plan 'octagon' (rooms can name their plan: wall.plan), bales of
  crushed cars (SH.crushedCar) 3-7 high making lanes, crusher on a pad, lattice crane with a wreck on the magnet,
  SH.scrapHeap / SH.tyreStack cover, corrugated sheeting on the end walls, sodium floodlights. The old room's crusher sat
  inside the 'ring' plan's central wall block, which is why the room read as flat walls.
- (26) THE BLIGHT (stage 1-2). Enemies are sculpted, not raised from 2D art.
  tools/blight/kit.mjs: SDF kit with 6-number paint [r,g,b, cap,flesh,glow] (strain channels), surface nets, smoothing +
  projection, AO kept apart, box-capping. tools/blight/decimate.mjs: QEM half-edge collapse; glow/paint borders (>70/255)
  never collapse; no slivers/flips. tools/blight/creatures.mjs: the creatures (parts on pivots, roles as Body3D's).
  node tools/sculpt_blight.mjs [names] -> public/blight.json (deflate-raw + base64; ~3.7 MB for 15 creatures).
  src/blight.js: STRAINS (Toadstool, Rustcap, Mirecap, Nightshade, Char), loader (adds synthetic PARTS with
  sculpted:true, rz), instanced strain material (iCap/iFlesh/iGlow per instance). body3d.js: kindFor branch, setStrain,
  P.rz, fling()/flyTick() for knocked-off sculpted parts. Roster (content.json `model`; `art` kept as the lookup key):
  Walker Rotcap, Runner Sporeling, Crawler Creeper, Bloater Puffball, Spitter Inkcap, Leaper BlightRat, Flyer Drifter,
  Brute Bracketback, Screamer Shrieker, Burrower Rootworm, Gilded GoldenTruffle, Shield Shelfshield, Priest Sporecaller,
  Totems SporePod / GraspingMycel. game.strainNow(): Descent every 4 rooms; survival per map. fx.withSap(): spores and
  sap instead of blood for Blight hits. Review sheets: dmh-test/rev.py NAME strain scale tag height -> /tmp/rev_tag.jpg.
  Bosses are still the old 2D-art bodies (stage 3).
- (27) Blight bosses (stage 3). Every Descent boss has a sculpted body (content bosses[].model, B_* in creatures.mjs):
  Brood Mother, Old Barkhide (Ironhide rig re-skinned: bracket plates, green slit, mushrooms), Drift Queen, King Puffcap,
  Lamplighter (angler), Carapace, Great Rootworm, Thunderhead, Ash and Ember (hound), Furnace, Hydra, Mirror Queen,
  Unblinking, Reaper (mantis), Grandfather Toad, Rotwing, Stump Titan, Leviathan, Devourer, Nameless. Survival bosses
  borrow the nearest Descent boss body (names unchanged). Bosses ship one file each (public/bl_<name>.json), fetched in
  the background at start; a boss spawned before its file arrives stands in its old painted body and swaps
  (Enemy.bodyPending / makeBody()). Baker: vertices renumbered by first use, positions as deltas, indices as distance
  from the next new vertex, normals octahedral (z:3); budgets x0.8 (BS env). blight.json 2.5 MB + bosses ~5 MB.
- (28) Mother Mold, sectors, nothing floating.
  Raid: the King is the Mother Mold (king.json rebaked, fungal palette, warted cap); raid.js green (cracks, eyes, heart,
  mist, abyss), "THE MOTHER KNEELS". Raid room has its own theme ROOT_THEME ('The Root', map_descent THEMES, pushed after
  EXTRA; maps.js lighting uses it) and dressing (bracket fungus clutches on the walls, mycelium from the roof, mold and
  toadstools on the floor, great caps in the corners). craftRaid re-themed: mossy stone, mold creeping over the island
  edge, caps on the old ruins, six great toadstools out of the dark, spore sacs on mycelium stalks; green lights.
  src/sector.js (stage 5): every non-raid room gets its strain's mold (patches, glow specks, clusters of toadstools in
  the strain's colours) built locally from the room number (same for every client), plus one hazard per strain:
  Toadstool puffball beds (burst when a player is within 300), Rustcap rust fall (markers at each player's lead every
  ~7.5 s), Mirecap mire pools (local slow 0.4 while standing in them), Nightshade blooms (warning marker then a 5 s
  cloud by each player), Char smoulder (the two charred patches nearest a player flare). Host lays markers/fires (sent
  as usual); boss rooms are dressed but quiet. A toast names the sector on its first room. Hazards: a marker with
  damage 0 is a warning only (no blast, no hurt); fire carries its colour to clients.
  FLOATING AUDIT: ?scan=1&stack=1 records every placed piece with its call site (world.scanAll[5]); dmh-test/fl/
  (scan.js = union of touching pieces, a group is held up if any piece stands on the ground; run.py MAP groups the
  loose ones by source line; look.py/views.py photograph them; shot_fl.py serves /tmp/fldist, an unminified build).
  All 7 maps now 0 loose (mine's lit sign and hanging rope judged fine by eye). World.group(fn): a thing of many
  pieces is kept or carved away whole (carving by plan walls used to leave ribs, doors, rails standing alone); P.*
  props (not pool/fence), kit crate/barrel/candle/skull/chain/lowWall/plat/platOct, and Q.group() (returns whether it
  was built) use it. Chains get one extra link so they always reach what hangs from them. Many single fixes: lamp
  rods reach the roof, door strips sit on the lintel, Null Chamber slabs rest on the floor and its crystals hang on
  chains, bone heaps on the floor, carnival string lights have wires, bayou reeds/moss/wisps grounded or hung, etc.
- (29) Creature second opinion. A separate reviewer rendered all 34 Blight models from every angle (sheets in
  /home/claude/review: rev_*.jpg, x_*.jpg extra angles, z_* crops; rex.py = ground-level/top/stride/wind-up angles).
  Fixed: capDome no longer leaves a lens of cap below its hollow (Rotcap, Brood Mother: "loose plate"); every
  sprout's stalk starts max(10, 2*cr) below its base (none stand off a curve); shelf() buries its back half (0.45R)
  and Bracketback's top shelves moved down onto the shoulders; Hound's spine caps follow the back; Brood Mother's
  sac caps sit on the sac; angler tail grows from a fleshy stock; Devourer lips grow from a collar, eyes moved onto
  it; mantis hips run up into the body (one pivot carries two legs); Sporeling pore on the head; Sporecaller's censer
  hangs on a knotted cord (chain links were below bake size); Thunderhead/Drift Queen strands no thinner than the
  bake holds (tails h 1.1); Rootworm mound and Grasping Mycel mat continue under the floor; Mycel has a knot where
  its two braids meet; bigger budgets for the robes, truffle and worm; Nameless hood has folds, an opening and a
  stronger slit; Rotwing wings scalloped and painted along the fingers; Carapace head bigger and out from the shell;
  Inkcap eyes bigger. Runtime: capped creatures (Rotcap, Inkcap, Brood Mother, Sporeling, Puffball, Shelfshield)
  raise their arms out to the side on the wind-up, not up through the cap; the Furnace is always Char.
  Not done (design): bosses that share bodies (Hound x7, Mirror Queen x6, King Puff x5 in content), sphere-with-
  tentacles bosses, bark creatures showing little strain colour, Mirror Queen cap top, Shrieker throat from below.
  Gotcha: a trailing // comment added by a replace swallowed the rest of the line twice (mantis legs, moss, wires).
- (30) The Hosts: 15 new boss bodies for the survival maps (creatures.mjs "THE HOSTS", B_Foreman, B_Abomination,
  B_Founder, B_ShiftBoss, B_Baron, B_Deacon, B_Ferryman, B_Mourn, B_Cannonball, B_Twins, B_Grin, B_Ringmaster,
  B_Harbourmaster, B_Hangman, B_Graves): the town's people the Blight took, dressed as they were (hats become caps of
  the strain). hostRig(o) builds the 6-part biped (boxes padded 12 all round); helpers garment() (hanging coats/
  dresses/cloaks), fitted() (close cloth = the trunk's own ellipsoids let out; trunk() records them), hat(), hostFace(),
  hand() (with grip), sleeveArm(), strand(). Process: shape language per host, silhouette test (review/sil.py: render
  with and without the creature, diff to a black mask; /tmp/silhouettes.png) before detail. content bosses: those 15
  survival bosses use their own host; White Widow -> B_DriftQueen, Old Scratch -> B_Titan, Madame Zora ->
  B_Unblinking, Net-Mender -> B_BroodMother; no body now serves more than two bosses. Rotcap: body stalk shortened to
  118 (it rose over the mouth). Boss files ~10 MB total, fetched in the background.
- (31) Creature look: blight.js BLIGHT_STYLE (vec4 clean, facet, outline, bands) on the Blight shader; default is "clean"
  (x=1): cap/flesh paint weights snapped to quarters, fixed paint colours posterised to 8 luminance steps (not the
  near-black ones), crevice AO mostly lifted, colour 1.3x saturation and 8% lighter, no rim darkening. ?bstyle=NAME
  (current, clean, faceted, outlined, cel, toon) for comparisons. Outline = an inverted-hull twin InstancedMesh per part
  (K.line, shares instanceMatrix; hidden unless the style asks). Baker env for a low-poly test bake: OUTDIR (write
  elsewhere), LP (budget scale, border 200), SP (paint smoothing passes), HS (coarser grid; heads sqrt(HS)). The
  low-poly look was shown to the user and not chosen: faces painted on bodies smear at that resolution.
- 2026-11-26 (32): CLIPPING, LARIAT, GRADE. Clipping when the camera moved was z-fighting. main.js renderer now `reversedDepthBuffer: true` (float depth reversed; three falls back if EXT_clip_control is missing) and the main camera's near plane is 10 (was 5). Coplanar faces found with dmh-test/zf/scan.js (same-plane, same-facing, different colour, not buried) and separated: Descent border bands 2.3, gravel 1.6, slime tiles 2.0, snow/moss patches stepped, crate bands, altar/plinth caps, void specks, cliff caps (mapzones), cabin doors/windows (mapx, the log rails were flush), carnival awning/counter/stall, frost sign and washing line, village washing line, wharf deck. LARIAT reworked (signatures2.js): one throw catches up to 4 inside a 200 loop where it lands (generous 70 aim), each takes 110 (was 40, single target), dragged toward the middle, slowed 0.5 for 6s; herd shares half as before; mag 5, reload 1.3, range 2600. GRADE: render.js G.grade (air tint 0.14, sat cap 0.62, white knee 0.72) applied to all painted world surfaces and world sprites (not lights), creatures get half the air tint; ?grade=a,s,k,on to compare. Mire room moss and pool glows toned down. zf/rooms.py shoots every Descent room.
- 2026-11-26 (33): FLOATERS, HUD, GUN PALETTE. HUD markers broke with the reversed depth buffer (projected z no longer says "behind"): hud.js projectB() decides behind in camera space and mirrors the point through the eye, as before. world.Hang(top, w, colour, reach) (exposed to map builders as M.Hang): resolved in finish(): a rod up to the underside of whatever is overhead within reach; else an L bracket to the nearest wall at that height (<=170); else a post beside it down to the ground (or the waterline). Lanterns (mapx K.lantern, mine lantern, reach 400), vault chandeliers (three chains), barber pole, belfry bell, crusher rope use it. Also fixed: cell number plates grouped with their rail (carved together), hand truck moved onto the freight platform, carnival freak-show boards on poles, mural frames to the ground, bulb string end post, booth pennants hung from the awning edge, frost fire-tower cab roof on corner posts, cabin door/window 8 thick (closes the 1-unit gap behind). Float scan (fl/run.py) is 0 on all seven maps. NOTE: the scan covers world instances only (not Sector dressing, enemies, pickups); Drifters are flyers by design. Viewmodel: Sawbuck tier barrel extensions, bores and rib now ride on the 'barrels' part (they stayed put when it broke open); Live Wire coil trimmed to the tube; zf/vmscan.js finds body pieces held only by a moving part. GUNS: guns.js C() runs every colour through fitHex(): hue pulled 75% to the nearest family (oxblood 352, rust 18, brass 36, gold 47, mold 86, verdigris 168, gunmetal 212; violet/pink -> plum/oxblood), saturation capped per family, reds kept deep, cool colours dark and grey. TIER_GLOW now gold / amber / ember / Blight green (was pink, pink, cyan).
- 2026-11-26 (34): FORGING. Compressor: Fusion (rank 17) now forges ANY two gun parts; Compressor: Crucible (rank 20, Tunnel Rat, machine 'crucible') adds a third dish. Same pair still presses, two different elements still make their named fusion (Steam Vent etc). Everything is in src/forge.js. A forged part (rarity Legendary, noDrop, made at runtime and appended to DATA.upgrades, one entry per recipe per session, MADE map) keeps its parts at full strength (mods concatenated; Player.recompute puts the parts' proc indices into eff) and adds a resonance read from the dishes in order: WHEN (trigger), WHAT (payload), HOW (twist). Ten aspects (PART_ASPECT covers all 42 gun parts; pressed = its part's, fused = both elements): fire frost blood storm blast edge reach rhythm grip life. Triggers: status-on-target 15% (grip 18%), lightning strike 20%, your blast 35% (cd .8), crit/headshot 25%, shot reaching a 2nd enemy 25%, every 10th hit, kill of a status carrier 50%; cd .5; ProcChance and Quick Swap apply. Resonance level L = dishes sharing the WHAT aspect: x1 / 1.3 / 1.6 ("Pure" at 3). Hooks in player.js: forgeHit (end of dealDamage, non-proc hits), forgeEvent 'kill' (onKill), 'blast' (explodeAt), 'arc' (Chain proc, Static Build, projectile chains, fusion zaps, the storm payload); tickForge in tickProcs; forgeRof added to the fire-rate line. Chains: a resonance never sets itself off; another forged part's can follow once (forgeDepth). compressOut(us) says what dishes make; compress(...us). Scrap: 6 + parts. Blade: its parts' blade effects. Compressor screen: dishes labelled WHEN/WHAT/HOW, aspect shown on chips and dishes, live preview with name and full text, right column lists every aspect's three lines. Tests: zf/forge.json, zf/forgeall.json (131 resonances fired), zf/forgetrig.json, zf/cmpui*.json; window.__forge in TEST.
- 2026-11-26 (35): Compressor screen simplified: chips show name + aspect only, dishes WHEN/WHAT/HOW with aspect, result = name + resonance line + 'keeps ...'; right column GUIDE = ten aspect tiles + three recipe cards (+ locked rank card). All detail moved to one hover box (#ctip; tips[] indexed by data-t, moveTip on pointermove, hidden while dragging and on close).
- 2026-11-26 (36): Village z-fighting. The reversed depth buffer already covered the village (same renderer and camera); what was left was coplanar ground: the 130 grass patches shared nine heights (0.5 + (i%9)*0.55), so overlapping ones fought, and the higher ones even stood above the plaza disc (top 3). Now each patch has its own height 0.3 + i*0.012 (all below the plaza). Paths each sit 0.25 above the previous one (pathN) so junctions do not fight; edge pebbles get 0-2 of height jitter. Village pieces are mostly Shapes, which zf/scan.js (boxes only) cannot read.
- 2026-11-26 (37): Compressor left column has ON YOUR GUNS: every gun's fitted gun parts (and blade, turret), grouped by gun; click one and it comes off (pullCore) into the pack and onto the first free dish. Parts taken off stay in the pack if you leave without forging. Test: zf/eq.json.
- 2026-11-26 (38): Armored on the 3D Blight. The flat 2D armour discs (puppet.js 'Armored') no longer draw on 3D bodies. Instead blight_gear.js barkShell() builds, once per kind and part, a carapace from the part's own mesh: vertices lifted along position-welded normals, kept on the chest/upper body (all round it when the face is on the body, upper back on beasts) and as shoulder caps on arms, cut into stepped plates by a jittered cell pattern (dark seams, pale plate edges, a lip where it ends), and kept clear of anything glowing (eyes, maws). body3d.js draws it as one InstancedMesh per kind (K.shellM). The sculpted plate/shelf pieces and armorAnchors() remain but are unused (shelves read as floating discs). Also: Body3D.fling() returns if the body was never drawn (no feet yet). Judged from stills only.
- 2026-11-26 (39): Smoother Blight. blight_smooth.js smoothPart() runs on every sculpted part as it decodes (blight.js): welds vertices split along paint borders, 3 rounds of Taubin smoothing (lambda 0.5, mu -0.53, open rims pinned), blends paint 35% toward its neighbours, and rebuilds normals per welded vertex (float normals). The clean-style posterising (cap/flesh weights to 4 steps, colour luminance to 8) moved from the vertex to the fragment shader with soft steps (snapSoft), so colour borders no longer zig-zag along triangles. About 0.3 s once at load for all creatures. ?smooth=0 turns the mesh smoothing off to compare. Judged from stills.
- 2026-11-26 (40): Calmer, cleaner Blight bake. tools/blight/kit.mjs: bump() scaled by CALM (0.35) and broad melts (k>=4) widened by UK (1.25); creatures.mjs: knife-edge thin shells (caps, skirts, hems, funnels: every Math.max(Math.abs(..)) ) now soft-edged via smaxN/smax3 (k 1.2-1.8), Rotcap skirt tears, Shrieker frill and garment hems toned down; decimate.mjs refuses collapses that turn a face more than acos(FOLD=0.8) (was 0.35), which was chewing thin edges into flaps; baked with SP=2 (paint speckle merged) and BS=1.6 (twice the triangle budget). blight.json 2.5 -> 3.8 MB, boss files 9.9 -> 16 MB in total (one loaded per run). Rebake: SP=2 BS=1.6 node tools/sculpt_blight.mjs [names]. Judged from stills.
- 2026-11-26 (41): The Blight redrawn to fit the game (tools/blight/chunky.mjs, which the baker now prefers over creatures.mjs; OLD=1 bakes the first sculpts). Rules: a few big rounded primitives, flat colour areas, no noise or rags, chunky proportions, same rig (roles and pivots). Faces: eyes and teeth are no longer sculpted (the sculpt can only colour its corners, so they blurred) but separate instanced meshes drawn by body3d.js: part.eyes [{at,r,out,s}] -> a scowling lid-cut lit ball (strain glow, unshaded), a dark backing rim and a slit pupil; part.teeth [{a,b,r}] -> toon-shaded cones. The sculpt only carves sockets (with a scowling brow) and a downturned mouth. Redrawn: all 15 regular creatures and the 19 Descent Blight bosses; the Reaper is now a proper mantis (prothorax, raptorial forelegs with spined femur and folded scythe tibia, four walking legs, segmented abdomen, folded wings, triangular head with big eyes and antennae) and the Rotwing a proper dragon (deep chest, tucked fore and hind legs, S neck, long skull with horns, brow and open toothed jaw, bat wings of arm, forearm and four fingers with scalloped membrane, crest, tail with spade). Old Barkhide (Ironhide rig) and the other maps' bosses (B_Foreman etc.) are unchanged. Creatures' shadow edge softened (blight.js band smoothstep -0.1..0.16); load-time paint blend 0.35 -> 0.2. Judged from stills.
- 2026-11-26 (42): Animation pass on the redrawn Blight, frame by frame (zf/anim.py: 8 walk phases side-on, wind-up 0.5/1 and lunge 0.5/1 side and front, for all 13 regulars and 20 Descent bosses; zf/gaps.py: per part, nearest distance to any other part and depth below the floor, over the same 12 poses). Fixes: body3d keepOnFloor() lifts a sculpted creature so no limb goes through the floor (lowest band of each limb part, cached); per-creature lean factor (creature.lean, 0 for the rooted/dragging Brood Mother, Hydra, Leviathan, Nameless, Great Rootworm, Rootworm, Spore Pod, Grasping Mycel); Hydra's four necks all animate as Heads (as Arm/Tail they folded over); Leviathan's roots moved into its Body (a Tail swings); Devourer body cut fixed (was cutting its back off) and the maw reaches into the body so the lunge opens no seam, eyes moved onto the maw; Unblinking's eye part turns about the eye's centre; Mirror Queen's and Sporecaller's thighs run up into the gown; Blight Rat tail rooted inside the body. Eyes and teeth now stay on dying creatures (eyes dim out). Gaps now under 3.5 cm everywhere, nothing sinks. Judged from stills.
- 2026-11-26 (43): Blight Rat, Creeper, Sporeling and Puffball remodelled in Blender (tools/blender/*.py, shared kit common.py) after the Rotcap: solid fused limbs, toes and fingers sharpened to points, rot/mould/sores/ooze. Sporeling redesigned lean (root ribcage glowing inside, spined back, long pointed hood); Puffball redesigned as an earthstar (ridged flask on pointed rays, two walk, two lash, beaked pore head). All five baked from tools/blender/out/*.json; gaps clean (rat tail root sunk to close a 2.7 cm gap), poses fine, dg0 clean. Judged from stills.
- 2026-11-26 (44): The other ten regular Blight remodelled in Blender (Inkcap, Shrieker, Shelfshield, Sporecaller, Drifter, Bracketback, Golden Truffle, Rootworm, Spore Pod, Grasping Mycel), angular rather than round. Kit: root_leg/root_arm/seat_eyes/fan in common.py; sharpen now merges collapsed points (decimate had been flattening sharpened limbs into blades - the earlier five rebuilt with the fix). gaps: remaining flags are vertex-sampling artefacts on big flat facets (Truffle head, Drifter tail hangs as before); dg0 clean. Judged from stills.
- 2026-11-26 (45): First nine Blight bosses remodelled in Blender (tools/blender/b_*.py): Brood Mother, King Puffcap (from the Puffball), Drift Queen, Lamplighter, Carapace, Great Rootworm (from the Rootworm), Thunderhead, Ash and Ember, Furnace. fan() for fins. Boss gaps mostly vertex-sampling on big facets at x1.4-2 scale; sockets added at necks. boss.json: all clear but KingOoze and TwinHound (both pre-existing).
- 2026-11-26 (46): The other ten Blight bosses remodelled in Blender: Hydra, Mirror Queen, Unblinking (boolean-carved socket, carve() in common.py), Reaper (mantis anatomy kept), Grandfather Toad, Rotwing (dragon anatomy kept, fan() membranes), Stump Titan, Leviathan, Devourer, Nameless. Preview camera clip_end raised (large bosses were being clipped). Real gaps fixed: Devourer maw floated 16cm off its body; Leviathan maw dipped into the floor on lunge. boss.json: all clear but KingOoze, TwinHound (pre-existing). All 34 Descent creatures are now Blender-made.
- 2026-11-26 (47): Review pass after user feedback. Fixed: Toad mouth (boolean-cut slot, lip, tongue, teeth), Reaper neck gap, Rotwing jaw hinge/throat, Titan hands (root_arm now tapers only each finger's last joint, sharp_r = 1.15x finger radius; was pulling palm faces into shards). Redesigned: King Puffcap (robed tyrant king: ruff, ermine, beard, crown, scepter), Thunderhead (storm-spirit face in a mane of storm puffballs, lightning bolts), Shrieker headpiece (three ribbed trumpet caps, lit throats). Upgraded: Inkcap/Shrieker bulked out with bellies, Shelfshield stem, Sporecaller morel lattice, Brood Mother bark torso/belly/heavier arms, Carapace softer bands, Leviathan brain folds + floor slabs, bark paint replaced by groove ribbons (Titan, Bracketback). dg0 + boss clean (KingOoze/TwinHound pre-existing).
- 2026-11-26 (48): Look filter (src/post.js LookFilter): pause menu LOOK button cycles CLEAN / PIXEL / PIXEL + DITHER (settings.look 0-2), 'Pixel detail' slider 200-540 lines (settings.pix, default 360). Pixel: world+gun drawn into a small render target (float depth texture for the reversed depth range), blown up with nearest filtering; Dither: 4x4 Bayer, 7 shades per channel. HUD is its own canvas and stays sharp. Default CLEAN. Test: look.json.
- 2026-11-27 (49): Look filter removed (post.js deleted; pause LOOK button and Pixel detail slider gone). FLOATERS, AGAIN: the old float scan (fl/scan.js) joined pieces whose world bounding boxes came within 6 units, so tilted or slightly-off pieces passed (Descent showed 0 while things floated). New fl/scan2.js + fl/run2.py: pieces joined only if their oriented boxes overlap (separating-axis test, EPS 1.5); glows count as support but are never reported; a point on a room's outer wall or roof counts as held (rooms' shells are not pieces); report names the caller, not the kit helper. Descent 519 -> 36. Fixed: nave tomb lid (was tilted and 5 over the tomb; now flat, yawed, on the trim), wall-niche candles (beside the altar -> on a wider altar; niche built whole via world.group so a door cut cannot leave candles), rope coils off the planks, spider silk (tilted along the wall, never reached it; now wall-to-floor), Deep station roof braces (same axis mistake), cinder pipe brackets, gold ingot layers (4-unit gaps), foundry ingot layers (2), valve wheels, road barrier feet, fountain finial, canopy drapes, vault wheel (20 off the floor), crane-lamp crossbar, crusher hazard stripes (56 off the base), village lantern caps (frame added), banners on columns, flask bottoms, weed fronds. Sewer Junction slime glints were bright unshaded bars 1.6 over the water (read as floating): now small, green, flush. Other maps flag candidates under the strict scan (0:176 1:61 2:113 3:122 4:215 5:110) - terrain/buildings not modelled yet, not triaged.
- 2026-11-27 (50): FLOATERS, round 2: the strict scan still passed anything built with solid(): a point's down-ray started inside the piece's own collider and hit itself. Fixed (ray starts 0.25 below the point, reaches EPS). That exposed the Ash Chapel (arena 10, 'ell' plan): the inner wall carved the altar's raised platform away and left altar, candles and the four candle pillars 80 up. Raised platforms (plat, platOct), the Cistern causeway and the Deep station roof beams now ignore carving (inside a wall they are hidden); meat-locker rails are built per hook (group), strip curtains hang from straps, footbridges reach the banks, cannon cheeks hold the barrel, notice board on the bars, cart couplings reach, Ossuary ridge bosses hang from the roof, oil pools thickened, clockwork going train built whole. Descent strict scan 124 -> 15 (8 of them the old village, since rebuilt).
  WEAPONS: Come-Back Kid +15% speed and +12% time out per evolution (range ~900 -> ~1500 at III). Dynamite Dan: right click sets off every stick of yours in flight or on the ground; it never aims (signature aimKey hook in player input). Bear Trap: +10% size, trigger and blast radius per evolution. Old Faithful range 800 -> 960. Whaler: no pull; pierces every enemy (pierce 999), kill reloads it. Lariat: no cap, ties everything in the loop in place for 3 s (rootT: no movement, no leaps, crowd does not shove it; bosses only slowed), loop radius +25% per evolution, evolves from enemies tied (each once) not kills (evoByTie; player.addEvo). Copperhead semi-auto.
  WORKBENCH model: a gunsmith's bench (walnut, oxblood drawers, brass, felt mat, oil lantern, Blight caps at its foot). WORKBENCH UI re-themed (walnut panels with brass rivets, stitched leather chips, brass buttons, round socket slots). Recycler: the dropdown is gone; MAKE A PART opens a catalogue (every part by rarity with icon, effect, cost, have/fitted, suits-this-gun, aspect; detail panel with MAKE). COMPRESSOR UI: a brass press (nameplate, columns, ram that drops on PRESS with steam), dishes as brass rings joined by pipes, a strip of the three things it can do (PRESS / FUSE / FORGE) with the one the dishes will do lit, roles renamed TRIGGER / EFFECT / TWIST, and for a forge the new effect read out as one sentence. Gauge removed at the user's ask.
  VILLAGE rebuilt smaller (VSIZE 6000 -> 3000, a quarter the area): a hollow among seven giant mossy trees (giantTree: root skirt, limbs with hanging moss, canopy; lanterns on long ropes from the limbs), root arches over the roads, moss cushions, glowing blue-green caps, paper lanterns across the square, a treehouse up the NE giant. Guns split out of Bramble & Bolt into Flintwhistle's Guns (village kind 'gunshop', its own counter, smith, forge, gun rack). Home has a Dressing Porch: deck, rose pergola, painted wardrobe, folding screen, mirror, dresser with lamps, rug, paper lanterns.
- 2026-11-27 (51): VILLAGE PASS. String lanterns gone except across the square. New well (wellFine: footing, five staggered courses round an open shaft darkening to water, rounded coping, posts in the coping, windlass with wound rope and crank, shingled roof, buckets); the black cylinder in it is gone. New village scans in dmh-test/vs: run.py (vscan.js) finds (1) things at body height you can walk through (rays toward each surface point from outside), (2) collision with nothing drawn in it, (3) clipping: a piece's surface buried in another structure's collision box (true rotated boxes: world.js keeps each Solid's matrix in scan mode); frun.py is the strict float scan for the village only; sweep.py shoots every area N/E/S/W at eye height. Fixed: giant roots had no collision (giantRoots() is shared by shape and map; each root gets bodies wherever it is low enough to walk into, you can walk under the high arches); roots that would run into a building, the gate knoll or lie low across a path are left out of the tree (rootMask, a bit per root, part of the shape key); limb lanterns hang from the limb's true curve and only where rope and glass meet nothing (houses, caps, rocks, trunks, roots), spaced 240 apart; glowing caps only on open ground; bushes, bench backs, casino and porch stools, lantern stakes, campfire, log seats, door pots, garden vegetables, the frog stone all solid; mushroom cottages get a round (8-sided) body, not a square with empty corners. Moved: garden west of the cottage (was in the NW giant's roots), gate giant back to y 4900 (knoll rocks were in its trunk), gate boulders out past the lantern posts and bushes (two a side), cottages off the stream bank and away from trunks, the amber cottage removed (its cap hit the casino's), pond, campfire (stream bank), powder kegs (were inside the gun counter), treehouse ladder, gate flowers, a villager out of the pond; the gunsmith's sign hangs from a header beam, the porch sign on rods. Scans: walk-through only soft plants, counter-top things and ladder rungs; no invisible walls; village float scan 0.
- 2026-11-27 (52): Village follow-ups. Gun rack moved back against the smithy wall and Flintwhistle stands between it and the counter (the rack board had been in front of him). Moss strands on the root arches and the giants' limbs now start inside them, on the same Catmull-Rom curve the tube is laid along (village_shapes curveOf; they hung under a guessed height before). Campfire tripod rebuilt: three legs from the ground to a lashed apex, a linked chain to the pot's bail, lugs, a lid. Signpost and benches gone; the square's four lamp posts are 720 tall, the string lights run between them at 700 and up to a mast on the well's ridge (790). The Way Down's stone sign in the village is gone (the rooms' portal signs are untouched). Casino: gold-bordered carpet, plank seams, a floor medallion, a prize wheel on a dais facing the door (rings, 32 bulbs, pegs, pointer), a ring chandelier on chains round it, banners between the pillars, a brass rail round the edge (open at the door and the bar), back shelf with bottles and a mirror, bar stools, a cashier's cage with its sign, rugs under the tables, stanchions with a velvet rope at the door, potted toadstools, a sconce on each pillar. Scans: village float 0; no new walk-through or clipping (stools kept off the pillars).

## (53) The town grows from runs: rescues, Forge, Training Yard, Lectern
- Prize: Descent rolls `this.prize = Meta.rollPrize()` (next lost gnome in GNOMES order, or a machine not yet home; an
  upgrade only if its base machine is home; else a 600-gold hoard). town.js buildPrize(P): caged gnome (iron birdcage on
  a hooked post, gnome inside) or a chained machine cabinet, toon materials, root scale 0.8 / 0.62. Placed at
  `raid.prizeAt` ([x, y, yaw] in the raid's frame; Mother Mold default [0, -900]) and added to raid.root. reward() calls
  Meta.rescue(prize) and prizeO.free() (door swings, gnome climbs out and waves; chains drop).
- Machines left renown: RANKS no longer carry `machine`. Meta.machineOn reads S.town.machines; saves from before keep
  machines their claimed ranks had opened (OLD_MACHINE_RANK on load). Meta.machineHow(id) replaces machineRank text.
- Forge (gunshop kind, Flintwhistle): guns cost weapon fragments (FORGE_COST by rarity). Fragments only once the forge
  gnome is home: elites 1 (floater), bosses 3, final boss 10; Meta.frags/addFrags (fractional accumulator for boons).
- Lectern (replaces the challenge board; contracts return null now): MUTATORS are pages with `boon` + `bf` factors
  (gold, renown, parts, cls, frags, bossPart). data.js mutBoon(key); mutXp = (1+daily)*mutBoon('renown'). Meta.pages()
  is S.muts only once Inkcap is home; beginRun sets it. Lobby section THE LECTERN shows pages read.
- Training Yard (trainer.js TRAINING): per class 9 lessons in 3 tiers (perks, an ability lesson, 2 variants, 3 gear =
  the old class-level cosmetics). Class points per class: room 1, boss 3, final 6, win 10 (CP_RATES), x mutBoon('cls');
  earned even before Hobnail is home. Meta.cp/addCp/train/trainState/trainedMods/variant/setVariant. Player: setClass
  sets this.trainMods + this.cv; recompute adds trainMods. Variants: fan, calm (gunslinger), long, check (brawler), over,
  watch (engineer turretStats), line, roll (sniper), cluster (gtype 4), twin (bomber). Class milestones removed; gear
  bought here sets stat claim:c:cls:k so old cosmetics needs still work.
- Village: VSPOTS.lectern (board's spot, Lectern + canopy built in map_village), VSPOTS.trainer + Training Yard at
  [2060, -1260] (fenced ring, dummies, target, rack, class banners; path extended). People with `need` are hidden until
  rescued; their stations show "lost" prompts and refuse use. Tips: 'town1'.
- Tests: fl/prz.json (prize shots), vs/town.json and town2.json (buildings + windows), /tmp/v.json style variant check.
- Raid designs: dmh-test/raid_designs.md draft 2 (Lantern-Eater cut for the Fruiting Spire after the agent review).

## (54) Enemy hit shapes from the models
- Measured (hb/run2.py: ray grids from 4 sides, drawn mesh vs counted hit): the old upright cylinder (hitR/hitH from the
  2D art) missed 10-30% of shots on the visible body (up to 60-76%: Wendigo, Reaper, Keeper, Rotwing, Creeper) and
  counted 25-50% of hits on empty air; headshots were height-only (wide/flying creatures 0-13% credited, some bodies
  80% counted as head). Old Barkhide's rig: 35% missed, 48% body-as-head.
- Now: game.rayEnemy on a 3D body = cylinder round the posed parts (Body3D.hitBound, broad) then Body3D.rayParts: each
  part's triangles in a 6x3 grid of cells (sliceBoxes, boxed round whole triangles), slab test then exact triangle test
  (rayTris) in hit cells. pad>0 (projectile radius, flame, aim highlight) stops at the boxes. Posed once a frame
  (FRAME in bodies3dBegin + feet/yaw key). Old Barkhide: raycast of its rig meshes (rigPose/rigRole; pad: 5 rays).
- Headshots: rayEnemy records E.rayRole / E.rayY; E.headAt(at) = hit on the Head part (falls back to headY for flat
  cut-outs and bodies with no Head part). Callers in player.js and turret.js use headAt.
- Result: every enemy and boss within 0-2% missed / 0-2% empty-air (with a fresh pose per test ray), headshots credited
  ~100% on the head, ~0% on the body. Cost ~0.06 ms a shot with 40 enemies. Unchanged: raid heart (E.raidHeart keeps
  its cylinder), flat cut-out mode, melee reach / explosions / contact (still hitR / radius).
- Test hooks: window.__bodyPoints, __bodyRay, __DATA (TEST builds). Picture: out/hitboxes_before_after.png.

## (55) Choose the prize; Hard-only prizes; rescue reveal
- Meta.prizeOptions() (lost gnomes, machines not home, upgrades once their base is home; .hard from HARD_PRIZES:
  gnome:forge, gnome:lectern, machine:crucible). S.prizePick via setPrizePick; prizeFor(df) = pick if allowed on df
  (hard needs df >= 1), else the first allowed, else hoard. Descent uses prizeFor(difficulty()) at start and again on
  reaching the last room. Lobby section THE PRIZE (descent only, host/solo; guests use their own saved pick).
- Win screen (hud drawDescentWon): a glowing green panel first, "RESCUED - HOME TO THIMBLEWICK" / "NEW MACHINE FOUND",
  name, what it opens or does, and for an upgrade what it replaces. Shots: out/town/win_*.png, lobby_prize*.png.

## (56) Bosses at the end of their room; no splitting; Recycler on Hard; Recycler +35%
- HARD_PRIZES now machine:recycler, gnome:lectern, machine:crucible (the Forge is back on Normal).
- Player.makeCost (Recycler scrap by tier) 4/8/16/32 -> 5/11/22/43.
- Descent: rooms 5/10/15 are ordinary rooms (order is 19 rooms; arenaFor(room) = order[room-1], 20 = raid arena
  N_ROOMS+1; flipFor alternates). The boss room gets its normal horde; game.endRound calls Descent.hordeDone() for a boss
  room, which banners THE BOSS COMES and sets bossT 2.6; spawnBoss places it at a free spot (findFreeLocationNear). The
  old boss arena (arena N_ROOMS) is no longer used. Raid room unchanged (bossT 2.2, no horde).
- King Puffcap: mech 'split' removed (hp 12 -> 24, new desc). The Lamplighter's decoys and Ash and Ember's twin kept.

## (57) Class levels replace character buffs; kill-shield limiter; turret evolves; Compress All
- Character buffs (cores kind 'me') are noDrop (cores.js, after CORE_DEFS): never drop, not in the Recycler catalogue
  (its filter tabs are just ALL), removed from the rank unlock lists. Definitions kept for old references.
- Class levels: meta.js classLevelOf(rounds): level L->L+1 takes 4+L rounds/rooms cleared as the class (stat cls_<id>,
  existing progress counts); max 50 (1,421 in all). Meta.clsLevel / clsLevelInfo / clsHp (+5 a level past the first).
  Player.lvlHp added to MaxHealth in recompute (set in setClass); roundCleared pushes {type:'clslevel'} -> game.js
  banner + toast + player.levelHp() (the health at once). Lobby chips "Lv N"; class blurb and progress cards show it.
- Player.combatShield(a): every proc 'Shield' (any trigger) and Homesteader's per-blast shield. One gain per 0.5 s,
  budget 3/s holding 9, never past 25% of max health (shieldCap 60% still bounds everything else). Topaz Brooch / Quick
  Wrists text updated.
- Engineer turret: no parts (fitCore refuses; any old turretCores return to the bag when the bench opens). Evolves from
  its own kills (P.turretHitting set around the shoulder turret's dealDamage -> creditKill -> turretEvo): need
  EVO_NEED*0.8 (24/72/144/240), 4 tiers, each +25% damage, +10% rate, +10% time (turretStats). Workbench turret tab
  shows the evolution bar; tab chip "evolved N".
- Compressor: COMPRESS ALL (Player.compressPairs / compressAll) presses every pair of the same pressable part in the bag
  (coreInv only), leaving odd ones. Shots: out/town/cp_all*.png, wb_turret.png.
- Fortune Teller now works on gun parts in the bag (fortuneOk, reroll once a room, trade 2 up); its panel only shows
  with the machine.

## (58) Thimblewick re-laid: a cross of streets, a place for everything
- Why: the user found the village cluttered (Lectern, campfire, yard and casino door all on the square's east side, two
  shops and two cottages jammed on the west, ~1,300 randomly scattered plants, rope lanterns hanging everywhere) and low
  on detail in places (flat octagon cobbles, disc stream and pond, bare meadows).
- Plan (map_village.js header): the square at the centre, four streets on its axes - north to the Way Down, east to the
  Lucky Toadstool's door (CASINO [2250, 0]), west to Bramble & Bolt's counter (SHOP [-1650, 0]), south over the bridge.
  Lanes off the north/south roads: home + porch + garden NW (HOME [-1950, 1650]), Inkcap's grove NE (GROVE [1550, 1700]:
  seven standing stones round a pool, lectern on its west shore at LECT, runes on the three facing it), the forge on the
  stream bank SW (FORGE [-1800, -1250]: hearth yard, anvil, trough, grindstone, coal, waterwheel in the stream on an axle
  to a bellows housing), the campfire on the brook E (FIRE [900, -1000]), the training yard across the water SE (YARD
  [1500, -2750]), two cottages (COTS: SW by the spawn, W past Bramble & Bolt), a fishing jetty + rowboat below the casino,
  the welcome arch over the south road (WELCOME, signs both ways). Giants moved to the rim (GIANTS); root arches at
  ARCH_S -1250 / ARCH_N 1750. streamY(x) is exported (same curve as before).
- New props: src/village_props.js (cobbleSquare, planter, woodpile, choppingBlock, washLine, reeds, lilies, standingStone,
  waterwheel, anvil, trough, grindstone, dummy, archeryButt, cart, crate, sack, stump, welcomeArch, thicket,
  lecternStand, flowerClump, rowboat). oring() = an open band of revolution (G.lathe always closes its ends with discs).
- Planting is by hand, not random scatter: ferns/caps between giants' roots, thicket + young trees along the edge,
  flower clumps in beds by doors and in seven meadow drifts, tufts in clumps on the road verges, grass round building
  feet, four mossy logs. plant()/clear() keep things off paths (pathDist), the stream (onStream), roots and buildings.
- Lights: four 560 lamp posts on the square's diagonals with string lights post to post only (mast and the well runs
  gone), a few road posts, door lanterns on cottages, limb lanterns only where a limb is over the high street. The
  lectern's Lamp sits on the book (its glare is the book's glow); no Lamps on the runes (Lamp always adds a GlowCross).
- Ground: fewer, purposeful patches (sunny meadows, moss under giants, worn earth at counters); paths at z 2.6+ (were 7).
- Stream: one ribbon ('vstream2', darker down the middle) + bank lips ('vbank-1/1'); stones on bends (all solid), reeds
  in clumps, lilies in three reaches. Old disc stream gone.
- Folk: two chatting at the well, one by the fire, one at the jetty, one at the pumpkin cart, one by the stones.
- Tests: dmh-test/vs2/ survey.py TAG [views.json] (orthographic cut-away plan -> out/TAG/top_code.png in code frame,
  obliques, eye-level views; game.render is swapped for the ortho camera, P.fov drives the main camera's fov), plan.py
  (footprint spacing sketch), sheet.py + window.__shapeSheet (props alone), reach.py/reach.js (grid flood from the spawn:
  every station reachable), perf.py (draw calls). vs/run.py knows the bundle's S3 helper and soft plants.
- Results: village float 0, no invisible walls, walk-throughs only counter-top goods/thin rope (as before), all 13 stations
  reachable; instanced meshes 393 -> 345, instances 5470 -> 3909, draw calls at spawn -15%. dg0 [55,[],[]].
  Judged from stills.

## (59) Thimblewick touch-ups from play; the Will-o'-Wisp glows softly
- Treehouse (north-east giant): one shape now, treeDeck() in village_props.js. Board wedges round the trunk (no gaps
  from below), a rim beam, 12 joists into the bark, knee braces from the trunk to every other joist (the free-standing
  struts are gone), a railing open where the ladder comes up. The ladder stands outside the rim (R1 + 12) and stops at
  a handhold above the deck instead of running through it; its foot keeps the giant's roots away. Deck inner edge is
  0.9 r, inside the bark. giantTree() takes `deck` (height kept clear of shelf fungus; only that giant).
- Grove and giants' feet: the Glow cylinders over the blue-green toadstools are gone (they read as white boxes).
- Bramble & Bolt: a real dress form (dressForm: tripod, turned torso, tape measure) for the floating ball-on-a-stick; a
  draper's rack (clothRack: three shelves of bolts, ends to the street, one gap on top) for the five giant logs.
- Counter lamps (Bramble & Bolt, the forge) are lanterns standing on the counter (tableLamp) instead of bare glows;
  the casino's back-bar lamps sit on gilt brackets, the cashier's cage has a lantern on a chain (lampHang).
- Bushes: berries/blossom sit on the lumps' own skins (were placed on a sphere and some floated).
- The forge's test target stands against the forge's north wall (was out by Bramble & Bolt).
- The notice board (old challenge board) is gone from the square.
- Gnomes still lost in the Descent no longer greet you from where they would stand (HELLO needs root.visible).
- Will-o'-Wisp: its rounds are `soft` (player.js SOFT_ROUNDS; carried in co-op shots as field 18). Soft orbs: body
  emissive 0.8 (1.3), glow 0.55 size, 0.75 alpha, 1.2 intensity (2.2). Blasts are fx.mistBurst (tinted flash, fading
  glow, four mist puffs, five motes, a ring; no white star, fireball or scorch). Haunt's wisps are soft too, their
  rising flash smaller and without the light. Muzzle flash 0.5 (1).
- All your own rounds: the glow fades in over the first ~4 m from the camera, so nothing flares in your face leaving the
  muzzle (hostile rounds unchanged).
- Results: village float 0, ghost 0, all 13 stations reachable, dg0 [55,[],[]], wt ok. Judged from stills.

## (60) Gun animation pass 1: arms out of your face, nothing moves on its own
- Every gun reviewed in first person (idle, a shot, reload at 20/40/60/80%) and grips checked from both flanks and from
  above with the hands kept on (vm.inspectHands, a test hook). Tools: tests gview.py (strips), rframe.py (full reload
  frames), rfire.py (frames after a shot), hview.py (hand close-ups), hside.py (grips from outside), hprobe.json (closest
  the off hand comes to the eye in each reload), gsheet.py (workbench side sheets).
- Charging handle (SMGs, rifles, LMGs from empty): the hand takes the handle on the receiver's left flank from below
  instead of reaching over the top past the eye; the gun dips 3 and turns its flank to the hand. Rustler's cocking handle
  moved up front (x 10) over the handguard.
- Launchers (Dynamite Dan, Boomtown, Fireworks Finale) and the Whaler and Live Wire: the muzzle is tipped down and across
  to the off hand (rp [-14,-32,12] / [-12,-28,12]) so a round goes in at arm's length, not with the arm stretched overhead.
  Whaler and Live Wire now load at the muzzle (were sliding the harpoon/rod out sideways through the barrel).
- Drums on top (Thresher, Tumbleweed): lifted off down and to the left (U(-4,-13,-19)), not out at arm's length; the
  Tumbleweed rolls left for its reload so the hopper comes to the hand and the arm never crosses the cask.
- Thunderhead: the pull lever sits forward on the near flank (x 11); the capacitor stack is taken out under the gun and a
  fresh one brought up by the hand (it used to drop and rise by itself).
- 'cell' reloads: the steam vent and the power-up hum only on things that run on charge (Energy, Wonder, or feel.vent);
  oddities with a box or canister just swap it.
- Hands: idle grips and the changed poses were checked from outside the gun: right hand thumb on the left of the grip and
  trigger finger on the right; off hand palm up under the handguard, fingers over the far side, thumb on the near side;
  palms on what they hold (magazine, handle, drum, rocket, harpoon, capacitor).
- Checks: gun float/gap scans unchanged (only the known twin-pistol pair and a sunk grip screw), dg0 [55,[],[]], wt ok.

## (61) The off hand takes hold the right way round
- User: the left hand was operating backwards in the reload poses (an open palm held up beside the part).
- viewmodel.js: the off hand's palm, fingers and thumb are their own group (vm.supHand) on the wrist; the cuff and sleeve
  stay on vm.support. Away from its rest grip (reloads; not while riding a pump or a crank) the hand rolls palm-in to
  the gun's flank, -90 deg about the gun's long axis, scaled by distance from the rest grip (/6): back of the hand to the
  camera, thumb over the top, fingers under. At rest it is cupped palm-up under the handguard as before.
- Thumb at rest laid forward along the near side (pointing at the muzzle), not standing up.
- Checked: charging handle, magazine, speedloader, shells into the breech, drum, rocket, harpoon, rod, hopper, capacitor,
  from first person and from outside (hside.py).

## (62) Creature and boss touch-ups (Blender)
- bpy 5.3 installed from PyPI (the wheel matches Python 3.13); tools/blender/*.py run with plain `python3`, then
  `node tools/sculpt_blight.mjs Name ...` bakes public/blight.json (bosses: public/bl_B_Name.json).
- Cap gills: 16 broad stripes instead of 40 thin ones (common.py rotten_cap, rotcap.py): the thin ones shimmered at
  range. Rebuilt Rotcap, Creeper, Brood Mother.
- Sporeling: limbs and spine about a fifth thicker (still lean; read as a stick figure at range).
- Inkcap: the stalk given depth (was flat side-on).
- Golden Truffle: grime in its creases (tarnished under, near-black in the deepest), 17 knobs (11), a heavier scowl.
- The Furnace: 26 ember cracks (14), longer, each with a lit vein down the middle; the bark's tops a shade of ash so the
  hulk reads in a dark room.
- Reviewed from a clean studio (rev.py studio moved to 160000,3000,160000, clear of the re-laid village): revq.py /
  revq1.py (quick 3/4 and side looks for many creatures), zf/lineup.py (one frame each in game).
- tests: boss.json reports 'noboss' for every boss (its __boss helper predates bosses arriving at the end of their
  room's horde, (56)); not a model problem. dg0 [55,[],[]].

## (63) Shots land on thin creatures; the Sporeling runs a readable line
- User: the Sporeling's pathing was very sporadic and it was far harder to hit, as if its hitbox needed pixel-perfect aim.
- Hits: hitscan shots (and aimPoint) call rayEnemy with HIT_PAD = 4 (player.js): a shot counts within 4 of a part's
  slice boxes (the boxes round its triangles), instead of the exact triangle test that (54) made pixel-perfect. Measured
  with +/-8 aim jitter on the torso (hitpad.json): Sporeling 76% -> 100%; Creeper, Drifter, Puffball, Rotcap 100% both.
  Projectiles, melee and explosions unchanged.
- Movement: the Sprinter weave ('zigzag') 0.55 side at 2.4 rad/s (was 1.1 at 4); the crosshair dodge (Runner, Leaper,
  elites) eases in and out over 0.3 s (sin envelope) at 1.1 side and +20% speed (was a 0.38 s snap at 1.6 and +30%),
  every 2.2-4.2 s (1.4-3). zig.json / zig2.json / zig3.json log heading against the line to the player.

## (64) Tumbleweed: flung out of the bell, twice the size, a new gun
- User: the weed should shoot out a bit before rolling instead of coming out on the floor; make it 100% bigger; the
  weed on top of the gun looked weird and it glitched when aiming down sights.
- Shot (signatures2.js): leaves the bell at 0.3 size and opens to full over 0.2 s, flies in a short arc (0.62 of its
  speed forward, 280 up, gravity 1960, tumbling), lands about 460 ahead after ~0.47 s, makes one small hop (-0.3 of
  its fall if faster than 350) and rolls off at the speed it landed with, gathering pace to the old roll speed (time
  constant 0.25 s; base speed still +35%/s up to 2400). Radius 44 (22). Into a wall in the air: it drops there.
  The velocity line had been eaten by a mid-line comment on the first try (the weed fell flat at full speed).
- Gun (guns.js): the hopper and the weed on top are gone. An oak cask with iron hoops, twine and a side crank; a tin
  chute into a brass bell with the next weed stuffed in its mouth (MagRoot 27.4,0,7.6); open sights along the top
  (brass strap, notch on a base at the back, short bead on the bell's lip). Stave joins are rolled round the cask
  (R(0,0,-i*30)); pitched, they stuck out like spokes. Loaded from the front: reload 'muzzle', rp [-12,-28,12]; the
  off hand brings a weed up from below and pushes it into the bell.
- ADS: the bead's top (16.2) stood above the eye line (Sight 15.6 + 0.45), so the sight-line check called the gun
  blocked and auto-canted it onto its side. Bead 1.15 tall (top 15.75), notch on a base (tops 15.8): no cant, the bead
  sits in the notch just under the crosshair; the bell's lip (15.55) clears.
- tests: tw/fly.py (first person + side stills of one shot into a held line of three); gscan no new floats; dg0
  [55,[],[]]; a 15 s soak firing into six enemies, no errors.

## (65) The run is five places down the valley, then the raid
- User: fewer, longer rooms (each the equivalent of three old rooms in time and creatures); Mystery Box and Compressor
  after every room; 5 rooms then the raid boss. Rooms become destinations: larger, real places infected by the Blight,
  20 of them in one consistent world, built one at a time. Chosen (AskUserQuestion): the valley down to the Root,
  5 regions of 4; bosses at the end of rooms 2 and 4 only; one destination from each region, in order.
- REGIONS (descent.js): The Vale (Bramble Farm, Cider Orchard, Millbrook, Crossroads Inn; strain Toadstool),
  The Wildwood (Old Oak Woods, Bogwater Fen, Lantern Lake, Ranger's Ridge; Mirecap), The Works (Cogsworth Depot,
  Market Town, The Brewery, The Ironworks; Rustcap), Under the Hill (Copperdeep Mine, Glimmer Caves, The Old Hold,
  The Catacombs; Nightshade), The Rot (Sporefall Wood, The Withered Abbey, The Weeping Garden, The Rootgate; Char).
  Room 6 is the raid at the Root (strain Char).
- DESTS 5, ROOMS 6 (raid), STAGES 3. A room's horde comes in three stretches with no lull: depthOf(room, stage) =
  3(room-1)+1+stage (room 1 = depths 1-3 ... room 5 = 13-15). Each stretch holds what its old room did
  (24 + 4.5 x depth, x1.6 per extra player); the next is let out once the last of this one is out (Descent.allowed
  replaces the round's 20%-then-even release, per stretch). Stepping deeper (stepDeeper) sets g.round = depth (all
  scaling), restarts the per-round drop caps, runs the round hooks quietly (class levels, XP, gold, revive clock,
  OnRoundStart procs: three times a room, as before) and bumps dRooms. Raid depth 17 (was round 20: the run is 15
  old rooms deep now, not 19). Toasts: 'More are coming, and they are tougher' / 'The last of them are coming'.
- Bosses: rooms 2 and 4 (BOSS_ROOMS); room 2's from tiers 1-2, room 4's from tiers 3-4. isBossRoom also counts the
  raid's room (its fight ends when its boss dies; without that the raid room 'cleared' at once and the run was won).
- After every room: workbench, Mystery Box (one free roll), Compressor (if unlocked), ammo, the way on. The way on is
  titled with the next place's name and region (a boss waits there / where the Blight comes up).
- Route: one per region in order (built destinations of that region; an old room stands in until one is built:
  DEST_ARENAS in map_descent.js, empty until the first destination). nameOf/regionOf; banner = the place's name.
- HUD: ROOM shows 1-5 (RAID after); run-end stats show the room. Lobby chip: '5 rooms and the raid - best room N'
  (best depth / 3). Achievements: reach room 2 / 3 / 5; 'Clear 30 rooms' (dRooms counts three per room; per: 3 in
  the challenge list). Quartermaster refills 90% on a room clear (three old rooms' worth).
- tests: dst/run.json plays all five rooms (kills everything each frame) and enters the raid: depths 1-15, horde
  100/140/181/221/262 solo, bosses only in 2 and 4, box + compressor + bench + ammo after each, raid at depth 17 stays
  in its fight. dg0 [55,[],[]]; wt clean.

## (66) Destinations: the framework, and the first place, Bramble Farm
- The first of the 20 destinations (65). Each is a real place, handmade, built and checked one at a time.
- Framework:
  - dest.js: DEST_DEFS (spacing DSP 20000; Bramble: hx 5400, hy 5800, H 2600, flip 1, ambient bed S_AmbWind, its own
    air palette). buildDest builds the place inside M.at at its origin (zone group 'dest:key'), rings it with an
    invisible Blocker fence and a nav-blocked band outside, turns its spots to world, sets A.dest {key, region, name,
    flip, bed}, bossAt, beds and title, lays spawn marks on a staggered 900 grid (kept 1500 off the spawn, 900 off
    the exit, 500 off the bench and the box), then solidifies (0 added at the farm: everything chunky has a body).
  - dest_kit.js: S (a shape at a spot), body / round (fitted bodies; nav off for things you step past), lit,
    patch / blot ground cover, path (a wavering dirt ribbon with edge stones; skip(x, y) keeps the stones off floors),
    lineDist, clear(x, y, m) (a spot m clear of every ground-standing body built so far: for scattering).
  - dest_props.js: the Vale's pieces (farmhouse, barn, silo, coop, cart shed, duck house, drystone walls, gate posts
    and leaves, pump, churn, scarecrow, haystacks, hives, wheelbarrow, ladder, baskets, rail fences, raised beds,
    sign, plough, furrows, apple trees, wheat fields, far trees, hedge lumps, Blight masses). Sizes snap to a few
    variants (pick) so pieces instance.
  - map_descent.js builds the destinations after the village (DEST_ARENAS); navInit covers their bounds. The run
    takes the region's built destination for its room, else an old room stands in.
  - world.js: SolidRot (a body with a full turn: roof slabs, a leaning ladder). Static sprites (lamp halos, decals)
    are kept per chunk (staticRec, shownChunk): the farm's horizon no longer sparkles with other rooms' halos.
  - sector.js: a destination's strain beds come from A.beds (each used once); no generic creep blotches there (they
    read as stains on grass); hazard damage goes by depth.
- Bramble Farm (the Vale, room 1): the lane comes in at the south gate past the sign; the packed-earth yard with the
  well, pump, trough, cart and sacks; the farmhouse west of it (kitchen garden, woodpile, washing line, bench); the
  great barn north of it with the track running through it door to door (hay down one aisle, stalls down the
  other, lanterns); the silo at its shoulder; the pond with reeds, lilies, a rowboat and a duck house, the windmill
  beyond; the pumpkin patch and vegetable beds east; the coop and its run; the cart shed; the orchard (ladder,
  baskets, windfalls) south-west; haystacks and hives north-east; the round threshing floor at the north gate where
  the stations come up. Drystone walls and a hawthorn hedge round it, a hedgerow across the south-east field with a
  way through east of the coop run, the ploughed field beyond, wheat fields and the Wildwood's edge outside. The
  Blight came up under the barn: a mass bursting through its floor, pale veins running out, toadstools along them,
  the Vale strain's puffball beds in six places. Meadow tufts thicken along the walls and hedges.
- Solid: buildings (walls, gables, roofs, chimney), walls, fences, every hedge bush (an eight-sided body per bush, as
  wide as its leaves at chest height, on the walking grid), trees, rocks, stacks, hives, carts, crates, toadstool
  clusters, the duck house. Only grass, reeds, flowers and the beds' greens let you through.
- Checks: loose parts inside sculpted shapes 0 (apples hang at the canopy mesh's corners, where they always touch;
  blossoms sit on the hedge skins); floating 0 of 857; invisible walls 0; clipping only into a piece's own bodies or
  where things abut (stall fronts on the barn wall, the Blight through the barn's corner); walking grid 10022 of
  10025 cells reachable (one corner cell), every spawn mark reachable; the horde reaches the player at 8 spots
  (barn, behind the house, pond shore, threshing floor, coop run, orchard, patch, yard), none stuck (Spitters and
  the Golden Truffle are left out of that count: they keep their distance by design). The place's own meshes:
  220 draw calls, 927k triangles (the village: 336, 1.3M).
- Fixed on the way: the hedgerow's way through opened onto the coop run's fence, so the walking grid had it shut and
  the horde went round the hedge's end (moved east of the run; the bushes beside it are the small ones, set back);
  the track's edge stones poked up through the barn's boards; tufts are kept clear of every body.
- tests/dst: look.py (stills: top, oblique, eye level), scan.py + dscan.js + fscan.js (walk-through, invisible
  walls, clipping, floating), shapes.py + shapescan.js (loose parts inside shapes), nav.json (reachability),
  chase.json (horde pathing from 8 spots), perf.py (whole-frame cost), tri.json (the place's own meshes), run.json.

## (67) Bramble Farm, second pass: true boards, a new coop, new workbench and compressor, the stations laid out
- User (after playing the farm): the barn's floorboards and walls, the grain silo and the chicken coop not up to
  standard; the stations and the box oddly placed; the workbench and compressor models don't fit the world in design
  or palette.
- Cause of the barn/silo/coop look: boards, battens and staves were blobs with few segments. A blob's poles taper its
  long ends to points and four segments round make its section a diamond: battens ended in spikes with daylight
  between them, the silo's staves the same over its base, the porch boards' ends a sawtooth.
  - propkit: Geo.box() (six faces with their own corners: square ends, crisp edges, a colour per face) and shapeB,
    a shape builder that draws any squared-off blob (e 8 or more, no warp) as a true box. dest_props.js and
    dest_props_wood.js build with it; the village's pieces are unchanged.
- Barn: battens, backing, trim as boxes; the stone footing laid in two courses of blocks; the floor a dark deck under
  boards laid in staggered lengths, the worn ones pale down the middle, the farm track's ribbon now under the deck.
- Silo: staves as boxes round a dark core (no gaps), a base of stone blocks in three staggered courses, a cap ring.
- Coop (rebuilt, CP sizes): a hen house on its corner posts, whitewashed boards on a frame round a dark core, a red
  shingled gable roof with overhangs and a ridge board, the pop-hole with its slide door and a cleated ramp, a nest box
  with three hatches under a hinged lid, a wired window at the back. It now faces its run: pop-hole and ramp into it.
- Stations (station_shapes.js, sculpted with the same kit and colours as the world; Interactable.sculpt draws them):
  - Workbench: a tinker's bench under its own red shingled roof: oak top on stout legs, drawers with brass pulls, a
    shelf with a crate of scrap, rope and a bucket; a brass-jawed vise with a gun's action in it; a green cloth of
    gears, a spring and screws; an oil can and a small anvil; behind it a board of tools on pegs (hammer, saw,
    wrench, brace, file, calipers) and a shelf of jars; the name board on posts on the roof. The lantern (lit), the
    turning gear and the Blight's glowing caps at its foot are kept.
  - Compressor: an old screw press: an oak base block in iron straps on a plank deck, two oak posts in iron bands, a
    crossbeam with the name board across its face, a brass screw with a spoked iron wheel on top; the iron platen hangs
    from the screw (the ram group); two copper dishes glowing amber in the bed; a copper chute down to a tray; a gauge
    and a red-knobbed lever on the posts. Text cream and brass (no more teal).
- Layout (descent: S.pressYaw turns the compressor on its own; the bench's ring follows the bench's facing): on the
  threshing floor the box stands at the north side with the way on behind it, the workbench and the compressor either
  side of the floor, turned in towards it and towards you as you come up (bench [-660, 4620] yaw -25, press
  [660, 4620] yaw -155, box [0, 4900]). The chest spot is the box's (its ring lights the box).
- dest.js: a destination can be wip (only built in test builds; the run takes an old room for it). Old Oak Woods is
  wip (dest_oakwoods.js, dest_props_wood.js: oaks, the great oak, a fallen oak, the lodge, woodshed, camp, charcoal
  mounds, lean-to, standing stones, footbridge, hide, arch); blightMass takes a strain palette ('mire').
- tests: dst/sheet.py (a sheet of sculpts, each framed: __dprops / __wprops / __sprops in test builds); look.py
  'clear' (the room cleared, the stations up); shapes.py ... st (the stations' sculpts too): 0 loose parts; farm
  floating 0, invisible walls 0, clips only self or abutting; grid 10022/10025, all spawns reachable; chase: the horde
  reaches every spot (the stragglers it lists are walking round the barn to its doors); dg0 [55,[],[]]; wt clean;
  run.json to the raid; village floats 0.

## (68) The box is not in front of the way on
- User: no Mystery Box in front of the portal. Destinations now keep the way up the middle of the stations' floor
  clear to the way on: the workbench and the compressor stand side by side on one side of the floor facing in, the box
  across from them on the other side facing in (Bramble Farm: bench [-700, 4830], press [-700, 4330], both yaw 0; box
  [700, 4600] yaw 180; Old Oak Woods the same on its flagstone floor). The chest spot follows the box.

## (69) Old Oak Woods, the Wildwood's first place (room 2)
- The old wood north of the Vale where the foresters work; strain Mirecap; a boss at the end (room 2). Layout (local):
  the forest road in under a timber arch with the wood's name on it (both faces), boulders and a waymarker; the
  forester's lodge west of the road (log cabin, porch with a lantern, stone chimney, woodshed, chopping block, axe in
  a stump, rain barrel, washing line, fenced herb beds); the woodcutters' camp east (three log piles, the saw trestle
  with a two-man saw, stumps with axes, a canvas tent, a campfire with a tripod and pot, log seats, a cart, crates,
  sacks, a lantern post); the brook across the middle (dark water on a muddy bed, stones, reeds) with a footbridge on
  the road and two fords; the charcoal burners' clearing west (two earth mounds with wood ends at their feet and
  embers at their vents, a lean-to, cordwood, sacks); the stone circle east (seven standing stones, two fallen, the
  altar); the great hollow oak by the road; the glade (the boss's ground) with the fallen giant along its west side,
  the Blight's heart heaving out of its root plate, pale threads across the grass; the flagstone floor at the north
  end for the stations, the road out between two old oaks; a hunter's hide in the north-east; a ridge of boulders
  on the east edge; oaks everywhere else, thickest at the edge, holly and hazel under them, ferns, fallen stumps; the
  Wildwood and hills beyond.
- Pieces (dest_props_wood.js): oak (buttress roots that dive into the ground, boughs, crown above head height),
  greatOak (the hollow, burrs, a rolled lip of bark), fallenOak (root plate stood on edge, broken boughs, shelf fungus),
  stump (rings, an axe), logPile (logs hard against each other, stakes), fern, logCabin (notched logs, openings cut in
  the courses, gables, shakes, chimney, porch) + CB, woodshed, sawTrestle, tent, campfire, logSeat, charcoalMound,
  leanTo, standingStone, altarStone, footbridge + FB, waymarker, hide + HD, woodArch, flagFloor, rainBarrel.
  blightMass 'mire'. dest_kit: plan() lays out trees and bushes so no pocket of open ground is ever sealed (the
  thing walling a pocket off is left out until every open cell is reachable); exactNav (this place) gives bodies their
  true footprint on the walking grid (a turned box's rectangle, a round body's circle, + 28) and trunk() the same for
  one round body. Why: a creature that can see you walks straight at you, and a grid cell shut but open on the ground
  turns it back there: it jittered at the corners of square footprints round trunks and turned log piles.
- Walkable decks are low: the porch and the footbridge at 16 (at 26 and 34 creatures failed to step up onto them and
  waited at the edge). The bridge runs square to the grid; the water beside its rails is shut and so are the grid
  cells along the rails' outsides, so the horde goes round the rails' ends onto the deck. Wide bosses take the fords.
- Checks: loose parts 0; floating 0 of 1303; invisible walls 0; clipping 0; walk-through only reeds and herbs;
  grid 10211 of 10211 cells reachable, every spawn reachable; chase from 10 spots (lodge porch, camp, bridge, charcoal,
  circle, great oak, glade, floor, hide, west ford) clean on most runs, an odd straggler mid-route at most; bosses spawn
  in the glade and reach the player across the wood (the far camp by the east ford in about 40 s). Cost: 219 draw
  calls, 1.19M triangles (the village 336, 1.3M).
- tests/dst: nav2.json, chase2.json, boss2.json (room 2), look.py/scan.py/shapes.py take the room.

## (70) No buffs leaking into the Descent; Carapace without the shell; no act titles
- "RUSH" kept popping up: an evolved gun's Tune-Ups ("...reload speed") were caught by the Rush family's word test in
  builds.js buildOf, so holding a gun evolved twice woke RUSH I (banner + toast + the dash power) every time you switched
  to it. buildOf now returns null for `bench` upgrades as well as parts.
- Character buffs in a run: game.enemyKilled still dropped the old boss buff (rollBuff, the chest pool, which can also
  pick 'me' parts) beside the Descent's own boss parts. That drop is now outside the Descent only.
- Carapace (mech 'shell' removed, now null): no immunity during the Spin, no "SHELL" / "ON ITS BACK" floaters (nothing
  showed it on its back). The Spin is a triple ram labelled "RAMMING - out of its path"; it stands dazed 2.4 s after,
  like any boss. desc: "Rams across the room, again and again. Get out of its path." (content.json and
  tools/descent_content.py). Rule: no boss text that claims something the model does not show.
- Boss bar: no "ACT I/II/III" and no act names; the mid-screen act card is gone. The change still happens at 2/3 and
  1/3 (roar, ring, "IT ROARS - POUR IT ON", the bar flashes); the two notches stay. PH names stay in bossx.js unused.
- Test: /tmp/t/fix1.json (Tune-Ups x4 -> no family; Carapace hurt mid-spin; no ACT text; boss drops = 2 parts).

## (71) Old Oak Woods: the brook can be waded anywhere
- The brook was shut (BlockerYaw boxes along it, two beside the bridge, and grid blocks) except at the two fords and
  the bridge. All of that is gone: players and creatures cross anywhere. The water is a shade lighter so it reads as
  shallow; the fords' stones stay as dressing. The bridge keeps its solid rails and the grid strips along them.
- Checked: raycasts along the whole brook at 30/80/140 hit nothing in the water; the player walks across at 12 points;
  grid 10239/10239 reachable; chase from 10 spots (4 beside the brook) 0 stuck; both bosses reach the player from 5
  spots (the camp in 26 s, was about 40). Test: /tmp/t/brook.json, brook2.json, brook3.json.

## (72) Cogsworth Depot (The Works, room 3) built
- dest_depot.js + dest_props_works.js. A walled railway depot, 11200 x 12000: the line in and out under arches in the
  south and north walls, the road in at the gate (GX 700) beside the south arch; the station (house, platform with its
  canopy, name boards, benches, churns; ramps at both ends), the loop, the engine and a train of wagons; west of the
  line the signal box, coal stage, water tower, turntable, engine shed, two water cranes; east the goods sidings under
  the gantry, the goods shed and its platform (ramps, hand crane), the burst van where the Blight (Rustcap) came in.
  The four quarters: coal merchants' bays and the weighbridge (NE), stables with hay, trough and pump (E), the gangers'
  mess in an old carriage body with rail racks and the trolley on its spur (SE), the railwaymen's allotments (W), the
  engine works' yard with a boiler on trestles, sand house and ash heap (NW). A closed footbridge over the lines.
- Ground: packed earth, black cinders either side of every line (kit `band`), setts on the roads and the station
  approach (kit `settRoad`: rows of setts on grit, kerbs that stop where a line crosses), timber level crossings
  laid wherever a road meets a line, weeds along the walls, coal dust, puddles. Lines come from one LINES list
  (cinders, crossings and tracks agree); each track a hair above the last.
- Track: `track()` now has a grey ballast bed (mottled, oily middle, sloped shoulders), sleepers bedded in it, rails at
  RAIL_TOP 10.4; everything on rails stands at RAIL_TOP. Buffer heads now face along the track (they lay flat).
- propkit: tube caps: 'flat' (full radius to the ends, closed by discs); shapeB makes it the default for the
  destination pieces, so short bars, legs and rails no longer come to points (logs end sawn). Destination prop
  functions normalise their seed (abs, round): a negative seed picked no colour (the black crate). village crate too.
- The village notice board's posts now run up to its roof (it floated); the depot uses its own timetable board.
- Footbridge: towers solid; each stair a 60-degree slab (too steep to walk) over its stringers, its underside boarded
  in and solid; boarded across at the foot. Wall corners closed (outer wall runs reach the side walls' outer faces).
- Checks: loose parts 0 (166 shapes; farm and woods rescanned: 0), floating 0 of 466, clipping 0, invisible walls 0
  (walk-through: only the scanner's blind spot on the middle pumpkin, whose bed body covers it); grid 11548/11548
  reachable; chase from 18 spots clean after: hay moved off the stable front, a low edging instead of the allotment's
  fence (creatures that see you beeline into a fence), ramps on the platform ends. 210 calls, 823k triangles.

## (73) Copperdeep Mine (Under the Hill, room 4) built
- `dest_mine.js` + `dest_props_mine.js`. A cavern cut into the hill for its copper, about 10,000 x 10,600, its
  faceted roof (`ceilZ`) held up by pillars of the hill's own rock, walls faceted low-poly with a copper seam in the
  north face. You ride the lift's cage down at the south end (lift head, cage, sheave; tally hut, bench, bell post);
  the tramway runs north up the middle to the seam, with a branch west to the old galleries (three adits, tool racks,
  a winch, log piles) and one east to the smelter (brick furnace lit at its mouth, its chimney up through the roof,
  bellows, spout and moulds, slag heaps, copper ingots, charcoal sacks and heap, quench trough, rain barrel). Miners'
  camp NW (huts, campfire, seats, washing line), still pool NE (jetty), stamp mill and scaffolds by the seam, a
  flagstone floor at the way on (bench, box, compressor). The Blight (Nightshade) heaves out of the seam.
- Lamps: lamp posts along every line, strings of lanterns, up to 28 lanterns along the wall foot; scree along it.
- Boss arena: the open middle (bossAt [0, 300]); the Creeper bosses (Rootworm, Devourer) reach every corner, the
  slowest (Devourer, with its pauses) in about 30 s from the far ends.
- Fixed on the way: furnace bricks picked their colour with a negative index at the lower corners (black blocks);
  every built destination and the village were then checked for any vertex with no colour: none.
- Checks: loose parts 0 (5995 shapes scanned), floating 0 of 553, clipping 0, invisible walls 0; walk-through flags only
  on huts, scaffolds, lift head and stamp mill (the scanner's blind spot; raycasts hit them). Grid 9513/9513
  reachable; chase clean from 12 spots. 130 calls, 268k triangles.

## (74) Sporefall Wood (The Rot, room 5) built
- `dest_sporefall.js` + `dest_props_rot.js`. The old pine wood above the Root, dead: the gnomes burned a firebreak
  across it to hold the Rot back and the Blight came back through the ash as the Char. Way in under the timber arch
  (grey lichen, not moss), the quarantine barrier raised, a QUARANTINE board; the expedition's camp (tents, fire,
  cart, crates); the woodsman's cottage gone to the Char (log cabin with grey lichen, woodshed, a garden of dead
  bracken, the Char heaving against its back corner); the fire-watch tower (legs on footings, bracing over head
  height so you walk in under it, ladder through a hatch, cabin, shingled roof, pennant, alarm bell, beaters racked at
  its foot); the burnt break right across the middle (patchy black and ash ground mesh, 70 black snags and stumps, a
  few with embers in their cracks, burnt pines at its edges); the crews' station in it (pump cart with its hose run
  out, beater rack, buckets, trough); felled logs stacked north of it; the still pond (wade it anywhere; drowned pines,
  dead reeds, jetty, boat); the grove of 13 great Char caps with puffballs; the great dead pine at the heart, the Char's
  mass out of its hollow, dark threads with hot spots across the ground; the flagstone floor and two waystones at the
  way on. No boss here (room 5 leads to the raid).
- New pieces: deadPine (silver-grey, spars and twigs, old man's beard lichen, one in three snapped, Char brackets over
  head height, a burnt version), greatPine, fallenPine (+ bodies helper), burntSnag, giantCap, puffballs, fireTower,
  pumpCart, bucket, beaterRack, roadBarrier, warnBoard, bracken, deadReeds, jetty, farPine, bareHill.
- The air: a destination can now carry `ambient` (dest.js -> arena.dest.ambient, called from game.js each frame).
  Sporefall's drifts spores down round you all the time, embers off the break, and a thicker fall plus embers round the
  heart. look.py: new `eyes:x,y,deg` view, eye level after six seconds in place so the drift shows.
- Shared changes: logCabin(seed, moss, lichen) and woodArch(w, moss) take their moss colour (keys unchanged for the
  defaults); dest_kit path(): edge stones of a path laid late (higher) now reach down to the ground.
- Checks: loose parts 0 (12863 shapes scanned), floating 0 of 945, clipping 0, invisible walls 0; walk-through only the
  pond's reeds and the garden's dead stalks (soft plants, as before) and the scanner's long-object blind spot on one
  garden fence (raycasts stop at it from both sides). Grid 11901/11901 reachable; chase clean from 24 spots (only
  Sporecallers keep their range, by design). 201 calls, 636k triangles.

## (75) Cider Orchard (The Vale, room 1) built
- `dest_orchard.js` + `dest_props_vale.js`. The cider makers' orchard below Thimblewick, late summer, the crop on the
  trees. A hedge all round, the lane in at the south gate (sign CIDER ORCHARD), the keeper's thatched cottage (well,
  flower beds, washing, chopping block) and three hive benches by it; the track up the middle between four plots of
  pruned apple trees in rows (red or green-gold crop, windfalls under some, ladders against a few, baskets); the
  dovecote in the west; the cider yard in the east: the twin-screw press under its open tiled shed (cheese of straw and
  pomace, screws, capstans, the tub under the spout), crates of apples, the horse mill (stone chase, runner wheel,
  sweep), the barrel store (two racks), the cooper's corner (stave stacks, a barrel raised over its cresset, lit),
  the pomace heap. The old orchard in the north-west with the wassail tree (ribbons, four lanterns lit, mistletoe):
  the Toadstool heaves out under it, pale threads and red caps down the rows. Way on: a sorting yard of setts by the
  north gate, crates stacked along it, a cart of barrels. Bees about the hives and wasps at the pomace (`orchardAir`).
- New pieces: orchardTree (apples hung at the leaf masses' own corners so none floats), windfalls, appleCrate,
  barrel, barrelRack, ciderPress, pressShed (middle truss optional), horseMill, staveStack, barrelRaising, dovecote,
  wassailTree (+ wassailLamps), pomaceHeap, orchardCart.
- Shared fixes: blightMass's mats sat a hair above the ground (now just under it) and the toadstools on and round it
  now run their stalks down into the ground (they could stand on air between mats). shapescan.js: anything reaching
  the prop's foot (z 0) or sunk below it counts as standing on the ground. Rescanned: farm, woods, depot, mine and
  Sporefall Wood all 0 loose.
- Hedge strip and corners shut on the walking grid (no pockets behind the hedge).
- Checks: loose parts 0 (29476 shapes), floating 0 of 1004, clipping 0, invisible walls 0; walk-through only grass
  tufts and the garden flowers (soft plants). Grid 10398/10398; chase clean from 20 spots. 191 calls, 746k triangles.

## (76) Bogwater Fen (The Wildwood, room 2) built
- `dest_fen.js` + `dest_props_fen.js`. Reed and black water past the old woods. The old causeway (gravel, stakes along
  it) comes in at the fen's board (BOGWATER FEN) and runs north over two dykes on plank bridges. The eel-catcher's hut
  on its stilts at the West Mere (ladder to its porch, jetty, two punts, eel traps, nets drying, his fire); the boss's
  ground is the open fen east of it; the drainage windpump on the south dyke (tarred smock, white cap, lattice sails,
  fantail, scoop wheel's housing in the water); the peat cuttings beyond (black pits, stacks drying, barrow, lean-to);
  the duck decoy's pond and netted pipe with its reed screens (north-west); the Big Mere with the drowned chapel on its
  island (roofless, broken walls, west door and east window under their arches): the Mirecap came up through its floor,
  pale threads out over the water. Pollard willows line the dykes; alder carr thick round the edge. The way on is the
  staithe, a stone landing with mooring posts. Will-o'-the-wisps drift over the meres (`fenAir`).
- All the water is shallow: wade it anywhere (meres, dykes, pits are drawn, not walled). The decoy pipe is shut on the
  walking grid (nowhere to go between its hoops).
- New pieces: pollardWillow, alder, fenReeds (lighter than the village reeds), windpump, stiltHut, punt, eelTrap,
  netRack, peatStack, peatBarrow, decoyPipe (+ decoyHoops), reedScreen, chapelRuin (+ chapelWalls).
- Checks: loose parts 0, floating 0 of 1300, clipping 0, invisible walls 0; walk-through only reeds and sedge (soft
  plants). Grid 12685/12685; chase clean from 16 spots; both bosses reach every corner in 3-14 s. 146 calls, 638k
  triangles.

## (77) Market Town (The Works, room 3) built
- `dest_town.js` + `dest_props_town.js`. The town the works sell their goods in. Main Street comes up from the south
  between terraces of houses and shops (brick, painted render, timber frame; slate and tile; shopfronts with fascias,
  striped awnings, a key, a boot, a loaf or a kettle hung over some doors), across Mill Lane, into the Market Square:
  great flags, the market hall on its piers, stalls in rows with their goods out, the pump and trough, the bandstand,
  gas lamps round it, and the town hall on the north side under its clock. The Rustcap came up through the flags in
  the middle of the market and burst two stalls; its threads run out over the square and up the street, caps along
  them. Church Street runs north to the church in its yard (headstones, yews) and the vicarage; the cattle market (pens,
  the auctioneer's office, the weighbridge) lies east of the square; the gasworks south-east (holder, retort house and
  its stack, coal); the allotments north-east; back gardens behind every terrace, reached by alleys. The way on is the
  little square at the top of the town past the town gardens. Motes of the Rustcap drift down the streets (`townAir`).
- Houses close up along a terrace with nothing past their party walls; the ends of each row get side windows and
  quoins. The walls, both roof slopes and the chimney of every house are solid.
- Pen rails are thinner than a walking-grid cell, so the cells either side of each rail are shut (a rail falling
  between cell middles had left a gap the creatures tried to walk through). The bandstand has no rail, and the wrecked
  stalls lie low (step over), so nothing in the square pins a creature or turns a broad one (a Puffball) away.
- New pieces: townHouse (+ HS, the heights for bodies), marketStall, stallWreck, marketHall, townHall, bandstand,
  gasLamp, pillarBox, parkBench, townBoard, gasholder, stack, church, headstone, coalHeap, penRail, bedPlants (a light
  planting for raised beds).
- Checks: loose parts 0, floating 0 of 774, clipping 0, invisible walls 0; walk-through only grass tufts and one wrecked
  stall's canvas. Grid 7830/7830; chase clean from 40 spots (a slow walker taking the long way round a terrace showed
  as stuck twice; traced: it was walking to an alley). 199 calls, 608k triangles.

## (78) Glimmer Caves (Under the Hill, room 4) built
- `dest_caves.js` + `dest_props_cave.js`. The caves the gnomes come to see by lantern light. You come down the rope
  ladder under the Sunhole (the roof open to the sky, a log wedged across its throat, ferns where the light falls), by
  the guide's hut and the caves' board; the show path runs north between two walls of rock into the Glimmer Hall, a
  great dome where the biggest crystals stand glowing (violet and lake-blue), crystals hang from the roof and
  glow-worms light it like stars (laid on the roof's own faces). West, the Crystal Gallery, thick with crystal and
  stalagmite; east, the Mirror Lake under its cascade, a boardwalk across the shallows, a boat drawn up. North, the
  gem-gatherers' camp (tents, fire, sorting table, crates of crystals) and, north-west, where the Nightshade came up
  through the rock and the crystals round it went dark. The way on is the Deep Way, a shored tunnel north. Motes of
  light drift, drips fall from the roof, dust turns in the Sunhole's light (`cavesAir`). The boss comes in the hall.
- Six masses of rock divide the chambers: each a mesh of its own, solid by blocks along its every face (as far out as
  the rock comes at walking height) and shut on the walking grid inside. The ways between chambers stay clear of
  scattered crystal and stalagmite (300 either side), and nothing is scattered closer than a brute can pass to
  anything else, then the kit's plan() drops any piece that would shut off open floor: every boss, broad ones too,
  reaches every corner.
- New pieces: crystal (+ CRB, its reach at walking height), hangCrystal, stalagmite, stalactite, caveColumn, cascade,
  gemTable, crystalCrate, boardwalk (no rail).
- look.py: an `at:` view (camera at, looking at), the roof's shapes hidden from above, and no boss in the stills.
- Checks: loose parts 0, floating 0 of 513, clipping 0, invisible walls 0; walk-through only the guide's hut (a
  scanner artifact: its door's many pieces pull the probes' centre; rays from all round hit its body). Grid
  8378/8378; chase clean from 16 spots (only Sporecallers holding their range); both bosses (broad ones included)
  reach every spot. 174 calls, 193k triangles.

## (79) The Withered Abbey (The Rot, room 5) built
- `dest_abbey.js` + `dest_props_abbey.js`. The gnomes' old abbey on the edge of the Root, fired by the brothers to hold
  the Rot back; the roofs burned, the tower fell into the crossing and the Char came back through the ashes. Its heart
  grows out of the tower's rubble under the one arch of the tower still standing, the bell fallen beside it. The
  pilgrims' road comes in at the south through the gatehouse (portcullis jammed half up) into the outer court: the
  founder's statue (his hood broken off at his feet), the guest house with its chimney still standing, the fishponds
  gone to black sludge. North of the court the cloister (round arches on paired colonnettes over a low wall, an opening
  in the middle of each side, the south arcade half fallen; a dead garth, its well and a dead pear tree), the refectory
  with its tables burnt to the trestles, the west range, the chapter house (three arches from the walk, its stone
  bench, the abbots' slabs), the slype; the infirmary (burnt beds, Y-tracery in its chapel window) and the physic
  garden's dead herb beds and sundial. The church: the west front with its great window (tracery whole), the nave's
  north arcade standing to its clerestory and the south one fallen to stumps and drums, roof timbers down across it
  (one leaning on a pier), the transepts, the choir with its altar, the founder's tomb and the east window's broken
  tracery. Graves round it (wooden crosses, some burnt or leaning, a few stones, the tall ringed cross, abbots'
  tombs), the dead orchard west, the dovecote north-east (open on its south side, nest-holes inside), the precinct
  wall round it all, broken through twice south of the court. The way on: the flagged floor at the north end and the
  north gate. Ash drifts down all the time; embers rise off the heart (`abbeyAir`).
- Walls are built course by course (`ruinWall`): running bond, ragged ruined tops, gables, string courses, coping,
  buttresses; openings pointed, round, square-headed (colonnettes or a pier standing in them) or broken through as a
  V; voussoirs round every head. Every block stands on the course under it (or on a pier or colonnettes), so nothing
  hangs where a breach took what held it. The bodies follow the blocks exactly (columns between every block edge),
  so a 360 door is three cells wide on the walking grid and broad creatures use it.
- New pieces: ruinWall/wallBodies, ringWall/ringBodies (the dovecote), pier (clustered, whole or broken),
  fallenDrums, rubble, tracery (3 lights and a ring, or 2 lights), tombChest (an effigy with its hood and beard),
  deadTree, stoneCross, pondKerb, bell (lying on its lip, its clapper inside), charBeam (lying or leaning), well,
  herbBed, graveCross, highAltar, founder, portcullis, flags (a floor of flagstones, some lifted), sundial, deadTuft,
  ledge, graveSlab, cot.
- Creatures do not step over low bodies reliably, so everything low that has a body shuts its cells on the grid
  (beams, benches, burnt beds, the altar's steps), the ponds' kerbs have none (wadeable), and Char growths stay out of
  doorways. Things thinner than a cell (grave crosses, headstones, reeds, the warning board) shut their cells with a
  band so no creature is sent through them.
- scan.py now checks clipping for whichever destination DEST names (it used Bramble's lines before) and knows the
  wallX/wallY helpers.
- Checks: loose parts 0, floating 0 of 903, clipping 0, invisible walls 0, walk-through 0. Grid 10700/10700; chase
  clean from 16 spots. 270 calls, 600k triangles.

## (80) Millbrook (the Vale, room 1) built
- `dest_mill.js` + `dest_props_mill.js`. A mill village on the brook, a morning's walk down the Vale from
  Thimblewick, built with Thimblewick's own houses: thatched cottages and mushroom cottages round the green (its
  well, its old oak, the maypole with its ribbons plaited round it after the dance), the bakery with its brick oven
  and chimney, the smithy (open shed, hearth, hood and chimney, bellows, anvil, quench trough), the little shop;
  gardens of cabbages and pumpkins, flowers by the doors, woodpiles and washing lines. The stone bridge (coped
  parapets, cutwaters both ways) takes the lane over the Mill Brook. North of it the mill pond above its weir, the race
  from the sluice along the mill's south wall where the great wheel turns, the mill (stone ground floor, boarded floor
  over it, red tiles, the lucam with its hoist and chain over the yard door); the Toadstool came up through its floor
  where the grain lay spilled and its heart has burst out of the east door. The yard: the granary on its staddle
  stones, carts, flour sacks, the miller's house. Downstream the washing stones, stepping stones, pollard willows, a
  boat tied up; stooks in the north-east meadow, haystacks and the cart shed in the south-west, raised beds, hives and
  old apple trees south-east, a wood above the pond, hedges round it all. The way on is the crossroads at the north
  end with its finger post. Thistledown drifts over the meadows, a mist lies on the water, flour dust round the mill
  (`millAir`).
- New pieces: millHouse, millWheel, raceKerb, weir, sluice, cutwater, granary, breadOven, smithy, maypole, stook,
  washSlabs, fingerpost. The bridge's parapets are the abbey's coursed wall, unruined and coped.
- Fixed in shared pieces: the mushroom cottage's door arch stood off the stem (now one piece with the jambs and the
  door's head), and a hedge's blossom could float off its leaves (now placed at the leaves' own corners).
- Checks: loose parts 0, floating 0 of 903, clipping 0, invisible walls 0, walk-through 0. Grid 10230/10230; chase
  clean from 16 spots (one Sporeling slow round the sluice: traced, it gets there). 192 calls, 671k triangles.

## (81) Lantern Lake (the Wildwood, room 2, a boss room) built
- `dest_lake.js` + `dest_props_lake.js`. A lake in a clearing of the old forest, at dusk, where the forest folk keep
  Lantern Night: the Blight came while the festival was being got ready. The road comes in from the south under the
  festival's arch (LANTERN LAKE on its board, a lantern at each end of its beam) between lantern posts to the green on
  the south shore: a canopy of lantern strings from a tall pole out to a ring of eight, bunting between those, the
  supper laid on four trestle tables under it (bowls, jugs, loaves, cups), stalls round it selling lanterns, cloth,
  bread and pots, two knocked flat with their lanterns dropped in the grass. The boardwalk runs from a flagged quay
  across the shallows on two landings to the island, lantern posts standing in the water along it; on the island the
  pavilion (eight posts, a ring beam, a shingled roof on hip rafters, a finial) with the great lantern on its chain and
  a lantern under each corner of the eaves, a round tree with stones at its foot. West of the green the
  lantern-makers' hamlet: their workshop and their house (log cabins), three drying racks hung with lanterns (some
  papered, some still bare frames), the makers' benches (paper, frames, a paste pot and its brush, cord), withies
  stacked, a woodpile, a handcart; their boathouse (boarded, open to the water, a boat inside) and jetty below it with
  rowboats tied up. The old weeping willow on the west shore with a bench under it. East, the festival field with the
  beacon built and never lit and straw bales round it, festival poles and bunting along its west side; the boss
  comes in the middle of it. North-east, the festival-goers' tents round their fire. The Mirecap came down the stream
  from the north: its heart in the reeds where the stream runs into the lake, masses up the stream and along the
  north shore, its threads out over the water to the island and up the path to the stones; the lanterns near it have
  burnt out to their frames and a dropped one or two lie on the trail. The footbridge takes the north trail over the
  stream. Lantern boats float lit on the water, lilies in the bays, reeds in clumps along the shores and the stream.
  The way on: the old standing stones where the forest road leaves north. Fireflies over the grass, a mist on the
  water, the Mirecap's wisps off its heart (`lakeAir`).
- New pieces: lanternString (between poles of two heights), festivalPole, lakePost (lit; deadPost burnt out),
  stallLanterns, pavilion, walkway, landing, lakeJetty, boathouse, lanternBoat, trestle (supper or makers' goods),
  dryingRack, weepingWillow, tent, bonfire, lakeArch, fallenLantern, withies, strawBale, bunting. A lantern's paper is
  a glowing shape of its own drawn with its frame. The lake's water lies at 1.05 so the lamps' pools of light show on
  it.
- Bodies: reeds go in clumps with a clear way between any two; the boathouse's roof body stops at its walls (a tall
  creature brushing the eaves was caught on it); the island's stones lie against its tree's foot; the tall things on
  the tables (jugs, frames, the paste pot) are solid too.
- Checks: loose parts 0, floating 0 of 746, clipping 0, invisible walls 0, walk-through 0. Grid 12268/12268; chase
  clean from 40 spots (two transients traced: a Creeper pausing between lunges, and a Rotcap held on the boathouse
  eaves, fixed); every boss tried (Drifter, Bracketback, Sporeling, Creeper, Blight Rat) reaches the player from the
  field at 14 spots. 214 calls, 677k triangles.

## (82) The Brewery (the Works, room 3) built
- `dest_brew.js` + `dest_props_brew.js`. Hopwell Brewery on the canal, an afternoon's haze over it from its own
  chimney. The road comes in from the south past the brewery's terrace of cottages and its inn, the Tap (its sign out
  over the road, tables laid in front, barrels by the door), to the gate in the yard wall with HOPWELL BREWERY on its
  arch. In the yard: the maltings down the west side with its two kilns (pyramid roofs, louvred cowls) and sacks of
  malt at its doors; the cooper's lean-to on the east side (a cask being raised over his fire, staves stacked, casks
  finished, piles of barrels outside); the steam dray (upright boiler, chimney, barrels on its bed) by the wharf; the
  wharf along the canal with bollards, the crane, crates, piled barrels and the barge moored half loaded. At the north
  end the five-storey tower brewhouse (pilasters, round-headed windows, string courses, the cart door, the lucam with
  its hoist and a sack on the chain, the louvred ventilator and vane on its slate roof); the copper house east of it
  (cast-iron columns and trusses, two coppers set in brick over their fires, their vapour pipes up through the roof);
  the fermenting shed west of it behind its brick arcade, three tuns inside; the mains overhead between them on iron
  trestles down to the wort pump. Behind: the boiler house, its chimney, the coal, the water tank on its tower. Across
  the canal (copings, the lock with two pairs of mitred gates and their balance beams, the keeper's hut, the towpath,
  the brick road bridge, a footbridge in the north) the hop garden in rows on poles and wires, the oast with its white
  cowl and its barn, pockets of hops. West of the maltings the barley in stacks, bales, a cart; barley fields beyond
  the edge, the town's chimneys to the south. The Rustcap came up in the fermenting shed: the middle tun has burst and
  its heart pours out through the arcade; it has come out at the maltings' door, onto the wharf and into the hops, its
  threads across the yard. Its sacs hang from the mains, the copper house's tie beams, the arcade's arches, the gate's
  arch, the crane's jib and the cooperage's beam (`hangs`). Smoke off the chimney and steam off the coppers drift
  east, malt dust by the maltings, rust spores off the heart (`brewAir`).
- New pieces: brewhouse, copperKettle, copperShed, tun (whole or burst), tunShed, maltKiln, oast, hopRow, barge,
  lockGates, steamDray, pipeRun, workShed, firePot, barrelPile, innSign, bollard. brickHouse (dest_props_works) takes
  `coarse: true` for big buildings laid in long bricks (a fifth of the faces); nothing else changes for its old callers.
- The walk-through scan now probes a long thin piece (a row of hops, a run of wall) across its short side: probed along
  its length from its middle, the probe landed inside the piece's own body and missed. Lantern Lake, Millbrook and the
  abbey still scan clean with it.
- Bodies: the lock's balance beams are kept off the walking grid (tall creatures were held under them); the space behind
  the burst tun between its neighbours is filled (it was a pocket a player could have stood in).
- Checks: loose parts 0, floating 0 of 572, clipping 0, invisible walls 0, walk-through 0. Grid 11702/11702; chase
  clean from 32 spots. 164 calls, 621k triangles.


## (83) The Old Hold (Under the Hill, room 4) built
- `dest_hold.js` + `dest_props_hold.js`. The gnomes' forefathers' hold, cut into the hill's granite and left long ago:
  ten halls under their own roofs, walled in coursed granite (the abbey's coursed wall in the hold's stone), round
  arches between them. You come in at the south through the great doors, shut behind you, the day through the crack
  between them and along the floor, into the gate hall: two stone gnomes leaning on their war-hammers keep the inner
  gate, its portcullis up in the arch; braziers, benches, banners from the beams, the expedition's crates and sacks.
  Beyond it the great hall: two rows of carved pillars (chamfered drums, brass-studded bands, a rune panel on every
  face at eye height, stepped capitals) carrying a coffered roof of beams with bosses where they cross; banners hung
  down the nave, braziers by the pillars, shields and crossed axes on the walls, two great hearths either side of the
  gate, the nave's pale runner with the hold's cog set in brass at its middle (where the boss comes), the feasting
  tables, and at the north end the throne on its dais with the banners behind it, the Nightshade grown up beside the old
  king's seat. West, the forges: three hearths with their hoods and flues, bellows, anvils, troughs, the smiths' racks,
  coal and copper, a colonnade down the middle under the beams, the ore tramway in from the delving. East, the cistern:
  its pool under fifteen columns and their groin vaults, stepping stones to the spout (a carved gnome's face pouring into
  a basin). South-west the barracks (stone bunks, footlockers, the long table, a hearth, spear racks, practice dummies);
  south-east the stores (jars, great casks, barrels, crates, sacks, mushrooms drying from the beams). North-east the mint
  (the coin press, the melting hearth, counting tables with their scales) and behind its round stone door, rolled shut,
  the vault: shelves stripped, chests standing open, the gold the looters left heaped in the corner with the Nightshade
  grown through it, and the breach they knocked through the wall from the road a course at a time. North-west the
  delving: raw rock past the masons' last wall, propped with timber, two pillars of rock left standing, the tramway to
  the face and its scaffold, lanterns on posts, the miners' cache, and the breach in its floor where they broke through
  into the dark: the Nightshade's heart grows up out of it, its threads out through the doors to the forge, the throne,
  the road. North of the great hall the Kings' Road under one long ribbed vault, an avenue of crowned stone kings to the
  Deep Gate, shut, the Nightshade's light under it: the way on, down. The stations come up on the ring before the gate.
  Dust in the firelight, the day's dust at the great doors, embers off the forges, violet motes out of the breach
  (`holdAir`).
- New pieces: holdPillar, pilaster, brazier (stand or pedestal), sconce, gnomeStatue (warrior or king), throne, dais,
  greatDoors, deepGate, hearth, forgeHearth, bellows, anvil, trough, smithRack, longTable, bench, banner, trophy, bunks,
  weaponRack, dummy, chest (shut or open, empty or gold), shelves (jars, strongboxes, looted), cask, mushString,
  cisternColumn, spout, coinPress, countTable, vaultDoor, goldHeap, timberProp, cogInlay, holdRubble, coalHeap.
  `ruinWall` takes `pal` (another stone) and `cavePillar` a palette; nothing changes for their old callers.
- The halls' roofs are shapes named `hceil` (the delving's `hroof`); look.py hides them in plan and oblique views.
- Bodies: the beams over the great hall's side walls rest on corbels (between pilasters the bays were too narrow for a
  door); the ways between halls are 700-800 wide, the gates 1100-1200; the kings stand as an avenue down the road so the
  ways in from the hall, the delving and the vault stay wide; the Deep Gate's body is in three (leaves, jambs, lintel),
  so the walk-through scan probes it truly; the forge nearest the south wall closes its gap to it.
- Checks: loose parts 0, floating 0 of 468, clipping 0, invisible walls 0, walk-through 0. Grid 9022/9022; chase clean
  from 23 spots (Sporecallers holding their range; a Creeper's pause traced). Every tier 3-4 boss (Hydra, Mirror Queen,
  Unblinking, Reaper, Grandfather Toad, Rotwing, Stump Titan, Leviathan, Devourer, Nameless) reaches the player from the
  nave at the gate hall, the forge, the vault, the delving, the road and the stores; the slowest (the Toad and the
  Devourer, with their pauses) in 35-45 s to the farthest. 241 calls, 545k triangles.

## (84) The Weeping Garden (The Rot, room 5) built
- `dest_garden.js` + `dest_props_garden.js`. The garden the gnomes made for their dead of the Rot, walled in old brick,
  marble mourners along its walks. The Char came up under the Weeping Tree at its heart and the gardeners burned what
  they could to stop it; it has the garden now. You come in at the south gate (shut behind you) by the lodge, up the
  avenue of black weeping cherries and gas lamps to the lower garden: the long canal between two fountains, black water
  weeping from their bowls, the four parterres (two burnt), mourners at the canal's corners. The cross walk runs west
  into the maze (hedges on a seven by seven grid, half its dead ends opened, its north-east corner burnt, a gravel square
  three cells wide at its heart: a mourner, two benches, four urns) and east to the glasshouse's side door (its glass
  half gone, dead palms, the old basin, the Char's caps grown huge in its heat; a door in each end and each side, all
  standing open). South-west the rose garden: four beds round the sundial, rose arches over the walks between them, the
  roses gone over in one bed, burnt to stubs in two, the Char come up in the fourth. South-east the gardeners' yard: the
  bothy, potting sheds, potting bench, frames, compost bins, hives, barrow, butts. Up through the balustrade the great
  lawn, the Weeping Tree and its curtains of black strands, the Char's heart in the cleft at its foot, mourners round it
  on the ring walk; the grotto west (black water down its back into a pool), the temple east with a mourner in it.
  North the pergola walk, the yews (some burnt), the lily pond, the dovecote, and the north gate: the way on, toward the
  Root. The Char's masses, caps, puffballs and veins out from the heart; ash and embers on the air (`gardenAir`).
- New pieces: wallPier, gatePier, ironGates, weepingCherry, weepingTree, hedge, urn, mourner, fountain, balustrade,
  glasshouse, deadPalm, grotto, pergola, temple, deadBed, coldFrame, compostBins, pottingBench, topiary, roseBush,
  roseArch.
- Creatures (all maps): one that can see you within 800 goes straight at you only if the line at knee height is clear
  too (`kneeClear`, rechecked every quarter second); otherwise it takes the flow round. A basin, trough or low wall that
  the eye sees over no longer has them pushing into it until they hop. Bosses unchanged.
- Bodies: the maze's heart is three cells square (a mourner's plinth filled the one-cell heart and cut the maze in two);
  the glasshouse's doors swing square to the wall and are on the walking grid (at 50 degrees the leaves narrowed the end
  doors to 143 and the Puffballs stuck); the yard's beds moved out of the glasshouse's south door; every rose bush has a
  round body, the burnt ones at their stubs' height.
- Checks: loose parts 0, floating 0 of 416, clipping 0, invisible walls 0, walk-through 0. Grid 10290/10290; chase clean
  from 32 spots (Sporecallers holding their range; Rotcaps' detours through the maze traced to the player). 182 calls,
  526k triangles.

## (85) The Crossroads Inn (Vale, room 1) built
- `dest_inn.js` + `dest_props_inn.js`. The coaching inn where the Vale's two roads cross: the Thimblewick road south
  to north and the old drove road west to east. You come up the Thimblewick road between its hedges, past the coach
  that never came in (through the hedge and over on its side, its luggage in the grass, a wheel off it); the farrier's
  (the forge open to the road, the tyring platform, wheels against the wall) and the wheelwright's shed before the
  crossing, the tollhouse with its three-sided front and its gate swung back down the west road. The finger post at the
  crossing points to Thimblewick, Millbrook, Bramble Farm and the Wildwood. On the north-east corner the Four Ways:
  stone below, timber-framed and jettied above, red tiles, the taproom's great chimney stack up its gable; its sign
  out over the road and its name over the carriage way. The taproom can be walked into (front doors, back doors to the
  yard, a door off the carriage way): the bar with its pumps and the back bar of bottles and casks, the inglenook with
  the fire still in and a settle each side, two round tables, the dart board and the slate. Through the carriage way
  the stable yard: six stalls with split doors, the hay-loft door and its hoist, the cupola; the coach house with the
  mail coach and a cart; the yard wall and its back gate. The Blight came up through the cellar: the flaps burst in
  the yard and its heart beside them, toadstools up through the roof tiles, its threads out under the carriage way and
  down all four roads. North the beer garden (the old oak and its ring bench, tables, the skittle alley); north-west
  the green round the duck pond with its cottages, the pump and the pound; south-west the stubble with its stooks;
  south-east the orchard. The way on: the Wildwood road north to the coaching halt and its milestone, where the
  stations come up. The drove road is shut both ways: an elm down across it in the west, the carters' barricade in the
  east. Smoke off the inn's chimneys, spores round the heart (`innAir`).
- New pieces: inn and innTop (the upper floor, roof and ceilings apart, so views from above can take them off: look.py
  hides `inroof`), barCounter, settle, pubTable, picnicTable, ringBench, innSign, stableBlock, coachHouse, stagecoach
  (standing or wrecked on its side), luggage, cartWheel, tyringPlatform, milestone, fingerpost4, mountingBlock,
  cellarFlaps, hurdle, bale, muckHeap, skittleAlley, tollhouse. Millbrook's `courses`, `coursesY` and `tileRoof` are
  exported for them.
- Bodies: the taproom's walls in pieces round its doors, its ceiling and the floor above it off the walking grid; the
  bar's counter and back bar apart (a gnome can get behind the bar; the horde can't); the coach's pole on its own body;
  the reeds round the pond solid. The slivers shut in between the edge, the hedges and the two road blocks are taken off
  the walking grid.
- Checks: loose parts 0, floating 0 of 951, clipping 0, invisible walls 0, walk-through 0. Grid 9398/9398; chase clean
  from 28 spots, the taproom's four included (Rotcaps' and Puffballs' detours round the hedges traced to the player).
  221 calls, 843k triangles (Millbrook 671k, Bramble 918k).

## (86) Ranger's Ridge (the Wildwood, room 2, a boss room) built
- `dest_ridge.js` + `dest_props_ridge.js`. The long bare crest above the forest where the Wildwood's rangers keep
  watch over the valleys either side. The trail comes up from the south past the rangers' sign and runs the ridge's
  length between cairns. Their station on the west side: the round granite watch tower (its door at the foot, a timber
  gallery round its top on corbels, a slated cone, the flag flying east on the wind), the hut with its turf roof and
  porch, the woodshed at its back, the hounds' kennels with their run (the gate swung open), the alarm bell, the
  weather post, the archery butts and the shooting mark, the saw trestle, the cold fire and its seats. East, at the
  cliff's edge, the hoist: its platform out to the lip, the derrick's jib over the drop, a crate on the rope below, the
  stores waiting by it, rope fences along the lip. In the saddle the mire: bog pools, peat hags, cotton grass, the
  spring's well-house (coursed granite, slab roof, the spout in an arched recess) and its runnel under the boardwalk
  the trail crosses on. The Mirecap came up in the mire: its heart there, the pines by it dead, its threads out over
  the crest and into the ring. West, the warning beacon burning on its pillar (the rangers lit it and ran; the ladder
  thrown down, the brushwood stacked), its smoke leaning east. East, the viewpoint: the toposcope on its flags, the
  telescope, a bench, the rope fence. North of the saddle the old ring: a drystone wall round, fallen in five places,
  its courses stepping down at the ends, standing stones inside and the old hearth in the middle (where the boss
  comes). The way on: north between two stones. Granite tors and wind-bent pines (leaning east) over the crest,
  heather in clumps.
- The crest ends in cliffs just past the playable edge east and west (cliffFace: the face never comes in past its line,
  its lip's turf laid over the slab's edge); the valleys are 3000 below: their forest (valleyTree, a few faces each),
  the river and the valley road east, the long lake west, hills beyond, the ridge climbing on north and south. Only the
  place you are in is drawn, so the valleys can lie where the neighbours are.
- New pieces: watchTower, rangerHut, kennels, alarmBell, hoist, beacon (with its fire as a glow), toposcope,
  telescope, weatherPost, tor + torParts (its slabs, for its bodies), windPine, cairn, heather, cottonGrass, peatHag,
  bogPool, springHead, cliffFace, ropeFence, ringWall + ringRuns, hearthStones, trailSign, valleyTree.
- Bodies: the tors slab by slab; the ring's wall in chords along each run, stepping down with its courses at the ends;
  the derrick's legs and the butts' back legs as steps under their slant (`legBody`); the saw trestle's legs and its
  log apart. The hut's sod is laid in sections: the loose-part scan skips faces too big for its grid, so turf lumps on
  one great face read as loose.
- Fixed: signs (`M.Sign`) belonged to no place, so the Crossroads Inn's name stood on the ridge's western skyline; a
  sign now keeps its place's chunk and `showChunk` shows only the place's own. look.py's eye views turned every place's
  roofs back on (the inn's upper floor stood on a far hill in the stills); they now turn on only this place's.
- Lesson: fx `fadeIn`/`fadeOut` are shares of a particle's life, not seconds. Values of 1 or more leave a particle all
  but invisible; the ridge's air uses shares. Several earlier places' airs (lake, fen, mill, inn, garden, town, caves,
  hold, sporefall) use values of 1 or more and are fainter than written: to look at.
- Checks: loose parts 0, floating 0 of 872, clipping 0, invisible walls 0, walk-through 0. Grid 9244/9244; chase clean
  from 28 spots; all ten tier-3/4 bosses reach 13 spots (the ring, the hut, the kennels, the hoist, the viewpoint, the
  beacon, the mire, the corners). 292 calls, 660k triangles.

## (87) The Ironworks (the Works, room 3) built
- `dest_iron.js` + `dest_props_iron.js`. Hammerdown Ironworks, under the bank on the west side of the valley, where the
  Works' iron is made. The road comes up from the south past the furnacemen's terrace and their allotments to the gate
  in the works wall (HAMMERDOWN IRONWORKS on its arch; a side gate west and east, the railway's way out by the east
  corner): the office and the weighbridge inside. Under the bank the blast furnace (battered sandstone in courses, iron
  bands, the tapping arch with the last glow in its tap hole, tuyere niches, the charging house on its railed top), its
  charging bridge over to it from the bank's top with a tub of ore on it; before it the casting house, its sand
  against the furnace's foot, the sow and the pig beds moulded in it. South of it the blowing engine house (coursed
  stone, tall round-headed windows, the beam out through the bob wall to the blowing cylinder), the blast main round to
  the tuyere on the furnace's south side; behind it the boiler house, its stack and the steam main, coal by it. North
  along the bank the lift up to the bank's top (a tub on its cage half way) and the coke ovens in their bench, coke
  drawn and heaped before them. The stockyard in the middle: ore and limestone heaped under two gantry cranes, the
  tramway past them out to the lift with its tubs. East the rolling mill: its long open shed with a louvred lantern, the
  mill engine and its flywheel half sunk in its pit, the shaft on to two roll stands, the steam hammer at the south
  end; the puddling furnaces in a row beside it with their fires still in (sparks off their stacks). The goods yard:
  pigs, cogwheels on cradles and in stacks, cast pipes. The siding and its loop along the east wall, the engine and
  its wagons, the water crane. The fitting shop and the smithy north of the mill. North-east the slag tip (glassy,
  tongues down its sides, the tramway along a bank on its top, the last tub tipped over at the stop); north-west the
  reservoir that fed the boilers (shallow: anything can wade it) and its pump house. The Rustcap came up in the
  stockyard among the ore: its heart there between the gantries, its threads out over the works, its sacs hanging from
  the gantries, the casting house's trusses, the mill's roof, the charging bridge and the lift. The way on: the old
  road north between the tip and the reservoir.
- New pieces: bankWall (piers can start higher, over something stood against its foot), ovenBench, blastFurnace (its
  glow apart), chargingBridge, castHouse, engineHouse, roundStack, millShed, millEngine, rollStand, steamHammer,
  puddlingFurnace, heap (ore, lime, coke, slag), tramway, tub, pigStack, cogStack, cogStand, pipeStack, slagTip
  (+ tipTongues, for their bodies), reservoir, pipeLine (straight lengths and elbows; a smoothed path swung wide at its
  corners), worksWall, lift.
- Bodies: heaps, the tip and its tongues as ovals of slices along and across them in courses (`oval`: no corner of a
  box standing out past the heap); the furnace in three courses for its batter, the tapping arch left open; slanted
  legs as steps (`legBody`, now never under 80 high: lower steps made a stair creatures climbed); the gantries' feet
  solid to 50.
- Seating: a heap's lumps sit on its drawn facets (`blobTop` works out the height of a blob's faceted top as G.blob
  lays it, warp and all); lumps placed on the smooth surface floated or sank where the facets cut under it.
- Lesson (creatures): a cell the walking grid has shut for a thin post is mostly open ground; a creature that strays
  into it heads for the best next cell even when that lies straight through the post, and sticks there. Thin things
  (posts, columns, legs, little caps, the crane) stay off the grid and are slid round. Gate piers stand each in the
  middle of a grid cell (the grid is laid on hundreds) so the grid shuts just the pier, not open ground beside it.
  Narrow V's (an oven door swung out from its bench) trap creatures coming in at a slant: the doors stand barely ajar.
  The chase test's "stuck" also counts creatures making a long way round (out of a wall's gate); the brewery shows
  the odd one too. Walled-in cells (round the tip's tongues) are shut on the grid at the end of the build.
- A neighbour's far scenery can fall inside a place's square (the brewery's far stacks lie in the Ironworks'); only
  the place you are in is drawn, so the scan's one walk-through left (the brewery's stack) is not there in play.
- Checks: loose parts 0, floating 0 of 498, clipping 0, invisible walls 0, walk-through 0 of its own. Grid
  10436/10436; chase from 30 spots: 0-3 creatures held up per run, never twice in one place (the brewery: 0-1).
  198 calls, 518k triangles.

## (88) The Catacombs (Under the Hill, room 4) built
- `dest_cata.js` + `dest_props_cata.js`. Underbarrow, where the hill gnomes have laid their dead since before the Hold
  was cut: halls and galleries hewn from the soft limestone under the hill, every one under a vault. You come down the
  stair from the day through the Gate of the Dead (its grille shut behind you, UNDERBARROW cut over it) into the
  entrance hall: two keepers in stone either side of the way on, lamps in their hands. North the Long Gallery (niches in
  five tiers both sides: sealed, open with the shroud in them, or broken) to the Founders' Rotunda: an octagon under a
  ribbed dome, the day far up its shaft through the oculus, the four founders in their tombs along the corner walls and
  the first king's tomb on its steps in the middle, where the Nightshade has grown its heart (the boss comes in front of
  it). West the Ossuary (the old graves' bones stacked into its walls, rows of skulls through them, skulls heaped) and
  the Gallery of the Fathers (a great barrel vault with lunettes and ribs, niches the length of both walls, the fathers'
  tombs down its middle; its north end has fallen in: the broken edge of the vault, the earth sagging through the hole
  with roots down out of it, the heap of stone under it and the Nightshade come up out of the heap). North-west the
  Columbarium (walls of urns in little niches, stands of urns, ladders to the high rows). East the Family Vaults (each
  family's tomb behind its grille, cut back into the outer walls) and the Embalmers' Hall (groin vaults on four piers:
  tables, basins, oils on shelves, the dead on their biers, the well). North-east the Chapel of Rest (altar before its
  carved screen on two steps, pews, memorial tablets). North the North Hall, the stations' floor, and the way on: the
  stair down past its far arch, an ember glow far below, toward the Rot. The air: dust in the candlelight, the day's
  dust drifting down the shaft under the oculus, the Nightshade's motes off the heart and the fallen vault.
- New pieces: loculi, bones (two rows of skulls, lighter), bonePier, sarcophagus (a gnome's waist high, the effigy
  life-size; an optional stepped base for the great ones), urns, candles, candleStand, altar, screen, pew, lectern,
  grille, vaultFront (+ vaultSarc), wellHead, embalmTable, jarShelf, roots, cataPier, octWall (eight sides mitred,
  coursed, four arches with voussoirs and imposts, a shaft and corbels in each corner), dome (octagonal cloister vault,
  ribs down its groins, cornice, oculus curb), lightShaft, mourner, limeRubble, bier, basin, urnStand, ladder,
  skullPile, gateGrille, stairUp, stairDown, octSteps, plaque. blobTop is now exported from dest_props_iron.
- The vaults: each hall's is a heightfield, the higher of two families of barrels at every point (across x bay by bay,
  along y), so one function gives plain barrels, barrels with lunettes and groin vaults; each quad is split along its
  bay's groin; ribs are bands under the bay lines. The fallen vault: the quads gone (a ragged hole), the broken edge
  round them, the earth over them sagging by its distance from the edge.
- Walls: ruinWall/wallBodies in the limestone (bigger blocks, a string course at the springing); each stops at the face
  of the one it meets, so no wall stands inside another's body. The rotunda's walls are one piece, their bodies on the
  lines beside it.
- Scale: the furniture is a gnome's (eye 150). It was first drawn at three times that (pews' backs over your eyes,
  tombs taller than you) and all redrawn: tables and basins 70-85 high, pews 44/100, altar 110, lectern 130, tombs 105
  to the lid.
- Lesson (creatures): an exact-grid body shuts the cells whose middles lie within 28 of it, so a thing whose edge falls
  just past a cell's middle leaves up to 78 of open floor inside shut cells beside it; a creature standing there turns
  into the thing and sticks (a Bracketback at a tomb's corner). Free-standing things are placed so the shut cells hug
  them (each side's free strip under ~30): centred on a cell's middle when size + 56 spans an odd number of cells, on a
  cell's edge when even. Clutter across the line between two doorways (a brazier, candles, a plinth) held a Rotcap: the
  entrance hall is kept clear between its arches.
- Checks: loose parts 0, floating 0 of 346, clipping 0, invisible walls 0, walk-through 0. Grid 8493/8493; chase from
  20 spots: none held up (Sporecallers keeping their range aside). Every tier 3-4 boss reaches 13 spots (130/130 twice;
  an earlier run had the Rotwing dive into an Embalmers' pier once). 200 calls, 609k triangles.

## (89) The Rootgate (The Rot, room 5) built
- The last of the twenty. The head of the valley, where the Root comes up out of its pit. The first wardens walled the
  pit in: the Rootwall, an arc of dark stone across the valley from cliff to cliff, towers along it with their fires,
  and in its middle the Rootgate (two roofed drum towers, the great doors between them barred and chained from this
  side, machicolations over them, the name on their gallery). The Wardens of the Gate kept the fire-line; when the Rot
  rose they burned all they could, and it came through the wall at the breach (west of the gate: a notch torn down out
  of a length of wall, its stone spilled out in a heap, the Char's heart grown out of the heap) and back through the
  ashes as the Char. You come in from the south past a rockfall that has shut the pass behind you, through the gate in
  the outer palisade (its leaves swung right back), past the burned wardens' village (three cottage shells, west), the
  supply depot (a lean-to of stores, east), the burn pits, the beacon on its tower, the engine shed (its roof half
  burnt, the steam fire engine and the pump cart in it), the barracks and the warden's hall (shells, their roof timbers
  fallen in against the walls), the wardens' last stand across the road (sandbags, barrels, crates, given up), the
  fire-line (fire pits and stake runs before the wall), to the parade ground and the stations before the gate. The way
  on: through the Rootgate, down to the Root. Over the wall the Char's great caps and the Root's smoke going up; the
  valley's cliffs either side. The air: ash coming down, embers off every fire, smoke off the burn pits, the Char's
  motes off its heart, the Root's sparks over the wall.
- New pieces (dest_props_root.js, keys 'rtg...'): rootWall (coursed, a battered foot, slits, a string course, a
  parapet on corbels, merlons; a breach torn through it), drumTower (a fire basket on top, or the gatehouse's roof),
  gateBlock, firePit, cheval, burnPit, palisade, outerGate, fireEngine, leanTo, sandbags, wallHeap, rockfall (with
  rockfallTop and rockfallEdge).
- The cliffs: each side a strip along a smoothed toe line, in rows 140 apart: a scree, then a face leaning back with
  gullies, ledges, strata and a little roughness on every point, then a brow. The south is shut by the two sides
  coming in as spurs and the rockfall between them. The scree is in lengths of 8 rows with bodies along its toe, the
  face in lengths of 16; the palisade runs to the toe on either side.
- Lessons:
  - Shape keys are one cache for the whole run. The Ridge already had the 'rg' prefix, and the Rootgate's veins drew as
    the Ridge's (green, in the wrong place). The Rootgate's keys are all 'rtg' now; a scan of every literal key found no
    other clash (the two 'dbwall' builders are the same code).
  - pick(list, i) with a fractional i gives no colour (black): the outer gate's planks and the gatehouse's merlons.
  - The scans only take pieces whose middle is inside hx+300, hy+300, so a big edge piece centred outside leaves its
    bodies reading as invisible walls: the screes are pieces of their own, the rockfall is two halves.
  - A hand-built mesh gives each quad one colour (both its triangles start at the same corner), or two colours make a
    diamond quilt; strata are kept broader than a row.
  - The breach: a block over the gap is laid only if the course under it carries it (40 of overlap), so none hangs.
  - Thin bodies kept off the walking grid that stand across a creature's way held creatures (the open gate's leaves,
    the warning boards): the leaves now rest flat against the palisade, the boards shut their cells.
  - The walk-through probe goes out from a piece's middle, so a long piece turned off the axes is probed along its own
    length from inside its body: the longest stake runs are laid in two sections.
  - The sun from the north left every face you look at in shadow (the wall, the leaves): it comes from the west, high.
- Checks: loose parts 0, floating 0 of 418, clipping 0, invisible walls 0, walk-through 0. Grid 9074/9074; chase from
  27 spots: nothing held twice (three one-off holds in crowds did not repeat; Sporecallers aside). 219 calls, 385k
  triangles.
- With this the Descent's twenty destinations are all built.


## (90) Enemies: no more jumping through space, far fewer jumps, fair spawns; the worms stay in their holes
From play: enemies jumped too often; they teleported, and new ones came up behind you, so running off to reposition was
worse than running in a circle; the worm (and the worm boss) walked about with its hole stuck to it.
- Nothing jumps through space any more:
  - relocate() is gone. A far enemy is never moved next to you. One that can never reach the fight (off the walking
    grid for 3 s, going nowhere for 9 s, fallen out of the world, wedged inside the ground) is taken out where you
    cannot see it (game.recycle) and, if it came from the spawner, its place is given back so a fresh one comes in by
    the fair rule. Bosses are lifted out or put on a fair mark as before.
  - Wedged in a wall: it slides out onto open ground over a moment (game.unstick) instead of popping there.
  - The Blinking variant is now Darting: a burst along the ground at three times its pace for 0.35 s when it is 6-16 m
    off, every 3.5 s, kicking up dust. The Rotcap no longer has it built in.
  - Boss Teleport is a rush along the ground (2600 a second, a trail behind it) to a spot 5-8 m round you, then the
    Volley. Ambush is a rush round to your side, then the Sweep. The Lamplighter's trick: the lights go out for a
    breath (the screen goes dark), it runs somewhere else in the dark, and the false ones come up. Labels: 'RUSH -
    watch where it goes', 'AMBUSH - it comes round your side'. blink() is deleted.
- What keeps the pressure on instead (the balance): the horde runs to keep up. Out of sight past 16 m an enemy closes
  the gap at up to 2.6 times its pace (as before); now also in plain sight past 22 m it runs, up to 1.7 times, never
  faster than 700 a second (you walk at 840), easing to its own pace as it gets close, kicking up dust. And new ones come
  up fair: never within 14 m of anyone, never within 26 m in the half you are not looking at, by preference on the side
  the horde is already on at about 23 m (in front of you while there is no horde yet). Move away from the fight and the
  fight follows you from where it was.
- Jumps:
  - At a player up high: only one standing up there (mid-air, jumping and wall-running do not count), for 2.5 s (was
    1.6); a quarter of them try (was 40%), every 9-12 s (Brutes 11-14; was 5.5 and 8).
  - The stuck hop: only over something low that is really in the way (a ray at 35 hits, one at 175 is clear), after
    1.4 s of getting nowhere.
  - Leapers crouch for 0.45 s with a snarl before the pounce, and wait 6.5 s between (was 3.5).
- The worms (anchored: the Rootworm of every map, and the two great worms on the B_Wyrm model, the Great Rootworm and
  the Motherlode) are sculpted coming up out of a hole, so they never walk now:
  - Up, a worm stays exactly where it came up: shots, blasts, pulls and lifts do not move it (holdHole pins it;
    Poltergeist cannot grab it; Hocus Pocus marks it as it does a boss; gravity wells skip it).
  - The Rootworm turns to you and bites anything within about 2.3 m (reach 190; it rears back 0.5 s first). Out of its
    reach for 1.6 s, after at least 2.5 s up, it sinks (0.6 s) and digs along the walking grid toward you at 1.45 times
    its pace (plus the catch-up): the ground churns over it (dust, clods, a furrow of cracks that fades in 3.5 s) and
    rumbles. Within 2.2 m of you, or after 7.5 s, it stops on open ground, the ground cracks for 0.55 s, and it comes up
    (0.9 s); whoever stands on the cracks is thrown off and hurt.
  - The great worms never walk; they bite if you come close. Their Leap is Erupt and their Charge is Lash.
    Erupt: down, the churn comes at you (1500 a second, up to 1.7 s), where it stops the ground is marked (4 m, 1.3 s),
    and it bursts up through the mark (enraged, twice). Lash (new): it rears and roots burst up in a line from it to past
    you, one after another (three lines enraged). Burrow (new, on its own): when you have been past 20 m or out of
    sight for 3 s, or it has been in one place 16 s, it goes down, digs (round things when far), the ground cracks 8 m
    from you, and it comes up there. Rain: it stays put. The Motherlode is 'The Seam That Bites' now.
  - Co-op guests see the sinking, the churn and the rising too.
- Checks:
  - The same scenarios on the last build and this one. Kiting in a circle, 2 minutes, three arenas: jumps through
    space 73/198/100 to 2-4 (all wall rescues, now slides); jumps per enemy-minute 0.23-0.62 to 0.02-0.18. Holding at
    5 spots for 20 s each (market, iron): new ones within 14 m 21 of 33 and 24 of 53 to none; within 26 m behind 5 and
    20 to none; jumps per enemy-minute 1.13 and 0.29 to 0.08 and 0.25 (Blight Rat pounces); three of the horde on you
    after a move in 2.4-7.5 s before, 3.1-8.5 s now.
  - Ten destinations, four spots each: no jumps through space, nothing new within 14 m, the horde on you at every
    spot in 2.5-9.2 s.
  - Rootworm (market, caves, root): up, down, digging, cracks, up; comes up 2.1-2.2 m from a player standing still;
    moved 0 by a shove of 3000, a push of 2500 and a lift of 900; bites.
  - Great Rootworm and Motherlode, 90 s each with the player moving every 6 s: never moved while up, under the floor
    only by digging (at most 25 a frame), every move used. The bosses that used to teleport (Lamplighter, Thunderhead,
    Mirror Queen, Unblinking, Reaper, Nameless, Undertaker, Zora): the biggest move in one frame 43-47 (a rush).
  - Weapons 55/55 clean. In the old maps (map 1) the Rockworm and the Motherlode work the same.
- Lessons:
  - descent.contain() keeps its own E.outT; the worm's out-of-reach timer of the same name was zeroed every frame, so it
    never went down. The worm's is offT.
  - game.tickStragglers forced one of the last worms up after 6 s underground summed over all its digs; it reads the
    worm's own burrowT now.
  - ez/ in the test kit: mk.py (kiting), hold.py (hold and move), worm.py, wboss.py, bstep.py, unit.json, wstill.py.

## (91) Gun parts: sixteen families with ranks, and a new workbench
From play: parts were overwhelming and slow to manage; the element riders were useless until an element turned up;
the forge was confusing (one part with three purposes). Wanted: as much variety, much less to manage, and menus that
are clear at a glance and quick for someone who knows them.
- Families (cores.js FAMILIES), each with ranks I, II, III. A second part of a family ranks the first up (I + I = II;
  anything past III comes back as scrap). A family sits once on a gun.
  - Elements: Fire, Frost, Blood, Shock. II and III fold in what were rider parts (Accelerant, Brittle, Open Wound,
    Conductor; then Pyre, Shatter, Bloodburst, Static Build).
  - Shot: Blast (+Concussive, +Lodestone), Split (+Splitter, +Grapeshot), Pierce (+PierceRamp), Bounce (+Bank Shot).
  - Tricks: Mark (+Echo), Bind (Tether, +Undertow), Pin (+Hollow Charge), Affliction (Lingering, +Heat Sink,
    +Contagion; only drops once a gun has an element).
  - Support: Leech, Holster (+swap guard, +swap damage), Salvage, Whetstone (+Catalyst).
  - New riders: Pyre (a burning enemy that dies bursts into flame), Bloodburst (a bleeding one sprays bleed). Pin III
    pins for 1.2 s. Holster II now guards the swap TO the gun (it read the gun you left).
- Picking one up fits it for you (player.placePart): it ranks up that family wherever you carry it (the gun in your
  hands first, then the others, then the blade); else it joins its family in the bag and goes onto a free slot of the
  gun in your hands; else it waits in the bag. The notice says where, with the part's tag beside it.
- Drops (cores.rollPart): the first part of a run is an element; what you carry comes up more (x2.4) so it ranks up,
  what is maxed less (x0.35); elements x1.4; bosses and elites sometimes drop rank II.
- Slots: 3 on a gun, +1 at evolve II and IV, +1 Crowned (was 4 and one per evolve). The blade: 3, +1 per second hone.
- Tune-ups: the old stat parts (damage, fire rate, magazine, reload, crit, crit damage, headshot, ammo save, spread)
  are no longer drops. Each evolve in the Descent leaves a tune-up to pick at the bench, one of three, the gun's
  favourites first, each at most twice.
- Combos wake on their own, one per gun: a duo for two elements at rank II (with Compressor: Fusion), a trio for three
  (with the Crucible, and the trio earned). The four trios are new: Tempest (a storm that burns, chills and strikes),
  Thermal Shock (all three, and all three again when it dies), Bloodstorm (lightning through four, burning and
  bleeding), Black Lightning (lightning through three, chilled and bleeding twice as fast).
- Machines, one job each: the Compressor ranks a part up for scrap (6 to II, 12 to III); the Recycler breaks bag parts
  into scrap (2, 5, 11 by rank) and makes a rank I part of any unlocked family for 8; the Fortune Teller rerolls a bag
  part into another family (once a room each) or trades two of a rank for one of the next. Pressing, forging and the
  fusion dishes are gone (forge.js deleted).
- Unlocks: ranks give families (3 Holster, 6 Pin, 8 Salvage, 11 Affliction, 18 Mark, 22 Bind); challenges give the
  trios (Hardened: Tempest, Fully Evolved: Thermal Shock, Boss Hunter: Bloodstorm, Exterminator: Black Lightning) or
  renown (Sharpshooter, Elite Hunter: 1000). Under Pressure is now 10 rank-ups at the Compressor; Alchemist, wake a
  combo 3 times.
- The workbench (craft.js, rewritten): guns as tabs along the top (with their part colours and a TUNE-UP badge), the
  gun turning on the table on the left with its evolve bar, what suits it and its ascension; its slots in the middle
  (family tag, name, rank pips), what its elements wake (or what is missing, in a line), the tune-up to pick, and its
  numbers with the change a hovered part would make; on the right, the hovered part's three ranks with the current one
  lit and the next one green, and what a click will do (or the short help). The bag along the bottom: click to fit,
  dim when it cannot go on this gun; modes FIT / SCRAP / REROLL / TRADE 2 UP for the machines you hold; MAKE A PART;
  FIT ALL. Keys: F fits everything, 1-4 pick the gun or the blade, E or Esc closes. Drag works both ways. The
  Compressor opens the same screen with a rank-up price on every part.
- The TAB screen lists each gun's parts and tune-ups.
- Fixes: Steady Barrel's spread had the wrong sign (it widened spread); the tune-up tightens it. A creature killed on
  the frame it came in crashed the body code (its body had no place yet).
- Checks: weapons 55/55; ez/parts.json (pickups, ranks, bag merging, combos, slots, tune-ups, every machine); every
  family at III and every combo fired at a crowd (ez/combat.json): no errors, statuses on; workbench stills
  (ez/bench.py).

## (92) What the elements and parts look like: on the enemy, where they land, and at the gun
No words for any of it (PINNED, STAGGER, MARKED and +1 SCRAP are gone); each has its own look, kept small.
- On the body: a status lights the enemy's edge in its colour (a rim glow in both body shaders, `iStat`, set in
  Enemy.animate): fire flickers orange, frost holds ice blue, bleeding beats dark red, shock flashes white. Two or more
  take turns every 0.4s. A hit flashes it in that colour instead of white (80%), so shooting a burning one flashes it
  hot orange.
- Hit flash: a fast gun now strobes an enemy instead of holding it white (at most one flash every 0.17s), and burn and
  bleed ticks give a small flinch with no flash. Before, an SMG kept its target solid white and hid every colour.
- Where a part lands (fx.partHit, pulled 26 toward the eye so it never hides inside a body): fire, a few flame tongues;
  frost, a snowflake and shards; blood, a spray and drops; shock, two zaps and short sparks; mark, a ring closing
  over the head; echo, a white ring; stagger, a red slash; pin, a flash at the wall.
- What parts put on an enemy (Enemy.partMarks, a few sprites every 0.09s): Mark, a red reticle over the head;
  Lodestone, one orange stud per charge circling at chest height; Static Build, crackle on the side facing you, more as
  it fills; Tether, a blue line between the pair (fx.beam, a steady line); Pin, a steel bolt from the wall through the
  body and out the front.
- Flying back to you (fx.toward): Leech, red motes; Salvage, a green chip; Heat Sink, a blue spark. Throttled.
- At the gun: the muzzle flash takes the colour of the gun's elements, one per shot in turn, and each shot throws a mote
  of them (an ember, a fleck of frost, a drop of blood, a spark). Player.recompute sets vm.elems.
- Clutter: storm and steam zones no longer stack (a new one near another feeds it; at most 4), the storm sits higher
  and thinner, and the Tempest shows fire flickering inside it. The pin rider's burst (hits on a pinned or stunned
  enemy) is the soft burst now, since it goes off on every such hit.
- Checks: dg0 55; ez/parts.json and ez/combat.json, no errors (Tempest now one zone, was five); stills of every status,
  mark and hit at eye level and close (ez/fxstill.py), the four gun flashes, and a real fight with a 5-part SMG against
  a pack (ez/fight.py loaded|plain).

## (93) Guns unlock with ascension points; the Hall of Records in town
- Ascension points replace weapon fragments. A gun ascends when it carries a won Descent, once per difficulty; its
  n-th ascension pays n points (1, 2, 3). The Forge prices guns by rarity: Common 1, Uncommon 1, Rare 2, Epic 3,
  Legendary 4 (Uncommon was not given; set to 1). Only the Tin Star is free now: Commons cost a point like the rest.
  Elites and bosses no longer drop fragments. The Short Purse page's boon is now +1 point on a win that ascends a gun.
  The victory screen says what the ascension paid; the run summary shows ASCENSION POINTS +n.
- Old saves (once, S.apV): the points their ascensions would have paid (1+2+3), a point per 8 fragments held, and every
  Common gun they could start with before (they were free). A brand-new save owns the Tin Star only.
- The Forge window: a pink diamond (the ascension mark) for the currency, its count in the purse with a ? that says how
  points are earned, prices on every gun, "You need n more" with the rule when short.
- The Hall of Records: Penwick's stall on the lawn north-west of the square, facing the well (map_village.js RECS):
  floor boards, a desk with the town's book open on it, an inkwell and quill, a lantern, shelves of ledgers behind him,
  a navy-and-cream awning on four posts with lanterns at the front, a notice board along its north side facing the road,
  and its sign. A gold diamond turns over Penwick's head while rewards wait; his prompt counts them.
- The PROGRESS button is gone from the title; its screen is now Penwick's window (a village window in the town style,
  drawn by main.js recordsHTML through vui): your rank medal, renown bar, what the next rank brings and what is waiting
  (Claim all) on the left; pages on the right: Ranks, Challenges, Medals, Classes, Arsenal (now with each gun's three
  ascension marks and whether it is yours, at the Forge for n points, or locked), Record (Descent wins, ascensions and
  points earned added). Cards show what it takes, how far along, what it pays (reward chips), and Claim / Claimed.
  The claim popup is restyled to match. RESET PROGRESS moved to the title's Settings (two presses). The title's footer
  says when rewards are waiting at the Hall of Records; the reward toast says to claim it there.
- Checks: ez/ap.json (fresh save, ascending pays 1/2/3 once each, prices, buying, migration of an old save, no double
  migration); dg0 55; parts and combat tests; stills of every records page, the claim popup, the Forge, Settings, the
  victory screen, and the stall from four sides, above, the desk close and from the well; village scans: no clips or
  ghosts at the stall, nothing floating (the walk scan flags the book on the desk, which is solid below).

## (94) Fifty new pieces; the shop and the wardrobe redone
- 50 new cosmetics (cosmetics.js, marked `fresh: true`; the set NEW_COS). 39 are sold at Bramble & Bolt, 11 are earned:
  - Hats: Painter's Beret 360, Tricorn 520, Bucket Hat 320, Pith Helmet 440, Chef's Toque 400, Propeller Cap 560 (its
    propeller turns), Deerstalker 460, Fur Trapper 500, Flower Crown 380; Kettle Helm (defeat 12 bosses), Crooked Hat
    (clear the Descent twice), Bird's Nest (ascend guns 3 times).
  - Outfits: Woodsman 520, Evening Suit 700, Oilskin Coat 600, Gardener 480, Mariner 520, Bandit 560; Grey Duster
    (9,000 kills), Marshal (400 elite kills). Trousers: Olive Drab 260, Corduroys 300, Patched Denim 320; Tartan (600
    melee kills). Boots: Wellies 300, Clogs 340, Slippers 280, Hikers 320. Gloves: Mittens 260, Wool Gloves 220; Iron
    Gauntlets (defeat 20 bosses).
  - Face: Pince-nez 300, Clown Nose 260, Wheat Straw 200; Goggles (900 kills in the air). Neck: Ruff 380, Cowbell 300,
    Pearls 420; Locket (clear 100 Descent rooms). Shoulder: Frog 400, Toadstool Pal 360; Owl (3,000 headshot kills).
    Waist: Canteen 260, Ring of Keys 300, Herb Pouch 240. Back: Quiver 420, Fishing Rod 360, Mushroom Basket 400,
    Parasol 480; Snail Shell (reach room 20 of the Descent).
- The Drifter's wool mantle covered everything worn at the neck, so it now comes off when a neck piece is worn; neck
  pieces sit just over its vest.
- The shop (Bramble & Bolt): filters for All / For sale / Yours / Earned with counts; a "New" badge on each new piece and
  "n new" on its tab; a tab's badges clear when you leave the tab or close the shop (pressing the open tab does nothing);
  "Buy and wear"; plain empty states; a wooden floor under the figure.
- The wardrobe: the same walnut style as the town windows, sentence-case tabs and headings, "n more to buy or earn"
  under each slot, the same floor.
- Thumbnails: outfits and neck pieces are drawn without the beard (a long beard hid them), the outfit view turned more to
  the front, the neck and shoulder views raised so the collar and the shoulder animals are in frame; a piece can carry its
  own framing (`tf`), used by the Parasol and the Fishing Rod.
- Wording: the ascension requirement reads "Ascend guns n times" (also the Hall of Fame medal).
- Checks: look sheets of all 50 from the front, side and back (cos/look.py with cos/hats.json, cos/rest.json, close
  views in cos/rest2.json, the Drifter with every neck piece in cos/neck3.json); the shop with only the new pieces showing
  on each tab (menu/newcos.json; thumbnails draw slowly in the headless browser, so it waits up to a minute a tab);
  shop and wardrobe stills (menu/shop.json); dg0 55.

## (95) New hands, fitted to every gun
- The first-person hands are rebuilt (hands.js) from their bones as smooth swept bodies: a palm that wraps the back of
  what it holds, four fingers in three joints each (fuller at the knuckles, narrowing to round tips), a thumb, a wrist;
  gnome-sized gloved hands. They take the glove and cuff colours as before (bare skin with no gloves).
- The shooting hand fits the gun it holds. guns.js records each gun's grip() and guard() (vm.gripSpecs / trigSpecs):
  the middle, ring and little fingers sit in the grip's three finger grooves and wrap the front strap from the right side
  to the left, the thumb lies forward along the left of the frame, the index runs along the right side through the guard
  with its tip on the trigger's face (a two-joint reach). The wrist sits behind the grip at the middle of the hand; the
  cuff and sleeve run from it to the elbow.
- Guns with no pistol grip are held by the wrist of the stock (stockGrip, from stock()): palm on the right side, knuckles
  low, fingers under, thumb over the top and down the left side out of the sight line, index forward to the trigger:
  Quarter Horse, Sawbuck (finger on the rear trigger), Homesteader (its guard moved back 2.4 so the finger reaches),
  Dynamite Dan (given a trigger blade).
- Widowmaker and Black Cat: the stub of a grip on their stocks was too short to hold; each now has a full grip under it.
- The off hand takes the shape of what is under it, measured from the model at the support point (measureHeld): cupped
  under a handguard (palm up, fingers round the far side, thumb along the near side, index at the front); an upright
  fore grip under the point (measurePost) gets a left hand gripping it like a pistol grip; the twin pistols' left gun
  gets a mirrored shooting hand with its finger on its own trigger; two-handed pistols get the left hand over the right;
  a crank gets a fist round its handle. Reloads still roll the hand palm-in off the gun.
- Hellfire Hose and Gusher: their twin tanks ran through the grip, so no hand could hold it. The tanks now ride along
  the sides of the receiver (low enough to keep the sights clear), the fuel canisters sit forward of the guard, and the
  Hellfire's gauge pipe and third tank (II) moved with them.
- Bullwhip: no trigger, so the whole hand closes on the handle.
- Melee fists are unchanged.
- Checks: hands/grip.py (tests/hands): the gun in its real hip pose with the view camera moved round the hands (as
  played, right, left, front, below, the off hand's far side, below it, its near side and front; reload frames; aiming).
  All 55 guns from four sides, reload frames for five, aiming for six, before/after stills; dg0 55, combat, parts and
  weapon tests.

## (96) Gun parts level up from kills; elements are chosen when a gun evolves
- Parts no longer rank up from duplicates. Each part does one thing and does more of it as it levels, I to V. It levels
  from the kills of the gun it is on (an elite counts 3, a boss 10): 40 kills to II, 70 to III, 110 to IV, 160 to V. A solo run is about
  900 kills, so a Common part fitted early to the gun you use most reaches V around the fourth room. Blade
  parts level from blade kills. In the bag a part keeps its level and progress (player.bagXp) but does not level.
- 33 single-purpose parts in four groups (cores.js FAMILIES):
  - Numbers (the gun's own numbers, moved back onto parts): Heavy Rounds (+12% damage a level), Rapid Bolt (+6% fire
    rate), Extended Mag (+20% magazine), Ammo Belt (+20% reserve), Quick Hands (+10% reload), Keen Sight (+3% crit),
    Hollow Tip (+15% crit damage), Marksman Scope (+12% headshot), Feed Loop (+4% free shots), Steady Barrel (+10%
    tighter), Primer (+3% chance to set off the gun's element; only drops once a gun has an element).
  - Shot: Blast Cap, Concussive, Lodestone (every 8th hit at I down to every 4th at V), Split Barrel, Splitter, Grapeshot,
    Piercing Tip, Ricochet (with Bank Shot's wall bounce as a chance).
  - Tricks: Death Mark, Echo Chamber, Tether, Undertow, Pinning Bolt, Hollow Charge, Lingering, Heat Sink, Contagion.
  - Support: Leech Rounds, Holster Loader (reloads 2.5s after holstering at I, 0.5s at V), Quick Draw, Salvage Rounds,
    Whetstone.
  The old families' rank riders became their own parts; the six rank unlocks (Holster, Pin, Salvage, Affliction, Mark,
  Bind) now open groups of parts (a part's `lock`). Splitter, Contagion and Bank Shot became chances.
- Rarity sets the starting level: Common I, Uncommon II, Rare III, Epic IV. Plain enemies drop mostly Common, the
  stranger kinds and elites more Uncommon and Rare, bosses up to Epic (cores.js rollLevel). Drops are 45% of what they
  were (descent.js dropBuff), and a boss's second part is 20% instead of 50%.
- One of each kind on a gun. A part picked up fits the gun in hand if it has a free slot; if the gun has that kind lower,
  the new one takes its place and the old goes to the bag with its progress; otherwise it waits in the bag.
- Evolving in the Descent is only a part slot and an element: three slots, one more per evolve, one more Crowned (up to
  eight). Evolution no longer raises damage, magazine, fire rate, pierce, chains or the signatures' tier scaling in the
  Descent (player.evoTier is 0 there); the model still evolves. Outside the Descent evolving works as before.
- Elements are no longer parts. Each evolve leaves an element to choose at the workbench for that gun: a new one at I,
  or a step up for one it has (to III). Fire, Frost, Blood, Shock: 7/9/11% on hit (Shock 6/8/10%), with the old rank
  riders at II and III (Accelerant, Pyre; Brittle crit, Shatter; Wound stagger, Bloodburst; Conductor, Static Build).
  They live in S.tunes. Primer's ElementChance adds to the chance (runProcs).
- Combos wake from the gun's elements at any level: two with Compressor: Fusion, three with the Crucible. Their chance
  is 12% (was 20%).
- The Compressor now presses two parts at V on one gun into one slot (S.packs), free. A pressed pair comes off whole, back
  to the bag as two parts at V. Its sign reads TWO AT V - ONE SLOT. Achievement Under Pressure: press 10 pairs.
- The Recycler: scrap by level 1/2/3/5/8; makes level I parts. The Fortune Teller: reroll keeps level and progress;
  trade two of one level (two of the same part too) for a random part a level higher.
- Workbench: five level pips and a progress bar on each part, four slots a row up to eight (locked ones say which evolve
  opens them), pressed pairs shown as one slot, an Elements row with the duo or trio, a Choose an element panel with the
  gun's suited elements marked, bag counts (x2), and parts that would only replace a better one dimmed. New help text.
- Tests: ez/parts.json rewritten (drop levels, pickups and swaps, levelling and kill weights, evolve adds no numbers,
  elements and combos, Primer, the Compressor, the Recycler, the Fortune Teller, the blade). ez/combat.json uses
  elements and parts at V. ez/bench.py stills. fl/wt.json: signature numbers that grew with evolves (blast damage, the Bear
  Trap's size, the Come-Back Kid's throw, the Lariat's reach) stay at their base in the Descent (expected).

## (97) Evolves, slots, reactions, pressed effects, a Compressor screen; scrap and the Recycler gone
- Evolving in the Descent: the first evolve is one more part slot and the gun's element, chosen at the workbench (once,
  for that gun). Evolves II, III and IV are one more slot and +10% damage each (player.evoMult: 1.1, 1.2, 1.3). Nothing
  else grows with evolves there (evoTier stays 0: magazine, fire rate, pierce, chains, signature reach). Outside the
  Descent evolving is as before.
- Slots: a gun starts with one, and gets one per evolve (five at IV), one more Crowned (six).
- Elements: one per gun, one level: Fire, Frost, Blood 8% on hit, Shock 7%. Primer still adds to it. The old rank II/III
  riders (Accelerant, Pyre, Brittle, Shatter, Open Wound, Bloodburst, Conductor, Static Build) are kept in the code for
  the chest items.
- Duos and trios are now reactions (player.react, cores.js reactionFor): an element going off on an enemy that already
  carries another element's status (burning, chilled at 20% slow or more, bleeding, shocked) sets off the duo of the two
  with Compressor: Fusion, or with two other statuses the earned trio with the Crucible. Once every 1.5 s per enemy; a
  floater names it. Gun elements, Primer's kill proc and ascension attunes all react; natural statuses from guns count
  as the status already there. Alchemist is now "set off 50 reactions" (stat reacts).
- Pressed pairs: each part has a pressed effect (cores.js PRESS) that it gains while pressed, so a pair keeps both
  parts and adds two effects. Most reuse effects already in the code (EliteDamage+BossDamage, RampFire, KillReload,
  GrenadeCap, TapedMag, CritFlash, CritHeal, HeadMark, FarDamage, BlastChain, Bulwark, BlastBurn, PointBlank, Shrapnel,
  HeadPop, PierceSlow, EliteExecute, StatusDamage, ShieldRegen, Overheal, DashReload, SwapSpeed); new ones: FreeCrit
  (Feed Loop: free shots crit), KillElement (Primer: kills set the element off on the nearest enemy), BounceDamage
  (Ricochet: +25% a bounce), EchoSplash (Echo Chamber's echo hits those near for half), TetherSlow, WellStun (Undertow
  dazes on release), PinDamage (+30% to pinned), StunTime (Hollow Charge: stuns 50% longer), ContagionTwo.
- The Compressor has its own screen (press.js, game.openPress): guns on the left, the press in the middle (two copper
  dishes, the platen comes down on PRESS), what the pair keeps and gains, the gun's pressed pairs on the right with
  SPLIT, and every part at V on that gun and in the bag along the bottom. Parts can come from the gun or the bag; a pair
  is two different kinds, and a bag part can't be a kind the gun already has (player.pressPlan). Freeing a slot, taking
  a slot, or taking the place of a gun part is named on the result card. The workbench no longer has a press mode.
- Removed: scrap, making parts, the Recycler (machine, Hard prize, town note), Salvage Rounds, Whetstone, Scrap Magnet,
  the Scrapper and Made to Order achievements. The Regulator rank now opens Quick Draw ("Draw"); Holster opens Holster
  Loader alone.
- Workbench: six slots in a row (locked ones say EVOLVE II..IV, CROWNED), an Element row with the reactions it makes
  with your other guns' elements, the one-time element choice, each part's pressed effect in the right-hand panel.
- The 60 run items for the room chest are in a review doc; not built yet.
- Tests: ez/parts.json (slots 1..5, element at I only, +10% per evolve after, pressing from gun/bag, the press rules,
  pressed stats, reactions with and without Fusion and the trio with the Crucible, no scrap functions), ez/combat.json
  (one element per gun, parts at V, pressed pairs, statuses already on enemies), ez/bench.py (workbench and Compressor
  stills). dg0 55; fl/wt.json as in 96.

## (98) Aiming has feedback; nothing blocks the sights
- Aiming in now has a sound (S_AimIn: a cloth swish, a soft thud and a click; S_AimOut is softer on the way down), a
  small dip of the view (addKick -0.16), the gun settling against the cheek (vm.aimSettle: a spring dip of about half a
  unit that comes back), a stronger zoom (rifles 0.7, LMGs 0.75, everything else 0.77; snipers stay at 0.38) with a
  short extra push at the start, and the edges of the view darkening (hud.drawAimShade: up to 45% at the corners, not
  with a scope or a blade out). Generated by tools/sfx/sounds_a.py (seeds 141, 142), levelled in calib.py against
  S_Switch.
- Sight check (tests/sights/sightcheck.py TAG [ids|all]): every gun at every evolve, aimed against a bright sky with the
  HUD hidden, measures how much of the middle of the view is near-black and writes contact sheets (11 guns a sheet).
  All 55 x 5 were checked. Two problems:
  - Iron Mule II and III: the gun shield was a solid dark block standing on the line of sight (the black "sight" that
    was reported). It is now two plates with a sighting slot and a top bar, and it steps aside when you aim (hideAds).
  - Tin Star III: the spur rowel came up above the sights, so the gun was turned on its side when aimed. The rowel is
    smaller and lower, and the gun sights normally again.
- Safety net (viewmodel.js): the test for "is anything in the way down the sights" only looked at corners near the
  line of sight, so a flat face across it with its corners out wide (that shield) got through. Four lines are now also
  traced from the eye down the barrel (straight, a touch left, right and up); a face any of them crosses blocks it,
  and the gun is turned on its side like other blocked guns. Parts that step aside when you aim don't count. On all 55
  guns x 5 evolves it turns no gun that wasn't already turned (it also catches the Frostbite Beam, which is turned by
  design).
- Answered: the five rooms of a run are one of the four destinations in each region, at random; the room 2 boss is one
  of the 10 tier 1-2 bosses and the room 4 boss one of the 10 tier 3-4, at random; the raid at the Root is always the
  Mother Mold for now.

## (99) The room chest: 50 run items in two stages; the first room is no longer the same every run
- A chest stands in every cleared room of the Descent (rooms 1-5; none after the raid), beside the mystery box toward
  the workbench (a destination's old chest spot is where the box now stands, so the chest goes 300 units toward the
  bench). It looks richer deeper down (wood, iron, iron, gilt, reliquary). Each player has their own pick.
- Opening it shows three items (chestui.js, its own screen: click or 1/2/3; Esc, E or Tab leaves it shut with the same
  three waiting; a ? explains). Take one for the rest of the run. Taking an item you already have brings it to full
  power (stage 2), after which it never shows up again. When you have an item at stage 1, one of the three is always
  the chance to raise one of them; the others are items you don't have yet.
- Rarity of each new card, by room (common/uncommon/rare/epic/legendary): 62/30/8/0/0, 50/32/14/4/0, 40/32/18/8/2,
  32/31/21/11/5, 25/30/23/14/8 (items.js ITEM_ODDS). If none of a rolled rarity is left, the nearest rarity with some.
- 50 items (items.js: names, rarity, both stages' text, icons; itemrun.js: what they do). 14 common, 13 uncommon, 11 rare,
  8 epic, 4 legendary:
  - Common: Arc Coil, Bone Shards, Thorn Burst, Frost Nova, Fire Dash, Knife Fan, Hot Mag, Pocket Rockets, Spinning Top,
    Signal Flare, Slide Kick, Seed Rounds, Wisp Lantern, Sticky Grenades.
  - Uncommon: Hornet Drone, Saw Ring, Run and Gun, Cluster Grenades, Hammer Rounds, Storm Cloud, Bouncing Betty, Death
    Marks, Spore Cloak, Frost Lance, Boomerang, Pinwheel, Chain Hook.
  - Rare: Phantom Gun, Mortar Pack, Overcharge, Blade Wave, Black Hole Grenade, Frozen Orb, Inferno Ring, Clockwork Owl,
    Swap Burst, Wraith Chains, Clockwork Ram.
  - Epic: Orbital Lance, Comet Round, Tesla Drop, Wildfire, Blizzard, Great Bell, Spike Line, Tornado.
  - Legendary: Brass Dragon, Airship Raid, Meteor Shower, Frenzy.
- Rules kept: nothing heals or shields, nothing goes off on a kill, nothing uses right click, no first or last shot
  effects. Every item is something you see: its own models (drones, saw blades, wisps, ghost guns from the gun's own
  display model, mines, pinwheels, a tesla coil, a bell, iron spikes, brambles, thorns, a ram, an owl, a dragon, an
  airship, a cloud, a tornado, meteors, shells, bombs, darts, knives, lances, comets) and effects.
- Item damage is pitched against a basic enemy's health at the depth you are at (RunItems.ref = zombieHealth(round)),
  so items keep their bite all the way down and stay small against bosses. Items deal damage as procs: they never
  trigger gun effects or each other. Timed items only run while you are in a fight (an enemy within 2200 in a room's
  horde, boss or raid); the ones that come round on a timer show a ring that fills on their medallion.
- Class ability items (Death Marks, Overcharge) go off on any class's ability, at most every 10 seconds. Items frozen
  solid (Frost Nova II, Frozen Orb II, Blizzard II) take half again from everything while frozen (E.itFrozen, not the
  Frostbite Beam's freeze, so they don't shatter on death).
- Player hooks (player.js): fired, pre (tracer colour), hit (gun hits only), reload start, dash, slide start, hurt,
  grenade thrown, grenade blast (Black Hole holds it; Cluster and Sticky add after it; grenadeBlast0 is the old body),
  melee swing, class ability, gun swap; rate, pierce and free ammo for Run and Gun, Overcharge and Frenzy. Leftovers
  (mines, coils, pinwheels, chains, holes, beams) are cleared when a room is entered.
- HUD: your items as medallions bottom left (where the money was), II at full power, timer rings; a red pulse at the
  edges during Frenzy; the Tab screen's right side lists your items with what they do now.
- The run's rooms: each region's destination is random, as before, but a place you had last run is left out of the
  draw (localStorage dmh_lastOrder), so the same first room can't come up run after run. Tested: 400 draws split evenly.
- Not yet: a teammate doesn't see your item models or item projectiles in co-op (the damage is real).
- Tests: tests/items/itest.py (all 50 at both stages against a crowd with every trigger: damage, enemies touched,
  errors; 100 runs, no errors), tests/items/vtest.py (stills of each at full power). dg0 55, parts and combat errs [],
  wt as in 96.

## (100) Spells replace the chest items: four slots on keys 1 to 4, 50 spells, four of them per class
- The room chest now holds spells (spells.js, spellrun.js; items.js and itemrun.js are gone). Three cards per chest, take
  one. You hold four spells on keys 1 to 4. An active spell goes off when you press its key; a passive one goes off by
  itself when it is ready: on a timer while you fight (Wisp Lantern, Storm Cloud, Brass Dragon, Clockwork Owl), when you
  are hit (Thorn Burst), when your health drops below a line (Second Wind 30%, Bloodrage 50%), when you start a reload
  (Quick Hands), when one of your grenades goes off (Cluster Payload). Every spell then waits out its cooldown.
- Two stages, as before: taking a spell you hold brings it to full power, stronger with a shorter cooldown, and it no
  longer shows up. With all four slots full, a new spell asks which one to give up (1 to 4, Esc goes back); the one
  you give up can turn up again later.
- 30 spells for everyone (10 common, 8 uncommon, 6 rare, 4 epic, 2 legendary) and 4 per class (common, uncommon, rare,
  epic) that only that class finds. Class spells count twice in a chest's draw so you meet them.
  - Common: Fireball, Chain Lightning, Frost Nova, Knife Fan, Boomerang, Mend, Thorn Burst, Flash Powder, Wisp Lantern,
    Brass Ward. Uncommon: Spike Line, Clockwork Ram, Chain Hook, Storm Cloud, Saw Ring, Healing Totem, Stone Skin,
    Wraith Chains. Rare: Frozen Orb, Inferno Ring, Second Wind, Overcharge, Time Warp, Great Bell. Epic: Tornado,
    Black Hole, Orbital Lance, Frenzy. Legendary: Meteor Shower, Brass Dragon.
  - Gunslinger: Quick Hands, Fan the Hammer, Ricochet Rounds, High Noon. Brawler: Haymaker, Whirlwind, Battle Cry,
    Bloodrage. Engineer: Hornet Swarm, Mine Field, Repair Drone, Tesla Coil. Sniper: Snare Trap, Rail Shot, Clockwork
    Owl, Eagle Eye. Bomber: Cluster Payload, Napalm, Mortar Barrage, Carpet Bomb.
- Heals are on cooldowns (Mend, Healing Totem, Repair Drone, Second Wind, Brass Ward's shield, Stone Skin and Battle
  Cry's damage cut). Nothing heals on a kill; Bloodrage's heal per landed swing goes through combatHeal's bucket.
- A spell with nothing to work on doesn't go off and keeps its cooldown, and says why over its slot: NO TARGET, FULL
  HEALTH, SHIELD FULL, EMPTY, WORKS BY ITSELF (a passive's key). Spells that hit many times a second (saws, beams,
  chains, Whirlwind, the dragon's breath) hit soft: a flinch without the white flash.
- Keys: in the Descent 1 to 4 cast spells (handleChoice), the mouse wheel swaps guns and goes on to the blade, X draws
  the blade. Elsewhere 1 to 4 still pick guns. The gun list on the HUD drops its number keys in the Descent, and the
  controls panel says 1-4 spells, WHEEL swap gun, TAB spells list.
- HUD: four slots at the bottom middle with the key number, the spell on its rarity's medallion, a dark sweep and the
  seconds left while it cools down, a ring when an active one is ready, II at full power, PASSIVE under passives, a bar
  while its timed effect lasts, the spell's name over its slot when cast. Timed effects tint the screen edge (Frenzy
  red, Bloodrage dark red, Battle Cry orange, Stone Skin grey, Eagle Eye and Ricochet gold, Time Warp blue, Overcharge
  cyan). Powerups move up above the slots in the Descent. Tab lists your four spells with both stages and cooldowns.
- Player hooks now: spells.tick, reload (after the reload time is set, for Quick Hands), afterBlast (Cluster Payload),
  onHurt, pre (tracer colour, Eagle Eye's crits), rate, free, pierce, hit (Overcharge, Frenzy II, Ricochet), taken
  (damage cut), meleeMult and meleeHit (Bloodrage). The item hooks for dash, slide, swing, swap, ability, fired and
  grenade thrown are gone, and grenadeBlast no longer has a Black Hole hold.
- Damage is still pitched against a basic enemy's health at your depth (Spellbook.ref) and dealt as procs.
- Tests: tests/spells/stest.py (every spell at both stages against a crowd: casts, why one didn't go, damage, enemies
  touched, healing, shield, the timed effect's numbers, errors; 100 runs, no errors), tests/spells/vtest.py (stills of
  each at full power against a frozen crowd, in contact sheets). An end-to-end run: chest prompt, three offers, take
  one, cast it from its key, EMPTY and WORKS BY ITSELF notes, an upgrade card in the next chest, the slot question when
  full, the wheel through guns and blade. dg0 55, parts and combat errs [], wt boom [902,897] trap [1,300].

## (101) The Blight, reviewed: no more cartoon faces; the Puffball and Golden Truffle remade
- User: remodel and improve a lot of the enemies, review each for flaws, remodel the one that looks like a bulb, and
  the expressions look too cartoony.
- Review (all 15 regulars from the front, side and face, and a lineup in a room; the Blender bosses from 3/4):
  - Every face: big lit eyes cut along an angry lid, a black rim, a cat's slit pupil, brows tilted down to the nose:
    a cartoon scowl, on all 34 creatures. Several mouths were jack-o'-lantern grins of even cream teeth.
  - Rotcap, Inkcap, Shrieker, Shelfshield, Brood Mother: a pale round belly patch that read as a plush toy's.
  - Puffball: a ridged red bulb on octopus legs with a grinning face (the bulb). Golden Truffle: a round pumpkin with a
    jack-o'-lantern grin.
  - Still weak, next batch: Sporeling (a stick figure at range), Drifter (a face on an onion dome, paper-strip
    petals), Spore Pod (a red bulb with one huge eye), Inkcap and Shrieker bodies (teddy-bear proportions), King
    Puffcap's head (a red bulb with a face).
- Eyes (body3d.js eyes(), all creatures and bosses): an ember sunk in the face: a small almond of the strain's glow
  (0.56 x 0.4 of the eye's radius, inner corner barely lower) in a thin dark hollow (0.74 x 0.58, dark brown 0x1e130d,
  sunk behind the surface), no lid cut, no pupil. The Blender preview (bkit.py preview) draws the same eyes.
- Brows: the angled brow blobs that made the scowl are levelled (z tilt 0.12, was 0.38-0.55) on 9 regulars and 9
  bosses; the ridges stay heavy. Teeth (common.py, rotcap.py TOOTH) yellowed bone 0xb8a47a, was bright cream.
- Bellies: bkit.py gill_chest() lays a muted flesh panel ribbed with gills down a torso (the underside of a cap), used
  for Rotcap, Inkcap, Shrieker, Shelfshield and the Brood Mother in place of the pale oval.
- Puffball (tools/blender/puffball.py), the Bloater: a hunched heavy brute carrying a huge swollen puffball sac grown out
  of its back and shoulders (six fused lobes, budding puffballs, dusty pale skin split by thin cracks, a few lit, a lit
  pore on top), bark trunk and dark belly with grooves, long arms that hang to the knees on thick fingers, short bowed
  root legs, little mushrooms and mould at the shoulders; under the sac's front edge a small gaunt head jutting low: two
  embers under a level brow, a slack jaw hanging open with four uneven teeth and glowing spore drool. Same rig, height
  215. New per-creature rig setting reach (bkit export, baker, blight.js, body3d.js reachK): the Puffball's is 0.2, so
  its heavy arms swing with its stride instead of groping forward like a zombie's.
- Golden Truffle (tools/blender/golden_truffle.py): a lumpy tuber of five fused knots and a crust of warts with
  tarnished creases wandering over it, glints of bright gold on top, and a small grim face low on its front (two
  embers under a level brow, a thin crooked slit of a mouth with two small teeth at one corner). Still gold whatever
  the strain, legs, arms and the sprig of gold caps as before.
- All 34 Blender creatures rebuilt and rebaked (blight.json, the 19 Blender boss files). Checks: walk and attack poses
  (zf/anim.py) for both remakes, joint gaps (zf/gaps.py: at most 2.4), hitboxes (hb/run2.py: Puffball, Truffle and the
  rest 0% missed, 0% phantom), stills in a Descent room. dg0 55, parts and combat errs [], wt boom [902,897] trap
  [1,300].

## (102) The Blight, second batch: Sporeling, Drifter, Spore Pod, Inkcap and Shrieker remade
- The five the review in (101) left weak.
- Spore Pod (tools/blender/spore_pod.py): not red bulbs with a seam that read as one huge eye. A clutch of fungal eggs in
  a nest of mycelium: pale leathery sacs of different sizes veined with the strain's glow, dark at the base; the big one
  in the middle (the Head, which trembles before it hatches) is tearing open on top, flaps peeled back round a dark
  hole with something lit inside.
- Drifter (drifter.py): not a face on an onion dome. A fungal jellyfish: a ribbed bell in the cap colour paling to a
  frilled rim, a lit vent on top, small lit pores round the rim, two small embers at the front; five long round
  tentacles with barbs and lit beads; under the bell a short lamprey maw tipped forward so its two rings of teeth and
  lit gullet face the player (hanging straight down it read as a pale sack).
- Sporeling (sporeling.py): bulked up so it is not a stick figure at range: thicker spine, ribs and limbs, longer back
  spines, a wider hood.
- Inkcap (inkcap.py): slimmer stalk, hips, legs and arms (it had teddy-bear proportions). The face was a pale round
  head under the cap: now the stalk runs on up into the cap and the face has gone dark with the ink running down from
  it, only the lit eyes under one heavy ridge and the teeth of a ragged gash showing, ink dribbling from the mouth. The
  ink drips at the front of the rim are gone (they framed the face like hair) and the rim's bite is calmer there.
- Shrieker (shrieker.py): slimmer stalk, hips, shoulders and limbs, a narrower face, uneven teeth, and a dark gill panel
  on the chest instead of the pale one (it read as a teddy bear's tummy).
- Checks: walk and attack poses (zf/anim.py) for Sporeling, Inkcap, Drifter and Shrieker; joint gaps (zf/gaps.py) at
  most 1.3 (the Drifter's tentacles dip 9 below the floor in a lunge, but a flyer hovers 80 up); hitboxes (hb/run2.py)
  0% missed, 0% phantom on all 15 regulars, the Spore Pod and the Grasping Mycel; stills in the village and from
  the review stage. dg0 55, parts and combat errs [], wt boom [902,897] trap [1,300].
- Test kit: zf/gaps2.py and hb/run3.py are the same scans on the second test server (port 8772), so they can run beside
  zf/anim.py; gaps2's boss branch spawns the boss directly (the old D.enter(5) no longer reaches a boss room).

## (103) King Puffcap's head remade
- It was a ridged red bulb with a cartoon face: heavy lids slanted into a scowl, jowls, an underbite with two tusks.
- Now (tools/blender/b_king_puff.py) the puffball has swallowed the king: a huge lumpy growth of six fused lobes up out
  of the collar, cracked into plates, darker where the dust has worn off, a few cracks lit, buds swelling out of it,
  mould and a sore; his face sunk low in its front, small and gaunt: two embers under one heavy level ridge, a thin
  wide gash of a mouth with uneven yellowed teeth, the beard of spore-tendrils (three lit at the tips, was seven). The
  crown sits askew and sinks into the swelling, tarnished, two points snapped short, mould on the band; the growth
  bulges up through it to a lit pore. The ruff and the ermine are grubbier. Robe, hands and scepter as before.
- Checks: hitboxes 0% missed, 0% phantom, head credited 100%; joint gaps at most 3.9 at scale 1.9 (the old model's were
  up to 4.4: the robe's sleeves and hem, unchanged); stills from the review stage.

## (104) Floating pieces; the Drifter's skirt; King Puffcap remade again
- User: the Inkcap has floating pieces round its head; the Drifter's petals are flat and don't look attached; King
  Puffcap is goofy and doesn't fit the theme.
- Inkcap: the ink drops round the cap's rim stood 2-4 off it; now each hangs from the rim's own wall (ray cast).
- Drifter: the bell now runs on down into a thick scalloped skirt, one piece with it, in place of 20 flat flaps.
- New check, tools/blender/bkit.py floaters() (run a creature's script with FLOATCHECK=1; it writes nothing): for every
  piece, the closest it comes to every other piece of the creature, counting a piece that passes through another as
  attached; anything more than 1.5 apart is reported. Run over all 34 Blender creatures:
  - Bracketback: its shelves were placed by hand and stood up to 4.3 off the bark; shelf() now sets each one into the
    surface it grows from (ray cast), and the two shoulder stacks sit on the shoulders, not above them.
  - Mushroom caps on everything that grows them: the stalk stopped short of the cap's underside. common.py mushroom()
    runs the stalk up into the cap (Golden Truffle, Creeper, Bracketback rebuilt; the bosses that grow them next batch).
  - The Rootworm's and Great Rootworm's floor slabs are meant to lie loose on the floor.
  - Bosses, next batch: the Devourer's ring of teeth, the Rotwing's horns and nostrils, the Lantern's fans, the
    Unblinking's lashes and barbs, the Reaper's leg spines, the Carapace's drip, the Nameless's tier, the Mirror Queen's
    collar, a few teeth on the Thunderhead, an egg on the Brood Mother, the Drift Queen's mushroom caps.
  - The Puffball's bud pores sat inside the buds; shown, they read as eyeballs, so the buds stay plain.
- Rebuilt and rebaked: Inkcap, Drifter, Bracketback, Creeper, Golden Truffle, Puffball, Blight Rat, Shelfshield,
  Grasping Mycel, Rotcap (the last four only pick up the stalk change). All regulars now report no floating pieces.
- King Puffcap (b_king_puff.py), remade from scratch: no robe, gold crown, ruff or scepter. The oldest and biggest of
  the Bloaters, in the Puffball's language: a towering hunched brute of grooved bark carrying a whole colony of puffball
  sacs up out of its back and shoulders, young pale ones and old browned ones, cracked into plates, lit from inside
  where they are ready to burst, the two at the top already torn open (thick torn flaps round a dark hole glowing
  inside); a fringe of wet roots hangs from the colony's lower edge down its back like a mantle, a few lit at the tips.
  Its head juts low under the colony's front: two embers under a heavy brow, a long jaw hanging open on uneven
  yellowed teeth, spore drool; round its skull a circlet of seven small puffballs has grown, two of them venting, its
  only crown. Long grooved arms hang to the knees (rig reach 0.2, like the Puffball's), short bowed legs, red
  mushrooms at the shoulders, mould and sores. Height 240 as before.
- Checks: floaters none; walk and attack poses (zf/anim2.py: anim.py on the second server, spawning the boss
  directly); joint gaps at most 3.2 at scale 1.9 (the neck runs well back into the trunk, it pulled clear in the
  wind-up); hitboxes 0% missed, 0% phantom, head credited 100% for every model; stills from the review stage.

## (105) Floating pieces on the bosses
- The floater check from (104), counting a piece that passes through another as attached (the first scan had false
  alarms from long tubes crossing a surface between two rings of vertices), over all 19 Blender bosses:
  - Rotwing: horns, the smaller horns behind them and the nostrils stood 2-4.5 off the head; now seated on it (nearest
    point of the head's surface, sunk in), and its two front teeth start inside the snout.
  - Devourer and Great Rootworm: their throats were solid plugs, so the inner rings of teeth sat shut inside them,
    unseen. Now each throat is an open funnel going down to a lit back, dark at the lip, the rings of teeth set in its
    wall and showing all the way down.
  - Carapace: an ooze drip stood off the shell's rim; the drips now hang from the rim itself (ray cast).
  - Mirror Queen: two pleats of the high collar stood off the bodice; the pleats now start inside it.
  - Drift Queen, Carapace, Devourer, Stump Titan, Grandfather Toad, Hound: rebuilt for the mushroom stalks running up
    into their caps.
  - The Great Rootworm's floor slabs lie loose on purpose.
- All 34 Blender creatures now report no floating pieces. Hitboxes 0% missed, 0% phantom, head credited 100%; stills
  of the Devourer and the Rotwing from the review stage.

## (106) Horde scaling in the Descent, and what it took to run it
- User: the game feels like it starts powerful and spends the run staying powerful (one shot per kill at the top and
  at the bottom). Agreed to try flipping the scaling, starting with a test of whether the game can carry big hordes.
- Why it felt that way: a plain enemy's health climbed about 11x from the first stretch to the last (18x on Hard, 29x
  on Nightmare) and the upgrades were tuned to keep pace, so shots per kill never changed.
- The flip (data.js, all behind `HORDE`; `HORDE = false` or `window.__setHorde(false)` in a test brings back the old):
  - a plain enemy's health: hordeHealth(r) = the round-one health x (1 + 0.045 per round of the difficulty's ramp):
    x1.6 by the last stretch on Normal, about x2 on Nightmare (was x11 / x29);
  - elites climb instead: hordeElite(r) = 2.5 x (1 + 0.12 per round), about 6.7x a plain one by the end (was 2.5x),
    so an elite late on is about what a plain enemy used to be; a smaller share are elites (2% rising to 10%, was 3%
    to 25%);
  - stretches hold more: hordeK(d) = 1 + 0.18 per depth (x1 at the top, x3.5 by the last stretch); room 5 on its own
    is about 870 enemies, was about 260;
  - more alive at once: hordeAlive(d) = 16 + 8.5 per depth, capped at 170, times the difficulty's share (Normal 0.75):
    about 100 by the end on Normal, 135 on Nightmare (was 48 and 64);
  - bosses keep the old curve; so do spells, grenades, turrets and the blade's floor, which all scale off
    zombieHealth: they keep their bite on elites and bosses and now cut through the plain ones;
  - everything paid per kill is budgeted per stretch already (ammo, grenades, tonics, part drops thin as the stretch
    grows), so the bigger hordes don't flood you; evolves, part levels, blade hones and the turret count a kill for
    killCredit(d) = 1 / hordeK(d), so they come at about the old pace; the kill counts shown (HUD, workbench, toasts)
    are converted back into real kills (Player.killsLeft). Gun mastery (meta) still counts real kills, so it comes
    about three times faster.
  - Bot test (an aimbot standing still, one shot per kill, 40 s): room 3, 400 kills a minute against 144 the old way,
    damage taken about the same; room 5, 690 a minute against 330, damage taken about double. The threat now comes from
    numbers.
- Performance (headless, 300 enemies alive in a Descent room; the GPU itself cannot be measured here):
  - game step 8.4-10.7 ms a frame -> 5.1 ms. Profiled (tests/horde/prof.py): separation compared every pair
    (45,000 a frame) and wall-probed every shoved enemy; enemy physics and thinking were the rest.
    - game.js separatePairs: past 48 enemies, ordinary ones go in a 240 cm grid and only meet their own cell and the
      next; big ones (bosses, giants) are still compared with everyone;
    - game.js separate: on open floor (no blocked walking cell round where it would end up) the wall probe is skipped;
    - game.js step: with more than 80 enemies, an ordinary one more than 22 m away is stepped every other frame with
      the time it missed (half one frame, half the next);
  - drawing: a creature wholly outside the camera's view is not drawn (body3d.js, a sphere round it, with a margin);
  - far meshes: every Blender creature now exports a second mesh at about a third of the triangles (bkit.lod_faces:
    big pieces to 28%, small ones to 45%, the tiniest kept); the baker packs it in the part's frame (pack()), the game
    loads it (blight.js geoFrom) and draws a creature with it past 12 m from the camera (body3d.js FAR_D), eyes kept,
    teeth not drawn. At 12 m the two can't be told apart in stills. Creature triangles at 300 alive: 4.1M -> 3.0M.
    blight.json grew 3.3 MB -> 4.6 MB. All 34 Blender creatures rebuilt and rebaked; the 15 older code-sculpted bosses
    are untouched (their files restored from the repo after a full bake changed them).
  - for co-op: the host already sends enemies 45 to a packet, five times a second (about 50 KB/s at 170 alive).
- HUD: a proc's name (a word, not a damage number) still up and fresh isn't put up again (the Tin Star's SIX GOLD
  ROUNDS covered the screen in a big horde); at most 45 floaters (was 60). The evolve line reads "N KILLS TO GO".
- Tests: tests/horde/ (perf.py: step time, draw calls and triangles at 50-300 alive; prof.py: a CPU profile of the
  step; bot.js: the standing aimbot, old against new). dg0 55, parts and combat errs [], wt boom [902,897] trap [1,300].

## (107) Momentum: moving well fuels the gun
- Asked for (with Infection, next): movement is the best part of the game, so it powers the shooting.
- player.js tickMomentum: a 0-1 meter. Wallrunning fills it at 0.55 a second, sliding or a grapple 0.45, time in the
  air 0.3, a dash 0.8 while it lasts. After any of those there is 0.45 s of grace, so a run of hops keeps it; then it
  drains at 0.5 a second standing about, 0.16 walking, 0.1 at a sprint. Hopping fills it in about 3.5 s, a slide in
  about 2 s; standing still empties it in about 2.5 s.
- What it does, in proportion (momFire, momReload, momCd): full, the gun fires 35% faster and reloads 50% faster, and
  spells recharge 60% faster (spellrun.js tick). Damage is never touched. Every mode, not only the Descent.
- Measured: Tin Star 6 shots a second at nothing, 7 full (semi-auto held: half rate, frame steps); reload 0.97 s ->
  0.65 s; Fireball's cooldown 6.0 s -> 3.8 s.
- HUD: a MOMENTUM bar at the end of the movement row (orange, deeper orange past half, flickering white-hot when
  full), a flash and a soft power-up note when it tops out. The first-round controls panel has two short lines on it.
- dg0 55, parts and combat errs [], wt boom [902,897] trap [1,300]; every spell at both stages still goes off (the two
  404s in that test are the aim sounds missing from the test build, not the game).

## (108) Infection: kills level you up, mutations grow on the gun
- Asked for (with Momentum, 107): the run should feel like getting stronger, not like staying strong. Kills level
  you up, each level is a mutation (a spell) you pick, your gun and hands visibly grow fungus, and the more of it you
  carry, the harder the Blight comes on.
- Gameplay (player.js addInfection / openMutation / takeMutation, data.js): in the Descent a kill feeds it (a plain one
  1, an elite 3, a boss 10, times killCredit, so the bigger hordes don't race it). Level n to n+1 takes 25 + 20n
  (infNeed). A level-up puts up "INFECTION II" in the strain's glow with a level-up sound, and banks a mutation. T
  opens the chest screen with three spells (chestSpells, by class and depth); you can wait until the fight is over,
  and banked ones stack. While choosing nothing can touch you (up to 8 s). When every spell you could hold is at full
  power, a level heals 35% instead. The room-end spell chest is gone while INFECTION is on (descent.js).
- The catch (game.js): per level, 2.5% more alive at once (INF_ALIVE) and +0.6% elite chance (INF_ELITE).
- HUD: an Infection bar above the spell slots in the strain's glow, with the level, and "[T] MUTATE xN" when one waits.
- Look (viewmodel.js): every gun and glove material shares one set of uniforms (INF). Fixed in the gun's own frame so
  nothing swims. I-II: glowing threads. From III: round colonies of pale mould (strain flesh) that spread and
  multiply, their old middles fruiting into tiny caps (strain cap colour) with the odd lit pore, and a stain round
  their edge; about 40% of the surface at X (0.062 a level, capped at 0.62). Growths from III: a pale knot with a lit
  pore and one to three mushrooms (flesh stalk, cap, glowing gills underneath), 1 at III up to 6 by X, on the gun and
  the gloves (the gloves take smaller ones, half as often). Colours follow the region's strain (Vale red caps,
  Wildwood green, Works orange, Under the Hill purple, the Rot near-black with orange glow).
- Where growths go: picked by area on faces turned to the eye at the hip, off the top quarter (sights), the front 15%
  (muzzle) and flat tops; never on anything that moves (every A.* handle: magazines, the revolver's speed loader
  parked out of view, drums, cylinders, pumps, what steps aside to aim, cards); kept only if the spot is on the
  outside (looking back down its normal, the first thing met is the spot) and the eye sees it; kept out of the middle
  of the aimed view (worked out from the same pose update() aims with, canted guns too, at the aimed 50-degree view).
  Set up when the gun is up and still at the hip, then about 1 ms of tries a frame, so they grow in over a second.
- Lesson: this.parts still lists the meshes mergeStatic welded away (orphans with stale matrices). Anything that
  walks the finished gun must traverse this.gun, not this.parts (the first try put a growth in mid-air).
- Checked: every gun gets 6 at X (Bullwhip 5, Stampede 4); aimed with each of the 55 at X, nothing within the middle
  of the view; setup at most 1.6 ms, a frame's tries at most 2.5 ms headless. dg0 55, parts and combat errs [], wt boom
  [902,897] trap [1,300], spells all go off, Momentum unchanged.
- Tests: tests/inf/ (itest: levels, the pick, immunity, no room chest, HUD; lumps: every gun at X; ads: the aimed view
  with every gun; ivis and ifinal: stills by stage and strain).

## (109) Training ground, and the DPS checks behind it
- Asked for: a separate artifact to test guns against chosen targets, with an easy gun picker and a DPS meter.
- It is its own artifact, "Polyshot Training Ground" (slug 63de240f-c074-4d7c-b91f-c996af0ed914): the same build with
  `window.POLYSHOT_RANGE = 1` set in its index.html before game.js (or `?range` in tests). It needs every file the main
  artifact has (atlases, audio, bl_*.json, blight.json, king.json, parts.json; menu_song.mp3 is left out). Republish
  game.js to both artifacts when shipping.
- main.js startRange: builds the Descent, enters room 1, sets game.range = new Range(game) (range.js), and shows its own
  start screen. game.update hands each frame to range.tick instead of the Descent's rules: nothing spawns on its own.
  Range kills feed nothing (addInfection returns; a final boss doesn't end the run). The HUD drops the room badge, room
  title, Infection bar and evolve line, and shows TRAINING GROUND / M - RANGE MENU.
- M opens the range menu (range_ui.js): every gun with its picture, a search and class filter, the bench numbers; targets
  (the Descent's creatures and bosses), layout (one, line, pack, spread, around me), how many, distance in metres, health
  (Dummy: can't die, sits at half health so full-health bonuses don't count; Real: that room's health, elite optional),
  stand still or come at me, bring back when killed; options for specials on/off (globalThis.__nosig), endless spare
  ammo, no damage taken, and guns evolving from kills (off by default, so numbers stay comparable).
- The meter reads what every creature loses each frame (any source; a kill counts down to zero, not past it; cleared
  targets never count): the last second, a fight's average, best second, total, time, kills, and a 20 s graph. A fight
  ends after 3 s without damage; the next hit starts a new one and the last result stays up.
- DPS checks (tests/dps): single-target live runs (live.json, live3.json) and the three-scenario run without specials
  (single/line/pack _nosig.json: one target, five in a line, a pack of nine; body aim; semi-autos clicked 6 a second;
  12 s with reloads; 3 runs). Findings: rarity medians on one target 232/346/436/492/709; near-useless without specials:
  Old Faithful, Jack-in-the-Box, Live Wire, House Edge, Bullwhip, Gusher, Sawbones, Tilt; over for rarity: Black Cat,
  William Tell, Railroad Spike and Buzzsaw in packs, Widowmaker on lines; under: Poltergeist, Dead Man's Hand, Hocus
  Pocus, One-Armed Bandit, Wrecking Ball, Dragon's Breath, Copperhead. Bug found: the cone check (inCone, signatures2)
  measures to an enemy's feet, so the Bullwhip only hits when aimed at the feet. The bench's DPS ignores specials.

## (110) The progression pivot, batch 1: the roguelike systems switched off
- The game moves from a roguelike to traditional progression: one long level per trip through the portal, a fixed
  power per level, unlocks for clearing, and permanent mutation mods bought up with spores (batches 2-4 to follow).
- Switched off, not deleted (data.js FEAT, and INFECTION false), so any one can come back: the casino (its tables,
  machines, dealers and hum in the village; the building stays until the town is redesigned), Infection (levels,
  mutations, its bar and the growth on the gun and gloves: FEAT.sporeLook), momentum (meter, bonuses, its HUD and tip),
  wallrunning (and its WALL meter), guns evolving from kills (so no element choice at an evolution either), the Mystery
  Box after each room, and buff chests (the room-end chest and survival's chests).
- Gun parts and the workbench stay.
- Checked (tests/pivot/b1.json): kills give no Infection and no evolve progress, momentum stays 0, no wallrun, no box
  or chest after a room; dg0 55, combat errs [].

## (111) Pivot batch 2: levels
- levels.js: the 19 destinations in valley order are levels 1-19 (the Vale 1-4, the Wildwood 5-8, the Works 9-12,
  Under the Hill 13-15, the Rot 16-19). Power = level number (the old depth), the same for the whole level. Every
  fifth level and the last end with a boss (tiers 1-2 to power 5, 2-3 to 10, 3-4 after).
- descent.js LEVELS (true): a trip through the portal is one level. Its horde is five waves, each as big as a whole old
  room (3 x hordeOf(power)), so a level is about five old rooms long. Nothing gets tougher; each wave lets 20% more
  out at once (capK, used by game.js's alive cap: 1.0 to 1.8). Clearing it records it (Meta.clearLevel), opens the next
  level and any station it unlocks, and opens the workbench and the portal; the portal ends the level (reward, the
  win screen: LEVEL n CLEAR, what opened) and Enter goes home. The old run (rooms, raid, rescues) is behind LEVELS.
- Difficulty is fixed at Normal for levels; the level's power does the rest. The prize and rescue are gone from the
  gate.
- Stations open by levels cleared (meta.js UNLOCK_AT; gnomeHome and machineOn read it): Training Yard 1, Forge 2,
  Compressor 3, Lectern 4, Showcase 6, Fusion 9, Crucible 14. The Fortune Teller never opens (buffs are gone).
- The Way Down shows a level picker by region (cleared / next / locked) and what the chosen level is and opens, then
  the loadout as before. The HUD badge says LEVEL n.
- Co-op: a guest is not yet told the host's level (to do).
- Checked (tests/pivot/b2.json): level 1 is 435 enemies in 5 waves at power 1, caps 1.0-1.8, clearing records it and
  opens level 2 and the Training Yard; level 5 has a boss.

## (112) Pivot batch 3: spores and mutation mods
- mods.js: MODS (six placeholders until the real list: Thick Hide +10 max health a level, Toxic Rounds +4% damage,
  Twitch Fibre +3% fire rate, Quick Hyphae +6% reload, Spore Sight +2% crit, Runner Roots +3% move speed), MOD_MAX 10,
  modCost(lv) = 30 x 1.55^(lv-1) spores per level up (about 4,600 to max one), slots 2 to start, +1 at levels 3, 8, 13.
- Drops (player.sporeDrop, from onEnemyKilled in a level, not the training ground): spores per kill 1, elite 6, boss 60,
  x (1 + 0.15 x (power - 1)). Mod chance 0.4%, elite 6%, boss certain; an unfound mod first, a repeat pays 25 x that
  factor in spores. Everything is banked at once in Meta (saved every 10 s), so it is kept even if you go down.
- Meta: spores, mods {id: level}, worn (modsOn); giveMod, toggleMod, upgradeMod. Worn mods add their stat in
  player.recompute.
- The Mutation Bench (mods_ui.js), opened from the village where the roulette table was (until batch 4 lays the town out
  again): worn slots (locked ones say which level opens them), every mod with level pips, what it gives now and next,
  level up for spores, wear or take off; unfound mods show as blanks.
- HUD in a level: SPORES +n and new mods under the level line; the clear screen says what the level paid.
- Checked (tests/pivot/b3.json): spores per kill at power 3, three boss drops give three mods and fill the two slots,
  levelling Runner Roots to 5 costs 260 and takes move speed from +3% to +15%.

## (113) Pivot batch 4: the town as the hub
- The Lucky Toadstool is gone from the east street (behind FEAT.casino). In its place, the Mycelarium
  (map_village.js buildMycelarium): a great pale-green cap on root pillars over a flagstone floor with a mossy middle;
  the spore vat in the middle (a brass-banded column of green on a stone plinth, spores hanging round it, a green lamp);
  the Mutation Bench across the room facing the door, jars glowing in six mod colours, pipes along the floor from the
  vat; shelves of books and jars round the back (filled on both sides, so the outside looks right); drying racks of
  mushrooms; glowing mushroom beds up the street; spore lanterns under the gills; a new painted board (village_signs
  'spore': "The Mycelarium / MUTATION BENCH") over the door.
- Fernwick the mycologist stands behind the bench (village.js PEOPLE.mods); the bench's use point is VSPOTS.mods (in
  front of it, 680 west of the vat's room centre).
- Stations that a level opens say so: "Opens when you clear level N" (the Forge, the Training Yard, the Lectern). The
  Way Down's prompt names the next level to clear.
- Checked: float scan 0; the clip scan's new hits are decoration inside solid volumes (floor rings under the bench, the
  vat lid inside its column); walking to the bench and pressing E opens it; stills from the street, north, south,
  inside and above (out/mycelarium_1, _2). dg0 55, combat errs [].
- Next, when the mod list arrives: replace mods.js MODS (stat, per level, text); slot and cost curves are in mods.js too.

## (114) Weapon mods, Warframe-style
- mods.js: the 13 mods asked for, each one stat, ten ranks: Fire Rate +6%/rank, Reload Speed +5%, Split Shot +10%
  chance of an extra projectile (Multishot), Bullet Bounce +0.3 (Ricochet), Penetration +0.3 (Pierce), Crit Chance +3%,
  Crit Damage +10%, Weapon Damage +8%, Projectile Size +6%, Projectile Speed +8%, Effect Range +6% (ExplosionRadius),
  Effect Duration +8%, Heal on Kill +1% chance (heals 4% of max health, at most once every 0.4 s, so it can't snowball).
- New stats (data.js STATS): ProjSize (projectile radius, the hitscan pad +30 per 100%, tracer width), ProjSpeed
  (projectile speed), EffectDuration (enemies.statusK: every effect you put on them lasts longer), KillHeal.
  Fractional Pierce and Ricochet are now a chance of one more (player.statRoll), so every rank counts.
- Per gun: a mod is owned once at one rank and can be fitted to every gun; each gun has its own loadout
  (Meta.modsOn(gun), toggleMod(gun, id)); player.recompute adds the mods fitted to the gun in hand. Slots on every gun:
  2, +1 at levels 3, 6, 9, 12, 15, 18 (8 at most).
- Rank-up cost: 50 x 1.7^(rank-1) spores, 70% more each rank; rank 1 to 10 is about 8,400.
- A mod found again is a spare copy (Meta.modSpare); the bench recycles a spare for 40 spores (mods.js RECYCLE).
- The Mutation Bench: guns on the left (owned guns), that gun's slots, every mod with rank pips, now/next, rank up, fit
  or take off, and +40 to recycle a spare.
- Checked (tests/pivot/b5.json): mods fit per gun (Tin Star's don't carry to the Rustler), costs 50..~4,600 per rank,
  rank 10 Weapon Damage +80%, Effect Duration lengthens statusK, recycling pays 40. dg0 55, combat errs [], wt boom
  [902,897] trap [1,300].

(115) The Gunner, the starting class (batch 6).
- Classes: the Gunner is the first class and always open; every other class is locked until its gnome is rescued (Meta.classOpen/openClass). The lobby shows locked classes dimmed; clicking one says to rescue its gnome.
- Spell power (Player.spellPower): 30, +3 a class level past 1, plus the new SpellPower stat. Class spells scale with it.
- Passive: every 2 spell power adds 1 damage to every shot (split across a shotgun's pellets). Shows in the gun sheet. Tin Star 46 -> 61 at spell power 30.
- Spells on 1 to 4 (spells.js CLASS_SPELLS), opening at class level 1/3/5/8; Player.classSpells fills them at level start and after each wave.
  - Unload (20 s): 3 s of +30% fire rate and no ammo use (Spellbook.rate/free).
  - Sentry (60 s): a turret where you aim, 20 s, each shot hits for 0.8x spell power (Turret.dmgOverride); removed on expiry or leaving.
  - Imbue (45 s): spell power shared across the rounds in the magazine; cleared on reload. Needs a loaded gun.
  - Dual Wield (150 s): the ultimate, entry only; batch 7 makes it work.
- Class XP: each wave of a level counts as a round for the class level.
- The Gunner has no Q ability; the ability bar is hidden for classes without one.

(116) Gun levels, element mods, Magazine Size.
- Gun levels (mods.js GUN_MAX 30, gunNeed, GUN_XP, gunLevelOf, gunXpFor): kills with a gun in hand level it up. Level L to L+1 costs 40 x 1.15^(L-1): level 2 at 40 kills, 8 at 443, 20 at 3,527, 30 at about 15,000. Elites give 5, bosses 50, and +10% a power level past 1. No XP on the training ground. Replaces the old 5 kill levels and their traits (reload, mag, damage, crit); the gold finish now comes at 30. Saved kill counts carry over as XP.
- Mod slots are per gun, by its level: 2, then +1 at 4, 8, 12, 16, 20, 25 (SLOT_AT). Meta.modsOn/toggleMod read the gun's level.
- Specials: sigOf returns nothing until the gun is level 30 (Meta.gunMaxed). Test mode (unlockAll) and the training ground (__sigAll, set with its Specials switch) have every special on.
- Level-ups: a toast at each level (green when a slot opens), a banner at 30. The HUD shows LV n and a bar under the gun name. The bench shows the level, the bar, the locked slots and the special (dim until 30). The arsenal record cards use the new levels.
- Element mods: Fire, Frost, Blood, Shock: 10% base chance on hit at rank 1, +3% a rank (37% at 10), times elemScale(W) = 2.5 / shots a second (beams and flames count a quarter), clamped x0.1 to x3, capped at 100%. Pellets are already split by procCoef. At rank 10: Railroad Spike 100%, Saloon Six 42%, Tin Star 18.5%, Copperhead 6.6%, Thresher 4.2%. They work through the old element parts (eff + Player.modEl), so reactions work as before: duos with Compressor: Fusion (level 9), trios with the Crucible (level 14). The gun shows its elements when it fires.
- Elemental Damage mod: +10% a rank to element hits, so to their reactions too.
- Magazine Size mod: +8% a rank.

(117) Character mods.
- Five mods on you, not a gun (mods.js, body: true): Vitality +10 max health a rank, Shield +10 shield a rank (ShieldRegen: refills after 4 s unhurt, in about 3 s; not held to the 60%-of-health cap), Armor +10 a rank (100 halves damage), Movement Speed +3% a rank, Evasion +3% a rank (new stat: the hit misses entirely, at most 50%; 'DODGED').
- Same spores and ranks as gun mods (one rank per mod, shared). Each class has its own loadout (Meta.bodyModsOn/toggleBodyMod, S.modsBody); slots by class level: 2, then +1 at 5, 10, 15, 20, 30, 40 (BODY_SLOT_AT). Gun loadouts take only gun mods and the reverse.
- The Mutation Bench has a You entry above the guns: the class, its level bar, its slots and the character mods.
- Drops: character mods drop like any other mod (now 24 in all).
- Checked: Vitality 150 -> 250, Armor 100, Shield fills to 100, Evasion 30% dodged 32% of 500 hits, Movement Speed +30%.

(118) UI overhaul, batch 1: the menu kit and the Mutation Bench.
- ui_kit.js: the shared look for station windows, so they read as furniture in Thimblewick: a walnut cabinet (.uk-cab) with brass corner plates (ukCorners), a carved name board (.uk-sign), felt (.uk-felt), parchment tags (.uk-parch), brass plaques and buttons (.uk-plaque, .uk-btn), a brass close knob (.uk-x), a padlock (ukLock), a spore (ukSpore), a progress ring (ukRing) and a gnome portrait in a class colour (ukGnome). Each station sets its own accent (--acc).
- mod_art.js: a hand-drawn SVG illustration for each of the 24 mods (modArt), in a jar glow tinted by family (MOD_HUE, MOD_FAMILY).
- The Mutation Bench is now a specimen cabinet: a rack on the left (you, as a gnome in your class colour, then each gun with its rendered picture, level and bar), the picked one on the felt (big picture, level ring, its special on a brass plaque once open, locked and dim before), a wooden rail of 8 sockets (fitted mods show their art and rank, locked ones the level that opens them), and the specimen drawer grouped by family (Handling, Damage, Projectile, Effect, Element; Body for you). Each mod is a pinned parchment tag with its art, its rank as spores, what it does now and next, rank up (spore cost) and fit. Unfound mods show a dark silhouette of their specimen.
- Gun pictures come from main.js modelThumb (passed to makeModBench as thumb).

(119) The menu kit goes earthy (the user: "wood and vines and such" instead of wood and brass).
- ui_kit.js: the frame is old bark with a living vine along all four edges (VINE_H / VINE_V tiles: vine, leaves, berries) and a corner cluster at each corner (a vine knot, three leaves, a curl, a red toadstool). The name board is a rough slab with ivy over two corners (ukIvy). Inside is a bed of moss (.uk-felt), buttons are moss-green (.uk-btn), plaques are heartwood (.uk-plaque), the close knob is a cut log end (.uk-x), shapes are slightly uneven (organic radii). No brass anywhere.
- Mutation Bench: tags hang from a twine knot with a leaf, the socket rail is a log, sockets are root-brown hollows, family rules are leaf-green.

(120) Mod icons are rendered 3D pieces now (the user: the drawn icons were a little poor).
- tools/blender/mod_icons.py builds one small scene per mod in bpy and renders it in Cycles (48 samples, denoised, about 3 s each): chunky bevelled metal for gun parts (revolver cylinder, magazine with rounds, cartridges), puffy extruded glossy shapes for symbols (heart, flame, drop, bolt, star, shield, cuirass, feathers), glass (hourglass, shield face, ice), and glow kept under its hue (strength x0.3). Lights: a warm key, a cool fill, and two rim lights in the mod's family colour. Orthographic, framed to the piece. Run: python3 tools/blender/mod_icons.py /tmp/mi/out [ids], then crop, square to 256 and save as public/ui/mods/<id>.webp (24 files, about 290 KB).
- mod_art.js modArt(id) returns the image with its family glow behind it (CSS radial gradient); unfound mods still show it as a black silhouette.

(121) UI overhaul, batch 2: the portal.
- A picture of every level: each destination photographed in the game from a raised three-quarter view (some from the far side, roofed ones from lower with the roof hidden, Old Oak Woods, the Catacombs and the Withered Abbey from where you arrive), saved as public/ui/levels/<dest key>.webp (640x360, about 320 KB for 19). Capture: one browser session per level (in one session the camera stops taking after the first level): /tmp/lvone.py and /tmp/lvalt.py in this session, steps in tests/pivot/lvshots.json.
- lobby_theme.js: the portal window in the earthy kit (bark frame, vines, toadstool corners, carved name board "The Way Down", moss sections, leaf-green buttons, a log footer). It has to beat index.html's `#lobby, #coop { background: ... !important }`.
- Level step: the picked level large at the top (its picture as a postcard, region, power, boss, cleared or not, what clearing it opens in town), then a postcard per level grouped by region: number, BOSS tag, a tick when cleared, dimmed with a padlock when locked, "Next to clear" in green.
- Loadout step: the class picks show each class as its gnome (grey when locked, "Rescue to unlock"), the gun picks show each gun's picture; The level section shows where you are going; the back button reads "Change level".

(122) Text pass (the user: text that explains the design back, like "five waves, none tougher than the first", reads as AI-written; check everywhere).
- Rule for all player-facing text: say what the player needs or a line of the world, never a summary of how the system was designed. No semicolon contrasts ("the road gets harder; the haul gets richer"), no "every X has a Y, and every Y a Z", no "the closer, the more", no "only grows", no "yours for good".
- Portal: each level gets one line about the place (levels.js LEVEL_LINE), with Power, 5 waves, Boss and Cleared as plain tags, and "Clear it to open X in town." The sign has no subtitle. The loadout gun note is plain.
- In a level: "Survive 5 waves. The portal home opens after the last one.", "Wave 2 of 5" ... "Final wave", "Level 8 unlocked. The portal home is open." Tips: "The ammo box refills every 90 seconds. Spores and mods you pick up are yours to keep.", "Level clear. Step into the lit arch to go home.", "Shift to dash, C to slide."
- Toasts: "New mod: X. Fit it at the Mutation Bench.", "Duplicate X. Recycle it for spores at the Mutation Bench.", "X reached level 12. New mod socket.", "X reached level 30. Special unlocked."
- Spells: Sentry, Imbue and Dual Wield say what they do in plain terms. Gunner: "Two guns, four spells and a steady hand."
- Mutation Bench: no subtitle; short help and notes.
- Village greetings rewritten as plain character lines (the Forge, Trainer, Lectern, shop, gate, Records); Fernwick has greetings now.
- Left for the user's own rewrite of gun specials (signatures.js), which have the same tells in places: Back-Alley (62), Gold Rush (128) and Widowmaker (196), in their "play" tips.

(123) A level is one seamless fight (the user: remove waves).
- descent.js: in a level the whole horde is one stretch (stageN = toSpawn), let out steadily over five times the old stretch length (allowed), starting at 4% at once. The cap on how many are out rises smoothly from 1x to 1.8x as the horde is let out (capK by spawned / toSpawn). No wave toasts.
- Each fifth of the horde let out still counts toward the class level and refreshes the per-round drop caps, quietly (stageTick). Checked: level 3 cleared in 193 s of simulated fighting, 765 let out at about 4 a second, cap 1.0 -> 1.8, 5 class rounds.
- Text: "Clear them all to open the portal home."; the portal tags drop "5 waves"; class level shows a percentage to the next level instead of waves.

(124) Bosses: no shockwaves, and two moves of their own each (the user: remove the shockwave at a health percentage; make each boss feel unique).
- Act changes (at 67% and 34%) no longer send out a ring: a roar, a flash, a short pause. The last act's room-wide pressure (rings, hail, pools, the same for every boss) is gone.
- Removed from every Descent boss kit: Ring, Nova and Slam (NO_MOVES). Slam and Leap no longer leave a ring when they land. The Rootworm surfacing is a blast where it comes up, the Furnace's vent keeps its fire and loses its ring, the Unblinking's vortex drops marks under you, the Nameless's eclipse loses its ring. The old final bosses' act change has no ring either.
- boss_sig.js: forty new moves, two per boss, none shared: the first is in its kit from the start, the second arrives (and is shown off) at its first change, and in the last act both are weighted up. They are made of marks on the ground, lingering patches, thrown or lobbed shots, pulls and pushes, and things it hatches:
  Brood Mother: Silk Line, Egg Lob. Old Barkhide: Rebound (a charge that glances off walls), Splinters. Drift Queen: Swarm Spray, Honey. King Puffcap: Bounce, Puff Circle (a ring of puffs with one gap, then the middle). Lamplighter: Lamp Throw, Snuff (lights out, marks behind you). Carapace: Shell Burst, Pincer. Rootworm: Root Chase, Bramble. Thunderhead: Chain Strike, Gale. Ash and Ember: Circle (runs round you, then through), Breath. Furnace: Rivers, Mortar. Hydra: Three Heads, Acid Arc. Mirror Queen: Shards, Glass Rain (a chequer). Unblinking: Gaze Beam (a sweeping line), Stare. Reaper: Triple Dash, Harvest. Grandfather Toad: Tongue Fan, Bubbles. Rotwing: Breath Sweep, Gust. Stump Titan: Log Roll (lanes with one clear), Seed Pods (shoot them before they burst). Leviathan: Tidal Wall (a wall with a gap), Whirlpool. Devourer: Inhale then a bite, Regurgitate. Nameless: Rifts (they shoot at you for 7 s), Unmaking (get to the light).
- Test: tests/pivot/bosssig.json fights all 20 through both changes: every boss reaches its moves, no errors, no rings (the Titan and Leviathan stay in act 2 in the test because their ward wisps are left alive).

(125) UI overhaul, batch 3: every other window in the earthy kit.
- village_theme.js: the shared station window (Bramble & Bolt, the Forge, the Lectern, the Training Yard, the Hall of Records) is a bark cabinet with vines and toadstool corners, a carved name board with ivy (village_ui head(), and the Records header in main.js), a moss body, bark tiles that go leaf-green when picked, leaf-green buttons, a log-end close knob. Each station has its own accent (--acc by k-<kind>).
- The Trainer crashed for the Gunner (no lessons table). The Gunner has lessons now (trainer.js): Steady Aim (+5% crit), Focus (+6 spell power), Quick Hands, Deep Well (+10 spell power), Grit (+25 health, +10 armor), Spellslinger (+15 spell power). The Trainer only shows classes you have; its text speaks of levels, not Descent rooms; no ability line for a class without one.
- lobby_theme.js menusTheme: the pause menu (bark box, moss inside, wood buttons, Resume in green; old rules needed !important), the wardrobe (carved board, moss panels, bark tiles, leaf tabs), and the title's buttons (wood, Play in green).
- level_done.js: the level-clear screen is a kit window now, not drawn on the canvas: the level's picture, what it opened in town (or the level it unlocked), spores earned, the mods found as their pictures (Player.modsRun), duplicates to recycle, and Back to the village (Enter, or click). The old canvas card (ascension, machines) is skipped for levels. The HUD reads "LEVEL CLEAR - THE PORTAL HOME IS OPEN".
- The Training Ground's menu has the kit too.
- Text: the wardrobe's "nothing gained, nothing given up" is "Average build. No bonuses and no drawbacks."; the village welcome tip no longer mentions the casino.

(126) The Lectern: hybrids and evolving (replaces Mother Inkcap's pages; the pages are no longer read in the level game).
- Two new resources (Meta bindings/shards, with icons rendered in tools/blender/mod_icons.py as public/ui/items/binding.webp and shard.webp): Myconid Binding, 8% from an elite or boss on level 15 or later (mods.js bindChance); Psiloshard, 0.01% from anything, 0.5% from an elite or boss (shardChance). Toasts on a drop (a banner for a shard); the level-clear screen lists them.
- Evolve: a gun's special no longer opens by itself at level 30. At 30 it can be evolved at the Lectern for 1 Psiloshard (Meta.evolveGun), which turns the special on (sigOf reads Meta.gunMaxed = evolved; test mode still has all of them). The level-30 toast says to evolve it at the Lectern; the bench says Ready to evolve / Evolve it at the Lectern once it reaches level 30.
- Hybrid: pick two gun mods at rank 10 at the Lectern and bind them into the gun's own hybrid socket, for good (one per gun). Both mods are used up (a spare copy, if there is one, takes the place at rank 1). The hybrid starts at level 1 and gives both mods as at rank L; levels 1 to 10 cost 1,1,2,2,3,3,4,5,6 Myconid Bindings (27 in all). It counts on the gun in hand (Player.recompute) and shows on the bench under the special.
- The Lectern window: guns on the left with their pictures, the picked gun, its Evolve box and its Hybrid box (pick two top mods, preview, bind; or level up).

(127) Unlocks come to you; one gun per mod; the old roguelike is gone from what drops and what unlocks.
- Hall of Records is view only. Anything unlocked is given at once with the popup (now "Unlocked", in the kit): on coming home, on opening a window in town and on closing one (main.js autoUnlock, repeated while renown from one reaches the next rank). A gun a rank or challenge unlocks is owned at once ("Yours now. Pick it in your loadout at the portal.").
- A mod sits on one gun at a time (Meta.modHome / modBlocked / unfitEverywhere). If it is on a gun in your loadout you must take it off there first (the bench shows "In use"); on any other gun, fitting it moves it ("Move here", "On X"). Old saves are deduped once (each mod kept on its first gun).
- Gone from the level game: part drops (descent.dropBuff), tonics, and part / buff / heirloom / machine / blade rewards from every unlock list, popup and Records card (OLD_GONE in meta.js rewardText; !LEVELS in main.js rewardChips/rewardCards). The Medals tab (Survival maps) is gone; the Arsenal shows Evolved instead of ascension marks.
- Challenges that counted the old game now count the new one, in the same slots (so saves keep what they earned), with renown rewards: clear level 3/6/10/15/every level, clear 30 levels, evolve a gun / 3 guns, bind a hybrid, a gun to level 30, fit mods 50 times, find 15 mods / every mod, 5 mods to rank 10, 5 Myconid Bindings, a Psiloshard, earn 5,000 / 25,000 spores. New stats counted: sporesEarned, lvCleared, lvClears, modsFound, modsMaxed, fits, bindsFound, shardsFound. Groups: Combat, The Levels, Mods and Guns.
- Tips updated (the Records tip, the town tip about rescues).

(128) Melee removed. FEAT.melee = false in data.js. Q, X and the touch MELEE button do nothing; Player.setWield refuses to draw a blade; the HUD no longer shows the blade name, Q key or combo pips (the grenade label stays); controls lists and the Records stats drop melee. Challenges melee1/melee2 are now Chain Reaction (200 element reactions) and Recycler (recycle 10 duplicate mods, new stat 'recycled'). melee.js stays in the bundle because old code paths still import MELEE; nothing reaches it while the flag is off.

(129) The Training Yard is a talent tree (talents.js). The Gunner has three branches, Marksman (gun), Arcanist (spells) and Survivor, each five tiers: 1 node, 2, 2, 1, then a capstone. Nodes take 1-3 ranks; a rank costs the node's points (5/8/12/16/30 by tier). A tier opens with 3/6/9/12 ranks put into the branch's tiers below it. Unlearning a rank is free unless a rank above needs it; "Unlearn all" refunds everything. Meta: talents, talentState, learnTalent, canUnlearn, unlearnTalent, resetTalents; cp() and trainedMods() use the tree for classes in TREES, so old Gunner lessons are refunded. New stats: SpellHaste (divides spell cooldowns), SentryTime, SentryDamage, ImbueBonus, UnloadTime. Player.recompute refreshes trainMods, and the window calls H.changed so changes apply at once. The window: a class card (class level bar, points to spend and earned, spells with the class level each opens at, a total of what the talents give), the three branches with vines and lock badges, and a detail panel for the picked node (now / next rank, learn and unlearn). A full tree costs about 520 points. Classes without a tree keep the old lesson list (renderLessons).

(130) The Forge is the Jeweler (jewels.js). The station keeps its internal id ('gunshop', gnome 'forge', opens after level 2); Pennywhistle runs it, and the sign, prompt, lines and UNLOCK_NAMES say The Jeweler. Each of the 19 levels drops its own material (MATS: gems, crystals, nuggets, pearls, ingots): 0.15% a kill, 3% from elites, 50% from the boss (matChance), with a banner and toast, and the level-clear window lists what was found. PIECES: 9 rings (5 of one level's material and 2 of its neighbour's) and 5 amulets (2 each from a region's four levels), plus gold (100-1250). Effects are placeholder stat bonuses (one stat each) until the real ones are decided. Wear 2 rings and 1 amulet; the same ring twice needs two made. Meta: matCount, addMat, jewelOwned, canCraft, craftJewel, worn, wearJewel, removeJewel, jewelMods (added in Player.recompute). Window: worn slots and the material pouch (hover for where each drops) on the left, Rings / Amulets tabs of recipe cards on the right. Icons: tools/blender/jewel_icons.py (reads jewels.js, reuses mod_icons.py, which now only renders when run directly) into public/ui/items. The 28 guns the Forge used to sell are now Hall of Records unlocks, 1-2 per level cleared, weakest first ('Level N Armory', lvgun1..19); the list is written out because DATA is not ready when meta.js runs.

(131) Class levels no longer give max health (Meta.clsHp returns 0); a level is +3 spell power, as spellPower() already counted, and the level-up toast and Records say so. No melee weapons: mystery boxes stop offering blades (interact.js, FEAT.melee). Q now casts the class's melee spell (class_melee.js CLASS_MELEE, Player.castMelee): a cone (or ring) in front, damage = spell power x pct through dealDamage, knockback through applyKnock, and per-class extras (stun, slow, burn). Gunner: Concussive Blast, 6 s cooldown (SpellHaste shortens it), 380 range, 110 degree cone, 30% of spell power, strong knockback. The other classes have their own written (Pistol Whip, Haymaker, Arc Wrench, Stock Bash, Powder Burst). The HUD shows the spell's name, Q and its cooldown where the blade used to be. Each class finds only its own grenade (CLASS_GRENADE; Player.classGrenade on pickup, and tickGrenades converts any other kind on the belt): the Gunner's is the Firebomb.

(133) Spores are the only currency. Meta.gold() returns spores and Meta.spend() spends spores, so every price (clothes, the Jeweler) is now in spores; Meta.addGold() pays nothing (the old body is kept as addGoldOld). A save's old gold is turned into spores 1:1 on load. The village purse (HUD and station windows) shows a spore instead of a coin; the shop prompt says Spores.

(134) Clothes drop; nothing is sold. cos_drops.js: every piece in the shop's slots outside the starter kit (stat-earned ones included: the stat loop in meta.js no longer grants clothes) has a source. The plainer 45% (by the old price order) drop on any level; the rest belong to one level each, finer pieces on later levels (LEVEL_KEYS from jewels.js MATS order). Chance per kill: 0.08%, elites 1%, bosses 12% (cosChance); the piece is picked from what is still missing in that level's pool (any-level pieces plus its own). Meta.giveCos; a banner and toast, and the level-clear window lists new looks. Bramble & Bolt is now a book: every piece shows "Any level" or "Level N only" under it, the panel says where it drops, owned pieces can be worn; filters All / Yours / Not found yet. Old saves keep what they bought or earned.

(135) Clipping and an audit of old mechanics.
- Clothes vs beard: rendered every outfit front and side (and every neck and shoulder piece, and the two cloaks with every beard style) through the shop stage (window.__vstage.fixed holds a view for tests; tests /tmp/mkcos.py, /tmp/sheet.py pattern). Two clipped: the Drifter's wool mantle came through the beard (it is now short at the front and sits under the beard; the throat toggles are gone; cache key wmant2), and the ghillie cloak's strips poked through it (no strips or hem tufts at the front; the beard tips out over the cloak like it does over a poncho). Neck pieces mostly sit under a long beard and do not poke through.
- Gun specials: Paydirt (Gold Rush) used money; it now shakes loose a spore one hit in 25 and hits harder with spores found this level (+100% at 500). House Edge no longer costs money: chips are free, the raise is the same, and a kill pays a spore per 11 chips of the burst. Mugger's close kills pay a spore (its kill hook referenced an undefined C and would throw in a level). One-Armed Bandit's sevens shake loose spores. Saloon Six and Iron Mule and Rip Saw / Bank Shot texts talk about mods (magazine size, element mods, Bullet Bounce), not parts; Lawman's text says spells, not the blade; Jinx says crit chance, not luck; Boomerang loses the per-evolution line (evoTier is 0 in levels).
- HUD: the controls list drops F when the class has no ability and adds Q; the Tab panel shows each gun's level and fitted mods instead of stars and "No parts yet", and spell power, dodge and shield instead of money gain and luck. The out-of-ammo tip no longer mentions wall outlines or the blade; the town tip names the Jeweler.
- Records: the Classes tab lists only playable classes, with spell power from levels and talent ranks learned; the Arsenal note says the special is woken at the Lectern. The Survival group (unreachable maps) is now Town and Gear: First Ring, Jeweler's Friend, Rockhound, New Look, Dressed Up, Well Taught. Exterminator pays renown instead of a part.
- Long arms: "+15% melee spell reach", and it scales the Q spell's range.

(136) Reset Progress is in the pause menu when you are in town (#pause.town; index.html hides it only mid-level now). Before, it showed only in the title screen's Settings. Its note lists what it erases in the level game. window.__setPaused is exposed for tests.

(137) The game is called Gnomes with Guns (page titles, the title logo, the Training Ground splash; code names stay Polyshot/dmh). Title screen: Thimblewick plays behind it. On the title the village is entered (titleScene) and titleCam flies four 14-second dolly shots at roof height (over the bridge, through the arch, past the shops, down to the Training Yard; TITLE_SHOTS in village coordinates), the people idle and fireflies drift, and the overlay dips to dark between shots (--tfade). The logo is "Gnomes / with / Guns" in Fraunces 900 with a gilded and a red lacquer fill. The CHARACTER button is gone; the first PLAY on a new save opens "Make your gnome" (the wardrobe, Start playing goes on into town; Meta.created/setCreated, true for any save with kills or clears). Body sliders are looks only: bodyStats returns a neutral build and the wardrobe no longer lists what a body does (old versions kept as bodyStatsOld/bodyStatLinesOld). Play with friends is in the pause and settings menu (#pparty): your name, Invite friends (opens a lobby, shows its code and who is in it), Join with a code, Leave; joiners follow the host down the Way Down as before. The welcome tip reads "Walk up to a shop or a gnome and press E to talk or use it." Test hooks: window.__titleScene, window.__titleT.

(138) Fixes.
- Ammo and grenade drops: with seamless levels, the drop chance was still divided by the whole level's horde (toSpawn), so a level of ~765 enemies gave about 7 ammo boxes and 2 grenades. Chances are now paced per stretch (toSpawn / 5 in a level, the caps already reset each stretch): the same level gives about 19 ammo and 9 grenades (test pivot/drops.json).
- The UNLOCKED card after a run: the mouse stayed captured, so Continue could not be clicked. Showing the card frees the mouse (panelIn) and Continue takes it back; Enter, Space, E or Esc also close it.
- The Drifter's wool mantle is gone (it came through every beard and the sleeves); its hood stays, fallen back behind the neck. Checked with twin, braid, long and round beards from the front, side and back.

(139) Casts are animated in first person (viewmodel.js castBuild / cast / tickCast). The off arm (sleeve, cuff and an open glove) comes up and the gun hand eases aside (cDip, as mDip did for melee):
- Concussive Blast (Q): the palm thrusts forward from low left and a ring of force leaves it (colour from the class's melee spell).
- Unload: the gun twirls twice round the trigger finger (cSpin added to gunSpin); no arm.
- Sentry: the arm swings a little crate up and throws it underhand; the crate sails off and shrinks away.
- Imbue: a glowing palm runs along the top of the gun from the grip to the muzzle while the gun turns its flank to it (keyframes are hand positions; the shoulder is worked back from them).
- Any other active spell (other classes): a short push with the spell's colour.
Spellbook.go calls vm.cast for every active spell; Player.castMelee calls it for Q. Also: HUD text wrapping measures in the font it is drawn in (the village swaps fonts), so tips no longer run out of their box.

(140) Town signs redone (sign_art.js, paintFancy; a wood sign with o.style uses it). Each station has its own board, painted at twice the old resolution: the Hall of Records a parchment scroll with rolled gilt ends and laurels; the Jeweler green velvet in a gilt frame with scrolled corners and a cut gem on top; Bramble & Bolt a cream board under a striped scalloped awning with a cotton reel, a stitched underline and buttons; the Training Yard two bolted planks with stencilled capitals and a target at each end; the Lectern a night-blue arch with a candle, stars and a moon; the Dressing Porch a mirror oval with a hanger; Thimblewick's own sign a carved arch with its name set on a curve, toadstools and ivy. Lettering: stepped cast shadows, thick outlines, gradient fills, an inline highlight on the gilt names, tracked small capitals underneath. The shop and Lectern lines now say what they do (every piece and where it turns up; hybrid mods and evolved guns). window.__paintFancy draws one flat for tests.

(141) Level 1 is half as long (descent.js halves toSpawn for level 1). The HUD no longer counts what is left in a level: the line shows the level's name, the line under it the difficulty. The Bullwhip is out of the game (meta.js GUNS_OUT: not in shopGuns, never owned, gone from the Ranch Hand rank and the Arsenal). Every common gun is yours from the start (ownsGun: commonGun), so the level armories hold the other 24, 1-2 per level. The post-level renown line drops gold. The pause and settings menu is three pages (Settings, Friends, Music) of cards: Controls, Audio, Feel, Screen and tips, Progress (reset, town only); "Back to the village" hides when you are already in town; shorter help lines.

(142) Level select shows what a level gives, in three cards under the picked level: "Clear it to unlock" (the station it opens, the guns of its armory with their pictures, the next level; ticks once yours), "Found only here" (its Jeweler material with how many you hold, and the clothes that drop only here as thumbnails, greyed until found), and "Every run here" (spores, mods, clothes from any level, Myconid Bindings from power 15, Psiloshards, and the boss if it has one). cos_drops.cosOfLevel lists a level's own clothes. The level pictures are re-shot at 1920x1080 from the same angles (three from the player's eye) and saved at 1600x900 (they were 640x360 and heavily compressed); /tmp/lvhi.py pattern kept in tests.

(143) Signs v2 (sign_art.js): from sign-painting practice. One message per board (the name, no subtitle), one picture in a roundel at the left, Fraunces Black only, block shade and dark outline, cream or gilt face, a keyline that follows the board's own outline (chamfer, scallop, pill, pennant, arch, oval), and the board cut from a plank with thickness (village_signs.js extrudes paintFancy's outline). Title logo is an SVG wordmark: GNOMES / with / GUNS, flat cream with an extruded shade and a red gnome hat on the G. The unlock popup counts the cards it shows. Level select: the reward cards sit beside the picture on screens 1700px and wider, under it otherwise (grid areas in lobby_theme.js). Lever guns work the lever straight down and back (no cant or drift right). Levels: no workbench; the exit portal says only THIMBLEWICK and its prompt is "[E] Go home to Thimblewick"; going home has no chime, shake or freeze, and the clear sound is quieter. Grenade pickups are a drawn pineapple grenade in the colour of the grenade you get (the class grenade), with no label and no toast. Loot (loot.js): mods, jeweler materials, clothes, Bindings and Psiloshards fall where the enemy died, a picture facing you in a column of its colour; walk over it to take it, and a card with its picture and name shows at the right. Loot still on the ground is taken when you leave the level (levelComplete, or restartRun on death or quitting). The mod list on the level-done screen no longer counts a mod twice. No "Gilded Ghoul escaped" banner. Ammo reserves are half again as big (player.reserveSize x1.5) and spores per kill are halved (mods.js sporesFor).

(144) Mutation Bench: when a gun carries two or more elements (fitted, or in its hybrid), a card under the sockets names each combination they set off, with both element pictures and its effect (cores.js FUSIONS; with three, the trio too, from TRIOS). Before Compressor: Fusion (level 9) or Crucible (level 14) the card is greyed and says which level it works from. Fixed: the Gunner's Sentry cast threw its little crate, and if the cast ended before the crate's flight did, the crate froze in view as an orange box (viewmodel.js tickCast now flies it on after the cast).

(145) Mod rank-ups cost twice as much (mods.js modCost: 100 x 1.7^(rank-1), so 100 for rank 2 up to 6,976 for rank 10; about 17,700 spores to take one mod from 1 to 10).

(146) Hall of Records restyled to match the Trainer, Jeweler and Lectern. The left column is a felt panel: your rank as a medal in a ring of renown, the next rank on a plaque with its rewards as pictures (gun models), anything waiting, and four numbers from your record (highest level, kills, bosses, spores earned). Ranks is a ladder: each rank's medal on a rail (gold once reached, blue ring on the next with its progress bar), its name, its renown and its rewards as pictures. Challenges each carry a progress ring at the left. Arsenal cards show the gun's picture with its level, greyed and locked when not yet yours.

(147) Enemy builds and a mixed crowd. In the levels an enemy's health comes from its build (data.js BUILD, x the level's hordeHealth): small and quick ones (Sporeling, Creeper, Drifter) 0.4-0.45, about one body shot from a starting gun at level 1; ordinary ones (Rotcap 1.5, Inkcap 1.4, Blight Rat 1.3, Shrieker and Sporecaller 1.8), two headshots or about four to the body; heavy ones (Puffball 3.5, Rootworm 3, Shelfshield 5, Bracketback 7), a magazine or more. Every level's crowd (descent.js rollRoster, LEVELS) has one or two small kinds, one or two ordinary kinds and, from level 2, one heavy kind (drawn from a little deeper than the level's power); a spawn is about half small, two fifths ordinary and 8% heavy, rising to 22% deep down. Elites come from level 2 (4%, +0.6% a level, up to 14%; were level 4, 2% to 10%). Champions: from level 2, each of the four later stretches of a level brings one: the heaviest kind in the crowd as an elite a third bigger with two affixes and 1.5x an elite's health; one in two drops a mod, one in five the level's material.

(148) Levels no longer put up the Compressor after the clear (descent.js open: !LEVELS).

(149) Fewer unlocks, spread out. Guns have five mod sockets at most (two, then gun levels 8, 16 and 24; mods.js SLOT_AT). The level armory gives one gun every other level (2 Saloon Six, 4 Lawman AR, 6 Homesteader, 8 Hornet's Nest, 10 Long Rider, 12 Widowmaker, 14 Boomtown, 16 Thresher, 17 Railroad Spike, 18 Buzzsaw, 19 Black Cat) and ranks one every other rank from 3 (Iron Mule, Frostbite Beam, Dynamite Dan, Barn Door, Sidewinders, Rustler, Stampede, Tesla Coil, Sawbones, Will-o'-Wisp, Hellfire Hose, Dragon's Breath, One-Armed Bandit, Fireworks Finale, Thunderhead). Every oddity is the prize for one hard challenge (meta.js ODD): Elite Hunter, Sharpshooter, Airborne, Exterminator, Chain Reaction, Fully Grown, Top Rank, Regular, Spore Baron, One-Man Army, Wide Awake, The Whole Valley, Every Mod, and new ones: Champion Slayer / Giant Killer / Champion of Champions (10 / 50 / 150 champions, stat champs) and Bad Dream / Night Terrors / Waking Nightmare / Endless Night (1 / 5 / 10 Nightmare clears, and level 19 on Nightmare; stats nmClears, nmBest). Kingslayer (40 bosses) gives the Fan of Knives. The Nightmare statue (descent.js statue): on a level you have cleared before, a stone copy of your own gnome on a plinth stands near the way in; wake it (E) and the level is its Nightmare: twice as many out at once (capK x2, never past 320) and let out twice as fast (pacing span and spawn timer halved). The stone turns blood red and its ring red.

(150) Four new character mods (mods.js; icons rendered in tools/blender/mod_icons.py): Deep Pockets (+5% ammo reserves a rank, ReserveAmmo), Scavenger (+20% ammo drops a rank: three times as often at rank 10, AmmoDrops), Bandolier (the same for grenade drops, GrenadeDrops), Quick Hands (-2.5% spell cooldowns a rank, -25% at rank 10, SpellCooldown; spellrun.js maxCd). Drop caps per stretch rise with them too (game.js). Every Mod now needs 28. The Shield mod is reworked, and with it every source of the ShieldRegen stat (the Vale Amulet, Second Skin): kills build the shield up to that amount (12% of it a kill, 30% an elite, all of it a boss); a second and a half without a kill and it fades, a third of the top a second (player.js kShield). This goes past the old 25%-of-health limit on shield from fighting, on purpose: the pool is capped at the mod's amount and empties as soon as the killing stops.

(151) Keys: F uses and talks (was E), E throws a grenade (was V), V is the class's quick melee (new), Q stays the melee spell, Z is the class ability (was F). Every on-screen "[E]" prompt now says [F]; panels close on F. Quick melee (class_melee.js CLASS_QUICK, player.quickMelee): the Gunner's knife, a fast slash at the nearest enemy in front for half an ordinary enemy's level health (one hit for a small one, three for an ordinary one), double from behind or on a staggered enemy; drawn with the old melee arm and its slash streak. Co-op: the host now sends its level, its Nightmare and "went home" (descent state 12-14). A teammate plays and is credited for the host's level (the level opens for them, dRooms and Nightmare clears count; clientClear), champions are flagged over the net (bit 4, scaled 1.3) and count for whoever kills them, and when the host goes through the portal everyone goes home with the level-done screen (a teammate was left in the level on "0 of 1 ready"). The Nightmare statue is the host's alone. Co-op size: each teammate still adds 60% more enemies, but the level lets them out over only 12% longer, with room for half again as many at once and a spawn timer 1/(1 + 0.6 a teammate). Newer guns: a gun you have not used stands at half your best gun's level (so its sockets are open), and a gun behind your best learns faster, a quarter again a level behind, up to four times (Meta.gunCatchUp; shown as "3.5x XP" on the bench).

(152) Twelve new Blight creatures, three for each later region, modelled in Blender in the house style (tools/blender/*.py, baked into public/blight.json with SP=2 BS=1.6; blight.json 4.5 -> 7.6 MB). content.json enemies carry region (1 Wildwood, 2 Works, 3 Under the Hill, 4 the Rot); none come before their region, one more is met at each level of it (minRound = that level), and each roster group (small / ordinary / heavy) takes one of the level's own region's kinds first when it has one (descent.js rollRoster). Wildwood: Mossback Stag (Brute; a gaunt stag with a moss hump, bracket shelves, exposed ribs, root antlers with glowing caps; level 5), Bogwater Toadstool (Spitter; a warty bog toad under a toadstool shell, wide mouth and tongue; level 6), Lanternfly (Flyer; a furry moth with a glowing banded lantern abdomen and spotted wings; level 7). The Works: Cogspider (Leaper; a spider under a cog-toothed cap on brass-jointed iron legs; 9), Boiler Puff (Bloater; a copper boiler with a pressure-gauge face, fungus bulging through split seams, pipe legs; 10), Rustcap Golem (Shield; riveted iron barrel, boiler-door grate, back cog, riveted plate shield, helmet with a lit slit and a rusted cap; 11). Under the Hill: Crystal Shroom (Walker; stone mushroom man crowned and clawed with crystal prisms; a hit has a 30% chance, at most every 1.2 s, to throw three crystal shards back: enemies.js takeHit, def.shards; 13), Cave Bat (Flyer; gill-eared bat with glowing caps on its wing fingers; 14), Glowworm Lurker (Burrower; a pale ridged cave grub, glowing spot rows, lamprey maw and a lure; 15). The Rot: Hollow Husk (Walker; a papery husk split down the back with two small ones curled inside: always splits in two on death, def.split; 17), Weeping Widow (Priest; a tall mourner in a gill robe under a weeping cap of strands with glowing drops; 18), Rootbound Knight (Brute; dead knight held up by roots, split breastplate lit inside, root-crowned great helm, root club; 19). Hitbox scan (hb/run2.py, now ONLY=names): all twelve 0% missed, 0% phantom, heads credited 100%. Judged from stills.

(153) Behaviours of their own for the twelve new creatures (traits.js TRAITS, keyed by name), and a model pass. Mossback Stag charges (from 280 out, knocks back hard); Bogwater Toadstool lobs a green glob and hooks you in with its tongue; Lanternfly flashes (blinds briefly) and bursts into burning oil on death; Cogspider pounces from the flank and slows on hit; Boiler Puff vents steam around it and leaves a steam cloud when it dies; Rustcap Golem braces behind its shield and stamps a quake; Crystal Shroom throws crystal shards when shot (30%, at most every 1.2 s) and pops on death; Cave Bat comes in packs, zigzags, screeches and drains on hit; Glowworm Lurker erupts under you and hooks you in; Hollow Husk slows on hit and splits in two on death; Weeping Widow wards nearby Blight and leaves burning tears; Rootbound Knight charges, braces and makes you bleed. New hook traitAura, run during the wind-up too (auras never fired while an enemy was attacking); charge gets a `min` distance, and every charger's first charge timer is now 0.8-2.3 s so it charges before it is already on you. Models: stag tail reseated; toad legs and tongue lifted off the floor, its cap spots fixed (cap_spots wants 0..1 of the rim, not cm; the golem had the same bug); Lanternfly hindwings lie under the forewings instead of reading as spikes; Boiler Puff legs hang from hip balls, the spore puffs sit in torn seams, a shaped whistle; golem cog seated on its back, rust kept inside the shield rim and off the curves; Crystal Shroom gets shoulder and chest crystals and weathered stone; Glowworm neck and tail closed up, its ridges ray-cast onto the body and kept off the bend; Cave Bat wings are real membranes stretched between the fingers (fan); Hollow Husk neck lengthened; Weeping Widow pelvis inside the robe so the legs hang from something; Rootbound Knight tabard hangs on the chest from a belt, gorget under the helm, the club arm gets an elbow and wrapped roots. Joint check (zf/gaps.py): no gaps or floor sinks left except the Glowworm head at full wind-up, which the stills show is not visibly in the floor. Hitbox scan: 0% missed/phantom, heads 100%. zf/anim2.py is a faster 8-pose sheet (one creature per run).

(154) The Mage, the second class (classes.js, spells.js, spellrun.js, class_melee.js, viewmodel.js). Opens when level 5 is cleared (meta.js CLASS_AT; classOpen checks it; clearLevel returns 'mage' among what opened, with its own toast; the level 5 card lists it as "a new class to play"). Guns like the Gunner; spells on 1-4 open at class levels 1/3/5/8 (CLASS_SPELLS.mage). Damage is a share of spell power.
- Q Warping Blast: 100 degree cone, 400 reach, 60% of spell power, knockback 1500 (CLASS_MELEE.mage, warp: true). Folds of bent air roll out of the palm and twist (Spellbook.warpFx); the hand turns over as it drives forward (viewmodel 'warp'). No ground ring for it.
- 1 Fireball (6 s): leaves the hand 0.16 s into an overhand throw; 2.5x spell power in a 260 burst, burns 0.35x a second for 3 s, scorch mark.
- 2 Arcane Bubble (15 s): 3 s, nothing hurts you (receiveDamage returns early; blows ring off the skin). Enemies touching it take 0.5x every 0.3 s and are pushed out. A violet skin with a fine lattice; flickers before it goes, bursts into motes.
- 3 Lightning Storm (25 s): a cloud gathers where you aim for 5.5 s, rain under it, a strike every 0.24 s on whoever was struck longest ago (0.9x, shocks). The third strike on an enemy stuns it for 2 s. The arm goes up and sparks jump between the fingers.
- 4 Wild Magic (90 s): you rise 150 and hang there for 6 s (Spellbook.lift, applied after gravity in Player); the gun is let down and both hands come up (viewmodel wildOn/wildPush/tickWild, a second arm built by the same arm()); a missile every 0.11 s from alternate hands, homing, a random element: fire burns, ice chills (15% freeze), shock arcs on to one more, blood bleeds. 0.6x each. The gun does not fire meanwhile.
- Passive: every 2 shield is +1 spell power (Player.spellPower).
- Grenade: Frost. V: Staff, a crooked blackthorn staff with three roots wrapped round a violet stone (viewmodel 'staff'), jab, jab, haul.
- Spellbook.anim(m, T, upd) plays a mesh out over time; cleared with the room. No runes or script circles in any of it.

(155) The cast arm and teammates' guns.
- The off arm that comes up for Q and every spell (viewmodel castBuild) is rebuilt the way the gun hands are: an open gloved hand from hands.js parts (two palm pads, four fingers in three joints, relaxed and a little curled, a thumb), the glove's cuff on the wrist, and a lathed sleeve that tapers to the wrist with the skin's stripe band. Before it was a box palm, rods for fingers and two cylinders. arm(side) makes either hand; Wild Magic's right hand is the mirror.
- Co-op: a teammate now holds the gun they are actually using (net.js Ghost.fitGun: the wall-buy display model of their weapon, sized 1.3, turned to point as the rig's stand-in did, refitted whenever they swap). Before, every teammate held the rig's stand-in pistol. window.__Ghost is exposed for the stills.

(156) Ability variants and alterations, starting with the Mage (variants.js; the user: class perks become variants and alterations of each class's abilities). Each of a class's five abilities (Q and spells 1-4) has two variants (another way it works: learn either or both, one fitted at a time, or none) and two alterations (always on once learned, whatever form). A variant costs 30 class points, an alteration 20; unlearning refunds. Meta: varState/varOwned/varPick/learnVar/unlearnVar/pickVar/resetVars/varSpent; cp() and trainedMods() use VARIANTS for a class that has them (no stat talents). Player.vari(key), Player.alt(id). The Training Yard shows a row per ability: "As it came", the two variants, a divider, the two alterations; a picked card shows below with Learn / Fit it / Take it off / Unlearn. Pictures are drawn symbols on a medallion in the ability's colour (no runes).
Mage:
- Q: Implosion (the air folds inward: enemies in front are pulled to a point and dazed 1 s; rings close in, the hand reaches out and is snatched back), Blink Blast (warp up to 350 forward, short of walls, and the blast goes off all round where you land; a trail of twisting rings, the hand cuts across). Rift Echo (a half-strength repeat 0.4 s later), Unmoored (hit enemies are Warped 3 s: spells hurt them 30% more, violet rings drift off them).
- 1: Fire Volley (three small fireballs in a fan, 1.1x and 170 burst each; three flicks of the wrist), Rolling Comet (a fireball as tall as a gnome rolls along the ground for 2.6 s, burning what it passes and leaving fire, then bursts 520 wide; an underhand bowl). Living Flame (the burst leaves fire for 4 s), Cinders (five that bounce once and burst).
- 2: Mirror Skin (a silvered bubble: every blow it stops is thrown back as a beam, 1x spell power, once per 0.3 s per attacker; the palm held up like a glass), Sanctuary (a 260-wide dome set down for 5 s: nothing hurts you inside, enemies inside at half speed; the hand presses down). Breaking Point (the bubble bursts outward when it ends: 1.5x, thrown back), Drinking Skin (each blow stopped gives shield through combatShield).
- 3: Ball Lightning (a crackling ball rolls out and follows your aim for 6 s, striking the two nearest every 0.3 s; a bowling roll), Static Field (the storm sits over you and moves with you, 320 wide, a strike every 0.16 s; a circle of the hand overhead). Forked Strikes (each strike forks to one more at 60%), Thunderclap (a stun sets off a thunderclap that hurts and throws back everything within 240).
- 4: Focused Magic (one element for the whole cast, +40%), Prism Beams (a beam from each hand meets where you aim, changing element every half second). Higher Ground (rise 300, missiles burst), Feeding Frenzy (+0.25 s per kill, up to +3 s).
Animated warp rings each have their own material now (they shared one, so two at once fought over its opacity).

(157) The Gunner's variants and alterations (variants.js VARIANTS.gunner) replace its stat talent tree: VARIANTS takes over cp() and trainedMods(), so every point spent on talents comes back. Dual Wield works now.
- Dual Wield (base, 15 s): the other gun comes up in the left hand (viewmodel dualOn/tickDual: its wall-buy model, a gloved fist from hands.js on its grip, cuff and sleeve, the main gun's hold mirrored) and fires alongside while the trigger is held, at its own rate, from a magazine that never runs dry (Player.tickOffhand swaps the active slot for the shot and back; the shot leaves the left muzzle, vm.offMuzzle, and kicks the left gun, vm.offKick). The main gun's fore-grip hand lets go while it is out. No cast arm for it.
- Q Concussive Blast: Point Blank (260 reach, 70 degrees, double damage, 1 s stun; a short shove and a cone of sparks), Repulsor (all round you, 340, 80%, slows 50% for 2 s; the palm slaps down). Shrapnel (six brass shards that go through 3), Kick Reload (fills the magazine).
- 1 Unload: Bullet Storm (3 s: three rounds a shot at half damage each; the gun twirls three times), Steady Hands (4 s: no spread, +25%, no ammo; the off hand cups the gun). Hot Brass (shots set enemies on fire), Topped Off (full magazine when it ends).
- 2 Sentry: Twin Sentries (two at 60%, 15 s), Mortar Sentry (a squat brass mortar on three legs, a shell at the thickest crowd every 1.2 s, 1.5x in 200, 20 s). Tesla Coil (zaps the nearest every second, 0.4x), Scrap Charge (blows up when it runs out, 1.5x in 300).
- 3 Imbue: Blasting Rounds (the bonus bursts where each round hits, 130 wide, instead of riding on the round), Needle Rounds (+3 pierce while imbued). Lasting Charge (the next magazine after a reload is imbued again at half), Arcing Rounds (an imbued hit arcs to one more for a third).
- 4 Dual Wield: Crossfire (the off hand aims itself at the nearest enemy you are not aiming at, and fires at it even when you are not shooting), Bottomless (10 s, both guns free and 20% faster). Carom (off-hand shots bounce on to one more), Steel Nerves (25% less damage taken while it lasts).
- Records: the class card counts variants and alterations learned.
- Wording (the user): "fit/fitted" is "equip/equipped" everywhere it shows: the Training Yard (Equip, Unequip, Equipped), the Mutation Bench (Equip, Unequip, EQUIPPED), the mod pickup line, the old workbench and the Tinkerer feat.

(158) Rings and amulets change rules instead of adding numbers (jewels.js PIECES: perk + text; Meta.jewelPerks, Player.jewel(perk), read on recompute). Materials, costs and pictures unchanged.
- Copper Band: bounces set off on-hit effects at full chance (they had half). Amber Ring: healing past full health becomes reserve ammo for the gun in hand (overflow / max health x magazine, rounded up). Moss Ring: each gun may hold one of its mods twice (Meta.modsOn allows one doubled id while the ring is worn; canTwin/twinMod; the Mutation Bench shows "Equip twice"; a socket click takes off one copy). Lantern Ring: an active spell cast reloads the gun in hand from its reserve (Player.topUp). Brass Ring: the gun you swap to is reloaded. Jade Ring: when a burning, chilled, bleeding or shocked enemy dies, its statuses pass to the two nearest within 450. Crystal Ring: a shot that crits gives its round back (once per shot). Gnomesilver Ring: +15% per enemy a shot goes through (PierceRamp, the one that is still a stat). Garnet Ring: damage past a kill goes on to the nearest enemy within 600 (not chained).
- Vale Amulet: a kill by a spell takes 1 s off every spell cooldown (once per 0.2 s). Wildwood Amulet: spell hits can set off the gun's element mods (runProcs OnHit at half chance, once per 0.3 s per enemy). Works Amulet: a gun kill puts two rounds back in the magazine. Hill Amulet: spells can crit (5% + crit chance, x1.5 + crit damage, gold numbers). Rot Amulet: every kill takes 0.5 s off Q.
- Hands (the user: one whole piece, fingers attached to the palm): the cast hands and the dual-wield fist are now one mesh each, melted from their parts in a signed-distance field and meshed with surface nets (hands.js solidHand, cached per hand). The hands on the guns keep their sculpted pieces (their palms are swept round each grip).
- Wording (the user): "As it came" is "Standard" in the Training Yard (and the Balanced deed says "Standard.").

(159) Jeweler prices (the user): every ring and amulet costs 4x the spores (rings 800-3,000, amulets 1,600-5,000) and twice the materials (rings 6 + 4, amulets 4 of each, the Rot Amulet's Willow Tears 6).
- Cast hands (the user: the wrists stuck out and looked wrong): the heel of the hand was wider than the cuff and bulged past it. The palm is now two pads, wide across the knuckles and narrower toward the wrist; the heel is no wider than the cuff; a slim wrist bends from the heel back into the cuff. Still one melted piece (solidHand).

(160) Cast hand wrists, second pass (the user: still a blob that stuck out on one side). Seen from the side, the forearm ran straight back toward the camera while the hand stood straight up, so the wrist bent a full 90 degrees and the round heel bulged forward past the cuff. Now the cuff, sleeve and band sit on a forearm group that drops 0.7 rad below level behind the wrist (viewmodel WRIST), so the arm rises into the hand and the wrist bends about 50 degrees; the wrist itself is a flat oval (wider than thick) running from the heel down into the cuff, and the heel pad is narrower. Checked from four sides with the arm alone (tests/mage/wrist_iso.json renders it on a plain background) and in game for Wild Magic, Warping Blast, Bubble and Lightning Storm. The Gunner's turret crate no longer shows in the left hand during Wild Magic.

(161) Teammates walk properly (the user: feet moved extremely fast in multiplayer). animateCharacter worked out the stride as t x cadence, and a teammate's t is the time since they joined, so every small change in their (network-estimated) speed jumped the legs to a new point in the stride each frame and the feet flickered. The stride's place is now a running count on the rig (R.ph, advanced by the time since the last call), cadence is a normal one (0.9 to 1.65 strides a second, about 3 steps a second at a run) and running makes longer steps (leg swing 0.55 to 0.9 rad) instead of quicker ones. A teammate's speed is eased more slowly (positions come about ten times a second). Measured on a simulated teammate running 840/s with jittered updates: 3 steps a second, legs never move more than 0.16 rad between frames. In Thimblewick a teammate is drawn with no gun and their arms resting at their sides (the village people's rest pose), both standing and walking; the gun comes back when they are in a level. Tests: tests/mp/walk.json, tests/mp/town.json.

(162) Cast hands, the lump on the little-finger side (the user circled it). The palm pads are capsule-like ellipsoids whose half-length is the segment plus the radius, so the knuckle pad reached about 1.6 past the little finger's outer edge and showed as a lump on the side of the hand. Both pads are shortened (knuckle pad y -0.75..0.85, lower pad -0.3..0.6) so their ends stop at the outer edges of the index and little fingers; the edge of the hand now runs straight from the little finger down to the wrist.

(163) The cast arm is your gnome's own arm (the user: the hands looked slimmer than the gnome's; show the gloves and outfit you wear). castBuild builds your gnome (buildCharacter with opts.open) and takes its arms off the body: the sleeve with its trim (rolled sleeves, stripes, cuff buttons), the cuff, the glove's cuff and gauntlet, and the hand in the gloves you wear (boxing gloves, mittens, gauntlets, knuckles, wraps, or bare in your skin tone), at 0.3 scale. opts.open gives the gnome open hands: fingers out of the palm, a little apart and barely curled, the thumb standing off the front. The hand is bent up at the wrist (palm forward, fingers up) and the forearm rises from below at WRIST; the screen's left hand is the gnome's right arm so each thumb points inward. The gun is taken off; the shoulder's ball closes the top of the sleeve. Only the hand turns at the wrist when a cast turns the hand (wristSync), so poses that turn the palm up no longer swing the shoulder into view. The pieces are relit with vmClothMat (the gun's lighting, vertex colours; the world's material was greyed by fog in the view). The arm is rebuilt when your look changes (castFresh). The drawn arm (NOTES 158-162) stays as the fallback. Stills: the default look, Boxing Gloves, Iron Gauntlets and Brass Knuckles with the Long Duster (tests/mage/wrist_looks.json).

(164) Weaken, the tutorial mod, rarity slots, no catch-up (the user).
- New gun mod Weaken (mods.js, stat Weaken): a chance on hit (8% + 3% a rank, scaled by fire rate like the elements, elemScale) to put a stack of weakness against magic on the enemy, up to WEAK_MAX 10; a stack lasts WEAK_LAST 8 s from the last one put on. The next spell to hit the enemy (Spellbook.hurt) uses every stack for WEAK_PER 10% more damage each (10 stacks: double), shows "WEAKENED x2.0" and a violet ring, and the stacks are gone. Gun hits only (not procs, not the Q melee); "WEAK n" floats up as stacks build. Icon: a cracked buckler with violet light through the crack and three pips (tools/blender/mod_icons.py I_weaken, public/ui/mods/weaken.webp); family Element, hue #b06cff. Measured: Tin Star at rank 10 has a 19% chance; 60 hits gave 10 stacks; a 100 spell hit then did 200, the next 100; stacks older than 8 s did nothing.
- Tutorial: the first time through level 1 (Bramble Farm), a Weapon Damage mod drops when half the horde is down (Meta tip flag tutDmg; measured: kill 109 of 218). The first time any mod drops, a tip says: "A mod dropped! Walk over it to pick it up, then visit the Mutation Bench in Thimblewick to put it on a gun." (tip flag firstMod).
- The gun XP catch-up (NOTES 151) is gone: no faster learning for guns behind your best, and a new gun starts at level 1 (xpOfGun). Instead a gun's rarity caps its mod slots (mods.js slotCap, Meta.gunSlots): Common 3, Uncommon 4, Rare and up 5, still opening at gun levels 1, 1, 8, 16, 24. The Mutation Bench shows only the sockets a gun can have. Mods past the cap on an old save stay owned but are not used (modsOn trims to the cap).
- Tests: tests/m164/weaken.json, slots_tut.json, ui.json.

(165) Thimblewick's signs, third pass (the user: still amateur and too simple; research good sign design and fit our world). Researched traditional hanging trade and pub signs and sign-writing: shaped boards, a raised moulded frame, gold-leaf letters with a block shade, brush-script small words, scrollwork, and a 3D trade figure on the bracket instead of a painted icon.
- Lettering: two open-licence (SIL OFL) Google fonts, subset to Latin and embedded in index.html as WOFF: Sancreek (a playful Tuscan wood type: western and fairy-tale at once) for names, Yesteryear (a sign painter's brush script) for small words ("The", "Hall of", "welcome to"). Fraunces stays for the UI.
- sign_art.js paintFancy (rewritten): crest / scallop / pennant / arch / oval / chamfer boards; brushed paint ground over grain with edge vignette, grime at the foot and chipped paint at the rim; a raised moulded frame in its own colour with a gilt bead; the name in gold leaf (burnished bands, highlight edge, dark outline, two-tone block shade), arched lettering only on arched boards; the small word in script between painted rules; gilt leaf sprigs either side of short names. Everything raised is drawn into a height map too, turned into a normal map (gloss in blue, alpha solid; a canvas drops the colour of clear pixels).
- village_signs.js makeBoard: the board is lit through that map (the sun on its face like the walls, plus a carving light so relief always reads; gold leaf gets a highlight), cut from a plank with thickness, painted both sides, hung on two chains from a wrought-iron rail with S-curled ends and two C-scrolls, swinging slightly. The shop's figure stands on the rail: a ledger (Records), a ring with an emerald (Jeweler), a gnome hat (Bramble & Bolt, left off there because it sat inside the mushroom cap), a target with an arrow (Training Yard), an open book and candle (Lectern), a hand mirror (Dressing Porch, left off under the pergola), a toadstool (Thimblewick gate), coins (Cashier).
- Placement: the Lectern sign now hangs along its bracket arm out from the post (its post used to run through the middle of the board); Bramble & Bolt and the Jeweler hang lower; the gate has one double-sided board instead of two back to back; the porch's old iron rods are gone. The Mutation Bench and the casino marquee keep their boards but use the new lettering, and lose their small taglines.
- Tests: tests/sg/studio.json renders each sign alone; sg/new.json shoots each in the village; sg/flat.json paints them flat.
- The Training Ground's page had lost window.POLYSHOT_RANGE (its index.html was the main page's), so it opened as the normal game. Its page is now built from dist/index.html with `<script>window.POLYSHOT_RANGE = 1;</script>` before game.js (kept in /home/claude/range_pub/index.html; rebuild it whenever index.html changes).

(166) Sign clipping, and the title screen (the user: some signs clip into buildings; the title is boring and plain, its lettering reads as made by AI; then: not a sign, a stylized professional logotype in the game's theme).
- Clipping: shot every village sign from both sides and behind (tests/sg/clip.json). Hall of Records (rail and book in the awning), Bramble & Bolt (rail in the mushroom cap) and the Jeweler (rail and ring in the awning beam) are now fixed boards flush to their buildings (o.hang false, no figure), Records raised above the awning's front edge (326) and Bramble & Bolt a little lower (416). The Lectern, Training Yard, gate, porch and cashier keep their hanging rails.
- Title logotype (index.html h1.gwg, SVG): "Gnomes" on an arch and "Guns" on a slight smile in Sancreek; an 8-step block extrusion from warm brown to near black, each step outlined; then a dark outer edge, a cream band, a thin dark line and burnished gold faces with a fine highlight along the top of each letter (clipped inside it); "with" in Yesteryear on a folded red ribbon with notched tails; the gnome hat tipped onto the G. Each layer is its own <text> (Chrome would not stroke text inside <use> here), and the old heading's -webkit-text-stroke is reset inside the logo. A 3D sign version was tried and dropped at the user's word.
- Layout: the logo on the left third (top centre on a narrow screen), the menu on the right as painted wooden planks with nail heads and Sancreek lettering (Play on a red plank), each plank a little askew and straightening on hover; the rank line in Sancreek under the menu; the vignette darkens the right side for the menu. The village shots still play behind.

(167) The title logo, "grim fairy tale" (the user: did not like the gold Tuscan logo or any of twelve fonts in that treatment; wanted a logo that says whimsical fantasy and violence; chose direction A of three rough sketches, see out/logo_concepts.png). tools/logo/logo_svg.py writes index.html's #title h1.gwg (run it on index.html after editing).
- Lettering: Griffy (SIL OFL, curly storybook letters; subset to ASCII, embedded as WOFF) in bone white with a hand-inked outline (an SVG turbulence displacement wobbles the edges), an offset ink shadow, light ink hatching low in each letter and a fine highlight along the top. "Gnomes" tilted a little left, "Guns" a little right.
- Violence: a wet blood splatter behind "Guns" (and a smaller one by "Gnomes") with streaks, beads and wet highlights; blood running off the feet of "Guns" in three drips; splintered bullet holes through the letters and one through the gnome's hat.
- "with" in crimson brush script (Yesteryear), flanked by two six-shooters pointing outward (steel frame and barrel, fluted cylinder, hammer, trigger guard, walnut grip with grain and a screw), a curl of smoke off each muzzle.
- The menu planks and the rank line use Griffy too; signs in the village keep Sancreek.

(168) The gun roster (the user: no rarities, every gun in the same damage range, a smaller list where each gun has a clear role).
- Out of the game (data.js GUNS_OUT; their entries stay in content.json so saves and the net protocol, which name guns by index, still line up; w.out hides them from every list, the Training Ground, the box and the Records): Tin Star, Back-Alley, Hornet's Nest, Long Rider, Lawman AR, Dragon's Breath, Widowmaker, Railroad Spike, Fireworks Finale, Frostbite Beam, Lariat, Barn Door, One-Armed Bandit, Homing Pigeon, High Striker, Dead Man's Hand, Hocus Pocus, Tumbleweed, Live Wire, Bullwhip, Tilt, Sawbones, Calliope, Hall of Mirrors, Wrecking Ball, Jack-in-the-Box. 28 guns are left (House Edge still runs on money and is not offered).
- No rarity: every gun is 'Standard' (bone-coloured name, no rarity word anywhere), so every gun can open five mod slots. Damage flattened to about 200 a second sustained on one target (more for crowds, splash, burn and chains): Copperhead 26, Saloon Six 170, Sidewinders 21x2, Rustler 21, Quarter Horse 64, Lawman 34 at 9/s (36 rounds), Iron Mule 28, Thresher 14, Dynamite Dan 180, Boomtown 330, Tesla Coil 60, Will-o'-Wisp 50, Hellfire Hose 6x3 (burn 18), Buzzsaw 140, Thunderhead 60, Fan of Knives 24x5, Bear Trap 220.
- Shotguns: Sawbuck the hardest hit (30 x 9 = 270 a shell, 1600 range, wide), two shells then a 1.7 s reload; Homesteader the middle (22 x 8 = 176, tighter, 3000 range, 6 shells); Stampede the lightest shell (10 x 8 = 80) and the fastest (5 a second, automatic, 12 in the drum).
- The Gold Rush is the Lawman: a plain automatic rifle in blued steel and walnut (no gold, no spores, no flecks), with the old Lawman AR's Warrant signature and the 5.56/AK recordings. Saves move its XP, mods, ascensions, hybrid and loadout over (Meta rosterV), and mods left on a removed gun come off it.
- Black Cat is the standard sniper (class Sniper: 300 damage, 5 rounds, pierces 2, Jinx kept, a .30-06 recording). The user kept its old aim view: content feelCls 'Wonder' makes the viewmodel, feel and zoom treat it as before (no full-screen scope). The legacy Sniper class brings it instead of the Widowmaker.
- William Tell is a traditional crossbow (class Crossbow): pull to loose, crank reload, normal crits; Heavy Bolt: headshots +50%, a headshot kill gives the bolt back (SIG pre now gets the headshot flag). The apple is gone.
- Buzzsaw blades fly on edge like a wheel and roll forward (entities.js Saw: a wheel group turned to the velocity).
- Will-o'-Wisp: its shot is a soft low puff (it was a rising whine to 1250 Hz) and its orbs land with a quieter, lower pop.
- Starting guns (everyone's): Copperhead, Quarter Horse, Lawman, Sawbuck, Iron Mule, Black Cat (meta STARTER_GUNS; FREE_GUN Copperhead; you hold the Copperhead before a loadout).
- Unlocks: kept guns stay where they were (levels 2 Saloon Six, 6 Homesteader, 14 Boomtown, 16 Thresher, 18 Buzzsaw; ranks 7 Dynamite Dan, 11 Sidewinders, 13 Rustler, 15 Stampede, 17 Tesla Coil, 21 Will-o'-Wisp, 23 Hellfire Hose, 31 Thunderhead; challenges for the oddities). Every slot whose gun left gives a plain piece of clothing: ranks 3 Tassel, 5 Neckerchief, 9 Leather gloves, 19 Bolo Tie, 25 Holster, 27 Beanie, 29 Pipe; levels 4 Bell, 8 Bow Tie, 10 Wheat Straw, 12 Wool Gloves, 17 Canteen, 19 Cowboy Boots; challenges Sharpshooter Round Specs, Airborne Star, Chain Reaction Locket, Top Rank Herb Pouch, Giant Killer Leather Pad, Night Terrors Mittens, One-Man Army Cooking Pot, Wide Awake Olive Drab, Champion of Champions Slippers, Waking Nightmare Flower, Every Mod Long Scarf, Endless Night Clown Nose. Claiming gives the clothes (grantReward); a reward claimed before it changed is given on load. Reward clothes never drop: Bramble & Bolt shows "Reward" and "Reward for Rank 3: Ranch Hand."
- Tests: tests/r168 (roster, fresh, migrate, vm, saw, ui, ui2).

(169) The Poltergeist is out too (GUNS_OUT; The Whole Valley, "Clear every level", gives a Sash instead). The Black Cat is the Intervention, after the CheyTac M200 as Modern Warfare 2 had it: black receiver and skeleton stock with a gunmetal cheek riser, rubber pad and a rear monopod, a long gunmetal handguard cut out along the sides with a rail stepping down onto it, a folded bipod beneath, a fluted barrel free of the handguard and a boxy ported brake, a long scope. The scope's eyepiece is where the Black Cat's was and it keeps feelCls 'Wonder', so the aimed view is the one the user asked to keep; the left hand hides once you are fully aimed (FEEL adsNoHand), since on the taller handguard it showed through the scope. Its signature (crit pity, double crits past 100%) is renamed Zeroed In; its shot is the 7.62x54R recording slowed. Saves move the Black Cat's XP, mods and loadout over (Meta rosterV 2) and mods on the Poltergeist come off. Tiers: I a tan cheek pad, II the bipod let down, III a sunshade and lit barrel bands. main.js exposes __modelThumb under ?test. Tests: tests/r168/inter.json, inter2.json, migrate2.json.

(170) The title's last stand (the user: the village behind the title had no energy, action or atmosphere; chose "Last stand" of three sketched directions). title_battle.js: Bramble Farm (level 1's chunk, shown with world.showChunk) at a burning dusk (env.palette: orange fog, near-black violet sky, the sun low behind the barn, warm light and violet shadows). Three gnomes stand on the farm road: you in the middle with an Iron Mule (bursts), a cowboy with the Sawbuck (blasts at whatever comes within 15 m, through a little crowd), a spectacled one with the Intervention (picks the biggest and goes through the line). Thirty Blight (Sporelings, Rotcaps, Creepers, Blight Rats, Inkcaps, Puffballs, Bracketbacks, in the four strains) come at them across the fields as Body3D puppets drawn through game.render's new titleDraw hook; hits are fleshHit in their sap colours, kills fall with startDeath and a blood burst and come round again from the back; nothing gets within 3 m. Every 2-3 s a stick of dynamite goes off in the thickest of them. Embers rise off the field, three fires burn out in it with smoke rolling off. The camera cuts between four 9 s dollies (behind and above them, low in the field among the horde, from the side, up on a crane), each turned (pan) so the fight sits between the logo and the menu, with the dip to dark between. Leaving the title (start()) takes it all down and puts the village back. No gunfire sound on the title: the menu song plays. The village shots stay as the fallback if the farm cannot be built. Tests: tests/r169/title.json, play.json, scout.json.

(171) Guns held properly in third person (the user: teammates and the title's gnomes held guns wrongly). The gun used to hang off the rig's right wrist where the stand-in pistol was, turned to point: a real gun's grip was nowhere near the hand and the other hand held nothing. Now (character.js fitHeld / poseHeld / unposeHeld) the gun hangs on the body, level, pointing where the gnome faces (it tips with a teammate's pitch and bucks back and up on each shot); the right hand (the rig's -x arm: the gnome faces +z, so armL is its right) takes the middle of the gun's own grip, low on the chest and a little right of the middle, as far out as the arm reaches; the left hand goes to the gun's fore-end (the first-person support point) if the arm reaches it stretched by up to a third, otherwise as far along toward it as it can (on a rifle, round the magazine well). Each arm is one stiff piece, so each is turned to point at what it holds. The hold points come from the first-person build: ViewModel.displayModel puts userData.hold { grip: the middle of the grip spec, support: the support rest } on the model. Teammates (net.js) and the title's squad use it; in Thimblewick the arms rest as before and the gun is hidden. Tests: tests/r171/hold.json (six guns from four sides), hold_close.json, hold_c.json, mp.json (a teammate from four sides).

(172) The title, cut like a trailer (the user: more enemies, more cinematic shots, more intense, several maps). title_battle.js now has five places, three shots each, 6.5 s a shot with a quick dip to dark between cuts (about 100 s round): Bramble Farm burning at dusk (embers), Sporefall Wood in green haze (spores), the Ironworks at night with the horde funnelled through its gate (embers), the Weeping Garden under the moon (pale wisps), the Glimmer Caves in violet (crystal sparks). Each place has its own air, set at once on the cut (env.update(1)), and the line is set down on its level's way in. Five gnomes: you (Iron Mule bursts), the cowboy (Sawbuck), the spectacled one (Intervention, through the line), a mechanic with the Hellfire Hose (a roaring cone of additive flame; what stands in it burns), and a lumberjack with Dynamite Dan (a fizzing stick lobbed on a real arc into the thickest of them, blowing up where it lands). Fifty Blight, now with Shriekers and great Bracketbacks (2.2). Camera moves: dolly (over, low, side, crane), orbit (swinging round behind the line), chase (riding behind one charging creature, which lives out the shot), boom (low beside a crowd as a blast lands on it, the fight in third speed); a big blast shakes the camera by how near it is. Hits no longer flash the creatures white on the title (it read as white ghosts in stills and in motion). Tests: tests/r169/trailer.json (all fifteen shots), lineup.json, scout2.json.

(173) The title, shot like a menu background (the user: camera angles and pacing were wrong, and the screen jumped up now and then; research title screens). What the research and common practice say, and what changed:
- Menu backgrounds move slowly (developers showing moving menu cameras are told to slow them down), hold one steady move per place, and set the mood without competing with the logo and menu; a wide establishing view opens a place; the lateral dolly (a sideways track, with parallax) is the classic move. The 172 version broke all of that: 6.5 s hard cuts, a chase camera inside the crowd, slow motion, shake.
- Now three places, twenty seconds each, one continuous move each, eased in and out on a sine like a dolly on rails, a fade through dark only when the place changes: Bramble Farm (a crane down from the whole field to behind the line), Sporefall Wood (a sideways track behind the line through the dead pines), the Weeping Garden (the reveal: low at their backs, rising and drawing back over the whole horde). The Ironworks lane was dropped: too narrow for a clean angle.
- Framing: each move names a point a little ahead of the line and where on screen it sits (right of the middle, low: the clear space under the logo and left of the menu); the camera looks at it and turns by the field of view so it lands there on any screen shape. A longer lens (64 degrees, play's is 100) while the title shows.
- The jump: the camera's height came from a ground probe under it, which found treetops and roofs as it passed under them. The levels' way in is flat, so the line, the horde and the camera all use one height now.
- Pacing: steady fire, the dynamite every 4-5 s, the hose in bursts (1.5 s on, 2 s off), the sniper every 2 s, 42 creatures that fall 5 m short of the line so the line and the horde read as two shapes, no slow motion, a blast nudges the camera smoothly instead of shaking it. The camera drifts a little with the mouse (40 units across, 20 up and down), eased.
- Tests: tests/r169/longtake.json (start, middle, end of each move with the logo and menu on).

(174) The title as an attract-mode trailer (the user: the gnomes just stood still; wanted movement, first person, explosions, massive hordes, many weapons). title_battle.js: ten beats over about a minute, third person and first person in turn, across Bramble Farm, Sporefall Wood and the Weeping Garden: the crane down on the line / first person on the Iron Mule, backing off and sweeping the horde / tracking alongside as the line pushes up the road (the camera keeps pace) / first person with the Boomtown, two rockets into the thick of them, each a 640 blast with two more after it / pushing in behind the line / first person with the Sawbuck at close range (they come within 3 m here), two barrels and a reload / swinging round the line / first person down the Intervention's sight, taking the big ones and everything behind them / the reveal rising over the horde / first person with the Hellfire Hose. The first-person gun is the real view model (setWeapon with its draw, update, fire; the player's slot is set to it so its fire animation reads the right gun; main.js no longer hides the view model on the title while the trailer runs). The line walks (beat speed), each gnome steps about in its place and their legs walk; 110 Blight, kept coming from ahead as the line moves; the dynamite every 3 s; the hose in third person is smaller so it does not fill the frame. Cuts land between beats; a quick dip through dark only when the place changes; blasts rock the first-person view a little. Headless stills run at a few frames a second, so the sniper's sight is still rising in them; in the browser it is up in under a second. Tests: tests/r169/trailer2.json, trk.json.

(175) Fewer mods, one sure new one, and the unlocks by kind (the user: far too many mods in one run, cut the drop rate hard but always drop one new mod each level; no renown in the post-level unlocks; group the unlocks by category).
- Mod drops (mods.js modChance) are about a tenth of what they were: an ordinary creature 0.04% (was 0.4%), an elite 1.2% (6%), a champion 12% (50%), a boss 25% (always). A level of about a thousand kills dropped a dozen or more mods; measured now: level 4 (975 kills) 2, level 9 (2,162) 4.
- Every level drops one mod you do not have yet, for certain (Player.sporeDrop): at a kill picked at random between a fifth and four fifths of the way through the horde. The first time through level 1, the tutorial's Weapon Damage mod is that level's sure one. Once every mod is owned there is nothing new to give.
- The unlock popup (main.js showClaim) leaves renown out (it only fills the rank bar), skips a goal that paid only renown, and groups what is left under Guns, Clothes, then the rest, each with its count. Clothes cards say to wear them at Bramble & Bolt.
- The level-clear screen's FOUND is grouped: New mods (with the duplicates line under them), Clothes (with their colours), Materials, Rare finds (Myconid Bindings, Psiloshards), each with its count; the box scrolls if a run finds a lot.
- Tests: tests/r175/drops.json, ui.json.

(176) The unlock popup shows the clothes themselves (the user: the clothing pictures in the unlock screen were blank).
- A clothes card in the unlock popup (main.js showClaim) now draws the piece on your own gnome with the wardrobe's thumbnail painter (cosThumbs), at 104 px, with no colour swatches (the picture shows the colours). Before, it showed only colour swatches, and pieces with no colours (Tassel, Bell) were an empty box.
- Neck-piece pictures (here and in the wardrobe) leave the moustache off as well as the beard, since a drooping moustache covered the collar, and the camera sits a little closer (COS_FRAME.neck -20, 145).
- Test: tests/r175/claimpic.json.

(177) Guns, first pass of the review (the user: make every gun in use correct, well designed and better looking; reloads, swaps and aiming excellent; hands placed and facing the right way; view each gun alone from all round; no floating parts). Every one of the 28 was put on a sheet alone from twelve sides and filmed in first person on a plain backdrop: the draw, idle, aimed, a shot and fifteen moments of the reload.
- The hand that carries a magazine (viewmodel build / update, supCarry). The off hand kept the shape it rests in while it fetched a magazine: a fist made for a fore grip showed as a closed fist with the magazine beside it (Stampede, Hellfire Hose, House Edge, Copperhead), and small cells sat well clear of any hand. Now a magazine, cell, rocket or speedloader is carried in a hand measured from it: for a magazine, the palm on its left side, fingers round its front, thumb up its back, wrist below; for a rocket, a harpoon or a speedloader, a cupped hand under it. It has its own cuff and a forearm aimed at the elbow each frame, and takes the resting hand's place while the hand is away. Not for the Come-Back Kid (its boomerang is no magazine: feel.carry false).
- The off arm's direction. The arm was turned back by the reload's pitch, yaw and roll as if they added; for a big roll (the revolver's 66 degrees) they do not, and the forearm swung in from the right across the view. It is now turned back by the exact rotation.
- Muzzle-loaders (Dynamite Dan, Boomtown, Whaler): the reload held the gun flat across the bottom of the screen with the muzzle off the left edge, and nothing showed for the first 45%. The gun is now drawn back with its muzzle up and across in the middle of the view (rp 20, -38, 10), and the round comes up in the hand from 16%, is at the muzzle by 40% and seated by 60%.
- Saloon Six: the speedloader comes up in a cupped hand from below (it was a pistol-hold hand right in front of the eye).
- Quarter Horse: rounds are pressed in through the brass loading gate in its side (feel.gate), not up through its belly like a shotgun.
- William Tell: a working string (two runs the view model draws from the prod's tips to wherever its middle is: forward when loosed, on the nut when drawn; vm.bow / setBow) and a bolt that leaves with the shot. Reload 'bow': the hand hauls the string back onto the nut, then lays a bolt in the groove. It used to swap a box under the tiller.
- Copperhead: the wire stock is pushed in (an open stock stopped short in front of the face and filled the aimed view). Stampede: the cheek pad steps aside when aimed. Intervention: the shot's kick no longer throws the rifle into the camera (pos 9 -> 4.6, rise 5.5 -> 3).
- Floating parts: Hellfire Hose's canister has a saddle under the receiver; Gusher's pump block reaches the body and its canister, and the second drip that hung in the air is gone; Thunderhead's capacitor plates are threaded on a core. The check (main.js gunSheet, test only) joins meshes that touch and lists what is left; what it still lists is the second Sidewinder, Thunderhead's orb between its prongs, rail slats and vents (false alarms: flat parts on flat parts).
- Not changed, judged fine: Lawman, Rustler, Homesteader, Iron Mule, Thresher, Tesla Coil, Will-o'-Wisp, Buzzsaw, Thunderhead, Fan of Knives, Bear Trap, Loaded Dice. Still open: stocks fill the bottom of the aimed view on the long guns (Quarter Horse, Stampede, Iron Mule's receiver); the Sawbuck's and Thresher's reloads pass the forearm in front of the gun; the pair of Sidewinders drops out of sight for a third of its reload; Old Faithful's reload was not filmed (it would not start in the test).
- Tests: tests/r177/sheet.py (every gun alone, twelve views, loose parts), film.py (first-person filmstrip), zoom.py (close stills at chosen moments), crop.py.

(178) Guns, second pass. Every model was looked at again alone (both sides, top, underneath, two three-quarter views) and the open items from 177 were worked through.
- Iron Mule: it had no rear sight and a grey latch stood across the aimed view. A rear leaf with two ears sits on the feed cover, the front post is taller with guard wings, and the latch is low and dark: the aimed view is now ears with the post between them.
- William Tell: the plain box under the tiller is a leather quiver with three spare bolts tail-out.
- Sawbuck: the two shells are carried up lying in an open cupped hand (break reloads use the carry hand of 177) instead of a fist passing over the breech.
- Sidewinders: the pair is out of sight for 12% of the reload, not 20% (dip 0.28-0.66).
- Looked at and left: holding the long guns closer when aimed (tried at 20 and 15 ahead of the eye instead of 26) only makes the sights bigger and blockier, so the stocks stay as they are; the Thresher's forearm does pass in front of its body twice on the way to the drum on top, which is where the drum is; Old Faithful never reloads (nothing to film). The draw was stepped through on the Lawman (old gun down by 0.2 s, new one up from 0.28 s, settled by 0.45 s). The feel table takes adsX for a gun that should sit nearer the eye when aimed; none sets it.
- Models judged sound with nothing to change: Lawman, Sawbuck, Intervention, Saloon Six, Sidewinders, Rustler, Homesteader, Stampede, Thresher, Dynamite Dan, Boomtown, Tesla Coil, Will-o'-Wisp, Buzzsaw, Fan of Knives, Whaler, Bear Trap, Loaded Dice, House Edge, Quarter Horse, Come-Back Kid, Thunderhead, Old Faithful, Gusher, Hellfire Hose.

(179) The Mutation Bench rebuilt to look like what it does (the user: redo the mod station to look like its purpose; the bottles there were too simple). New file village_lab.js; wired in map_village.js, in the Mycelarium.
- It was a plain table with six glowing lumps under brass caps, in front of a flat glowing cylinder. It is now a gunsmith's bench that a mycologist has taken over:
  - the bench (mutationBench): a thick top on two pedestals of labelled drawers, a foot rail, a shelf of spawn sacks, a stitched leather mat, a brass rule let into the customer's edge;
  - the work (mutationRig): a rifle in a wooden cradle, mycelium rooted in rosettes on the mat and climbing in ropes round the gun, caps fruiting from the steel, under a jointed brass injector arm holding a lit ampoule and needle over the breech, with its hose, gauge and valve wheel. This is the piece that says "guns are mutated here";
  - the mods themselves (specimenCage): six fat mushrooms in the six mod colours, each on moss under a brass wire cloche;
  - bottles (labBottle, five kinds: round flask, tall bottle, conical flask, cloth-topped jar, apothecary jar): coloured brew to a level, paler glass above, cork or lid, a paper label, a highlight. Also along the tops of the bookcases, in place of the glowing lumps there;
  - a microscope, a tray of six culture dishes, a balance with spores against brass weights, a field book on a slope with a quill and inkwell, a mortar and pestle.
- The spore vat (sporeVat): a stepped stone plinth, a riveted boiler band with four lit portholes, six riveted ribs and two hoops up the glass, a banded collar, a domed lid with a hatch wheel, two gauges, a hopper of dried caps, a flanged feed pipe with a red valve toward the bench, a ladder. The brew inside is three layers (dregs, body, froth) under a dark headspace, in colours dim enough not to bleach out; its lamp is inside the glass so its flare is hidden.
- Checked from the door, the customer's place, both ends, behind, above and all round the vat; the float scan finds nothing floating. Test: tests/vs/look.py (stills from chosen cameras).

(180) The two shops and the smithy yard: plain boxes replaced with made things (the user: fix low-detail objects that are too simple). New file village_goods.js.
- Counters (shopCounter), at Bramble & Bolt and the Jeweler: a plinth, a framed front of fielded panels, corbels under a thick overhanging top with a brass edge, a brass foot rail, shelf edges on the keeper's side. They were one box with strips on it.
- Bramble & Bolt's counter: a brass till with rows of keys, a crank and the sum in its window (was two boxes); pointed gnome hats piled and lying (were three discs); two stacks of folded shirts with collars and buttons (were four slabs).
- The Jeweler: the rack behind the counter is planks between posts with a ledge, brass pegs and six sculpted long guns of three kinds, a cut stone set in each stock (it was a board with box guns; it also stands clear of the cottage's shutters now, which came through it). On the counter a velvet tray of twelve cut stones with a loupe and tweezers, a stepped stand with the best stones on brass claws, a ring box and a pendant, a sculpted revolver on the cloth, an open box of shells.
- The hearth (forgeHearth): four courses of stone with an ash arch, an iron fire pan heaped with coal lumps over the fire's glow, a riveted hood on four legs, a banded stack with a cowl, tongs and a poker. The bellows are two pear boards with pleated leather, a nozzle into the hearth's side and a weighted pole lying over the waterwheel's axle; the axle's housing is planked and strapped with a ringed lid, a bearing collar and a crank (all three were boxes).

(181) The Hall of Records' desk and the Training Yard's kit, made instead of boxed. New file village_yard.js.
- Penwick's desk: the town's book is a leather cover with brass corners and two bowed blocks of pages, lines of writing, red capitals, a wax seal, a ribbon (it was slabs). An inkwell with a quill in it and a second quill on a rest (was a cylinder and a stick); a sealing kit (candle in a brass dish, wax stick, brass seal, drips); a pile of rolled deeds with one unrolled; three old ledgers stacked; an open case of three medals.
- The Yard's weapon rack: posts on sledge feet with braces, a foot plank with a cup per weapon, two rails with pegs; wooden swords with guard, bound grip and pommel, staves with leather bindings, padded mallets with stitched heads; a round shield on each end (it was two bars and six sticks).
- The class banners: a pole in a stone collar with a brass finial; the cloth hangs from a bar out to one side of the pole so neither face is behind it, swallow-tailed with a slow wave, dark and cream border, a cream roundel with the class's mark on both faces (star, crossed mallets, gear, crosshair, bomb), tassels (they were flat rectangles).

(182) The Dressing Porch, made instead of boxed. New file village_home.js.
- The dresser: turned feet, three drawers with fielded fronts and brass pulls, an overhanging top, a lace runner; on it two lamps with drum shades (the lit cloth is a dim Glow cylinder between brass hoops, so it reads as a lit shade and does not bloom white as the old glowing balls did), an open jewellery box with pearls over its edge, a hairbrush, a scent bottle. It was one box with two strips.
- A stool with turned legs and a piped cushion; terracotta pots with a rim, a painted band and a saucer; a woven rug with rings, diamonds and a fringe (was three discs); pergola posts with a plinth, collars, a head block and knee braces.
- Roses: canes wind up three of the posts with leaves and blooms, and three canes lie over the slats with roses nodding down (they were green and pink balls).
- world.Glow's fourth argument is a mesh id (0 box, 1 cylinder, 2 ball), not a brightness: a fraction there breaks World.finish.

(183) The campfire, the jetty's kit, and every lantern in town. New file village_camp.js.
- The lantern: hang, tableLamp and lampHang were a glowing box between two discs and four sticks. Now one six-sided iron frame (stepped foot with a drop finial, posts, guard hoops, peaked cap with a vent collar and a ring) round a glass drawn as a glowing shape, at three sizes. Shapes can glow: world.Shape's last argument.
- The campfire: eleven lumpy field stones sooted on the inside over an ash bed, five charred logs leaned together, kindling; the flames are a glowing shape of separate tongues (orange outside, yellow at the heart) in place of two glowing boxes. Log seats are fallen trunks on cross-billets with a planed top, end grain, a branch stub and moss. The tripod is one shape: legs on flat feet, rope lashing, chain links, an S hook, the bail, a round-bellied cauldron with a rolled rim and feet, stew and a ladle.
- The jetty: a staved bucket with hoops and a rope bail; a rod propped in a forked stick with a reel, its line down to a float in the water, a tackle box and a worm tin; a cleat, a coil and a mooring rope to the boat; its lantern hangs from the arm.

(184) The mushroom cottages and the last of the old lanterns.
- shroomHouse: the door is painted to go with the cap, with plank grooves, two iron strap hinges with leaf ends and studs, a brass plate and keyhole behind the knob, a keystone and arch joints, a striped mat on the step; slatted shutters on three windows; ivy up the wall right of the door. Applies to both cottages and Bramble & Bolt.
- Their door pots are the terracotta flowerPot, their door lamp the new lantern on its bracket.
- lanternPost and welcomeArch no longer carry their own solid iron bulb: the map hangs the six-sided lantern on their hooks (lit()), so the square's posts, the road posts, the gates and the arch all match.
- FEAT.casino is false: the Lucky Toadstool's interior is not built, so it was left alone.

(185) The grove's books and what households keep outside. New file village_bits.js.
- The grove: the stacks of slabs are piles of bound books (boards, page blocks, spine bands, clasps, one open face down); the crate of cylinders is a slatted crate of ribboned scrolls; the sign's post is a barked post in a stone ring with a braced arm; the lectern's two candle flames are small glowing flame shapes.
- Round the houses: a letter box on a post (painted the cap's colour) and a watering can by each mushroom cottage; two straw skeps on stands and a wheelbarrow of earth by the kitchen garden; a bird house on a pole by home.

(186) The square's benches, the treehouse, and the discs of light on the cobbles.
- The white discs beside two of the square's benches were the Mycelarium street's mushroom beds: each had a glowing cylinder floating under it, and the first three pairs stood on the cobbles. The discs are gone, the caps glow themselves (the cluster drawn as a glowing shape, in a dim teal so it keeps its colour), and none stand within the square.
- gardenBench (village_bits.js) replaces the plank bench in the square and at the south-west cottage: end frames with scrolled arms, four seat slats, a slatted back under a curved top rail with a heart cut in it. The back is at -Y; in the square it is away from the well.
- The treehouse: the ladder is a rope ladder with lashed rungs and hooks (its old rungs pointed along the rails, not across them); bunting round the rail; a hoist with a pulley and a basket of apples hanging half way down; a spyglass on a tripod; a barrel and crates by the door. Nobody can climb up: it is to be seen from below.

(187) The hands on the guns (the user: they were a poor model, not an anatomically correct hand, and the outfit should show at the hands; then, on a first attempt: the fingers were not attached to the palm and the hand did not meet the arm).
- What was wrong: each hand was separate sculpted pieces (a swept palm, finger tubes, a wrist stub) in one flat colour, the fingers long thin rods that left the palm behind the middle of the grip and lay flat along its side, on a plain capsule arm.
- One body per hand (hands.js handMesh): every hand the builders make (round a grip, round a stock's wrist, cupped under a handguard, a fist on a crank, the hand that carries a magazine) is meshed as one piece from a skeleton. From the wrist a metacarpal runs over the gun's surface to the root of every finger and of the thumb ('meta' parts), so the fingers grow out of the palm and the palm out of the wrist at any grip size; pads fill the back of the hand, the heel and the ball of the thumb; each finger is a chain of capsules fuller at its joints and knuckle; neighbours keep a crease between them but melt into the palm. The wrist then runs on a little way along the forearm's own line (opt.arm), so hand and arm meet in one line under the cuff.
- Proportions: fingers shorter and thicker (FING, a gnome's stubby hand); on a pistol grip the knuckles are at the front of the right side so the fingers go straight round the front strap; on a stock's wrist the palm stays on the right side and the thumb lies forward along the right of the top, so nothing crosses the sight line.
- The forearm is your gnome's own (viewmodel.js gnomeForearm, armKit): the sleeve with its stripes, bands, buttons and rolled cuffs, the cuff, the glove's cuff or gauntlet and the wrist wraps are taken off the built gnome (as the cast arm's are, NOTES 163) and set from the wrist toward the elbow at the gnome's proportions; plain sleeve cloth carries on below the screen. Rebuilt when the look changes.
- Gloves on the fitted hand: its colour as before; Boxing Gloves and Mittens are one padded mitt; Brass Knuckles are a ring on each finger joined by a bar; Hand Wraps a turn of cloth round the fingers' roots (hands.js fingerBands).
- The mesher is its own lean surface-nets pass (no lighting pass, nothing allocated per sample, the field asked once per block of empty cells). A gun's hands take about 0.1-0.2 s to make the first time that gun is drawn in a session, at the moment it is swapped in; after that they are cached. sdf.js mesh took 0.4 s a hand.
- A call appended after a line's trailing comment was swallowed again (gloveOn): put calls before the comment.
- Tools: tests/r177/handturn.py "<Gun>" [left] [gun] [slot=id ...] shows a hand from ten sides in any look; r177/hands.py makes first-person close-ups. Judged from stills: Tin Star, Saloon Six, Sidewinders, Lawman AR, Quarter Horse, Stampede, Iron Mule, Thresher; four looks. Not every one of the 55 guns was looked at.

(188) Two fixes to the gun hands (the user).
- Too much hand in view when aiming a gun held by its stock (Quarter Horse): the hand is seated low on the stock's wrist. The knuckles are at the bottom of the right side (36 degrees round from the underside, was 74), the palm's pads stop at mid-height, the thumb lies forward along the right side, and the wrist leaves from the underside. Nothing of the hand stands above the stock; aimed, a lobe of it shows low on the right, under the sight line. Applies to every gun with no pistol grip.
- The off arm on a pistol stood upright under the hand (both hands on one pistol): its elbow was the one used under a handguard, straight below. A hand on a pistol's grip (twoHandPistol, or the second of a pair) now has its elbow back, down and a little left of its wrist (viewmodel.js EL), so the forearm runs on from the hand as the shooting arm does. Under a handguard, on a fore grip and on a crank the forearm still comes up from below.

(189) The off hand came away from its arm in reloads (found filming every gun's reload with the new hands, tests/r177/reloads.py: eight moments a gun, seven guns a sheet). When the hand leaves the gun it is rolled about the point it holds, so its wrist swings round; the forearm was fixed. The forearm is now built along its own length and posed every frame from the wrist, wherever the hand has turned to, back to the elbow (viewmodel.js poseSupArm), as the magazine-carrying hand's arm already was. The wrist stub baked into the hand is shorter (2.2) so a turned hand does not show it beside the cuff.
Still to do from the same review (the user's list): the hand shapes while carrying a shell or a speedloader (it should hold a speedloader from the top), more lifelike reloads than out-and-in, the Iron Mule's belt (its rounds hang beside the gun and do not run into the box), Q as tap/hold, and the cast arm's shoulder end showing at full reach.

(190) Q, the Gunner's knockback, and arms (the user).
- Q is two things: tap it for the class's quick melee (what V did; V still does), hold it 0.2 s for the class's empowered melee (what Q did). main.js: keydown starts a timer, readInput fires `melee` once when the hold is reached, keyup before that fires `quick`. The controls lists read Q and HOLD Q. The touch MELEE button is unchanged (the empowered melee). The real-time path could not be exercised in the harness (no frame loop there): the tap path was (keydown, keyup: the quick melee fired); the hold path is by reading.
- The Gunner's Concussive Blast: knock 900 -> 1900, lift 320 -> 420 (the Mage's is 1500, the Brawler's 1300; the Gunner's did not move anything far). Point Blank and Repulsor scale from it as before.
- The cast arm's end: the gnome's arm ended at the shoulder, which came into view at full reach. A plain run of the sleeve's cloth now carries on 170 units past the shoulder.
- The off forearm stood upright under the hand (under a pump or a handguard, on a fore grip): its elbow is now back, down and a little left of the wrist on every hold but the crank (EL), and the magazine-carrying hand's the same, so the forearm runs on from the hand at an angle.

## 191. Hands that hold things the way hands do; dry-magazine reload; the Iron Mule's belt
- The user: the left hand kept doing things palm up, "that's not how hands work... do some research". Researched: a magazine is gripped round its body with the base toward the heel of the hand and seated with the heel; a speedloader is held by its body with the muzzle tipped down; a shell is held in curled fingers along the gun and pushed in with the thumb.
- Rule from now on for every off-hand action: fingers wrapped round the object, thumb opposing, wrist on the arm's side of it. Never an open upturned palm.
- viewmodel.js: the carrying hand is now `fistParts` for everything. A round, shell, pair of shells or speedloader: a fist round its body along the bore, thumb on top, turned 40 degrees so the wrist is below-left (`up = [0, 0.64, -0.77]`). A magazine or cell: a fist round its lower half, palm on its left side, fingers round the front, thumb round the back (`axis [0,0,1], up [1,0,0]`). `carryQ` is identity; cupHandParts is no longer used for carrying. Carry elbow direction (-42,-48,30). Shell reloads now use the carry hand too.
- Revolver: the gun tips 20 degrees muzzle-down while the loader goes in.
- `dryMag()`: on an empty magazine the hand strips it, the empty one falls away (a clone pushed to flyers), the hand fetches a fresh one, brings it up canted, rocks it in and the heel of the hand slaps it home. A non-empty reload keeps the swap, with the rock-in and slap.
- guns.js: the Iron Mule's belt no longer floats beside the gun: nine linked rounds rise out of a slot in the box lid and curve into the feed tray.
- Tools: r177/reloads.py films all 55; r177/hands.py for close-ups. Judged from stills only.
- Still weak: the box (Iron Mule) and drum-top reloads use the resting hand, which reads as a blob at some moments; the boxing-glove mitt is lumpy.

## 192. Revolver: the loader is held over its end, back of the hand to the player
- The user: the hand "would hold it the opposite way (where the thumb is facing down and the back of the hand is facing the player)".
- hands.js `clawParts(r)`: the way a jar lid is taken. Palm behind the loader's tail facing forward, four fingers reaching forward round its rim (index lowest on the right, pinky upper left), thumb underneath, wrist out to the left. viewmodel.js uses it for `reload === 'revolver'`, with `magGrab` at the loader's tail and the carry elbow at (-60,-50,16) so the forearm comes in diagonally from the lower left.
- Judged from stills (r177/hands.py).

## 193. The hand's turn is chosen per action (researched), not one rule for all
- The user: remember the revolver lesson for the next guns, but "the overhand position should only apply to certain reloads. The pump shotgun loads from the bottom so it wouldn't make sense for that one. Do some research and see what hand position makes sense for each gun."
- THE RULE: before posing a hand, ask where the thing goes in and which side of it the hand must be on to push it there. The forearm always comes in diagonally from the lower left; never straight up at the camera. Check each hold in full-frame stills.
- By action (viewmodel.js, where the carry hand is built):
  - Revolver (speedloader into a swung-out cylinder): over the loader's end, back of the hand to the player, thumb underneath (`clawParts`).
  - Pump shotgun, port in the belly (`reload 'shell'`, no `gate`): the hand comes up from UNDERNEATH, shell lying in the curled fingers parallel to the receiver, thumb behind it pushing it up into the tube. `fistParts(.., [1,0,0], fr, [0,0.87,-0.5])`, default elbow.
  - Lever rifle, gate in the side (`gate` set): palm facing the receiver, thumb on top, round pressed in from the side. `fistParts(.., [1,0,0], fr, [0,0,-1])`, left elbow.
  - Break action, muzzle-loaded rockets and harpoons, a drum lifted off the top: OVERHAND, back of the hand to the player. `fistParts(.., [-1,0,0], fr, [0,0.7,0.7])`, left elbow. The drum is taken over the top of its rim.
  - Magazines and cells: a fist round the lower half, palm on the left side, fingers round the front.
  - Belt box: taken by its near left corner, palm on its left face; the cover is slapped shut palm-down.
- Trap hit again: a `//` comment added after `:` in a one-line ternary swallowed the else branch and the game hung on load. Use `/* */` mid-line.

## 194. Hand and wrist pass: the forearm carries on from the hand
- The user: the hand/wrist/arm "still reads as chunky shapes that aren't moving naturally (wrist still bends at a 90 degree angle instead of with the forearm)"; do another pass and keep the arms and hands the gnome's own.
- Cause: `fistParts` put the wrist behind the BACK of the hand, so the forearm left through the back of the hand at a right angle. Now the hand is laid out as a hand: knuckles up-and-behind the bar, the back of the hand running down to the heel, the wrist below the heel, and `arm` (returned with `wrist`) the direction the forearm leaves in, a little extended.
- viewmodel.js `fistFor(axis, elbow, palm, r)`: each carrying fist is turned so its own forearm runs toward the elbow, and the object lies obliquely in it (up to 31 degrees) as in a real grip. Elbows: EL_L (left, for overhand grips) and EL_D (below).
- Each frame the forearm points from the wrist toward a fixed elbow point (supportRest + elbow direction * 70), limited to 29 degrees away from the hand's own line (57 for the hand over a speedloader), so the forearm swings about the elbow as the hand travels.
- handMesh: knuckle and joint bulges cut to 3%, wider blends (kP 1.5, kFP 0.95) so the back of the hand is one smooth surface; the wrist stub's reach is an option (0.5 on the carry hand, so it no longer pokes through the gnome's wrist band). Cache key hmeshF.
- The sleeve, cuff and wrist band are still the gnome's own (gnomeForearm clones them from the character).
- Judged from stills. Not yet redone: the trigger hand and the resting off hand (gripHandParts) still have the older, lumpier finger build seen close up.

## 195. Hand pass, part two: every hand checked from all sides; dual-wield hand; lever rifle arm
- Turnarounds (r177/handturn.py) of the trigger hand and the resting left hand on a rifle, a crank gun (Thresher), a fore-grip gun (Stampede), a pistol (Copperhead) and a pump gun (Homesteader): with 194's smoother skin they read as hands and their wrists run into their forearms. No change needed.
- Dual Wield's left hand (dualOn) was still the old one-piece fist on a plain tapered sleeve. It is now the same skinned hand (handMesh) on the gnome's own sleeve, cuff and wrist band (gnomeForearm), the forearm carrying on from the hand.
- The lever rifle's loading arm filled the lower left of the screen: its elbow is lower and further back (EL_G), so the arm comes up steeply.

## 196. Loose ends: hold-Q verified, boxing gloves, cell guns checked
- Hold Q: `window.__readInput` (test mode only) and tests/r196/holdq.json. Read from the live frame loop: a 120 ms tap gives the quick melee only; a 500 ms hold gives the empowered melee once at about 220 ms and no quick melee on release.
- All 55 reloads filmed again (r177/reloads.py, no errors). The cell-fed guns all carry their cell under the gun, so the magazine grip is right for them; Old Faithful has no reload.
- Boxing gloves and mittens: wider blends (kF 2.4, kFP 1.8) so the glove is one rounded mitt, not a bag of fingers.
- handMesh: the palm bones are joined by a plain minimum (they share a start point); the empty-block skip is more cautious (reach + 1.7). Cache key hmeshI.
- Known and left: a pin-sized bright dot on the underside of the resting left hand's palm, seen only from below-left in the turnaround, never in first person. It is in the hand mesh itself (not a gun part, not the palm-bone join); cause not found.

## 197. Lighting study (nothing shipped; the switches are in the source, all off)
- The user wants the lighting improved drastically: research, then examples.
- Where we are (render.js toon shader): one sun direction, a two-tone band, a top-face boost, underside darkening, distance fog and the room grade. Lamps glow (uGlow) but light nothing; nothing casts a shadow; no bloom.
- Study switches added to render.js, default off: `G.lx` (x local lights, y sun shadows, z sky and ground bounce, w low mist and sun haze), `G.lxPos/lxCol` (8 lights), `G.shMap/shMat` (one sun shadow map). `window.__lxG` exposes G.
- Harness: tests/lx/lx.py with tests/lx/setup.js. It gathers glow instances as light sources, takes the 8 nearest, renders a sun depth map, and wraps g.render with a bloom pass (bright pass, two quarter-size blurs).
- Found: (1) lamp light is the big win, since nearly every place is night or indoors; (2) sun shadows only suit open-air places, indoors they just darken the room; (3) CORRECTED: the village ground and the gnomes do take lamp light (the first village test just had the lights' reach set too short); sun shadows did not show in the village, cause not looked into; (4) tiny glows (wall studs) must not count as lamps, lights need authored radius and strength; (5) bloom blows out big glowing surfaces (the pool), it needs a per-surface cap.
- The user: the first examples used maps no longer in the game (Main Street, the mine, the docks). Examples must come from the gnome village (map=6, villageRT.enter()) and Descent rooms only. tests/lx/vill.sh takes village before/after pairs: the square, the campfire (FIRE), the Jeweler by the forge, the home porch.

## 198. Lighting, part one (shipped): lamps light the world, glow, bounce, mist
- The user approved the village mock-ups ("want to implement all"), with one fix: the light by the wardrobe was too intense.
- lights.js: `Lights.record` is called from world.js AddInstance for every glowing instance (its true size from its bounding box). Sizes under 9 (studs) or over 340 (pools, lit walls), and dim colours, are not lights; glows within 110 units in one chunk are one light. Radius 240 + 7 x size (max 640), strength 0.24 + size/200 (max 0.5). `Lights.flash(p, color, rad, pow, dur)` for a muzzle flash (player.js, every shot) and explosions (fx.explosion). `Lights.update(world, cam)` each frame gives the shaders the 8 nearest to a point 320 ahead of the eye, from the shown chunk, fading out between 1700 and 2400 units so none pops.
- render.js: `LX_GLSL` / `LXU` shared chunk. `lxLocal(n, wp)`: two steps like the sun, with a soft ceiling so lamps cannot pile up to white. `lxBounce`: sky tint on up-faces in shade, ground warmth on undersides. Used by the toon material, blight.js (enemies) and body3d.js (creatures). Low mist and sun haze in the toon material. `G.lx` = (1, 0, 1, 0.6); y (sun shadows) stays off.
- post.js `Bloom`: the frame is drawn to a 4x multisampled target, bright parts (above 0.86) are blurred at 1/4 and 1/8 size and added back at 0.42 with a soft ceiling. `?glow=0` turns it off.
- Wardrobe fix: lower lamp strength ceiling, stronger soft ceiling on summed lamp light, higher glow threshold and lower glow strength. The white flare beside the wardrobe is the old halo sprite and was there before.
- Tests: tests/lx/ba.py (before/after pairs in the village or a Descent room). Regressions pass.
- Not done yet: rim light on enemies and gnomes; sun shadows for open-air places; lamp light on the gun and hands (the view model has its own scene); a settings switch for glow; frame-time measurement on real hardware (the harness is software-rendered).

## 199. Lighting, part two (shipped): sun shadows in the village, rim light, lamp light on the gun, settings
- shadow.js `SunShadow`: one 2048 depth map from the sun over 1500 units ahead of the eye, redrawn every other frame with a plain override material; sprites, lights, the sky and anything with `userData.noShadow` cast nothing. On only in the village (game.render). `top` (760): nothing higher casts, because the great canopy over Thimblewick would otherwise put the whole village in shade.
- THE RENDERER KEEPS DEPTH REVERSED (near 1, far 0; projection element [10] is positive). The first shadow tests showed nothing for that reason. `G.shRev` tells the shader which way to compare.
- Rim light (`lxRim` in LX_GLSL, `G.rim`): a bright edge on top of figures where they turn from the eye. On gnomes (character.js materials made with `rim: true`, which sets the LX_RIM define in toonMaterial), enemies (blight.js) and creatures (body3d.js). Not on walls and floors: at a grazing angle a whole flat face would light up.
- Gun and hands: lights.js works out what the lamps give at the eye and from which side (`G.lxEye`, `G.lxEyeDir`, view space); gunMaterial and vmClothMat add it, so the gun warms beside a fire and flashes with the muzzle.
- Settings, new LIGHTING group: Light glow (0 to 150%, 0 turns the pass off) and Sun shadows (On/Off).
- Tests: tests/lx/ba.py now switches all of it off for the "before" side. Regressions pass. Enemy shaders checked by spawning four beside a lamp in a Descent room.
- Not measured: frame time on real hardware. Not done: sun shadows received by enemies; Descent rooms have no open-sky flag, so none of them has sun shadows.

## 200. Surfaces: painted variation and the Blight's creep (shipped)
- The user asked whether texturing everything would give the game a stronger identity. Answer given: no; keep flat colour and hard light, and use a small set of surface treatments on purpose. The user: "I trust you, lets implement that."
- render.js toonMaterial `surface: true` (define LX_SURF; world.js gives it to every non-glowing world instance) and `G.surf` (x patches, y piece jitter, z Blight creep, w time):
  - Painted patches: two octaves of world-space noise cut into three steps, plus or minus 4.5% value. It is in world space, so it runs unbroken across the boxes that make up one wall.
  - Piece jitter: each small instance (longest side under about 120) is up to 4.5% lighter or darker than its neighbours, from a hash of its position. Big pieces are left alike so a wall built of several boxes shows no seams.
  - Blight creep: inside a slow noise mask, a dark damp stain in the strain's hue, a pale mould fringe, caps fruiting (cell pattern), and glowing veins that pulse (added after lighting, so they bloom). `G.blCap/blFlesh/blGlow` are the region's strain (strainRGB).
- game.render sets the creep: none in the village; in the Descent 0.22 at room 1 rising to 1 at room 20, eased; `game.noCreep` turns it off.
- Tests: tests/lx/ba.py takes a room number for Descent shots ("name@arena:dx,dz,h:room"). Regressions pass.
- NOT done from the plan: (1) painted detail on chosen hero surfaces (doors, shop fronts); (2) the gnomes' own motif language (carved and stitched trims); (3) lighter worn edges and darker bases, which need per-piece knowledge the shader does not have (stacked boxes would stripe).

## 201. Live and retired content set apart (CONTENT.md)
- The user: the game has only the new levels; the old CoD-zombies maps and Descent rooms are not in it, and old systems keep being pulled up and worked on. My lighting and surface examples (197 to 200) had been made in Main Street, the old mine, the docks and old Descent rooms: all retired.
- CONTENT.md at the repository root lists what is LIVE, PARKED and RETIRED. Read it first.
- main.js: the game always loads the Valley; a saved pick of an old map is ignored. A test build can still load one with `?test&map=N`.
- map_descent.js: the old rooms and their boss hall are no longer built (`?test&old=1` builds them). The world's first footing is the village. Lights recorded at load fell from 5590 to 616.
- Lighting and surfaces rechecked on live levels (tests/lx/ba.py "name@key"): sun shadows are on in every level under the open sky (arena H >= 2000) and off in the mine, caves, hold and catacombs; `SunShadow.top` is 1100 in levels. The Blight's creep goes by level number, 0.1 at level 1 to 0.6 at level 19 (it was garish at full strength on the Abbey's brickwork), with thinner veins and softer caps.
- tests/fl/wt.json moved to Bramble Farm (the old one kept as wt_old_rooms.json).
- Not done: the retired files are still in the bundle (they are tangled with shared code: see "Shared code" in CONTENT.md). Removing them from the build is a separate, careful job.

## 202. Sun shadows held still (the user: "the shadows seem to move when my character moves in the village")
- Two screenshots from the bridge into the village: the bridge all in shade in one, sunlit in the other.
- Causes, all in shadow.js: (1) tall casters were cut off with the shadow camera's near plane, which is square to the SUN, so the cut was a slanted plane that swept through trees and the arch as the eye moved; (2) the map was centred on a point ahead of where the eye LOOKED, so turning changed what was in it; (3) its height followed the eye, so climbing the bridge changed it; (4) the texel snapping did nothing (it rounded a point that was already on the axis).
- Now: the map is centred on the eye's position at a fixed ground level per place (`SunShadow.base`, from where the player stands on arriving, via game.shadowBase); it moves only in whole texels of its own grid; and the caster pass is a small shader that discards anything above `base + top` in world height.
- Test: tests/lx/shadow_steady.json reads the shadow at 169 fixed ground points round the village square from seven eye positions, headings and heights; the answers match but for one to four points on shadow edges (the probe reads the map at a quarter of its size).
- Seen on a phone: the artifact runs there with touch controls.

## 203. No edge to the shadows (the user: "I can see where the shadow render cutoff is in front of me in the distance")
- The one shadow map covered 1500 units round the player and stopped dead at its edge.
- shadow.js now keeps two maps (`CASC`): a close one (1500 units, redrawn every other frame) and a wide one (7000 units, every sixth frame), both centred on the player, snapped to their own grids and cut at the same world height. render.js `shLook` reads either; the close map hands over to the wide one between 80% and 98% of its half-width, and the wide one fades to no shadow over the same band at its own edge, far off in the haze.
- tests/lx/shadow_steady.json still passes; long views in Bramble Farm and Market Town show shadows running into the distance with no line.

## 204. Lamp flares were flat cards (the user: "the light here is flat and too bright... make sure all lights like this seem more natural")
- Screenshots of the Bramble & Bolt shop sign: a big white flare with a hard vertical streak. Every `World.Lamp` drew `GlowCross`: three large additive glow cards (160 to 520 units) fixed crosswise in the world at strength 0.55. From most sides you saw them as flat planes, and edge-on as a bright line; the new glow pass made them brighter still.
- world.js `_finishLamps`: no more GlowCross. Each lamp is now (1) a real light (`Lights.record`, so it lights the wall, sign and ground near it in steps) and (2) an entry in `world.halos`. The ground glow decal under a lamp went from 0.35 to 0.14.
- game.render draws one small soft halo per lamp (90 to 190 units, strength 0.32) that always faces the eye, fades out within 420 units so it is never a disc in your face, and fades with distance.
- This is every lamp in the village and in all levels (they all go through World.Lamp). Lights recorded at load: 616 to 714.
- Also 204, shadows at the start (the user: "when starting the game the shadows move to where they're supposed to be and you see it happen"): env.js eased the sun toward a place's own angle over several seconds, and the shadows slid with it. The sun is now set at once (the air's colours still ease). shadow.js also holds shadows back until the sun has stood still for a quarter of a second, then brings them up over half a second.
- With the sun at its true angle the village's dusk sun is low (my earlier village stills were all taken mid-ease, with the sun too high) and long shadows put most of the square in shade. In the village only things up to 420 units cast (`SunShadow.top`) and shadows are at 70% (`SunShadow.max`). Levels: 1100 and full.

## 205. Title logo redrawn
- The user: the gnome hat and the guns looked poorly designed, "with" looked bad, and the stroke on the text looked corny.
- `tools/logo/logo_svg.py`: the hat is now a tall soft gnome cap with a flopped, curled tip, a fold, a rolled brown brim and one bullet hole (a stitched patch was tried and dropped: with the hole it read as a pair of eyes). The revolvers are redrawn as single-action six-shooters (long barrel with ejector housing, fluted cylinder, hammer spur, trigger guard, plough-handle grip), larger, tilted, muzzles out, a curl of smoke each.
- "with" is set in the title's own lettering (Griffy, bone, slim ink line) instead of red script with a bone stroke.
- "Gnomes"/"Guns": the fat black outline, offset black copy and white inline are gone; a slim ink line and a narrow darker lower edge remain. Hatching fainter.
- Check with `lx/logo.py out` (logo alone on dark and mid-tone). Not seen on the live title screen in the harness (test mode skips the title).

## 206. Loading screen and bar
- `index.html`: `#loader`, a full-screen dark panel above everything with the logo (a copy of the title's SVG with its own ids, made by a small inline script so it shows while game.js is still downloading), a bar and a percentage. It fades out when `body.ready` is set. The old "Loading..." line on the title is gone.
- `main.js`: `progress(p, reset)` drives the bar from the real boot steps (fonts, atlas, parts, Blight, creature pack, then `game.onLoad` calls inside `Game.build`). `paint()` yields a frame so the bar draws between heavy steps. The flavour lines ("Shuffling the deck...", "Going down...", "Dealing a new hand...", "Walking home to Thimblewick...") are no longer shown; the same screen is used for the walk home and a restart. Only a load failure writes text.
- `Game.build` now really yields, so `game.built` is set at its end and the frame loop skips a game that isn't built (it crashed on `vm` otherwise).
- The bar cannot measure game.js downloading (it sits at its 3% start until the script runs), and during the world build it jumps rather than glides.
- Checked: boot to title without test mode, walk home from pause, dg0, hold, town.

## 207. Bosses tougher and less predictable; shield nerfed
- The user: the first boss (level 5) had too little health and was too predictable; shield is too strong.
- descent.js `BOSS_HP` 2.3..2.9 -> 3.7..4.3 (about +60%; the Brood Mother at level 5 on Normal: ~21k -> ~34k).
- enemies.js, between moves: footwork (`fw`: close, circle either way, back off, rush), re-chosen every 0.5 to 2 s by distance, instead of walking straight at the player. Rest between moves 1.1 to 3.3 s (was 2.0 to 3.2). A second move straight after the first can happen in act 1 too (22%). Each Valley boss borrows one extra move per fight from a shared pool (not the worm, not the twins).
- Shield (player.js): cap 60% -> 40% of max health (floor 45); shield from fighting 25% -> 15%, budget 2/s holding 6 (was 3/s, 9); shield on kill (ShieldRegen) 8% / 20% elite / 60% boss of its cap (was 12 / 30 / 100), now also held under the cap, and starts fading after 1.0 s (was 1.5); HeatShield 0.5 -> 0.35.
- Checked by sim only (boss moves, uses its moves, no errors). Not played.

## 208. Mods: every copy fits a gun; rank up from the socket
- The user: owning multiples of a mod should let them all be used; it was one gun per mod (NOTES 127). And ranking up a fitted mod meant scrolling to it in the drawer.
- meta.js: `modCopies(id)` = 1 + spares. `modHomes(id)` = guns it is on. A mod can be on as many guns as there are copies. `modHome(id, gun)` is now "the gun a copy would come off to fit it here" (null when a copy is free; prefers a gun outside the loadout); `modBlocked` when every copy is on a loadout gun. `toggleMod` moves one copy only. `recycleMod` only takes a copy that is not on a gun (`modFree`). Twice on one gun is still the Moss Ring only.
- mods_ui.js: each tag shows "Owned xN", a pip per copy (filled = in use) and the guns it is on; the button reads Equip / Unequip / Move from <gun> / All in use. Each fitted socket has its own Rank up button with the cost under it, a visible x for taking it off, and rank as n/10. Footer note rewritten.
- Test: `window.__modBench` (test builds). Checked: fit on two guns with 3 copies, move with 1 copy, recycle stops at the copies in use, socket rank-up.

## 209. Slopes are ground (the village bridge)
- The user: you slide up and down the village bridge. Two causes in player.js, both for every gentle slope, not only the bridge:
  1. Walking UP a slope the collision turns speed along it, so vel.y > 0, and `grounded` needed vel.y <= 1: the player was "in the air" all the way up (air control, slow to start, a 337-unit coast after letting go). Now a rise no faster than the slope accounts for counts as standing (not within 0.2 s of a jump, not launched).
  2. Standing still, the capsule was pushed out along the slope's normal every frame: 22 units of drift downhill in 3 s. On a slope with normal.y > 0.9 the player is now put where flat ground would have put them and set down on the surface (not sliding, dashing, stepping or against a wall).
- Measured on the bridge ramp (tests/r209): idle drift 22 -> 0; frames in the air walking up 28/28 -> 0; coast after letting go 337 -> 11 (down: 15). Jump height on the ramp equals flat (208).

## 210. Performance: villagers merged, automatic quality
- The user reported lag. Measured in the harness (tests/r210/perf.json; counts are real, timings are not, the harness renders in software): the village drew 1,517 calls and 2.5M triangles a frame, 2,212 and 3.7M with sun shadows. 13 villagers were ~1,250 of those calls: a gnome is ~94 meshes in ~34 materials and 105k to 143k triangles.
- character.js `compactCharacter(root)`: within each group of a rig (only groups are animated) the plain pieces are baked into one mesh per side, place and colour into the vertices (shared vertex-colour material). Glow, textured, see-through pieces and anything the rig names are left. Used for villagers (village.js), the title battle and teammates (net.js). Not the player's own first-person body, the locker or previews. Village: 1,517 -> 718 calls (2,212 -> 1,072 with shadows). Looks identical in before/after stills. Triangles unchanged.
- main.js governor (`PERF`, `perfTick`, `applyPerf`), Settings > Performance: Auto / Best looking / Fastest. Auto: under 45 fps for 2.5 s steps down a notch, 57+ for 25 s steps up; a step up undone within 20 s is not retried. Notches: 0 pixel ratio 1.5; 1 ratio 1.25 and shadow maps redrawn half as often; 2 ratio 1.0; 3 sun shadows off; 4 ratio 0.8 and glow off. Phones start at notch 1. Frames over 250 ms (hitches, loading) are ignored. Off in test builds unless `window.__perfTest`.
- Not done, would help next: the gnome's triangle count (a lower-detail build for villagers), merging the ~320 one-off world pieces in the village into chunks, 8 lights and 3-step noise per pixel in the world shader (a cheaper path for the low notches).

## 211. Cheap rings; the Gunner's sentry rebuilt; bosses scale a full share per extra player
- jewels.js: six cheap rings at the top of the Jeweler's list, made from 3 or 4 of the first four levels' materials for 250 to 300: Twig Band (+1 dash), Acorn Ring (+1 air jump), Pebble Ring (+15 max health), Tin Ring (+5% move speed), Thimble Ring (+8% reload speed), Button Ring (+10 armor). No perk; they are plain stats through `mods`. Two of the same can be worn if two are made. Icons: `tools/blender/jewel_icons.py` (new `band` shape; its piece pattern was stale and matched nothing, fixed) -> public/ui/items/r_*.webp.
- Boss health per extra player: +60% -> +100% each (descent.js, raid.js). It already scaled; the user asked for it, so it was not being felt.
- turret.js `Turret` (the Gunner's Sentry spell; the Engineer's is the ShoulderTurret, untouched): model rebuilt from boxes into a tripod machine gun: socket head, three two-part legs with clamps running to spiked feet, braces, pintle, brass traverse ring, yoke cheeks with trunnion caps, elevating wheel, receiver, spade grips, feed block, ammunition box and belt, water jacket with bands, muzzle booster, hooded sight (the light that goes red on a target).
- Mechanics: the gun pivots on the trunnion through its own axis (it was 6 above it); the muzzle point is the barrel's tip; it looks and aims from the trunnion (scaled with the turret, the twin is 0.8); it looks at the body, not the feet, for line of sight; pitch held to 50 up / 35 down; it fires only when the barrel is on the target in both axes (was yaw within 14 degrees, pitch ignored); idle it sweeps a 125 degree arc about where it last pointed instead of spinning round.
- Tools: tests/r211/turret.py (stills from all sides), tests/r211/mech.json (sweep arc, barrel on target at the first shot, muzzle at the tip, pitch limit).

## 212. Post-game leaderboard; the Intervention pierces 3
- content.json: Intervention `pierce` 2 -> 3. Everything else that adds pierce (mods, the sniper's aimed +2, tier 3) still adds on top (player.js sums them).
- Leaderboard: the numbers were already shared (presence `kl`, `dm`; Ghost.kills / Ghost.dmg) and drawn on the Tab screen (hud.drawLeaderboard), but not after a game. Now: a LEADERBOARD panel in the level-clear window (level_done.js `board`, refreshed while open since teammates' totals arrive a moment later) and the same board on the death screen (top right).
- Damage is now `Player.dmgAll`: everything dealDamage lands (guns, melee, spells, procs). It was the per-gun `runDmg` total, which left out anything not from a gun. Each player counts their own and shares it.
- Checked with two fake teammates (tests/r212/lb.json). Not checked with real players connected.

## 213. Co-op teammates get mods
- The user: co-op partners were not getting mods. Cause (player.js sporeDrop): nearly every mod comes from the level's one certain drop (NOTES 175), which waits for `g.killed` to pass a share of `g.toSpawn`. A teammate's game counts only the kills that are theirs (plus bosses) and is never given the horde's size, so the count was never reached; they were left with the 0.04% random roll. The level 1 tutorial drop had the same fault.
- Now a teammate (net.role 'client') goes by their own kills: the certain mod drops at a kill between their 4th and 15th; the tutorial mod at their 6th. The host and solo play are unchanged.
- `Player.guarMod()`, called from `Game.levelComplete` for everyone: if the certain mod never dropped (few kills, a fast clear), it is handed over at the clear.
- Checked by setting the role to client in the harness (tests/r213/coopmods.json): dropped at kill 11, fallback grants once. Not checked with two real players.

## 214. Oddity guns fixed; frog hooks; co-op: a real two-player test, revive, spectate, fair credit
- A TWO-PLAYER HARNESS: `python3 mp/duo.py <scenario.py>` opens a host page and a teammate page joined through a fake PeerJS over a BroadcastChannel (peernet.js already takes `window.__PeerCtor`). All of net.js runs for real. Scenarios (Python: H(js), C(js), tick(n, hin, cin), shot, say): mp/duo_kills.py, duo_revive_hold.py, duo_revive_spectate.py, duo_level.py. It sets `__dmhHold` on both pages: the live frame loop would otherwise step the games as well, with nothing held. Use this for every co-op change from now on.
- TEST BUILDS UNLOCK EVERYTHING (`Meta.setUnlockAll(TEST)`), which hid the next bug from every test. Call `__metaOff()` first to see what a player sees.
- Oddity guns (signatures2.js: Come-Back Kid, Old Faithful, Bullwhip, Sawbones, House Edge and 16 more): their signature IS how they fire and feed, but `sigOf` only turned a signature on once the gun was evolved at level 30 (NOTES 116). Before that the five with no ammunition fired once and stood at 0/0 for good; the rest threw a plain projectile. `sigOf` now always returns an oddity's signature (`sigCore(name)`); the Lectern and mods screen say so. Check: tests/r214/odd.json (shots and ammo each second), allguns.json.
- Hooks (traits.js; the Fen's Bogwater Toadstool, and Bullfrog, Deckhand, Angler, Diver, Lurker): every enemy hooked on its own 7 s clock, so a pack chained them. Now one hook at a time per player with 6 s between any two (`P.hookFreeT`), each enemy's own wait x1.6 and uneven, first hook 5 to 10 s after it sees you (was 3 to 6), wind-up 0.8 s (0.55), a dash at the moment it lands slips it, pull 900 (1250), damage 20% of its hit (40%).
- Revive: it needed F held (`useHeld: keys.has('KeyF')`), which a phone or pad cannot do, and the toast said E. Now standing within 260 of a downed teammate gets them up in 3 s, no key. Verified both ways in the harness.
- Spectating: bled out with a teammate alive, `net.spec` is a live teammate (fire, jump or next moves on); player.updateCamera puts the camera behind and above them (pulled in by walls, eased) and moves you with them; hud shows SPECTATING <name> with their health instead of the death screen; blood is cleared from the lens.
- Why the host got ahead (measured with duo_level.py): (1) a level's five stretches were counted only on the host (off spawned/toSpawn), so the host got 5 class-level credits a level, class spells coming up and refreshed drop caps, a teammate 1 and none; descent.sync now walks a teammate through the same stretches off the host's stage number: 5 and 5. (2) a burn or bleed set by a teammate killed for the host (`netKiller` was reset by each tick); `dotPeer` keeps it theirs. (3) the level's certain mod (NOTES 213). Direct kills were already even (duo_kills.py: 20 kills each, same spores and gun xp).

## 215. Classes: clean swap, Mage scaling, the five older classes brought in; Lectern sells basic mods
- Class swap: `Player.classSpells` only ever ADDED a class spell, so a Gunner who switched to a Mage kept Sentry on key 2 until the Mage's own second spell opened. It now tracks what it gave (`clsGiven`) and takes out any class spell that is not this class's or not opened yet.
- Fireball: 2.5 -> 4.2 x spell power, radius 260 -> 320, burn 0.35 -> 0.6 x, cooldown 6 -> 5 s; Triple volley 1.1 -> 1.8 x each; the Comet's burst 2.5 -> 4.2 x.
- Mage spell power: +5 per class level (others +3) and +12 for every level of power past the first of the level being played (level 1: 30, the Fen: 90, level 12: 162, level 19: 246 at class level 1). Other classes unchanged.
- The five older classes (Gunslinger, Brawler, Engineer, Sniper, Bomber) could not be opened at all (they waited on a rescue the Valley does not have) and predated class spells. Now: `CLASS_AT` opens them by clearing levels 7, 9, 11, 13, 15 (Mage stays 5); each has its four spells on 1 to 4 at class levels 1/3/5/8 (the spells written for it in spells.js); F abilities and numbers kept; kit text rewritten. Brawler: blades are off (FEAT.melee), so +30% melee damage / +15% swing speed became +20% damage close by (CloseDamage) and +10 armor; the mystery box line is gone. Engineer: workbench line gone. The lobby shows every class, locked ones say which level opens them.
- Check: tests/r214/classes.json takes each class to level 8, casts all four spells and uses F in a live level: no errors. Not played by hand; their balance against the Gunner and Mage is untested.
- Lectern: BASIC MODS box sells Weapon Damage, Fire Rate, Reload Speed, Magazine Size, Crit Chance at 750 spores a copy (`Meta.buyMod`, mods.js SHOP_MODS). A first copy if you have none, otherwise a spare for another gun. The Lectern opens with level 4.

## 216. Nightmare statue everywhere; second ammo box; named elites with a bar; boss bar rebound in co-op
- descent.js: the Nightmare statue stands on every level (it needed the level cleared once) at a random open, reachable spot (`spotRandom`: 900 from the way in, 800 from the way out, 500 from the ammo box; `openAt` checks the walking grid and the horde's distance field). A second ammo box stands by the way out (`spotNear` on rings about the exit, the side nearest the middle). Both boxes share the player's own 90 s wait. Checked on all 19 levels (tests/r216/statue.json).
- Elites (enemies.js): 40% more health, 30% harder hits. Each has a name (`eliteName`, from the enemy id the whole party shares, so everyone sees the same one). hud.drawElite: a smaller boss-style bar with the name, ELITE/CHAMPION + kind + affixes, health and shield; it shows the elite last hurt by anyone, else the nearest within 1800; it sits under the boss bar when a boss is up.
- THE REBOUND (net.js): the host sent enemy health as a percentage of ITS maximum; a teammate's copy was built with its own maximum (no boss x3.7, no party scaling, no champion x1.5). A teammate's shot took full damage off the smaller copy and the host's percentage put it back 0.6 s later. The host now sends the real maximum (state row [10]) and health in 0.1% steps; the copy takes it. Measured in mp/duo_bossbar.py: both sides 67,869; a 5% hit shows 0.95 and settles on the host's figure, no climb. Also: the flags field was capped at 3, so the champion flag never reached a teammate (now 7).

## 217. Spell mods (Mage's four spells, Gunner's Sentry)
- mods.js: 14 mods with `spell` and `cls`: Mage: Fireball Wide Blast (+6% blast size a rank), Long Burn (+12% burn time), Hot Burn (+10% burn damage); Bubble Size (+6%), Duration (+8%), Knockback (+10%); Storm Forking (+0.3 jumps a rank, a fraction is a chance), Stunning (+3% a bolt stuns 1.2 s); Wild Magic Duration (+5%), Power (+8% damage). Gunner: Sentry Fire / Frost / Barbed / Shock Rounds (6% + 3% a rank for a Sentry hit to set that element off as a gun's would; `Player.sentryElems`).
- They drop only while playing that class (`dropPool(cls)` replaces MODS in the three drop rolls) and fit the class's SPELL SOCKETS, apart from its character sockets: `SPELL_SLOT_AT` [1, 3, 5, 8] (they open with the class's spells), `Meta.spellModsOn / toggleSpellMod`, save key `modsSpell`. Ranks cost spores like any mod. Mods screen: a "<Class> spells" page under YOU (`gun === '@spells'`).
- Hooks: spellrun.js fireBurst (the Fireball's own burst), bubble go/tick, stormHit, wildmagic go and its hit; turret.js Turret.fire. Stats added to data.js STATS.
- Pictures: none of their own yet; mod_art.js ART_OF borrows the nearest general mod's picture in the spell's colour.
- Check: tests/r217/spellmods.json (sockets, wrong-class refused, stats at rank 10, every spell cast with them on, 41 Sentry element procs in 8 s with all four at rank 10).
- Not done: variants (Triple Fireball, Comet, Ball Lightning, Prism) take the mods only where they share the code above (the Comet's burst and Triple do; Ball Lightning and Prism's beam do not take Forking/Stunning; Prism takes Power).

## 218. Jewellery reordered by strength (the user's list)
- Effects moved between pieces; names, costs and materials stay. Copper Band (levels 1-4) <-> Brass Ring (9-12): the Copper Band now has the swap effect, the Brass Ring has full-rate bounce procs. Moss Ring (5-8) <-> Crystal Ring (13-16): Moss gives a crit its round back, Crystal lets a gun hold one mod twice (UI text says Crystal Ring now). Vale Amulet (1-4) <-> Rot Amulet (17-19): Vale takes 0.5 s off Q a kill, Rot takes time off spell cooldowns on spell kills.
- Altered: swap effect: an EMPTY gun you swap to comes up with one round from its reserve (was a full reload). Lantern Ring: the reload on a cast, once every 15 s. Spell-kill cooldown: 0.5 s a kill (was 1). Works Amulet: rounds back by magazine size, one for every 15 it holds, the remainder a chance (Intervention 0.31 a kill, Quarter Horse 0.94, Copperhead 1.77, Iron Mule 6.65; it was 2 for every gun).
- A player already wearing one of the swapped pieces now has its new effect.

## 219. A warning for mods that do nothing on a gun
- The user's rulings: the "one mod twice" ring never applies to spell mods (it already cannot: spell mods are not gun mods); Bounce and Penetration do nothing on guns that fire no bullets, and Split/Size are not to be converted on beams and flames; warn when someone fits a mod that does nothing; Fire Rate shortens the Intervention's bolt cycle (it already does: 13 shots in 12 s plain, 21 with +60%).
- modfit.js `modNote(id, W)`: '' if the mod works, else a reason. Rules from the firing code: Bullet Bounce only on Hitscan guns or a signature that reads Ricochet; Projectile Speed only on things that fly (Rocket, Plasma, Grenade, Saw, or a signature that calls fireProjectile); an oddity with its own `fire` takes Penetration / Split Shot / Projectile Size only if its code uses them (read from the function's text at run time). tests/r219/modfit.json lists what is flagged on all 55 guns.
- mods_ui.js: a red "Does nothing on this gun" strip with the reason on the mod's tag, the button reads "Equip anyway", and a fitted one carries a red ! on its socket.
- FOUND, not changed: Split Shot and Projectile Size DO work on the Frostbite Beam and Hellfire Hose today (extra streams at half damage; a wider hit), so they are not flagged. Asked the user whether to switch them off there.

## 220. Gunslinger's golden revolver; Sentry mods removed
- viewmodel.js `spellGun(name, secs)` / `tickSpellGun`: for a few seconds the hand holds the named gun in its gold finish (buildGun's mastered palette) instead of the carried one, then the real gun comes back with the usual draw. A real swap ends it.
- Fan the Hammer and High Noon draw the golden revolver (the Saloon Six model): each shot plays the gun's own fire animation and leaves its muzzle; firing your own gun is held off until it is put away. High Noon marks 10 (was 6), 16 upgraded (was 12). Damage unchanged (a share of the level's enemy health, no ammunition).
- The four Sentry element mods are gone (mods.js, mod_art.js, the turret hook): only the Mage's spells are modded for now. A save that had them keeps the rank but it is not shown or used.
- Tool: tests/r220/cls_stills.py <out> <class> "<slot>:<ms>,..." films any class's spells in first person in front of a frozen crowd.

## 221. Brawler: saw blades and a katana
- Whirlwind (spellrun.js `M.saws`, FX.whirlwind): three toothed saw blades ride a ring about you for 3 s (3.6 s upgraded, wider ring) instead of you spinning. Each blade is one extruded 16-tooth outline with a red band, a ground face, a brass hub and a streak behind it; they swing out at the start and fold in at the end, and throw sparks on hits. You keep your gun and can shoot throughout. Damage per tick is unchanged.
- Bloodrage is now a spell you cast (was a passive at half health): you draw the katana for 8 s (10 s upgraded). Fire swings, hold aim to wind up. `Player.setWield(on, force)`: a spell may put a blade in your hand though melee is off in the game. The x2 / x3 damage and the 2% heal per landed swing still read the same buff. Cooldown 30 / 20 s.
- Check: tests/r221_rage.json (cast, 8 swings land for 8241 on a held target, the gun is back when it ends).

## 222. Engineer: Tesla arm and Orbital Ray
- Tesla Coil: a two-jointed brass arm unfolds from the left shoulder (`M.teslaArm`, a child of the camera) and its coil zaps 3 (5) enemies within 780 of you every second for 8 s (12 s). It unfolds with a small overshoot, sways, kicks on each discharge and folds away. It no longer drops a coil that stays behind.
- Orbital Ray replaces Hornet Swarm on key 4 (class level 8): mark the ground you aim at (up to 3000 away); a ring closes on it for 0.9 s, then a beam burns a 240 (300) radius for 2.4 s (3.2 s): 0.75 of level enemy health every 0.2 s plus a burn, and a burst of 2x as it shuts. Cooldown 45 / 35 s. `M.orbital`, FX.orbital. Hornet Swarm's code is still in the file, unused.

## 223. Sniper: hook on a key, Vortex Rift, Chopper Gunner
- These three were asked for after the Engineer's with no class named; they are on the Sniper (the class that owns the hook).
- Grappling Hook replaces Snare Trap on key 1 (F still fires it). A second press lets go with a jump. Upgraded: the hook recharges 40% sooner.
- Vortex Rift replaces Eagle Eye on key 2: where you aim, up to 5 (8) non-boss enemies within 760 (900) are dragged into single file running away from you, spaced by their own size, and held 3 s (4 s); it hurts them as it shuts. `M.rift`: a ragged tear along the row with a small cross tear and a ground ring at each place. Cooldown 20 / 14 s. On a teammate's screen in co-op the enemies are stunned but only the host moves them.
- Chopper Gunner replaces Rail Shot on key 4: 8 s riding a gunship that circles 1050 over where you stood; hold fire for a round every 0.08 s, each a 150 (190) blast. You take no damage (`P.chop` in receiveDamage), your body stays put, and enemies chase the helicopter's shadow (the Decoy's `lure`). Cooldown 120 s. The camera flies up from your eyes and back; your view direction is restored. hud.drawChopper is the sight and timer. As a co-op teammate you are immune, but the host's enemies may still walk to your body.
- Snare Trap, Eagle Eye and Rail Shot code is still in the file, unused.
- Tool: r220/cls_stills.py takes EXT="back,up,side[,ahead,height]" for an outside camera, FIRE=1 to hold fire, HELI="x,y,z" to film the gunship.
- Not tested: balance of any of these in a real fight; sound (cannot hear it); how teammates see these spells (they are drawn on the caster's screen).

## 224. Katana grip; Tesla arm and gunship rebuilt
- Katana (viewmodel.js): the two fists overlapped and sat over the guard and the foot of the blade, so the blade seemed to grow out of the hand. The hilt is longer (7.6), the sword slides down so the guard sits on top of the right fist (`mTwoDrop` 1.55 for the katana), and the left fist closes below the right (-3.4). The blade is longer (16 segments) and a little wider.
- Tesla arm (`M.teslaArm`): rebuilt (turntable, twin rails with a piston, bolted elbow, copper-wound forearm, a coil head with insulator discs, winding, brass ring, ball and three prongs). A third smaller (scale 0.33), low in the left corner, leaning further forward. Its bolts start 110 ahead of the coil: drawn at the eye they whited out the view.
- Gunship (`M.chopper`): rebuilt with rounded hull parts, glazed nose with frame bars, tapering boom, engine pack with exhausts, four-blade rotor with yellow tips, tail rotor, stub wings with rocket pods, skids, six-barrel chin gun, lamps.
- Gunner sight (hud.drawChopper): green wash with scan lines, corner frame, heading tape, a bracket on every enemy in view, a reticle that spreads while firing, readouts, the time left as a bar that turns yellow under 2 s.
- A mid-line `//` comment swallowed the rest of FX.tesla.go during this batch; caught by the build. Tool: NOHUD=1 on r220/cls_stills.py.

## 225. Katana hands and arms
- The arm was built thick end first: the forearm and upper arm cylinders had their wide end at the hand (wrist wider than the elbow, and wider than the fist), and the forearm ran on into the middle of the fist. Both are turned round, slimmer (wrist 0.6, elbow 1.05, shoulder 1.5), 18-sided, and the forearm stops at the wrist with the cuff on it. The left arm matches.
- Fists: a rounded back of the hand (was a box), a knuckle on each finger, a smaller wrist; a little larger (1.12 / 1.08).
- Rest pose: the right arm comes in from the right and the blade stands nearly upright, so both fists show one under the other, each with its own arm. Before, the view ran straight down the right forearm and the left hand hid behind it.
- Checked in stills at rest and at three points of each of the three swings (tests: `__mFreeze`).

## 226. Katana held in real hands
- The melee fists were a stack of four rings with a ball behind them. They are now the sculpted hand the guns are held with (hands.js `fistParts` + `handMesh`): four jointed fingers round the hilt, a thumb, the back of the hand, and a wrist that runs on toward the forearm. The right hand is the same hand mirrored.
- Both forearms are strung each frame from elbow to that hand's wrist (`meleeArm2` now does the right arm too), so arm, cuff and hand always meet.
- LEARNED: the hand builder's axes come out as (y, z, -x) of what you pass in, and it builds a left hand. Pass a bar along [0,0,1] with up [1,0,0] to get a fist round the local Y axis with the wrist toward +Z. `window.__fist` (tests) exposes the builder; /tmp-style check: render it alone with axes before using it anywhere new.
- Checked in stills at rest and through the three swings.

## 227. Katana: edge out, hands that turn with the arms
- At rest the cutting edge faces out, away from you (shaft turn pi/2), with the spine and the curve toward you; it faced sideways. The turn of the blade in the hand between rest and each cut is eased (`mFlip`); it snapped.
- `meleeAim(F, elbow)`: every frame each fist is rolled round the hilt so its wrist faces its own elbow, and tipped up to 0.4 rad toward it, eased. The forearm now always leaves in the line of the wrist and what is left is an ordinary wrist bend. Before, the fist was fixed to the sword and the forearm met it at whatever angle the swing gave.
- Checked in stills: rest and four points of the swing.

## 228. Behemoth levels; the Mother Mold reworked and rebuilt
- A BEHEMOTH LEVEL is a level that is only a raid-style fight. One follows each boss level that has one built. Today: level 6, The Hollow Deep, the Mother Mold (the raid that was parked). Three more are to come (after the bosses at old levels 10, 15 and 19).
- NUMBERING (meta.js): `BEH_AFTER` lists the boss levels (in the old 1-19 numbers) that have a Behemoth level; `LV(old)` gives a place's number today. CLASS_AT, UNLOCK_AT, the level armory rewards and the level achievements are written in old numbers and passed through LV(), so they follow the same places. A save records the BEH_AFTER it was written with (S.levels.beh) and load() renumbers cleared / pick / lvCleared / nmBest when it differs: cleared 5 stays 5 (the Behemoth is next), 6 becomes 7, 12 becomes 13. ADD A BEHEMOTH by adding its `after` to BEH_AFTER and a DEST_DEFS entry; the migration is the same code.
- levels.js: the table is the 19 places with a Behemoth entry spliced in after its boss level (`behemoth`, `foe`, same region and power as that boss level). `power` keeps the old 1-19 scale.
- dest.js / dest_behemoth.js: `pit` (The Hollow Deep) is a destination whose builder stands the old raid island (descent_rooms.js craftRaid) on open ground, closes the dark on the walking grid, and puts the way in on the causeway.
- descent.js: `isRaid()`; a Behemoth level makes the Raid, starts it after 2.2 s, counts as a boss level for clearing, and skips the horde, the sector, the statue and the second ammo box. The cage / machine prize belonged to the old run and is off in levels.
- THE MOTHER MOLD'S ATTACKS (raid.js): a slam now warns for 1.3 s (was 2.1) and comes every 2.1-3.9 s (was 3.2-6.2); new moves: a one-two (second slam where you would run) and a drag (a hand pulled across the island along a line of marks). The arm whips up, hangs, comes down in 0.2 s and is back in under a second. Her kneel and head turn are quicker.
- THE GAZE was a beam that hopped from mark to mark every 0.11 s. `track()` now gives one point that is on each mark as it goes off and glides between them (worked out from the marks alone, so a teammate sees the same); marks are 220 apart and 0.058 s apart; the beam has a sleeve, a burning point with a ring on the floor, sparks, and a faint band along the path to come.
- THE MODEL is rebuilt in code as a fungus the size of a hill (fluted stalk and skirt, cracked dark chest open on the heart with gill-blades across it, bracket-fungus shoulders, a long pale face under a great warted cap with a veil, arms of three twisted roots with knots at the joints and shelf fungus along them, hands with four clawed fingers and a thumb). king.json (6.7 MB) and its loader are gone.
- THE LIMBS: the old sculpt's bones were longer than the arm they were fitted to, so the upper arm stuck out past the elbow, and the hands hung short of what they were reaching for. Every piece is now built to its exact length; the wrist sits exactly a hand's length from where the fingertips land, back and up by how flat the hand lies (`A.flat`: a hanging claw when raised, palm on the floor at impact, resting on the island's lip at rest); pieces are turned with a chosen side up instead of by the shortest turn, which let them roll about their own length.
- Tests: tests/r228_beh.json (the table, entering level 6), r228_flow.json (open the heart, kill it, level 6 clears, 7 opens), r228_mig.json (save renumbering), mp/duo_behemoth.py (two players: same phases, teammate's damage counts, both clear).
- Not done: her fight has not been played by hand; balance of the faster attacks is a guess. The lobby picture for level 6 is a still of her.

### Plan for the next three Behemoths (not built yet)
- Order and place: after old level 10 (Market Town, the Works): THE HIVE MIND (raid_designs.md 3, with its revisions: a cut Node stays dead 12 s, 15 s solo; the Brain drops when all five are down at once; five pips with timers on the bar). After old level 15 (the Old Hold, Under the Hill): THE DROWNED BELL (design 2, revised). After old level 19 (the Weeping Garden, the Rot): THE GRAFT SISTERS (design 5, revised) or the Choir of Rot (design 1).
- How to add one (all found while doing 228): add its `after` to meta.js BEH_AFTER; a DEST_DEFS entry with `behemoth: '<id>'`, `foe`, `after`, hx/hy/H and a dark `air`; a builder in dest_behemoth.js (flat ground at z = 0; a "chasm" is paint plus a `walkable(x, y)` test and a throw-back, as raid.js does for the island; close the dark with GM._navBlock); a fight class with the same shape as raid.js Raid (constructor(g, D), build, tick, begin, state, sync, dispose, root, `arena`), chosen in descent.js arrive() by `this.level.behemoth` (today it always makes Raid); a boss row in content.json with `raid: true` is found by `DATA.bosses.findIndex((b) => b.raid)`: give each fight its own row and find it by name.
- A thing players shoot that must stay put (the heart, a Node) is an enemy with `E.raidHeart = (dt) => {...}` (enemies.js 341: it is not moved or thought for), its own look drawn by the fight; `E.finalInv = 999` makes it immune; `E.raidImmune`, `E.raidSay`, `E.raidClock` drive the boss bar (hud.js 782-798).
- Everything dangerous is a hazard (g.hazards.marker / ring), so teammates see it; anything drawn from hazards works on every machine (see `track()`).
- Film with /tmp-style scripts like tests/r228_*.json: set `window.__cam` through a wrapped g.render; note that un-holding the game for a still lets it run on about half a second.

## 229. Solid clouds for explosions, smoke and dust
- The orange and grey puffs were flat sprites (FX_Puff, FX_Smoke) and looked pasted on now the world is modelled and lit. fx.js `Puffs`: one instanced mesh of a round cumulus (five merged balls, shaded in three bands by facing: lit top, mid sides, dark underside). A puff swells in the first 14% of its life, drifts, turns, and shrinks to nothing over the last 45% instead of fading. Up to 260 at once.
- `Fx.add` sends anything that asks for FX_Puff or FX_Smoke there, with its own motion and colours, so explosions, dust, quakes, puffs and mists all changed at once. Decals that use the puff picture (sap splats) are unchanged.
- `explosion()`: a knot of hot lumps (white-yellow to orange, 0.3-0.5 s) and smoke lumps that roll up out of it and darken (0.7-1.15 s).
- Check: tests/r229_boom.json films an explosion, dust and a puff over a second.

## 230. The second Behemoth: the Hive Mind (level 12, The Root Web)
- meta.js BEH_AFTER = [5, 10]: the level after the Market Town boss is now a Behemoth level, and every later level moved up one more (saves renumber on load, tests/r230_mig.json).
- THE PLACE (dest_behemoth.js buildWeb, layout in hive.js WEB / PODS / walkable): a round island in the middle and five in a ring, each joined to the middle and to its neighbours by a root bridge, over the dark; a causeway in to the north island. The dark is paint: hive.js throws back whoever steps off (a quarter of your health).
- THE FIGHT (hive.js Hive, same shape as raid.js; descent.js FIGHTS picks it by the level's `behemoth`):
  - The Brain hangs over the middle, immune, tied to a Node on each island by a lit cable. A Node is an enemy that stays put (about four ordinary enemies' health, more with more players). Cut, it grows back in 12 s (15 s alone); the ring at its foot is the clock. All five cut at once and the Brain falls: 20 s of damage, its three eyes open. Then it lifts and the Nodes regrow.
  - Its moves: a tendril lashed along the bridge at someone (a line of marks, 1.15 s then one every 0.07 s); spikes under a whole island (2.5 s to get off); a pulse round itself while it is down (2.4 s: step back onto a bridge); adds from the level's roster.
  - The Infection: every 30 s (15 s in the final stand) one player is marked with a 15 s fuse. Standing in one of the two Bloom pools takes it off; if the fuse runs out it bursts on them and three adds come. The pools move each cycle.
  - Under 12.5% it tears loose and drifts from island to island: the final stand, 35 s. An 8 minute clock over the whole fight.
- THE MODEL (built in code): a brain of sixteen fat folds over a dark core with lit fissures, a cleft between its lobes, three puckered eye pits, a ragged gilled frill, eight knotted tendrils that sway (and splay when it is down), four tendons up into the dark while it hangs. Nodes: roots gripping the island, a ribbed stalk, a striped sac with a lit core, a collar of petals, a horn the cable holds; a stump when cut.
- content.json: a boss row "The Hive Mind" (raid: true); each fight finds its own row by name.
- Tests: tests/r230_flow.json (cut two, they grow back; cut five, it falls; damage; lift; lash, spikes and infection all lay hazards; a pool cleanses; level 12 clears), r230_final.json (the final stand drifts and wipes on its clock), mp/duo_hive.py (two players: same phases, the teammate cuts a node and hurts the brain, both clear).
- Not done: not played by hand, so node health, the regrow window and the damage of its moves are guesses. With 3+ players the design's "two nodes light at once" is not in. Remaining: the Drowned Bell (after old level 15) and the last one (after old level 19).

## 231. The third Behemoth: the Drowned Bell (level 18, The Drowned Cistern)
- meta.js BEH_AFTER = [5, 10, 15]: the level after the Old Hold's boss is a Behemoth level; later levels move up one more (saves renumber on load).
- THE PLACE (dest_behemoth.js buildCistern, layout in bell.js CIS / PLATS / dryAt): a round brick tank with arched bays and pipes, a paved floor with a drain under a dais, six platform stumps in a ring, a landing by the north wall with a pier to the nearest platform. A real wall, so no throw-back. The water, the platforms' tops, the valves and the bell belong to the fight because they move.
- THE FIGHT (bell.js Bell):
  - Rot-water covers the floor: standing in it costs about 3.5% of your health every half second and slows you (each player's own machine sees to it). Platforms, the dais and the landing are dry.
  - Three platforms carry a valve. Standing on one turns it in 8 s (two players, 4 s). Each third of the valves is a third of the water. All three: the cistern is dry, the Leviathan is stranded and thrashes (rings to jump), and the bell can be shot (an enemy hung where the bell is). The note stuns it: 22 s with its gills open. Then the valves spin back and the water rises over 6 s.
  - Its moves: its head and neck rear up out of the ring and come down on a platform (2.3 s warning), which is broken into the water for 10 s (one at a time; a valve on it cannot be turned meanwhile); its lantern sweeps one gliding beam across the cistern; leeches from the level's roster.
  - Under 12.5%: the water is gone and it coils round the bell: the final stand, 35 s, tail rings and a slam at someone.
- THE MODEL (in code): an eel of eleven joints 400 apart that follows a spine worked out from what it is doing (swimming the ring with its plates breaking the water, rearing for a slam, laid out stunned, coiled), each piece turned along the spine and rolled a little: a plated head with a hung jaw of teeth, eye-spots, a frill of fin-rays and a lure on a stalk; segments of pale flesh with three shelf-fungus plates each, fins on some; a fan tail; six gills that light and swell when it is stunned. A bronze bell with a green lip and a clapper that swings when rung; valve wheels that lean like a ship's and turn; ticks round the platform that fill as the valve turns.
- content.json: boss row "The Drowned Bell".
- Tests: tests/r231_flow.json (the water hurts, a valve turns in 8 s, a slam breaks a platform and it comes back, the lantern lays 32 marks, three valves dry it, the bell stuns it, damage, flood, final stand, level 18 clears), mp/duo_bell.py (two players turn a valve in 4 s, the teammate rings the bell and hurts it, both clear).
- Not done: not played by hand; water damage, valve time and its hits are guesses. The design's "damage pauses a valve" is not in. One left: the Weeping Garden's (after old level 19).

## 233. The Drowned Bell's Leviathan: a new head and face, a jaw that opens, a sail
The user: "The third behemoth needs a much better model- and the head and face needs a lot of work."
- `bell.js` `headMesh` rebuilt: a long wedge skull that narrows to a hooked snout, striped and mottled plates on top, pale lip, brow ridges over deep sockets, cheek plates, a horn swept back over each brow, a crest of plates and spines, a seven-ray fan fin behind each cheek, needle teeth round the upper lip, nostrils, the lure stalk from the brow.
- New `jawMesh`, its own piece hinged under the skull: slack and breathing at rest, gaping when it rears to slam and while it thrashes, hanging open when stunned. A glow in the throat grows as the jaw opens.
- Eyes are now real: a yellow slit-pupil eye in each socket (turns red in the final coil, dims when stunned).
- Each body segment has a sail of spines and skin down its back and a line of pale lights along each flank.
- Checked by stills from the front, three-quarter, side and behind, stunned on the floor and swimming. The rearing pose was not filmed (camera ended in a wall). Flow and two-player tests unchanged.

## 234. The fourth Behemoth: the Graft Sisters, level 23 (The Split Garden)
- `sisters.js` (class `Sisters`, `GRV`, `riftAt`), arena `buildGrove` in `dest_behemoth.js`, `DEST_DEFS` key `grove` (`behemoth: 'sisters'`, after 19), `BEH_AFTER = [5, 10, 15, 19]` (the save migration renumbers as before), `FIGHTS.sisters`, `LEVEL_LINE.grove`, lobby picture `ui/levels/grove.webp`, boss rows "Sister Bloom" and "Sister Wither" in content.json.
- The place: a walled garden cut north to south by a rift of thorns; Rose Grove west, Ash Grove east, one bridge in the middle, open ground round both ends. The rift is solid and throws back anyone who gets into it.
- The rule: each Sister is hurt only from her twin's grove (Bloom from the east, Wither from the west). It is judged on the shooter's machine: each machine sets `raidImmune` from where its own player stands, and `takeHit` lets a teammate's hit through on the host when the enemy has `sideGuard` (enemies.js; net.js marks such hits with `_netHit`).
- Under 25% a Sister shields (and cannot go under 15%) until her twin is under 25% too. Then they meet on the bridge for 20 s: both can be hurt from anywhere and their health is shared evenly, so they die together. If they live, they heal to 34%, part, and attack 25% faster each time. 8 minutes to the wipe.
- Moves. Bloom: thorns under you with a ring of five a beat later; three blood-blossoms that burst three times each. Wither: three walls of ash across her grove with one gap; a ring of ash from where she stands. Each goes for players in her own grove. Adds trickle in as in the other fights.
- Models, all in code: Bloom is tiers of rose petals over a vine stem, a flesh bodice, roses at the shoulders, a face with closed eyes, lashes, nose, lips, a crown of thorns under a great rose and a veil. Wither is tiers of bracket fungus, a ribbed wooden body, a lace collar, a skull face with ember eyes, brow, cheekbones and teeth, a crown of dead branches and a cobweb veil. Long vine and twig arms that rise when they cast.
- Tests: `r234_flow.json` (immunity by side, shield, floor, meet, open, shared health, heal and part, kill, level 23 cleared), `mp/duo_sisters.py` (health doubles for two; each player hurts only the Sister across from them; teammate hits count on the host; both clear). Not played by hand; the numbers are guesses.
- Scaling (asked by the user, checked): every Behemoth takes its health and damage from its level's power (solo health 77k at level 6, 176k at 12, 396k at 18, 454k each for the two Sisters at 23; damage 79, 96, 113, 127) and gets a whole extra health bar for each extra player (the Sisters measured 454k solo, 908k with two). Adds come 2 + one per extra player.

## 235. The Leviathan's jaw no longer goes through the floor
- `bell.js`: the jaw opens only as far as the ground under it allows; the rest of the gape lifts the skull instead, so when it lies stunned the jaw rests on the floor and the head tips up. Barbels shortened. Checked by a side still.

## 236. Behemoths are now made in Blender: one sculpted, painted, boned model each. First: the Mother Mold
The user: model the Behemoths in Blender, with bones so movement is smooth, sculpted so the body is solid and not separate shapes, painted properly; have an external agent check the work; test.
- THE KIT: `tools/blender/rig.py` (on top of bkit). Block out pieces in the bind pose (each with a paint region and the bone it follows) -> voxel-remesh them into one watertight skin -> sculpt passes (displacement functions) -> decimate to a game budget -> hard details too thin for voxels (teeth, claw tips, threads, fins) added as small separate meshes on the same bones -> per-vertex paint (region colours with soft borders, two-tone bands, baked ambient occlusion, cavity dirt, edge wear) -> bone weights from the pieces each vertex came from, blended at joints and smoothed -> `public/beh_<name>.json` (base64 arrays). Run a model with `python3 tools/blender/beh_mold.py` (about 10 s).
- THE GAME: `src/rigged.js` (`loadRig`, `Rigged`). The bones are the matrices the fight already computes for its parts; the mesh is skinned on the CPU (about 1 ms for 22k vertices; skipped when no bone moved; single-bone vertices take a short path). No shader change. The code-built body stays as the fallback and shows until the file has loaded, or if it fails to.
- THE MOTHER MOLD (`beh_mold.py`, 22k vertices, 44k triangles, 9 bones: base, torso, head, and upper arm, forearm, hand each side). Bind pose is the fight's own (`raid.js bindRig` stands her upright with both hands at fixed targets and records every bone). Fluted stalk with buttress roots and a ragged skirt, cracked bark trunk with moss on top faces and lit green cracks, the chest broken open with a raised lip and snapped gills round a bigger heart, bracket-fungus shoulders, a spine of knobs, a neck of root strands, a bone skull with deep sockets, nose hole, heavy brow, cheekbones, dropped jaw and long teeth under the cap, drips from the brim, arms of three wound roots that carry across the elbow and wrist, burl joints, long fingers with knuckle knots and hooked claws.
- REVIEW by an independent agent (stills, data, code, tests). Data: weights all sum, no bad bone pairs, no open edges. Code fixes taken: bind before showing and fall back on any error, failed loads are retried and logged, pose once on load, faster skinning. Art fixes taken in a second pass: ribs were a ladder (now gills growing from a broken lip, snapped in the middle so the heart shows), elbows were boulders (burls), arms were sausages (deep wound strands, brown not olive), muddy paint (flat two-tone bands, darker grooves, lighter ridges), bead-curtain threads (short uneven drips), weak face (bigger, bonier, real sockets and nose hole, 2x teeth), fingernail claws (long hooks), tutu skirt (ragged droop). Not taken: props in the arena still hide her from some angles; the cap's warts barely show.
- Tests: dg0, r228_flow, mp/duo_behemoth all pass with the rig loaded. Stills: front, 3/4, side, back, face, chest, hand, arm, mid-slam.
- Next: the Leviathan (`beh_bell.py` is drafted: straight bind pose, a bone per spine joint, jaw sculpted open), then the Hive Mind, then the Sisters, each with the same review.

## 237. A progress bar under the map info (not on Behemoth levels)
- `hud.js`: under the top-left level name and spores line, a bar and a percentage for how far through the level you are: the share of the horde dealt with; on a boss level the horde is the first 80% (a tick marks it) and the boss's health the last 20% (bar turns red, "BOSS"). Never goes backwards; full and green when the level is clear. Teammates use the remaining count the host already sends.

## 238. The Leviathan (Drowned Bell) remade in Blender
- `tools/blender/beh_bell.py` -> `public/beh_bell.json` (20k vertices, 12 bones: head, s1..s9, tail, jaw). Bind pose: lying straight along z, a joint every 400; the jaw is sculpted open 0.6 rad so the mouth is a real mouth and the game closes it. `bell.js`: bones are `segs[i].matrix` and `jawM.matrix`; the old segment meshes stay as the fallback.
- One continuous body that bends through every joint instead of eleven sausages; wedge skull, sockets, nostrils, brow, cheek plates, horns that curve up and stay on the head, crest, lure stalk; jaw with tongue, a black throat, lower teeth set inside and between the uppers; two boxy plates and side plates over each joint with light rims; a scalloped sail of spines; pectoral fins; a flat fluke that lies on the floor; dark back, wide pike bars, a crisp pale belly line.
- Game-side: each spine joint now faces along the bend through it (was along the length ahead, which lagged); the gill glows sit on the gill slits behind the jaw; the throat glow sits in the gape.
- Independent review: data clean, bind matches pose, dg0 / r231_flow / duo_bell pass. Art fixes taken in a third pass: plates read as cushions (boxier, rims painted), sail a paper fence (scalloped, varied, darker at the base), tail fan half under the floor (flat fluke), all one teal (dark back, light flank, wide bars), lower teeth through the upper jaw at rest (shorter, inset, staggered), horns and fans overhanging the neck (shortened), maw red leaking outside the mouth (tighter mask).
- Not done from the review: joint spacing stretches in the final spiral and squashes in the slam (the fight's own targets are not 400 apart); pectoral and cheek fins are still flat; the closed-mouth pose, the slam and the spiral were not filmed.

## 239. The Hive Mind remade in Blender
- `beh_hive.py` -> `beh_hive.json` (20k vertices, 25 bones: body and three down each of eight tendrils). `hive.js rigPose`: the tendril's root bone is the group the fight already swings; the two joints below follow a third of a second behind, so a swing travels down it like a whip.
- A solid brain of fat folds with dark fissures lit green in the deepest cracks, a cleft between the halves, three eye pits in puckered rims, root stumps where the tendons take hold, a gilled underside, a ragged frill of lobes and drips, a stem, ringed knotted tendrils with pale clubs.

## 240. The Graft Sisters remade in Blender
- `beh_sisters.py` -> `beh_bloom.json`, `beh_wither.json` (16k vertices each, 6 bones: base, body, upper arm and forearm each side). `sisters.js rigPose`: the hem and roots stay planted while the body sways; forearms bend at the elbow when she casts.
- Bloom: a bell gown under four tiers of heavy petals with pale edges, vine-laced bodice, a rose at each shoulder and hip, a clean face with closed eyes (lash lines and brows are fine separate strands so they stay crisp), blush, lips, a crown of thorns under a great rose, a veil, vine arms wound with leaf, thorns, three tendril fingers.
- Wither: six tiers of bracket-fungus shelves with scalloped lips and pored undersides, a ribbed wooden body with a hollow lit by the ember, a lace collar, a neck of vertebrae, a skull with deep sockets, nose hole, brow, cheekbones, hanging jaw and teeth, a crown of dead branches, a cobweb veil, twig arms with five fingers.
- (239/240) Independent review of the Hive Mind and Sisters: data clean and all tests passed, but it found real skinning faults, all fixed: the Hive's tendril bones did not ride the body's turn and breathing, so the roots tore (they now do); body weight ran two thirds down each tendril because drips hung beside them (limbs now outrank the body in `rig.py` weighting: `prio`); in the damage phase every tendril swung the same way and vanished behind the body (each now faces outward, so they splay); the Sisters' arms were sculpted hanging inside the gown, so hands were welded to it and thorns flew off (arms are now sculpted held out and forward with bent elbows, the bind and the rest pose match it, and they are twice as thick with real hands). Art fixes taken: the brain read as a pumpkin (folds meander, stumps are flesh), tendrils as elephant legs (tapered, shorter, none reach the floor), eyes erased their pits (seated deeper), stray needle drips (removed); Bloom's lips and a soft nose, a cooler lighter veil, darker hem; Wither's slab veil is a real cobweb of threads with holes, crown fans out, flatter muzzle, pale limbs with knuckles, ember colour under the tiers. Not taken: Bloom's corset barely shows under the chest glow; Wither's tiers are still identical rings; both Sisters hold their arms very wide at rest.
- Final run on the shipped build: dg0, r171 hold, the four Behemoth flow tests and the four two-player tests all pass. `rigged.js`: a failed download is retried next fight instead of being cached.

## 241. Four fixes from the user's phone screenshots of the Blender Behemoths
- Leviathan: the teeth made a triangle inside the mouth. Both rows now follow the rim: uppers round the outline of the snout at lip height (`lip_w`), lowers round the jaw's rim, set just inside (`beh_bell.py`).
- Sister Wither: her teeth hung in the dark of the mouth. Each tooth is now rooted in the edge of the jaw it belongs to, at the real depth of the sculpted surface there (a ray cast at the face after sculpting).
- Sister Bloom: no proper mouth. She has a bowed upper lip, a fuller lower lip and the dark line between them, laid on the face the same way; the nose is slimmer so it no longer throws a dark blob.
- Hive Mind: low quality, no detail. Reworked: finer voxels (15) and 64k triangles (was 36k); the folds are sculpted into two full lobes as a dense labyrinth of grooves (dark, lit green at the bottom, light on the crowns) instead of worms over a core; wrinkles running in to each eye; a two-row frill of thin ragged lobes; polyp clusters; dark veins laid over the surface.
- Tests: dg0 and the Hive, Bell and Sisters flow tests pass. Stills of each.

## 242. Mother Mold: teeth rooted in her jaws; Behemoths rise once, not twice
- Teeth (`beh_mold.py`): they sat at fixed points that no longer matched the face after it was enlarged, so they floated in the mouth. Now, for each place round the front of the mouth, a ray is cast up to the upper jaw and down to the lower and a tooth is set into each where it lands (11 upper, 10 lower, staggered).
- The double rise (user: "he rises up, then resets down and then rises up again as he roars"): the rise ran from the moment the level was built and started again when the fight began a few seconds later. `raid.js` now keeps her down until her heart exists and counts the rise from then (`riseT`). The Hive Mind, the Leviathan and the Sisters had the same pattern (`this.t` running before `begin()`); each now holds its clock at 0 until its boss exists.
- `r242_rise.json`: Mother Mold and the Sisters stay fully down until the fight begins and then only rise; the Hive Mind only descends. The Leviathan's height wobbles as it swims, so that test cannot show it for her.
- (242) The Mother Mold's beam start wandered: after aiming the beam, the code added its spin to `rotation.y`, which turned the whole beam instead of spinning it about its own length, so the end that should sit on her eyes swung about. It now spins with `rotateY`. `r242_beam.json` measures the beam's start against the midpoint of her eyes over a whole sweep: 0 units off on all 128 frames.

## 243. Mother Mold's upper teeth were there but did not read
- The user could not see the upper teeth. Both rows were set at the lips and met in one zigzag, and the dark "inside the mouth" paint ran 340 units up the front of the upper jaw, so the upper row looked like it belonged to the lower jaw under a tall dark gap. `beh_mold.py`: each jaw's lip is now found by casting rays in from the front (`rim`), the teeth are shorter so the rows stay apart, and the dark paint is kept to the roof and floor of the mouth, so the upper jaw is bone down to the roots of its teeth.

## 244. The named health bar is for champions, not elites
- The user: elites were getting special names and the big health bar at the top; that was meant for champions (far rarer, much tougher). `hud.js`: the bar now picks only champions. Elites are back to being ordinary enemies with no name and no top bar. Test `r244_champ.json`: an elite alone shows no bar; a champion beside it does.

## 245. A picture of what you picked up, in the middle of the screen (clothes and mods)
- The user: when you get a cosmetic, show a mockup of the actual item in the centre of the screen; then "same for mods".
- Clothes: `main.js window.__cosPic(slot, id)` renders your own gnome wearing the piece with the dressing room's renderer, framed on the part of the body it goes on (head for hats, face for beards and noses, torso, legs, or from behind for things on the back). `loot.js showCos` shows it on a card: NEW LOOK, the picture, the name, the slot and where to wear it.
- Mods: the same card (`showPick`) with the mod's own picture, its name and what it does at rank 1 (`modLine`), and where to equip it.
- The card is in the middle of the screen (a little above centre), takes no clicks, fades after about four seconds, and a second pickup replaces it. Only for a piece or mod you did not already have; duplicates keep just the small card at the side. The small side card still shows too.
- Test `r245_cos.json` (a hat already owned gives no card; a guitar, an outfit and a mod each do). The first picture makes the dressing room's renderer if it was not already made, which may hitch for a moment the first time.
- (246) The user: make the popup way smaller and at the top centre. The pickup card is now a small strip at the top centre: picture on the left (about a third the size), title, name and one line beside it. It can briefly sit over a boss bar.

## 247. Pickup pictures: back to the side card only
- The user changed their mind: no separate popup. The top-centre card (245, 246) is removed for both clothes and mods. The card that was always at the right side now shows a piece of clothing as it looks on your own gnome (`__cosPic`, 92 x 110) instead of the generic hanger picture; mods show there exactly as before. `showPick` and `showCos` are gone.

## 248. Dynamite Dan: being thrown by your own stick is now its evolved trait
- The user: remove the point-blank self-launch from the plain gun, make it the trait you gain by evolving it, and remove the current evolution trait.
- `signatures.js`: Chain Reaction (kills dropped lit sticks, four deep) is gone. The evolved trait is Blast Jump: a stick of yours that goes off close to you throws you away and up. `entities.js`: a Dynamite Dan stick only passes the self-knock to the blast when the gun's special is on; every other launcher is unchanged (Boomtown still throws you without evolving).
- Kept: right click still sets off every stick you have out, and still only on the evolved gun. It was written into the old trait's text, and it is what lets you jump on purpose (drop a stick at your feet, set it off). Easy to drop if the user meant that to go too.
- Test `r248_dan.json`: a stick at your feet lifts you 0 units with the plain gun, 250 with the evolved one, 250 with Boomtown as before. dg0 and the weapon checks pass.

## 249. Four character mod slots at most
- `mods.js BODY_SLOT_AT = [1, 1, 5, 10]` (was eight slots, the last at class level 40). Anyone with more than four fitted keeps the first four; the rest stay owned, just not fitted. Test `r249_slots.json`: 2 slots at class level 1, 3 at 5, 4 at 10, 4 at 50.

## 250. Gun special text rewritten in a plain tooltip voice
- The user: the gun descriptions and gun text sounded prompt-y and AI-written. Every special's one-line summary (`short`) and full text (`text`) in `signatures.js` and `signatures2.js` (55 guns) is rewritten: short sentences, the numbers stated as numbers (+25%, 3 s, up to 6), game words used the same way every time (pierce, crit, stack, refund, launch), no figures of speech ("shakes loose a spore", "the slug gathers force", "built for someone who can take a hit" are gone). The rules themselves are unchanged; only the wording.
- Not touched: the one-line gun descriptions in the shop (`content.json desc`, already terse; the odd guns have none), and the `play` tips, which no live screen shows.

## 251. Effect Range and Effect Duration now change element reactions
- The user: both mods should modify element interactions triggered from the gun that has them. `player.js fuseProc` reads both stats when a reaction goes off (the stats are the held gun's), so it is the gun that set it off that counts.
- Effect Range (+6% a rank): the reach of every chain reaction (Plasma Arc, Hemorrhage, Bloodstorm, Black Lightning), the size of Steam Vent, Storm Cloud and Tempest, and the on-death bursts of Boiling Blood, Black Ice and Thermal Shock (the size is noted on the enemy when the reaction lands).
- Effect Duration (+8% a rank): how long Steam Vent, Storm Cloud and Tempest stay, and how long an enemy stays primed for the Boiling Blood, Black Ice and Thermal Shock bursts. Burn and slow inside reactions were already lengthened by it.
- Not changed: bleed still spreads the same total over a longer time. Test `r251_react.json`: with +50% of each, a steam vent goes from 240 wide for 3 s to 360 for 4.5 s, a Plasma Arc reaches an enemy 800 away that it could not before, and Boiling Blood primes for 6 s instead of 4 with a 1.5x burst.

## 252. Psiloshards and the Jeweler's gems drop half as often
- The user: psiloshards and other gems are too common, halve the drop rate. `mods.js shardChance`: 0.5% -> 0.25% from elites and bosses, 0.01% -> 0.005% from anything else. `jewels.js matChance` (each level's gem or material for the Jeweler): boss 50% -> 25%, champion 20% -> 10%, elite 3% -> 1.5%, anything else 0.15% -> 0.075%.
- Not changed: Myconid Bindings (8% from elites and bosses on level 15 on), which are not gems. Other ways to get shards (if any shop or reward gives them) are as they were.

## 253. No shield gain for four seconds after a hit lands
- The user: shield is still too strong; a 4 second cooldown after being hit before it starts gaining again. `player.js`: a hit that gets through (not evaded, blocked, parried or deflected) stamps `shieldHurtT`; `shieldReady()` is false for 4 s after. It gates every passive source: shield from fighting (`combatShield`: on-hit and on-kill effects, gun specials such as Homesteader), the Shield mod's gain on kills, Heat Shield from burning enemies, and Aegis overheal. Each new hit restarts the four seconds.
- Not gated: a spell you cast that gives shield (the cast is a choice with its own cooldown). The existing limits stay: one gain per half second, the small refill budget, 15% of max health from fighting, 40% overall.
- Test `r253_shield.json`: a gain of 3 before the hit; 0 right after, at 2 s and at 3.9 s; 3 again at 4.2 s.

## 254. The mods screen warns that Fire Rate does nothing on the Come-Back Kid
- The user asked for the existing "Does nothing on this gun" warning (modfit.js, NOTES 219) to apply here. A gun's special can now carry `nomod: { <mod id>: reason }`, which `modNote` returns first. Come-Back Kid: `rate` -> "You can only throw again once you catch it, so a faster fire rate changes nothing." Other guns and other mods are unchanged (`r254_note.json`).

## 255. DPS check: every gun, every damage mod at rank 10, specials on (report only, no game change)
- Asked: find any glaringly overpowered gun and mod combinations at max strength. Harness `tests/dps2` (harness.js, run.py runs two pages in parallel; search.py; extra.py). Render loop stopped, mods forced through `Meta.modsOn`/`modLevel` = 10, every special on, no class, talents, jewels or character mods. Semi-autos clicked 10 a second, aim at the body (no headshots), targets stand still, 10 s per search fight, best loadouts re-run 3 times at 15 s (median kept).
- Scenarios: `single` (one target that cannot die), `pack3` (nine 5,000-health enemies, a replacement 1 s after each kill). Dropped: `pack` (instant respawn into the same spot: anything lingering there killed a new enemy every frame, e.g. Come-Back Kid 32k with no mods) and `pack2` (600 health: capped near 5,400 by the kill rate, so the top could not be told apart).
- Search: each of 18 damage mods alone, then greedy build-up to the rarity's slot cap (3/4/5), then element pairs swapped in. Not exhaustive; about 13,000 fights in all.
- Single target: median gun 661 bare, 3,858 best. Top: House Edge 17,649 (bare 2,233), Railroad Spike 15,461 (Blood+Fire+Elemental+Damage+Magazine), Rustler 9,752, Widowmaker 9,263 (Blood), Gusher 8,729, Fireworks Finale 8,535. With a hybrid of two more mods: House Edge ~35k, Railroad Spike ~26k, Rustler ~16k.
- Pack: median best 9,533. Top: Tilt 30,835 (bare 8,233, already 7x the median bare gun), House Edge 24,968, Gusher 24,624, Widowmaker 23,539, Come-Back Kid 23,400, Whaler 21,446 (Shock alone 2.7x).
- Causes: (1) bleed (`applyBleed`) adds each proc's damage to the running rate and every proc restarts the 3 s timer for all of it, so it climbs for as long as hits keep coming; only a 3 s gap resets it. Widowmaker over 60 s: 13,416 with Blood, 2,435 with Crit Chance in its place. Blood is in 22 of the 55 best single-target loadouts. (2) element chance is multiplied up to 3x on slow guns (`elemScale`) and the effect is sized by the hit, so slow heavy guns proc on every shot with big procs (Fire alone 1.9-2.6x on Railroad Spike, Widowmaker, William Tell; Shock on the Whaler, whose harpoon pierces every enemy). (3) House Edge: no ammo, never reloads, +165% after 33 chips. (4) Tilt in packs. Frostbite Beam in packs: any one mod gives 5.5x (a threshold, still under 2x the median).
- Mods rarely worth a slot for damage: Bullet Bounce, Projectile Size, Projectile Speed, Effect Range, Effect Duration, and Crit Damage without Crit Chance. Weapon Damage is in 53 of 55 best loadouts.
- Bottom of the list is partly the bot: it cannot swing the Wrecking Ball, time High Striker, raise the Barn Door, steer the Homing Pigeon or throw with Poltergeist.

## 256. Bleed no longer climbs forever; mod elements no longer favour slow, hard-hitting guns
From the DPS check (255).
- Bleed (`enemies.js applyBleed`): each bleed is its own stack that runs out 3 s after it landed (`this.bleeds`, at most 40; `bleedDps` is their sum, `bleedT` the longest left). A new bleed used to add to the running rate and restart the 3 s for all of it, so bleed climbed for as long as hits kept coming. Everything that reads `bleedDps`/`bleedT` (reactions, spreading, Bloodburst) works as before. Test `r256_bleed.json`: ten bleeds of 300 a second apart deal exactly 3,000 and end.
- Mod elements (`player.js executeProc`): an element from a mod is set off up to 3x as often on a slow gun (`elemScale`); each one is now smaller by that factor (`slowK`), so what it adds follows the gun's damage a second rather than its hit size. It carries into everything the element does: burn, bleed, chain, freeze, and the reaction it sets off. Fast guns (factor at or under 1) are unchanged; elements built into a gun, and other procs, are untouched.
- Re-measured (`tests/dps2/after.py`): Widowmaker with Blood over 60 s 13,416 -> 3,171 (the same loadout with Crit Chance instead: 2,531); Widowmaker Blood alone 2.9x -> 1.5x; Railroad Spike best 15,461 -> 5,230 (a crit loadout: 5,200); its Fire alone 1.9x -> 1.1x; Whaler Shock in packs 2.7x -> 1.2x; Homing Pigeon best 7,387 -> 3,102; Intervention 5,687 -> 2,880. Lawman AR (fast) unchanged. dg0, r251_react, weapon checks and the Mother Mold flow pass.
- Still open from 255: House Edge, Tilt in packs.

## 257. Build-craft expansion: the plan (design only; batches 258 on build it)
The user: do all eight ideas, expand the system for lots of variety, keep it balanced and a power fantasy, watch for combinations that snowball. Live guns only (27: the GUNS_OUT list and the cash gun House Edge are left alone).
How damage stacks today, and the rule every new piece follows:
- `damageMult` is one additive pool (Weapon Damage, Air, Slide, Close, Far, Low Health, Still, Elite, Boss, rage, swap buff...), with a guard: past +250% each further point counts half. Crit (x2 + Crit Damage), headshot (x1.75 + Headshot Damage), a special's own multiplier and fire rate multiply on top.
- So: new conditional and trade-off mods add to the pool (they compete with Weapon Damage and with each other, and the guard catches piles of them). Only keystones (one per gun, no ranks) multiply. Fire rate from all sources gets a guard too: past +100% each further point counts half.
- Specials that turn a mod into damage get a ceiling so a new mod cannot double them: Saloon Six (Magazine Size -> damage) at +150%, Sawbuck (Reload Speed -> damage) at +80%.

A. Conditional and trade-off gun mods (pool, rank 10 numbers). Two new drawer families, "Conditional" and "Trade-off".
- Point Blank +100% within 650 (Close). Long Shot +140% past 2,000 (Far). Airborne +100% in the air. Slide Shot +120% while sliding and for 1 s after. Cornered +150% below 35% health. Planted +100% aiming and nearly still. Big Game +80% against elites, champions and bosses (bosses still have their burst gate). Skull Splitter: headshots x1.75 -> x2.75.
- Heavy Rounds +110% damage, -30% reload speed. Light Trigger +90% fire rate, -25% magazine. Drum Feed +150% magazine, -25% reload speed. Speed Loader +100% reload speed, -12% damage.
- Why it holds: two mods on the same axis give about +55-60% over one (Weapon Damage + Heavy Rounds 1.8 -> 2.9, Fire Rate + Light Trigger 1.6 -> 2.5) - the same as two on different axes - so there is no one obvious pile.
B. Every live gun's special reads a mod (8 already did: Saloon Six, Sawbuck, Homesteader, Iron Mule, Tesla Coil, Will-o'-Wisp, Buzzsaw, Old Faithful). Each of the other 19 gets one mod that makes its special bigger, with a ceiling, and the special's text says which.
C. Keystone socket: one per gun at gun level 12, any rarity. Keystones are rule changers with a cost, no ranks, found only (champions and bosses, rarely elites). Some guns refuse some keystones (their special would break), with the reason shown.
- Glass Cannon x1.5 damage, you take 35% more. Bottomless: no reloads, it feeds from reserve, -30% fire rate. Through and Through +2 pierce, +1 bounce, -30% damage. Saturate: elements on this gun x1.75 as often, but two elements on it no longer react. Culling: ordinary enemies under 15% health die on a hit (not champions or bosses), -15% damage. Marksman: no random crits; every headshot crits. Momentum: damage rises with your speed (pool), -25% while standing still. Spin Up: fire rate climbs from -30% to +80% over 2 s of firing (not on Stampede).
D. Element payoffs and jobs for Effect Range and Duration.
- Kindling +100% damage to burning enemies. Brittle +40% crit chance against chilled ones. Hemorrhage: bleeds from this gun deal +100%. Overload: lightning jumps to 2 more enemies and hits 50% harder. Exploit +60% against any enemy with a status (the general one).
- Effect Duration already lengthens statuses and reactions; Effect Range already widens reactions. Range also stretches lightning jumps and on-death spreads; both get it said on the mod.
E. Character mods that touch guns (character sockets, still 4 at most): Quick Draw (swap faster; 2 s after a swap +damage, once per 5 s), Spellslinger (after a spell, 3 s of +damage), Blood Rounds (reload with an empty reserve by paying health, never below 25%), Holster (the gun on your belt reloads itself), Adrenaline (when hit, +fire rate for 3 s). None of them heal or give shield.
F. Enemies that ask questions, by level: Armored (already: half damage to body shots) is answered by headshots and pierce (pierce goes through armour); Shielded takes 3x from lightning on its shield and fire does nothing to the shield; Swarms of small, quick enemies in a line reward pierce, splash and split. Each level has a mix, host-synced.
G. A mod you own fits every gun (each gun still its own sockets); spare copies only recycle. Loadout presets at the Mutation Bench (three: guns, their mods and character mods).
Last: rerun the DPS harness on live guns with the new mods and keystones, and an independent review.

## 258. Twelve new gun mods: conditional and trade-off (build-craft batch A)
- mods.js: a mod can now add more than one stat (`stats: [[stat, base, perRank], ...]`, read by `modStats`; player.recompute uses it for gun, hybrid, character and spell mods). `fam` puts a mod in a drawer family; `line(v)` writes its own text.
- Conditional (family "Conditional", coral): Point Blank (CloseDamage, +10%/rank, within 650), Long Shot (FarDamage, +14%/rank, past 2,000), Airborne (AirDamage +10%), Slide Shot (SlideDamage +12%, while sliding and 1 s after), Cornered (LowHealthDamage +15%, under 35% health), Planted (StillDamage +10%, aiming and nearly still), Big Game (EliteDamage and BossDamage +8% each), Skull Splitter (HeadshotDamage +10%: headshots x1.75 -> x2.75 at rank 10). All but Skull Splitter add to the same damage pool as Weapon Damage.
- Trade-off (family "Trade-off", pale gold; the cost does not grow with rank): Heavy Rounds (+11%/rank damage, -30% reload speed), Light Trigger (+9%/rank fire rate, -25% magazine), Drum Feed (+15%/rank magazine, -25% reload speed), Speed Loader (+10%/rank reload speed, -12% damage). Renamed from the plan (257) where a part or lesson already had the name: Hair Trigger, Drum Magazine, Steady Aim, Giant Slayer.
- Guards: fire rate from every source past +100% counts half (player.recompute). Saloon Six turns Magazine Size into damage up to +150%, Sawbuck Reload Speed up to +80% (texts say so).
- Fit warnings (modfit.js): Skull Splitter on chain and flame guns and the Bear Trap; Planted on a gun whose right-click does something else (Dynamite Dan).
- Pictures: tools/blender/mod_icons.py (12 new I_ functions) -> public/ui/mods/<id>.webp. They drop like any mod (dropPool is every mod).
- Test `r258_mods.json`: Heavy Rounds gives Damage +1.1 and Reload -0.3; Fire Rate + Light Trigger 1.5 -> 1.25 after the guard; Point Blank x2.0 at 300 away, x1.0 at 3,000. `r258_bench.json`: stills of the two new drawer families.

## 259. Every live gun's special gets more from a mod (build-craft batch B)
- New reads, each with a ceiling: Copperhead (Elemental Damage: venom 40% -> up to 80% of the hit; it did nothing for venom before), Rustler (Effect Duration: heat lasts 1.5 s x (1 + duration)), Lawman (Magazine Size: most marks 12 -> up to 20, +60%), Stampede (Reload Speed: a reload keeps that share of the run, up to 60%, and the run is not dropped while reloading), Thresher (Magazine Size: 4 rounds a kill, x(1 + magazine), up to 10), Dynamite Dan (Projectile Speed: fuse 1.4 s / (1 + speed), at least 0.7 s; `fuse` hook read by fireProjectile), Boomtown (Projectile Size: airborne blast +30% -> up to +60%), Hellfire Hose (Effect Range: burning patches up to 80% wider), Thunderhead (Effect Duration: charge drains slower), Fan of Knives (Split Shot: 3 -> up to 5 knives a round, still 45 at most), Intervention (Crit Damage: double crit x1.5 -> up to x2), Come-Back Kid (Bullet Bounce: build-up 6 -> up to 8 hits).
- Already read one and now say so: Quarter Horse (Bullet Bounce), Whaler, William Tell, Bear Trap, Loaded Dice, Gusher (their leanings), Old Faithful (vent size by Effect Range). Saloon Six, Sawbuck, Homesteader, Iron Mule, Tesla Coil, Will-o'-Wisp, Buzzsaw already did.
- Mutation Bench: under each special, "Gets more from:" chips (`READS` in signatures.js, plus the gun's hidden leanings `aff`, shown as e.g. "Reload Speed x1.5"; the leaning values are the halved ones the game uses).
- Test `r259_reads.json` (specials called with set stats): Thresher +9 rounds at Magazine Size 1.2; fuse 1.4 -> 0.78 at +80% speed; Stampede keeps 10 of 20 at +50% reload; double crit 1.5 -> 2.0; venom 40 -> 80 per 100 dealt. `r259_bench.json`: the plaque.

## 260. Keystones: one rule-changing socket per gun (build-craft batch C)
- A keystone socket on every gun from gun level 12 (`KEY_AT`, any rarity), below the mod sockets. Keystones are mods with `key: true` (mods.js `KEY_MODS`), no ranks, kept out of the normal sockets, hybrids, rank-up and the ordinary drop pool. One you own fits every gun (`Meta.keyOn/setKey/keyHomes`, save field `keyGun`).
- Drops on their own roll (`keyChance`): boss 15%, champion 10%, elite 0.4%, a missing one first; a keystone you already have pays 300 spores.
- The eight (player.js reads `keyId`, set in recompute for the gun in hand):
  Glass Cannon x1.5 damage from the gun's shots, x1.35 damage taken. Bottomless: each round spent comes from the reserve (the magazine stays full, so no reloads until the reserve is out), x0.7 fire rate. Through and Through +2 pierce, +1 bounce, x0.7 damage. Saturate: element chances x1.75, `react()` does nothing while held. Culling: a gun hit that would leave a non-champion, non-boss, unshielded enemy under 15% kills it (enough damage to get through armour; counted as the health it had, and no Garnet Ring carry from it), x0.85 damage. Marksman: crits are exactly the headshots. Momentum: pool +(speed - 300)/1000, up to +75%, -25% under 160. Spin Up: fire rate x0.7 rising to x1.6 over 2 s of firing (`sustain`).
- Multipliers apply only to the gun's own shots (`shotCtx`, not melee). Refusals (`modfit.js keyNote`, the socket says why and the keystone does nothing there): Bottomless on guns with no ammo, Saloon Six, Fan of Knives; Through and Through on Come-Back Kid and Whaler; Marksman on Sidewinders, Quarter Horse, Intervention and guns that cannot headshot; Spin Up on Stampede and one-shot guns.
- Snowball check: Glass and Spin Up are the only multipliers on damage a second; Glass costs health, Spin Up starts slow. Culling's extra kills feed kill effects that are already capped (shield 253, healing). Saturate trades reactions for more element hits.
- Bench (mods_ui.js): a keystone row under the sockets (locked, empty or set; click to take out) and a KEYSTONES section first in the drawer with Set / Remove. Pictures: violet keystone plates (tools/blender/mod_icons.py `keystone()` and eight I_k_ functions).
- Test `r260_keys.json`: 50 -> 75 with Glass, damage taken 20 -> 27; 35 with Through, Pierce 2; Culling kills at 200/1,000 hit for 80; crits on 40 body hits 29 plain, 0 with Marksman, 40/40 on heads; Fire 0.066 -> 0.116 with Saturate; Bottomless fired 7 rounds, magazine stayed 26/26, reserve 273 -> 266. `r260_bench.json`: stills.

## 261. Element payoff mods; Effect Range and Duration say what they do (build-craft batch D)
- Five new mods in the Element drawer: Kindling (`BurnDamage` +10%/rank to burning enemies, damage pool), Brittle (`BrittleCrit` +4%/rank crit chance against chilled, the stat a part already used), Hemorrhage (`BleedPower` +10%/rank to every bleed you put on; enemies.applyBleed, which now takes `raw` so a teammate's bleed sent over the network is not scaled again by the host), Overload (`ShockJumps` +0.2/rank, `ShockPower` +5%/rank: rank 10 is 2 more jumps at +50%), Exploit (`StatusDamage` +6%/rank against anything burning, chilled or bleeding, pool).
- Lightning (executeProc Chain): jumps 3 (+1 Conductor) + Overload; reach 700 x (1 + Effect Range, at most +80%) - Effect Range now also stretches lightning. Texts: Effect Range "blasts, reactions and how far lightning jumps"; Effect Duration "burns, chills, bleeds and reactions last longer" (both already did those, NOTES 114 and 251).
- Snowball check: Kindling and Exploit sit in the damage pool with its guard; Hemorrhage scales a bleed that is already capped (40 stacks, each 3 s, 256); Overload's jumps are proc hits that set off nothing further.
- Test `r261_elem.json`: Kindling x1 -> x2 on a burning enemy; a 300 bleed 100/s -> 200/s with Hemorrhage; Overload 2 jumps, +50%; Brittle +40%.

## 262. Character mods that work through your guns (build-craft batch E)
- Five new character mods (Body drawer, still 4 character sockets at most; none heals or gives shield):
  Quick Draw (`SwapSpeed` +10%/rank and `QuickDraw` +3%/rank: for 2 s after a swap, extra damage through the existing swap buff `swapBuffT/Amt`, at most once every 5 s). Spellslinger (`SpellSling` +4%/rank gun damage for 3 s after a spell is cast; spellrun.cast stamps `P.slingT`; damage pool). Blood Rounds (`BloodRounds` 15% -> 5% of max health for a full magazine: with the reserve empty, startReload puts the missing rounds in the reserve for that much health, only if it leaves you at 25% or more; not on guns with no ammo). Holster (`HolsterMod` +0.25 s/rank: the gun on your belt fills from its reserve 3.25 s -> 1 s after you put it away; shares the old Holster Loader part's timer, the shorter wins). Adrenaline (`Adrenaline` +5%/rank fire rate for 3 s after a hit gets through, stamped with the shield-wait hit, `adrenT`).
- Snowball check: Quick Draw's buff has a 5 s lockout so swap-spamming gives at most 2 s in 5; Spellslinger is bounded by spell cooldowns; Blood Rounds spends health and has a floor; Adrenaline needs you to be hit. All damage parts sit in the pool with its guard, fire rate under the +100% guard.
- Test `r262_body.json`: a full Copperhead magazine for 8 of 150 health at rank 10; refused at 27% health; Adrenaline on after a hit.

## 263. Enemies that ask questions: armour, shields, swarms (build-craft batch F)
- Armored (body shots take half): a hit from a gun that pierces (its own pierce, or Penetration at 1 or more) goes through the armour. `player.dealDamage` sets `E.apHit` around takeHit.
- Shielded (half its health as shield): lightning (a Chain gun's hits and the Shock element's jumps, `E.hitEl = 'shock'`, `player.procEl`) strips the shield 3x as fast; burning does no damage at all while the shield is up (enemies.js dot tick).
- Swarm: a spawn can be six small (x0.6 size), quick (x1.3), weak (x0.3 health) enemies in a line (game.spawnOne). Each pays 35% of the spores, gun XP and money of a normal kill, and a smaller mod chance. Not flyers, Brutes or the Gilded.
- Where (levels.js `asksOf`, by level power): swarms from level 2 (2% of spawns; 4-5% in the Wildwood, Under the Hill and the Rot); Armored variants weighted up from 4, Shielded from 8 (extra entries in the variant pool). First meeting each shows a one-line tip saying what answers it. Affix descriptions updated.
- Co-op: a teammate's hits now carry the armour-piercing flag and their lightning separately (`sendHit(..., ap, el)`, the 'h' rows gain two fields) so the host's copy applies the armour and shield rules; swarms are flag 8 in the enemy rows (the flag cap was 7, now 15) and come up at x0.6 on the teammate's screen.
- Found while testing: the new comment in `sendHit` went in mid-line and swallowed the line's last statements, so no teammate hit would have counted. Moved before shipping; every added line of 258-263 scanned for the same.
- puppet.drawMods: returns until the puppet has its camera vector (a variant drawn before its first update threw now and then).
- Tests: `r263_asks.json` (armour 50 -> 100 with pierce; shield 100 -> 300 lost to lightning; a burning shielded enemy loses nothing in 1 s; a swarm of 6 at level 14, still `r263_swarm.png`); `mp/duo_asks.py` (a teammate's 50 plain + 100 lightning takes 350 shield on the host; a piercing hit takes full damage from Armored; the host's swarm shows on the teammate at x0.6).

## 264. Conditional mods move to the character, and grow with their condition
- The user: put the conditional mods in character mods instead of guns, and make several a variable bonus (closer = more, altitude, speed instead of slide, standing still builds up).
- The eight are now character mods (`body: true`, family "Conditional", shown under their own heading on the class's page of the Mutation Bench, still 4 character sockets). On a gun they come off (modsOn already drops body mods).
- New stats, all in the damage pool (rank 10): Close Quarters `ProxDamage` up to +120%, full within 200, none past 1,500. Long Shot `RangeDamage` up to +140%, none within 600, full past 2,500. High Ground (was Airborne) `AltDamage` up to +120%, by how far your feet are above the enemy's, full at 480 (three of you). Velocity (was Slide Shot) `SpeedBonus` up to +120% by ground speed: a run (840) gives 60%, a slide or dash all of it. Cornered `HurtDamage` up to +150%, full at a quarter health. Planted `StillBuild` up to +100% over 2 s standing still on the ground (`stillT`), lost when you move; no aiming needed. Big Game and Skull Splitter are unchanged, but on the character.
- The old flat stats (CloseDamage, AirDamage, SlideDamage, StillDamage, LowHealthDamage) are left for the parts that use them.
- Keystone Momentum is gone (Velocity does that now). In its place Focus (`k_focus`): each hit on the same enemy +6%, up to +60%; the first hit on a new enemy -20% (pool). New picture.
- Test `r264_cond.json`: Close Quarters x2.2 / x1.65 / x1 at 150 / 800 / 2,000; Long Shot x1 / x1.66 / x2.4 at 300 / 1,500 / 3,000; High Ground x1 / x1.67 / x2.2 level, 270 and 770 above; Velocity x1 / x1.72 / x2.2 at 0 / 840 / 1,400; Cornered x1 / x1.8 / x2.5 at full / 60% / 20% health; Planted x1 / x1.5 / x2 at 0 / 1 / 3 s. Still `r264_bench.png`.

## 265. A mod you own fits every gun; loadout sets (build-craft batch G)
- meta.js: owning a mod lets it sit on every gun at once (each gun still its own sockets and limits). `modHome`/`modBlocked` are always null, `toggleMod` no longer moves a copy off another gun, `modFree` is the spare count, and a spare copy is only for recycling (40 spores). The Lectern shop sells only basic mods you do not own. No save change needed: existing per-gun lists stay as they are.
- Loadout sets (`Meta.presets/savePreset/loadPreset`, save field `presets[cls]`): three per class. A set keeps the loadout guns, each one's mods and keystone, and the class's character and spell mods; loading skips anything no longer owned and trims to today's socket counts. Mutation Bench: a "Loadout sets" row under the title with Save and Load for each.
- Bench text: tags say "Fits every gun", where it is fitted, and how many spares; the footer explains it.
- Test `r265_presets.json`: Weapon Damage on Copperhead and Lawman from one copy; a spare recycles for 40 and the mod stays fitted; a set saved, the gun refitted, the set loaded back. Still `r265_bench.png`.

## 266. Balance pass after the expansion (DPS check on the 27 live guns)
- `tests/dps2/search4.py` (live guns only; the 27 gun mods incl. the new ones; element payoff pairs swapped in; then each of the 8 keystones on the best loadout). Harness: `M.keyOn` reads `window.__K` (pass `{key}` as the hybrid argument); targets get no variants, shield or swarm. Results in `results266*.jsonl`, `summary266*.json`.
- First run: Heavy Rounds was in 47 of 54 best loadouts; Marksman x1.4 on a single target (the bot lands many headshots) and x1.85 on Stampede; Through and Through x0.7-0.76 and Culling x0.83 left them worse than nothing for damage.
- Changes: Heavy Rounds +11%/rank -> +10%/rank, reload -30% -> -40%. Marksman: body shots now deal 30% less. Through and Through x0.7 -> x0.8. Culling x0.85 -> x0.9.
- After: median best loadout 4,631 on one target (it was 3,858 before 258) and 11,873 in packs (9,533): about +20-25% from the new mods, held by the damage-pool and fire-rate guards. Heavy Rounds in 36 of 54 (Weapon Damage 44, Split Shot 33, Crit Chance 19, Drum Feed 15). Keystones on a best loadout, median: Glass x1.48 / x1.32 (pays with damage taken), Marksman x1.39 / x1.06, Focus x1.2 / x0.91, Saturate, Spin Up, Culling about x1, Bottomless and Through and Through x0.85 (their value is reloads, armour and swarms, which this dummy test does not have).
- Top guns: one target Rustler 13,600 (crit refunds and heat with Heavy Rounds and Light Trigger; 9,752 in 255), Gusher 11,376, Hellfire Hose 9,186; packs Come-Back Kid 26,669, Gusher 24,757, Rustler 22,705. No live gun more than 1.2x the next.

## 267. Enemy health measured against a typical build at each stage; the late curve made steeper
- The user asked whether enemy health keeps up with the extra damage. Levels run on one fixed setting (the old Normal table, `setDifficulty(0)` at the start of a level); the level's power does the rest. Note: a test that enters a level without the lobby keeps the Nightmare default, so absolute health in such tests is not the live value.
- Measured (`r267_hp.json`, live setting): Level 1 -> 19 an ordinary Walker 153 -> 277 (x1.8), an elite 536 -> 3,063 (x5.7), a champion 3,749 -> 21,440, a boss (median of the tier) 6,763 -> 201,737.
- A typical build at each stage (`tests/dps2/stages.py`, 12 guns incl. the 6 starters, each its best single-target loadout from 266 cut to the sockets it would have): power 1 gun level 1 rank 1, 4: 6/3, 7: 10/5, 10: 15/6, 13: 20/8, 16: 24/9, 19: 30/10 and evolved. Gun mods only (no character mods, talents, jewels or keystones, so real players are somewhat stronger still). Median damage a second x1 / 1.3 / 1.81 / 2.1 / 3.1 / 4.13 / 7.63.
- So time to kill against Level 1 was: ordinary 1 / 0.87 / 0.70 / 0.67 / 0.50 / 0.41 / 0.24 (four times faster by the end), elites and champions 1 / 1.18 / 1.21 / 1.39 / 1.21 / 1.14 / 0.75 (easier at the end), bosses up to 5.4x longer.
- Change (data.js): ordinary enemies `hordeHealth` 1 + 0.045x -> 1 + 0.03x + 0.006x^2 (x = power - 1): Level 19 x3.5 instead of x1.8, the same early (x1.14 at 4). Elites' own climb on top `hordeElite` 0.12 -> 0.07 a level, so they do not double up. Champions follow elites; swarms and melee (which scales with `hordeHealth`) follow ordinary ones. Bosses unchanged.
- After: ordinary 1 / 0.88 / 0.77 / 0.84 / 0.72 / 0.68 / 0.46 (still faster as you grow, about twice as fast by the end instead of four times); elites and champions 1 / 1.06 / 1.10 / 1.36 / 1.32 / 1.39 / 1.03.
- To watch: ammo use per kill late is up to about twice what it was (reserves and drops not changed); boss fights from level 7 on take 3.5-5.4x as long as the first one.

## 268. Mod pictures redrawn as hand-made 2D icons
- The user: the mod pictures did not fit the game's style and some did not say what they do; they want stylized hand-made 2D icons, not 3D renders. (A restyled 3D pass, tools/blender/mod_icons2.py, was started and dropped on that word.)
- tools/icons2d: `kit.py` (the rules every icon follows: a thick dark-brown ink outline, flat paint with a cel shadow down the lower right and a light lip on the upper left cut from the shape itself, an SVG wobble filter so the lines look drawn, a faint dry-brush grain; the game's folk palette; pieces: bullet, target, pistol), `icons.py` (one function per mod, 59: every gun, character, conditional and element mod and the 8 keystones on a carved violet stone), `render.py` (headless Chrome rasterises the SVGs to 256 px; saved as public/ui/mods/<id>.webp, the same names, so nothing else changes). The SVGs are kept beside the PNGs when rendering.
- Redesigned to say what they do: Crit Chance (a die with a bullseye face), Crit Damage (a bullseye blown open), Light Trigger (a trigger in its guard with a feather), High Ground (a gnome on a rock, a dotted line down to a target), Velocity (a speed gauge in the red), Planted (boots on the ground with roots), Big Game (a crown with a crosshair), Quick Hands (a spellbook with a clock), Quick Draw (two six-guns with swap arrows), Spellslinger (a six-gun and a wand), Blood Rounds (a cartridge full of blood). Spell mods still borrow the nearest general icon.
- Still `r268_bench.json`.

## 269. Item and class icons redrawn in the hand-made style; every unlocked class on the Mutation Bench
- The user: redo every icon in the old rendered style, and the class icons. The Jeweler's 19 materials, its 21 rings and amulets and the Lectern's Binding and Psiloshard (`public/ui/items`, made by tools/blender/jewel_icons.py) are now drawn by tools/icons2d/items.py (cut stones, crystal clusters, lumpy nuggets, pearls, ingots, rings with a set stone, plain bands for the cheap ones, amulets on a chain), reading src/jewels.js for each one's shape, colour, metal and stone.
- Class icons (tools/icons2d/classes.py -> public/ui/cls/<id>.webp): an emblem of what the class does on a round badge in its colour (Gunner a rifle, Mage a staff and orb, Gunslinger two crossed six-guns, Brawler a fist, Engineer a spanner over a gear, Sniper a scope's crosshair, Bomber a lit bomb). The user turned down a first pass of gnome portraits in outfits. `ui_kit.js clsArt(id, size, locked)` replaces `ukGnome` (one plain gnome tinted per class) on the lobby's class chips (greyed when locked), the Mutation Bench and the Trainer.
- `render.py <out> <set>`: sets `icons` (mods), `items`, `classes`.
- Mutation Bench (mods_ui.js): the rack lists every unlocked class (CLASSES, `Meta.classOpen`), the one being played marked PLAYING; picking one edits that class's character mods, its spell mods (a sub-entry under it) and its loadout sets (`mcls`), whichever class you are playing.
- Test `r269_cls.json` (all classes unlocked: each listed, Mage picked with its spells entry under it).

## 270. Endless: replay a level the whole party has cleared, with no end
- The user: on a level you and your party have already completed, a button that makes it endless and lets you leave at any time; never on Behemoth levels.
- Lobby (main.js, the level picker): "ENDLESS: ON/OFF" under the level's text when `endlessOk(level)`: not a Behemoth level and its number is at most `Net.partyCleared()` (the lowest levels-cleared count in the party; each player now puts `lc` in their presence when hosting, joining and refreshing; a teammate who has not said counts as none). Checked again when the run begins. The footer says "Endless".
- descent.js: `endless` (reset by setLevel, set by the lobby; sent to teammates as state field 15, the stretch count as 16). On entry the portal home is built at once (`open(true)`: just the portal, no other stations) and is usable while endless; going through it is the normal way home (everyone presses it in co-op; loot left lying is gathered). `stageTick`: when the horde is 6 short of running out, another lap of the level's horde is added (`lapN`), so it never ends and no boss comes; every fifth of a lap is a stretch (drop caps refreshed, class credit, class spells, a champion from level 2); every lap the power goes up by one, at most 10 over the level's own. Drops are paced by one lap (game.js), not the ever-growing total. Going home from endless gives no prize and does not count as a clear or a win in the records (`reward`). HUD: "ENDLESS - STRETCH n - POWER p - THE PORTAL HOME IS OPEN" in place of the progress bar.
- Tests: `r270_endless.json` (portal usable at the start, horde extended from 585 to 1,170, power 2 -> 3 after a lap, home through the portal), `r270_lobby.json` (the button, and no button on a Behemoth level), `mp/duo_endless.py` (the teammate gets endless and the open portal, the same stretches, and both go home).

## 271. A name for your gnome in the creator and the wardrobe
- The user: a character name section when creating your gnome and in the wardrobe. main.js renderLocker: "Your gnome's name" under the figure (16 characters, the same letters the network allows), saved as you type to the same place as the lobby's name (`dmh-name`), so the lobby, the pause menu and teammates all show it; changing it refreshes your presence. Empty in the creator until you type one.
- Test hook `__onVillage(kind)`. Test `r271_name.json`, still `r271_name.png`.

## 272. Levels are the same length all the way down: more enemies, let out faster
- The user had not known later levels took longer; take that out and raise the enemy count and the top spawn rate instead.
- Why they got longer: a level held 5 stretches x 3 x hordeOf(power), which grew x12 from level 2 to power 19 (585 -> 6,960 enemies solo), and the horde was let out over 5 x min(150, 34 + 7 x power) seconds (240 s at power 2, 750 s from power 16).
- Now (data.js `levelK(power)` = 1 + 0.11 x (power - 2)): from level 2 a level holds 585 x levelK enemies (x co-op as before): 585 at power 2, 1,100 at 10, 1,680 at 19 - about as much more as a growing build kills faster (the stage measurement in 267: x2.2 on one target, more in a crowd). It is let out over 240 s at every power (`span` capped at 48 for levels), and the top spawn rate is level 2's times levelK (game.tickRound: the time between packs divided by levelK), so the bigger horde comes out in about the same time. How many may be out at once still rises with power (18 at level 2 to 127, up to 1.8x that late in a level), and the crowd is still topped up to 40% of that. Level 1 is unchanged (half length). `killCredit` (turret levels) follows levelK instead of the old horde growth.
- Measured (`r272_pace.json`, a player who kills everything the moment it is out, live setting): before 585 / 2,715 / 6,960 enemies out in 105 / 255 / 321 s at power 2 / 10 / 19; now 585 / 1,100 / 1,679 in 111 / 107 / 156 s. A real player's time is set by how fast they kill: the late count is now about a quarter of what it was.
- Kill-based rewards per level (spores, gun XP, drops) fall with the count late on; per minute they are about the same as before.

## 273. Spores scale with how hard the level is
- After 272 a deep level held far fewer enemies, so it paid far fewer spores (power 19: 4,800 a level, was 19,300). The user: spores should scale with difficulty.
- `sporesFor` (mods.js): a kill still pays 15% more per power level (tougher enemies), and now, from level 2's power on, 18% more again per power level for everything but a boss (x1 at power 2, x2.4 at 10, x4.1 at 19), the factor by which 272 thinned the horde. A boss is one boss at any depth and keeps the old pay.
- Measured (`r273_spores.json`, a whole level's horde, live setting): power 2: 386 spores (unchanged); power 10: 4,291 (1,759 after 272); power 19: 19,322 (4,759 after 272). About what each level paid before 272, in the shorter level, so deep levels pay more spores a minute than before.
- Gun XP per kill is unchanged.

## 274. Weapon Damage mod gone; a gun's damage comes from its level
- The user: remove the weapon damage mod; leveling the gun raises its damage instead.
- mods.js: `dmg` (Weapon Damage, +8% a rank) removed from MODS, the drop pool and the shop (SHOP_MODS is Fire Rate, Reload Speed, Magazine Size, Crit Chance). `GUN_DMG = 0.02`, `gunDamage(lv)`: +2% damage for each gun level past the first, +58% at 30. player.recompute adds it to the Damage stat of the gun in hand (the same damage pool the mod used, so the guard past +250% and a special's Damage leaning apply as before); a level-up recomputes at once. The level-1 tutorial mod is Fire Rate now.
- Why 2%: `dps2/search5.py` re-searched the best builds without the mod (endgame) and ran the NOTES 267 stage builds (power: gun level, mod rank) against `stages267.json`. At 3% a level the median build was x0.96 / 1.05 / 1.10 / 1.08 / 1.20 / 1.19 / 1.34 at powers 1 / 4 / 7 / 10 / 13 / 16 / 19 (the socket the mod used now holds another mod); at 2%: x0.97 / 0.99 / 0.99 / 1.03 / 1.09 / 1.12 / 1.23 (`stages274_k2real.json`). Heavy Rounds is now the usual damage mod in the best builds. Late builds that fill every socket for damage are up to about a fifth stronger than before.
- A gun you have not used starts at +0%, where the mod used to fit any gun at its rank.
- Saves (meta.load, `dmgV`): the mod's shop price and every rank bought come back in spores (spares at the recycle price), it comes off every gun and loadout set, and a hybrid with it comes apart (the other mod back at rank 10, or that rank's spores; its bindings back). A one-off message in the village says so (`Meta.takeNotes`). Tested with `r274_mig.json`.
- Shown: the Mutation Bench gun header ("+34% damage"), its help (socket levels corrected to 8, 16 and 24), the Hall of Records gun cards and note, and the level-up message.

## 275. Drops for every party member on every kill
- The user: drops should come for each party member on any enemy kill, whoever made it.
- Before: only the killer's game rolled drops (the host returned early on a teammate's kill; a client only paid its own kills and bosses; the host skipped spores on a boss a teammate finished).
- Now `game.enemyKilled(E, hs, shared)`: a kill that is someone else's (on the host, `E.netKiller`; on a client, a kill message for another player, net.onKill) runs only the drops: spores and everything `sporeDrop` rolls (mods, keystones, materials, clothes, bindings, shards) and the supply drops (ammo, grenades). Its kill stays with the killer: kill count, gun XP, kill effects, specials, quests. Pickups are each player's own (not networked), so everyone gets their own.
- In co-op each player now gets the whole party's horde in spores (about 1.6x a solo level's for two, as the horde is 60% bigger per teammate).
- Tested `mp/duo_share.py`: host kills 14, client kills none: both +8 spores, client's kills and gun XP unchanged; then the client kills 16: both +9.

## 276. Each level favours a few mods: simple ones early, involved ones deeper
- The user: each map twice as likely to drop specific mods, only while the player has not had that mod this run; simpler mods on the first maps, more complex ones further down.
- mods.js `MOD_ORDER`: every droppable mod from simplest to most involved (plain stats; elements; trade-offs and the first spell mods; conditional mods; element payoffs and the involved character and spell mods). levels.js `favOf(level, can)`: FAV_N = 4 mods in a row from that order, out of the mods the class can get, the window sliding down with the level's power (level 1: Fire Rate, Reload Speed, Magazine Size, Crit Chance; level 24: Gun Sling, Blood Rounds, Holster, Adrenaline). Every mod is favoured somewhere; a Behemoth level shares its power's.
- `pickMod(list, fav, got)`: a favoured mod weighs FAV_W = 2 in the pick, unless it is in `P.gotRun` (every mod picked up this run, new or a spare; loot.js). Used for the random mod drop and the one sure mod each level. The 75% lean to mods you do not own is unchanged.
- The level picker shows "Mods found more often here" with the four (a green ring on ones you own).
- Tested `r276_fav.json`: favoured mods dropped 2.04x as often as the rest over 40,000 rolls; after picking one up it fell back to 1x.

## 277. One currency, class points from class levels, and what your spores buy
- The user asked to merge currencies and show the payoff, and fold a few tracks together (from the critic review).
- Spores are the only currency. The Lectern's evolve costs 6,000 spores (was a Psiloshard), a hybrid level 600 spores per binding it used to take (600 to 3,600 a level), a Forge gun 2,000 per old ascension point (Common 2,000 to Legendary 8,000). Bindings and Psiloshards no longer drop (`bindChance`/`shardChance` are 0; the pickup code stays for any lying about). Saves (`curV`): bindings x600, shards x6,000, ascension points x2,000 become spores, with a one-off village message. Milestones that asked for bindings and shards now ask for a hybrid and 50,000 spores earned (same keys).
- Class points fold into class levels: each class level gives CP_PER_LV = 35 (meta `cpEarned`; points a save earned the old way are kept on top). Bosses and wins no longer pay them. 500 points learn every variant and alteration of a class, reached around class level 15, about where the old rate got there. The class level-up message and the Training Yard say so.
- The payoff: the level-complete screen lists up to three things your spores buy now (an evolve first, then the cheapest ranks on the mods you use, hybrid levels, Forge guns), or the next one and how much more it needs (`Meta.payoffs`).
- Tests: `r277_cur.json` (10 bindings, a shard and 3 points became 18,000 spores; a class at level 5 with 40 old points has 180), `r277_lx2.json` (the Lectern in spores).

## 278. A live damage figure on the Mutation Bench
- From the critic review: show a live damage figure on the bench so changes feel real.
- `Player.benchSheet(gun)`: puts the gun in your hands for a moment (a scratch slot), recomputes, reads `gunSheet()` (its mods, level, special leanings, your class, character mods, jewels), applies the keystone (Glass x1.5, Through x0.8, Cull x0.9, Marksman: no random crits and body shots x0.7, Bottomless: rate x0.7 and no reloads, Spin Up: most of a long burst at +60%), counts reload time, then puts your gun back.
- The bench's gun header shows it: "483 damage per second", the change the last edit made ("+5%", green or red) and the damage a shot. Single target, before bonuses that depend on the moment (range, height, speed, the enemy's state); elements and specials' own effects are not in it (the ? says so).
- Test `r278_dps.json`: Copperhead with Crit Chance 460; adding Split Shot (rank 1) 483, +5%.

## 279. A level in three beats: the horde, an event, the finale
- From the critic review: levels with a shape, in three beats. The user: endless gets no objectives, but can have the rest.
- beats.js (`Beats`, one per descent). After the horde (game.endRound asks `beats.hordeOver()` first), the host picks an event:
  - Elite squad: 3 + power/5 elites (+2 a teammate) of the level's heavier kinds come in together, one affix each. Put them all down.
  - Hold the ground: a green ring (450 radius) somewhere about 15 m off. 30 s of anyone standing in it fills it; the horde keeps coming (faster with levelK; some swarms).
  - Spore carrier: a heavy elite with four times the health runs from you (enemies.js: `carrier` flees, never attacks) and gets away after 45 s.
  - Swarm surge: swarms of six for 30 s (game.spawnOne honours `forceSwarm`).
  Done well (all but a carrier that got away) it pays every player a bonus: a tenth of a level horde's spores at that power (`bonusOf`).
- Then the finale: on a boss level the boss, as before; on any other a last rush ("THE LAST OF THEM"): an eighth of the horde again and a champion per player. Clear it and the level is clear.
- Endless: no event at the end; an elite squad or a swarm surge (alternating) every third stretch, alongside the horde, with the same bonus. No hold or carrier.
- Shown: a banner and a toast, the event panel top right (what to do and how far), and the level bar in three parts (horde to 60%, event to 80%, then the finale or the boss; marks at both).
- Co-op: the host runs it; the state goes to teammates (descent state index 17) for the panel, the banner and their own bonus.
- Tests: `r279_beats.json` (level 2 through each event, level 5 with its boss: all clear; instant-kill times: the event 13-47 s, the finale 15-55 s), `r279_still.json` (the ring and the panel), `mp/duo_beats.py` (a squad: both see it, both paid, both clear). In real play the two new beats add about 2-4 minutes to a level.

## 280. No Forge guns in the payoff list
- The user asked what the Forge is. It was the old gun shop (guns bought with ascension points). In the level game its gnome, Pennywhistle, is the Jeweler, the gun tab only opened from the old gun shop spot, and guns are earned by clearing levels: nothing sells guns now.
- NOTES 277's payoff list could still name "Forge the X" for a gun in the 'buy' state once the Jeweler was home; taken out. The Forge price in spores (277) stays in the code unused.

## 281. Jewelry ranks
- The user liked ranking up jewelry. Every piece goes from rank 1 to 3 at the Jeweler (`Meta.rankJewel`, `S.jrank`; all copies of a piece share it): its own materials again for rank 2 and twice them for rank 3, and half again its price in spores, then three times it (`rankCost`).
- Plain rings (`rankMods`): numbers x1.5 at rank 2 and x2 at rank 3; Twig Band and Acorn Ring give one more dash or jump at rank 3 and, from rank 2, a 20% faster dash or 15% higher jump.
- Rule-changers (`Player.jewelRank(perk)`, the best worn): Copper Band 2/3 rounds; Amber Ring x1.5/x2 ammo; Moss Ring 2/3 rounds back; Lantern Ring every 12/9 s; Brass Ring bounces +15%/+30%; Jade Ring to the 3/4 nearest; Crystal Ring 2/3 mods may each sit twice; Gnomesilver Ring 22.5%/30%; Garnet Ring leftover x1.25/x1.5; Vale and Rot Amulets 0.75/1 s; Wildwood Amulet procs at 3/4 then full; Works Amulet one round per 12/10; Hill Amulet crits +0.25/+0.5.
- The Jeweler shows each made piece's rank and a row for the next: what it does, the materials and spores, and Rank up. Test `r281_jr.json`.

## 282. The currency change paid a tenth as much
- The user: the spores given for bindings, shards and ascension points (277) were far too many; cut by ten. A save not yet converted now gets 60 a binding, 600 a shard, 200 a point. A save already converted (`curV` 1) gives back nine tenths of what its bindings and shards paid, worked out from what it found less what its hybrid levels and evolves used (points cannot be worked out; there were next to none), never below 0 spores, with a village message. (Lectern prices are unchanged.)
- Test `r281_jr.json`: a converted save with 10 bindings and a shard found gave back 10,800; a fresh one with 10 bindings, a shard and 3 points gets 1,800.

## 283. Hard mode bosses and legendary guns
- The user: a hard mode for each boss, needing one of each gem from the previous five levels; beating it gives a legendary version of a gun with higher base damage and a very ornate, flashy finish; each boss has its own pool of guns so you can choose which to farm; every hard mode the same endgame strength.
- hard.js. Hard bosses: every level with a boss and every Behemoth (8). Their pools cover the 27 live guns: pistols; rifles; shotguns; bullet hoses; explosives; elemental guns; thrown guns; oddities (`POOLS`, in the order you meet them).
- The cost (`gemsFor`): one each of the materials of the five levels before it that have one (its own if there are not five before it), spent when the host starts the run (`spendHard`); the level must be cleared. The level picker shows HARD MODE with the gems (have/need), the power and the pool (owned ones marked). Not with endless.
- Strength: a hard level is played at HARD_POWER 22 whatever the boss (horde, events, spores and gun XP at that power; swarm/armor/shield asks of power 22); a level boss gets the strongest boss's health x1.35, a Behemoth's boss x1.35.
- The reward (descent.reward, each player): a legendary from that boss's pool not yet owned (`S.legend`), else 5,000 spores. A legendary gun: x1.25 base damage on its own shots (player `legendK`, in the bench figure too) and the legendary finish.
- The finish (guns.js tier 5 palette, view-model shader grain 2-4, clock `uLegT`): black-violet enamel engraved with fine gold scrollwork and curls, with molten orange veins that pulse; pearl ivory furniture inlaid with a fine gold lattice; polished gold that glints and pulses; coloured panels engraved; a bright sheen sweeps the length of the gun. No bolt-on hardware (the vault tiers' stars and badges are off at tier 5), so nothing new can float. Stills `r283_close.json` (4 guns, both sides), `r283_guns.json` (6 guns, plain vs legendary).
- Also: the level game no longer pays ascension points (nothing spends them).
- Tests: `r283_hard.json` (hard level 5 at power 22, cleared, a legendary from its pool), `r283_lobby.json`. A hard Behemoth run was not driven end to end (the test cannot play its phases).

## 284. Class levels: 10 class points each, no spell power
- The user: far too many class points (hundreds by class level 9); class levels should only be for class progression and talents, not health or spell power.
- CP_PER_LV 35 -> 10 (490 by level 50, about a whole class's talents). Old-rule points no longer stack on top: `cpEarned` is the larger of them and the level-based total; points to spend never show below 0 (`cpRaw` keeps the true value).
- `spellPower` no longer adds 3 (Mage 5) per class level; the level-up message and the records say only class points. (Max health from class levels was already 0.)

## 285. Talent trees for the five newer classes
- The user: the Gunslinger has no proper talent tree; make sure all newer classes have one.
- The Gunslinger, Brawler, Engineer, Sniper and Bomber had only the old lessons, written for class abilities they no longer have (Deadeye and the like). Each now has a talent tree like the Gunner's (talents.js TREES: three branches of five tiers, ranks bought with class points, tiers open at 3/6/9/12 ranks in the branch, a capstone at the bottom; the Training Yard shows trees for any class with one, so the old lessons no longer apply):
  - Gunslinger: Quickdraw (crit, reload and swap, fire rate, headshots, bounces), Showman (spell power and recharge), Drifter (speed, dash, dodge, a jump).
  - Brawler: Iron Hide (health, armor, shield, regen), Bruiser (damage up close, knockback, slides, crit damage, elites), Battle Rage (spells, speed).
  - Engineer: Field Kit (magazines, reload, ammo drops, fire rate, crit), Live Wire (spells, elements, blast size), Hard Shell (health, armor, shield, status damage, regen).
  - Sniper: Eagle Eye (headshots, long range, aimed crits, standing still, crit damage), Hookshot (grapple, speed, air damage, jumps, dash), Night Owl (spells, dodge).
  - Bomber: Demolition (blast size, grenade damage, more grenades and drops), Short Fuse (spells, elements), Bunker (armor, health, shield, dodge, regen).
  Only stats the game already applies; no healing from kills. About 500 points a class, as the Gunner's.
- Each class's three old lesson outfits now come with its class level (5, 15, 25) and say so in the wardrobe.
- Test `r285_trees.json` (a first talent learned in each tree; the Gunslinger's tree in the yard).

## 286. Achievements brought up to date
- The user got "Find every mod" without the newer mods; achievements should be current and relevant.
- "Every Mod" counted 28 (from before the build-craft mods); now every mod anyone can find, keystones and character mods included, a class's own spell mods aside (58), on its own count (`modsFoundAll`, from what you have found; a Mage's spell mods no longer stand in for others).
- "The Whole Valley" needed 19 levels + the Behemoths (from before the twentieth level): now 24 (`VALLEY_LEVELS` 20 + 4; levels.js cannot be imported into meta: building its table that early leaves it empty and the game will not start).
- New: Hard Target / No Mercy (beat a Behemoth on hard mode, 1 / 8), Legendary / Hall of Legends (1 / 10 legendary guns), Eventful / Seen It All (finish 10 / 50 level events), No End in Sight (stretch 10 in an endless level), Polished (a piece of jewelry to rank 3), Old Hobnail's Best (30 talent ranks), Spore Tycoon (250,000 spores). The counts come from where they happen (`hardWins`, `legends`, `events`, `endlessBest`, `jewel3`).
- The rest were checked: bindings and shards went in 277; the others count things that still happen.

## 287. Hard mode is for the Behemoths only
- The user: hard mode was meant for Behemoth levels only. `isHardBoss` is a Behemoth level; the four Behemoths' pools hold all 27 live guns: pistols and rifles; shotguns and bullet hoses; explosives and elements; thrown guns and oddities. Test `r287_hard.json` (hard level 6 at power 22, a legendary from the first pool).

## 288. Enemies no longer slow you
- The user: remove enemy abilities that slow; very annoying. Every enemy slow reached the player through `receiveDamage`'s slow arguments (the Frozen affix's hits and shots, roars, freezes, auras, trait hits); it is ignored now, and a "hit" of 1 damage that was only there to slow (roars, freezes, auras) does nothing at all. The Frozen affix keeps its look. The Mire Mold floor (a sector hazard, not an enemy) still drags.

## 289. Big crowds cost less
- The user: lag with a lot of enemies on screen; an easy fix that does not change the game much. Measured (headless, 230 enemies, one step): about 4.5-5.4 ms, 70% in enemy updates (movement physics ~37%, deciding ~20%, sight checks ~9%). Enemies are instanced (no extra draw calls), and the game already lowers its resolution when frames run slow.
- `Enemy.canSee` keeps its answer about a tenth of a second for the same target (0.38 -> 0.13 ms).
- An ordinary enemy more than 30 m (Manhattan 36 m) from every player decides every third frame and moves and animates every other frame, with the time that passed (elites, squads, carriers and bosses never). With most of the crowd that far: 3.1 ms a step (was 5.4). A crowd packed round you costs what it did.
- Checked: dg0, the level beats run, co-op shared drops.

## 290. Small ledges do not stop you; a jump off a wall is free
- The user: the character catches on small objects and ledges; jumping off walls should not cost a jump.
- Step-up (physics.moveCapsule): 64 high (was 50), and also off a hop or a drop (not on the way up a jump: vel.y <= 80 and 0.15 s after it), with a little give in the "is the raised spot clear" check (6, was 2: a bevelled edge stopped you dead).
- A jump while touching a wall in the air (contact in the last 0.25 s) kicks you off it, away and up, without using an air jump (0.3 s between kicks). Wall-run jumps already cost none.
- Test `r290_move.json`: boxes 40 and 60 high walked over (60 used to stop you), 100 still blocks; a jump against a tall box kicked off it with air jumps unchanged.

## 291. Bound mods keep their name; binding warns first; a binding bug
- The user: a mod bound into a hybrid showed "Not found yet"; it should say what it is, with a mark that you own none. And warn, when binding, that it binds to THAT gun.
- The bench: a mod you have had (`Meta.modFound`) but own none of shows its name and picture, dimmed, tagged OWN NONE, with "Bound into the X's hybrid" when it is (`Meta.hybridsWith`) and "Find another copy to use it here".
- The Lectern: choosing two mods shows a warning: it binds them to this gun only, for good, it works on no other gun, and for each mod whether a spare takes its place at rank 1 or you will own none. Binding takes a second press ("Yes, bind them to the X" / "Not yet").
- Bug: `makeHybrid` called `unfitEverywhere`, which had gone missing (NOTES 265's refactor), so a bind threw halfway: the first mod already used up. It is back (the mod comes off every gun, loadout set and character loadout).
- Test `r291_bind.json`.

## 292. Hall of Records, plainer
- The user: the Hall of Records is not intuitive; revise it with UX in mind.
- Left column: the four numbers (Highest level, Kills, Bosses, Spores), which the Record tab repeats, give way to "Closest challenges": the three nearest done, each with its count and bar. Tapping one opens Challenges.
- Ranks: a line says what renown is and where it comes from. The ladder opens scrolled to the rank you are working toward.
- Challenges: a filter row: To do (default), Ready to claim (only when there is one), Done, All, each with its count. The group heading reads "2 of 10 done". Each card: a medal (blank, gold "!" when ready, green tick when done), the name, what it takes, a bar with "600 / 800" beside it, and the rewards after a "Reward" label. The old % ring and the corner count said the same thing twice.
- Classes: every class shows, the Gunner too (CLASS_META never listed it, so the class everyone starts as was missing). Each has its portrait, Level x / 50, a bar to the next level, talents (or variants) learned and points to spend; the class you are playing is outlined. Locked classes say which level opens them. The stale "+N spell power" line is gone (NOTES 284). The tab shows classes open, e.g. 2/7.
- Arsenal: "Level 1 / 30  +0% damage" and a bar labelled "To level 2" (the old "40 to level 2" had no unit). Locked guns that had no hint say "Opens as you progress, then sold at the Forge".
- Record: grouped (The levels, Fighting, Collecting) with the new numbers (hard mode wins, best Endless stretch, level events, legendary guns, champions, kills in the air). The Survival numbers (rounds, best round, chests) are gone.
- Test `r292_rec.json`.

## 293. The loadout's guns: pick into a slot, and see what is on each gun
- The user: make choosing guns in the loadout more intuitive, with an area beneath showing what is equipped on the gun.
- Your guns are a grid of pictures. Each shows its level and how many mods it has, and a picked one has its slot number.
- Beneath them is one card per slot, Slot 1 and Slot 2. The highlighted slot is labelled "your next pick goes here". Clicking a slot highlights it, and clicking a gun puts it there. A gun that is already in the other slot swaps places, which replaces the old "a third pick swaps out the oldest".
- Each slot card shows the gun's picture, level, damage from levels, and "x of y mod slots used". It then shows every socket: each fitted mod with its picture and rank, empty sockets, and one line for the sockets still shut ("3 more slots open at gun level 8, 16 and 24"). It ends with the hybrid, the keystone (or "No keystone fitted" once the gun is level KEY_AT), and Legendary or Evolved. A line says mods are changed at Fernwick's Mutation Bench.
- Sniper: one slot plus a fixed card for the Intervention it brings, with that gun's mods. The Intervention is not in the sniper's grid.
- `Meta.setLoadoutSlot(i, name)`.
- Class chips: a locked class now says "Clear level N" (was "Rescue to unlock"). The class line drops the old Training Yard lessons and shows class points to spend instead.
- Test `r293_load.json`.

## 294. Gems 60% rarer
- The user: gems drop too often; cut them by 60%.
- `matChance` ×0.4: a boss 25% to 10%, a champion 10% to 4%, an elite 1.5% to 0.6%, an ordinary enemy 0.075% to 0.03%. Each party member still rolls their own.

## 295. Dual Wield no longer strips the main gun; no "0" damage numbers
- The user: using the Gunner's 4 (Dual Wield) took the effects off the gun until a swap away and back; and fire often showed "0" damage numbers.
- Dual Wield: the off hand fires by briefly making the other gun the active one (`tickOffhand`). A kill or a gun level-up in that moment ran `recompute()`, which builds the stats (and the gun's element glow, `vm.elems`) from the ACTIVE gun. So the main gun was left with the off gun's mods, usually none, until a swap rebuilt them. Now `recompute` is counted (`rcN`) and the off hand rebuilds the stats once the main gun is back if one happened. Old build: the fire mod 0.1 to 0 and the glow gone after an off-gun level-up; now 0.1 and fire/ice kept. Test `r295_dual.json`.
- "0": `dealDamage` shows a number for any hit over 0, and small reaction and zone ticks (a Steam Vent's 0.5s ticks, a Plasma Arc's zaps, a tether's share of a burn tick) can be under half a point. These rounded to "0". Numbers under 0.5 are no longer shown; the damage is still dealt. Plain gun hits with the Fire mod and firebombs on a boss showed no 0s in the tests (`r295_fire.json`, `r295_boss.json`).

## 296. Ctrl+W asks first; a player who left or rejoined no longer haunts the level
- The user: a friend pressed Ctrl+W and D and the game closed; when a player left and rejoined, their old body stayed, enemies chased it, and the door said 4 of 5 ready so the level could not end.
- Ctrl+W: a page cannot stop it in a window (the browser takes it); only the game's own fullscreen holds it (`navigator.keyboard.lock`). The leave-page prompt was only on in a round past 0 with the player alive; it is now on through a whole level (dead and watching too) and anywhere in a co-op session. The first Ctrl slide outside fullscreen each session shows a tip: slide with C, or turn on Fullscreen.
- Co-op: the room can keep listing a player whose tab closed or crashed, so `syncPeers` kept their ghost. Now every player sends a heartbeat (`hb`) with each presence update and every 2 s from a timer (which runs in menus and a hidden tab). A ghost with no heartbeat for 20 s is dropped (`pruneStale`): the body goes, enemies stop targeting it, the door stops counting it (`descent.rdy`, then `recheck()` opens it if everyone left is there), and the lobby list leaves them out. If the peer beats again, it comes back. A player rejoining under a new id with the same name drops their old body at once.
- Test `mp/duo_stale.py`: the mate's tab freezes after the host reaches the door; 24 s later the ghost is gone and the level ends.

## 297. Dual Wield's off hand fires at the gun's own held pace
- The user: Dual Wield made the other gun fire far too fast.
- The off hand called `fireWeapon` every `fireCd`, the gun's full tap rate. A held trigger on a gun that fires once per pull goes at half that (NOTES semi pacing), so off-hand semi guns fired twice as fast as you can hold them: Sawbuck 3.3/s against 1.7 held, Saloon Six 2.3 against 1.0, Intervention 1.3 against 0.7. Now a non-auto off gun waits twice its cooldown, and a drawn or charged gun at least 0.8 s. Bottomless's 1.2× was applied twice (in `rate()` and again on the off-hand cooldown); now once.
- The off hand also shared the main gun's sustain clock (`sustain`, `lastShotAt`, `hotBarrel`), so Hair Trigger and Hot Barrel ramped on the off hand's shots too. Each hand now keeps its own.
- Measured (`r297_dual.json`), off hand against held: Sawbuck 2.0 / 1.7, Saloon Six 1.3 / 1.0, Intervention 0.7 / 0.7, Lawman (auto) 8.7 / 7.7.

## 298. The Hive Mind: guests can hit it, it is solid, the edge is a rail
- The user: when the Brain collides with you, you end up inside it; co-op teammates could barely hit it; walking off the edge throws you back onto land, which is jarring.
- Guests' hits: the host gives raid parts (the Brain, its Nodes, the Mother, the Sisters) a hit cylinder by hand and marks them with `raidHeart`, so the hit test skips the rig. A guest's copy had neither, so it used the rig's body: the hidden rig, small and not where the Brain is. The enemy packet now carries the raid part's hit shape (`r[11]`: hitR, hitH, feetOffset, radius, half), and a guest's copy uses it (`E.ownHit`). In the test, a guest's rays at the downed Brain went 60 of 60, as the host's do.
- Solid: when it is down, drifting or dead (drop, dmg, final, dead), the Brain's body is an ellipsoid taken from its own model (0.42 of the box, inside the frill). A player inside it is moved out to the surface at their height over a few frames, and walking into it stops (`shoulder`). Started at its middle, the player was out at 1.2k within 12 frames.
- Edge: stepping past the web's edge now holds you 15 units inside it, like a rail (`nearestWalk`, the nearest point on the islands, bridges, ring and causeway). Speed heading off the edge stops; speed along it carries on. A small ring shows where you touched. The old throw-back (25% health) is still there for anyone who ends up under the web some other way.
- Test `mp/duo_hive2.py`.

## 299. Fewer mods, keystones and outfits deep and in a party; class levels 25% faster
- The user: mods and cosmetics still drop too often (11 mods from one map); class XP +25%.
- Why: a deep level has more kills (`LEVEL_HORDE × levelK`, ~1,400 at level 15), a party's horde is 1 + 0.6 per teammate bigger, and every player rolls every kill (NOTES 274). Elites, 12–14% of a deep level, were most of the drops. The Nightmare makes it denser, not longer, so it was not the cause.
- Now per kill, ordinary and elite drop chances (mods, keystones, outfits) are divided by levelK × the party factor, champions by the party factor, bosses unchanged. Gems by the party factor only (NOTES 294 set them for a solo level). Elite mod chance 0.012 to 0.008; outfit chance elites 0.01 to 0.003, others 0.0008 to 0.0005. The certain mod each level is kept.
- Expected per player per level (with the certain mod): mods solo level 15: 4.0 to 2.2; party of 5, level 15: 10.0 to 2.1; level 20: 13.5 to 2.2. Outfits solo level 15: 2.8 to 0.6; party of 5: 9.2 to 0.6. Keystones party of 5, level 15: 2.6 to 0.5.
- Class XP: each clear counts 1.25 (`CLS_XP_K`).

## 300. Back up and restore the save
- The user asked whether clearing the cache deletes progress. The cache alone does not; clearing cookies and site data does. The save is `localStorage['dmh-meta-v1']`.
- Settings, Progress card (in the village and title menus, beside Reset Progress): BACK UP SAVE downloads `gnomes-with-guns-save-YYYY-MM-DD.json` (`Meta.exportSave`: the whole save in a small wrapper). RESTORE SAVE picks a file, checks it is one of these, asks for a second press ("PRESS AGAIN: REPLACE MY PROGRESS"), writes it (`Meta.importSave`) and reloads. A line says progress lives in this browser and clearing site data erases it.
- Test `r300_save.json`: export, a bad file refused, the good one restored.

## 301. A hybrid takes the gun's first mod slot, for good
- The user: binding two mods into one should lock it into a slot that it occupies permanently.
- It was an extra on the gun, outside the slots. Now `Meta.modRoom(gun)` = the gun's slots less one when it has a hybrid; fitting, twins and loadout sets go by it. Binding on a gun whose slots are all full takes off the last mod fitted.
- Bench: the first socket shows the hybrid (both mods' pictures, "Hybrid, Level n, bound", a lock, a gold edge); it cannot be clicked off. The gun list counts it ("5/5 mods"). Loadout slot cards show it as the first socket and count it in "slots used". The Lectern's warning says it takes the gun's first mod slot for good.
- Old saves: a gun that had a hybrid and every slot full loses its last fitted mod on load (it goes back to the drawer).
- Test `r301_hyb.json`: 5 slots full, bind: 4 mods left, room 4, a fifth fit refused.

## 302. The five older classes learn variants, like the Gunner and the Mage
- The user: the newer classes had stat talent trees; they should alter their abilities or give variants as the Mage and Gunner do.
- `VARIANTS` now has gunslinger, brawler, engineer, sniper and bomber. Each has its F ability (key `f`, open at class level 1) and its four spells, at their own levels. Each slot has two variants (another way it works; one fitted at a time) and two alterations (always on once learned), at 30 and 20 class points. The Sniper's hook is on F and on 1, so it has one row (F); it is 4 rows. The talent trees are no longer used for them. Class points are counted against variants (`cpRaw`), so points spent on talents come back.
- F variants: the old Training Yard's (Rapid Eye and Dead Calm, Long Charge and Shoulder Check, Overclock and Long Watch, Long Line and Landing Roll, Cluster Charge and Twin Satchel). `Meta.variant` reads the F pick, so `P.cv` works as before. F alterations: Full Chamber, Called Shot; Trample, Iron Hide; Incendiary Rounds, Quick Assembly; Quick Reel, Slingshot; Sticky Fire, Big Bang.
- Spells:
  - Gunslinger: Fan (Powder Rounds, Six for One; Speed Loader, Hobble), Ricochet (Scattershot, Long Bounce; Hot Lead, Tumble), Quick Hands (Snap Shot, Hair Trigger; Practiced Hands, Quick Step), High Noon (Quick Draw, Sunset; Holster, Branded).
  - Brawler: Haymaker (Shockwave, Haul; Ringing, Split Knuckles), Whirlwind (Wide Arc, Long Spin; Serrated, Deflect), Battle Cry (War Cry, Terror; Big Lungs, Second Wind), Bloodrage (Iron Fists, Long Rage; Fury, Thick Blood).
  - Engineer: Tesla (Arc Lance, Chain Coil; Long Coil, Lockdown), Mines (Heavy Mine, Shock Mines; Extra Mines, Firebomb Mines), Repair Drone (Patch Kit, Guard Drone; Armed Drone, Long Battery), Orbital (Sweeping Ray, Strike Package; Quick Lock, Scorched Earth).
  - Sniper: Rift (Collapse, Long Tear; Exposed, Aftershock), Owl (Hawk, Sparrows; Talons, Spotter), Chopper (Rocket Pods, Long Patrol; Ground Crew, Incendiary).
  - Bomber: Napalm (Fire Wall, Sticky Napalm; Slow Burn, Tar), Cluster (Big Bomblets, Firelets; More Bomblets, Concussion), Mortar (Creeping Barrage, Heavy Shell; Extra Shells, Incendiary Shells), Carpet (Crossing Runs, Firebombing; Long Run, Ground Crew).
- Helpers: `CDK` (cooldown alterations), `refill(P)`, the `qhrate` and `brfist` buffs; marks use `E.markUntil`/`markAmt`; healing from these is one-off (Second Wind 15%, Patch Kit 35%), none from kills.
- Training Yard labels use the key in capitals (F). Test `r302_vars.json` casts every ability of every class with each variant and all alterations: no errors. `r302_yard.json`: still.

## 303. Legendaries: given at the clear, shown big, a gun of their own
- The user: beat a hard mode boss and got no legendary; make it obvious when you get one; a legendary should be a new gun listed, not replace the old one.
- Why none: the legendary was given in `reward()`, which runs when you take the portal home. Leaving any other way (the pause menu, quitting) after the boss died gave nothing. Now `legendWon()` runs the moment the level is cleared (host in `clear()`, guests when the clear arrives) and once only (`legendGot`); `reward()` reuses it.
- Obvious: a full-screen reveal (`showLegend` in main.js): dark gold backdrop, turning rays, the gun in its finish, "Legendary Copperhead" and what it is, a fanfare, a toast. It does not take the mouse and fades after 7.5 s. The level-complete screen opens with a gold Legendary Gun card.
- A gun of its own: `data.js` adds all 27 "Legendary X" guns to the end of the weapon list, always in the same order (indexes agree between players). Each has `legendOf` (its plain gun) and `legend`. Model, feel, special and name checks go by `legendOf || name` (guns.js, signatures.js `sigOf` and descriptions, modfit, entities, viewmodel, the bench and Lectern lookups). Ownership, level, mods, keystone and hybrid go by its own name. `Meta.ownsGun('Legendary X')` = `Meta.legendary('X')`. Old saves: a gun made legendary before is now plain again, and its Legendary gun is owned.
- Getting one starts it at the plain gun's level (`setLegendary` copies the XP). Damage ×1.25 and the finish now go by `W.legend`. Unowned legendaries stay out of lists, chests, the Forge and gun counts; owned ones show in the Arsenal. The loadout shows them as gold tiles.
- Test `r303_leg.json`: hard level 6 cleared: Legendary Lawman owned, the Lawman still there, ×1.25 when held. `r303_load.json`: loadout still.
- `dg0.json` now prints `[102,[],[]]`: it builds every gun, and the 27 legendaries are guns now (55 + 27), all built without errors.

## 304. Class descriptions that match the game; the Gunslinger takes three guns
- The user: the class descriptions in the loadout need updating to accurate info.
- Each class's list (classes.js `kit`) is rewritten from the code: its spells and the class levels they open at, its F ability (Deadeye is 50% faster fire, no spread and no ammo used; it never made every shot a crit), its Q with the share of spell power it deals (class_melee.js), its grenade (CLASS_GRENADE), its stats, and that the Training Yard teaches other ways for every ability. The Sniper's list says the hook is on 1 and on F. The Mage's says its spell power grows with the level's power.
- The Gunslinger "carries three guns" (`slotBase` 3), but the loadout picked two, so the third slot started empty. `loadoutSize` is 3 for the Gunslinger.
- Deadeye's base line in the Training Yard is corrected the same way.
- Test `r304_cls.json`: still of the Gunslinger's panel and three picked guns.

## 305. Spell power for every class, and what it does
- The user: add ways to raise spell power for all classes, and explain what it benefits.
- Before, spell power was a flat 30 for everyone but the Mage (its grew with the level), with no way to raise it once talents went (NOTES 302). It set the Q for every class and the Gunner's and Mage's spells; the five older classes' spells ignored it (they scale with enemy health, `hn`).
- Now (`player.js`): `spellBase` = 30 + 6 per level power above 1 (the Mage 12; hard mode at power 22). `spellBonus` = the SpellPower stat + the Mage's shield passive. `spellPower` = base + bonus. `spellK` = power ÷ base. The older classes' spells (`hn`) are multiplied by `spellK`, so anything that raises spell power raises their spells too. The Gunner's per-shot bonus counts 30 + its own bonus, not the level's growth (it would have run away at depth).
- New character mod: Spell Focus (`spellpow`), +3 spell power a rank (+30 at rank 10). Picture: Elemental Damage's. It is in the drops and in "find every mod".
- Explained: the loadout's class panel says "Spell power N on this level. Your Q and your spells hit with it" (and the Gunner's per-shot and the Mage's shield parts), that it grows with the level's power, and what Spell Focus adds. The stat sheet already lists it.
- Test `r305_sp.json`: Bomber, level 10, Spell Focus rank 5: base 78, +15, 93 (×1.19 on spells); the panel says 93.

## 306. The older classes' ability is on hold Q
- The user: for the newer classes, their F ability should be the hold Q ability.
- (The ability key was Z since NOTES 151; F is use and talk.) For a class with an ability (Brawler, Engineer, Sniper, Bomber; the Gunslinger until NOTES 307), holding Q now uses it, and their Q blast (Haymaker, Arc Wrench, Stock Bash, Powder Burst) moved to Z. The Gunner and the Mage keep their blast on hold Q. A tap of Q is still the quick melee.
- HUD: the blast shows its key (Z for these classes); the controls list says HOLD Q for the ability and Z for the blast. The class lists in the loadout say the same, and the Training Yard's F row is labelled Q.
- Test `r306_q.json`: Brawler hold Q: Bull Rush; Z: the blast. Gunner hold Q: the blast.

## 307. The Gunslinger: Gilded Strike in place of Deadeye
- The user: Deadeye (faster fire, no spread, free ammo) is too like the Gunner; make the Gunslinger's Q a magical melee ability like the others.
- Deadeye is gone (`ability: ''`), so hold Q is the Gunslinger's blast, as for the Gunner and the Mage. Pistol Whip became Gilded Strike (class_melee.js): cooldown 5 s, range 320, 70% of spell power, dazes for 1 s, and marks what it hits (`extra.mark`: 20% more damage from you for 4 s, through `E.markUntil`/`markAmt`). Look: a gold slash where it lands and a flash.
- Training Yard, Q row: Gilded Lance (a narrow line 2.2× as long, 30% harder) and Gilded Ring (all round you, 20% less hard); Branding (marks last 8 s and are worth 35%) and Reload Charm (tops up the magazine). Points spent on the Deadeye row come back (their ids no longer exist, so they cost nothing).
- Test `r307_gs.json`: the strike hits 2 within its range, the Lance 4 out to 700, the Ring 2 round you; marks at 35% with Branding; the magazine topped up.

## 308. Plain wording across the game
- The user: review every sentence and description and make sure it reads plainly, not like AI.
- Gun tips (signatures.js, signatures2.js): all 53 `play:` lines rewritten as plain how-to-use lines.
- Stat wording: "half again" → 50%, "N% less hard" → N% less damage, "harder" → more damage, "a quarter" → 25%, "round you" → around you, "dearer" → more expensive, "for a moment" → briefly, "alight" → on fire.
- Class blurbs, builds lines, level and beat text, Brain banner, legendary reveal, Gilded Strike, village greetings (village.js HELLO) and NPC descriptions (Trainer, Lectern) now say what the thing does.
- Challenge Board contracts keep their names; the flavour line under each is now "Win the run with these rules for a one-time bonus."
- No long dashes left in on-screen strings. dg0 [102,[],[]].

## 309. More outfits, and outfits on early levels
- The user: make more chest outfits and have them available at lower levels and stages.
- 12 new outfits (cosmetics.js): Wool Poncho, Shepherd (the poncho style, which had no outfit), Village Tunic, Red Tunic, Winter Knit, Cream Knit, Farmhand, Miner, Hunter, Tinker, Postman, Deckhand. 40 outfits now.
- Two new styles (character.js): `tunic` (a laced V neck over a linen undershirt, dark hem and cuffs) and `knit` (a patterned band with diamonds across the chest, two cables front and back, ribbed hem and cuffs, roll neck).
- Drops (cos_drops.js): outfits cost the most, so the shared worth order put every outfit on the last levels. Outfits are now sorted on their own: 60% drop on any level, the rest are spread over every level from Bramble on. Other slots are unchanged.
- Test hook `__cosOfLevel`. Tests `cos/o309.json`, `cos/o309c.json` (stills), `r309_src.json` (which outfits each level holds). dg0 [102,[],[]].

## 310. Outfits swapped, more hair, long hair redone, halo, Nightmare challenges
- The user: drop the poncho and shepherd outfits and the plain tunics; add more hairstyles; long hair stuck to the neck and clipped the clothes; the halo should float above the hat; the Nightmare statue challenges never counted.
- Outfits: Wool Poncho, Shepherd, Village Tunic and Red Tunic are gone (and the `tunic` style). New styles and outfits: Knight's Tabard (`tabard`: mail rings on the body and arms, a tabard front and back with a toadstool crest), Patchwork (`patchwork`: a coat of patches, mismatched buttons, stitched seams, elbow patches), Bandolero (`bandolier`: two cartridge belts crossed front and back), Brigandine (`brigandine`: rows of riveted plates, a stiff collar, leather bracers).
- Long hair: the `skirt` shell's hanging part now lies over the back at `hang` off the torso (`torsoAt`), so it clears collars and coats, narrower (0.82 rad either side) with fine strands and uneven tapered ends. New `skirt` arguments `wav` and `plk` set how wavy and how separate the strands are. Under the Ghillie cloak long hair stays short (tucked into the hood). The Drifter's fallen hood is left off under long, mullet, ringlets, bun, shaggy and ponytail hair.
- New hairstyles: Mullet, Shaggy, Low Bun, Ringlets, Side Braid. Hair is free to pick, as before.
- Halo hat: the ring floats 24 above the tip, flat, centred over the head, and bobs (`R.halo`, animateCharacter).
- Nightmare challenges (Bad Dream, Night Terrors, Waking Nightmare): the statue clears were bumped into stats.nmClears, but `nmClears` is also a DERIVED stat (survival maps cleared on Nightmare), so the challenges always read 0. They count `nmLvClears` now; a save's old stats.nmClears is carried over once, so past clears are restored. Audit of every challenge stat: no other one is shadowed or never counted.
- Tests: `cos/o310.json`, `cos/h310*.json`, `cos/halo310.json` (stills), `r310_nm.json` (wake the statue, clear the level: nmLvClears 1). dg0 [102,[],[]].

## 311. Moustache on the face; long hair falls straight from the head
- The user: with only a moustache it floats off the face (side view); long hairstyles bend in too much at the neck.
- Moustache: its points were placed for lying on a beard (z about 22). With no beard each point is now set on the head's surface at its height (`faceZ`, the same egg as headPt) plus 60% of its thickness, and it is added to the head, not the beard group (which tilts forward under the Ghillie cloak).
- Hanging hair (`skirt` with `hang`: long, mullet): below the widest part of the head (y 13) it no longer follows the egg in round the jaw; it falls straight and then out over the back. Ponytail: its path after the tie is laid over the back with `torsoAt` at about 5 off it instead of a fixed depth.
- Tests: `cos/st311.json`, `cos/h311.json` (stills). dg0 [102,[],[]].

## 312. Cowboy hats and the Horned Helm sit on the head
- The user: the cowboy hat and the viking hat aren't snug to the head.
- Cowboy Hat and White Hat: built into a group drawn at 0.86 across and 2.4 lower, so the crown sits close on the head; a dark sweatband ring under the brim (r 21.4 to 27.8) closes the gap that showed between brim and head.
- Horned Helm: the steel cap is 47 x 43.4 (was 55 x 51) and comes down to the brow (y -1.4); the brass rim follows it; the square ridge plate is now a thin brass fin following the dome; the horns sit closer on the sides.
- Test `cos/hat312.json` (front, side, back, and over long hair). dg0 [102,[],[]].

## 313. Several hybrids on one gun
- The user: you should be able to put more than one hybrid into a gun.
- Save: `S.hybrid[gun]` is a list of { a, b, lv }. On load an old save's single hybrid becomes a list of one (before the old currency and damage-mod migrations, which now walk the list).
- Meta: `hybridsOf(gun)` (the list), `hybridOf` (the first, kept for old callers), `canHybrid(gun)` (fewer hybrids than the gun's open mod slots, or none yet), `makeHybrid` adds to the list, `levelHybrid(gun, i)`, `modRoom` = slots less the number of hybrids, `hybridsWith` and `payoffs` look at every hybrid.
- Each hybrid takes one mod slot for good, so a gun holds up to as many as it has open slots (2 at level 1, up to 5).
- Lectern: HYBRIDS n/slots box lists each hybrid with its own Level up button (`data-hylv` = index) and offers another bind while there is room. Mutation Bench: one plaque and one bound socket per hybrid, first in the rail. Loadout cards, the gun list counts, the HUD gun card ("3 hybrids") and the player's stats count every hybrid.
- Test `r313_hy.json`: an old save's hybrid is migrated; two more bound on a level 30 Copperhead (3 of 5 slots, 2 left for mods); Lectern and Bench stills. dg0 [102,[],[]].

## 314. Fix: the lobby's NEXT: LOADOUT button did nothing
- NOTES 313 renamed the loadout card's `Hy` to `Hys`/`nh`, but the "N of M mod slots used" line further down still read `Hy`, so building the loadout page threw (ReferenceError) and the page never drew. It counts `fit.length + nh` now. No other stray hybrid names (checked every file).
- Test `r314_lb.json`: open the lobby, press NEXT: LOADOUT, no page errors, the loadout page shows. Run it after any change to the lobby.

## 315. A new build reaches players at once
- The user still could not open the loadout page right after NOTES 314 went up. The page works in tests (every class, a save with hybrids old and new, every gun at level 30). GitHub Pages serves game.js with a 10 minute cache and index.html loaded plain `game.js`, so browsers kept the broken build.
- ship.sh now loads `game.js?v=<first 10 of its md5>` in docs/index.html and docs/range.html, so each new build is a new address and is fetched straight away.
- Test `r315_lb.json` (the loadout page for every class with hybrids on two guns).

## 316. Engineer turret: less damage, slower to evolve
- The user: engineer turrets do too much damage; they keep evolving.
- Its shots were 2x (24% of an enemy's health a shot at depth, before its type) and also took every damage bonus you carry (damageMult); four evolutions made it 2x damage and 1.4x fire rate, after 24/72/144/240 turret kills.
- Now: base 1.3x (35% less), each evolution +15% damage and +5% fire rate (full: 1.6x and 1.2x), needing 45/135/270/450 kills (1.5x a gun's evolve count, was 0.8x). Fully evolved it does about 55% less than before; fresh, 35% less. The toast says the new numbers.
- dg0 [102,[],[]], lobby test clean.

## 317. The engineer turret no longer evolves in a run
- The user: guns don't evolve any more (they level up between runs and evolve at the Lectern), so the turret shouldn't either.
- Removed `turretEvo`, `turretNeed`, `turretK`, `turretTier`, the TURRET EVOLVED banner and toast. Turret kills give nothing extra.
- Its strength is fixed in a run: base 1.5x (was 2x fresh, up to 4x damage and 1.4x fire rate fully evolved before NOTES 316), plus 1% damage per Engineer class level past the first (up to +49% at class level 50), the way guns grow with their own level. Time out and fire rate no longer grow either.
- Test `r317_tur.json`: an engineer on level 3 calls the turret (hold Q); it fires and kills (19 kills in about 10 s), no errors. dg0 [102,[],[]].

## 318. The engineer's shoulder turret looks right in first person
- The user: the hold Q turret model is glitchy.
- It was a world object placed in front of the camera every frame: it fell a frame behind when you turned, went into walls, and took the world's fog. It is now drawn in the gun-in-hand layer (vm.scene, the camera's own space, depth cleared), so it sits still at the top right and is always crisp. Its aim works from where it sits in the world (W0) and `muzzle()` turns its point back into the world for the shots.
- The shoulder plate, leather straps and rivets hung below it as loose blocks: hidden in first person, and a gunmetal strut now runs from the swivel down out of the corner of the screen. The workbench model is unchanged.
- Only one shoulder turret exists at a time (`game._shoulderT`).
- Test `r318_tur.json` (four stills while turning). r317_tur still kills, dg0 [102,[],[]].

## 319. Spell power is now plain spell damage
- The user: the spell power maths (your points over the level's own number, which grows with the level) is over complicated and not worth it.
- Now one number: spell damage, a percent. `spellBonus()` is a share (Spell Focus +4% a rank, +40% at rank 10; the Mage +1% for every 2 shield). `spellK()` = 1 + bonus, `spellPower()` = the level's base x (1 + bonus), so spells still keep up with the level on their own and the bonus counts the same everywhere. The Gunner's per-shot bonus is 15 x (1 + bonus) a shot (split across pellets).
- Text: Spell Focus reads "+N% spell damage (your Q and your spells)"; the HUD stat sheet shows "Spell damage +N%"; the lobby line says the one percent and where it comes from. Kit lines no longer quote "N% of spell power as damage"; the Gunner, Mage, Imbue, Sentry and Drinking Skin lines say spell damage. The Engineer kit no longer says the turret grows from kills (NOTES 317).
- Test `r319_sp.json`: +0.4 bonus gives spellK 1.4 on level 3. Lobby test clean, dg0 [102,[],[]].

## 320. Character mods cost more to rank up
- The user: character mods 2x as expensive to upgrade; Shield and Armor 3x.
- mods.js `modCostOf(id, r)`: modCost(r) x 2 for body (character) mods, x 3 for Shield and Armor; gun, spell and keystone mods unchanged. Used by Meta.upgradeMod, the payoffs list and both places in the Mutation Bench that show a rank-up price.
- From rank 1 / 5 / 9: gun mods 100 / 835 / 6,976; character mods 200 / 1,670 / 13,952; Shield and Armor 300 / 2,505 / 20,928. Ranks already bought are kept.
- Test `r320_mc.json` (test hook `__modCostOf`). dg0 [102,[],[]], lobby test clean.

## 321. Spell Focus: twice the value, twice the price
- The user: double Spell Focus's value and make it 2x price.
- +8% spell damage a rank (+80% at rank 10; was +4%). Rank ups cost 4x a gun mod's (twice the character-mod 2x): 400 / 3,340 / 27,904 from ranks 1 / 5 / 9. The lobby line says 8% a rank.

## 322. The Brain (and the Behemoth) can't get stuck in the air
- The user: the Brain rose, stayed immune and never came down; the party had to quit.
- Ways the fight could hang, all closed:
  - The Brain is found by `g.boss`. If the boss slot pointed at something else, `brainE()` was null: in the rise phase the clock held at 0 for good (raised and immune). `brainE()` now finds the Brain among the enemies and puts it back in the slot; the rise clock waits on `brainE()`.
  - Sever phase: a Node that left the fight without dying stayed "alive" in its slot and could never be cut, and a missing Node with no cut timer never grew back. Both now regrow (`work`).
  - Wipe phase (enrage or the final stand timer): its lethal markers went off once. Anyone who lived through them (in the air, out of reach, or not taking damage) left the fight hanging with the Brain up and immune. The wipe now goes off again every 4 s while anyone is alive. Same for the Behemoth's wipe (raid.js).
- Test `r322_hive.json` (level 12 solo): boss slot stolen, then found again; a Node removed, then regrown; all five cut, the Brain drops (phase 3); enrage forces the wipe and it repeats. dg0 [102,[],[]].

## 323. The town grows west: the Firing Range
- The user: make the town bigger and add a firing range so people can test their guns.
- map_village.js: a new district past the west edge of the hollow, `RNG` x -6300 to -3300, y 340 to 1460 (30 m long, 11 m wide). A road (PATHS) runs from the Dressing Porch path past the shop to it, through a gap in the west thicket and the west wall (the Blocker there is split round the gap; the range has its own walls on its other three sides). Inside: a packed-earth floor with lane lines, white fences and lanterns down both sides, a covered shooting bay at the east end (a bench per lane, screens between lanes, plank roof, gun racks along the fences, crates), four lanes west to an earth bank with hay bales and straw butts, lane boards (6, 12, 16, 25 m), and the gate with a "Firing Range" board (sign_art.js `range`, `lane6`... styles). The wood round the hollow and the giants' roots keep off it; a wildflower drift and a mossy log moved off the road.
- village.js: walk into the range and your class and loadout guns are in your hands (the Sniper's Intervention too), nine dummies stand in the lanes (one at 6 m; three side by side at 12 m for splash; four in a row from 16 m for pierce; one at 25 m). They never fall (health kept up), never move or hit back, drop nothing. Walk out and the dummies go and your guns are put away (what you had before is put back). Leaving the village for a run does the same.
- game.js: at the range, fire, aim, reload and changing guns work; melee, grenades and abilities stay off. Range dummies are never recycled.
- hud.js `drawRangeHud`: in the range the village HUD shows the gun's sights and ammo, the damage numbers, and a board: damage a second now, average since your first hit, total (then the last fight's average, best second and total).
- net.js: range dummies are each player's own: the host does not send them, and a guest in the village ignores enemy packets.
- Test `r323_rng.json`: enter, two loadout guns, 9 dummies; firing for 4 s counts damage; walking out clears them and hides the gun. Village clip/float scans: nothing new in the range; floating 0. dg0 [102,[],[]], lobby test clean.

## 324. Practice counts for nothing; a gun rack at the Firing Range
- The user: the Training Ground was completing challenges; it must give no progress or XP. And at the range, let players pick any of their guns easily.
- meta.js `setPractice` / `practice()`: while on, bump, best, addXp, roundCleared, bossKilled, won, giveMod, addMat, giveCos, rescue, clearLevel, addGunKill, setLegendary and earning spores do nothing. So no stats, challenges, renown, class or gun XP, spores, mods or drops. Spending still works. On for the whole Training Ground page (startRange) and while you are in the town's Firing Range (rangeIn / rangeOut).
- The Firing Range has a Gun Rack station by the south rack ([F]): a window of every gun you own (village_ui `rangeguns`); pick one and it goes into your hand (into the slot you hold; a gun you already carry is switched to), and the damage board starts again.
- Test `r324_rg.json`: in the range, bump / addXp / addSpores / gun XP change nothing; the rack puts the Widowmaker in hand; leaving turns practice off. dg0 [102,[],[]], lobby and range tests clean.

## 325. Menus keep their place when you click
- The user: clicking something in a menu scrolled it back to the top.
- ui_scroll.js `keepScroll(root, draw)`: notes the scroll of every scrolled box in a menu, redraws it, and puts each box (matched by tag, class and order) back where it was. Used by the village windows (same window only; a new window opens at the top), the Mutation Bench, the lobby, the wardrobe and the party panel.
- Test `r325_sc.json`: the Lectern's gun list at 400 stays at 400 after picking a gun; the Bench's list and main column stay at 250 after picking a gun. dg0 [102,[],[]], lobby test clean.

## 326. The Leviathan
- The user: the Drowned Bell should be called the Leviathan; the water level was inconsistent and should only drop once all three levers are turned; a knocked-down platform needs to show clearly it is out for a while; its slams were jarring and its moves too quick and sudden; it did nothing threatening in its last stand.
- Name: the Behemoth is "The Leviathan" (content.json, dest.js, bell.js). The ordinary level boss that was also called The Leviathan (ward mech, "Most Of It Is Still Below") is now "The Kraken", so the two can't be mixed up (the Behemoth's lookup found the other one first). `heartE()` finds it again if the boss slot points elsewhere (as NOTES 322).
- Water: stays full while any valve is still to turn; when the third is open it drains over a few seconds (water follows its level at dt*1.2). A valve within 0.5% of open counts as open (rounding left one stuck at 99.99%).
- Broken platform (12 s, was 10): it sinks right under the water and tilts; a bright red ring and a red wash lie on the water over it; twenty marks round it light up one by one as its time runs out; bubbles rise where it went down; a burst of dust and a crash when it breaks. Guests get its timer (state[13]).
- Movement: the body turns toward where it wants to go at a set pace (`steer`, `swimTo`) and never jumps round the ring (the slam used to set its angle outright; guests corrected by snapping). Every joint follows its target more slowly (2.8, was 5; 4.2 in a slam, was 9). The slam: 3.4 s warning (was 2.3), an eased rise, a hold over the platform, the drop, a slow pull back. Stranded, it thrashes slower (2.6, was 5). Shake on a break 1600 (was 2600).
- New threats, all hazards (guests see them):
  - Draining: it spits bile at whoever is turning a valve (a mark, then a pool that burns for 6 s, so you have to step off and the valve stops); slams every 5.5 to 8.5 s; the lantern sweeps every 7 to 11 s.
  - Stunned (damage phase): it writhes where it lies (the body still moves), thrashes rings out from its middle every 4 s, strikes at whoever is in its reach every 3.2 s (the head draws back and lunges at the mark; `aimHead`), spits pools of bile at up to three of you every 5 s; out of reach it spits instead of striking.
  - Final stand: the water comes back as it dies (up to 70%: the floor hurts more and more), it strikes every 2.2 s, sweeps its lantern every 9 s, thrashes a ring every 5 s, and more adds come.
- Tests: `r326_lev.json` (stills of the slam, the break, the stunned phase and the final stand; one valve leaves the water full; all three drain it; hazards in the damage phase; strikes and rising water in the final stand), `mp/duo_bell.py` (two players: valves, water, the bell, damage, the clear).

## 327. The other Behemoths are dangerous in every phase
- The user: the Behemoths are one-dimensional; while you do the mechanic there is little danger, and in the damage phase it lies still with no threat.
- The Mother Mold (raid.js): kneeling for damage, its hands and gaze keep coming (pressure at 0.75) and its open chest breathes out a ring of spores every 4.5 s (`chest`; in the final stand too). While you gather, whoever carries a cinder is hunted: a hand (or its gaze, out of reach) comes down where they are going every 2.2 to 3.4 s (`hunt`).
- The Hive Mind (hive.js): down on the island it keeps lashing tendrils, raising spikes and sending adds (pressure at 0.7), and pulses every 5 s (was 6.5). While you cut, its pressure runs at 1.25 and infection comes a little sooner.
- The Graft Sisters (sisters.js): back to back on the bridge they still use their moves on you (at 0.75), on top of their rings (which now keep their own clock instead of Bloom's).
- Test `r327_beh.json` (the Mother's and the Sisters' damage phases lay hazards).

## 328. Behemoth spoils
- The user: Behemoths don't give anything worthwhile.
- descent.js `spoils()`, at the clear, for every player who was there (host and guests): 3,000 + 200 x power spores (doubled the first time you beat that Behemoth), two mods from the drop pool, and a keystone you don't own yet (or 1,500 more spores if you have them all). A banner "BEHEMOTH SLAIN" and toasts list them. Stats `beh_<key>` and `behemoths`. Practice (NOTES 324) gives nothing.
- Test `r328_sp.json`: level 18 (power 15) gives 12,000 spores, two mods and a keystone the first time; 6,000 the next.

## 329. Burrowing worms can't drag a fight out
- The user: you can't hit worms while they are burrowed, they move often, they are usually the last creature left and take forever to kill.
- Shoot the churned ground over a digging worm (a hitscan shot into the floor within 130 of it) or blow something up near it, and it is driven up where it is, taking half the shot's damage, and stays up a while before it can dig again (`Player.flushWorms`; on the host's own worms).
- With three or fewer creatures left (bosses and raid pieces aside) a worm stops digging: one under the ground comes up at once, and none goes down again (`Enemy.lastFew`).
- They stay up longer between digs (4 s, was 2.5) and dig for at most 5 s (was 7.5) before coming up.
- Test `r329_worm.json`. dg0 [102,[],[]]; lobby, range and hive tests clean.

## 330. The next part of a level starts with up to 25 left
- The user: having to kill every enemy before the next event starts is annoying; allow about 25.
- game.js tickRound: in a level (not endless, not a Behemoth), once the horde is all let out, the event starts with up to 25 of it still alive; and once the event is done, the finale (or the boss) starts with up to 25 still alive. They stay and fight on. Only the end of the level (the clear) still waits for every last one; a boss's death still takes the rest with it.
- Test `r330_len.json`: with the horde out and 5 left, the event (hold) starts. r310 (Nightmare clear) and r322 (Brain) still pass. dg0 [102,[],[]].

## 331. Classes top out at 15, level faster, and harder fights pay more
- The user: no need for 50 class levels when everything is open by 10 to 15; harder enemies should give more class XP; classes still level too slowly.
- meta.js: CLASS_MAX_LEVEL 15 (was 50). Class points 40 a level (was 10): 560 by level 15, and a class's whole Training Yard costs 500 (the Sniper's 400). A save past 15 counts as 15, and every level's points are more than before, so nothing learned is lost.
- Class XP: a stretch gives 2.5 (was 1.25) times 1 + 12% for each point of the level's power past the first (hard mode at power 22: 3.5x). Kills add class XP: an elite 0.15, a champion 0.6, a boss 4 (a final boss 8) (`Meta.addClsXp`).
- With one class and no elite kills: level 10 after five level clears, 15 after nine.
- Class gear (each class's three pieces of clothing) comes at class levels 3, 8 and 13 (was 5, 15 and 25). The Engineer's turret gains 3.5% a level (was 1%), still +49% at the top. The lobby says "Level N of 15".
- Test `r331_cls.json`. dg0 [102,[],[]], lobby test clean.

## 332. Ordinary creatures' shockwaves come less often
- The user: regular enemies with shockwaves set them off too much.
- traits.js `quakeOk`: a golem's blow (Stone Golem, Rustcap Golem: a ring on every hit that landed) shakes the ground at most every 7 s per golem, and a ring from any ordinary creature (golem blows, and the erupt ring a freshly split creature leaves when it dies) comes at most every 3 s across the whole room. Bosses' and Behemoths' rings are untouched. dg0 [102,[],[]].

## 333. Hold-Q spells reach further and hit like it
- The user: the Q abilities don't feel impactful, don't reach far enough, and their animation and effects are weak.
- class_melee.js: about twice the reach (Concussive Blast 760, was 380; Warping Blast 780; Gilded Strike 650; Haymaker 600; Arc Wrench 650; Stock Bash 600; Powder Burst 650 all round) and half as much damage again; more knockback. They catch enemies up to 400 above or below you (was 260). Gilded Strike's ring form 520 (was 300), the Mage's blink burst 520 (was 330). The "N% of spell power" lines are gone from their descriptions.
- player.js `qImpact` on every Q spell (and the Mage's): a wave of coloured air thrown out across the whole reach and arc, dust kicked up along it, cracked ground where it starts, a flash the size of its reach, a low bang, a screen shake, and a beat of hit-stop that grows with each enemy it catches.
- Test `r333_q.json`: the Gunner's blast catches five enemies from 2.5 to 7.3 m; still of the blast. dg0 [102,[],[]].

## 334. Psiloshards are back: they make a mod greater
- The user: bring back the psiloshard, a very rare drop (0.005%), to evolve a mod into a greater mod: it does what it did and adds up to +50% damage at full rank. 1 shard for any mod, 2 for a hybrid already bound to a gun. Two greater mods bound together make a greater hybrid at no further cost. A clear, simple screen for it at the Lectern.
- `mods.js shardChance` 0.00005 from any kill (1 in 20,000). `GREATER_DMG` 0.5, `GREATER_SHARDS` 1, `GREATER_HY_SHARDS` 2. The pickup card says to take it to the Lectern; the Lectern's prompt shows how many you hold (no more Bindings line). `Meta.addShards` gives nothing in the Firing Range.
- meta.js: `S.greater[id]` (stays with the mod: copies found again are greater too), `greater`, `greaterDmg(id, lv)` (0.5 x rank/10; a keystone, which has no ranks, 0.5), `hyGreaterDmg(H)` (0.5 x level/10), `enhanceMod`, `enhanceHybrid(gun, i)` (`H.g`). `makeHybrid`: two greater mods give a hybrid with `g`; a greater mod bound in is used up, greatness and all (the bind panel says so when only one of the two is greater).
- player.js: a greater gun mod or keystone adds its damage on the gun it is on, a greater hybrid on its gun, a greater character mod to every gun, a greater spell mod to spell damage.
- The Lectern has two tabs at the top left: Guns (as before) and Psiloshards. The Psiloshards page: the shard and how many you hold, what greater does and what it costs, on the left; every hybrid on your guns and every mod you own (gun, character, spell, keystones) as cards, greater ones in violet; pick one and a panel at the top shows it now beside it greater (its own effect, and the damage it would add at its rank, growing to +50%), then Make it greater with a second press to be sure. The Bench shows Greater on a fitted mod's socket and on a greater hybrid. The bind panel and hybrid rows mark greater too.
- Test `r334_ps.json`. dg0 [102,[],[]].

## 335. Class XP halved; no more "Hard mode" on screen
- The user: classes level too fast after 331 (level 10 in about five clears), halve it. `CLS_XP_K` 2.5 -> 1.25, and class XP from elites, champions and bosses (`addClsXp`) is halved too: about 10 clears to level 10 and 18 to level 15.
- The user saw "Hard mode" in my note; there is no hard mode in the game: it was the old name for the Behemoth fights (power 22). The screens that still said it now say Behemoth: the level select footer, the win banner, the stats row (Behemoths beaten) and the two Behemoth challenges.

## 336. Co-op partners see your abilities
- The user: make sure co-op partners can see your abilities. They saw your gunfire (ghostShot) and nothing else.
- fx.js: a recorder on the effect calls (`MIRROR`: add, flash, glowAt, puff, explosion, mistBurst, tracer, arc, ground, ring, fire/frost/shock bursts, beam, toward, quake, rune, heal, dust, sparks, decal, execute). While `fx.rec` is a list, each top-level call is written down as [name, args] (vectors as {v:[x,y,z]}, numbers to 2 places; a call carrying a mesh, texture or function is drawn locally only). `fxPack`/`fxUnpack`.
- player.js: the ability part of `update` (hold Q, the class ability, quick melee, grenades and their ticking, the Spellbook and its tick, the ability tick) runs with the recorder on in co-op (`fxRecOn`/`fxRecOff`); what it records is sent as 'ab' ten times a second, up to 11 KB a packet.
- net.js `onAbility`: a partner's game draws the same calls, while that player is in the level with them. So the blasts, spell bursts, rings, beams, decals, turret and spell tracers show for everyone. Meshes the spells put in the world (the turret's body, the dragon, totems) are still drawn only for their owner.
- Test `mp/duo_ab.py` (tests/duo_ab.py): the host's Q blast reaches the guest as 30 effect calls; still from the guest's eyes.

## 337. Hybrids cost twice as much to level
- The user: hybrid mods should cost 2x as much to level up. `hybridCost` = bindings x 600 x 2 (1,200 to 7,200 spores a level).

## 338. Fan the Hammer: the revolver comes up in the left hand, and your gun keeps firing
- The user: the Gunslinger's 1 ability should not stop you using your gun; draw the revolver in the left hand, and no raised open hand to cast it.
- spellrun.js `goldDraw`/`goldShot`: Fan the Hammer and High Noon draw the golden Saloon Six in the left hand (viewmodel `dualOn(def, 0, gold, secs)`, the Dual Wield hold, 0.8 scale), for as long as their shots take, then it goes away (`offAuto`). Their shots come from its muzzle and kick it (`offKick`). They no longer swap out your gun, hold your fire (`fireCd`) or stop a reload, and their camera kick is gone (a little shake stays). No palm cast for either (`vm.cast` 'none').
- `ViewModel.displayModel(..., gold)` builds the golden finish.
- Test `r338_fan.json`: during the fan the left hand holds the revolver and the main gun fires 2 shots on held fire; 1.5 s later the revolver is put away. dg0 [102,[],[]].

## 339. Co-op partners see what your abilities put in the world
- The user: fix it (after 336, the things abilities place still showed only for their owner).
- New `netmesh.js`. `mkWrap('sp.', M)` in spellrun.js tags everything the spell factories build (userData.mk = [name, args]); `Turret` tags its group 'turret' (`MK.turret` = `turretModel`). The player, ten times a second in co-op, sends 'ob': every tagged thing directly in the scene or in the Spellbook's root (sentries, the dragon, owls, saws, totems, storms, mines, bombs in flight, bubbles, rifts, airships, orbital marks...), with its transform and its children's (`mkCollect`, up to 60). net.js `onObjects`: a `MkMirror` per partner builds the same thing from the same factory, eases it to each update and removes it when it stops being listed (or the partner leaves, or 1.5 s pass with nothing).
- Test `mp/duo_ob.py`: the host's sentry stands on the guest's screen at the same spot.

## 340. Shoulder gear looks attached, in first person and on your teammates
- The user (with a screenshot of the Tesla Coil standing like a pole in the bottom-left corner): the turrets look like they are floating, not attached to the player; make it right in first person and for people looking at your character.
- First person: the Tesla Coil's arm reaches in from over your left shoulder, off the left edge of the screen (`-72, -24, -52`, tilted in), instead of standing up from the bottom-left corner. The Engineer's shoulder turret sits just above and behind the gun in your right hand (`15, -5, -40`), on a boom that runs out past the right edge toward your shoulder (the strut that hung down out of the corner is gone).
- Teammates: presence carries `st` (shoulder turret out, its type) and `tc` (Tesla Coil out); `ghostGear` puts a turret on their right shoulder and the coil's arm, unfolded and glowing, on their left, both on the body so they move with it, growing in and out.
- Stills from four sides (`mp/duo_gear.py`), and first person at 16:9 and 21:9 (`r340_fp.json`, `r340_fpw.json`). dg0 [102,[],[]].

## 341. Spectating looks the right way
- The user: when spectating after you die, the camera faces the back of the character instead of the front. A teammate's `forward` (net.js) points the way their model's back does (their facing is the other way: the player looks down -sin/-cos of yaw), so the camera sat in front of them looking back. player.js: it sits behind them and looks where they look. `mp/duo_revive_spectate.py` still: the watched gnome's back, the way ahead past them.

## 342. The class passive is shown at the Training Yard
- The user: a class's passive is not in an obvious spot; list it at the trainer. classes.js: each class has `passive` (its standing bonus in a sentence). The Training Yard shows it in a band at the top of the class's rows, in the class's colour, "Always on".

## 343. The Sniper's hook is on 1; hold Q is Fall Back
- The user: the Sniper lists the grapple as a hold Q ability when it should be the 1 ability; it needs a hold Q ability of its own.
- Hold Q is now Fall Back (cd 8, LEAP on the bar): a leap away from where you aim (1,150 back, 560 up; half damage for 0.8 s) and a smoke cloud where you stood for 4 seconds that slows every enemy in it (330 across, by half, renewed every 0.4 s; bosses no). The hook is only on 1 (the Grappling Hook spell, with its own recharge); `abilityMax`/`abilityReady` are the same for the Sniper as for everyone. The kit says so, and the Training Yard's hook row is labelled 1.
- Test `r343_fb.json`: 4 m back, cloud up, the 4 enemies in it slowed, 7.7 s left on the cooldown. dg0 [102,[],[]].

## 344. Fall Back has its own ways at the Training Yard
- The user: yes, add trainer options for the Sniper's Fall Back.
- variants.js: the Sniper's F row is Fall Back now: Long Leap (half again as far), Flash Powder (the smoke goes off with a flash and stuns what is in it for 1.5 s); Light Pack (30% faster recharge), Fresh Mags (falling back reloads your guns). The hook has its own row on 1 (Long Line, Landing Roll, Quick Reel, Slingshot as before); a save that had Long Line or Landing Roll picked on the F row has it moved to row 1 (meta.js), and the hook reads its way from `vari('1')`.
- Fall Back now lifts you with `launch()`: setting the speed and `grounded` by hand was taken back by the ground the next frame when you stood still (NOTES 343's test happened to start in the air). The cloud is measured flat with a height limit, from under you (on a ledge the floor far below is not where you stood).
- Test `r344_fb.json`: standard 414 back and 7.7 s cooldown; Long Leap + Light Pack 617 and 5.3 s; Flash Powder stuns all 3 in the cloud and Fresh Mags fills the magazine. Still of the trainer. dg0 [102,[],[]].

## 345. Late levels: elites capped, healers tamed, the Knight lighter
- The user: on level 22 with a fully kitted gun they barely did damage, and the monsters seemed to heal.
- Measured (Normal, `r345_wave.json`, 40 s of spawns): a fully kitted Rustler does about 2,500 dps (6.4x a fresh one). Plain enemies grow about 4x from level 8 to 22, but elites grew faster: 7.9x a plain one's health by level 22 (5x at level 8), with 3 affixes from level 12, so the 1 in 9 enemies that were elites held two thirds of the wave's health. Rootbound Knights were a sixth of the wave at 6,700 health (about 50,000 as elites). And Weeping Widows (and Sporecallers), a fifth of the wave, healed every hurt enemy within 7 m by 5% of its health every second, each Widow stacking: three on an elite Knight healed more than the gun could take off.
- data.js `hordeElite`: never past 5x a plain enemy (with the 1.4 in enemies.js). Levels up to about 9 are unchanged; level 15 elites lose about a fifth, level 22 a bit over a third.
- enemies.js: a Priest (Weeping Widow, Sporecaller) heals 1.5% every 2 s, and an enemy takes one heal in 2 s however many are near (`healedT`). `HP_TRIM`: Rootbound Knight x0.67.
- After: level 22's average enemy health (armour and shields counted) 7,138 -> 3,760, the elites' share 67% -> 51%; level 8 the same. Three Widows on a hurt Knight for 4 s: +1.5% (was up to +60%). dg0 [102,[],[]].

## 346. The shoulder turret rides the left shoulder
- The user (screenshot, Engineer with the Rustler): the shoulder turret is hidden behind the gun. 340 put it just above and behind the gun in your right hand; a big gun covers it. It now sits left of the crosshair, low (`-24, -5, -42`), a little smaller (0.46), its boom running out past the left edge; muzzle maths to match. On teammates it is on the left shoulder too, the Tesla Coil's arm behind it.
- Stills with the Rustler at 16:9 and 21:9 (`r346_fp.json`, `r346_fpw.json`). dg0 [102,[],[]].

## 347. Class XP halved again
- The user: still too fast, four class levels in one run of level 22; halve it again. `CLS_XP_K` 1.25 -> 0.625, and class XP from elites, champions and bosses a quarter of what 331 gave (`addClsXp` x0.25). Harder levels still give more (12% more per point of power).

## 348. Boomtown's Death From Above: no damage bonus
- The user: take the damage bonus out of the evolved Boomtown's special; keep the bigger blast and the further launch. signatures.js: in the air its rockets no longer deal x1.8; the 30% wider blast (up to 60% with Projectile Size), your blasts not hurting you and launching you 50% further all stay. Texts and the HUD tag (AIRBORNE  BIG BLAST) to match.

## 349. Boomtown: rockets cost health when very high up
- The user: make rockets take 15 health a shot when very high in the air. signatures.js `highCost` (Death From Above, the evolved Boomtown): fired more than about 4 m above the ground (`HIGH_UP` 420 above standing height; nothing below counts as high), each rocket costs 15 health, straight off (no armour, no difficulty), never your last point; a red flash, a grunt and TOO HIGH  -15 HEALTH A SHOT now and then. The special's text says so.
- Test `r349_high.json`: on the ground 0, 2 m up 0, 9 m up 15 a shot, at 10 health 9 then nothing (left at 1). dg0 [102,[],[]].

## 350. Boomtown: 2 rockets in the air after a rocket jump (no health cost)
- The user: remove the health per rocket (349), it did not work as hoped; instead, after launching yourself with a rocket jump you can shoot only 2 rockets in the air.
- signatures.js: 349's `highCost` is gone. When your own Boomtown blast throws you (player.js self-launch with the signature's `selfLaunch`), `rjAir` is set and `rjShots` starts at 0 (a blast in mid-air does not start it again). Each rocket fired in the air after that counts; past 2 the trigger does nothing (`can`) and LAND TO FIRE AGAIN shows; on the ground it starts over. A shot that throws you from a plain jump does not count. The HUD tag shows AIRBORNE  N LEFT after a rocket jump; the texts say so.
- Test `r350_rj.json`: rocket jump from the ground, 2 rockets in the air, the 3rd held, fires again on landing. dg0 [102,[],[]].

## 351. One boss entrance a fight; the Sisters' own words
- The user: changing sides in the Sister Bloom fight puts the big boss title up every time; and shooting Sister Wither showed the Leviathan's instructions.
- hud.js: a boss's entrance (the big name card) shows once a fight (level and round): the bar handing over to the other Sister, or to the same boss again, does not raise it, and a boss marks `introDone` once shown.
- content.json: NOTES 326's renaming had given Sister Bloom and Sister Wither the Leviathan's title and description (What The Cistern Kept, the valves and the bell). Now: The Green Sister / The Grey Sister, "She can only be hurt from her side of the rift. Keep the sisters' health even. When they meet on the bridge, kill them both."

## 352. A shielded Sister says so
- The user: after switching sides, crossing back would not let them hit the other side. Tested (`r352_side.json`, `r352_side2.json`): the side rule works both ways every time; what stops the hits is the rule that a Sister brought under a quarter of her health shields herself until her twin is as hurt (`finalInv`), and a shielded Sister took the shots without a word.
- enemies.js: shooting a shielded Sister shows SHIELDED  -  HURT HER SISTER TO A QUARTER. sisters.js: crossing to the side of a shielded Sister puts up a banner: BLOOM IS SHIELDED  -  BRING WITHER DOWN TO A QUARTER FIRST (or the other way round). dg0 [102,[],[]].

## 353. The last level is the Last Stand, with a leaderboard
- The user: make the last level get harder every minute; track how long you survive and keep a leaderboard of everyone who tried, with their best time. No boss or events on it, just mobs. It needs a picture in map select and a proper description.
- levels.js: the last level (24, The Rootgate) is `last`, with no boss. `LEVEL_LINE.root`: "The Last Stand at the Rootgate. No boss and no end: the horde keeps coming, and every minute it grows stronger. Last as long as you can. Your best time goes on the leaderboard." Picture `public/ui/levels/root.webp` (raised view of the gate and the square, taken in the game).
- descent.js `ls` (`lastOn`, `lsTick`): always endless, no portal home, no events (beats), no champions, no boss. The clock runs while the fight is on (the host's, sent as state[19]); each whole minute power +1 (no cap; `depth` and `round`), a toast says so, and the horde comes 8% thicker a minute (`capK`, up to x2.2 at 15 minutes). Five minutes counts as clearing the level (`Meta.clearLevel`).
- game.js `lastStandOver` on game over (everyone down): your time on your record (`Meta 'lastStand'`) and, when it is your best, on the leaderboard.
- New `lastboard.js`: the board in the artifact's shared store (`db`, with `user`): one document per player, `laststand/<their id>` {t, name (the in-game name), cls, power, at}; rules: everyone reads `laststand`, each player writes only their own (`laststand/{self}` at interact), the owner can tidy. Off the artifact (GitHub page, Training Ground) there is no board; it says so, and your own best is still kept.
- HUD in the fight: LAST STAND  m:ss  -  POWER n  -  NEXT STEP IN s  -  YOUR BEST m:ss. Death screen: YOU LASTED m:ss above YOU DIED, a new best or your best, and the top 5 (and your place) under the run's numbers. Lobby: a Last Stand tag, and the top 10 with your best under the description. The endless switch is not offered there (it is always endless).
- Tests: `r353_ls.json` (75 s: power 20 -> 21 at one minute, no boss, no champion, no event, no portal; the time recorded), `r353_lobby.json`. dg0 [102,[],[]].

## 354. The Last Stand's board is on Firebase, for everyone who plays
- The user: not on Claude accounts; on whoever played it, on GitHub. With the user signed in, I set up their Firebase project gnomes-with-guns in the built-in browser: Anonymous sign-in on (no auto clean-up), a Realtime Database (us-central1, locked) with rules: `laststand` readable by all, indexed on t; `laststand/$uid` written only by that uid, needs t (number, 0 to 86,400) and name (string, up to 16), and a time can only go up. A web app registered for the key. Checked from the browser: write own 200, lower 401, someone else's 401, read, delete own.
- lastboard.js speaks the REST API (no Firebase library): the first time a browser sends a time it signs up anonymously (identitytoolkit) and keeps its id and refresh token in localStorage 'dmh-fb' (securetoken refresh later). `lbSubmit` reads the entry and writes only a better time; `lbTop` reads `laststand.json?orderBy="t"&limitToLast=n`, sorted best first. Works on the GitHub page and anywhere else the page can reach Firebase. Messages: the board "could not be reached" instead of "play it on Claude". The artifact no longer declares db/user.
- `?test` exposes `window.__lb`.

## 355. Plainer words for the Last Stand
- The user: the map description reads like it was written by AI. `LEVEL_LINE.root`: "The last gate. The horde never stops coming, and it gets stronger every minute. See how long you can hold out." The start toast: "The horde won't stop. It gets stronger every minute."

## 356. Solo and group boards
- The user: a leaderboard for solo and one for groups, showing everyone's names in the group; then: no group-size title, just the names with the time on the right.
- Firebase rules (set in the console): `lsgroup` readable by all, indexed on t; `lsgroup/$k` written only when $k begins with the writer's uid and "_", needs t, size (2 to 8) and names (string up to 160), time only up. Checked: own 200, someone else's 401, size 1 401.
- lastboard.js: `lbSubmit(secs, info, kind)` / `lbTop(n, kind, myName)`. Group entries are sent by the party's host, keyed `<host uid>_<team>` (team: a hash of the names, any order), with every name. Guests read the board after the host sends. A group row is "mine" when it is this browser's or names this player.
- game.js `lastStandOver`: alone, the solo board; in a party (anyone else in `net.team()`), the group board. Your own bests apart (`lastStand`, `lastStandGroup`).
- Lobby: SOLO / GROUP tabs on the board (it opens on the one you are playing: group in a party); group rows are the names with the time on the right. Death screen: SOLO LEADERBOARD or GROUP LEADERBOARD, the same rows.

## 357. The boards rank by kills, with the time beside
- The user: rank the leaderboard by kills, and show the time next to it.
- Firebase rules (console): both boards need k (a number, 0 to 10,000,000) and are indexed on k (and t); an entry can only be replaced by one with as many kills or more. Checked: fewer kills 401, more 200.
- lastboard.js: entries carry k; ordered by k (ties by time); a run is sent when it beats your stored kills. Group: the party's kills together (the host's plus each teammate's, from presence). game.js keeps your best kills apart (`lastStandK`, `lastStandGroupK`).
- Lobby: a KILLS / TIME header, each row the kills then the time in grey. Death screen: rows "2,841 KILLS  18:24"; under YOU LASTED: "N KILLS (TOGETHER)  -  A NEW BEST (WAS n)" or "YOUR BEST n". Lobby line: your best kills alone or in a group.
- Fixed in passing: a `//` comment I put mid-line in hud.js broke the build once; caught by the build, made `/* */`.

## 358. Boomtown: the airborne rockets come back on landing
- The user: reset the airborne shots as soon as you touch the ground. Before, the count only reset when you tried to fire while standing, so landing and jumping off again (without firing on the ground) kept you at 0 left. player.js: every frame on the ground clears `rjAir` and `rjShots`.
- Test `r358_rj.json`: rocket jump, 2 in the air, the 3rd held; land (no shot); airborne again: 2 more fire. dg0 [102,[],[]].

## 359. The Last Stand steps up 30% sooner
- The user: scale the last level's difficulty 30% quicker, with the most at once, toughness and damage all scaling. descent.js `LS_STEP` 46 s (was 60): each step is one power, and power drives enemy health (hordeHealth, the elite multiple), damage (+3.5% a power) and how many come at once (hordeAlive, up to 170); on top, the Last Stand's own `capK` adds 8% more at once each step, now up to 25 steps (x3; was 15), under the game's ceiling of 320. The toast says "The horde grows stronger  -  power n"; the HUD counts down to the next step.
- Test `r359_ls.json`: power 20 at the start, 22 at 106 s; capK 1.04 -> 1.63. dg0 [102,[],[]].

## 360. Death screen: Enter hint under the Last Stand board
- hud.js drawDeath: on a Last Stand death the "[Enter] Back to the village" hint moves to just below the last leaderboard row (kept on screen), so it no longer covers the board.

## 361. Spores and class XP scale far less with level power
- mods.js sporesFor: the per-kill multiplier is now 1 + 0.03 a power (was (1+0.15(p-1))(1+0.18(p-2)), about 16x by power 20, on top of the 3x bigger hordes). A power-20 level now pays about 4.7x a power-1 level in spores, down from about 49x. Event bonuses follow, since they use sporesFor.
- meta.js roundCleared: class XP for a stretch grows 3% a power (was 12%): 1.6x at power 20, was 3.3x.
- player.js: elite and champion class XP is scaled by killCredit, so the bigger late hordes no longer multiply it.
- Test r361_sp: spores a kill (with the real elite mix) 0.48 at level 1, 0.84 at level 10, 1.01 at level 20.

## 362. Playtest fixes: GPU leak, gun wheel, recap names, Behemoth spoils, Hold the ground timer
- A bot playtest (tests/playtest: bot.js plays a level, drive.py runs a fresh save level by level with spending between) found these.
- main.js disposeGame: a trip home left the old game's meshes and textures on the GPU (about 60 meshes and 5 textures a trip; the test tab crashed after about 45 trips). The old game's scene, viewmodel scene and bloom targets are now freed once the new game is built. 10 trips: meshes stay about 60-85 (were 591 -> 1,111), textures flat at 11.
- player.js cycleWeapon: the wheel still had a stop for the retired blade, so scrolling down from the last gun did nothing. It wraps to the first gun now (the blade stop only when FEAT.melee).
- Death recap names: an enemy's shot carries its name ("Inkcap (shot)", "Crystal Shroom (shot)") instead of "Enemy projectile". Hazards with no source pass a name (receiveDamage's new last argument): Fire beam, Wall of fire, Night train, Deep water, Fire trap, Mine blast, Bleeding; Rot-water (the Cistern), Thorns, The dark, The deep. A guest gets the name from the host too ('d' packet n).
- descent.js spoils: Behemoth spores 900 + 70 a power (was 3000 + 200), doubled the first time; +600 when every keystone is owned (was 1500). First kill at power 5 / 11 / 15 / 19: 2,700 / 3,340 / 3,900 / 4,460 (were 8,000 / 10,400 / 12,000 / 13,600); a repeat 1,250 to 2,230 (was 4,000 to 6,800).
- beats.js: Hold the ground fails if the ring isn't filled in 90 s (HOLD_LIMIT): "The ring faded.", the event reads missed and the level goes on to its finale. The panel shows the seconds left; a guest gets the clock in the event state.
- main.js (test only): window.__beginRun for the playtest bot.
- Tests: wheel wraps both ways; a hold left alone fails at 90 s; recap shows "Inkcap (shot)"; dg0 [102,[],[]], perr clean, lobby fine; village and level stills after three trips home render normally.

## 363. Psiloshards go into guns
- The user: a psiloshard just slots into a gun, five at most, +10% damage with that gun each, instead of making mods greater.
- mods.js: SHARD_GUN_MAX 5, SHARD_GUN_DMG 0.10 (GREATER_* gone). Drop rate unchanged (1 in 20,000 kills).
- meta.js: S.gunShards[gun]; gunShards, shardDmg, slotShard (one from the pouch), unslotShard (back to the pouch, free, to go in another gun). Greater mods and greater hybrids are gone: makeHybrid no longer makes one. Migration (S.shardV 1): each greater mod gives its shard back, a greater hybrid two, with a note.
- player.js: the gun in hand gets +10% Damage a shard (added like the other damage bonuses, e.g. the gun level's). The greater damage on mods, keystones, hybrids, body and spell mods is gone.
- Lectern: the Psiloshards tab is gone. Each gun's page has a PSILOSHARDS box under Evolve: five sockets, the damage it gives, "Slot a psiloshard" and "Take one out". The gun list shows "n shards", the top line how many you hold. Mutation Bench: a "Psiloshards n of 5, +x% damage with this gun" line under the hybrids. The pick-up text: "Slot it into a gun at the Lectern: +10% damage."
- Test r363: a save with two greater mods and a greater hybrid plus 1 shard migrates to 5 shards, nothing greater; three slotted then one taken out; DPS sheet x1.20 with two shards on a level 1 gun; the slot caps at 5. Stills r363_a (Lectern), r363_b (bench). dg0 [102,[],[]], perr clean, lobby fine.

## 364. The whole world repainted, and made cheaper to draw
- render.js toonMaterial: crowns and hedges are leaves (dabs each their own shade, ragged outline, sway); water has ripple bands, sky at a low angle, glints and a pale bank line; up close, turf, trodden earth with stones, wood grain, pitted stone. Noise is read from one 64^3 random texture (G.rnd): svn is one filtered look, scell eight plain ones.
- env.js: the sky dome paints its own sun or moon, stars and two rows of heaped clouds. Drawn after the world, so only what shows is painted.
- grass.js Turf: a picture of the ground from above, taken once per place, says where it is green; tufts and flowers are sown there in the ground's own colour, in tiles. None on paths, floors, water. Thinner by quality notch, none at the lowest.
- post.js Contact: contact shade (half size, from the frame's depth), quality notches 0 and 1 only. The smoothed target is now copied out only when it is read.
- Cost: world.js shares one material per kind of paint, cuts scattered shapes into bunches (culled, nearest first, ground last), skips pieces too small to see. lod.js: gnomes thin out with distance (a gnome was 110,000 triangles at any distance). bake.js: portals (54 draws), the statue (100) and the village signs (25 each) are one to four draws.
- Measured on the software renderer against the last build: Old Oak Woods 1,980k to 1,609k triangles, 506 to 485 draws, frame a little faster in spite of the grass and shade; village 3,733k to about 2,000k triangles, 1,168 to 850 draws.
- text.js: dark lettering has no dark edge (the Glimmer Caves board was unreadable).
- maps.py OUT lv,lv (0 = village; VIEWS, TW, DIST), perf3.js, reg.sh.

## 365. The Blight resculpted, with knees and elbows
- tools/blender/sdf.py (Clay: solids melted together and cut out of each other, meshed at once), hum.py (leg, arm, face, shag, shroom_cap), cloth.py (gown), shelfkit.py (bracket fans). New sculpts: Rotcap, Sporeling, Creeper, Puffball, Inkcap, Bracketback, Shrieker, Shelfshield, Sporecaller, Golden Truffle, Rootworm, Spore Pod, Grasping Mycel, Mossback Stag, Rustcap Golem, Crystal Shroom, Glowworm Lurker, Weeping Widow, Rootbound Knight, Hollow Husk; Boiler Puff's gauge face. No floating brows, teeth or needles. run.sh NAME sculpts and draws one.
- bkit.export: shade worked out per corner (28 looks), so it runs smoothly; far mesh at a fifth of the triangles.
- Joints: Part.joint (knee or elbow, and the point below it) is baked into blight.json; body3d.js flex() bends it in the vertex shader (iBend), trunk() twists and coils the body and carries head and arms; a blow is struck with one hand or the other; side legs (Creeper, Cogspider) sweep instead of swinging; knees give in death. Shots follow the bend (hitPose tests the boxes past the joint where they really are).
- A third, very far mesh (lod.js thin). All switch distances come in with the quality notch (Eye.k).
- Tests: animation strips /tmp/an.json (now tests/anim.json) with gal.py; hitboxes: heads 88 to 100% credited; the few misses it reports are bent limbs it draws straight. dg0 [102,[],[]], perr clean, lobby fine.

366. The bosses resculpted, and how things die. All nineteen creature bosses of the Rescue maps were made again from nothing in the distance-field kit of 365 (tools/blender/b_*.py, crack.py for crazed skins and round maws): Brood Mother, Stump Titan, Furnace, Hound, Mirror Queen, King Puffcap, Devourer, Kraken, Unblinking, Drift Queen, Thunderhead, Lamplighter, Hydra, Great Rootworm, Nameless, Grandfather Toad, Carapace, Reaper, Rotwing. The two-legged ones bend at knee and elbow. Heights, pivots and roles are unchanged, so moves and damage are too. Titan and Furnace swing their arms with the stride instead of reaching (reach 0.25), the Mirror Queen nods less under her parasol, and a big winged thing beats slowly. Deaths (body3d.js deathWay): bipeds go over on their back or face as before; beasts fall on their side; the many-legged and Carapace go on their backs with their legs folding in; the rooted and the robed collapse in a heap; things in the air drop and flatten. Every body is laid on the floor by its outermost points (hullPoints) instead of tipping about its feet. A boss no longer vanishes in a cloud: it goes down in slow time, bursting here and there for two seconds, and then all at once (enemies.js fallApart); the five explosions that used to go off at the kill now go off then.

367. What the guns are made of. Every gun, in the hand and in the menus, is now lit as metal, timber, leather and paint instead of flat colour (viewmodel.js gunMaterial, new gunlook.js).
- Metal shows a painted surrounding (ground, horizon, sky, one bright band), brushed and scratched; timber has rings, pores and figure, running down a pistol grip and along everything else; paint is cloudy; edges are rubbed bare.
- Boxes and turned parts get a true chamfer sized to the part (chamferBox, chamferRod), and all chamfers are marked in aEdge so the shader can wear them.
- Dark corners: when a gun is put together it is filled into a small block of cells (a 3D texture, about 15 ms, the last ten kept) and blurred near and wide; one look near and one far tell how shut in each spot is. It moves with the gun; the hands take their dark from it too.
- Hands: creases over the joints, light worked out from the hand's own shape, warm shadows; a coarser net (0.33) so they cost a third less.
- Guns on show (gunsmith, wall pictures, sheets) are welded by finish and use the same material (displayModel fine=true); guns held by others keep the world's material.
- Sling studs became a stud and loop, and the pad screws sit on the slanted end of the butt instead of floating beside it.
- Putting a gun together takes no longer than before (measured), about 30 draws and 55 to 95 thousand triangles (was 98 to 114).

368. Effects made of real shapes (fxsolid.js, fxmat.js). fx.js keeps every call it had, so spells, gun signatures and co-op mirroring are unchanged; what they ask for is drawn differently (Fx.solid).
- Billows: smoke, dust, steam, spores and fire are balls pushed out by rolling noise. A fireball is white hot, cools from the outside in with its cracks still alight, turns to smoke and is eaten away in holes. What was never hot is soft-edged and seen through. A flame is the same shape drawn up into a tongue. A puff asked for in the colour of fire becomes fire.
- Chips: bits of cap, flesh, splinters and clods tumble, bounce, leave their stain, lie there and sink away. Frost raises crystals out of the ground.
- Explosions: flash, fireball, smoke, a skirt of dust along the ground, clods and embers.
- Standing hazards: burning ground (cracks alight, burning rim, flames), bile (bubbling), landing marks (fill from the middle with a bright front and a turning toothed rim, whole when the blow falls), shock walls (hot at the foot, torn on top), orbs in flight (a living ball of light). Hit areas and timing are unchanged.
- Muzzle flash worked out per shot; the glow it throws sits at the muzzle and no longer whites out the crosshair, and the tracer's bright head starts further off.
- Four draws for billows, four for chips, all instanced, only what is alive is sent; neither casts a shadow.
- tests/fxshot.py: a strip of moments for each effect.

369. Gnomes and turrets. Gnomes are lit as cloth, felt and hair up close (render.js LX_CLOTH: cloudy wear, fibres, a soft turn into shade, fuzz at the edge), and when a gnome is welded together the light that cannot reach (under the hat, behind the beard, between arm and coat) is worked out once into its colours (character.js shadeCorners, about 30 ms a gnome on the slow test machine, at load only). The locker, the pictures of clothes and the co-op line show the same welded gnome, always at full fineness (lod.js Eye.R); in the world the first coarser step starts at 95 cm instead of 230. The walk is a waddle: the weight rolls over the standing foot, the other is picked up, shoulders turn against hips, the head stays level; standing, a gnome breathes, eases its weight and looks about, each in its own time. The clothes shop's gnome moves again (its animate call had been swallowed by a comment). Turrets and guns held by others are bare metal where they should be (render.js LX_METAL) with true chamfers.

**370. Behemoths and Old Barkhide.** The four Behemoths got a hide of their own in the shader (`toonMaterial({ hide })`, uHide/uVein per rig in rigged.js): mottled skin, pits, veins that pulse, a wet sheen, a light along the edge; AO baked at load (`src/ao.js`). Their arenas are lit from low on one side with more air between, so they stand out as shapes. No turf in the Behemoth arenas but the Sisters' garden. Timber grain now also takes reddish and plum wood, stone pits also darker stone. Old Barkhide is resculpted in Blender (`b_barkhide.py`, model B_Barkhide): a boar with four shelves of bracket on its back, each its own part (Plate0-3); `Body3D.shed(n)` throws them off from the back forward when they break and they lie where they land. The hand-coded rig (ironhide.js) and the `custom` path in body3d.js are gone. Boss is hit limb by limb like the rest (1% missed, head 100%).

**371. The last six creatures, bare ground, water, willows.** Blight Rat, Bogwater Toadstool, Lanternfly, Cave Bat, Cogspider and Drifter are resculpted in the SDF kit like the rest (joints for the rat and the toad; hit shapes 0-1% missed, heads 100%). Bare earth has loose stones on it, and dead country dry stalks (`grass.js` grit(), same from-above picture as the turf: only where the ground is one even tone, so never on setts, planks, flags or water; Stonehold and the Catacombs stay swept). Open water takes the sky's blue instead of the fog's grey. Pollard willows carry real plumes of leaf (`fwillow5`, fewer triangles than the old whips). Checked with 60 creatures up in levels 1, 7, 16, 24 against the build from before this overhaul: fewer triangles in all four, JS time the same within noise.

**372. Far woods, giants, melee tools, cheaper shadows.** Distant tree crowns are leaf too (render.js LX_LEAF `mid`: whole sprays, ragged at the edge) instead of smooth lumps; big trunks and dark timber keep furrows from afar; the village giants have fluted trunks (`vgiant2`). Under a clean blue sky the far air is blue (env.js `_haze`), not tan. The Engineer's quick melee is a pipe wrench and the Brawler's a knuckle-duster with its own punch and hook (viewmodel.js `wrench`, `knuckles`); both used to be the knife. The wide shadow map draws coarse stand-ins (shadow.js `coarse`, made six at a time) and leaves out small things; ground-flat shapes cast nothing. That pass is 25 to 55% fewer triangles, so every sixth frame is no longer a heavy one.

**373. Fire, holes, modifiers.** Fire burns white in its cracks, orange on its lumps and goes to soot (fxsolid.js: the heat is worked out per pixel from rolling noise); flames are torn tongues that climb. The hole a creature climbs out of is heaped earth round a dark pit with clods about (body3d.js `holeMesh`, one instanced mesh). What a modified creature wears is real shapes on its own surface (`affix3d.js`: ice, boils, buds, flames, beads, shards, coin, bolt, a skin of light round a shielded one) instead of flat pictures. A hit flashes a body at its edge and lets it show inside; it used to be a white cut-out. Thrown clods and drops are small tumbling lumps, not discs. Chips, flames and lit eyes right in front of the camera shrink away. JS time with 60 creatures up: same as before within noise (4 to 6 ms render).

**374. Pickups and throwables.** `pickup3d.js`: the five class grenades (pineapple, firepot, caged crystal, coil, bundle), the satchel, a tin of rounds, the Psiloshard and the rocket are low-poly models; on the ground, in the hand's throw and in flight they are the same thing. They were flat pictures and plain cylinders. Mods, materials, clothes and Bindings still show their picture, since the picture is how they are told apart.

**375. Card memory.** world.js `letGo`: when a place is shown, the graphics card keeps the shapes of the last three places and lets the rest go (sent again on the way back). It used to keep every place visited (1,920 shapes held after eight levels, 1,530 now, and no longer climbing by a whole place each time). `tests/soak.py` goes through every level with a horde wearing every modifier, two bosses, grenades and a kill-all, and prints errors: all 24 clean.

**376. The crowd keeps up with you.** The user's friends always woke the Nightmare: they want it faster and never empty. A level's horde was let out over four minutes however fast it was cleared, and a thinned crowd came back only to 40% of its cap. Now (game.js `refill`) whatever dies is replaced at once, up to a target: about nine seconds of your own killing (`killK`), never above the cap, never under 28 to 48% of it, less while the party is hurt (`press`). No creature's health, damage or pay changed, nor the horde's size (the user asked for that). The event starts with a fifth of the horde still to come, so a level never thins out before it. The Nightmare always fills to its cap; its statue stands by the way in. The Last Stand keeps its own pace, so its board stays fair. Measured with `bot/ab.py` (same save, same level, old build against new): full caps all the time took level 3 from three wins of three to none of three; tied to your killing it wins again, with empty moments down from about 18% to 5%.

**377. Every level does something of its own.** `rules.js` (the base: things you can shoot, creatures let out early from the horde, phases, co-op), `rules_vale.js`, `rules_wild.js`, `rules_works.js`, `rules_deep.js`. Creatures always come out of the level's own horde, so nothing can be farmed; second lives and pieces pay nothing (`noPay`). Bramble: nests. Orchard: red barrels that chain. Mill: rafts. Inn: runaway coaches. Oak Woods: cracked oaks fall the way you fire. Fen: up out of the water. Lake: a lantern draws the horde and blows. Ridge: bells call a wave. Depot: trains flatten the line, stop and unload. Market: the clock doubles the horde for 20 s. Brewery: each drink speeds up both sides. Ironworks: molten iron sets them alight and charging. Mine: gas blasts open tunnels. Caves: crystals split a shot. Hold: gates hold packed halls. Catacombs: all get up once. Sporefall: all burst into two. Abbey: a ring of fire closes. Garden: statues wake in rows. What comes by itself scales with `press` (`auto`), what you set off does not. The rule shows at the top right for the first half minute (`panel`), then only if it has a clock. Tests: `rule.py` (stills of a rule), `topdown.py` (a level's walking grid), `coop_rule.py` (two players, the guest sets it off), `bot/ab.py`.

378. **A toy-box look, and a colour for each region (user: the game lost some charm with the better models).** Models are untouched; how they are lit and coloured changed, in one place (`render.js` `artLight`, `G.art`, `G.artShade`). Light turns slowly from bright to shade like painted clay; shade leans to a colour rather than grey; fine surface detail (grain, scratches, streaks) is nearly off, so a thing is one or two clear colours; colours are stronger; creatures and gnomes are a step brighter and stronger than the country behind them. Guns and hands follow (a third of the wear and grain). Each region has its own shade (game.js `SHADES`) and its own air (dest.js `HUES`): the Vale honey gold and plum, the Wildwood mint and deep green, the Works apricot and oxblood, Under the Hill amber lamps in indigo, the Rot mauve and bruise, the village violet. A thin dark outline round creatures was tried and taken out again (user did not like it); no blur either.
   Pace, again: from level 12 up the crowd's limit comes on over the first fifty seconds (0.5 to 1), as the bot died in the opening there more than it did before 376.

379. **The four Behemoth fights rebuilt (user: "not cool enough and the mechanics were kind of janky... the mechanics, movement, animations, visibility, hints on what to do").** `src/beh.js` holds what they share; `raid.js`, `hive.js`, `bell.js`, `sisters.js` were rewritten round the models they had.
   - One language in all four: red on the floor, get out of it before it fills; yellow, jump it; gold, shoot it. Words only the first times (`hint`), and a banner when the thing is down.
   - A fight is a string of moves (`m_name0` starts one, `m_name` plays it by its own clock). The host picks (`cast`), everyone plays it: the body, the marks on the floor and the hit on your own player all come from the same clock, on every machine (net topic 'rl', key b). No enrage clock, no carrying, no holding a plate, nothing immune: the hide takes 0.3 of a shot (`armorK`), the gold parts (`Sac`, real targets) all of it, an open boss 1.5.
   - Weight: `sp()` springs for everything a body does (starts late, overshoots, settles), `thud()` for a landing (shake, dust, chips, a hair of hitstop), wind-up, hang, strike, stuck, pull free.
   - Mother Mold: hand slams that stick (two sacs an arm; both arms gone and she falls, 13 s), an arm swept round to jump, gaze lines that burn, breath over half the island, a clap, puffballs. Front of the island cleared; violet night so she stands out. Three acts; she comes in closer for the last.
   - Hive Mind: five gold nodes, a cord and an arm of light each (jump them); tendril smashes (`Feeler`), spikes through an island, slime. All five and it falls. Under a third it tears loose and body-slams island to island.
   - Leviathan: the body follows the head's own track. Water harmless; valves gone. Lunge and beach, breach and dive, walls of water, blazing water (get on a platform). Four back sacs, then it coils under the bell: shoot the clapper and the bell comes down on its head.
   - Sisters: rift gone, a round dance floor. Both always hurtable; spent for a moment after a big move. Thorn lines, sweep, leaps, walls of ash with a gap, the thread as a skipping rope. Down one and the other raises her unless you shoot the knot in 14 s; the last has both dances. HUD: a second thin bar (`B.twin`).
   - Each has its own death, played out before the level clears (`dieT`). Test bot sees the marks (`bot.js`); clear times with it unkillable: 136, 140, 133 and about 200 s. Co-op checked on all four (`coop_beh.py`).

380. **The Behemoths' bodies (user asked if they were being remodelled).** Same bones, resculpted in `tools/blender/beh_*.py` (about ten seconds each; `rig.py` as before). Paint is clean now: two tones that lean on each other instead of camouflage blotches, and the hide shader's own mottling is cut to a third. Mother Mold: big proud warts on the cap, toadstools growing out of her back, a red cap on every knuckle, claws half as long again, bigger teeth and two tusks, more threads; her head and hands are drawn a sixth and a fifth larger (`HS`, head scale). Hive Mind: broad clean folds, and real eyes (white, iris, pupil) that follow you, blink and go red. Bloom: her gown is five tiers of separate curled petals. `/tmp/pvb.py`-style preview kept as `tests/pvb.py`.

## NOTES 381: the gnomes remade
- Body (character.js TPROF): a pear, belly over the belt, narrow sloping shoulders. Every outfit is cut to `torsoAt`, so all of them follow. `tFront(x, y)` is how far out the front of the body is; belts are `beltR` bands on it. Arms are one piece from a rounded shoulder (`opts.vm`/`opts.open` keep the old open-topped sleeve for first person).
- Head 10% bigger, sculpted cheeks and ears, bigger nose; with no beard and no moustache a small smile. Beards: locks that overlap outward with strands in them, lying over the belly (`bellyZ`). Plaits have two strands and follow the belly.
- Hats: `clothRing` now draws a curve through its profile points (all hats, cuffs, rims are smooth). Brims are a roll of felt, crowns sag and crease. Pot, visor, cap, bowler, top hat, sombrero, miner, fez, traffic cone, crown and all the boxy back pieces (bedroll, shotgun, guitar, cape, sack, shovel, tanks, tombstone, wings, snail), holsters, sash, champion belt, pouches and skulls are new shapes.
- Glasses push the hat back so they show. Birds and pads sit on the body, not the arm, so they stay on the shoulder when it aims.
- Triangles per gnome about as before (sweepAB uses fewer for small pieces). Piece pictures (`__cosPic`) reframed. Tests: /tmp-style sheets with `__lookSheet` + `__studio`; `__COS()` lists the pieces.

## NOTES 382: smoother reloads, spells, melee and gunplay
- viewmodel.js: `glide` (exact damped follow, any frame rate) and `keyAt` (a line through keyframes that does not stop at them). Every pose the gun moves to (`ext`, from add/addR) is followed with weight; in a reload the hand and all parts are followed together (`followParts`, HAND_LAG 0.05 s) and `cue` sounds wait for them (`now` = on the frame). What a broken-off reload leaves fades out. Measured over 14 guns: the hand's worst jolt per frame 2.44 -> 0.41, average halved.
- The off hand changes holds with the forearm kept in line (`armTurn`). Shells come from just below the gate, not from the belt each time. Each class of gun is drawn from its own side (`ENTER`).
- Casting: the spell always went off on the key press, so the hand now gets there in about 0.12 s and the rest is follow-through. Fingers have joints (character.js `R.fingers`, `fingers()`). castfx.js: light in the palm, ring of signs (Mage), motes, a wave of force; the arm is lit by it (`CASTL`).
- Melee: `BladeTrail`, a ribbon through where the blade has been. Recoil: shots lean on the one before (`wob`), a slow give under held fire (`climb`), springs in fixed steps. The walk's bob has no point at the top.
- Tests: /tmp smooth.js (jolt per gun), film2.js (frames of a reload/cast) copied to tests/.

## 383. The heads-up display, made again, and one place for every message
- New file `hud_play.js` (mixed into Hud). Look: rounded plates inked round, Fraunces for names, Nunito for the rest, everywhere.
- Corners: level, spores and progress top left; the job in hand top right; health, dash and jump bottom left; the gun bottom right. Q, spells 1 to 4 and the grenade are one row at the bottom centre, each with its key and its recharge.
- Four lanes for messages. Announce (`banner`): top centre, one at a time, the rest wait. Feed (`toast`): right side under the job, five at most, repeats counted. Tip (`tip`, `card`): left over the health; perk and tonic cards go here now, not across the middle. Cue (`banner` of 1.45 s or less): a word under the crosshair.
- A toast sent in the same moment as a banner becomes the banner's second line.
- The boss's entrance is a small band, not a letterbox. Its name and health sit at the top.
- `quietCase` in hud.js sets any SHOUTED line in ordinary case. `hud.quiet()` clears all four lanes.
- Small windows: the scale never goes below 0.52, so lines no longer land on each other.
- The death screen on a level shows Level, Kills, Headshots, Spores and New mods instead of Room, Upgrades and Parts.

## 384. The Mutation Bench opens again
- Since NOTES 363 the bench failed to draw for any gun or class with a mod fitted: it still called `Meta.greater`, which that change removed. Fixed. `tests/menus.py` now opens every window with a mid-game save and prints page errors; run it after any menu or meta change.

## 385. The menus, made again
- `menu_shell.js`: one menu for the village. Eight tabs (Play, Mods, Training, Jeweler, Lectern, Wardrobe, Records, Settings) over one window that is always in the same place. Tab opens it anywhere in town, Q and E go along the tabs, 1 to 8 jump, Esc closes. A stall opens the same menu on its own tab. A shut tab says which level opens it. `HUB`, `hubGo`, `hubHide` in main.js; `body.hub` in the CSS.
- Colours (the user's call: earthy, not purple): wood windows, dark bark wells, moss for anything you click, parchment for what is picked, toadstool red for the tab and Play, honey for notes. Cards to read are lighter wood. The HUD's ink is bark too.
- Play: all 24 levels on one screen, a region to a row, the picked one beside them, your loadout along the bottom. You can start from here. The party is a panel behind "Play with friends".
- Loadout: class, guns and what you take, side by side. Mods: guns or classes on the left (loadout first), the mods you own in the middle (filters by kind, fitted ones first, one line for those left to find), the gun with its sockets on the right.
- Wardrobe and the clothes book are one page (`WARD`, `renderLocker`): slots on the left with what you wear, every piece on the right. Click one you own to wear it; click one you have not found to try it on the figure and see where it drops (`lockTry`).
- Training, Lectern, Settings, level clear and unlock windows laid out side by side, with the main button always in view.
- New pictures of all 24 levels (`tests/maps.py` views p1 to p3, Behemoths from a fight).
- Tests: `tests/menus.py`, `tests/menu_flow.py` (keys).

## 386. The title screen, made again (same idea: the squad against the horde, cut like a trailer)
- Light: sundown at the farm, green-gold mist in Sporefall, bright moonlight in the garden. Every face can be read.
- Ten beats. New ones face the gnomes (`front`: the squad stands closer, nothing of the Blight's is drawn between them and the camera, the hose holds its fire), a close one of a single gnome, and the giant (`big()`: a Bracketback 7.5 times over, walking in behind the horde).
- The name and the menu are one column on the left, the fight is clear on the right. Play says which level is next. Rank is a small plate with a bar.
- The logo is a picture now (`public/ui/logo.webp`, drawn from the SVG the loader still uses): the SVG's nested filters were drawn doubled on some graphics paths.
- `tests/title.py OUT t,t,t` (BACK=1 for a returning player).

## 387. Gnomes in the menus hold a real gun
- The block pistol was the character rig's stand-in. It is never shown now. The wardrobe and the party show the first gun in your loadout (`holdMine`), put away on the pages where it would hide what you are choosing (`HANDS_FREE`).

388. XP balls. Three drops: XP Ball (150 gun XP or 0.3 of a class level's round count), Large (500 or 1) and Superior (1,500 or 3; from power 8). Any enemy can drop one, elites and champions far more often, a Behemoth always; every player rolls their own. In the level they are glass marbles with a gold star inside (pickup3d.js xpBall), the large one with a gold ring, the superior one crowned with sparks round it. Used from the Mutation Bench (guns and classes) and the Training Yard (classes): each button says what it is worth there, in percent of the level or whole levels. The count left is on the Play page and the recap lists what a run brought in.
389. How a gnome holds a gun, redone (character.js fitHeld / poseHeld / bendArm). The arms were stiff rods aimed at the gun, straight through the chest and the beard. Now the gnome stands side on (body turned 0.74 rad, face still on the mark), the gun is at the right shoulder beside the beard, both arms bend at a real elbow kept outside the beard (the sleeve's own vertices are bent, only when the pose changes: 0.24 ms), and each fist is turned to what it holds. Pistols are held in both hands, twin pistols one in each. poseHeld's carry flag is the at-ease hold for the wardrobe and lobby. Same pose for co-op teammates and the title.

390. Mods start dropping by region (mods.js MOD_REGION): plain stats and Fire in the Vale, the other elements in the Wildwood, trade-offs, Weaken, Spell Focus and the range conditions in the Works, the harder conditions Under the Hill, and the element payoffs, Spellslinger, Blood Rounds and Adrenaline in the Rot. Deeper levels still drop everything from above. Owned mods stay owned. Before, all 51 could drop from level 1 and most were in hand by the middle; simulated at one clear a level it is now about 9 after the Vale, 20, 31, 41 and 50 at the end. A level favours its own region's mods. Once you own every mod a level can drop, its certain mod is an XP ball: Superior from power 8, Large from 4, plain below that (so level 1 is not the best place to farm). The Play page says how many you own of those found this deep, the bench where the rest drop. A new 3D logo was tried and turned down for now: files in /home/claude/logo_try, the old logo stays.

391. Gun holds checked in co-op: `coop_hold.py LV OUT cases.json '[[angle,distance,up],...]'` joins two games in one browser (a stand-in for the network link, the rest is the real code) and photographs each player's gnome from the other's game. Seen: rifle, shotgun, LMG, sniper, launcher, pistol, twin pistols, aiming up and down, firing, running, down and up again, host seen by guest and guest by host. Two things fixed: a teammate's muzzle flash and tracer start at the barrel they are seen holding (character.js heldMuzzle; they floated over it, and the title now uses it too), though what a shot meets is still found from the shooter's eye; and the shoulder turret and Tesla arm sit on the turned shoulder (they had ended up inside the beard). Known, not changed: a guest leaves and rejoins if the host's game is frozen for 12 s (net.js lastHost), which a host switching tabs would do.

392. A guest stays when the host is away. A guest used to leave after 12 s without anything from the host's game, and that game also stands still when the host opens the pause menu or hides the tab. Now the host's heartbeat (its own timer, net.js wire) decides: while it beats but the game is quiet for 4 s (1.2 s if the host's tab says it is hidden) the guest sees "Host is away. The fight is paused until they come back.", cannot hurt or be hurt, and does not bleed out. The guest leaves and tries to reconnect only when the heartbeat stops as well: 20 s, or 90 s for a hidden tab, or at once if the link closes. Test: `coop_away.py LV OUT`.

393. Gameplay fixes from the 16:33 list. Quarter Horse: working the lever tipped the muzzle down 9 degrees right on top of the kick, so the shot read as a dip; it now rides up (measured on every gun: it was the only one). Wheel: up is the first gun, down the second (player.pickGun). Cider barrels pop up where they stood instead of rolling in. XP balls give a share of the level the gun or class is on (guns 20%, 50%, a whole level; classes 12%, 30%, 75%) instead of flat XP, and drop about a fifth less often. Swarms are full size (SWARM_SIZE), still weak. The swarm surge pours in one at a time with no backlog, and no event has to be cleared for the level to go on: what it still had coming is dropped and the last rush starts at once. The last three ordinary creatures of a level go by themselves. Progress bar: 70% horde by kills, 12% event, 18% last rush or boss, added together; co-op guests get the host's kill count (net 's' kd). Level-up badge top centre for classes and guns (hud_play.js levelUp).
394. Millbrook: one great raft under a sail (up to 40 aboard) every 27 s instead of a small one every 11 s. It lands on either side of the bridge and never passes it, and drifts back out when they are off.
395. Pathing. Past 36 m an enemy thinks one frame in three, but its direction was cleared every frame, so it walked in stutters, took itself for stuck and stepped aside; it keeps its way now. The walking field costs a diagonal 14 to a straight step's 10 (it was the same, which made L-shaped ways as good as straight ones) and keeps off corners; each body heads for the furthest point of its way it can walk straight to (game.js flowDirection, _navAhead). From 2,600 to 6,500 units off, arrivals in 14 s went from 5 of 39 to 32 of 39 on level 1. The horde therefore gets to you sooner than it did.

396. Enemy shots. Volleys were every shooter firing the moment it could, all dead on. One ordinary shooter starts at a time per player (enemies.js shotTurn, a gap of 0.5 s that shortens to 0.2 s with the round), each aims with some error (about 40 units plus 5.5% of the distance; bosses still aim true), and shots or blasts landing within half a second of each other do 100, 50, 25 and then 12%, never more than 40% of max health in 0.7 s (player.receiveDamage). Fourteen shooters on a player standing still: the worst 0.7 s went from 334 damage to 97.
397. How bodies go down (body3d.js letGo, slack, goTick). `deathWay` asked for `hasLegs`, which nothing ever set, so every two-legged creature died the way a jellyfish does: stopped dead, tilted 46 degrees and sank. Now a body is let go of: thrown by the shot (harder for shotguns, snipers and launchers, less for the fast guns, and never into a wall) or carried on over its own feet by its run (about four in ten of those hit from in front), it tips slowly and then fast, bounces once with a puff of dust and a thud, and its arms, legs, head and trunk are weights on springs that begin from the walk pose, trail, flop and rest somewhere different every time. The trunk lies on the floor and a limb caught under it gives. The bosses and the title screen use the same.
398. Gun review (report only, no game change). `tests/dps2/review.py` + `table.py` (harness3.js: adds a far target at 1,500 units and a target running side to side at 800): 27 live guns, early (level 1 bare), mid (level 15, Weapon Damage + Fire Rate + Crit Chance rank 5), late (level 30, special, its best build at rank 10). Weakest: Homesteader, Bear Trap, Quarter Horse, Copperhead, Whaler, Dynamite Dan. Strongest: Gusher, Hellfire Hose, Rustler (late), Loaded Dice (early). The Copperhead's text says full-auto but `auto` is false: held, it fires 7 a second, not 14.
399. (reserved: tools/menu_art, the menus' scenes. See 401 on.)
400. Six guns, after the review (the user said yes). Copperhead is really full-auto (`auto: true`, 13 a second held). Homesteader 28 a pellet (was 22), pierces one, reload 2.0 s. Quarter Horse 80 (was 64); its special adds 40% damage for giving up random crits, and its bounces keep 80%. Bear Trap: no more waiting for a trap to ripen. It snaps on what it hits (or passes close to) for +50%, and one on the floor bites, opens after 0.9 s and bites again, three times; each evolution +30% damage. Whaler: three harpoons, each drags what it goes through along (12 at most) and pins it to the wall it hits for 2 s and 60% more damage; a kill gives the harpoon back. Loaded Dice: a throw that hits raises the lowest roll by one (to 5), a miss drops it to 1; the dice fly flatter and go off close to an enemy. Measured with `dps2/re6.py` (now against the typical gun, before in brackets): early single target Homesteader 1.13 (0.84), Bear Trap 0.82 (0.45), Whaler 0.96 (0.83), Copperhead 1.13 (0.95); late Quarter Horse 0.87 (0.42).

401. The menus have a look of their own (gk.js, tools/menu_art). Every page is a place in Thimblewick, modelled and lit in Blender from the game's own props and gnomes and shipped as pictures: hanging wood signs for tabs, rope-tied frames, paper, plank buttons. The Play page is a model of the valley with a pin per level (`map_pins.json`, `.gpin[data-lvl]`), clouds over what is shut, and a tool belt below it with your class and guns. Nothing moves but what you touch: one background picture a page, no canvas.
402. Wardrobe and creator. The gnome stands on the room's own stand (`PED`), drawn at the screen's real resolution with its own light and once a change, not once a frame. The creator is an autumn window with leaves, pumpkins and lanterns. Outfit thumbnails are framed on the piece itself (what changes between with it and without it), always with the same pose.
403. Training Yard: a pennant per class, a tab per ability, and every form and addition in full on one sheet.
404. Records: a trophy hall (a plaque per boss), then Challenges, Ranks, Guns, Classes, Numbers.
405. Mutation Bench: mods in jars on shelves, the gun and its sockets on the right, the picked mod on a sheet with one button to equip and one to rank up. Double-click equips.
406. A new gnome picks a class (`Meta.startCls`, `classAt`): it is open from the start, and the Gunner opens at the level the picked one would have.
407. A new class or keeper is announced in town, alone on the screen (unlock_fx.js, `Meta.news`), one at a time.
408. XP balls about a third as often: ordinary 0.03%, elites 0.45%, champions 12%, bosses 36%. The one you get instead of a mod when you own them all is a plain one, large from power 14.

410. Jewelry instead of character mods, crafting and level materials (jewels.js, jeweler_ui.js, jewels3d.js; Meta.jw). 58 pieces: 48 rings (5 take two fingers, 3 take three) and 13 necklaces, plain to royal. A gnome wears rings by the finger, 2 at class level 1 and one more every second level up to 8, and 1, 2 (class level 8) or 3 (15) necklaces, each class its own set. A piece has the power of the level it came from (1 to 19): a Rosehip Band is +15 health from the first level and +30 from the last. Charmed ones and better add one small rule each and only one of a kind works at a time. A new piece goes straight on if a finger is free.
  Where from: about one and a half a level (`jewelChance`: ordinary 0.13%, elites 1.5%, champions 15%, bosses 75%), two kinds per level five times as likely (`levelJewels`, on the Play page), the very first one certain. Pennywhistle sells six, new after every level cleared or for spores.
  Seen: `tools/menu_art/jewelry.py` models them (icons; `--top` as they lie on the hands of the Jeweler's page; `--mesh` the low ones for the game, `ui/jewels_3d.json`), `jewel_sheets.py` makes the two sheets. Rings are on the gnome's fingers and on your own hands (one of each hand's on the thumb, the part you see behind a gun); necklaces lie over a long beard (character.js, `frontZ` of the beard's own points) or on the shirt. Teammates see them (`|^ids` in the look string).
  Old saves (Meta.load `jwV`): a crafted piece keeps its rule, a character mod becomes the ring that does the same plus half its spores, materials 60 spores each. Hard mode costs spores now (1,500 for the first Behemoth, 500 more for each after).

411. Gun feel (feel.js `touchOf`, one line per gun). Less taken from the aim, more given back: the climb of a shot is 58% of what it was and comes off again by itself when you let up (player.settleAim; what you pull down yourself is not returned twice). Measured: the most any gun climbs in 1.5 s of fire is 1.5 degrees, and it is level again within 0.4 s. In its place: the gun jumps 10 to 35% more in the hands, the view tips and rights itself (`rollK`), a shot shoves the body it hits (body3d `jolt`, from 2 units for a Copperhead to 11 for the Intervention, over and back in a fifth of a second), hits are pitched and weighted by the gun and some have a voice of their own, kills close together climb in pitch, heavy guns raise dust on the ground and off walls, spent cases are heard landing, and a hot barrel smokes when you stop (viewmodel `aftermath`, never while aiming).
  ui/jewels_3d.json replaced jewels.bin (a .bin is a download on a shared page).

## 412. Earrings and a nose ring instead of necklaces
The user: "the necklaces over the beard dont look very good... got any other ideas?" A chain laid over a beard read as clutter. First built as beard clasps (a band the beard was gathered through); the user then said: "What if instead of having beard clasps, they're earrings or a nose ring for those with big beards."
- A piece is now a fat dwarven hoop with its charm hung from it (jewels3d.js `hoopGeo`, character.js "hoops"). The first goes in one ear, the second in the other, the third through the nose, on every gnome, beard or none.
- First they were about 20 units long and hung in front of the ear and under the nose. The user: "they dont properly fit and just rest on them. theyre also too big", then "a lot smaller and tasteful- and the nose ring to be a nostril ring instead of a bullring". Now an earring is about 5 units: its ring goes through the rim of the ear, one side in front and the other behind, a 3 unit charm on it. The third piece is a plain ring through the side of the nose with a bead of its own colour, placed on the nose's own mesh, so it fits all of them. They are kept out of the baking (`userData.keep`): so close to the skin, its shading made them black.
- Names: "Necklace" became "Hoop", the kind reads "earring" everywhere. Saves still call it `neck`, ids unchanged.
- New pictures for all 13 (jewelry.py `hoop()`); the stand on the Jeweler's page is a carved gnome's head with two big ears and a nose (hands.py `stand`).
- "i dont like the fingernails on the hands": none on the Jeweler's page any more.
- "I dont like the rings on the thumbs": in first person rings are only on the fingers they are worn on. Round a grip most of them face away from you.

## 413. The gnome's hands are the hands you see
The user: "the hands shown on the model look different from the first person view.. is that correct?" They were two models: hands.js, sculpted with jointed fingers, round your guns; and a simple palm with four curled fingers on the body.
- The body's fists are now the same sculpt (character.js `bodyFist`, from hands.js `fistParts`), mirrored for the left. `FX, FY` is where the bar through the fist sits; the gun holds use it. Rings go on the same fingers by `ringSpots`.
- Boxing gloves and mittens keep their own shape. `__lookSheet` takes `lit: 1, bg` for the wardrobe's own light.

## 414. Every level its own goal and its own set piece
The user: "lean into each map having a dedicated mechanic or objective, instead of having repeating mechanics or objectives. Really cook on this one. I want each level to feel fresh and engaging- and the map should not feel tedious or slow the action with it's goal."
What repeated: four events drawn at random (elite squad, hold the ring, carrier, swarm surge) and the same last rush with a champion, on all 19 levels. All of that is gone (beats.js rewritten).
- **The goal.** Each level's rule (NOTES 377) now has a goal met by fighting with it, counted beside the horde: nothing waits for it and nothing stops. Top right, with a count. Met, it pays a bonus and brings on the set piece at once, then starts once more, half as long again.
- **The set piece.** One per level, no two alike, 22 to 38 s. It comes when the goal is met, and always when a fifth of the horde is left, so a level ends on it (then the boss, on 5, 11 and 17). Lasted out or won, it pays too. Endless: every third stretch (the call for that had been behind a comment since NOTES 286, so Endless never had any events).

| level | goal | set piece |
|---|---|---|
| Bramble Farm | burst 3 nests | The mother nest, as big as a barn: shoot it until it bursts |
| Cider Orchard | 25 blown up with barrels | Barrels rain out of the sky; they can be shot on the way down |
| Millbrook | sink 2 rafts before they land | Three rafts at once |
| Crossroads Inn | blow up 4 coaches on the road | The gold coach races through again and again until it is stopped |
| Old Oak Woods | 25 under falling oaks | Every cracked oak comes down, onto the thick of them |
| Bogwater Fen | open 6 sluices (new: strands a crowd in the mud, slow) | The bog throws them into the air out of springs |
| Lantern Lake | 60 with lanterns | Every lantern goes up, and rockets come down |
| Ranger's Ridge | ring 7 bells | The rangers answer with volleys of arrows |
| Cogsworth Depot | 30 run over | An express that does not stop; its whistle draws them onto the line |
| Market Town | 200 while the clock strikes | Midnight: twelve strokes, each throws them down, the twelfth clears the town |
| The Brewery | 5 drinks | The great vat bursts: everyone 35% faster, weak ones pour in |
| The Ironworks | 60 set alight on the iron | The ladles tip: iron falls where the rings are |
| Copperdeep Mine | 6 tunnels blasted open | The roof comes down, every tunnel open |
| Glimmer Caves | 200 hit with split shots | A great crystal with three beams going round that cut them down, not you |
| The Old Hold | 5 gates | Every hall empties, one gate after another |
| The Catacombs | 120 risen put back to rest | They get up in rings all round you |
| Sporefall Wood | 200 small ones | Giant puffballs drift down: shot in the air they burst over the crowd, landed they are full |
| Withered Abbey | 120 inside the ring of fire | The ring gets up and walks; it burns whatever it passes over |
| Weeping Garden | 16 statues smashed before they wake (new: a waking one can be broken) | The great mourner, seven gnomes tall: shoot her down, mind the tears |

- Code: rules.js has the goal (`score`, `need`), the set piece (`cxStart/cxRun/cxTick/cxFrame/cxStop`), `strike` (something falls where a ring is: `STRIKES`), `flood`, `crowd`, `stage`; big things take damage by an ordinary creature's health (`bulk`). Co-op: `_cx`, `_cxe`, `_st` cues and the sixth part of the rule's state.
- A raft on its way (9 creatures' health) and a coach on the road (5) can now be shot to pieces.
- The progress bar no longer counts creatures a rule added (the risen, the burst): it ran ahead at the Catacombs and Sporefall.
- Tests: `piece.py OUT lv,lv` stills of each set piece; `goalrun.py lv,lv rate` a whole level played by itself; `coop_piece.py lv`.

## 415. Thimblewick rebuilt: close, warm and lived in
- The user: the town needed a better layout, better models and a cozy feel (part of the 22 December list).
- Layout (map_village.js): everything stands round one cobbled square. The gate is 1,800 from the hearth (was 2,600), the Jeweler 1,030 (2,190), home 1,300 (2,100), the Lectern 1,540 (2,100), the Mycelarium's door 1,100. From where you arrive to the Way Down is 4,360 (5,300). The Mycelarium is 800 across its radius (was 1,150). The Firing Range moved 750 east and its road starts at the square. `EDGE` holds the walls; `VSIZE` is only the zone now.
- The hearth is in the middle of the square (the campfire's old place is gone), with four logs, eight lamp posts and strings of lanterns round the edge and across. The well stands on home's lawn.
- New models, village_cozy.js: `burrow` (two homes dug into turf, round doors), `inn` (the Tipsy Toadstool: two floors, balcony, dormers), `stall` (0 bread, 1 fruit and roots, 2 cheese and honey, 3 flowers), `stoneBridge` (walked on `SolidRot` slabs from `bridgeZ`), `cobbleLane`, `lowWall`, `bower`, `mushTable`, `capLamp`, `mugSign`, `jewelWall` and `jewelBox`. Windows are lit (`shroomGlow`, `burrowGlow`, `innGlow`).
- The Jeweler's stall had a rack of rifles, a revolver, a shell box, powder kegs and a target left over from the forge: now shelves of stones, rings and chains, scales and a casket. A mid-line `//` comment had also been swallowing the lantern and the light on that counter.
- People, village_life.js: three stallkeepers, three sitting at the hearth, two at the inn, two out walking (`ROUNDS`), two children running round the square, five hens, a duck with three ducklings, a sleeping cat, the post snail, butterflies. Walkers stop and look at you when you are in the way.
- Light: the sun is behind you as you come in (0.52, -0.74, 0.4), so shop fronts are lit; shade is a warm plum (`VSHADE`), not violet. Lantern and window colours were washing out to white and are deeper.
- Cost: `fuse` draws each of the townsfolk in 3 to 7 pieces instead of 11 to 17 and thins them; shadows use gnomes two steps coarser (lod.js). The busiest view is 1.31M triangles and 367 draws without shadows, against 1.28M and 378 before, with thirteen more gnomes in it. Building the extra gnomes adds about 1.2 s to loading on the test machine (no graphics card, two cores).
- Checks: no floating pieces (vs/frun.py), every station walked to (town_walk.py), the walkers' rounds clear of solid things (town_rounds.py), range on and off, leave and come back, regression. town.py OUT @views.json takes stills; town_cost.py lists what a view costs.
- Not checked: real frame rate, sound, a co-op party in the new town.

## 416. Menus fill big screens; the mod bench made again; the mug by its handle; no nose ring
- **Dead space in the menus**: every page was laid out in fixed pixels for a 1600x900 window, so on a 3440x1440 or 2560x1440 screen it sat small in the middle. `menu_shell.js` `fitUI()` now works out one scale, `UZ.z` (1 up to 1540x868, then as large as fits, 3.2 at most), and puts it on every menu as CSS `zoom: var(--Z)`; `--vw` / `--vh` are the window in scaled pixels, and all `Nvw/Nvh` in menu CSS are `calc(N * var(--vw|--vh))`. Anything that mixes page pixels with menu pixels (the wardrobe's canvas, scroll sums) divides by `UZ.z`.
- Each page has its own widest width by what it holds: `body.hub[data-hub=...] { --hw }` in gk.js (mods and training 1010, jeweler 960, the rest 860, settings 660 and only as tall as it needs).
- **The mod bench** (mods_ui.js, gk.js): the gun lies big in the middle, the real model turning slowly in warm light (drag to turn it; `tickBenchGun` in main.js, drawn by the thumbnails' renderer), its sockets on a brass pipe under it, damage a second top right. Your guns hang on the left with names you can read, loadout sets show the guns' pictures. The jars and the mod you picked stand on the right. Clicking an empty socket puts the picked mod in. Gun pictures everywhere are lit brighter.
- **The mug** (village_life.js): held by its handle, and it goes to his mouth when he drinks. A `//` comment in the middle of the line above had also swallowed the villagers' resting pose; it is back.
- **Jewelry**: the nose ring is gone. Two earrings at most (the second at class level 8). A third one goes back in the box.

## 417. The Training Yard shows the ability being used
- `ability_preview.js`: while the Training page is open, the ability you are looking at is played on the right, in the real game: your gnome is put on the Firing Range (the page covers the whole screen), a pack of ordinary creatures walks at it, and the ability goes off in the form you point at. Point at (or press) a form or an addition and the picture changes to it; an addition is shown on top of the form in use. The table `SC` says when each one goes off, how long it is shown, whether the trigger is held, and how tough the pack is.
- How it is wired: `Player.pv = { key, form, adds }` is what `vari()` and `alt()` answer while it plays; `game.abPrev` lifts the village's no-fighting filter, stops the range's own dummies, keeps co-op partners seeing you where you really stand, and lets timed passives run outside a round; `audio.hush` keeps it silent; `Meta.setPractice` keeps it out of every count. The game draws at the picture's size and is copied into the page (`size`, `blit`). `stop()` puts back your place, class, guns, grenades and the canvas size: it runs on leaving the tab, on closing the menu, on starting a run and on going home.
- Checked by stepping all 35 abilities, their 70 forms and 70 additions: no errors, and each still shows the thing it says.
- The page: classes and forms on the left, the picture and your points on the right.
- Fixed on the way: Fall Back's brief half damage had been lost to a comment in the middle of its line.

## 418. Thimblewick spread out
- Everything stands a quarter further from the hearth (`K = 1.25` in map_village.js; places are written in the old measure and spread once), at the size it was. The square is 1600 across (was 1280), the streets are 420 to 460 wide (were 330 to 400), and there is grass between the houses.
- Taken away: the strings of lanterns across the middle of the square (the ring round its edge stays), the flags over the south street, one of the two rose arches, two flower tubs, about half of the glowing caps along the lanes, the crates stacked by the stalls, two low walls, and every third clump of reeds.
- Walks, rounds, the children's circle, the snail, the ducks and the title's camera moved with it. Every station can be walked to, nothing floats, and the triangles drawn are what they were.

## 419. Reloads with some show to them
- The user: "I want to make all reloads more stylish and smooth." Same reload times; every reload redone.
- **What was stiff**: the gun was tipped to one pose and held there while the off hand was out of sight, a quarter of every reload with nothing moving. Now `reload_moves.js` `MOVES` gives each kind one unbroken path for the gun ([t, forward, right, up, pitch, yaw, roll], read with `keyAt`): wind up, throw, drift, come down to meet the fresh one, ride the blow, settle. `KP`/`kp` do the same for the hand.
- **Magazines and cells** (`swapMag`): `flick` (the gun is whipped onto its side and the old one flies), `whip` (nose up, it drops out of the grip), `knock` (the fresh one sweeps the old one out; also every part-used `flick` gun). `toss`: the fresh one is thrown up, turns over and is caught. Otherwise it is rapped on the gun first. Who does what: `STYLE`, on the feel as `f.sty`.
- **Revolvers**: rolled open, nose up to spill the brass, the loader tossed and caught in the cylinder (no arm across the gun any more), shaken off, cylinder ticking round, snapped shut, once round the finger. **Pair of pistols**: magazines thrown outward, down to the belt, up again spinning. **Lever rifle**: finishes with a full turn by the lever. **Pump**: racked muzzle up. **Side by side**: hulls over the shoulder, shut one-handed. **Belt gun**: box heaved out, cover beaten shut. **Launchers**: the round is flipped, caught, pushed home, palm on the nose; part used, it is drawn half out, turned and slammed. **Fan of Knives, Thunderhead, crossbow, Thresher** each their own.
- `throwOff(part, vel, spin)`: a part leaves the gun from where it was last seen and turns about its middle. It and `fling` (brass, hulls) now live in the view, not on the gun, so the gun's next move does not drag them along.
- `twirl(a, b, n)` turns the gun round the trigger finger (`rSpin`); broken off, the turn is finished. The off hand's hiding place is now fixed below the screen (`OFF`, from `gunQ0`), however the gun is turned.
- Checks: all 55 guns and their legendaries, empty and part used, stepped a frame at a time: no errors and no part that jumps while it can be seen; 20 guns broken off at six points and at 0.15 s reloads: everything goes back where it belongs; regression.
- Not checked: how it feels at real speed, and the sound.

## 420. The gun flips are thrown and caught
- The user: "The gun flipping after a reload looks really weird because the hand doesn't move. The gun just flips through the hand while its static." Everything else about 419 was liked.
- `gunSpin`, `rSpin`, `cSpin` and `twirl` are gone. `tossGun(a, b)` in the reload (and `cToss` in a cast) sets `this.toss` 0 to 1, and `tossTick(w)` draws it, last thing in the frame: the gun rises and turns over once about its own middle; each hand keeps its own place in the view, flicks up, opens, turns palm up about the line of its forearm, sinks, and comes back up to close on the grip. The hand dips before the throw and gives with the catch. A pair of guns: both hands, parted a little so neither gun turns through a palm.
- `gripHandParts({ open: 1, side })` (hands.js): the hand open, fingers out and a little curled, thumb away. `openHand()` in build() puts it on the same wrist, gloves and rings too, hidden (`handOpen`, `offOpen`; the closed one is `handGrip`, `offGrip`). One shape for every gun, so it is made once.
- Who does it: the revolvers, Copperhead, Sidewinders, Sawbones, Hocus Pocus. A reload so quick that the gun would be in the air less than 0.24 s has a flick of the muzzle instead. Unload and Bullet Storm had the same flip and use the same throw.
- The Quarter Horse no longer goes round: it is swung up one-handed, the lever drops open and is snapped shut on the way down, hand and gun together (`leverCycle`).
- Checks: reload_cont.js, reload_break.js, regression, stills with rings on. Not checked: how it feels at real speed, the sound.

## 421. The Crossroads Inn's coaches are alive
- The user: "Why are infected mushroom monsters arriving in carts? are they driving them? it doesnt make sense". They were driverless coaches with no horses. Now the coach is the creature: the Blight that came up through the inn's cellar has grown into the coaches and wears them, like a hermit crab.
- `coach_beast.js` `CoachBeast(rule, group, scale, gold, seed)`: the coach's body without wheels (`stagecoach(2)`), what has grown through it (`growth`: a great toadstool up through the roof, smaller ones, flesh out of the windows, a mouth with broken boards for teeth), glowing eyes on stalks, six root legs. `walk(t, go, down)`: the gallop, and the legs drawing in when it is over on its side.
- How it plays is the same: they run in on the four roads, can be blown up on the way, spill the horde out where they fall; the gold coach is the set piece. New words: "Living coaches".

## 422. Fewer rings; what you found is shown
- The user got 5 rings from one map. Measured with every kill counted (goalrun.py): a level gave 2.3 on average, not the one and a half it was meant to. Now ordinary 0.03%, elites 0.4%, champions 6%, bosses 50% (`jewelChance`): about 0.7 a level. No level gives more than two from the horde (`JEWEL_CAP`), and none drops within 300 kills of the last (`JEWEL_REST`).
- The level-clear screen shows a picture of every piece: clothes on your own gnome (`P.cosPics`, kept from the pickup), jewelry with what it gives, then mods. It was names with two coloured dots.

## 423. A crowd that moves like creatures
- The user: "they dont chase the character naturally, and they turn whenever i turn and kind of strafe. The airborne units almost always all condense together ... whenever i jump all the rats all jump at once."
- **Strafing**: every body was turned to face the player whatever way it was going (30 to 40 degrees off its own path on average, 75 for shooters). `looksAt()`: it looks where it is going, and at you when it is within 2.6 m, about to strike, backing off or standing. The sidestep they made when the crosshair settled on them is gone, and so is the pull to one side that made them circle.
- **Chasing**: `chase()`: each looks for you again a few times a second on its own beat and makes for its own spot beside you, a third of them a little ahead of the way you run; `comeRound()`: a body turns at its own rate (`TURN`) and slows for a sharp turn; `lane()`: abreast, not in one line, where there is room; no two at quite the same pace.
- **Rats**: they leapt together because your jump put you in sight of all of them in the same instant. Now each needs to have seen you for a while, has its own distance, waits for you to be on the ground, and `myTurn(P, 'leap')` lets one go every half second or so. The same for climbing after someone up high.
- **Flyers**: `fly()`: each has a place in the air round you (3 to 6.5 m off, its own height) and swoops from it: gathers, dives, bites, on past you and up. They keep 2.3 m apart (`separatePairs`). A few at a time (4, more on later levels). Five of them hurt as much as before; a cloud of fourteen used to hang on you and did 140 a second, now about 60.
- **Shooters** stand for a few shots, then trot off to another spot, and back away if you come close.
- `herd.py lv kinds n seconds` (MODE 0 standing, 1 half and half, 2 running; DIST for another build) measures all of it. Damage from walkers, runners, crawlers and brutes is what it was; leaps starting together: 10 of 16 before, 0 of 13 after; flyers' nearest neighbour 0.9 m before, 2.6 m after; time stuck about the same on levels 4, 10 and 14.

## 424. The Mortar Sentry made again
- The user: it "looks very poor" (it was four plain cylinders). `MortarSentry` / `mortarModel()` in turret.js: a hooped bronze bombard hung between oak cheeks on a brass turntable, three stout legs, a hand wheel, the Sentry Gun's lit lens, a tray of shells behind. An arm takes a shell from the tray, swings it over and drops it down the muzzle after each shot; the barrel tips to the angle the shot really leaves at, jumps back and settles; flash and smoke go out along the bore; it unfolds as it lands. Partners in co-op see it now (`MK.mortarSentry`), they did not before. How often it fires and what it does are the same.

## 425. Every cast made again: the hand, and how the spell leaves it
- The user: "Some ability and spell casting animations are still subpar (particularly the hand that casts them and how the spell is casted). review all and fix." Filmed all of them. What was wrong: one flat "stop" hand on an upright stump of an arm for nearly everything; paler than the gun hand; the light drawn straight through the back of it; five of the eight classes had one push for every ability; Bull Rush, Fall Back, the satchel, the turret and grenades had no hand at all.
- `casthand.js`: `castHandParts` + `JointHand` (one sculpted mesh made as the gun hands are, `handMesh`, bent on the CPU: every finger at the knuckle and in the middle, the thumb across the palm, the wrist; about 6,400 points, 1.5 ms a frame on the test machine, nothing while it is still) and `CastArm` (the hand on the gnome's own sleeve, strung to an elbow off the lower left; a wrist bends 65 degrees and then the elbow gives). `SHAPE`: open, claw, cup, fist, grip, point, finger gun, two fingers, pinch, snap, rake. Gloves, knuckles, wraps, mittens and rings are bent with it. The right arm is the same one mirrored.
- `castmoves.js` `CASTS`: 34 moves. A key is where the palm is, where the fingers point, where the palm faces, the finger shape, the light, the elbow. `let` is when it lets go, and the spell's own timers use it (`letAt`). `FORM_MOVE`/`SPELL_MOVE` say which ability has which. A move with `gun` is in the gun's own frame, and the gun turns to show its side.
- castfx.js: the light is behind the hand when the palm faces away and lights the hand, sleeves and gun (`castLight` in both view-model materials; `CASTL` is gone); the ring of signs stands square to the palm and stays in the air when it is let go; `CastArcs` (lightning from the fingertips), `CastEmbers`.
- Things leave from the hand (`vm.castPoint`, `I.hand()`), as small as they were in it, and grow over 0.17 s (`grow`, projectiles `hand`): fireballs, napalm, mines (the front half), the satchel, grenades, the drone, Wild Magic. The hand holds the real model first (`castThing`, `castProp`). The Sentry is thrown in its box (`M.crate`) and unfolds where it lands, half a second after the key. The Grappling Hook comes out of a launcher on the wrist, and the arm stays out along the line.
- The off hand leaves a two-handed gun from where it held it and comes back to it (`castHold`); the left of a pair of pistols is let down out of the way (`twinDrop`).
- The arm is made with the gun (`castFresh` at the end of `build`, `castCold`: its shaders too), not at the first cast.
- Caught on the way: `CLASS_SPELLS` was not imported in spellrun.js, which threw in `go()` after every spell. Always run the real spells (pv.py), not only `vm.cast`.
- pv.py: the Repair Drone's preview was refused (the village had healed the gnome): fixed in ability_preview.js.

## 426. The Crossroads Inn's own idea: the signpost and the toll gates
- The user: "isnt the concept for the crossroads basically the same thing as the previous map where they arrive on rafts?" It was: a carrier brings a crowd in, shoot it before it lands. The coaches (and `coach_beast.js`) are gone.
- `Crossroads` in rules_vale.js. A great signpost stands in the middle of the crossing (`crosspost`, dest_props_inn.js, in place of the small finger post) with a carved hand on top that turns (`bigHand`). The horde comes down the road it points along (`spawnAt`, `on1`: 560 to 980 beyond that road's gate; the ordinary way if a player is standing there). Shoot it and it swings to the next road round, lights running out along that road. Every 13 s (8 on Nightmare) a close column of 18 or so comes.
- A toll gate hangs over each road (`tollFrame`, `tollSlab`): shoot it and it falls in about a third of a second and crushes what is under it (`land`), then is wound up again: 13 s, 9 on Nightmare, 3.6 in the set piece. Amber lamps: ready; red: not. The gates stand where hedges, the pound, the inn's yard and the inn close the road in.
- Goal: crush 50 under the gates. Set piece: "Every road at once", 28 s, the hand spinning, all four roads, gates wound up fast.
- Measured: every one of 123 came by the road pointed to; a drop with five in sight under it took 8 on average; the goal took 76 s for a player who never missed, set piece 11 drops in 28 s with up to 65 out.

## 427. No webs between the casting hand's fingers
- The user: "it looks like between the fingers are webbed". The hand was modelled with its fingers close together; thick as they are, they ran into one another for half their length, and an open hand pulled that skin out. It is modelled splayed now (`SPLAY`, casthand.js) and the poses close it (`FAN` is how the fingers lie at ease). The shapes in `SHAPE` mean what they did. The open hand in the reload throws (hands.js) never had it.

## 428. XP balls give a fixed number of XP
- The user (10:50): a fixed number, so a ball lifts a low level more than a high one. Three sets pitched (75/200/500, 100/300/750, 150/500/1,500); they took 100 / 300 / 750.
- mods.js XPB: `xp` 100, 300, 750 in place of the shares of 393. The same number for a gun or a class. meta.js ballXp is that number for a gun, and a hundredth of it in rounds for a class (`CLS_XP` = 100: one round's worth of class XP is shown as 100, so class level 1 to 2 is 500 XP and 14 to 15 is 1,800). What is saved, and how fast classes level from play, are as they were.
- A new gun: +100 to level 3, +300 to level 6, +750 to level 10. A gun at 20: 18%, 53%, 1.3 levels; at 25: 9%, 26%, 66%. A new class: 20%, 60%, 1.4 levels; at 10: 7%, 21%, 54%.
- The buttons say the XP and, under it, what it does here ("to level 14" or "26% of level"). Class progress is in XP on the training yard, the loadout and the spell bench, as guns' was. The yard's level bar runs the whole width of its board.
- Texts put right: a class takes its balls at the Training Yard, not at the Mutation Bench (the pickup and the first-ball tip said the bench).
- Drop chances unchanged.
- Checked by using balls through the real menus: gun 1 -> 3+14/53 -> 7+50/93 -> 12+176/186; gun 24+400 -> 25+154; class 1 -> 1+100 -> 1+400 -> 3+50/700. Regression clean.

## 429. Blast jumps: lower, and they cost you
- The user: the explosive guns throw you too high, and there is not enough risk in the air, so it is too easy to do it over and over. Measured before: Boomtown 8 m, evolved 18 m (a jump is 2 m), for no health, back to back.
- player.blastJump (from explodeAt): the throw is set, not added to what you had, so blasts do not stack. Boomtown 3.9 m, evolved 5.2 m (selfLaunch 1.15, was 1.5), Dynamite Dan (evolved) about 2 to 4 m. A blast in mid-air throws three quarters as high.
- Each launch costs 8% of max health, straight off (never the last point), and stops your healing over time; each one within 5 seconds of the last costs double, up to 64%. The evolved Boomtown pays half. Five in a row: 150 health to 1 (evolved: to 12).
- Thrown by your own blast you take 30% more damage until you land. `NEXT LAUNCH  -24 HEALTH` shows for the 5 seconds; a tip says it all the first time. The two rockets in the air after a rocket jump stay (350).
- Only rockets, and Dynamite Dan's sticks once evolved, throw you now (the Will-o'-Wisp and Fan of Knives did too, against 248).

## 430. Guns are found on levels
- The user: unlockable guns should be a very low drop chance instead of challenge prizes; at most 2 a level, and rare enough that a level often gives none.
- gun_drops.js: any level, any gun you do not have. Boss 12%, champion 2.8%, elite 0.2%, ordinary 0.015%, swarm 0.005%, scaled like the other drops. By kills measured on levels 3, 8 and 13 (gunrate.py): 0.30, 0.37 and 0.42 a level, plus a boss's 0.12, so about one level in three. GUN_CAP 2. Each player rolls their own kills.
- The gun itself lies there turning in a gold column (built while the level loads, so it does not catch), a wide card with its picture when you take it, first on the level-clear screen, a New mark in the loadout until you pick it.
- Ranks and challenges hold no guns: an XP ball where one was. A save keeps every gun it had, and gets any it had earned and not collected.
- Records: "At the Forge" is gone. Guns are Yours, Still to find, and Legendary guns (won in hard mode).

## 431. Eleven more guns
- The user: add the traditional guns I had listed, bring Long Rider and Dragon's Breath back, no flare gun; reloads as good as the rest; balanced, with many mods.
- New: Triple Crown (burst rifle), Surveyor (marksman rifle, scope), Mammoth (elephant gun, two shots), Chatterbox (drum SMG), Blunderbuss (one huge blast), Doorknocker (lever-action slugs), Carpenter (nail gun), Windfall (six-shot grenade launcher, bursts on touch), Thumper (autocannon, small blasts). Models in guns.js, sounds in gunsound.js, feel in feel.js. All drop (430) and all have a legendary version.
- Reloads (reload_moves.js, viewmodel.js): `taped` two magazines taped together and turned over; `clip` a stripper clip pressed in from the top, the empty clip flicked away; `break` with `big` for the Mammoth's cartridges; the Chatterbox's drum is flicked out and the new one tossed in; `ram` ball, rod, flint; the Carpenter gets a strip of nails and hisses; `sixer` all six cases thrown out, a loader pressed in and tossed; `topbox` for the Thumper. Dragon's Breath loads through a port in its side and licks a flame when it is racked.
- Specials: In Step, True Line, Big Game, Settle In, Bowl Over, Straight Through, Nailed Down, Cluster, Range Found.
- `burst` (player.tickCombat): one pull lets the whole burst go; `rate` is rounds a second over it. `one`: one shot however much magazine is fitted; fire rate quickens its reload instead, and Bottomless does nothing on it. `contact` grenades burst on whatever they touch. `softBlast`: the small quiet blast. A box of ammo gives a magazine or a twelfth of the reserve, whichever is more.
- Balance: tests/dps2/balance.py, all 38 guns, eleven builds each (bare, mid-game, special only, handling, crowd, fire, storm, blood, heavy, magazine, blast), one target and a crowd, each against the median gun; btable.py prints it. The eleven sit between 0.88 and 1.10 of the median (Blunderbuss 0.78 before its reload took fire rate); the other guns run 0.80 to 1.37, and the Gusher 1.96. bkeys.py does the same for the eight keystones. Not changed, over the rest: Gusher, Hellfire Hose, Old Faithful, William Tell, Rustler.
- net.js lets a teammate's nails and round grenades through as themselves. dg0 prints 102 guns now.

## 432. Mastery level in place of the player's rank; gun skins
- The user: no general player level apart from the class level; a mastery level instead, one for each gun taken to its top level. Exclusive, very cool cosmetics behind mastery levels, and gun skins that need mastery with a weapon. Very cool but not overwhelming.
- meta.js: mastery level = guns (legendary too) at GUN_MAX 30. Ranks, renown and their prizes are gone from every page; the RANKS table is read only to bring an old save over (`mastV`): it keeps every piece of clothing its rank had given, and a note in town says so. What ranks gave still drops from enemies like other clothes. Challenges pay spores where they paid renown (x0.3, at least 50).
- mastery.js gathers what each level gives from the pieces' own `ml` (cosmetics.js) and the skins' `at` (gunskins.js). Records has a Mastery page (a road of cards) where Ranks was; the trophy wall, the title's footer and the lobby show the level; a banner tells you when you go up one, with what it gave.
- Gun skins (gunskins.js): Gilded at a gun's level 30, and at mastery 1, 2, 4, 6, 9, 12, 16, 20, 25 and 30 one more pattern each. A gun wears a skin only once that gun itself is at level 30. Picked on the Mutation Bench under the gun's picture. SKIN_GLSL paints by part (metal, furniture, trim, accent) in the gun's own space, so nothing is a texture; ember, runes, moon and geode have a slow light. Teammates see them (`wk` in the presence packet).
- XP balls had been left out of the "new unlocks" window since 430: shown again. The gun-level card now stands under a banner's second line, not on it.

## 433. Twenty-six pieces of mastery clothing
- mastery_cos.js, in five sets worn whole or mixed: the Gunsmith's (1-8), the Runed (9-14), the Moonlit (15-19), the Dragon's (22-26) and the Old King's (28-38), with a small dragon and a moth for the shoulder, a banner, and two glowing hair colours. Gears turn, the boiler puffs, wings flap, the dragon hiccups flame, runes glow, the ring behind the king turns.
- Made with the body's own surface functions (KIT in character.js), so they fit every build and both bodies. compactCharacter now also joins glowing pieces of one colour in one group; rivets, beads and buttons have fewer sides everywhere (GS). The heaviest set costs about 13 more draw calls than a plain gnome.
- The Cut Noose neck piece is a Sailor's Knot now (same id, saves keep it).

## 434. Play as a woman
- The user: a female gnome so girls can play as a woman, with breasts and curvier; still a beard if they want.
- Man / Woman buttons in the creator and the wardrobe. A look has `body` ('m' or 'f'), last in the list, so it travels to teammates. Changing it keeps each body's own hair, beard, nose and blush; a new woman starts with braids and no beard, and every beard can be worn.
- character.js: FPROF (waist, wider hips, narrower shoulders) and bust(); setFigure swaps the profile and the store of made pieces, so all 44 outfits and everything pinned on the chest is cut to her. The middle of the bust is rounded: a sharp crease there made thick layers cross themselves and turn inside out, and shell() now decides which way a piece faces from all of it, not one square. Pendants, the medal and the tabard's crest sit higher on her.
- Women among the townsfolk, the title screen's gnomes and the Lectern keeper. Random look keeps the body you picked. cosCount leaves the body out.
- Checked: all outfits, neckwear and five full sets on her front and side, gun holds with skins, first person, a new save, an old save, regression clean.

## 435. Mouths
- The user: the mouths are kind of weird looking and not attached to the head. They were tubes lifted 1.5 to 2.4 off the skin, down on the curve of the chin.
- character.js: `faceAt(th, y)` is the skin itself, cheeks and all; each part of a mouth is a `patch` of it, raised in its middle and sunk in all round its edge, so it cannot stand off. A man has a smile and a soft lower lip, a woman two lips with a line between. The mouth sits between the nose and the chin (`mouthY` from the nose's own underside); the bulb and hook noses were drawn again (their tubes folded at the root) and big noses are a little smaller on a bare face.
- Cigar, pipe and straw start at the lips (`lipAt`); on a bare face they had hung in the air. A gnome with a moustache and no beard has the full-size nose over it, so no gap shows.
- lod.js: from 600 to 2,600 units the front and back of thin pieces were taken as one corner and shone white (mouths, collars, ears). Kept apart for gnomes (`sides`), about a tenth to a quarter more triangles there; creatures as before.
- Checked: seven noses, three smokes, beard only, moustache only, four angles, five distances, the creator, regression clean.

## 436. Pipes in mouths; fewer rings; rings and earrings dragged into place
- The user: is the pipe coming out of the mouth? It was not: it went into the cheek past the corner of the lips. `inLips(x)` hangs pipe, cigar and straw on the line between the lips (`lipY`), facing straight out of the face there. The pipe has a bent stem and a smaller bowl, so the mouth shows over it. Lips a deeper colour, so they show in the title screen's warm light too (its gnomes are the same models).
- Rings: still about two a level. Counted (gunrate.py): 1.05 to 1.18 a level by chance, a level's boss being half of it. All chances x0.65 (boss 32.5%, champion 3.9%, elite 0.26%, ordinary 0.0195%): about 0.7 to 0.8 a level, and a boss counts toward JEWEL_CAP now.
- The Jeweler's list keeps its order while you are there (`order`, worked out on opening): it was sorted by new, then worn, so a click or putting a ring on moved it. New finds go in front.
- Dragging (jeweler_ui.js grab): from the box, a finger or an ear, onto any finger or ear; back over the box takes it off; Esc lets go. Places are kept per class (`J.at`, Meta.placeJewel) and seen by teammates: a piece in `look.jw` may be 'r_owl@6' (jewels3d.js fingerPlan, earPlan). A ring put on a taken finger swaps with the one there if it came from another finger, else that one comes off; big rings cover fingers on one hand only. 6,000 random placements at four finger counts: no overlaps, none lost.

## 437. Imbue
- The user: no spell power as the first version of Imbue; a random element, for 20 seconds, not a magazine.
- For 20 s every gun you hold has one of fire, frost, blood or shock (one the gun has not got already) and hits 20% harder; spell damage raises both (spells.js IMBUE). Its slot shows the element's name and the time left. Blasting Rounds and Needle Rounds have no element: a burst of 30% of the hit all round, or 3 more enemies and 15% harder. Lasting Charge is 10 s more; Arcing Rounds 30% of the hit.
- Measured on six guns: +14% to +71% on one target, up to x2.3 on a crowd (shock, needle). The old one added one spell's worth of damage in all.

## 438. The Mother Mold: one entrance, no stuck spot, a smaller breath
- She rose twice (all four Behemoths did): the entrance's clock ran from the moment the level loaded, and began again when the fight did. Fight.tick holds it until begin().
- Thrown back from the deep off the side of the causeway you landed inside the tall wall there and could not move; a few other angles were between the broken columns. `footing()` finds the first place inward with a metre clear all round. Every degree tried: none stuck.
- Her breath: 32 degrees and 56 m, was 49 degrees and 76 m: about a third of the floor it took. She does not use it on someone out of its reach.

## 439. Old Oak Woods: earthquakes
- The user: the oaks are good; instead of the phase where they grow back and fall, earthquakes on the ground to avoid.
- rules_quake.js: a rift is a jagged crack in a red strip that fills in 1.45 s (nightmare 1.2) and bursts: slabs of earth heave up along it, whoever stands on it takes 1.5 times a mishap and is thrown, the horde too. Off the ground when it bursts, it misses you. Four patterns (one, two crossing, four in a row with lanes between, five out of one point), every 2.15 s, later 1.75 s, for 23 s. The oaks keep their own 34 s to grow back.

## 440. Imbue: 10 seconds
- The user: 20 seconds is a bit much. IMBUE.T 10; Lasting Charge adds 5 (it was 10, which would have made it 20 again). Nothing else about it changed.

## 441. No more shockwaves from Behemoths or bosses
- The user: "There are way too many "shockwave" attacks and effects from mother mold and it takes away from the main attacks. Get rid of those. Make sure they are not spammed on any other behemoth or boss."
- Counted by script (`tests/behemoth/waves.py`), a minute of each fight, before: the Mother Mold 12-13 shockwaves to jump, the Hive Mind 14-16, the Leviathan 6-7, the Graft Sisters 9-11. After: 0 in all four, and 0 for every ordinary boss.
- Mother Mold: gone from her slam, her clap, the pulse every 4.2 s while she lies open, and the roar as she gets up. Hive Mind: gone from its tendrils, its crash and its pulse. Leviathan: gone from where it lands, the coil under the bell, and as it rises. Sisters: gone from the leap. `Fight.wave()` no longer exists; do not bring it back.
- The down phases must still have some danger (NOTES 327), so while one lies open (or the Leviathan is coiled) it throws a few balls up over you every 4 to 5 s, on red marks (`Fight.spit`, uses `m_rain`): 3 to 6 of them by act.
- Effects that looked like shockwaves: the ring under every heavy blow (`fx.quake(..., front=false)`), the ring of a screaming mouth (now spit and spore thrown out of the mouth, `Fight.bellow`), the ring round a broken floor (`crack`), the Leviathan's ring at every splash (about 60 a minute), the ring of every marked blast (`fx.explosion(..., front=false)` in `hazards.marker`, `m_rain`, gold sacs). The dust of a blow billows up in lumps instead of racing out in a circle.
- Ordinary bosses: `noWaves()` now takes the ring moves from every boss, not only those with a tier; the final boss's leap lost its two rings. Rock creatures' quakes and eruptions (NOTES 332) do not happen at all while a boss or Behemoth is up.
- Still jumped: the Mother's sweeping arm, the Hive's arms of light, the Leviathan's walls of water. Each is a main attack with its own yellow mark.

## 442. A mod or a keystone is on one gun at a time
- The user: "keystones and mods should only be able to be equipped to one gun at a time." This undoes the part of 265 that let one mod sit on every gun, and 260's "a keystone you own fits every gun". Copies do not count (208): a copy found again is still only a spare to recycle.
- meta.js: `offOthers(gun, id)` takes a mod or keystone off every other gun; `toggleMod`, `setKey` and `loadPreset` call it. `modHome(id, except)` and `keyHome(id, except)` name the gun it is on now. The Crystal Ring still lets a mod sit twice, on the same gun. Hybrids are not affected: they are bound to their gun.
- Old saves: `oneGunEach()` runs at the end of `load()`. A mod on several guns stays on the loadout guns first, in order, then on the gun with the most XP. If anything came off, a one-time note says so in the village.
- Loadout sets: loading one pulls its mods and keystones off whatever guns have them. A set saved before this with one mod on two guns gives it to the first.
- Mutation Bench: a jar whose mod is on another gun wears a small picture of that gun and sorts after the free ones; the sheet says "Now on Lawman" and the button "Move it here". The change in damage a second moved off the gun's name to the corner of its picture (it covered long names).
- Test `tests/mastery/onegun.py`: a save with the same mods and keystone on four guns, real clicks to move them, a set saved and loaded back, and a reload.

## 443. The third gun, a loadout from the bench, and a Buzzsaw that bounces off everything
- The user: "Gunslinger can have 3 weapons. I want the scrolling up and scrolling down to be the methods between swapping 1st and 2nd gun. What would be an intuitive way to equip the 3rd?" Clicking the wheel. It pinged; with a third gun carried it draws that instead, and G still pings (with two guns the click still pings). Turning the wheel by accident while pressing it is ignored for 0.18 s. Since 393 the third gun could not be reached at all.
- The guns you are not holding each show a small mouse on the HUD: arrow up (first), arrow down (second), red wheel (third). The loadout screen's slots say the same.
- "there isnt a way to equip a weapon to your loadout from the mod station": the loadout's slots now sit on the picked gun's picture at the Mutation Bench (`loRow`, mods_ui.js). Click a slot and the gun goes in it; a gun already in another slot changes places. A co-op guest who was ready is not ready any more after changing it, as on the loadout screen.
- "buzz saw should say after ever bounce, not wall bounce- and it should play like that": blades cut straight through creatures; only walls and floors were bounces. Now they carom off creatures too (`Projectiles.carom`): on to the nearest one not cut yet, else one it has, else back off the body. Every bounce of either kind adds 30% of the blade's own damage (it used to multiply). Creatures per blade 7 -> 4 to hold it in line: one target 1,151 -> about 1,120 a second, a pack 1,996 -> about 2,650, a line of them 3,513 -> about 2,900.
- Tests: `tests/mastery/gun3.py` (real mouse: click, up, down), `sawtrace.py`, `buzz.py`.

## 444. A crowd costs about a third of what it did
- The user: "im getting fps drops when a lot of enemies are on the screen. Is there a way we can reduce the lag?"
- Measured with 230 to 250 creatures on screen (`tests/perf444/`): the creatures were four fifths of everything drawn, up to 5 million triangles of 6.2, half of it their shadows.
- **Detail by rank, not by distance alone** (body3d.js). A creature has four meshes now (about 14,000, 3,700, 2,000 and 900 triangles; the last is new). The finest goes to the nearest 14, the next to the nearest 46, the next to 110, the coarsest to the rest (`NEAR_N`, `MID_N`, `LOW_N`; the distances ease so nothing pops). With few about, the distances are what they were. Fewer still at the lower quality notches.
- **Shadows** are cast by the coarsest mesh (`userData.shade`, shadow.js); they were cast by whatever mesh was on the screen.
- **Eyes**: 440 triangles each part, two parts, now 144; far off a single ember of 42.
- Same frozen crowd, before and after: 2.6 million triangles to 0.8 for the creatures. Packed at arm's length: about 5 to 1.6. The two pictures cannot be told apart.
- **The page's own work** per frame in a fight, about 36 ms to 28 on the test machine (a slow one): a shot tested every creature limb by limb, now a loose cylinder first (bosses excepted: some reach outside it); level, bare floor is known per walking cell (`bareAt`), and on it a creature is moved without the collision work (55 to 85% of steps); in a crowd over 120, those past 13 m move every other frame (past 30 m every third, past 45 m every fourth) and are slid along in between, and ordinary ones decide every other frame; only the used part of each list is sent to the card; 5,500 still pieces of scenery are no longer walked through at each drawing.
- Nothing about how many come, how fast they are or what they do was changed.
- Checks: nothing off the floor or newly inside walls on six levels, two levels played through by script, regression, every creature and boss still hit where it is drawn (`loose.py`).
- Not checked: the frame rate on a real graphics card.

## 445. Level 7: the old pike, in place of the sluices
- The user: "the sluice concept on level 7 is basically the same thing as the first map..." (shoot a thing standing about, and a crowd comes out of it). The sluices are gone.
- **The old pike** (rules_pike.js, tools/blender/beh_pike.py, public/beh_pike.json): one fish about 1,700 long swims round the players through grass and water alike, back and red fin out, in a strip of its own dark water. Three hits on the fin (or a blast) and it goes under, comes up where it was with its mouth open, looks at whoever shot it, and 1.2 seconds after the shot goes for them down a red lane, 370 wide, to 600 past them (2,700 at most, less where trees or walls stand). It takes every creature in the lane (an elite half its health, a boss a fiftieth), and hurts a player in it (1.8 mishaps, 33 at level 7) unless they are well off the ground. Then it is gone for 3 seconds (2.2 on Nightmare) and comes up again near someone.
- Goal: 30 fed to it (more with a party). Set piece: the bog throws them up out of four pools in a row and the pike leaps through them, about half of those in the air; the red disc is where it lands.
- What it eats is gone whole (`eats` on the rule, asked by `Enemy.kill`), on every machine.
- The creatures still come up out of the water. The rings over the pools and at each splash are gone: a pool of dark water wells up and bubbles instead. Half as much spray from the springs as before.
- Co-op: the host steers it and sends its place four times a second; the rush and the leap are played by the clock on both sides, each player hurt by their own machine. It goes for whoever fired. Checked with two pages: same lane, same place, the joiner's shot brings it to the joiner.
- Checked: a real gun on the fin at 1,100; standing still (hit), stepping aside (missed); the level played through twice by script; it swam into something 2 times in 338 looks; regression.
- Not checked: how it sounds, and whether 30 is the right number for a person.
- The same pattern (shoot a thing, a crowd comes) is still on 9 Ranger's Ridge (bells), Copperdeep Mine (gas) and The Old Hold (gates).

## 446. Chapters, and the first map of them: The King's Road
- The user (2026-12-23 18:06): the maps are the weak piece; remake them from scratch, each built around its own mechanic or theme, in chapters that lead to a Behemoth; bigger; the mechanic must not slow the fight; kill counts about the same; bosses that belong to their place; Behemoths really remodeled. The plan for all five chapters is in CHAPTERS.md.
- **Real ground** (terrain.js, class Terrain): a sheet of ground with height, one height to a place. `height(x, y)` is taken on a 100 grid; what is drawn, stood on and asked for (`game.zoneZ`, `game.terr`) are the same triangles. The colour is a picture of the whole place painted with a brush when it is first shown (class Paint: roads with ruts, setts, flags, fields, washes), about 13 MB, let go with the place; steep ground shows rock (render.js LX_PAINT). Steeper than 45 degrees is shut to the horde. Marks on the floor bend to the ground (fxmat.js TERR, beh.js). Grass is sown from the picture. Creatures on open ground just take its height (`bareAt`), so hills cost nothing.
- terrakit.js: things stood on such ground, cliffs, crags, water along a line. props_castle.js: Thistlekeep's pieces (hat-roofed towers, walls, arch, banners, pavilions, the great root, the ram, bridge, kings, the castle from afar).
- **Journey** (rules_journey.js): a level whose objective moves with the share of the horde that is down (`share`, `count`), never waiting on the player. `spawnBias` leans where they come from toward the way ahead; `endReady` holds back the last set piece until the place is right; `mark` puts a pointer on the screen; `reached` pays the bonus a goal used to. Marks past a shut gate are not used to spawn.
- **The King's Road** (ch1_road.js, rules_ch1.js KingsRoad) in place of Bramble Farm as level 1: a valley 18,000 long and up to 7,500 wide, from the muster through wheat, the King's Arch, orchards and a hamlet, over the Kingsbridge, up to the barbican, with the castle ahead the whole way and the land dying as you near it. The ram rolls with the kills, crushes what is in its way, and batters three walls of root; creatures come over each wall while it stands. The last wall is the closing set piece (34 s of flood, 17 s at the gate).
- Checked: bot run at 2.5 kills a second 113 s, 0 creatures under the ground of 4,282 looks, 7 standing still; two players: same ram, same walls, both paid; regression. 0.5 to 0.9 million triangles of scenery in view.
- The title screen's first scene moved to the orchard until the castle field is built.

## 447. The buttons over the wardrobe can be clicked again
"the 'random look' and 'start playing' button dont work". The bar they stand in lets clicks through (it lies over the gnome), and its children were given them back by `#locker .ph > *`; but the wooden buttons' own style starts with `all: unset`, which is the more particular rule and put the buttons back to inheriting "no clicks" from the bar. Every button in that bar was dead: Random look, Start playing, Show only mine. The rule that gives clicks back now names the buttons as particularly as the style does (gk.js).
- tests: `clickable.py` opens every menu and asks, for every button showing, whether the pointer over it lands on it. Before this it was only ever called by script, which is why it was missed. `mk.py` makes a new gnome with the real mouse: Play, Random look, Start playing.

## 448. Chapter 1, map 2: The Broken Gate, and the Gatekeeper
The second map of the Siege of Thistlekeep, in place of the Cider Orchard (dest_orchard.js retired; its postcard and the farm's removed).
- **The map** (ch1_gate.js, key `gate`, region 0): out of the barbican into the militia's camp; a churned field 5,500 long with two lines of trench, shell holes, wrecked siege towers and stakes, rising to the castle's own front, a wall 1,100 high from side to side with a moat under it; behind it the outer ward: painted ring, round houses, stables, forge, drill yard, kings, two great roots. 10,400 by 18,000.
- **What drives it** (rules_ch1.js `BrokenGate`): the share of the horde that is down fires the three trebuchets. 5%: a tower's hat comes off and lands in the field. 18%: the other's, which falls inside. 30%: the drawbridge drops. 42%: the doors go in and an 840 length of wall comes down in twelve lumps, two ways in at once. Between those every 4 to 5 s a stone falls on the thickest crowd ahead of you (330 across; it takes them down) or scars the wall. Creatures drop off the battlements into the field. Two mantlets with their crews roll up the way as you kill. Inside, the horde keeps coming from the far end; the last fifth is the inner gate being beaten on from behind. Horde the same as any level 2 (630).
- **The Gatekeeper** (`tools/blender/b_gatekeeper.py`, `bl_B_Gatekeeper.json`, 20.5k triangles near): armour filled with root, castle turrets for shoulders, a toadstool through its helm, the inner gate for a shield (Plate0..3) and its key for a club (part `Key`). It comes in through the inner gate, which it bursts.
- **bossact.js** (new): bosses of the chapters move by their own poses. `Actor` goes from key to key (trunk, head, what each hand holds, the whole body) and works the arms out from the hands (two-bone reach); body3d.js asks it for every part but the legs. `E.act = { n, t }` is the move; teammates get it (net.js r[12]) with the planks left. `OWN` has the moves: KeySmash (twice in the last act), KeySweep, GateRush (runs at you; miss or wall leaves it open), GateKnock (calls the guard), GateHeave (paving thrown; from the second act). `ownPick` chooses by range.
- **The gate as a shield** (`mech: 'gate'`): a shot that meets the planks goes into the gate (30% of its health), 8% through to it; a quarter gone and a plank flies off; a wall or a trebuchet stone costs it too; the last act throws the rest away. Head, legs, back and sides are hurt as usual. A teammate's shots into the planks are counted apart (`h.g`).
- Ground marks have a second look (`look` 1): a blow, stone and dust instead of fire. Projectile kind `Stone`.
- terrain.js `deck`: a drawbridge that is down is the ground there.
- dest.js `boss:` names the boss made for a place (levels.js foeBoss). Until their chapters are done: Old Oak Woods has Old Barkhide, Market Town the Lamplighter, the Old Hold the Great Rootworm. Thunderhead no longer turns up in the woods.
- The title: its first four scenes are fought on this field now, before the castle (title_battle.js `from`, `gy`: it can stand on hills).
- Checks: jrun.py gate (cleared, 0 under the ground of 9,146, 77 standing still, no rescues, 1.5 ms a frame of simulation), boss fought from entrance to death (every move seen, both changes, gate broken), coop_j.py 2 and coop_boss.py (same move, same planks, same place on both), regression 102 / 1 / clicked. Not checked: real frame rate, feel, sound.

## 449. Chapter 1, map 3: The Lower Wards
The third map of the Siege of Thistlekeep, in place of Millbrook (dest_mill.js retired).
- **The map** (ch1_wards.js, key `wards`): the castle's town climbing to the keep in three terraces, 240 to 1,350 high: the Market Ward (stalls, a brick quay), the Smiths' Ward (the forge on its cinder yard), the Chapel Ward (chapel on a green, graves, hedges, a fountain), each shut in by a wall with one gatehouse and a street cut up through the next terrace. 58 houses. Each ward has a raised yard with two ramps. 7,400 by 16,000. Low sun.
- **props_ward.js** (new): gnome town houses with the gable to the street (`townHouse(w, d, floors, seed, roof)`: stone floor, jettied timbered floors, shuttered windows with flower boxes, a sagging roof whose ridge curls over like a hat's tip), `windowLight` for a set of them, `bunting`, `mast`, `greatBanner`, `rootKnot`, `terraceWall`, `chapel`, `ballista`, `bigBolt`, `arrow`, `flowerPotFull`.
- **What drives it** (rules_ch1.js `LowerWards`): each ward's banner climbs its mast by the share of the horde that is down (0 to 30%, 63%, and the last). At the top the ward is taken: the knot of root at its foot dies, windows and lamps light (real light: world.lights), flags run out over the square, folk come to their doors, the next gate's grille goes up and what was behind it comes down the street. Help on the way: flower pots out of the windows over the thickest of them (every 4.2 s), two archers on each gate taken (6.5 s each), a ballista on the second (9 s). The last fifth: the last banner nearly up.
- Checks: jrun.py wards (cleared in 157 s at 3.5 kills a second, 0 under the ground of 10,018, 34 standing still, no rescues, 2 ms a frame of simulation), coop_j.py 3 (same banner on both), 0.4 to 1.0M triangles in view (the King's Road 0.6 to 1.6M), regression 102 / 1 / clicked. Not checked: real frame rate, feel, sound.

## 450. The first three maps after the first play: walking, floating, room, numbers, and the castle that would not come apart (2026-12-23)
From the user: the barn on map 1 floats ("make sure this does not happen anywhere in the future"), some parts too tight for co-op, too few enemies ("are the numbers the same?"), the ground makes you slide, and on map 2 what is hit off the castle does not come off it.
- **Sliding** (player.js): on the new ground the collision gives you a little upward speed whenever it is not dead flat or you cross a crease between two slopes, and that counted as in the air: no footing, a long coast. Now if you were standing and not going up, whatever rise there is came from the ground. Slopes up to 48 degrees are walked like flat ground, no drift standing still. `tests/ch1/slide.py`: of 160 places a map, mostly in the air while running 66 / 66 / 132 before, 7 / 2 / 4 after (those run off a ledge); drifting while standing 5 / 14 / 15 before, 0 / 0 / 2 (3 units) after.
- **Floating**: terrakit `S` settles every piece: `feetOf` finds the underside of its lowest part, squat things lean with the slope (up to 15 degrees), everything goes down until no part of its foot is in the air. Terrain has `pads`: level ground under buildings, running out softly. `K.face`: a length of cliff whose foot goes down to the lowest ground under it. ctower `deep`. **`tests/ch1/floats.py DIST KEYS` is a required step for every map from now on: it must print "in the air 0".** Before: 318 / 120 / 52 pieces; now 0 / 0 / 0.
- **Room**: `tests/ch1/plan.py` draws the walking grid by how far the nearest thing is. Map 1: fewer trees and rocks with at least 4 m clear between any two, orchard rows 6 m apart, camp moved to the edges, hamlet round an open green, bridge 9 m wide (was 6.6), dip before the bridge gone, barn turned to the road with both doors open and fought through. Map 3: gate streets 7.8 m (were 6), wider ramps, half the clutter. Ground less than 2.5 m from something: 60 / 42 / 54% before, 46 / 39 / 42% after (the rest is the edges); more than 4 m clear: 19 / 39 / 27% to 32 / 42 / 41%.
- **Numbers**: map 1 had the same 218 and the same most-at-once (16 to 29) as Bramble Farm, on a map 1.6 times as long, so they were spread out (tests/ch1/dens.py: 4 alive in the first 15 s). Journeys now have capK 1.18, fillK 1.5, crowdK 1.45 (how full it is kept whatever you kill), spawnD 1,750 (was 2,300); map 1 1.35 / 1.7 / 1.7 and a horde of 283. Alive in the first 30 s: 12 then 28; within 20 m 10 to 19 (was 2 to 4).
- **The castle**: ctower's hat '-' still built a red hat, so there was one under the hat that flies off. Gone. The front wall is now a body with a broken top (`wallBody`) and 21 lengths of top (`wallTop`); a stone takes one off, it falls in lumps into the moat, and one goes every 9.5 s or so; the scripted hits take lumps out of the length that falls later. Synced (shot cue carries which; extra carries what has gone for someone who joins late). Banners hang below the break.

## 451. More from the first play: crews on the ground, hats that crumble, no statues, the Buzzsaw, and a Gatekeeper who swings (2026-12-23)
- **Crews in the ground**: gnomes walking with the shields and the ram stood at the height of the thing. `Journey.afoot(H)` puts each on the ground under their own feet every frame; the trenches of map 2 no longer reach where the shields roll; a shield rides on the highest ground under it. `tests/ch1/feet.py DIST KEYS` runs a level from start to end and measures every gnome of the rule (before: up to 60 in; now 0; the 9s on map 1 are the camp's cheering hop). A required step for any map with gnomes in it.
- **Hats**: a tower's hat folds in and goes to pieces where it lands; loose shingles (`C.shingles`, no body) are all that is left. No wall or shut cells for it.
- **Nightmare statues put away** (`meta.js STATUES = false`), and with them the four challenges that need one. Set it true to bring all of it back.
- **Buzzsaw** (tests/dps2 `dense.py`, a tough crowd, against 12 other guns): 1.27 / 1.20 / 2.23 of the middle gun bare / mid / with Penetration, Bullet Bounce and Split Shot; now 1.04 / 1.09 / 1.48, one target 0.80 to 0.73. Every extra creature AND every extra bounce raised all later hits, so mods multiplied. +25% a bounce up to double (was +30% without end), Penetration counts half for a blade (it goes looking for its next creature; a bullet needs one in line), damage 125 (was 140).
- **The Gatekeeper's swings**: the key was posed in the trunk's own frame, so a blow with his back in it ended with the key pointing straight down through the floor, and the strike itself was two frames long. In `FREE` moves the key's place is given from the floor up (`M.kb`), arms solved to it; smash, sweep and heave are re-keyed with a place for every part of the arc, he steps into them (`stride`), and a ribbon follows the end of the key (`Trail`). Own bosses no longer run 1.35 faster when enraged (`rage`): the ground marks are timed by the clock and the swing landed before them.
- **Eight attacks, was five**: GateBash (shoved with the gate, close in; a smash often follows), KeyThrow (the key out along the floor and home), KeyTurn (the key turned in the floor, iron spikes under you three times: marker look 2, `ironUp`), KeySweep comes back the other way from his second phase, KeySmash follows you two and three times in the later ones. `ownPick`: never the same twice running, one of the last three seldom, `E.ownNext` for what follows what.

## 452. Chapter 1, the fourth map: the Keep (2026-12-23)
In place of the Crossroads Inn (dest_inn.js retired). `ch1_keep.js`, `props_keep.js`, `rules_ch1.js TheKeep`.
- Indoors: the Great Hall, the Grand Stair, the Long Gallery (library and armoury off it), the King's Stair, the round Throne Hall. A thing has its arm through the house, from under the throne to the front doors, and shut out the light: 132 jointed lengths of root (4 InstancedMesh) threaded on one line (`REACH`, 24,600 long, measured in three dimensions) with a hand on the end. The share of the horde that is down drives it back; at the end of each room it is torn out of the doorway, the roots across the way burst, and the room is lit: chandeliers, hearths, windows, and the air itself (`env.mood`, eased by the room you are in). The hand slaps the thick of the crowd every few seconds (a ring first; it hurts you too); five bulbs hang from it, shoot one and it bursts over whatever is under it.
- 849 in the horde, bot 146 to 190 s, floats 0, nobody under the ground, co-op in step. `air.own`: a place whose air is not laid over with its region's colour.
- To come: its boss, the Hollow King. The arm belongs to the chapter's Behemoth.

## 453. The Hollow King (2026-12-23)
The Keep's boss. `tools/blender/b_hollowking.py`, `boss_king.js` (poses and moves), `bosskit.js` (what the chapters' bosses share), `floorlooks.js` (thorns, chandeliers).
- **The model**: the old king's robes got up on a stalk of root with nobody in them. Velvet and ermine, open down the front on a cage of root ribs and a lit heart, a root beard in two tails with gold rings, a gnome's nose, two lights in the dark under a royal hat, a crown that comes off, a thistle for a sceptre. No legs: he hangs over the floor on what trails out of the hem. 26.7k triangles near, 6.8k far.
- **How he moves**: `bossact.js` is now told what each boss is by one table (`SPEC`): poses, stance, arm lengths, which poses place the weapon from the floor up, which swings leave a trail, and his own channels (`cr` the crown, `ht` the heart, `rt[2]` how high he hangs). What has been spun goes on from where it is when the next move starts (the Gatekeeper's key used to unwind six turns in a sixth of a second after a throw).
- **Eight moves**: KingSwing (across and back), KingWhirl (three turns, coming after you), KingStrike (sceptre down, rows of thorns out from it, five rows from the second phase, again and again in the later ones), KingGlide (level as a lance straight through you, two to four times; miss with all of them and he is open), KingCrown (thrown out along the floor and home round one side; bareheaded while it is gone), KingCall (three knocks, guards), and from the second phase KingLights (fans of light from the heart, each between the last) and KingDrop (chandeliers off the roof).
- **What hurts him** (`hollowHit`): the heart 1.6, robes 0.65, the head as usual; everything counts in full while his crown is off or he is winded.
- **Marks have looks**: `hazards.marker(..., look)` 3 thorns, 4 a chandelier. Everyone draws them from the mark, so a teammate sees the same.
- Never under the ground: on ground with height a creature found 70 under it is put back on it (one in several thousand checks on the Keep's stair).

## 454. Four levels were missing from the live game (put back)
- Found while numbering the chapters: Lantern Lake, The Brewery, The Old Hold and The Weeping Garden were not in `DEST_DEFS`. The edit that took Millbrook out for the Lower Wards (commit 0bae3d8, 20:20) took the four entries after it as well. From then until this fix the live game had 20 levels instead of 24, and every number after 7 meant another place. Saves were not changed by it: the number of levels cleared is kept as it was.
- Put back as they were, from the commit before. The old order and numbers are the same as before 20:20.
- `tests/ch1/lv.py DIST [keys|all]` prints the table of levels and enters the ones asked for. To be run before every ship from now on: it must list every place (24 here, 25 with the Keepbreaker).

## 455. The Keepbreaker: the end of Chapter 1; five chapters of five levels
- The user (2026-12-23 18:06): chapters that lead to a Behemoth; the Behemoths really remodelled, from scratch. This is the first of them, and a new one: what had its arm through the Keep. Level 5, The King's Court.
- **The body** (`tools/blender/beh_keep.py` -> `public/beh_keep.json`, 38,888 triangles, 15 bones): a giant of twisted root. **What it wears** (`src/props_giant.js`): the castle's gatehouse for a head (portcullis teeth, the drawbridge on its chains for a jaw, windows for eyes), a tower with its hat on its back, lengths of wall on its shoulders, turrets round its forearms, foundations round its shins, dressed stones on its knuckles, the king's banner for an apron.
- **The court** (`src/ch1_court.js`): the top of the rock at first light, a round court with the king's thistle laid in the middle, the ring wall half down, the wreck of the keep across the north, two trebuchets with their crews on bastions, the town's roofs down the hill. Before the fight the giant is only a keep behind a wall, eyes shut. Then it opens them and walks through the wall.
- **The fight** (`src/keepbreaker.js`): it walks the court and you fight round its feet; legs and arms are placed by two-bone IK, feet are planted and do not slide. Gold sacs at both wrists and both knees. A fist, a foot, a step or a charge into the wall makes the sac there swell. Both knees gone: it falls on its hands, the crews fire, a storey comes off the tower and the heart in it is open for 12 s. It gets up; the wrists grow back at once, the knees 7 s later. At a third of its life it tears the rest of the tower off its back and uses it as a club, and the heart stays bare. Moves: walk, fist (two in a row from act 2), stomp, arm sweep, charge, thrown court, bite (it lunges), falling stone, club, whirl (round on one foot), tear.
- Moves are played 14% slower in the first act and 7% slower in the second (`Fight` moves have a speed `v` now; marks on the floor keep in step).
- Ammo boxes on both sides of the court as well as by the gate (`spots.ammoMore`).
- With the test bot and a new player's guns: 238 to 312 s to clear, against about 415 s for the Mother Mold that used to be the first; it is knocked down every 25 to 60 s.
- **Order of the levels**: 25 now. `BEH_AFTER = [4, 8, 12, 16, 19]`: Sisters end the Wildwood (10), Hive Mind the Works (15), Leviathan Under the Hill (20), Mother Mold the Rot (24), then the Last Stand (25). Saves are renumbered on load: checked from 14 old positions, nobody loses a place. Bosses are named by the place now (`BOSS_EVERY` is gone).
- The chapters have their names in the portal, on the map and at the start of a level. The map on the table is new: a row to a chapter, with the ram, the gate, the town, the keep and the giant modelled on it. Five pools of legendary guns instead of four.
- Fixed on the way: a creature killed before it was first drawn had no place (NaN), which could stop the game when a Behemoth died in co-op (`puppet.js`).
- Tests: `tests/ch1/kbm.py` + `kb_f*.py` (films), `beh_bot.py KEY SECS` (a bot plays any Behemoth: time, moves, what hit, feet sliding), `coop_keep.py 5 215` (both machines compared: phases and moves the same every time), `save.py` (old saves into the new order), `menu.py` (menu stills), `lv.py`.

## 456. Chapter 2 begins: the Sleeping Wood (level 6), in place of Old Oak Woods
What took the castle came out of the Wildwood, so Chapter 2 goes in after it. The first of its maps, from scratch (`ch2_wood.js`, `rules_ch2.js`, `props_wild.js`, `oldone.js`, `shafts.js`, `limbs.js`, `tools/blender/old_one.py`):
- **The place.** An old sunken lane under trees as wide as a house, late on a green and gold afternoon: the rangers' camp at the eaves with Thistlekeep on its rock behind you; bluebells; a dell of roofed stumps; a gorge with a stream in it; a ring of standing stones; the Moot, three mossy steps round a pool. Beyond it the way goes down to where the wood stands in water (the next level).
- **The Old Ones.** Three trees that walk, 34 metres tall, each with a face under its boughs and a hut in them with somebody in it who waves. They were asleep when the briar came and it has them pegged down like Gulliver. The share of the horde that is down snaps the briars one by one (12, 12, 10), and what gets up changes the map: the **oak** is lying right across the lane (its sleeping face looks at you from the moment you arrive); it gets up, walks along with you putting its feet on the crowd, steps down into the gorge, picks the fallen bridge up off the bottom and stands there holding it while everybody crosses. The **birch**, pegged upright in the ring, takes hold of the briar gate and tears it in two. The **willow** gets up at the end and opens its curtain on the way out.
- One boned skin does for all three (`beh_old.json`, 19k triangles; the birch and the willow are recoloured as it loads); crown, eyes, lids, brows and hut are props. `OldOne` lies, sits, gets up through sitting, a crouch with its hands on the ground and a stretch, walks with planted feet, stomps, holds what it is given (`hold[i]`, world places). Far off they are drawn every second or third frame.
- `toonMaterial({ leaf, own })`: leaves patterned in the crown's own frame, so they go with a tree that walks. `propkit.blob` takes `leaf: true` (gold crowns were plain smooth lumps: only green ones were known for leaves). `terrain.road` takes `ruts: false` (a footpath).
- Ground closed by a rule with `block()` is opened again when the level ends (it could have stayed shut the second time round).
- `descent.js`: a level may say where its second ammo box goes (`ammo2`); this one also has two on the way.
- No boss on this one: bosses are on the 2nd and 4th maps of a chapter. Old Oak Woods, its cracked oaks and its earthquake are retired (`/home/claude/retired/`: dest_oakwoods.js, rules_quake.js).
- Checks: jrun.py wood (cleared in 229 s at 3.5 kills a second, 0 under the ground of about 30,000, the only ones standing still are spitters shooting, no rescues, 3 ms a frame of simulation), floats 0 in the air, slide 1 of 60 places drifts a little (a bank), room to move: 38% of the ground you can reach within 2.5 m of something, 46% over 4 m (the gate 37 and 42), coop_j.py 6 to the end (same briars, same places, same oak within a stride on both), the level entered twice starts the same, about 4.6M triangles in 26 draws' worth of passes against the King's Road's 3.7M (it was 7.6M before the trees on the banks and the plants were made lighter). Not checked: real frame rate, sound.

## 457 (2026-12-24) Chapter 2, level 7: Drowned Reedwick, and Grandfather Toad
In place of Bogwater Fen (key `fen`, retired: `dest_fen.js`, `rules_pike.js`, `fen.webp` in /home/claude/retired). Key `reed`.
- **The map** (`ch2_reed.js`, shapes `props_reed.js`): a landing, a causeway through a drowned wood, a gate of pike jaws, a fishing village on three streets (houses in shells, under upturned boats, on legs), the pool, the dam. Dusk to night as the horde goes down (`LATE`, `lateK`), and a great moon over the dam (`G.moon`, env.js `uMoon`: a rule sets direction and strength; put it back to w 0 on leaving).
- **The rule** (`rules_reed.js`, class Reed): the water level is the share of the horde that is down (`LV`); it hangs before .3, .6 and .8 and then a root of the dam gives and it goes with a rush that sweeps whoever stands in it. Cells deeper than WADE (88) are shut and open as it falls. The horde comes up out of the shallows (`spawnAt`, `hop`). Lilies, boats and floats ride on it and settle (`beds`).
- **Water** (`flood.js`, render.js `flood`): one sheet that reads the ground's depth from a float texture: shore foam, depth colour, ripples (`ripple(x,z,r,life)`), sky in it. `g.waterY` makes `zoneZ` the top of the water; `groundZ` is the ground itself; `G.wade(x,z)` keeps you at chest height in the deep.
- **The pike** is its own file (`pike.js`): swims, shows its fin, is shot and charges; `beach()` = up on the land, a snap, and back.
- **Grandfather Toad** (`boss_toad.js`; replaces the old tide boss of that name in content.json, art `OldToad`, `own`, mech `toad`). From scratch, and the first boss with ONE BONED SKIN: `tools/blender/beh_toad.py` (rig.py, in centimetres, exported in tenths: `u` in the json) -> `public/beh_toad.json`, and by `M.proxies()` the same skin cut up by bone into plain pieces only for hitting (`B_OldToad`, `proxy: 1`, never drawn once the skin is on). `Toad` works out all 17 bones from a pose (channels at the top of the file; hands and feet are placed from the ground up and stay planted), draws skin, eyes, lids, hat and tongue (`wear`), and is used by the creature (bossact.js `SPEC.make`) and by the level itself (on the dam, and at his end). body3d.js `SKINS` hides and drops skins not drawn. Next bosses can use the same way.
  - Moves: tongue (line; pulls whoever it gets, each machine sees to its own player; then a flop), leap 1/2/3 times, flop, three croaks that call leapers (8.5% of his health while it lasts and he chokes), toadstools off his back, kick behind, belly slide (over deep water he sinks and the pike comes for him), eats up to six of the horde and spits. Throat 1.65 when swollen, back 0.65.
  - He sits on the dam from the start and croaks; comes down when the horde is done (`bossIn`, act `enter`). Dead: the pike takes him by the leg into the deep, his hat floats up, the dam's middle goes (`fetch`, `endTick`, `burstDam`; `rule.dieT` = how long before the level counts as cleared).
- **Found on the way:** the old levels' ground slabs ran 12,000 past their edges and lay as an unseen floor at 0 under the level next door (Reedwick's pool is lower than that). What can be stood on now stops 900 past a level's edge (`world.within`, `world.edge`, set in buildDest). Check: `slab.py`. Floating things: a bed's "down" mark is kept per bed (two beds shared their places, and the second never came down).
- Checks: floats 0; slide 1 of 60 drifts a little; plan with the water down 52% of the ground over 4 m from anything; jrun: horde down in 300 s at 3.5 kills/s, 0 under the ground, 0 rescues, 2.8 ms; 1.8-3.8M triangles; co-op to the end on two machines; entered twice the same grid.


**458. Chapter 2, level 8: Highbough, the rangers' village in the treetops (2026-12-24)** (replaces the Mirror Lake; `ch2_bough.js`, `props_bough.js`, `rules_bough.js`, `decks.js`, `owl.js`; old files in /home/claude/retired)
- **Story**: night, high in the Wildwood, on the way to the great oak where the Sisters are. The Blight is eating through the ropes the village hangs on.
- **How it plays**: a hill, then four big decks hung from trunks, then the ledge at the oak's door. As the horde goes down (OPEN 0.12/0.32/0.52/0.7) rangers let the next bridge down (two painted owl eyes on its underside) and shoot lines across: jump to the bar to ride one. Soon after (GO 0.19/0.39/0.59/0.79) the deck behind goes, a rope at a time: 13 s at most, 4.5 s when nobody is on it. It falls with its houses, lamps, crates and every creature still on it (they count as killed). Owls carry the rangers off, and fetch anyone who falls (20% of health, never under 12% left). The horde leaps up over the rails. The fourth deck tears half the roots off the oak's door; last stand on the ledge; when nobody is left the door stands open, amber light inside (= the way into level 9).
- **decks.js**: `Slab` = an upright convex prism with a top that can lean; the physics (`phys.slabs`), the ground (`Terrain.H`) and the walking grid (`Decks.grid`, `turn`) all know them. `T.decks`, `T.land` = where there is ground at all. `Decks.lay/mark` keep ground marks on the boards. Reuse for any raised or falling floor.
- Hooks for a level that moves the player: `G.carry` (in the place of his own step), `G.fence` (after it: the rail), `G.letGo` (on jump). `rule.bars(def)` keeps kinds of creature out (no Burrowers here), `rule.born(E)`, `rule.spawnAt(fly)`. `E.dropAt` = where a dead creature's drops go.
- **owl.js**: all owls drawn a part at a time, instanced. `merge()`/`Batch` in rules_bough.js: many shapes in one mesh with far versions; ropes and sacs instanced.
- `G.mist.value` (top, depth, distance, strength): mist by depth below a height, in the toon shader.
- **Live bug fixed**: the second ammunition crate of The Sleeping Wood, Drowned Reedwick and the King's Court stood ~20,000 units outside the level since those shipped (`ammo2`, `ammoMore` were not moved into world coordinates). Check: `am.py`.
- A creature on the rim behind a rail or a post for more than 1.2 s hops in (`hop`). Lamp posts on the rim are not solid.
- Checks: floats 0; feet 0 off; no floor of another level; slide fine on every deck; plan 27% of the boards under 1.5 m from something, 37% over 4 m; jrun: horde down in 276 s at 3.5 kills/s, nobody stuck, 0 rescues, 2.4 ms; 2.0-4.0M triangles and 560-1500 calls per two frames (the Wood: 2.7-4.9M, 915-1850); co-op to the end on two machines; entered twice the same grid.

## 459 (2026-12-24) Chapter 2, level 9: The Humming Oak, and the Grafted Stag
Replaces Ranger's Ridge (key `oak`, `ch2_oak.js`, `props_oak.js`, `rules_oak.js` class Hum, `bees.js`, `boss_stag.js`; retired: `dest_ridge.js`, `dest_props_ridge.js`, `rules_wild.js`, `ridge.webp`)
- **Story**: through the door on Highbough's ledge, inside the hollow oak. The bee-keepers' town goes up the inside of the trunk. The Sisters took the old stag of the wood, grafted themselves into him (Bloom his right side, Wither his left), and his antlers have grown up through the tree and hold the four great hives.
- **The place** (`props_oak.js`): the hollow is 5400 across its radius; a way 2700 broad climbs once round the inside of the wall in five floors (STEPS), and in the middle is the hall where he stands. `s` = degrees round from the south door by the east (Bloom's side, +x); `at(r, s, z)`. `T.land` = where there is ground. What hangs on the wall finds its own room (`nail`), so nothing overlaps. Jars hang from lines strung from wall to wall (`strung`).
- **How it plays**: as the horde goes down (OPEN 0.14/0.34/0.55/0.76) the graft on the next hive opens (a flower or a bone hand). Shoot it out and that antler breaks, falls down the hollow and crushes what is under it; the hive's bees come out and fight beside every player to the end of the level; honey runs down and makes pools that slow creatures; the keepers come out of their houses; the briars across the way draw back. Left alone, the bees get through by themselves after 14 s. A toadstool at the foot of the wall throws you back up to the floor you were on. After the fourth the last of the horde comes down to the middle in a storm of bees.
- **The Grafted Stag** (built from scratch, `tools/blender/beh_stag.py`; `HART=1` makes the healed stag; 24k and 12k triangles): tears his antlers and his feet loose. Charge, sweep, stomp, kick, bound, petals, tines. Honey holds him, and so does a wall he runs into: he is stuck and open to be hurt. After each change of phase he roots himself to the floor and two knots feed him until they are shot. The rib side takes half as much again, the moss side three quarters. At the end the bees cover him, only the stag is left, he bows and gallops up the moonlight and out at the top (to level 10).
- **bees.js**: every hive cut loose gives 6 bees to each player and 13 at its door; two draw calls for all. A sting takes 15% of an ordinary creature, 5% of an elite, 0.022% of a boss, and does not make a boss flash white.
- Sounds of its own (`tools/sfx/sounds_d.py`, run alone; it only adds to `audio_trim.js`): S_AmbHive (the hum), S_BeesOut, S_StagRoar, S_StagCall. `voiceOf(E)` in audio.js: a boss with a voice of its own.
- `T.airy = true`: airborne creatures are left alone by the crowd and by `unstick`. `ownTouch`: how near one of the new bosses has to be to hurt by touch. `tube(..., { rib })` in propkit: a radius that changes round the section.
- **A trap**: a rule's method called `fell` (or `died`, `took`, `hurt`, `born`, `phase`...) is called by the game for every creature. The stag's end was called `fell` and ran at the first kill; it is `stagFell` now.
- Checks: floats 0 of 444; feet 210 looked at, 0 off; no floor of another level (1369); slide 1 of 600; plan with the way open 18% under 1.5 m, 59% over 4 m; jrun with a bot that cuts the grafts: grafts at 52/121/198/273 s, 3.7 ms, nobody under the ground; 1.2-2.4M triangles, 850-1680 calls per two frames; co-op to the end on two machines, his end seen on both.

## 460 (2026-12-24) The Hollow King: no more charges
- User: the move where he charged forward a few times and got winded was cheesy and easy to dodge; the text on his robe should just say "Armored".
- `KingGlide` is gone. `KingFall`: he lets the robes drop in a heap, the crown after them; the heap goes over the floor after you (it steers), and he is up out of it under your feet, sceptre first (0.44 s to get clear), and straight into a cut across where you have gone. From the second phase thorns come up round him in six rows; in the last phase he does it twice running. No "winded" any more.
- Robes: 'ARMORED', and they let through 0.72 of a hit (it was 0.65: he is no longer open after his charges).

## 461 (2026-12-24) No boss is left off balance; the Keepbreaker is fought like any other boss
- User: "the gate king also charges forward and gets off balance. remove that and dont make that a mechanic for any boss"; "for the gatekeeper i dont want his fight to have weakpoints where you shoot them and there's a dps phase. we can just have the inside of his mouth be a weakpoint and fight him like normal"; after he falls dust keeps pluming out of him; it is easy to walk inside him and see through him.
- **Rule for every boss from now on**: no charge that ends winded, stunned or off balance; no "shoot the weak points, then a damage phase". A weak place only takes more damage.
- **The Gatekeeper**: `GateRush` is gone. `GateVault`: he plants the key, goes up over it and comes down on you with the gate under his feet like a board, and swings straight out of it. In the last phase the key's turn leads into it.
- Charges of the generic bosses go straight into a sweep; the stag's go into a sweep, a kick or a stomp and honey and walls no longer hold him; the toad comes out of his slide with a leap. Choking his croak or cutting the stag's knots stops the move and nothing more.
- **The Keepbreaker** (`keepbreaker.js`): sacs, falling, the open phase, its clock and the heart in the tower are gone. All of it can be hurt all the time (`HIDE` 0.9); its mouth hangs open most of the time, and the inside of it counts as a head and lets 1.15 through (`MOUTH`, `E.weakK`; `maw_` finds a shot that goes through the arch and over the drawbridge). `headAt`: with `weakK` only what the fight's own shape calls Head is one.
  - New move `m_spew`: hot coals out of its mouth, swept across the court. A jump clears them.
  - Fists and feet stay down 0.75 to 0.95 s (it was 1.9 to 2.3). The crews on the walls take a storey off the tower at 83% and 50% of its health (`told('crew')`). At a third it pulls off the rest and uses it, as before.
  - With the test bot and a new player's guns: 314 s with six shots in ten at the mouth, 1114 damage taken (the old fight: 397 s, 1547).
- **Solid**: `Fight.shove(dt, L, B)` in beh.js moves this machine's player out of limbs (capsules) and blocks. Walking into it on purpose all through a fight, something of it came nearer than the near plane's corner in 1.7% of frames (it was 8% with the first sizes, and you could stand inside it before).
- The dust at its end stops when it has gone under.

## 462 (2026-12-24) Highbough with room to run; the levels last again
- User: "each section is quite small and doesnt allow for much room to kite enemies. I also think the levels are quite a bit shorter than previously"; "the biggest example ... is Highbough. Each platform is very small and theres nowhere to run when you get overwhelmed making the map extremely difficult".
- **Highbough** (`ch2_bough.js`): the decks were 35 by 25 metres and are 64 by 47; the hill and the ledge before the oak have grown with them, and the bridges are half as wide again. `X()` and `Y()` turn a place of the first drawing into where it is now (nothing within five metres of a rim has moved from it; the middle has been let out). `IN`: what stands out in the middle to go round, ten metres and more apart. `deckPaint`: an acorn, a lantern, an owl and two arrows painted on the boards. Strings of lamps choose their own posts, clear of every roof. A deck that is going gives 16 s (it was 13).
  - The test player was all but dead 24 times on the old one and 9 on this.
- **The world** (`dest.js`): maps are no longer in squares of 20,000; every row is as deep as its deepest map and every column as wide as its widest (`COLX`, `ROWY`, `APART`).
- **Length**: with the same bot the old third level took 7:30 and the new one 4:52. For somebody who puts down whatever comes near at once (`strong.py`) the horde of the new maps was done in 51 to 94 s against 107 to 226 s on the old ones: they were let out up to twice as fast. Now: a quarter more of them (`horde: 1.25` in dest.js, `descent.hk`), let out at the old pace, and each worth a quarter less (gun credit, loot, money), so a level pays the same. Journey: capK 1.15, fillK 0.9, crowdK 1.12, spawnD 2200.
- **Falling out of a level** put you in the town's square, twenty thousand paces off, and the rest of the horde then had nowhere to come up (the level could not end). You are put back on the last open ground you stood on (`Player.safeAt`).
- Tests: `tests/time_levels.py DIST levels` (a bot plays them), `tests/strong_levels.py`.

## 463. Nothing comes through your eyes any more: walls, houses, trees, creatures
"Environments and buildings are also easy to clip into." A map's things are solid by plain boxes and posts, and what is drawn is often wider. `clip.py` walks a player into everything on a map from every side and counts how often something drawn is nearer to the eye than the near plane's corner.
- **`src/guard.js`** (new). Your head, a ball as big as the near plane needs, is kept off the very triangles that are drawn: every sculpted piece of the level (one search tree to a shape, made when first wanted), what a level's rule puts there and moves, and Highbough's deck houses one by one (`guard.add`). What stands singly and is round (trunks, columns, towers, rocks: `ROUND`) counts by its outline from above, so nobody catches in the folds of the bark. Plants, cloth and ropes let you through (`SOFT`). Under something low the eye stoops. What a thing takes of your step is given back along its side, so you go round it as fast as you were going.
- **Counted** (places where something was in your eyes, before / now): King's Road 508 / 42, Gate 367 / 39, Wards 972 / 51, Keep 467 / 22, Sleeping Wood 3567 / 323, Reedwick 961 / 62, Highbough 1554 / 216, Humming Oak 739 / 120, court 20 / 13, market 47 / 6, mine 549 / 95. What is left is mostly a hand's breadth at a corner. `reach.py`: no way through is shut on any of the 25.
- **Creatures** (`guard.bodies`): each keeps the room its own head, body and arms need from your eyes (`E.faceR`, held to by `separatePairs`; it is the creature that makes the room), and a boss moves you instead. Share of the time with something of them in the lens while running into them: Puffball 92 to 8 %, Rotcap 62 to 19, Gatekeeper 80 to 14, Hollow King 48 to 3. So they no longer have to thin out within a metre of you: they stay solid down to a hand's breadth (body3d.js, blight.js).
- A crowd pushed you without asking what was behind you, and could push you out through a hedge: every push is a move along the ground now, and anyone who gets past the edge of a level is put back on the last ground they stood on.
- **Trees** in the Sleeping Wood, Reedwick and on Highbough's hill are solid out to their roots, and so are the ones up the banks, which were not solid at all (`round(..., { foot })`: keeps feet off, lets shots by).
- `hitPose` finds its bounds from each part's box: a third of the time it took.
- Tests: `clip.py`, `reach.py`, `snag.py` (how much walking floor lies inside what is drawn), `enclip.py` (creatures and bosses), `ab.py` (the same first stretch of a level played by the bot, to compare builds).

## 464. The Sleeping Wood: three times the room, and the oak sees to the bridge himself
"The sleeping wood is a solid level, but lets make the oak walk over and make the bridge himself- remove the requirement to follow him to do it. The beginning of that level could be a bit larger though- its very small"
- **The oak.** Once his briars have gone he gets up, walks to the gorge, puts a foot down on whoever stands thickest on the way (three times at most), climbs down and lifts the bridge, about half a minute in all, wherever the players are and whatever the count is. It had waited for the horde's share and stood about in between. The panel says what he is doing and how far he is with it (`bridgeK`); no marker sends anybody to him. `CUT` 0.26, 0.31, 0.67.
- **Room** (`ch2_wood.js`, all of it laid out again). The first part was a lane with some 14 by 30 metres clear under the oak's back: 1191 squares of open floor, now 3203. Every part (the glade of bluebells, the dell, the ring of stones, the Moot) is some seventy metres across, was forty, with great trees, hollow logs and stump houses out in the middle ten metres and more apart. The bridge is 12 m wide (was 8). hx 4900, hy 11900.
- Ferns and bluebells are head high only at the edges; out in the open you see over them.
- After the gate, with most of them down, the panel says to go through it.
- Checked: floats 0 of 1116; reach: nothing shut; 1.5 to 3.3M triangles, 240 to 1080 calls; two machines to the end; the bot clears it in 577 s (605 before).
- The bot (tests/bot) now goes where the marker on the screen says between fights (`B.follow`; `__noFollow` turns it off).

## 465. The Keep: every hall let out, and the bulbs on the arm burst again
- **Room** (`ch1_keep.js`). The halls are a third wider and longer: the Great Hall 60 by 54 m (was 44 by 48), the Grand Stair 64 by 52 (48 by 33, with a landing one can fight on), the Long Gallery 42 by 42 (30 by 30) with the library and the armoury 23 by 37, the Throne Hall 56 m across (43). Everything is still given as it was first drawn and goes through `X(x, y)`, `Y(y)`: walls and flights keep their measure, the floors between are let out. Tables stand against the walls, four suits of armour on plinths in the gallery to go round. hx 4950, hy 11500.
- The throne stands on proper round steps (`daisSteps`); it had been a soft mound with the carpet bent over it.
- **A bug, live since NOTES 451**: `this.took` (which rooms are ours) hid the rule's own `took()` (a thing to shoot has been hit), so every shot at a glowing bulb threw, and nothing came of it. The same trap in the Humming Oak (`this.fall`). `tests/names.py` lists every field that hides a method of its class; what it still names is meant.
- Checked: floats 0 of 400 (the test now measures what lies on its side by its lowest point), reach nothing shut, clip 52 of 68,992, the steady run with nobody stuck, three bulbs shot and burst, the bot 661 s (576).

## 466. The Lower Wards let out; the Humming Oak's pads throw you over the rim; "Safe for 1"
- **The Lower Wards** (`ch1_wards.js`): each ward is some eighty metres across (was sixty) and half as long again between its walls; the first has 3849 squares of open floor (was 2210). As with the Keep everything is given as it was drawn and goes through `X(x, y)`, `Y(y)`, with nothing near the walls moved from them. Rows of houses are longer. Out in the squares, to go round: stalls back to back with crates, smiths' stacks of wood about a chimney, kings in stone with tubs of flowers, bushes in stone beds (`kerbBed`; they were plain green boxes). hx 4600, hy 9900. Floats 0 of 489, reach nothing shut, clip 96 of 67,634, the steady run with nobody stuck, two machines.
- **The pads in the Humming Oak** ("glitch you through the map on your way up"): the way of the throw was a straight line with a hump on it from under the hive to the way above, and that led through the ledge for a quarter to three fifths of the flight. And `this.w(...at(r, s), 92)` had dropped the 92 (at() gives three numbers), so you were set down with your middle at the floor. Now: up first on the inner side of the rim, over it once you are above it (`arc`), and down onto your feet. All four pads flown: nothing touched.
- **"Safe for 1"** stood on the screen all the time: the timer of NOTES 462's last open ground was called `safeT`, which is what the HUD counts the seconds after a revive by. It is `groundT` now.

## 467. Signs in place of words over a fight (2026-12-24)
The user: "Also theres unwanted text that pops up like "his heart" when shooting weakspots. I dont like using text for stuff like this. Using crit sounds or a symbol is much cleaner."
- `src/symbols.js` (new): twelve small signs (crit, shield, block, star, bolt, heart, flame, ammo, skull, stun, snow, link) and `symOf(word)`: every word that used to pop up over a fight has become a sign, a line under the boss's bar (only the few that tell you what to do: SHOOT THE KNOTS, GET TO THE LIGHT ...), or nothing at all. A word that is not in the table is NOT put up. `tests/words.mjs` lists words handed to `say()`/`hud.floater()` that the table does not know: run it after adding any.
- What a hit found is now on its own number: `E.hitMark` ('crit' | 'shield'), set by the boss's own hit code (King's heart, Toad's swollen throat, Stag's grey side, the Keepbreaker's open mouth; robes, hide, moss, plates), read once in `player.dealDamage`: a weak place gets an orange number with the crit sign and the crit sound, armour a grey number with a small shield and a dull tick. On a guest's screen `bossx.markX` works the mark out there (the host still decides the damage).
- "Armored" on the King's robe (asked for on the 24th in the morning) is the small shield too.
- Nothing can touch you for a moment (revived, at a chest): a small shield with a ring running down over the heart of the health bar, instead of "Safe for 3".
Checked: every boss's places front, back and sides, host and guest; the King shot with a real gun; the Keepbreaker's mouth (crit) and hide.

## 468. What a boss is hit on, and three slips (2026-12-24)
- **The King's heart could never be hit with a gun.** A boss was tested with every box of his body widened by the shot's own width, and the ribs' boxes stood before the heart from every side. `Body3D.rayBoss`: what the shot is drawn to touch comes first, the wide test only if it touches nothing; and the weak part (Heart, Throat) is hit from a little beside it and between the ribs, but only from before him. 186 of 205 aimed shots find it now (0 before), none through his back.
- Shooting a boss fast made a green cloud with the boss behind it: a boss's sap is no bigger than anyone's now, armour throws sparks instead, a weak place a few gold ones.
- **Wall running did not get its breath back** since entry 466: the new timer for the last safe ground was called `groundT`, and there was one already (how long you have stood, which refills it). And so the last safe ground was never noted either. It is `gridT` now. (Grep a name before giving it to a field of Player.)
- Nobody can stand for good where the horde cannot get to him (the far bank of Reedwick's lake): after four seconds more than seven metres from any ground it can walk, you are put back where you last stood on it. The level used to stop for want of a place to let them in.

## 469. The steps of the way, a power for every ring, and a title on its own (2026-12-24)
(In the code the steps are marked NOTES 468.)
The user: "i noticed objectives sometimes use terms like "cut the ties" or "shoot at whats on the hive" but progressing that part isnt actually whats listed- it progresses from kills. ... maybe gate it off with kills then have them shoot at that spot so the action is still the forefront."
- **Every one of the eight new levels is told in the same steps**, and the panel names only what moves it on (`rules_journey.js`): *Clear the horde, 42 left* -> *Shoot the glowing knot on the castle gate, 63%* -> *Go up to the Smiths' Ward* (with a mark). The number is settled when the step begins and only goes down. Nothing opens by itself any more (the hives' grafts used to come loose after 14 s on their own, the banners and the bridges by the count alone: that is what he saw).
- **The knot** (`knots.js`): one thing on every map, so that it is known at a glance: a spiny bud of the Blight, shut and dark with a seam of light while the horde stands, opened out with its amber heart beating when it may be shot. `this.bud({ at, p, n, s, where, then, ready, done, last, when, stand, run })` in a rule's build(). On the King's Road over the wall to the side of the ram and over the outer gate's arch; on the castle gate (you can walk out on the drawbridge now, once it is down); at the foot of each banner; in the keep's doorways and before the throne; by each of the three trees; at Reedwick's water's edge, on a root that runs off to the dam; on each bridge's landing in Highbough and on the oak's door. The hives keep their grafts.
- Nine ordinary creatures' health, half as much again for every teammate. `T.st` 2 shut, 0 open, 1 gone: it rides in the rule's state, so anyone late sees it. The guests are told how many are left (`state()[6]`).
- **Only the horde counts** (`game.hordeK`): in a sector where creatures split, the pieces counted as kills too, and those levels ran at double speed.
- What belongs to the next step waits for it (`outMax`): no more than the step asks for are let out, and a few more to have about you while you shoot; and while you are still on your way to the next place (`afar`) only a few come.
- The set piece at the end has no clock: its horde is added when it begins, and it ends with the last knot or the last of them.
- The mark on the screen (`goalMark`): a badge over the thing, with a ring for what is left of it; at the edge of the screen with an arrow when it is out of sight.
- The older maps: the goal is *Clear the horde, N left*, and what used to be called the goal is called a bonus.
- Highbough: a deck falls once somebody is over on the next, not by the count.
- `tests/ch2/sight.py` (from how much of the ground each knot can be shot), `tests/ch2/coop_kn.py LEVEL LOOPS` (two machines, the guest shoots every knot), `tests/names2.py` (fields of a rule that hide something of the shared classes). The bot shoots what the mark says and follows it.
Checked: the bot through all eight (kills about as before: 421, 801, 874, 958, 1056, 1139, 1212, 1302), two machines through levels 1 to 4 and 6 to 9 to the end, nothing in the air on any map.
- **Rings have a power** (the user: "I want rings to displayer a power level in the menu so you can easily identify which ring is lower or higher in power"): `jewelPower`: what kind it is (a plain ring from the first level is 10, a royal one 70), grown by how deep it was found and by its polish as its numbers are. On every piece in the box and on the counter, over each finger, the sum of what you wear, on the sheet with how much more or less than what would come off for it, in the pop-up when one drops and on the page after a level. The box is sorted by it, and the weakest comes off first.
- The line under a level's title is gone ("we dont need the extra text under the level title").

## 470. The Moonlit Crown: the Graft Sisters made again, and Chapter 2 is whole
The user: "the split garden behemoth fight is also really weak mechanically. they jump constantly which doesnt feel good and isnt fun to fight. their other abilities are also lackluster. this fight needs a redesign." Everything about level 10 is new: the place, both of them, what they do, how it ends. `sisters.js`, `buildGrove` and `beh_sisters.py` are retired.
- **The place** (`ch2_crown.js`, `props_crown.js`, key `crown`): the way up through the Humming Oak comes out where its boughs part. A round floor of living wood, 76 metres across, a seam over it like an S: Bloom's half in moss and petals, Wither's in ash. Eleven great boughs round it, in blossom on one side, bare on the other. Roots woven over the hollow in the middle with the bees' light under them. A very big moon (`U.moon`'s length is its size now, env.js), the wood in its mist, Thistlekeep's lights behind you, the stacks of the Works and a train on its viaduct ahead.
- **The sisters** (`graft_body.js`, `beh_sister.py`): each one boned skin and six roots that step (twelve when they are joined); arms that reach out of their sleeves like growing wood. They never leap. Shots count where they land, legs too. Bloom's face and Wither's heart take the most and count as one to the head; nothing opens, nothing is waited for.
- **The fight** (`graftsisters.js`), one bar, by thirds: 1 back to back over the middle, on twelve legs; whoever faces you fights you, the other helps from behind. 2 they tear apart: two of them on foot, the cord still between them. 3 the one that has been hurt the most falls, the other takes her up on her back: four hands.
- What they do, each with one answer: a hand (step out), an arm along the floor (jump), briar in rows and then in the gaps (stand between, then step across), blossoms (step out), hands out of the floor under you (keep moving), a dead bough brought down (step aside), the whole floor in eight slices, briar and then bones (the gaps, and back), four arms going round (jump), her gown coming down on whoever is under it (get out), the cord walked round the floor (jump), a dance round it (the middle, or the edge), and five gold buds Bloom sows and Wither reaps (shoot them first).
- **The end**: they sit down back to back; the stag comes down out of the moon and touches them, and they go to wood: one tree with two trunks and a sleeping face in each. White blossom breaks out on every dead branch, the nearest first, and it gets light.
- Six sounds of their own (`tools/sfx/sounds_e.py`): their voices, briar, bones, the cord, a blossom.
- `Roots.set` bends all the roots each frame; written out plainly it takes half of what it did. The fight costs about 2 ms a frame here (the Keepbreaker's 1.1).
- The map in the menu has Chapter 2 as it is now (the walking birch, Reedwick on its lake, the houses in the trees, the oak, the crown), and the river comes out from under a hill (`ch2.json`, `map.py`).
Checked: the bot that cannot die, act by act (hit about 6 times a minute; 8 by the Keepbreaker), two machines through all three acts to the end (never more than 2 m apart), nothing in the air, nobody inside them, stills of every move from the side and from where you stand.

## 471 (2026-12-24) Room to run on The King's Road, The Broken Gate and Drowned Reedwick; dragging mods

- **Why:** "each section is quite small and doesnt allow for much room to kite enemies" (08:58). Highbough, the Wood, the Keep and the Wards were done; these were the last three of the ten finished maps.
- **The King's Road:** the first field, from the muster to the King's Arch, is 1.85 times the ground it was, and the forecourt behind the last gate about three times (`X(x, y)`, `Y(y)`, `at(x, y)` in ch1_road.js: a place of the first drawing to where it is now; nothing between y -5000 and 7050 has moved). hx 5200, hy 10700. The camp stands along the rim. Six apple trees where there were twelve. The forecourt ends in a row of spikes with a wood past it, and the castle stands over the wood (it had been a bare rock right behind the flags).
- **The Broken Gate:** what the first try left behind stands in groups along the edges, ten metres and more apart; the three trebuchets are further from each other; no crater cuts into a trench; the spikes are off the mouth of the breach.
- **Drowned Reedwick:** the causeway and its shallows are 39 m across (were 23), the village street is a square: six metres and more between any two houses. hx 5100. `STAND` in ch2_reed.js is the one list of the big trees people walk between (the rule has it from there). The pike looks for you from further off, because the deep water is further off. Moss rocks are solid now.
- **Open ground more than 4 m from anything, before / now:** King's Road's first field 41 / 53%, the Gate's field 38 / 51%, Reedwick's start 39 / 46%. More than 7 m: 14 / 25%, 10 / 21%, 13 / 22%.
- **Checks:** floats 0 on all three; feet; slide 0 of 600; clip 116, 44 and 57 of ~60,000 (mostly the far keep, which has been moved back since); reach; snag; sight; the bot through all three (the first level about 190 s, the Gate 290 to 410, Reedwick 810, as before); two machines to "cleared" on all three.
- **Mods by drag and drop** (mods_ui.js, `Meta.placeMod(gun, id, i, from)`, `Meta.placeSpellMod`): take a mod or a keystone from its jar or out of its socket. Over a socket it goes in; over a full one the two change places (or the old one goes back in its jar); over the gun's picture it takes the next free socket; over a gun on the rack it goes on that gun; over the shelves it comes off. What would take it lights up, a gun without room goes dim, a mod that does nothing on this gun is ringed in red. Clicking and double-clicking work as before. Test: `dnd.py`.
- **Bug found on the way:** a drag begun while another button had the focus was dropped at once (a `blur` caught on its way through the window). The jeweler had it too. Fixed in both.
- The sisters' torn-off roots end in a point (they looked like cut pipes when she lifted one).

## 472 (2026-12-24) Chapter 3 begins: The Goods Train (level 11)

- **What Chapter 3 is:** the Big Folk's old railway works, at the Big Folk's own size (one of their centimetres is 13.3 units, a gnome is 12 cm), and what the gnomes made of it. 11 the goods train; 12 the town they built under the old station's roof; 13 the brewery; 14 the shed where the engines were made; 15 the Hive Mind. Level 11 was the last thing in the game with a train standing in a station (`dest_depot.js`, the rule `Trains`: retired).
- **The train** (`ch3_train.js`, `props_train.js`): three wagons and the engine's cab, 53 m across and 306 long, one after the other; the way is forward. It stands still in the world and the country goes by it. Hollow log, chopping block, bicycle, apple crates, milk churns, a cask, a bird in a cage, coal, a fire hole as tall as four gnomes. Floors over nothing (`decks.js`), a bare terrain (`Terrain({ bare: true })`, nothing drawn, no grass sown: `turf: false`). 65% of the open floor is more than 4 m from anything, 42% more than 7 m (as first laid out, a fifth narrower, it was 51 and 21, and the bot was cornered by Brutes four times as often as on Highbough).
- **The country** (`railside.js`, `props_rail.js`): tiles 180 m long that come toward you at 52 m a second and are put on again in front as whatever comes next: wood, a hill with a tunnel, a valley under a viaduct, a deep cutting, farmland, a road bridge, the back of a town, the yards, the station. Further off, strips that go by slower, changed over while a hill or a wall is in the way, and a ring of hills. `want(zone)`; it gets there by itself about 12 s later. In a tunnel it is dark, the light under the station's roof is its own (`env.mood`). `U.bend` lets the ground fall away with distance along the line, `U.sweep` runs shade over the boards. All of it together is 0.55 to 0.75 million triangles a view, less than half of what a level usually is.
- **How it goes** (`rules_train.js`): 1 the wood: trolleys full of them pump themselves up from behind on the lines either side and their load jumps across as they draw level; others drop out of the boughs. The knot on the end board: it falls flat over the gap and is the bridge. 2 the tunnel, then the valley: the Blight's own engine comes past, face first, lies alongside and pours its wagon out over the side; it leans on the train; in bends (a whistle first) four pumpkins roll over whatever is in the way, and they roll when they are shot. The knot on its cab: it goes up from the tail of its wagon to the boiler and tips off the viaduct, and its roots pull the next end board down. 3 the coal and the cab: farmland, the town; the fire doors open and they come out of the fire. The knot in the fire: a whistle, the brakes (what is left of the horde goes over), and it stops in the station with gnomes on the luggage and paper in the air. The portal home waits for the train to stop (`holdOpen()` in a rule, `openSoon()` in descent.js).
- Whoever dies over the side leaves what it had on the boards (`dropAt`). Whoever goes over the side is a kill. Nobody can fall off (`g.fence`).
- The panel says "Go on to the next wagon" / "Go on to the engine" and the mark points there, while you are on the one before.
- Sounds (`tools/sfx/sounds_f.py`): the wheels over the joints as the level's bed (it stops when the train does: `bed()` in a rule), a steam whistle (the Blight's is the same one, played low), the brakes, steam.
- Shader: what moves with its own coordinates (`own: true`) takes its grain with it now (the walking oak, the country).
- Tests: `tests/ch3/rail.py` (stills with any run of tiles beside the train), `steady.py` (a bot that kills at a fixed rate, shoots the knots, says where creatures stick), `whohurts.py` (the playing bot, and what hits it), `enter.py` and `prof.py` (how long going into a level takes, and on what).
Checked: floats 0 on what stands on the boards; clip 30 of 75,700; nothing cut off; walked through the log; the bot to the end (690 to 870 s, Reedwick is 810); two machines to "cleared" on both; 2.9 ms a frame with 84 of them out; going in takes 0.5 s here (Highbough 1.6).

## 473 (2026-12-25) Hatbox Halt and the Lamplighter (level 12)

- **The place** (`ch3_halt.js`, `props_station.js`, `props_lost.js`): the end of the line. The platform of the Big Folk's station at their own size, and on it the town the gnomes made of what was left behind: houses in hat boxes, suitcases, a boot, teapots, cello cases; candles on cotton reels under bottle tops, umbrellas over the market, terraces on books with rulers for ramps, tin gardens. A street of it (91 m across, 63 long), the ticket barrier, the square under the station clock (100 by 81), the great doors, the round booking hall (76 across). An engine either side, a glass roof with the afternoon coming through it; it is evening by the time you are in the hall. Over half the open ground is more than 4 m from anything, a fifth more than 7.
- **How it goes** (`rules_halt.js`): he is there when you come in, lighting the lamp on the platform. He walks off ahead of you, through the barrier and round the clock and in at the great doors, and they shut behind him; the Blight grows over each. Clear, shoot the knot, go on after him. In the hall they come out of every ticket window. Then the door at the far end opens. When he is done for, his light goes out, the hall's own lamps come on and the gnomes of the place stand cheering at the windows. The clock's hands tell a minute a second.
- **Lost property** (`lostprop.js`): what still works has a label with a target on it. A jack-in-the-box knocks about whoever is near for six seconds; a gramophone makes whoever hears it dance (`E.danceT`, `jig()`), a crate of fireworks goes off into the thick of them, rat traps snap under whatever walks on them. They set themselves again. None of it hurts a gnome.
- **The Lamplighter** (`boss_lamp.js`, `props_lamp.js`): made again from nothing, in code: a thing of jointed iron pipe three gnomes and more tall, a street lantern for a head that swings from a crook of a neck, a coat, a ladder on his back, a lighter's pole, spare lanterns on his belt. He walks at the pace his feet cover (no sliding). Seven moves: lines of gas along the floor that catch (jump them; from the second act a turning wheel of them), the snuffer brought down on you, the ladder swung round low twice (jump), lanterns lobbed that burn where they break, a long breath of fire that a palm seat stops, a lamp of the hall turned up until it spits (shoot it out, or it burns itself out), and a bell that calls them to the ticket windows. His lantern takes half as much again. Nothing that leaves him lying open.
- **In a chapter's order:** the old Market Town (`dest_town.js`, the rule `Clock`), the old Lamplighter's two attacks and his decoys are gone.
- **For every level:**
  - When a gate opened or water moved, the walking grid was gone over for every map in the game at once, two million cells: a hitch of 60 ms here. Now only the level's own ground: 1.5 ms (`_navWin`).
  - Somebody standing in a nook that nothing can walk into stopped the horde from coming at all. The field starts from the nearest open ground now (`_navPieces`; `tests/ch3/nooks.py` lists every nook of a level, `fling.py` throws you about and says where you cannot get back from).
  - The arrays behind the flow field took 80 MB; 5 now.
  - An ammo box was sixty draws and is eight: 140 fewer a view.
  - Together: a guest sees a boss face the way he does for the host (his facing is sent with his act). A guest saw him turned to the guest, whoever he was after.
  - Burning ground and pools of goo are drawn again (a crust with fire in the cracks, round bubbles): they were blotches on a square grid with a white line round them.
  - The goal card goes when the boss is beaten.
- Sounds: `tools/sfx/sounds_g.py`, thirteen of them.
- Tests: `tests/ch3/boss_poses.py` (a boss in any poses, on one sheet), `coop_halt.py` (two machines: the guest uses the lost property, then both see him through a fight), `stall.py` (the playing bot with a seeded Math.random; says if nothing comes any more), `mix.py` (what a level's horde is made of).
Checked: floats (only what overhangs on purpose), nooks none, reach, snag 0.4%, clip 50 of 85,000, sight of the knots, slide; the bot to the end (630 to 900 s; Highbough and the Humming Oak about 1,000), hurt about half as much again a minute as on those two (it does not use the lost property or jump the gas); two machines to "cleared" on both; 2.2 ms a frame with 57 out; about a million triangles and 450 draws at most in a view (the train had 0.75 and 300); going in takes 0.2 s here.

## 474 (2026-12-25) Barleymow (level 13)

- **The place** (`ch3_brew.js`, `props_malt.js`, `props_brew.js`): the brewery by the station, at night. The Big Folk built it, the gnomes brew in it, and nobody has switched the machines off. Three rooms, the way the beer goes. The malt loft (96 m by 68): boards ankle deep in barley, each grain up to a gnome's knee, night in the windows and the moon in the round one. Down a chute into the brewhouse (104 by 64): a jam pan for a copper, a kettle and a coffee pot piped to it, the Big Folk's own copper along one wall with its fire lit, their casks along the other (somebody lives in one), pints with the light behind them, hops overhead. Through the great door into the bottling hall (97 by 77): two belts, two presses, the engine, racks, and at the far end the loading doors. Three quarters of the open ground is more than 4 m from anything, half more than 7.
- **How it goes** (`rules_brew.js`): the machines go by themselves and take whoever is in the way; nothing is to be found or switched on. Clear, shoot the knot on the shutter, down with the malt; clear, the knot on the great door; clear, and the last knot is on the hub of the engine's wheel. When that goes the line stops, the wheel jumps its bearings, rolls round the end of the presses and back between the belts, and leaves by the loading doors, which were shut. The gnomes come out on the racks.
  - `turner.js`: a girder on rails with eight iron screws, up and down the malt for ever; four of the eight are down (their lamps are lit), and they are changed at each end.
  - `froth.js`: a drain gurgles, then blows; whatever of the horde stands on it goes up in a bubble and hangs there. Shoot it and it comes down hard. A gnome is only thrown up. (`E.bub`, one bit more in what is sent of a creature.)
  - `bottling.js`: a belt carries whatever is on it. Bottles as tall as a house ride the first: cover, till they are shot, and then they go off like a grenade among whoever is behind. Some places on it hold a tray of the horde instead, and they hop off as they come by. The second belt goes under the presses.
  - All of it runs off one clock (`ck`), which the host sends; a guest eases to it, so the machines are in the same place for everyone without being told of one by one.
- **`E.heldT`**: something has hold of a creature and says where it is; it neither thinks nor falls meanwhile (`enemies.js`). For bubbles and trays, and whatever comes next.
- What a machine bursts (`E.tame`) does not hurt the player. Fewer that burst, fewer shield-bearers.
- The Boiler Puff's steam was drawn as burning ground, in white: low white drift now (`fxmat.js`).
- The old brewery (`dest_brew.js`) and its rule (the green brew) are gone.
- Sounds: `tools/sfx/sounds_h.py`, eighteen of them.
- Tests: `tests/ch3/brew_machines.json` (steps for `tt.py`: each machine tried on the player, with `brew_open.js` to open the doors), `tri.py` (draws and triangles in chosen views).
Checked: floats (only what stands inside a wall), nooks of a cell or two, clip 25 of 99,700, reach, snag 0.25%, sight of the knots; the bot to the end in 630 to 860 s (the Halt is 800 to 850), hurt about as much a minute as at the Halt; with shield-bearers in the cast it is slower, as it is on every level from here on; two machines to "cleared" on both, the clocks a tenth of a second apart; 2.8 ms a frame with 80 out; 630,000 triangles and 420 draws at most (the Halt has a million and 450).


## 475 (2026-12-25) The Cinderworks and the Gaffer (level 14)

- **The place** (`ch3_cinder.js`, `props_cinder.js`, `props_smith.js`, `props_paint.js`): the shed where the engines were made, deep in the night. One hall of 136 m by 176, and you go round it. In the middle, on the stocks, stands an engine, and it is being put together over your head while you fight: `props_engine.js` is all of it, and it is the body of the Behemoth of level 15.
- **How it goes** (`rules_cinder.js`): three quarters of a ring, let out one after another.
  - The casting floor (`pour.js`). The furnace is tapped by itself; the iron runs down the runner in the sand and turns off into two of the seven moulds, white, then red, then dark. Whatever is in one burns, you as well. A river of iron is across the way on; the knot is on the furnace; without it the river takes a crust and bears you.
  - The smithy (`blast.js`). The great bellows blows everybody along the floor into the forge. Anvils to stand behind. The knot is on the bellows; without it the fire goes out, and you go through the forge.
  - The paint shop (`slick.js`). Pails go round overhead, brim full: shoot one and it goes over. What has paint on it goes sliding, is that colour, and can do nothing for a while; you go faster on it. Some of the horde wear a pot on their heads.
  - The horde comes down chains out of the roof. It is a long way round, so whoever is left far behind goes up and comes down where people are (`haul`).
- **The Gaffer** (`boss_gaffer.js`, `props_gaffer.js`, `crane.js`, boss 60): the foreman. He hangs from the travelling crane by four chains and never touches the ground: a boiler in a waistcoat, a cast-iron hat, a hook on one arm and a grab on the other. He has been fitting the engine's wheels, boiler, cab and chimney since you came in. He lifts the wall of plates away himself, and the ring is whole. The hook along the floor, the grab, a ladle of iron after you, rivets out of his pipe, wheels and gears out of the roof (they stand a while, and are cover), the whistle for the next shift, and the whole of him. No charge, nothing that leaves him helpless; the window in his chest takes half as much again, the hat turns most of it.
- **The end**: he takes what is in his chest out, and puts it in its place on the engine; his chains go; the engine wakes, and goes out by the doors you came in by.
- **`pockets.py`** (tests/ch3): floods a level with the player's own body on a fine grid, walking and jumping, and says where a gnome can stand that the horde cannot follow, where it can drop in behind something and not walk out, and which dead ends are too narrow. It found nine such places here, all closed. To be run on every level in the last review.
- On a guest's machine a creature that is 25 m away from where it was is put there, not glided through the walls (`enemies.js`).
- What one act of a boss is about (how far off it lands) is sent with the act (`net.js`, `r`).
- The old foundry (`dest_iron.js`, `rules_works.js`) is gone.
- Sounds: `tools/sfx/sounds_i.py`, twenty-seven of them.
- Tests: `tests/ch3/coop_cinder.py` (the whole level on two machines), `cinder_boss.json`, `cinder_end.json` (steps for `tt.py`), `where.py`, `still.py`, `tail.py` (the playing bot: where it stands, when it stops, what the last of the horde does).
Checked: floats 0, nooks 0, clip 41 of 132,800 (17 of them the flames on the river), reach, snag 0.42%, sight of both knots; 68% of the floor more than 4 m from anything, 43% more than 7; the steady bot to the end, the playing bot in 965 to 1,115 s (Barleymow 790 to 1,110), hurt about as much a minute as there, he takes 105 to 145 s; two machines to "cleared" on both, everything he does in the same place on both; 2.1 ms a frame with 68 out; 620,000 triangles and 410 draws at most.
- The models of 34 bosses that are no longer in the game (15 MB, which everybody was sent in the background) are gone; `LIVE_BOSSES` (`dest.js`) says whose are sent for, and who can be picked in the Training Ground.

## 476. The Graft Sisters at half their size; a light at your feet; more to find (2026-12-25)
The user: they stand so tall that looking at them you never see the floor, so you cannot see where a blow is going to land; make them about half the size, and show, without words and without getting in the way, that you stand where something is about to land. And in one part the two were stuck together, piggyback, and it looked like a glitch.
- **Half the size.** graft_body.js: `Z = 0.5` is what one of her own measures is on the ground; `at()`, `rel()` and `off()` go between the two, so all her poses are as they were. Bloom's face is now about 1,200 off the floor (it was 2,900). Reach, marks, distances kept and speeds were gone through one by one: a hand reaches 1,420 (2,280), its mark is 365 (470), an arm dragged round 1,420, the dead bough 3,050; briar, blossoms, hands out of the floor, the cord and the slices of the floor are the size they were. They walk faster.
- **Held together** (the first third) they now stand 690 apart, back to back, with a hawser of nine roots between them (they used to be one inside the other); `m_spin` goes over the floor after you.
- **The last third is new.** No piggyback: the one that was hurt the most goes down, her sister comes, takes her by both hands and gets her up (`m_raise`), the cord between them lights, and from there on both are after you. As a pair they do the slices (`m_wheel`, for which they come together in the middle), the cord, the dance, and `cross` (four rows of briar with the dead bough across them, twice). mode is 1 or 2 now, never 3; `cr` is gone.
- `walk()` never takes one of them through the other or to where she is going.
- Bot, 150 health: 555 s, 279 damage a minute (before the pressure was raised: 132). Two machines: never more than 189 apart, 12 on average.
- **The light at your feet** (danger.js, hud_play.js `drawDanger`): as long as you stand where something is about to land, a soft light lies along the bottom of the screen, stronger the sooner it lands, and to the side the worst of it is on. Orange: get out. Yellow: jump. Asked are all marks of beh.js (`LIVE`) and all of `Hazards.marker`, so it holds for every boss, Behemoth and elite.
- **Drops**: guns and clothes up by a quarter (boss 12 to 15%). Every piece of clothing that drops can drop on any level; the "found here" card in the lobby shows only the rings that drop more often there.
- **Ammo**: every gun's reserve up by a quarter (`reserveSize` 1.5 to 1.875).

## 477. The recap: the mouse is yours, and the leaderboard is always in sight (2026-12-25)
The user: the mouse could not be used when a level is done and the recap comes up; and the leaderboard was not to be seen when a few things stood above it.
- level_done.js tells main.js when its window comes up (third argument of `levelDoneInit`), and that lets go of the mouse and of the pause window, as every other panel does (`panelIn`).
- The leaderboard comes first in the right column; "Found" under it takes the rest and scrolls by itself. The window never scrolls as a whole any more.
- What was found is one run of cards, each with its picture, name and kind (gun, clothes, rings, mods, XP balls, rare finds), instead of groups one under the other.
- tests/ui/recap.py (a recap with a lot on it, any window size), recap2.py (is the mouse let go, does the button take you home).

## 478. The Lamplighter over again, the boot house over again, and a wardrobe that looks at the piece (2026-12-25)
The user: the Lamplighter was too easy, his attacks too easy to see coming, the lamps he lit did nothing in the fight, his health too low; the boot house on that level was badly made; and the wardrobe did not show what you put on (gloves most of all).
- **His lamps matter** (rules_halt.js): the lamps he lights go in pairs, and a low wall of flame burns between the two of a pair (gasjets.js, a shader on two crossed sheets, low enough to jump). He gets out of a burning lamp near you (LampStep). A lamp you shoot out drops its burning oil: everything within 420 of it burns, and he takes 1.2% of his health if he is that near. So the lamps are his roads and his fences, and yours to use against him.
- **He varies** (boss_lamp.js): the lines he draws come as a fan, as bars or as a wheel; the time he holds a blow changes; the ladder comes either way round; three patterns for what he lobs; the breath may turn back; new is LampLeak, clouds of gas in a chain that go off one after the other (floorlooks.js look 7). The pauses between his moves change too. His moves are weighted by where you stand (`lampPick`).
- Health 12 to 20, speed 330 to 390, the waits between his moves a quarter shorter (`E.xRate`). While he fights, hardly any Bloaters come (`bars`): they burst in strings round the bot and did more than he did. Bot at 20 health: 280 to 294 s, 396 and 539 damage a minute (live before: 183 s, 230). Two machines agree on lamps, places and the end.
- In the bot's log, damage with no name is a mark on the ground that carries a label instead (`src.label`): the death recap does name it.
- **The boot house** (props_boot.js, taken out of props_lost.js): made from a shoemaker's last: toe cap with two rows of stitching, counter, facings with eyelets and a bow, welt and three-layer heel; round brass windows with flower boxes; a door under a leather hood with steps; a deck on the toe with rope rails, a ladder up to it, tubs and a lantern; a crooked shingled hat for a roof with a dormer, a chimney and a darning needle; a patch, tufts and toadstools at the heel. 34,900 triangles, three leathers. What you bump into was fitted to it again (toe, deck, steps, shaft).
- **The wardrobe** (main.js `LVIEW`): each page has its own camera: what it looks at, how near, which way the gnome is turned and how far above it stands. Gloves: he holds both hands up and turns them over (`poseShow` in character.js, on the same arms that hold a gun); boots: one is put forward; back: he turns round. On neck, outfit, waist and trousers a long beard is drawn out of the way, and the page says so. "Whole gnome" stands back again. The little pictures are framed on what changed most (one glove, the belt without the beard, the face for spectacles), and the picture shown when you pick a piece up uses the same cameras.
- tests/ch3/lamp_films.py, lamp_boss.py (the bot straight into his fight), tests/ui/ward.json (every page of the wardrobe for menu.py), ward_strip.py.

## 479. Guns have a rarity, and the rarer ones wait for your mastery (2026-12-25)
The user: once a gun is at its top there is little reason to swap; certain guns should only be able to drop from certain mastery levels on, hit a little harder, and have a rarity by how much mastery they ask for.
- **rarity.js** (a file of its own that needs nothing: mastery.js reads it while data.js and meta.js are still being set up): Common from the start (the six starters and nine to find), Uncommon from mastery 1 (8 guns), Rare from 2 (8), Epic from 4 (7). A mastery level is a gun taken to level 30, as before. Legendary is still the hard-mode version of a gun and asks for nothing. A gun you already own stays yours whatever it asks for now.
- **Drops**: `gunsLeft` leaves out guns whose rarity your mastery has not opened (`gunOpen`); the chances are as they were. Each player in a party rolls against their own mastery.
- **Damage**: each gun has a number in rarity.js that its damage is multiplied by. Measured with tests/dps2 (balance.py r, all 38 guns, eleven builds, one target and a crowd; rtable.py prints it by rarity) against the middle gun of before: Common 0.93 on average, Uncommon 1.00, Rare 1.14, Epic 1.27 in the middle. Rustler, William Tell, Old Faithful, Hellfire Hose and Gusher were well ahead already: they are Rare and Epic with no damage added, and nothing taken away either. In the crowd test much of an increase is lost to overkill, so the numbers beside the guns are larger than what the table shows.
- **Shown**: the word and its colour (bone, moss, river, ember, gold; darker inks on cream cards) on the loadout's guns, the bench, Records, the HUD's gun name, the light over a dropped gun, its card and the recap. Records > Guns lists what can drop now and what waits for which mastery; the Mastery page shows the guns each level opens; going up a mastery level says when a rarity opens.
- Every gun still has five mod slots at most (`slotCap`), whatever its rarity.

## 480. Class points go further: ranks in what matters to each ability (2026-12-25)
The user: at class level 15 they had everything they wanted and 190 points over. Fewer points; abilities may start weaker and points make them better; the improvements must suit the ability (a turret wants fire rate, not size); and nothing may end up far stronger than the rest.
- **ability_ups.js**: every ability has two or three rows of its own (a sentry: fire rate, time out, sight; a fireball: impact, blast size, burn; the owl: dives, damage, sweep), 103 in all, each with 2 to 4 ranks and 50 points for the whole row (5, 10, 15, 20). `Player.up(slot, id)` gives the number the code multiplies by; recharge rows are asked for by the recharge itself (`upCd`, `meleeCdMax`, `abilityMax`). A row can mean something else in one of the ability's forms, or nothing there, and the page says so.
- **Balance**: an ability starts at about 80% of what it did before and ends at about 140%, whichever it is: with two rows that raise its damage the steps are bigger than with three. Measured with tests/abilities/abil.py (one use on a standing crowd, by its recharge, against the version before): 0.62 to 0.87 with no ranks, 1.2 to 1.55 with all of them. What comes out of that range is noise (Imbue, Ricochet, Cluster) or damage that is not what the ability is for (the bubble's touch, the rift closing). smoke.py plays all 35 abilities in all forms with every addition, at no ranks and at all: no errors.
- **Points**: 35 a class level instead of 40, 490 at the top. Forms and additions cost what they did (500 for a class); the rows add 750 (Gunslinger 700). So about two fifths of it all at level 15. Points a save had left from the old ways of earning them no longer count. What was learned stays learned, even if it cost more than there is now.
- **Training Yard**: a third row, "Improve it", between the forms and the additions: name, ranks as pips, what it is now and what the next rank makes it, the price, and a minus to take a rank back. Real numbers where there are any (2.7 s, +25%). The forms' and spells' texts no longer name numbers that ranks change.
- Seen on the way: a placed Sentry is updated twice a frame (by the game's list of things and by its spell), so it turns and fires at double its written rate. Left as it is: that is the Sentry everyone knows.

## 481. A piece of clothing for every challenge (2026-12-25)
The user: "no challenge should just give spores, it should at least be spores and a cosmetic."
- **challenge_cos.js** (new): 51 pieces, one made for each challenge: 12 hats (Thistlekeep, Wildwood Crown, Little Railway with a train that runs round the brim, Apple and Arrow, Laurel Wreath, Kingslayer's Crown, All-Seeing Hat, Lily Pad, Candle Hat, Golden Toadstool, Old Oak, Scholar's Cap), 3 hat tips, 15 for the back, 6 for the shoulders, 4 for the belt, 3 for the neck, 4 for the face, 2 pairs of gloves, 2 of boots. Made with the kit the mastery pieces use (KIT in character.js, MK in mastery_cos.js). `ch: '<challenge>'` in cosmetics.js says which challenge gives a piece; meta.js reads it from there. Nine challenges give older pieces (COS in meta.js). The plain pieces that a few challenges gave before (Round Specs, Star, Locket, Leather Pad, Slippers, Olive Drab, Long Scarf) drop from enemies now.
- **The list itself**: every challenge pays spores too (the level prizes and Boss Hunter paid none; Boss Hunter gave nothing at all). The chapter challenges ask for the chapter's Behemoth. "Under Pressure" asked for a machine that is long gone: the line that should have replaced it stood behind a `//` comment; it is Top Rank now. Two asked for the same thing (one hybrid mod): Bound Together wants three. "Beat a Behemoth" only counted hard mode: it counts every one now (`behemoths`), and so does the number on the Numbers page. The talents of old are gone, so Well Taught and Old Hobnail's Best count what has been learned at the Training Yard (`learned`, countLearned). Eventful and Seen It All count levels cleared.
- **A save from before**: what you have done gives its piece at once (load, NOTES 168), a challenge that asks for something else now and is not met is to do again (`S.chV`), and a note in town says so.
- **Records**: each card shows the piece on your own gnome. The pictures on the screen are drawn first (cosNext) and pages share one queue. The unlock screen is in the look of the rest, stays inside its frame and has a Wear it button. New in the wardrobe is said of any piece you have not looked at yet (`S.cosN`). The trophy wall showed 8 of the 13 bosses and called most of them by their level: all 13 now, by name.
- tests/challenges.mjs checks the list: spores, a piece of its own, a counter that is really counted, no two the same.

## 482. Level 15, The Roundhouse: the Hive Mind made new, the end of Chapter 3 (2026-12-25)
The engine that was being put together in the Cinderworks, the morning after. The old Hive Mind (a brain in a web in a pit) is retired: `hive.js`, `beh_hive.json`, `beh_hive.py`.
- **The place** (`ch3_round.js`, `props_round.js`): the roundhouse at the end of the line, at sunrise. Twelve stalls round a yard of ash and ballast, a turntable in the middle, the ribs of the old roof. Six old engines of three sorts are asleep in their stalls; five stalls are empty and dark; the twelfth is the way in. A signal by each empty stall.
- **The fight** (`hivemind.js`), three acts, hurt anywhere all the time (its brain and its open mouth take a little more). On the rails: a signal drops, two lights come on in the dark of that stall, and it drives in over the turntable, fights a while and leaves by another line; sometimes it does not stop. Off them, from seven tenths: its rods let go of the wheels and it gets up on them. The last third: its brain grows into the six old engines and they come out of their stalls. The sun comes up as it goes on. In the end it is only an engine again, and gnomes climb on it and wave.
- Its moves: in, through, out, swung round with the deck, steam from the cylinders, a jet of fire down the line, coals, nerves that strike where you are going, a row of the horde walked at you shoulder to shoulder; standing: steps, a spinning wheel for a fist, its front let fall, fire swept across, ashes on whoever is under it, a run on its wheels (stand between them), the old engines.
- **Half the size it was first built at**, for the same reason as the Graft Sisters (476): brain and lamps are 1,000 to 1,400 up on the rails and about 2,000 standing, and the ground is in view with them. `RD.Z`: what one of its own measures is on the ground. at(), dir(), rel() go between the two, the groups are scaled, and shape() works in its own measures. The yard is 4,600 to its edge (the Moonlit Crown is 3,800). Moves a little quicker than at the full size.
- New for anybody to use: `cords.js` (living cords, one draw for all of them) and `jet.js` (a jet of fire).
- 15 new sounds (`tools/sfx/sounds_j.py`).
- **The map**: Chapter 3's row on the level map is its own places now (the goods train on its line, the lost property, the copper and the bottles, the cupola, the roundhouse with the Hive Mind in it).
- Checked: floats 0 of 167, no pockets of 102,707 cells, clip 15 of 36,880; every move filmed; the bot (which cannot die) in 800 s at a health of 7, 6.2 now, hurt 245 to 263 a minute (the Graft Sisters: 279); two machines to the end, same moves and places on both.
- Tests: `tests/ch3/round_films.py` (any of its moves as a contact sheet), `beh_bot2.py` (the bot in a Behemoth's fight: acts, what hits it), `coop_hive.py`.

## 483. Rarer guns one mastery level at a time; a button for each hand (2026-12-25)
The user: spread the guns out over more mastery levels, so that there is a reason to keep getting them (all of them were open by mastery 4); and with Dual Wield, left click for the left gun and right click for the right one.
- **`GUN_ML`** (rarity.js, in place of `RAR_ML`): each of the 23 rarer guns has a mastery level of its own: Uncommon 1 to 8, Rare 9 to 16, Epic 18, 20, 21, 23, 25, 27, 29. The strongest come last, and between them there is a piece of clothing or a gun skin, so every level up to 30 gives something. The 15 Common guns are there from the start. A gun you own stays yours.
- **`pickGun`** (gun_drops.js): when a gun drops, two times in three it is the one your mastery opened last, if you do not have it yet.
- Shown: the Mastery page has the gun itself at its level, Records > Guns says at which level each one drops, the lobby and the loadout name the next one, going up a level says which gun can drop now.
- **Dual Wield** (player.js): `dualOn`. The left button fires the gun in the left hand (`offHeld`), the right button the one in the right; nobody aims meanwhile. A gun that fires once a pull goes at full speed when tapped, in either hand. What a right click does for Dynamite Dan, letting go of his button does. On a touch screen one button still does both.
- **Sounds in packs** (`tools/sfx/pack.py`, `audio_packs.json`): the 82 sounds that only one chapter's levels play lie in three files, `pk_wood`, `pk_works`, `pk_hive`, one mp3 after the other, and audio.js cuts them out. The artifact can hold 512 files, and there were 502. The single ones are in `tools/sfx/out`, where the sound scripts write now; run pack.py after them.
- Drop chances looked at again and left as they are (the user: keep it for now).
- Tests: `tests/dual.py` (which gun fires on which button, three pairs), `tests/au.py` (every packed sound loads).

## 484. In a boss fight an arrow at the sight says which way is out (2026-12-25)
The user, after the Hive Mind ("Loved it"): hard to keep track of all the attacks while looking up at him; the fight is not to change much.
- **`wayOut`** (danger.js), drawn by `drawWay` (hud_play.js): while you stand where something is about to land, or in something that burns, an arrow lies round the sight as on a floor (up is straight ahead) and points the shortest way to a place that nothing covers, not through a wall. It fills from its tail as the blow comes and goes red at the end. Two yellow chevrons under the sight: jump. No words, no sound. Only while a boss or a Behemoth is up; the glow along the bottom (476) is as it was.
- It asks every mark on the floor and every burning pool, in 32 directions, eight times a second; the way it said last and the way you are running already count as a little shorter, so it does not flicker.
- Measured in the Hive Mind's fight (four and a half minutes each, the same guns): a bot that never dodges is hurt 640 a minute, one that only does what the arrow says, 0.27 s late, 390, one that knows every mark 202 (`tests/way_bot.py DIST LEVEL GUNKILLS SECS`, env DODGE=arrow|none|own, with `tests/bot_way.js`).

## 485. Behemoths are fought alone; the Keepbreaker less than half his size; the Sisters smaller again (2026-12-25)
The user: the Keepbreaker is too large and the map too small for him; the Sisters are still too big as well; and no other enemies in a Behemoth fight unless necessary, "it doesnt add to the fight and its just a nuisance".
- **No horde** in any Behemoth's fight (`Fight.adds` and its five calls are gone). The one thing left is the Hive Mind's row, which it brings itself: whoever has got across is let go of and falls apart, nobody is left standing about. It no longer whistles for more (`m_call`).
- **What the horde was worth comes off the Behemoth** (beh.js `tick`, player.js `behPay`): at every fortieth of its health, on each player's own machine, seven ordinary creatures' worth of spores, gun XP and chances of a drop, a tin of rounds every fourth time and a grenade every tenth, on the floor between you and it.
- **The Keepbreaker** (keepbreaker.js): `Z = 0.45`, done as with the Hive Mind (482): joints, poses and reach in his own measures, places and marks in the court's; `at()`, `off()`, `rel()` go between. His mouth is at 1,300 instead of 2,900. The court is as it was (3,700 across its radius), so it is more than twice as big for him. As a smaller thing he is quicker: steps of 0.4 s, TEMPO 1.02 to 1.2, shorter waits, the second fist in the first act too, three lumps of the court at once, falling stone from the start; his marks are wider than he would need (`HITS`).
- Found on the way: in the whirl the arm was never held out (a `//` comment had swallowed the line).
- **The Graft Sisters**: `Z` 0.5 to 0.36; what had been measured on the floor when Z was a half goes by `K5`.
- Health up, since nobody has to look after the horde any more: Keepbreaker and Sisters 10.5 to 12.5, Hive Mind 6.2 to 8.6. With the bot the fights last about six tenths of what they did (Keepbreaker 289 s, Sisters 428 s, Hive Mind 341 s before its health went up). Hurt a minute, a bot that knows every mark: 85, 236, 255 (it was 239, 216, 250); one that only follows the arrow is hurt 401 a minute by the Keepbreaker.
- Cracks in the floor (`fx.quake`) are laid over it as a shade; cut out in black they looked like a scribble.
- **`tests/undef.mjs SRC`**: names that nothing declares, which esbuild does not tell (it found the one bug of this round and a dead function). Run it before every release.

## 486. Hands with fingers, gloves and boots made again; five pieces taken out (2026-12-25, a helper's work, batch 1 of 3)
The user, with a picture of the gloves page: the hands are "like a solid piece", all gloves look bad because they cover the blob, remove boxing gloves, brass knuckles, mittens, the snail shell and the ghillie cloak, no eyeball on the open side of the eyepatch and the loupe, boots poorly modelled, the Banner of the Old Hold half hidden behind the hat.
- **Hands** (`hands.js`): made from finger bones and pads as one skin, four folded fingers with creases and knuckles, a thumb across them, a wrist. `handMesh(parts, key)` is the only maker, for the body, the guns, melee and casts. `userData.hand` holds what gloves and rings need to sit on it.
- **Gloves** (`gloves.js`): one entry a glove in `GLOVES` (`paint`, `bits`, `cuff`, `over`, `metal`); it shows everywhere. Stiff pieces on casting hands need `fix(p, fn)`, or they stretch when the fingers bend. First-person sleeves and cuffs are merged by `armFlat` (viewmodel.js).
- **Boots** (`boots.js`): one entry a pair in `BOOTS`, built on a last (`LASTS`: round, point, foot). `LOW`: the shoes the trouser leg falls over.
- `nets.js` (`Net`): the small sewing kit for clothes: patches, cords, domes, blocks, stitches (`dash`, since small blocks cost far more triangles).
- **Taken out**: `GONE_COS` in `cosmetics.js` (slot, id, name, replacement, refund); `meta.js` tells the owner once, swaps, refunds, and cleans the save. In their place: Studded Bracers (Brawler) and the Scout's Coat (Sniper).
- The wardrobe's gloves page stands a little further back and shortens a long beard. A tall back piece sets `R.backTop`, and the Back page frames it. Test hook `__wardSheet(list, cols, w, h)`.
- **And the Keepbreaker as he was, only smaller.** The user, on 485: "Don't make the keep breaker faster, and revert the health buffs". TEMPO, GAP, HOLD, his steps (0.56 and 0.5 s), the second fist, the falling stone and the number of lumps are what they were before 485; his charge covers 2,000 a second (it was 3,300 when he was twice the size). Health is back to 10.5 for him and for the Sisters, 6.2 for the Hive Mind. **When something is made smaller or simpler because it was asked for, nothing is to be put on the other side of the scale without asking.** What stays of 485: the two sizes, the marks of his blows, and nobody else in a Behemoth's fight.

## 487. Models carved instead of kneaded: the Old Ones, the Keepbreaker's body, the stag (2026-12-25, a helper's work, batch 1)
The user: "there are some models that you made that look like playdough (the oak giants, the castle boss's body, the deer, etc.)". All of them were balls and tubes melted into one skin with noise pushed in and smooth normals over everything. Made again from scratch, on the same bones, joints and measures.
- **THE KIT: `tools/blender/carve.py`** (class Carve; how to use it: `/home/claude/out_clay/MODEL_LOOK.md`). Nothing is fused: an under-body that bends, and over it hundreds of pieces with planes, a bevel, thickness and a grain of their own: plate, strand, loft, lock, clump, pad, hull, lathe, dab. Every corner belongs to one plane; a piece is stiff and follows one bone or two at half each. No remesh: a giant builds in 4 s.
- **The grain** is drawn in the shader (`toonMaterial({ carve })`, `LX_CARVE` in render.js) from four numbers a corner (`tx` in the json -> `aTex`: across, along, material and number, how near an edge): bark, root, moss, hair, bone, timber, birch, horn, leaf, sawn end. It fades by `fwidth`, so it needs no distances and works at any scale. A carved hide has no mottling (`HIDE_N`).
- **`rigged.js`**: corners that follow one bone are put first, bone by bone (`byBone`), and `pose()` runs through each with its matrix in hand; no `Math.hypot`. Twice the corners in a third of the time (an Old One 0.56 -> 0.20 ms, the Keepbreaker 1.08 -> 0.27, the stag 0.69 -> 0.16), and every other boned model gains as well. A json may hold its triangles as 16 bit (`ix`). Shade is baked by the kit, so `bakeAO` is left out for a carved model.
- **The Old Ones** (`old_one.py`, `KIND=oak | birch | willow`): three bodies now, not one repainted (`beh_old.json`, `beh_birch.json`, `beh_willow.json`; the COATS in oldone.js are gone). Oak: great broken slabs, moss let down over the shoulders. Birch: white sheets with dark marks that peel, black scars, rugged at the foot, a golden beard. Willow: narrow strips wrung round, a long nose, a long moustache. Brows of moss in props_wild.js (`oldBrow`, `wisp`).
- **The Keepbreaker** (`beh_keep.py`): roots that can be followed from the breast over the shoulder to the wrist; fists of rolled-up root; burls at the elbows; stones set in; moss.
- **The Grafted Stag and the healed one** (`beh_stag.py`, `HART=1`): planes of muscle told ring by ring, shoulder and haunch as slabs that turn with their own joint, a mane in long locks. Bloom's side in cushions of moss, leaves, flowers, legs of living wood; Wither's side torn open, his heart to be seen between the ribs, a skull for a face. The healed one has spots and a cream belly. What a shot can hit is as it was.
- **A studio**: `tools/look/look.py`: any boned model in the game's own material and a level's light, from as many sides as asked for, or a film of a move on one sheet, in 25 s.

## 488. Hats, hat tips, shoulder pets and two outfits made again (2026-12-25, a helper's work, batch 2 of 3)
The user: hat tips are weak, the Runed Helm's horns are wrong, the Dragon Skull looks very bad, the All-Seeing Hat's eye is poorly made, all shoulder pets are poorly made, Dragonscale Mail and the Mantle of the Old Hold are blurry.
- **The kit: `toys.js`.** `Clay`: a body in one skin from balls and bones, with paint borders cut through the triangles, so that they stay sharp. `Toy`: feathers, scales, horns, eyes, gems, chain, ropes, turned and cut shapes. `KIT.toy(group, key, build, glow)` makes a piece once a key and adds it; what goes in layer `g` glows in its own colours. Moving parts need `userData.keep` and a place in `R.moves`, and each costs a draw call. They use `FINE_LOD` (character.js), not `GNOME_LOD`: thin rims broke up at the old distances.
- **Pets** (`pets.js`, `PETS`): crow, magpie, parrot and owl by `bird()` from colours and rows of feathers; frog, toadstool pal (it has a face now), little dragon, moon moth, golden gnome. There are about 28 units of room under the brim.
- **Hat tips** (`tips.js`, `TIPS`): each is told the way the hat ends (`d`); `hang` gives a hook on upright hats, `fit` a smaller piece on floppy ones. They swing, turn and flicker.
- **Runed Helm, Dragon Skull, All-Seeing Hat** (`helms.js`); **Dragonscale Mail, Mantle of the Old Hold** (`regalia.js`; `ARMS`: what goes on the sleeves): nothing painted on, every scale, tuft and link its own piece with an edge.
- `cuffLen` (gloves.js): how far a glove comes up the arm; sleeve trim ends above it. The wardrobe's cameras follow a piece: `R.side` (pets), `R.tip` (the hat's end), `R.hatSpan` (long hats). The boots stand on the stand.
- Heaviest mix (dragon, Mantle, Dragon Skull) 222k triangles close to, 181k at 11 m; a plain gnome 147k as before.

## 490. Level 16 made again: Copperdeep Mine (2026-12-25). Chapter 4 begins
A mine that goes down, in three places, each deeper than the last. The story: the railway of level 15 comes in through the tunnel, the miners are up on the galleries, the pit has been driven into something's old home. Files: `ch4_mine.js` (land, paint, light, the three halls), `props_pit.js` / `props_shaft.js` / `props_deep.js` / `props_worm.js` (what stands in them), `powder.js`, `cages.js`, `worm.js`, `rules_mine.js` (`Copperdeep extends Journey`).
- **1. The upper gallery: powder.** Four bays shut by rock in three thicknesses. Kills fill a box by each bay; the box (or the kegs, if you shoot them) sends that layer out through whatever stands before it. When all is done the knot on the great wall opens, and the wall itself is blown down (`faceWall`, `faceBit`: 24 pieces).
- **2. The great shaft: cages.** The horde rides up in four cages; a bell and a lamp tell which. Shoot the brake on a cage's crown (hp 3) and it goes back down with everyone in it. A cage that arrives opens, and they hop out.
- **3. The old deep: the worm.** A ridge of earth comes for you; where it will break out is marked, and it takes whatever stands there, the horde too. Eight flat stones it can't come up through: it leaps over them. hp 11, then away for 11 s with `behPay(6)`. It goes out through the north wall at the end and leaves the tunnel to level 17.
- **What is new in the engine.** `rule.shade` / `AIR.shade`: the shade's own colour and strength for a place. `K.light(x,y,z,hex,rad,pow,far)`: a light that reaches the floor (8 in view at most; the shader saturates, so pools of light are painted into the ground as well). Creatures may stand on ground below 0 (`enemies.js`). `rule.lootAt(p)`: where a thing that drops comes to lie (nothing goes down the shaft). `block()` in props_pit.js closes its back unless `wall: true`: free-standing stones were open behind.
- **Terrain that goes down by y alone.** The way down was first by the nearest place along the line: that makes a step inside every bend.
- **Unseen walls** of a round hall are `arc()` pieces between its openings. A full round reaches into the ways through, and side walls end to end along a ramp must overlap or you can leave the map.
- **Checked.** Bot at 3.5 kills a second: cleared in 587 s, 2,523 kills, nobody under the ground, knots at 238, 454 and 552 s. Pockets only slivers; floats: the headframe over the shaft, the shaft's own wall. 0.17 to 1.16M triangles. Co-op: bays, wall, cages, door and worm the same on both machines; a guest's shots drop a cage. Not checked: how it sounds, and the real frame rate.
- Sounds: pack `hill` (`tools/sfx/sounds_k.py`), bed `S_AmbMine`. Tests: `tests/ch4/`. The old mine and its gas are out (`retired/dest_mine.js`, `rules_gas_mine.js`).

## 493. The Great Rootworm carved afresh (2026-12-25; level 16, and the boss of level 17)
The user, 17:40: "The worm is not up to par with our graphic standard." It was flat slabs with no grain, strung ring by ring. Now one body on bones, made with the carving kit (NOTES 487): `tools/blender/beh_worm.py` -> `public/beh_worm.json` (28,749 corners, 47,700 triangles, 1.4 MB).
- **What it is.** A dark skin that bends; saddles of bark over its back, each on its own ring, with a thorn; four roots along each flank from end to end; a pale belly in broad scutes; a collar of long plates; and a head to dig with: a hooked beak with three ridges, two jaws that close from the sides, a gullet with teeth and tongues, three eyes a side under a brow. Moss, brackets and the Blight's own red caps grow on it.
- **As long as you like, from one file.** Rings 4 to 9 are periodic (the roots' wave repeats over them): `loadRig('worm', 2)` lays them end to end again (`longer()` in rigged.js; `points.rep`, `points.runs`). 14, 20 or 26 rings.
- **`WormBody`** (worm.js): `rep`, `s`; `open` 0 to 1 opens beak and jaws, `out` puts the tongues out; `S` keeps which way its side was at each place on the way it came. Eyes look at whoever is near; the light in its sides runs down it. Beads (`eye`, `bead`), not part of the mesh, since that has no glow of its own.
- When it is beaten off it no longer vanishes: it goes on over and down, twice as fast (`flee`).
- **Lesson: anything that gets as close as a boss does has to be carved from the start.** Boxes with bevels were good enough for props, not for this.
- Studio: `SRC=tools/look/worm.js python3 tools/look/look.py OUT.jpg rear '{"open":1}' cave 'views' ...`; for props `SRC=tools/look/props.js` (a list of pieces and where they stand); light `cave`.

## 489. Models carved instead of kneaded, batch 2: the toad, the pike, the Sisters, the horde, the great roots (2026-12-25, a helper's work)
Levels 1 to 15 looked through for what else looks like playdough (the list, worst first: `/home/claude/out_clay/SURVEY.md`), and the worst of it made again. Bones, joints, measures, hit shapes and moves as they were.
- **Grandfather Toad, the old pike, both Graft Sisters** (`beh_toad.py`, `beh_pike.py`, `beh_sister.py`), carved with the kit of 487. The toad: thick hide with a hem over rolls of belly, spots with an edge. The pike: scales, bars, gill covers, a real mouth, fins that are sheets between rays. Wither: a mask broken in pieces, ribs and hands of bone, torn bark on hoops of bone. Bloom: a china doll's face with a puppet's jaw, petals with a fold and a pale lip, leaves laid like an artichoke's, boughs and real blossom. Their six legs are planes now too (`K.leg`).
- **The kit** has more in it: `shard`, `sheet(one=True)`, `mark`, `of`, `lit=` on every piece, materials SKIN, SCALE, PETAL (`LX_CARVE` 13 to 15 in render.js). A json with `two: 1` is drawn two-sided (rigged.js): petals are one face each.
- **The horde: `tools/blender/hew.py`.** `leg()` and `arm()` with the same calls as in hum.py, but roots bound round a dark core, bark in slabs, knuckles, claws; `mug()`, a face out of blocks. Rotcap, Bracketback, Puffball and Shelfshield are hewn whole; Inkcap, Shrieker, Sporeling and Golden Truffle have the new limbs. `bkit.FAR`: a piece says itself what it is from far away. The body's width and the creature's height are what the hit shape is taken from: they are the same to within about 2%.
- **Roots built in code: `G.tube(..., { hew: { tw, un, k } })`** (propkit.js): flat sides with an edge between them instead of a hose. Used in `greatRoot` (every root wall, arch, door and road root of chapter 1), the Keep's arm and hand, the root knots of the Wards, the Crown's boughs, ring, seam and cord, the Humming Oak's ledge, the roots over the stag's feet and up the trunk. A shape without `hew` comes out exactly as before.
- **Left over from 487**: sprays of leaf round the Old Ones' crowns (the birch weeps); the Keepbreaker's shoulder roots bend with the arm, and nothing on his arms is black when they are up.
- **Size**: `blight.json` is 0.4 MB smaller zipped, so every level loads less than before; the Sisters' level is up 0.17 MB for them. Bending a model takes as long as before or less (Wither 0.36 ms, was 0.30).

## 494. The arrow that says which way is out is a small tick now (2026-12-25)
"can we make the arrow that shows where to dodge an attack more subtle? it's too large and distracting." It was 74 by 75 with a thick dark edge, filled up as the blow came, and shook at the
end. Now (hud_play.js `drawWay`): one open tick, 40 by 14, a line of 4.8 with a faint dark one behind it, 86 out from the sight; pale at first, orange as the blow comes; no filling, no shaking.
"Jump" is two of them under the sight. When it shows and where it points is as before (danger.js).

## 495a. The ammo boxes of Copperdeep (2026-12-25)
Player: "the ammo boxes on copperdeep mine are covered and arent able to be used". Three of the four stood inside things: in an ore tub, in a stack of timber, in the rock.
- `ch4_mine.js` spots: (-1150, -12780) beside the tubs in the upper gallery, (2400, -4900) before the timber in the great shaft, (1400, 1100) by the big door down.
- New check `tests/ch4/things.py DIST KEYS`: for whatever can be used in a level, from how many of 12 places round it a gnome can stand (on the walking grid) and see it. Fewer than 5 is marked ***. Reedwick's third and fourth box lie under water until it falls: right as they are. In CHECKLIST.md from now on.

## 491. The Training Yard (clothing helper, batch 3)
One idea: a knight of the Big Folk dropped his arms in the hollow, and Old Hobnail drills gnomes among them. Helm = his hut, dagger = the gate, gauntlet and lance = the frame three targets swing from, arrows = the pennants of the classes, shield = backstop of the Firing Range.
- `src/props_yard.js` holds every shape, made with `toys.js` at a tenth of the size; `made(key, fn)` gives the pair for `world.Shape`. A shape may bring its own LOD (`build()` returning `lod: [[from cm, cell], ...]`).
- `map_village.js`: ring `YARD_R` 520. `avoid.push([x, y, 600])` stays: changing it re-rolls the village's planting. `village_life.js` `yard()`/`yardTick()`: swinging targets and the toadstool that runs and ducks; both stop when nobody is within 3200. `village_signs.js` kind `'score'`: the board with your class levels, redrawn in `village.enter()`.
- Its page: `renderVariants` in `village_ui.js`, styles in `gk.js`: classes on boards down the left, one ability's sheet in the middle, the moving picture and the class on the right; nothing scrolls at 1280x720 to 2560x1440. Sizes go by container queries on `.yd`.
- Art: `tools/menu_art/yard.json`, `scenes.py yard`, `people.py`. The ten class portraits were made again with the new hands and boots.
- 459 draw calls against 433, 1.62M triangles against 1.48M, averaged over 12 views.

## 495. The Keepbreaker, livelier (2026-12-25)
Player: "He did his charge attack 8 times, stomped around a few times and threw rocks 4 times. It was quite boring. He does need to be sped up a bit... We need to make this fight more interesting". The reason: when he was made smaller his reach went with it, and from any distance only the walk, the charge and the throw were left.
- `keepbreaker.js`: pauses 0.5/0.38/0.28 s, moves 2/10/20% quicker by act, steps 0.42/0.38 s. HEALTH UNCHANGED.
- New: `m_leap` (out of the squat, over the court, down where you are: out of reach only, at most every 12/9 s), `m_guns` + `m_ball` (down on his knuckles, the guns on his tower fire at you, one after another or in a line across), `m_clap` (both hands together where you stand). Whatever brings him to you (walk, charge, leap) is followed by a blow at once. The charge comes at most every 24 s. He remembers his last three moves.
- Test player: 218 s, 1.2 hits and 47 damage a minute before; 222 s, 2.3 and 110 now; 14 different moves instead of 8, no one of them more than one in seven.

## 496. The Graft Sisters: the spin, the briar, the buds (2026-12-25)
Player: "the animation for the grafted sisters spin attack needs to be a lot better", "the floor attack with the flowers should lowered so it's able to be jumped above, same with the bone version", "the time for killing the bulbs needs to be increased by a few seconds".
- `m_spin`: they wind themselves up the wrong way round, a claw each goes into the floor, and they let go. One arm of each scythes along the floor, the other is flung up, bodies lean out, gowns stand out, ribbons of claw marks behind every hand (`Swish`), petals and ash; then hands down to brake, past it and back. Only the two low arms hurt. FOUR ARMS A QUARTER TURN APART COULD NOT ALL BE JUMPED (one every 0.86 s, a jump takes 1.05): now two, half a turn apart, one every 1.3 s, and the turning itself is a third faster.
- `briarLow`, `boneLow` (props_graft.js): under 90 high; `LOWH` 85. `m_briar` and `m_wheel` are yellow, and `this.bar` says when the next one comes, so the marks under the sight come at the right moment. What Wither reaps (`m_reap`) stays tall.
- Buds: `reapT` 13 (was 9).
- `beh.js Mark`: one with a long tail stays to be seen until it stops hurting.

## 497. How the fight on the Crown ends (2026-12-25)
Player, with a picture: "this looks corny. the deer has his nose pressed against the tree and hes just standing there and the faces on the trees are made poorly".
- `tools/blender/beh_twins.py` -> `public/beh_twins.json`: the Sisters' tree, carved with the kit: two trunks grown into each other, a face asleep in the wood of each (lids, lashes, brow, a bevelled nose, lips), Bloom's in waves of hair with a wreath of blossom, Wither's long and straight with the first flowers she ever had; a plait of both their hair between them; hand in hand. `points.heads` says where the blossom sits (`twinCrown` in props_crown.js).
- `src/crown_end.js`: `SisterTree` (they breathe) and `Hart`. He comes down the moonlight at a run, walks the last of it, puts his nose to them till they glow; starts back when they burst into blossom; looks up at it; comes round and goes down on one knee to you; and then goes about grazing, and lifts his head to see who is there, for as long as you stay.
- `boss_stag.js`: a real walk (`amble`, `STRIDE`: feet stay where they are put), and `touch start gaze bow graze see`.
- What the Sisters leave lies in front of the tree (`lootAt`, now asked of a Behemoth's fight as well). No red splashes when a Behemoth dies: its end is the fight's own to show.

## 498. Hunter's Antlers (2026-12-25)
Player: "hunters antlers arent properly attached to the shoulder pads". They were twigs in a cup on the side of the pad. Now a shed antler lies across the hide, burr at the front, laced down twice through eyelets, and rises only outside the brim; fur round the edge of the pad.

## 499 — Every class ability looked at up close, and most of them made again (2026-12-25)
The user: "Please review each class spells and abilities. some are quite bad in modeling or effects. (owl for sniper/engineer turrets are an example)". Looks and effects only: no damage number, time or cooldown was changed.
- **Things of brass, wood and cloth** (new `src/gear_models.js`): the Sniper's owl (two tones, feather by feather, wings that fold and beat, a brass collar), the Engineer's shoulder turret (a boiler under a gnome's hat with a dial whose needle shows the time left), the Gunner's sentry (five turning barrels on a tripod), the Tesla coil's arm, the repair drone, mines, the mortar's shells, bombs, bomblets, the fire bottle, the buzz saws, the ammo crate, the Sniper's flying machine (you sit in the gunner's seat, gun in view) and the Bomber's airship. Each has an `idle(dt, t)` so that it also moves on a partner's screen.
- **Effects drawn by shaders** (new `src/spell_fx.js`): comets and fireballs of every element, the bubble (rings run out from where it is hit), thunderhead, ball lightning, the sky ray, the rift, Haymaker's bow, forked lightning (`Bolts`), Prism Beams (two real rays from the hands; they were not visible at all), ground on fire (`groundFire`: tongues of it running over the floor, drawn under the marks of what is about to hit you, thinner the wider it is).
- **The blast on Q** (new `src/wave.js`): a torn wavefront and a fan over the ground, in place of a band of puffs, a glow cut off by the ground and black cracks.
- `fx.js`: explosions are one close cluster round a middle ball that cools from its edges in (they were separate "fried eggs" with white middles and leopard spots); smoke is lighter; cold colours stay cold; ordinary flames all have the same gold and orange; a big glow is drawn nearer by its own size, so the ground no longer cuts it off in a straight line.
- **Flights and moves**: the owl keeps ahead of you and to one side, banks, looks at enemies and now and then at you, folds for the dive and leaves claw marks. Prism Beams: both hands held out wide. The barrel glows from the muzzle back while Unload lasts.
- **Fixed on the way**: partners never saw the Mage's fire, bubble or storm, and saw the Engineer's turret where the Gunner's sentry stood; the satchel's Sticky Fire (and every fire grenade) burned in mid air at the height of the blast, now it lies on the floor and burns steadily; frag and cluster blasts were neon green.
- **Before the first cast**: `Game.warmSpells` builds the class's models and shaders when the class is known (1 to 34 ms), so the first cast does not stutter.
- **Looked at**: all 105 forms of the 35 abilities and 21 alterations in the Training Yard's preview (`/tmp/w20/ab.sh`, sheets), sentry and turrets on the King's Road, nine abilities from a partner's screen (`tests/coop_abilities.py`), blasts in four colours at five moments. No page errors.
- **Not checked**: frame rate in a real fight, sound.

## 492. Glimmer Caves made new (level 17), and the Great Rootworm in the open (finished 2026-12-26, after 493 to 499)
Files: `ch4_glim.js` + `props_glim.js` (the place), `rules_glim.js` (what happens), `lightroad.js` (the light), `growth.js` (the crystal that grows), `boss_worm.js` + `wormbody.js` (him), `tools/sfx/sounds_l.py` (16 sounds and the bed). Retired: `dest_caves.js`, `dest_props_cave.js`, the rule `Prisms`.
- **The place.** In by the tunnel the worm left in Copperdeep. Long ago the gnomes led daylight down here, from crystal to crystal. A blue cave with a hole in its roof; a rose one with crystal beams across it; a geode, and in its far wall the door of the Old Hold, with a king's face on it. 28,600 long, three round floors of 7,500 across.
- **The light** (the main idea): seven great crystals in brass mounts hand one ray on. Roots of the Blight hold all but the first; clearing the horde and shooting the knot frees the next. A crystal fills with what dies round it; shoot it when it is full, and its light goes once round the cave and burns what it passes. In the level bot's hands that was 14% of the kills, the rose combs another 10%.
- **The crystal that grows** (second cave): a line lights up in the floor, and a comb comes up out of it: a wall for a while, and when it is shot, a blast away from you.
- **The worm goes through** once in the first cave, wall to wall, and in the geode he stays.
- **The Great Rootworm** (moved here from level 18, all of him on the floor, his neck up like a cobra's). Snap (one to four, each aimed a little further ahead of you or less), spit (combs that stand where they land), coil (a ring round you, then into the middle of it), gulp (draws you in, and swallows the horde and spits it out again), hunt (after you, biting, a little faster than you run, but he turns badly), tail, and out through one wall and in by another; what lived in his tunnels comes out after him. His throat takes half as much again; the light takes a twentieth of him, a comb going off in his side half that. He goes through his own crystal. No charge that leaves him winded, no phase of being shot at, no rings. While he lives, crystal shuts the way back once everybody is in there with him.
- **His end**: the last crystal turns its light on him; he goes to crystal from the breast on, and to pieces from the tail; then the light opens the door.
- `Enemy.spotTo(p)` (enemies.js): the part of a creature nearest to a place. Blasts, melee, the Q spells and `Spellbook.near` ask it, so a blast beside a long body hits it.
- The worm's belly has a skin under its scutes now (it was a black hole when he bent back); also in Copperdeep.
- `floats.py` counts only the level's own pieces (the far scenery of the Halt reaches in behind the rock).
- **Checklist** (CHECKLIST.md): 1 boxes 12/12, in the air 0 (a tuft of grass 9 units), clip 11 of 8,710. 2 half the floor is more than 4 m from anything. 3 slide 1 of 60 (2 units a second), reach, snag 0.4%; nooks filled with crystal. 4 new. 5 yes. 6 85 to 90 alive, 43 to 49 near. 7 yes. 9 yes. 10 to 15 above; every blow is marked. 16 bots: one that ignores the marks is hurt 500 a minute, one that follows the arrow 450, one that sees every mark hardly at all; 150 to 260 s for him at health 22. 18 carved. 21 "Clear the horde", then "Shoot the glowing knot on the crystal". 24 at most 503 draws and 694,000 triangles, 4.4 to 5.6 ms of game a frame with 90 to 100 alive on the test machine, his body 0.5 ms. 25 two machines agree through the whole level, the fight and the end (`tests/ch4/coop_glim.py`). 26 the card is new; the map picture waits for the rest of the chapter.
- Not checked: frame rate on a real graphics card, how it feels, how the sounds sound.

## 500. The Gunner's description (2026-12-25)
The user: "the description for the gunner class when making a gnome isnt accurate". It said "Two guns and four support spells": every class carries two guns, and none of his four spells is a support spell. Now: "Bonus damage on every shot, a turret, and a gun in each hand." (classes.js `blurb`: also in the lobby and when a class opens). The other six read again: they are right.

## 502. Co-op: 30% more enemies a player, not 60% (2026-12-25 23:38)
The user: "reduce it to 30% more per player joined instead of 60%". One number now, `COOP` in data.js (0.3), for the whole horde (descent.js, was 0.6), how many are out at once (game.js capNow, was 0.5), how fast they come (tickRound, was 0.6) and the bursts of a rule (rules.js size, was 0.4). Boss health is as it was: 100% more a player. Glimmer Caves: 2,429 alone, 3,157 with two, 3,886 with three.

## 501. The Old Hold made new (level 18, 2026-12-26)
Files: `ch4_hold.js` + `props_kings.js` (the place), `rules_hold.js` (what happens), `men.js` (the stone men), `stonekings.js` (the two who play), `stone.js` (loads what is carved), `tools/blender/stone.py` + `hold_men.py` (twelve carved pieces, `public/beh_*.json`: man hare king elder0 elder1 player post spout coin tomb manroots playerroots), `tools/sfx/sounds_m.py` (16 sounds and the bed). Retired: `dest_hold.js`, the rule `Gates`. The plan is in HOLD.md.
- **The idea.** Two stone kings as high as houses have played King's Table here for a thousand years, and the men still move when they are hit. The Blight has the red king; it has tied the ivory king's hand, so his men are yours to move.
- **Three halls**, each lower than the last, one straight way: the gate hall (a floor of 7 x 11 squares, ten kings along the walls with bowls and staffs of fire, pillars that are faces with plaited beards), the strong room (round, hills of gold, faces in the wall that pour coins), the King's Table (9 x 9 squares, the two kings in their niches, galleries over it).
- **Shoot a stone guard**: he slides away from you over whatever is in his way, till another man or the edge stops him. Where he would go is laid over the floor when you aim at him, and a pale ghost of him stands where he would stop. A few seconds later the floor lets him down and puts him up on his own square. **Shoot a stone hare**: it leaps onto the thickest of the horde. **The red guards** slide at you along your own row; the row is marked first.
- **What stands in the way goes in a big way**: the great guard, loose, slides the length of the hall and through the oak doors; the great coin rolls off along its groove; the ivory king, his hand loose, points: his stone king glides off the board, the red men go to dust one after the other, the door with two sleeping kings carved on it opens, and he goes down the stair and waits under an arch full of cold light (level 19).
- **The horde** digs itself out of the gold, and comes over the rails of the galleries.
- **The day** that was led down in level 17 comes in behind you and goes on through each door you open.
- Materials STONE and BRASS in the carving kit's shader (render.js 16, 17; carve.py).
- `rigged.js fetchAhead(key)`: what a level is made of or fought with is fetched while the level is still being picked.
- **Checklist**: 1 boxes 9/9, 9/9, 12/12, 12/12; in the air only what leans behind a wall; no dead corner; clip 10 of 11,882. 2 68% of the floor is more than 4 m from anything, 35% more than 7. 3 slide 3 of 60 (2.7 units a second), reach, snag 0.05%. A stone man who comes down, slides into or comes up under a player puts him to one side. 4 new. 5 yes: the men are hit by the same shots. 6 110 alive on average; the kiting bot: 563 s at 3.5 kills a second, 2,891 kills, a third of them by the stone men (9.8 a slide, 5.5 a leap, the red ones 3.7), hit by red guards 5 times. 7 yes. 8 doors, coin and red men looked at. 9 yes. 21 to 23 yes. 24 2.6 ms of game a frame, 0.5 to 1.6M triangles, 160 to 540 draws (the shadows with them), 57 ms to build. 25 the same on both machines to the end, and a guest moves the men too; joining late works. 26 the card is new; the map picture comes when the chapter is done.
- Found while checking: the guide on the floor was two units wide and never to be seen; the tomb door's kings were flat cut-outs and are carved now; behind that door was a black hole with bright squares in it, now there is the stair.
- Not checked: frame rate on a real graphics card, how it feels, how the sounds sound.

## 503. The Catacombs made new (level 19), and Old Mouldwarp (2026-12-26)
Files: `ch4_tomb.js` + `props_tomb.js` (the place), `rules_tomb.js` (what happens), `crowns.js` (the three crowns), `sexton.js` (him on his way down), `tombworks.js` (water, the two gates, censers, open graves, coffins), `boss_mole.js` + `boss_mole_ai.js` (him), `tools/blender/tomb_kings.py` + `beh_mole.py` (`public/beh_mole, first, warden, sarco, censer, skull .json`), `tools/sfx/sounds_n.py` (29 sounds in `pk_tomb.mp3` and the bed). Retired: `dest_cata.js`, `dest_props_cata.js`, the rule `Risers`. The plan is in TOMB.md.
- **The place.** One round well, 18,000 across under a dome, two terraces and the bottom, with a stair between each; its wall is graves all the way up. In the middle the First King as high as the well is deep, his sword stuck in the drain. You see where you will end from the first step.
- **The idea.** Old Mouldwarp, sexton of the Old Hold, a mole with a coat of coffin cloth, robs the three kings' tombs for their crowns, one ahead of you. While a tomb is near, one of the horde gets up with its crown on: shoot him, pick it up, and what it does is yours for 20 seconds. The Thorn Crown: spikes of briar come up under whoever is near. The Storm Crown: lightning where you look. The Sword Crown: seven swords of light hang about you and fly at what you look at. A medal over the abilities shows which and how long; one crown to a player.
- **Censers** on chains from the dome: shoot one and it swings through the horde.
- **The gates.** At the end of the first terrace a wall of bones that pours down the stair; at the end of the second two stone wardens with crossed swords, who lift them. What opens each is the horde down and the knot shot, and Mouldwarp comes up at the tomb in between and goes off with the crown.
- **Old Mouldwarp** (boss, all three crowns on his hat). Spade (one to three swings, or down on you), rake (claws), sack (what he stole, shot about him), coffin (stood on end and kicked along a lane), lamp (puts it on a pole and beats with it), fling (earth in clods), grave (digs one where you are: it falls in, and it is a hole in the water for 17 seconds), down into the floor and out of a grave, and each crown's own blow. He loses a crown at two thirds and at one third, and you can wear it. The star on his nose takes half as much again. He never stands about winded, no phase of being shot at, no rings, nobody else in the pit unless he calls them.
- **His end**: he falls, the crowns go to the First King and are one, of light; his eyes open, he pulls his sword out of the drain and the water runs away: down there is level 20.
- **Dust, everywhere in the game**: it was rows of pale round balls. It has the colour of what it comes from, is torn at its edges from the start, and light goes through it (`fx.js dust`, `fxsolid.js`: the soft kind is no longer shaded like a ball). Smoke with it.
- The old pike of level 7 has gill covers (`beh_pike.json`).
- **Checklist**: 1 boxes 11 or 12 of 12 at all five; in the air only pieces of the terrace's edge, which the wall carries; no dead corner, no narrow one; clip 1 of 11,192. 2 73% of the floor is more than 4 m from anything, half of it more than 7. 3 slide 3 of 60 (2.6 units a second), reach, snag 0.06%. 4 new. 5 yes: the crown comes to you in the fight, and works by itself. 6 103 alive on average; kiting bot 665 s at 3.5 kills a second, 3,042 kills, 18% by crowns, 19% by censers, nobody stuck. 7 yes. 8 bones, swords and leaves looked at. 9 yes. 10 to 15 as above; every blow is marked, no move twice running. 16 the shooting bot needs 139 and 146 s at health 17 (the worm 142 and 148), hurt 27 to 78 a minute. 17 no Behemoth. 18 carved. 21 to 23 yes. 24 2.75 ms of game a frame with 103 alive on the test machine, 284 to 557 draws, 0.7 to 1.8M triangles, 80 ms to get in. 25 two machines agree through crowns, censers, gates, the fight and the end, and joining late works (`tests/ch4/coop_tomb.py`). 26 the card is new; the map picture comes when the chapter is done.
- Not checked: frame rate on a real graphics card, how it feels, how the sounds sound.

## 504. Old Mouldwarp looks like a mole (2026-12-26 02:28)
The user, with a picture of him: "is this supposed to be a mole?" He was a star-nosed mole: right, and no use, for hardly anybody knows one. Made again from the neck up and all over his fur; the fight, his bones, his health and his moves are as they were.
- **Head**: a long pointed snout, a big pink nose with two nostrils (a bone of its own, so that he sniffs), long whiskers, small round glasses with a small sleepy eye behind each, grey eyebrows. The 22 feelers and their 44 bones are gone (`mole_rig.js`).
- **Fur**: short dark velvet. It was locks in rows, each over the next, which looked like shingles or a pine cone. Now broad flat planes with a fine grain, a few low wisps where one ends, silver on the belly.
- **Hands**: claws a third narrower and spread, so that a fist on the spade shows five claws (it was one yellow-and-pink lump).
- The coat is brown wool (it was as dark as his fur), its buttons brass (bone ones with two holes looked like eyes).
- His nose is still the soft part of him; what can be hit there is his whole snout now.
- `MODEL_LOOK.md`: an animal has to be known at a glance; short fur is planes, not locks.
- Looked at: from four sides, four moves on film, on his back, in the level. The level's card was taken again.

## 505. The Drowned Cistern made new (level 20), and the Leviathan (2026-12-26). Chapter 4 is done
Plan: `CISTERN.md`. The water out of the First King's well (level 19) runs down here. The old kings kept a blind white cave salamander in their cistern and rang a bell when it was dinner time; nobody has rung for a thousand years. **It is blind, it goes by sound, and it comes to a bell.** Out went the old one: `bell.js`, `beh_bell.json`, `beh_bell.py`, the old hall in `dest_behemoth.js` (only `buildPit` is left there).
- **The place** (`ch4_cistern.js`, `props_cistern.js`, `cistern_stone.py`): one hall 11,800 square under 25 brick vaults, 16 pillars on carved gnome heads (upright, on the crown, on an ear), capitals like water lilies; the First King's drain over the middle with the last of the water falling through it on to the great bell; four dinner bells on chains, a stone hat at the other end of each; spouts with faces, a water wheel, the feeding pier, the stair you came by, the sluice gate. Water a hand deep (`cisternworks.js` Water: it mirrors the stars, the pillars and the beast). Glow-worms on the vault like stars (`Dark`): they go out round the beast when it crawls there, and every noise runs through them as a wave of light.
- **The Leviathan** (`leviathan.js`, `levi.js`, `levi_rig.js`, `beh_levi.py`): 5,700 long, no eyes, six red gills that stand up when it hears something, limestone spikes and nightshade on its back, a bronze collar with a bell. Hurt everywhere, all the time; the gills take 1.4 times. Alone in there. HP 5.1.
  - It aims at where it last heard you: a shot, or running feet near its head. Quiet for 3.5 s: it clicks, and knows where everybody is.
  - Floor: bite (2 to 4, the later ones quicker), slap (hand over hand), whip and sweep (tail; the sweep is jumped), slide (the length of the hall and up the wall), jet, song (the water stands up in patterns; behind a pillar it lies still), fell (winds itself round a pillar and pulls it over). Above: climb, creep, drop (all of it on top of you), hang (swinging like a clapper).
  - The heavy blows shake spikes loose from the vault (`shake`), at most every 3, 2.2, 1.6 s. Nothing hangs over the middle once that is open.
  - **The dinner bells are the player's**: shoot one and it breaks off, goes there, bites the bell, and the stone hat comes down on its head (2.8% of its health). It only guesses where you are for 6 s; it will not hear a bell for 14; the bell is back after 23.
  - Two thirds: the vault over the middle comes down, day comes in. One third: it tears down the great bell and has it by the chain in its mouth: slam, whirl, bowl.
  - Its end: the great bell goes down its throat and rings in there; it hiccups; the sluice gate gives, the water goes out, and behind it is a grey morning with spores in it (chapter 5).
- **Found late**: the whirling bell went round about 530 further out than its red mark said, and through the feet of the pillars and its own back (the bots took 9 hits of 70 a fight from it, on ground that was not marked). It is thrown like a hammer now: low before it, up over its own back behind; the mark is the half circle where it is low; only in the middle of the nave, where there is room; it comes from the far side so that you are before it, and lets fly at the end.
- The stain of the Blight on stone is a level's own choice now (`air.creep` in dest.js; 0.3 here, by depth it would be 0.6).
- The back piece Leviathan Fin has its colours (white and red).
- **Numbers** (same bot, 0.4 s of reaction, `tests/behemoth/b2.sh`): fight 5:09 and 5:26, damage 202 and 185 a minute, no death. The Hive Mind 296, the Graft Sisters 334 (most of it hands out of the floor), 5:06 and 5:57. With no reaction time: 40 to 97; the Keepbreaker 33, the Sisters 180, the Hive Mind 215.
- **Two and three players** (`tests/behemoth/coop_levi.py`): same acts, moves, fallen pillars, bells, the great bell, one who comes late, the end of the level on all of them; its neck at most 210 apart in mid-run, 0 when it stands.
- **Checklist**: 1 boxes 12/12 at all three, in the air 0 (the two boats float in the water), clip 14 of 8,624. 2 69% of the floor is more than 4 m from anything, 38% more than 7; the ways are 2,000 to 3,000 wide; no dead corner bigger than a square metre. 3 slide 4 of 60 (2.4 units a second), reach, snag 0.07%. A coil that shuts round you puts you out of it. 4 new. 5 the bells help the shooting. 6, 8 nothing but the beast; pillars break in drums and roll. 7 it follows from 19 and opens on 21. 9 looked. 10 no. 11 no rings, nothing above 31 a fight but the spikes. 12 head at 300 to 700, up to 1,100 when it rears; the vault asks for a look up, and the mark is on the floor. 13 drawn by weight, the last three weigh less. 14 every one, and now the whirl too. 15 ways are laid round the pillars. 16 numbers above. 17 yes. 18 to 20 looked at from close. 21 `levels.js`, `content.json` new. 22, 23 `words.mjs`. 24 the fight 0.61 ms, the whole step 1.1 ms, about 240 draw calls and 450,000 triangles a frame, 52 ms to get in. 25 yes. 26 card new; the map picture's row for 16 to 20 comes next.
- Not checked: frame rate on a real graphics card, how it feels, how the sounds sound.

## 506. The Bottom of the Garden (level 21), made new (2026-12-26). Chapter 5 begins
Plan: `CH5.md`. The Leviathan's water runs out of the kings' cistern down an old brick culvert, and that comes out in the Big Folk's garden, let go for years. From here on everything stands at its own size (13.3 units are a centimetre). Keys: `sporefall`. Out went Sporefall Wood (`dest_sporefall.js`, the rule Bursters).
- **The place** (`ch5_garden.js`, `props_plot.js`): out of the culvert along its brook into long grass as high as houses, in a white mist with spores coming down like snow; the garden fork with a look-out on it, the watering can and four flower pots somebody lives in, the wheelbarrow, cabbages and their labels, dandelions, daisies, docks, clover, nettles; then the glasshouse with its tomatoes, benches, butt and trug; then the yard with the burning glass, the compost heap in its bay, the hedge and the wicket gate, and behind that the croquet lawn and the house (level 22).
- **The long grass** (`sward.js`): 1,300 tufts, one instance each. It gives way to whatever walks in it (you see the tips move), and what is shot, struck or blown up is mown; the tops go over, it grows again after half a minute. Everybody mows for himself and tells the others. Whoever stands in it sees through what is right before his face. Far tiles are drawn with fewer cuts (490k triangles down to 200k).
- **The glasshouse** (`glasshouse.js`): every pane can be shot out; those of the roof come down on whatever is under them (a ring on the floor a second before). Tomatoes as big as cannon balls hang on their strings. Part of the horde comes in over the brick by the sides.
- **The burning glass** (`plotworks.js`): stand on the step (the sun on it is lit while the sun is out: 12 s out, 7 s behind a cloud) and look at them; it burns about eight a second where they are thick. It can burn the last knot too. The handle points up: hanging down it stood right in the way of whoever aimed.
- **The heap**: three burrows the horde comes out of; at the end it goes up in flames, falls in, and the gate opens. **The robin** is always a little way ahead, and sings when the sun comes out.
- **The mist goes with the horde**: white at the start, blue sky in the yard, full sun at the end (`env.mood`).
- **Strain 5, blue mould** (`blight.js`, `AIR.strain` from dest.js): pale blue caps, yellow eyes. For the whole chapter.
- New here for all: a golden one that gets away counts as gone (`game.enemyEscaped`: he was still among those "left"). `AT` of a last knot must stay under 1.
- The horde's own kind here (Hollow Husk) leaves two little ones when it dies, so the level holds 2,270 instead of 2,840 (`horde: 1`), with the little ones about 3,500 kills.
- **The title**: its green shots were in Sporefall Wood and its blue ones in the old garden; now the Sleeping Wood and the Moonlit Crown.
- **Checklist**: 1 boxes 12, 9, 12, 12 of 12; in the air only a board over the brook (30 units) and tree tops behind the wall; clip 17 of 9,174, all leaves. 2 60% of the floor is more than 4 m from anything, 25% more than 7; clearings 2,300 to 3,400 across; no dead corner over 3 square metres. 3 slide 0 of 60, reach nothing lost, snag 1.1% (nettles along the walls). 4 new. 5 yes: grass, glass and lens all come of shooting or aiming. 6 103 to 136 alive on average, 85 to 115 of them within 1,500; 80% of the first lot come out of the grass; bot at 6 kills a second: knots at 202, 370 and 443 s, clear at 477 s, 3,473 kills, 86 by glass, 792 by the lens, nobody stuck. 7 it follows from 20 and opens on 22. 8 the heap burns down, panes in pieces. 9 looked. 10 to 17 no boss. 18 mould in rings with fuzz, seed heads, clods, all cut in planes. 19 gravel, cobbles and daisies are pieces, not paint. 20 yes. 21 to 23 texts read again; hints only for the first half minute of each part. 24 5.8 ms a frame here with 120 alive, press 0.15 ms; 940k triangles from the start (from the yard back 930k), 133 ms to get in. 25 two players: grass, panes, tomatoes, doors, sun, lens, heap and gate the same on both. 26 the card is new; the map picture after chapter 5.
- Not checked: frame rate on a real graphics card, how it feels, how the sounds sound.

## 507. The Dragon's Hoard (level 22), made new (2026-12-26). The Rot has a new theme: the dead dragon
The player (2026-12-26 09:53): "The rot should not be themed around what you wanted... this is a fantasy game and centering it off a family that didn't eat food is kinda dumb". The Big Folk's garden, lawn, kitchen, larder and dinner table are out (plans and the finished croquet lawn: `/home/claude/retired/`). Asked, and chosen by the player: **a dead dragon** for the whole chapter, and level 21 (the garden, NOTES 506) is to be replaced as well; it stays playable until then. Plans: `CH5.md` (the chapter), `HOARD.md` (this level). She came home to her treasure to die, and the Blight has been growing out of her ever since. Key: `abbey`. Out went the Withered Abbey (`dest_abbey.js`; its props are still used by chapter 1).
- **The place** (`ch5_hoard.js`, `props_hoard.js`, `props_dragon.js`): a crater full of gold in evening sun. In by a pass with a skin of wing hung over it; the robbers' camp, giant goblets, swords, a helmet, candlesticks, a king on four coins; her tail lies across; behind it a crown to walk round, a harp, a looking glass, a ship run up on the gold; her claw lies over the next way through; behind it her nest, rings standing in the gold, and her belly along the far end, torn, with her heartbeat showing red in the tear (`beat`, twice and a wait: it is to be seen from every level of the chapter). Her side with the folded wing runs along the right, her neck bones and skull along the left. Seven gnomes who came to rob her stand about, all gold.
- **The ground is coins** (`render.js` LX_COINS): three layers of single coins drawn in the shader, each with its tilt, rim, star and glint; one coin, one colour (what the ground's picture is at its middle), so gold goes over into mould coin by coin. Gold and cut stones have a shading of their own (LX_GOLD, corners of kind 3 and 4).
- **The great stones** (`balls.js`): twelve balls of jewel in bands of gold, as high as a gnome. Jump on one and it goes where you walk, 12 s, over whatever is in the way; through a ring it is faster and lasts longer. Everything can be shot from up there.
- **Mimics**: three chests. Shot, one opens for 9 s and takes them in with its tongue (reach 1,300), then it is a chest again for 14.
- **Gates** (`hoardworks.js`): her tail lifts to an arch, her claw opens finger by finger and tears what has grown between. A dead thing that still does as it is asked: the Blight had it tied by a knot.
- **Boss: the Gilded King** (`boss_gilt.js`, `boss_gilt_ai.js`, `beh_gilt.py`, carved, 53,000 faces). He sits on his coins when you come in. After the tail he is somewhere else whenever nobody looks. At the end he gets up: a stroke of his hammer sends a stone down a line and once off the edge (two and three of them later), a sweep at the height of your shins (jump), chop, rings out of the gold thrown at you, which stay where they land, the sceptre tossed like a tree trunk, a hop on to you; and he stands still for as long as you look at him. Two thirds: his legs crack loose and he walks. One third: his crown comes off, and what is in him comes up. Gold comes off him in plates and he is softer there; his head takes the most. Ride a stone into him: 1.2% of his health, 1.7% through a ring. HP 17.
- **The end**: he falls into pieces; one egg in the nest knocks, gets up and rolls into the tear, where it is warm (it is hatched in level 23).
- Marks on gold are deep red here (`fxmat.js`: an amber mark was not to be seen on a gold floor).
- **For all levels**: `game.unstick` leaves alone what is leaping in over an edge (`collides === false`): it had been put back outside, sank into the ground and was taken out; the first run lost 1,574 that way.
- **Sounds**: `sounds_q.py`, 45 of them in `pk_hoard.mp3`; the bed is wind over the crater, playing on the strings of the harp.
- **Cost**: the seven gold gnomes were 970,000 triangles (a dressed gnome is 150,000); now two sizes of each, 40,000 near and 9,000 from 1,900 on. All that is to be seen at the way in: 620,000. 3.0 to 5.7 ms of game a frame with 95 to 115 alive.
- **Checklist**: 1 boxes 12/12 at all four; in the air nothing but the wing, which lies on her side; clip 13 of 11,926. 2 the middle of every part is open, 7,000 to 10,000 across; no dead corner (four nooks were filled). 3 slide 0 of 60, reach nothing lost, snag 0.29%. 4 riding, mimics, a statue that moves unseen, tail and claw as gates: new. 5 you shoot while you ride, the chests are woken by shooting. 6 74 to 82 alive on average, 34 to 45 within 1,500; they come down the slope on the left, over her side on the right, out of the tear at the end; nobody stuck. 7 the chapter's heart; the egg leads to 23. 8 he falls in pieces, the knots fall and sink. 9 looked. 10, 11 none. 12 his face is at 380 to 450. 13 drawn by weight, never the same twice. 14 every one, in red. 15 he goes round rings and sceptre. 16 bots: 90 to 99 s with 49 to 57 stones into him. 17 not a Behemoth; the horde is dead before he gets up. 18 looked at from close, scales in planes with a bronze edge. 19 to 20 yes. 21 to 23 yes. 24 above; in in 166 ms. 25 `tests/hoard/coop_hoard.py`: stones, chest, tail, claw, king, his end, the egg the same on both. 26 card new; the map picture when chapter 5 is done.
- Bots (`tests/hoard/hbot.py`, 5 to 6 kills a second and riding): clear in 246 to 382 s, 2,687 to 3,700 kills, 515 to 1,937 of them by the stones, 32 to 51 by the chests.
- Not checked: frame rate on a real graphics card, how riding feels, how the sounds sound.

## 508. Four things the player found (2026-12-26, 12:13)
"Level 17's boss fight area doesnt have an ammo box. / Mage lightning cloud clips into your vision when you jump or look up sometimes. / Mage ult doesnt seem to hit objectives or bosses / I was using copperhead and it didnt seem that the poison was working. it might be helpful to indicate if a boss is bleeding or is poisoned or affecting by an element underneath the healthbar in an intuitive way"
- **Ammo**: two boxes in the worm's cave (`ch4_glim.js`, at -3020 and 3020, 7950). All 25 levels gone through: it was the only last part without one. New question 27 in `CHECKLIST.md`.
- **Fire, bleeding and poison did nothing at all to a Behemoth** (`enemies.js`): `update()` ended at `raidHeart` before it came to them, and cold never ran out again. Now `dots(dt)`, called for both. Measured: 0% of a bleed got through on all five before, 100% now. On hide it is not counted twice (a bleed is a share of what got through). It is seen at the part of the Behemoth nearest to you; poison drips green. Stacks know whether they are poison (`applyBleed(total, raw, ven)`, also over the wire).
- **What reaches out for what is near** (blasts, grenades, storms, melee, every spell) measured to `E.pos`, which in a Behemoth is its chest, and in a tall boss his belt: a fireball at the feet of the Keepbreaker, or a storm over it, reached nothing. Now every Behemoth has `E.near` (its limbs: `beh.js` nearCaps, `caps()` in keepbreaker.js, `form()` of the sisters, boxes for the Hive Mind) and every boss at least the outside of his body (`skinTo`). The Leviathan's own `near_` gave nothing back and threw without its second argument, so no spell ever touched it. `girth`: how much past that still counts.
- **The Mage** (`spellrun.js`): missiles aim at what of a boss lies under the crosshair (`spot`) and home in on the nearest part of it; a lit knot you aim at comes before anything else (`thing`), a storm strikes a knot under it, the prism beams too; missiles meet the level's own things (`strike`), and stop only at a knot. Wild Magic in 6 s: Keepbreaker 1 to 30 times the spell power, Hive Mind 15 to 30, Leviathan and sisters 28 to 31, the nine other bosses 14 to 33; a knot (9 creatures' health) goes in a second and a half.
- **The storm cloud** hangs higher, rides over your head when you jump (Storm Field), and thins out to nothing where it comes near your eyes (`spell_fx.js`, by a grain, no sorting).
- **Signs under a boss's bar** (`signs.js`): poison, bleeding, fire, cold, lightning, weakened. A ring runs out round each, a number says how many times over it is on, and the piece of the bar that what is on it will still take shows in its colour. Guests are told twice a second (`bs` in the state).
- Tests: `tests/boss508/` (mk_mage.py writes the steps; coop_signs.py).

## 509. Under the Wing (level 21), made new (2026-12-26). The garden of NOTES 506 is out
Chosen by the player for the whole chapter: the dead dragon; and "Replace it" for level 21. Plan: `WING.md`. Key `sporefall`. The garden's code, sounds and card are in `/home/claude/retired/garden506/` (`props_plot.js` stays: its mould is used here and in the hoard).
- **The place** (`ch5_wing.js`, `props_wing.js`): a valley of windmills, and her wing over all of it like a tent. In by the old kings' sluice, which runs into a brook; mills that wear hats, houses that are a gnome sitting under a hat too big for it, the kitemakers' yard, a mill a finger of hers came down on, a pond, dry walls, hay with hats, scales she shed, her thigh and her side with the spines along the far end. A few of her coins have rolled out by the way on (level 22).
- **The wing** (`wingshape.js` where everything of it is; `wingworks.js`): five webs of skin between six rays from the wrist, three fingers over the valley, the claw of the thumb in the ground. How far everywhere is from the next vein and the next hole is drawn once into a picture, so the skin is sharp from near by and costs one look (no noise per pixel but two octaves for the light). The sun comes through it: green at the bones, amber where it is thin; her heartbeat runs out along the veins every 3.3 s. 16 holes with a shaft of light under each. The roof is 1,300 to 2,900 high and nobody flies out through it (`map.ceil`).
- **You glide** (`gale.js` Air): a scrap of her skin on your back. Hold jump in the air: you sink 240 a second and go half as fast again as you run, with your gun in your hands; its rim shows along the top of your view. New hook in player.js, `G.air`.
- **Whirlwinds** (Whirls): six, two to a part, going round on their own ways by the level's clock. One carries you up under the roof; of the horde it takes up to five at a time, spins them and throws them out: 30% of their health, not the same one again for 8 s.
- **Parasols** (Parasols): a good half of the horde comes down through the holes under parasols of blue mould. Shoot the parasol, or hit the creature at all, and it falls: up to all of its health, by the height. For guests it is a flag in the state (net.js, bit 32).
- **How it goes** (`rules_wing.js`): two curtains of skin hang to the ground from the fingers and rip off when their knots go; the last knot is on the claw. Set piece: every 7 s the wing goes down, fills, and everything goes up with it, you as well. At the end she lets go: the wing gets up in five seconds, the mills begin to turn, twelve kites go up, and one sees the rest of her.
- **Sounds**: `sounds_r.py`, 24 in `pk_wing.mp3`, bed `S_AmbWing` (wind over leather, a mill far off, wooden chimes). The garden's 21 are gone.
- **Checklist**: 1 boxes 12/12, 12/12, 12/12, 9/9; in the air only the water lilies, on the water; clip 8 of 16,414, five of them in a jump. 2 58% of the ground has more than 4 m all round, no pocket without a way out; two tables moved and a reel, one house taken away by the portal. 3 slide 0 of 60, nothing out of reach, snag 0.05%. 4 gliding, whirlwinds that toss the horde, parasols, a roof that beats: new; neighbours are a lake and a hill of gold. 5 both hands stay on the gun; everything the wind does helps. 6 the same crowd as level 22 (94 and 136 alive in the first two parts there and here); nobody stuck. 7 out of the cistern's sluice, on to the hoard. 8 a knot goes with the skin it was on. 9 looked. 10 to 17 no boss. 18, 19 cut in planes; the skin has no texture to blur. 20 hats on everything. 21 to 23 read. 24 298 to 671 draw calls, 400,000 to 850,000 triangles without the horde; 3.9 to 5.4 ms of game a frame with 95 to 150 alive, of which this level's own share is under 7%; the wing getting up costs 2.2 ms a frame for 14 s; in by 0.1 s. 25 `tests/wing/coop_wing.py`: whirlwinds within 0.2 s of each other, a guest shoots parasols and knots, both go up with the wing, both see it rise. 26 card done, the map picture with the chapter. 27 four boxes, one or two to a part. 28 knots as everywhere.
- Bots (`tests/wing/wbot.py`): at 9 kills a second and gliding 391 s, 3,462 kills; at 6 kills 375 to 600 s.
- Not checked: frame rate on a real graphics card, how gliding feels, how the sounds sound.

## 510. The gnomes themselves: hands, beards, hats, clothes (2026-12-26, 13:48)
"Did the npcs in town get the visual upgrade? some of them still look a little like playdough and their hands are still blobs"
- **`src/carved.js` (new)**, for anything a gnome wears: `chisel()` takes a sheet of cloth (rows by columns) and cuts it into long flat facets with real edges between them, every stave split at heights of its own, the net a little askew so no two pieces come out alike; `Locks` lays hair: a lock is a keeled blade along a path, in rows like shingles, a plait is three strands going over and under. Skin stays round (`SMOOTH` in character.js). Normals in `lod.js` are kept finer so that the edges live at a distance.
- **Hair and beards** are locks now, all of them (11 styles, 11 beards and moustaches): curly ones hooks, plaits real plaits with a tie. Hats, sleeves, trousers, coats, jumpers are chiselled. 57 hats, 44 outfits, 16 pairs of gloves looked at on sheets (`tests/town/ward.py`).
- **Hands** (`openHand` in character.js): whoever holds nothing has the sculpted jointed hand of the casting arm (`casthand.js`), posed: `rest`, `half` (walking, pushing), `knee`, `hold` (closed round a handle; `holdBar` says where the handle goes), `show` (the gloves' and rings' pages). Gloves and rings go with it. `buildCharacter(look, { hands: [right, left] })` (the first is the gnome's own right); without it the hand is the fist that goes round a gun.
- **Who has them**: the 23 of the town, the player on the wardrobe's pages, a pistol at ease (the free hand), co-op partners in town (`net.js` builds them again when they go down), the gnomes in the levels (rams, winches, rescued ones), your statue at the gate.
- **Sitting** (`poseSit`): arms bend at the elbow, hands against the knees, a mug held by its handle, a tale told with both hands. The two at the inn sit on their toadstools (they sat in them). The one at the jetty stood on the water beyond its end: he sits on it now, with his feet over the edge. Tankards are staves and hoops and foam. The boat no longer has the brook inside it.
- **Light**: pale skin and white wool burnt out to flat white in the sun. `keepShape` (render.js) brings the brightest colours in under white; on all gnomes and on your own hands and sleeves in first person. In first person skin has no hard shine along its edge any more, and rounds off into a warmer shade.
- **Cost**: the town's gnomes 2.63 million triangles at their finest (2.71 before), going into town 0 to 10% longer.
- Seen on the title screen, for the review: drops of the Blight's sap that die near the camera look like spikes standing in the ground.

## 511. The Ribs (level 23), made new (2026-12-26). The Weeping Garden and its stone mourners are out
Plan: `RIBS.md`. Key `garden` (the key stays, so what players have unlocked stays). Old code in `/home/claude/retired/src/` (`dest_garden.js`, `rules_deep.js`); `dest_props_garden.js` stays for its fountain (level 3).
- **The place** (`ribshape.js` where everything of it is; `ch5_ribs.js`, `props_ribs.js`): inside the dead dragon. Thirteen pairs of ribs as high as a church (`ribPiece`: a beam of nine staves along its curve), her spine over it, and between them what is left of her hide with the evening behind it: rust and amber, teal by the bones, veins that light up with her heart every 3.3 s, leather from close by (`Hide` in `ribsworks.js`; how far it is to the next vein is drawn once into a picture, as on the wing). The floor is her belly plates, each lying over the next. What she swallowed: a watchtower that stands where it came to rest and has a tenant (door, letter box, washing, a stove that smokes), a cottage, a turret's hat, the camp of the knights who came for her. At the far end the door of her heart. `dest.castTop`: in here things up to 6,200 throw shadows (1,100 elsewhere), so the ribs lie across the floor in stripes.
- **The hatchling** (`tools/blender/beh_drake.py`, `drake.js` his body, `hatchling.js` what he does): one boned model for three ages (what grows and by how much: table `AGE`). The egg stirs as the horde goes down and breaks at 2.6% of it. He keeps beside you a little ahead, out of the middle of your view, flutters over what lies in his way, goes round what is tall, and burns what you look at: a creature near the middle of your view, or else the ground there; if you look at nothing, whoever is nearest to you. In a party he keeps with each in turn, two breaths long. He is never hurt and nobody aims at him, and his fire does nothing to gnomes.
- **Old mould** lies on the floor in 16 fields. It catches from his fire, from any blast and from any creature that burns; the flames run through it (a picture of the floor, 128 by 256 dots, the same rules on every screen) and take whatever stands there; it grows back in a wave from the heart's end with every fifth beat.
- **Down the ribs**: half the horde runs down the inside of the ribs head first and jumps (`Runners`; `puppet.tip` tips a creature about its feet; guests are told with the same flag as the parasols).
- **The steps**: a gland with the last of her fire hangs before each of three walls of mould. Shoot the knot, it runs out, he drinks it, grows a size, and burns the wall down: a hole with a burning edge that eats its way out to the ribs. Shares 28, 62, 94%.
- **The ride** (set piece): he comes by and takes everybody up between his shoulders, twice round the whole of her in 36 s, burning a strip along the floor before him on the side you look to. You stand on him with your gun; jump and he lets you go, and picks you up again when he comes round. The others of a party are held to where he is on your screen (`game.seatFor`, net.js).
- **The end**: the last wall burns, he lies down before the door of her heart and shuts his eyes. No boss.
- **Sounds**: `sounds_s.py`, 25 in `pk_ribs.mp3`, bed `S_AmbRibs` (the wind through the ribs, each with a note of its own).
- **Found on the way**: with the wall's own web as a texture it was wallpaper; it is relief now. Mould cut in facets was gems, smooth it was pebbles; it has a nap now (its edge frays and its face is fibres, near by). Her spine from the hoard has side horns, which came through the hide as shards; the inside has a spine of its own. Runners came down behind the wall from the ribs that hold it, and some landed outside. The siege tower from level 2 had planks in the air where one could see them; the cottage stands there now.
- **Checklist**: 1 boxes 12/12 at all four; nothing of 174 pieces in the air; clip 12 of 13,216. 2 75% of the floor is more than 4 m from anything, 52% more than 7; no dead corner. 3 slide 0 of 60, reach nothing lost, snag 0.38%. 4 a dragon of your own that grows, mould that burns and grows back, a horde down the ribs, a ride: new; neighbours are a hill of gold and the heart. 5 he follows by himself and burns while you shoot; on the ride both hands stay on the gun. 6 104, 140 and 163 alive on average in the three parts, 61 to 78 within 1,500; nobody stuck. 7 in after the egg of level 22, out at the heart of 24. 8 a wall burns away, nothing hangs on. 9 looked. 10 to 17 no boss. 18, 19 the hatchling is carved; hide and mould have grain from close by. 20 a gnome lives in the tower. 21 to 23 read. 24 242 to 514 draw calls, 330,000 to 680,000 triangles without the horde; 5.2 ms of game a frame with 135 alive (this machine), into the level in 0.3 s. 25 two players from the egg to the heart, both on his back, one off and on again (`tests/ribs/coop_ribs.py`). 26 card new; the map picture comes with 24 and 25. 27 a box in each part. 28 blasts light the mould; knots as everywhere.
- Bots (`tests/ribs/rbot.py`): at 5, 6 and 7 kills a second 375, 335 and 309 s to the end, he and the mould do between a sixth and a quarter of it.
- Not checked: frame rate on a real graphics card, how the ride feels, how the sounds sound.

## 512. Level 22 could not be finished: the knot on the claw could not be shot (2026-12-26, hotfix)
Player, with a picture: "this bulb is not able to be shot at- effectively making the level incapable of being completed". Right. The wall that keeps people from walking under the shut claw is 1,700 deep and 2,000 high, and it stands in front of the knot, which sits between the two middle fingers; `phys.raycast` stops at every shut door, so every bullet ended 1,300 before the knot. From 1,034 places round about it could be hit from 0%.
- `physics.js`: a door may be `soft` (`addDoor(box, soft)`): it keeps bodies out, and rays go through. `rules_journey.js wall(…, n, soft)`. Only the claw's wall is soft.
- **Why no test saw it**: the level bots take a knot down with `R.set(K.T, 1)`; nobody had fired a shot at it. New: `tests/knots/shootable.py DIST KEY…` goes through a level and at every knot looks along a real ray, with everything a bullet stops at, from every free cell within 3,600. It says from how many it can be hit, from how many near by, and whether from the place the rule names. It is question 29 of CHECKLIST.md now. After the fix: 97% (100% near by). Levels 21 and 23: 81-96%.
- Player: "make it so you arent prompted to jump on the treasure balls on his level- that should just be a feature not an objective": the mark "Jump on it", the two hints under the goal, the line at the start and the King's "Ride a stone into him" are gone. The stones themselves are as they were.

## 513. Holes in the hats and coats of the town; big beards bare at the sides (2026-12-26, hotfix)
Player, with a picture: "something is wrong with the npc models in town": one could see through hats, coats and sleeves from four metres off. It came in with NOTES 510: carved cloth is flat facets, each with a shade and a direction of its own, and the coarser copies for a distance (`lod.js thin`) put corners together only where shade and direction agree, each lot at its own middle. So two neighbouring facets drew apart, and one narrower than the step was gone. On a slow machine the steps come nearer (`Eye.k` 2.6 at the lowest setting: five-unit steps at four metres), which is why my own pictures (at the best setting) had shown a crack here and there at most.
- `lod.js weld()`: a place is a place. All corners in a cell go to one and the same corner of it (front and back of a thin thing apart), and what a facet brings of its own goes there with it as a new corner. Nothing can tear. Fewer triangles than before at every step (the town's gnomes at the farthest: 138,000, were 394,000). More corners to keep (2.6 million, were 1.6). Going into town takes about a seventh longer. `lodGeo` and `village_life.js fuse` use it; `thin` is left for the creatures' distant copies, which have no shades to disagree about.
- A gnome one stands before is as fine as ever however slow the machine is (`lodPick`: the machine's factor comes in between 260 and 1,160 away; what stands about by the hundred goes by it as before).
- **To test with**: any picture that has to do with distance is taken a second time with `Object.defineProperty(__dmh, 'perfLv', { get: () => 4 })`.
- Player, with pictures: "when maxing out the beards the back of the beard looks really flat". The locks were spaced over the sheet by its own measure, and on a full beard the last tenth of that is a wall a hand deep. `roundSheet` (character.js) measures it round: over the front, down the sides, a little way round behind; locks and curls lie evenly over all of it. A lock that goes over an edge bends and does not turn over (`carved.js Locks.on`), and its underside is no longer next to black.

## 514. The dragon is one whole body on levels 21 and 22 (2026-12-26, hotfix)
Player on level 21: "the anatomy of the dragon doesnt make sense when viewing the whole dragons body. it looks like the wing is detached from the big body and the body doesnt represent a whole dragon… I dont want any other aspect of the level changed"; on level 22: "the dragon on level 22 is also pretty broken".
- **What was wrong on 21**: one straight wall of scales lay across the far end, with the arm of the wing hung up beside it. No shoulder, no hips, no legs, no neck, and the arm ended in the air a good way in front of the wall. As long as the wing lies on the hills one sees little of it; when it gets up in the middle of the level one sees nothing else.
- `props_whole.js` (new): all of her as she lies. `trunk(x, a)`: one closed surface from the breast to the rump (sections in table TK, the muscles of shoulder and haunch as bulges over it), clad in the hoard's scales in five lengths, pale plates along the belly, mould in the low places. Out of it `foreleg` and `hindleg` folded beside her, `neck` bent back over her so that the head lies on her own back looking down the valley (bone, as in the hoard), `tail` along the left ridge to its point, a crest from neck to tail (`BACK`, `NSPINE`).
- **The wing comes out of the shoulder** (`props_wing.js ARM`): the arm is a path that starts inside the shoulder's muscle and lies on the valley side of the line the skin turns about; before, the skin itself hid the join.
- **Level 22** uses the same kit: at the end where one comes in there is a rump, the root of the tail and a hind leg stretched past it (there was the cut end of a wall); at the other end the nape goes down into the gold as far as there is hide on it. The lengths of her side meet evenly.
- Found on the way: the left half of the belly's scales was inside out (`clad` asks which way it faces now: option `face`); a slit of sky between two lengths of her side; a path went on as a clamp beyond its ends and made "ears" of giant scales.
- Nothing else of the levels is changed: ways, hiding places, horde, wing, knots, goals are as they were (one poplar stands 1,800 further along, where a paw is now).
- Checks: nothing new in the air on either level, clip and snag as in the live version, nobody slides; every knot can be hit (question 29).

## 515. Level 23: the little dragon keeps out of your view; a satchel of bombs for the ride; his kills pay a quarter (2026-12-26, hotfix)
Player: "Level 23 is really fun. Only thing is the dragon runs in front of you or obscures your vision frequently, and when riding him your sightlines are quite poor and your gun doesnt really reach the enemy. maybe before riding him you can pick up a satchel of bombs and then throw them from his back when flying?" and "this level seems quite a bit easier than the others because the dragon is there. I dont want to change anything about the concept though so lets just reduce the xp and spores gained from when a dragon kills something".
- **Measured** (`tests/ribs/viewbot.py`: a bot that turns, strafes and shoots about as a person does; every third frame his corners are put on the screen): he covered the crosshair 13 to 21% of the time on foot, his fire another 8 to 13%. Now 0.4 to 1.7% and 0.6 to 3%.
- **Where he runs** (`hatchling.js run, aside`): out to the side and hardly ahead (`AG` out, ahead). Whichever side of your line of sight he is on is his side; he does not cross it in front of you but goes round behind. Turn to him in a fight and he skips aside and back to your flank, on his wings. Full grown he flies twice as high (1,950) and further ahead.
- **What he burns** (`aim`): it used to be the creature nearest to your crosshair, so that his fire lay over your sights. Now it is on his own side of your view (from 7 or more degrees off the middle), and of all lines there the one on which most of them stand. A breath that would cross the middle of your view is not begun (`across`). So that he is worth as much as before: fire a little broader and 20% more often. Bot at 5 kills a second: he 1,228 and the mould 326 of 3,660; before 1,260 and 356 of 3,723.
- **Seen through** (`drake.js seeThrough`, `uSee`): round the middle of the view there is a hole in him, its edge in dots (4 by 4 Bayer; ordered by columns it came out as combs). On foot only in a fight and only when he is near; on his back always.
- **The satchel** (`satchel.js`, `props_bombs.js`): the knights' bombardier got as far as the last part with his handcart: a rack of round bombs, a keg, a pennant, four satchels on a bar. When a fifth of the horde is left the goal is "Pick up a satchel of bombs" (walk up to it); when everybody has one (or 11 s after the first) he takes you all up. On his back the gun is put away (`player.held`, `viewmodel stowK`) and a bomb lies in your left hand with its fuse alight (`castmoves ready`); the left mouse button throws it, held down one every 0.42 s. It comes down where you look; a thin ring on the floor shows how far it reaches. `grenades.js` 8: 480 round, three times an ordinary creature's health; whatever makes grenades and blasts better makes these better. They light the mould.
- **The ride**: half as high (330 to 470 over the floor on the straights, was 800 to 960) and slower (1,800, was 2,350), 47 s. They come up in clumps of nine on either side of his way, 3.4 s ahead, every third time on the ribs. His own fire every 3 s, on the side that you are not looking to.
- **Pay** (`mods.js payOf`, `E.payK`): what he kills, on foot, in the air or by mould he set alight, pays a quarter of the gun XP, class XP, spores and chance of an XP ball. Mould remembers who lit it (`ow`): what burns in your own fire pays in full. Teammates are told with the kill (`net.js 'k' p`). A whole level by the bot: 3,405 spores, was 4,471.
- Found on the way: `game.carry` was set for the whole level, which switched off the rule that brings back somebody who got outside; it is set only during the ride now. `Ribs.deep` (how red it is) had the name of a question the player asks a rule (`Ru.deep(x, z)`): renamed `dusk`; it would have stopped the game had the first not been so.
- Checks: nothing in the air (175 pieces), clip 12 of 13,208 as before, slide 0 of 60, boxes 12/12 at all four; he comes no nearer to the floor than 2.2 m and does not touch the tower; all three knots can be hit from 93 to 99%; two players (`tests/ribs/coop_ribs.py`): each takes his own, both throw, each sees the other's bombs, both are paid the same.
- Not checked: how it feels to throw from up there, and at what rate a person hits.

## 516. The Gilded King, once more: how he walks and what he does (2026-12-26)
The player: "the gilded kings walking animations are bad and his attacks arent great. he needs another pass". He hopped in one piece like a chess man at 1,050 to 1,300 u/s; his attacks were six small ones, and in two of them he first walked to something that lay about.
- **The walk** (`giltwalk.js`, new). A foot stands in the world where it was put down until he has gone far enough past it: heel up, round, down on the heel ahead. It cannot slide, whatever he does; when he only turns, he steps round after himself. The body goes by the same phase: down as a foot takes the weight, over the leg that stands, rolled to it, hips with the leg that goes, chest against them, head late. His crown is only set on (`Loose`: a weight on a spring). His thighs would be too short for such steps: under the robe the hip gives by up to 40 of his units (`give`), nobody sees it. 620, 690 and 780 u/s by his thirds. A move can say how he stands (`st`) and he steps there; or where a foot is (`fr fl`), and the walk goes on from that.
- **How he carries himself** (`MOOD`): proud, hammer over his shoulder; both hands on it, leaning; and at the last bent, bald, with the hammer dragged through the gold (it is held on the ground in `solve`).
- **Every movement anew** (`giltposes.js`, new; `WAY`: where those that leave the ground take him). The shaft is 212 long: the red leather is at -50 to -10 and his hands belong there; they were half way up it.
- **What he does** (`boss_gilt_ai.js`): GltCombo (round from the right, back from the left, over his head and down; two, three, four of them, he walks into each), GltHurl (twice round at shin height, jump; it flies; he after it in one jump, and out of the gold with it), GltStroke (a stone rolls to his feet by itself and he drives it like a golf ball, one, two, three), GltHoops (the big rings flat: stand in the middle or get right out), GltSwim (into the gold head first, round you with only his crown out, up out of it over the place where you are, one, two, three times), GltPeg (the sceptre comes to him), GltTop (last third: his fallen crown, driven, goes round the place as a top for 9 s). Gone: the statue that is nearer when nobody looks (only before the fight now), the hop, the walk to a ball.
- What flies is `kingworks.js` (new): out of the hand of each machine's own king, by a few numbers from the host. Rings and stones go back to where they belong afterwards. The four stones under her paw had often rolled out before he came, and he had none to play with: they come up again at their places when he comes.
- **Marks of other shapes for every ordinary boss** (`Hazards.marker(..., shape)`): a lane, a piece of a disc, a disc with a hole; filling along itself or round itself the way the blow comes; `wait`, `hide`. `danger.js` knows them.
- **Found on the way, all in co-op:** a guest was sent a mark's look but it was cut off at 4, so all the later ones (the toad's, the lamplighter's, the mole's, the king's) were chandeliers to him and nothing could be jumped; the bosses of levels 14 to 22 aimed the first blow of everything at the host, wherever he was (`bosskit near`: the nearest first now); a guest did not know which third a boss was in (sent now).
- Measured (`tests/hoard/kbot.py`, plain shooting of 80 s): 88 to 93 s, was 85. What he does to somebody who runs round him and does not look: 1,171 a minute, was 1,081; who gets out of marks: 0 to 280, was 0 to 70; who stands still: 2,450, was 2,490. He is under the gold and not to be hit for 4 to 8 s of it. The level by the bot: king down in 106 s with 47 rams by stones.
- Checked: every move in stills from the side and from your own eyes; two players (`kcoop.py`): marks, hammer, rings, crown on both, each is hit by what lands on him; dead in the air, under the gold and with the hammer gone: he stands there as gold and breaks.
- Not checked: how it feels; the sounds are the old ones, put to the new movements.

## 517. You have two arms (2026-12-26)
The player: "if both of your hands are doing something (such as mage ult, gunner ult)- when you use a grenade or ability a 3rd arm comes out. Find a way so that doesnt happen."
- The arm that casts and throws is always the left. It came up beside whatever the left was doing. Now it is one arm (`viewmodel.js castUp, jabUp`): it leaves what it has, does what was asked last, and goes back. The gun in the left hand (Dual Wield, the golden revolver, High Noon) goes down out of sight in three frames and comes up after. Of the mage's two hands the left throws, the right goes on with Wild Magic; the move begins and ends where that hand was. (There the throw was not seen at all, and an arm came up for it when the magic was over.) A katana, bat, hammer or shovel is held in one hand meanwhile. A quick blow with the knife or staff is the same arm too. In the middle of a reload the magazine goes with the hand (it hung in the air).
- The left gun still fires while it is down; nothing about damage or times is changed.
- Checked in stills (`tests/hands/both_busy.py`): both ults, the katana, a revolver, a reload, with a grenade, each kind of ability and the quick blow.

## 518. Level 24, The Dragon's Heart, and the Mother Mold from scratch (2026-12-26)
Part of the big request (maps and Behemoths from scratch, chapter 5 = The Dead Dragon). The old one (a mushroom of a hill behind a stone island, hands that struck the stone) is retired: `raid.js`, `dest_behemoth.js`, `beh_mold.*`.
- **Who she is.** An old spinner with a toadstool for a hat has moved into the dead dragon's heart. She sits on the last of its fire, draws it out into thread and knits; and what she knits is the Blight. The heart is a round hall 74 m across: seams that light up with every beat, eight strings, her basket, reels, a stool, and her carpet over all of the floor. Level 23 ends at the door she sits behind.
- **Her body** (`moth_body.js`, `knit.js`, `moth_tools.js`; carved: `beh_moth.py`). Everything soft on her is knitted: real stitches, every one of them there, in one draw a cloth, over a net of points on springs. Gown in three tiers, shawl, four sleeves, stockings; rows can glow and run back (`cut`, `unravel`). Carved are the face (painted wood, rouge, half-moon spectacles), the hat and its pins, four jointed hands, needles, shears, spindle. About 125,000 triangles and 48 draws, the whole hall 434 to 534 thousand and 153 to 164: a third of the levels before.
- **The fight** (`mothermold.js`), three acts, hurt anywhere all the time (0.9), the glowing knot at her breast more (1.4). 1, she sits: darning needles along the floor with a thread behind them that hums and snaps up; a cat's cradle of fire that comes down as a figure, turned, and again; her two long needles crossed over you; a spindle spinning like a top after you, that you drive off by shooting it; the pins out of her hat, drawn home again. 2, she gets up on her needles as on stilts: long steps, a vault, shears that snip three times, a ball of thread bowled off the walls, and the carpet pulled from under everybody. 3, she lets her own gown run and hangs in the web of it, and has puppets on her threads: the four Behemoths you have beaten, knitted. The Keepbreaker's fists, the engine with buttons for eyes and wheels, the Leviathan through the floor like water, the Graft Sisters as one doll that walks head over heels. Shots at a puppet hurt her: the spark runs up the thread. Below a sixth, two at a time.
- **How it begins and ends.** She sits with her back to you, humming; what is on her needles is a small gnome with a red hat. The needles stop, her head turns all the way round, she holds the gnome up beside you, looks from it to you, and drops it at your feet. At the end the knot slips and all of her runs back row by row into a ball over the fire; the hat sails down by itself. The little dragon (level 23) flies in at the door you came by, creeps up on the ball like a kitten, jumps on it, tosses it up and eats it, and lights up; the heart beats gold, her carpet and the hanging before the north door burn, the door opens like a camera's shutter, and up the dragon's neck there is the moon.
- **Sounds** (`sounds_t.py`, pack `pk_heart`, 48 of them, and the bed `S_AmbHeart`). The light goes from blue to amber to gold with the acts (`MOOD`).
- **Numbers.** Bot with 0.4 s of reaction that aims at the knot a third of the time: 5:24 to 5:47 (health 3.7), hurt 204 to 239 a minute; with no dodging at all 542. (The same bot now: Leviathan 5:28 and 185, Hive Mind 5:20 and 246.) Poison 100%, fireball, storm and Wild Magic all reach her (`tests/boss508`).
- **Two players and a latecomer** (`tests/heart/coop_heart.py`): same moves, same places (0 to 82 u apart while she walks), a guest's shots drive the spindle and sound the strings, the one who comes late sees the act she is in; all three see the same end.
- **Checklist.** 1 four boxes, 12/12 12/12 12/12 8/8, turned to the middle (two stood inside a root of the wall at first); eight things stand on the slope of the floor and show 20 to 60 u at one edge to the tool, none to the eye. 2 one round hall, nothing in it but the ember. 3 slide 0 of 60, 0 of 3,641 cells cut off, snag 1.3% (along the wall). 4 new. 5, 6, 17 she is alone. 7 door to door with 23, and out by the neck to 25. 8 the puppets fall when she dies, the hat too. 10 no charge, no winding, no phase for damage. 11 no ring. 12 head at 970 to 1,130 u, seen from 1,200 to 2,000. 13 never the same twice, the last three are held back. 14 every blow is marked; the spindle carries its mark with it. 15 off the walls by the width of her gown. 18 to 20 looked at from as near as one gets. 21 "Shoot the Glowing Knot", twice at most under the bar. 24 0.45 ms a step, 59 ms to enter. 25 yes. 26 card new; map picture when the chapter is done. 28, 29 yes. 30 looked at: the same.
- Not checked: how it sounds and feels, a real frame rate.
- Tests: `tests/heart/` (coop_heart.py, bot.sh + lbot.py, mk.py + see.sh + shots_example.py for stills).

## 519. Level 25, The Skull: the Last Stand in the dragon's mouth (2026-12-27)
The last of the 25 (the big request of 2026-12-23). The old place (a gate in a wall, `dest_root.js`, `dest_props_root.js`, `dest_kit.js`) is retired to `/home/claude/retired/root519`. The rules of the Last Stand are untouched: no end, a step every 46 s, five minutes count as cleared, both boards.
- **The place** (`jawshape.js` its numbers, `props_jaw.js` its pieces, `ch5_jaws.js` how it is put together). You come up out of her neck (the light of her heart is at the far end of it) into the bare skull that levels 21 and 22 show from outside. Night, a big moon before her open mouth, the hoard has run into her lower jaw, and round it stand 34 teeth. Over you is the roof of her mouth with her eyes and nostrils as holes in it, and 33 teeth. 94 by 114 m, open; to go round: a fang stood on its end, the bone her tongue hung on (one can hop over it), a crown, a helmet, a sword, a goblet, six candlesticks as tall as a house. Your banner is on the heap in the middle.
- **She bites** (`rules_jaws.js`). Her heart beats again since level 24: gold light creeps along the cracks in the bone, from the neck to the teeth, quicker and louder as it comes near; then one fang is all gold ("Shoot the gold fang"). Shot, by anybody, with anything: she opens a little wider, roars, and 1.04 s later her jaws are shut. Whatever is within 4.3 m of the teeth or outside is gone, all the rest leaps with the coins; a player there loses 45% (never the last of it) and is thrown inward (red along the teeth for the second before). For 4.4 s nothing gets in but through her eyes and up her neck, then she opens over 12.5 s. The first after 14 s, every other 34 s after she has begun to open. Players choose when: gold waits.
- **The horde** comes over her jaw between the teeth (the gaps you look at, about 21 m off), one in five in at her eyes or up her neck; 1.55 s from below the edge to its feet on the gold, nobody stays outside. All six kinds of the Blight are here (`strainOf`: three to begin with, another with every step). On the hill over the valley there are the eyes of those to come, 170 pairs at the start and more with every step (one draw).
- **Nowhere is out of reach** (`hops`): who stands on the jaw, a stack of coins or the tongue bone for 0.9 s is jumped at. Before, only flyers got at one there (1,100 to 2,300 a minute against 2,800 in the open); now it is the same everywhere (`tests/jaws/perch.py`).
- **The little dragon** flies in and lights the six candlesticks one after the other, then goes round outside before the moon and breathes on the hill. Over the edge he catches you on his back and brings you in, for a fifth of your health. He does not fight here: the board is for you.
- After eight minutes it begins to get light.
- **Teammates had no Last Stand.** Found by the co-op test: a guest never got the clock, the power steps, the board at the end, or "you lasted", and an open way home stood in his world. (`descent.js sync`.) So a guest was hurt as at power 20 for as long as it went on. All of that works now, for somebody who comes late as well.
- **Light.** Moon low from the front, bone in the shade warm: the gold throws its shine up into the skull (`lights.js`: a light can be `top`, it is never the one that is left out).
- Sounds: `sounds_u.py`, pack `pk_jaws` (11), bed `S_AmbJaws`.
- **Fair to the board**: the same bot on the old and the new place, four runs of 190 s each: hurt 2,370 and 1,786, kills 195 and 178, first time down after 28 and 18 s (one run 96). The runs differ far more among themselves than old from new.
- **Checklist.** 1 five boxes, 12/12 each; the crown shows 20 u at one edge to the tool. 2 one open floor, `pockets.py` one cell. 3 slide 0 of 60, 0 of 7,968 cells cut off, snag 0.28%. 4 new: nothing here has closed over you before. 5 it is a shot. 6 as before, 50 at the start, up to 320. 7 out of 24 by the neck. 8 nothing falls. 9 all of it hers. 14 the red along the teeth. 15 clip 4 of 6,410 (ammo boxes). 18 to 20 looked at, near and far, open, shut and half. 21 to 23 "Shoot the gold fang: her jaws snap shut". 24 230 to 320 calls and 283 to 480 thousand triangles without the horde, 106 ms to enter. 25 host, guest and latecomer agree (`tests/jaws/coop_jaws.py`). 26 card yes, map picture with the next part. 28 bullet, blast, fireball and Wild Magic set it off; the storm does not reach that high. 29 from 74 to 88% of the floor. 30 looked at.
- Not checked: how it sounds and feels, a real frame rate.

## 520. The level map: chapters 4 and 5 (27 Dec)
- The picture behind the pins (public/ui/scene/map.webp) now shows the new levels 16 to 25. Along the back of the board lies the whole dead dragon, tail to skull: the mills under her wing (21), the gold by her hip (22), the little dragon between her ribs (23), the Mother Mold in front of her heart (24), the skull with the gold in its jaws (25). In front of her: the mine's frame, hopper and engine (16), the worm over the crystals (17), the two stone kings at their board (18), the First King in half a ring of burial walls (19), the Leviathan in its pool under the arches (20).
- Pieces made only for the picture: tools/menu_art/pieces.js (export.py bundles it, job kind "piece"; ch5.json). Creatures out of the game: beasts.json. map.py: KEEP keeps rocks off the landmarks; one.py (tests/map520) shows single pieces from the map's own camera.
- Six old prop files that nothing uses any more are gone from src: dest_props_mine, _rot, _vale, _lake, _iron, _brew.

## 521. The review (task 245), first part: floors, rock and bark, everywhere (27 Dec)
Every level was looked at from close to: rev.py (N places spread over the ground, four ways each) and close.py (every kind of piece a level is built of, in its place, from the nearest ground one can stand on), both in tests/review. What was poor in most of them at once was the surfaces, so those came first.
- FLOORS. The ground's picture has a dot to every 5 to 10 units: laid stone was a blur at one's feet. Paint now tells what is laid a second time, into a picture of its own (terrain.js `lay`, two channels: how far a dot is from the edge of its stone, and the stone's number). render.js LX_STONES draws from it: the stone's own colour right up to its edge, a joint, an edge that catches the light, now and then a crack. Sharp from as close as one can get. Only for a Terrain with `stones: true`. Brush: setts, flags and rings tell by themselves; `tile`/`slab` one flat piece, `piece(f, c)` any outline (alone: nothing laid against it), `tell`, `bed`, `unlay`, `clip`/`free`. Levels 1 to 5, 7, 8, 9, 12, 13, 14, 16, 17, 20.
- What wants a sharp edge and is not stone is a flat piece now (props_floor.js): the keep's carpets (torn at the edges), the library's rug, the sun in the throne hall, the thistle and the rays of the King's Court; the rulers' inches and the handkerchiefs of Hatbox Halt; the brass line and the rose seams of the Glimmer Caves (ch4_glim.js).
- ROCK (LX_ROCK for tcliff, tcrag and rocks by name, world.js ROCKY; and every steep slope of a Terrain): beds of uneven height with blocks in them, each a plane of its own that turns to the sun or away, a light lip, a shadow under it. They were blank faces.
- BARK (LX_BARK, world.js BARKY): plates of bark standing on end with dark between them, moss that ends in tufts instead of a smear. Great trunks, limbs, logs, the inside of the Humming Oak (0.3: plates three times as big).
- Costs: painting a floor on entering takes 0.08 to 0.33 s instead of 0.02 to 0.05 (once). A picture full of rock takes about 16% longer in the software renderer here, a floor 8%, a wood 5%.
- `num()` gives numbers 8 apart, because a blended edge between two shades of the same number came out one off and looked like little squares; a piece is stroked black once more after its clip is gone, or the joint gets teeth.

## 522. The review, second part: chapter 1, what it is built of (27 Dec)
Levels 1 to 5 looked at piece by piece (close.py) and place by place (at.sh). What looked like dough, card or plain plaster has been made again, carved from flat planes in the browser. Most of it stands in the town and on later levels too.
- THE KIT: src/hewn.js (solids cut by planes, squared stones, boulders, plates of any outline, round things in flat sides, straw, bands, leaves). Pieces: src/props_vale.js (what grows and stands in the fields, stones, houses' parts, the siege's things) and src/props_home.js (crates to barns, the king's furniture, great roots). The old builders keep their names, sizes and places and call these.
- WALLS: render.js LX_WALL (world.js WALLY, TOWERY, `lookOf`): squared stone in courses of uneven height, joints, lit edges, pits, cracks, each stone its own shade and tilt; round towers count their stones so that the last meets the first; corners marked kind 2.2 (`single`, `onWall`) are one stone. Castle, keep, terraces, chapel, and the Keepbreaker's own masonry (its front wall in the King's Court was a blank face). Roots are drawn as bark.
- The two carved kings and the suits of armour: tools/blender/castle_men.py, public/beh_vale.json, `World.Statue` (own mesh, coarser far off, known to the camera's guard).
- Ground: earth and grass meet in crisp dabs at any distance (render.js LX_PAINT `dab`).
- New: windmill with sails that turn, mushroom houses, thatched cottages, farmhouse, barn (boards inside and out, lofts with hay, lanterns where the light was), stable's gables, tiled roofs, smithy, dry walls, terrace walls, fountain, well, tents, siege tower, throne, the steps under it, fireplaces, candle stands, painted portraits of kings and queens, chests, books, carts, crates, sacks, pumpkins, cabbages, tubs and window boxes of real flowers, woodpiles, stumps, grindstone, anvil, braziers, campfire, archery butts, dummy, scarecrow, haystacks, stooks, wheat, firs, dead trees, toadstools, stones and milestones, lamps, graves (their signs: toadstool, leaf, hammer, mug), rubble in the castle's own stone.
- MISTAKES FOUND: a carpet hung in the air over the keep's grand stair and the throne hall's sun lay across the throne's steps (521: `put` moved them a second time); the steps under the throne were buried in the ground (terrain.js `dip`: drawn lower than it is stood on); graves in a wall, hedges, stooks and flowers inside houses (terrakit.js `hold` and `weed`: every big solid is kept and no plant stands in one; tool poke.py); flames ran to yellow and green (render.js: what is alight goes to white by its own colour).
- Checked: floats 0 on 1 to 3 and 5, one lip of a carpet on 4; feet, clip, snag, slide as before; drawing takes 15 to 20% longer in the software renderer here.

## 523. The review, third part: chapter 2, what it is built of, and a cut look for everything (27 Dec)
Levels 6 to 10 looked at piece by piece (close.py) and place by place (at.sh); every piece made again from flat planes. New files, all built on hewn.js, props_vale.js and props_home.js; the old prop files keep their names, sizes and places and call them.
- props_grove.js (level 6 and shared): the arch of roots with its lantern, croziers, porches and round windows in the great trees, stumps with a roof, the bridge over the gorge, hollow logs. props_mere.js (7): shell houses, houses made of hulls and huts, boats, jetties, lily pads, lotuses, reeds, traps, nets, the pike's hanging jaws, the dam and its logs. props_roost.js (8): owl houses, acorn houses, totems, railings, winches, washing, stores, the rangers' owls. props_apiary.js (9): hives, skep houses, honeycomb, jars, candles, blossom, briars, the keepers' straw hats, the bees (378 triangles instead of 1,716). props_crown.js: the banks round the Moonlit Crown.
- THE KNOT (props_knot.js; every level ends its steps on one): roots with bark that have hold of whatever they shut, six scales like an artichoke's with thorns and a hook at the tip, a heart of nine lobes in the grip of roots of its own. It opens wider (1.3) and a gap between two scales looks to the side one comes from, so the heart is in full view. kall.py: all of them, shut and open, looked at in their places.
- THE CUT LOOK (render.js LX_CUT; propkit.js `ct`; world.js `aCut`): every box, tube, lathe and soft body the older builders make now says what it is to the shader. A box has worn edges that catch the light, grain along it, rings where it is sawn across, a knot here and there; the bigger the board the bigger the grain. What is round is whittled to flat sides with strokes along it. What is soft has facets (as big as a sixth of the thing), what is flat has none. Left alone: grey metal, brass, white china, leaves, water, what glows, great round things (r over 120). By the colour: brown is wood. So all 25 levels and the town were lifted at once.
- propkit.js: a blob squarer than e 6 with no warp is a true box; a lathe has an edge where its outline turns more than 38 degrees; a tube's flat end has corners of its own. (All of these were smeared soft.)
- BARK runs along the limb it is on (`gr`, LX_GRAIN: plates laid round and along, closing where they meet) instead of standing on end everywhere; dead wood (LX_DRY: names with `wither`) stays bare of moss; moss is cushions, not scales. ROCK and bark are as sharp from a hand's breadth as from across the street.
- LEAVES: from close by each spray has its own small leaves; a giant's crown (level 11's forest) has leaves as big as itself (the kind of a leaf corner goes from 1 to 1.45).
- WHAT THE GRAFT SISTERS GROW AND THROW (props_sister.js, called by props_graft.js): bones cut with furrows, collars, cracks and spurs; the hand out of the floor has long bones, joints like spools, dried sinew and claws of horn; roses and buds of petals bent round their middle; the bulbs to be shot sit in a flower of their own (they had a torn skin with a zigzag edge); the bough has bark. One move held still at chosen moments, seen from chosen places: tests/review/move.py.
- WHAT FLIES (fxsolid.js Chips): two more kinds, 4 a petal and 5 a leaf; they flutter down and lie flat. `chips(at, n, cols, spd, sz, kinds)`. Bloom's sheds were green and pink lumps, the stag's gale was round spots of pink.
- WHAT IS THROWN (pickup3d.js `thing`, tests/review/thrown.py shows all of them): tine, clod, stone, bone, rivet, lamp, goblet, apple, nail, dagger, arrow, harpoon, boomerang, die, saw with teeth, trap, ball, coin, pick, blade; they were boxes and cones. Everything points along -z: the stag's tines and the thrown daggers had been flying blunt end first. The Pit Hand throws a pick, the Fortune build coins. net.js THROWN: a friend sees these too (lanterns, stones, rivets, tines were glowing balls on a guest's screen). Pigeon, tumbleweed, jack-in-the-box and rod are gone (their guns are out of the game).
- Cost, software renderer, same places, live against this: wood +17%, market +9%, brewery +20%, wards +15%, 18 and 21 none. To pay for part of it the faint grain of NOTES 364/372 is not worked out any more (LX_OLDGRAIN; it was down to 6% of itself), nor the mottling a carved hide never showed, and an edge asks for its noise only where it is.
- A round top of wood (table, stool) shows the rings of its tree (propkit.js `lies`), not rays. Beeches had bare patches: their light bark was too light to be drawn as bark. Sunlit leaves are capped (they shone like lamps).
- Checklist, levels 6 to 10: nothing floats (floats 0; the lamp stumps of 8 were 8 off the ground, and the second hollow log of 6 hung over a bank: both moved); rocks and toadstools stand back from 8's brink; every knot can be shot from the way in, all ammo reached (two boxes of 7 only once the water is down, as meant), the horde reaches everywhere (reach 0 lost), slide 0 to 4 of 60 at under 3 units on the Crown, snag 0.3 to 1.3%, no page or shader error on any of the 25.
- MISTAKES FOUND: the dam built 18 new logs the moment it burst, a hitch (their lengths were random; three lengths now); a hollow log and three porches hung a little off the slope (laid along it, footed); the gate's knot was looked at before the drawbridge is down and is right in play; the oak's night holes had a dark dot in them; the hives' glow stood outside their skirts.

## 524. The review, fourth part: chapter 3 (27 Dec)
Levels 11 to 15. Every piece of their prop files was laid side by side as the levels draw it (allp.py: a whole file on one sheet), then the levels walked through. The cut look (523) had lifted most of it; this is what was still poor.
- 11, The Goods Train (its pieces had never been looked at from close: the survey tools fell through the wagons; at.sh with TOPZ=16000 stands on them): the deck, the end boards and the van are real planks now (they were cushions), props_haul.js: roots with bark over the end boards, a hollow log cut from planes with moss and toadstools on it, moss before its ends, a coil of three-stranded rope, a barrel of staves. The forest beside the line: bark on the giant trunks, leaves as big as the trees.
- BRICK (render.js LX_BRICKS; world.js BRICKY; Terrain `brick: true`): the great walls of 12, 13 and 14 were patches of colour a gnome's house wide; now courses of bricks 234 by 78 (a gnome there is as tall as two of them), each its own shade and a little its own way, burnt ones among them, corners gone, glazed tiles in the brewery. The sides of the raised floors too, which were drawn as cliffs.
- 12, Hatbox Halt: hampers of real wicker (hewn.js `weave`), half of the great stacks of luggage are made of them.
- 14, The Cinderworks: the rails of the way in and of the engine's pit were paint on the floor; they are rails on sleepers now (props_round.js `track`). Paint has an edge (props_paint.js `blot`, `coat`): the tank that is half painted, red lead on the four plates, splashes on the trestles, puddles, the dust sheet.
- 16: the glowing caps' stems ended in a point above the ground; the great roots at its end have bark.
- 12 again: the foot of a wall of bricks was a smear where it met the floor, its corners were bare (render.js: a crisp line at 28 degrees); the sides of the ruler ramps were one brown sheet, now a beam with boards on end under it (props_floor.js `rampSide`).
- Checklist, levels 11 to 15: floats only over the drops that are meant (the train's sides, the brewery's shaft); the Lamplighter, the Gaffer and the Hive Mind filmed again, all in order; lowest quality setting looked at on 6, 12 and 13: the cut look, bark and bricks stay.
- The survey tools tell of shader errors now (a wall whose shader does not compile is simply not there).

## 525. The review, fifth part: chapter 4, and stone (27 Dec)
Levels 16 to 20 are nearly all stone, and most of it was blank: a face with a colour. New look for what a thing is made of, then the levels walked through and the rest put right.
- WHAT IT IS MADE OF (render.js LX_HEWN; world.js HEWN; propkit.js `G.mt(from, kind)`; attribute aMat). Each corner can say it: 1 rock as it broke (planes with straight, forking cracks), 2 dressed stone (rows of chisel strokes, planes, weather, cracks, pits), 3 limewash (hair cracks, laths where it fell off), 4 old bone, 5 loose earth with stones in it, 6 glazed clay, 7 a coin, 8 a hill of coins in three layers, 9 cast metal, 10 a dragon's scale (527). By name and colour from the table, or said outright. All drawn from the place in the world (or, for what moves, on the thing), so it stays sharp from a hand's breadth.
- Whatever moves (gates, bells, kegs, cranes, bosses' parts) shows the marks its corners carry now: `toonMaterial` has cut and hewn on by itself for painted things that are not cloth, leaves, water and so on. Statues (stone.js) are worked like the walls round them; their strokes used to run as long as planks.
- THE BLIGHT'S STAIN is drawn new: tufts of pale felt at its rim, damp dabs inside, threads of one width that glow, caps with spots. It was a purple smear.
- BRASS mirrors sky and floor; paint is worn off along edges.
- Foliage thins out within 190 units of the eye (`thin`): ferns stood before one's face.
- 16: heaps are uneven mounds of earth and stones, sleepers and the tubs' boards have a face, pots with bands and handles, the shaft shows daylight, lintel over the tunnel, taller wall over the ramp (the sky was seen through three slits). 17: walls meet, chimney has a collar where it goes through the roof, roots have bark, the ferns of chapter 2. 18: behind the start the caves one came from (there was the night sky), mortar behind every stone, dark posts behind corners, bricks and soot in the fireplaces, coins with a star on them. 19: shut oak doors where a black wall was, backs behind joints. 20: leafy weed at the water's edge instead of paper triangles, shells round stairs and hollows, a disc of light at the top of the opening, the gate's planks have grain, its nuts are iron.
- Old Mouldwarp's nostrils were round holes with a pale rim, seen from below a pair of eyes: slits with a wing on their outer side now (beh_mole.py; bpy 5.3.1 gives the same file as before for the rest).
- Tools (tests/review): blank.py (which shapes have big faces with nothing on them), flick.py (two surfaces fighting for one place), leak.py (open sky seen under a roof), pick.py (what is drawn at a dot of the picture), bosses.sh. rev.py shows the stain at full strength and tells of shader errors; smoke.py must be run after every change to render.js: two materials that patch its text broke this time (the tufts of 23, the Mother Mold's cloth) and only the run through all 25 levels showed it.

## 526. The shop signs of Thimblewick (27 Dec)
- The figures on the boards (book, ring, hat, target, candle, mirror, toad, coins) were balls, boxes and cones. Carved ones now (props_emblem.js, used by village_signs.js); bake.js carries the marks into the town's baked meshes.

## 527. The review, sixth part: chapter 5, the dragon (27 Dec)
Levels 21 to 25 are one dead dragon seen from outside and inside, and nearly every part of her was a blank plane from close by.
- HER SCALES (render.js scaleFace, kind 10; props_dragon.js `plate`, `qface`): rings of growth let down one under the other, fibres from root to tip, a worn tip, scratches, lichen on one in three, a dull shine. Every scale of her, the plates of her belly, her fingers, the scales she has shed.
- HER FLESH (fleshFace, kind 11; propkit.js `fib`: across and along the fibres; props_ribs.js `beam({ flesh })`): bundles of fibre, each its own shade, grooves that come and go, a pale sinew, damp. The heart's walls, doors, mounds and cords (24), the heart seen from the ribs (23), the edge of the wound (22), the door of hide between 22 and 23 (it was eighteen triangles of card, and its back lay in the same place as its front and flickered).
- OLD FELT (feltFace, kind 12): the three walls of mould in 23 were a blue smear from close by. The shade that runs from corner to corner is laid down in dabs of one colour each (`colAt`: what the corners give a place a little way off), with tufts and hairs on them. The same for hay (13) and, finer, for the hats that are roofs (14).
- GOLD is beaten (LX_GOLD): dent beside dent, each with its own light; a flat face no longer goes white all at once. The big treasures were a chequerboard, every face its own gold. The scattered coins are struck like the ones underfoot. The clay jar is clay.
- Her bones: kind 4 (525).
- MISTAKES FOUND: the mill's gallery let the sun through between its boards.

## 528. Review, part 7: the town (props_town.js)
- Seen by putting every shape the game draws side by side (`tests/review/vsheet.py DIST OUT REGEX COLS CW CH PER`: 800 of them, 23 sheets) and by walking the town at eye height (`town.py` with `E(x, y, eye, tx, ty, tz)`, `tnear.sh` goes up to the i-th piece of a name).
- **The old giants** (village_shapes.js `giantTree`, key `vgiant3`): trunk, roots and limbs are `bigRoot`s now (new options `wob`, `plates`, `ridge`, `foot`): bark in plates, moss that thins out along a face (`mossGrown` in props_grove.js: every corner's share comes from all faces that meet there). The live ones were smooth tubes, and their feet ran to a point above the grass. Their bodies are eight-sided (`stemBody`), the square's corners stood unseen in the grass. The root gates of levels use `mossGrown` too.
- New file `props_town.js`: `burrow` (turf, wedges, planks, oak rings), `greatCap` and `stalkPost` (the Mycelarium: gills in folds, ribs; its underside had year rings like a table), `oven` (bricks; `breadOven(h = 300)`: the stack was 650 high and its smoke came out half way up), `humpBridge`, `standing` and `standingFace` (the grove's stones; the runes lie on their faces), `welcome` (the arch over the south road), `lowWall`, `bushy`, `clump`, `roses`, `rose`, `ivy`, `roundWindow`, `microscope`, `lampStalk`, `hen`, `henHead`, `duck`, `canary` (level 16's bird was two balls and four boxes), `loft` (a body through sections). `YA.sack` has pleats and a ruff.
- The tavern: footing, arch, steps and sills of cut stone, its cap `houseCap`, dormers hooded in the cap's own flesh, flowers with petals in its boxes. Windows in a round wall lean with the wall (`stemLean`): set upright, their lower half went into it.
- Looks (render.js): 15 limewash that is looked after (`keptFace`), 20 mushroom (`capFace`), 21 moss and turf (`mossFace`, also on what is green on any rock: LX_ROCK left it flat). world.js `cWash`, `cStraw`.
- Checked: float scan 0; items one walks through as before but for bushes and roots over head height; triangles in the town 2.28 M -> 2.05 M; the time of a frame is the same.

## 529. Review, part 8: menus and title
- `tests/menus.py` at 1440x810 with a save of level 22, and `/tmp/w33/menucut.py` (tests/review): which boxes hold more than they show.
- Loadout page: class rows and gun cards shorter, so the class's text and both guns are on the screen at once; lists that go on fade out instead of being cut through a line. The Jeweler's three filters stay together. Training and Settings fit without a scroll bar.
- **Reds**: a very red thing ended with only its red channel (the toy box look adds saturation, then cut off at 0), so the first hat everybody wears was one flat bright red. `artLight` keeps 13% (figures) or 6% (the rest) of the brightest channel in the others. The gnome hat and the red dye are 0xa62c22, other red clothes 0xbc3226.
- Title: a blast or a fire near the camera, or between it and the gnomes when it looks at their faces, is not drawn (`TitleBattle.unseen`); the camera is placed before the first shot. The first second of the title was a screen full of fireballs, and splashes near the camera looked like pale spikes.

## 530. Review, part 9: a second look at what was left in the levels
- New tools (tests/review): `bare.py KEY OUT N [names]` finds, for every kind of piece in a level, its biggest face without any mark of a tool on it that one can walk up to, goes there and photographs it (`bareall.sh OUTDIR KEY…` for many levels); `spot.py KEY OUT names` goes up to a piece by its name (`name@3`: the third of them, `name|1` one variant); `sawn.py DIST` lists broad faces that carry the rings of a sawn end, `brickish.py DIST` faces the colour of brick or rust that carry wood grain.
- **Marks that got lost**: `join` (props_lost.js: the market's luggage) and `merge` (rules_bough.js: all of Highbough's decks) copied corners without `cut` and `mat`; `Geo.place({ s })` did not scale the marks with the piece. The stacks of crates and the decks have their grain now; the staves of the huts are boards (`staves`).
- **Marks that came apart into dots** (render.js): a board's own number was taken from its colour, and where a colour runs from light to dark over a face every shade had its own (level 9's rim of boards was all dashes): `ownNo`. Round stone turned its marks bit by bit with its surface, far from the middle of the map (the drums under the kings of level 18, the columns of 19 looked like fur): it is now marked from the side it faces most.
- **What is not wood**: kind 22 (leather, painted plate: worn edges, no grain), and brick by its hue (`cBr`): the trunk's straps, the roundhouse's rust, the brew copper's brickwork, the forge, the paint tank. `courses` (dest_props_mill.js) and `block` (props_pit.js) say themselves that they are stone.
- Gold is told from wood by its blue (`cut` in props_hoard.js): the barrow's and the shields' boards were beaten gold.
- Made anew: the treasure's sacks (open ones with their mouth rolled down, tied ones in pleats), the barrow (its tyre lay on the ground under it), the crate's rope handles, the big sack of the trains and the market (`YA.sack`), the sardine tins' flowers, the arena's gate posts and gate leaves on level 12 (panels, studs, a gilt star), the well the great sword stands in on 19 (`drain`, `drainWater`), the backs of the great shields (boards, battens, straps), the nest's logs (bark: `beam({ bark })`), the ball of wool on 24 (beh_moth.py `ball`: hanks over hanks; all of them lay equally deep and it was a thistle), the way out of the heart and the skull's gullet (bone and flesh), moss that grows on the caves' boulders instead of lying on them like a pancake.
- The cracks the light runs along in the skull are thin while they are dark (jawworks.js).

## 531. Nowhere is out of reach, on any level
- `perchall.py DIST KEY,… N SECS` (tests/review) looks for the highest places one can get up on by jumping (110 to 620 over the ground), and measures how much the horde gets at one there, against the ground beside it. On the great roots and the barn of level 1 it was nothing at all; only flyers and spitters reached one elsewhere.
- rules.js `hkSee`, `hkLeap`, `hkGo` (every level but 8 and 25, which have their own: `ownReach`): somebody stands still for a second, some of the horde stand right below (100 or more lower, within 280) and none has walked up to him: then they jump, three at a time; whoever is right under him first gets out from under. A place up high now costs 40 to 110% of what the ground beside it does.

## 532. Reported by the user: statues that vanished, the ram that never stopped
- **Statues** (world.js `raise`): each kept its bounding sphere on the mesh, already in the world, and three.js moves such a sphere by the mesh's own place once more. So a statue was drawn only while a point twice as far away was in sight: in the Keep 350 of 352 looks at a statue showed nothing. `userData.ball` instead. `tests/review/statues.py DIST` looks at every figure of every level from 16 sides.
- **The ram of level 1** went on turning its wheels, its crew walking on the spot, in the arch before the portal: `run()` is only called while the fight is on, and `frame()` drew it with the speed it had then. `drive()` goes on without the fight: it rolls out of the arch and stands. The same for the shields on wheels of level 2 (`mv`).

## 533. The user's evening round: bark, lamps that flickered, the deeds on the board, and a Gatekeeper who is not so easily read (2026-12-27)
From the user: the trunks in town "look odd", "that weird tree design is also in other levels", the far trees of level 1 look better; the lanterns of the Lower Wards "constantly flicker and its disorienting. it should just be a soft pulsing glow", the Keep's pods the same; the papers on the Hall of Records' board "are constantly going back in forth on whats on top"; "The gatekeepers melee attacks, swings, and key throw are much too easy to predict and dodge".
- **Bark** (render.js `LX_BARK`, `ridges`): it was plates with dark joints round them (Voronoi cells) and read as cobbles. Now long ridges that run the way the limb grows, each a shade of its own, furrows between them that come and go, finer lines in them, a knot here and there that they flow round. Where a limb has its own coordinates (`vGrn`: round, along, how many) the ridges go round and close; elsewhere they are laid on by the world, upright. One shader for the town, 1, 6, 8, 9, 10, 23 and every root and log. No cell search any more for the wood itself: cheaper than it was.
- **Lamps**: what glowed round a lamp was `fx.glowAt` over and over: a flash of 0.24 s every 0.16 s, so its strength jumped from 0.14 to 1.14 six times a second. New `fx.halo(p, c, size, a, sway)`: asked for in every step, drawn until the next step asks again, swelling and sinking a little, slowly. In its place in 20 files (lamps of level 3, pods, hearths and chandeliers of the Keep, knots, globes of the depot, cages, forge and iron, dragon fire, the King's heart, the stag's, the toad's throat, fuses). **Never make a steady light out of flashes.** `tests/review/lampflick.py DIST KEY "x,y,yaw,pitch"` measures it: change from one picture to the next where it is worst 16.1 to 1.8 (level 3), 8.8 to 1.8 (level 4).
- **Lights** (lights.js): which lamps light the walls changes as you turn, and one was there or gone from one picture to the next. Six places for lamps, each comes up and goes down over a third of a second; two kept for flashes, so a shot no longer puts a lamp out.
- **Glow pass** (post.js): it took one dot of every sixteen, so the panes of a lantern sparked as you moved. Now all sixteen.
- **The board of deeds** (props_home.js `deedBoard`): nine sheets lay at one depth. Built anew: posts, boards, a roof of shakes, sheets on both sides, each at its own depth and with something on it (writing, tallies, a medal, a crown, a hat, a seal). Moved out from under the awning, whose edge ran through its roof.
- **The Gatekeeper** (new boss_gate.js; poses `sweepB`, `ripR`, `ripL`, `cast`, `leap0` in bossact.js). His blows were aimed when he began to draw back, a second before they landed, and always took the same time: a test player who stands still until the mark is under him and then takes a quarter of a second was hit by the smash 0 times in 12. Now he turns with you while he draws back and leads you, may hold it a moment (none, a little, a lot), marks the place 0.64 / 0.60 / 0.56 s before it lands (his thirds) and steps into it. One blow goes into the next (up to 2 / 3 / 4), and what comes next is settled when the last has landed, by where you are: a smash may be torn sideways along the floor to the side you stepped to (jump it), a sweep comes back, or begins from the other side. The key thrown hangs at the end of its way, you do not know how long, and comes home by way of where you are; or it stays upright in the floor and he comes over after it on the gate and swings as he pulls it out. Each hit does a little less than before (0.65 to 1.0 of his damage; it was 0.75 to 1.15), later blows of a string 0.8 of that.
  - `tests/review/dodge.py DIST KEY MOVES N` (PH=1,2,3): three sorts of player against a boss's move, hits per time he does it. In his first third the attentive one is hit 0.1 to 0.4 times, one who only runs round him 0.5 to 1.5, one who only backs off 0.1 to 1.9; in his last third 0.6 to 1.3, 1.4 to 2.6, 1.1 to 3.0 (strings of three to four). `bmove.py` / `bmove.sh`: a chapter boss's move at chosen moments.
  - The act a boss is in carries how fast it is played (`v`; 0 while he holds) and, while the key flies, its way (`q`, `u`); net.js sends them, every screen works its place out from the same numbers (`keyFly`). coop_gate.py: the key half the time under 40 to 110 units apart on two screens, i.e. within a step of the net.
- **What flies off a boss lies flat** (body3d.js `fling`, `flyTick`): a plank of the gate used to stay standing on its end. It turns onto its thinnest side as it bounces, and rests on its own lowest point, on the ground that is there and not at the boss's feet.
- New test `coplane.py DIST`: two faces of one piece in one plane, one over the other, in two colours (they flicker), in the open. 601 shapes of 3,825 have some; to be gone through next.

## 534. Detail that changed before one's eyes, loading a level, a chapel, true arches (2026-12-27)
From the user: "The detail in models changes a lot when moving away or towards something ... its kind of jarring"; "the loading times for levels has increased quite a bit... is that because of the graphics? Is a loading screen needed now you think?"
- **Steps of detail** (lod.js). A townsman went over to his first coarser step 150 units from you (three gnomes' lengths) and the coarser ones were thinned triangle by triangle, so his face and hands lost their shape. Now: `coarse` builds each step anew out of clusters of corners (every cluster stands where its faces meet best, a quadric, and carries the mean of colour and normal), so the outline stays; the steps begin much farther out (town 480, 950, 1850, 3600; players 150 to 2,100, before 90 to 1,000); and one goes over into the next in a third of a second, dot by dot (`fadeOf` in render.js: the material's twin with `uFade`; `_twin`, `_lo` in lod.js). `tests/review/lodpop.py` measures how much of the picture changes at a step (0.28 to 1.68% before, 0.09 to 1.03% now, at two to three times the distance); `lodfade.py` films one.
- **Where the loading time went**: not into the maps (all 25 are built at the start; going into one takes 0.15 to 2 s here), but into programs for the graphics card. Every sort of surface (bark, carved wood, walls, cloth, water) needs one, and it is made the first time such a thing comes into the picture: 14 new ones for level 1, 0 to 13 for the others, each a good part of a second on a real card, and the picture stands still meanwhile. The new looks made more of them, so yes, it was the graphics.
  - **curtain.js**: a loading screen: the level's picture, its chapter and name, a bar. **warm.js**: `warmLevel` asks for every program the level needs at once (the card makes them side by side), waits, then the level is looked at once all the way round behind the screen, so everything has been sent to the card before you see it; nothing goes on in the level meanwhile (`holdOn` in main.js), and you cannot be hurt for 2.5 s after. `warmIdle`: in the town they are made ahead, one at a time, the picked level's first, so mostly there is little left to do.
  - Numbers that stood in a program's text (how coarse bark or rock is, how bright a metal) are settings now (`uKnob`), so two barks share one program.
  - `tests/review/progs.py DIST all`: which programs each level needs; `late.py DIST all`: which are still made in the middle of a level; `curt.py DIST KEY OUT`: the screen itself; `loadprof.py`, `prof.py`: where the time goes.
- **Two faces in one plane** (NOTES 533, `coplane.py`): 601 kinds of piece had some. Settled for all of them in the shader (`LX_LAY`): every four corners lie a hair nearer or farther than the next four, in depth only; what glows lies on top.
- **The chapel of level 3** made anew (`chapel` in props_ward.js): buttresses, lancet windows with frames, a rose window, doors with straps in an arch, a bell under a hat. **Arches** (`wedges` in hewn.js): the stones of an arch are wedges that follow it; they were boxes that ran into each other. Hats on towers have a band of cloth without courses of brick across it.
- The page's own first loading picture is brown and amber like the rest; it was purple.
- **Co-op, found on the way**: the creatures are the host's, and of what a teammate's abilities did to them only harm, fire, bleeding, slowing and knocks went to him. Stuns, whirlwinds, wells, the bubble storm's pull and the Sniper's Vortex Rift (which drags them into a row) did nothing at all when a teammate cast them; whatever he stunned went on reeling on his own screen for good; his bullets did not shove, and did not bring up what digs. Now `applyStun`, `pushBy`, `rocked` (enemies.js) and the messages 'stun', 'push', 'drag', 'up' (net.js `hostFx`). The Decoy and Smoke Step mods fooled nobody either: the lure goes with the 'ob' message (`u`), `targetOf` asks for a teammate's too. `tests/review/coop_cc.py` checks all of them; `coop_curtain.py LEVEL`: two players through the loading screen.
- **The decoy** of the mod of that name was two plain boxes. It is a gnome of straw on a stake now (`strawGnome` in gear_models.js), springs up, rocks and tips over, and partners see it.
- Arch stones (`wedges`) for the doors of level 3's town houses and of the tower on level 23 too.

## 535. The page is ready in a third of the time: levels are built when somebody goes there (2026-12-28)
- All 25 levels were built before the title came up: 12.7 of 19 seconds here, and a gigabyte of memory, most of it for places nobody went to that day. Now only the town is built at the start; the others are names and places (`destStub` in dest.js) until somebody goes there: `ensureArena(ai)` (map_descent.js) builds one, `World.finish(ch)` turns what has been laid since the last time into meshes and collision. Ready after 6.5 s here instead of 19.2, 300 MB instead of 1,276; a level takes 0.1 to 1.1 s more to enter (behind its loading screen).
- Each place has a collision world of its own (`Physics.setWorld(…, key)`, `use(key)`; `showChunk` switches). Before, every shot and step asked one tree with all 26 places in it.
- In town the next level is made ready in quiet moments (`ahead` in main.js): its picture is fetched, it is built when no hand has moved for half a second and you stand still, then its programs one by one.
- Nothing in a level's plans comes from chance, so it is the same whenever it is built, and on every screen: `tests/review/same.py OLD NEW` compares every level of two builds piece for piece (shapes, places, colours, collision, walking grid, where the horde comes from). It found one kind that was not: toadstools were made in the size of whoever asked first (`vtcl`: now in the size its name says).
- The body of the ground had corners without a height on the rims of levels 4, 11 and 19 (it read past the edge of its own table): terrain.js.
- Tests that look through all levels' pieces at once open the page with `?test&all=1` (or `scan=1`): everything is built at the start, as before.
- **Co-op, more of the same as in 534**: guns that hold (Poltergeist), lift (Hocus Pocus), throw or tie (the lasso) a creature did it only on the teammate's own screen. `heldAt`, `rootFor`, `launch` (enemies.js) and the messages 'held', 'throw', 'root'.

## 536. New pictures of every level, big enough for a big screen (2026-12-28)
From the user: "the loading screen pictures are really low quality...". They were 960 across, stretched over a screen of 3,175.
- **public/ui/places/KEY.webp**, 2560 x 1440, for the loading screen (curtain.js) and for the picked level at the gate; public/ui/levels/KEY.webp, 960 x 540, are the same pictures small (the row of cards, the recap). All 25 taken again: the levels had changed since (chapter 4 and 5 twice).
- `tools/card.py DIST OUTDIR W H tools/level_shots.json all` takes them, `tools/cards.sh` makes the files. A shot is a place for the eye (x, y, how high above the ground, which way, up or down, how wide) and what has to happen first (the Keepbreaker is standing up in his). Take a level's picture again when its looks change.

## 537. Menus that do not start over, wall bounces, the Quarter Horse down its sights (2026-12-28)
From the user: "when clicking on a cosmetic the whole cosmetic list reloads... it feel s bad"; "theres a bit of lag whenever going into any menu"; "its very easy to keep wall bouncing up and up on the side of the wall so you can get out of the map"; "quarterhorse has too much kick that its hard to see what youre shooting when shooting rapidly while aiming down sights."
- **morph.js**: a menu that draws itself again after a click carries over only what is different (`morph(root, html)`); it used to throw its page away and write it anew, so every picture went blank and came back. Used by the wardrobe, the gate, the party, the mod bench and the village's pages. Handlers are set again after each draw (onclick, not addEventListener). `tests/review/monkey.py DIST CLICKS`: the same random clicks through every menu, drawn both ways, must show and save the same after each (200 of 200).
- **The wardrobe's little pictures** come from four sheets made beforehand (`tools/bake_cos.py DIST [SLOT]` writes `public/ui/cos/*.webp` and `src/cos_sheet.js`): run it again when a piece is new or looks different. They were drawn in the game, on your own gnome, and again at each change of clothes. A click in the list costs 4 to 8 ms here instead of 270 and more, and the figure is made anew a moment later.
- **The town behind a menu is not drawn** while the menu covers it (frame() in main.js); a gun's picture is made without its hands (`noHands`); what the menus need is made ready in quiet moments, on the title and in town (`menusAhead`). First opening here: the gate 956 to 383 ms, mods 1,067 to 260, records 457 to 94, wardrobe 274 (and 2.6 s of pictures) to 6; after that 1 to 10 ms. `tests/review/menulag.py`.
- **Wall bounces** (player.js onJump, `wallHops`): without touching ground between, the second lifts 0.6 as much, the third 0.3, then none. 635 units high at most instead of 2,337 (`wallhop.py`). Whoever stands outside with no open ground near for 3 s is put back (4 before).
- **Down the sights the front of a gun stays on the mark** (viewmodel.js, `lockF`): shots, the lever, the pump and the walk tip and shove the gun as before, but about its front sight or its glass, so the stock and the hands give and what you shoot at stays clear; the quicker it fires, the firmer. The view itself is thrown less by each shot when they follow quickly (`quick` in fireFeedback), the flash at the end of iron sights is as small as through an optic. `tests/review/ads.py DIST`: how much of the spot above the aim point each gun hides while it is fired: Quarter Horse 18% of the time (42% at worst) to 0; Doorknocker 23 to 0, Blunderbuss 26 to 1. `fire.py` films a gun being fired.
- The Intervention comes down off the eye while the hand works the bolt: the hand went right across the glass (17% to 0 of the view).

## 538. Glasses that sit on the face (2026-12-28)
From the user: "Monocole, spyglass, tinkerer's loupe, eyepatch, goggles, and a few other glasses dont sit on the face properly- theyre floating in front of the eyes. I understand we dont want them clipping into the hat but we need to find a good way for these to fit."
- **eyewear.js** makes all of them now, from the face they are on: where its eyes are, how far they stand out, how big its nose is, whether there is hair over the ears. Specs, shades, googly eyes, two-tone and pince-nez rest on the nose, their arms or chain go over the ears; goggles, eyepatch, loupe and spyglass have a rim that follows the skin and a strap round the head; the monocle is held under the brow (on a woman's face: a fine brow and the eye shut a little).
- **It is the hat that makes way**, not the glasses (`hatOver`): with something over the eyes a hat is pushed back or up a little, and cocked to the other side over a piece for one eye. How much, each hat by its brim (`LIFT` for those with a brim that hangs). `tests/review/eyehat.py` puts every hat over every piece and looks for what goes through what.
- Rule kept: eyepatch and loupe have no eyeball on the eye that is not covered.

## 539. Life in the guns (2026-12-28)
From the user: "using the guns is too static sometimes- like the dual pistols are held very straight when shot and theres not play or realism in how theyre held and fired"; "I dont want any of the feedback and feeling of the gun to impede on gameplay- i just dont want firing the guns to feel so stiff and lifeless."
- **gunlife.js**: a gun is held by somebody. A shot throws it up and back in two pictures, the arms give, bring it home, go a hair past and settle, never twice the same way; in a run of shots it wanders and rides back in the arms; at rest there is breath, and now and then a shift of the grip; stepping sideways it leans, setting off it lags, stopping it swings through. All of it is the picture of the gun: where you aim and the view itself know nothing of it, and down the sights the front of the gun stays on the mark (537).
- **The wrists bend**: the forearms hang on the body (`poseGunArm`, `poseSupArm`, `kickQ`), the hand and the gun turn on them.
- **A pair**: each pistol has an arm, a kick and a breath of its own, the other one dips when one goes off, and they are not held alike (`hold2`). The same for the second gun of Dual Wield and the golden revolver (`shot2`, `tickDual`): it was the mirror image of the first, kick and all; and its shots had no flash at the barrel, now they have (`offFl`).
- `tests/review/life.py` draws how a gun moves, `fire.py` films it (DUAL=GUN: a second one in the left hand, SPRINT=1: running), `ads.py` watches that nothing gets in front of what you shoot at.

## 540. Every reload again: the part that is empty is the part that is changed (2026-12-28)
From the user: "We also need to do another pass on the gun reloads. Some of them dont reload the correct part of the gun, or their reload logic doesnt make sense and doesnt look good."
All 38 were filmed (`tests/review/reload.py DIST OUTDIR all`) and looked at one by one. What was wrong:
- **Hellfire Hose, Gusher** changed a little brass can underneath, beside two full tanks. Now the left tank is pulled out of two open clips and a full one snapped in; then the valve on top is turned and it lights, or the beam is worked twice until the oil comes (and the beam nods while you fire). Kind 'tank', `pumps`.
- **Will-o'-Wisp** got a bottle under the receiver, with the wisp untouched in its lantern. Now the lantern has a door: the dead jar hops out, one with a live wisp in it goes in. Kind 'lamp'.
- **Buzzsaw** was fed at the trigger, and its blade turned on nothing. It has an arm and an arbor now with a pack of four blades on it; each shot takes the outer one, the last four are counted one by one, and a reload slides a fresh pack on by its red knob. Kind 'saw'.
- **Loaded Dice** took a red box and a die appeared in the cup. Now the cup is held up and two dice are shaken in the hand and tossed in. Kind 'dice'.
- **Thresher**: only the hub of the drum was changed; now the whole drum, and it turns on its own axle.
- **Homesteader** was fed at the trigger guard: it is turned over now, so you see the port in its belly the shells go up into. **Quarter Horse, Doorknocker, Dragon's Breath**: the back of the hand hid the round; the hand is palm up, the round lies in the fingers, turned so you see its side, and the Quarter Horse's cartridges are thicker.
- **Saloon Six** threw its loader away with six rounds still in it. **Fan of Knives**: what fell out of an empty gun was white cardboard; knives now, and only if there were any left; the cassette is held in the hand. **William Tell**: so is the bolt. **Thumper** threw its box past the end of your nose.
- **The arms**: the elbow of the hand that works is kept low and to the left (`elbowG`), so the forearm comes up from below and not across the view, and the sleeve above the elbow is cloth with folds (`sleeveGeo`); it was a smooth pale pipe.
- `swapPart(off, out, way)` in viewmodel.js moves the part that is changed and the hand that has it; what a gun's reload takes in hand is its `MagRoot` (guns.js). **So: MagRoot is always the thing you would say the gun has run out of.**

## 541. Come-Back Kid, Old Faithful and Whaler made anew, the Bear Trap taken out (2026-12-28)
From the user: "Old faithful and comeback kid need to be optimized. they are not very fun to use and their design is a bit awkward. Whaler and bear trap are also awkward. I dont really like bear trap at all actually..."
- **Come-Back Kid** was one boomerang on a crossbow's stock, thrown out and back, and then you waited for it. Now it is two, carved and painted, one in each fist, thrown by hand in turn for as long as you hold the trigger. One that hits a creature flies on to the next close by, up to five, each hit 15% harder, and then home into the hand that threw it (hitting what is in its way for half). A catch keeps half of the bonus for the next throw of that hand. A lone enemy is hit going out and coming back. Fire Rate throws more and flies faster, Bullet Bounce adds an enemy. Rule 'Catch' in signatures2.js (`P.bm.ph`: 0 out, 1 on to the next, 2 home, 3 past a lone one); the hands in viewmodel.js (`throwHand`, `catchHand`, `thrownPose`, feel `thrown`): the empty hand stays open and waits. swish.js draws the streak behind it.
- **Old Faithful** was a pipe that overheated, burned you and locked for two seconds, and its blast went off round your own feet. Now it is a copper kettle: fire under it, a dial that looks you in the face, a lid that rattles, a whistle. The steam gets stronger as the pressure rises, up to double; when the dial is full it erupts by itself: up to five geysers out of the ground under the enemies ahead, who are thrown into the air (`fx.geyser`). The reload key sets it off early, weaker. Nothing locks and nothing hurts you. Rule 'Eruption'; `vm.press`, `vm.boil`.
- **Whaler** shot a bolt through a crowd and pushed it about. Now it is a brass deck gun with a winch and one harpoon on a rope (rope_line.js). It takes along up to six of those it runs through, slams them into whatever stops it (60%), and the winch hauls the lot back and drops them in a heap in front of you, stunned for 1.2 s and marked (+30% for 3 s). Bosses stay where they are and are hit again on the way back. No ammo; Reload Speed makes the winch faster. Round a corner they come off the harpoon where they are, not in the wall. Rule 'Haul' (`P.wh.ph`: 0 out, 1 in the wall, 2 home).
- **Bear Trap** is out (`GUNS_OUT`). Whoever had it gets 2,000 spores (5,000 more for the legendary), its experience goes to a gun he carries that is not at the top, and a note tells him so (meta.js, `rosterV` 3). The shoulder piece of that name stays.
- **Strength**, over eleven builds, one target and a crowd (`tests/dps2/balance.py`, then `cmp.py`; 1 = the median gun, before / now): Come-Back Kid 1.10 / 1.33 (the same on one enemy, more on a crowd), Whaler 0.96 / 0.92 (without what the hauling itself is worth), Old Faithful 1.32 / about 1.35. Damage 52, 480 and 9.
- **Co-op**: a teammate's boomerang flies its own way on your screen (`ghostBoom`), his harpoon goes out on its rope and comes back to him (`ghostHaul`), his geysers are drawn (fx `MIRROR`). Creatures hang on a guest's harpoon through `heldAt`, as with the lasso (534).
- Mods: a gun that needs no ammo takes no magazine mods ("It uses no ammo."), one that never reloads no reload mods, unless its rule makes something of Reload Speed (modfit.js).
- **Dual Wield**: with a pair in the right hand the second pistol stayed in the air on the left, beside the gun that hand had; as the second gun a pair was two guns in one fist. Each hand has one now (`displayModel(..., one)`, `twinLeft`, `lone` in the rule 'Catch'), and the gun in the left is lit as the one in the right: it was dull and purple.
- A thrown or drawn weapon no longer lights up the world in front of you as a shot does (player.js, `F.flash`).
- `tests/review/gfight.py` films a gun used on creatures, from the eye or from the side, `coop_guns.py` what the other player sees of it.

## 542. The page that stood still, and the hitches in the middle of a level (2026-12-28)
Part of the full review (#280): a bot plays every level and the steps are timed (`tests/review/steps.py`; `DRAW=1` times the pictures too, with the card's own work left out; `BOSS=1` brings the boss).
- **The game could stop for good as a Behemoth's level began.** The browser's time for a picture is when that picture was begun, which can lie before the moment the loading screen went (534); the first step was then a step backwards (−0.015 s), and the Behemoths' springs (`sp` in beh.js, levi.js, oldone.js, graft_body.js; giltwalk.js, moth_body.js) counted their part-steps down from less than none and never came to the end. About one time in ten on the test machine. Now: `frame()` never hands out less than a thousandth of a second, `Game.step` does nothing for a step of no time, and the springs take at least one part-step. `tests/review/hang.py` goes in and out of levels until the program stops answering and then says where it is stuck; `backstep.py` feeds every level and boss steps of less than nothing.
- **What was made while you played is made behind the loading screen** (`LevelRule.soon(fn)`, drained in main.js `loadLevel`): the miners of level 16, the golden thieves of 22, the folk who cheer at the end of 12, 13 and 14, the welcome at the end of the train; and for every sort of creature that comes to this level its meshes, the boxes it is hit by, its bark for when it is Armored, the places its marks sit on (`bodyAhead`, body3d.js); and all that the wide shadows are cast by (`SunShadow.pace`). It was 70 to 330 ms a time on the test machine.
- **The bark of an Armored creature** is worked out only where it grows: the same shape to the last corner (`barkcmp.py`), five times as fast, with a quarter of the corners. The shelves and plates nobody had placed since 101 are gone.
- **A found piece of clothing** showed itself in a picture of your own gnome wearing it, made on the spot (up to 0.6 s). It is taken from the wardrobe's picture sheets now, on the note and on the recap.
- **A new mastery level of a gun** built the next gun's picture on the spot (0.3 s), and the first swap to a gun built it (0.15 s). All the guns you carry are built as the level begins; what a level of mastery changes is built once the fight is over (`gunLate`).
- **The walking field** is worked out within the level alone (game.js `_navField`): it wiped the grid of all levels, two million cells, each time (1.6 ms, now 0.3), and when you stood close to the edge of eight of the levels the search got out and went all round the outside (35 ms, three times a second). The numbers inside are the same (`navsame.py`).
- The fingers' joints no longer throw away twelve megabytes a second while the hands move (casthand.js `turn6`): fewer sweeps of the memory, which are what is left of the hitches.
- A level's gnomes give back their shapes when it is left without going home (`LevelRule.dispose`): a hundred megabytes for each visit to the King's Road; a teammate's figure too when it changes or goes.
- Tests: `finds.py`, `swapprof.py`, `lf.py`, `soon.py`, `newfolk.py`, `navcost.py`, `navsame.py`, `alloc.py`, `live.py`, `memleak.py`, `heapleak.py`, `barkcmp.py`, `backstep.py`, `hang.py`, `plain.py`; `late.py` now says what each program that comes late belongs to and where it was made.

## 543. First-time hitches, floating pieces, the Sniper's hook (2026-12-28)
**Hitches the first time an effect shows up.** Every kind of surface the game can need is now compiled ahead of time: `src/sorts.js` holds a list of functions that each make one mesh of a surface that only shows up now and then (pools, marks, waves, flashes, boss glow, XP balls, clothes on the ground, ...). `warm.js` goes through the list one at a time in the town, and does the rest behind the loading screen. `keepPrograms` makes sure a compiled program is never thrown away when the last thing using it disappears (before, ground marks and waves were compiled again every time the last one was gone). `late.py`: 0 programs compiled during play on all 25 levels. `late_use.py` (every gun, spell, quick move and pickup): 40 before, 3 left, and those three were then added too.
**Lowest graphics quality.** Switching quality no longer compiles anything: the lowest quality draws to the same target as the others and copies it. The main canvas has no smoothing of its own any more (the game does its own).
**Pieces that touch nothing.** `loose.py` takes every piece of a level apart and names the bits that touch nothing. Fixed: a stone ring floating inside every open castle tower (it was meant to be the arch over the window), mushrooms hanging under the great roots, lit pores floating in front of the root walls, spots standing off the mushroom roofs, half logs in the wood piles, dead shoots at the Crown that began in the air, the gold balls on roof tips, mushrooms and glowing buds around the banner knots in the Lower Wards, a capstone over a gap in a dry stone wall.
**A statue's hammer had no head.** `carve.py` leaves out faces that are buried. It judged that by the corners only, so a long face with its corners inside two gold plates was left out although its middle was in plain sight. It now checks the middle too. Still to do: run the other Blender scripts again and see if they lost faces the same way.
**Stone with wood in it.** The houses in the Lower Wards and the farmhouse on the first level had holes with wooden laths in their corner stones, door arches and chimney: by colour, those stones passed for plaster. They now say themselves that they are stone.
**The Sniper's grappling hook** is modelled: a leather bracer with a walnut stock, a brass tube, a small steel bow, a reel and a steel grapnel; and the line is a rope with the grapnel at the end of it (it was a streak of light). `gear_models.js` `wristHook`, `grapnel`, `hookLine`.

## 544. Plain English everywhere, versions that differ, and a list of bugs (2026-12-28)
The user: "Your english is weird here ... Why do you write like this? Its confusing and I dont like it." All text a player can read has been gone through.
**The rule for text from now on:** plain, modern American English. Short sentences. Say what it does, numbers first where they help ("+50% range", "40% shorter cooldown", "Lasts twice as long"). Use the words players know: damage, range, cooldown, duration, explosion, stun, slow, knock back, enemies, magazine, max level. Not: "half again as", "comes round", "it is ready sooner", "a third less", "what it hits", "goes up in a blast", "the last of them", "is ours", "recharge" for a cooldown, "top level". No storybook voice in the menus, goals or tips.
- Tools: `tests/review/alltext.mjs SRC OUT.json` lists every text with its place, `txtlist.py` prints them by file, `retext.mjs SRC PATCH` puts new ones in by line and key, `subs.py PATCH` swaps pieces of a line.
- Rewritten: abilities (versions, upgrades, add-ons), classes, guns and their special effects, mods, keystones, jewelry, level cards, goals, tips, boss titles and descriptions, records, wardrobe, lectern, jeweler, settings, notes, end screen.
- The class screen's headings are "Choose a version", "Upgrades", "Add-ons". "Final wave!" is what "The last of them are coming" was. The mod Penetration is called Piercing. "On the nose" is "Face gear", Trousers are Pants.
**Versions that were only better than the standard** now give something up or do something else:
- Grappling Hook, Long Line -> **Tow Line**: the hook takes hold of an enemy (not a boss, not one that is rooted) and pulls it to you, stunned for 1 s; walls from 40% closer only. `FX.grapple.tow`, `P.towE`; other players' games are told with 'drag'.
- Landing Roll +2 s cooldown; Long Leap no smoke; Flash Powder a flash in place of the smoke; Mirror Skin -30% time; Long Bounce -35% bounce damage; Trick Shot +50% cooldown; Sunset (High Noon) -30% damage; Chain Coil -25%; Sweeping Ray -25%; Crossing Runs -25%; Firelets -30%.
- The owl's versions are owls: **Eagle Owl** (was Hawk) and **Owlets** (was Sparrows).
**Bugs**
- **Too much ammo at the start of a level:** the first gun's magazine was filled with the mods of whatever gun was in your hands before, the second gun's with the mods of the first (`gunStat`, `gunBrings`; `P.recompute()` before `refillAll`).
- **Sliding backwards on the town bridge:** the edges between its stones left a little speed the wrong way, and the slide made full speed of it. A slide keeps the way it was begun in (`slideDir`) and gentle slopes count as walking.
- **XP balls in the class screen** work; a class at max level had grey buttons and no word why. It says so now.
- The hotbar's first medal is what is on hold Q, with its own symbol and cooldown. The Z key is gone (it was the Sniper's old hook), and so is "Damage taken this run".
- **Projectile Speed** gives the spray guns (Hellfire Hose, Old Faithful, Gusher) range (`sprayReach`).

## 545. XP balls were refused, dynamite that is dynamite, the Whaler (2026-12-28)
- **XP balls did nothing in the class screen.** The user: "its making a sound but not doing anything". While the moving picture of the ability plays, the game was in practice mode (so that what the picture kills counts for nothing), and in practice mode `Meta.useXpBall` refuses. My tests had never had the picture running. Practice is now on only while the picture's own step runs (main.js `frame`), so nothing you click is refused; the challenges for buying upgrades count again too. The gnome's picture also lay over the third ball in small windows (`.yfig` lets clicks through).
- `tests/review/xpball.py` goes into the town for real and waits until the picture plays before it clicks. **A menu is to be tested with everything running that the player has running.**
- **Dynamite Dan** threw green grenades. He throws what he loads: three sticks tied together with a fuse that burns (`thing('dynamite')`, projectile kind 'Dynamite').
- **His level 30 special (Blast Jump), made again** (player.js `leap`, `leapLand`, `LEAP`; signatures.js `leap: true`). It hurt him, went off when he did not want it and hardly lifted him. Now: his own dynamite never hurts him; it launches him only when he throws it at his own feet (it goes off at once: entities.js `P.feet`) or sets it off with right click beside him; about 8 m up and 27 m far, the way he is moving; the next one before he lands does less (-22% each). He lands with an explosion of 0.6 to 1.2 times a stick's damage, bigger the longer he fell.
- **Whaler**: the harpoon impales everything in its path (it was six at most, the rest were knocked aside) and its path is as wide as a gnome (radius 40). Three abreast when there are more than seven. **Its own level 30 upgrade, Pinned Down**: what it reels in is pinned to the ground for 3.5 s (`fx.pin`, a short harpoon through each).
- **Oddities can have a level 30 upgrade** now: `up: { name, short }` in signatures2.js, `upped(W)` in its rule, `evolves(name)` / `Meta.canEvolve`; the Lectern and the Mods tab show it. Only the Whaler has one so far: the other 20 or so say that there is nothing to evolve.
- `tests/review/film.py`: a strip of pictures of any level while a script of inputs runs, with helpers to hand out guns, classes and enemies.

## 546. Screen shake (2026-12-28)
The user: "theres too much screen shake with automatic weapons. Settings doesnt change the screen shake value either- regardless it needs to be reduced".
- The setting reached only the noise (`this.shake`), not a shot's kick, its tilt or its breath of zoom, which are most of it. It reaches all of them now; at 0% nothing moves the view but your own hand and the gun's climb.
- **What one shot does to the view gets smaller the faster they come** (`soft` in player.js `fireFeedback`: 1 up to 2.4 shots a second, 0.16 at 15). Sideways kick, zoom: by its square. Guns with a random sideways climb get 30 to 100% of it. The gun itself moves as before.
- Measured (`tests/review/shake.js`, degrees a second the view moves by itself while firing, up/down and sideways): Copperhead 4.6 / 8.1 -> 0.7 / 0.3, Hornet's Nest 2.6 / 4 -> 0.3 / 0.1, Lawman AR 5.7 / 2.3 -> 1.1 / 0.1, Iron Mule 9.5 / 3.1 -> 1.7 / 0.1, Stampede 12.4 / 4.2 -> 4.6 / 0.6, Sawbuck 16.1 / 4.5 -> 12.6 / 1.2.

## 547. The bosses, the last wave, Drowned Reedwick, the Keepbreaker; the Whaler out (2026-12-28)
The user: "Non-behemoth bosses seem a bit too easy ... too easy to dodge and too weak and low health on average (the broken gate boss' moves feel good now, hes just a bit low health wise i think)".
- **Measured first** (`tests/review/threat.py`: a player with the real controls who goes round the boss at 7 m, turns back now and then and runs out of a mark a quarter of a second after it lies under him; damage a minute as a share of 200 health, for each third of the fight). **Set the difficulty in any such test: `__diffTest.setDifficulty(0)`; without the lobby a test runs on Nightmare.** The Gatekeeper, whose moves the user likes: 130 / 122 / 84%. Before: Hollow King 39 / 105 / 64, Grandfather Toad 14 / 78 / 100, Grafted Stag 72 / 106 / 121, Rootworm 0 / 63 / 160, Mouldwarp 95 / 201 / 215; the Lamplighter (369 to 520), the Gaffer and the Gilded King were fine.
- Why: every blow was aimed when it began, a full second before it landed. Whoever kept moving was never in danger. **What the Gatekeeper has (533), the others have now** (`bosskit.js`: `ahead`, `toward`, `drawn`, `drawRate`, `mark`, `room`, `foe`): he turns with you while he draws back and leads you, may hold the blow a moment longer, marks its place about 0.6 s before it lands, steps into it, and one blow goes into the next.
  - Hollow King: strikes 1 to 4 in a row, cuts 2 to 5 in a row, whirls nearly as fast as you run (lights fly off him from the second third on), comes up out of the robes where you will be, throws the crown when he lets go of it and not before, more and quicker chandeliers.
  - Grandfather Toad: tongue 2 to 4 times running (and no more "stuck fast"), a leap that bends after you until it is marked, toadstools off his back at every landing, slides that lead (twice in the last third).
  - Grafted Stag: charges that lead (again and again later on), sweeps 2 to 4 in a row, stomp and bound as above, a faster turn with the petals; while he feeds, roots come up under everybody, he feeds 8 s at most and can be hurt (55% instead of 12%).
  - Rootworm: spit that leads, a hunt that catches up before it bites, at least three snaps. Lamplighter: bars and gas on where you will be.
  - An actor goes over softly into the same move begun again (`fresh`). All but the Gatekeeper rest 20% less between moves.
- **Health** (content.json `hp`): Gatekeeper 10 -> 13, Hollow King 12 -> 20, Toad 14 -> 23, Stag 13 -> 21, Lamplighter 20 -> 27, Gaffer 13 -> 23, Rootworm 22 -> 30, Mouldwarp 17 -> 27, Gilded King 17 -> 27. **Damage** (`dmg`) 44 to 46 -> 48 to 56.
- After: Hollow King 141 / 214 / 248 (and his lights), Toad 61 / 184 / 97 to 199, Stag 218 / 316 / 277, Rootworm 74 / 151 / 429, Mouldwarp 138 / 235 / 112, Gilded King 170 / 466 / 598.
- **Keepbreaker.** The user: "almost like he throws everything in a cluster where youre standing, but if you're moving its never a threat. His charge attack is pretty slow ... His jump attack are damage needs to be a bit larger". The rocks' places were settled two seconds before they landed. Now they are settled as it lets go (`m_lumps`, a move of its own; `spread`): where you will be, past that, where you are, and to the sides, 0.8 to 1.3 s later; nobody is hit by more than one. A moving player was hit by 2 throws in 16, now by 10 in 22 (`tests/review/behthreat.py`, `ONLY=m_throw,m_lumps`). Charge: warning 1.05 -> 0.8 s, 2000 -> 2900 units a second, aimed at where you will be, more often, and later on it may come straight back. Landing 570 -> 690 around. Guns and falling stones lead.
- **The last wave.** The user: it "shouldnt raise the max number of spawns as much as it does- it should spawn and replace them quicker though". It had two to three times as many out as the level before it (gate 30 -> 56 on average, reed 34 -> 73). Now a quarter more than you had about you in the last half minute (`lastCap`, `game.crowdN`), refilled 2.6 times as fast and from 25% closer. `tests/review/crowd.py` counts.
- **Why Drowned Reedwick was so hard:** its enemies come up out of the shallows, and nothing kept them fair: 30% came up within 14 m of you and 19% behind your back (3% and 3% on level 6). Now 14 m off at least and not behind you, as everywhere else: 2% and 7%. Hits a minute 25 -> 5. `tests/review/arrive.py` measures it for any level.
- **The Whaler is out** (the user: "I dont like the whaler- please remove it"), as the Bear Trap was: 2,000 spores (5,000 more for the legendary), its XP to a gun you carry, a note (meta.js, `rosterV` 4; the code is one loop now for both).
- **No slow motion** on melee hits, the hold-Q wave, parries or rushes any more (the user: "Time slows down briefly when you kill something with the katana- please remove that effect from the game"). Bosses still have theirs.
- **Level 25: the gold fang is out**, and with it the bite (the user: "remove the shooting tooth mechanic from level 25"). Her jaws stay open, her heart still beats in the bone. It is a little harder for it: nothing clears the edge for you any more.

## NOTES 548 — jewelry levels (2026-12-28)

The user, 14:05: "Instead of having jewelry drop at different strengths- lets just have each piece only drop as a low level version. Getting
kills with it automatically levels it up to become stronger- up to its max strength. It should take a long time to level it up to max. Xp balls
can be used on these as well. You cannot get duplicates of these."

- **One of each** (61 pieces). A piece is now `{u, b, x}`: x is its XP; `p` (depth) and `q` (polish) are gone, and with them the names "Polished" and
  "Flawless". `rollJewel(power, from, have, fav)` and `jewelStock(power, have)` only give what you don't have; `P.jwPend` keeps what has already
  dropped in this run. Nothing left to give: an XP ball drops instead. `min` still says from which power a piece can turn up.
- **20 levels** (`JW_MAX`), `jwNeed(L) = 250 * 1.32^(L-1)`, 152,000 XP in all (a gun takes 15,000). A kill gives every worn piece what it gives a gun
  (`gunXpFor`; no split between the pieces, every kill counts whatever it was made with; a Behemoth pays through `behPay`). One worn from the first
  level is about level 16 at the end of the campaign; one put on in the last levels is 10 after two of them, 15 after eight, 20 after thirty.
- Strength: level 1 = the first number of a piece's line, level 20 = the second x1.25 (what the best Flawless one gave). Its rule gets better at levels
  8 and 15 (`JW_RANK`). Power: 10 to 25 for a plain ring, the others in proportion.
- `P.jewelXp(n)` -> `Meta.addJewelXp` -> a card (`jewelUp` in loot.js; several at once share one), stats at once (health goes up with max health).
  The recap has a row of chips: level before and after.
- XP balls: `Meta.useXpBall(t, { jewel: u })`; the row of three buttons is in `xpb_ui.js` now (bench, yard, Jeweler).
- The Jeweler: level and bar on every piece, on the sheet its XP, what it gives now and what at level 20 (and when its rule gets better), "7 of 61".
  No selling any more: a sold piece would be gone with its levels. Prices are by kind only (480 to 7,800; earrings x1.25).
- Old saves (`S.jwV` 2): each piece gets the level whose strength is at least what it had (`jwFrom`), the strongest of several alike stays wherever it
  or another was worn (classes, presets, fingers), the others pay what the Jeweler gave for them. A note says so.
- Tools: `jw.py DIST OUT` (old save, the page, clicks, XP balls, buying), `jwplay.py DIST OUT` (XP from kills, cards, 1,500 boss drops without a
  repeat, the recap).

## NOTES 549 — the Mother Mold is mold, not knitting (2026-12-28)

The user, 13:16: "The mother mold boss fight is awesome- but im having a hard time grasping why a knitting boss is inside a dragon- and causing blight?"
13:27: "that doesnt make much sense because nothing else in the game looks knit". Agreed at 13:29: the dragon died, mold got into its warm heart, and it grew into
her; every Blight creature sprouts from her threads; her attacks stay as they are and only look like mold.

- **The fight is the same**: moves, times, places, damage, the caps that are shot (co-op and the bot run through as before). Only looks, sounds and names changed.
- `mold.js` (was `knit.js`): a skin that is drawn in instanced pieces along a net, as the knitting was. `look`: 'round' cushions of mold on felt, 'cord', 'fuzz', 'shelf'.
  A chart cell can be `+ BARE`: only felt there, no round, or a big thing looks like it has scales. `SAT` is the strength of its colours: in the amber light of acts 2 and 3 blue goes
  grey, so it goes up with the hour. `Sprout`: instanced mushrooms that ride on such a skin. `Thread`: uneven strands with streaks along them (no ply, or it is yarn again).
- **Her**: gown, mantle and sleeves of blue mold with toadstools, puffballs and pins of mold on them; a pelt of white mold that parts over the glowing knot; two dragon bones
  instead of needles, a dragon's jaws instead of scissors, a claw of bone instead of the darning needle, a spinning toadstool, mushroom spikes, a sheet of mold; toadstools for the
  engine's wheels. No glasses, no basket, no wool. Yellow eyes.
- **The hall**: the floor is a felt of blue mold with pale cords and rounds; along the wall stand dragon bones that are grown over, toadstools and her children, asleep. They burn away
  with the felt. A child is a post you walk round, and it and the puffballs burst when they are shot (`Brood.shot`, `blast`, `posts`); that is for the feel only.
- **Texts**: level 24 "The dragon's heart is as big as a hall, and it's still warm. Mold got in and never stopped growing. All of the Blight comes from here."; the first forest no
  longer says that the Blight came from there; her page in the Records; names of her attacks (Bone claw, Burning web, Dragon jaws, Spinning toadstool ...).
- **Sounds**: jaws and spikes were steel, now bone and wet wood; the clicking needles are out. `tools/sfx/only.py SCRIPT PACK NAMES` makes single sounds anew inside their pack.
- **Pictures**: the level's card and loading picture, and her on the map picture (`tools/menu_art/part.py x0,y0,x1,y1` renders only a part of the map and pastes it in; 11 seconds).
- Tools: `mo.py OUT.jpg STEPS.json` (stills of the fight, her moves at any moment).
- Cost: 787k triangles while she sits (746k before), 364k when she walks (423k), 18 draw calls more, loading the same.
- Checked: floats, clip, snag, slide as before; stills of all three acts, beginning and end, and on the lowest setting; three machines in co-op; a bot beats her in 260 s.
- CHECKLIST 33 is new: does it explain itself without a text?

## 550 · The Mother Mold: a new body, new attacks in it, and a clean beginning (2026-12-28)
The player: "her attack animations are subpar at best and her actual model is pretty bad. I dont like her face and her clothing is very strange. Theres also a weird glitch when you start the fight and she spawns in. This fight needs to be worked on heavily so it looks and feels right."
- **The glitch**: for the first moments her parts were drawn where they had been carved, blown up over the floor (`lift.py` shows it on 549). Now all of her stays hidden until the model is there AND posed
  (`mother_body.js` G.visible); the loading screen waits for every body the level itself has asked for (`rigsBusy()` in rigged.js, all boss levels gain by it), and the light of the new place is there at once
  behind it (`env.at`; it used to turn from the last place's for two seconds, in every level). The fire's and the giant's surfaces are made ahead too (`lateboss.py`: 0 made late; a strip without normals is
  another program than a plane with them).
- **Her body** (`tools/blender/beh_mother.py` -> `beh_mother.json`, one carved, boned model, 78k triangles): a red toadstool as wide as a house with five of the dragon's horns, a skull for a face, a stalk of pale
  mold with the dragon's ribs round the burning heart, arms and eight legs of root, claws of bone. No clothes. `mother_body.js`: springs for everything, two-bone arms, hands that turn as one says
  (`hand(i, place, where the fingers point, where its back looks, how closed)`), roots that walk or hold.
- **Her attacks** keep marks, times, areas and damage; every movement is new and made with her own body: she drives a root through the floor and tears it out; slams her claws down, the floor cracks and fire comes
  up; two great roots fall; she throws a toadstool off her back; spikes out of her cap, pulled home by roots; walks on her fists; leaps; whips of root; a burning coal out of the floor, held out in one hand while the
  other points where it goes, and bowled; half of the floor's skin heaved up and pulled away; leaps into the strings and hangs there on roots; the four Behemoths in mold are their own models now (`moldy`, `part()`).
  Before a blow a stop at the highest point, after it something that gives (chips, dust, a shake of what she hit).
- **Beginning and end**: a sleeping toadstool on the ember, claws, eyes, then she gets up and roars. When she dies her heart breaks out, she goes grey and falls to ash from the roots up, and her cap sails to one side,
  clear of the ember and of the little dragon's way. What stays is told by the bone (`aCap`), not by where it lies.
- **Sounds**: 28 remade: roots, earth, fire, a big beast.
- **Pictures**: loading picture and card (act 2, the coal), map (`n_mother`), Records text ("The burning heart in her chest").
- Co-op: one who comes in late has her where she is at once, not only in a moment without a move.
- Measured, 549 -> 550: drawing 152 -> 106 calls and 403k -> 282k triangles while she sits, 189 -> 136 and 547k -> 490k when she walks; her own reckoning 0.36 -> 0.8 ms a step here (the body is bent on the CPU);
  loading 4.9 s both; clip 36 -> 22 places of 2,646; a bot beats her in 342 s (325 s before, same seed) with the same damage taken a minute (373 / 367).
- Tools: `strip.py` / `strip2.py` (a move as a strip of frames), `lift.py` (what is seen as the loading screen lifts), `lateboss.py`, `moin.py`, `costpit.py`, `ms.sh`, `mm.sh`.

## 551. The Gunslinger's golden revolver, the Mage's Wild Magic, and a real left hand (2026-12-28)
User: "Fan the hammer and high noon need to look better- theyre not very satisfying. Also we need to make it that if the player has a gun in their left hand it lowers while the ability goes off so they dont have an
additional hand"; "Mage Ult doesnt feel as impactful as it should. Its base damage is also quite low."; "Is the left hand gripping the gun backwards? I dont see his thumb where it should be. This might be the case on
all guns the left hand is holding."
- **Left hand** (`viewmodel.js offBuild`): a gun in the left hand was held by a fist made for a bar, thumb on the far side. Now `leftGripParts` with that gun's own grip and trigger: thumb along the side you see. Dual
  Wield, golden revolver. (The gnome seen from outside had it right.)
- **Golden revolver** (`goldgun.js`): Fan the Hammer and High Noon are shot with one of its own, in the left hand: twirled out of the holster, cylinder and hammer that move, a kick of its own, smoke, twirled back.
  Whatever the left hand holds goes down first and comes up again after (support hand, twin gun, thrown pair, Dual Wield gun); a reload or a crank gun lets the right gun sink too. A grenade thrown meanwhile: the golden
  gun leaves, never a third arm. `guns.js` finish 'noon', material grain 5 (gold with scrollwork).
- **Fan the Hammer**: a solid golden line and a star at every hit, the last shot is larger and throws its enemy back. Damage as before.
- **High Noon** (`noon.js`, `hud.js drawNoon`): a clock face over everyone it picks, one tick each; the hands run to twelve and so does a ring round the crosshair; the gun is held up with its cylinder running; at
  twelve all are shot in half a second, each thrown back a little. Damage as before.
- **Wild Magic** (`spellrun.js`, `WM`): the ground bursts in all four elements as you leave it (3x spell power, 480 units, throws back); bolts 0.6 -> 1.15x that burst and hurt who stands beside (45%, 140 units);
  every eighth is a great one drawn up between both hands (3.6x, 250 units); at the end a star of all four elements (`spell_fx.js elementStar`) that goes off where you aim (9x, 460 units, throws back). The hands
  stand farther apart: the middle is free. Prism Beams 0.55 -> 0.71x. Focused Magic +40% -> +25% (it was a third better than the rest). Higher Ground: the bursts are 60% larger (they all burst now).
  Measured on the same standing crowd, no ranks / all ranks: 1,467 / 2,071 -> 5,814 / 7,871 for one use (Prism 5,274 / 7,742). Per second of cooldown 61 / 97: Gunner 51 / 97, Sniper 59 / 106, Bomber 60 / 121,
  Gunslinger 77 / 153. A step costs the same (2.05 ms, 2.07 before).
- **Sounds**: `sounds_v.py`, pack `pk_cast` (17: draw, shot x3, last, away, cylinder, noon bell, tick; Wild Magic up, bolt x3, draw, great, gather, end). `pack1.py` makes one pack without the others. Fetched with the
  class's shaders (`SPELL_SND`).
- A missile without `onHit` goes through whoever is in its way (`tickPj`): give it an empty one if only its end matters.
- Tools: `ab.sh`/`ab.py` (stills of an ability), `castcost.py` (what a step costs while it runs), `yardprev.py` (the Training Yard's moving picture), `sndchk.py` (which sounds were asked for, and are they there).

## 552. Jewelry shows what it does, not a number (2026-12-28)
User: "Also for jewelry- instead of having a power rating number lets put some intuitive symbols that display what the jewelry piece gives so its easy to recognize what it does at a glance".
- `jewel_signs.js`: a small plate for every thing a piece gives. A plain thing is one picture (heart = max health, helmet = armor, blue shield = shield, boot = speed ...); a rule is "when this, then that": two pictures
  with an arrow (skull > round: kills put ammo back; swap > round: swapping to an empty gun loads it). The colour is that of what you get: red health, grey armor, blue shield, green movement, brass guns and ammo,
  teal spells, orange damage, gold crit, brown the rest. 47 pictures, 24 x 24, readable at 16. `jewelRows(it)` gives the lines with their keys; a new stat or rule on a piece needs an entry in `SIGN`.
- Where: every tile in the jewelry box and the shop, over the fingers and under the ears (what sets a piece apart first, then health, armor, shield; `room` = how many pictures fit), in front of every line on the sheet
  and in the summary, on the card when you pick one up or one levels up, on the recap, and under "Found here" on a level's page.
- The power number is gone everywhere. `jewelPower` still decides inside which piece comes off when there is no room; the sheet says which one ("Replaces the Rosehip Band.").
- The Endless button on a level's page was purple: now brown, green when it is on.

## 553. Menus that got slower, and standstills in levels (2026-12-29)
User: "navigating menus seems to get laggier over time- and im getting major hitches on certain levels- is something causing this?"
**Why the menus got slower**
- Each level picked on the map built the whole level inside the menu (`main.js ahead()` called `ensureArena`): 0.1-1.5 s each here; the map page stood still 4 s in all the first time, 2 s every later time. Gone;
  levels are built behind the loading screen, as they were anyway.
- Old games stayed in memory: the title's battle held the first game for good (`window.__titleFight`), `hud_play.js kitFor` the one before, and levels 21 and 23 hung a piece on the shared map that held theirs. After three
  levels the page held 2,280 MB, now 1,440. `restartRun` disposes the old level's rule first. `tests/review/keep.py DIST KEYS` finds what holds an old game, from a heap snapshot: none now.
- Every redraw of a page added its listeners again to fields that stayed (inputs): set with `on…=` now.
- Going home: the 23 folk and 14 signs are kept from town to town (`FOLK_KEPT`, `SIGNS_KEPT`, `userData.kept`): 7.1 s of work -> 2 s, now behind the curtain mostly.
**Standstills in levels**
- The card compiles a program when a thing is first DRAWN with it, not when it is made. On King's Road 45 of 118 programs had been drawn with before the fight; the rest stood still for a moment each, whenever such a thing
  came up. `warm.js drawOnce`: behind the loading screen one of every sort of surface is drawn once into a 48x48 corner; the level's pieces, the boss's, hands, guns, effects, shadow. Now 0 programs are drawn with for the
  first time in a fight, on all 25 levels (`tests/review/firstdraw.py DIST all`).
- What a fight needs later is made behind the loading screen: `rule.soon(f)`, `Fight.soon/madeAhead/spares`: the Hive Mind's eight rescued gnomes (a stop of 547 ms), chunks, hands, spikes, coals, the mine's plug.
- The guns' pictures are made beforehand (`tools/bake_guns.py DIST` -> `public/ui/guns.json`, name: data URL): each was drawn from its model when first wanted, forty as you stood in town, one as a gun was found (120 ms).
  Cutting them out of one sheet in the game cost as much (a canvas read back). **Run it again for a new or changed gun.** A gun with a skin is still drawn in the game; `thumbR()` gives the renderer that does it.
- `cplank|` was the name of two shapes (cistern and cinder): whichever level came first gave the other its plank. **Names of shapes are global.**
- Tools (`tests/review/`): `longtasks.py` (every moment the page stands still in town, menus, levels, as a player, and why), `lvmem.py`/`procmem.py` (memory level after level), `keep.py`, `lsnc.py` (listeners), `firstdraw.py`,
  `pagepic.py` (stills of the menu's pages), `whole.py DIST KEYS SECS` (a helped bot plays whole levels; DRAW=1: pictures and the loading screen too), `loaderr.py` (does every loading screen come to its end), `twotowns.py`.

## 554. The Mother Mold follows you, looks at you, and the young dragon comes alive (2026-12-29)
User: "The animations for the mother mold are phenomenal and be the standard for our bosses ... She does many attacks that are multi hit- and she stays stationary ... if you move, she attacks where you dodged from for a few
seconds ... theres a move where she puts down a sheet and pulls it from under you- im not a big fan ... when she attacks she stares forward ... These points of concern should extend to the other bosses too"; "when shes suspended here
... the hand movements shes doing are a bit jerky and unnatural"; "the animations for when the dragon comes in after you kill her are pretty poor and stiff- and he just looks up while he walks around".
**Rules for every boss from now on**: each hit of a multi-hit attack is aimed anew when its own warning comes up; a boss looks at a player while it attacks, whenever its body can; her movement is the measure.
- `beh.js Fight.live(M, j, at, f)`: where hit j goes is settled at `at` on the move's clock (the host decides, `rl ['a', id, j, …]` tells the guests). `Fight.watch(x, y)`: whom she keeps her eyes on, with some stickiness.
- **Her moves** (`mothermold.js`): roots, crossed roots, arms, spikes, fists on foot, whips, coal, and all she does hanging (fists, engine, swimmer, sisters) ask `aim(lead)` for every hit, the lead different from hit to hit
  (0.2-0.9 s), so neither standing, nor running on, nor turning back is always right. `T.look` is on the player in every move; hanging she turns with him.
- **The sheet is out** (`m_rug`, class `Skin`, four sounds). Instead `m_blaze`: she draws the dragon's fire in, throws her ribs open, and a stream of it runs after you for 3.3 s (it speeds up; the floor burns where it was).
  Sounds S_BlazeUp, BlazeOn, BlazeRoar (three takes, one over the other), BlazeOut.
- **Her hands while she hangs** (`point`, `drift`, `flare`): one hand leads what she has grown, the way a conductor does, the other hangs and drifts; no more snatching from pose to pose.
- **The coal** always finds a way now (`bowl`): it ends and bursts where it meets the ember or would roll back over her. From the middle of the hall there had been none, and she stood there with nothing in her hands.
- **The dragon** (`cub.js`, `drake.js`): goes where he faces, gets up speed and loses it, turns on his four feet (a foot that stands stays where it is, `plant`), weight shifts, springs with a little overshoot (`SPR`), tail and tilt
  of the head. He flies in, shakes himself, sees the ember, bows before it, leaps, chases it, tosses it up and swallows it, hiccups fire, roars (the hall lights up from it), comes to you, sits down and looks at you, then leads
  you to the door and waits, looking back. The same body in levels 23 and 25: looked at, moves as before.
- Measured: a bot beats her in 410 s and takes 368 damage a minute (373 before); a step 0.8-1.9 ms; nothing is drawn with for the first time in the fight; three players see the same.
- Tools: `movesheet.py` (rows of stills, one move each, while you run round her), `cubfilm.py` (the dragon), `jerk.py` (how smoothly her palms move), `strip2.py`.

## 555. Every other boss follows you and looks at you (2026-12-29)
User (19:52): "These points of concern should extend to the other bosses too if they apply- the are fundamental flaws in boss design"; the Mother Mold's movement is the measure for all of them.
- **Measured first**: `eyes.py` / `beyes.py` (stills from the player's own eyes while he runs round the boss, with how many degrees its face is off him and how far from him each mark comes up), `facing.py` (body and face
  against time, move by move). All nine chapter bosses and the four Behemoths stood through a blow of several hits as they had stood at its first, and looked straight ahead.
- **Chapter bosses** (`alive.js`, new: springs over the played poses, so weight comes late and settles; `look` = which joints turn the head to you, each its share; a move says how much of it is left while it needs the head itself):
  Gatekeeper goes round his key and turns with the stone; King's crown finds its way home, his body goes round 3.4 times as fast while he whirls (he ended with his back to you); Toad turns to you in the air, the pike's bite costs
  him his move and 5% health but no longer stuns him; Stag looks down at you (his head was 20-36 degrees too high); Lamplighter's breath, fan of flames and gas clouds follow, he comes round as he swings his ladder; Gaffer's rivets
  and what falls from the roof come one by one, each where you are then; Mouldwarp's second rake and the Gilded King's second throw are aimed anew. Turning is eased in and out (`body3d.js turnV`).
- **Behemoths** (`beh.js`): `rainOn` / `RAIN` (each stone's place is settled when its own mark comes up), `eyesOn` (the point the head turns to; one watched player with some stickiness), `shoulder` (over the same shoulder while you
  are behind it). Keepbreaker turns chest and head after you. Graft Sisters: each petal, each wave of thorns and the spin itself follow; `turnTo` / `idle`: they turn after you while petals fall and when they have nothing to do.
  Hive Mind: comes round on its hind legs while it rears up, and the mark is laid where it will come down; walks to where you will be. Leviathan: each slap bends its way after you, each swing on the bell rope is settled as it
  begins, bites lead you by a different share each time, the tail leads you (it was aimed at where you had been).
- Danger, damage a minute as a share of 200 health for one who keeps running (before -> now, one minute a third, so +-30%): King 114/275/250 -> 195/282/349, Gatekeeper 130/122/84 -> 76/116/127, Stag 218/316/277 -> 98/270/265,
  Rootworm 74/151/429 -> 174/182/306, Mouldwarp 138/235/112 -> 199/338/277, Keepbreaker 137/219/217 -> 280/226/250, Sisters 297/319/360 -> 321/224/523, Hive Mind 340/343/531 -> 474/213/304, Leviathan 70/71/188 -> 70/71/188
  before its bites led you.

## 556. The Tab screen (2026-12-29)
User: "When pressing tab lets make the leaderboard more prominent- the tab menu could also look a lot better its pretty plain".
- `tabscreen.js` (new), a window in the town's style over the fight; it never takes the mouse, and is made to fit whatever the page's height. On top, the whole width: the leaderboard (medal, class, name, class level, You / Down /
  Out / Host, a bar with the share of the team's damage, damage, kills, headshots). Alone: "This run" with kills a minute. Below: your guns (picture, level, mods, share of your damage), abilities with keys and cooldowns, jewelry, stats.
- Players send headshots, class and class level (`net.js` hs, cl, cv). Numbers are renewed twice a second. `tests/review/tabpic.py` takes its picture in a level.
- Menus: the level page's rows have real pictures instead of grey circles with signs; the last purple outside the class colours is gone; the text beside "Endless" fits on the paper.

## 557. The elements against each other (2026-12-29)
User: "We need to deeply analyze the elemental system to make sure there isnt a combo thats obviously more strong than the others."
- **Measured** (`dps2/elem.py`: every set of one to four elements with its best boosters in the gun's five places, on 6 to 8 guns, against one big target and a crowd of nine; `eltot.py` puts runs side by side). 1.00 = the best build
  without elements on the same gun. Before: fire+frost 1.52, everything else 0.73 to 1.34; on a crossbow fire+frost did 2.7 to 2.9 times as much as anything else, on a machine gun no element was worth its place (0.4 to 0.8).
- **Three faults**: (1) an element was worth one hit however fast the gun fires, so it was worth 5 times as much on a slow gun as on a fast one, and next to nothing on a shotgun's pellets; (2) lightning, steam, storm and plasma got
  every damage bonus a second time (fire and bleeding did not), so they grew with the square of the build; (3) a reaction's size hung on which element came last.
- **Now** (`player.js runProcs / executeProc`): `worth` = how many hits a proc stands for, so that an element adds the same share of the gun's damage on every gun; `flat`: what comes of a hit does not get the bonuses again;
  `REACT` one size for every reaction, `TRIO` 1.35 of it for three elements. `elemScale` counts reloads in. Kindling 7% a level (10%), fire 0.45 (0.5), blood 0.7 (0.8), lightning 0.34 (0.4, but it had the bonuses twice).
  Lightning that finds nobody to jump to goes back into the same enemy at a third: against a boss alone the mod did nothing at all.

## 558. Leftovers of the review (2026-12-29)
- Loose bits (`loose.py`, `looseall.sh`): the last twelve levels looked at. The mine's railing had chains of bars with gaps between them: links that hang in one another now (`props_shaft.js chainOn`). The rest is where it belongs
  (studs, runes on their stones, coins, mould on its stalks).
- **Jerks in the bosses' movement** ("The animations for the mother mold are phenomenal and be the standard for our bosses and behemoths in terms of quality, polish and movements"). `snaps.py` (chapter bosses) and `snapb.py` (Behemoths)
  fight them and look for parts that are somewhere else from one step to the next, and for parts that go from rest to full speed at once. Found and smoothed: legs of every creature snapped at each start and stop (`puppet.js stride`,
  `body3d.js airK`); a chapter boss's head jumped from one shoulder to the other each time you crossed behind it (a fault of 555; `alive.js turned`); thighs and forearms turned over about themselves in one step (`limbs.js pair, Sure`);
  the Gaffer's hook and claw jumped back into his hand from 15 to 40 m away; the Keepbreaker's club, the Mole's spade and the Gilded King's staff jumped between two holds (`limbs.js carry, Sure`); the Hive Mind's body turned over
  when it got up on its hind legs; the big bell of the cistern turned the long way round. Now at most 2 to 7% of a boss's height from one step to the next, except blows meant to be that fast.
- **Grandfather Toad had no mouth**: its roof and its floor were turned away (one-sided faces), so that one looked in between his lips and out through his eyes. Now a vaulted palate, a hollow floor, a throat behind it and a tongue that
  grows out of it. `insideout.py` (new) sends rays at every rig from all round and says where the first face is turned away; the only other finds were the band under the censers' lids and the inside of the Mole's crowns (drawn from both
  sides now). The pike's neck bent all in one joint when it reared up, and the fin on its back stood in its mouth: it bends in a curve now (`pike.js pose`).
- Keepbreaker: while his stones come down he steps round to whoever he is after (his chest and head could turn 60 degrees at most, and you were past that). Hive Mind: its fire on two legs went over the same half of the yard whatever you
  did, and one who kept running never met it; now it is laid round where you will be half way through and runs after you: 27 degrees behind a runner when it starts, 8 when it ends (`beyes.py` DO=... makes a fight choose one move).
- All the models made with `carve.py` built again after the fault of 543 (faces left out though they were in sight): each got back 1 to 100 faces, the largest a metre across on a giant.

## 559. Fairness of the new bosses, and a few leftovers (2026-12-29)
- **Is it still fair?** `dodge.py` (three sorts of player against each move of each boss, hits per time it is done) on the build from before 555 and on the live one: the player who stands, sees a mark, and runs out of it a quarter of a
  second later is hit about as often as before (first third 0.0 to 0.9, nearly all within 0.3 of before); every move still has an answer (stand off, go round, or step out). Only Mouldwarp's two swipes had become unavoidable (0.4 -> 1.8
  of 2): both marks lay on the floor at once and each came 0.42 s before its blow. Now 0.55 s, and the second is laid when the first is over; he stops short of you instead of walking into you.
  (The test player picks the nearest way out even if that is into the boss: a move that is bad for 'late' and 0 for 'back' is fine.)
- The Rootworm's tail blow threw an error when it was chosen before his tail was out of the ground (`WormTail`): it is left out then.
- Co-op of all nine chapter bosses (`coop_boss.py LEVEL`): the same moves at the same time, every mark in the same place on both machines, no errors. None of them has a stiff part (`stiff.py`).
- The windmill's fallen hat on level 21 is red (it was as green as the meadow, and the mould on it looked like stones).

## 560. Slopes (2026-12-29)
- **Coin hills (levels 22 and 25)**: brown sticks lay all over them. They were the beds of rock that the ground's shader puts where it is steep (from about 40 degrees), showing through the coins. On coins that starts only at about 60 degrees now, and there the rock is not painted over with coins any more (they ran down it in stripes).
- **Rock and turf on a slope (every level outdoors)** ran into one another in a grey smear. The rock comes out block by block now, each block with an edge of its own (`rockK` in `render.js`: the number of the block one is on), and the edge follows the dabs the ground is painted in.
- **The shadows' six programs** (one thing, many, many in colours of their own; each with and without normals) are all drawn with once behind the loading screen; two of them could come late, for example when the Rootworm came up. `late.py` finds none on any level now, also when each level is the first one played.
- Tools: `steepg.sh KEY` (how steep the ground is and where), `twoviews.py KEY N OUT` (the same places in two builds, the views that differ most), `late2.py` (late.py with the shader's own text).

## 561. Five programs made again on every visit (2026-12-29)
- Going into a level a third time (and every time after) had the graphics card make five programs again that it already had, and keep both: a longer loading screen, and memory that never came back (about 40 MB a visit here; 10 MB a program with the software renderer). `warm.js` keeps the first thrown-away surface of each pair of shaders for good, but that surface was thrown away a second time later on, and that freed it after all. Now it is held for good (`STAY`), and for each renderer by itself.
- Measured (`tests/review/progleak.py DIST KEYS`, as a player goes, with the menus in between): web, pit, abbey, web, pit, abbey: 0 programs made on the second visits. The graphics process over six visits to level 7: 2,073 -> 2,086 MB (was 2,064 -> 2,190 over four).

## 562. Two things teammates saw wrong (2026-12-29)
- **Level 25**: a friend who went over the edge came back through the air by himself on everyone else's screen; only he had the dragon under him. Now the dragon goes to him there too (`rules_jaws.js mate`): who is over the edge is told from where he is (`over`, the same test as for yourself), nothing new is sent.
- **Come-Back Kid**: on the others' screens both boomerangs stayed in his hands while one was in the air. The one that is thrown is gone from his hand until it is back (`net.js pairOut/pairShow`, called by `entities.js ghostBoom`).
- Tools: `coop_jaws.py 25`, `coop_boom.py LEVEL` (two machines, pictures from the host's eyes; the renderer is only switched on for the picture).

## 563. Whole levels on two machines (2026-12-29)
- `tests/review/coop_whole.py KEY [SECS]`: a helped bot plays a whole level as the host, a guest is beside him; every three seconds both screens are compared (objective, section, boss), and whether the level ends on both. All 19 levels with a journey end on both, no errors; the guest's objective is at most one look behind when it changes. `coop_beh.py` on the five Behemoths: every mark on the floor in the same place on both, one who joins late has the fight as it is.
- The bot can't walk down to the deep mine by itself (level 16), alone or with a friend: it goes in a straight line. Not a fault of the level.
- `flick.py` on level 1 again: only leaves and water move. Dead knots shrink away within 1.7 s, so none is left hanging when its gate opens.

## 564. The later the boss, the harder it hits (user, 2026-12-29: "do bosses and behemoths scale in damage relative to their placement in difficulty? For example does mother mold do more damage than the grafted sisters?")
- Measured first (threat.py, behthreat.py, a bot that keeps moving). On paper damage rose 3% a power level, so the Mother Mold's standard blow was 66 against the Sisters' 52. In a fight it did not show: most of her attacks are her lighter ones, the Sisters did a little more a minute than she did, and your health grows by 5 with every class level.
- He was asked and said yes: `enemies.js`, bosses and Behemoths only, a second factor `1 + 0.031 x (power - 4)`, up to power 20. The Keepbreaker and everything before him is as it was. The standard blow of the Behemoths is now 47, 59, 72, 85, 97 (it was 47, 52, 57, 62, 66), so each hits about a fifth harder than the one before. Chapter bosses climb the same way: 32, 40, 44, 46, 47, 54, 66, 70, 67 (the Gilded King hits most often of all).
- Regular enemies, health and the shares of the single attacks are unchanged.


## 565. Reloads again, all of them (user, 2026-12-29: "really refine the reloads again. The six shooter's bullets just float into place for example … we want them to feel very smooth and stylish")
- **Why things floated**: the left hand in a reload was one of two stiff hands shown in turn, and what it brought flew the last of the way by itself. Now it is the jointed hand that casts the spells (`casthand.js`), at the size of the one on the gun: `loadhand.js` (LoadHand). It lets go, opens, closes round what it fetches, and that is fast in it until it lets go again. How it holds a thing is worked out from the thing (`solidOf`, `graspOf`: palm laid on, every finger closed until it touches; a finger that finds nothing lies beside the next one, it does not roll into a fist).
- **`reloads.js`**: every kind of reload written new, as keys: `RELOADS[kind] = { gun: the gun's path, plan(C): what the hand does and holds, tick(C): parts, sounds, blows }`. The old cases in `viewmodel.js` (`switch (f.reload)`) only run if the jointed hand is missing.
- What is new to see: the Saloon Six (rod pushed with the palm, brass falls, a loader pressed in with the thumb, twisted off and tossed over the shoulder, the cylinder set going with the fingers, shut, once round); pistols thrown up and caught on fresh magazines (Sidewinders); shells lie across the fingers and are thumbed in one by one; the two hulls of a break-open gun go over your right shoulder, not at your eye; dice shaken in the hand, thrown into the cup, the palm clapped on and the cup shaken; the House Edge gets a stack of chips dropped in from above (its magazine was a plain box); magazines are held by the hand from in front, rounds show between their lips.
- **The loading arm must hang in `vm.root`** (scaled 0.31 like the gun), not in `vm.scene`: it looked right in size but lay behind the gun. Its elbow goes out to the side when the hand is high, so a sleeve is not across the view.
- The hand leaves and comes back the way its palm does not face (`Plan.off`): open fingers went through the fore grip.
- **Dual Wield**: the gun in the right hand dips to the belt and comes up full (its magazine went out and in by itself), the left one stays up and can go on firing.
- Tools: `reload.py` (EYE: a second camera; PRE: dual, smith, robe, gaunt or any code before each reload), `grips.py` (how the hand holds what it brings, from four sides), `thumbs.py` (the same hold with other thumbs), `reload_edge.py` (every reload empty, with rounds left, very quick, broken off, with an ability in the middle: what is left over, what is in the air, time of the first plan), `gparts.py`, `gparts2.py`, `pairs.py`.

## 566. The Engineer's arms (user, 2026-12-29: "the tesla coil ability is just floating. I wanted his turrets to extend out of his back like bionic extensions, and come into frame on the side of the screen so its not too obstructive visually")
- Two mechanical arms: the turret (hold Q) over the right shoulder, the Tesla Coil (1) over the left. Two links on one axis with a toothed wheel at the elbow, a ram that really pushes (barrel on one link, rod on the other), a belt of cartridges or a cable along the outside. The turret stands in a crook at the end of it; the coil is a claw of five brass fingers that open, with ball lightning (`spell_fx.js ballLightning`) between them.
- Models: `gear_models.js armParts, armPack, spit`. How they move: `backarms.js` (BackArm: two links reach for a place; ViewArm: yours; ghostArm, ghostPack: on a teammate; onBack: where the muzzle or the claws are on your back, in the world).
- **Your own view**: they live in `vm.scene` (80 degrees across on every screen), so they are at the same place at the side whatever the shape of the screen: hand at about two thirds of the way out, elbow near the edge, a little under a fifth of the height. They come in from behind you in 0.25 s with a little overshoot, the head or the claws open last; they swing behind as you turn, sink as you jump, and move further out down the sights. `toView` turns a place in the world into this scene's axes (its angles are not the camera's): the turret and the claws point at what they hit, also behind you.
- **What starts close to the eye fills the screen**: bolts and tracers are drawn from 150 to 250 units ahead on the line to the muzzle (`ViewArm.world`), but a shot is reckoned from 56 units: from further out whoever stood right in front of you was missed (a quarter less damage, `abil.py`). Damage is what it was.
- **On a teammate**: both arms out of a copper pack on the back, clear of the hat's brim. `fx.both(k, here, there)`: an effect drawn at one place for you and at another for the others; shots leave from the arm on both screens.
- The old shoulder turret's plate, strut and bracket and the old coil's arm are gone. Texts say "mechanical arm".
- Tools: `gear.py` (both arms at given moments, ENEMY=1), `armzoom.py` (large), `armcases.py` (turning, aiming, someone behind, reloading, going away), `coop_gear.py LEVEL OUT [CLASS]` (from a teammate's eyes, from all sides, FOE=1), `latecls.py` (shaders made only at a class's first cast), `relshots.py`, `relfilm.py` (reloads in a level as pictures or as a film).

## 567. Three sounds that were never there
- The Gusher's spill while reloading, enemies that burst into flame when they die (Boiling Blood) and one boss's fire asked for sounds that do not exist (S_Slime, S_Explode, S_Fire): silent, and a failed download each time. Now S_Splat, S_Explosion, S_Flame.
- `tests/sounds.mjs SRC`: every sound the code names has to exist (part of the release checks from now on). `missing.py DIST [KEY|all]`: every file the game asks for and does not get, through all guns or all levels.

## 568. Hard Behemoths out; five psiloshards make a gun legendary (user, 2026-12-29 14:00)
- "Remove hard mode behemoths. Instead of getting legendary weapons from them, you can spend 5 psiloshards to turn your weapon into its legendary variant. It gets +75% damage and you can pick one of three additional effects per gun. These perks should be catered to each individual weapon. You can swap its perk for the cost of 1 psiloshard later if you wish."
- **Gone:** `hard.js`, the hard mode button, its reward and its texts, the psiloshard slots (+10% each).
- **A legendary gun is the gun, not a second one.** `Meta.makeLegend(gun, perk)`: level, mods, keystone, hybrids, evolution and loadout go over to 'Legendary X' (`legendOver` in meta.js), and the plain X is no longer owned beside it (`ownsGun` false, `hasGun` true: use `hasGun` to ask whether somebody has a gun in either form; `gunNow('Intervention')` for the one he has). `data.js LEGEND_DMG` 1.75 is in the gun's own damage (and its burn), so everything reckoned from it has it too.
- Mastery counts a gun once. Whoever had X and Legendary X both at 30 keeps the level the second gave (`S.mlKeep`). Old saves (`legV`): shards come back out of guns, legendaries stay and pick a first perk free. Checked: `mig568.py`.
- **Where shards come from:** every Behemoth won gives one (`SHARDS_BEH`, spoils), beside the 1 in 20,000 from any enemy (100,000 kills for one gun would have been the only way otherwise).
- **108 perks** (`perks.js`), three for each of the 36 guns: a second set of the hooks a special has, laid over it by `withPerk` in `sigOf`. New hooks: `magAdd, stats, speed, reach, rangeK, recoil, ricAdd, chainEnd, caught, pBounce, pMake, flameCol, rollAdd, homeK, pressK, venomK`; `C.pelletAdd`, `C.fan`. A perk never needs the special. `E.expose(k, secs)`: takes that much more from everything, really that much (a mark, `markAmt`, is only one more bonus in the sum), also from teammates (the host reckons it).
- Measured (`dps2/perks.py TAG guns`, against no perk: one target, far, nine of them): mostly 1.1 to 1.5; the ones that slow, stun, shield or speed you up give little damage. Test targets now stand on the floor (they hung 3 m up, and nothing that burns on the ground reached them).
- Loaded Dice: any two alike are a double however many dice are thrown (all of them had to be alike, so Split Shot made doubles rarer).
- Lectern: a panel with the gun in its finish, the three perks (`perk_signs.js`: enamel coins with the jewelry's pictures and 15 more), what it takes, a second press to be sure; then the big reveal. The perk also shows on the mod bench, the loadout card, the Tab screen, and in the Training Ground, where each can be tried.
- Tools: `lect.py` (the panel, step by step), `perkpic.py DIST OUT KEY "Gun:0,Gun:2"` (each perk in use), `pkdbg.py`, `mig568.py`.

## 570. Psiloshards stay rare (2026-12-29)
"I wanted them to be rare, we can adjust it to 15k instead of 20k." The one every Behemoth gave since 568 (my idea) is out again: `SHARDS_BEH`, the row on the level's card, the line in the spoils.
A psiloshard only drops from a kill, any kill, 1 in 15,000 (`mods.js shardChance`; it was 1 in 20,000). The Lectern says so when you have too few.

## 571. Attacks lead your movement less; the bell is smaller (user, 2026-12-29 17:45)
"Attacks like his bell, and projectiles that predict your movement are now a bit too difficult to dodge- especially the bell because its so large of an area of attack. In the grafted twins behemoth fight when they spawned stuff to attack you, they predicted your movement too well as well. Needs to be toned down a touch."
- **Behemoths** (`beh.js lead`): a place ahead of you is now worked out from the pace you have kept up for about a third of a second (a quick step to the side is not followed at once), only `leadK` of the way (0.7; Leviathan 0.55; Graft Sisters 0.66), and never more than 4.5 m. What falls in a shower uses `rainK` where a fight has one. The Keepbreaker's volley leads by 0.72 instead of 0.9.
- **Graft Sisters**: hands from the ground, blossoms, briar and the drops of the dance lead by 0.45 to 0.5; a hand gives 0.96 s of warning instead of 0.82, they come 0.07 s further apart and up to 1.3 m off.
- **Chapter bosses** (`bosskit.js ahead`): 12 % less.
- **The great bell**: 460 across from its middle instead of 640 (`GB`), so the slam hits within 5.2 m instead of 7.2, the roll along the floor is 9.6 m wide instead of 13.2; 1.32 s of warning for the slam (1.15), 1.35 s for the roll (1.15), 1.9 s for the swing round (1.7).
- Measured with `behthreat.py` (a player who keeps moving and gets out of a mark after 0.38 s; 90 s an act): Leviathan 8 / 6.7 / 12.7 hits a minute before, 4.7 / 2 / 6.7 after; the bell alone 14 hits in 90 s before, 5 after. Graft Sisters 15.3 / 12 / 17.3 before, 11.3 / 14.7 / 14.7 after (before the longer warning of the hands).

## 572. The Leviathan made anew: half the size, on four feet, awake (user, 2026-12-29 17:45)
"The axolotl boss is far too big- and his animations and behaviors need the most work. The hearing mechanic doesnt really add to the fight- and he spends too much time coiling on pillars."
- **Body** (`axo.js`, new; the model from `beh_levi.py`, its bones unchanged): drawn at 0.5 instead of 1.1, its trunk at 0.86 of its length: 24 m from nose to tail instead of 54, its back about 3 m high. The old one (`levi.js`)
  was laid along the way its neck had come, like a train; only the Mother Mold's mold copy of it still uses that.
  - `axo.js` has a middle that goes somewhere (x, z, yaw, y); shoulders and hips each bend away from that; feet stay where they were set down and are lifted in turn (crosswise at a walk, bounding at a run); the neck
    turns to what it looks at, whatever the shoulders do; every length of tail follows the one before it a little later, in the world's frame, so it whips by itself; gills, collar bell and belly come after everything.
  - A fight writes numbers into `W` each frame (`still()` puts them back to rest), all of them go through springs. `flip()`: over backwards off a wall is the same as facing the other way.
  - A foot that is told to be somewhere else at once gets there in a fifth of a second (`q.op`), so no move can make one jump. `tests/review/pops.py DIST ACT SECS`: which joint moves in a way it did not a frame before and after.
- **Face**: big amber eyes that follow you (the eyeballs and lids are the game's, `P.eye` in `levi_rig.js`; it blinks, squints before a bite, shuts them when it shakes itself). They were small, milk white and out at the
  sides, and its nostrils were taken for its eyes; those are two small slits now.
- **Fight** (`leviathan.js`): no more hearing, no dinner bells, no climbing about on the vault, no winding round pillars. Between attacks it goes round you 11 m off, eyes on you (`prowl`; the host sends where to, four times a second).
  - snap (2 to 4 bites, left and right), slap (hands), spin (tail once round: jump), over (up on its hands, its tail comes down over its head), slide (on its belly; drifts round and goes again at you, 1 to 4 times;
    off a wall it turns over and goes on; from the second part on, what it slides into of the four middle pillars falls, two at most), leap (one jump on to a pillar, 0.5 s there, and off it at you), jet, shake (the water off
    its back comes down as eight balls), song (get behind a pillar).
  - Second part: the vault, as before. Third: it runs up a pillar, jumps to the great bell, comes down with it and roars from on top of it; then slam, whirl, bowl with it on its chain.
  - It wakes up: asleep under the falling water with its nose under its tail; a stone rings the bell; a yawn, a stretch, it shakes itself, sees you, roars.
  - Every hit of a move is aimed anew as its mark appears. Leads by 0.62 (571).
  - Running into things (`slideLine`): its nose is 9.5 m before its middle, so what it slides at has to be thought of early. At a wall it is reared up by the time it gets there, its feet go up the wall and it comes over
    backwards; at a pillar it butts it with its head at 9.2 m and turns over. A slide that would only graze a pillar is turned a little (at most 0.28) until it either hits it squarely or goes past. The same pillar was counted as
    fallen twice (the next slide is planned 0.02 s before the bump): both sides count now what is down and what is due to go down in this move.
- `cisternworks.js`: `Wake` (two sheets of water beside what slides), the great bell 300 across from its middle; the stars and the mirror in the water go by the smaller body. `fxsolid.js` kind 6, a drop of water: thrown-up water was the
  same tumbling lump as stone and looked like ice.
- `enemies.js fallApart`: no ball of fire two seconds after any Behemoth's death.
- Sounds: S_LevShake, S_LevYawn (`sounds_x.py`).
- **Numbers.** Bot 4:35 and 4:52 (health 4.2, was 5.1; the old one 6:12 with the same bot), hurt 33 to 148 a minute. Somebody who keeps moving and gets out of a mark after 0.38 s: 3 to 5 hits a minute at first, 3 to 8, 3 to 6.
  The fight costs 0.72 ms a step (0.61 before). `late.py` 0. Two and three players: same moves, acts, bell, end; at most 122 apart.
- Not checked: how it feels, and the sounds by ear.

## 573. The sounds made anew (user, 2026-12-29 18:21)
"we have a lot of sound effects that are stereotypical "claude" sound effects … we need to remake any sounds from scratch so theyre unqiue to our game"
- What was wrong: the old kit (`tools/sfx`) put everything together out of the same few parts: a sine that drops (thud, boom), a burst of filtered noise (click, whoosh), an FM bell, a plucked string going up A minor (level up, upgrade, win),
  a saw through four formants (every voice). Shots were library recordings, all from the same range, with the same echo after 0.13 s, and an oscillator thump under each made by the browser.
- **`tools/foley`** is a new kit. Nothing sweeps, nothing is a tone generator. A sound is a contact between things, and what a thing sounds like follows from what it is (`kit.py`):
  - bodies by their modes (bar, tine held at one end, board, disc, cup, skin, lump, tube) and stuff they are made of (`MAT`: how much a mode loses a turn, how much whatever its pitch, more for the high ones); `hit` presses two things
    together for so many ms (soft and heavy long, small and hard short); things bounce and rattle (`bounces`, `rattle`).
  - `rub`: a tip read over a rough line of heights at the speed it moves; `creak`: holds and lets go; `snap`, `tear`, `strew`: crowds of small contacts, few big, many small.
  - air: `swish` (each bit of a stick sings at the speed it goes by its thickness), `blow` (breath through hollows), `puff` (spores), `powder` (a hard front, then a crowd of small blasts, each a jump of pressure and a sag) and `boom` (the air
    in front of it, heavily damped).
  - water: `bubbles` by their size, `splash`, `slime`. Waves in pipes and strings: `reed`, `horn`, `bottle`, `gut`, `wheel` (hurdy-gurdy), `twang` (jaw harp). `throat`: a tube of flesh with a tongue in it, folds that miss a beat.
  - `place`: the walls of a room, one after the other. The gnomes' own five notes (`JI`: 1, 8/7, 4/3, 3/2, 7/4; root 139 Hz): neither major nor minor, no runs up the scale.
  - Takes are the same thing done again (another place on the board, another force), not the same file at another speed.
- **Guns** (`s_guns.py`): 38, three to five takes each: charge, barrel hollows, chest, then lock, spring, stock, brass. Measured against the recordings (how long it stays loud, how much is bass, how peaky: `feat.py`). The Will-o'-Wisp is
  breath over a bottle, the Tesla Coil a jar letting go forty times, the Boomerangs a slat turning, the crossbow a gut string and a board. Legendary guns play their gun's own shot (they fell back to a stand-in before).
- **The rest of the first part**: steps, jumps, hands on a gun (`s_body`), hits: the Blight is fungus, it thocks, snaps and puffs; a hit is a tap on a nutshell, a headshot a cork and a cracked nut, a crit a spoon on a tin cup (`s_hits`);
  menus and prizes: box lids, latches, coins, thumb piano, spoons, frame drum, jaw harp, hurdy-gurdy (`s_ui`); voices (`s_beasts`); blasts, sparks, fire, frost, tricks (`s_magic`).
- **`spaces.js`**: the echo is that of the place now (15 kinds: open, forest, marsh, street, court, hall, cistern, cave, crypt …); it was one hall for the whole game. `descent.where()`.
- `gunsound.js` only plays files; team mates' shots come from where they stand. A kill's sound does not climb with the streak any more.
- All single files are in three packs now (`pk_core`, `pk_guns`, `pk_ui`; `foley/pack.py`): 176 files fewer in public/audio and on the artifact. Packs are looked at anew each time (`cache: 'no-cache'`), since the places of the sounds in
  them come with the code.
- Levels: each plays as loud as the one it replaces (`levels.json`; loudest 100 ms, K-weighted). `listen.py` writes down what the bot's game plays, `mix.py` mixes it with the old and the new set: level 6, 30 s: -18.2 and -18.9 dB, the same
  things on top. `atest.py`: every sound decodes, every gun fires, every place's echo in under 25 ms.
- Not checked: how any of it sounds. That is for the user's ears.
- Part two (level packs, beds, music): 574.

## 574. The sounds made anew, part two: the levels, the air, the band
- The thirteen packs of the levels and their bosses (`s_p_wood, works, hill, hive, tomb, cist, hoard, wing, ribs, heart, jaws, cast`, and `gob` for the goblins to come): about 550 sounds, each from what it is in the game: the stag's horns are bone
  and bark, the engine is a pipe that breathes and a wheel that knocks, the Rootworm grinds pebbles, Mouldwarp digs wet earth, the King's gold is a crowd of coins, the axolotl gulps and slaps on wet stone, the Mother Mold tears roots.
- **The air in each level** (`s_beds.py`, 21 loops of 8 s): wind by its reeds and leaves, water by its bubbles, a hall's pipes, a hive's wings, drops in a cave with the drops' own notes. Small things happen in them (a chain, a bird, a rat, a creak), so a loop is not a hiss.
  Little under 240 Hz, so that small speakers give them too.
- **The music** for whoever has no songs in the radio (`score.js`, `tunes.json`, notes from `s_band.py`): it was a saw bass, a triangle arpeggio in A minor and a drum out of an oscillator. Now a few gnomes: thumb piano, lute, frame drum, slap, spoons, seed shaker, small bells,
  jaw harp, bottle, horn, and a hurdy-gurdy that hums under it. In seven (fight, boss), six (village) and five (calm), on the gnomes' own five notes. The browser plays it step by step, a few thousandths of a second off, like hands. `band.py MODE SECS OUT.wav` plays it without the browser.
  As loud as the old one or a little less (fight -19.0 against -17.5 dB).
- No oscillator makes a sound in the game any more. `S_AmbCasino` is gone (the casino is shut), the old kit `tools/sfx` too.
- Checked: all 1058 names load and decode, 15 echoes under 22 ms, all guns fire; the bot's levels 12, 20 and 24 mixed with the old and the new set: within 0.5 dB, the same sounds on top; every gun two seconds long at its own rate: -1 to +2 dB against the old one.
  "Not possible" (S_Deny) 2.5 dB down, Copperhead 1 dB up. Not checked: how it sounds by ear.

## 575. The mix (user, 2026-12-29 20:45: "make sure the audio is mixed properly as well")
- **How it is measured** (nobody here can hear it): `tools/foley/listen.py` has the bot play 90 s of every level and every boss and writes down each sound, how loud it was asked for and where it was; `render.py` plays that list through the game's own
  mixer (the real `audio.js` in an offline audio context: buses, echo, ducking, compressor, limiter) as a whole and group by group; `scan.py` gives loudness, peaks and what each group has of the whole; `audible.py` asks, for each sound that matters,
  how far it stands above everything else in its best band in its first 0.3 s; `table.py` lists how loud each sound arrives.
- **What was wrong**: (1) far too hot: the straight sum of a fight peaked 7 dB over full scale, a tenth of the time the compressor and limiter took off 5 dB and more, -11 to -14 LUFS all the time; (2) every sound faded with distance like a footstep (full at 3.5 m,
  -10 dB at 10 m, -23 dB at 40 m), so a boss roared 15 to 25 dB under the gun: 29 % of the boss sounds near you stood clear of the rest, a third could not be heard at all; (3) prizes and menu sounds as loud as gunshots; (4) up to 28 groans and 14 explosions at once;
  (5) the built-in music 18 dB under everything; (6) at full volume the output clipped (the volume came after the limiter).
- **Now**: `tools/foley/mixspec.py` says for all 520 sounds what each is for, how far it carries (a step 3 m, a blow 10 m, a roar 18 m, a falling tower 25 m) and how loud it should arrive; it writes `mix.json` (what `pack.py` adds to each trim) and `src/audio_mix.js` (CARRY, JOB).
  In `audio.js`: **ROOM** (so many of a kind at once: six groans, five explosions; the quietest goes for a louder one), **GIVE** (a boss's roar, a blow, a warning close by: the crowd, the music and your gun step back for a fifth of a second to a second),
  a bus for the crowd (`lowBus`), a gentler end (glue 1.8:1 at -17 dB, the volume before the limiter, ceiling 0.92). `gunsound.js`: a burst that goes on steps back by up to 3 dB; turrets' and team mates' shots do not count as yours.
  `radio.js`: every song is brought to the same loudness (`loudOf`, eight seconds of it), at most 6 dB either way. The air of each place is levelled by its loudness (-32 LUFS), the band sits about 11 dB under a fight.
- **Result** (34 sessions): fights at -15.5 to -18.9 LUFS, true peak -0.9 dB at most, limiter at work (more than 1 dB) under 7 % of the time (it was 25 to 80 %); near boss sounds that stand clear 29 -> 62 %, that are lost 33 -> 9 %; enemies' attack sounds clear 53 -> 87 %, lost 8 -> 2 %.
  Frequencies: even from 40 Hz to 1.5 kHz, then 3 dB less each octave. The whole game is about 3 dB quieter than before at the same volume setting.
- To add a sound: give it a line in `mixspec.py`, run `mixspec.py`, `pack.py`.

## 576. The old sounds are back (user, 2026-12-29 22:28)
"Revert the sound effect change and instead make me an artifact displaying all the sounds you made"
- The game sounds exactly as it did at 742b6d5: the old files, `gunsound.js`, `audio.js`, packs, trims, `tools/sfx`; the mix of 575 went with it (it was made for the new set). The only difference: sound files are looked at anew each time
  (`cache: 'no-cache'`), because the packs keep their names while their contents change, and a browser that still held the new ones would have played garbage.
- What was made (573 to 575) stays in `tools/foley`: the kit, all scripts, the measuring tools, the band. Nothing of it is in the game until he has heard it and says which.


## 569. Chapter 6 begins: the goblins, level 26 The Red Road, and the realms beyond the valley (user, 2026-12-29 14:00, 15:36)
"what comes after map level 25. You've become a legend to the gnomes, and other realms want your services. The maps after 25 will require mastery ranks (rank 3 for 26, and an additional mastery rank for every level after ...) ... All the enemies for this chapter need to be new and fit the goblin world setting." "when modeling our enemies they need to be whole shapes rather than overlapping objects"
- **The folk kit** (whole shapes). A creature is told in parts as before (`gob_*.py`, `gob_kit.py`), but `folk_whole.py` melts what is one body into one surface (a grid of distances, marched, thinned out to 16k / 5k / 2k / 0.8k triangles in four steps), and every corner knows up to four bones.
  `folk.py` holds the colours, the grain (skin, hide, cloth, iron) and the pieces he can be shot at; `folk_pack.mjs` packs a lot of them into `public/folk_gob1.json` (level 26) and so on. In the game: `folk.js` (drawn in four steps of detail, one call a kind and step, bones in a texture, their own shadow pass),
  `folk_moves.js` (how each moves: gaits by springs, stances), `kin.js` (what each does), `carve2.js` (skin that looks cut, not kneaded). A tool for seeing them: `/home/claude/gob/{film,lineup}.sh` (`tools/look/light_red.json`). `folkply.py` gives them as figures for the menu pictures.
- **The fifteen**: Basher (pot on his head, club with nails), Nipper (forks), Slinger, Lancer on a Boar, Lump (an ogre who throws goblins), Swiper (the thief with the sack), Flapper, Slicer, Doorman, Drummer, Tall Fella (three in a coat), Boomer, Hexer, Digger. The first seven are in level 26; the other files are not sent out yet.
- **Level 26, The Red Road** (`ch6_red.js`, `rules_red.js`, `boars.js`, `locks.js`, `props_red.js` rock and plants, `props_dwarf.js`, `props_gob.js`). The dwarves' road, morning. Canyon with the toll camp; the wall of stakes; the great bridge with the war wagon across its end; the yard where the goblins race their boars; the dwarves' gate.
  Mechanic: BOARS. Shoot a rider off and his boar can be ridden (F; Shift charges, Space jumps), it runs over goblins, tents, fences. A padlock (`Lock`, a knot of iron) instead of a knot of the Blight: on the pen (then ride through the wall), on the wagon (its team bolts and takes it over the edge), on the big pen (the herd follows whoever rides: three times into the gate,
  the third time you ride on through). Nobody rides: a boar does it by itself after 50 s, the herd rams the gate on its rounds.
  Tents that still stand let goblins out; ridden down they do not.
- **Order and rank**: `dest.js` `stand` marks the Last Stand, no longer the last in the list; `T.rank = n - 23` from 26 on; `Meta.rankOk(L)`. The map page has two boards: The Valley, Other Realms (`ui/scene/map2.webp`, `tools/menu_art/map2.py`, `map2web.py`, pieces `mr_*`; add a landmark for every new level and draw it again, 5 minutes).
  A level whose rank is missing can be looked at but not played. The first time in town with 25 cleared, Brokk the dwarf comes and asks for help (`unlock_fx.js` `dwarves`, picture by `people.py g_brokk`). The host's rank counts; friends can come along.
- **Prize** of a level beyond the valley: a Superior XP Ball and a piece of clothing its people left behind: `back:gobbanner` (made out of the goblins' own prop, `propGeo` in `challenge_cos.js`: any shape out of `props_*.js` can be worn).
- **How many**: 0.96 of what the power gives (about 1,740 alone); `cast.hv` the share of heavy ones, `cast.cap` how many of a kind may be alive (ogres 8, slingers 18): they pile up otherwise, because they are slow or stay far off.
- **Room**: tents, fires and pots stand by the walls now; the middle of the camp and of the bridge is free (over 4 m from anything: 13 % before, 34 % after).
- **Sounds**: the goblins' 45 are new and stay (no older ones exist): `foley/gob_only.py` puts them into the old set as `pk_gob.mp3`.
- Fixed on the way: the program for the goblins' shadows was made when the first of them came (`folkShadowAhead`, warm.js); a body drawn before it had been told where the eye is (`puppet.js draw`).
- **Tests**: `gob/run26.js` (with play.sh: the whole level, padlocks shot, boars ridden, three rams; ends 15 s after the gate opens), `review/realms.py` (the map page with too low and high enough a mastery level), `review/coop_whole.py redroad 900` (two machines to the end, same objectives), `review/late.py` 0, `review/simprof.py` (what a step costs: 5.3 ms with 88 goblins here, 3.9 in level 23),
  floats (rock walls and posts at the gorge's edge only), things 6 of 6, pockets off 0, snag 1.8 %, plan 34 % over 4 m.
- Not checked: how it feels to ride, real frame rate, real sound.

## 577. Level 27: Flingtown, and Skarn on Grimtooth (chapter 6, user 2026-12-29 14:00)
- **The place** (`ch6_fling.js`, `props_fling.js`; key fling, dusk, rank 4, power 23): the goblins' town on three flat hills with a gorge between each: the market, the stacks (houses piled on houses), the chief's yard. Houses made of what they have carried off: a barrel, a boat, crates, a kettle, a bell, a cart. The hills' sides are towers of rock (`cliff`), the outer hills `mesa`, each with an engine on it. The dwarves' door you came through is shut behind you.
  `dest.js pw`: a place may say its power itself (23; powers go up by two a level from here). `air.dusk 0.85` and the moon (`U.moon`) stand behind the kennel.
- **The mechanic** (`flings.js`, class Flings): catapults. Small ones (5) throw you where you look (F; a ring on the ground shows where; what you land on is hurt). Great ones throw you over a gorge (2.35 s). Engines on eight hills round about throw goblins over (about 4 in 10 of those that come on the second and third hill, 4 to 5 in the air at once; a mark where each will land, a streak behind him, he can be shot on the way: `E.flung`, stance `toss`).
  Whoever is thrown is moved by his own machine (`g.carry`); cues `fl`, `lob`.
- **The way** (`rules_fling.js`): clear a third of them, shoot the padlock on the gate of the great catapult, climb in; the stacks; at two thirds the padlock on the second one, in whose spoon an ogre sleeps (Body3D 'Lump' through `g.actorDraw`, new stance `doze`): he flies into the chief's bridge and it falls (it crushes what stands under it; the ogre gets up again on the other side); from then on that engine throws you too, over the gate. The yard, the rest of them, the chief.
  The entrance of an engine is a gate like a ride's (`rideGate`): a board with a picture of what will happen to you. `fallen()`: whoever gets over a rail is put back.
- **Skarn and Grimtooth** (`boss_skarn.js` his body and the wolf's, `skarn_moves.js`, `wolf.js` how they move, `boss_skarn_ai.js` what they do; carved by `gob_skarn.py`, `gob_wolf.py`, set `gobwolf`). He howls on the kennel roof in front of the moon (`perch`), then leaps down. Eight moves: pounce, ride past with the cleaver, hatchets, horn (goblins come flying), jaws and cleaver, bombs (second third), fetch (a bone: the wolf runs after it, through you), drag (last third: he slips off and is dragged on a rope behind the wolf with a bag of bombs). The wolf circles you between two moves (`ownWalk`, new: a boss with footwork of his own).
  The goblin takes more than the wolf (head 1.4, body 1.2, wolf 0.8). Marks: jaws 0.44 to 0.52 s, cleaver 0.5 to 0.57 s, pounce 0.72 s, ride 0.46 s and what it takes him to get there. `dodge.py` without the horde, hits each time he does it (who sees a mark and steps out / who runs round him / who backs off): first third 0 to 0.5 / 0.1 to 1.3 / 0 to 0.9, last third 0.2 to 1.2 / 0.3 to 2.7 / 0 to 2.
  The end: he falls off, the wolf looks at him, picks him up by the trousers, shakes him and trots home with him (`end`, `finTick`). No gibs, no ball of fire for him (`enemies.js`, mech skarn).
- **Fur**: the shader for whole hides (`carve2.js HIDE3`) painted patches with sharp edges: on a grey wolf it looked like marble. A third as strong now, soft edges (boars too).
- **A boss's glow** (`auraSize`) and his round shadow stood where he counts as standing, not where he is: off for Skarn; the shadow follows `actor.shift`. No flash on the ground for a boss who comes in from a perch.
- **Sounds**: 31 new ones (45 with their takes) in `foley/s_p_fling.py`, pack `pk_fling` (`gob_only.py` makes both packs): a wolf's throat, a goblin's nose, pawl and rope and the arm hitting its beam, an ogre's snore, a bridge on rock.
- **Prize**: `back:catapult`, Pocket Catapult. Picture `level_shots.json fling`; landmark `mr_flA/B/C/Br` on the second board.
- **Tests**: `gob/run27.js` (whole level), `run27b.js` (from the second hill), `yard_pre.js` (straight to the boss). The map tests walk only what hangs together: `flb.sh` runs them once from the start and once with the bridge down from the second hill.


## 578. Level 28: the Bowl, and Tiny (chapter 6, user 2026-12-29 14:00)
- **The place** (`ch6_bowl.js`, `props_bowl.js`; key bowl, night, rank 5, power 25): the goblins' fighting pit. Hall under the stands (cages, lanterns, a roof of planks; the crowd is heard overhead), the ring (radius 2,530), the king's gate, seventeen steps, the king's terrace with his chair and a gong, the last gate. The king's face is the gate into the ring: his teeth go up.
  The ring is thirty pieces of 12 degrees (`angOf(i)`, 0 over the king's gate); six of them are hatches. Board over the gate with the kills in digits made of bones (`digitBone`).
- **The crowd** (`stands.js`, class Crowd): about 900 goblins in 20 draw calls. The game's own goblins, posed (`tools/look/crowd.js`), made small in Blender (`crowd.py`: 455 and 150 triangles, a colour to a face), `public/crowd_gob.json`. They cheer (`cheer(k)`), a wave runs round (`wave(angle, dir)`), they run away (`flee`). Drawn for the player's camera only: a camera of a test that looks elsewhere sees empty stands.
- **The mechanic** (`rules_bowl.js`, `tiny_ai.js`, `tiny.js`): a troll on a chain in the middle who hits whoever is nearest, goblin or gnome. The crowd throws him meat (F kicks it; a ring on the ground shows where it will land; he goes after it) and throws you presents (ammunition, grenades; every 34 kills). Goblins also jump down out of the stands.
  At 70 % he is tired and sits down on your side of his block: the padlock is on his collar. Shot, he feels his neck, looks at you, beats his chest; the crowd runs; he runs through the king's gate (its leaves fly, splinters stay in the frame) up to the terrace and fights beside you. At the end he lifts the last gate and holds it (`holdOpen`: the portal opens when it is up).
  His blows on players are marked (slam: 290 round, 1.7 of an ordinary goblin's; swipe: a piece of a disc of 600, 1.35). He is not an enemy: `g.actorDraw`, his own cues `ta` (what he does) and `tp` (where he is).
- **Tiny himself** (`tools/blender/gob_tiny.py`, set gobtiny, 1.8 times the size of the model): a knuckle walker, all one skin; his gait is his own (`TinyGait`: feet and knuckles planted, two bones solved so that the hand lies in line with the forearm). `tools/look/movefilm.py` puts many moves of a creature on one sheet. New in folk.py: a leg's `boneof`, tag 'chain' on an arm follows the forearm, `M.soften` (long hair lit like the body under it), tag 'goatee' (a beard on the jaw).
- A rule's `run()` stops when the level is cleared; what happens after that belongs in `frame()`. A rule must not name a field `near` or `crowd`: they are the base class's methods (`tests/names.py` finds it).
- **Sounds**: 32 new ones (42 with their takes) in `foley/s_p_bowl.py`, pack `pk_bowl`, and a bed of its own (`S_AmbBowl`, the crowd's murmur). The crowd is a few goblins' voices thrown down over one another at other speeds, the far side of the ring the same through a wall.
- **Prize**: `shoulder:troll`, Little Troll (Tiny with a ham, `pets.js troll`). Picture `level_shots.json bowl`; landmark `mr_bowl` on the second board. The figures on the board are posed now (`tools/menu_art/posed.py`); the older ones had lost the colours of their skins and stood there black.
- **Tests**: `gob/run28.js` (the whole level from the start: 367 s at nine kills a second, he sits down at about 275 s, 509 kills by him, at most 151 enemies, 99 on average; whoever stays 1,750 from the middle is never hit by him), `run28b.js`, `run28c.js` (from where he is let go, and the end), `review/coop_whole.py bowl 700` (two machines finish it, same objectives), `late.py` 0,
  `simprof.py` 6.9 ms a step with 91 alive (5.3 with 88 in level 26). `bwb.sh`: the map tests once under the stands and once in the ring and on the terrace with every gate open; pockets, dead ends, places you get stuck: none; floats: braziers' feet far outside only.
- Not checked: how it feels, how hard it is, real frame rate, real sound.
## 579. Level 29: Granny's Garden, and Granny Gulp (chapter 6, user 2026-12-29 14:00)
- **The place** (`ch6_granny.js`, `props_granny.js`; key granny, morning, rank 6, power 27): the goblins' witch grows vegetables as big as huts. Two gardens behind hurdles and walls of maize (cabbages, then pumpkins), her house across the way into the yard behind them, the yard (round, radius 2,200) for the boss.
  A leaf is one sheet (static shapes are drawn from both sides) and thin: material 26 (`G.mt(from, 26, true)`, render.js) lets the sun through from behind; that is what makes the maize and the sunflowers look like a morning. A shape may say `G.noShade` (it throws no shadow: the back row of maize).
  Maize is most of what there is to draw: 3,200 triangles a piece in front, 1,000 behind; eye about 550 to 730 thousand triangles, the sun's picture 320 (first version: up to 2.6 million in all).
- **The mechanic** (`giant.js`, class Giants): a vat; whoever drinks (F) is 4.6 times as big for 16 seconds. He walks at 1,260 a second, a footfall every 470 hurts what is within 265 (an ordinary goblin dies, a big one loses about a third), a jump lands with 640, he takes 35 % of the damage, small goblins run from him. F picks up a pumpkin (his gun goes down: `Q.held`), F or fire throws it (640 round). 40 seconds until he can drink again; the vat says so.
  His own machine moves him (`g.carry`); cues `gi` drunk and over, `gl` landed, `gg` a pumpkin in his hands, `gt` thrown. Every machine makes the footfalls of every giant from where he walks; the host decides who was under them. A partner's figure is made bigger in net.js (`G.giant = { s, y }`).
- **`veg.js`**: 7 cabbages and 6 pumpkins (`VEG`), each three boxes across one another (as good as round), flat when trodden on, gone when pulled up, back after 24 seconds when nobody stands there. Those who walk go round their places (`shut`). First there were 25 of them: half the ground was in lanes under five metres. The plan (`plan.py`) sees a rule's things only if the rule shuts the ground under them.
- **The way** (`rules_granny.js`): clear a third, shoot the padlock on the first vat, drink; the enormous turnip sits in the gate like a cork: a giant pulls it up (F) and throws it (980 round). In the pumpkin field the second vat is open to everybody. At two thirds the padlock on the house's ankle: it gets up, shakes itself, looks at whoever is nearest, hops over the fence, goes round to the yard and looks over the maize at the fight (`hut.js`: two bones a leg, feet planted, a hen's walk and a hen's looks).
  Goblins jump over the hurdles out of the maize (`born`, `E.flung`).
- **Granny Gulp** (`boss_granny.js`, `boss_granny_ai.js`, `granny.js`; carved by `gob_granny.py`, set gobgran). She comes over the maize round as a ball and the air goes out of her. Which bottle she drinks tells what is next: green gas (a cloud that turns after you), yellow a ball (she drops on marks and bounces, then whizzes off), blue long legs (second third; each foot comes down on a mark), red hiccups with fire (second third). And: ladle, bottles, seeds (carrots, radishes and leeks shoot up), three knocks for help (goblins over the fence, one of them big from the second third). In the last third she drinks two at once.
  Marks: ladle 0.74 / 0.70 / 0.66 s, drop 0.64, bounce 0.98 to 0.88, bottles 0.88 to 0.96, seeds 0.86 and more, stilts 0.70 / 0.66 / 0.60, hiccups 0.52 / 0.48 / 0.42. `review/dodge_g.py` (as dodge.py, for any boss: FOLK, BOSS, AT, PRE).
  The end: one more bottle will put her right. It is the wrong one: pop, pop, pop, she is as big as a mouse, and runs off squeaking under the fence.
- **Casts**: `cap` in dest.js did not hold (over the cap another one of the same list was picked, so there could be forty Hexers). Now somebody without a cap comes instead; that goes for levels 26 to 28 as well (Hexers in level 29: 45 alive on average before, 6 now).
- **Sounds**: 56 new ones (83 with their takes) in `foley/s_p_granny.py`, pack `pk_granny`, bed `S_AmbGarden`. `gob_only.py s_p_x` packs only that one: what has been shipped stays as it is. A new sound must not have the name of an old one (S_LidOff was taken).
- **Prize**: `hat:henhouse`, Hen House: her house sits on your head like a hen on a nest and looks about. Picture `level_shots.json granny`; landmark `mr_garden` on the second board.
- **The goal texts** once the turnip is out: "Go through the gate" (it went on asking for the brew when the giant had shrunk before anybody walked through; the two-machine test found it).
- **Pictures**: `tools/card.py` laid the Blight's stain over every level it took a picture of, by the level's number; it now takes the level's own value (`AIR.creep`, 0 in the goblin levels). Level 27's picture is done again without it.
- **Tests**: floats 0, things all on the ground, feet 0, reach all, snag 0.8 %, pockets: two slits of 7 m2 at the rim of the yard; plan: half the ground over 4 m wide, a fifth over 7; perchall: nowhere is safer than the ground by much (three vegetables let half as many at you); shootable: both padlocks; late 0. `dodge_g.py` in all three thirds: who steps out of the marks is hit less than once in an attack (her bottles in the last third: 3.6 before, 0.6 now). The whole level from start to end at 3.5 kills a second (`gob/run29.js`): padlock 304 s, house 631 s, boss 975 s; 114 alive on average, 165 at most. Frame: 10.4 ms of its own with 89 alive, as levels 26 to 28.
- **Not checked**: how hard it feels, how it runs on a real graphics card, how it sounds.
## 580. Level 30: The Big Throne, and King Pipsqueak (chapter 6's Behemoth, user 2026-12-29 14:00)
- **The place** (`ch6_throne.js`, `props_throne.js`; key bigthrone, noon, rank 7, power 29): the dwarves' last hall, on a cliff over the sea, with a hole in the roof where he stood up. Everything he owns was somebody else's; his face hangs wherever there was a nail; on the board by his chair he is measured every morning (the first line is a hand off the floor).
  The carpet is blue: the red marks on the floor were hard to see on a red one. Loot lies between the pillars, nothing lies where one fights (76 % of the floor over 4 m wide).
- **`sea.js`** (class Sea): one sheet of water round the eye, long swells, foam round rocks and along the shore. Meant for chapter 7.
- **Order**: a Behemoth's level may name the level it comes behind (`after: 'granny'`) and say its own power (`pw`). `BEH_AFTER` is as it was, so no save is renumbered.
- **The fight** (`pipsqueak.js`, class Pipsqueak; his body `king.js`, KingGait; carved by `tools/blender/gob_king.py`, set gobking). He has drunk the whole pot and it wears off: every hit takes some of it out of him. Size 4.4 (880 high) to 3.75 in the first act, 2.85 to 2.35, 1.55 to 1.1, at the end 0.42.
  What he has does not shrink with him: the crown is a hat, then slung over his shoulder, then a hoop round his middle, then a cage; the mace is a mace, then he drags it, then he leaves it lying.
  Act 1: slam (2 or 3), sweep (a piece of a ring: far off, or right up to him under the shaft), hop (he sits down on you and has a tantrum: 6 to 8 blows with his fists), bowl (his crown rolls along the floor, bounces, comes back by way of you, while he goes on with something else), sneeze (cone, three green puddles), stamp.
  Then he sees that the king of gold is bigger than the king, and shoves it through the sea wall (stones fall, the hole stays open).
  Act 2: slam, sweep, whirl (round and round after you, then he lets the mace go), leap (belly first), hula (coins out of the crown), bowl. When the mace has lain there for four moves he jumps to it and fetches it with a sweep. Then the crown falls down round him; he throws it, and the other king of gold comes down across the hall on a marked lane.
  Act 3: wheel (he runs in the crown, 3 or 4 passes), jab, leap, hula, giant (the last of the brew: one jump as big as he was, then he flies about like a balloon).
  The light goes from noon to a low sun act by act (`env.mood`). Nobody else is in it; he can be hurt anywhere, any time (0.9, his face 1.35). Nothing leaves him winded.
  The end: one more bottle, he flies about and gets smaller, there he stands and looks up at you, the crown drops over him; it gets up on two small feet, runs out through the hole and over the edge, and sails away with him in it, shaking his fists, under a rock arch out to sea. (Whoever steps out through the hole sees it: a blocker stands at x -4,040.)
- **`cut(T, R, v)`** instead of `aim`: where to strike so that somebody who just keeps running in one direction gets the edge of it, and somebody who turns, stops or dashes gets nothing. With the old lead his blows never came near a runner (0 of 34 slams hit the bot).
- **Gold** (`gilded.js`): anybody of the folk cast in gold in a pose: the two statues are himself (pose noble), the fist on his mace is his own right hand with a ruby in it.
- **Numbers** (bot with 0.4 s of reaction, `gob/kbot.sh LEVEL SEED`, his damage x2.6 to see all of it): acts after 155 and 269 s, done after 370; 7 hits a minute (Mother Mold 7.8), 551 damage a minute (493). Health 495,000 (hers 186,000: levels 26 to 30 climb by a tenth a power and the guns can be legendary by now). In `review/beyes.sh` his face is 3 to 17 degrees off the player while he runs round him.
- **Sounds**: 44 new ones (80 with their takes) in `foley/s_p_king.py`, pack `pk_king`, bed `S_AmbThrone`. His voice is one voice, played lower when he is big and higher when he is small.
- **Prize**: `back:kingmace`, King's Mace: the gold fist is baked out of his hand (`goldfist.js`, 14 KB). The level's card shows the piece of clothing a first clear gives (all levels). The Hall of Records has a fourth shelf for the bosses beyond the valley (Skarn, Granny Gulp and the king had no place there).
- **Pictures**: `level_shots.json bigthrone`; landmark `mr_throne` with `f_King`, `f_KingGold` (`goldply.py` turns any figure to gold); the little bridge on the second board had no deck under its paving stones.
- **Not checked**: how hard it feels, how it runs on a real graphics card, how it sounds.
## 582. Level 25: enemies jump over the jaw again
- Two functions in `rules_jaws.js` had the same name since 562 (`over(E, s)`, the jump over the jaw, and `over(P)`, is a player outside the jaw): the later one won, so enemies who come over the rim simply stood there. The jump is `overJaw` now (1.8 s, as before).
- esbuild says so ("Duplicate member"): the check before shipping now also looks for WARNING in the build's output. There must be none.
## 581. The title is a film now (user, 2026-12-30 08:39: "we need a much better title screen … directed professionally with custom scenes, angles and animations")
- **What it is**: 25 shots in 18 levels, 24 bars of the title song (39.7 s, 145 beats a minute), every cut on a beat, 2.39:1, 60 pictures a second. Filmed in the game itself with its own levels, enemies, gnomes and effects, but each picture may take its time: `tools/film` (`FILM.md` is the storyboard; `film.py` runs a shot, `rig.js` is the lens, the light, the actors; `cut.json` the cut).
- **What the film has that the game hasn't**: a lens (focus on a place, soft in front and behind; smear only from what really moves past the lens), a sun put where the shot wants it, gnomes that act (`L.hero`: run, slide, dive, fire, arms put exactly), time that slows down and lets go, crowds placed by hand.
- **In the game** (`src/title_film.js`, class TitleFilm): a muted, looping video behind logo and menu. Three files, the best one the machine says it plays smoothly (`navigator.mediaCapabilities`): AV1 2560 x 1072 for windows from 1960 real pixels, AV1 1920 x 804, H.264 1280 x 536 for everything else. If none plays: the still (`ui/title/still.webp`). Reduced motion: the still.
  The song leads: `follow()` runs the film up to 5 % faster or slower until its beats lie on the song's. The song may only start at the first click (browsers): it starts on the film's place in the bar.
  `stop()` gives the video's memory back before the town starts. While a menu that covers all of it is open it waits.
- The old title (three whole levels built while loading, `title_battle.js`, `game.titleDraw`) is gone: nothing is loaded for the title but the video, so the first loading is shorter. The town is drawn four times under the loading screen so that Play finds its shaders ready (`titleCam`).
- The loading screen has the still behind it, dark and out of focus.
- Test: `title_film.py DIST OUT [W H]` (env STILL=1 reduced motion, MISS=film files that are missing, DPR). Hooks: `__menuSong()`.

## 583. More clothes for mastery levels, better than the rest (user 2026-12-29 14:00: "even more cosmetics that unlock at different mastery ranks. I want these to look very good and feel higher quality than the regular cosmetics")
- **What makes them better**: (1) they are built like the things in the levels, from the level kit (`props_legend.js`: gold that shines, cut stones, hewn granite, steel), and put on with `worn()` (`worn.js`); (2) every one of them does something, all the time.
- Thirteen pieces (`legend_cos.js`, `gloves.js`, `cosmetics.js` with `ml`):
  | mastery | piece | what it does |
  |---|---|---|
  | 4 | Walking Forge (back) | burns behind bars, bellows breathe, the flue smokes |
  | 6 | The Little Smith (hat) | a wind-up dwarf hammers an ingot on top of the helm; sparks when he hits |
  | 8 | Fish Bowl (hat) | glass, a castle, weed, two fish that swim round it, bubbles |
  | 10 | Pet Kraken (back) | eight arms, each one skin that bends anew in every picture; two hold on over the shoulders, one plays with a ship; the eyes look about and blink |
  | 11 | Pocket Storm (hat) | it rains on its umbrella; every 3.4 s the lightning finds the rod |
  | 12 | Shoulder Golem | swings its feet, looks about, waves now and then |
  | 16 | Phoenix Wings (back) | real feathers, burning at the tips; they breathe, and beat twice every 6 s |
  | 20 | Mountain Railway (hat) | a train goes round a mountain with a village, a tunnel and a waterfall; clouds and an eagle |
  | 21 | Thunder Hammer (back) | lightning crawls over it, its signs pulse |
  | 25 | Magma Plate (outfit) | slabs of black rock, running lava in the gaps (a shader) |
  | 27 | Magma Fists (gloves) | the same on the hands; one sees them in first person |
  | 29 | Star Engine (back) | three gold rings turn round a star |
  | 31 | Robe of the Night Sky (outfit) | the cloth is a window: stars at three depths behind it, a falling star now and then; moon phases down the front, a gnome's hat as a constellation on the back |
  The Ring of Runes asked for mastery 38, but there are only 36 guns: 35 now.
- Makers in `legend_cos.js`, all one mesh each so that a piece stays cheap: `flame`, `blaze` (many tongues of fire), `motes` (many grains), `arcs` (lightning), `arm` (a boneless arm), `glassM`, `haloM` (its strength is its alpha: the wardrobe's picture has nothing behind it), `magmaM`, `nightM` (one clock: `CLK`).
- A hat may give back `{ cam: V }`: a height for the wardrobe's camera without a place for a hat tip.
- Prop (x, y, z) lies at three's (x, z, y): +y of a prop is three's +z, NOT -z (the train ran on the wrong side of the mountain at first).
- Look at them: `wsheet.py` with a LIST of looks; in first person `LOOK='{"gloves":"magmag"}' GUN=1 play.sh KEY OUT SCRIPT` (script: `vm.clear(); vm.build()` first).
- Bake the wardrobe's little pictures after every change: `tools/bake_cos.py DIST hat,back,outfit,shoulder,gloves`.

## 585. The map of levels 26 and up is easy to find; the Sniper's second gun is on the mod screen (user, 12-30 16:11)
- "There was a popup for me to go to the goblin chapter but the map doesnt show any levels after 25". The levels were on a second sheet behind a small dark sign ("Other Realms") on the lower edge of the map. Now: two big buttons, "Levels 1–25 / The Valley" and "Levels 26–30 / Goblin Hills", above the map, or beside it when the window is very wide (container query on `.gmap`, 24/10). The one you are on is red. While level 26 has not been cleared the other one glows softly.
- The visitor's button picks level 26 before it opens the map, and the first time the map is opened with 25 levels cleared it opens on the new sheet by itself (`tipSeen('board2')`), for everybody who has already closed the popup.
- A level that is shut says first what mastery level it needs, above its description, and leaves out the rule's line: at 720 lines that box was below the edge of the card.
- "it looks like the second gun slot isnt showing in the mod screen" ... "the sniper should still show on that screen though- just not able to be swapped": the Sniper's Intervention stands in the loadout row as slot 2 and in the rack under "In your loadout", with a lock; a click looks at it (its mods), it can't be changed (`fixed()` in mods_ui.js).
- The page "29 new unlocks" stayed standing behind the next page if you clicked another tab: `hubGo` closes it.

## 586. White boars: a body made before its file was there (user, 12-30 16:16, with a picture)
- Level 26 makes its 24 boars while it is built; the goblins' file is read right after that. `kindFor('Boar')` found nothing, remembered the empty list, and every boar made later in that session was drawn from the flat stand-in parts: big white discs. The 24 for riding had no body at all.
- `Body3D` now takes its shape when its file arrives (`late`, `wake()`; `Puppet.cut`, `Body3D.form`), and an empty list is not remembered.
- Why no test saw it: every picture I took of these levels had the files loaded ahead by the test page, and once one goblin level had been loaded the fault was gone. **New test `cold.py DIST OUT KEY`: a fresh page, through the board's own Play button and the loading screen, then every creature of the level close up. Every new level is looked at with it (CHECKLIST 39).**

## 587. The Copperhead's poison no longer wipes the screen (user, 12-30 16:18; "yes" 16:28)
- A poisoned enemy that died gave half of its poison to EVERY enemy within 3.8 m. Those died of it and gave half of theirs to everybody again. Measured with 30 enemies in a crowd: 3 of them shot dead, all 30 dead three seconds later.
- Now only poison from bullets is passed on (kind 1 in `E.bleeds`); what has been passed on (kind 2) is not, an enemy holds one such dose at a time (the stronger), and Hemorrhage no longer multiplies it a second time. 3 shot: 3 dead, 12 shot: 12 dead, and those around them have lost up to a third of their health per dose. (`/tmp/w34/poison.py`, now tests/review/poison.py)

## 588. The goblins' heads and bodies made anew (user, 12-30 16:16: "it looks like one of the goblin models has a see through mouth. Goblins models need to have another pass and make sure they're up to par with quality")
- **The fault**: the lower jaw was a hoop with teeth on it, without a floor. In every goblin's open mouth you saw his scarf, his shirt, or nothing. The lips lay on the face like strings, the brows like planks, the nostrils beside the nose.
- **`tools/blender/folk_face.py`** (new; replaces `Folk.head`, the old one is `head0`): skull, a whole lower jaw with its chin, nape, jowls, cheekbones, lips, nose with wings, folds from nose to mouth, lids and creases are ONE skin; then the mouth, the nostrils and the eye sockets are **cut out of it** (`cut_()`: a Blender boolean after the voxel remesh in `folk_whole.make`). In it: gums, small lower teeth, a tongue with a groove. The corners of the mouth belong half to the jaw and half to the head, so they stretch.
  Gives places to hang things on: `M.chinp`, `M.tuskp(x, L, t)`, `M.browp(s, t, out)`.
- **`gob_kit.py`**: `flesh` (chest, ribs, collar bones, shoulder blades, spine, belly, navel), `crumple` (folds sculpted into a sewn garment), `hood_` (a closed hood with the face opening cut out: the old one was a thin shell with holes at the back), `pauldron`, `girdle`/`band_on` (a band or a pair of goggles follows whatever the head has at that height: it cannot stand off or sink in).
- Every goblin was carved again with it: Nipper, Basher, Slinger, Lancer, Lump (Ogre), Swiper, Flapper, Slicer, Doorman, Drummer, TallFella, Boomer, Hexer, Digger, Skarn, Granny, the King (a softer cloak, brows, goatee), Tiny (a mane of long locks). Triangles and file sizes are a little less than before.
- `folk_moves.js`: who opens his mouth wide lifts his head: the jaw does not go down into his collar.
- Facets on skin and cloth were lit too evenly at their corners (a patchwork of tiles on the skull): corner light with inset 0.14 (`INSET`) instead of 0.30.
- Studio: `look.sh` takes `"jaw": 28` (mouth open that wide) and `"inside": 1` (walls seen from behind in magenta). `tools/look/mouths.sh OUT SETS NAMES JAW INSIDE LOD` shows six sides of every head with its mouth open.
- The seafolk (not in the game yet) have the same hoop jaws: Finling, Eel, Angler, Brinewitch get a cut-out mouth before their chapter goes live.

## 590. Co-op: swapping guns made the game stand still (user, 12-30 18:17: "Emergency- swapping weapons in multiplayer causes a serious lag spike in the game")
Measured with two games joined, both through the loading screen (`tests/review/coop_real.py`): the frame in which the gun changed took up to 440 ms on the swapper's screen and 20 to 50 ms on his friend's; now 12 to 28 and 3 to 12.
- **His own screen**: the hands on a gun are carved the first time it is held (0.1 to 0.4 s). They are made ahead for every gun you carry, but that was asked once, at the first moment of a level, and in co-op the second gun is not there yet at that moment. Now `handsReady` runs behind the loading screen (`loadLevel`) and again whenever the guns you carry are others than before (`gunSig` in player.js).
- **His friend's screen**: `Ghost.fitGun` built the gun from nothing at every swap (and never gave the old one back). `Ghost.gunModel` keeps each gun once made, and the other guns a teammate carries (`wl` in what he sends) are made ahead one at a time.
- `mergeStatic` keeps its welded meshes (`welded`), and the shading of a gun (`gunlook.occlusion`) is kept for 40 guns, not 10.
- Second part (same evening): the left hand's shape is measured from the gun's model in world space; measured again at a swap it was the same but for the last digits, and one swap in six that made another key, so another hand was carved (0.15 s; in solo play too). It is measured once now (`MEAS` in viewmodel.js).
- A teammate's gun was 50 to 110 meshes, each drawn in the picture and in the shadow maps: `ViewModel.weld` makes 9 to 14 of them (the Come-Back Kid stays in parts: the boomerangs leave the hand one by one).
- Shaders made only when a teammate first came into view (up to 1 s here): his name tag, which also threw a shadow, and guns as others see them. One of each is in `SORTS` now (net.js). `tests/review/late_mate.py` says which are late: none.
- A test that wants the real loading screen must not set `__dmhHold` before `window.__loaded`: held, the page never gets to it.

## 589. Classes against each other in the late levels; longer cooldowns (user, 12-30 16:14 and 17:51)
"We also need to buff the sniper to make it more viable- i feel like its not very good late game"; "it seems like the sniper "4" ability is a bit too strong with bosses since they cant be targeted during the duration and it does really high single target dps"; "it seems like the bomber abilities are extremely strong"; "i think almost all spells and abilities need to be longer cooldowns".
- **New test, `tests/classes/bench.py DIST OUT.jsonl LEVEL SECS SEEDS cls,cls`** (`show.py` prints it): the bot plays one class at class level 15 with all ranks, guns at level 30 with five mods, against the endless horde of a level (level 28) or, with `VAR='window.__bossRun=1'`, against the King; kills a minute, damage by where it came from. HEADS = how often it goes for the head.
- **What was wrong**: the older classes' spells, the Engineer's turret and all grenades were reckoned by `zombieHealth`, the curve the bosses follow. The hordes grow far slower (NOTES 267, 272). At level 1 a spell of "1.0" dealt one plain enemy's health, at level 30 it dealt 6.5 of them. Now `spellRef` (data.js): never more than 3; a boss takes what he took before (`spellBossK`, `Spellbook.bossK`).
- **Cooldowns are in one file now, `cooldowns.js`** (spells, hold Q, the hook, the Training Yard's rows all read it). Before / now, seconds:
  | class | hold Q | 1 | 2 | 3 | 4 |
  |---|---|---|---|---|---|
  | Gunner | 6 / 8 | Unload 20 / 22 | Sentry 60 | Imbue 45 | Dual Wield 150 |
  | Mage | 6 / 10 | Fireball 5 / 8 | Bubble 15 / 24 | Storm 25 / 36 | Wild Magic 90 / 110 |
  | Gunslinger | 5 / 9 | Fan 8 / 13 | Ricochet 18 / 28 | Quick Hands 10 / 14 | High Noon 30 / 60 |
  | Brawler | 7 / 11 | Haymaker 6 / 10 | Whirlwind 10 / 17 | Battle Cry 18 / 28 | Bloodrage 30 / 60 |
  | Engineer | 30 / 42 | Tesla 22 / 32 | Mines 12 / 20 | Repair 26 / 36 | Orbital Ray 45 / 75 |
  | Sniper | 8 / 11 | Hook 3 | Rift 20 / 26 | Owl 3 / 5 | Chopper 120 |
  | Bomber | 12 / 20 | Napalm 10 / 20 | Cluster 4 / 12 | Mortar 14 / 28 | Carpet Bomb 22 / 80 |
- **Bomber** besides: napalm burns 15% less, the satchel's blast is 15% smaller, the five small bombs of a cluster grenade deal 60%.
- **Sniper**: aimed shots +25% damage (was 15%) and through 3 more enemies (was 2); a headshot kill puts a round back into the magazine (any gun); the Intervention gets 3% damage and 3% fire rate for every Sniper level (`rifleK`, +45% each at 15); the Rift takes 6 to 9 enemies (was 4 to 7) and hurts 1.7 times as much as it closes; the owl dives less often but hits 1.6 times as hard, 22% wider.
- **Bosses** (`bossCut`): the Chopper Gunner dealt 48,900 damage a second if every round hit, so one flight was nearly all of the King's 495,000: now 12% of that. The owl 35%, the golden revolver (Fan, High Noon) 45%, Tesla Coil and turret 50%: they aim by themselves.
- **Kills a minute on level 28, before / now**: Bomber 422 / 312, Gunslinger 358 / 284, Brawler 345 / 299, Engineer 322 / 300, Mage 309 / 272, Gunner 275 / 255, Sniper 286 / 278 with one shot in five at the head and 326 with every second one. Guns alone: about 180.
- At max level the XP balls' three dead buttons are gone (`xpb_ui.js`): they pushed the class's own text out of its panel.

## 591. Co-op and Highbough: four reports of an evening with friends (user 2026-12-30 22:17 and 22:29)
- **"I noticed there was lag when a joiner is doing something in their menu"**: a teammate's look comes with his presence ten times a second, and every other string of it had his whole figure built again at once on
  everybody else's screen (`Ghost.build`): 165-380 ms here for each click, two thirds of it the coarser copies (`lodGeo`), a quarter the shading of the corners. New `soon.js`: work as a generator, a few milliseconds of it in
  each picture (`soonTick(3)` in `frame()`, 9 behind a loading screen). `coarseSteps`, `lodSteps`, `shadeSteps`, `compactSteps` are the old functions with places to let go; `coarse`, `lodGeo`, `compactCharacter` run them at one
  go as before. `Ghost.want(g, town)`: 0.7 s after his last change the new figure is made beside the old one and swapped in when it is done; `Net.attach` starts it behind the loading screen. The lobby's line of players does the
  same. Measured (`tests/review/menu_live.py`, two games running by themselves, one clicking through his wardrobe): before, a picture of 180-380 ms at every click; now none over 20 ms while he clicks, one of 57 ms at the end.
  Whatever new is made for another player from now on goes through `soon`.
- **"many times when joiners or myself died in the air and my body was floating and my friends couldnt revive me"**: a player who was down was not moved at all (`if (this.dead) { updateCamera; return; }`). `Player.bodyFall`: he
  falls, lands, floats on water, falls again if the floor goes; when he has come to rest where nobody can get to him (a roof, a gap) he is carried to the nearest open ground within 13 m, and out of the void to the last open
  ground he stood on, or, if that is gone, beside the nearest teammate. Reviving counts the way across the floor; up to 130 of height does not count (`apart` in net.js). `tests/review/down_air.py KEY`: goes down in the air, on roofs,
  over gaps and the void on both machines, and is got up again.
- **"elements on the bridges on the map highbough glitched and became giant pillars of fire"**: marks and burning ground are laid along the terrain in the shader (`lay()` in fxmat.js): every corner went up or down by the
  difference of heights to the middle. Past the edge of a deck the wood is 27 m further down, so a fire there was drawn up the whole way to the deck beside it. `lay()` now follows slopes and steps only: over a cell with a jump of
  more than 2.6 in it, or more than 1.2 of the way there plus 90, it stays flat. Applies to every level. And what burns on a deck goes when the deck falls.
- **"jumping on the roof in highbough triggered the owl to pick you up"**: the owl came for whoever was 330 below the last floor he stood on; the roof was that floor. It now looks whether there is a deck, a bridge or the hill under
  him (`Bough.under`).

## 592. A page to review the jewelry (user 2026-12-30 22:29)
- "please make me an artifact where i can review all jewelery and easily add notes to revise and balance": "Jewelry review", artifact slug `dc6c872a-1d47-4c86-a8cb-eddf916f5708` (private). `tools/jewelpage`: `data.mjs` writes
  `pieces.json` out of `src/jewels.js` (bundle it with esbuild, run it), `index.html` is the page, `jewels.webp` the game's own sheet; `save.py` tests saving, coming back and copying against a stand-in for the database.
- **Reading what he wrote:** `db_list` on that slug, collection `notes`: a document for each piece, by its id (`g_drops`, `g_levels`, `g_wear`, `g_shop` for the rules), `{ name, note, tags: [Good, Too weak, Too strong, Boring,
  Rework, Remove], nums: { STAT: [at level 1, at level 20] }, at }`. The numbers are what he typed, as text. The second is the value at level 20, which is **1.25 times** the third number in `J(…)`.
