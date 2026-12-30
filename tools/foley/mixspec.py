"""(NOTES 575) What each sound is for, how far it carries and how loud it should be where it is heard.
   A line: job  carry  loudness: names.   carry = up to how far off (cm) it is at full strength (the panner's reference distance); a gnome's step 3 m, a roar 18 m, a tower coming down 25 m.
   loudness = K-weighted, loudest 100 ms, at the listener, in dB: a rifle shot is -11, one of a quick gun -14.   mixspec.py → mix.json (dB for each trim) and src/audio_mix.js"""
import json, re, numpy as np
SPEC = '''
roar 1800 -12: BossRoar WormRoar MoleRoar MindRoar GafferRoar GiltRoar DrakeRoar MoldCry KingWake JawRoar
roar 1800 -11: LevRoar
roar 1800 -15: StagRoar StagCall LampRoar LevSong DeadHorn
roar 1800 -16: ForgeRoar BellBig
roar 1800 -18: GiltLaugh DrakeCry Whistle Hooter LevYawn BellIn
blow 2000 -9: PowderBoom
blow 2500 -10: VaultFall BoilerFall PillarFall CageCrash MoleFall HeartBreak GafferDown
blow 2500 -11: GateBreak
blow 1000 -12: Slam HammerDown LevDrop SpadeHit RootsFall MoldSlam JawSnap
blow 1000 -13: Briar GrabHit LevSnap LevCrack SongHit WormSnap WormDive GemBreak WhipHit FireBurst GoldFall
blow 1000 -14: Bones BeesOut NerveHit CageSnap CoffinBreak MoleUp HammerHit GoldLand PressHit FrothBlow GlandBurst CopyHit PillarCrack TailLift WormGulp
blow 1000 -15: Petal Snuff Snap LampLash LevSlap LevSlide RingIn RootRip CoalHit GemBurst BellowsOut RodsUp
blow 1000 -16: BigClang HareLand
blow 700 -18: MimicChomp FangHit
blow 700 -21: ManCrush
boom 1000 -12: Explosion
boom 700 -19: Flame Beam
boom 500 -19: Zap Frost Plasma Energy
tell 1500 -15: WormRumble TailWake PawWake BrainGrow CoffinKick LevJet
tell 900 -16: RootsRear WormSpit FireDraw HammerSwing
tell 900 -17: Cord Bloom FrothUp LevTail LevGulp LidOff SackSwing WormHiss MimicWake FireUp BlazeUp MoldLeap TopThrow CopyWhistle WheelRun BellSwing HookGo
tell 900 -18: RivetPuff ScrewDown WormDig MoleDig ManAim GraveOpen LevHiss RootOut WhipUp CoalUp CopyGrow GemRound SwingBig Screech
tell 900 -19: SignalArm RingUp RootPull IronPour Censer CenserGo GemGrow NerveUp BellowsIn
tell 800 -18: Fuse
tell 800 -20: Gas PegOut SpikePop FireCracks MoldEyes JackLaugh PailTip HareGo MimicLick JawOpen
tell 500 -17: Attack
tell 500 -21: Spit
thing 2500 -13: SwordOut WingRise SkinRip HeartWake HeartCrack
thing 2500 -14: HeartOpen DoorsDown WingFill
thing 2500 -15: WaterOut RootsFly EggBreak WallBurn MoldRise
thing 1800 -16: DoorUp EngineWake GateGroan PawOpen DrakeGrow SwordLift BlazeOn CrownPop ChainSnap
thing 1500 -17: Crumble GemRing DeckTurn Drain BlazeRoar CapDown MoldAsh TombDoor WebTear ClawPull GoldCrack RootLetGo BellowsDie WingCreak
thing 1200 -18: KingMove CoinRoll GemFull ForgeFed Wither Shutter SlideDoor GrainRush WheelRoll EggCrack Brakes Grind BoneFall BrickFall
thing 1000 -20: Tide Brake Steam GemWake CageGate CageBell ManGo ManStop GlassSmash PaintSplat MimicShut GiltOff HeartString BlazeOut Hoop ChainRun DrakeDrink
thing 800 -22: Boing Winder ManLift Tap Clack EggKnock EggRoll CrownFall Whirl Thud2 TurnBell CoinRain WoodDrop
thing 600 -25: IronRiver ChainUp CraneRun KegRoll MouldGrow ShardDrop
move 900 -18: IronStep Tramp WormHeave WormCoil
move 800 -20: LampStep CoalRoll Chuff
move 700 -23: Turner Mince WormSlide LevShake CopyChuff CopySwim NeckTurn GoldHop GoldStop BallUp BellDrag
move 600 -28: LevStep
move 600 -25: LevCling MoleStep GoldStep RootStep TopHum
move 600 -26: DrakeWing
hit 500 -17: TopKnock SpikeHit SwordHit Bonk HatBonk StormHit
hit 500 -21: Clank HitWood BallSquash
hit 500 -24: ManHit
small 400 -25: Gram Handle Spark BubbleIn BubblePop Coins GoldTink MoldSleep DrakeSleep FluffBurn ParaPop HeartBeat FangGold
small 350 -28: Fizz Latch Knock Squelch HeartFar BoneTap ChainLink CoinSlide BallRoll RibRun RimClimb GemSink Mill Engine IronHiss PressHiss
small 300 -31: Belt FireCrackle ScaleClaw CoinStep
small 300 -35: Tick
prize 0 -16: CrownOn
prize 0 -19: CrownTake CrownOff
cast 900 -12: WildBig GoldShot
cast 900 -11: GoldLast
cast 900 -13: WildEnd
cast 700 -15: DrakeFire WildUp NoonBell CrownUse
cast 700 -17: WildBolt WildGather
cast 500 -18: ThornUp
cast 500 -20: GoldDraw WildDraw
cast 500 -23: SwordGo NoonTick GoldAway GoldSpin
crowd 350 -24: Groan0 Groan1 Groan2 Groan3
crowd 350 -21: Snarl
crowd 350 -25: Wings
steps 500 -25: Stomp
death 400 -20: EnemyDie Gib
death 400 -22: Splat
hit 0 -21: HitMarker
hit 0 -17: Headshot
hit 0 -18: Crit Kill
hit 400 -22: HitFlesh HitFlesh2
hit 400 -24: HitWall Ricochet Blunt
foley 400 -17: Dash
foley 0 -18: MagIn MagOut Rack
foley 0 -19: ShellIn AirJump Slide
foley 500 -19: Grapple Blade Swing Chain Saw Launcher
foley 0 -20: Wallrun
foley 0 -23: Switch Dry
foley 0 -25: AimIn Land Jump GlideOpen GlideShut
foley 0 -27: Step0 Step1 Step2 Step3 HullDrop GlideAir
foley 0 -31: AimOut
foley 0 -33: ShellDrop
me 0 -13: Hurt
me 0 -16: Heartbeat
me 500 -16: ShieldBreak
me 500 -18: Shield Blink
me 0 -17: JumpPad
prize 0 -13: Phase
prize 0 -14: RoundEnd Clear Win Lose Revive Enter
prize 0 -16: LevelUp Jackpot
prize 0 -17: PowerUp RoundStart Luck
prize 0 -15: Upgrade
prize 0 -16: Buy Pickup Part
prize 0 -17: Coin Cash
prize 700 -17: Fit Unfit
prize 0 -19: SlotStop SlotPull
prize 0 -26: SlotTick
prize 0 -20: Deny
ui 0 -18: UISelect
ui 0 -23: UIMove
thing 700 -19: Door Bell
cast 0 -13: Revolver Shotgun
roar 1800 -15: GobHorn
blow 2500 -12: StakesBreak RiverSplash
blow 1000 -14: DoorBreak LockBreak
blow 900 -16: DoorHit
tell 900 -16: OgreRoar
tell 500 -17: GobAtk
tell 700 -18: BombFall HexCast GobGrow
tell 600 -20: FuseHiss
thing 900 -18: GobDrum ClothRip
crowd 350 -24: GobTalk0 GobTalk1 GobTalk2 GobTalk3 BoarGrunt
crowd 400 -22: GobLaugh GobShout GobPanic
crowd 700 -21: OgreGrunt
crowd 900 -19: BoarSqueal
death 400 -20: GobDie BoarDie
death 700 -17: OgreDie
hit 500 -18: LockHit BoarHit
steps 450 -26: BoarHoof
foley 0 -19: SaddleUp
'''
def spec():
    o = {}
    for l in SPEC.strip().splitlines():
        h, _, r = l.partition(':'); j, c, a = h.split()
        for n in r.split(): assert n not in o, n; o['S_' + n] = (j, float(c), float(a))
    return o
FAR = dict(roar=1300, blow=1000, boom=900, tell=900, thing=1700, move=1000, hit=700, small=1000, crowd=900, steps=1000, death=700, foley=500, cast=300, prize=300, me=300, ui=0)
VOL = dict(GoldShot=.87, GoldLast=1, GlideAir=.45, WormSlide=.7, FluffBurn=.9, CraneRun=.7, GoldStep=.65, HeartString=.6, PaintSplat=1, MoldEyes=1, NeckTurn=1, MoldSleep=1, HeartWake=1.8, FireBurst=1.4, VaultFall=1.8, LevYawn=1, BellBig=1.7, GateGroan=1.2, CopyWhistle=1.1)   # asked for in a way calls.py cannot read
def carry(d, R): R = max(R, 350); d = np.maximum(d, R); return 20 * np.log10(R / (R + 1.2 * (d - R)))
if __name__ == '__main__':
    import collections, glob, subprocess, sys, os
    from table import own, HERE
    S = spec(); O = own(); old = json.load(open(f'{HERE}/mix_in.json')) if os.path.exists(f'{HERE}/mix_in.json') else {}   # what the trims in the game hold already (pack.py)
    subprocess.run([sys.executable, f'{HERE}/calls.py'], stdout=subprocess.DEVNULL); C = json.load(open('/tmp/snd/calls.json')); H = collections.defaultdict(list); DRY = set(re.findall(r"'(S_\w+)'", open('/home/claude/dmh-web/src/audio.js').read().split('const DRY')[1].split(']);')[0]))
    ACC = {(n, float(v), float(p)) for n, v, p in re.findall(r"snd: \['(S_\w+)', ([\d.]+), ([\d.]+)\]", open('/home/claude/dmh-web/src/feel.js').read())}   # what a gun adds to its own hits: not what the sound is for
    for f in glob.glob('/tmp/snd/ses/*.json'):
        for e in json.load(open(f))['ev']:
            if e[1] in 'pw' and (e[2], round(e[3], 3), round(e[4], 3)) not in ACC: H[e[2]].append((e[1], e[3], float(np.linalg.norm(e[5])) if e[5] else 0))
    far = lambda j, R: min(FAR[j], max(450, 1.3 * R)) if j in ('small', 'thing', 'move', 'hit', 'steps', 'crowd', 'death') else FAR[j]   # where it is usually heard from
    out = {}; rep = []
    for n, (job, R, aim) in S.items():
        if n not in O: print('no such sound', n); continue
        raw = O[n][0] - old.get(n, 0); L = H.get(n, []); bus = 0 if n in DRY else -1.9
        if len(L) >= 4:
            k = collections.Counter(l[0] for l in L).most_common(1)[0][0]; v = np.array([(l[1], l[2]) for l in L if l[0] == k]); e = 20 * np.log10(np.maximum(v[:, 0], .003)) + (carry(np.minimum(v[:, 1], 1.25 * far(job, R)), R) if k == 'w' else 0); q = float(np.percentile(e, 75)); src = f'played {len(L)}'
        else:
            v = [VOL[n[2:]]] if n[2:] in VOL else [x[2] for x in C.get(n, []) if x[2] and .1 < x[2] < 4]; q = 20 * np.log10(np.median(v) if v else 1) + (carry(far(job, R), R) if R else 0); src = f'code {len(v)}'
        out[n] = round(float(np.clip(aim - (raw + q + bus), -14, 12)), 1); rep.append((out[n], n, src, round(raw, 1), round(q, 1), aim))
    json.dump(out, open(f'{HERE}/mix.json', 'w'), indent=0)
    miss = [n for n in O if n.startswith('S_') and n not in S and not n.startswith(('S_Amb', 'S_Gob', 'S_Ogre', 'S_Boar'))]; print('without a line:', ' '.join(m[2:] for m in miss))
    print('most changed:'); rep.sort(); print(' '.join(f'{n[2:]} {d:+g}' for d, n, *_ in rep[:60])); print('...'); print(' '.join(f'{n[2:]} {d:+g}' for d, n, *_ in rep[-90:]))
    CR = {'MateGun': 600, **{n: int(c) for n, (j, c, a) in S.items() if c > 350}}; J = collections.defaultdict(list)
    for n, (j, c, a) in S.items(): J[j].append(n)
    open('/home/claude/dmh-web/src/audio_mix.js', 'w').write('// GENERATED by tools/foley/mixspec.py (NOTES 575): how far a sound carries (cm at full strength) and what it is for in the mix. Do not edit by hand.\nexport const CARRY = {' + ', '.join(f'{n}: {c}' for n, c in CR.items()) + '};\nconst J = {' + ', '.join(f"{j}: '{' '.join(x[2:] for x in L)}'" for j, L in J.items()) + "};\nexport const JOB = {}; for (const j in J) for (const n of J[j].split(' ')) JOB['S_' + n] = j;\n")
