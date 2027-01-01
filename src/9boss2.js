/* ---------- each keeper gets a room of their own, and something in it that is on your side ---------- */
Object.assign(BACT, {
  // Tallow walks round and round with both blades out, and leaves the ground burning
  whirl: {
    T: 3.6,
    face: 3.4,
    mv: 1.7,
    k: [
      K_(0, REST),
      K_(0.5, {
        R: [1, 0.2, 0.1, 1, 0.1, 0.1],
        L: [-1, 0.2, 0.1, -1, 0.1, 0.1],
        S: [0, 1, 0.1],
        W: [1, 0.1, 0],
        d: 0.3
      }),
      K_(3, {
        R: [1, 0.1, 0.2, 1, 0, 0.2],
        L: [-1, 0.1, 0.2, -1, 0, 0.2],
        S: [0, 1, 0.15],
        W: [1, 0, 0.1],
        d: 0.35
      }),
      K_(3.6, REST)
    ],
    ev: [0.35, 0.95, 1.55, 2.15, 2.75].map((t, i) => [
      t,
      e => {
        SFX.swing();
        hazard({
          k: 'disc',
          x: e.p.x - Math.sin(e.yaw) * 1.4,
          z: e.p.z - Math.cos(e.yaw) * 1.4,
          r: 3.9,
          t: 0.5,
          dmg: e.D.dmg * 0.9 * e.dm,
          push: 7,
          up: 2.5,
          col: HC.fire,
          o: e,
          src: e.p,
          fire: q => {
            SFX.swing();
            for (let k = 0; k < 22; k++) {
              const a = (k / 22) * TAU;
              part(
                q.x + Math.cos(a) * 3.2,
                flr(q.x, q.z) + rand(0.6, 1.5),
                q.z + Math.sin(a) * 3.2,
                -Math.sin(a) * 5,
                1,
                Math.cos(a) * 5,
                0.6,
                0.34,
                FIRE,
                { add: 1 }
              );
            }
            if (i % 2) POOLS.push({ p: new V3(q.x, flr(q.x, q.z) + 0.05, q.z), t: 5, r: 1.9 });
          }
        });
      }
    ])
  },
  // the sand goes round, and in
  maw: {
    T: 4.4,
    face: 9,
    k: [
      K_(0, REST),
      K_(0.6, {
        R: [0.8, 0.7, 0.2, 0.6, 1, 0.1],
        L: [-0.8, 0.7, 0.2, -0.6, 1, 0.1],
        S: [0, 1, -0.3],
        W: [0, 1, 0]
      }),
      K_(3.5, {
        R: [0.8, 0.5, 0.4, 0.6, 0.8, 0.3],
        L: [-0.8, 0.5, 0.4, -0.6, 0.8, 0.3],
        S: [0, 1, 0.1],
        W: [0, 1, 0.1]
      }),
      K_(4.4, REST)
    ],
    ev: [
      [
        0.4,
        e => {
          const x = lerp(e.p.x, P.p.x, 0.55),
            z = lerp(e.p.z, P.p.z, 0.55);
          SFX.growl(0.8);
          toast('Run against it', 2);
          PULL = { x, z, t: 3.1, T: 3.1, e };
          hazard({
            k: 'disc',
            x,
            z,
            r: 3.6,
            t: 3.0,
            dmg: e.D.dmg * 1.8 * e.dm,
            push: 8,
            up: 7,
            col: HC.bone,
            o: e,
            sure: 1,
            fire: q => {
              SFX.boom(e.p);
              shake = 1;
              burst(new V3(q.x, flr(q.x, q.z) + 0.3, q.z), 70, 9, 1.4, 1, DUST, {
                d: 1.7,
                a: 0.75,
                gr: 1.4,
                up: 6
              });
              for (let i = 0; i < 14; i++) {
                const a = (i / 14) * TAU,
                  r = 1 + (i % 3) * 1.1;
                spike(q.x + Math.cos(a) * r, q.z + Math.sin(a) * r, 1.2, 0.2, -a - PI / 2);
              }
            }
          });
        }
      ]
    ]
  },
  // she stands you between two of herself
  pincer: {
    T: 1.9,
    face: 0.4,
    k: [
      K_(0, REST),
      K_(0.5, {
        R: [1, 0.5, 0.2, 0.6, 1, 0.2],
        L: [-1, 0.5, 0.2, -0.6, 1, 0.2],
        S: [0, 1, -0.25],
        W: [0.4, 1, 0]
      }),
      K_(1.1, {
        R: [0.6, 0.2, 1, 0.3, 0.1, 1],
        L: [-0.6, 0.2, 1, -0.3, 0.1, 1],
        S: [0, 1, 0.35],
        W: [0.2, 0.2, 1],
        d: 0.3
      }),
      K_(1.9, REST)
    ],
    ev: [
      [
        0.2,
        e => {
          const y0 = Math.atan2(-(P.p.x - e.p.x), -(P.p.z - e.p.z));
          for (const k of [-1, 1])
            for (let i = 0; i < 2; i++) {
              const a = y0 + (PI / 2) * k,
                x = P.p.x + Math.sin(a) * (9 + i * 1.2),
                z = P.p.z + Math.cos(a) * (9 + i * 1.2),
                yaw = Math.atan2(-(P.p.x - x), -(P.p.z - z)) + (i ? 0.3 * k : 0);
              burst(new V3(x, flr(x, z) + 1.4, z), 16, 2, 0.9, 0.09, [1.4, 2.2, 2.4], { add: 1 });
              hazard({
                k: 'line',
                x,
                z,
                yaw,
                len: 18,
                w: 1.5,
                t: 0.95 + i * 0.3,
                dmg: e.D.dmg * 1.1 * e.dm,
                push: 4,
                up: 2,
                col: HC.glass,
                o: e,
                sure: 1,
                src: { x, z },
                fire: () => {
                  tracer(
                    new V3(x, flr(x, z) + 1.2, z),
                    new V3(x - Math.sin(yaw) * 18, flr(x, z) + 1.2, z - Math.cos(yaw) * 18),
                    [3, 6, 7],
                    0.3,
                    0.35
                  );
                  SFX.halo(P.p);
                }
              });
            }
        }
      ]
    ]
  },
  // ten past four: the hands of a very large clock
  clock: {
    T: 7.2,
    face: 9,
    k: [K_(0, REST), K_(7.2, REST)],
    ev: [
      [
        0.05,
        e => {
          SFX.bell(0.8);
          toast('The hands of the clock. Jump them, or run ahead.', 3);
          CLKH = { t: 0, T: 6.6, a: Math.atan2(P.p.x - SITES.spire.x, P.p.z - SITES.spire.z) + 1.9, e, h: 0 };
        }
      ]
    ]
  }
});
let PULL = null,
  CLKH = null,
  clkM = null;
function chooseMore(e, L, ds) {
  const n = e.t;
  if (n === 'tallow' && (e.rg || e.hp / e.max < 0.75)) L.push(['whirl', ds < 9 ? 3 : 1.2]);
  if (n === 'marrow' && e.rg) L.push(['maw', ds < 16 ? 2.4 : 1]);
  if (n === 'vitrine' && e.hp / e.max < 0.8) L.push(['pincer', 2]);
  if (n === 'meridian' && e.ph === 3) L.push(['clock', 2.4]);
  return L;
}
/* what is in the room */
let WTK = null;
const MZW = [];
function arenaInit() {
  const s = SITES.rail,
    x = s.x - 15,
    z = s.z + 14,
    y = s.h + 5.4;
  WTK = {
    p: new V3(x, y, z),
    r: 2.1,
    on: true,
    x,
    z,
    hit(D) {
      if (!WTK.on) return;
      const b = BOSS;
      if (!b || b.t !== 'tallow') {
        SFX.tink(WTK.p);
        return;
      }
      WTK.on = false;
      SFX.boom(WTK.p);
      for (let i = 0; i < 120; i++) {
        const a = rand(TAU),
          v = rand(3, 11);
        part(
          x + Math.cos(a) * 1.8,
          y + rand(-1.5, 1),
          z + Math.sin(a) * 1.8,
          Math.cos(a) * v,
          rand(0, 4),
          Math.sin(a) * v,
          1.3,
          0.16,
          [0.42, 0.56, 0.62],
          { g: 12, a: 0.6, gr: 1 }
        );
      }
      const d = Math.hypot(b.p.x - x, b.p.z - z);
      if (d < 13) {
        b.stun = 4.2;
        b.wet = 7;
        b.burn = 0;
        dmgE(b, b.max * 0.1, { true: 1 });
        noiseHit(1.6, 3800, 0.5, 'highpass', 0.7, 0.5);
        toast('The water puts him out. For a moment he is only a man.', 4);
      } else toast('He was not under it', 2);
      later(26, () => {
        WTK.on = TWR.st < 2;
      });
    }
  };
  SHT.push(WTK);
  towerInit();
  // glass that comes up out of the orchard floor
  const c = ARENA.vitrine;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.2,
      r = i % 2 ? 8.6 : 5.6,
      X = c.x + Math.cos(a) * r,
      Z = c.z + Math.sin(a) * r,
      Y = H(X, Z),
      yaw = Math.atan2(c.x - X, c.z - Z) + (i % 2 ? 0.35 : -0.5),
      g = grp(B => {
        B.box('mirror', 1.9, 3.1, 0.06, 0, 1.6, 0.04, 0xeaf6fa, NC);
        B.box('mirror', 1.9, 3.1, 0.06, 0, 1.6, -0.04, 0xeaf6fa, NC);
        for (const k of [-1, 1]) B.box('gold', 0.1, 3.3, 0.18, k * 0.99, 1.65, 0, 0xffffff, NC);
        B.box('gold', 2.1, 0.1, 0.18, 0, 3.25, 0, 0xffffff, NC);
      });
    g.position.set(X, Y - 3.6, Z);
    g.rotation.y = yaw;
    g.traverse(m => {
      if (m.isMesh) m.castShadow = m.receiveShadow = true;
    });
    g.visible = false;
    scene.add(g);
    const cl = addCol(X, Y + 1.6, Z, 1, 1.6, 0.12, yaw);
    cl.off = true;
    const q = {
      p: new V3(X, Y + 1.7, Z),
      r: 1.15,
      on: false,
      g,
      y: Y,
      cl,
      up: 0,
      x: X,
      z: Z,
      hit(D) {
        if (!q.on) return;
        q.on = false;
        cl.off = true;
        g.visible = false;
        SFX.halo(q.p);
        SFX.tink();
        burst(q.p, 60, 6, 1.2, 0.1, [1.6, 2.2, 2.4], { add: 1, g: 10 });
      }
    };
    MZW.push(q);
    SHT.push(q);
  }
}
function mazeUp() {
  for (const q of MZW) {
    q.on = true;
    q.g.visible = true;
    q.up = 0;
    q.cl.off = Math.hypot(P.p.x - q.x, P.p.z - q.z) < 1.7;
    burst(q.p.clone().setY(q.y + 0.2), 14, 3, 1, 0.5, DUST, { up: 3, g: 7, a: 0.6 });
  }
  SFX.halo(P.p);
  toast('The orchard closes in. The glass breaks.', 4);
}
function mazeDown() {
  for (const q of MZW) {
    q.on = false;
    q.g.visible = false;
    q.cl.off = true;
  }
}
function updRooms(dt) {
  const b = BOSS;
  if (PULL) {
    const q = PULL;
    q.t -= dt;
    const dx = q.x - P.p.x,
      dz = q.z - P.p.z,
      l = Math.hypot(dx, dz) || 1,
      f = clamp(1.2 - l / 22, 0, 1);
    if (P.gnd || 1) {
      P.v.x += ((dx / l) * 17 - (dz / l) * 7) * f * dt;
      P.v.z += ((dz / l) * 17 + (dx / l) * 7) * f * dt;
    }
    for (let i = 0; i < 5; i++) {
      const a = rand(TAU),
        r = rand(2, 13),
        X = q.x + Math.cos(a) * r,
        Z = q.z + Math.sin(a) * r;
      part(
        X,
        flr(X, Z) + 0.15,
        Z,
        -Math.cos(a) * 5 - Math.sin(a) * 4,
        0.7,
        -Math.sin(a) * 5 + Math.cos(a) * 4,
        0.7,
        0.5,
        DUST,
        { a: 0.5, gr: 1.4 }
      );
    }
    shake = Math.max(shake, 0.16);
    if (q.t <= 0 || !b || b.dead) PULL = null;
  }
  if (CLKH) {
    const q = CLKH,
      s = SITES.spire;
    q.t += dt;
    if (!clkM) {
      clkM = new T.Group();
      for (const [l, w] of [
        [25, 0.9],
        [17, 1.5]
      ]) {
        const m = new T.Mesh(
          new T.BoxGeometry(w, 0.5, l).translate(0, 0.45, l / 2 + 2.4),
          new T.MeshBasicMaterial({
            color: new T.Color(5, 3.2, 1),
            transparent: true,
            opacity: 0.8,
            blending: T.AdditiveBlending,
            depthWrite: false
          })
        );
        m.userData.nosky = 1;
        m.frustumCulled = false;
        clkM.add(m);
      }
      scene.add(clkM);
    }
    clkM.visible = true;
    const w = Math.min(1, q.t / 1.1),
      sp = 0.85 + q.t * 0.05;
    q.a += sp * dt * (q.t > 1.1 ? 1 : 0.0);
    clkM.position.set(s.x, flr(s.x, s.z + 10), s.z);
    clkM.children[0].rotation.y = q.a;
    clkM.children[1].rotation.y = q.a * 0.5 + 2.1;
    for (const m of clkM.children)
      m.material.opacity =
        (q.t < 1.1 ? 0.18 + 0.12 * Math.sin(q.t * 26) : 0.8) * Math.min(1, (q.T - q.t) * 2);
    if (q.t > 1.1 && !P.dead) {
      const dx = P.p.x - s.x,
        dz = P.p.z - s.z,
        r = Math.hypot(dx, dz),
        a = Math.atan2(dx, dz);
      q.h -= dt;
      clkM.children.forEach((m, i) => {
        const L = [27, 19][i],
          W_ = [0.45, 0.75][i];
        if (r < 3 || r > L || q.h > 0) return;
        if (Math.abs(angD(a, m.rotation.y)) * r < W_ + 0.25 && P.p.y - flr(P.p.x, P.p.z) < 0.85) {
          q.h = 0.8;
          hurtP(q.e.D.dmg * 1.05 * q.e.dm, new V3(P.p.x - Math.cos(a), P.p.y, P.p.z + Math.sin(a)));
          P.v.y = Math.max(P.v.y, 4);
          P.gnd = false;
        }
        if (Math.random() < dt * 50) {
          const k = rand(3, L),
            X = s.x + Math.sin(m.rotation.y) * k,
            Z = s.z + Math.cos(m.rotation.y) * k;
          part(X, flr(X, Z) + 0.3, Z, rand(-1, 1), rand(1, 3), rand(-1, 1), 0.6, 0.08, GOLDP, { add: 1 });
        }
      });
    }
    if (q.t > q.T || !b || b.dead) {
      clkM.visible = false;
      CLKH = null;
    }
  }
  if (b && !b.dead) {
    if (b.t === 'tallow') {
      if (!(b.wet > 0)) {
        const B = b.per.b;
        if (Math.random() < dt * 46)
          for (const S of ['L_Hand', 'R_Hand']) {
            const q = b.per.pos(S, _t1);
            part(
              q.x + rand(-0.3, 0.3),
              q.y + rand(-0.4, 0.5),
              q.z + rand(-0.3, 0.3),
              0,
              rand(1, 2.4),
              0,
              0.6,
              0.3 + (b.rg ? 0.16 : 0),
              FIRE,
              { add: 1, a: 0.7 }
            );
          }
      } else {
        b.wet -= dt;
        if (Math.random() < dt * 20)
          part(
            b.p.x + rand(-0.6, 0.6),
            b.p.y + rand(1, 3),
            b.p.z + rand(-0.6, 0.6),
            0,
            1.2,
            0,
            1.5,
            0.5,
            [0.6, 0.6, 0.6],
            { a: 0.35, gr: 2 }
          );
      }
      if (b.rg && !b.ring) {
        b.ring = 1;
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * TAU,
            c = ARENA.tallow,
            X = c.x + Math.cos(a) * 18.5,
            Z = c.z + Math.sin(a) * 18.5;
          if (i % 5 !== 0) POOLS.push({ p: new V3(X, flr(X, Z) + 0.05, Z), t: 36, r: 2 });
        }
        if (TWR.st < 2)
          after(2, () =>
            toast('There is a water tower by the station. It is still full, on four thin legs.', 6)
          );
      }
    }
    if (b.t === 'vitrine' && b.rg && !b.mz) {
      b.mz = 1;
      mazeUp();
    }
    if (b.t === 'marrow' && b.rg && !b.st) {
      b.st = 1;
      WX.go = 34;
      WX.a = rand(TAU);
      toast('He calls the wind down into the wash', 4);
    }
  } else if (MZW.some(q => q.on) && (!b || b.dead)) mazeDown();
  for (const q of MZW)
    if (q.on && q.up < 1) {
      q.up = Math.min(1, q.up + dt * 1.6);
      q.g.position.y = q.y - 3.6 * (1 - ss(0, 1, q.up));
      if (q.up >= 1 && Math.hypot(P.p.x - q.x, P.p.z - q.z) > 1.6) q.cl.off = false;
    } else if (q.on && q.cl.off && Math.hypot(P.p.x - q.x, P.p.z - q.z) > 1.6) q.cl.off = false;
}
/* ---------- things that break ---------- */
const BKO = [],
  BKI = {};
const BKD = {
  bottle: { n: 'wine_bottles_01', s: 0.95, r: 0.2, h: 0.14, hp: 1 },
  crate: { n: 'wooden_crate_01', s: 0.92, r: 0.5, h: 0.3, hp: 30, c: 0.34 },
  jug: { n: 'jug_01', s: 1.15, r: 0.26, h: 0.18, hp: 1 },
  keg: { n: 'wine_barrel_01', s: 0.62, r: 0.42, h: 0.32, hp: 12, c: 0.25 }
};
function bkAdd(k, x, y, z, a = 0) {
  const D = BKD[k],
    q = {
      k,
      x,
      y,
      z,
      a,
      v: ((x * 7 + z * 3) | 0) & 3,
      p: new V3(x, y + D.h, z),
      r: D.r,
      on: true,
      hp: D.hp,
      near: 0
    };
  q.cl = D.c ? addCol(x, y + D.h, z, D.c, D.h, D.c, 0, { sh: false, so: true }) : null;
  q.hit = (d, ex) => bkHit(q, d, ex);
  BKO.push(q);
  return q;
}
function breakInit() {
  const g = SITES.town.h,
    R = rng(1234),
    W_ = (x, z) => groundY(x, z); // along the street
  for (const [x, z, n] of [
    [-11.5, 18.6, 3],
    [-11.4, 29.6, 4],
    [11.4, 21.5, 3],
    [12.4, -12.5, 3],
    [-12.2, -24.4, 2],
    [11.8, -22.2, 3],
    [-12.6, 8.6, 3]
  ])
    for (let i = 0; i < n; i++) bkAdd('bottle', x + (R() - 0.5) * 0.3, g + 0.24, z + i * 0.34, R() * 6);
  for (const [x, z] of [
    [8.9, 31],
    [9.4, 31.9],
    [-9.6, -17.4],
    [-10.2, -18.4],
    [9.6, -33],
    [-9.4, -37],
    [27.5, 15],
    [-28.6, 2.4]
  ]) {
    const [X, Z] = openAt(x, z, 0.6);
    bkAdd('crate', X, W_(X, Z), Z, R() * 6);
    if (R() < 0.6) bkAdd('bottle', X, W_(X, Z) + 0.6, Z, R() * 6);
    if (R() < 0.5) bkAdd('jug', X + 0.7, W_(X + 0.7, Z), Z + 0.3, 0);
  }
  for (const [x, z] of [
    [27, 20.5],
    [29, -13.5],
    [-28, -20],
    [-30, 33],
    [11, 52],
    [-11, -52]
  ]) {
    const [X, Z] = openAt(x, z, 0.7);
    bkAdd('keg', X, W_(X, Z), Z, R() * 6);
  }
  for (const k in { sal: 1, hot: 1, smi: 1, bank: 1 }) {
    const r = ROOFY(k);
    if (r) {
      bkAdd('keg', r.x + r.s * 2.2, r.y, r.z + 1.8);
      for (let i = 0; i < 3; i++) bkAdd('bottle', r.x - r.s * (r.hx - 0.5), r.y, r.z - 1 + i * 0.5, i);
    }
  }
  // and wherever they have made themselves at home
  for (const q of GR) {
    if (q.boss || q.near || q.proc || /^(cem|st|ch)/.test(q.id) || q.x > 600) continue;
    for (let i = 0; i < 4; i++) {
      const a = R() * TAU,
        r = q.r + 2 + R() * 3,
        k = i === 0 ? 'keg' : i < 3 ? 'crate' : 'jug';
      let x = q.x + Math.cos(a) * r,
        z = q.z + Math.sin(a) * r;
      if (grad(x, z, 1.2) > 0.4 || rayCol(x, H(x, z) + 6, z, 0, -1, 0, 5.6, 'so') >= 0) continue;
      const y = H(x, z);
      bkAdd(k, x, y, z, R() * 6);
      if (k === 'crate' && R() < 0.7)
        for (let j = 0; j < 2; j++) bkAdd('bottle', x - 0.15 + j * 0.3, y + 0.6, z, R() * 6);
    }
  }
  const by = {};
  BKO.forEach((q, i) => {
    const D = BKD[q.k],
      nm = q.k === 'bottle' ? D.n + '#' + (q.v % 4) : D.n;
    (by[nm] = by[nm] || []).push(q);
  });
  for (const nm in by) {
    const L = by[nm],
      I = propParts(nm).map(([g, m]) => {
        let mt = m;
        if (L[0].k === 'keg') {
          mt = m.clone();
          mt.color = new T.Color(1.25, 0.52, 0.4);
        }
        const o = new T.InstancedMesh(g, mt, L.length);
        o.castShadow = o.receiveShadow = true;
        scene.add(o);
        return o;
      });
    const D = BKD[L[0].k];
    L.forEach(q => {
      const M = new T.Matrix4().compose(
        new V3(q.x, q.y, q.z),
        new T.Quaternion().setFromEuler(new T.Euler(0, q.a, 0)),
        new V3(D.s, D.s, D.s)
      );
      q.m = I.map(() => M);
    });
    const N = nearInst(I, L, L[0].k === 'bottle' ? 70 : 120);
    L.forEach(q => (q.N = N));
  }
}
let bkT = 0,
  bkN = [];
function bkHit(q, D, ex) {
  if (!q.on) return;
  q.hp -= ex ? 99 : D;
  HM = Math.max(HM, 0.6);
  HMk = 1;
  if (q.hp > 0) {
    burst(q.p, 5, 2.4, 0.6, 0.03, [0.62, 0.42, 0.24], { g: 9 });
    noiseHit(0.07, 900, 0.2, 'bandpass', 1.4, 0.6);
    return;
  }
  q.on = false;
  q.m = [];
  nearNow(q.N);
  if (q.cl) q.cl.off = true;
  const p = q.p;
  if (q.k === 'bottle' || q.k === 'jug') {
    const c = q.k === 'jug' ? [0.7, 0.55, 0.42] : [0.5, 0.75, 0.55];
    for (let i = 0; i < 18; i++)
      part(
        p.x,
        p.y,
        p.z,
        rand(-2.6, 2.6),
        rand(0.6, 4),
        rand(-2.6, 2.6),
        rand(0.6, 1.1),
        rand(0.018, 0.045),
        c,
        { g: 10, a: 0.95 }
      );
    if (q.k === 'jug') snAt(p, () => noiseHit(0.12, 1500, 0.3 * vol3(p), 'bandpass', 1.6, 0.5));
    else SFX.glass(p);
    if (q.k === 'jug' && Math.random() < 0.3) dropCoins(p.clone(), 3 + P.lv);
  } else if (q.k === 'crate') {
    for (let i = 0; i < 7; i++) {
      const m = grp(B => B.box('wood', 0.42, 0.03, 0.1, 0, 0, 0, [0x9a7450, 0x86623f][i % 2], NC));
      junk(
        m,
        p.clone().add(new V3(rand(-0.2, 0.2), rand(-0.1, 0.2), rand(-0.2, 0.2))),
        new V3(rand(-2.6, 2.6), rand(1, 3.6), rand(-2.6, 2.6)),
        5,
        0.03,
        2
      );
    }
    burst(p, 14, 3, 0.9, 0.3, DUST, { d: 2, a: 0.5, gr: 1.5 });
    if (!SFX.crate(p))
      snAt(p, () => {
        noiseHit(0.2, 520, 0.5 * vol3(p), 'lowpass', 1.2, 0.4);
        noiseHit(0.12, 1500, 0.3 * vol3(p), 'bandpass', 1.2, 0.5);
      });
    if (Math.random() < 0.75)
      dropMat(pick(['wood', 'scrap', 'cloth', 'powder']), 1 + (Math.random() < 0.4 ? 1 : 0), p.clone());
    if (Math.random() < 0.22) dropAmmo(p.clone());
    if (Math.random() < 0.06) dropItem('tonic', p.clone());
  } else setTimeout(() => explode(p.clone(), 5.2, 78 + P.lv * 9, { both: 1, own: 1, fire: 1 }), ex ? 120 : 0);
  noise_(p, q.k === 'keg' ? 50 : 16);
}
function bkRay(o, d, mx) {
  let b = null,
    bt = mx;
  for (const q of BKO) {
    if (!q.on) continue;
    const x = q.p.x - o.x,
      z = q.p.z - o.z,
      k = x * d.x + z * d.z + (q.p.y - o.y) * d.y;
    if (k <= 0 || k > bt + 0.2) continue;
    const ax = o.x + d.x * k - q.p.x,
      ay = o.y + d.y * k - q.p.y,
      az = o.z + d.z * k - q.p.z;
    if (ax * ax + ay * ay + az * az < q.r * q.r) {
      bt = k;
      b = q;
    }
  }
  return b ? { t: bt, s: b } : null;
}
const bkBlast = (p, r) => {
  for (const q of BKO) if (q.on && q.p.distanceTo(p) < r) q.hit(99, 1);
};
const bkSwing = (x, z, f) => {
  let h = false;
  for (const q of BKO)
    if (
      q.on &&
      Math.hypot(q.x - x, q.z - z) < 2.5 &&
      (q.x - x) * f.x + (q.z - z) * f.z > 0 &&
      Math.abs(q.y - P.p.y) < 1.8
    ) {
      q.hit(99);
      h = true;
    }
  return h;
};
