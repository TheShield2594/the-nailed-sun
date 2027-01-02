# Roadmap

Updated 31 December 2026. Tick things off here in the same change that finishes them.

## Waiting on Brandon

Nobody else can do these. The first one decides the order of everything under "Next".

- [ ] **Send the speed read-out.** In the game: Settings, then Speed read-out, On. Copy the lines from the corner of the screen in these four spots, and say which computer it was:

  | Spot | fps | ms a frame, slowest | the page itself | triangles, draws | quality and size |
  | --- | --- | --- | --- | --- | --- |
  | Vesper, main street | | | | | |
  | The same, while dragging the sun | | | | | |
  | The Blind Eye, looking out | | | | | |
  | Lucky Thursday mine | | | | | |

  The graphics card is on the last line. If you can, do it on a second, weaker machine too.
- [ ] **Listen.** 82 new sound takes went in without anybody hearing them. What is too loud, wrong, or missing? Try a fight in the street, a gunshot from indoors, and the mine.
- [ ] **Play the first hour** and say what felt slow, unclear or unfair. No test can judge that.
- [ ] **Try a phone and Safari.** Neither has ever been tested.
- [ ] **Decide: may Wren live?** The plan has a third, hidden ending for people who dig for the truth. Recommended: yes.
- [ ] **Decide: how long should it be?** Recommended: three to five good hours, not more.

## Next

The read-out says whether speed must come first after all.

Nothing is waiting here now. What comes next is the wagon road, below, once Brandon has said what it should be.

## The wagon road

The first big piece of new story, and the test for five new systems at once. About 30 to 40 minutes of play.

Gus hears that oil and prisoners leave Sorrow Junction at noon. You block the pass and fight, put a shadow over the road and cut people loose, or walk in wearing a robe. Moss rides with you and cares about the prisoners more than the oil. One of them is an acolyte who tried to leave. You decide what happens to her, the cult finds out, and what she knows points to a house and its cellar.

It brings in:

- **A cult that answers back.** One saved number, going up and down: careless, watchful, hunting, desperate. Whoever killed you last leads the hunters. Always a warning first.
- **A traitor, and a choice** that shows in town afterwards.
- **Somebody to ride with.** On set missions first. They can be knocked down, not killed. No friendship meter.
- **Guns you build.** Sight, barrel, stock, magazine. Every part gives something up.
- **A house with a secret.** No marker, a note that is lying, a way down.
- **Difficulty:** three settings that change how sharp enemies are, never how much health they have.

It is done when it can be finished all three ways, each choice shows in Vesper, and Brandon says he would play another.

**After that, in order:** the cult's full reply; Supper Row, a dead residential street with two more houses; Abel, Edda and the traitor as companions; the third ending; polish.

## Smaller things

| What | Why |
| --- | --- |
| Weapon evolution: a +6 gun and a boss relic become something new | After gun parts |
| Hat, coat, boots and charm as small sets | After gun parts |
| A second playthrough with harder camps and kept guns | Later, and optional |

## Technology asked for

| Request | State |
| --- | --- |
| Joint limits, planted feet, slopes and steps, springs for tails and cloth | Done. Hair cannot move: it is part of the head models. A full sprint still slides a little |
| Fog, bloom, colour grading, ambient occlusion, contact shadows | Done |
| Sound variations, 3D, rooms, walls | Done, not yet heard by a person |
| Global illumination | One bounce, from what is on screen. More only if the read-out shows room |
| ACES tone mapping | The game uses AgX. Try ACES side by side if wanted |
| Physics engine, collapsing buildings | Starts with the water tower, above |
| Blender with exposed settings, geometry from scripts | Blender prepares the characters. The nails and Wren's floor are made in code. The red rocks and the standing stones come from a Blender script, `tools/models/rock.py` |
| Triangle budgets, detail kept in normal maps | Done for most characters. Baked occlusion maps are optional |
| WebGPU | Not planned. Every shader would have to be rewritten. Look again after the read-out |
| ElevenLabs | Not connected. Files made there can be added to `assets/` |

## Known limits

- Real speed, sound, phones and Safari are untested, as above.
- Several tests check the main result of each step and print the rest. They were read by a person until now; make them stricter as you touch them.
- The Pulpit, the Anvil, the Widow's Loaf and the Drowned Hat can be reached without the path, over ordinary hills that run up against them, never steeper than a person can walk. Looked at on 31 December 2026 and left so: the cliffs themselves hold, and the test now checks exactly that.
- The check for names used before their file has loaded cannot follow methods or functions kept in objects. Starting the game still can.
- The recordings and sample packs behind the sounds and music are not in the repository. `assets/licenses.txt` says where they came from.

## Done

**2 January 2027**
- The red rocks are sandstone now: thick beds and thin ones, cracks, and rubble at the foot. None of them hangs over the ground, and you bump into them much closer to where they are seen. The nine standing stones are cut stone, and their heights are easier to tell apart.
- Aiming works again after the spade

**31 December 2026**
- Sneaking pays: from behind a gun does double and the shovel triple, and a shovel that ends it wakes nobody. Cultists pray facing the sun, so moving it turns their backs
- Stout and thin enemies stand on a slope with their feet on it, not up to five centimetres in it
- The grass at your feet is thin blades that bend, droop and snap, some with seed, instead of flat spikes
- The great nails are forged iron now, square, dented and rusting. Wren's bed stands on a paved sundial, with gold in the joints of the hours
- People, animals and props far away are drawn from lighter shapes, a tenth of the triangles at the far end. A view draws about half of what it did, and a scope brings the full shape back
- Under the Lucky Thursday a cage goes on down. Every floor pays more and is guarded better; what you dig out is yours at the top and not before; the cage always goes up as well as down. A save down there brings you back to the same floor
- The railway water tower comes down: four legs, each can be shot, struck or blown up. One gone and it leans, two and it falls on whoever is there, Tallow included. Whether another building should follow is for Brandon to say
- Enemies plan their way round walls again: a line exactly north, south, east or west went through everything
- Three rewards are on show in Vesper from the first hour: the sheriff's shotgun behind glass, Tallow's good hat on a peg at the Last Call, and your own iron cupboard with three nail holes. The hide duster now really takes off its 15%
- Dragging the sun costs less than half: the wide shadow is drawn from coarse shapes, without what is too small to show (7.1 million triangles to 3.0 in the middle of town)
- The seven townsfolk blink, look about, and turn their heads to you when you stand in front of them
- Every key can be changed under Controls, and hints name the new key. Text comes in three sizes, HUD included
- A cleared camp stays empty until the story takes a step. The save remembers. The procession still comes back after five minutes
- `npm run check` finds names used before their file has loaded (`scripts/early.mjs`)
- 78 MB before the title instead of 109. Bosses, elites, ghosts and far places (28 MB) arrive while the title or the first minutes run. No boss or elite camp appears before its models, and the game waits if you outrun them
- The plain cultist from 24,500 to 13,900 triangles, on the same bones (`tools/models/thin.py`)
- The sun rests at 28 degrees instead of 44, so the day starts with long shadows. It also hangs 8 degrees further round, or the steeple's secret would have sparkled before anybody touched the sun. Games already saved keep the sun where it was
- The four ground textures of unknown origin replaced with CC0 ones from Poly Haven (`tools/models/ground.py`). The old ones are still in the git history
- Finds page, loot beams with rings, a named nemesis on the map who survives a reload, near misses, omens that fit how you play
- Fixed: boss guns, boss pages and named guns were lost for good if you reloaded before picking them up
- Fixed: cultists chasing you walked off the sides of bridges
- Planted feet, joint limits, springs; 82 sound takes, 3D sound, walls and rooms
- New Brother Tallow and Mother Meridian
- Main street from 10.2 to 7 million triangles, the mine from 3.5 to 0.7 million
- Backup saves, recovery from a graphics crash, a starting quality for each device, more settings
- Moved to this repository: code reformatted with no change to the program, one build script, tests that pass or fail

**Before**
- The whole story with four bosses and two endings, the siege, the train, 11 side jobs, Vesper and its people, crafting, horses, music and voices
