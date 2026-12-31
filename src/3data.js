/* ---------- lore ---------- */
const NOTES = {
  grave: [
    'The back of a grave marker',
    'scratched with a nail',
    'You will want to know who dug you up. We did. It took us eleven nights, and there has only been the one night, so you may work out for yourself how patient we were.\n\nThe gauntlet on the stone is yours. You made it to hold hot iron. It will hold hotter.\n\nTake the shovel too. This town buried everything it loved.'
  ],
  smith1: [
    'Order book, Vesper Smithy',
    'the hand is steady',
    'FOR MRS. THORNE, four nails, black iron.\nThree at fourteen feet. One at two hundred and forty.\n\nAsked what a body hangs on a nail that size. She said, "A picture I never want to stop looking at."\n\nShe paid with her wedding ring and every spoon in the house. I should have asked again.'
  ],
  falk: [
    'Case notes, Dr. Imre Falk',
    'ink blotted at the end',
    'Wren Thorne, aged nine. Fever of the lung. I have done what there is to do.\n\nI told the mother as gently as I know how: the child will not see another sundown.\n\nShe thanked me. She was quite calm. She asked me what time the sun sets on Thursday, and wrote it down.'
  ],
  ruth1: [
    'Telegraph copy, unsent',
    'R. Calloway, operator',
    'VESPER TO ALL STATIONS STOP SUN HAS NOT MOVED SINCE TEN PAST FOUR THURSDAY STOP\n\nTHREE NAILS DRIVEN AT JUNCTION, ORCHARD AND WASH STOP FOURTH AND GREATEST NORTH OF TOWN STOP CHAIN RUNS FROM IT TO THE SUN STOP I CAN SEE THE LINKS\n\nPULL THE THREE AND THE FOURTH COMES LOOSE STOP\n\nNOBODY IS ANSWERING STOP'
  ],
  ruth2: [
    'Telegraph copy, received',
    'Sorrow Junction, no sender',
    'THIRTY FIRST DAY OF THURSDAY STOP TRAIN CAME IN ON TIME FOR IT IS ALWAYS TIME STOP\n\nBROTHER TALLOW HAS TAKEN THE LAMPS STOP HE SAYS NO ONE NEEDS A LAMP WHO HAS FAITH STOP HE KEEPS THEM ALL LIT ANYWAY STOP I THINK HE IS AFRAID OF THE DARK STOP I THINK THAT IS ALL ANY OF THIS IS STOP'
  ],
  hymn: [
    'Hymnal of the Unsetting',
    'page 1, much handled',
    'She asked the light to stay, and it was good manners, and stayed.\n\nBlessed is the noon that keeps no appointments.\nBlessed the shadow that knows its place.\nLet the lit be unharmed. Let the dim be given up.\n\nStand in the sun, children. Nothing can hurt you in the sun.\n\n(In the margin, in pencil: so what happens in the shade?)'
  ],
  barkeep: [
    'Bar tab, The Last Call',
    'kept by Odile Marsh',
    'Nobody pays at closing because there is no closing. Nobody goes home because it is never late.\n\nDay 19 I stopped pouring. Day 40 they stopped asking. They sat there with their eyes open. It turns out a person cannot die properly without a night to do it in. You just get thin.\n\nIf you ever do get me an evening, stranger, first round is on the house.'
  ],
  ledger: [
    'Dry Goods ledger',
    'last entries',
    'Candles, unsold. Lanterns, unsold. Blankets, unsold.\nCurtains: ALL SOLD. Black paint: ALL SOLD. Nails: ALL SOLD.\n\nMr. Pell buried the takings west of the water tower. He says stand the sun due east, low, a quarter of the way up the sky, and the point of the tower roof will put its finger right on it.\n\nHe thinks that is funny, as nobody can move the sun.'
  ],
  doctor: [
    'Note passed to a teller',
    'folded very small',
    'This is not a robbery. I would like to withdraw everything and bury it, please. The Unsetting is asking for gold. They melt it into faces.\n\nThey do not take the faces off. I looked behind one. I wish to make my withdrawal now.'
  ],
  cobb: [
    'Warrant, never served',
    'Sheriff A. Cobb',
    'For the arrest of ELSPETH THORNE, calling herself MOTHER MERIDIAN. Charge: theft of one (1) sunset, property of everybody.\n\nI rode up there to serve it. Forty people stood in front of her with their arms up, smiling, lit like brass. I emptied my gun. Nothing took.\n\nThen a cloud went over, and for one second they all looked frightened.\n\nThere has not been one low enough since.'
  ],
  guest: [
    'Hotel Solace guest book',
    'last page',
    'Room 2: "Could not sleep."\nRoom 4: "Could not sleep."\nRoom 1: "Could not sleep."\nRoom 3: "Lovely view of the sunset."\nRoom 3: "Lovely view of the sunset."\nRoom 3: "Lovely view of the sunset."'
  ],
  child: [
    'A drawing, with writing',
    'in crayon',
    'This is my friend Wren. She is in bed because she is poorly. Her mama says she will be better when it stops being Thursday but it is always Thursday.\n\nI waved at her window. She said her chest hurts all the time and would I ask somebody to make it be night.\n\nI asked everybody.'
  ],
  neighbor: [
    'Letter under a plate',
    'not finished',
    "Old Pim has lost his marbles, and I do mean his marbles, five of them, glass. He won the county with them in '61. He dropped them the day the light stuck and he is too proud to say so.\n\nThey only shine in the dark, he says. Poor man. As if there will ever be"
  ],
  anselm: [
    'Letter to a wife',
    'J. Anselm, at the homestead',
    'Clara. I have hidden your ring from the gold collectors. You will find it if you stand the sun in the south, a touch to the west, about a third of the way up. Then go where the steeple points, out behind the church.\n\nYou used to say that I never noticed where the light fell. I notice now. It is all I do.\n\nThey are at the door. They look so warm.'
  ],
  wagons: [
    'Trail diary',
    'six families out of Vesper',
    'We walked west to find the night. We reasoned it must be somewhere.\n\nFour days. Five. The dunes began to move beside us, against the wind. Something out there has not been told to sleep either.\n\nTurned back. It lets you turn back. Do not go past the last dunes.'
  ],
  heretic: [
    'A confession, nailed up',
    'signed with three thumbs',
    'We said that the girl should be let go. That was the heresy, all of it.\n\nMother did not shout. She combed our hair. She said, "If it were yours, you would have driven the nail yourself."\n\nAnd God help us, we thought about it, and she is right.'
  ],
  baptist: [
    'Carved, then copied out',
    'The Dry Baptistry',
    'They filled it with light, there being no water. You knelt in the middle and looked up until you did not need to look any more.\n\nWhat they took from the eyes went under the sand, to the south. Bring the sun round to the north, low, where it has no business being. The needle knows the place.'
  ],
  conductor: [
    "Conductor's log",
    'the 4:10 to anywhere',
    'Arrived 4:10. Departed 4:10. Arrived 4:10.\n\nThe passengers have asked me when we get in. I tell them ten past four, and they are satisfied, for it is.\n\nA black nail as tall as three men beside the siding. My watch runs backward near it. The windmill south-east of town, no, north-east, I have it written: bring the sun to the south-west, a third up, and dig at the shadow of the hub. I left my pay there. What would I buy?'
  ],
  glazier: [
    "Glazier's bench note",
    'Sister Vitrine, before she was',
    'Mirrors do not lie, they only agree. I have made her forty to hold the light in, and I have looked in every one, and I am in all of them.\n\nThere are so many of me now. A useful thing to remember: only one of us is standing in the sun. The rest are only made of it. Glass sisters cast no shadow.'
  ],
  digger: [
    "Digger's chalkboard",
    'Leviathan Wash',
    "It swam here when this was a sea. It died here when it wasn't. The sand kept it. The sand keeps everything, that is its whole job.\n\nDeacon Marrow says the old thing talks to him. He goes down to it like a man going down to breakfast. The sand lets him in where it is hot. In the shade it closes up on him."
  ],
  tallow: [
    "From Brother Tallow's coat",
    'wax-stained',
    'Mother says there is nothing in the dark. I was a lamplighter for thirty years. I know there is something in the dark.\n\nIt was people. Asleep.'
  ],
  vitrine: [
    'Etched on a hand mirror',
    '',
    'The Smith came to me, after. Wanted to know how to undo it. Wept on my good apron.\n\nI told Mother. She was kind about it. She said to bury the Smith facing up, so as not to miss the view.'
  ],
  marrow: [
    "Deacon Marrow's sermon",
    'teeth marks on the page',
    'You want to know why nobody stays dead, and nobody gets well? Because both of those happen at night, children.\n\nEverything happens at night. All the sun ever does is watch.'
  ],
  wren: [
    'Under the pillow',
    "a child's hand, very neat",
    'Dear whoever.\n\nMama thinks I am scared. I am not. I have been ten past four for so long.\n\nIf you are the Smith I am not cross. You made a good nail. It did not even creak.\n\nCould I please see the stars.\n\nWren'
  ]
};
let NOTEN = Object.keys(NOTES).length;
/* ---------- guns ---------- */
const GT = {
  revolver: {
    n: 'Revolver',
    d: 27,
    r: 3.3,
    mag: 6,
    rel: 1.6,
    sp: 0.007,
    kick: 0.034,
    ammo: null,
    zoom: 1.45,
    snd: [0.5, 900]
  },
  shotgun: {
    n: 'Coach gun',
    d: 9,
    pel: 8,
    r: 1.5,
    mag: 4,
    rel: 2,
    sp: 0.052,
    kick: 0.075,
    ammo: 'shell',
    zoom: 1.3,
    snd: [0.95, 480],
    fall: 1
  },
  repeater: {
    n: 'Repeater',
    d: 39,
    r: 2.3,
    mag: 10,
    rel: 2.3,
    sp: 0.0035,
    kick: 0.036,
    ammo: 'rifle',
    zoom: 1.8,
    snd: [0.65, 750]
  },
  chopper: {
    n: 'Drum gun',
    d: 13,
    r: 10.5,
    mag: 44,
    rel: 2.5,
    sp: 0.021,
    kick: 0.013,
    ammo: 'belt',
    zoom: 1.4,
    snd: [0.4, 1100],
    auto: 1
  },
  longrifle: {
    n: 'Long rifle',
    d: 112,
    r: 0.95,
    mag: 4,
    rel: 2.6,
    sp: 0.001,
    kick: 0.09,
    ammo: 'long',
    zoom: 3,
    snd: [1.1, 420]
  },
  flintlock: {
    n: 'Flintlock',
    d: 265,
    r: 1.2,
    mag: 1,
    rel: 3.4,
    sp: 0.0025,
    kick: 0.13,
    ammo: 'long',
    zoom: 1.9,
    snd: [1.3, 300]
  }
};
const AMMO = {
  shell: ['shells', 14, 48],
  rifle: ['rifle rounds', 24, 120],
  belt: ['belt', 60, 320],
  long: ['long rounds', 8, 32]
};
const RAR = [
  ['Worn', 0xb9ab98, 1],
  ['Fine', 0x59c9a5, 1.14],
  ['Blessed', 0x4fa3ff, 1.3],
  ['Sainted', 0xe0609a, 1.48],
  ['Relic', 0xffc233, 1.62]
];
const AFX = {
  eclipse: ['Eclipse', '+45% damage to anything standing in shade'],
  zenith: ['Zenith', '+40% damage while the sun is high'],
  hornet: ['Hornet', 'Every fourth shot lets three hornets out'],
  cinder: ['Cinder', 'Hits set the target alight'],
  ricochet: ['Ricochet', 'Shots jump to one more enemy'],
  thirst: ['Thirst', 'Heals you for 6% of damage dealt'],
  vulture: ['Vulture', 'Kills put a third of the magazine back'],
  echo: ['Echo', 'Every hit lands again half a second later'],
  lode: ['Lodestone', 'Hits drag enemies toward you'],
  grave: ['Gravedigger', 'Kills burst, hurting everything close by'],
  pierce: ['Needle', 'Shots go through every body in line'],
  nova: ['Last Word', 'The final round in the magazine explodes']
};
const RELICS = {
  lastlight: {
    t: 'revolver',
    name: 'Last Light',
    a: ['echo', 'thirst'],
    f: 'Fires twice. Once now, once when it remembers.'
  },
  sermon: { t: 'shotgun', name: 'The Sermon', a: ['cinder', 'lode'], f: 'Come closer. Closer. There.' },
  goodbye: {
    t: 'longrifle',
    name: 'Long Goodbye',
    a: ['pierce', 'eclipse'],
    f: 'It takes a while to leave a room.'
  },
  queen: {
    t: 'repeater',
    name: 'Queen of Hornets',
    a: ['hornet', 'cinder'],
    f: 'It hums when you hold it. Do not hum back.'
  },
  waltz: {
    t: 'chopper',
    name: "Widow's Waltz",
    a: ['ricochet', 'vulture'],
    f: 'One, two, three. One, two, three.'
  },
  sunset: {
    t: 'revolver',
    name: 'Second Sunset',
    a: ['nova', 'grave'],
    f: 'Six shots. The sixth one is the point.'
  },
  collection: { t: 'shotgun', name: 'Collection Plate', a: ['vulture', 'grave'], f: 'Give until it hurts.' }
};
let gid = 1;
function mkGun(t, lv, rar, o = {}) {
  const b = GT[t],
    R0 = RAR[rar],
    a = o.a ? [...o.a] : [],
    n = o.a ? 0 : rar === 0 ? 0 : rar === 1 ? 1 : rar === 2 ? 1 : 2,
    ks = Object.keys(AFX);
  while (a.length < n + (o.a ? o.a.length : 0)) {
    const k = pick(ks);
    if (!a.includes(k) && !(k === 'nova' && t === 'shotgun')) a.push(k);
  }
  const v = o.v || rand(0.94, 1.08);
  return {
    id: gid++,
    t,
    lv,
    rar,
    a,
    up: 0,
    v,
    sc: o.sc || (t === 'repeater' && rar >= 2 && Math.random() < 0.5 ? 1 : 0),
    mag: b.mag,
    name: o.name || (a[0] ? AFX[a[0]][0] + ' ' : RAR[rar][0] + ' ') + b.n.toLowerCase(),
    f: o.f || ''
  };
}
const relic = (k, lv) => {
  const r = RELICS[k];
  return mkGun(r.t, lv, 4, { ...r, v: 1.08 });
};
const gunD = g =>
  (g.rar > 3 && P.q && P.q.fs_gn === 2 ? 1.1 : 1) *
  GT[g.t].d *
  RAR[g.rar][2] *
  g.v *
  (1 + 0.1 * (g.lv - 1)) *
  (1 + 0.13 * g.up);
/* ---------- omens (level-up perks) ---------- */
const OMENS = {
  hide: ['Boiled leather', '+25 health, and heal to full', 4],
  hands: ['Quick hands', 'Reload 22% faster', 3],
  dead: ['Dead eye', 'Head shots deal 35% more', 3],
  cool: ['Cool of the day', 'Shade heals you twice as fast, even in a fight', 1],
  iron: ['Iron grip', 'Hold the sun 50% longer', 2],
  mole: ["Mole's blessing", 'Buried things surface in two digs, and hold more', 1],
  spurs: ['Good spurs', 'Move 9% faster and slide farther', 2],
  powder: ['Hot powder', '+10% gun damage', 4],
  widow: ['Grudge', '+60% damage for four seconds after you are hit', 1],
  reaper: ['Spade work', 'Shovel swings hit three times as hard and heal 12', 1],
  coin: ["Dead man's eyes", 'Twice the coin, and coin heals a little', 1],
  moon: ['Moon-blooded', 'At night you take 30% less damage', 1],
  second: ['Second wind', 'Once every two minutes, survive a killing blow', 1],
  fan: ['Trigger itch', 'Guns fire 12% faster', 2],
  lance: ['Burning glass', 'Sun lance recharges in half the time', 1],
  step: ['Long shadow', 'Shadowstep reaches farther and leaves a blast behind', 1]
};
/* ---------- audio ---------- */
let AC = null,
  MG,
  SG,
  NB,
  RV;
const SFX = {};
const RAW = {},
  SMP = {};
function loadSmp() {
  for (const n in RAW) {
    const b = RAW[n];
    delete RAW[n];
    AC.decodeAudioData(b.slice(0))
      .then(a => {
        const d = a.getChannelData(0);
        let i = 0;
        while (i < d.length && Math.abs(d[i]) < 0.015) i++;
        a.t0 = Math.max(0, i / a.sampleRate - 0.002);
        SMP[n] = a;
        famAdd(n);
        if (n === 's_wind') loopIn(n, SFX.windF, 5.2);
        if (n === 's_night') loopIn(n, SFX.nite, 1);
      })
      .catch(() => {});
  }
}
// takes of one sound: s_boom0, s_boom1 are both s_boom, and s_rack_1 is another s_rack. anyOf picks one, never the one it picked last
const FAM = {},
  LASTK = {},
  TRIM = {
    s_load0_1: 1.84,
    s_load0_2: 1.68,
    s_load1_1: 1.62,
    s_load1_2: 1.58,
    s_rack_1: 1.18,
    s_rack_2: 1.18,
    s_rack_3: 1.18,
    s_creak_1: 1.16,
    s_creak_2: 1.42,
    s_latch_1: 1.17
  }; /* takes that had to be packed quieter than the first so as not to clip */
function famAdd(n) {
  for (const k of new Set([n.replace(/_\d$/, ''), n.replace(/_?\d$/, '')])) (FAM[k] = FAM[k] || []).push(n);
}
function anyOf(n) {
  const a = FAM[n];
  if (!a) return n;
  let k = a[0];
  if (a.length > 1) {
    do k = a[(Math.random() * a.length) | 0];
    while (k === LASTK[n]);
    LASTK[n] = k;
  }
  return k;
}
// a bed of sound with its tail folded back over its head, so there is no seam
function loopIn(n, to, v) {
  const a = SMP[n],
    r = a.sampleRate,
    x = Math.min(r * 1.5, a.length / 4) | 0,
    p = (0.06 * r) | 0,
    L = a.length - 2 * p - x,
    b = AC.createBuffer(a.numberOfChannels, L, r);
  for (let c = 0; c < a.numberOfChannels; c++) {
    const s = a.getChannelData(c),
      d = b.getChannelData(c);
    for (let i = 0; i < L; i++) d[i] = s[p + i];
    for (let i = 0; i < x; i++) {
      const t = i / x;
      d[i] = s[p + i] * Math.sqrt(t) + s[p + L + i] * Math.sqrt(1 - t);
    }
  }
  const s = AC.createBufferSource();
  s.buffer = b;
  s.loop = true;
  const g = AC.createGain();
  g.gain.value = v;
  s.connect(g);
  g.connect(to);
  s.start();
  if (n === 's_wind') SFX.windN.gain.setTargetAtTime(0, AC.currentTime, 1);
}
/* ---------- where a sound is. Anything placed in the world goes through a place: dulled by the walls in between, then turned to its true direction, with a share sent to the room you stand in ---------- */
const SNX = {
  max: 28,
  hrtf: 10,
  rays: 12,
  v: [],
  fade: [],
  pl: new Set(),
  oc: new Map(),
  bus: null,
  hn: 0,
  hg: 0.92,
  rb: 12,
  ro: 0,
  zone: '',
  zt: 0,
  zc: 0,
  rv: null,
  old: null,
  ir: {},
  wet: 1
};
const snDb = o => Math.pow(10, -(8 * o - 1.1 * o * o) / 20),
  snHz = o => 420 + 17600 * Math.exp(-2.6 * o); // how much quieter, and where the dulling starts, for o walls
const snIn = (x, y, z) => x > 600 || roofAt(x, z) > y + 0.3;
// how much of a wall the thing just hit is: posts, barrels and anything you could hear over the top of hardly count
function snWall(b, y) {
  const m = Math.max(b.hx, b.hz),
    n = Math.min(b.hx, b.hz);
  if (b.y + b.hy < y + 0.3 || b.hy < 0.3) return 0.25;
  if (n <= 0.07 && m < 0.75) return 0.75;
  /* a shut door */ if (n < 0.13 && m > 0.3) return 1;
  return m < 0.75 ? 0.2 : m < 1.3 ? 0.5 : 1;
}
// walls between your ears and a sound: 0 clear, 1 one wall, 2 two, up to 2.6. An open door lets it round the corner, and then it comes from the door
function snMuff(q) {
  const h = { ...HIT };
  try {
    return snWalls(q);
  } finally {
    Object.assign(HIT, h);
  }
} /* somebody may still be reading what their own ray hit */
function snWalls(q) {
  const c = cam.position,
    X = q.x - c.x,
    Y = q.y - c.y,
    Z = q.z - c.z,
    l = Math.hypot(X, Y, Z);
  q.dr = null;
  if (l < 0.9) return 0;
  const n = AC.currentTime,
    k = Math.round(q.x * 0.8) + '_' + Math.round(q.y * 0.5) + '_' + Math.round(q.z * 0.8),
    h = SNX.oc.get(k);
  if (h && n - h.t < 0.35 && Math.hypot(h.x - c.x, h.y - c.y, h.z - c.z) < 0.6) {
    q.dr = h.dr;
    return h.o;
  }
  const a = snIn(c.x, c.y, c.z),
    b = snIn(q.x, q.y, q.z);
  if (SNX.rb < 6) {
    q.ot = -9;
    return h ? h.o : a !== b ? 1 : 0;
  }
  const R = (...r) => {
      SNX.rb--;
      SNX.ro++;
      return rayCol(...r, 'so');
    },
    x = X / l,
    y = Y / l,
    z = Z / l;
  let w = 0,
    t = 0.05;
  for (let i = 0; i < 3 && w < 2 && t < l - 0.4; i++) {
    const d = R(c.x + x * t, c.y + y * t, c.z + z * t, x, y, z, l - 0.35 - t);
    if (d < 0) break;
    w += snWall(HIT.c, Math.max(c.y, q.y));
    t += d + 0.4;
  }
  if (w < 2) {
    SNX.rb--;
    SNX.ro++;
    if (rayGround(c.x, c.y, c.z, x, y, z, l - 0.8) >= 0) w += 1.1;
  }
  if (w >= 0.7) {
    if (a !== b) w += 0.45;
    let e = null,
      m = 8;
    if (!SNX.hole)
      SNX.hole = BATS.filter(b => b.s > 0).map(b => ({
        x: b.cx,
        y: b.q.parent.position.y + 0.7,
        z: b.cz,
        t: 1,
        c: { off: true }
      }));
    /* the saloon's half doors keep nothing in */ if (!UG)
      for (const d of [...DOORS, ...SNX.hole])
        if (d.t && d.c.off) {
          const u =
            Math.hypot(d.x - c.x, d.y - c.y, d.z - c.z) + Math.hypot(d.x - q.x, d.y - q.y, d.z - q.z) - l;
          if (u < m) {
            m = u;
            e = d;
          }
        }
    if (e && SNX.rb > 1) {
      const L = (p, o) => {
        const u = o.x - p.x,
          v = o.y - p.y,
          s = o.z - p.z,
          f = Math.hypot(u, v, s);
        return f < 0.6 || R(p.x, p.y, p.z, u / f, v / f, s / f, f - 0.35) < 0;
      };
      if (L(c, e) && L(e, q)) {
        w = Math.min(w, 0.3 + 0.07 * m);
        q.dr = e;
      }
    }
  }
  w = Math.min(2.6, w);
  if (SNX.oc.size > 90) SNX.oc.clear();
  SNX.oc.set(k, { o: w, t: n, x: c.x, y: c.y, z: c.z, dr: q.dr });
  return w;
}
const snSpot = q => {
  const c = cam.position,
    p = q.p;
  q.x = p.x;
  q.z = p.z;
  q.y = p.y === undefined ? c.y : p.y < c.y - 1 ? p.y + 1 : p.y;
}; // a thing on the ground is heard from about its middle
function snPan(q) {
  const k = q.k;
  if (!k || q.st) return;
  const c = cam.position,
    n = Math.hypot(q.X - c.x, q.Z - c.z) < 0.5,
    x = n ? c.x : q.X,
    y = n ? c.y : q.Y,
    z = n ? c.z : q.Z;
  if (k.positionX) {
    k.positionX.value = x;
    k.positionY.value = y;
    k.positionZ.value = z;
  } else k.setPosition(x, y, z);
}
// o: out, where it goes. live: p is somebody who moves
function snPlace(p, o = {}) {
  const q = {
      p,
      live: o.live,
      n: 0,
      t0: AC.currentTime,
      end: 0,
      ot: AC.currentTime,
      o: 0,
      k: null,
      ns: [],
      lv: 1
    },
    c = cam.position,
    out = o.out || SG;
  snSpot(q);
  try {
    q.o = snMuff(q);
  } catch (e) {}
  const s = q.dr || q;
  q.X = s.x;
  q.Y = s.y;
  q.Z = s.z;
  const f = (q.f = AC.createBiquadFilter()),
    g = (q.g = AC.createGain());
  f.type = 'lowpass';
  f.Q.value = -3;
  f.frequency.value = snHz(q.o);
  f.connect(g);
  q.ns.push(f, g);
  let e = g;
  const d = Math.hypot(q.x - c.x, q.z - c.z);
  if (d > 0.5 || q.live)
    try {
      const h = !DEV.touch && SNX.hn < SNX.hrtf && SNX.v.length < 20,
        k = AC.createPanner();
      k.panningModel = h ? 'HRTF' : 'equalpower';
      k.distanceModel = 'linear';
      k.rolloffFactor = 0;
      /* the distance is in the volume already */ q.k = k;
      snPan(q);
      if (h) {
        q.hr = 1;
        SNX.hn++;
        q.lv = SNX.hg;
      } else {
        q.lv = 0.82;
        const b = AC.createGain();
        b.gain.value = 0.16;
        g.connect(b);
        b.connect(out);
        q.ns.push(b);
      }
      g.connect(k);
      k.connect(out);
      q.ns.push(k);
      e = null;
    } catch (x) {
      if (q.k && q.k.disconnect)
        try {
          q.k.disconnect();
        } catch (_) {}
      q.k = null;
      q.lv = 1;
      if (AC.createStereoPanner && d > 0.5) {
        const k = (q.k = AC.createStereoPanner());
        q.st = 1;
        k.pan.value = clamp(
          (((q.x - c.x) * Math.cos(P.yaw) - (q.z - c.z) * Math.sin(P.yaw)) / d) * 0.75,
          -1,
          1
        );
        g.connect(k);
        e = k;
        q.ns.push(k);
      }
    }
  if (e) e.connect(out);
  g.gain.value = snDb(q.o) * q.lv;
  SNX.pl.add(q);
  return q;
}
function snWet(q) {
  if (!q.wf) {
    const f = (q.wf = AC.createBiquadFilter()),
      g = (q.wg = AC.createGain());
    f.type = 'lowpass';
    f.Q.value = -3;
    f.frequency.value = snHz(q.o);
    g.gain.value = Math.pow(snDb(q.o), 0.7);
    f.connect(g);
    g.connect(RV);
    q.ns.push(f, g);
  }
  return q.wf;
}
function snFree(q) {
  if (!SNX.pl.delete(q)) return;
  if (q.hr) SNX.hn--;
  for (const n of q.ns) n.disconnect();
}
// everything fn plays comes from p
function snAt(p, fn) {
  if (!AC || !p) return fn();
  const b = SNX.bus;
  SNX.bus = { p, q: null };
  try {
    return fn();
  } finally {
    SNX.bus = b;
  }
}
const snSeat = (p, live) => {
  const b = SNX.bus;
  if (p && !(b && b.p === p)) return snPlace(p, { live });
  return b ? b.q || (b.q = snPlace(b.p)) : null;
};
// e into the world, or into its place, with rev of it going to the room
function snOut(e, q, rev, ns) {
  e.connect(q ? q.f : SG);
  if (rev) {
    const to = q ? snWet(q) : RV;
    if (rev === 1) e.connect(to);
    else {
      const w = AC.createGain();
      w.gain.value = rev;
      e.connect(w);
      w.connect(to);
      ns.push(w);
    }
  }
}
/* only so many at once. The quietest and the oldest give way */
function snVoice(s, ns, g, v, t0, t1, q) {
  const a = { s, ns, g, v: q ? v : v * 1.6, t0, t1, q };
  if (q) {
    q.n++;
    q.end = Math.max(q.end, t1);
  }
  SNX.v.push(a);
  s.onended = () => snDrop(a);
  return a;
}
function snDrop(a) {
  if (a.x) return;
  a.x = 1;
  for (const L of [SNX.v, SNX.fade]) {
    const i = L.indexOf(a);
    if (i >= 0) L.splice(i, 1);
  }
  a.s.disconnect();
  for (const n of a.ns) n.disconnect();
  if (a.q && --a.q.n <= 0) snFree(a.q);
}
function snRoom(v) {
  if (SNX.v.length < SNX.max) return true;
  const n = AC.currentTime;
  let b = null,
    m = 1e9;
  for (const a of SNX.v) {
    const s = a.v * (a.q ? snDb(a.q.o) : 1) * (1 - 0.75 * clamp((n - a.t0) / (a.t1 - a.t0), 0, 1));
    if (s < m) {
      m = s;
      b = a;
    }
  }
  if (m > v) return false;
  if (b.t0 >= n - 0.003 || SNX.fade.length > 7) {
    try {
      b.s.stop();
    } catch (e) {}
    snDrop(b);
  } else {
    SNX.v.splice(SNX.v.indexOf(b), 1);
    SNX.fade.push(b);
    b.t1 = n + 0.06;
    b.g.gain.cancelScheduledValues(n);
    b.g.gain.setTargetAtTime(0, n, 0.01);
    try {
      b.s.stop(n + 0.06);
    } catch (e) {}
  }
  return true;
}
/* rooms. L seconds long, T time to die away by 60 dB, w first arrival, e single echoes [seconds, strength], b how bright, k how fast the brightness goes, s smear on the echoes, g how much of it you hear */
const ZONE = {
  open: {
    L: 0.95,
    T: 0.16,
    w: 0.004,
    d: 0.35,
    e: [
      [0.012, 0.5],
      [0.36, 0.11],
      [0.41, 0.08],
      [0.62, 0.05]
    ],
    b: 6500,
    k: 4,
    s: 0.03,
    g: 0.18
  },
  town: {
    L: 0.8,
    T: 0.42,
    w: 0.012,
    d: 0.3,
    e: [
      [0.026, 0.6],
      [0.047, 0.5],
      [0.071, 0.36],
      [0.104, 0.28],
      [0.142, 0.18],
      [0.21, 0.1]
    ],
    b: 6000,
    k: 3,
    s: 0.004,
    g: 0.38
  },
  wood: {
    L: 0.6,
    T: 0.36,
    w: 0.003,
    d: 0.8,
    e: [
      [0.006, 0.8],
      [0.011, 0.7],
      [0.017, 0.5],
      [0.024, 0.4]
    ],
    b: 5200,
    k: 3,
    s: 0.0015,
    g: 0.55
  },
  hold: {
    L: 0.95,
    T: 0.62,
    w: 0.004,
    d: 0.9,
    e: [
      [0.007, 0.7],
      [0.014, 0.6],
      [0.023, 0.5]
    ],
    b: 2600,
    k: 2,
    s: 0.002,
    g: 0.5
  },
  church: {
    L: 2.3,
    T: 1.9,
    w: 0.018,
    d: 0.75,
    e: [
      [0.019, 0.6],
      [0.031, 0.5],
      [0.048, 0.4],
      [0.072, 0.3]
    ],
    b: 6500,
    k: 1.1,
    s: 0.003,
    g: 0.54
  },
  cave: {
    L: 1.7,
    T: 1.25,
    w: 0.009,
    d: 0.8,
    e: [
      [0.013, 0.7],
      [0.029, 0.6],
      [0.055, 0.55],
      [0.09, 0.4],
      [0.155, 0.3],
      [0.24, 0.2]
    ],
    b: 3200,
    k: 1.0,
    s: 0.008,
    g: 0.54
  },
  cavern: {
    L: 4,
    T: 3.5,
    w: 0.04,
    d: 0.8,
    e: [
      [0.045, 0.5],
      [0.083, 0.45],
      [0.13, 0.4],
      [0.21, 0.3],
      [0.34, 0.2]
    ],
    b: 4200,
    k: 0.55,
    s: 0.012,
    g: 0.54
  }
};
function snIR(z) {
  if (SNX.ir[z]) return SNX.ir[z];
  const o = ZONE[z],
    r = AC.sampleRate,
    n = (o.L * r) | 0,
    B = AC.createBuffer(2, n, r);
  for (let c = 0; c < 2; c++) {
    const d = B.getChannelData(c),
      w = (o.w * r) | 0,
      A = Math.pow(10, -3 / (o.T * r));
    let a = o.d * 0.3;
    for (let i = w; i < n; i++, a *= A) d[i] = (Math.random() * 2 - 1) * a;
    for (const [t, v] of o.e) {
      const i0 = (t * (1 + (c ? 0.06 : -0.03) * Math.random()) * r) | 0,
        m = Math.max(8, (o.s * r) | 0);
      for (let i = 0; i < m * 3 && i0 + i < n; i++)
        d[i0 + i] += (Math.random() * 2 - 1) * v * Math.exp(-i / m) * Math.sqrt(40 / m);
    }
    let y = 0,
      k = 0;
    for (let i = 0; i < n; i++) {
      if (!(i & 63))
        k = 1 - Math.exp((-6.283 * Math.min(0.45 * r, o.b * Math.exp((-o.k * i) / r) + 350)) / r);
      y += k * (d[i] - y);
      d[i] = y;
    }
    for (let i = 0, m = Math.min(n, (r * 0.08) | 0); i < m; i++) d[n - 1 - i] *= i / m;
  }
  return (SNX.ir[z] = B);
}
function zoneNow() {
  const c = cam.position;
  if (UG) return UG === 'mine' ? 'cave' : UG === 'chapel' ? 'cavern' : 'hold';
  if (snIn(c.x, c.y, c.z)) return Math.abs(c.x) < 6.4 && c.z > -70.3 && c.z < -49.7 ? 'church' : 'wood';
  return Math.hypot(c.x, c.z) < 88 ? 'town' : 'open';
}
function snZone(z, f = 0.5) {
  const n = AC.currentTime;
  if (z === SNX.zone || n < SNX.zt) return;
  const c = AC.createConvolver(),
    g = AC.createGain(),
    G = ZONE[z].g;
  c.buffer = snIR(z);
  g.gain.setValueAtTime(f ? 0 : G, n);
  if (f) g.gain.linearRampToValueAtTime(G, n + f);
  RV.connect(c);
  c.connect(g);
  g.connect(SFX.master);
  const o = SNX.rv;
  if (o) {
    o.g.gain.cancelScheduledValues(n);
    o.g.gain.setValueAtTime(o.G, n);
    o.g.gain.linearRampToValueAtTime(0, n + f);
    SNX.old = o;
  }
  SNX.rv = { c, g, G };
  SNX.zone = z;
  SNX.zt = n + f + 0.1;
}
// once a frame: turn the ears with the eyes, follow whoever is speaking, look again for walls, and see what room this is
function sndTick() {
  if (!AC || AC.state === 'closed') return;
  try {
    SNX.rl = SNX.ro;
    SNX.ro = 0;
    SNX.rb = SNX.rays;
    const n = AC.currentTime,
      L = AC.listener,
      c = cam.position,
      m = cam.matrixWorld.elements,
      x = -m[8],
      y = -m[9],
      z = -m[10],
      s = Math.hypot(x, y, z) || 1;
    if (L.positionX) {
      L.positionX.value = c.x;
      L.positionY.value = c.y;
      L.positionZ.value = c.z;
      L.forwardX.value = x / s;
      L.forwardY.value = y / s;
      L.forwardZ.value = z / s;
      L.upX.value = m[4] / s;
      L.upY.value = m[5] / s;
      L.upZ.value = m[6] / s;
    } else {
      L.setPosition(c.x, c.y, c.z);
      L.setOrientation(x / s, y / s, z / s, m[4] / s, m[5] / s, m[6] / s);
    }
    const W = [];
    for (const q of SNX.pl) {
      if (q.live) snSpot(q);
      if (q.end > n + 0.1 && n - q.ot > 0.16 && (q.ot < 0 || q.live || q.end - q.t0 > 0.9)) W.push(q);
      const d = q.dr || q;
      if (q.X !== d.x || q.Y !== d.y || q.Z !== d.z) {
        const j = Math.hypot(q.X - d.x, q.Z - d.z) > 1.2 ? 0.14 : 1;
        q.X += (d.x - q.X) * j;
        q.Y += (d.y - q.Y) * j;
        q.Z += (d.z - q.Z) * j;
        snPan(q);
      }
    }
    W.sort((a, b) => a.ot - b.ot);
    for (const q of W) {
      if (SNX.rb < 6) break;
      q.ot = n;
      const o = snMuff(q);
      if (Math.abs(o - q.o) > 0.03) {
        q.o = o;
        q.f.frequency.setTargetAtTime(snHz(o), n, 0.09);
        q.g.gain.setTargetAtTime(snDb(o) * q.lv, n, 0.09);
        if (q.wf) {
          q.wf.frequency.setTargetAtTime(snHz(o), n, 0.09);
          q.wg.gain.setTargetAtTime(Math.pow(snDb(o), 0.7), n, 0.09);
        }
      }
    }
    for (const a of [...SNX.v, ...SNX.fade]) if (a.t1 + 0.5 < n) snDrop(a);
    if (SNX.old && n > SNX.zt) {
      RV.disconnect(SNX.old.c);
      SNX.old.c.disconnect();
      SNX.old.g.disconnect();
      SNX.old = null;
    }
    if (!SNX.old) {
      const z = zoneNow();
      if (z === SNX.zone) SNX.zc = 0;
      else if (++SNX.zc > 5) {
        SNX.zc = 0;
        snZone(z);
      }
    }
  } catch (e) {
    if (!SNX.er) {
      SNX.er = 1;
      console.warn('sound', e && e.message);
    }
  }
}
// one recorded sound, placed in the world: quieter and duller as it gets farther away, and from where it is
function smp(n, v, o = {}) {
  const a = SMP[n];
  if (!AC || !a) return false;
  v *= TRIM[n] || 1;
  if (v < 0.004 || !snRoom(v)) return true;
  const s = AC.createBufferSource(),
    r = (o.rate || 1) * rand(0.96, 1.04),
    ns = [];
  s.buffer = a;
  s.playbackRate.value = r;
  let e = s;
  const p = o.p || (SNX.bus && SNX.bus.p),
    q = snSeat(o.p, o.live);
  if (p || o.lp) {
    const d = p ? Math.hypot(p.x - P.p.x, p.z - P.p.z) : 0,
      f = AC.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = Math.min(o.lp || 20000, 20000 * Math.exp(-d / 26) + 500);
    e.connect(f);
    ns.push(f);
    e = f;
  }
  const g = AC.createGain();
  g.gain.value = v;
  e.connect(g);
  ns.push(g);
  snOut(g, q, o.rev ?? 0.5, ns);
  const t = AC.currentTime + (o.at || 0),
    off = o.abs ?? a.t0 + (o.off || 0);
  s.start(t, off);
  let L = (a.duration - off) / r;
  if (o.dur) {
    L = Math.min(L, o.dur);
    g.gain.setValueAtTime(v, t + o.dur - 0.08);
    g.gain.linearRampToValueAtTime(0, t + o.dur);
    s.stop(t + o.dur + 0.02);
  }
  snVoice(s, ns, g, v, t, t + L + 0.02, q);
  return true;
}
const r2 = n => (n * Math.random()) | 0;
function initAudio() {
  if (AC) {
    AC.resume();
    return;
  }
  try {
    AC = new (window.AudioContext || webkitAudioContext)();
  } catch (e) {
    return;
  }
  const cmp = AC.createDynamicsCompressor();
  cmp.threshold.value = -14;
  cmp.ratio.value = 5;
  const M = AC.createGain();
  M.gain.value = 0.75;
  M.connect(cmp);
  cmp.connect(AC.destination);
  SG = AC.createGain();
  SG.connect(M);
  MG = AC.createGain();
  MG.gain.value = 0.55;
  MG.connect(M);
  SFX.master = M;
  const n = AC.sampleRate * 2;
  NB = AC.createBuffer(1, n, AC.sampleRate);
  const d = NB.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  // what a sound sends to the room goes in at RV; the room itself is swapped as you move about
  RV = AC.createGain();
  try {
    snZone(zoneNow(), 0);
    const k = AC.createPanner();
    k.panningModel = 'HRTF'; /* fetches the head shapes now, so that the first placed sound is not late */
  } catch (e) {
    const ir = AC.createBuffer(2, AC.sampleRate * 1.2, AC.sampleRate);
    for (let c = 0; c < 2; c++) {
      const q = ir.getChannelData(c);
      for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.2);
    }
    try {
      const c = AC.createConvolver(),
        g = AC.createGain();
      c.buffer = ir;
      g.gain.value = 0.3;
      RV.connect(c);
      c.connect(g);
      g.connect(M);
    } catch (e) {}
  }
  // wind
  const w = AC.createBufferSource();
  w.buffer = NB;
  w.loop = true;
  const f = AC.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 380;
  f.Q.value = 0.7;
  const g = AC.createGain();
  g.gain.value = 0.05;
  const lf = AC.createOscillator(),
    lg = AC.createGain();
  lf.frequency.value = 0.09;
  lg.gain.value = 190;
  lf.connect(lg);
  lg.connect(f.frequency);
  lf.start();
  SFX.windN = AC.createGain();
  SFX.windF = AC.createBiquadFilter();
  SFX.windF.type = 'lowpass';
  SFX.windF.frequency.value = 9000;
  w.connect(f);
  f.connect(SFX.windN);
  SFX.windN.connect(SFX.windF);
  SFX.windF.connect(g);
  g.connect(M);
  w.start();
  SFX.wind = g;
  SFX.nite = AC.createGain();
  SFX.nite.gain.value = 0;
  SFX.nite.connect(M);
  // sun drone, silent until you take hold of it
  const sg = AC.createGain();
  sg.gain.value = 0;
  for (const [fr, ty] of [
    [41, 'sawtooth'],
    [61.7, 'sawtooth'],
    [82.6, 'triangle'],
    [123.6, 'sine']
  ]) {
    const o = AC.createOscillator();
    o.type = ty;
    o.frequency.value = fr;
    o.connect(sg);
    o.start();
  }
  const sf = AC.createBiquadFilter();
  sf.type = 'lowpass';
  sf.frequency.value = 260;
  sg.connect(sf);
  sf.connect(M);
  sf.connect(RV);
  SFX.sun = sg;
  SFX.sunF = sf;
  // cult choir
  const cg = AC.createGain();
  cg.gain.value = 0;
  for (const fr of [110, 164.8, 220, 277.2]) {
    const o = AC.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = fr;
    const v = AC.createOscillator(),
      vg = AC.createGain();
    v.frequency.value = 4.5 + Math.random();
    vg.gain.value = fr * 0.008;
    v.connect(vg);
    vg.connect(o.frequency);
    v.start();
    for (const [F0, q, a] of [
      [600, 8, 0.5],
      [1040, 10, 0.25],
      [2300, 12, 0.08]
    ]) {
      const b = AC.createBiquadFilter();
      b.type = 'bandpass';
      b.frequency.value = F0;
      b.Q.value = q;
      const bg = AC.createGain();
      bg.gain.value = a;
      o.connect(b);
      b.connect(bg);
      bg.connect(cg);
    }
    o.start();
  }
  cg.connect(M);
  cg.connect(RV);
  SFX.choir = cg;
  sndNodes();
  loadSmp();
}
function vol3(p) {
  if (!p) return 1;
  const d = Math.hypot(p.x - P.p.x, p.z - P.p.z);
  return Math.pow(clamp(1.15 - d / 75, 0, 1), 1.6);
}
function noiseHit(dur, freq, v, type = 'lowpass', q = 1, sweep = 0.3, rev = true) {
  if (!AC || v < 0.01 || !snRoom(v)) return;
  const t = AC.currentTime,
    s = AC.createBufferSource();
  s.buffer = NB;
  const f = AC.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(30, freq * sweep), t + dur);
  f.Q.value = q;
  const g = AC.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(f);
  f.connect(g);
  const pl = snSeat(),
    ns = [f, g];
  snOut(g, pl, rev ? 1 : 0, ns);
  s.start(t, Math.random());
  s.stop(t + dur + 0.05);
  snVoice(s, ns, g, v, t, t + dur + 0.05, pl);
}
function tone(fr, dur, v, type = 'sine', to, delay = 0, rev = true) {
  if (!AC || !(v >= 0.005) || !snRoom(v)) return;
  const t = AC.currentTime + delay,
    o = AC.createOscillator(),
    g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(fr, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  o.connect(g);
  const q = snSeat(),
    ns = [g];
  snOut(g, q, rev ? 1 : 0, ns);
  o.start(t);
  o.stop(t + dur + 0.05);
  snVoice(o, ns, g, v, t, t + dur + 0.05, q);
}
/* the made and recorded takes, each set to be as loud as the plain tones it stands in for */
const VK = {
  hit: 0.075,
  tink: 0.82,
  glass: 0.8,
  crate: 0.15,
  hoof: 0.05,
  boom: 1.45,
  swing: 0.1,
  coin: 0.39,
  page: 0.66,
  bell: 2.1,
  clang: 0.62
};
Object.assign(SFX, {
  gun(k, p) {
    const s = GT[k].snd,
      v = vol3(p) * (p ? 0.5 : 0.85);
    if (
      smp(anyOf('s_' + (k === 'flintlock' ? 'longrifle' : k)), v * (k === 'chopper' ? 0.7 : 1.05), {
        p,
        rev: p ? 0.9 : 0.45
      })
    ) {
      if (!p) tone(120 - s[0] * 30, 0.14 + s[0] * 0.08, v * 0.45, 'sine', 36);
      if (!p && k === 'repeater') smp(anyOf('s_rack'), 0.16, { at: 0.2, rate: 1.25, rev: 0 });
      if (!p && k === 'longrifle') smp(anyOf('s_rack'), 0.22, { at: 0.45, rate: 0.85, rev: 0 });
      return;
    }
    snAt(p, () => {
      noiseHit(0.1 + s[0] * 0.14, s[1] * 7, v * 0.7, 'lowpass', 0.8, 0.12);
      noiseHit(0.3 + s[0] * 0.5, s[1], v * 0.6, 'lowpass', 0.7, 0.18);
      tone(130 - s[0] * 30, 0.16 + s[0] * 0.1, v * 0.8, 'sine', 38);
    });
  },
  dry() {
    tone(1800, 0.03, 0.12, 'square', 900);
  },
  reload(i, k) {
    if (k === 'shotgun') {
      if (i === 0 && smp(anyOf('s_shell'), 0.5, { rev: 0, dur: 1.75 })) return;
      if (i === 1) return;
      if (i === 3 && smp(anyOf('s_rack'), 0.42, { rev: 0.1 })) return;
    } else if (SMP.s_load0) {
      if (i === 0) {
        smp(anyOf(k === 'revolver' ? 's_load0' : 's_load1'), 0.4, {
          rev: 0,
          rate: k === 'longrifle' ? 0.8 : 0.95
        });
        return;
      }
      if (i === 3 && k !== 'revolver') {
        smp(anyOf('s_rack'), 0.26, { rev: 0, rate: 1.1 });
        return;
      }
    }
    noiseHit(0.05, 3000 + i * 600, 0.2, 'bandpass', 4, 0.8, false);
    tone(900 + i * 200, 0.04, 0.06, 'square', 600, 0.02, false);
  },
  hit(h) {
    const k = smp(anyOf('s_hit'), h ? VK.hit * 1.3 : VK.hit, { rev: 0 }) ? 0.7 : 1;
    tone(h ? 1500 : 820, 0.06, (h ? 0.22 : 0.12) * k, 'triangle', h ? 2100 : 600, 0, false);
  },
  tink(p) {
    const v = vol3(p);
    if (smp(anyOf('s_tink'), v * VK.tink, { p, rev: 0.9 })) return;
    snAt(p, () => {
      for (const f of [2093, 3136, 4186]) tone(f * rand(0.98, 1.02), 0.35, v * 0.1, 'sine', f * 0.99);
    });
  },
  glass(p) {
    const v = vol3(p);
    if (!smp(anyOf('s_glass'), v * VK.glass, { p, rev: 0.7 })) SFX.tink(p);
  },
  crate(p) {
    const v = vol3(p);
    return smp(anyOf('s_crate'), v * VK.crate, { p, rev: 0.6 });
  },
  hoof(p, v) {
    return smp(anyOf('s_hoof'), v * VK.hoof, { p, rev: 0.15 });
  },
  halo(p) {
    const v = vol3(p) * 0.22;
    snAt(p, () => {
      for (let i = 0; i < 4; i++) tone(1200 + i * 460, 0.5, v, 'triangle', 500, i * 0.03);
      noiseHit(0.25, 5200, v * 0.8, 'highpass', 1, 0.6);
    });
  },
  die(p, e) {
    const v = vol3(p);
    if (
      !(e && e.t === 'hollow') &&
      smp(anyOf('s_die'), v * 0.42, {
        p,
        live: 1,
        lp: e && e.boss ? 6000 : 2600,
        rate: e && /vitrine|mother/.test(e.t) ? 1.4 : e && e.s > 1.2 ? 0.82 : rand(0.92, 1.08)
      })
    )
      return;
    snAt(p, () => {
      noiseHit(0.8, 1800, v * 0.3, 'bandpass', 0.9, 0.15);
      tone(rand(170, 240), 0.6, v * 0.14, 'sawtooth', 60);
    });
  },
  boom(p) {
    const v = Math.max(0.2, vol3(p));
    if (smp(anyOf('s_boom'), v * VK.boom, { p, rev: 0.9 })) return;
    snAt(p, () => {
      noiseHit(1.3, 900, v, 'lowpass', 0.7, 0.06);
      tone(80, 0.8, v, 'sine', 24);
    });
  },
  swing() {
    if (smp(anyOf('s_swing'), VK.swing, { rev: 0, rate: rand(0.92, 1.08) })) return;
    noiseHit(0.16, 1300, 0.22, 'bandpass', 1.2, 0.4, false);
  },
  pain(p, e) {
    const v = vol3(p);
    smp(anyOf('s_pain'), v * 0.3, {
      p,
      live: 1,
      lp: 2600,
      rate: /vitrine|mother/.test(e.t) ? 1.4 : e.s > 1.2 ? 0.82 : rand(0.92, 1.1)
    });
  },
  dig() {
    if (smp(anyOf('s_dig'), 0.75, { rev: 0.1 })) return;
    noiseHit(0.22, 1700, 0.5, 'bandpass', 0.8, 0.3, false);
    noiseHit(0.12, 420, 0.4, 'lowpass', 1, 0.5, false);
  },
  step(w) {
    if (smp(anyOf(w ? 's_wood' : 's_sand'), w ? 0.17 : 0.2, { rev: UG ? 0.3 : w ? 0.25 : 0 })) return;
    noiseHit(w ? 0.06 : 0.09, w ? 520 : 1500, w ? 0.13 : 0.06, w ? 'lowpass' : 'bandpass', 1, 0.5, false);
  },
  hurt() {
    if (smp(anyOf('s_pain'), 0.26, { rev: 0, rate: 0.9 })) tone(80, 0.16, 0.3, 'sine', 45, 0, false);
    else {
      noiseHit(0.2, 500, 0.5, 'lowpass', 1, 0.3, false);
      tone(110, 0.2, 0.3, 'sawtooth', 70, 0, false);
    }
  },
  creak(p) {
    if (!AC) return;
    if (SMP.s_creak) {
      const q = vol3(p),
        k = anyOf('s_creak'),
        l = k === 's_creak';
      snAt(p, () => {
        smp(anyOf('s_latch'), q * 0.4, {});
        smp(k, q * 0.4, {
          at: 0.1,
          dur: rand(1, l ? 1.5 : 1.25),
          off: l ? rand(0, 0.8) : 0,
          rate: rand(0.92, l ? 1.15 : 1.06)
        });
      });
      return;
    }
    const v = vol3(p) * 0.09;
    let t = 0;
    snAt(p, () => {
      for (let i = 0; i < 9; i++) {
        t += rand(0.03, 0.08);
        tone(rand(260, 520) + i * 20, 0.07, v, 'sawtooth', rand(200, 480), t);
      }
    });
  },
  coin() {
    if (smp(anyOf('s_coin'), VK.coin, { rev: 0 })) return;
    const f = 1700 * rand(0.97, 1.05);
    tone(f, 0.12, 0.09, 'square', f, 0, false);
    tone(f * 1.5, 0.25, 0.09, 'triangle', f * 1.5, 0.05, false);
  },
  pick(r) {
    const b = [392, 494, 587, 740, 880][r];
    tone(b, 0.25, 0.16, 'triangle');
    tone(b * 1.25, 0.3, 0.13, 'triangle', 0, 0.07);
    if (r > 1) tone(b * 1.5, 0.5, 0.14, 'triangle', 0, 0.14);
    if (r > 3) tone(b * 2, 0.9, 0.16, 'triangle', 0, 0.24);
  },
  page() {
    if (!smp(anyOf('s_page'), VK.page, { rev: 0 })) noiseHit(0.28, 4200, 0.24, 'highpass', 0.7, 0.6, false);
    tone(294, 1.3, 0.09, 'sine');
    tone(349, 1.5, 0.07, 'sine', 0, 0.12);
  },
  level() {
    [294, 370, 440, 587].forEach((f, i) => tone(f, 1.1, 0.13, 'triangle', 0, i * 0.09));
  },
  blink() {
    noiseHit(0.35, 300, 0.45, 'bandpass', 2, 8);
    tone(90, 0.3, 0.35, 'sine', 420);
  },
  lance() {
    tone(1400, 1.1, 0.22, 'sawtooth', 180);
    noiseHit(1.2, 5200, 0.5, 'bandpass', 0.8, 0.1);
    tone(60, 1, 0.7, 'sine', 30);
  },
  bell(v = 0.5) {
    if (smp(anyOf('s_bell'), v * VK.bell, { rev: 0.9 })) return;
    for (const [f, a] of [
      [98, 1],
      [196, 0.6],
      [235, 0.5],
      [294, 0.35],
      [392, 0.25],
      [523, 0.15]
    ])
      tone(f, 4.5 * a + 1.5, v * a * 0.5, 'sine');
  },
  growl(v = 0.6) {
    tone(48, 1.6, v, 'sawtooth', 30);
    noiseHit(1.7, 220, v, 'lowpass', 2, 0.5);
  },
  gulp() {
    tone(300, 0.1, 0.2, 'sine', 180, 0, false);
    tone(260, 0.12, 0.2, 'sine', 150, 0.16, false);
  },
  clang() {
    if (smp(anyOf('s_clang'), VK.clang, { rev: 0.6 })) return;
    for (const f of [620, 1240, 1870, 2630]) tone(f, 0.6, 0.1, 'triangle', f * 0.99);
    noiseHit(0.05, 5000, 0.3, 'highpass', 1, 0.6);
  }
});
let heat = 0;
