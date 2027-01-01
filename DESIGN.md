# The nailed sun: design

What the game is, what it should feel like, and what it should never become. For what comes next, see `ROADMAP.md`.

## The idea

You can take hold of the sun and drag it.

Everything follows from that. Light protects the cult and shade exposes them, so where you put a shadow decides a fight. Shadows point at buried things. Night belongs to the dead. A new feature earns its place if it gives the sun something to do, or makes you look at the sky differently.

## The story

You are the smith who nailed the sun up. Elspeth Thorne's daughter Wren was dying and would not see another sundown, so Elspeth bought four nails and stopped the day. It has been ten past four on Thursday for forty years. She became Mother Meridian. The grateful and the frightened became the Unsetting.

Wren had you dug up, to undo it.

You pull three nails, each held by a keeper, survive a siege and a train, reach the First Nail, and decide whether Wren gets her evening.

| Keeper | Where | What they teach |
| --- | --- | --- |
| Brother Tallow, the Lamplighter | Sorrow Junction | Oil burns. He is afraid of the dark |
| Sister Vitrine, the Many | The Glass Orchard | Mirrors. Only one of her casts a shadow |
| Deacon Marrow | Leviathan Wash | He swims where the sand is hot. Shade throws him out |
| Mother Meridian | The First Nail | Nothing can hurt you in the sun |

**The cult is not stupid or cruel for fun.** What they believe is true: nothing can hurt you in the sun. That is what makes them hard to argue with.

## What to protect

1. **The sun in your hand.** The signature move should be the smoothest thing in the game.
2. **One rule for both sides.** Light helps and harms everybody the same way.
3. **Places with a point.** Each teaches one idea. Dense beats big.
4. **Dying means something.** Whoever kills you takes a name and half your coin, and you can go and get it back.
5. **The writing.** Dry, kind, a little sad. It does not explain itself too much.
6. **It ends.** An evening or two, not a hobby.

## Playing it

You see something odd, go and look, move the sun to get in or to see what is hidden, then fight, sneak or walk in at the right hour. You come home with a gun, a person or a piece of the truth, and Vesper changes a little.

**Power comes from the story.** Each nail gives a new ability, so growing stronger and moving on are the same act.

| Nail | You can |
| --- | --- |
| First | Drag the sun below the horizon. Night puts out their light, and wakes the hollows |
| Second | Step into any shade you can see |
| Third | Throw a lance of sunlight |

**Fighting.** Cultists standing in sunlight take 70% less damage. Six kinds of gun, reloaded by hand, plus a shovel. Enemies must see you before they fight: they need a clear line, an angle and time. Noise brings them to look and does not give you away. They pray facing the sun, so their backs are along their shadows: from behind a gun does double, the shovel triple, and a shovel that ends it is silent. A camp you clear stays empty until the story takes a step.

**The Unsetting**

| Who | How they fight |
| --- | --- |
| Acolytes | Rush you, brave only in the light |
| Vigils | Hold high ground with a rifle or a bow |
| Martyrs | Run at you and burst |
| Mirror-bearers | Carry sunlight into the shade |
| Cantors | Keep a crowd fighting |
| Hollows | Not cult. The dead, at night. The sun burns them |

**Rewards.** They should feel earned, readable and finite.

- Loot has five tiers: Worn, Fine, Blessed, Sainted, Relic. Each differs in colour, height, rings to count and sound, so colour is never the only sign.
- Some are on show long before they can be had: a gun behind glass, a dead man's hat, a door that wants three nails. Each says plainly what it is waiting for.
- 19 named guns, each with a rule of its own and one line about it. Never just bigger numbers.
- An omen at each level: pick one of three. One suits how you play and says why, one usually does not, one is chance.
- The Finds page shows outlines of what is missing. Half of a big set gives a reward and hints for the rest, so nobody needs a website to finish.
- A boss who beats you shows what he had left, and his bar marks your best try.

**Left out on purpose:** skill trees, combo counters, daily streaks, weapons that wear out, guaranteed drops after bad luck, random paid anything.

## The place

A square of desert about 760 m across, with the town of Vesper in the middle and 16 named places. It stays this size and gets denser.

Vesper is empty at first, except for its ghosts. Seven people come back, one trade each: Gus pours, Abel forges, Edda mends people, Wick builds, Moss keeps horses, Mae cooks, June grows things. They build, sleep, and want back what they lost. The population sign is repainted as they arrive.

Under the Lucky Thursday mine a cage goes down to floors without end. Each pays more than the last, and nothing dug out there is yours until you are back at the top.

It should look **left**, not wrecked: tables laid, washing on the line, a book open at a page.

## How it looks

- **Late afternoon.** Warm dust, faded paint, long shadows, and gold where gold has no business being.
- **Each place keeps its own light:** oil flame at the Junction, hard white at the Orchard, bone and shadow at the Wash, ghost blue in town after dark.
- Real materials and real proportions. No outlines, no pixel art, no glossy fantasy armour on people who are meant to be from here.
- People are worn, ordinary and various. The faithful wear robes and gold masks.
- Bloom, haze and grain stay restrained. Images are finished with AgX, which keeps strong orange from turning neon.
- The age of steam. Horses and a train, no cars.

**Screen and menus**

| Use | Colour |
| --- | --- |
| Text | `#fff6e2` |
| The sun, anything active, goals | `#ffc93a` |
| Ground of menus | `#1c0d08` |
| Paper, map | `#ecdcb2` |
| Shade, safety, other jobs | `#7fe0d6` |
| Danger, whoever has your coin | `#ff5a36` |

Titles in Grenze Gotisch 600, everything else in Grenze 500 and 600. Flat dark panels, square corners, no gradients except on the omen cards. Touch targets are at least 44 px, and the book must work at 390 px wide. The picture of the world is the interface: keep the HUD to the edges.

## How it sounds

Nylon guitar, harmonium, strings and brass, and stretches of nothing. Wind is always there. Sound tells you where things are: walls muffle it, rooms echo, a cult hymn carries.

Voices are synthetic. Keep emotional scenes short; that is where they are weakest.

## The writing voice

Short sentences. Plain words. Dry, never winking. People in this world find it normal, and that is what makes it strange.

| Not this | This |
| --- | --- |
| Quest complete! +200 XP | He will not forget it |
| You died | The sand gives you back |
| Legendary weapon found | It hums when you hold it. Do not hum back. |
| Warning: enemies are stronger in sunlight | In the light they barely feel it. In the shade they die like anyone. |
| Press E to interact with NPC | Talk to Gus |

No exclamation marks from the game itself. Tutorial lines are one or two sentences and come when they are needed. Numbers are fine when they help: "12% left".

## Limits we chose

- First person only. Aiming, hands and guns are built for it.
- The browser, on Three.js. One link, no install.
- Short. Three to five good hours is the most it should grow to (Brandon has not settled this; see `ROADMAP.md`).
- A new system must work with the sun, the town or the cult. If it works alone, it does not belong.
