/* ---------- things you carry ---------- */
// k: what it is. m material, u use it, t throw it, w wear it, p put it down
const IC = {
  cloth: 'M4 6h16v9q-4 3-8 0t-8 0zM4 10h16',
  scrap: 'M5 18l3-9 5 2 4-6 3 5-4 8zM8 9l3 5',
  wood: 'M4 15l12-9 4 3-12 9zM4 15v3l4 3M8 18v3',
  hide: 'M7 4q5 3 10 0l3 6-3 2 2 8q-7-3-14 0l2-8-3-2z',
  bone: 'M6 6a2 2 0 1 1 3 2l7 7a2 2 0 1 1-1 3 2 2 0 1 1-3-2L5 9a2 2 0 1 1 1-3z',
  sage: 'M12 21V8M12 12q-6 0-6-6 6 0 6 6zM12 15q6 0 6-6-6 0-6 6z',
  fruit: 'M12 7q7 0 7 7t-7 7-7-7 7-7zM12 7V3M9 4l3 3 3-3',
  meat: 'M5 14q0-9 9-9 6 0 5 6-1 5-7 5l-2 4-4-3z',
  powder: 'M7 9h10l2 11H5zM9 9q3-5 6 0',
  glass: 'M10 3h4v5l3 4v8H7v-8l3-4z',
  resin: 'M12 3q7 9 7 12a7 6 0 0 1-14 0q0-3 7-12z',
  venom: 'M7 4q-1 8 5 16 6-8 5-16M12 20v2',
  skin: 'M4 16q4-8 8-2t8-6M4 19q4-8 8-2t8-6',
  sun: 'M12 7l4 5-4 6-4-6zM12 2v2M12 20v2M3 12h2M19 12h2M6 5l1 2M18 5l-1 2',
  bandage: 'M4 9h16v7H4zM10 9v7M14 9v7M12 11v3M10.500 12.500h3',
  steak: 'M4 13q0-8 9-8 8 0 7 7-1 6-8 6-8 0-8-5zM9 12h6',
  stew: 'M4 11h16q0 9-8 9t-8-9zM8 8q2-2 0-4M13 8q2-2 0-4',
  juice: 'M8 4h8l-1 16H9zM8.500 10h7',
  anti: 'M9 3h6v4l2 3v11H7V10l2-3zM12 12v5M9.500 14.500h5',
  dyn: 'M7 9h3v12H7zM11 9h3v12h-3zM15 9h3v12h-3zM12.500 9q0-5 5-6',
  fire: 'M9 9h6l1 12H8zM12 9q-4-3 0-7 4 4 0 7z',
  dusk: 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z',
  camp: 'M4 20l16-5M4 15l16 5M12 15q-6-4 0-11 6 7 0 11z',
  trap: 'M3 14q9-10 18 0M3 14q9 8 18 0M6 11l1 3M10 9l1 4M14 9l-1 4M18 11l-1 3',
  shade: 'M3 9l9-5 9 5zM5 9v11M19 9v11',
  hat: 'M2 15q10 5 20 0M7 14q0-9 5-8 5-1 5 8',
  coat: 'M8 4l4 3 4-3 4 4-2 4v9H6v-9L4 8z',
  boots: 'M8 3h6v11q6 1 6 6H8z',
  charm: 'M12 3v5M12 8a5 5 0 1 0 .01 0M10 12v2M14 12v2',
  satchel: 'M5 9h14v11H5zM8 9q0-6 8 0M5 13h14',
  skinw: 'M9 4h5v3q6 3 5 9t-8 5-7-6 5-8z',
  lantern: 'M9 3h6M8 7h8v11H8zM12 10v5M7 21h10',
  map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  gun: 'M3 8h15v4h-8l-2 7H4l2-7H3z'
};
const ITEMS = {
  cloth: { n: 'Cloth', k: 'm', s: 20, d: 'Robe, curtain, shroud. It all tears the same.' },
  scrap: { n: 'Scrap iron', k: 'm', s: 30, d: 'Hinges, spikes, barrel hoops. Melts into shot.' },
  wood: { n: 'Dry wood', k: 'm', s: 20, d: 'Forty years of sun. It lights if you look at it.' },
  hide: { n: 'Hide', k: 'm', s: 12, d: 'Tough, once it is scraped.' },
  bone: { n: 'Bone', k: 'm', s: 12, d: 'Light, hard and everywhere.' },
  sage: { n: 'Sage', k: 'm', s: 15, d: 'Smells like rain, from memory.' },
  powder: { n: 'Black powder', k: 'm', s: 15, d: 'Keep it away from your pipe.' },
  glass: { n: 'Glass', k: 'm', s: 12, d: 'From the orchard. Still warm.' },
  resin: { n: 'Lamp oil', k: 'm', s: 10, d: 'It burns slowly and sticks to things.' },
  venom: { n: 'Venom', k: 'm', s: 8, d: 'Milked from the front end of a rattlesnake.' },
  skin: { n: 'Snakeskin', k: 'm', s: 8, d: 'Dry and cool. Good for boots.' },
  sun: {
    n: 'Sunstone',
    k: 'm',
    s: 12,
    d: 'A splinter of the day. Three of them, at your anvil, will give a gun a new gift.'
  },
  meat: { n: 'Raw meat', k: 'm', s: 8, d: 'Cook it at a campfire first.' },
  fruit: {
    n: 'Cactus fruit',
    k: 'u',
    s: 10,
    d: 'Sweet and wet. +14 water. Horses are fond of it.',
    use() {
      drinkW(14);
      SFX.gulp();
    }
  },
  bandage: {
    n: 'Bandage',
    k: 'u',
    s: 6,
    d: 'Heals 45 over five seconds.',
    use() {
      if (P.hp >= P.max) return 'You are not hurt';
      P.bnd = 5;
    }
  },
  juice: {
    n: 'Cactus water',
    k: 'u',
    s: 5,
    d: '+55 water.',
    use() {
      drinkW(55);
      SFX.gulp();
    }
  },
  steak: {
    n: 'Cooked meat',
    k: 'u',
    s: 5,
    d: 'Heals 25, and keeps you fed for six minutes. Fed means you heal slowly anywhere and thirst comes slower.',
    use() {
      heal(25);
      P.fedT = Math.max(P.fedT, 360);
      SFX.gulp();
    }
  },
  stew: {
    n: 'Trail stew',
    k: 'u',
    s: 4,
    d: 'Heals 60, +25 water, and keeps you fed for fifteen minutes.',
    use() {
      heal(60);
      drinkW(25);
      P.fedT = Math.max(P.fedT, 900);
      SFX.gulp();
    }
  },
  anti: {
    n: 'Antivenom',
    k: 'u',
    s: 4,
    d: 'Stops poison at once.',
    use() {
      if (!(P.psn > 0)) return 'You are not poisoned';
      P.psn = 0;
      SFX.gulp();
    }
  },
  dyn: { n: 'Dynamite', k: 't', s: 6, d: "Three seconds. Then it is everyone's problem." },
  fire: { n: 'Oil bottle', k: 't', s: 6, d: 'Breaks and burns whatever it lands on.' },
  dusk: {
    n: 'Bottled dusk',
    k: 't',
    s: 6,
    d: 'Breaks into ten seconds of shade. Their light goes out inside it.'
  },
  camp: { n: 'Campfire', k: 'p', s: 3, d: 'Cook, rest, and wake here if you die.' },
  shade: { n: 'Canvas shade', k: 'p', s: 2, d: 'A roof you can carry. Shade for you, trouble for them.' },
  trap: { n: 'Bear trap', k: 'p', s: 4, d: 'Holds whatever steps in it for four seconds.' },
  hat: { n: 'Wide hat', k: 'w', s: 1, d: 'Thirst comes a third slower.', on: 'hat' },
  coat: { n: 'Hide duster', k: 'w', s: 1, d: 'You take 15% less damage.', on: 'coat' },
  boots: {
    n: 'Snakeskin boots',
    k: 'w',
    s: 1,
    d: 'Snakes cannot bite through them, and you walk 6% faster.',
    on: 'boots'
  },
  charm: { n: 'Bone charm', k: 'w', s: 1, d: 'You gather one more of everything.', on: 'charm' },
  satchel: { n: 'Bigger pack', k: 'x', s: 1, d: 'Six more pockets, for keeps.' },
  skinw: { n: 'Another canteen', k: 'x', s: 1, d: 'Carry one more drink, for keeps.' },
  lantern: {
    n: 'Belt lantern',
    k: 'x',
    s: 1,
    get d() {
      return kn('KeyL') + ' turns it on. You will want it below ground.';
    }
  }
};
// made by hand anywhere; f needs a fire
const RECIPES = [
  ['bandage', 2, { cloth: 2 }],
  ['shell', 8, { scrap: 2, powder: 1 }],
  ['rifle', 12, { scrap: 2, powder: 1 }],
  ['belt', 45, { scrap: 3, powder: 1 }],
  ['long', 5, { scrap: 2, powder: 2 }],
  ['steak', 1, { meat: 1 }, 1],
  ['stew', 1, { meat: 1, sage: 1, fruit: 1 }, 1],
  ['juice', 1, { fruit: 3 }],
  ['anti', 1, { venom: 1, sage: 1 }],
  ['dyn', 1, { powder: 3, cloth: 1 }],
  ['fire', 2, { resin: 1, glass: 1, cloth: 1 }],
  ['dusk', 1, { glass: 1, sage: 2, powder: 1 }],
  ['camp', 1, { wood: 4 }],
  ['shade', 1, { cloth: 4, wood: 3 }],
  ['trap', 1, { scrap: 4, bone: 1 }],
  ['lantern', 1, { scrap: 3, glass: 2, resin: 1 }],
  ['skinw', 1, { hide: 2, cloth: 1 }],
  ['satchel', 1, { hide: 3, cloth: 2 }],
  ['hat', 1, { hide: 2, cloth: 2 }],
  ['coat', 1, { hide: 5, cloth: 3 }],
  ['boots', 1, { skin: 2, hide: 2 }],
  ['charm', 1, { bone: 4, venom: 1 }]
];
Object.assign(AFX, {
  blind: ['Blind Eye', 'Their light does not stop it'],
  ninth: ['Ninth', 'Every ninth shot does five times the damage'],
  midnight: ['Midnight', 'Hits wrap the target in shade for four seconds'],
  venom: ['Rattle', 'Hits keep hurting for four seconds'],
  prospect: ['Prospector', 'Kills shake loose scrap, and sometimes sunstone'],
  crescendo: ['Crescendo', 'Damage climbs the longer you keep firing'],
  tide: ['High Tide', 'Hits knock them off their feet']
});
Object.assign(RELICS, {
  motherlode: {
    t: 'shotgun',
    name: 'Motherlode',
    a: ['prospect', 'tide'],
    f: 'The mountain gives, if you ask it loudly.'
  },
  practice: {
    t: 'chopper',
    name: 'Choir Practice',
    a: ['crescendo', 'echo'],
    f: 'From the top. Again. Again.'
  },
  fathom: {
    t: 'longrifle',
    name: 'The Last Fathom',
    a: ['tide', 'lode'],
    f: 'It was made for whales. There are no whales.'
  },
  blindeye: {
    t: 'longrifle',
    name: 'First Light',
    a: ['blind', 'ninth'],
    f: 'Ground from the lens that saw the nail go in.'
  },
  sisters: {
    t: 'repeater',
    sc: 1,
    name: 'Nine Sisters',
    a: ['ninth', 'ricochet'],
    f: 'Eight of them are patient.'
  },
  midnight: {
    t: 'revolver',
    name: 'Midnight Special',
    a: ['midnight', 'eclipse'],
    f: 'It has never once been ten past four in there.'
  },
  rattler: {
    t: 'revolver',
    name: 'Rattler',
    a: ['venom', 'ricochet'],
    f: 'It does warn you. It just does not wait.'
  },
  thunder: { t: 'shotgun', name: 'Dry Thunder', a: ['nova2', 'cinder'], f: 'All the noise of rain.' },
  dune: {
    t: 'repeater',
    name: 'What the Dune Kept',
    a: ['thirst', 'venom'],
    f: 'Somebody wanted this back very badly.'
  }
});
RELICS.thunder.a = ['tide', 'cinder'];
const RELN = Object.keys(RELICS).length;
NOTES.ship1 = [
  'Log of the Patient Mercy',
  'Last entry but one',
  'We have been becalmed for some time now. Mr Aldous says the sea went out and will be back.\n\nI have asked him how long the sea usually goes out for. He is looking it up.\n\nThe hold is full and the men are quiet. I keep the good rifle below, with the whale oil, where it is dark.'
];
NOTES.mine1 = [
  'Shift notes, Lucky Thursday',
  'Foreman',
  'Struck something bright on the fourth level. It is warm. The lads have stopped wanting to come up.\n\nI said it is only sunstone. Harlan said, then why does it look at us.\n\nNobody has asked for the lamps to be filled in a week. They say they can see fine.'
];
NOTES.chapel1 = [
  'Hymn board, Saint Below',
  '',
  'The sand took the doors in the first year. We went on singing. It took the windows, and it was darker, and we found we sang better.\n\nBrother Osk has gone down to turn the crank on the organ. He does not come up between hymns any more.\n\nWe are on verse four thousand and nine.'
];
NOTES.high1 = [
  'Scratched on the back of a hymn sheet',
  '',
  'I asked for the Pulpit post because of the shade. There is none. I had it the wrong way round.\n\nFrom here the town looks like something you could pick up and put in your coat. I have been thinking which pocket.'
];
NOTES.high2 = [
  'Weather book, last page',
  '',
  'Struck again. That makes nineteen this month and there has not been a cloud since the month began.\n\nHalm says iron draws it. We have stopped bringing iron. It still comes. I do not think it is aiming at the iron.'
];
NOTES.high3 = [
  'A letter, folded small',
  '',
  'He said he would come back by the river road and I would see his lamp from up here before anybody.\n\nThere is no river now and so there is no river road. I keep the lamp lit on my side. It is only fair that one of us does.'
];
NOTES.high4 = [
  'Place card',
  '',
  'JUDGE\n\n(and on the other side, in pencil)\nEleven came. We ate. The twelfth sent his regrets and then, later, his men.'
];
NOTES.obs1 = [
  'Brass plate on the telescope',
  '',
  'FOR THE PATIENT EYE.\n\nBring the sun to the south-east, a little above half way up the sky. Let it look down the barrel, and the barrel will look back.'
];
NOTES.stones1 = [
  'Scratched on a flat rock',
  '',
  'Nine sisters went to stand and sing.\nThe smallest one began it.\nEach taller took the note she was given,\nand the tallest one, she ran it.'
];
NOTES.oasis1 = [
  'Note under a stone',
  '',
  'To whoever is thirsty:\n\nDrink. It is good. It is the only water that did not hear about Thursday.\n\nI dropped my revolver in the north end, and I am not going in after it. It never did like daylight.'
];
NOTES.tobias1 = [
  'Tobias, on where things are',
  '',
  'A ship, out west. I know. I have been aboard.\nA mine to the east with the lights still on.\nA steeple north-west with no church under it, or so they say.\nBy the dead lookout, a great blind eye.\nNine tall women past the gallows who will not talk to you, but might sing.\nAnd south, past the homestead, water. I would not tell many people that.'
];
/* ---------- the pack ---------- */
const slotsUsed = () => {
  let n = P.gx.length;
  for (const k in P.bag) n += Math.ceil(P.bag[k] / ITEMS[k].s);
  return n;
};
const room = (k, n = 1) => {
  const h = P.bag[k] || 0,
    s = ITEMS[k].s;
  return slotsUsed() + Math.ceil((h + n) / s) - Math.ceil(h / s) <= P.slots;
};
function give(k, n = 1, q) {
  if (ITEMS[k].k === 'x') {
    if (k === 'satchel') P.slots += 6;
    else if (k === 'skinw') {
      P.cans++;
      P.can++;
    } else P.lamp = 1;
    P['x_' + k] = (P['x_' + k] || 0) + 1;
    if (!q) toast(ITEMS[k].n);
    return true;
  }
  if (!room(k, n)) {
    if (!P.fullT || TIME - P.fullT > 5) {
      P.fullT = TIME;
      toast(`Your pack is full. Press ${kn('KeyI')} to sort it.`, 3);
    }
    return false;
  }
  P.bag[k] = (P.bag[k] || 0) + n;
  if (!q) toast('+' + n + ' ' + ITEMS[k].n.toLowerCase(), 1.8);
  if (!P.kinds[k]) {
    P.kinds[k] = 1;
    if (!P.q.pk && Object.keys(P.kinds).length > 2) {
      P.q.pk = 1;
      toast(`Press ${kn('KeyI')} to open your pack. You can make things from what you find.`, 7);
    }
  }
  return true;
}
const takeN = (k, n = 1) => {
  P.bag[k] -= n;
  if (P.bag[k] <= 0) delete P.bag[k];
};
const drinkW = n => (P.water = Math.min(100, P.water + n));
function dropMat(k, n, p) {
  if (!GM.sack)
    GM.sack = grp(B => {
      B.geo('cloth', SPH, 0, 0.09, 0, 0x9a7c54, { sx: 0.11, sy: 0.1, sz: 0.11 });
      B.geo('cloth', new T.CylinderGeometry(0.055, 0.03, 0.07, 10), 0, 0.205, 0, 0x8a6c46);
      B.geo('plain', new T.TorusGeometry(0.034, 0.011, 6, 14).rotateX(PI / 2), 0, 0.178, 0, 0x3a2614);
    });
  dropItem('mat', p, { id: k, n, mesh: GM.sack });
}
const MATDROP = {
  acolyte: ['cloth', 'cloth', 'scrap'],
  vigil: ['cloth', 'powder', 'scrap'],
  martyr: ['powder', 'resin', 'cloth'],
  choir: ['cloth', 'sage', 'glass'],
  glass: ['glass', 'glass', 'scrap'],
  hollow: ['bone']
};
function dropMats(e, p) {
  if (e.fake) return;
  const L = MATDROP[e.t];
  if (L && Math.random() < 0.62) dropMat(pick(L), 1 + (Math.random() < 0.35 ? 1 : 0), p);
  if (e.boss) {
    dropMat('sun', 4, p);
    dropMat('powder', 4, p);
  } else if (e.elite) {
    dropMat('sun', 1 + ((Math.random() * 2) | 0), p);
    dropMat('powder', 2, p);
    if (P.maps.length < 5 && Math.random() < 0.6) dropMap(p);
  }
}
const canMake = r => Object.entries(r[2]).every(([k, n]) => (P.bag[k] || 0) >= n);
const recName = k => (AMMO[k] ? AMMO[k][0][0].toUpperCase() + AMMO[k][0].slice(1) : ITEMS[k].n);
let atFire = false;
function craft(i) {
  const r = RECIPES[i],
    [k, n] = r;
  if (!canMake(r) || (r[3] && !atFire)) return;
  if (AMMO[k]) {
    if (P.ammo[k] >= AMMO[k][2]) return;
  }
  for (const q in r[2]) takeN(q, r[2][q]);
  if (AMMO[k]) P.ammo[k] = Math.min(AMMO[k][2], P.ammo[k] + n);
  else if (!give(k, n, 1)) {
    for (const q in r[2]) P.bag[q] = (P.bag[q] || 0) + r[2][q];
    SFX.dry();
    return;
  }
  if (ITEMS[k] && ITEMS[k].k === 'w' && !P.eq[ITEMS[k].on]) {
    takeN(k);
    P.eq[ITEMS[k].on] = k;
  }
  SFX.clang && (AMMO[k] ? SFX.reload(1) : SFX.pick(2));
  P.q.made = (P.q.made || 0) + 1;
  gainXP(4);
  save();
}
/* the pack, on screen */
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k] || IC.scrap}"/></svg>`;
let pkSel = null,
  pkTab = 'pack';
function pack(tab, sel) {
  if (tab) pkTab = tab;
  if (pkTab === 'maps') pkTab = 'pack';
  pkSel = sel === undefined ? pkSel : sel;
  const cells = [];
  for (const k in ITEMS)
    if (P.bag[k]) {
      let n = P.bag[k];
      while (n > 0) {
        const c = Math.min(n, ITEMS[k].s);
        cells.push(
          `<button class="c ${pkSel === k ? 'on' : ''} k${ITEMS[k].k}" data-a="pks" data-k="${k}" title="${esc(ITEMS[k].n)}">${ico(k)}<b>${c}</b></button>`
        );
        n -= c;
      }
    }
  P.gx.forEach((g, i) =>
    cells.push(
      `<button class="c ${pkSel === 'g' + i ? 'on' : ''}" style="color:#${RAR[g.rar][1].toString(16).padStart(6, '0')}" data-a="pks" data-k="g${i}" title="${esc(g.name)}">${ico('gun')}</button>`
    )
  );
  while (cells.length < P.slots) cells.push('<span class="c"></span>');
  let d = '<p>Pick something to see what it does.</p>';
  const s = pkSel;
  if (s && s[0] === 'g' && P.gx[+s.slice(1)] && !ITEMS[s]) {
    const g = P.gx[+s.slice(1)];
    d = `<h3>${esc(g.name)}</h3><p>${RAR[g.rar][0]}, level ${g.lv}. Damage ${dtxt(g)}.</p>${g.a.map(a => `<p><b>${AFX[a][0]}</b> ${AFX[a][1]}</p>`).join('')}${g.f ? `<p><i>${esc(g.f)}</i></p>` : ''}<div class="row"><button data-a="pkg" data-k="${s.slice(1)}">Carry it</button><button data-a="pkb" data-k="${s.slice(1)}">Break for scrap</button></div>`;
  } else if (s && ITEMS[s] && P.bag[s]) {
    const q = ITEMS[s],
      V = {
        u: 'Use',
        t: P.thr === s ? 'Ready to throw (T)' : 'Ready it to throw',
        p: 'Put it down',
        w: 'Wear it'
      }[q.k];
    d = `<h3>${esc(q.n)}</h3><p>${esc(q.d)}</p><div class="row">${V ? `<button data-a="pku" data-k="${s}">${V}</button>` : ''}<button data-a="pkd" data-k="${s}">Drop one</button></div>`;
  }
  const eq = ['hat', 'coat', 'boots', 'charm']
    .map(o =>
      P.eq[o]
        ? `<button data-a="pko" data-k="${o}" title="Take it off">${ico(P.eq[o])}<span>${ITEMS[P.eq[o]].n}</span></button>`
        : `<span>${ico(o)}<span>Nothing</span></span>`
    )
    .join('');
  const stat = `<div class="st"><span>Health<b>${Math.ceil(P.hp)} of ${P.max}</b></span><span>Water<b>${Math.round(P.water)}%</b></span><span>Canteens<b>${P.can} of ${P.cans} full</b></span><span>Fed<b>${P.fedT > 0 ? Math.ceil(P.fedT / 60) + ' min' : 'No'}</b></span><span>Rare guns found<b>${Object.keys(P.rel).length} of ${RELN}</b></span></div>`;
  const rec = RECIPES.map((r, i) => {
    const [k, n, q, f] = r,
      once =
        (k === 'lantern' && P.lamp) ||
        (k === 'satchel' && P.x_satchel >= 2) ||
        (k === 'skinw' && P.x_skinw >= 3) ||
        (ITEMS[k] && ITEMS[k].k === 'w' && (P.eq[ITEMS[k].on] || P.bag[k])),
      full = AMMO[k] && P.ammo[k] >= AMMO[k][2],
      ok = canMake(r) && !(f && !atFire) && !once && !full;
    return [
      ok ? 0 : once ? 2 : 1,
      `<button data-a="pkc" data-k="${i}" ${ok ? '' : 'disabled'}>${ico(AMMO[k] ? 'powder' : k)}<b>${recName(k)}${n > 1 ? ' x ' + n : ''}</b><span>${
        once
          ? 'You have this'
          : full
            ? 'Pouch is full'
            : (f && !atFire ? 'Needs a campfire. ' : '') +
              (ITEMS[k]
                ? esc(ITEMS[k].d)
                : 'For your ' +
                  Object.values(GT)
                    .filter(g => g.ammo === k)
                    .map(g => g.n.toLowerCase())
                    .join(', ') +
                  '.')
      }</span><em>${Object.entries(q)
        .map(
          ([m, c]) => `<i class="${(P.bag[m] || 0) >= c ? 'y' : ''}">${ITEMS[m].n} ${P.bag[m] || 0}/${c}</i>`
        )
        .join('')}</em></button>`
    ];
  })
    .sort((a, b) => a[0] - b[0])
    .map(r => r[1])
    .join('');
  const maps = P.maps.length
    ? `<div class="opts">${P.maps
        .map(m => {
          const M = MOUNDS.find(q => q.id === 't' + m);
          return `<button data-a="pkm" data-k="${m}"><b>${TMAPS[m].n}</b><span>${M && M.done ? 'Dug up' : 'Not found yet'}</span></button>`;
        })
        .join('')}</div>`
    : '<p>No treasure maps yet. Big names in the cult carry them, and Tobias sells them.</p>';
  const top = OV.querySelector('.pl')?.scrollTop || 0;
  bkOpen(
    pkTab === 'craft' ? 'craft' : 'pack',
    `${pkTab === 'craft' ? `<div class="pl rc">${atFire ? '' : '<p class="cf">Some of it needs a campfire.</p>'}${rec}</div>` : `<div class="two"><div><p class="cap">${slotsUsed()} of ${P.slots} pockets</p><div class="gr">${cells.join('')}</div><div class="eq">${eq}</div><div class="gh">${P.guns.map((g, i) => `<button data-a="pkw" data-k="${i}" class="${i === P.cur ? 'on' : ''}"><img alt="" src="${gunPic(g.t, g.rar).toDataURL()}"><b style="color:#${RAR[g.rar][1].toString(16).padStart(6, '0')}">${esc(g.name)}</b></button>`).join('')}</div></div><div class="det">${d}${stat}${P.maps.length ? `<h3>Treasure maps</h3>${maps}` : ''}</div></div>`}`,
    () => {
      atFire = false;
    }
  );
  const l = OV.querySelector('.pl');
  if (l) l.scrollTop = top;
}
const repack = () => {
  const f = atFire;
  ovClose = null;
  pack();
  atFire = f;
};
const PACKACT = {
  pkw: b => {
    swapTo(+b.dataset.k);
    repack();
  },
  pks: b => {
    pkSel = b.dataset.k;
    repack();
  },
  pkt: b => {
    pkTab = b.dataset.k;
    repack();
  },
  pkc: b => {
    craft(+b.dataset.k);
    repack();
  },
  pko: b => {
    const o = b.dataset.k;
    if (give(P.eq[o], 1, 1)) {
      delete P.eq[o];
      SFX.page();
    }
    repack();
  },
  pkd: b => {
    const k = b.dataset.k;
    takeN(k);
    const i = dropMatNear(k);
    repack();
  },
  pku: b => {
    useItem(b.dataset.k);
  },
  pkm: b => treasure(+b.dataset.k),
  pkg: b => {
    const i = +b.dataset.k,
      g = P.gx[i];
    if (P.guns.length < 3) {
      P.gx.splice(i, 1);
      P.guns.push(g);
      P.cur = P.guns.length - 1;
    } else {
      P.gx[i] = P.guns[P.cur];
      P.guns[P.cur] = g;
    }
    pkSel = null;
    setGun();
    SFX.pick(1);
    repack();
  },
  pkb: b => {
    const i = +b.dataset.k,
      g = P.gx[i];
    P.gx.splice(i, 1);
    pkSel = null;
    P.bag.scrap = (P.bag.scrap || 0) + 3 + g.rar * 2;
    if (g.rar > 1) P.bag.sun = (P.bag.sun || 0) + (g.rar > 2 ? 2 : 1);
    SFX.clang();
    repack();
  }
};
function dropMatNear(k) {
  const f = new V3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
  dropMat(k, 1, new V3(P.p.x + f.x * 2.6, P.p.y + 1, P.p.z + f.z * 2.6));
  IT[IT.length - 1].hold = 6;
}
function useItem(k) {
  const q = ITEMS[k];
  if (!P.bag[k]) return;
  if (q.k === 'u') {
    const no = q.use();
    if (typeof no === 'string') {
      toast(no, 2);
    } else takeN(k);
    repack();
  } else if (q.k === 't') {
    P.thr = k;
    repack();
  } else if (q.k === 'w') {
    takeN(k);
    const o = P.eq[q.on];
    P.eq[q.on] = k;
    if (o) P.bag[o] = (P.bag[o] || 0) + 1;
    SFX.page();
    pkSel = null;
    repack();
  } else if (q.k === 'p') {
    closeOv();
    place(k);
  }
}
/* ---------- thrown and set down ---------- */
const TH = [],
  SHD = [],
  SETS = [];
function throwIt() {
  let k = P.thr;
  if (!P.bag[k]) k = ['dyn', 'fire', 'dusk'].find(q => P.bag[q]);
  if (!k) {
    toast('Nothing to throw. Make dynamite, oil bottles or bottled dusk in your pack.', 3.5);
    return;
  }
  if (P.thT > 0 || (P.ride && false)) return;
  P.thr = k;
  takeN(k);
  P.thT = 0.55;
  SFX.swing();
  const d = camDir(),
    m = grp(B => {
      if (k === 'dyn') {
        for (const [x, y] of [
          [-0.018, 0],
          [0.018, 0],
          [0, 0.03]
        ])
          B.cyl('plain', 0.017, 0.017, 0.2, x, y, 0, 0xa83420, { rx: PI / 2, seg: 10 });
        B.cyl('plain', 0.004, 0.004, 0.08, 0, 0.03, 0.13, 0xe8dcc0, { rx: PI / 2, seg: 5 });
      } else {
        B.cyl('glass', 0.045, 0.05, 0.15, 0, 0, 0, k === 'fire' ? 0x7a4a1c : 0x241a3a, { seg: 14 });
        B.cyl('glass', 0.016, 0.03, 0.06, 0, 0.1, 0, k === 'fire' ? 0x7a4a1c : 0x241a3a, { seg: 10 });
        B.cyl('cloth', 0.018, 0.014, 0.05, 0, 0.15, 0, 0xd8c8a0, { seg: 8 });
      }
    });
  m.traverse(q => {
    if (q.isMesh) q.castShadow = true;
  });
  scene.add(m);
  const p = cam.position.clone().addScaledVector(d, 0.5);
  p.y -= 0.12;
  TH.push({
    k,
    m,
    p,
    v: d.multiplyScalar(17).add(new V3(P.v.x * 0.6, 3.4, P.v.z * 0.6)),
    t: k === 'dyn' ? 2.6 : 6
  });
}
function updThrown(dt) {
  P.thT = Math.max(0, (P.thT || 0) - dt);
  for (let i = TH.length - 1; i >= 0; i--) {
    const q = TH[i];
    q.t -= dt;
    q.v.y -= 15 * dt;
    const l = q.v.length(),
      d = _w
        .copy(q.v)
        .multiplyScalar(1 / (l || 1))
        .clone(),
      h = l > 0.05 ? ray(q.p, d, l * dt + 0.08) : null;
    let hit = !!h;
    if (!hit)
      for (const e of E)
        if (!e.dead && !e.under && e.p.distanceTo(_r1.copy(q.p).setY(q.p.y - 1)) < 1.1 * e.s) {
          hit = true;
          break;
        }
    if (h) {
      q.p.addScaledVector(d, Math.max(0, h.t - 0.06));
      if (q.k === 'dyn') {
        const n = h.n,
          vn = q.v.dot(n);
        q.v.addScaledVector(n, -1.4 * vn).multiplyScalar(0.52);
        if (l > 2) SFX.step(true);
      }
    } else q.p.addScaledVector(q.v, dt);
    q.m.position.copy(q.p);
    q.m.rotation.x += dt * l * 0.9;
    q.m.rotation.z += dt * l * 0.4;
    if (q.k !== 'dusk')
      part(q.p.x, q.p.y + 0.1, q.p.z, rand(-0.4, 0.4), rand(0.4, 1.2), rand(-0.4, 0.4), 0.3, 0.05, SPARK, {
        add: 1
      });
    if (q.k === 'dyn' ? q.t <= 0 : hit || q.t <= 0) {
      scene.remove(q.m);
      TH.splice(i, 1);
      const L = 1 + 0.12 * (P.lv - 1);
      if (q.k === 'dyn') {
        explode(q.p, 6, 120 * L, { both: 1 });
        noise_(q.p, 55);
      } else if (q.k === 'fire') {
        explode(q.p, 2.6, 26 * L, { both: 0 });
        for (let n = 0; n < 5; n++) {
          const a = rand(TAU),
            r = n ? rand(1, 2.6) : 0;
          POOLS.push({
            p: new V3(q.p.x + Math.cos(a) * r, H(q.p.x, q.p.z) + 0.05, q.p.z + Math.sin(a) * r),
            t: rand(5, 7),
            r: 1.5,
            mine: 9 * L
          });
        }
      } else {
        SFX.halo(q.p);
        SFX.tink(q.p);
        SHD.push({ p: q.p.clone(), r: 5.2, t: 10 });
        burst(q.p, 60, 5, 1.8, 1.6, [0.03, 0.025, 0.06], { d: 1.6, a: 0.9, gr: 1.2 });
      }
    }
  }
  for (let i = SHD.length - 1; i >= 0; i--) {
    const s = SHD[i];
    s.t -= dt;
    if (s.e) {
      if (s.e.dead) s.t = 0;
      s.p.copy(s.e.p).setY(s.e.p.y + 1);
    }
    if (s.t <= 0) {
      SHD.splice(i, 1);
      continue;
    }
    for (let n = 0; n < (s.e ? 1 : 4); n++)
      if (Math.random() < dt * 50) {
        const a = rand(TAU),
          r = s.r * Math.sqrt(Math.random());
        part(
          s.p.x + Math.cos(a) * r,
          s.p.y + rand(-0.8, 2.4),
          s.p.z + Math.sin(a) * r,
          rand(-0.3, 0.3),
          rand(0.1, 0.5),
          rand(-0.3, 0.3),
          1.3,
          s.e ? 0.7 : 1.9,
          [0.028, 0.024, 0.05],
          { a: 0.62, gr: 0.5 }
        );
      }
  }
  for (const s of SETS)
    if (s.k === 'trap' && !s.sp)
      for (const e of E)
        if (!e.dead && !(e.fly > 0.2) && Math.hypot(e.p.x - s.x, e.p.z - s.z) < 0.7) {
          s.sp = 1;
          SFX.clang();
          dmgE(e, 40 * (1 + 0.12 * P.lv), { true: 1 });
          e.stun = Math.max(e.stun || 0, e.boss ? 1.2 : 4);
          s.g.children[0] && (s.g.scale.y = 2.2);
          s.gone = 6;
          break;
        }
  for (let i = SETS.length - 1; i >= 0; i--) {
    const s = SETS[i];
    if (s.gone !== undefined && (s.gone -= dt) < 0) unset(s);
    else if (s.k === 'camp' && Math.hypot(s.x - P.p.x, s.z - P.p.z) < 45) {
      for (let n = 0; n < 2; n++)
        if (Math.random() < dt * 26)
          part(
            s.x + rand(-0.2, 0.2),
            s.y + 0.22,
            s.z + rand(-0.2, 0.2),
            rand(-0.1, 0.1),
            rand(0.8, 1.7),
            rand(-0.1, 0.1),
            0.6,
            0.24,
            FIRE,
            { add: 1, a: 0.7 }
          );
      if (Math.random() < dt * 4)
        part(s.x, s.y + 0.6, s.z, rand(-0.4, 0.4), rand(1, 2), rand(-0.4, 0.4), 2.2, 0.02, SPARK, { add: 1 });
    }
  }
}
const inDusk = (x, y, z) => {
  for (const s of SHD)
    if ((x - s.p.x) ** 2 + (z - s.p.z) ** 2 < s.r * s.r && Math.abs(y - s.p.y) < s.r) return true;
  return false;
};
function unset(s) {
  scene.remove(s.g);
  if (s.c) s.c.forEach(c => (c.off = true));
  if (s.u) USE.splice(USE.indexOf(s.u), 1);
  const l = LAMPS.indexOf(s.l);
  if (l >= 0) LAMPS.splice(l, 1);
  SETS.splice(SETS.indexOf(s), 1);
}
function place(k, at) {
  const f = at || [P.p.x - Math.sin(P.yaw) * 2.2, P.p.z - Math.cos(P.yaw) * 2.2, P.yaw],
    [x, z, a] = f,
    y = H(x, z);
  if (!at) {
    if (
      rayCol(P.p.x, P.p.y + 0.6, P.p.z, -Math.sin(P.yaw), 0, -Math.cos(P.yaw), 3, 'so') >= 0 ||
      Math.abs(P.p.y - H(P.p.x, P.p.z)) > 0.4 ||
      Math.abs(y - P.p.y) > 1.1
    ) {
      toast('Not enough level ground here', 2.5);
      return;
    }
    takeN(k);
  }
  const same = SETS.filter(s => s.k === k);
  if (same.length >= (k === 'trap' ? 4 : 1)) unset(same[0]);
  const s = { k, x, y, z, a };
  if (k === 'camp') {
    s.g = new T.Group();
    for (const [g, m] of propParts('stone_fire_pit')) {
      const q = new T.Mesh(g, m);
      q.scale.setScalar(0.62);
      s.g.add(q);
    }
    const w = grp(B => {
      for (let i = 0; i < 5; i++)
        B.cyl(
          'wood',
          0.035,
          0.045,
          0.62,
          Math.cos(i * 1.26) * 0.1,
          0.17,
          Math.sin(i * 1.26) * 0.1,
          0x5a3a24,
          { rz: Math.cos(i * 1.26) * 0.85, rx: -Math.sin(i * 1.26) * 0.85, seg: 7 }
        );
      B.cyl('iron', 0.012, 0.012, 1.2, -0.62, 0.6, 0, 0x2a2420, { seg: 6 });
      B.cyl('iron', 0.012, 0.012, 1.2, 0.62, 0.6, 0, 0x2a2420, { seg: 6 });
      B.cyl('iron', 0.012, 0.012, 1.3, 0, 1.16, 0, 0x2a2420, { rz: PI / 2, seg: 6 });
    });
    s.g.add(w);
    for (const [g, m] of propParts('brass_pot_01')) {
      const q = new T.Mesh(g, m);
      q.position.y = 0.72;
      s.g.add(q);
    }
    s.l = { x, y: y + 1, z, r: 12, fire: 1 };
    LAMPS.push(s.l);
    if (!at) {
      P.home = { x: x + 1.4, z: z + 1.4 };
      SFX.pick(1);
    }
  }
  if (k === 'shade') {
    s.g = grp(B => {
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          B.cyl('wood', 0.045, 0.05, 2.5, i * 1.75, 1.2, j * 1.45, 0x7a6048, {
            seg: 8,
            rx: j * 0.03,
            rz: -i * 0.03
          });
      const g = new T.PlaneGeometry(4, 3.4, 14, 12).rotateX(-PI / 2),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const X = p.getX(i) / 2,
          Z = p.getZ(i) / 1.7;
        p.setY(
          i,
          2.42 - 0.26 * (1 - X * X) * (1 - Z * Z) - (Math.abs(X) > 0.93 || Math.abs(Z) > 0.93 ? 0.1 : 0)
        );
      }
      g.computeVertexNormals();
      B.geo('cloth', g, 0, 0, 0, 0xb8a27a);
    });
    const c = addCol(x, y + 2.35, z, 1.95, 0.06, 1.65, a, { so: false });
    s.c = [c];
  }
  if (k === 'trap')
    s.g = grp(B => {
      B.geo('iron', new T.TorusGeometry(0.3, 0.02, 6, 24).rotateX(PI / 2), 0, 0.04, 0, 0x4a4440);
      for (let i = 0; i < 16; i++) {
        const q = (i / 16) * TAU;
        B.geo(
          'iron',
          new T.ConeGeometry(0.018, 0.09, 5),
          Math.cos(q) * 0.3,
          0.08,
          Math.sin(q) * 0.3,
          0x5a544e,
          { rz: Math.cos(q) * 0.4, rx: -Math.sin(q) * 0.4 }
        );
      }
      B.cyl('iron', 0.09, 0.09, 0.02, 0, 0.04, 0, 0x3a3430, { seg: 14 });
    });
  s.g.position.set(x, y, z);
  s.g.rotation.y = a;
  s.g.traverse(m => {
    if (m.isMesh) m.castShadow = m.receiveShadow = true;
  });
  scene.add(s.g);
  SETS.push(s);
  s.u =
    k === 'camp'
      ? {
          x,
          y: y + 0.7,
          z,
          r: 2.6,
          pr: 1,
          label: () => 'Cook and rest',
          use() {
            campMenu(s);
          }
        }
      : {
          x,
          y: y + (k === 'shade' ? 1.4 : 0.3),
          z,
          r: k === 'shade' ? 2.6 : 2,
          pr: -1,
          label: () => (s.gone !== undefined ? null : 'Pack up the ' + ITEMS[k].n.toLowerCase()),
          use() {
            if (give(k)) {
              unset(s);
            }
          }
        };
  USE.push(s.u);
  save();
  return s;
}
function campMenu(s) {
  const foe = E.some(e => !e.dead && e.st === 'fight' && e.p.distanceTo(P.p) < 60);
  choose(
    'Campfire',
    'You will wake here if you die.',
    [
      {
        t: 'Cook and make things',
        d: 'Your pack, with a fire to hand.',
        fn: () => {
          pkTab = 'craft';
          pack();
          atFire = true;
          repack();
        }
      },
      {
        t: 'Rest a while',
        d: foe ? 'Not with them so close.' : 'Heals you fully and leaves you fed. Time passes.',
        dis: foe,
        fn: () => {
          P.black = 2;
          P.hp = P.max;
          P.fedT = Math.max(P.fedT, 120);
          P.psn = 0;
          P.water = Math.max(20, P.water - 6);
          P.home = { x: s.x + 1.4, z: s.z + 1.4 };
          for (const n of NODES) n.back = 0;
          for (const g of GR) if (!g.up && !g.boss) g.cd = Math.min(g.cd, 60);
          WX.t = Math.max(WX.t, 60);
          toast('You rest', 2);
          save();
        }
      },
      {
        t: 'Put the fire out',
        d: 'You get the wood back.',
        fn: () => {
          unset(s);
          give('wood', 2);
        }
      }
    ],
    { close: 1 }
  );
}
/* ---------- thirst, poison, food ---------- */
function updBody(dt) {
  if (P.dead || mode !== 'play') return;
  const on = P.q.ez !== 1,
    dark = P.shade || SUN.night > 0.5;
  if (on && P.stage >= 2) {
    let r = 0.085;
    if (dark) r *= 0.4;
    if (P.sprint && !P.ride) r *= 1.6;
    if (P.eq.hat) r *= 0.65;
    if (P.fedT > 0) r *= 0.7;
    if (WX.on > 0.4 && !UG) r *= 1.4;
    const b = P.water;
    P.water = Math.max(0, P.water - r * dt);
    if (b > 30 && P.water <= 30)
      toast(
        P.can
          ? `You are getting thirsty. Press ${kn('KeyX')} to drink.`
          : 'You are getting thirsty. Find water, or a cactus.',
        5
      );
    if (P.water <= 0 && P.hp > 30) P.hp -= 0.7 * dt;
  } else P.water = Math.max(P.water, 60);
  if (P.fedT > 0) {
    P.fedT -= dt;
    heal(1.1 * dt);
    if (P.fedT <= 0) toast('You are hungry again', 2.5);
  }
  if (P.bnd > 0) {
    P.bnd -= dt;
    heal(9 * dt);
  }
  if (P.psn > 0) {
    P.psn -= dt;
    P.hp = Math.max(5, P.hp - 3 * dt);
    if (Math.random() < dt * 1.2) hurtF = Math.max(hurtF, 0.35);
  }
}
function sip() {
  if (P.can <= 0) {
    toast('Your canteens are dry. Fill them at any water.', 3);
    return;
  }
  if (P.water >= 97) {
    toast('You are not thirsty', 1.6);
    return;
  }
  P.can--;
  drinkW(45);
  SFX.gulp();
  toast('You drink. ' + P.can + ' left', 1.8);
}
const fillUp = () => {
  P.can = P.cans;
  P.water = 100;
  SFX.gulp();
  toast('Canteens filled', 2.5);
  save();
};
/* ---------- weather ---------- */
const WX = { t: 420, on: 0, go: 0, a: 1 };
let fog0 = null,
  INN = 0;
const _dC = new T.Color();
function updWx(dt) {
  WX.t -= dt;
  if (WX.go > 0) {
    WX.go -= dt;
    WX.on = damp(WX.on, WX.go > 6 ? 1 : 0, 0.35, dt);
  } else {
    WX.on = damp(WX.on, 0, 0.6, dt);
    if (WX.t <= 0) {
      if (UG || BOSS || mode !== 'play' || P.stage < 4) {
        WX.t = 40;
      } else {
        WX.t = rand(560, 840);
        WX.go = rand(70, 95);
        WX.a = rand(TAU);
        big('A wall of sand', 'It strips their light, and it hides you');
        SFX.growl(0.25);
      }
    }
  }
  if (WX.on > 0.05 && !UG && mode === 'play') {
    const c = cam.position,
      ax = Math.cos(WX.a),
      az = Math.sin(WX.a),
      inn = roofAt(c.x, c.z) > c.y + 0.3;
    for (let i = 0; i < 4; i++)
      if (Math.random() < WX.on * dt * 70) {
        const x = c.x - ax * rand(4, 22) + rand(-16, 16),
          z = c.z - az * rand(4, 22) + rand(-16, 16);
        if ((inn && Math.hypot(x - c.x, z - c.z) < 7) || roofAt(x, z) > H(x, z) + 2) continue;
        part(
          x,
          H(x, z) + rand(0.1, 5),
          z,
          ax * rand(12, 20),
          rand(-0.4, 1.2),
          az * rand(12, 20),
          rand(0.7, 1.4),
          rand(0.6, 2.6),
          DUST,
          { a: 0.2, gr: 1.1 }
        );
      }
  }
}
/* the last word on light before a frame is drawn: storms, and being underground */
function envFx() {
  if (mode === 'play' && ov && ov !== 'say' && ov !== 'cut' && fog0 !== null) return;
  CLD.tc = lerp(0.585 + 0.085 * Math.sin(TIME * 0.007 + 1.2), 0.8, UG ? 0 : WX.on);
  if (fog0 === null) fog0 = cU.fog.value;
  const s = UG ? 0 : WX.on;
  cU.fog.value = UG ? 0 : fog0 * (1 + 13 * s);
  {
    const inn =
      !UG && !CUT && SUN.night < 0.5 && roofAt(cam.position.x, cam.position.z) > cam.position.y + 0.4 ? 1 : 0;
    INN = damp(INN, inn, 2.4, 0.03);
    if (INN > 0.01) {
      GU.gInd.value.multiplyScalar(1 - 0.52 * INN);
      hemi.intensity *= 1 - 0.45 * INN;
    }
  }
  if (UG) {
    sunL.intensity = 0.0001;
    hemi.intensity = 0.05;
    GU.gInd.value.setRGB(0.012, 0.009, 0.007);
  } else if (s > 0.02) {
    const g = 0.3 + 0.75 * (1 - SUN.night) * Math.max(0.12, SUN.dir.y + 0.2);
    skyU.uZ.value.lerp(_dC.setRGB(0.62 * g, 0.44 * g, 0.28 * g), s * 0.9);
    skyU.uHz.value.lerp(_dC.setRGB(0.78 * g, 0.56 * g, 0.36 * g), s * 0.8);
    sunL.intensity *= 1 - 0.86 * s;
    hemi.intensity *= 1 + 1.5 * s;
  }
  const L = VM.lamp;
  if (L)
    L.intensity = damp(
      L.intensity,
      P.lampOn && mode === 'play' ? (UG ? 26 : SUN.night > 0.4 || P.shade ? 13 : 5) : 0,
      9,
      0.016
    );
}
/* ---------- treasure maps ---------- */
const TMAPS = [
  { n: 'Map with a coffee ring', x: -52, z: 128, item: 'rattler' },
  { n: 'Map drawn by a child', x: 112, z: 44, tier: 2 },
  { n: 'Map with one word on it', x: -172, z: -62, item: 'thunder' },
  { n: 'Map cut from a tent', x: 92, z: -112, tier: 2 },
  { n: 'Map in very good handwriting', x: -28, z: 196, item: 'dune' }
];
const TWORD = [
  'Behind the homestead, where the wires do not go.',
  'it is by the BIG rock i was six',
  'Waltz.',
  'Half way to the gallows. We buried it standing up.',
  'You will find it exactly where I say it is. I am never wrong.'
];
function dropMap(p) {
  const L = TMAPS.map((_, i) => i).filter(i => !P.maps.includes(i));
  if (!L.length) return;
  const i = pick(L);
  giveMap(i);
}
function giveMap(i) {
  if (P.maps.includes(i)) return;
  P.maps.push(i);
  const M = MOUNDS.find(m => m.id === 't' + i);
  if (M && !M.done) {
    M.hid = false;
    M.g.visible = true;
    M.sp = 1;
  }
  SFX.page();
  toast('A treasure map. It is in your pack (I).', 6);
  save();
}
function treasure(i) {
  const q = TMAPS[i],
    c = document.createElement('canvas'),
    n = (c.width = c.height = 460),
    g = c.getContext('2d'),
    r = rng(i * 7 + 5),
    ox = q.x + (r() - 0.5) * 46,
    oz = q.z + (r() - 0.5) * 46,
    R = 150;
  const d = g.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const X = ox + (x / n - 0.5) * R,
        Z = oz + (y / n - 0.5) * R,
        h = H(X, Z),
        s = clamp((H(X - 2, Z - 2) - H(X + 2, Z + 2)) * 0.16 + 0.88, 0.5, 1.12),
        e = Math.abs(((h % 2) + 2) % 2) < 0.13 ? 0.78 : 1,
        rd = roadD(X, Z)[0],
        v = s * e,
        k = (y * n + x) * 4,
        ed = Math.min(x, y, n - x, n - y),
        b = ed < 14 + 8 * Math.sin(x * 0.09) * Math.cos(y * 0.07) ? 0.72 : 1;
      d.data[k] = (rd < 3 ? 196 : 228) * v * b;
      d.data[k + 1] = (rd < 3 ? 150 : 196) * v * b;
      d.data[k + 2] = (rd < 3 ? 96 : 142) * v * b;
      d.data[k + 3] = 255;
    }
  g.putImageData(d, 0, 0);
  const px = (x, z) => [((x - ox) / R) * n + n / 2, ((z - oz) / R) * n + n / 2];
  g.fillStyle = g.strokeStyle = '#3a1f10';
  g.lineWidth = 3;
  g.font = 'italic 600 20px Grenze,Georgia,serif';
  g.textAlign = 'center';
  for (const k in SITES) {
    const s = SITES[k],
      [X, Y] = px(s.x, s.z);
    if (X > 20 && Y > 20 && X < n - 20 && Y < n - 20) {
      g.beginPath();
      g.moveTo(X - 12, Y + 8);
      g.lineTo(X - 12, Y - 4);
      g.lineTo(X, Y - 14);
      g.lineTo(X + 12, Y - 4);
      g.lineTo(X + 12, Y + 8);
      g.closePath();
      g.stroke();
      g.fillText(s.name, X, Y + 28);
    }
  }
  const [X, Y] = px(q.x, q.z);
  g.strokeStyle = '#a32410';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(X - 13, Y - 12);
  g.lineTo(X + 12, Y + 13);
  g.moveTo(X + 13, Y - 13);
  g.lineTo(X - 12, Y + 12);
  g.stroke();
  openOv(
    'note',
    `<div class="paper tm"><h2>${esc(q.n)}</h2><div id="tmc"></div><p><i>${esc(TWORD[i])}</i></p><p>North is up. Dig with ${kn('KeyF')} where the cross is. Vultures circle over it.</p></div><i class="hint">${inp.touch ? 'Tap to put it away' : kn('KeyE') + ' to put it away'}</i>`
  );
  $('tmc').append(c);
}
/* what a gun's gifts do to one shot */
function giftMul(g) {
  let m = 1;
  if (g.a.includes('ninth')) {
    g.nn = (g.nn || 0) + 1;
    if (g.nn % 9 === 0) {
      m *= 5;
      SFX.bell(0.18);
      flash(cam.position.clone(), 30, 0xffd080, 0.1);
    }
  }
  if (g.a.includes('crescendo')) {
    const s = VS_;
    s.cres = TIME - (s.crT || 0) < 0.5 ? Math.min(1.2, (s.cres || 0) + 0.035) : 0;
    s.crT = TIME;
    m *= 1 + s.cres;
  }
  return m;
}
function giftHit(e, g) {
  if (e.dead) {
    if (g.a.includes('prospect')) {
      dropMat(Math.random() < 0.22 ? 'sun' : 'scrap', 1 + ((Math.random() * 2) | 0), chest(e, new V3()));
    }
    return;
  }
  if (g.a.includes('midnight') && !SHD.some(s => s.e === e)) SHD.push({ e, p: e.p.clone(), r: 1.7, t: 4 });
  if (g.a.includes('venom')) {
    e.burn = 4;
    e.bd = gunD(g) * (GT[g.t].pel || 1) * 0.1;
  }
  if (g.a.includes('tide') && !e.boss && !(e.tdT > TIME)) {
    e.tdT = TIME + 2.5;
    e.stun = Math.max(e.stun || 0, 0.7);
    e.v.addScaledVector(_w.copy(e.p).sub(P.p).setY(0).normalize(), 3.5);
  }
}
NOTEN = Object.keys(NOTES).length;
