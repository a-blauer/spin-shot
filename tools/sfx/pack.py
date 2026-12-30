"""(NOTES 483) Sounds that only one part of the game plays go into one file together: pk_<name>.mp3 is nothing but their mp3s one after the other,
   and src/audio_packs.json says where each of them lies in it (audio.js cuts them out). What is in no pack stays a file of its own.
   The single files are in tools/sfx/out: the sound scripts write there, and this puts public/audio in order.   pack.py"""
import os, json, shutil, glob
H = os.path.dirname(os.path.abspath(__file__)); IN, PUB = H + '/out/', H + '/../../public/audio/'
PACKS = {
    'wood': 'Bloom Bones Briar Cord Petal Wither BeesOut StagCall StagRoar Tide',
    'works': 'Boing Fizz Gram JackLaugh Latch Snap Tick Engine GrainRush Shutter SlideDoor WheelRoll BellowsIn BellowsOut ForgeFed ForgeRoar BubbleIn BubblePop FrothBlow FrothUp Mince ScrewDown TurnBell Turner '
             'BigClang Chuff EngineWake GrabHit HookGo RivetPuff PailTip PaintSplat Squelch BellowsDie ChainSnap Belt PressHiss IronRiver Tap LampStep Snuff Brake ChainUp Clank CraneRun Fuse GafferDown GafferRoar Gas GlassSmash '
             'HitWood Hooter IronHiss IronPour LampRoar PressHit Steam Whistle',
    'hill': 'Handle Spark KegRoll Knock PowderBoom Crumble CageBell Winder CageGate CageSnap CageCrash DoorUp WormRumble WormDig WormRoar WormDive '
            'GemWake GemFull GemRound GemRing GemBreak GemBurst GemGrow GemSink RootLetGo WormHiss WormHeave WormSpit WormCoil WormGulp WormSnap WormSlide '
            'ManGo ManStop ManAim ManHit ManCrush ManLift HareGo HareLand KingMove Coins CoinRoll DoorsDown WoodDrop TombDoor FireCrackle',
    'hive': 'BoilerFall BrainGrow Brakes DeadHorn DeckTurn Grind IronStep MindRoar NerveHit NerveUp RodsUp SignalArm Tramp WheelRun',
    'tomb': 'BoneTap BoneFall CrownTake CrownFall CrownOn CrownOff CrownUse ThornUp StormHit SwordGo SwordHit SwordLift Censer CenserGo GraveOpen LidOff CoffinKick CoffinBreak MoleDig MoleUp MoleRoar MoleStep MoleFall '
            'SpadeHit SackSwing LampLash Drain SwordOut KingWake',
    'cist': 'LevShake LevYawn LevHiss LevSnap LevSlap LevStep LevCling LevTail LevCrack LevSlide LevGulp LevJet LevSong SongHit LevRoar LevDrop BellSmall BellDull BellBig BellSwing BellDrag BellIn '
            'ChainRun ChainLink HatBonk PillarCrack PillarFall VaultFall BrickFall GateGroan GateBreak WaterOut',
    'hoard': 'CoinStep CoinStep_1 CoinStep_2 CoinStep_3 CoinSlide CoinSlide_1 CoinSlide_2 ScaleClaw ScaleClaw_1 ScaleClaw_2 CoinRain CoinRain_1 Clack Clack_1 Hoop BallUp BallRoll BallRoll_1 BallRoll_2 BallSquash BallSquash_1 BallSquash_2 '
             'TailWake TailLift PawWake WebTear ClawPull ClawPull_1 PawOpen MimicWake MimicLick MimicLick_1 MimicLick_2 MimicChomp MimicChomp_1 MimicShut GoldTink GoldTink_1 GoldTink_2 GoldHop GoldStop GoldStep GoldStep_1 GoldStep_2 GoldLand '
             'GoldCrack GoldCrack_1 GoldFall GiltOff GiltOff_1 ShardDrop ShardDrop_1 ShardDrop_2 CrownPop HammerSwing HammerHit HammerDown GiltLaugh GiltRoar GiltRoar_1 Bonk Bonk_1 RingUp RingIn RingIn_1 PegOut HeartFar EggKnock EggRoll',
    'wing': 'GlideOpen GlideOpen_1 GlideShut GlideShut_1 GlideAir GlideAir_1 GlideAir_2 Whirl Whirl_1 Whirl_2 Thud2 Thud2_1 Thud2_2 ParaPop ParaPop_1 ParaPop_2 SkinRip WingCreak WingCreak_1 WingFill WingFill_1 WingRise Mill Mill_1',
    'ribs': 'EggCrack EggBreak DrakeCry DrakeCry_1 DrakeCry_2 DrakeRoar DrakeRoar_1 DrakeSleep DrakeDrink DrakeGrow DrakeFire DrakeFire_1 DrakeFire_2 FluffBurn FluffBurn_1 FluffBurn_2 WallBurn GlandBurst '
            'DrakeWing DrakeWing_1 DrakeWing_2 RibRun RibRun_1 RibRun_2 MouldGrow',
    'heart': 'HeartBeat HeartString HeartWake HeartOpen FireUp MoldSleep NeckTurn MoldEyes MoldCry MoldCry_1 MoldAsh MoldRise RootsRear RootsFall RootsFall_1 RootStep RootStep_1 RootStep_2 RootOut '
             'RootOut_1 RootOut_2 RootPull RootRip RootRip_1 RootRip_2 FireDraw FireCracks FireCracks_1 FireBurst FireBurst_1 TopThrow TopHum TopHum_1 TopKnock TopKnock_1 TopKnock_2 SpikePop SpikePop_1 SpikePop_2 SpikeHit SpikeHit_1 SpikeHit_2 MoldLeap '
             'MoldSlam MoldSlam_1 MoldSlam_2 WhipUp WhipHit WhipHit_1 CoalUp CoalRoll CoalHit CoalHit_1 CoalHit_2 BlazeUp BlazeOn BlazeRoar BlazeRoar_1 BlazeRoar_2 BlazeOut RootsFly HeartCrack HeartBreak CapDown CopyGrow CopyHit CopyHit_1 CopyHit_2 CopyWhistle '
             'CopyChuff CopyChuff_1 CopyChuff_2 CopySwim CopySwim_1',
    'cast': 'GoldDraw GoldShot GoldShot_1 GoldShot_2 GoldLast GoldAway GoldSpin NoonBell NoonTick WildUp WildBolt WildBolt_1 WildBolt_2 WildDraw WildBig WildGather WildEnd',
    'gob': 'BoarDie BoarGrunt BoarGrunt_1 BoarHit BoarHoof BoarHoof_1 BoarHoof_2 BoarSqueal BombFall ClothRip DoorBreak DoorHit DoorHit_1 FuseHiss GobAtk GobAtk_1 GobAtk_2 GobDie GobDie_1 GobDie_2 GobDrum GobGrow GobHorn GobLaugh GobLaugh_1 GobPanic GobPanic_1 GobShout GobShout_1 GobTalk0 GobTalk1 GobTalk2 GobTalk3 HexCast LockBreak LockHit LockHit_1 OgreDie OgreGrunt OgreGrunt_1 OgreRoar SaddleUp StakesBreak Stampede',
    'jaws': 'JawRoar JawSnap JawSnap_1 JawOpen VeinRun FangGold FangHit FangHit_1 RimClimb RimClimb_1 RimClimb_2',
}
os.makedirs(IN, exist_ok=True); at, files = {}, []
for i, (k, L) in enumerate(PACKS.items()):
    b = b''
    for n in ['S_' + q for q in L.split()]:
        if not os.path.exists(IN + n + '.mp3'): shutil.move(PUB + n + '.mp3', IN + n + '.mp3')
        d = open(IN + n + '.mp3', 'rb').read(); at[n] = [i, len(b), len(d)]; b += d
        if os.path.exists(PUB + n + '.mp3'): os.remove(PUB + n + '.mp3')
    f = f'pk_{k}.mp3'; files.append('pk_' + k); open(PUB + f, 'wb').write(b); print(f, len(L.split()), 'sounds', len(b) // 1024, 'KB')
for p in glob.glob(IN + '*.mp3'):
    n = os.path.basename(p)[:-4]
    if n not in at and (not os.path.exists(PUB + n + '.mp3') or open(p, 'rb').read() != open(PUB + n + '.mp3', 'rb').read()): shutil.copy(p, PUB); print('a file of its own:', n)
json.dump({'files': files, 'at': at}, open(H + '/../../src/audio_packs.json', 'w'), separators=(',', ':')); print(len(glob.glob(PUB + '*.mp3')), 'files in public/audio')
