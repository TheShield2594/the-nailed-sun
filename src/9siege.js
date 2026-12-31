/* ---------- the night they came for the lamps ---------- */
let SG_ = null;
const WARD = () => [
  { n: 'The Last Call', x: -12.2, z: 24 },
  { n: 'The smithy', x: 13.4, z: 9 },
  { n: 'The surgery', x: 12.2, z: -25 },
  { n: 'The well', x: 3, z: -31.4 }
];
function siegeStep() {
  if (SG_) return { c: 'The long night', t: SG_.t, at: SG_.at, sub: SG_.sub, bar: SG_.bar };
  if (P.q.sgt)
    return {
      c: 'The long night',
      t: 'Tell Gus when you are ready',
      at: home_('gus'),
      opt:
        nBuilt() < 4
          ? 'Mend more of the town first. Everything you have built fights with you (' + nBuilt() + ' of 8)'
          : null
    };
  return { c: 'The long night', t: 'Get back to Vesper', at: [0, 30] };
}
function siegeTalk() {
  const go = () =>
    choose(
      'They are coming tonight',
      'What you have mended fights beside you: ' +
        (nBuilt()
          ? Object.keys(PRJ)
              .filter(k => P.q['b_' + k])
              .map(
                k =>
                  ({
                    gus: 'Gus has a rifle',
                    abel: 'Abel has the forge',
                    edda: 'Edda can patch you up',
                    wick: 'the tower puts out fires',
                    june: 'June has laid thorns',
                    moss: 'Moss rides the fence',
                    mae: 'Mae has hot supper',
                    lamps: 'the lamps show you who is coming'
                  })[k]
              )
              .join(', ') + '.'
          : 'nothing, yet. You would be alone out there.'),
      [
        {
          t: 'Ring the bell',
          d: 'It will be a long night. You cannot leave until it is over.',
          fn: startSiege
        },
        { t: 'Not yet', d: 'There is still something to mend.', fn() {} }
      ],
      { close: 1 }
    );
  if (!P.q.sgt) {
    P.q.sgt = 1;
    save();
    sayL(['z1', 'z2', 'z3', 'z4'], go);
  } else sayL(['z4'], go);
}
function startSiege() {
  if (EVT) endEv();
  for (const e of [...E]) if (!e.boss) removeE(e);
  for (const g of GR)
    if (Math.hypot(g.x, g.z) < 120) {
      g.up = false;
      g.left = 0;
      g.cd = 600;
    }
  P.home = { x: 0, z: 20 };
  SG_ = {
    w: 0,
    t: 'Hold the town until morning',
    at: null,
    W: WARD().map(w => ({
      ...w,
      hp: 100,
      p: new V3(w.x, H(w.x, w.z), w.z),
      dead: 0,
      fire: 0,
      name: w.n,
      ward: 1
    })),
    L: [],
    T: 0,
    wt: 4,
    sh: [],
    end: 0,
    grp: { id: 'sg', left: 0, ms: 1 }
  };
  MUX = 'siege';
  SUN.held = false;
  P.nails && (SUN.rest = 0);
  const S = SG_;
  cut(
    [
      {
        T: 5,
        fi: 0.6,
        a: [-6, 1.2, 30],
        b: [-3, 1.6, 36],
        la: [2, 4, -6],
        lb: [0, 8, 60],
        f: [50, 46],
        say: 'z5',
        on() {
          sunNow(262, 7);
          SFX.bell(1);
          after(1.6, () => SFX.bell(1));
          after(3.2, () => SFX.bell(1));
          S.pr = ['acolyte', 'martyr', 'vigil', 'martyr', 'acolyte', 'martyr', 'acolyte'].map((t, i) => {
            const e = spawn(t, (i - 3) * 2.4, 96 + Math.abs(i - 3) * 1.6, { grp: S.grp, lv: P.lv });
            e.yaw = 0;
            e.st = 'fight';
            e.aw = 1;
            return e;
          });
        }
      },
      {
        T: 4.5,
        a: [9, 1, 80],
        b: [6, 1.3, 78],
        la: [0, 2, 96],
        f: [38, 34],
        say: 'z6',
        up(k, dt) {
          for (const e of S.pr) if (!e.dead) e.p.z -= dt * 1.5;
        },
        off() {
          for (const e of S.pr) if (!e.dead) removeE(e);
        }
      },
      {
        T: 3,
        a: [-12, 4, 40],
        b: [-10, 7, 44],
        la: [0, 1, -10],
        f: [56, 60],
        on() {
          SUN.tel = -15 * D2R;
          SUN.nightT = 1e8;
          SUN.lock = true;
        },
        fo: 0.5
      }
    ],
    {
      mus: 'siege',
      keep: 'siege',
      then() {
        SUN.tel = -15 * D2R;
        SUN.el = -13 * D2R;
        SUN.lock = true;
        SUN.nightT = 1e8;
        P.p.set(0, H(0, 26) + 0.05, 26);
        P.yaw = PI;
        P.pitch = 0;
        sting('s_hit');
        banner = { a: 'The long night', b: 'Do not let them burn the town', t: 5 };
        for (let i = 0; i < 2; i++) {
          dropAmmo(new V3(-9 + i, H(0, 20) + 1, 20));
          dropItem('tonic', new V3(-9, H(0, 20) + 1, 22 + i));
        }
        siegeHands();
      }
    }
  );
}
// whoever you have done right by turns out
function siegeHands() {
  const S = SG_,
    P_ = { gus: [-11.6, 28.6, 0], abel: [12.4, 12.6, 1], wick: [-8.6, -14, 2], moss: [9, 33, 3] };
  for (const id in P_) {
    if (!P.q['b_' + id]) continue;
    const [x, z] = P_[id],
      n = pose_(id, x, z, PI, 'idle');
    if (n) {
      const g = gunModel(id === 'abel' ? 'shotgun' : 'repeater', 1);
      g.position.set(-0.2, 1.22, -0.28);
      g.rotation.y = 0;
      n.g.add(g);
      S.sh.push({ n, g, t: rand(1, 2), x, z, id });
    }
  }
  for (const n of TF) if (!n.cut) n.dl = 0.01;
}
const SWV = [
  {
    t: 'South road',
    l: 'z7',
    at: [0, 84],
    m: ['acolyte', 'acolyte', 'martyr', 'vigil', 'acolyte', 'martyr', 'vigil']
  },
  {
    t: 'North road',
    l: 'z8',
    at: [0, -86],
    m: ['glass', 'acolyte', 'vigil', 'acolyte', 'martyr', 'choir', 'acolyte'],
    el: 'Brother Ember'
  },
  { t: 'The roofs', l: 'z9', at: [-70, 30], m: ['acolyte', 'martyr', 'acolyte', 'vigil'], rf: 1 },
  {
    t: 'Both roads',
    l: 'z10',
    at: [0, 84],
    m: ['acolyte', 'vigil', 'martyr', 'acolyte', 'glass', 'martyr'],
    m2: ['acolyte', 'vigil', 'choir', 'acolyte', 'martyr'],
    at2: [0, -86],
    el: 'Sister Kindling'
  }
];
function sgCrew(L, x, z, o = {}) {
  const S = SG_,
    out = [];
  L.forEach((t, i) => {
    const a = (i - (L.length - 1) / 2) * 2.3,
      [X, Z] = [x + (Math.abs(z) > Math.abs(x) ? a : 0), z + (Math.abs(z) > Math.abs(x) ? 0 : a)];
    const e = spawn(t, X, Z + rand(-2, 2), {
      grp: S.grp,
      lv: Math.max(1, P.lv - 1 + (S.w > 2 ? 1 : 0)),
      elite: o.el && i === L.length - 1 ? o.el : null
    });
    S.grp.left++;
    e.p.y = groundY(e.p.x, e.p.z);
    e.st = 'fight';
    e.aw = 1;
    e.lk.set(0, 0, 0);
    const ws = S.W.filter(w => !w.dead);
    if (ws.length && !e.elite && i % 3 !== 2) e.prey = ws[(i + S.w) % ws.length];
    out.push(e);
  });
  S.L.push(...out);
  return out;
}
function updSiege(dt) {
  const S = SG_;
  if (!S || CUT) return;
  if (P.dead && !S.pd) {
    S.pd = 1;
    S.dn = (S.dn || 0) + 1;
  }
  if (!P.dead) S.pd = 0;
  S.T += dt;
  const A = alive(S.L);
  SUN.tel = -15 * D2R;
  for (const w of S.W) {
    if (w.dead) continue;
    if (P.q.b_wick && w.hp < 100 && Math.random() < dt * 0.0 + dt * 1.1) w.hp = Math.min(100, w.hp + 1.6);
    if (w.hp < 100 && Math.random() < dt * (100 - w.hp) * 0.32)
      part(
        w.x + rand(-1.4, 1.4),
        w.p.y + rand(0, 1.6),
        w.z + rand(-1.4, 1.4),
        0,
        rand(1, 2.6),
        0,
        0.8,
        0.42,
        FIRE,
        { add: 1, a: 0.6 }
      );
  }
  const st = S.W.filter(w => !w.dead);
  S.bar = {
    k: S.W.reduce((a, w) => a + Math.max(0, w.hp), 0) / 400,
    l: 'Vesper',
    c: st.length > 2 ? SUNC : RED
  };
  {
    const h = A.filter(e => e.prey && !e.prey.dead && e.p.distanceTo(e.prey.p) < 4)[0];
    if (h && TIME - (S.wn || -9) > 7) {
      S.wn = TIME;
      toast('They are burning ' + h.prey.name[0].toLowerCase() + h.prey.name.slice(1), 3);
    }
    const near_ = A.sort((a, b) => a.p.distanceTo(P.p) - b.p.distanceTo(P.p))[0];
    S.at = near_ ? [near_.p.x, near_.p.z] : [0, 20];
  }
  if (st.length < 2) {
    toast('The town is burning. You buy them a minute, and start again.', 6);
    SFX.bell(0.3);
    siegeReset();
    return;
  }
  // friends
  for (const s of S.sh) {
    s.t -= dt;
    const e = A.filter(e => Math.hypot(e.p.x - s.x, e.p.z - s.z) < 40).sort(
      (a, b) => Math.hypot(a.p.x - s.x, a.p.z - s.z) - Math.hypot(b.p.x - s.x, b.p.z - s.z)
    )[0];
    if (e) {
      const yaw = Math.atan2(s.x - e.p.x, s.z - e.p.z);
      if (s.n.cut) s.n.cut.yaw = yaw;
      if (s.t < 0) {
        s.t = rand(1.5, 2.6);
        const m = new V3(s.x - Math.sin(yaw) * 0.7, s.n.p.y + 1.3, s.z - Math.cos(yaw) * 0.7),
          c = chest(e, new V3());
        if (los(m, c)) {
          tracer(m, c, [4, 2.6, 1.1], 0.011);
          flash(m, 14);
          SFX.gun(s.id === 'abel' ? 'shotgun' : 'repeater', s.n.p);
          const k = P.kills,
            x = P.xp;
          dmgE(e, 26 + P.lv * 5, { quiet: 1 });
          HM = 0;
        }
      }
    }
  }
  if (P.q.b_june)
    for (const e of A)
      if (!e.elite && Math.hypot(e.p.x, e.p.z) > 52 && Math.hypot(e.p.x, e.p.z) < 66) e.slow = 0.3;
  if (P.q.b_edda && d2(12, -25) < 9 && P.hp < P.max) heal(7 * dt);
  if (P.q.b_mae && P.hp < P.max) heal(1.5 * dt);
  if (P.q.b_lamps)
    for (const e of A)
      if (Math.random() < dt * 6)
        part(e.p.x, e.p.y + 2.1, e.p.z, 0, 0.4, 0, 0.7, 0.05, [3, 1.2, 0.4], { add: 1 });
  if (P.q.b_moss && (S.mt = (S.mt || 8) - dt) < 0 && A.length) {
    S.mt = rand(9, 14);
    const e = pick(A);
    if (!e.elite) {
      dmgE(e, 40 + P.lv * 4, { kick: new V3(rand(-6, 6), 0, rand(-6, 6)) });
      HM = 0;
      neigh(e.p);
    }
  }
  for (const e of A)
    if (e.un > 9 && !e.prey) {
      e.un = 0;
      e.lk.copy(P.p);
    }
  S.sub =
    (S.w ? 'Attack ' + S.w + ' of ' + SWV.length + ', ' + A.length + ' left. ' : '') +
    'Standing: ' +
    st.length +
    ' of 4';
  if (!A.length) {
    S.wt -= dt;
    if (S.wt < 0) {
      if (S.w >= SWV.length) {
        if (!S.end) {
          S.end = 1;
          siegeWon();
        }
        return;
      }
      const w = SWV[S.w++];
      S.wt = 9;
      S.grp.left = 0;
      S.L = [];
      speak(w.l, { v: 1 });
      SFX.bell(1);
      toast(w.t, 3);
      sgCrew(w.m, ...w.at, { el: w.el && S.w === 2 ? w.el : null });
      if (w.m2) after(7, () => SG_ && sgCrew(w.m2, ...w.at2, { el: w.el }));
      if (w.rf)
        for (const [t, k, x, z] of [
          ['vigil', 'dry', 2, -2],
          ['vigil', 'smi', -2, 1],
          ['acolyte', 'bank', 2, 2],
          ['vigil', 'tel', 2, 0],
          ['acolyte', 'she', -2, -2]
        ]) {
          const e = roofMan(t, k, x, z, { grp: S.grp, hot: 1 });
          S.L.push(e);
          S.grp.left++;
        }
    } else if (S.wt > 7.9 && S.w && !S.br) {
      S.br = 1;
      for (let i = 0; i < 2; i++) dropAmmo(new V3(rand(-6, 6), H(0, 18) + 1.2, 18));
      if (Math.random() < 0.8) dropItem('tonic', new V3(rand(-6, 6), H(0, 18) + 1.2, 14));
      toast('A breath. There is ammunition in the street.', 3);
    }
  } else S.br = 0;
}
function siegeReset() {
  const S = SG_;
  for (const e of S.L) if (!e.dead && E.includes(e)) removeE(e);
  S.L = [];
  for (const w of S.W) {
    w.hp = 100;
    w.dead = 0;
  }
  S.w = Math.max(0, S.w - 1);
  S.wt = 6;
}
function siegeEnd() {
  const S = SG_;
  if (!S) return;
  for (const s of S.sh) s.n.g.remove(s.g);
  unpose();
  SG_ = null;
  SUN.lock = false;
  if (MUX === 'siege') MUX = null;
}
function siegeWon() {
  const S = SG_;
  P.q.siege = 1;
  const L = [
    ['gus', -1.4, 25],
    ['edda', 1.2, 25.6],
    ['june', 3.2, 24],
    ['mae', -3.4, 24.2],
    ['abel', 5.2, 25.4],
    ['moss', -5.4, 25.2],
    ['wick', 0.2, 23.2]
  ];
  cut(
    [
      {
        T: 4,
        fi: 0.5,
        a: [-10, 1.4, 34],
        b: [-7, 2.2, 36],
        la: [0, 1.6, 24],
        f: [48, 42],
        say: 'z11',
        on() {
          for (const s of S.sh) s.n.g.remove(s.g);
          S.sh = [];
          for (const [id, x, z] of L) pose_(id, x, z, face(x, z, 0, 34), 'cheer');
          P.p.set(0, H(0, 33) + 0.05, 33);
          P.yaw = 0;
          P.pitch = 0;
          SUN.lock = false;
          SUN.az = SUN.taz = 84 * D2R;
          SUN.el = -4 * D2R;
          SUN.tel = 24 * D2R;
        }
      },
      {
        a: [4.8, 1.4, 28.4],
        b: [4.4, 1.5, 27.8],
        la: [3.2, 1.4, 24],
        f: [34, 30],
        say: 'z12',
        on() {
          pose_('june', 3.2, 24, face(3.2, 24, 4.6, 30), 'ftalk');
        }
      },
      {
        a: [-1, 1.5, 29],
        b: [-0.4, 1.7, 29.4],
        la: [1.2, 1.5, 25.6],
        f: [34, 38],
        say: 'z13',
        on() {
          pose_('june', 3.2, 24, face(3.2, 24, 0, 34), 'fidle');
          pose_('edda', 1.2, 25.6, face(1.2, 25.6, -0.6, 30), 'ftalk');
        },
        fo: 0.6
      }
    ],
    {
      mus: 'town',
      then() {
        siegeEnd();
        sting('s_done');
        banner = { a: 'Vesper holds', b: 'Nobody died in the night', t: 6 };
        omens += 2;
        gainXP(300 + P.lv * 30);
        P.coin += 150 + P.lv * 10;
        SFX.coin();
        dropItem('gun', new V3(P.p.x, P.p.y + 1.4, P.p.z - 1.5), { gun: rollGun(3, P.lv + 2) });
        P.q.raidT = P.time + 900;
        save();
      }
    }
  );
}
