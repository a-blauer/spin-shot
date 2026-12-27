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
    'cist': 'LevHiss LevSnap LevSlap LevStep LevCling LevTail LevCrack LevSlide LevGulp LevJet LevSong SongHit LevRoar LevDrop BellSmall BellDull BellBig BellSwing BellDrag BellIn '
            'ChainRun ChainLink HatBonk PillarCrack PillarFall VaultFall BrickFall GateGroan GateBreak WaterOut',
    'hoard': 'CoinStep CoinStep_1 CoinStep_2 CoinStep_3 CoinSlide CoinSlide_1 CoinSlide_2 ScaleClaw ScaleClaw_1 ScaleClaw_2 CoinRain CoinRain_1 Clack Clack_1 Hoop BallUp BallRoll BallRoll_1 BallRoll_2 BallSquash BallSquash_1 BallSquash_2 '
             'TailWake TailLift PawWake WebTear ClawPull ClawPull_1 PawOpen MimicWake MimicLick MimicLick_1 MimicLick_2 MimicChomp MimicChomp_1 MimicShut GoldTink GoldTink_1 GoldTink_2 GoldHop GoldStop GoldStep GoldStep_1 GoldStep_2 GoldLand '
             'GoldCrack GoldCrack_1 GoldFall GiltOff GiltOff_1 ShardDrop ShardDrop_1 ShardDrop_2 CrownPop HammerSwing HammerHit HammerDown GiltLaugh GiltRoar GiltRoar_1 Bonk Bonk_1 RingUp RingIn RingIn_1 PegOut HeartFar EggKnock EggRoll',
    'wing': 'GlideOpen GlideOpen_1 GlideShut GlideShut_1 GlideAir GlideAir_1 GlideAir_2 Whirl Whirl_1 Whirl_2 Thud2 Thud2_1 Thud2_2 ParaPop ParaPop_1 ParaPop_2 SkinRip WingCreak WingCreak_1 WingFill WingFill_1 WingRise Mill Mill_1',
    'ribs': 'EggCrack EggBreak DrakeCry DrakeCry_1 DrakeCry_2 DrakeRoar DrakeRoar_1 DrakeSleep DrakeDrink DrakeGrow DrakeFire DrakeFire_1 DrakeFire_2 FluffBurn FluffBurn_1 FluffBurn_2 WallBurn GlandBurst '
            'DrakeWing DrakeWing_1 DrakeWing_2 RibRun RibRun_1 RibRun_2 MouldGrow',
    'heart': 'HeartBeat HeartString HeartWake HeartOpen FireUp MoldHum NeckTurn MoldEyes MoldCry MoldCry_1 MoldLaugh MoldRise Needles Needles_1 Needles_2 NeedleUp NeedleHit NeedleHit_1 StickTap StickTap_1 StickTap_2 StitchIn '
             'StitchIn_1 StitchIn_2 ThreadHum ThreadSnap ThreadSnap_1 ThreadSnap_2 CradleUp CradleTurn CradleTurn_1 CradleDown CradleDown_1 SpindleUp SpindleHum SpindleHum_1 SpindleKnock SpindleKnock_1 SpindleKnock_2 PinDraw PinHit PinHit_1 PinHit_2 GownWhoosh '
             'GownThump ShearsOpen ShearsSnip ShearsSnip_1 WoolUp WoolRoll WoolThump WoolThump_1 WoolThump_2 RugUp RugDown RugTug RugPull Unravel KnotCome KnotBurst HatDown PuppetDrop PuppetThump PuppetThump_1 PuppetThump_2 KnitWhistle '
             'KnitChuff KnitChuff_1 KnitChuff_2 KnitSwim KnitSwim_1',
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
