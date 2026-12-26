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
    'plot': 'Mow Mow_1 Mow_2 Seeds PaneBreak PaneBreak_1 GlassFall GlassFall_1 TomSnap TomSplat TomSplat_1 GlassDoor Burn Burn_1 HeapFire Robin Robin_1 Robin_2 RobinFly Wicket',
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
