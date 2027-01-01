/* ---------- the railway water tower: four legs, a tank and a roof, each a piece of its own ----------
   Its solid boxes are made with the station (2world), because things are placed round them.
   st: 0 standing, 1 leaning on what is left, 2 coming down, 3 a wreck.
   u runs along the way it falls, v across it, both from the middle of the tower */
Object.assign(TWR, { st: 0, t: 0, a: 0, w: 0, dir: 0, leg: [], pcs: [], wr: [] });
const TWH = 5.4; // the middle of the tank above the ground
function towerInit() {
  const s = SITES.rail,
    G = (TWR.g = new T.Group()),
    tank = (TWR.tank = new T.Group());
  TWR.x = s.x - 15;
  TWR.z = s.z + 14;
  TWR.y = s.h;
  G.position.set(TWR.x, TWR.y, TWR.z);
  G.rotation.order = 'YXZ';
  scene.add(G);
  tank.position.y = TWH;
  G.add(tank);
  const solid = g => {
    g.traverse(m => {
      if (m.isMesh) m.castShadow = m.receiveShadow = true;
    });
    return g;
  };
  // legs, each with the braces that lead to the next
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + PI / 4,
      x = Math.sin(a) * 1.98,
      z = Math.cos(a) * 1.98,
      m = solid(
        grp(B => {
          B.box('wood', 0.28, 3.7, 0.28, 0, 0, 0, 0x7a5a40, NC);
          B.box('iron', 0.33, 0.1, 0.33, 0, -1.7, 0, 0x4a423c, NC);
          B.box('iron', 0.33, 0.1, 0.33, 0, 1.7, 0, 0x4a423c, NC);
        })
      ),
      br = solid(
        grp(B => {
          for (const k of [-1, 1])
            B.box('wood', 0.13, 4.2, 0.07, 0, 1.85, 1.4 + k * 0.04, 0x6a4c36, { ...NC, rz: k * 0.7 });
        })
      );
    m.position.set(x, 1.85, z);
    br.rotation.y = a + PI / 4;
    G.add(m, br);
    const L = { i, a, x, z, m, br, hp: 0, on: true, xt: -1, sp: [] };
    // struck anywhere along its length
    for (let k = 0; k < 6; k++) {
      const q = {
        p: new V3(TWR.x + x, TWR.y + 0.35 + k * 0.62, TWR.z + z),
        r: 0.36,
        on: true,
        hit: (d, ex) => legHit(L, d, ex)
      };
      L.sp.push(q);
      SHT.push(q);
    }
    TWR.leg.push(L);
  }
  // the tank: eight curved sections, a floor and a roof in two halves
  const sec = (() => {
    const p = new T.Shape(),
      A = PI / 8 - 0.012;
    p.absarc(0, 0, 2.06, -A, A, false);
    p.absarc(0, 0, 1.94, A, -A, true);
    const g = new T.ExtrudeGeometry(p, { depth: 3.4, bevelEnabled: false, curveSegments: 7 });
    g.translate(0, 0, -1.7).rotateX(-PI / 2); // upright, bulging along x
    return g;
  })();
  const piece = (o, x, y, z, ry) => {
    solid(o);
    o.position.set(x, y, z);
    o.rotation.set(0, ry, 0);
    tank.add(o);
    const q = { o, p0: o.position.clone(), q0: o.quaternion.clone(), p1: new V3(), q1: new T.Quaternion() };
    TWR.pcs.push(q);
    return q;
  };
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    piece(
      grp(B => {
        B.geo('wood', sec, -1.95, 0, 0, 0x8a6a4c);
        for (const h of [-1.35, 0, 1.35])
          for (let k = -2; k <= 2; k++) {
            const b = k * 0.157;
            B.box('iron', 0.025, 0.09, 0.34, Math.cos(b) * 2.07 - 1.95, h, -Math.sin(b) * 2.07, 0x3a3430, {
              ...NC,
              ry: b
            });
          }
      }),
      Math.cos(a) * 1.95,
      0,
      -Math.sin(a) * 1.95,
      a
    );
  }
  TWR.floor = piece(
    grp(B => B.cyl('wood', 2.02, 2.02, 0.14, 0, 0, 0, 0x6a4c36, { seg: 24 })),
    0,
    -1.66,
    0,
    0
  );
  const half = new T.ConeGeometry(2.4, 1.2, 11, 1, false, 0, PI);
  for (const s_ of [0, 1])
    piece(
      grp(B => {
        B.geo('wood', half, 0, 0, 0, 0x5d4a40);
        B.box('wood', 0.05, 0.1, 4.7, 0.02, -0.56, 0, 0x4a3a30, NC);
      }),
      0,
      2.3,
      0,
      s_ * PI
    );
  towerUp();
}
const legMax = () => 70 + P.lv * 8;
// as good as new
function towerUp() {
  if (!TWR.g) return;
  TWR.st = 0;
  TWR.t = TWR.a = TWR.w = 0;
  TWR.lean = null;
  P.q.twr = 0;
  TWR.g.rotation.set(0, 0, 0);
  TWR.g.position.set(TWR.x, TWR.y, TWR.z);
  TWR.tank.position.set(0, TWH, 0);
  for (const L of TWR.leg) {
    L.hp = legMax();
    L.on = true;
    for (const q of L.sp) q.on = true;
    L.m.visible = L.br.visible = true;
    L.m.position.set(L.x, 1.85, L.z);
    L.m.rotation.set(0, 0, 0);
  }
  for (const q of TWR.pcs) {
    q.o.position.copy(q.p0);
    q.o.quaternion.copy(q.q0);
  }
  for (const c of TWR.col) c.off = false;
  for (const c of TWR.wr) c.off = true;
  WTK.on = true;
  farKey = null;
}
function legHit(L, d, ex) {
  if (!L.on || TWR.st > 1) return;
  // one blast is one blow, however much of the leg it reaches
  if (ex && L.xt === TIME) return;
  if (ex) L.xt = TIME;
  L.hp -= ex ? d * 1.5 : d;
  const at = new V3(TWR.x + L.x, TWR.y + 1.4, TWR.z + L.z);
  burst(at, 6, 2.6, 0.7, 0.03, [0.62, 0.42, 0.24], { g: 9 });
  snAt(at, () => noiseHit(0.09, 700, 0.35 * vol3(at), 'bandpass', 1.4, 0.6));
  if (L.hp > 0) {
    if (!P.q.twt) {
      P.q.twt = 1;
      toast('The leg splinters. It is holding up a great deal of water.', 4);
    }
    return;
  }
  L.on = false;
  for (const q of L.sp) q.on = false;
  L.m.visible = L.br.visible = false;
  TWR.leg[(L.i + 3) % 4].br.visible = false;
  TWR.col[1 + L.i].off = true;
  for (let i = 0; i < 6; i++)
    junk(
      grp(B => B.box('wood', 0.2, rand(0.4, 1.1), 0.16, 0, 0, 0, 0x7a5a40, NC)),
      at.clone().add(new V3(0, rand(-1, 1.4), 0)),
      new V3(rand(-3, 3), rand(1, 4), rand(-3, 3)),
      8,
      0.08,
      2
    );
  SFX.crate(at);
  noise_(at, 30);
  // which way is the ground missing? One leg: it leans. Two: it goes
  let x = 0,
    z = 0,
    n = 0;
  for (const q of TWR.leg)
    if (!q.on) {
      x += Math.sin(q.a);
      z += Math.cos(q.a);
      n++;
    }
  if (Math.hypot(x, z) < 0.2) {
    x = Math.sin(L.a);
    z = Math.cos(L.a);
  }
  TWR.dir = Math.atan2(x, z);
  if (n < 2) {
    TWR.st = 1;
    TWR.t = 0;
    creakAt(at);
    if (inSight()) toast('It leans. One more, and do not be standing there.', 4);
  } else {
    TWR.st = 2;
    TWR.t = 0;
    TWR.w = 0.05;
    creakAt(at);
    noise_(at, 60);
  }
}
const inSight = () => Math.hypot(P.p.x - TWR.x, P.p.z - TWR.z) < 40,
  creakAt = p => SFX.creak({ x: p.x, y: p.y, z: p.z });
// tip the whole thing by a about the feet that are left
function towerTip(a) {
  const s = Math.sin(TWR.dir),
    c = Math.cos(TWR.dir),
    b = 1.4,
    // the feet it turns on are behind it: turn the middle round them
    u = -b + b * Math.cos(a),
    y = -b * Math.sin(a);
  TWR.g.quaternion.setFromAxisAngle(_t2.set(c, 0, -s), a);
  TWR.g.position.set(TWR.x + s * u, TWR.y + y, TWR.z + c * u);
}
// where every piece comes to rest, in the same place each time for the same way down
function towerRest() {
  const s = Math.sin(TWR.dir),
    c = Math.cos(TWR.dir),
    W = (u, v) => [TWR.x + s * u + c * v, TWR.z + c * u - s * v],
    m = new T.Matrix4(),
    X = new V3(),
    Y = new V3(),
    Z = new V3();
  // out: which way the piece bulges. up: which way its length runs
  const lay = (q, u, v, h, out, up) => {
    const [x, z] = W(u, v);
    X.set(...out).normalize();
    Y.set(...up)
      .addScaledVector(X, -X.dot(Y))
      .normalize();
    Z.crossVectors(X, Y);
    q.p1.set(x, H(x, z) + h, z);
    q.q1.setFromRotationMatrix(m.makeBasis(X, Y, Z));
  };
  const V = [c, 0, -s];
  // four sections hold together and stand up like a broken barrel; the others lie about
  const flat = [
    [7.6, -1.9, 0.5],
    [8.3, 1.5, 1.2],
    [1.2, 2.7, 2.2],
    [0.9, -2.6, 0.2]
  ];
  for (let i = 0; i < 8; i++) {
    const q = TWR.pcs[i];
    if (i < 4) {
      const b = -PI / 2 + PI / 8 + (i * PI) / 4,
        k = Math.cos(b);
      lay(q, 3.9 + k * 1.95, 0, 1.98 + Math.sin(b) * 1.95, [s * k, Math.sin(b), c * k], V);
    } else {
      const [u, v, a] = flat[i - 4];
      lay(q, u, v, 0.16, [0.08, 1, 0.05], [Math.sin(a), 0, Math.cos(a)]);
    }
  }
  lay(TWR.pcs[8], 2.5, 0.3, 0.95, [s * 0.5, 0.86, c * 0.5], [s, 0.4, c]);
  // half the roof sits like a hat, the other half like a bowl
  lay(TWR.pcs[9], 9, -0.6, 0.72, [c, 0, -s], [s * 0.25, 1, c * 0.25]);
  lay(TWR.pcs[10], 6.6, 3.4, 0.62, [s, 0, c], [c * 0.12, -1, -s * 0.12]);
}
function towerSolid() {
  const s = Math.sin(TWR.dir),
    c = Math.cos(TWR.dir);
  for (const q of TWR.wr) q.off = true;
  const k = TWR.dir.toFixed(3);
  TWR.wk = TWR.wk || {};
  // the standing half of the tank, and the floor leaning on it
  TWR.wr = TWR.wk[k] =
    TWR.wk[k] ||
    [
      [5.2, 0, 1.9, 1.75, 1.95, 0.72],
      [3.6, 0, 0.3, 1.7, 0.35, 1.0]
    ].map(([u, , y, hx, hy, hz]) =>
      addCol(TWR.x + s * u, TWR.y + y, TWR.z + c * u, hx, hy, hz, TWR.dir, { wood: true })
    );
  for (const q of TWR.wr) q.off = false;
  for (const q of TWR.col) q.off = true;
}
// straight to the end, for a saved game
function towerDown(dir) {
  TWR.dir = dir;
  TWR.st = 3;
  WTK.on = false;
  TWR.g.position.set(0, 0, 0);
  TWR.g.quaternion.identity();
  TWR.tank.position.set(0, 0, 0);
  towerRest();
  for (const q of TWR.pcs) {
    q.o.position.copy(q.p1);
    q.o.quaternion.copy(q.q1);
  }
  for (const L of TWR.leg) {
    L.on = false;
    for (const q of L.sp) q.on = false;
    L.m.visible = L.br.visible = false;
  }
  towerSolid();
  farKey = null;
}
function towerLand() {
  const wet = WTK.on,
    s = Math.sin(TWR.dir),
    c = Math.cos(TWR.dir),
    mid = new V3(TWR.x + s * 4, TWR.y + 1, TWR.z + c * 4);
  // each piece goes from where it is to where it will lie
  TWR.g.updateMatrixWorld(true);
  const from = TWR.pcs.map(q => [q.o.getWorldPosition(new V3()), q.o.getWorldQuaternion(new T.Quaternion())]);
  towerDown(TWR.dir);
  TWR.fly = 0;
  TWR.pcs.forEach((q, i) => {
    q.pa = from[i][0];
    q.qa = from[i][1];
    q.T = i < 4 ? 0.28 : 0.7 + hsh(i, 5) * 0.5;
    q.o.position.copy(q.pa);
    q.o.quaternion.copy(q.qa);
  });
  SFX.boom(mid);
  SFX.crate(mid);
  shake = Math.max(shake, clamp(1.2 - Math.hypot(P.p.x - mid.x, P.p.z - mid.z) / 40, 0, 1));
  burst(mid, 60, 7, 2.2, 1.2, DUST, { d: 2.2, a: 0.55, gr: 2, up: 2 });
  if (wet) {
    snAt(mid, () => noiseHit(1.8, 3400, 0.6 * vol3(mid), 'highpass', 0.7, 0.5));
    for (let i = 0; i < 160; i++) {
      const a = TWR.dir + rand(-1.3, 1.3),
        v = rand(3, 13);
      part(
        mid.x + rand(-1.5, 1.5),
        mid.y + rand(-0.5, 1.6),
        mid.z + rand(-1.5, 1.5),
        Math.sin(a) * v,
        rand(1, 6),
        Math.cos(a) * v,
        1.4,
        0.17,
        [0.42, 0.56, 0.62],
        { g: 12, a: 0.6, gr: 1 }
      );
    }
    for (const q of POOLS) if (Math.hypot(q.p.x - mid.x, q.p.z - mid.z) < 9) q.t = Math.min(q.t, 0.1);
  }
  // whoever is underneath, on either side
  const under = p => {
    const x = p.x - TWR.x,
      z = p.z - TWR.z,
      u = x * s + z * c,
      v = x * c - z * s;
    return u > 0.4 && u < 7.6 && Math.abs(v) < 2.5 && p.y < TWR.y + 3;
  };
  if (under(P.p)) hurtP(65, mid);
  let n = 0;
  for (const e of [...E]) {
    if (e.dead || e.under) continue;
    if (e.boss && e.t === 'tallow' && wet && Math.hypot(e.p.x - mid.x, e.p.z - mid.z) < 9) {
      e.stun = 5;
      e.wet = 9;
      e.burn = 0;
      toast('The water puts him out. For a moment he is only a man.', 4);
    }
    if (!under(e.p)) continue;
    n++;
    dmgE(e, e.boss ? e.max * 0.16 : e.max * 4, { true: 1 });
  }
  noise_(mid, 90);
  if (!P.q.twd) {
    P.q.twd = 1;
    big('Down it comes', n > 1 ? n + ' of them were under it' : 'It held for forty years');
    gainXP(40);
  }
  P.q.twr = 1 + Math.round((((TWR.dir + TAU) % TAU) / TAU) * 360);
  save();
}
function updTower(dt) {
  if (!TWR.g) return;
  const ds = Math.hypot(P.p.x - TWR.x, P.p.z - TWR.z);
  // a saved game says how it stood
  if (P.q.twr && TWR.st < 2) return towerDown(((P.q.twr - 1) * PI) / 180);
  if (!P.q.twr && TWR.st === 3) return towerUp();
  // they need their water, and mend it while there is somebody to give the order
  if (ds > 150 && TWR.st && TWR.st !== 2 && !P.k_tallow) return towerUp();
  if (TWR.st === 1) {
    TWR.t += dt;
    TWR.a = 0.085 * (1 - Math.exp(-TWR.t * 3)) + 0.006 * Math.sin(TWR.t * 1.7);
    towerTip(TWR.a);
  } else if (TWR.st === 2) {
    TWR.t += dt;
    // an inverted pendulum: slow, and then not slow
    TWR.w += (0.12 + 2.3 * Math.sin(TWR.a)) * dt;
    TWR.a += TWR.w * dt;
    if (Math.random() < dt * 5) creakAt({ x: TWR.x, y: TWR.y + 3, z: TWR.z });
    if (WTK.on && Math.random() < dt * 60)
      part(
        TWR.x + rand(-1.6, 1.6),
        TWR.y + 3.7,
        TWR.z + rand(-1.6, 1.6),
        Math.sin(TWR.dir) * 2,
        -1,
        Math.cos(TWR.dir) * 2,
        0.8,
        0.1,
        [0.42, 0.56, 0.62],
        { g: 12, a: 0.6 }
      );
    // this is where the rim of the tank meets the ground
    if (TWR.a > 0.92) towerLand();
    else towerTip(TWR.a);
  } else if (TWR.st === 3 && TWR.fly !== undefined) {
    TWR.fly += dt;
    let go = false;
    for (const q of TWR.pcs) {
      const k = Math.min(1, TWR.fly / q.T);
      if (k < 1) go = true;
      q.o.position.lerpVectors(q.pa, q.p1, k);
      q.o.position.y += Math.sin(k * PI) * (q.T - 0.28) * 2.4;
      q.o.quaternion.slerpQuaternions(q.qa, q.q1, k * k);
    }
    if (!go) TWR.fly = undefined;
  }
}
// the shovel works on wood as well
const twSwing = (x, z, f) => {
  if (!TWR.g || TWR.st > 1) return false;
  let h = false;
  for (const L of TWR.leg) {
    const X = TWR.x + L.x - x,
      Z = TWR.z + L.z - z;
    if (L.on && Math.hypot(X, Z) < 2.4 && X * f.x + Z * f.z > 0) {
      legHit(L, legMax() * 0.4);
      h = true;
    }
  }
  return h;
};
