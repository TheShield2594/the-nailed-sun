/* ---------- overlays ---------- */
let ovClose = null,
  wantLock = false;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
function openOv(kind, html, close) {
  if (ov === 'cut') return;
  ov = kind;
  ovClose = close || null;
  OV.innerHTML = html;
  OV.className = 'on ' + kind;
  OV.scrollTop = 0;
  inp.fire = inp.aim = false;
  if (kind !== 'say') {
    inp.k = {};
    inp.sunB = false;
    if (document.pointerLockElement) {
      wantLock = true;
      document.exitPointerLock();
    }
  }
  const b = OV.querySelector('button:not([disabled])');
  if (b) b.focus({ preventScroll: true });
}
function closeOv() {
  if (ov === 'cut') return;
  if (ov === 'note' || ov === 'book') {
    readOut.id = null;
    voStop();
  }
  const f = ovClose;
  ov = null;
  ovClose = null;
  OV.className = '';
  OV.innerHTML = '';
  inp.fire = false;
  if (mode === 'play') lock();
  if (f) f();
}
function lock() {
  if (inp.touch || inp.pad) return;
  try {
    const r = cv.requestPointerLock();
    if (r && r.catch) r.catch(() => {});
  } catch (e) {}
  cv.focus();
}
function choose(title, sub, opts, o = {}) {
  openOv(
    'choose',
    `<div class="sheet"><h2>${esc(title)}</h2><p class="sub">${esc(sub)}</p><div class="opts ${o.cls || ''}">${opts.map((q, i) => `<button data-i="${i}" ${q.dis ? 'disabled' : ''}><b>${esc(q.t)}</b><span>${esc(q.d)}</span>${q.tag ? `<em>${esc(q.tag)}</em>` : ''}<kbd>${i + 1}</kbd></button>`).join('')}</div>${o.close ? '<button class="plain" data-i="x">Leave</button>' : ''}</div>`,
    o.onclose
  );
  OV.pickI = i => {
    if (i === 'x') {
      closeOv();
      return;
    }
    const q = opts[i];
    if (!q || q.dis) return;
    ovClose = null;
    closeOv();
    q.fn();
  };
  OV.canX = !!o.close;
}
OV.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b && b.dataset.i !== undefined) {
    OV.pickI(b.dataset.i === 'x' ? 'x' : +b.dataset.i);
    return;
  }
  if (b && b.dataset.a) {
    ACT[b.dataset.a](b);
    return;
  }
  if (ov === 'note' || ov === 'say') nextOv();
});
function nextOv() {
  if (ov === 'say') sayN();
  else if (ov === 'note') closeOv();
}
let sayQ = null;
function say(n, lines, then) {
  sayQ = { n, lines, i: 0, then };
  sayR();
}
function sayR() {
  openOv(
    'say',
    `<div class="talk"><b>${esc(sayQ.n)}</b><p>${esc(sayQ.lines[sayQ.i])}</p><i>${inp.touch ? 'Tap' : kn('KeyE')} to go on</i></div>`
  );
  if (!voSay(sayQ.n, sayQ.lines[sayQ.i])) tone(520 + rand(80), 0.5, 0.05, 'sine', 480);
}
function sayN() {
  if (++sayQ.i < sayQ.lines.length) sayR();
  else {
    const t = sayQ.then;
    voStop();
    closeOv();
    if (t) t();
  }
}
const noteHTML = id => {
  const [a, b, c] = NOTES[id];
  return `<h2>${esc(a)}</h2>${b ? `<h3>${esc(b)}</h3>` : ''}${c
    .split('\n\n')
    .map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('')}`;
};
function readOut(id) {
  const L = NOTES[id][2].split('\n\n').map(p => p.replace(/\n/g, ' '));
  let i = 0;
  const go = () => {
    if ((ov !== 'note' && ov !== 'book') || readOut.id !== id || i >= L.length) return;
    const t = L[i++],
      l = voSay('note', t);
    setTimeout(go, Math.max(0.2, l + 0.45) * 1000);
  };
  readOut.id = id;
  voStop();
  setTimeout(go, 350);
}
function showNote(id) {
  readOut(id);
  openOv(
    'note',
    `<div class="paper">${noteHTML(id)}</div><i class="hint">${inp.touch ? 'Tap to put it away' : `${kn('KeyE')} to put it away. ${kn('KeyJ')} reads it again.`}</i>`
  );
}
// [the keys as the game knows them, what they do]. A plain sentence instead of a list cannot be changed
const KEYS = [
  [['KeyW', 'KeyA', 'KeyS', 'KeyD'], 'Move'],
  ['Mouse', 'Look and shoot'],
  ['Right mouse', 'Aim down the sights. Wheel zooms a scope'],
  [['KeyN'], 'Aim, without the mouse'],
  [['KeyQ'], 'Hold it to take hold of the sun'],
  [['KeyE'], 'Open, take, read, talk'],
  [['KeyF'], 'Shovel: dig or strike'],
  [['KeyR'], 'Reload'],
  ['1 2 3, wheel', 'Change gun'],
  [['Tab'], 'Tap for your book, hold for the weapon wheel'],
  [['ShiftLeft'], 'Run'],
  [['KeyC'], 'Crouch, or slide while running'],
  [['Space'], 'Jump. Lets go of a rope or a line'],
  [['KeyH'], 'Drink a tonic'],
  [['KeyV'], 'Shadowstep (second nail)'],
  [['KeyG'], 'Sun lance (third nail)'],
  [['KeyI', 'KeyM', 'KeyK', 'KeyJ'], 'Pack, map, jobs, pages'],
  [['KeyX'], 'Drink from a canteen'],
  [['KeyT'], 'Throw'],
  [['KeyL'], 'Lantern'],
  [['KeyO'], 'Read an omen'],
  [['KeyZ'], 'Call your horse']
];
const TKEYS = [
  ['Left thumb', 'Move. Push far to run'],
  ['Right thumb', 'Look'],
  ['Sun button', 'Hold, then slide your other thumb to drag the sun'],
  ['Use', 'Open, take, read, talk'],
  ['Spade', 'Dig or strike'],
  ['Swap', 'Tap to change gun, hold for the wheel']
];
const CREDITS = [
  'Scanned scenery from Poly Haven. People, animals and motion capture from Microsoft Rocketbox, MIT licence. Built with three.js. Lettering in Grenze Gotisch and Grenze by Omnibus-Type.',
  'The townsfolk, Brother Tallow, Sister Vitrine, Mother Meridian, Wren, the dog, the coyotes and the water crane were made for this game with Tripo. The red rocks and the standing stones were made for it in Blender.',
  'Models from Sketchfab, adapted.',
  'CC BY: Saloon Interior by LaurenD, Flintlock Rifle by Robert Berrier, Locomotive by yanix, Railway Container by snofaeratu, DAOtown Building Kit by m3org, Western Safe by Thomas_Crozelon, FP Arms, Cultist, Skeleton Lord and Portal by DJMaesen, Henry Rifle by Zverev Kirill, Shotgun by Ryan_Nein, Saguaro by PlantCatalog, Sister Vesper and Iron Vagabond by 6, Old Shovel by Oliver Triplett, PPSh-41 by Leonard Doye, Minecart by Veeds, Abandoned Mine Entrance, Crimson Death Knight, Gaunt Hourglass Reaper, Arbalest Marksman and Corrupted Fallen Priest by Pigcraft, Camel by kenchoo, Stag by iRahulRajput, Goat by Tolibjon, White-headed Vulture by The Watt Institution, Crow by Alexei Ostapenko.',
  'CC BY-SA: Covered Wagon by shuvalov.di.',
  'Non-commercial: .38 Revolver by David Boese, Horse by kenchoo, Timber Rattlesnake by DigitalLife3D.',
  'Music written for this game and played on samples from the VSCO 2 Community Orchestra, public domain, with guitar samples from tonejs-instruments, CC BY 3.0.',
  'The voices are made by a computer (Kokoro, Apache 2.0). Nobody was recorded.',
  'Links are in licenses.txt.'
];
let pmK = 'keys';
function menu() {
  const g = goal()[0],
    b = (a, t, p) =>
      `<button data-a="${a}" ${p ? `data-p="${p}" class="${p === pmK ? 'on' : ''}"` : ''}>${t}</button>`;
  openOv(
    'menu',
    `<div class="pm"><nav aria-label="Pause menu"><p>${esc(g)}.</p><p>${esc(saveLine(state(), 1))}</p>${b('close', 'Resume')}${b('pk', 'Pack')}${b('mp', 'Map')}${b('jb', 'Jobs')}${b('jr', 'Pages')}${b('pane', 'Settings', 'set')}${b('pane', 'Controls', 'keys')}${b('pane', 'Credits', 'cred')}</nav><section class="pn">${PANE[pmK]()}</section></div>`
  );
  fillR(OV);
}
OV.addEventListener('input', setIn);
const ACT = {
  close: () => closeOv(),
  page: b => journal(b.dataset.p),
  jr: () => book('pages'),
  mp: () => book('map'),
  jb: () => book('jobs'),
  ...UIACT,
  go: b => travel(b.dataset.k),
  cont: () => closeOv(),
  pk: () => book('pack'),
  pane: b => {
    pmK = b.dataset.p;
    menu();
    OV.querySelector(`[data-p=${pmK}]`).focus();
  },
  ql: segGo,
  aimt: segGo,
  ts: segGo,
  key: b => keyAsk(b),
  keys0: b => keyBack(b),
  thirst: segGo,
  ...PACKACT
};
function travel(k) {
  P.cl = P.zp = null;
  if (P.ride) {
    const a = P.ride;
    dismount();
    a.st = 'wait';
    a.p.set(P.found[k][0] + 3, 0, P.found[k][1] + 3);
  }
  let h = P.found[k];
  {
    const s = SITES[k];
    if (Math.abs(H(h[0], h[1]) - s.h) > 5 || grad(h[0], h[1], 1) > 0.8) {
      const a = Math.atan2(h[0] - s.x, h[1] - s.z);
      h = [s.x + Math.sin(a) * s.r * 0.86, s.z + Math.cos(a) * s.r * 0.86];
    }
  }
  closeOv();
  P.black = 1;
  P.p.set(h[0], H(h[0], h[1]) + 0.1, h[1]);
  P.v.set(0, 0, 0);
  P.home = { x: h[0], z: h[1] };
}
function shop() {
  const buy = (c, f) => () => {
      P.coin -= c;
      f();
      SFX.coin();
      shop();
    },
    A = 20 + P.lv * 4,
    Gc = 70 + P.lv * 18,
    Hc = 90 + (P.hpB || 0) * 80;
  choose(
    'The Last Call',
    `You have ${P.coin} coin.`,
    [
      {
        t: 'A tonic',
        d: `Restores 60 health. You carry ${P.tonic} of 5.`,
        tag: '25 coin',
        dis: P.coin < 25 || P.tonic >= 5,
        fn: buy(25, () => P.tonic++)
      },
      {
        t: 'Fill every pouch',
        d: 'All ammunition, to the brim.',
        tag: A + ' coin',
        dis: P.coin < A,
        fn: buy(A, () => {
          for (const k in AMMO) P.ammo[k] = AMMO[k][2];
        })
      },
      {
        t: 'Something from under the bar',
        d: 'A gun, sight unseen. Better than you would find lying about.',
        tag: Gc + ' coin',
        dis: P.coin < Gc,
        fn: () => {
          P.coin -= Gc;
          SFX.coin();
          dropItem('gun', new V3(P.p.x, P.p.y + 1.3, P.p.z), { gun: rollGun(2.2, P.lv + 1) });
        }
      },
      {
        t: 'The good bottle',
        d: '+15 health, for keeps.',
        tag: Hc + ' coin',
        dis: P.coin < Hc,
        fn: buy(Hc, () => {
          P.hpB = (P.hpB || 0) + 1;
          P.max += 15;
          heal(999);
        })
      }
    ],
    { close: 1 }
  );
}
function forge() {
  const cost = g => Math.round((45 + g.up * 55 + g.rar * 20) * (P.q.b_abel ? 0.67 : 1));
  choose(
    'Your anvil',
    `Your hands remember. You have ${P.coin} coin.`,
    P.guns.map(g => ({
      t: g.name + (g.up ? ' +' + g.up : ''),
      d: `Damage ${dtxt(g)} to ${dtxt({ ...g, up: g.up + 1 })}`,
      tag: g.up >= 6 ? 'As good as it gets' : cost(g) + ' coin',
      dis: g.up >= 6 || P.coin < cost(g),
      fn: () => {
        P.coin -= cost(g);
        g.up++;
        SFX.clang();
        setTimeout(SFX.clang, 260);
        save();
        forge();
      }
    })),
    { close: 1 }
  );
}
const dtxt = g => {
  const n = GT[g.t].pel || 1;
  return Math.round(gunD(g)) + (n > 1 ? ' x ' + n : '');
};
/* ---------- ending ---------- */
let END = null;
function finale() {
  choose(
    'Wren is awake',
    "She has been ten past four for forty years. The sun is a chain's length away. It would come down with one hand.",
    [
      {
        t: 'Let it be night',
        d: 'Set the sun. Let it rise again tomorrow, and mean it.',
        fn: () => startEnd(0)
      },
      { t: 'Drive the nail back in', d: 'Nobody dies at noon. Not even her.', fn: () => startEnd(1) }
    ]
  );
}
function startEnd(k) {
  mode = 'end';
  END = { k, t: 0, i: -1 };
  SUN.lock = true;
  SUN.held = false;
  for (const e of [...E]) removeE(e);
  BOSS = null;
  if (k === 0) {
    SUN.el = 20 * D2R;
    SUN.az = SUN.taz = 180 * D2R;
    SUN.tel = -14 * D2R;
  } else {
    SUN.az = SUN.taz = 180 * D2R;
    SUN.tel = 80 * D2R;
  }
  $('cine').className = 'on';
}
const ENDT = [
  [
    'You close your hand around the sun one last time.',
    'You do not pull. You let go.',
    'It goes down the way it always meant to, slowly, and a little red.',
    '"Oh," says Wren. "There they are."',
    'She counts forty-one stars. Then she sleeps, and it is only sleep, and then it is not.',
    'All over Vesper the lamps are lit in windows. One by one, politely, they go out.',
    'In the morning there is a morning.'
  ],
  [
    'You were always good with a hammer.',
    'The great nail goes in without a creak.',
    'The light settles over Vesper like a sheet over a chair.',
    '"It is all right," says Wren. "I am not cross."',
    'You kneel, and you look up, and after a while it stops hurting.',
    'It is ten past four on Thursday.',
    'It is ten past four on Thursday.'
  ]
];
function updEnd(rdt) {
  const q = END;
  q.t += rdt;
  const n = Math.floor(q.t / 5.4),
    s = SITES.spire;
  if (q.k === 0) ((SUN.el = lerp(18, -15, ss(2, 30, q.t)) * D2R), (SUN.tel = SUN.el));
  const a = PI * 0.02 + q.t * 0.006;
  cam.position.set(s.x + Math.sin(a) * 3 - 2.2, s.h + 2.1 + q.t * 0.05, s.z - 3 + 0 * q.t);
  const tx = s.x,
    tz = s.z + 60;
  cam.position.set(s.x + 3.4, s.h + 1.9 + q.t * 0.02, s.z + 3.2);
  cam.lookAt(tx, s.h + lerp(10, q.k ? 34 : 26, ss(4, 34, q.t)), tz);
  vmShow(0);
  chain.visible = q.k === 1;
  if (n !== q.i) {
    q.i = n;
    if (n < 7) {
      $('cine').innerHTML = `<p>${esc(ENDT[q.k][n])}</p>`;
      SFX.bell(0.25);
      const v = [
        { 3: 'e0a', 4: 'e0b', 5: 'e0c' },
        { 3: 'e1a', 6: 'e1b' }
      ][q.k][n];
      if (v) voSay(...LN[v], { v: 1 });
    } else if (n === 8) {
      P.won = q.k + 1;
      P.stage = 10;
      save();
      const m = Math.round(P.time / 60);
      $('cine').innerHTML =
        `<div class="fin"><h1>The Nailed Sun</h1><p>${q.k === 0 ? 'Vesper has its evening back.' : 'Noon holds.'}</p><ul><li><b>${m}</b> minutes</li><li><b>${P.kills}</b> laid to rest</li><li><b>${P.pages.length}</b> of ${NOTEN} pages</li><li><b>${P.digs}</b> dug up</li><li><b>${P.deaths}</b> times buried</li></ul><button id="stay">Stay in Vesper</button></div>`;
      if (document.pointerLockElement) document.exitPointerLock();
      $('stay').onclick = () => {
        $('cine').className = '';
        $('cine').innerHTML = '';
        mode = 'play';
        vmShow(1);
        SUN.lock = false;
        SUN.nightT = 1e9;
        SUN.tel = q.k === 0 ? 30 * D2R : 60 * D2R;
        P.nails = 3;
        P.p.set(0, H(0, -215) + 0.1, -215);
        chain.visible = q.k === 1;
        lock();
      };
    }
  }
}
/* ---------- save ---------- */
P.opened = new Set();
const SKEY = 'nailed-sun-1',
  SF = [
    'sr',
    'hp',
    'max',
    'xp',
    'lv',
    'coin',
    'tonic',
    'guns',
    'cur',
    'ammo',
    'om',
    'kills',
    'glove',
    'shovel',
    'nails',
    'pages',
    'stage',
    'q',
    'marbles',
    'bounty',
    'found',
    'deaths',
    'won',
    'time',
    'digs',
    'home',
    'moved',
    'first',
    'hpB',
    'bag',
    'gx',
    'eq',
    'water',
    'fedT',
    'slots',
    'cans',
    'can',
    'thr',
    'maps',
    'lamp',
    'lampOn',
    'rel',
    'kinds',
    'horse',
    'hint_',
    'x_satchel',
    'x_skinw',
    'x_lantern',
    'game',
    'ms',
    'trk',
    'trkN',
    'bd',
    'bn',
    'bs',
    'fog',
    'wp',
    'sty',
    'dp'
  ];
function state() {
  fogPack();
  const o = {};
  for (const k of SF) o[k] = P[k];
  // dead in the deep mine: the haul is lost already, and so is what lay around
  const gone = P.dead && P.dp;
  if (gone) o.dp = null;
  o.x = UG
    ? [ENTR[UG][0], H(...ENTR[UG]) + 0.1 + (UG === 'hold' ? 4 : 0), ENTR[UG][1], P.yaw]
    : [P.p.x, P.p.y, P.p.z, P.yaw];
  o.sets = SETS.filter(s => s.k !== 'trap').map(s => [s.k, s.x, s.z, s.a]);
  o.sun = [SUN.az, Math.max(SUN.el, 0.2)];
  o.op = [...P.opened];
  o.dug = MOUNDS.filter(m => m.done).map(m => m.id);
  o.rev = MOUNDS.filter(m => m.sp !== undefined || (/^(p|t\d)/.test(m.id) && !m.hid)).map(m => m.id);
  o.f = Object.keys(P).filter(k => /^(n\d|k_|e_|o_|mb\d)/.test(k));
  o.rd = NAILS.map(n => !!n.ready);
  o.omens = omens;
  o.hv = 2;
  o.gd = IT.filter(i => i.kind === 'gun' && i.gun.rar > 1 && !(gone && inDeep(i.p.x)))
    .slice(-12)
    .map(i => [+i.p.x.toFixed(2), +i.p.y.toFixed(2), +i.p.z.toFixed(2), i.gun, i.old ? 1 : 0]);
  if (NEM && !NEM.dead)
    o.nem = [NEM.nm, +NEM.p.x.toFixed(1), +NEM.p.y.toFixed(1), +NEM.p.z.toFixed(1), NEM.lv, NEM.coin];
  return JSON.parse(JSON.stringify(o));
}
const SKB = SKEY + '-b';
let svBad = 0,
  SAVEN = '';
// is this really a save, with everything load() leans on
function okSave(s) {
  const n = v => typeof v === 'number' && isFinite(v),
    A = Array.isArray;
  return (
    !!s &&
    typeof s === 'object' &&
    A(s.x) &&
    s.x.length >= 4 &&
    s.x.slice(0, 4).every(n) &&
    A(s.sun) &&
    s.sun.length >= 2 &&
    s.sun.slice(0, 2).every(n) &&
    A(s.op) &&
    A(s.dug) &&
    A(s.rev) &&
    A(s.f) &&
    A(s.rd) &&
    n(s.hp) &&
    n(s.max) &&
    s.max > 0 &&
    n(s.lv) &&
    A(s.guns) &&
    s.guns.length > 0 &&
    s.guns.every(g => g && GT[g.t] && n(g.rar) && A(g.a)) &&
    (!s.gx || A(s.gx)) &&
    A(s.pages) &&
    !!s.q &&
    typeof s.q === 'object'
  );
}
const rdSave = k => {
  try {
    const r = localStorage.getItem(k);
    if (r === null) return { none: 1 };
    try {
      const s = JSON.parse(r);
      return okSave(s) ? { s } : { bad: r };
    } catch (e) {
      return { bad: r };
    }
  } catch (e) {
    return { none: 1 };
  }
};
// the newest good one. A damaged save is put aside, not thrown away
function findSave() {
  const a = rdSave(SKEY),
    b = rdSave(SKB);
  SAVEN = '';
  if (a.s) return a.s;
  if (a.bad)
    try {
      localStorage.setItem(SKEY + '-bad', a.bad);
    } catch (e) {}
  if (b.s) {
    if (a.bad) SAVEN = 'Your newest save was damaged. This is the one from just before it.';
    return b.s;
  }
  if (a.bad) SAVEN = 'A saved game was here, but it is damaged and could not be read.';
  return null;
}
function save() {
  if (mode !== 'play' || TRN || SG_ || CUT) return;
  try {
    const t = JSON.stringify(state()),
      o = rdSave(SKEY);
    if (o.s) localStorage.setItem(SKB, JSON.stringify(o.s));
    localStorage.setItem(SKEY, t);
    svBad = 0;
  } catch (e) {
    if (!svBad) {
      svBad = 1;
      toast(
        'This browser would not save the game. Check that it allows sites to store data, and that the disk is not full.',
        9
      );
    }
  }
}
function gfxLost() {
  paused_ = true;
  let kept = mode === 'play';
  try {
    save();
  } catch (e) {
    kept = false;
  }
  if (document.exitPointerLock) document.exitPointerLock();
  try {
    AC && AC.suspend();
  } catch (e) {}
  $('gfxp').textContent =
    'The graphics driver stopped or restarted. ' +
    (kept && !svBad && !(TRN || SG_ || CUT)
      ? 'Your game is saved.'
      : mode === 'play'
        ? 'Your last save is safe.'
        : 'Nothing is lost.');
  $('gfx').hidden = false;
  $('gfxb').onclick = () => location.reload();
  $('gfxb').focus();
}
function load(s) {
  for (const k of SF) if (s[k] !== undefined) P[k] = s[k];
  FOG = null;
  fogCv = null;
  if (P.nails > 0 && s.ms === undefined) {
    P.q.brief = 1;
    P.q.c_door = 2;
    P.q.c_smi = P.q.c_wire = 1;
    for (const k of ['tallow', 'vitrine', 'marrow']) if (P['k_' + k]) P.q['bi_' + k] = 1;
  }
  P.p.set(...s.x.slice(0, 3));
  if (s.hv !== 2 && P.p.x < 600) P.p.y = groundY(P.p.x, P.p.z) + 0.1;
  P.yaw = s.x[3];
  SUN.az = SUN.taz = s.sun[0];
  SUN.el = SUN.tel = s.sun[1];
  P.opened = new Set(s.op);
  for (const k of s.f) P[k] = 1;
  omens = s.omens || 0;
  P.guns.forEach(g => (g.id = gid++));
  if (P.hp <= 0) P.hp = P.max;
  for (const m of MOUNDS) {
    if (s.rev.includes(m.id)) {
      m.hid = false;
      m.g.visible = true;
    }
    if (s.dug.includes(m.id)) {
      m.done = true;
      m.hid = false;
      m.g.visible = false;
      const b = m.bx;
      b.hid = false;
      b.g.visible = true;
      b.c.off = false;
      b.y += 0.7;
      b.g.position.y = b.y;
    }
  }
  for (const b of BOXES)
    if (P.opened.has(b.id)) {
      b.open = true;
    }
  for (const p of PAGES)
    if (P.pages.includes(p.id)) {
      p.got = true;
      p.m.visible = false;
    }
  NAILS.forEach((n, i) => {
    n.ready = s.rd[i];
    if (P['n' + i]) {
      n.out = true;
      n.t = 99;
      n.c.off = true;
    }
  });
  if (P.k_tallow) NAILS[0].ready = true;
  if (P.k_vitrine) NAILS[1].ready = true;
  if (P.k_marrow) NAILS[2].ready = true;
  P.gx.forEach(g => (g.id = gid++));
  if (P.q.lens) reveal(LENS.bx, 1);
  if (P.q.sis) reveal(STN.bx, 1);
  for (const q of s.sets || []) place(q[0], [q[1], q[2], q[3]]);
  if (P.horse) {
    let a = FA[P.horse.c];
    if (!a || a.t !== 'horse' || a.leg || a.stab)
      a = mkBeast('horse', 12, 13, { t: 'horse', x: 12, z: 13, al: 0 }, 0);
    if (a && a.t === 'horse') {
      a.mine = 1;
      a.name = P.horse.n;
      saddle(a);
      a.p.set(P.p.x + 4, 0, P.p.z + 4);
      a.st = 'wait';
    }
  }
  if (P.stage >= 9 && !P.pages.includes('wren'))
    mkPage('wren', SITES.spire.x + 0.9, SITES.spire.h + 0.36, SITES.spire.z + 6.2);
  const lay = (x, y, z, g, old) => {
    const i = dropItem('gun', new V3(x, y, z), { gun: g, still: 1, old });
    i.rest = i.ld = 1;
  };
  for (const q of s.gd || [])
    if (Array.isArray(q) && q[3] && GT[q[3].t] && [q[0], q[1], q[2]].every(isFinite)) {
      q[3].id = gid++;
      lay(q[0], q[1], q[2], q[3], q[4]);
    }
  if (Array.isArray(s.nem) && s.nem.slice(1).every(isFinite))
    nemMake(String(s.nem[0]), s.nem[1], s.nem[2], s.nem[3], s.nem[4], s.nem[5]);
  // nothing you earned is ever out of reach: pages and named guns left behind before saves kept them
  const out = k =>
    !P.rel[k] &&
    !(s.gd || []).some(q => q[3] && q[3].name === RELICS[k].name) &&
    ![...P.guns, ...P.gx].some(g => g.name === RELICS[k].name);
  for (const [t, n, r] of [
    ['tallow', 0, 'lastlight'],
    ['vitrine', 1, 'goodbye'],
    ['marrow', 2, 'sermon']
  ])
    if (P['k_' + t]) {
      const N_ = NAILS[n],
        x = N_.x + 2.6,
        z = N_.z + 2.6;
      if (!P.pages.includes(t)) mkPage(t, x, H(x, z), z);
      if (out(r)) lay(x + 1.4, H(x + 1.4, z) + 0.1, z, relic(r, P.lv + 1));
    }
  if (P.k_meridian && out('collection')) {
    const x = SITES.spire.x + 3,
      z = SITES.spire.z + 7;
    lay(x, groundY(x, z) + 0.1, z, relic('collection', P.lv + 1));
  }
  for (const b of BOXES)
    if (b.item && P.opened.has(b.id) && RELICS[b.item] && out(b.item))
      lay(b.x + Math.sin(b.yaw) * 1.1, b.y + 0.5, b.z + Math.cos(b.yaw) * 1.1, relic(b.item, P.lv + 1));
  start0();
}
/* ---------- input ---------- */
const inPlay = () => mode === 'play' && !P.dead,
  canPlay = () => inPlay() && !HAUL.held;
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  const c = kc(e.code);
  // a key that now means something here must not also do what the browser does with it
  if (c !== e.code && mode === 'play' && !ov) e.preventDefault();
  if (mode === 'title') {
    tiKey(e);
    return;
  }
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(c) && !ov) e.preventDefault();
  if (e.repeat || HAUL.held) return;
  if (ov === 'cut') return;
  if (ov === 'choose') {
    const n = +e.key;
    if (n) {
      e.preventDefault();
      OV.pickI(n - 1);
    } else if ((c === 'Escape' || c === 'KeyE') && OV.canX) closeOv();
    return;
  }
  if (ov === 'note' || ov === 'say') {
    if (['KeyE', 'Space', 'Enter', 'Escape'].includes(c)) {
      e.preventDefault();
      nextOv();
    }
    if (ov !== 'say') return;
  } else if (ov === 'book') {
    const t = { KeyI: 'pack', KeyB: 'pack', KeyM: 'map', KeyJ: 'pages', KeyK: 'jobs' }[c];
    if (['Escape', 'Tab', 'KeyP'].includes(c) || (t && t === OV.dataset.k)) {
      e.preventDefault();
      closeOv();
    } else if (t) book(t);
    else if (c === 'KeyQ') bkTurn(-1);
    else if (c === 'KeyE') bkTurn(1);
    return;
  } else if (ov) {
    if (['Escape', 'KeyJ', 'KeyM', 'KeyP', 'Tab', 'KeyI', 'KeyB'].includes(c)) {
      e.preventDefault();
      closeOv();
    }
    return;
  }
  if (!canPlay()) return;
  inp.k[c] = true;
  inp.pad = false;
  if (c === 'KeyE') useNow();
  else act(c);
});
function act(c) {
  if (c === 'KeyR') reload();
  else if (c === 'KeyF') dig();
  else if (c === 'KeyG') lance();
  else if (c === 'KeyV') shadowstep();
  else if (c === 'KeyH') drink();
  else if (c === 'KeyJ') book('pages');
  else if (c === 'KeyM') book('map');
  else if (c === 'KeyK') book('jobs');
  else if (c === 'Tab') whDown(() => book());
  else if (c === 'KeyP' || c === 'Escape') menu();
  else if (c === 'Space') jump();
  else if (c === 'KeyC' || c === 'ControlLeft') crouch();
  else if (/^Digit[123]$/.test(c)) swapTo(+c[5] - 1);
  else if (c === 'KeyN') inp.aim = !inp.aim;
  else if (c === 'KeyO' && omens > 0) omenPick();
  else if (c === 'KeyI' || c === 'KeyB') {
    pkSel = null;
    book('pack');
  } else if (c === 'KeyT') throwIt();
  else if (c === 'KeyX') sip();
  else if (c === 'KeyZ') whistle();
  else if (c === 'KeyL') {
    if (P.lamp) {
      P.lampOn = !P.lampOn;
      tone(900, 0.05, 0.08, 'square', 700, 0, false);
    } else toast('You have no lantern. Make one from scrap, glass and oil.', 3);
  }
}
function crouch() {
  if (P.ride) {
    dismount();
    return;
  }
  if (P.sprint && P.gnd && P.slide <= 0) {
    P.slide = 0.65 + 0.15 * (P.om.spurs || 0);
    const f = 8.5 + P.v.length() * 0.45,
      l = Math.hypot(P.v.x, P.v.z) || 1;
    P.v.x = (P.v.x / l) * f;
    P.v.z = (P.v.z / l) * f;
    SFX.dig();
    P.crouch = true;
  } else P.crouch = !P.crouch;
}
// climb onto or over whatever is in front: rails, crates, wagons, window sills
function vault(mx = 1.7) {
  if (P.ride || P.vt || P.dead || SUN.held) return false;
  const fx = -Math.sin(P.yaw),
    fz = -Math.cos(P.yaw),
    y = P.p.y,
    topAt = d => {
      const x = P.p.x + fx * d,
        z = P.p.z + fz * d,
        t = rayCol(x, y + 2.5, z, 0, -1, 0, 2.5, 'so'),
        g = H(x, z);
      return Math.max(g, t >= 0 ? y + 2.5 - t : -99);
    };
  for (const d of [0.5, 0.75, 1.05]) {
    const T0 = topAt(d),
      h = T0 - y;
    if (h < 0.6) continue;
    if (h > mx) return false;
    if (T0 - H(P.p.x + fx * d, P.p.z + fz * d) < 0.02 && grad(P.p.x + fx * d, P.p.z + fz * d) > 1.05)
      return false;
    const lv = T0 + 0.55;
    if (
      rayCol(P.p.x, lv, P.p.z, fx, 0, fz, d + 0.6, 'so') >= 0 ||
      rayCol(P.p.x, T0 + 0.95, P.p.z, fx, 0, fz, d + 0.6, 'so') >= 0
    )
      return false;
    let e = null;
    for (const q of [0.55, 0.8, 1.1]) {
      const y2 = topAt(d + q);
      if (y2 < T0 - 0.45) {
        if (rayCol(P.p.x, lv, P.p.z, fx, 0, fz, d + q + 0.45, 'so') < 0) e = [d + q + 0.35, y2];
        break;
      }
    }
    if (!e) {
      if (rayCol(P.p.x + fx * (d + 0.3), T0 + 0.1, P.p.z + fz * (d + 0.3), 0, 1, 0, 1.6, 'so') >= 0)
        return false;
      e = [d + 0.35, T0];
    }
    P.vt = {
      t: 0,
      T: 0.3 + 0.13 * h + (e[1] < T0 - 0.3 ? 0.1 : 0),
      x: P.p.x,
      y,
      z: P.p.z,
      X: P.p.x + fx * e[0],
      Z: P.p.z + fz * e[0],
      Y: e[1],
      top: T0,
      fx,
      fz,
      run: P.sprint
    };
    P.slide = 0;
    P.crouch = false;
    SFX.step(true);
    noiseHit(0.16, 900, 0.16, 'bandpass', 1, 0.5, false);
    return true;
  }
  return false;
}
function jump() {
  P.jb = TIME;
  if (P.vt || letGo()) return;
  if (P.gnd && !P.ride && Math.abs(P.p.y - H(P.p.x, P.p.z)) < 0.12 && grad(P.p.x, P.p.z) > 1.2) return;
  const fw = inp.k.KeyW || inp.k.ArrowUp || inp.jy < -0.3 || (stick && stick.dy < -0.3);
  if (fw && P.gnd && vault()) return;
  if (P.gnd || TIME - P.lg < 0.12) {
    P.jb = -9;
    P.v.y = P.ride ? 7.9 : 7.4;
    P.gnd = false;
    P.lg = -9;
    P.slide = 0;
    P.crouch = false;
  }
}
function drink() {
  if (P.tonic > 0 && P.hp < P.max && !(P.dr > 0)) {
    P.tonic--;
    P.dr = 0.8;
    SFX.gulp();
    heal(60);
  }
}
addEventListener('keyup', e => {
  const c = kc(e.code);
  inp.k[c] = false;
  if (c === 'Tab') {
    e.preventDefault();
    whUp();
  }
});
addEventListener('blur', () => {
  inp.k = {};
  inp.fire = inp.aim = false;
});
const mouseOn = () => canPlay() && !ov && !inp.touch;
addEventListener('mousemove', e => {
  if (!mouseOn()) return;
  if (!document.pointerLockElement && !(e.buttons || inp.noLock)) return;
  const m = 230;
  inp.mx += clamp(e.movementX || 0, -m, m) * sens;
  inp.my += clamp(e.movementY || 0, -m, m) * sens;
  inp.pad = false;
});
cv.addEventListener('mousedown', e => {
  if (!canPlay() || inp.touch) return;
  if (ov === 'say') {
    nextOv();
    return;
  }
  if (ov) return;
  if (!document.pointerLockElement && !inp.noLock) {
    lock();
    if (!inp.lt) {
      inp.lt = 1;
      setTimeout(() => {
        if (!document.pointerLockElement) {
          inp.noLock = true;
          toast('Your browser will not hold the mouse here, so just move it to look.');
        }
      }, 700);
    }
    return;
  }
  if (e.button === 0) inp.fire = true;
  if (e.button === 2) aimDown();
});
let AIMT = false;
try {
  AIMT = localStorage.getItem('nailed-sun-aim') === 'tap';
} catch (e) {}
const aimDown = () => {
    inp.pad = false;
    inp.aim = AIMT ? !inp.aim : true;
  },
  aimUp = () => {
    if (!AIMT) inp.aim = false;
  };
addEventListener('mouseup', e => {
  if (e.button === 0) inp.fire = false;
  if (e.button === 2) aimUp();
});
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener(
  'wheel',
  e => {
    if (!canPlay() || ov) return;
    if (VS_.aim > 0.5 && scoped()) {
      P.scz = clamp((P.scz || 2.1) * (e.deltaY < 0 ? 1.2 : 1 / 1.2), 1.35, 4);
      tone(2100, 0.02, 0.05, 'square', 1800, 0, false);
      return;
    }
    if (P.guns.length < 2) return;
    const n = P.guns.length;
    swapTo((P.cur + (e.deltaY > 0 ? 1 : n - 1)) % n);
  },
  { passive: true }
);
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement) {
    if (wantLock) {
      wantLock = false;
      return;
    }
    if (inPlay() && !ov) menu();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    save();
    if (inPlay() && !ov) menu();
    if (AC) AC.suspend();
  } else if (AC) AC.resume();
});
// touch
const TS_ = {};
let stick = null;
cv.addEventListener(
  'touchstart',
  e => {
    if (!canPlay()) return;
    e.preventDefault();
    inp.touch = true;
    document.body.classList.add('touch');
    for (const t of e.changedTouches) {
      const l = t.clientX < W * 0.42 && !stick;
      TS_[t.identifier] = { x: t.clientX, y: t.clientY, l };
      if (l) stick = { id: t.identifier, x: t.clientX, y: t.clientY, dx: 0, dy: 0 };
    }
  },
  { passive: false }
);
cv.addEventListener(
  'touchmove',
  e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const q = TS_[t.identifier];
      if (!q) continue;
      if (q.l && stick) {
        stick.dx = clamp((t.clientX - stick.x) / 52, -1.3, 1.3);
        stick.dy = clamp((t.clientY - stick.y) / 52, -1.3, 1.3);
      } else {
        inp.mx += (t.clientX - q.x) * 2.6 * sens;
        inp.my += (t.clientY - q.y) * 2.6 * sens;
        q.x = t.clientX;
        q.y = t.clientY;
      }
    }
  },
  { passive: false }
);
const tEnd = e => {
  for (const t of e.changedTouches) {
    if (stick && stick.id === t.identifier) stick = null;
    delete TS_[t.identifier];
  }
};
cv.addEventListener('touchend', tEnd);
cv.addEventListener('touchcancel', tEnd);
for (const b of document.querySelectorAll('#tb button')) {
  const k = b.dataset.k;
  let last = null;
  b.addEventListener(
    'touchstart',
    e => {
      e.preventDefault();
      const t = e.changedTouches[0];
      last = [t.clientX, t.clientY];
      if (k === 'fire') inp.fire = true;
      else if (k === 'sun') inp.sunB = true;
      else if (k === 'use') useNow();
      else if (k === 'aim') inp.aim = !inp.aim;
      else if (k === 'swap') {
        if (canPlay() && !ov)
          whDown(() => {
            if (P.guns.length) swapTo((P.cur + 1) % P.guns.length);
          });
      } else if (canPlay() && !ov) act(k);
    },
    { passive: false }
  );
  b.addEventListener(
    'touchmove',
    e => {
      e.preventDefault();
      const t = e.changedTouches[0];
      if (last) {
        inp.mx += (t.clientX - last[0]) * 2.4 * sens;
        inp.my += (t.clientY - last[1]) * 2.4 * sens;
        last = [t.clientX, t.clientY];
      }
    },
    { passive: false }
  );
  const up = () => {
    if (k === 'fire') inp.fire = false;
    if (k === 'sun') inp.sunB = false;
    if (k === 'swap') whUp();
  };
  b.addEventListener('touchend', up);
  b.addEventListener('touchcancel', up);
}
// gamepad
const PB = {};
function pad(dt) {
  let g = null;
  try {
    for (const q of navigator.getGamepads())
      if (q && q.connected && q.axes.length >= 4) {
        g = q;
        break;
      }
  } catch (e) {
    return;
  }
  if (!g) {
    inp.jx = inp.jy = 0;
    return;
  }
  const dz = v => (Math.abs(v) < 0.14 ? 0 : (v - Math.sign(v) * 0.14) / 0.86),
    pr = i => g.buttons[i] && g.buttons[i].value > 0.35,
    ed = i => {
      const p = pr(i),
        w = PB[i];
      PB[i] = p;
      return p && !w;
    };
  const any = g.buttons.some(b => b.pressed) || g.axes.some(a => Math.abs(a) > 0.3);
  if (any && !inp.pad) {
    inp.pad = true;
  }
  if (!inp.pad) {
    for (let i = 0; i < 16; i++) PB[i] = pr(i);
    return;
  }
  const e = [...Array(16)].map((_, i) => ed(i));
  if (mode === 'title') {
    if (e[13] || e[15]) tiMove(1);
    if (e[12] || e[14]) tiMove(-1);
    if (e[0] || e[9]) (TI.pane ? document.activeElement : TI.b)?.click?.();
    if (e[1] && TI.pane) tiPane(null);
    return;
  }
  if (mode === 'end') {
    if (e[0] && $('stay')) $('stay').click();
    return;
  }
  if (HAUL.held) return;
  if (ov === 'cut') {
    if (CUT) CUT.hk = pr(0) || pr(2);
    return;
  }
  if (ov) {
    if (ov === 'note' || ov === 'say') {
      if (e[0] || e[2] || e[1]) nextOv();
      if (ov !== 'say') return;
    } else {
      if (ov === 'book' && (e[4] || e[5])) {
        bkTurn(e[5] ? 1 : -1);
        return;
      }
      const bs = [...OV.querySelectorAll('button:not([disabled])')],
        i = bs.indexOf(document.activeElement);
      if (e[13] || e[15]) bs[(i + 1) % bs.length]?.focus();
      if (e[12] || e[14]) bs[(i - 1 + bs.length) % bs.length]?.focus();
      if (e[0]) document.activeElement?.click?.();
      if ((e[1] || e[9]) && (ov !== 'choose' || OV.canX)) closeOv();
      return;
    }
  }
  inp.jx = dz(g.axes[0]);
  inp.jy = dz(g.axes[1]);
  const c = v => Math.sign(v) * Math.pow(Math.abs(v), 1.7),
    s = (inp.aim ? 620 : 1250) * sens * dt;
  inp.mx += c(dz(g.axes[2])) * s;
  inp.my += c(dz(g.axes[3])) * s * 0.75;
  {
    const f = pr(7),
      a = pr(6),
      s = pr(4);
    if (f !== PB.f) {
      inp.fire = f;
      PB.f = f;
    }
    if (a !== PB.a) {
      inp.aim = a;
      PB.a = a;
    }
    if (s !== PB.s) {
      inp.sunB = s;
      PB.s = s;
    }
  }
  if (!canPlay()) return;
  if (e[0]) jump();
  if (e[1]) crouch();
  if (e[2]) {
    if (!useNow()) reload();
  }
  if (e[3])
    whDown(() => {
      if (P.guns.length) swapTo((P.cur + 1) % P.guns.length);
    });
  if (inp.wh && !pr(3) && inp.pad) whUp();
  if (e[5]) dig();
  if (e[10]) inp.run = !inp.run;
  if (e[11]) shadowstep();
  if (e[12]) drink();
  if (e[13]) lance();
  if (e[14]) book('jobs');
  if (e[15] && omens) omenPick();
  if (e[8]) book();
  if (e[9]) menu();
}
/* ---------- using things ---------- */
let near = null,
  hold = 0;
function findUse() {
  let b = null,
    bs = -9;
  const d = cam.getWorldDirection(new V3()),
    h = cam.position;
  for (const u of USE) {
    const x = u.x - h.x,
      y = u.y - h.y,
      z = u.z - h.z,
      l = Math.hypot(x, y, z);
    if (l > u.r + 0.6) continue;
    const L = u.label();
    if (!L) continue;
    const f = (x * d.x + y * d.y + z * d.z) / (l || 1);
    if (f < 0.35 && l > 1.1) continue;
    const s = f * 2 - l * 0.35 + (u.pr || 0) * 0.22;
    if (s > bs) {
      bs = s;
      b = u;
    }
  }
  return b;
}
function useNow() {
  if (HAUL.held) return false;
  if (ov === 'say') {
    nextOv();
    return true;
  }
  if (!canPlay() || ov) return false;
  if (!near) {
    if (P.ride) {
      dismount();
      return true;
    }
    useWant = TIME;
    return false;
  }
  if (near.hold) return false;
  useWant = -9;
  near.use();
  near = null;
  return true;
}
let useWant = -9;
/* ---------- player ---------- */
let stepA = 0;
function updP(dt, rdt) {
  if (TRN) trnCarry();
  const k = inp.k;
  let x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + inp.jx,
    z = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + inp.jy;
  if (stick) {
    x += stick.dx;
    z += stick.dy;
  }
  const busy = ov;
  if (busy) x = z = 0;
  let l = Math.hypot(x, z);
  const push = l;
  if (l > 1) {
    x /= l;
    z /= l;
    l = 1;
  }
  if (l < 0.1) inp.run = false;
  if (!SUN.held && !busy) {
    const s = 0.0021 * (cam.fov / 74);
    P.yaw -= inp.mx * s;
    P.pitch = clamp(P.pitch - inp.my * s * (OPT.inv ? -1 : 1), -1.5, 1.5);
  }
  P.sprint =
    (k.ShiftLeft || inp.run || (stick && push > 1.15)) &&
    z < -0.3 &&
    !inp.aim &&
    !SUN.held &&
    P.gnd &&
    VS_.rel <= 0 &&
    (P.water > 0 || !!P.ride) &&
    !P.carry;
  if (P.ride && k.ShiftLeft && z < -0.3) P.sprint = true;
  if (P.sprint && P.slide <= 0) P.crouch = false;
  const sp =
      (z > 0.3 ? 0.8 : Math.abs(x) > Math.abs(z) * 1.5 ? 0.92 : 1) *
      (P.sprint ? 8.3 : P.crouch ? 2.6 : 5.1) *
      (1 + 0.09 * (P.om.spurs || 0)) *
      (P.eq.boots ? 1.06 : 1) *
      (P.q.spd ? 1.05 : 1) *
      (P.carry ? 0.9 : 1) *
      (inp.aim ? 0.62 : 1) *
      (SUN.held ? 0.6 : 1),
    c = Math.cos(P.yaw),
    s = Math.sin(P.yaw),
    wx = (x * c + z * s) * sp,
    wz = (-x * s + z * c) * sp;
  if (P.vt) {
    const q = P.vt;
    q.t += dt / q.T;
    const k = Math.min(1, q.t),
      u = k * k * (3 - 2 * k),
      up = ss(0, 0.55, k),
      dn = q.Y < q.top - 0.3 ? ss(0.55, 1, k) : 0;
    P.p.x = lerp(q.x, q.X, ss(0.15, 1, k) * 0.6 + u * 0.4);
    P.p.z = lerp(q.z, q.Z, ss(0.15, 1, k) * 0.6 + u * 0.4);
    P.p.y = lerp(lerp(q.y, q.top + 0.04, up), q.Y, dn);
    P.vk = Math.sin(k * PI);
    P.gnd = true;
    P.lg = TIME;
    if (q.t >= 1) {
      const s = q.run ? 7 : 4.2;
      P.v.set(q.fx * s, 0, q.fz * s);
      P.vt = null;
      P.vk = 0;
      SFX.step(q.Y > H(P.p.x, P.p.z) + 0.12);
      P.ldv = -1.6;
    } else P.v.set(0, 0, 0);
  }
  // on a dune face a slide keeps going, and you can steer it
  let surf = 0;
  if (P.slide > 0 && P.gnd && !P.vt && Math.abs(P.p.y - H(P.p.x, P.p.z)) < 0.2) {
    const gx = (H(P.p.x + 1, P.p.z) - H(P.p.x - 1, P.p.z)) / 2,
      gz = (H(P.p.x, P.p.z + 1) - H(P.p.x, P.p.z - 1)) / 2,
      v = Math.hypot(P.v.x, P.v.z) || 1,
      dn = -(P.v.x * gx + P.v.z * gz) / v;
    if (dn > 0.13 && v > 4.5) {
      surf = 1;
      P.slide = Math.max(P.slide, 0.3);
      P.v.x -= gx * 13 * dt;
      P.v.z -= gz * 13 * dt;
      const want = Math.atan2(-s, -c),
        cur = Math.atan2(P.v.x, P.v.z),
        d = Math.atan2(Math.sin(want - cur), Math.cos(want - cur)),
        a = cur + clamp(d, -1.5 * dt, 1.5 * dt),
        n = Math.min(16, Math.hypot(P.v.x, P.v.z));
      P.v.x = Math.sin(a) * n;
      P.v.z = Math.cos(a) * n;
      P.sf = (P.sf || 0) + dt;
      if (Math.random() < dt * 9) noiseHit(0.25, 1400, 0.1, 'bandpass', 0.6, 0.7, false);
      for (let i = 0; i < 2; i++)
        if (Math.random() < dt * 60)
          part(
            P.p.x + rand(-0.3, 0.3),
            P.p.y + 0.1,
            P.p.z + rand(-0.3, 0.3),
            -P.v.x * 0.2 + rand(-1, 1),
            rand(0.6, 2),
            -P.v.z * 0.2 + rand(-1, 1),
            1.1,
            0.5,
            DUST,
            { a: 0.5, gr: 2 }
          );
      if (P.sf > 0.9 && !P.q.surf) {
        P.q.surf = 1;
        toast('Dune sliding. Sprint, then crouch, on any steep slope.', 5);
      }
    }
  }
  if (P.dead) P.cl = P.zp = null;
  if (P.cl) {
    VS_.swap = Math.max(VS_.swap, 0.9);
    updClimb(dt, z);
  } else if (P.zp) updZip(dt);
  else if (P.ride) rideMove(dt, k, x, z);
  else if (P.vt) {
  } else if (P.slide > 0) {
    P.slide -= dt;
    const fr = surf ? 0.12 : 1.2;
    P.v.x *= Math.exp(-fr * dt);
    P.v.z *= Math.exp(-fr * dt);
    if (Math.random() < dt * 50)
      part(P.p.x, P.p.y + 0.1, P.p.z, rand(-1, 1), rand(0.3, 1), rand(-1, 1), 0.9, 0.35, DUST, {
        a: 0.5,
        gr: 1.5
      });
    if (P.slide <= 0) P.crouch = !!k.KeyC;
  } else {
    const a = P.gnd ? (l < 0.1 ? 14 : P.sprint ? 6.5 : 11) : 3.4;
    P.v.x = damp(P.v.x, wx, a, dt);
    P.v.z = damp(P.v.z, wz, a, dt);
  }
  // steep dune faces push back
  const hang = P.cl || P.zp;
  if (P.gnd && !hang) {
    const h = H(P.p.x, P.p.z);
    if (Math.abs(P.p.y - h) < 0.1) {
      const gx = (H(P.p.x + 0.8, P.p.z) - H(P.p.x - 0.8, P.p.z)) / 1.6,
        gz = (H(P.p.x, P.p.z + 0.8) - H(P.p.x, P.p.z - 0.8)) / 1.6,
        g = Math.hypot(gx, gz);
      if (g > 0.95) {
        const up = (P.v.x * gx + P.v.z * gz) / g;
        if (up > 0) {
          P.v.x -= (gx / g) * up * Math.min(1, (g - 0.95) * 4);
          P.v.z -= (gz / g) * up * Math.min(1, (g - 0.95) * 4);
        }
        if (g > 1.2) {
          P.v.x -= (gx / g) * 16 * dt;
          P.v.z -= (gz / g) * 16 * dt;
        }
      }
    }
  }
  if (!P.vt && !hang) {
    const n = Math.max(1, Math.ceil((Math.hypot(P.v.x, P.v.z) * dt) / 0.25));
    let fl;
    for (let i = 0; i < n; i++) {
      const ox = P.p.x,
        oz = P.p.z;
      P.p.x += (P.v.x * dt) / n;
      P.p.z += (P.v.z * dt) / n;
      cliffStop(P.p, ox, oz);
      fl = P.ride ? move(P.p, 0.72, 2.6, 0.75) : move(P.p, 0.36, P.crouch ? 1.1 : 1.75, P.gnd ? 0.55 : 0.25);
    }
    if (TRN) fl = trnFloor(fl);
    P.v.y -= 21 * dt;
    if (P.v.y > 0 && rayCol(P.p.x, P.p.y + 1.6, P.p.z, 0, 1, 0, 0.3, 'so') >= 0) P.v.y = 0;
    P.p.y += P.v.y * dt;
    const was = P.gnd;
    if (P.p.y <= fl || (was && P.v.y <= 0 && P.p.y - fl < 0.45)) {
      if (!was) {
        P.ldv = (P.ldv || 0) + Math.max(-5, P.v.y * 0.42);
      }
      if (!was && P.v.y < -15.5 && !P.ride) {
        const f = (-P.v.y - 15.5) * 7.5 * (P.eq.boots ? 0.6 : 1);
        if (grad(P.p.x, P.p.z) < 0.9 || P.p.y > H(P.p.x, P.p.z) + 0.2) {
          P.killer = null;
          hurtP(f);
          shake = 1;
        }
      }
      if (!was && P.v.y < -6) {
        SFX.step(false);
        VS_.kick += 0.02;
        shake = Math.max(shake, Math.min(0.25, -P.v.y * 0.012));
      }
      P.p.y = was ? damp(P.p.y, fl, 22, dt) : fl;
      if (P.p.y < fl - 0.5) P.p.y = fl;
      P.v.y = 0;
      P.gnd = true;
      P.lg = TIME;
      if (!was && TIME - (P.jb ?? -9) < 0.14) jump();
    } else {
      P.gnd = false;
      if (P.v.y < 3 && z < -0.3 && P.jb > TIME - 0.9) vault(1.5);
    }
  }
  const v = Math.hypot(P.v.x, P.v.z);
  if (P.gnd && P.slide <= 0 && !P.ride) {
    stepA += v * dt;
    if (stepA > (P.sprint ? 2.6 : 1.95)) {
      stepA = 0;
      {
        const fl_ = Math.abs(P.p.y - H(P.p.x, P.p.z)) > 0.12;
        SFX.step(fl_);
        P.ft = -(P.ft || 1);
        if (!fl_) footprint(P.p.x, P.p.z, Math.atan2(-P.v.x, -P.v.z), P.ft);
      }
    }
  }
  // light and healing
  P.st = (P.st || 0) - dt;
  if (P.st < 0) {
    P.st = 0.12;
    P.shade = shaded(P.p.x, P.p.y + 1.3, P.p.z);
  }
  const since = TIME - P.lastHit;
  if (P.shade && (since > 3 || P.om.cool)) heal((P.om.cool ? 14 : 8) * dt);
  else if (since > 9) heal(1.5 * dt);
  if (P.dr > 0) P.dr -= dt;
  if (P.shieldT > 0) P.shieldT -= dt;
  P.lance = Math.max(0, P.lance - dt);
  P.step = Math.max(0, P.step - dt);
  near = busy ? null : findUse();
  if (near && !near.hold && !P.black && TIME - useWant < 0.3) {
    useWant = -9;
    near.use();
    near = null;
  }
  autoDoor();
  if (near && near.hold && (k.KeyE || inp.useB || PB[2])) {
    hold += rdt;
    shake = Math.max(shake, 0.2 + hold * 0.2);
    if (Math.random() < rdt * 40)
      burst(new V3(near.x, H(near.x, near.z) + 0.3, near.z), 2, 4, 0.8, 0.12, GOLDP, { add: 1, up: 2 });
    if (hold > near.hold) {
      hold = 0;
      near.use();
    }
  } else hold = Math.max(0, hold - rdt * 2);
  // places
  for (const key in SITES) {
    const q = SITES[key];
    if (
      !UG &&
      !P.found[key] &&
      Math.hypot(q.x - P.p.x, q.z - P.p.z) < q.r * (key === 'town' ? 0.62 : 1) + (key === 'town' ? 0 : 8) &&
      (key !== 'town' || P.stage >= 2)
    ) {
      P.found[key] = [P.p.x, P.p.z];
      if (key !== 'town') P.home = { x: P.p.x, z: P.p.z };
      big(
        q.name,
        {
          town: P.q.free ? 'Population ' + popN() : 'Population none, by the look of it',
          rail: 'All trains are on time',
          glass: 'Mind your reflection',
          bone: 'It was a sea, once',
          spire: 'The chain begins here',
          farm: '',
          wagon: 'They turned back',
          gallow: '',
          well: 'Fill it with light',
          oasis: 'It did not hear about Thursday',
          ship: 'Becalmed',
          mine: 'The lamps are still lit',
          obs: 'It is waiting to be shown something',
          tobias: 'Smoke from the chimney. Somebody lives here',
          stones: 'They will not talk to you',
          chapel: 'You can hear them singing under the sand'
        }[key]
      );
      gainXP(25);
      save();
    }
  }
  if (P.dead && P.ride) P.ride = null;
  cam.position.x = P.p.x;
  cam.position.z = P.p.z;
  P.eye = damp(
    P.eye ?? 1.68,
    P.ride ? 2.52 : P.slide > 0 ? 0.8 : P.crouch ? 1.05 : 1.68,
    P.ride ? 7 : 13,
    dt
  );
  cam.position.y =
    P.p.y +
    P.eye +
    (P.ride ? Math.sin(P.ride.m.ph * TAU * (v > 7 ? 1 : 2) + 0.6) * 0.045 * Math.min(1, v / 6) : 0) +
    Math.sin(VS_.bob * 2) *
      0.024 *
      Math.min(1, v / 6) *
      (P.gnd && !(P.slide > 0) ? 1 : 0) *
      (1 - VS_.aim * 0.7);
  // knees: a spring that takes the landing, and a head that tips into the strafe
  P.ldv = (P.ldv || 0) + (-(P.lo || 0) * 150 - (P.ldv || 0) * 17) * dt;
  P.lo = clamp((P.lo || 0) + P.ldv * dt, -0.42, 0.1);
  cam.position.y += P.lo - (P.vk || 0) * 0.16;
  {
    const lx = P.v.x * c - P.v.z * s;
    P.rl = damp(
      P.rl || 0,
      -lx * 0.0032 * (P.sprint ? 1.5 : 1) + (surf ? clamp(lx * 0.02, -0.09, 0.09) : 0),
      7,
      dt
    );
  }
  if (P.dead) cam.position.y = P.p.y + lerp(0.3, 1.6, ss(0.2, 1, P.dead));
  const sh = (shake * shake * 0.09 + shake * 0.012) * OPT.shk;
  cam.rotation.set(
    P.pitch - (P.vk || 0) * 0.1 + P.lo * 0.12 + rand(-sh, sh),
    P.yaw + rand(-sh, sh),
    (P.dead ? (1 - P.dead) * 1.1 : 0) +
      (P.slide > 0 ? 0.05 : 0) +
      P.rl +
      Math.sin(VS_.bob) * 0.0035 * Math.min(1, v / 6) * (1 - VS_.aim) +
      (P.vk || 0) * 0.075 +
      rand(-sh, sh),
    'YXZ'
  );
}
/* ---------- HUD ---------- */
const hc = $('hud'),
  hx = hc.getContext('2d');
let HD = 1;
function hsize() {
  HD = Math.min(2, devicePixelRatio || 1);
  hc.width = W * HD;
  hc.height = Hh * HD;
}
const INK = '#fff6e2',
  SUNC = '#ffc93a',
  TEAL = '#7fe0d6',
  RED = '#ff5a36',
  FB = '"Grenze",Georgia,serif',
  FT_ = '"Grenze Gotisch",Georgia,serif';
function txt(s, x, y, sz, col = INK, al = 'left', f = FB, w = 500, a = 1) {
  hx.globalAlpha = a;
  hx.font = `${w} ${sz}px ${f}`;
  hx.textAlign = al;
  hx.fillStyle = 'rgba(20,8,4,.72)';
  hx.fillText(s, x + 1, y + 1.5);
  hx.fillStyle = col;
  hx.fillText(s, x, y);
  hx.globalAlpha = 1;
}
const fitT = (s, sz, w, f = FB) => {
  hx.font = `500 ${sz}px ${f}`;
  const m = hx.measureText(s).width;
  return m > w ? (sz * w) / m : sz;
};
function wrap(s, x, y, sz, w, al, a) {
  hx.font = `500 ${sz}px ${FB}`;
  let l = '',
    n = 0;
  for (const q of s.split(' ')) {
    if (hx.measureText(l + q).width > w && l) {
      txt(l.trim(), x, y + n * sz * 1.15, sz, INK, al, FB, 500, a);
      n++;
      l = '';
    }
    l += q + ' ';
  }
  txt(l.trim(), x, y + n * sz * 1.15, sz, INK, al, FB, 500, a);
  return n + 1;
}
function bar(x, y, w, h, k, c, b = 'rgba(24,10,6,.55)') {
  hx.fillStyle = b;
  hx.fillRect(x - 1, y - 1, w + 2, h + 2);
  hx.fillStyle = c;
  hx.fillRect(x, y, w * clamp(k, 0, 1), h);
}
const _pj = new V3();
function proj(x, y, z) {
  _pj.set(x, y, z).project(cam);
  return _pj.z < 1 ? [(_pj.x * 0.5 + 0.5) * W, (-_pj.y * 0.5 + 0.5) * Hh] : null;
}
let sideL = 12,
  NEARSITE = null,
  nsT = 0;
let amT = '',
  HS = 1;
// larger text: the whole layer is laid out for a smaller screen, then drawn bigger
function hudBig(dt) {
  const w = W,
    h = Hh,
    d = HD,
    s = clamp(W / 375, 1, OPT.ts); // a phone has no room for more
  W /= s;
  Hh /= s;
  HD *= s;
  HS = s;
  try {
    hud(dt);
  } finally {
    W = w;
    Hh = h;
    HD = d;
  }
}
function hud(dt) {
  hx.setTransform(HD, 0, 0, HD, 0, 0);
  hx.clearRect(0, 0, W, Hh);
  if (CUT || mode !== 'play' || (ov && ov !== 'say')) return;
  const sm = W < 620,
    cx = W / 2,
    cy = Hh / 2,
    m = sm ? 14 : 26,
    tch = inp.touch;
  // compass
  const cw = Math.min(520, W - (sm ? 100 : 280)),
    y0 = 20,
    hdg = -P.yaw,
    vis = PI * 0.62;
  hx.fillStyle = 'rgba(24,10,6,.3)';
  hx.fillRect(cx - cw / 2, y0 + 16, cw, 1.5);
  const cp = (a, f) => {
    let d = ((((a - hdg + PI) % TAU) + TAU) % TAU) - PI;
    if (Math.abs(d) < vis) {
      const x = cx + ((d / vis) * cw) / 2,
        al = 1 - Math.pow(Math.abs(d) / vis, 3);
      f(x, al);
    }
  };
  for (let i = 0; i < 24; i++)
    cp((i * TAU) / 24, (x, a) => {
      const n = 'N,,,NE,,,E,,,SE,,,S,,,SW,,,W,,,NW,,'.split(',')[i];
      if (n) txt(n, x, y0 + 11, n.length > 1 ? 12 : 16, INK, 'center', FB, 600, a);
      else {
        hx.globalAlpha = a * 0.6;
        hx.fillStyle = INK;
        hx.fillRect(x - 0.6, y0 + 7, 1.2, 6);
        hx.globalAlpha = 1;
      }
    });
  const sunI = (x, y, r, c) => {
    hx.fillStyle = c;
    hx.beginPath();
    hx.arc(x, y, r, 0, 7);
    hx.fill();
    hx.strokeStyle = c;
    hx.lineWidth = 1.5;
    hx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      hx.moveTo(x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2));
      hx.lineTo(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5));
    }
    hx.stroke();
  };
  if (SUN.night < 0.5)
    cp(SUN.az, (x, a) => {
      hx.globalAlpha = a;
      sunI(x, y0 + 28, 4, SUNC);
      hx.globalAlpha = 1;
    });
  const [gt, gp, gc, gx] = goal();
  const mark = (px, pz, c, lab) =>
    cp(Math.atan2(px - P.p.x, -(pz - P.p.z)), (x, a) => {
      hx.globalAlpha = a;
      hx.fillStyle = c;
      hx.beginPath();
      hx.moveTo(x, y0 + 20);
      hx.lineTo(x + 6, y0 + 28);
      hx.lineTo(x, y0 + 36);
      hx.lineTo(x - 6, y0 + 28);
      hx.fill();
      hx.globalAlpha = 1;
      txt(Math.round(Math.hypot(px - P.p.x, pz - P.p.z)) + ' m', x, y0 + 50, 13, c, 'center', FB, 500, a);
    });
  const nq = UG ? null : nemAt();
  if (nq) mark(nq[0], nq[1], RED);
  const pr = GR.find(g => g.proc);
  if (pr && pr.up && pr.left > 0 && !UG) mark(pr.x, pr.z, TEAL);
  if (gp && !UG) mark(gp[0], gp[1], SUNC);
  if (gx && gx.oat && !UG) mark(gx.oat[0], gx.oat[1], TEAL);
  if (P.wp && !UG) mark(P.wp[0], P.wp[1], INK);
  if (NEARSITE) mark(NEARSITE.x, NEARSITE.z, '#b9a890');
  // goal
  {
    const gw = sm ? W * 0.62 : Math.max(150, (W - cw) / 2 - m - 14);
    let gy = y0 + (sm ? 72 : 4);
    const nk_ = gc + gt;
    if (hud.gk !== nk_) {
      hud.gk = nk_;
      hud.gt = 0;
    }
    hud.gt += dt;
    const ga = ss(0, 0.6, hud.gt);
    txt(gc, m, gy, sm ? 16 : 20, SUNC, 'left', FT_, 600, ga);
    gy += sm ? 19 : 23;
    gy += wrap(gt, m, gy, sm ? 15 : 18, gw, 'left', ga) * (sm ? 17 : 21);
    const gr = gx || {};
    if (gr.sub) {
      txt(gr.sub, m, gy, sm ? 14 : 16, '#e4d2ae');
      gy += 20;
    }
    if (gr.bar) {
      bar(m, gy - 6, Math.min(170, gw), 5, gr.bar.k, gr.bar.c || SUNC);
      txt(gr.bar.l, m + Math.min(170, gw) + 10, gy + 1, 14);
      gy += 20;
    }
    if (gr.opt) gy += wrap('If you like: ' + gr.opt, m, gy, sm ? 13 : 15, gw, 'left', 0.8 * ga) * 18;
    if (gr.clock != null) {
      const c = Math.max(0, gr.clock);
      txt(
        Math.floor(c / 60) +
          ':' +
          String(Math.floor(c % 60)).padStart(2, '0') +
          '.' +
          Math.floor((c * 10) % 10),
        cx,
        y0 + (sm ? 92 : 96),
        sm ? 32 : 42,
        c < 8 && gr.tm !== undefined && !gr.up1 ? RED : INK,
        'center',
        FB,
        600
      );
    }
    // where it is, out in the world
    const wm = (p, c, o) => {
      if (!p || UG || P.dead || ov) return;
      const d = Math.hypot(p[0] - P.p.x, p[1] - P.p.z);
      if (d < 5) return;
      const y = groundY(p[0], p[1]) + (d < 30 ? 2.4 : 3 + d * 0.03);
      const q = proj(p[0], y, p[1]);
      if (!q || q[0] < 20 || q[0] > W - 20 || q[1] < 70 || q[1] > Hh - 90) return;
      const near_ = Math.hypot(q[0] - cx, q[1] - cy) < 70 && VS_.aim > 0.3 ? 0.25 : 1,
        a = near_ * (d < 9 ? (d - 5) / 4 : 1) * 0.95,
        s = 5 + 3 * ss(200, 20, d);
      hx.globalAlpha = a;
      hx.fillStyle = 'rgba(20,8,4,.5)';
      hx.beginPath();
      hx.moveTo(q[0], q[1] - s - 2);
      hx.lineTo(q[0] + s + 2, q[1]);
      hx.lineTo(q[0], q[1] + s + 2);
      hx.lineTo(q[0] - s - 2, q[1]);
      hx.fill();
      hx.fillStyle = c;
      hx.beginPath();
      hx.moveTo(q[0], q[1] - s);
      hx.lineTo(q[0] + s, q[1]);
      hx.lineTo(q[0], q[1] + s);
      hx.lineTo(q[0] - s, q[1]);
      hx.fill();
      hx.globalAlpha = 1;
      txt(Math.round(d) + ' m', q[0], q[1] + s + 16, 13, c, 'center', FB, 500, a);
    };
    wm(gp, SUNC);
    wm(gr.oat, TEAL);
    wm(P.wp, INK);
    if (nq && Math.hypot(nq[0] - P.p.x, nq[1] - P.p.z) < 160 && Math.hypot(nq[0] - P.p.x, nq[1] - P.p.z) > 14)
      wm(nq, RED);
    if (P.wp && Math.hypot(P.wp[0] - P.p.x, P.wp[1] - P.p.z) < 9) P.wp = null;
  }
  // the long rifle's glass
  // crosshair
  const g = gun();
  if (!ov && !P.dead) {
    if (SUN.held) {
      const r = 46;
      hx.strokeStyle = SUNC;
      hx.lineWidth = 3;
      hx.beginPath();
      hx.arc(cx, cy, r, -PI / 2, -PI / 2 + (TAU * P.grip) / gripMax());
      hx.stroke();
      sunI(cx, cy, 9, SUNC);
      txt('Drag the sun', cx, cy + r + 26, 17, INK, 'center');
    } else if (g && VS_.aim < 0.6) {
      const s = 6 + (GT[g.t].sp * 340 + Math.hypot(P.v.x, P.v.z) * 0.8 + VS_.kick * 90) * (1 - VS_.aim * 0.8);
      hx.strokeStyle = INK;
      hx.lineWidth = 2;
      hx.shadowColor = 'rgba(20,8,4,.8)';
      hx.shadowBlur = 3;
      hx.beginPath();
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]) {
        hx.moveTo(cx + a * s, cy + b * s);
        hx.lineTo(cx + a * (s + 7), cy + b * (s + 7));
      }
      hx.stroke();
      hx.shadowBlur = 0;
      hx.fillStyle = INK;
      hx.fillRect(cx - 1, cy - 1, 2, 2);
    }
    if (HM > 0) {
      HM -= dt * 4.5;
      const c = HMk === 3 ? RED : HMk === 2 ? SUNC : INK,
        s = 9 + (1 - HM) * 6;
      hx.strokeStyle = c;
      hx.globalAlpha = Math.max(0, HM);
      hx.lineWidth = HMk === 3 ? 3.4 : 2.4;
      hx.beginPath();
      for (const a of [1, 3, 5, 7]) {
        const q = (a * PI) / 4;
        hx.moveTo(cx + Math.cos(q) * s, cy + Math.sin(q) * s);
        hx.lineTo(cx + Math.cos(q) * (s + 8), cy + Math.sin(q) * (s + 8));
      }
      hx.stroke();
      hx.globalAlpha = 1;
    }
    if (VS_.rel > 0) {
      hx.strokeStyle = 'rgba(255,246,226,.35)';
      hx.lineWidth = 3;
      hx.beginPath();
      hx.arc(cx, cy, 26, 0, TAU);
      hx.stroke();
      hx.strokeStyle = INK;
      hx.beginPath();
      hx.arc(cx, cy, 26, -PI / 2, -PI / 2 + TAU * (1 - VS_.rel / VS_.relT));
      hx.stroke();
    }
  }
  if (P.hd && P.hd.t > 0) {
    P.hd.t -= dt;
    const a = P.hd.a - P.yaw + PI,
      r = Math.min(W, Hh) * 0.2;
    hx.save();
    hx.translate(cx, cy);
    hx.rotate(-a);
    hx.globalAlpha = Math.min(1, P.hd.t);
    hx.strokeStyle = RED;
    hx.lineWidth = 6;
    hx.beginPath();
    hx.arc(0, 0, r, -PI / 2 - 0.32, -PI / 2 + 0.32);
    hx.stroke();
    hx.restore();
    hx.globalAlpha = 1;
  }
  // who is noticing you
  const eye = (x, y, k, hot, sc = 1) => {
    const w = 13 * sc,
      h = 7 * sc;
    hx.save();
    hx.translate(x, y);
    const pth = () => {
      hx.beginPath();
      hx.moveTo(-w, 0);
      hx.quadraticCurveTo(0, -h * 1.9, w, 0);
      hx.quadraticCurveTo(0, h * 1.9, -w, 0);
      hx.closePath();
    };
    pth();
    hx.fillStyle = 'rgba(20,8,4,.6)';
    hx.fill();
    hx.save();
    pth();
    hx.clip();
    hx.fillStyle = hot ? RED : k > 0.4 ? SUNC : INK;
    hx.globalAlpha = 0.9;
    hx.fillRect(-w, h - 2 * h * k, w * 2, 2 * h * k);
    hx.restore();
    pth();
    hx.strokeStyle = hot ? RED : INK;
    hx.lineWidth = 1.6;
    hx.stroke();
    hx.beginPath();
    hx.arc(0, 0, 3 * sc, 0, 7);
    hx.fillStyle = '#1c0d08';
    hx.fill();
    hx.restore();
  };
  let spot = 0;
  for (const e of E) {
    if (e.dead || e.under || e.fake || (e.t === 'hollow' && e.st === 'fight')) continue;
    const hot = e.st === 'fight';
    if (hot && !e.boss) spot = Math.max(spot, e.see ? 1 : 0.6);
    if (!hot && e.aw < 0.04) continue;
    if (hot) {
      e.ht = (e.ht || 0) + dt;
      if (e.ht > 1.6) continue;
    } else e.ht = 0;
    if (!hot) spot = Math.max(spot, e.aw * 0.5);
    const q = proj(e.p.x, e.p.y + (e.fly || 0) + 2.2 * e.s, e.p.z),
      on = q && q[0] > 30 && q[0] < W - 30 && q[1] > 20 && q[1] < Hh - 20;
    if (on) eye(q[0], q[1] - 10, hot ? 1 : e.aw, hot, hot ? 1.25 : 1);
    else if (e.see) {
      const a = Math.atan2(e.p.x - P.p.x, e.p.z - P.p.z) - P.yaw + PI,
        r = Math.min(W, Hh) * 0.26;
      hx.save();
      hx.translate(cx, cy);
      hx.rotate(-a);
      hx.strokeStyle = hot ? RED : e.aw > 0.4 ? SUNC : INK;
      hx.globalAlpha = 0.35 + 0.6 * e.aw;
      hx.lineWidth = 2 + 4 * e.aw;
      hx.beginPath();
      hx.arc(0, 0, r, -PI / 2 - 0.16 - 0.12 * e.aw, -PI / 2 + 0.16 + 0.12 * e.aw);
      hx.stroke();
      hx.restore();
      hx.globalAlpha = 1;
    }
  }
  hud.sp = damp(hud.sp || 0, spot, 6, dt);
  // enemy bars
  for (const e of E) {
    if (e.dead || e.under || e.boss || e.fake) continue;
    const d = e.p.distanceTo(P.p);
    if (d > (e.elite ? 70 : 30) || (e.hp >= e.max && !e.elite)) continue;
    const q = proj(e.p.x, e.p.y + (e.fly || 0) + 2.25 * e.s, e.p.z);
    if (!q) continue;
    const w = e.elite ? 90 : 46;
    bar(q[0] - w / 2, q[1], w, 4, e.hp / e.max, e.halo ? SUNC : RED);
    if (e.elite) txt(e.name, q[0], q[1] - 6, 15, e.nem ? RED : SUNC, 'center');
  }
  for (let i = nums.length - 1; i >= 0; i--) {
    const n = nums[i];
    n.t -= dt;
    if (n.t <= 0) {
      nums.splice(i, 1);
      continue;
    }
    const q = proj(n.p.x, n.p.y, n.p.z);
    if (q)
      txt(
        n.d,
        q[0] + n.x,
        q[1] - (0.8 - n.t) * 46 - 8,
        n.h ? 25 : 19,
        n.im ? SUNC : n.h ? '#ffdf8a' : INK,
        'center',
        FB,
        600,
        Math.min(1, n.t * 3)
      );
  }
  if (BOSS && !BOSS.dead && !P.dead) {
    const w = Math.min(560, W - 60),
      y = sm ? y0 + 118 : y0 + 92;
    txt(BOSS.D.n, cx, y, fitT(BOSS.D.n, sm ? 20 : 27, w, FT_), INK, 'center', FT_, 600);
    bar(cx - w / 2, y + 9, w, 8, BOSS.hp / BOSS.max, BOSS.halo && BOSS.ph !== 3 ? SUNC : RED);
    {
      const nb = P.q['nb_' + BOSS.t];
      if (nb > 0 && nb < BOSS.hp / BOSS.max) {
        hx.fillStyle = INK;
        hx.fillRect(cx - w / 2 + w * nb - 1, y + 5, 2, 16);
      }
    }
    txt(
      BOSS.under
        ? 'Under the sand'
        : BOSS.inv
          ? 'Break the gold caps on the obelisks: ' + SEALS.filter(s => s.hp > 0).length + ' left'
          : BOSS.halo && BOSS.ph !== 3
            ? 'In the light: put a shadow over ' +
              (BOSS.t === 'tallow' || BOSS.t === 'marrow' ? 'him' : 'her')
            : 'Exposed',
      cx,
      y + 35,
      16,
      BOSS.halo && BOSS.ph !== 3 ? SUNC : TEAL,
      'center'
    );
  }
  if (P.dead && P.nm) {
    const a = ss(0.95, 0.7, P.dead) * ss(0, 0.12, P.dead),
      w = Math.min(420, W - 60),
      n = P.nm;
    hx.globalAlpha = 1;
    txt(n.n, cx, cy - 104, fitT(n.n, sm ? 28 : 38, w, FT_), INK, 'center', FT_, 600, a);
    hx.globalAlpha = a;
    bar(cx - w / 2, cy - 84, w, 10, n.k, RED);
    hx.globalAlpha = 1;
    txt(
      Math.max(1, Math.ceil(n.k * 100)) + '% left' + (n.b ? '. Your best yet' : ''),
      cx,
      cy - 44,
      sm ? 18 : 21,
      n.b ? SUNC : INK,
      'center',
      FB,
      600,
      a
    );
  }
  // body
  const by = Hh - m - (tch ? 0 : 0),
    bw = sm ? 120 : 230,
    bx = m,
    bY = tch ? by - (Hh > W ? 232 : 8) * 0 - 4 : by;
  bar(bx, bY - 13, bw, 11, P.hp / P.max, P.hp / P.max < 0.3 ? RED : '#f2e6cf');
  txt(Math.ceil(Math.max(0, P.hp)), bx + bw + 9, bY - 3, 19, INK);
  bar(bx, bY - 20, bw, 3, P.xp / xpNeed(), SUNC);
  txt(
    'Level ' +
      P.lv +
      '    ' +
      P.coin +
      ' coin    ' +
      P.tonic +
      (P.tonic === 1 ? ' tonic' : ' tonics') +
      (P.stage >= 2 ? '    ' + P.can + '/' + P.cans + ' water' : ''),
    bx,
    bY - 29,
    sm ? 14 : 16
  );
  if (P.stage >= 2 && P.q.ez !== 1) {
    bar(bx, bY + 2, bw, 4, P.water / 100, P.water < 25 ? RED : '#5fc4d8');
  }
  const lit =
    (P.psn > 0 ? 'Poisoned, ' : '') +
    (P.fedT > 0 ? 'Fed, ' : '') +
    (UG
      ? P.shade
        ? 'In the dark'
        : 'In the light'
      : WX.on > 0.6
        ? 'In the storm'
        : SUN.night > 0.5
          ? 'Night'
          : P.shade
            ? 'In shade' + (TIME - P.lastHit > 3 || P.om.cool ? (P.hp < P.max ? ', healing' : '') : '')
            : 'In the sun');
  const near2 = E.some(e => !e.dead && e.p.distanceTo(P.p) < 55);
  if (near2 && !BOSS)
    txt(
      hud.sp > 0.8
        ? 'Seen'
        : hud.sp > 0.5
          ? 'They are looking for you'
          : hud.sp > 0.03
            ? 'Someone is curious'
            : P.crouch
              ? 'Hidden, crouched'
              : 'Unseen',
      bx,
      bY - (sm ? 68 : 72),
      sm ? 15 : 17,
      hud.sp > 0.8 ? RED : hud.sp > 0.03 ? SUNC : INK
    );
  txt(lit, bx, bY - 50, sm ? 15 : 17, P.shade || SUN.night > 0.5 ? TEAL : SUNC);
  if (SUN.night > 0.5 && SUN.nightT < 1e8) bar(bx, bY - 46 + 2, bw * 0.6, 2.5, SUN.nightT / 100, TEAL);
  if (P.glove && !SUN.held && P.grip < gripMax() - 0.05)
    bar(cx - 50, cy + 44, 100, 3, P.grip / gripMax(), SUNC);
  // gun
  if (g) {
    const x = W - m - (tch ? 0 : 0),
      y = tch ? y0 + (sm ? 86 : 20) : Hh - m,
      t = GT[g.t],
      c = '#' + RAR[g.rar][1].toString(16).padStart(6, '0');
    if (tch) {
      const s = g.mag + ' / ' + (t.ammo ? P.ammo[t.ammo] : '∞');
      if (s !== amT) {
        amT = s;
        document.querySelector('#tb [data-k=fire]').innerHTML = 'Fire<i>' + s + '</i>';
      }
    } else {
      txt(g.mag, x - 62, y - 2, 46, g.mag <= t.mag * 0.25 ? RED : INK, 'right', FB, 600);
      txt('/ ' + (t.ammo ? P.ammo[t.ammo] : '∞'), x - 54, y - 2, 20, INK);
      txt(g.name + (g.up ? ' +' + g.up : ''), x, y - 44, 19, c, 'right');
      P.guns.forEach((q, i) => {
        if (i !== P.cur)
          txt(
            i + 1 + '  ' + q.name,
            x,
            y - 68 - (i > P.cur ? i - 1 : i) * 20,
            14,
            INK,
            'right',
            FB,
            500,
            0.65
          );
      });
    }
    if ((P.q.aimn || 0) < 3) {
      if (inp.aim && !hud.am) {
        P.q.aimn = (P.q.aimn || 0) + 1;
      }
      hud.am = inp.aim;
      if (!tch && !sm)
        txt(
          (inp.pad ? 'Left trigger' : 'Right mouse') + (scoped() ? ': look through the scope' : ': aim'),
          W - m,
          Hh - m - 100 - (P.guns.length > 1 ? (P.guns.length - 1) * 20 : 0),
          15,
          SUNC,
          'right'
        );
    } else if (scoped() && VS_.aim > 0.8 && (P.q.scz || 0) < 240) {
      P.q.scz = (P.q.scz || 0) + 1;
      txt('Wheel to zoom', cx, Hh - m - 70, 15, INK, 'center');
    }
    const ab = [];
    if (P.bag[P.thr]) ab.push([kn('KeyT'), ITEMS[P.thr].n + ' ' + P.bag[P.thr], P.thT || 0, 0.55]);
    if (P.nails >= 2) ab.push([kn('KeyV'), 'Step', P.step, 4]);
    if (P.nails >= 3) ab.push([kn('KeyG'), 'Lance', P.lance, 16 * (P.om.lance ? 0.5 : 1)]);
    if (!tch)
      ab.forEach((a, i) => {
        const X = cx - (ab.length - 1) * 42 + i * 84,
          Y = Hh - m;
        txt(a[0] + '  ' + a[1], X, Y - 8, 16, a[2] > 0 ? '#b9a890' : INK, 'center');
        bar(X - 28, Y - 3, 56, 3, 1 - a[2] / a[3], a[2] > 0 ? '#b9a890' : SUNC);
      });
  }
  if (P.nails >= 2 && P.step <= 0 && !SUN.held && !ov) {
    sideL -= 1;
    if (sideL < 0) {
      sideL = 5;
      hud.s = stepT();
    }
    if (hud.s && hud.s.ok && P.shade !== undefined) {
      const q = proj(hud.s.p.x, hud.s.p.y, hud.s.p.z);
      if (q && hud.s.p.distanceTo(P.p) > 6) {
        hx.strokeStyle = TEAL;
        hx.globalAlpha = 0.75;
        hx.lineWidth = 2;
        hx.beginPath();
        hx.ellipse(q[0], q[1], 13, 5, 0, 0, 7);
        hx.stroke();
        hx.globalAlpha = 1;
      }
    }
  }
  // prompt
  const useK = tch ? '' : inp.pad ? 'X  ' : kn('KeyE') + '  ';
  if (near && !ov && !P.dead) {
    const L = near.label();
    if (L) {
      const y = cy + (sm ? 84 : 96);
      if (near.item) {
        gunCard(near.item.gun, cx, y, useK + L);
      } else txt(useK + L, cx, y, 20, INK, 'center');
      if (near.hold && near.label().startsWith('Hold')) {
        bar(cx - 80, y + 10, 160, 6, hold / near.hold, SUNC);
      }
    }
  } else if (!ov && P.shovel) {
    const M = MOUNDS.find(q => !q.done && !q.hid && Math.hypot(q.x - P.p.x, q.z - P.p.z) < 3);
    if (M)
      txt(
        (tch ? '' : inp.pad ? 'RB  ' : kn('KeyF') + '  ') + 'Dig' + (M.n ? ' again' : ''),
        cx,
        cy + 96,
        20,
        INK,
        'center'
      );
  }
  if (omens > 0 && !ov)
    txt(
      (tch ? '' : inp.pad ? 'D-pad right: ' : kn('KeyO') + '  ') +
        (omens > 1 ? omens + ' omens are' : 'An omen is') +
        ' waiting',
      cx,
      Hh - m - (sm ? (tch ? 250 : 80) : 40),
      18,
      SUNC,
      'center'
    );
  // words from somewhere
  if (VO.sub && !ov) {
    const a = Math.min(1, VO.sub.l * 2),
      y = Hh - m - (sm ? (tch ? 300 : 130) : 104);
    hx.font = `500 ${sm ? 17 : 21}px ${FB}`;
    const n = Math.ceil(hx.measureText(VO.sub.t).width / Math.min(620, W * 0.84)),
      lh = (sm ? 17 : 21) * 1.15;
    {
      const w = Math.min(620, W * 0.84, hx.measureText(VO.sub.t).width);
      hx.globalAlpha = a * 0.42;
      hx.fillStyle = '#120805';
      hx.fillRect(
        cx - w / 2 - 16,
        y - n * lh - (VO.sub.who ? 18 : 4),
        w + 32,
        n * lh + (VO.sub.who ? 28 : 14)
      );
      hx.globalAlpha = 1;
    }
    if (VO.sub.who) txt(VO.sub.who, cx, y - n * lh - 2, sm ? 15 : 17, TEAL, 'center', FB, 600, a);
    wrap(VO.sub.t, cx, y - (n - 1) * lh, sm ? 17 : 21, Math.min(620, W * 0.84), 'center', a);
  }
  for (const e of E)
    if (e.say && !e.dead && !ov) {
      e.say.l -= dt;
      const q = proj(e.p.x, e.p.y + (e.fly || 0) + 2.45 * e.s, e.p.z);
      if (e.say.l <= 0) e.say = null;
      else if (q && e.p.distanceTo(P.p) < 34)
        txt(e.say.t, q[0], q[1] - 24, 16, INK, 'center', FB, 500, Math.min(1, e.say.l * 2));
    }
  // what people are saying
  if (!ov)
    for (const b of BRK) {
      const n = b.n,
        q = proj(n.p.x, n.p.y + 2.05 * (n.S && n.S.sit && n.st === 'at' ? 0.78 : 1), n.p.z),
        d = Math.hypot(n.p.x - P.p.x, n.p.z - P.p.z);
      if (q && d < 18 && los(new V3(n.p.x, n.p.y + 1.6, n.p.z), cam.position)) {
        const a = Math.min(1, b.l * 2) * ss(18, 13, d);
        hx.font = `500 17px ${FB}`;
        const w = Math.min(320, hx.measureText(b.t).width);
        hx.globalAlpha = a * 0.55;
        hx.fillStyle = '#1a0c06';
        const L = Math.ceil(hx.measureText(b.t).width / 300);
        hx.fillRect(q[0] - w / 2 - 10, q[1] - 18 - (L - 1) * 20, w + 20, 8 + L * 20);
        wrap(b.t, q[0], q[1] - (L - 1) * 20, 17, 310, 'center', a);
      }
    }
  if (DU && !ov) {
    txt(
      DU.st === 1 ? 'Now' : 'Wait for the bell',
      cx,
      cy - 90,
      DU.st === 1 ? 46 : 22,
      DU.st === 1 ? SUNC : INK,
      'center',
      FT_
    );
  }
  // messages
  const bS = banner ? fitT(banner.a, Math.min(sm ? 44 : 72, W * 0.075), W * 0.88, FT_) : 0,
    bY0 = Hh * (BOSS ? 0.43 : 0.29) + (sm ? 20 : 0);
  let ty = banner ? bY0 + bS * 0.34 + (banner.b ? 52 : 30) : bY0;
  for (let i = toasts.length - 1; i >= 0; i--) {
    const q = toasts[i];
    q.t -= dt;
    if (q.t <= 0) {
      toasts.splice(i, 1);
      continue;
    }
  }
  if (!(P.dead && P.nm))
    for (const q of toasts) {
      ty +=
        wrap(q.s, cx, ty, sm ? 17 : 20, W * 0.84, 'center', Math.min(1, q.t * 2, (q.T - q.t) * 5)) * 22 + 4;
    }
  if (banner) {
    banner.t -= dt;
    const a = Math.min(1, banner.t, (5 - banner.t) * 2);
    if (banner.t <= 0) banner = null;
    else {
      const s = bS,
        y = bY0;
      txt(banner.a, cx, y, s, INK, 'center', FT_, 600, a);
      if (banner.b)
        txt(
          banner.b,
          cx,
          y + s * 0.34 + 16,
          fitT(banner.b, sm ? 18 : 23, W * 0.88),
          SUNC,
          'center',
          FB,
          500,
          a
        );
    }
  }
  if (stick) {
    // under the thumb, whatever the size of the text
    hx.setTransform(HD / HS, 0, 0, HD / HS, 0, 0);
    hx.globalAlpha = 0.4;
    hx.strokeStyle = INK;
    hx.lineWidth = 2;
    hx.beginPath();
    hx.arc(stick.x, stick.y, 52, 0, 7);
    hx.stroke();
    hx.fillStyle = INK;
    hx.beginPath();
    hx.arc(stick.x + stick.dx * 40, stick.y + stick.dy * 40, 20, 0, 7);
    hx.fill();
    hx.globalAlpha = 1;
    hx.setTransform(HD, 0, 0, HD, 0, 0);
  }
  wheelDraw();
  const bl = Math.max(P.black > 0 ? Math.min(1, P.black) : 0, P.dead ? 1 - ss(0, 0.35, P.dead) : 0);
  if (bl > 0) {
    hx.fillStyle = `rgba(10,5,4,${bl})`;
    hx.fillRect(0, 0, W, Hh);
    if (P.black > 0) P.black -= dt * 1.1;
  }
}
function gunCard(g, x, y, lab) {
  const w = Math.min(330, W - 28),
    o = gun(),
    l = g.a.map(k => AFX[k]),
    h = 62 + l.length * 38 + (g.f ? 24 : 0),
    t = GT[g.t],
    c = '#' + RAR[g.rar][1].toString(16).padStart(6, '0');
  y = Math.min(y, Hh - h - (inp.touch ? 16 : 70));
  hx.fillStyle = 'rgba(28,13,8,.82)';
  hx.fillRect(x - w / 2, y - 20, w, h + 24);
  hx.fillStyle = c;
  hx.fillRect(x - w / 2, y - 20, w, 3);
  const X = x - w / 2 + 14;
  txt(g.name, X, y + 6, 21, c, 'left', FB, 600);
  txt(lab.split('Take')[0] + 'Take', x + w / 2 - 12, y + 6, 17, INK, 'right');
  const D = n => gunD(n) * (GT[n.t].pel || 1) * GT[n.t].r,
    df = o ? Math.round((D(g) / D(o) - 1) * 100) : 0;
  txt(RAR[g.rar][0] + ', level ' + g.lv + '.  Damage ' + dtxt(g), X, y + 28, 16);
  {
    hx.font = `600 21px ${FB}`;
    const nx_ = X + hx.measureText(g.name).width + 14;
    if (nx_ + g.rar * 12 < x + w / 2 - 60)
      for (let i = 0; i < g.rar; i++) {
        hx.fillStyle = c;
        hx.beginPath();
        hx.arc(nx_ + i * 12, y, 3.6, 0, 7);
        hx.fill();
      }
  }
  if (o && df)
    txt((df > 0 ? '+' : '') + df + '% a second', x + w / 2 - 12, y + 28, 16, df > 0 ? TEAL : RED, 'right');
  let q = y + 52;
  for (const a of l) {
    txt(a[0], X, q, 16, c, 'left', FB, 600);
    txt(a[1], X, q + 17, fitT(a[1], 15, w - 28), INK);
    q += 38;
  }
  if (g.f) txt(g.f, X, q, fitT(g.f, 15, w - 28), '#d9c6a0');
}
function nearSite() {
  NEARSITE = null;
  let b = 135;
  if (UG || P.stage < 2) return;
  for (const k in SITES)
    if (!P.found[k]) {
      const d = Math.hypot(SITES[k].x - P.p.x, SITES[k].z - P.p.z);
      if (d < b) {
        b = d;
        NEARSITE = SITES[k];
      }
    }
}
function reveal(b, q) {
  b.hid = false;
  b.g.visible = true;
  b.c.off = false;
  b.c.y += 0.7;
  if (q) {
    b.y += 0.7;
    b.g.position.y = b.y;
  } else {
    b.rise = 0.85;
    SFX.boom(b);
  }
}
// doors give way when you walk into them, and swing shut behind you
function autoDoor() {
  if (UG || P.ride) return;
  for (const d of DOORS) {
    const x = P.p.x - d.x,
      z = P.p.z - d.z,
      l = x * x + z * z;
    if (l > 9 || Math.abs(P.p.y - d.y + 1) > 2.4) {
      if (d.au && d.t && l > 16) {
        d.t = 0;
        d.au = 0;
        d.c.off = false;
        SFX.creak(d);
      }
      continue;
    }
    if (!d.t && !d.lock && l < 1.9) {
      const v = P.v.x * x + P.v.z * z;
      if (v < -0.4 || (Math.hypot(P.v.x, P.v.z) < 0.3 && (inp.k.KeyW || inp.jy < -0.3) && l < 0.9)) {
        const lx = x * Math.sin(d.base) + z * Math.cos(d.base);
        d.t = lx > 0 ? 1 : -1;
        d.au = 1;
        d.c.off = true;
        SFX.creak(d);
      }
    }
  }
}
/* ---------- loop ---------- */
const vmShow = v => {
  if (VM.sh !== v) {
    VM.sh = v;
    VM.scale.setScalar(v ? 1 : 0.0001);
    VM.gl.intensity = 0;
  }
};
let last = 0,
  acc = 0,
  fc = 0,
  ft = 0,
  lampL = [];
for (let i = 0; i < 3; i++) {
  const l = new T.PointLight(0xffd09c, 0, 19, 1.8);
  scene.add(l);
  lampL.push(l);
}
function lamps() {
  const a = LAMPS.map(l => [l, (l.x - P.p.x) ** 2 + (l.z - P.p.z) ** 2]).sort((x, y) => x[1] - y[1]);
  lampL.forEach((L, i) => {
    const [l, d] = a[i];
    L.position.set(l.x, l.y, l.z);
    L.color.set(l.w ? (l.hot ? 0xff8a3c : 0xffc27a) : SUN.night > 0.5 ? 0x7fe8e0 : 0xffd09c);
    if (UG) {
      L.color.set(l.c || 0xffd2a0);
      L.intensity = l.i || 0;
      return;
    }
    L.intensity = l.fire
      ? 30 + 6 * Math.sin(TIME * 13) * Math.sin(TIME * 7.3)
      : l.hot
        ? 18 + 3 * Math.sin(TIME * 11)
        : (i === 0 && d < l.r * l.r * 0.6 && !l.st ? 38 : 0) + SUN.night * (d < 6000 ? 24 : 0);
  });
}
try {
  tick.man = !!localStorage.getItem('nailed-sun-q');
} catch (e) {}
const SP = { a: [], c: 0, t: 0 };
function spd(ms, js) {
  if (!OPT.spd) {
    if (!$('spd').hidden) $('spd').hidden = true;
    return;
  }
  SP.a.push(ms);
  if (SP.a.length > 180) SP.a.shift();
  SP.c = SP.c ? SP.c * 0.95 + js * 0.05 : js;
  SP.t += ms;
  if (SP.t < 400 || SP.a.length < 20) return;
  SP.t = 0;
  const a = [...SP.a].sort((x, y) => x - y),
    m = a.reduce((x, y) => x + y, 0) / a.length,
    w = a[Math.floor(a.length * 0.98)],
    i = R.info.render,
    e = $('spd');
  e.hidden = false;
  e.textContent = `${Math.round(1000 / m)} fps   ${m.toFixed(1)} ms a frame, slowest ${w.toFixed(0)}\nthe page itself ${SP.c.toFixed(1)} ms   ${(i.triangles / 1e6).toFixed(1)} M triangles, ${i.calls} draws\n${QN} at ${Math.round(scl * 100)}%, ${R.domElement.width} x ${R.domElement.height}\n${DEV.gpu.slice(0, 64) || 'graphics card not named'}`;
}
function tick(now) {
  requestAnimationFrame(tick);
  let r = Math.min(0.05, (now - last) / 1000 || 0.016);
  const raw = now - last;
  last = now;
  const f0 = performance.now();
  frame(r);
  spd(raw, performance.now() - f0);
  if (!ov && mode !== 'title' && !TST) {
    fc++;
    ft += raw;
    if (fc >= 70) {
      const a = ft / fc;
      if (a > 25 && scl <= 0.62 && QN !== 'low' && !tick.man) {
        setQ({ ultra: 'high', high: 'medium', medium: 'low' }[QN], 1);
        const sel = $('ql');
        if (sel) sel.value = QN;
        toast('Graphics set to ' + QN + ' to keep things smooth. You can change it in the menu.', 5);
      } else if (a > 25 && scl > 0.5) {
        scl = Math.max(0.5, scl * 0.86);
        resize();
        hsize();
      } else if (a < 12.5 && scl < 1 && !tick.up) {
        tick.up = 1;
        scl = Math.min(1, scl * 1.1);
        resize();
        hsize();
      }
      fc = ft = 0;
    }
  }
}
function frame(rdt) {
  if (paused_ || (TST && mode === 'title' && location.hash !== '#lowtest-title')) return;
  pad(rdt);
  wheelStep(rdt);
  const stop = ov && ov !== 'say' && ov !== 'cut' && mode === 'play';
  if (!HAUL.done && mode === 'play' && !stop && restNeed()) restHold();
  if (HAUL.held && mode === 'play') {
    inp.mx = inp.my = 0;
    return;
  }
  SLOWT = Math.max(0, SLOWT - rdt);
  slow = damp(slow, SUN.held ? 0.28 : WH.on ? 0.12 : SLOWT > 0 ? 0.3 : 1, 10, rdt);
  const dt = stop ? 0 : rdt * (P.dead ? 0.35 : slow);
  if (!stop) {
    TIME += dt;
    skyU.uT.value += rdt;
  }
  if (mode === 'title') tiFrame(dt, rdt);
  else if (mode === 'end') {
    updSky();
    updEnd(rdt);
  } else if (!stop) {
    P.time += rdt;
    if (P.dead) {
      P.dead -= rdt * 0.42;
      if (P.dead <= 0) respawn();
    }
    updSun(dt, rdt);
    updP(P.dead ? 0 : dt, rdt);
    updGun(dt);
    updVM(rdt * lerp(1, slow, 0.5));
    updGroups(dt);
    updE(dt, TIME);
    updProj(dt);
    updPools(dt);
    updJunk(dt);
    updHaz(dt);
    updItems(dt, TIME);
    updBody(dt);
    updThrown(dt);
    updWx(dt);
    if ((nsT -= dt) < 0) {
      nsT = 1;
      nearSite();
    }
    updSites(dt, TIME);
    updTown(dt, TIME);
    updPrizes(dt);
    updTower(dt);
    updDeep();
    updHigh(dt);
    updBats(dt);
    updGates(dt);
    updEvents(dt, TIME);
    updFog(dt);
    updMissions(dt);
    updStory(dt);
    updSiege(dt);
    updTrain(dt);
    updRooms(dt);
    updSpeech(dt);
    updFauna(dt, TIME);
    updPuz(dt);
    updWyrm(dt);
    styleT(dt);
    for (const n of NAILS)
      if (n.out && n.t < 20) {
        n.t += dt;
        n.g.position.y = n.y0 + Math.pow(n.t, 1.6) * 1.3;
        n.g.rotation.y += dt * n.t * 0.8;
        if (Math.random() < dt * 30)
          burst(new V3(n.x, n.g.position.y + 3, n.z), 2, 2, 1, 0.2, GOLDP, { add: 1 });
        n.g.visible = n.t < 14;
      }
    const fight = E.filter(e => !e.dead && e.st === 'fight' && e.p.distanceTo(P.p) < 50).length;
    heat = damp(heat, BOSS ? 1 : clamp(fight * 0.22, 0, 0.85), fight || BOSS ? 1.5 : 0.25, rdt);
    if (P.stage < 2 && P.o_cem) {
      P.stage = 2;
      toast('In the light they barely feel it. In the shade they die like anyone.', 8);
      big('Vesper', 'Forty years of Thursday');
    }
    if (!fight && !ov) findsT(rdt);
    if (omens > 0 && !ov && !fight && !P.dead && P.gnd && !SUN.held) {
      oT += rdt;
      if (oT > 2.2) {
        oT = 0;
        omenPick();
      }
    } else oT = 0;
    sT += rdt;
    if (sT > 20) {
      sT = 0;
      save();
    }
    if (P.stage < 2 && P.glove && P.shovel && P.moved > 0.6 && !P.q.t1) {
      P.q.t1 = 1;
      toast(
        'They glow while the sun is on them. Take the light away first. They have not seen you: the eye over a head fills as he notices you.',
        8
      );
    }
  } else {
    updVM(0);
  }
  updProps(dt || 0, TIME);
  updUnder();
  updChapel(dt || 0);
  updGrass();
  cull(rdt);
  updGhosts(dt, TIME);
  updMe(dt);
  updParts(dt);
  updTr(dt);
  for (const l of FL) {
    const u = l.userData;
    u.t -= dt;
    l.intensity = u.t > 0 ? (u.p * u.t) / u.T : 0;
  }
  lamps();
  shake = Math.max(0, shake - rdt * 1.6);
  hurtF = damp(hurtF, P.hp / P.max < 0.3 && mode === 'play' ? 0.3 : 0, 2.4, rdt);
  flashF = damp(flashF, 0, 6, rdt);
  cU.hurt.value = mode === 'play' ? hurtF : 0;
  cU.flash.value = flashF;
  inp.mx = inp.my = 0;
  if (CUT) updCut(rdt);
  const c = cam.position;
  aimSun();
  rU.sd.value.subVectors(sunL.position, sunL.target.position).normalize();
  {
    const so = mode === 'play' && scoped() && !P.dead ? ss(0.45, 1, VS_.aim) : 0;
    oU.sc.value = so;
    oU.scM.value = (P.scz || 2.1) * (1 - 0.0 * VS_.kick);
    oU.scO.value.set(
      VS_.sway.x * 0.35 + Math.sin(TIME * 0.9) * 0.0012 * (P.crouch ? 0.4 : 1),
      -VS_.sway.y * 0.35 + Math.sin(TIME * 1.3) * 0.0012 * (P.crouch ? 0.4 : 1) + VS_.kick * 0.55
    );
  }
  mDof.uniforms.am.value = mode === 'play' && !scoped() ? VS_.aim : 0;
  mDof.uniforms.all.value = damp(
    mDof.uniforms.all.value,
    ov && ov !== 'say' && ov !== 'cut' && mode === 'play' ? 1 : oU.sc.value * 0.3,
    9,
    rdt
  );
  oU.dofOn.value = Math.max(mDof.uniforms.am.value, mDof.uniforms.all.value);
  skyMesh.position.copy(c);
  PM.uniforms.h.value = R.domElement.height / (2 * Math.tan((cam.fov * D2R) / 2));
  cam.updateMatrixWorld();
  envFx();
  draw();
  hudBig(rdt);
  music();
  document.body.classList.toggle('playing', mode === 'play' && !ov);
  if (inp.touch) for (const b of tHide) b.hidden = !b.ok();
}
let oT = 0,
  sT = 0,
  paused_ = false,
  HASSAVE = null;
const tHide = [...document.querySelectorAll('#tb button')];
tHide.forEach(
  b =>
    (b.ok =
      {
        sun: () => P.glove,
        KeyF: () => P.shovel,
        KeyV: () => P.nails >= 2,
        KeyG: () => P.nails >= 3,
        KeyH: () => P.tonic > 0,
        swap: () => P.guns.length > 1,
        use: () => !!near,
        KeyO: () => omens > 0,
        KeyT: () => !!P.bag[P.thr],
        KeyX: () => P.stage >= 2 && P.can > 0,
        KeyZ: () => !!P.horse && !P.ride,
        KeyC: () => !!P.ride || P.gnd
      }[b.dataset.k] || (() => true))
);
/* ---------- boot ---------- */
const STEPS = [
  [
    'Weathering the timber',
    () => {
      prepClips();
      buildMats();
    }
  ],
  [
    'Raising the dunes',
    () => {
      MAT.iron2 = new T.MeshStandardMaterial({
        map: AS.t.metal.map,
        normalMap: AS.t.metal.nor,
        metalness: 0.5,
        roughness: 0.6
      });
      moundG = new T.CircleGeometry(1.35, 40, 0, TAU);
      {
        const p = [],
          u = [],
          c = [],
          ix = [],
          N = 11,
          M = 40;
        for (let j = 0; j <= N; j++)
          for (let i = 0; i < M; i++) {
            const r = (j / N) * 1.45,
              a = (i / M) * TAU,
              w = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5);
            p.push(Math.cos(a) * r * w, Math.exp(-r * r * 2.7) - 0.035, Math.sin(a) * r * w);
            u.push(Math.cos(a) * r * w * 0.5, Math.sin(a) * r * w * 0.5);
            c.push(1, 1, 1);
          }
        for (let j = 0; j < N; j++)
          for (let i = 0; i < M; i++) {
            const a = j * M + i,
              b = j * M + ((i + 1) % M);
            ix.push(a, b, a + M, b, b + M, a + M);
          }
        moundG = new T.BufferGeometry();
        moundG.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        moundG.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
        moundG.setAttribute('color', new T.Float32BufferAttribute(c, 3));
        moundG.setIndex(ix);
        moundG.computeVertexNormals();
        if (moundG.attributes.normal.getY(200) < 0) {
          moundG.index.array.reverse();
          moundG.computeVertexNormals();
        }
      }
      terrain();
    }
  ],
  [
    'Hanging the signs',
    () => {
      WORLD.wagon = town();
    }
  ],
  ['Driving the nails', () => outer()],
  ['Digging under the hills', () => sites2()],
  [
    'Stringing the high lines',
    () => {
      high();
      roofs();
      railway();
    }
  ],
  [
    'Burying things',
    () => {
      props();
      puzzles();
      TMAPS.forEach((q, i) =>
        mkMound(q.x, q.z, { id: 't' + i, hid: 1, tier: q.tier || 2, item: q.item, cross: false })
      );
      nodes();
      groups();
      startItems();
    }
  ],
  [
    'Waking the dead',
    () => {
      mkMe();
      mkTob();
      fauna();
      townInit();
      prizes();
      arenas();
      sabInit();
      boardInit();
      arenaInit();
      deepInit();
      breakInit();
      hands();
      mkWyrm();
      relq = grp(B => {
        B.box('wood', 1.1, 0.1, 1.7, 0, 0, 0, 0x6a4428, NC);
        B.box('gold', 0.8, 0.6, 1.2, 0, 0.36, 0, 0xffffff, NC);
        for (const s of [-1, 1]) {
          B.geo('gold', new T.ConeGeometry(0.2, 0.5, 4), 0, 0.9, s * 0.35, 0xffffff);
          B.box('wood', 0.07, 0.07, 3.4, s * 0.55, -0.02, 0, 0x5d3c26, NC);
        }
        B.geo('glow', new T.TorusGeometry(0.24, 0.02, 6, 24), 0, 0.95, 0, 0xffffff);
      });
      relq.visible = false;
      scene.add(relq);
      P.guns = [mkGun('revolver', 1, 0, { v: 1 })];
      P.guns[0].name = 'Your old revolver';
      setGun();
      dress();
      flushProps();
      bakeSky();
      mkUnder();
      grassInit();
      hideUp();
    }
  ],
  [
    'Dressing the faithful',
    () => {
      for (const t in ET) if (t !== 'hollow') for (let v = 0; v < (ET[t].boss ? 1 : 3); v++) gearFor(t, v);
      MASKS();
      freeCPU();
    }
  ]
];
function boot(hot) {
  resize();
  hsize();
  addEventListener('resize', () => {
    resize();
    hsize();
  });
  let i = 0;
  const go = () => {
    if (i < STEPS.length) {
      $('lt').textContent = STEPS[i][0];
      ldShow(0.7 + (0.3 * i) / STEPS.length);
      setTimeout(() => {
        const t0 = performance.now();
        STEPS[i++][1]();
        if (TST) console.warn('STEP', i, Math.round(performance.now() - t0));
        go();
      }, 30);
      return;
    }
    updSky(true);
    try {
      HASSAVE = hot && okSave(hot) ? hot : findSave();
    } catch (e) {
      HASSAVE = null;
    }
    ldEnd();
    $('title').hidden = false;
    $('cont').hidden = !HASSAVE;
    tiOpen();
    requestAnimationFrame(tick);
    loadRest(restIn).catch(e => {
      HAUL.bad = true;
      console.error('LOAD', (e && e.message) || String(e));
    });
  };
  const f = document.fonts;
  const L = loadAssets(k => {
    $('lt').textContent = 'Hauling in the scenery, ' + Math.round(Math.min(0.99, k) * 100) + '%';
    ldShow(Math.min(1, k) * 0.7);
  }).catch(e => {
    $('lt').textContent = 'Some of the scenery did not arrive. Check your connection and reload.';
    console.error('LOAD', (e && e.message) || String(e));
    throw e;
  });
  Promise.all([
    L,
    Promise.race([
      f ? Promise.all([f.load('600 40px "Grenze Gotisch"'), f.load('500 20px "Grenze"')]) : 0,
      new Promise(r => setTimeout(r, 2500))
    ]).catch(() => {})
  ]).then(
    () => {
      restPacks();
      loadSound();
      go();
    },
    () => {}
  );
}
// the second load has arrived: put its things into the world
async function restIn(rest) {
  ghosts();
  await rest();
  const at = [];
  for (const k in PLACED)
    for (const { elements: e } of PLACED[k].m)
      if (e[12] < 600) at.push([e[12], e[14], /ship/.test(k) ? 40 : 10]);
  flushProps();
  UGL = null;
  hideUp();
  await rest();
  bakeSky(at);
  farKey = null;
  await rest();
  freeCPU();
}
// too far for what has arrived: anywhere outside Vesper, or a story that has moved on
const restNeed = () =>
  !!UG || P.stage >= 3 || P.nails > 0 || SUN.night > 0.3 || Math.hypot(P.p.x, P.p.z) > 150;
// the loading screen again. Shows until everything is in, then calls whoever is waiting
function restHold(then) {
  if (then) HAUL.then.push(then);
  if (HAUL.held) return;
  HAUL.held = true;
  const l = $('load');
  const f = () => {
    if (HAUL.done) {
      clearInterval(t);
      l.hidden = true;
      HAUL.held = false;
      HAUL.then.splice(0).forEach(g => g());
      return;
    }
    const k = Math.min(0.99, HAUL.got / PACKSIZE[1]);
    l.classList.remove('done');
    l.hidden = false;
    $('lt').textContent = HAUL.bad
      ? 'The rest of the scenery is late. Check your connection. It keeps trying.'
      : 'Hauling in the rest of the scenery, ' + Math.round(k * 100) + '%';
    ldShow(k);
  };
  const t = setInterval(f, 150);
  f();
}
function begin(s) {
  initAudio();
  if (SFX.master) SFX.master.gain.value = vol;
  tiEnd();
  SUN.az = SUN.taz = SUN0.az;
  SUN.el = SUN.tel = SUN0.el;
  P.p.set(30, H(30, -61.6) + 0.1, -61.6);
  P.time = 0;
  if (s) {
    load(s);
    setGun();
  }
  townLoad();
  vmShow(1);
  mode = 'play';
  document.body.classList.toggle('touch', inp.touch);
  lock();
  if (!s) cutIntro();
  updSky(true);
}
try {
  window.claude?.hot?.snapshot(() => (mode === 'play' ? state() : {}));
} catch (e) {}
// once a picture is on the graphics card, let go of the copy in ordinary memory
let freed = 0;
function freeCPU() {
  const by = new Map(),
    add = t => {
      if (!t || !t.isTexture || !(typeof ImageBitmap !== 'undefined' && t.image instanceof ImageBitmap))
        return;
      let g = by.get(t.source);
      if (!g) by.set(t.source, (g = new Set()));
      g.add(t);
    };
  const mt = m => {
    if (m)
      for (const q of Array.isArray(m) ? m : [m]) {
        for (const k in q) add(q[k]);
        if (q.uniforms) for (const k in q.uniforms) add(q.uniforms[k].value);
      }
  };
  scene.traverse(o => mt(o.material));
  for (const k in MAT) mt(MAT[k]);
  for (const k in AS.t) for (const j in AS.t[k]) add(AS.t[k][j]);
  for (const k in AS.g) AS.g[k].scene.traverse(o => mt(o.material));
  for (const g of by.values()) {
    for (const t of g) R.initTexture(t);
    for (const t of g) {
      t.image.close();
      break;
    }
    freed++;
  }
}
if (TST)
  window.NS = {
    BOSS_: e => {
      BOSS = e;
    },
    FS,
    fsN,
    omenDeal,
    FIT,
    styleKill,
    gunBeam,
    get NEM() {
      return NEM;
    },
    nemMake,
    RELICS,
    OMENS,
    PAGES,
    load,
    state,
    killE,
    respawn,
    die,
    get omens() {
      return omens;
    },
    set omens(v) {
      omens = v;
    },
    relic,
    dropItem,
    takeGun,
    IT,
    BOXES,
    openBox,
    omenPick,
    SNX,
    snMuff,
    zoneNow,
    smp,
    anyOf,
    initAudio,
    SMP,
    ACX: () => AC,
    pickQ,
    OPT,
    okSave,
    findSave,
    get SAVEN() {
      return SAVEN;
    },
    get HASSAVE() {
      return HASSAVE;
    },
    NODES,
    Person,
    Beast,
    H,
    scene,
    MS,
    RT,
    book,
    WH,
    wheelStep,
    whDown,
    whUp,
    gunPic,
    MV,
    fogSee,
    msStart,
    msNext,
    msGo,
    msTalk,
    msJob,
    updMissions,
    mainStep,
    goal,
    cut,
    CUTF: { cutIntro, cutSmithy, cutDoors, cutBrief, cutBoss, cutNail },
    CUT: () => CUT,
    endCut,
    SHT,
    SBO,
    LN,
    BKO,
    MZW,
    WTK_: () => WTK,
    mazeUp,
    BOSSU: updRooms,
    RFS,
    startSiege,
    SG: () => SG_,
    siegeTalk,
    TRN: () => TRN,
    trainGo,
    trnIdle: trainIdle,
    mkTrain,
    placeTrain,
    TRKP,
    trkAt,
    TRKL,
    trainEnd,
    siegeWon,
    carW,
    carL,
    sayL,
    boardFill,
    boardOpen,
    VO,
    MU,
    speak,
    get later() {
      return later_;
    },
    jump,
    roadD,
    BRG,
    LINE,
    ZIP,
    MESA,
    RAMP,
    ARR,
    ARRD: arrD,
    grad,
    groundY,
    climbOn,
    zipOn,
    letGo,
    COL,
    VUL,
    TI,
    TSH,
    tiPane,
    tiSel,
    tiPlace,
    useNow,
    removeE,
    reload,
    saddle,
    chY,
    route,
    clearW,
    nextOv,
    killE,
    TF,
    PRZ,
    TWR,
    THIN,
    thin,
    nailMesh,
    ugl: () => UGL,
    DP,
    DH,
    dpGo,
    dpUp,
    updDeep,
    WTK_: () => WTK,
    legHit,
    towerUp,
    updTower,
    hW,
    wY,
    updPrizes,
    wornK,
    lookAbout,
    farList,
    farStep,
    FARL,
    PRJ,
    KEEP,
    raise,
    build,
    startEv,
    endEv,
    EVT: () => EVT,
    evq: v => {
      evT = v;
    },
    PED: () => PED,
    DOG: () => DOG,
    CROW,
    LEG,
    talkTo,
    folkMenu,
    duelGo,
    DU: () => DU,
    BRK,
    goTo,
    piano,
    dial,
    DOORS,
    addSettler,
    RESC,
    SRL,
    USE,
    CLD,
    GF,
    grassNow: () => {
      GF.all = 1;
      gx_ = 1e9;
      updGrass();
      GF.all = 0;
    },
    give,
    pack,
    craft,
    throwIt,
    WX,
    FA,
    SNK,
    NODES,
    CRY,
    LENS: () => LENS,
    STN,
    TOB: () => TOB,
    goUG,
    upUG,
    touchStone,
    mount,
    dismount,
    whistle,
    place,
    SETS,
    SHD,
    TH,
    treasure,
    giveMap,
    ITEMS,
    RECIPES,
    RELICS,
    mkGun,
    caveD,
    updBody,
    useBeast,
    dmgA,
    killSnake,
    openBox,
    get UG() {
      return UG;
    },
    dropItem,
    IT,
    takeGun,
    T,
    VS_,
    setGun,
    RLD,
    JK,
    HOLE,
    MF_: () => MF,
    impact,
    reload,
    TGT,
    HZ,
    WV,
    ARENA,
    BACT,
    startAct,
    hitTgt,
    GH,
    WAN,
    get ME() {
      return ME;
    },
    CLIPS,
    vault,
    agile,
    freeCPU,
    OFFH,
    SMP,
    SFX,
    initAudio,
    get AC() {
      return AC;
    },
    rayCol,
    setQ,
    vU,
    oU,
    mAO,
    GU,
    draw,
    reset: () => (hReset = 1),
    MAT,
    updSky,
    cU,
    los3: (a, b) => los(a, b),
    V3,
    DOORS,
    noise_,
    AS,
    VG,
    VS,
    VL,
    VM,
    Person,
    hud,
    P,
    SUN,
    SUN0,
    HAUL,
    kn,
    keyOf,
    goodKeys,
    menu,
    get SKT() {
      return SKT;
    },
    E,
    GR,
    NAILS,
    PUZ,
    SITES,
    inp,
    USE,
    BOXES,
    MOUNDS,
    PAGES,
    GH,
    DOORS,
    SEALS,
    R,
    cam,
    frame,
    scene,
    get mode() {
      return mode;
    },
    get ov() {
      return ov;
    },
    get boss() {
      return BOSS;
    },
    pause: v => (paused_ = v),
    closeOv,
    dmgE,
    travel,
    respawn,
    hurtP,
    save,
    state,
    begin,
    shaded,
    act,
    fire,
    dig,
    sayN,
    forge,
    map,
    menu,
    startEnd,
    relic,
    setGun,
    spawn,
    dropItem,
    H,
    PG: PAGES
  };
if (window.claude?.hot?.ready) window.claude.hot.ready(boot);
else boot(window.claude?.hot?.data ?? {});
