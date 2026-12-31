/* ---------- the living: seven people who came back to Vesper, and what they make of it ---------- */
Object.assign(FOLK, {
  gus: { lum: 0.8 },
  abel: { lum: 0.8 },
  edda: { fem: 1, lum: 0.8 },
  wick: { lum: 0.8 },
  june: { fem: 1, lum: 0.8 },
  moss: { lum: 0.8 },
  mae: { fem: 1, lum: 0.8 }
});
const TF = [],
  BUILT = {},
  wY = () => SITES.town.h;
const HOUSE = {
  sal: [-20, 24, PI / 2, 6.5, 0],
  dry: [-19, 6, PI / 2, 5, 0],
  bank: [-19, -11, PI / 2, 5, 0],
  tel: [-18, -27, PI / 2, 4, 0],
  doc: [18, -25, -PI / 2, 4.5, 0],
  hot: [20, -8, -PI / 2, 6, 0],
  smi: [19, 9, -PI / 2, 4.5, -1],
  she: [19, 25, -PI / 2, 5, 0]
};
const hW = (k, x, z) => {
  const [X, Z, a] = HOUSE[k],
    c = Math.cos(a),
    s = Math.sin(a);
  return [X + x * c + z * s, Z - x * s + z * c];
};
// a place to be: inside a house (local) or out in the open (world)
const inS = (k, p, t, an, via = [], o = {}) => {
  const [, , , hd, dx] = HOUSE[k];
  const a = hW(k, ...p),
    b = hW(k, ...t);
  return {
    x: a[0],
    z: a[1],
    yaw: Math.atan2(a[0] - b[0], a[1] - b[1]),
    an,
    path: [...via, [dx, hd - 1], [dx, hd + 0.9], [dx, hd + 3.2], [dx, hd + 6.2]].map(q => hW(k, ...q)),
    in: 1,
    ...o
  };
};
const outS = (p, t, an, path, o = {}) => ({
  x: p[0],
  z: p[1],
  yaw: Math.atan2(p[0] - t[0], p[1] - t[1]),
  an,
  path,
  ...o
});
const seat = (j, i) => {
  const [x, z] = [
      [-4.6, 1.2],
      [-0.8, 2.7],
      [2.6, -0.4]
    ][j],
    a = i * 2.1 + x,
    p = [x + Math.sin(a) * 0.86, z + Math.cos(a) * 0.86],
    o = [x + Math.sin(a) * 1.6, z + Math.cos(a) * 1.6];
  return inS('sal', p, [x, z], 'SIT', [o, [0.95, 1.3], [0.95, 4.3]], { sit: 1 });
};
const porch = (k, x, t, an, o) => {
  const hd = HOUSE[k][3];
  const a = hW(k, x, hd + 1.1),
    b = hW(k, ...t);
  return {
    x: a[0],
    z: a[1],
    yaw: Math.atan2(a[0] - b[0], a[1] - b[1]),
    an,
    path: [
      [0, hd + 1.2],
      [0, hd + 3.2],
      [0, hd + 6.2]
    ].map(q => hW(k, ...q)),
    ...o
  };
};
const SETTLERS = () => [
  {
    id: 'gus',
    n: 'Gus',
    job: 'barkeep',
    col: 0x5a3a34,
    home: inS('sal', [-5.1, -4.55], [-5.1, -3], 'idle', [
      [1.2, -4.6],
      [1.2, -2.2],
      [0.95, 4.3]
    ]),
    day: [
      inS('sal', [-1.2, -4.55], [-1.2, -3], 'fidle', [
        [1.2, -4.6],
        [1.2, -2.2],
        [0.95, 4.3]
      ]),
      porch('sal', 2.2, [2.2, 20], 'look'),
      porch('sal', -2.4, [-2.4, 20], 'drink')
    ],
    night: inS('sal', [-3.9, -4.55], [-3.9, -3], 'talk2', [
      [1.2, -4.6],
      [1.2, -2.2],
      [0.95, 4.3]
    ])
  },
  {
    id: 'abel',
    n: 'Abel',
    job: 'smith',
    col: 0x4a4038,
    home: inS('smi', [-0.6, -1.0], [-0.6, -1.8], 'work', [[-1, 1.4]]),
    day: [
      inS('smi', [-0.6, -1.0], [-0.6, -1.8], 'work', [[-1, 1.4]]),
      inS('smi', [-0.6, -1.0], [-0.6, -1.8], 'work', [[-1, 1.4]]),
      inS('smi', [-2.6, 6.4], [-2.6, 20], 'drink', [])
    ],
    night: seat(0, 0)
  },
  {
    id: 'edda',
    n: 'Edda',
    job: 'doctor',
    col: 0x5f7480,
    home: inS('doc', [-1.2, 2.75], [-1.2, 3.7], 'fwork', [[0, 2.4]]),
    day: [
      inS('doc', [-1.2, 2.75], [-1.2, 3.7], 'fwork', [[0, 2.4]]),
      inS('doc', [1.8, 5.6], [1.8, 20], 'fidle', []),
      porch('hot', -2.4, [-2.4, 20], 'ftalk')
    ],
    night: seat(0, 2)
  },
  {
    id: 'wick',
    n: 'Wick',
    job: 'carpenter',
    col: 0x6a5a3a,
    home: inS('tel', [1.4, -0.4], [1.4, -3], 'look', [[0, 2]]),
    day: [
      outS([11.6, -18.4], [12.7, -18.4], 'work', [[7, -18.6]]),
      outS([-37.6, -12], [-42, -14], 'work', [
        [-34, -17.4],
        [-26, -19.4],
        [-13, -21.7],
        [-7, -22.3]
      ]),
      outS([11.6, -18.4], [12.7, -18.4], 'mid', [[7, -18.6]])
    ],
    night: seat(1, 0)
  },
  {
    id: 'moss',
    n: 'Moss',
    job: 'stable hand',
    col: 0x7a6a50,
    home: inS('hot', [-2.6, 1.2], [-6, 1.2], 'look', [[0, 3.4]]),
    day: [
      outS([31.2, 9.4], [33.4, 9.4], 'work', [
        [28.4, 12.6],
        [25.4, 15.4],
        [12.6, 15.2],
        [7, 15]
      ]),
      outS([28.6, 7], [10, 7], 'look', [
        [28, 12.6],
        [25.4, 15.4],
        [12.6, 15.2],
        [7, 15]
      ]),
      porch('hot', 3.4, [3.4, 20], 'idle')
    ],
    night: seat(1, 2)
  },
  {
    id: 'mae',
    n: 'Mae',
    job: 'cook',
    col: 0x7a3a30,
    home: inS('dry', [2, -2.5], [2, -1], 'fidle', [
      [4.4, -2.4],
      [4, 0.4],
      [1.2, 2.6]
    ]),
    day: [
      outS([-13.0, 13.7], [-15, 13.7], 'fwork', [
        [-11.6, 12.1],
        [-7, 11.8]
      ]),
      inS('dry', [2, -2.5], [2, -1], 'fidle', [
        [4.4, -2.4],
        [4, 0.4],
        [1.2, 2.6]
      ]),
      outS([-12.4, 12.9], [-6, 12.9], 'fidle', [
        [-11.6, 12.1],
        [-7, 11.8]
      ])
    ],
    night: seat(2, 0)
  },
  {
    id: 'june',
    n: 'June',
    job: 'gardener',
    col: 0x7f8a5a,
    home: inS('dry', [-1.2, -2.9], [-1.2, 0], 'fidle', [
      [-1.8, -1.2],
      [-1, 2.4]
    ]),
    day: [
      outS([-32.6, -4.3], [-34, -4.3], 'fwork', [
        [-30, -2.4],
        [-13.4, -1.4],
        [-7, -1.8]
      ]),
      outS([-34.6, 0.2], [-34.6, -2], 'fwork', [
        [-31, -0.4],
        [-13.4, -1.4],
        [-7, -1.8]
      ]),
      outS([3.4, -31.9], [3, -34], 'fidle', [[2, -28]])
    ],
    night: seat(2, 2)
  }
];
// others you bring home
const RESC = [
  {
    id: 'r0',
    k: 'tom',
    n: 'Eli',
    col: 0x54483c,
    day: [porch('hot', -3.4, [-3.4, 20], 'look'), porch('tel', 2, [2, 20], 'idle')],
    home: inS('hot', [-3.9, 1.6], [-3.9, 5], 'idle', [[0, 3.4]]),
    night: inS('sal', [-4.05, -2.35], [-4.05, -3.6], 'drink', [
      [0.95, -2],
      [0.95, 4.3]
    ])
  },
  {
    id: 'r1',
    k: 'clara',
    n: 'Nell',
    col: 0x8a7a9a,
    day: [porch('dry', -2.4, [-2.4, 20], 'fidle'), outS([1.4, -32], [3, -34], 'fidle', [[2, -28]])],
    home: inS('hot', [2.4, 2.8], [0, 2.8], 'fidle', [[0, 3.4]]),
    night: inS('sal', [4.6, 2.9], [1, 2.9], 'ftalk', [[0.95, 4.3]])
  },
  {
    id: 'r2',
    k: 'pim',
    n: 'Orrin',
    col: 0x6a4a3a,
    day: [porch('tel', -2, [-2, 20], 'look'), porch('sal', 3.6, [3.6, 20], 'idle')],
    home: inS('tel', [-1.4, -0.9], [-1.4, -3], 'idle', [[0, 2]]),
    night: inS('sal', [3.6, -4.7], [3.6, -6], 'work', [
      [1.6, -2.4],
      [0.95, 4.3]
    ])
  },
  {
    id: 'r3',
    k: 'woman',
    n: 'Sabine',
    col: 0x3a5a5a,
    day: [porch('hot', 2.2, [2.2, 20], 'fidle'), porch('dry', 2.6, [2.6, 20], 'fidle')],
    home: inS('bank', [1.4, 2.4], [1.4, 5], 'fidle', [[0, 3]]),
    night: inS('sal', [-1.35, -2.35], [-1.35, -3.6], 'ftalk', [
      [0.95, -2],
      [0.95, 4.3]
    ])
  }
];
function mkAlive(kind, col) {
  const g = new T.Group(),
    per = new Person(kind),
    far = (a, b) =>
      new T.Box3().setFromBufferAttribute(b.geometry.attributes.position).max.y >
      new T.Box3().setFromBufferAttribute(a.geometry.attributes.position).max.y
        ? b
        : a,
    body = per.mesh.reduce((a, b) =>
      b.geometry.attributes.position.count > a.geometry.attributes.position.count ? b : a
    ),
    head = per.mesh.reduce(far);
  const f = FOLK[kind];
  if (f && (f.skirt || f.hat || f.coat || f.shawl || f.apron || f.bonnet))
    for (const [ge] of folkGear(kind, body, head)) {
      const s = new T.SkinnedMesh(ge, clothMat(new T.Color(col).multiplyScalar(1.7).getHex()));
      s.bind(body.skeleton, body.bindMatrix);
      s.frustumCulled = false;
      s.castShadow = s.receiveShadow = true;
      body.parent.add(s);
      per.mesh.push(s);
    }
  per.mesh.forEach(m => (m.userData.nosky = 1));
  g.add(per.root);
  g.visible = false;
  scene.add(g);
  return { g, per, fem: !!(f && f.fem) };
}
function addSettler(d) {
  const m = mkAlive(d.k || d.id, d.col),
    n = {
      ...d,
      ...m,
      p: new V3(d.home.x, wY() + 0.3, d.home.z),
      yaw: d.home.yaw,
      S: d.home,
      st: 'at',
      path: [],
      tm: rand(6, 30),
      di: 0,
      wv: 0,
      bk: rand(5, 20),
      fy: 0,
      vis: 0,
      spd: 0
    };
  n.u = {
    x: n.p.x,
    y: 0,
    z: n.p.z,
    r: 2.7,
    pr: 2,
    label: () => (n.g.visible && !P.dead ? 'Talk to ' + n.n : null),
    use() {
      talkTo(n);
    }
  };
  USE.push(n.u);
  TF.push(n);
  return n;
}
const inTown = (r = 88) => Math.hypot(P.p.x, P.p.z) < r && !UG,
  freeT = () => !!P.q.free;
let TALK = null;
const BRK = [];
function bark(n, t) {
  if (BRK.some(b => b.n === n)) return;
  BRK.push({ n, t, l: 3.2 + t.length * 0.045 });
  if (ov || !voSay(n.n, t, { p: n.p, v: 0.9, lo: 1, r: 22 }))
    snAt(n.p, () =>
      tone(n.fem ? rand(560, 640) : rand(300, 380), 0.09, 0.05 * vol3(n.p), 'triangle', n.fem ? 640 : 330)
    );
}
const LINES = {
  hid: {
    gus: [
      'Keep your voice down. They walk the street in pairs.',
      'I have been polishing the same glass since Tuesday, so as to look busy if they come in.'
    ],
    abel: [
      'This your anvil? I kept it warm. Do not open the shutters.',
      'There are two lots of them out there. I counted by the singing.'
    ],
    edda: ['If you are bleeding, bleed quietly.', 'I came to set a bone. That was eleven days ago.'],
    wick: ['I would fix that door, only it would make a noise.'],
    moss: ['They took the horses. I am not going to talk about it.'],
    mae: ['There is no food. If there were food I would say so. There is a little food.'],
    june: ['I had eleven beans in a wet cloth. I have ten. We do not discuss the eleventh.']
  },
  day: {
    gus: [
      'First one is on the house. The house is on loan.',
      'It never gets to be evening, so it never gets to be too early.',
      'You want a tune? That piano knows one. D, A, F, D, my mother hummed it.',
      'Two hundred and eleven regulars, and none of them tip.'
    ],
    abel: [
      'You leave a good edge on things.',
      'I found half a hinge on your bench. I did not like to finish it.',
      'Bring me iron and I will bring you trouble, in the useful sense.',
      'That gun pulls left. Or you do.'
    ],
    edda: [
      'Drink something. No, water.',
      'Everyone here has the same complaint, and it is ninety-three million miles away.',
      'Sit in the shade ten minutes. That is the whole of my science.'
    ],
    wick: [
      'That beam is holding that wall up out of politeness.',
      'Whoever built this town was in a hurry to leave it.',
      'Mind the third step. There is not one.'
    ],
    moss: [
      'Cactus fruit. Walk slow, look at the ground, and hold out cactus fruit.',
      'A horse will forgive you quicker than you deserve.',
      'There is a white stag up past the glass. I saw it, and I have not been the same since.'
    ],
    mae: [
      'Smells good, does it? That is the wood.',
      'You are thin. Everyone out here is thin. It upsets me.',
      'Bring me something with legs and I will bring you supper.'
    ],
    june: [
      'They grow if you stand between them and it. So I stand.',
      'Look. LOOK. That is a leaf.',
      'I talk to them. They are better company than Wick.'
    ],
    tom: ['I still wake up tied to that post. Then I smell bread.', 'Nice day. Same day.'],
    clara: [
      'I counted the houses. I am going to pick one. Nobody has said I cannot.',
      'Thank you. I know I said it already.'
    ],
    pim: [
      'Quiet, is it not? I had forgotten quiet.',
      'I used to sell hats. I believe there is a future in it.'
    ],
    woman: [
      'They wanted me to sing. I told them I only know rude ones.',
      'You have sand on you. Everybody does. It was only an observation.'
    ]
  },
  night: {
    gus: [
      'So this is what dark looks like. It suits the place.',
      'They come in, you know. The old regulars. They drink nothing and stay for hours.'
    ],
    abel: [
      'My hands do not know what to do without the noise.',
      'I am looking at a star. Do not talk to me.'
    ],
    edda: ['Everyone sleeps better. I may be out of work.'],
    wick: ['Hear that? Nails cooling. That is a house saying thank you.'],
    moss: ['The horses lie down when it is dark. I had never seen them lie down.'],
    mae: ['Eat while it is dark. It is the only time food stays cold.'],
    june: ['They need this as much as the rest. Nobody tells you that about beans.'],
    tom: ['I am staying up all night. All of it.'],
    clara: ['There are people in the street I can see through. They are ever so polite.'],
    pim: ['Best of three? Oh. I thought you were my grandfather.'],
    woman: ['I sang them the rude one. They cheered.']
  }
};
const nk = n => n.k || n.id;
/* what each of them wants to build, and what it is for */
const PRJ = {
  gus: {
    t: 'Reopen the Last Call',
    c: { glass: 4, wood: 5, resin: 2 },
    d: 'Lights, bottles and a dry seat. Gus will feed you and sell to you by day.',
    done: 'The Last Call is open'
  },
  abel: {
    t: 'Light the forge',
    c: { scrap: 14, wood: 4, powder: 2 },
    d: 'A proper fire. Every gun upgrade costs a third less.',
    done: 'The forge is lit'
  },
  edda: {
    t: 'Stock the surgery',
    c: { cloth: 6, sage: 3, glass: 2 },
    d: '+20 health for keeps, and free doctoring.',
    done: 'The surgery is stocked'
  },
  wick: {
    t: 'Mend the water tower',
    c: { wood: 12, scrap: 8 },
    d: 'Running water in town, and he will turn you another canteen.',
    done: 'There is water in the tower'
  },
  june: {
    t: 'Plant the garden',
    c: { fruit: 3, bone: 4, wood: 4 },
    d: 'Fruit and sage, ready to pick every few minutes.',
    done: 'Something green is growing in Vesper'
  },
  moss: {
    t: 'Raise the stable',
    c: { wood: 12, hide: 3 },
    d: 'A horse of your own if you have none, and a faster one if you do.',
    done: 'The stable has a roof'
  },
  mae: {
    t: 'Build the oven',
    c: { scrap: 6, wood: 6, bone: 3 },
    d: 'Supper whenever you like, and she will cook any meat you carry.',
    done: 'There is bread'
  },
  lamps: {
    t: 'Light the street',
    c: { glass: 6, resin: 5, scrap: 6 },
    d: 'Ten lamps down the main street, for when it is dark. It will be dark.',
    done: 'The street is lit'
  }
};
/* one lost thing each */
const KEEP = {
  gus: {
    n: 'a harmonica',
    s: 'rail',
    p: [-9.6, 9.4],
    a: [
      'My father kept a harmonica for waiting on trains. He put it down at Sorrow Junction to catch one, and that was the end of the music.'
    ],
    b: ['That is his spit in it. Do not make a face. Thank you.'],
    r() {
      give('stew', 2, 1);
      P.coin += 60;
      return '2 trail stew, 60 coin';
    }
  },
  abel: {
    n: 'a two-pound hammer',
    s: 'mine',
    p: [1.9, 14.2],
    a: [
      'I had a two-pound hammer. I left it at Lucky Thursday, by the cart, because the hill started humming at me.'
    ],
    b: ['There she is. Give me whatever you are holding. No, the gun.'],
    r() {
      const g = gun();
      if (g) g.up = Math.min(6, g.up + 2);
      SFX.clang();
      return 'Your ' + (g ? g.name : 'gun') + ' is worked twice, free';
    }
  },
  edda: {
    n: 'a pair of spectacles',
    s: 'oasis',
    p: [-11.4, 9.6],
    a: [
      'My spectacles are beside a pool in the south. I took them off to wash my face and then somebody shot at me.'
    ],
    b: ['Oh. You are younger than I thought. So is everyone.'],
    r() {
      P.max += 10;
      heal(99);
      give('anti', 2, 1);
      return '+10 health for keeps, 2 antivenom';
    }
  },
  wick: {
    n: 'a brass level',
    s: 'ship',
    p: [4.4, 9.8],
    a: [
      'There is a ship in the desert. I went to see if it was level. It was not, and I ran before I picked the level up.'
    ],
    b: ['Look at that bubble. Forty years and it still knows which way is up. More than I can say.'],
    r() {
      give('satchel');
      return 'A bigger pack';
    }
  },
  june: {
    n: 'a tin of seeds',
    s: 'farm',
    p: [7.6, -1.2],
    a: ['Anselm had seed. Everybody knew. It is in a tin at the homestead, and he will not be needing it.'],
    b: ['Squash. Squash! Oh, you do not understand, but you have done a very good thing.'],
    r() {
      give('fruit', 6, 1);
      give('sage', 6, 1);
      give('charm', 1, 1);
      return 'A bone charm, fruit and sage';
    }
  },
  moss: {
    n: 'a plaited bridle',
    s: 'wagon',
    p: [4.2, -3.4],
    a: ['My girl was with the last wagons. She plaited a bridle for a horse we did not have yet.'],
    b: ['She used the red. I told her there was not enough red.'],
    r() {
      P.q.bridle = 1;
      P.coin += 40;
      return 'Your horse no longer tires, 40 coin';
    }
  },
  mae: {
    n: 'an iron skillet',
    s: 'gallow',
    p: [4.6, 3.9],
    a: [
      'I hit a hangman with my skillet at Gallows Rise. It was the correct thing to do, but I had to leave without it.'
    ],
    b: ['There is a dent. GOOD.'],
    r() {
      P.max += 10;
      heal(99);
      give('steak', 3, 1);
      return '+10 health for keeps, 3 cooked meat';
    }
  }
};
const have = c => Object.keys(c).every(k => (P.bag[k] || 0) >= c[k]),
  need = c =>
    Object.keys(c)
      .map(k => `${ITEMS[k].n.toLowerCase()} ${Math.min(P.bag[k] || 0, 99)}/${c[k]}`)
      .join(', ');
const nBuilt = () => Object.keys(PRJ).filter(k => P.q['b_' + k]).length,
  popN = () => 8 + (P.q.resc || 0);
function talkTo(n) {
  const k = nk(n);
  TALK = n;
  n.st === 'go' && (n.hold = 4);
  if (freeT() && msTalk(n.id, n)) return;
  if (n.id === 'gus' && freeT() && P.nails >= 2 && !P.q.siege && !SG_) {
    siegeTalk();
    return;
  }
  if (n.id === 'wick' && freeT() && P.nails >= 3 && P.q.siege && !P.q.trk_ && !P.q.train) {
    trainTalk();
    return;
  }
  if (n.id === 'gus' && freeT() && !P.q.brief && P.nails < 1) {
    sayL('d5', () => gusBrief(n));
    return;
  }
  if (!freeT()) {
    say(
      n.n,
      [pick(LINES.hid[n.id] || ['Shh.']), 'Clear the street, and we will come out.'],
      () => (TALK = null)
    );
    return;
  }
  if (n.id[0] === 'r' && n.id !== 'r') {
    say(n.n, [pick(LINES[SUN.night > 0.5 ? 'night' : 'day'][k])], () => (TALK = null));
    return;
  }
  const first = !P.q['m_' + n.id];
  P.q['m_' + n.id] = 1;
  const intro = {
    gus: ['Gus. I pour. There is nothing to pour, but that is the job.'],
    abel: ['Abel. I was a smith in Dry Fork, until there was no Dry Fork.'],
    edda: ['Edda Voss. I am a doctor. Sit down, you look dreadful.'],
    wick: ['Wick. Carpenter. I have opinions about your porch.'],
    moss: ['Moss. Horses, mostly. People when I have to.'],
    mae: ['Mae. When did you last eat something that was not a cactus?'],
    june: ['June. Do not step there. Or there.']
  }[n.id];
  say(n.n, first ? intro : [pick(LINES[SUN.night > 0.5 ? 'night' : 'day'][n.id])], () => folkMenu(n));
}
function folkMenu(n) {
  TALK = n;
  const o = msJob(n.id).map(k => ({
      t: 'Do you need a hand?',
      d: MS[k].n + '. ' + MS[k].pay + '.',
      tag: 'Job',
      fn: () => {
        TALK = n;
        msAsk(k);
      }
    })),
    q = PRJ[n.id],
    b = P.q['b_' + n.id],
    K = KEEP[n.id],
    bk = () => {
      TALK = null;
    };
  if (!b)
    o.push({
      t: q.t,
      d: q.d + ' Needs ' + need(q.c) + '.',
      tag: have(q.c) ? 'Build' : '',
      dis: !have(q.c),
      fn: () => build(n.id)
    });
  if (n.id === 'gus' && b)
    o.push(
      {
        t: 'Eat and drink',
        d: 'Full water, and fed for eight minutes.',
        fn: () => {
          P.black = 0.6;
          P.water = 100;
          P.fedT = Math.max(P.fedT, 480);
          heal(40);
          SFX.gulp();
          TALK = null;
        }
      },
      { t: 'Buy something', d: 'Tonics, ammunition, a gun from under the bar.', fn: shop }
    );
  if (n.id === 'abel')
    o.push({
      t: 'Work on a gun',
      d: b ? 'At his forge, a third off.' : 'He will hold it steady for you.',
      fn: forge
    });
  if (n.id === 'edda' && b) {
    const r = (P.q.ed_t || -999) + 240 - P.time;
    o.push({
      t: 'Be doctored',
      d: r > 0 ? 'She says you are fine. Come back later.' : 'Heals you fully and gives you two bandages.',
      dis: r > 0,
      fn: () => {
        P.q.ed_t = P.time;
        P.hp = P.max;
        P.psn = 0;
        give('bandage', 2);
        TALK = null;
      }
    });
  }
  if (n.id === 'wick') {
    const L = P.q.b_lamps,
      c = PRJ.lamps;
    if (b && !L)
      o.push({
        t: c.t,
        d: c.d + ' Needs ' + need(c.c) + '.',
        tag: have(c.c) ? 'Build' : '',
        dis: !have(c.c),
        fn: () => build('lamps')
      });
  }
  if (n.id === 'june' && b) {
    const r = (P.q.hv || -999) + 300 - P.time;
    o.push({
      t: 'Pick what is ready',
      d: r > 0 ? 'Nothing ready yet. She is watching it.' : '3 cactus fruit, 3 sage.',
      dis: r > 0,
      fn: () => {
        P.q.hv = P.time;
        give('fruit', 3);
        give('sage', 3);
        TALK = null;
      }
    });
  }
  if (n.id === 'moss' && b)
    o.push({
      t: 'About your horse',
      d: FA.some(a => a.mine) ? 'Have it brought round.' : 'He has one that likes you.',
      fn: () => {
        mossHorse();
        TALK = null;
      }
    });
  if (n.id === 'mae') {
    if (b)
      o.push({
        t: 'Supper',
        d: 'Heals you and keeps you fed for fifteen minutes.',
        fn: () => {
          heal(P.max);
          P.fedT = 900;
          drinkW(30);
          SFX.gulp();
          TALK = null;
        }
      });
    if (P.bag.meat)
      o.push({
        t: 'Hand over the meat',
        d: 'She cooks it all and wastes none.',
        fn: () => {
          const m = P.bag.meat;
          delete P.bag.meat;
          for (let i = 0; i < m; i++) give('steak', 1, 1);
          toast('+' + m + ' cooked meat');
          TALK = null;
        }
      });
  }
  if (P.q['kf_' + n.id] && !P.q['kd_' + n.id])
    o.push({
      t: 'Give back ' + K.n,
      d: 'You found it at ' + SITES[K.s].name + '.',
      tag: '!',
      fn: () =>
        say(n.n, K.b, () => {
          P.q['kd_' + n.id] = 1;
          const r = K.r();
          big(n.n + ' will not forget it', r);
          gainXP(90);
          SFX.bell(0.4);
          save();
          TALK = null;
        })
    });
  else if (!P.q['kd_' + n.id])
    o.push({
      t: 'Ask what they left behind',
      d: P.q['ka_' + n.id]
        ? K.n[0].toUpperCase() + K.n.slice(1) + ', at ' + SITES[K.s].name + '.'
        : 'Everybody left something.',
      fn: () =>
        say(n.n, K.a, () => {
          P.q['ka_' + n.id] = 1;
          (P.hint_ = P.hint_ || {})[K.s] = 1;
          toast(SITES[K.s].name + ' is marked on your map', 5);
          save();
          TALK = null;
        })
    });
  o.push({ t: 'Any news?', d: 'People hear things.', fn: () => say(n.n, [gossip(n)], bk) });
  choose(n.n, n.job[0].toUpperCase() + n.job.slice(1) + '. Vesper has a population of ' + popN() + '.', o, {
    close: 1,
    onclose: bk
  });
}
function gossip(n) {
  const G = [];
  if (!P.q.safe)
    G.push(
      'The manager could never remember the number for his own safe. He wrote it on his blotter, as a riddle, and then he could not do the riddle.'
    );
  if (!P.q.piano)
    G.push(
      'That piano will only do what it is told if you play the right four. D, A, F, D. Then stand back.'
    );
  if (!P.sr.sh_gun)
    G.push("The deputy kept the key to the sheriff's gun cabinet. He kept a room at the hotel, too.");
  if (!P.q.lg_stag)
    G.push(
      'A white stag, up past the Glass Orchard. It stands still long enough for you to feel bad about it.'
    );
  if (!P.q.lg_gran) G.push('The coyotes out by the Gallows have a grandmother. She is not frail.');
  if (!P.q.lg_camel)
    G.push("There is a camel south-west with one eye and a grudge. Somebody's saddlebag is still on it.");
  if (!P.q.duel)
    G.push('A man stands in the road some days, waiting for a fair fight. He says it like it is a kindness.');
  G.push(
    'If you see a thing fall out of the sky, get there first. They collect them.',
    'There is a fellow with a camel who sells what he finds. Do not ask where he finds it.',
    'They take people, when they can. They tie them to a post to be looked at by the sun. If you see a post, look twice.'
  );
  return pick(G);
}
function build(k) {
  const q = PRJ[k];
  if (!have(q.c)) return;
  for (const i in q.c) takeN(i, q.c[i]);
  P.q['b_' + k] = 1;
  P.black = 1.4;
  TALK = null;
  SFX.clang();
  setTimeout(SFX.clang, 240);
  setTimeout(SFX.clang, 520);
  if (k === 'edda') {
    P.max += 20;
    heal(999);
  }
  if (k === 'wick') {
    P.cans++;
    P.can = P.cans;
  }
  raise(k, true);
  const c = nBuilt();
  setTimeout(() => {
    big(q.done, c < 8 ? c + ' of 8 things put right' : 'Every door in Vesper opens');
    for (const n of TF)
      if (n.p.distanceTo(P.p) < 40) {
        n.ch = 4;
      }
  }, 900);
  gainXP(110);
  if (c === 8 && !P.q.all8) {
    P.q.all8 = 1;
    setTimeout(() => {
      dropItem('gun', new V3(P.p.x - Math.sin(P.yaw) * 1.4, P.p.y + 1.3, P.p.z - Math.cos(P.yaw) * 1.4), {
        gun: relic('eight', P.lv + 2)
      });
      toast('Abel made you something. They all signed it.', 7);
    }, 4200);
  }
  save();
}
RELICS.eight = {
  t: 'repeater',
  sc: 1,
  name: 'Population Eight',
  a: ['crescendo', 'echo'],
  f: 'Eight names scratched in the stock. One of them is yours.'
};
RELICS.punctual = {
  t: 'revolver',
  name: 'Ten Past Four',
  a: ['eclipse', 'ninth'],
  f: 'He was never late. Not even for that.'
};
/* what gets built: it all appears where you left the wood */
const prop = (G, n, x, y, z, a = 0, s = 1, rx = 0) => {
  for (const [g, m] of propParts(n)) {
    const q = new T.Mesh(g, m);
    q.position.set(x, y, z);
    q.rotation.set(rx, a, 0, 'YXZ');
    typeof s === 'number' ? q.scale.setScalar(s) : q.scale.set(...s);
    q.castShadow = q.receiveShadow = true;
    G.add(q);
  }
};
const NCO = { col: false };
function raise(k) {
  if (BUILT[k]) return;
  const y = wY(),
    G = new T.Group();
  BUILT[k] = G;
  scene.add(G);
  const add = f => {
    const g = grp(f);
    g.traverse(m => {
      if (m.isMesh) m.castShadow = m.receiveShadow = true;
    });
    G.add(g);
  };
  if (k === 'gus') {
    const at = (x, z) => hW('sal', x, z);
    add(B =>
      B.at(-20, y + 0.28, 24, PI / 2, () => {
        for (let i = 0; i < 9; i++) {
          const x = -7 + i * 1.75;
          B.geo('glow', SPH, x, 2.75 - 0.16 * Math.sin(((i % 4) / 3) * PI), 8.7, 0xffffff, { s: 0.045 });
        }
        B.box('iron', 14, 0.008, 0.008, 0, 2.72, 8.7, 0x2a2420, NCO);
      })
    );
    for (const [x, z] of [
      [-4.6, 1.2],
      [-0.8, 2.7],
      [2.6, -0.4]
    ]) {
      const p = at(x, z);
      prop(G, 'wooden_lantern_01', p[0], y + 0.28 + 0.86, p[1], x, 0.75);
    }
    for (let i = 0; i < 14; i++) {
      const p = at(-6 + i * 0.42, -3.35 - (i % 3) * 0.12);
      prop(G, 'wine_bottles_01#' + (i % 4), p[0], y + 0.28 + 1.065, p[1], i, 0.8);
    }
    const l = at(0, 0);
    for (const q of LAMPS) if (Math.hypot(q.x - l[0], q.z - l[1]) < 2) q.w = 1;
  }
  if (k === 'abel') {
    const p = hW('smi', -3, -3.2);
    BUILT.forge = new V3(p[0], y + 6.2, p[1]);
    LAMPS.push({ x: p[0], y: y + 1.9, z: p[1], r: 8, w: 1, hot: 1 });
  }
  if (k === 'edda') {
    const p = hW('doc', 2.4, 6.0);
    add(B =>
      B.at(18, y, -25, -PI / 2, () => {
        B.box('cloth', 1.1, 0.8, 0.03, -3.2, 2.75, 4.75, 0xe8e0cc, NCO);
        B.box('cloth', 0.2, 0.6, 0.035, -3.2, 2.75, 4.76, 0xa03024, NCO);
        B.box('cloth', 0.6, 0.2, 0.035, -3.2, 2.75, 4.76, 0xa03024, NCO);
        for (let i = 0; i < 3; i++)
          B.box('cloth', 0.62, 0.95, 0.02, -5.6, 1.4, -2 + i * 0.85, 0xe4dcc8, {
            ...NCO,
            ry: PI / 2,
            rz: (i - 1) * 0.03
          });
        B.cyl('wood', 0.04, 0.05, 1.95, -5.6, 0.95, -2.6, 0x7a6048, NCO);
        B.cyl('wood', 0.04, 0.05, 1.95, -5.6, 0.95, 0.4, 0x7a6048, NCO);
      })
    );
    prop(G, 'painted_wooden_bench', p[0], y, p[1], -PI / 2, 1);
    prop(G, 'potted_plant_02', ...[hW('doc', 3.7, 5.2)].map(q => [q[0], y, q[1]])[0], 0, 0.9);
  }
  if (k === 'wick') {
    add(B =>
      B.at(-42, y, -14, 0, () => {
        B.cyl('iron', 0.06, 0.06, 8.4, 2.25, 4.9, 0, 0x6a5a50, NCO);
        B.cyl('iron', 0.06, 0.06, 2.2, 3.3, 0.95, 0, 0x6a5a50, { ...NCO, rz: PI / 2 });
        B.cyl('iron', 0.05, 0.05, 0.3, 4.35, 0.85, 0, 0x6a5a50, NCO);
        B.box('wood', 2.4, 0.55, 0.9, 4.9, 0.28, 0, 0x7a6048, NCO);
        B.box('plain', 2.2, 0.02, 0.72, 4.9, 0.5, 0, 0x1c4048, NCO);
      })
    );
    addCol(-37.1, y + 0.3, -14, 1.2, 0.3, 0.45, 0, {});
    USE.push({
      x: -37.1,
      y: y + 0.6,
      z: -14,
      r: 2.8,
      pr: 1,
      label: () => 'Drink and fill your canteens',
      use: fillUp
    });
    // new boards where the old ones had gone
    add(B => {
      for (let i = 0; i < 20; i++)
        B.box(
          'wood',
          2.4,
          0.07,
          0.44,
          -11.6,
          y + 0.07,
          -31 + i * 0.46,
          [0xc8a070, 0xb89060, 0xd0aa7a][i % 3],
          { ...NCO, rot: 1 }
        );
      for (let i = 0; i < 20; i++)
        B.box(
          'wood',
          2.4,
          0.07,
          0.44,
          11.9,
          y + 0.07,
          -14.6 + i * 0.46,
          [0xc8a070, 0xb89060, 0xd0aa7a][i % 3],
          { ...NCO, rot: 1 }
        );
    });
  }
  if (k === 'june') {
    add(B =>
      B.at(-34.4, y, -2.4, 0, () => {
        for (const s of [-1, 1]) {
          B.box('wood', 6.2, 0.34, 0.09, 0, 0.17, s * 2.5, 0x8a6a48, { ...NCO, rot: 1 });
          B.box('wood', 0.09, 0.34, 5, s * 3.1, 0.17, 0, 0x8a6a48, NCO);
        }
        for (let i = 0; i < 5; i++)
          B.geo('mound', moundG, 0, -0.02, -2 + i * 1, 0x6a4a34, { sx: 2.3, sy: 0.32, sz: 0.34 });
        for (let i = 0; i < 60; i++) {
          const r = i % 5,
            x = -2.7 + ((i / 5) | 0) * 0.49,
            z = -2 + r + (hsh(i, 1) - 0.5) * 0.12,
            h = 0.14 + hsh(i, 2) * 0.3 + (r === 4 ? 0.5 : 0);
          B.cyl('leaf', 0.006, 0.01, h, x, 0.26 + h / 2, z, 0x4a6a28, { seg: 5 });
          for (let j = 0; j < 5; j++) {
            const a = j * 1.257 + i,
              q = new T.PlaneGeometry(0.07, 0.17, 1, 2);
            q.translate(0, 0.08, 0);
            B.geo(
              'leaf',
              q,
              x,
              0.24 + h * (0.35 + j * 0.15),
              z,
              [0x5a8a2e, 0x6f9a38, 0x47742a][(i + j) % 3],
              { ry: a, rx: 0.95 }
            );
          }
          if (r === 2 && hsh(i, 5) > 0.4)
            B.geo('cloth', SPH, x + 0.08, 0.3, z + 0.06, 0xd8782a, { sx: 0.06, sy: 0.05, sz: 0.06 });
        }
        for (let i = 0; i < 7; i++) {
          B.cyl('wood', 0.02, 0.025, 1.5, -2.7 + i * 0.9, 0.85, 2, 0x8a7050, { seg: 6 });
        }
        B.box('wood', 5.6, 0.02, 0.02, 0, 1.5, 2, 0x8a7050, NCO);
        // sailcloth, to stand between them and it
        for (const s of [-1, 1])
          for (const e of [-1, 1])
            B.cyl('wood', 0.05, 0.06, 2.7, s * 3.2, 1.3, e * 2.6, 0x7a6048, { seg: 8 });
        const g = new T.PlaneGeometry(6.6, 3.2, 14, 8).rotateX(-PI / 2),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const X = p.getX(i) / 3.3,
            Z = p.getZ(i) / 1.6;
          p.setY(i, 2.62 - 0.28 * (1 - X * X) * (1 - Z * Z));
        }
        g.computeVertexNormals();
        B.geo('cloth', g, 0, 0, -1.1, 0xd0bc94);
      })
    );
    prop(G, 'watering_can_metal_01', -30.7, y, -1.2, 1, 1.2);
    prop(G, 'wooden_bucket_01', -30.6, y, -3, 0, 1);
  }
  if (k === 'moss') {
    add(B =>
      B.at(34, y, 7.4, 0, () => {
        for (const x of [-3.4, 0, 3.4])
          for (const z of [-2.6, 2.6])
            B.box('wood', 0.2, z > 0 ? 3.2 : 2.6, 0.2, x, z > 0 ? 1.6 : 1.3, z, 0x7a5a40, NCO);
        B.box('shake', 7.6, 0.08, 6.3, 0, 3.0, 0, 0x9a8468, { ...NCO, rx: -0.115, uv: 0.42 });
        for (let i = 0; i < 9; i++) B.box('siding', 7, 0.27, 0.05, 0, 0.2 + i * 0.29, -2.65, 0xa07a56, NCO);
        for (const s of [-1, 1])
          for (let i = 0; i < 5; i++)
            B.box('wood', 0.07, 0.16, 5.2, s * 3.4, 0.4 + i * 0.32, 0, 0x8a6a48, NCO);
        for (let i = 0; i < 4; i++) B.box('wood', 0.06, 0.12, 3.2, 0, 0.5 + i * 0.32, -1, 0x8a6a48, NCO);
        for (let i = 0; i < 8; i++)
          B.box(
            'shake',
            0.85,
            0.42,
            0.48,
            -2.4 + (i % 3) * 0.9,
            0.22 + (i > 5 ? 0.42 : 0),
            -2.1 + (((i / 3) | 0) % 2) * 0.5,
            0xd8b860,
            { ...NCO, ry: i * 0.05, uv: 1.2 }
          );
        B.box('wood', 2, 0.45, 0.6, 2, 0.4, 2.1, 0x7a6048, NCO);
        B.box('plain', 1.85, 0.02, 0.46, 2, 0.6, 2.1, 0x1c4048, NCO);
        B.box('wood', 2.2, 0.4, 0.06, 0, 3.05, 2.82, 0x5a3a26, NCO);
      })
    );
    sign({ w: (x, yy, z) => [34 + x, y + yy, 7.4 + z], a: 0 }, 'MOSS & HORSES', 2.1, 0.36, 0, 3.05, 2.86);
    for (const x of [-3.4, 3.4]) addCol(34 + x, y + 1, 7.4, 0.08, 1, 2.6, 0, { wood: true });
    addCol(34, y + 1.3, 4.75, 3.5, 1.3, 0.08, 0, { wood: true });
    addCol(34, y + 3.05, 7.4, 3.7, 0.1, 3, 0, { so: false });
    stableHorses();
  }
  if (k === 'mae') {
    add(B =>
      B.at(-14.7, y, 13.8, PI / 2, () => {
        B.box('brick', 1.7, 0.9, 1.5, 0, 0.45, 0, 0xa07060, NCO);
        B.geo('brick', SPH, 0, 0.9, 0, 0xa87a66, { sx: 0.82, sy: 0.78, sz: 0.76, uv: [4, 3] });
        B.box('plain', 0.5, 0.42, 0.06, 0, 1.1, 0.74, 0x0a0605, NCO);
        B.box('glow', 0.4, 0.04, 0.05, 0, 0.93, 0.75, 0xff7030, NCO);
        B.geo('brick', new T.TorusGeometry(0.32, 0.08, 8, 20, PI), 0, 1.04, 0.72, 0x9a6a58);
        B.cyl('brick', 0.16, 0.2, 1.2, 0, 2, -0.35, 0x9a6a58, { seg: 14 });
        B.box('wood', 1.6, 0.06, 0.7, 1.9, 0.86, 0.1, 0x9a7650, { ...NCO, rot: 1 });
        for (const s of [-1, 1])
          for (const e of [-1, 1])
            B.box('wood', 0.07, 0.86, 0.07, 1.9 + s * 0.7, 0.43, 0.1 + e * 0.28, 0x7a5a3c, NCO);
        for (let i = 0; i < 5; i++)
          B.geo('leather', SPH, 1.4 + i * 0.24, 0.95, 0.1 + (i % 2) * 0.14, 0xc8904a, {
            sx: 0.13,
            sy: 0.075,
            sz: 0.085,
            ry: i
          });
      })
    );
    addCol(-14.7, y + 0.9, 13.8, 0.8, 0.9, 0.85, 0, {});
    BUILT.oven = new V3(-15.05, y + 2.7, 13.8);
    LAMPS.push({ x: -13.7, y: y + 1.3, z: 13.8, r: 3, w: 1, hot: 1 });
  }
  if (k === 'lamps') {
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1,
        x = s * 8.9,
        z = 46 - (i >> 1) * 20;
      add(B => {
        B.cyl('iron', 0.045, 0.07, 3.1, x, y + 1.55, z, 0x2c2826, { seg: 10 });
        B.cyl('iron', 0.12, 0.15, 0.2, x, y + 0.1, z, 0x2c2826, { seg: 12 });
        B.box('iron', 0.7, 0.04, 0.04, x - s * 0.3, y + 3.02, z, 0x2c2826, NCO);
        B.geo('glow', SPH, x - s * 0.58, y + 2.73, z, 0xffffff, { sx: 0.05, sy: 0.075, sz: 0.05 });
      });
      prop(G, 'Lantern_01', x - s * 0.58, y + 2.58, z, i, 1.45);
      LAMPS.push({ x: x - s * 0.58, y: y + 2.8, z, r: 9, w: 1, st: 1 });
    }
  }
  G.traverse(m => {
    if (m.isMesh) {
      m.updateMatrix();
    }
  });
}
let STH = null;
function stableHorses() {
  if (STH) return;
  STH = [];
  for (const [x, z, yaw] of [
    [32.2, 6.2, PI],
    [35.8, 6.6, PI + 0.2]
  ]) {
    const h = { t: 'horse', x, z, al: 0, pen: 0.6 },
      a = mkBeast('horse', x, z, h, 1);
    a.p.set(x, H(x, z), z);
    a.yaw = yaw;
    a.stab = 1;
    STH.push(a);
  }
}
function mossHorse() {
  let a = FA.find(q => q.mine);
  if (!a) {
    a = mkBeast('horse', 12, 13, { t: 'horse', x: 12, z: 13, al: 0 }, 0);
    a.mine = 1;
    a.name = pick(['Thursday', 'Biscuit', 'Sorrow', 'Second Try', 'Molasses', 'Ten Past']);
    P.horse = { n: a.name, c: a.id };
    saddle(a);
    big(a.name, `Your horse. ${kn('KeyZ')} calls it. ${kn('KeyE')} to ride`);
    save();
  }
  a.p.set(P.p.x + 2, 0, P.p.z + 3);
  a.st = 'come';
  a.tm = 30;
  neigh(a.p);
}
/* lost things, lying where they were dropped */
function keeps() {
  for (const k in KEEP) {
    const q = KEEP[k],
      s = SITES[q.s],
      x = s.x + q.p[0],
      z = s.z + q.p[1],
      y = H(x, z);
    const g = grp(B => {
      if (k === 'abel') {
        B.cyl('wood', 0.018, 0.02, 0.36, 0, 0.03, 0, 0x8a6040, { rx: PI / 2, seg: 8 });
        B.box('iron', 0.16, 0.07, 0.07, 0, 0.04, -0.17, 0x4a4644, NCO);
      } else if (k === 'mae') {
        B.cyl('iron', 0.15, 0.13, 0.05, 0, 0.04, 0, 0x2a2624, { seg: 26 });
        B.box('iron', 0.03, 0.02, 0.22, 0, 0.05, 0.25, 0x2a2624, NCO);
      } else if (k === 'edda') {
        for (const e of [-1, 1]) {
          B.geo(
            'gold',
            new T.TorusGeometry(0.028, 0.003, 6, 20).rotateX(PI / 2),
            e * 0.036,
            0.03,
            0,
            0xffffff
          );
          B.box('gold', 0.003, 0.003, 0.12, e * 0.066, 0.03, 0.06, 0xffffff, NCO);
        }
      } else if (k === 'wick') {
        B.box('wood', 0.4, 0.045, 0.05, 0, 0.03, 0, 0x7a4a2a, { ...NCO, rot: 1 });
        B.box('gold', 0.09, 0.047, 0.052, 0, 0.03, 0, 0xffffff, NCO);
      } else if (k === 'june') {
        B.cyl('tin', 0.07, 0.07, 0.13, 0, 0.07, 0, 0x5a8a6a, { seg: 20 });
        B.cyl('gold', 0.072, 0.072, 0.02, 0, 0.13, 0, 0xffffff, { seg: 20 });
      } else if (k === 'moss') {
        for (let i = 0; i < 3; i++)
          B.geo(
            'leather',
            new T.TorusGeometry(0.13 + i * 0.02, 0.014, 6, 24).rotateX(PI / 2),
            i * 0.03,
            0.025 + i * 0.01,
            0,
            [0x6a3a24, 0x9a2a20, 0x5a3420][i]
          );
      } else {
        B.box('gold', 0.2, 0.035, 0.045, 0, 0.03, 0, 0xffffff, NCO);
        B.box('wood', 0.19, 0.014, 0.047, 0, 0.03, 0, 0x4a2a1a, NCO);
      }
    });
    g.position.set(x, y + 0.01, z);
    g.rotation.y = k.length * 1.7;
    g.visible = false;
    scene.add(g);
    q.g = g;
    q.x = x;
    q.y = y;
    q.z = z;
    USE.push({
      x,
      y: y + 0.3,
      z,
      r: 2.4,
      pr: 2,
      label: () => (P.q['ka_' + k] && !P.q['kf_' + k] ? 'Pick up ' + q.n : null),
      use() {
        P.q['kf_' + k] = 1;
        SFX.pick(2);
        toast('You have ' + q.n + '. Take it back to ' + SETN[k] + '.', 5);
        save();
      }
    });
  }
}
const SETN = { gus: 'Gus', abel: 'Abel', edda: 'Edda', wick: 'Wick', moss: 'Moss', mae: 'Mae', june: 'June' };
/* the dog */
let DOG = null;
function mkDog() {
  const m = new Beast('dog', { s: 1 });
  DOG = { m, p: new V3(-9, wY(), 20), yaw: 0, tm: 3, st: 'sit', tx: -9, tz: 20, wag: 0 };
  DOG.u = {
    x: 0,
    y: 0,
    z: 0,
    r: 2.2,
    pr: 3,
    label: () => (DOG.m.g.visible && !(DOG.wag > 0) ? (P.q.dog ? 'Pet Ten Past' : 'Pet the dog') : null),
    use() {
      DOG.wag = 4;
      SFX.gulp();
      yip(DOG.p, 0.5);
      heal(5);
      if (!P.q.dog) {
        P.q.dog = 1;
        big('Ten Past', 'The dog has decided you are its person');
        gainXP(20);
      }
      save();
    }
  };
  USE.push(DOG.u);
  m.g.visible = false;
}
function updDog(dt, t) {
  const D = DOG;
  if (!D) return;
  const on = freeT() && inTown(130);
  D.m.g.visible = on;
  if (!on) return;
  const dx = P.p.x - D.p.x,
    dz = P.p.z - D.p.z,
    ds = Math.hypot(dx, dz);
  let sp = 0,
    ty = D.yaw,
    look = 0;
  D.tm -= dt;
  D.wag -= dt;
  const fo = P.q.dog && inTown(56) && !P.ride;
  if (raidOn()) {
    D.tx = -15;
    D.tz = 24;
    if (Math.random() < dt * 0.6) yip(D.p, 0.8);
  } else if (fo && ds > 4.5 && ds < 40) {
    D.tx = P.p.x - Math.sin(P.yaw + 0.7) * 2.6;
    D.tz = P.p.z - Math.cos(P.yaw + 0.7) * 2.6;
  } else if (D.tm < 0 && !fo) {
    D.tm = rand(6, 16);
    D.tx = rand(-6.5, 6.5);
    D.tz = rand(-28, 44);
  }
  const gx = D.tx - D.p.x,
    gz = D.tz - D.p.z,
    gl = Math.hypot(gx, gz);
  if (gl > 1.1 && !(D.wag > 0)) {
    sp = gl > 9 ? 6.4 : gl > 4 ? 3 : 1.5;
    ty = Math.atan2(-gx, -gz);
  } else if (ds < 7) {
    look = angD(Math.atan2(-dx, -dz), D.yaw);
    if (Math.abs(look) > 1) ty = Math.atan2(-dx, -dz);
  }
  D.yaw += clamp(angD(ty, D.yaw), -4 * dt, 4 * dt);
  D.v = damp(D.v || 0, sp, 5, dt);
  const s = Math.sin(D.yaw),
    c = Math.cos(D.yaw);
  D.p.x -= s * D.v * dt;
  D.p.z -= c * D.v * dt;
  D.p.y = H(D.p.x, D.p.z);
  D.m.g.position.copy(D.p);
  D.m.g.rotation.set(0, D.yaw, 0);
  D.m.pose(dt, t, { sp: D.v, look, crouch: D.wag > 0 ? 0.5 : 0, graze: 0 });
  if (D.wag > 0)
    for (const [n, k] of [
      ['Tail', 0.8],
      ['Tail1', 0.6]
    ])
      D.m.rx(n, -0.5, Math.sin(t * 16) * k);
  D.u.x = D.p.x;
  D.u.y = D.p.y + 0.5;
  D.u.z = D.p.z;
}
/* a flock that does not like you */
const CROW = [];
function crows() {
  for (let i = 0; i < 14; i++) {
    const g = new T.Group(),
      f = mkBird(1),
      b = AS.g.crow.scene.children.find(c => c.name === 'sit').clone();
    b.rotation.y = PI;
    b.position.y = -0.09;
    b.traverse(m => {
      if (m.isMesh) {
        m.material = crowM();
        m.castShadow = true;
        m.userData.nosky = 1;
      }
    });
    g.add(b, f.g);
    f.g.visible = false;
    g.scale.setScalar(0.86 + 0.03 * (i % 7));
    g.visible = false;
    scene.add(g);
    CROW.push({ g, b, f, p: new V3(), st: 'sit', v: new V3(), i, t: 0 });
  }
  crowSpot();
}
let CSI = 0;
const CSP_ = [
  [4, -22],
  [-5, 6],
  [5, 32],
  [30, -52],
  [-28, 38],
  [-2, 60]
];
function crowSpot() {
  CSI = (CSI + 1 + ((Math.random() * 4) | 0)) % CSP_.length;
  const [x, z] = CSP_[CSI];
  for (const c of CROW) {
    c.st = 'sit';
    c.p.set(x + rand(-2.4, 2.4), 0, z + rand(-2.4, 2.4));
    c.p.y = H(c.p.x, c.p.z) + 0.09;
    c.yaw = rand(TAU);
    c.t = rand(0, 3);
  }
}
function updCrows(dt, t) {
  if (!CROW.length) return;
  const on = inTown(120) && SUN.night < 0.6,
    [x, z] = CSP_[CSI],
    near = Math.hypot(P.p.x - x, P.p.z - z) < 9;
  let all = true;
  for (const c of CROW) {
    c.g.visible = on;
    if (c.st === 'sit') {
      all = false;
      if (near && on) {
        c.st = 'fly';
        c.t = 0;
        const a = Math.atan2(c.p.x - P.p.x, c.p.z - P.p.z) + rand(-0.8, 0.8);
        c.v.set(Math.sin(a) * rand(4, 7), rand(3, 5.5), Math.cos(a) * rand(4, 7));
        if (c.i < 3) crowSnd(c.p, c.i * 0.2);
      } else {
        if (Math.random() < dt * 0.8) {
          c.p.x += rand(-0.12, 0.12);
          c.p.z += rand(-0.12, 0.12);
          c.yaw += rand(-0.9, 0.9);
        }
        c.g.position.copy(c.p);
        c.b.visible = true;
        c.f.g.visible = false;
        c.g.rotation.set(Math.sin(t * 3 + c.i * 2) > 0.7 ? -0.55 : 0, c.yaw, 0);
      }
    } else {
      c.t += dt;
      c.v.y += (1.4 - c.v.y * 0.4) * dt;
      c.p.addScaledVector(c.v, dt);
      c.g.position.copy(c.p);
      c.g.rotation.set(0, Math.atan2(-c.v.x, -c.v.z), 0);
      c.b.visible = false;
      c.f.g.visible = true;
      c.f.flap(Math.sin(c.t * 19 + c.i) * 0.8 + 0.12);
      if (c.t < 9) all = false;
      else c.g.visible = false;
    }
  }
  if (all && !near) crowSpot();
}
const crowSnd = (p, d = 0) => {
  const k = vol3(p);
  if (k > 0.02)
    snAt(p, () => {
      for (let i = 0; i < 3; i++) {
        tone(rand(620, 720), 0.14, k * 0.09, 'sawtooth', 460, d + i * 0.22);
        noiseHit(0.12, 1500, k * 0.08, 'bandpass', 3, 0.5);
      }
    });
};
/* a day in the life */
const raidOn = () =>
  !!(EVT && EVT.k === 'raid') || E.some(e => !e.dead && e.st === 'fight' && Math.hypot(e.p.x, e.p.z) < 62);
function goTo(n, S, run) {
  if (n.S === S) {
    return;
  }
  n.path = [...n.S.path.map(q => [...q]), ...[...S.path].reverse().map(q => [...q]), [S.x, S.z]];
  if (n.st === 'go') {
    /* already on the way: cut in at the closest point of the street */ const L = n.path;
    let b = 0,
      bd = 1e9;
    L.forEach((q, i) => {
      const d = Math.hypot(q[0] - n.p.x, q[1] - n.p.z);
      if (d < bd) {
        bd = d;
        b = i;
      }
    });
    n.path = L.slice(b);
  }
  n.S = S;
  n.st = 'go';
  n.run = run;
  n.sit = 0;
}
// heads: they look at you when you are close and in front of them, and otherwise here and there
function lookAbout(n, dt, an, ds) {
  const h = n.hd || (n.hd = { a: 0, b: 0, t: 0, ga: 0, gb: 0 });
  h.t -= dt;
  if (h.t < 0) {
    h.t = rand(1.2, 4.5);
    const k = n.cut ? 0.3 : 1;
    h.ga = rand(-0.3, 0.3) * k;
    h.gb = rand(-0.1, 0.06) * k;
  }
  let a = h.ga,
    b = h.gb;
  if (/sleep|lie/.test(an)) a = b = 0;
  else if (ds < 6 && !P.dead) {
    const A = angD(Math.atan2(n.p.x - P.p.x, n.p.z - P.p.z), n.yaw);
    if (Math.abs(A) < 1.5) {
      a = clamp(A, -0.95, 0.95) + h.ga * 0.12;
      b = clamp(Math.atan2(cam.position.y - n.per.pos('Head', _a).y - 0.1, Math.max(0.6, ds)), -0.35, 0.35);
    }
  }
  h.a = damp(h.a, a, 5, dt);
  h.b = damp(h.b, b, 5, dt);
  n.per.headTo(h.a, h.b);
}
function updTown(dt, t) {
  if (!TF.length || dt <= 0) return;
  const on = inTown(135),
    night = SUN.night > 0.5,
    raid = on && raidOn(),
    storm = WX.on > 0.45;
  updDog(dt, t);
  updCrows(dt, t);
  if (
    !freeT() &&
    ((P.o_st1 && P.o_st2) || P.nails > 0 || (P.stage >= 4 && P.o_st2)) &&
    mode === 'play' &&
    !E.some(e => !e.dead && e.st === 'fight' && Math.hypot(e.p.x, e.p.z) < 70)
  ) {
    P.q.free = 1;
    P.q.raidT = P.time + 520;
    P.q.c_door = 1;
    for (const n of TF) {
      n.ch = 5;
      n.tm = rand(1, 9);
    }
    popSign();
    save();
  }
  for (const n of TF) {
    if (n.cut) {
      const c = n.cut;
      n.g.visible = true;
      n.g.position.set(c.x, groundY(c.x, c.z), c.z);
      n.g.rotation.y = c.yaw;
      n.per.loco(0, dt, c.an, 0, { fem: n.fem });
      lookAbout(n, dt, c.an, 99);
      if (!/sit|sleep|lie/.test(c.an)) {
        n.g.updateMatrixWorld(true);
        n.per.feet(n.g.position.y, dt);
      } else n.per.feetOff();
      n.p.set(c.x, groundY(c.x, c.z), c.z);
      n.st = 'go';
      n.path = [...n.S.path]
        .reverse()
        .map(q => [...q])
        .concat([[n.S.x, n.S.z]]);
      continue;
    }
    n.g.visible = on && (freeT() || n.id[0] !== 'r');
    if (!n.g.visible) {
      if (freeT() && n.md !== (night ? 1 : 0)) {
        n.md = night ? 1 : 0;
        const S = night ? n.night : n.day[0];
        n.S = S;
        n.st = 'at';
        n.p.set(S.x, wY() + 0.3, S.z);
        n.yaw = S.yaw;
        n.path = [];
      }
      continue;
    }
    const dx = P.p.x - n.p.x,
      dz = P.p.z - n.p.z,
      ds = Math.hypot(dx, dz),
      me = TALK === n && ov;
    // where they ought to be
    if (freeT()) {
      const want = raid || storm ? 'hide' : night ? 'night' : 'day';
      if (want !== n.want) {
        n.want = want;
        n.dl = raid ? rand(0, 0.8) : rand(0, 7);
      }
      if (n.dl > 0) {
        n.dl -= dt;
        if (n.dl <= 0) {
          n.dl = 0;
          if (want === 'hide') {
            goTo(n, n.home, 1);
            if (raid && Math.random() < 0.6)
              bark(n, pick(['Inside! Inside!', 'They are back!', 'Not again.', 'Get the shutters!']));
          } else goTo(n, want === 'night' ? n.night : n.day[(n.di = (Math.random() * n.day.length) | 0)]);
        }
      }
      if (want === 'day' && n.st === 'at' && !(ds < 5)) {
        n.tm -= dt;
        if (n.tm < 0) {
          n.tm = rand(26, 70);
          n.di = (n.di + 1) % n.day.length;
          goTo(n, n.day[n.di]);
        }
      }
    }
    let sp = 0,
      ty = n.yaw,
      an = n.S.an;
    if (n.hold > 0) n.hold -= dt;
    if (n.st === 'go') {
      const q = n.path[0];
      if (!q) {
        n.st = 'at';
      } else {
        const x = q[0] - n.p.x,
          z = q[1] - n.p.z,
          l = Math.hypot(x, z);
        if (l < 0.22 || (l < 0.6 && n.path.length > 1)) {
          n.path.shift();
          if (!n.path.length) {
            n.st = 'at';
            n.p.x = n.S.x;
            n.p.z = n.S.z;
          }
        } else {
          const near_ = ds < 1.6 && x * dx + z * dz > 0;
          n.blk = near_ ? (n.blk || 0) + dt : Math.max(0, (n.blk || 0) - dt * 0.5);
          const stop = !n.run && (me || n.hold > 0 || (near_ && n.blk < 1.5));
          sp = stop ? 0 : n.run ? 3.1 : n.fem ? 1.2 : 1.12;
          ty = stop ? Math.atan2(-dx, -dz) : Math.atan2(-x, -z);
        }
      }
    }
    const idle = n.fem ? 'fidle' : 'idle';
    if (n.st === 'at') {
      ty = n.S.yaw;
      if (n.S.sit) an = n.fem ? 'fsit' : 'sit';
      if (!freeT()) {
        an = idle;
      }
      if (n.S.sit && !me);
      else if (me || (ds < 3 && !['work', 'fwork', 'mid'].includes(an))) {
        ty = Math.atan2(-dx, -dz);
        an = idle;
      } else if (an === 'mid') an = 'mid';
    } else an = idle;
    if ((me && !n.S.sit) || (me && n.st === 'go')) {
      ty = Math.atan2(-dx, -dz);
      an = ov === 'say' ? (n.fem ? 'ftalk' : 'talk') : idle;
    }
    if (n.ch > 0) {
      n.ch -= dt;
      if (sp < 0.1 && !n.S.sit) an = 'cheer';
    }
    // they see you coming
    n.wv -= dt;
    if (freeT() && !raid && ds < 9 && ds > 2.6 && n.wv < 0 && !n.S.sit && !ov) {
      n.wv = rand(70, 140);
      n.wa = 2.1;
      bark(n, pick(LINES[night ? 'night' : 'day'][nk(n)]));
    }
    if (n.wa > 0) {
      n.wa -= dt;
      if (!(n.S.in && n.st === 'at') || n.S.an !== 'work') {
        sp = 0;
        an = 'wave';
        ty = Math.atan2(-dx, -dz);
      }
    }
    n.bk -= dt;
    if (n.bk < 0) {
      n.bk = rand(25, 60);
      if (ds < 16 && freeT() && !raid && !ov && Math.random() < 0.6)
        bark(n, pick(LINES[night ? 'night' : 'day'][nk(n)]));
    }
    if ((an === 'work' || an === 'mid') && n.id === 'abel' && ds < 40 && n.st === 'at') {
      n.hm = (n.hm || 0) - dt;
      if (n.hm < 0) {
        n.hm = 1.15;
        const k = vol3(n.p);
        snAt(n.p, () => {
          tone(1700, 0.22, k * 0.1, 'triangle', 1660);
          tone(2900, 0.12, k * 0.05, 'sine', 2850);
        });
        const p = hW('smi', -0.6, -1.8);
        if (ds < 18)
          burst(new V3(p[0], wY() + 1.15, p[1]), 7, 2.6, 0.5, 0.03, [3, 1.6, 0.5], { add: 1, g: 9 });
      }
    }
    n.yaw += clamp(angD(ty, n.yaw), -5 * dt, 5 * dt);
    n.spd = damp(n.spd, sp, 6, dt);
    if (n.st === 'go' && n.path[0] && sp > 0) {
      const x = n.path[0][0] - n.p.x,
        z = n.path[0][1] - n.p.z,
        l = Math.hypot(x, z) || 1,
        st = Math.min(l, n.spd * dt);
      n.p.x += (x / l) * st;
      n.p.z += (z / l) * st;
    }
    n.fy -= dt;
    if (n.fy < 0) {
      n.fy = 0.12;
      const q = rayCol(n.p.x, n.p.y + 1.0, n.p.z, 0, -1, 0, 1.9, 'so');
      n.gy = Math.max(H(n.p.x, n.p.z), q >= 0 ? n.p.y + 1.0 - q : -99);
      // open whatever is in the way
      if (n.st === 'go')
        for (const d of DOORS) {
          const l = (d.x - n.p.x) ** 2 + (d.z - n.p.z) ** 2;
          if (l < 1.9 && !d.t) {
            d.t = (n.p.x - d.x) * Math.sin(d.base) + (n.p.z - d.z) * Math.cos(d.base) > 0 ? 1 : -1;
            d.c.off = true;
            d.nb = 1.8;
            if (ds < 20) SFX.creak(d);
          } else if (l < 1.9 && d.nb) d.nb = 1.8;
        }
    }
    n.p.y = damp(n.p.y, n.gy ?? n.p.y, 12, dt);
    const L = n.S.sit && n.st === 'at';
    n.sy = damp(n.sy || 0, L ? 1 : 0, 6, dt);
    n.g.position.set(n.p.x, n.p.y + (n.sitY || 0) * n.sy, n.p.z);
    n.g.rotation.y = n.yaw;
    const farA = ds > 45;
    n.ac = (n.ac || 0) + dt;
    if (!farA || n.ac > 0.09) {
      n.per.loco(n.spd, n.ac, an, 0, { fem: n.fem, stroll: 0 });
      if (ds < 22) lookAbout(n, n.ac, an, ds);
      if (ds < 22 && n.sy < 0.04 && !/sit|sleep|lie/.test(an)) {
        n.g.updateMatrixWorld(true);
        n.per.feet(n.p.y, n.ac);
      } else n.per.feetOff();
      n.ac = 0;
    }
    const sh = ds < 40;
    if (sh !== n.shd) {
      n.shd = sh;
      n.per.mesh.forEach(m => (m.castShadow = sh));
    }
    n.u.x = n.p.x;
    n.u.y = n.p.y + 1.2;
    n.u.z = n.p.z;
  }
  for (const d of DOORS)
    if (d.nb) {
      d.nb -= dt;
      if (d.nb <= 0) {
        d.nb = 0;
        if ((P.p.x - d.x) ** 2 + (P.p.z - d.z) ** 2 > 3) {
          d.t = 0;
          d.c.off = false;
        }
      }
    }
  for (let i = BRK.length - 1; i >= 0; i--) if ((BRK[i].l -= dt) < 0) BRK.splice(i, 1);
  if (on) {
    if (BUILT.forge && Math.random() < dt * 7) {
      const p = BUILT.forge;
      part(p.x, p.y, p.z, rand(-0.1, 0.3), rand(0.9, 1.5), rand(-0.2, 0.2), 4.5, 0.55, [0.1, 0.09, 0.085], {
        a: 0.45,
        gr: 2.4
      });
    }
    if (BUILT.oven && Math.random() < dt * 5) {
      const p = BUILT.oven;
      part(p.x, p.y, p.z, rand(-0.1, 0.3), rand(0.7, 1.2), rand(-0.1, 0.1), 4, 0.32, [0.42, 0.4, 0.38], {
        a: 0.32,
        gr: 2.4
      });
    }
    if (P.q.b_wick && Math.random() < dt * 16)
      part(-37.65, wY() + 0.72, -14, 0, -0.6, 0, 0.35, 0.05, [0.5, 0.7, 0.8], { g: 6 });
  }
  // the glint of a thing somebody misses
  for (const k in KEEP) {
    const q = KEEP[k],
      v = !!P.q['ka_' + k] && !P.q['kf_' + k] && !UG;
    q.g.visible = v;
    if (v && Math.random() < dt * 5 && Math.hypot(P.p.x - q.x, P.p.z - q.z) < 60)
      part(
        q.x + rand(-0.15, 0.15),
        q.y + 0.1,
        q.z + rand(-0.15, 0.15),
        0,
        rand(0.4, 1.1),
        0,
        1.5,
        0.07,
        GOLDP,
        { add: 1 }
      );
  }
}
/* ---------- things that happen on the way to somewhere else ---------- */
let EVT = null,
  evT = 70,
  PED = null,
  DU = null;
const RGN = { id: 'evt', left: 0, lv: 1 };
const spotNear = (a, b) => {
  for (let i = 0; i < 30; i++) {
    const q = P.yaw + PI + rand(-1.1, 1.1) + (Math.random() < 0.3 ? PI : 0),
      d = rand(a, b),
      x = P.p.x + Math.sin(q) * d,
      z = P.p.z + Math.cos(q) * d;
    if (
      Math.hypot(x, z) < 300 &&
      !SL.some(s => Math.hypot(x - s.x, z - s.z) < s.r + 14) &&
      rayCol(x, H(x, z) + 30, z, 0, -1, 0, 30.4, 'so') < 0 &&
      Math.abs(H(x + 2, z) - H(x - 2, z)) + Math.abs(H(x, z + 2) - H(x, z - 2)) < 1.8
    )
      return [x, z];
  }
  return null;
};
function evSpawn(L, x, z, r, o = {}) {
  RGN.left = L.length;
  RGN.x = x;
  RGN.z = z;
  return L.map((t, i) => {
    const a = (i / L.length) * TAU + 0.5,
      e = spawn(t, x + Math.cos(a) * r, z + Math.sin(a) * r, {
        grp: RGN,
        lv: Math.max(1, P.lv + (o.dl || 0))
      });
    move(e.p, 0.4, 1.7, 0.6);
    e.p.y = H(e.p.x, e.p.z);
    e.home.copy(e.p);
    e.lk.copy(P.p);
    if (o.hot) {
      e.st = 'fight';
      e.aw = 1;
    }
    return e;
  });
}
const mob = () =>
  pick([
    ['acolyte', 'vigil', 'acolyte'],
    ['martyr', 'acolyte', 'vigil'],
    ['vigil', 'choir', 'acolyte'],
    ['glass', 'acolyte', 'acolyte']
  ]);
function startEv(k) {
  const s = k === 'raid' ? [0, 58] : spotNear(k === 'star' ? 80 : 55, k === 'star' ? 130 : 95);
  if (!s) return false;
  const [x, z] = s,
    y = H(x, z);
  EVT = { k, x, z, y, t: 0, g: new T.Group() };
  const G = EVT.g;
  scene.add(G);
  if (k === 'star') {
    EVT.fall = 1;
    EVT.from = new V3(x + rand(-160, 160), y + 260, z + rand(-160, 160));
    toast('Something is falling', 3);
    SFX.halo(P.p);
  }
  if (k === 'captive') {
    const n = P.q.resc || 0,
      d = RESC[n];
    EVT.d = d;
    const a = mkAlive(d.k, d.col);
    EVT.a = a;
    a.g.visible = true;
    a.g.position.set(x + 0.42, y, z);
    a.g.rotation.y = (PI / 2) * 0;
    G.add(
      grp(B =>
        B.at(x, y, z, 0, () => {
          B.cyl('wood', 0.1, 0.13, 3, 0, 1.4, 0, 0x6a4a30, { seg: 10 });
          B.geo('gold', new T.TorusGeometry(0.42, 0.03, 8, 30), 0, 3.1, 0, 0xffffff);
          for (let i = 0; i < 12; i++)
            B.box(
              'gold',
              0.025,
              0.26,
              0.02,
              Math.sin((i * TAU) / 12) * 0.58,
              3.1 + Math.cos((i * TAU) / 12) * 0.58,
              0,
              0xffffff,
              { ...NCO, rz: (-i * TAU) / 12 }
            );
          for (let i = 0; i < 3; i++)
            B.geo(
              'cloth',
              new T.TorusGeometry(0.19, 0.014, 6, 18).rotateX(PI / 2),
              0.14,
              0.62 + i * 0.05,
              0,
              0xb09a70
            );
        })
      )
    );
    evSpawn(mob(), x, z, 4);
    toast('You hear someone telling somebody to go to hell', 5);
    EVT.u = {
      x: x + 0.4,
      y: y + 0.8,
      z,
      r: 2.8,
      pr: 4,
      label: () => (EVT && EVT.done ? null : RGN.left > 0 ? null : 'Cut ' + d.n + ' loose'),
      use() {
        EVT.done = 1;
        SFX.swing();
        say(
          d.n,
          {
            r0: [
              'They were going to leave me out here until I agreed with them.',
              'You came from Vesper? There is somebody IN Vesper?'
            ],
            r1: [
              'I told them the sun was overrated. It did not go over well.',
              'Is there a bed? I would walk a long way for a bed.'
            ],
            r2: [
              'Forty minutes I have been singing hymns at that lot in the wrong key.',
              'I shall walk with you. I shall walk ahead of you, in fact.'
            ],
            r3: [
              'Took you long enough. I am joking. Please do not go.',
              'A town. With a roof on it. Well, now you are just showing off.'
            ]
          }[d.id],
          () => {
            P.q.resc = (P.q.resc || 0) + 1;
            P.coin += 30 + P.lv * 4;
            SFX.coin();
            gainXP(120);
            big('Vesper, population ' + popN(), d.n + ' is on the way there');
            scene.remove(EVT.a.g);
            popSign();
            const q = addSettler(d);
            q.S = d.day[0];
            q.p.set(q.S.x, wY() + 0.3, q.S.z);
            EVT.t = 1e3;
            save();
          }
        );
      }
    };
    USE.push(EVT.u);
  }
  if (k === 'still') {
    const m = AS.g.nameless.scene.clone();
    m.rotation.y = PI;
    const h = new T.Group();
    h.add(m);
    h.traverse(o => {
      if (o.isMesh) {
        o.castShadow = o.receiveShadow = true;
        o.frustumCulled = false;
        o.material = o.material.clone();
      }
    });
    G.add(h);
    Object.assign(EVT, {
      h,
      p: new V3(x, y, z),
      yaw: Math.atan2(P.p.x - x, P.p.z - z) + PI,
      hp: 9,
      mv: 0,
      sn: 0,
      near: 0
    });
    toast(
      P.q.still ? 'He is back. He has not blinked.' : 'There is a man in an iron helm, standing very still',
      5
    );
  }
  if (k === 'keeper') {
    const m = AS.g.reaper.scene.clone(),
      h = new T.Group();
    m.rotation.y = PI;
    h.add(m);
    h.traverse(o => {
      if (o.isMesh) {
        o.castShadow = o.receiveShadow = true;
        o.frustumCulled = false;
      }
    });
    h.position.set(x, y + 0.2, z);
    G.add(h);
    EVT.h = h;
    EVT.yaw = 0;
    EVT.l = { x, y: y + 1.7, z, r: 6, cold: 1 };
    LAMPS.push(EVT.l);
    EVT.u = {
      x,
      y: y + 1.4,
      z,
      r: 3.6,
      pr: 4,
      label: () => (EVT && !EVT.done ? 'Speak to the hourkeeper' : null),
      use: keeperTalk
    };
    USE.push(EVT.u);
    tone(110, 2.4, 0.12, 'sine', 104);
    toast(
      P.q.keep
        ? 'The sand is running up again'
        : 'Somebody is out there with an hourglass. The sand in it is running up.',
      5
    );
  }
  if (k === 'duel') {
    const a = mkAlive('man', 0x2a2830);
    EVT.a = a;
    a.g.visible = true;
    a.g.position.set(x, y, z);
    const gm = gunModel('revolver', 2);
    gm.traverse(m => {
      if (m.isMesh) m.castShadow = true;
    });
    gm.visible = false;
    a.g.add(gm);
    EVT.gm = gm;
    EVT.u = {
      x,
      y: y + 1.3,
      z,
      r: 3.4,
      pr: 3,
      label: () => (DU || (EVT && EVT.done) ? null : 'Talk to the man in the road'),
      use() {
        say(
          'The Punctual Man',
          P.q.dl
            ? ['Again? Good. I had nothing until sundown, and you know how that goes.']
            : [
                'I have been standing here since ten past four, waiting for somebody to be quick.',
                'Fourteen paces. When the bell goes, and not before. Before is rude.'
              ],
          () =>
            choose(
              'The Punctual Man',
              'Wait for the bell. Then shoot, before he does.',
              [
                {
                  t: 'Stand and wait for the bell',
                  d: 'He has never been early. He has never been late.',
                  fn: duelGo
                },
                { t: 'Not today', d: 'It is always today.', fn() {} }
              ],
              { close: 1 }
            )
        );
      }
    };
    USE.push(EVT.u);
    toast('A man is standing in the open, checking his watch', 5);
  }
  if (k === 'raid') {
    P.q.raidT = P.time + rand(620, 840);
    const L = [
      'acolyte',
      'vigil',
      'acolyte',
      'martyr',
      'acolyte',
      ...(P.nails > 0 ? ['glass'] : []),
      ...(P.nails > 1 ? ['choir', 'vigil'] : [])
    ];
    const n = Math.random() < 0.5;
    EVT.x = 0;
    EVT.z = n ? -46 : 62;
    evSpawn(L, EVT.x, EVT.z, 4, { hot: inTown(75) });
    SFX.bell(1);
    setTimeout(() => SFX.bell(0.8), 900);
    setTimeout(() => SFX.bell(0.8), 1800);
    big('Vesper is under attack', 'They have come for the lamps');
  }
  return true;
}
function keeperTalk() {
  const e = EVT,
    go = (big1, sub) => {
      e.done = 1;
      e.t = Math.max(e.t, 994);
      SFX.bell(0.8);
      big(big1, sub);
      gainXP(60);
      save();
    },
    c = 60 + 15 * P.lv,
    b = 110 + 14 * P.lv;
  P.q.keep = (P.q.keep || 0) + 1;
  say(
    'The hourkeeper',
    P.q.keep > 1
      ? ['You are later than last time. You are also earlier.']
      : [
          'Do not get up. You did get up. That is why I came to look.',
          'Forty years of Thursday have gone somewhere. I have been keeping them. They are heavy.'
        ],
    () =>
      choose(
        'The hourkeeper',
        'He holds the glass out. You may touch it once.',
        [
          {
            t: 'Sell him an hour',
            d: 'He takes 10 health from you for good, and pays well for it.',
            tag: '+' + b + ' coin',
            dis: P.max <= 70,
            fn() {
              P.max -= 10;
              P.hp = Math.min(P.hp, P.max);
              P.coin += b;
              SFX.coin();
              go('An hour lighter', 'You will not know which one');
            }
          },
          {
            t: 'Buy one back',
            d: 'An hour you already had: full health, full water, every pouch full.',
            tag: c + ' coin',
            dis: P.coin < c,
            fn() {
              P.coin -= c;
              heal(999);
              P.water = 100;
              P.can = P.cans;
              P.psn = 0;
              for (const k in AMMO) P.ammo[k] = AMMO[k][2];
              go('An hour ago', 'You feel exactly as you did');
            }
          },
          {
            t: 'Give him a sunstone',
            d: 'He puts it in the glass, and turns it over. An omen for you.',
            tag: P.bag.sun ? 'You have ' + P.bag.sun : 'You have none',
            dis: !P.bag.sun,
            fn() {
              takeN('sun');
              omens++;
              go('The glass turns', 'Something has been decided');
            }
          }
        ],
        { close: 1 }
      )
  );
}
function duelGo() {
  if (!EVT) return;
  const e = EVT,
    yaw = Math.atan2(P.p.x - e.x, P.p.z - e.z);
  let x = e.x + Math.sin(yaw) * 12.6,
    z = e.z + Math.cos(yaw) * 12.6;
  P.black = 0.8;
  P.p.set(x, H(x, z) + 0.05, z);
  P.v.set(0, 0, 0);
  P.yaw = yaw;
  P.pitch = 0;
  e.a.g.rotation.y = yaw + PI;
  let gi = P.guns.findIndex(g => g.t === 'revolver');
  if (gi >= 0 && gi !== P.cur) {
    P.cur = gi;
    setGun();
  }
  DU = { t: 0, go: rand(2.6, 5.8), st: 0, x, z, re: Math.max(0.62, 1.05 - 0.035 * P.lv) };
}
function updDuel(dt) {
  const e = EVT;
  if (!DU) return;
  if (!e || P.dead) {
    DU = null;
    return;
  }
  P.p.x = DU.x;
  P.p.z = DU.z;
  P.v.x = P.v.z = 0;
  DU.t += dt;
  const f = inp.fire && !DU.f0;
  DU.f0 = inp.fire;
  if (DU.st === 0) {
    if (f && DU.t > 0.5) {
      DU = null;
      SFX.gun && 0;
      hurtP(28, e.a.g.position);
      flash(chestOf(e.a.g), 40);
      noiseHit(0.3, 500, 0.5, 'lowpass', 1, 0.4);
      toast('Early. He looks at you the way a teacher would.', 5);
      return;
    }
    if (DU.t > DU.go) {
      DU.st = 1;
      DU.t = 0;
      SFX.bell(1);
      e.gm.visible = true;
    }
  } else if (DU.st === 1) {
    if (f) {
      const g = e.a.g.position,
        d = new V3(g.x - cam.position.x, g.y + 1.15 - cam.position.y, g.z - cam.position.z).normalize(),
        k = d.dot(cam.getWorldDirection(new V3()));
      flash(cam.position.clone().addScaledVector(d, 0.8), 40);
      noiseHit(0.3, 700, 0.6, 'lowpass', 1, 0.5);
      tone(120, 0.2, 0.4, 'square', 50);
      VS_.kick += 0.12;
      if (k > 0.9972) {
        const ms = Math.round(DU.t * 1000);
        DU = null;
        e.done = 1;
        e.won = 1;
        P.q.dl = (P.q.dl || 0) + 1;
        gainXP(150);
        big(ms + ' milliseconds', 'He sits down in the road and starts to laugh');
        setTimeout(() => {
          if (!EVT || EVT.k !== 'duel') return;
          const p = new V3(e.x, e.y + 1.2, e.z);
          if (!P.q.duel) {
            P.q.duel = 1;
            dropItem('gun', p, { gun: relic('punctual', P.lv + 1) });
          } else dropItem('gun', p, { gun: rollGun(2.4) });
          dropCoins(p, 50 + 10 * P.lv);
          SFX.pick(4);
          save();
        }, 1500);
        return;
      }
      toast('Wide', 1);
    }
    if (DU.t > DU.re) {
      DU = null;
      hurtP(40, e.a.g.position);
      flash(chestOf(e.a.g), 40);
      noiseHit(0.3, 500, 0.5, 'lowpass', 1, 0.4);
      toast('Late. "Close," he says, kindly. Try him again.', 5);
      e.gm.visible = false;
    }
  }
}
const chestOf = g => new V3(g.position.x, g.position.y + 1.3, g.position.z);
function endEv() {
  const e = EVT;
  if (!e) return;
  scene.remove(e.g);
  if (e.a) scene.remove(e.a.g);
  if (e.l) {
    const i = LAMPS.indexOf(e.l);
    if (i >= 0) LAMPS.splice(i, 1);
  }
  if (e.u) {
    const i = USE.indexOf(e.u);
    if (i >= 0) USE.splice(i, 1);
  }
  for (const q of [...E]) if (q.grp === RGN && !q.dead) removeE(q);
  RGN.left = 0;
  EVT = null;
  DU = null;
  evT = rand(75, 140);
}
function updEvents(dt, t) {
  updDuel(dt);
  updPed(dt, t);
  if (UG || BOSS || SG_ || TRN || CUT) return;
  if (!EVT) {
    evT -= dt;
    if (evT < 0 && P.stage >= 4 && !P.dead && !ov) {
      const fight = E.some(e => !e.dead && e.st === 'fight');
      if (fight) {
        evT = 12;
        return;
      }
      if (freeT() && (P.q.raidT || 0) < P.time && inTown(130) && nBuilt() > 0 && !P.ride) {
        startEv('raid');
        return;
      }
      if (inTown(95)) {
        evT = 20;
        return;
      }
      const o = ['star', 'duel', 'star', 'still'];
      if ((P.q.resc || 0) < 4) o.push('captive', 'captive');
      if (SUN.night > 0.5) o.push('keeper', 'keeper', 'keeper');
      else if (P.nails > 0) o.push('keeper');
      if (P.q.lev === o[0]) o.shift();
      const k = pick(o);
      if (startEv(k)) P.q.lev = k;
      else evT = 8;
    }
    return;
  }
  const e = EVT;
  e.t += dt;
  const d = Math.hypot(P.p.x - e.x, P.p.z - e.z);
  if (e.k === 'star') {
    if (e.fall) {
      const k = Math.min(1, e.t / 3.4),
        p = _w.copy(e.from).lerp(_v3a.set(e.x, e.y, e.z), k * k);
      for (let i = 0; i < 5; i++)
        part(
          p.x + rand(-1, 1),
          p.y + rand(-1, 1),
          p.z + rand(-1, 1),
          rand(-1, 1),
          rand(0, 2),
          rand(-1, 1),
          2.4,
          1.6,
          [5, 3, 1.1],
          { add: 1 }
        );
      if (k >= 1) {
        e.fall = 0;
        SFX.boom(e);
        shake = Math.max(shake, 1 - d / 160);
        flash(new V3(e.x, e.y + 3, e.z), 900, 0xffc070, 0.5);
        burst(new V3(e.x, e.y + 0.5, e.z), 70, 14, 2.4, 1.4, DUST, { up: 6, g: 8, a: 0.8, gr: 1.2 });
        burst(new V3(e.x, e.y + 1, e.z), 50, 12, 1.6, 0.2, GOLDP, { add: 1, g: 8 });
        e.g.add(
          grp(B =>
            B.at(e.x, e.y, e.z, 0, () => {
              B.geo('mound', moundG, 0, -0.12, 0, 0x3a2a22, { sx: 2.8, sy: 0.5, sz: 2.8 });
              B.geo('glow', new T.IcosahedronGeometry(0.55, 0), 0, 0.75, 0, 0xffb050);
              for (let i = 0; i < 9; i++)
                B.geo(
                  'rock',
                  new T.IcosahedronGeometry(0.34, 0),
                  Math.cos(i * 0.7) * 1.7,
                  0.12,
                  Math.sin(i * 0.7) * 1.7,
                  0x2a2220,
                  { ry: i, s: 0.6 + hsh(i, 3) }
                );
            })
          )
        );
        e.l = { x: e.x, y: e.y + 1.4, z: e.z, r: 14, fire: 1 };
        LAMPS.push(e.l);
        e.u = {
          x: e.x,
          y: e.y + 0.8,
          z: e.z,
          r: 3,
          pr: 4,
          label: () => (EVT && !EVT.done ? 'Break open the fallen star' : null),
          use() {
            e.done = 1;
            SFX.halo(P.p);
            SFX.boom(e);
            const p = new V3(e.x, e.y + 1.3, e.z);
            dropMat('sun', 3, p);
            dropMat('glass', 2, p);
            dropItem('gun', p, { gun: rollGun(1.9) });
            burst(p, 60, 7, 1.4, 0.14, GOLDP, { add: 1, g: 8 });
            gainXP(70);
            e.g.visible = false;
            e.t = 1e3;
          }
        };
        USE.push(e.u);
        toast('A fallen star. You will not be the only one who saw it.', 5);
        evSpawn(mob(), e.x + rand(-26, 26), e.z + rand(-26, 26), 3);
      }
    } else if (Math.random() < dt * 9 && d < 150 && !e.done)
      part(e.x, e.y + 1.4, e.z, rand(-0.3, 0.3), rand(2, 3.4), rand(-0.3, 0.3), 6, 1.1, [1.6, 0.8, 0.35], {
        a: 0.5,
        gr: 1.8,
        add: 1
      });
  }
  if (e.k === 'captive' && e.a) {
    e.a.g.rotation.y = RGN.left > 0 ? PI / 2 : Math.atan2(P.p.x - e.x, P.p.z - e.z) + PI;
    e.a.per.loco(
      0,
      dt,
      ov === 'say' && d < 5 ? (e.a.fem ? 'ftalk' : 'talk') : RGN.left > 0 ? 'sit2' : 'idle',
      0,
      { fem: e.a.fem }
    );
  }
  if (e.k === 'duel') {
    const g = e.a.g;
    if (!DU && d < 20 && !e.won)
      g.rotation.y += angD(Math.atan2(P.p.x - e.x, P.p.z - e.z) + PI, g.rotation.y) * Math.min(1, dt * 3);
    e.a.per.loco(0, dt, e.won ? 'sit2' : ov === 'say' && d < 6 ? 'talk' : 'idle', 0, {});
    if (e.gm.visible) {
      const h = e.a.per.pos('R_Hand', new V3());
      g.updateMatrixWorld(true);
      const B = e.a.per.b;
      point(B.R_UpperArm, B.R_Forearm, new V3(P.p.x - e.x, 0, P.p.z - e.z).normalize(), 1);
      e.a.per.pos('R_Hand', h);
      e.gm.position.copy(g.worldToLocal(h));
      e.gm.rotation.set(0, 0, 0);
    }
    if (e.won && e.t < 900) {
      e.w2 = (e.w2 || 0) + dt;
      if (e.w2 > 25) e.t = 1e3;
    }
  }
  if (e.k === 'keeper') {
    const h = e.h,
      go = e.done ? 1 : 0;
    e.yaw += angD(Math.atan2(P.p.x - e.x, P.p.z - e.z) + PI, e.yaw) * Math.min(1, dt * 1.6);
    h.rotation.y = e.yaw;
    h.position.y = e.y + 0.22 + Math.sin(t * 0.9) * 0.07 + (go ? (e.gy = (e.gy || 0) + dt * 0.35) : 0);
    h.rotation.z = Math.sin(t * 0.6) * 0.015;
    if (e.l) e.l.y = h.position.y + 1.6;
    const gx = e.x - Math.sin(e.yaw) * 0.38,
      gz = e.z - Math.cos(e.yaw) * 0.38;
    if (d < 70) {
      if (Math.random() < dt * 16)
        part(
          gx + rand(-0.05, 0.05),
          h.position.y + 1.35,
          gz + rand(-0.05, 0.05),
          0,
          rand(0.25, 0.6),
          0,
          0.9,
          0.025,
          [4, 2.6, 0.9],
          { add: 1 }
        );
      if (Math.random() < dt * (go ? 70 : 10))
        part(
          e.x + rand(-0.6, 0.6),
          e.y + rand(0, go ? 2.2 : 0.3),
          e.z + rand(-0.6, 0.6),
          rand(-0.2, 0.2),
          rand(0.1, go ? 1.4 : 0.3),
          rand(-0.2, 0.2),
          1.8,
          0.35,
          [0.1, 0.09, 0.12],
          { a: 0.5, gr: 1.6 }
        );
    }
    if (go && (e.gy || 0) > 1.9) {
      h.visible = false;
      e.t = 1e3;
    }
  }
  if (e.k === 'still' && !e.done) updStill(e, dt);
  if (e.k === 'raid') {
    if (RGN.left <= 0 && e.t > 2 && !e.done) {
      e.done = 1;
      big('They will think twice', 'Vesper holds');
      P.coin += 40 + P.lv * 8;
      SFX.coin();
      gainXP(120);
      for (const n of TF) n.ch = 6;
      for (let i = 0; i < 5; i++) give(pick(['scrap', 'cloth', 'powder', 'glass', 'resin', 'wood']), 2, 1);
      toast('The town gives you what it can spare. Coin and materials.', 6);
      e.t = 1e3;
      save();
    } else if (inTown(75))
      for (const q of E)
        if (q.grp === RGN && !q.dead && q.st === 'idle') {
          q.st = 'fight';
          q.aw = 1;
          q.lk.copy(P.p);
        }
  }
  if (
    (e.k === 'still' && !e.done && (e.t > 200 || P.p.distanceTo(e.p) > 150)) ||
    (e.k !== 'raid' && e.k !== 'still' && d > 210) ||
    (e.k === 'raid' && (d > 230 || (e.t > 420 && e.t < 900))) ||
    (e.t >= 1000 && !ov && !(e.t < 1006))
  )
    endEv();
}
const _v3a = new V3();
/* the Nameless: he only moves when nobody is looking. Bullets ring off him in the light, like everything else out here */
function updStill(e, dt) {
  const p = e.p,
    dx = P.p.x - p.x,
    dz = P.p.z - p.z,
    d = Math.hypot(dx, dz),
    c = _v3a.set(p.x, p.y + 1.1, p.z),
    f = cam.getWorldDirection(new V3()),
    v = c.clone().sub(cam.position),
    l = v.length() || 1,
    ang = v.multiplyScalar(1 / l).dot(f),
    half = Math.atan(Math.tan((cam.fov * D2R) / 2) * Math.hypot(1, W / Hh)) + 0.1;
  const inV = ang > Math.cos(half) && !P.black,
    seen =
      inV &&
      (l < 2.6 ||
        los(c.clone(), cam.position) ||
        los(new V3(p.x, p.y + 1.8, p.z), cam.position) ||
        los(new V3(p.x, p.y + 0.4, p.z), cam.position));
  if (!seen && !P.dead && !ov) {
    e.mv += dt;
    if (e.mv > 0.18) {
      const sp = (d > 30 ? 9 : 6.4) * (P.ride ? 1.3 : 1);
      let x = P.p.x,
        z = P.p.z;
      e.rn = (e.rn || 0) - dt;
      if (e.rn < 0) {
        e.rn = 1;
        e.rt = UG || clearW(p.x, p.z, x, z, 0.3) ? null : route(p.x, p.z, x, z);
      }
      if (e.rt && e.rt.length) {
        while (e.rt.length > 1 && Math.hypot(e.rt[0][0] - p.x, e.rt[0][1] - p.z) < 0.7) e.rt.shift();
        [x, z] = e.rt[0];
      }
      const ax = x - p.x,
        az = z - p.z,
        k = Math.hypot(ax, az) || 1;
      p.x += (ax / k) * sp * dt;
      p.z += (az / k) * sp * dt;
      move(p, 0.4, 1.8, 0.6);
      p.y = Math.max(H(p.x, p.z), p.y - 6 * dt);
      e.yaw = Math.atan2(P.p.x - p.x, P.p.z - p.z) + PI;
      if ((e.st_ = (e.st_ || 0) - dt) < 0) {
        e.st_ = 0.42;
        snAt(p, () => {
          SFX.step(false);
          noiseHit(0.06, 2600, vol3(p) * 0.12, 'bandpass', 5, 0.4);
        });
      }
    }
    if (d < 1.45) {
      hurtP(30 + P.lv * 1.5, p);
      SFX.clang();
      noiseHit(0.2, 900, 0.5, 'bandpass', 2, 0.4);
      e.near++;
      const s = spotNear(26, 38);
      if (s) {
        p.set(s[0], H(...s), s[1]);
      } else {
        p.x -= dx * 14;
        p.z -= dz * 14;
        p.y = H(p.x, p.z);
      }
      e.yaw = Math.atan2(P.p.x - p.x, P.p.z - p.z) + PI;
      if (e.near === 1) toast('He only walks when you are not looking. Keep your eyes on him.', 6);
    }
  } else {
    if (e.mv > 0.6 && e.sn < 3) {
      e.sn++;
      tone(92, 1.1, 0.16, 'sine', 70);
      if (e.sn === 1 && d < 60) toast('He was not that close before', 3);
    }
    e.mv = 0;
  }
  e.sh = shaded(p.x, p.y + 1.2, p.z) || SUN.night > 0.5;
  e.fl = Math.max(0, (e.fl || 0) - dt * 5);
  e.x = p.x;
  e.z = p.z;
  e.h.position.copy(p);
  e.h.rotation.y = e.yaw;
  e.h.traverse(o => {
    if (o.isMesh) o.material.color.setScalar(e.sh ? 0.62 : 1);
  });
}
function hitStill(o, d, mx) {
  const e = EVT;
  if (!e || e.k !== 'still' || e.done) return null;
  const x = e.p.x - o.x,
    z = e.p.z - o.z,
    k = (x * d.x + z * d.z) / (d.x * d.x + d.z * d.z || 1);
  if (k < 0 || k > mx) return null;
  const px = o.x + d.x * k - e.p.x,
    pz = o.z + d.z * k - e.p.z,
    y = o.y + d.y * k - e.p.y;
  return px * px + pz * pz < 0.13 && y > 0 && y < 1.95 ? { t: k, still: 1 } : null;
}
function woundStill(D, at) {
  const e = EVT;
  SFX.tink(at);
  if (!e.sh) {
    burst(at, 16, 5, 0.4, 0.025, [4, 3, 1.4], { add: 1, g: 9 });
    HM = 1;
    HMk = 1;
    if (!e.w) {
      e.w = 1;
      toast('It rings off him. He is standing in the sun.', 4);
    }
    return;
  }
  HM = 1;
  HMk = 2;
  e.hp -= D / (26 * (1 + 0.12 * (P.lv - 1)));
  burst(at, 18, 4, 0.7, 0.05, [0.25, 0.22, 0.2], { g: 9 });
  tone(160, 0.3, 0.25, 'triangle', 80);
  if (e.hp <= 0) {
    e.done = 1;
    e.t = 1e3;
    HMk = 3;
    const p = e.p.clone().setY(e.p.y + 1.2);
    SFX.boom(p);
    burst(p, 70, 6, 1.6, 0.22, [0.3, 0.28, 0.26], { g: 7, gr: 1.2 });
    burst(p, 40, 5, 1.2, 0.1, GOLDP, { add: 1, g: 6 });
    e.h.visible = false;
    dropCoins(p, 70 + 14 * P.lv);
    dropItem('gun', p, { gun: P.q.still ? rollGun(2.8) : relic('nameless', P.lv + 1) });
    P.q.still = (P.q.still || 0) + 1;
    gainXP(200);
    big('The Nameless', 'The helm was empty');
    save();
  }
}
RELICS.nameless = {
  t: 'shotgun',
  name: 'Look Away',
  a: ['eclipse', 'tide'],
  f: 'It was in the helm, wrapped in a cloth, still loaded.'
};
/* the peddler and his camel */
const PSTK = [
  ['Two sunstones', 'They were in the camel. Do not ask.', 70, () => give('sun', 2, 1), () => room('sun', 2)],
  [
    'A treasure map',
    'Drawn by a man who was sure.',
    55,
    () => {
      const i = TMAPS.map((_, i) => i).find(i => !P.maps.includes(i));
      if (i === undefined) {
        P.coin += 55;
        toast('He has sold you all of them already. He gives the coin back.');
      } else giveMap(i);
    },
    () => 1
  ],
  ['Three sticks of dynamite', 'Slightly damp.', 36, () => give('dyn', 3, 1), () => room('dyn', 3)],
  [
    'A gun with a past',
    'It is not saying which.',
    0,
    () => dropItem('gun', new V3(P.p.x, P.p.y + 1.3, P.p.z), { gun: rollGun(2.5, P.lv + 1) }),
    () => 1
  ],
  ['Bundle of timber', 'Eight good lengths.', 24, () => give('wood', 8, 1), () => room('wood', 8)],
  ['A bag of ironmongery', 'Ten pounds of hinge.', 26, () => give('scrap', 10, 1), () => room('scrap', 10)],
  [
    'Window glass and oil',
    'Three and three.',
    28,
    () => {
      give('glass', 3, 1);
      give('resin', 3, 1);
    },
    () => room('glass', 3)
  ],
  ['Hides', 'He says goat.', 30, () => give('hide', 3, 1), () => room('hide', 3)]
];
function mkPed() {
  const a = mkAlive('pim', 0x5a3a6a),
    m = new Beast('camel', {});
  m.g.add(
    grp(B => {
      B.geo(
        'cloth',
        new T.CylinderGeometry(0.36, 0.36, 0.62, 24, 1, true, -1.75, 3.5).rotateX(-PI / 2),
        0,
        1.62,
        -0.08,
        0x7a2a30,
        { sy: 1.94 }
      );
      for (const s of [-1, 1]) {
        B.box('leather', 0.2, 0.48, 0.62, s * 0.47, 1.42, -0.06, 0x7a5030, NCO);
        B.box('leather', 0.215, 0.16, 0.64, s * 0.475, 1.62, -0.06, 0x5a3820, NCO);
        for (const z of [-0.2, 0.1]) B.box('leather', 0.225, 0.5, 0.045, s * 0.475, 1.42, z, 0x3a2416, NCO);
        B.cyl('cloth', 0.115, 0.115, 0.78, s * 0.45, 1.8, -0.06, [0x3a6a6a, 0xb89040][s > 0 ? 1 : 0], {
          rx: PI / 2,
          seg: 14
        });
      }
      B.geo('gold', SPH, 0, 1.3, -0.98, 0xffffff, { s: 0.05 });
    })
  );
  m.g.visible = false;
  PED = { a, m, p: new V3(0, 0, 0), i: 3, yaw: 0, stk: [], rt: 0, d: -1 };
  const q = PATH[3];
  PED.p.set(q[0] + 20, 0, q[1]);
  PED.u = {
    x: 0,
    y: 0,
    z: 0,
    r: 3.2,
    pr: 3,
    label: () => (PED.a.g.visible ? 'Trade with the peddler' : null),
    use() {
      say(
        'The peddler',
        [
          pick([
            'Everything on the camel is for sale. The camel is thinking about it.',
            'I sell to everybody. It is the only way to stay out of politics.',
            'You again. Or somebody dressed as you.'
          ])
        ],
        pedShop
      );
    }
  };
  USE.push(PED.u);
}
function pedShop() {
  if (P.time > PED.rt) {
    PED.rt = P.time + 420;
    PED.stk = [...PSTK].sort(() => Math.random() - 0.5).slice(0, 4);
  }
  choose(
    'The peddler',
    `You have ${P.coin} coin.`,
    PED.stk.map(q => {
      const c = q[2] || 90 + P.lv * 16;
      return {
        t: q[0],
        d: q[1],
        tag: q.s ? 'Sold' : c + ' coin',
        dis: q.s || P.coin < c || !q[4](),
        fn() {
          P.coin -= c;
          SFX.coin();
          q[3]();
          PED.stk = PED.stk.map(z => (z === q ? Object.assign([...q], { s: 1 }) : z));
          save();
          pedShop();
        }
      };
    }),
    { close: 1 }
  );
}
function updPed(dt, t) {
  const D = PED;
  if (!D) return;
  const d = Math.hypot(P.p.x - D.p.x, P.p.z - D.p.z),
    v = d < 130 && !UG && P.stage >= 4;
  D.a.g.visible = D.m.g.visible = v;
  const w = PATH[D.i],
    x = w[0] - D.p.x,
    z = w[1] - D.p.z,
    l = Math.hypot(x, z),
    near = d < 8 || E.some(e => !e.dead && e.st === 'fight' && e.p.distanceTo(D.p) < 30);
  if (l < 4) D.i = (D.i + PATH.length - 1) % PATH.length;
  const sp = near ? 0 : 1.05;
  D.sp = damp(D.sp || 0, sp, 4, dt);
  if (l > 0.1) {
    D.p.x += (x / l) * D.sp * dt;
    D.p.z += (z / l) * D.sp * dt;
  }
  if (!v) return;
  D.p.y = H(D.p.x, D.p.z);
  const ty = near && d < 8 ? Math.atan2(-(P.p.x - D.p.x), -(P.p.z - D.p.z)) : Math.atan2(-x, -z);
  D.yaw += clamp(angD(ty, D.yaw), -2.4 * dt, 2.4 * dt);
  D.cy = (D.cy ?? D.yaw) + clamp(angD(Math.atan2(-x, -z), D.cy ?? D.yaw), -1.5 * dt, 1.5 * dt);
  D.a.g.position.copy(D.p);
  D.a.g.rotation.y = D.yaw;
  D.a.per.loco(D.sp, dt, ov === 'say' && d < 6 ? 'talk' : 'idle', 0, {});
  const cx = D.p.x + Math.sin(D.cy) * 2.6 + Math.cos(D.cy) * 0.5,
    cz = D.p.z + Math.cos(D.cy) * 2.6 - Math.sin(D.cy) * 0.5;
  D.m.g.position.set(cx, H(cx, cz), cz);
  D.m.g.rotation.set(0, D.cy, 0);
  D.m.pose(dt, t, { sp: D.sp, look: 0 });
  D.u.x = D.p.x;
  D.u.y = D.p.y + 1.2;
  D.u.z = D.p.z;
  if (D.sp > 0.5 && d < 40 && Math.random() < dt * 1.4)
    snAt(D.p, () => tone(2300, 0.5, vol3(D.p) * 0.05, 'sine', 2290));
}
/* three animals with names */
const LEG = {
  stag: {
    t: 'deer',
    n: 'The White Stag',
    x: 262,
    z: -118,
    s: 1.38,
    col: 0xffffff,
    hp: 330,
    m: { hide: 4, meat: 4 },
    r() {
      P.q.spd = 1;
      return 'You run a little faster, for keeps';
    }
  },
  gran: {
    t: 'coyote',
    n: 'Grandmother',
    x: 92,
    z: -206,
    s: 1.72,
    col: 0x5a5450,
    hp: 520,
    m: { hide: 3, bone: 5 },
    r() {
      P.max += 20;
      heal(999);
      return '+20 health, for keeps';
    }
  },
  camel: {
    t: 'camel',
    n: 'Old Grudge',
    x: -176,
    z: 214,
    s: 1.16,
    col: 0xd8a878,
    hp: 640,
    m: { hide: 5, meat: 5 },
    r() {
      dropMat('sun', 5, P.p.clone().setY(P.p.y + 1.4));
      dropCoins(P.p.clone().setY(P.p.y + 1.4), 140);
      return 'The saddlebag was not empty';
    }
  }
};
function legends() {
  for (const k in LEG) {
    const q = LEG[k];
    if (P.q['lg_' + k]) continue;
    const h = { t: q.t, x: q.x, z: q.z, al: 0, lone: 1 },
      a = mkBeast(q.t, q.x, q.z, h, 0);
    a.D = a.m.D = Object.assign({}, FAUNA[q.t], {
      hp: q.hp,
      s: FAUNA[q.t].s * q.s,
      scare: q.t === 'deer' ? 30 : FAUNA[q.t].scare,
      run: FAUNA[q.t].run * 1.08,
      skin: 'Skin ' + q.n,
      n: q.n,
      drop: Object.fromEntries(Object.entries(q.m).map(([i, n]) => [i, [n, n]]))
    });
    a.m.rig.scale.setScalar(a.D.s);
    a.m.mesh.forEach(m => {
      m.material = m.material.clone();
      m.material.color.set(q.col);
      if (k === 'stag') {
        m.material.emissive = new T.Color(0.3, 0.27, 0.22);
        m.material.emissiveMap = m.material.map;
      }
    });
    a.hp = q.hp;
    a.leg = k;
    q.a = a;
  }
}
function legSkin(a) {
  const q = LEG[a.leg];
  P.q['lg_' + a.leg] = 1;
  a.leg = null;
  big(q.n, q.r());
  SFX.bell(0.7);
  gainXP(220);
  save();
}
let popM = null;
function popSign() {
  if (!freeT()) return;
  const n = popN();
  if (popM && popM.userData.n === n) return;
  if (popM) scene.remove(popM);
  const B = new Batch();
  B.y = wY();
  popM = sign(B, 'pop. 0  ' + n, 2.2, 0.62, -7, 1.86, 72.05, { bg: '#c9b48a', fg: '#3a2214' });
  popM.userData.n = n;
}
let WG = null;
function wallGun() {
  const p = hW('sal', -2.6, -6.2),
    g = gunModel('flintlock', 3);
  g.position.set(p[0], wY() + 0.28 + 2.52, p[1]);
  g.rotation.set(0, PI, 0);
  g.rotateY(0);
  WG = g;
  g.traverse(m => {
    if (m.isMesh) m.castShadow = true;
  });
  g.position.x += 0.1;
  g.position.z += -0.35;
  scene.add(g);
  const q = hW('sal', -2.6, -5.1);
  USE.push({
    x: q[0],
    y: wY() + 1.9,
    z: q[1],
    r: 2.6,
    pr: 2,
    label: () => (P.q.wg ? null : freeT() ? 'Take the rifle down from over the bar' : null),
    use() {
      P.q.wg = 1;
      g.visible = false;
      SFX.pick(3);
      dropItem('gun', new V3(q[0], wY() + 1.6, q[1]), {
        gun: mkGun('flintlock', P.lv + 1, 3, {
          name: 'Grandfather',
          f: 'Hung over that bar since before there was a bar.'
        })
      });
      say(
        'Gus',
        ["That was my grandfather's. One shot. He said if you need two, you should have stayed home."],
        () => save()
      );
    }
  });
}
/* two rings of stones that are the same ring of stones */
const GATES = [];
function gates() {
  for (const [x, z] of [
    [92, 66],
    [-118, -66]
  ]) {
    const y = H(x, z);
    const g = new T.Group();
    for (const [ge, m] of propParts('gate')) {
      const o = new T.Mesh(ge, m);
      o.castShadow = o.receiveShadow = true;
      g.add(o);
    }
    g.position.set(x, y - 0.12, z);
    scene.add(g);
    addCol(x, y + 0.12, z, 1.75, 0.28, 1.75, 0, { sh: false });
    addCol(x, y + 0.12, z, 1.75, 0.28, 1.75, PI / 4, { sh: false });
    GATES.push({ x, y: y + 0.4, z, t: 0, l: { x, y: y + 1.3, z, r: 9, i: 0, w: 1 } });
  }
}
let gCD = 0;
function updGates(dt) {
  gCD -= dt;
  for (let i = 0; i < GATES.length; i++) {
    const q = GATES[i],
      d = Math.hypot(P.p.x - q.x, P.p.z - q.z);
    if (UG || d > 70) continue;
    if (Math.random() < dt * 16) {
      const a = rand(TAU),
        r = rand(0.3, 1.9);
      part(
        q.x + Math.cos(a) * r,
        q.y + 0.1,
        q.z + Math.sin(a) * r,
        0,
        rand(0.4, 1.5),
        0,
        1.6,
        0.06,
        [0.4, 1.9, 2.1],
        { add: 1 }
      );
    }
    if (d < 1.5 && gCD < 0 && !ov && !P.dead && P.p.y > q.y - 0.5) {
      q.t += dt;
      for (let k = 0; k < 3; k++) {
        const a = TIME * 5 + k * 2.1,
          r = 1.7 * (1 - q.t / 2);
        part(
          q.x + Math.cos(a) * r,
          q.y + q.t * 1.1,
          q.z + Math.sin(a) * r,
          0,
          0.6,
          0,
          0.7,
          0.12,
          [0.6, 2.6, 2.8],
          { add: 1 }
        );
      }
      if (!q.on) {
        q.on = 1;
        tone(196, 1.9, 0.14, 'sine', 392);
        toast(P.q.gate ? 'Hold still' : 'The stones begin to hum. Step off if you would rather not.', 2);
      }
      if (q.t > 1.9) {
        const o = GATES[1 - i];
        q.t = 0;
        q.on = 0;
        gCD = 4;
        P.black = 1.1;
        SFX.halo(P.p);
        SFX.bell(0.4);
        const R = P.ride;
        if (R) dismount();
        P.p.set(o.x, o.y + 0.1, o.z);
        P.v.set(0, 0, 0);
        if (!P.q.gate) {
          P.q.gate = 1;
          gainXP(60);
          setTimeout(() => big('Same stones, other place', 'It does not seem to mind which'), 700);
        }
        save();
      }
    } else {
      q.t = 0;
      q.on = 0;
    }
  }
}
function townInit() {
  gates();
  wallGun();
  for (const d of SETTLERS()) addSettler(d);
  keeps();
  mkDog();
  crows();
  mkPed();
}
function townLoad() {
  for (const k in PRJ) if (P.q['b_' + k]) raise(k);
  for (let i = 0; i < (P.q.resc || 0) && i < 4; i++)
    if (!TF.some(n => n.id === RESC[i].id)) addSettler(RESC[i]);
  legends();
  if (P.nails > 0) P.q.free = 1;
  popSign();
  if (WG) WG.visible = !P.q.wg;
}
