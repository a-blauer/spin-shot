# Old Mouldwarp, the boss of level 19 (The Catacombs): what he is, and what the model and its poses have to do

A great star-nosed mole. For three hundred years he was the sexton of the Old Hold and dug the graves of its kings. The Blight has him now, and he digs
them up again and takes what they were buried with. ("Mouldwarp" is the old word for a mole.) Funny and a bit pitiful to look at, and dangerous. The
fight is about graves, stone coffins and three stolen crowns.

## What he looks like
- **Size**: about 620 units to the top of his head when he stands up, about 480 across the shoulders. (A gnome is 160 tall, his eye at 150.) He is
  heavy and low: most of him is belly and shoulders, short legs, a head with hardly any neck, held forward and low (his face is about 430 up at rest),
  so that you look him in the face without looking up.
- **Head**: a long blunt mole's snout and at the end of it the star: 22 fleshy pink feelers, two short ones in the middle. It has to open and close and
  tremble (bones for it, say six sectors of the star a side, or a ring of small bones). Under it a small mouth with a few long yellow teeth. Tiny eyes behind
  a pair of round smoked spectacles on a wire, one glass cracked. Whiskers. No ears to speak of.
- **Three stolen crowns** stacked on his head, each its own piece, each different, all chunky dwarven work: at the bottom a broad iron one with gold
  thorns, then a tall gold one with blue stones, on top a small one with a cross of red stones, askew. They come off one at a time during the fight.
- **Hands**: the thing everybody knows about a mole. Pink, broad as shovels, turned out, five thick pale claws each.
- **What he wears**: a sexton's long black frock coat that was good once: torn at the hem, moss on the shoulders, bone buttons, one pulled off, a grey
  scarf. Shelf fungus and small glowing caps have come up along his back and one shoulder (the Blight's own yellow-green, as on the horde).
- **What he carries**: a spade, its blade as broad as a door and made out of a king's shield, on a long ash handle with a T grip. A sack of grave goods
  on his back, tied with rope, with a goblet, a sceptre, a candlestick and the corner of a painting sticking out. And on his tail, which comes up over his
  shoulder like a crane, his lantern, with a blue corpse-light in it that shines.
- **Fur**: in tufts and planes, not a smooth ball. It must be carved like the worm, the toad and the pike; nothing kneaded. Two or three browns and a slate
  blue in the shadow, so that he does not come out as one dark lump against a dark crypt. The pink of star and hands is what the eye goes to.

## Bones and points
Rigid pieces on bones or one skinned body, as you think best (`Rigged` takes four bones to a corner; worm and toad are skinned, the Gaffer is rigid).
His own frame is that of E.feet(): x to his spade hand, y up, z ahead. One unit of the sculpt is a centimetre, three game units each (as with the Gaffer).
Points I need out of `at(name)`: `nose` (middle of the star), `mouth`, `blade` (the tip of the spade), `bladeMid`, `handL`, `lamp` (the light in it),
`sack`, `crown` (where the lowest crown sits), `footL`, `footR`.

## The actor: src/boss_mole.js, class `Mouldwarp`, with the same face as `Gaffer` in src/boss_gaffer.js
`constructor(B)`, `set(act)`, `tick(dt)`, `solve()`, `matrix(P, out)`, `flex()`, `at(name, x, y, z, root, out)`, `mouth(root, out)`, `dress(scene)`,
`get dressed()`, `show(on)`, `wear(scene, root, o)`, `undress()`, and `isMole = true`. Hit parts with `addBlight('B_Mouldwarp', {...})` and `madeHere`, one
simple hull for each of: Body, Head, Neck (the star; it counts as the soft place), ArmUpR, ArmLoR, HandR, ArmUpL, ArmLoL, HandL, LegFront, LegBack, Hat
(the crowns). Poses go from key to key, as in the `A` table there. `this.crowns` (3 at first) says how many he still has on: what is off is not drawn.
Write only the body and its poses. The fight itself (who is hit, what comes up out of the ground, crowns as things to pick up) I write.

Moves. t is in seconds from the start of the move; the times in bold are when the thing happens, and have to be met exactly.
| name | what he does |
|---|---|
| idle, walk | breathes, the star works all the time, the lantern swings late; walking is a waddle (`B.walk`, `B.stride` as in `Actor.base`) |
| enter (3.6) | bent over an open tomb with his back to you, rummaging; stops at 1.0; the star comes round first; turns round, puts the third crown on top of the other two at **2.2**, pats it; opens his arms and the star, and shouts at **2.8** |
| spade (2.0) | up over his shoulder with both hands by 0.8, and flat down ahead of him at **1.0** (the blade lands 330 to 1100 units ahead: he goes in with it); stands on it a moment; pulls it out by 1.6 |
| grave (1.9) | sets the spade in the floor at 0.4, foot on it at **0.55**, levers, and throws a great clod over his shoulder at **0.95** |
| fling (1.8) | a scoop to the side at 0.45, and over his head and forward at **0.8**; the blade ends pointing at you |
| sack (2.2) | takes the sack off his back with both hands by 0.5, leans back, and goes once right round with it at arm's length between **0.9** and **1.45** (the whole body turns: give me `this.spin`, 0 to 1), sets it down, shoulders it |
| coffin (1.9) | reaches down behind him with the left hand and heaves up something heavy by 0.8 (I draw the coffin in `handL`), stands it on the floor ahead of him, and gives it a shove with his foot at **1.05** |
| sniff (1.5) | far forward and low, the star wide open and trembling, from one side to the other; at **1.1** up again, and grins |
| lamp (1.8) | the tail winds up, and comes over his head like a whip; the lantern strikes the floor about 700 ahead at **0.95**; back up |
| rake (1.3) | two swipes with the claws, left at **0.5**, right at **0.8** |
| roar (1.7) | holds on to his crowns with one hand; the top one flies off at **0.5** (then `crowns` goes down by one); shakes the other fist |
| stuck | not needed. He is never left winded or off balance: that is a rule of this game |
| die (5) | staggers; the sack bursts at **0.9**; sits down heavily at 1.6; the last crown slides down over his spectacles at 2.4; he goes over backwards at **3.4** and lies with his feet in the air |

## How it is judged
Hold him up next to the worm, the toad and the pike in the same light: he has to be at least as good. Look at him from the front at the height of a gnome's eye
from 500, 900 and 1800 units, from behind, and at the middle of every move above. No piece may hang in the air or go through another so that it shows; the spade
stays in his hands and the crowns on his head in every pose; feet on the floor. About 25 to 45 thousand triangles, under 1.6 MB as JSON before it is zipped.
