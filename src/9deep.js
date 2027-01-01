/* ---------- under the Lucky Thursday: push your luck ----------
   A cage in Harlan's hall goes down. Every level pays more and is guarded better. What is dug out is only
   yours at the top. Dying leaves it below.
   P.dp is saved: n the level, c coin, s sunstone, g ranks of the guns found, m which seams of this level are taken.
   There are two halls (cut into the same rock as the mine, see DSEG in 2sites), used turn about, and
   they are not made before somebody goes down */
const DH = [
  {
    in: [100, -12.5],
    far: [
      [78, -55],
      [121, -55],
      [100, -57]
    ],
    at: [
      [92, -36],
      [107, -40],
      [100, -44],
      [84, -46],
      [115, -44],
      [90, -57],
      [111, -57],
      [101, -33]
    ],
    cry: [
      [96, -44.5],
      [80, -50],
      [119, -49],
      [106, -56.5]
    ],
    box: [74, 126, -65, -5]
  },
  {
    in: [165, -12.5],
    far: [
      [150, -37],
      [180, -45],
      [165, -63]
    ],
    at: [
      [155, -34],
      [176, -38],
      [160, -59],
      [171, -57],
      [156, -48],
      [175, -50],
      [166, -55],
      [178, -42]
    ],
    cry: [
      [157, -31],
      [180, -37.5],
      [161, -55.5],
      [155, -45]
    ],
    box: [139, 191, -70, -5]
  }
];
const DP = { on: 0, sm: [], foes: [], made: [], t: 0 };
const dpPay = n => 40 + 20 * n, // what the three seams of a level hold
  // two shares, and the farthest seam has the rest
  dpWorth = (n, i) => {
    const a = Math.round(dpPay(n) * 0.26),
      b = Math.round(dpPay(n) * 0.32);
    return [a, b, dpPay(n) - a - b][i];
  },
  dpGun = n => n % 3 === 0,
  dpHall = n => DH[(n - 1) % 2];
function cage(B, x, z, a = 0) {
  B.at(x, ugFloor(MX + x, z), z, a, () => {
    B.box('wood', 2, 0.14, 2, 0, 0.07, 0, 0x6a5038, { rot: 1, col: false });
    for (const i of [-1, 1])
      for (const k of [-1, 1])
        B.box('iron', 0.09, 2.5, 0.09, i * 0.95, 1.3, k * 0.95, 0x4a423c, { col: false });
    for (const i of [-1, 1])
      for (const h of [0.6, 1.15]) B.box('iron', 0.04, 0.05, 1.9, i * 0.95, h, 0, 0x4a423c, { col: false });
    for (const h of [0.6, 1.15]) B.box('iron', 1.9, 0.05, 0.04, 0, h, 0.95, 0x4a423c, { col: false });
    B.box('wood', 2.1, 0.12, 2.1, 0, 2.6, 0, 0x5a4430, { rot: 1, col: false });
    B.cyl('cloth', 0.03, 0.03, 4, 0, 4.6, 0, 0x8a7a60, { col: false });
    B.geo('glow', SPH, 0.7, 2.36, -0.7, 0xffffff, { sx: 0.05, sy: 0.07, sz: 0.05 });
  });
  LAMPS.push({ x: MX + x, y: ugFloor(MX + x, z) + 2.3, z: z - 0.8, r: 12, i: 30, c: 0xffd2a0 });
}
const DTOP = [-15.5, -68.5];
function deepInit() {
  const B = new Batch();
  B.x = MX;
  cage(B, ...DTOP, 0.6);
  B.done();
  USE.push({
    x: MX + DTOP[0],
    y: ugFloor(MX + DTOP[0], DTOP[1]) + 1.2,
    z: DTOP[1],
    r: 2.8,
    pr: 3,
    label: () => (UG === 'mine' && !P.dp ? 'Look into the cage' : null),
    use() {
      choose(
        'The cage goes on down',
        'The seams get richer the deeper you go, and so does the company. What you dig out is yours when you stand here again. If you die down there, it stays.' +
          (P.q.dpb ? ' The deepest you have come back from is floor ' + P.q.dpb + '.' : ''),
        [{ t: 'Down to floor 1', d: dpTell(1), fn: () => dpGo(1) }],
        { close: 1 }
      );
    }
  });
}
const dpTell = n =>
  'Seams worth ' +
  dpPay(n) +
  ' coin' +
  (dpGun(n) ? ', and a gun behind the last one' : '') +
  '. ' +
  dpCount(n) +
  ' guards.';
const dpCount = n => Math.min(8, 3 + Math.floor(n * 0.6));
const dpList = d => {
  const l = [d.c + ' coin'];
  if (d.s) l.push(d.s + ' sunstone');
  if (d.g.length) l.push(d.g.length === 1 ? 'a gun' : d.g.length + ' guns');
  return l.length < 2 ? l[0] : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
};
// one hall, made the first time it is needed
function dpMake(k) {
  if (DP.made[k]) return DP.made[k];
  const h = DH[k],
    kids = new Set(scene.children),
    B = new Batch(),
    fl = (x, z) => ugFloor(MX + x, z);
  caveMesh(...h.box);
  B.x = MX;
  cage(B, ...h.in);
  const r = rng(40 + k);
  for (let i = 0; i < 26; i++) {
    const x = lerp(h.box[0], h.box[1], r()),
      z = lerp(h.box[2], h.box[3], r()),
      d = caveD(MX + x, fl(x, z) + 0.4, z);
    if (d < 0.3 || d > 1.5) continue;
    PW(B, 'namaqualand_boulder_0' + (4 + (i % 3)), x, fl(x, z) - 0.1, z, r() * 6, 0.16 + r() * 0.3);
  }
  for (const [x, z] of h.at.slice(0, 4))
    PW(B, 'picke_dirty_01', x + 1, fl(x + 1, z) + 0.05, z, x, 1, { rx: PI / 2 - 0.05 });
  B.done();
  // the ones from the start of the game were laid out long ago, these are still waiting
  flushProps();
  const cr = h.cry.map(([x, z], i) => crystal(MX + x, fl(x, z) - 0.05, z, 0.8 + 0.2 * (i % 3), 10));
  const o = { cr };
  // the list of what is only shown underground was made before this
  if (UGL) for (const m of scene.children) if (!kids.has(m) && !UGL.includes(m)) UGL.push(m);
  USE.push({
    x: MX + h.in[0],
    y: fl(...h.in) + 1.2,
    z: h.in[1],
    r: 2.8,
    pr: 3,
    label: () => (P.dp && DP.on && dpHall(P.dp.n) === h ? 'Ring for the cage' : null),
    use: dpAsk
  });
  return (DP.made[k] = o);
}
let seamG = null;
function dpSeam(i, x, z) {
  seamG =
    seamG ||
    grp(B => {
      const r = rng(77);
      for (let k = 0; k < 6; k++)
        B.geo(
          'stone',
          new T.IcosahedronGeometry(1, 1),
          (r() - 0.5) * 1.1,
          0.25 + r() * 0.5,
          (r() - 0.5) * 0.7,
          0x6a5a50,
          {
            sx: 0.3 + r() * 0.3,
            sy: 0.3 + r() * 0.3,
            sz: 0.3 + r() * 0.25
          }
        );
      for (let k = 0; k < 22; k++) {
        const a = r() * TAU;
        B.geo(
          'glow',
          new T.OctahedronGeometry(0.03 + r() * 0.05),
          Math.cos(a) * 0.62,
          0.2 + r() * 0.75,
          Math.sin(a) * 0.46,
          0xffd070,
          {
            rx: r() * 3,
            ry: r() * 3
          }
        );
      }
    });
  const y = ugFloor(MX + x, z),
    g = seamG.clone(),
    n = P.dp.n,
    v = dpWorth(n, i),
    gun = i === 2 && dpGun(n);
  g.position.set(MX + x, y, z);
  g.rotation.y = i * 2.1;
  scene.add(g);
  if (UGL) UGL.push(g);
  const l = { x: MX + x, y: y + 1.7, z: z + 0.9, r: 9, i: 20, c: 0xffb040 };
  LAMPS.push(l);
  const u = {
    x: MX + x,
    y: y + 0.7,
    z,
    r: 2.6,
    pr: 2,
    label: () =>
      'Dig out the seam: ' +
      v +
      ' coin' +
      (i === 2 ? ' and a sunstone' : '') +
      (gun ? ', and what is behind it' : ''),
    use() {
      P.dp.m |= 1 << i;
      P.dp.c += v;
      if (i === 2) P.dp.s++;
      if (gun) P.dp.g.push(n >= 6 ? 3 : 2);
      const at = new V3(u.x, u.y, u.z);
      SFX.clang();
      SFX.coin();
      burst(at, 30, 4, 0.9, 0.05, GOLDP, { add: 1, g: 9 });
      shake = Math.max(shake, 0.25);
      noise_(at, 16);
      dpDrop(s);
      toast(
        P.dp.m === 7
          ? 'That was the last of it down here.'
          : 'You are carrying ' + dpList(P.dp) + '. None of it is yours yet.',
        4
      );
      save();
    }
  };
  USE.push(u);
  const s = { g, l, u };
  DP.sm.push(s);
}
function dpDrop(s) {
  scene.remove(s.g);
  for (const [a, q] of [
    [USE, s.u],
    [LAMPS, s.l],
    [DP.sm, s],
    [UGL || [], s.g]
  ]) {
    const i = a.indexOf(q);
    if (i >= 0) a.splice(i, 1);
  }
}
const inDeep = x => x > MX + 60 && x < 1200;
function dpClear(keep) {
  for (const s of [...DP.sm]) dpDrop(s);
  for (const e of DP.foes) if (E.includes(e)) removeE(e);
  DP.foes = [];
  // what they dropped and nobody picked up stays with the level, unless this is a saved game coming back to it
  for (let i = keep ? -1 : IT.length - 1; i >= 0; i--)
    if (inDeep(IT[i].p.x)) {
      const q = IT[i];
      scene.remove(q.m);
      if (q.use) USE.splice(USE.indexOf(q.use), 1);
      IT.splice(i, 1);
    }
  DP.on = 0;
}
// n: the level. again: a saved game that was down there
function dpGo(n, again) {
  dpClear(again);
  if (!P.dp) P.dp = { n, c: 0, s: 0, g: [], m: 0 };
  if (!again) {
    P.dp.n = n;
    P.dp.m = 0;
  }
  const k = (n - 1) % 2,
    h = DH[k],
    M = dpMake(k),
    r = rng(n * 13 + 5);
  if (UG !== 'mine') P.home = { x: ENTR.mine[0], z: ENTR.mine[1] };
  if (P.ride) dismount();
  UG = 'mine';
  DP.on = n;
  P.black = 1.3;
  SFX.creak(P.p);
  P.p.set(MX + h.in[0], 0, h.in[1] - 0.2);
  P.p.y = H(P.p.x, P.p.z) + 0.1;
  P.v.set(0, 0, 0);
  P.yaw = P.pitch = 0;
  if (P.lamp) P.lampOn = true;
  // which of the crystals still burn is different every time
  M.cr.forEach((c, i) => {
    c.on = i === n % 4 || r() < 0.55;
    c.l.i = c.on ? 55 : 0;
  });
  h.far.forEach(([x, z], i) => {
    if (!(P.dp.m & (1 << i))) dpSeam(i, x, z);
  });
  const pool = ['acolyte', 'vigil', 'martyr', 'acolyte', 'glass', 'choir'].slice(0, 3 + Math.min(3, n)),
    N = dpCount(n),
    lv = Math.max(4, P.lv) + n - 1;
  for (let i = 0; i < N; i++) {
    const [x, z] = h.at[i],
      el = dpGun(n) && i === N - 1;
    const e = spawn(el ? 'vigil' : pool[(i + n) % pool.length], MX + x, z, {
      lv,
      y: H(MX + x, z),
      ...(el ? { elite: DNM[(n / 3 - 1) % DNM.length] } : {})
    });
    e.yaw = r() * TAU;
    DP.foes.push(e);
  }
  hideUp();
  big('Floor ' + n, n === 1 ? 'Somebody is still digging' : pick(DSAY));
  save();
}
const DNM = ['Cobb, who Kept Digging', 'Annie Two Lamps', 'The Foreman', 'Little Harlan'],
  DSAY = [
    'The rope is still going',
    'It is warm down here',
    'The lamps get smaller',
    'You can hear the sun from here'
  ];
function dpAsk() {
  const d = P.dp,
    n = d.n + 1,
    any = d.c > 0;
  choose(
    any ? 'You are carrying ' + dpList(d) : 'You are carrying nothing yet',
    'Up there it is yours. Down here it is only heavy. If you die, all of it stays.',
    [
      {
        t: 'Up, out of here',
        d: any ? 'Keep ' + dpList(d) + '.' : 'Nothing gained, nothing lost.',
        fn: dpUp
      },
      { t: 'Down to floor ' + n, d: dpTell(n), fn: () => dpGo(n) }
    ],
    { close: 1 }
  );
}
function dpUp() {
  const d = P.dp;
  dpClear();
  P.dp = null;
  P.black = 1.3;
  SFX.creak(P.p);
  const x = MX + DTOP[0] + 0.4,
    z = DTOP[1] + 1.6;
  P.p.set(x, H(x, z) + 0.1, z);
  P.v.set(0, 0, 0);
  P.yaw = -2.2;
  hideUp();
  if (d.c) {
    P.coin += d.c;
    P.q.dps = (P.q.dps || 0) + d.s;
    dpOwed();
    if (P.q.dps) toast('Your pack has no room for all the sunstone. The rest comes when it does.', 7);
    d.g.forEach((q, i) => {
      let g = null;
      for (let k = 0; k < 40 && (!g || g.rar !== q); k++) g = rollGun(q, P.lv + 1);
      dropItem('gun', new V3(x + 0.9 + i * 0.5, P.p.y + 0.6, z + 0.8), { gun: g, still: 1 });
    });
    SFX.coin();
    gainXP(10 * d.n);
    if (d.n > (P.q.dpb || 0)) P.q.dpb = d.n;
    big('Yours now', dpList(d));
  }
  save();
}
// sunstone that is yours but did not fit. P.q.dps is saved, so none of it is ever lost
function dpOwed() {
  while (P.q.dps > 0 && room('sun')) {
    give('sun', 1, 1);
    P.q.dps--;
  }
}
// dead down there
function dpLost() {
  if (!P.dp) return false;
  const d = P.dp;
  dpClear();
  P.dp = null;
  if (d.c) toast('What you dug out is still down there: ' + dpList(d) + '. Somebody else will find it.', 7);
  return true;
}
function updDeep() {
  if (P.q.dps > 0 && !P.dead && mode === 'play') dpOwed();
  if (!P.dp || P.dead || CUT || mode !== 'play') return;
  // a saved game that was down there goes on where it was
  if (!DP.on && HAUL.done) dpGo(P.dp.n, true);
}
