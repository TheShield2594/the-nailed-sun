# The nailed sun

A first-person desert adventure that runs in the browser. The sun is nailed to the sky; the player can take hold of it, drag it, and move every shadow. Three.js r160, plain JavaScript, no framework, no server.

Read these before larger work: `DESIGN.md` (what the game is and must stay) and `ROADMAP.md` (what is next, and what is waiting on Brandon).

## Commands

```
npm install                 once
npm run check               is the code sound? 1 second, writes nothing. Run after every edit
npm run build               writes dist/
npm start                   builds, then serves http://localhost:8123
npm test                    builds, then the short set: menu, guns, saves, rewards, story (about 7 minutes)
npm run test:full           everything (about 20 minutes)
node tests/run.mjs feet     only the tests you name (build first)
npm run format              prettier, on code and tests
```

Tests need `npx playwright install chromium` once. `dist/index.html` cannot be opened by double-click: browsers refuse to load the model files that way.

## Where things are

| Path | What |
| --- | --- |
| `src/` | The code. `scripts/order.json` gives the order the files are joined in |
| `scripts/late.json` | Models that load after the title: bosses, elites, ghosts, far places |
| `src/page.html`, `style.css`, `fonts.css` | The page around the canvas, its styles, two embedded typefaces |
| `src/vendor.js` | Three.js r160 with loaders. Never edit |
| `assets/game/` | Models, textures, sound effects. The file name is the name used in code |
| `assets/music/`, `assets/voices/` | Music, and one recording per spoken line |
| `originals/tripo/` | The Tripo models at full size, before reduction |
| `tools/` | Python scripts that made models, voices, sounds and music. Only needed to make new ones |
| `tests/`, `tests/look/` | Robot players that check things, and scripts that take pictures |

The number in front of a source file is its layer:

| Files | What |
| --- | --- |
| `0pre` `1core` `1sky` | Shader changes every surface shares; terrain, collisions, renderer, sun, shadows, final image; clouds |
| `0assets` `0legs` | Loading, props, `Person`, `Beast`, `Ragdoll`; feet on the ground, cloth, tails |
| `2*` | The world: the great nails, buildings, rooms, places, dressing, grass, mesas, ropes, underground |
| `3data` `3items` | Words, guns, omens, sound engine; things carried, crafting, weather |
| `4*` | Enemies and their minds, gun handling, the four bosses |
| `5*` | Player, loot, sun handling, quests; ghosts; animals; townsfolk and road events; prizes on show in Vesper |
| `7*` | Spoken lines, music and voice, cutscenes, the story engine, side jobs |
| `8*` | Pack, map, jobs, pages, weapon wheel; the Finds page and omens that fit |
| `9*` | Rooftops, siege, train, second phases of bosses, the water tower that falls, the floors under the mine |
| `6title` `6main` | Front page; overlays, saves, input, movement, HUD, main loop. Loaded last |

## The one big rule: all files share one scope

The build puts every file inside a single `{ ... }`. There are no imports.

- A name can be declared once in the whole game. The build stops on a clash.
- Code that runs while loading can only use `const` and `let` from earlier files. Inside functions, anything goes. The build stops on a name used too early (`scripts/early.mjs`). It follows functions called by name, but not methods, functions kept in objects, or ones handed over to be called, so still run `node tests/run.mjs guns` after moving code.
- A new file must be added to `scripts/order.json`.
- Search before adding a field to a shared object. `P.st` was once added for play style while it was already the shade timer, and was overwritten every frame.

Names you will meet everywhere:

| Name | What |
| --- | --- |
| `P` | The player: `P.p` position (feet), `P.hp`, `P.guns`, `P.q` flags for everything done, `P.nails` 0 to 3, `P.stage` story stage |
| `E`, `BOSS`, `NEM` | Living enemies, the current boss, whoever took your coin |
| `SUN` | `az`, `el` (radians), `dir`, `night` 0 to 1, `held` |
| `SITES`, `NAILS`, `BOXES`, `MOUNDS`, `PAGES`, `USE` | Places, great nails, containers, digging spots, pages, everything with a "press E" |
| `UG` | `null` outdoors, else `'mine'`, `'chapel'` or `'hold'`. **Underground is at x > 600**: mine 1000, chapel 1400, ship's hold 1800 |
| `H(x,z)`, `groundY(x,z)` | Terrain height; the same with bridges |
| `move(p,r,h,step)`, `rayCol(...)`, `los(a,b)`, `shaded(x,y,z)` | Collide a body, cast a ray at walls, line of sight, is this point in shadow |
| `spawn(type,x,z,o)`, `dropItem`, `mkBox`, `mkMound`, `mkPage`, `put` | Make an enemy, loot, a container, a digging spot, a page, a prop |
| `toast`, `big`, `banner`, `say`, `choose` | Small message, title, reward banner, talk, a choice |
| `after(s, fn)` | Later, in game time. Prefer it to `setTimeout`, which keeps running in the pause menu |
| `MS`, `RT` | Side jobs and what they are doing now |
| `OV`, `ov` | The overlay element, and which overlay is open |
| `T`, `V3` | Three.js, `THREE.Vector3` |

## Saves: do not break them

People have games in progress. The save is `localStorage['nailed-sun-1']`, with a backup in `nailed-sun-1-b`.

- `state()` writes it and `load()` reads it, both in `6main.js`. Fields of `P` listed in `SF` are saved, and all of `P.q`.
- Only add. Never rename or drop a field, and make `load()` work when a new field is missing.
- `okSave()` decides whether a save is usable. A new field must not be required there.
- **Give every new box and mound an `id`.** Without one it gets a number in order of creation, and every later box in old saves changes identity.
- Anything the player can earn must survive a reload before it is picked up. See `gd` (guns on the ground) and `nem`.
- `node tests/run.mjs saves` checks an exact round trip, four kinds of damage, and `tests/save-v14.json`, a save from an older version. Keep that file.

## Things that have gone wrong before

- **Materials.** Every lit surface goes through one `onBeforeCompile` (`GHOOK` in `0pre.js`). A material with its own hook must call that one too; copy `dressHook` in `0legs.js`.
- **Spoken lines are found by their exact words.** Change one letter in `7lines.js` and that line goes silent. Check with `node tools/sound/line.mjs "Gus" "the words"`; make a new recording with `tools/sound/voices.py`.
- **Menus are HTML, the HUD is a canvas** (`hud()` in `6main.js`). Class names are global: `.goal`, `.nem` and other short ones are taken.
- **Keys can be changed.** Code only ever sees the original key (`KeyQ` is the sun). Turn a real key into it with `kc(e.code)`, and write `kn('KeyQ')` in anything the player reads. Font sizes in `style.css` are multiplied by `--ts`.
- **A `banner` must have `t` of 5 or less**, or it starts invisible.
- **An open choice card stops the world.** Tests that walk around close overlays each frame.
- **Models that arrive late.** Nothing in `scripts/late.json` exists before `HAUL.done`. `restNeed()` in `6main.js` holds the game when the player gets ahead of the download. If you use one of those models near Vesper or before story stage 3, take it off the list. `node tests/run.mjs loading` checks this.
- **Memory.** Textures want about 1.9 GB on High. Keep new character textures at 1,024 for colour and 512 for detail (`tools/models/shrink.py`).
- **Triangle budgets:** townsfolk 14,000, animals 9,000, bosses and elites about 20,000. Big scatter must be instanced and drawn only near (`nearInst` in `0assets.js`).

## Testing

`#lowtest2` in the address turns on `window.NS`, the hooks tests use. They are listed at the end of `6main.js`; add what you need there. `tests/lib/kit.js` explains the helpers.

- Finish a test with `end()`. A test with no `ok` line, a `FAIL`, a page error or a timeout counts as failed.
- Random things happen. If a check fails once in several runs, find out why before loosening it. That has uncovered real bugs.
- For anything visible, look at it: `tests/look/` takes pictures into `tests/shots/`. Take `spots.js before`, change, then `spots.js after`.
- The test browser draws in software. It says nothing about real speed, and nobody can hear the sound from there. Say so rather than guess.
- One browser at a time: each needs about 3 GB of memory.

## Working with Brandon

- Plain words, outcome first. Say what was tested, what was not, and what only he can judge: speed on a real graphics card, sound, feel, phones, Safari.
- Do not rewrite from scratch, change engine or leave first person. Keep the game playable after every change.
- Explain a new dependency before adding it. The game itself has none beyond Three.js.
- One feature at a time, with its test, before the next. Update `ROADMAP.md` in the same change.
- Player-facing words follow the voice in `DESIGN.md`.

## Licences

`assets/licenses.txt` ships with the game and the Credits page repeats it. Add every new asset to both (`CREDITS` in `6main.js`).

**Not settled:** the .38 revolver, the horse and the rattlesnake are for non-commercial use only. Until those are replaced, the game must stay free and keep their credits. The repository is public, so never commit anything that may not be shared, or any key or password. Four older ground textures of unknown origin were replaced on 31 December 2026, but they are still in the git history. Do not add characters or designs that belong to somebody else.

## The live game

https://theshield2594.github.io/the-nailed-sun/ is public, on GitHub Pages. Pushing does not change it: `.github/workflows/pages.yml` builds `main` and publishes it only when somebody presses "Run workflow" on the Actions tab. Run the tests first, and publish only when Brandon asks. People have saved games there.

## The copy on claude.ai

There is a private copy at https://claude.ai/artifact/4ThLKtq7JmLET9EKKVWMMn, separate from this repository. It is updated by replacing its files with everything in `dist/`. Any static host works as well; no file is over 25 MB.
