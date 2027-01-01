/* ---------- things to do: the long story, and everybody else's ---------- */
P.ms = {};
P.trk = 'main';
P.bd = null;
P.bn = 0;
const RT = {},
  MS = {}; /* what is asked for: one step at a time */
const msOn = id => !!P.ms[id] && !P.ms[id].d,
  msDid = id => !!(P.ms[id] && P.ms[id].d);
const alive = L => (L ? L.filter(e => !e.dead && E.includes(e)) : []);
const d2 = (x, z) => Math.hypot(P.p.x - x, P.p.z - z);
function msCrew(L, x, z, r, o = {}) {
  const g = { id: 'ms', left: L.length, x, z, lv: 1, ms: 1 };
  return L.map((t, i) => {
    const a = (i / L.length) * TAU + (o.a || 0.5),
      e = spawn(t, x + Math.cos(a) * r, z + Math.sin(a) * r, {
        grp: g,
        lv: Math.max(1, P.lv + (o.dl || 0)),
        elite: o.el && i === L.length - 1 ? o.el : null
      });
    move(e.p, 0.4, 1.7, 0.6);
    e.p.y = groundY(e.p.x, e.p.z);
    e.home.copy(e.p);
    e.lk.copy(P.p);
    if (o.hot) {
      e.st = 'fight';
      e.aw = 1;
    }
    return e;
  });
}
const rFx = (r, o) => {
    scene.add(o);
    (r.fx = r.fx || []).push(o);
    return o;
  },
  rUse = (r, u) => {
    USE.push(u);
    (r.us = r.us || []).push(u);
    return u;
  },
  rLamp = (r, l) => {
    LAMPS.push(l);
    (r.lm = r.lm || []).push(l);
    return l;
  };
function rEnd(r) {
  if (!r) return;
  for (const o of r.fx || []) scene.remove(o);
  for (const u of r.us || []) {
    const i = USE.indexOf(u);
    if (i >= 0) USE.splice(i, 1);
  }
  for (const l of r.lm || []) {
    const i = LAMPS.indexOf(l);
    if (i >= 0) LAMPS.splice(i, 1);
  }
  for (const t of r.tg || []) {
    const i = SHT.indexOf(t);
    if (i >= 0) SHT.splice(i, 1);
  }
  for (const f of r.end || []) f();
  r.fx = r.us = r.lm = r.tg = r.end = null;
}
/* anything that can be shot at and is not alive. {p,r,on,hit(damage)} */
const SHT = [];
function hitSht(o, d, mx) {
  let b = null,
    bt = mx;
  for (const s of SHT) {
    if (!s.on) continue;
    const v = _v3a.copy(s.p).sub(o),
      k = v.dot(d);
    if (k <= 0 || k > bt + 0.4) continue;
    if (v.addScaledVector(d, -k).length() < s.r) {
      bt = k;
      b = s;
    }
  }
  return b ? { t: bt, s: b } : null;
}
function msStart(id, o = {}) {
  const m = MS[id];
  P.ms[id] = { s: 0, n: 0 };
  RT[id] = {};
  P.trk = id;
  if (!o.q) {
    sting('s_new');
    banner = { a: m.n, b: m.b || '', t: 5 };
  }
  save();
}
function msGo(id, s) {
  rEnd(RT[id]);
  P.ms[id].s = s;
  RT[id] = {};
  save();
}
function msNext(id) {
  const m = P.ms[id],
    M = MS[id],
    S = M.steps[m.s];
  rEnd(RT[id]);
  if (S.done) S.done(m, RT[id]);
  RT[id] = {};
  m.s++;
  m.n = 0;
  if (m.s >= M.steps.length) {
    m.d = 1;
    m.s = 0;
    const t = M.rw ? M.rw(m) : '';
    sting('s_done');
    banner = { a: M.n, b: t || 'Done', t: 5.5 };
    if (P.trk === id) P.trk = 'main';
    gainXP(M.xp || 140);
    P.q.msn = (P.q.msn || 0) + 1;
    if (id === 'board') {
      delete P.ms.board;
    }
  } else SFX.pick(2);
  save();
}
function msFail(id, why) {
  const m = P.ms[id],
    M = MS[id];
  toast(why, 6);
  SFX.bell(0.3);
  rEnd(RT[id]);
  RT[id] = { w: 3 };
  let s = m.s;
  const f = M.steps[m.s].back;
  if (f !== undefined) s = f;
  m.s = s;
  m.n = 0;
}
function msDrop(id) {
  rEnd(RT[id]);
  delete RT[id];
  delete P.ms[id];
  if (P.trk === id) P.trk = 'main';
  save();
}
function updMissions(dt) {
  if (mode !== 'play' || CUT) return;
  for (const id in P.ms) {
    const m = P.ms[id],
      M = MS[id];
    if (!M || m.d || !M.steps[m.s]) continue;
    const r = (RT[id] = RT[id] || {}),
      S = M.steps[m.s];
    if (r.w > 0) {
      r.w -= dt;
      continue;
    }
    if (!r.on) {
      r.on = 1;
      S.on && S.on(m, r);
    }
    let q = S.up ? S.up(m, r, dt) : undefined;
    if (q === undefined && S.at && !S.to && !UG) {
      const a = S.at(m, r);
      if (a && d2(a[0], a[1]) < (S.r || 7)) q = true;
    }
    if (q === true) msNext(id);
    else if (typeof q === 'string') msFail(id, q);
  }
  updBoard();
}
// a town hand, a ghost, a hermit: do they have business with you?
function msTalk(id, n) {
  for (const k in P.ms) {
    const m = P.ms[k],
      M = MS[k];
    if (!M || m.d) continue;
    const S = M.steps[m.s];
    if (S && S.to === id && (!S.ok || S.ok(m, RT[k] || {}))) {
      sayL(S.l(m), () => msNext(k));
      return true;
    }
  }
  return false;
}
const msJob = id => Object.keys(MS).filter(k => MS[k].by === id && !P.ms[k] && (!MS[k].need || MS[k].need()));
// say a list of LN ids, one after the other, by whoever they belong to
function sayL(ids, then) {
  const L = [].concat(ids).map(i => LN[i]);
  const go = i => {
    if (i >= L.length) {
      then && then();
      return;
    }
    say(L[i][0], [L[i][1]], () => go(i + 1));
  };
  go(0);
}
function msAsk(id) {
  const M = MS[id];
  sayL(M.ask, () =>
    choose(
      M.n,
      M.d,
      [
        { t: 'I will see to it', d: M.pay, fn: () => msStart(id) },
        { t: 'Not now', d: 'It will keep. Everything keeps, here.', fn() {} }
      ],
      { close: 1 }
    )
  );
}
/* ---------- the long story ---------- */
const NQ = [
  ['tallow', 'The Lamplighter', 'rail', ['b1', 'b2']],
  ['vitrine', 'The Glazier', 'glass', ['v1', 'v2']],
  ['marrow', 'The Deacon', 'bone', ['m1', 'm2']]
];
const nearNail = () => {
  let b = null,
    bd = 1e9;
  for (const n of NAILS)
    if (!n.out) {
      const d = d2(n.x, n.z);
      if (d < bd) {
        bd = d;
        b = n;
      }
    }
  return b;
};
function mainStep() {
  const s = P.stage;
  if (P.won) return { c: 'After', t: 'Vesper is yours to wander', at: null };
  if (!P.glove) return { c: 'Dug up', t: 'Take the gauntlet from the headstone', at: [30.35, -63] };
  if (!P.shovel) return { c: 'Dug up', t: 'Take the shovel', at: [31.4, -61.6] };
  if (s < 2)
    return {
      c: 'Dug up',
      t:
        P.moved < 0.5
          ? `Hold ${kn('KeyQ')} and move the mouse to drag the sun`
          : "Put the church's shadow over the worshippers, then shoot",
      at: [13, -54]
    };
  if (s < 3)
    return { c: 'Forty years of Thursday', t: 'Find the smithy, and what you did there', at: [18, 9] };
  if (s < 4)
    return { c: 'Forty years of Thursday', t: 'Read the wire at the telegraph office', at: [-18, -27] };
  if (!P.q.free && P.nails < 1) {
    const L = E.filter(e => !e.dead && e.grp && /^st/.test(e.grp.id) && e.p.distanceTo(P.p) < 120),
      g = GR.filter(g => /^st[12]$/.test(g.id) && !P['o_' + g.id])[0];
    return {
      c: 'Forty years of Thursday',
      t: 'Clear the main street',
      at: L[0] ? [L[0].p.x, L[0].p.z] : g ? [g.x, g.z] : [0, 10]
    };
  }
  if (!P.q.brief && P.q.free && P.nails < 1)
    return {
      c: 'The Last Call',
      t: 'Talk to Gus at the Last Call',
      at: [TF[0] ? TF[0].p.x : -20, TF[0] ? TF[0].p.z : 24]
    };
  if (P.nails >= 2 && !P.q.siege && s < 9 && !P.k_meridian && typeof startSiege === 'function')
    return siegeStep();
  if (P.nails >= 3 && !P.q.train && s < 9 && !P.k_meridian && typeof trainGo === 'function')
    return trainStep();
  if (P.nails < 3) {
    const n = NAILS.find(n => !n.out && P.trkN === n.i) || nearNail(),
      q = NQ[n.i],
      sb = SAB[n.i],
      k = P.q['sb_' + n.i] || 0;
    if (n.ready) return { c: q[1], t: 'Pull the nail at ' + n.name, at: [n.x, n.z] };
    const at = k < sb.n && d2(n.x, n.z) < 130 ? sabNear(n.i) : null;
    return {
      c: q[1],
      t: sb.k + ' at ' + n.name,
      at: [n.x, n.z],
      opt: k < sb.n ? sb.t + ' (' + k + ' of ' + sb.n + ')' : null,
      oat: at
    };
  }
  if (s < 9)
    return {
      c: 'Mother',
      t: 'Face Mother Meridian at the First Nail',
      at: [SITES.spire.x, SITES.spire.z + 8]
    };
  return { c: 'Wren', t: 'Go to Wren', at: [SITES.spire.x, SITES.spire.z + 6.6] };
}
function goal() {
  if (P.dp && DP.on)
    return [
      P.dp.c ? 'Take it back up, or go deeper' : 'Dig out the seams, and get back to the cage',
      null,
      'Floor ' + P.dp.n + ' under the Lucky Thursday',
      { sub: P.dp.c ? 'Not yours yet: ' + dpList(P.dp) : 'If you die here, what you dug stays here' }
    ];
  if (P.trk !== 'main' && msOn(P.trk)) {
    const m = P.ms[P.trk],
      M = MS[P.trk],
      r = RT[P.trk] || {},
      S = M.steps[m.s];
    if (S) return [typeof S.t === 'function' ? S.t(m, r) : S.t, S.at ? S.at(m, r) : null, M.n, r];
  }
  const q = mainStep();
  return [q.t, q.at, q.c, q];
}
/* what the story does when you are not looking at it */
function updStory(dt) {
  if (mode !== 'play' || CUT || P.dead) return;
  const busy = !!ov || UG;
  if (!busy && P.stage >= 3 && !P.q.c_smi && d2(18, 9) < 16) {
    P.q.c_smi = 1;
    if (P.stage < 4 && P.nails < 1)
      cutSmithy(() => {
        save();
      });
  }
  if (P.stage >= 4 && !P.q.c_wire) {
    P.q.c_wire = 1;
    if (P.nails < 1) after(1, () => speak('t2'));
  }
  if (P.q.c_door === 1 && !busy && P.gnd && !P.ride) {
    P.q.c_door = 2;
    cutDoors(() => {
      big('Vesper', 'Population ' + popN());
      toast(
        'Talk to them. They can put the town back, if you bring what it takes. Gus is at the Last Call.',
        8
      );
      save();
    });
  }
  updWind(dt);
}
function gusBrief(n) {
  P.q.brief = 1;
  TALK = null;
  cutBrief(() => {
    sting('s_new');
    banner = { a: 'Three nails', b: 'Go for them in any order', t: 5 };
    toast(kn('KeyM') + ' opens the map. The board outside the Last Call has paid work.', 8);
    for (const q of NAILS) (P.hint_ = P.hint_ || {})[['rail', 'glass', 'bone'][q.i]] = 1;
    save();
  });
}
/* ---------- things to break before you go in. Nobody makes you ---------- */
const SAB = [
  { n: 3, k: 'Kill Brother Tallow', t: 'Burn his oil stores', big: 'His lamps are running low' },
  {
    n: 4,
    k: 'Kill Sister Vitrine',
    t: 'Break her great lenses',
    big: 'She can see a little less of herself'
  },
  {
    n: 3,
    k: 'Kill Deacon Marrow',
    t: 'Cut down the shade cloths over the wash',
    big: 'The sand is a little colder'
  }
];
const SBO = [];
function sabInit() {
  const add = (i, x, z, mk, hp, o = {}) => {
    const y = H(x, z),
      g = mk();
    g.position.set(x, y, z);
    g.rotation.y = o.a || 0;
    g.traverse(m => {
      if (m.isMesh) m.castShadow = m.receiveShadow = true;
    });
    scene.add(g);
    const j = SBO.filter(q => q.i === i).length,
      q = {
        i,
        j,
        x,
        y,
        z,
        g,
        hp,
        on: !P.q['sx_' + i + j],
        p: new V3(x, y + (o.h || 1.2), z),
        r: o.r || 1,
        ex: o.ex
      };
    q.cl = o.col ? addCol(x, y + 1, z, o.col, 1, o.col) : null;
    q.hit = D => {
      if (!q.on) return;
      q.hp -= D;
      HM = 1;
      HMk = 1;
      if (i === 1) {
        SFX.tink(q.p);
        burst(q.p, 9, 4, 0.5, 0.06, [1.6, 2.2, 2.4], { add: 1, g: 8 });
      } else burst(q.p, 6, 3, 0.6, 0.1, DUST, { g: 6 });
      if (q.hp <= 0) sabBreak(q);
    };
    SBO.push(q);
    SHT.push(q);
    q.g.visible = q.on;
    if (q.cl) q.cl.off = !q.on;
  };
  const s = SITES.rail,
    b = SITES.glass,
    w = SITES.bone;
  const oil = () => {
    const g = new T.Group();
    g.add(
      grp(B => {
        for (const [x, y, z] of [
          [-0.45, 0, 0.1],
          [0.42, 0, -0.05],
          [0, 0, 0.75],
          [0, 0.92, 0.25]
        ]) {
          B.cyl('tin', 0.33, 0.36, 0.88, x, y + 0.45, z, 0x7a4a30, { seg: 20 });
          for (const k of [0.12, 0.74]) B.cyl('iron', 0.375, 0.375, 0.05, x, y + k, z, 0x4a3a30, { seg: 20 });
          B.cyl('iron', 0.06, 0.06, 0.05, x + 0.12, y + 0.91, z, 0x2a2420, { seg: 10 });
        }
        B.box('wood', 1.9, 0.1, 1.7, 0, -0.02, 0.3, 0x6a4e38, NC);
        B.box('cloth', 0.7, 0.5, 0.02, 0, 1.4, 0.62, 0x8a2a20, NC);
      })
    );
    return g;
  };
  const lens = () =>
    grp(B => {
      B.cyl('glass', 0.95, 0.95, 0.1, 0, 2.5, 0, 0x9fd8e0, { rx: PI / 2 - 0.5, seg: 40 });
      B.geo('gold', new T.TorusGeometry(1.0, 0.07, 10, 48), 0, 2.5, 0, 0xffffff, { rx: -0.5 });
      for (const k of [-1, 1]) {
        B.box('wood', 0.11, 2.9, 0.11, k * 1.1, 1.35, 0, 0x5a4030, NC);
        B.box('wood', 0.1, 1.7, 0.1, k * 1.1, 0.7, 0.55, 0x5a4030, { ...NC, rx: 0.72 });
      }
      B.box('wood', 2.4, 0.12, 0.2, 0, 0.12, 0, 0x5a4030, { ...NC, rot: 1 });
      B.geo('glow', SPH, 0, 2.5, 0.02, 0xffffff, { sx: 0.09, sy: 0.09, sz: 0.03 });
    });
  const shd = () =>
    grp(B => {
      for (const [x, z] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ])
        B.cyl('wood', 0.07, 0.09, 4.3, x * 2.4, 2.1, z * 2.4, 0x6a5040, {
          seg: 9,
          rz: -x * 0.07,
          rx: z * 0.07
        });
      const g = new T.PlaneGeometry(4.9, 4.9, 12, 12).rotateX(-PI / 2),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) / 2.45,
          z = p.getZ(i) / 2.45;
        p.setY(i, 4.15 - 0.7 * (1 - x * x) * (1 - z * z) + 0.08 * Math.sin(x * 7 + z * 4));
      }
      g.computeVertexNormals();
      B.geo('cloth', g, 0, 0, 0, 0x7a2f22);
      B.geo('gold', new T.TorusGeometry(0.5, 0.05, 8, 30).rotateX(PI / 2), 0, 3.62, 0, 0xffffff);
      for (let i = 0; i < 4; i++)
        B.cyl('bone', 0.02, 0.02, 1.1, ((i % 2) - 0.5) * 4, 3.5, ((i >> 1) - 0.5) * 4, 0xe0d4b8, { seg: 5 });
    });
  const spot = (s, L, mk, hp, o, i) => {
    for (const [a, r] of L) {
      let x = s.x + Math.cos(a) * r,
        z = s.z + Math.sin(a) * r;
      for (let k = 0; k < 14; k++) {
        const bad =
          [0, 1.6, 3.1, 4.7].some(
            q => rayCol(x + Math.cos(q) * 1.4, H(x, z) + 9, z + Math.sin(q) * 1.4, 0, -1, 0, 8.6, 'so') >= 0
          ) || grad(x, z, 1.5) > 0.5;
        if (!bad) break;
        x += Math.cos(a) * 1.7;
        z += Math.sin(a) * 1.7;
      }
      add(i, x, z, mk, hp, { ...o, a: a });
    }
  };
  spot(
    s,
    [
      [-0.9, 19],
      [1.4, 21],
      [3.0, 20]
    ],
    oil,
    34,
    { r: 0.95, h: 0.8, col: 0.75, ex: 1 },
    0
  );
  spot(
    b,
    [
      [0.5, 21],
      [2.2, 23],
      [3.9, 21],
      [5.4, 23]
    ],
    lens,
    40,
    { r: 1.05, h: 2.5, col: 0.6 },
    1
  );
  spot(
    w,
    [
      [-1.9, 16],
      [-0.6, 15],
      [-2.9, 17]
    ],
    shd,
    60,
    { r: 2.2, h: 3.6 },
    2
  );
}
function sabNear(i) {
  let b = null,
    bd = 1e9;
  for (const q of SBO)
    if (q.i === i && q.on) {
      const d = d2(q.x, q.z);
      if (d < bd) {
        bd = d;
        b = q;
      }
    }
  return b ? [b.x, b.z] : null;
}
function sabBreak(q) {
  if (!q.on) return;
  q.on = false;
  q.g.visible = false;
  if (q.cl) q.cl.off = true;
  P.q['sx_' + q.i + q.j] = 1;
  const n = (P.q['sb_' + q.i] = (P.q['sb_' + q.i] || 0) + 1),
    S = SAB[q.i];
  if (q.ex) explode(new V3(q.x, q.y + 1, q.z), 6.5, 120, { both: 1, fire: 1 });
  else if (q.i === 1) {
    SFX.halo(q.p);
    SFX.glass(q.p);
    SFX.tink(q.p);
    burst(q.p, 90, 7, 1.3, 0.1, [1.6, 2.2, 2.4], { add: 1, g: 9 });
  } else {
    SFX.creak(q.p);
    SFX.boom(q.p);
    burst(q.p, 60, 5, 1.4, 0.6, DUST, { d: 2, a: 0.6, gr: 1.2 });
  }
  if (n >= S.n) {
    big(S.big, 'That will be easier now');
    sting('s_done', 0.7);
    gainXP(120);
  } else toast(S.t + ': ' + n + ' of ' + S.n, 4);
  save();
}
// what it does for you when the fight starts
function sabBoss(e) {
  const i = { tallow: 0, vitrine: 1, marrow: 2 }[e.t];
  if (i === undefined) return;
  const k = (P.q['sb_' + i] || 0) / SAB[i].n;
  if (k > 0) {
    e.hp = e.max * (1 - 0.28 * k);
    if (k >= 1 && i === 0) e.wv = 2;
    if (k >= 1) e.dm *= 0.85;
  }
}
