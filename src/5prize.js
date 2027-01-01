/* ---------- things in Vesper you can see from the first hour and cannot have yet ---------- */
Object.assign(IC, { lhat: IC.hat, apron: IC.coat });
Object.assign(ITEMS, {
  lhat: {
    n: "The Lamplighter's hat",
    k: 'w',
    s: 1,
    d: 'Fire and blasts do you half the harm. Thirst comes a third slower.',
    on: 'hat'
  },
  apron: {
    n: "The smith's apron",
    k: 'w',
    s: 1,
    d: 'In the sun you take 30% less damage. In the shade it is an apron.',
    on: 'coat'
  }
});
const PRZ = {};
// what a coat and a hat take off a wound
const wornK = fire =>
  (P.eq.coat === 'coat' ? 0.85 : P.eq.coat === 'apron' && !UG && SUN.night < 0.5 && !P.shade ? 0.7 : 1) *
  (fire && P.eq.hat === 'lhat' ? 0.5 : 1);
// put it on, or in the pack, or say why not
function wearNow(k) {
  if (!give(k, 1, 1)) return false;
  if (!P.eq[ITEMS[k].on]) {
    takeN(k);
    P.eq[ITEMS[k].on] = k;
  }
  return true;
}
function prizes() {
  const at = (k, x, y, z, a, f) => {
    const [X, Z] = hW(k, x, z),
      g = grp(f);
    g.position.set(X, wY() + 0.25 + y, Z);
    g.rotation.y = HOUSE[k][2] + a;
    g.traverse(m => {
      if (m.isMesh) m.castShadow = false;
    });
    scene.add(g);
    return g;
  };
  const use = (g, r, label, f) =>
    USE.push({ x: g.position.x, y: g.position.y, z: g.position.z, r, pr: 1, label, use: f });
  // the sheriff's own shotgun, behind glass
  const c = (PRZ.gun = at('she', 1.55, 1.62, -4.84, 0, B => {
    B.box('wood', 1.5, 0.62, 0.05, 0, 0, 0, 0x3a2618, { ...NC, rot: 1 });
    B.box('plain', 1.36, 0.48, 0.01, 0, 0, 0.032, 0x5a1f1a, NC);
    for (const s of [-1, 1]) {
      B.box('wood', 1.5, 0.06, 0.16, 0, s * 0.28, 0.08, 0x5a3a24, { ...NC, rot: 1 });
      B.box('wood', 0.06, 0.62, 0.16, s * 0.72, 0, 0.08, 0x5a3a24, NC);
      B.box('gold', 0.03, 0.05, 0.05, s * 0.26, -0.09, 0.06, 0xffffff, NC);
      // a candle in a bracket each side, so it can be seen from the door
      B.cyl('gold', 0.045, 0.03, 0.02, s * 0.9, -0.08, 0.1, 0xffffff, { seg: 16 });
      B.box('gold', 0.02, 0.02, 0.12, s * 0.9, -0.1, 0.04, 0xffffff, NC);
      B.cyl('bone', 0.017, 0.018, 0.11, s * 0.9, -0.02, 0.1, 0xf0e2bc, { seg: 12 });
      B.geo('glow', SPH, s * 0.9, 0.06, 0.1, 0xffc070, { sx: 0.011, sy: 0.026, sz: 0.011 });
    }
    B.box('gold', 0.34, 0.07, 0.01, 0, -0.28, 0.166, 0xffffff, NC);
  }));
  const gm = gunModel('shotgun', 4).clone();
  gm.rotation.y = PI / 2;
  gm.scale.setScalar(1.15);
  gm.position.set(0.05, -0.02, 0.09);
  c.add(gm);
  PRZ.gm = gm;
  const pane = new T.Mesh(
    new T.PlaneGeometry(1.4, 0.52),
    new T.MeshStandardMaterial({
      color: 0xbfd8d4,
      transparent: true,
      opacity: 0.05,
      roughness: 0.04,
      metalness: 0,
      envMapIntensity: 0.12,
      depthWrite: false
    })
  );
  pane.position.z = 0.158;
  c.add(pane);
  use(
    c,
    2.2,
    () => (P.q.cobb === 2 ? null : 'Read the card on the glass'),
    () => {
      SFX.page();
      toast(
        "Collection Plate. The sheriff's own. Four names on the warrant sheet first: " +
          Math.min(4, P.bounty) +
          ' of 4 struck off. Ask him after dark.',
        6
      );
    }
  );
  // Brother Tallow's good hat, on a peg at the Last Call
  const h = (PRZ.hat = at('sal', 0.42, 1.78, -6.3, 0, B => {
    B.box('wood', 0.5, 0.16, 0.04, 0, 0, -0.03, 0x4a2e1e, { ...NC, rot: 1 });
    B.cyl('gold', 0.014, 0.014, 0.16, 0, 0.02, 0.06, 0xffffff, { rx: PI / 2, seg: 10 });
    B.box('bone', 0.22, 0.13, 0.006, 0, -0.17, 0, 0xe4d6b0, NC);
  }));
  PRZ.hm = grp(B => {
    const v = a => a.map(q => new T.Vector2(...q));
    B.geo(
      'leather',
      new T.LatheGeometry(
        v([
          [0.001, 0.17],
          [0.07, 0.172],
          [0.1, 0.15],
          [0.112, 0.02],
          [0.13, 0.006],
          [0.22, 0.012],
          [0.232, 0.02],
          [0.22, 0.002],
          [0.12, -0.004]
        ]),
        36
      ),
      0,
      0,
      0,
      0x3a2a20
    );
    B.geo('gold', new T.TorusGeometry(0.113, 0.009, 8, 36), 0, 0.03, 0, 0xffffff, { rx: PI / 2 });
    // stubs of candle round the brim: he does not like the dark
    for (let i = 0; i < 7; i++) {
      const a = 0.5 + i * 0.9;
      B.cyl(
        'bone',
        0.012,
        0.015,
        0.03 + 0.035 * hsh(i, 3),
        Math.sin(a) * 0.17,
        0.032,
        Math.cos(a) * 0.17,
        0xf0e2bc,
        { seg: 10 }
      );
    }
  });
  PRZ.hm.position.set(0, 0.02, 0.13);
  PRZ.hm.rotation.set(0.8, 0, 0.08);
  h.add(PRZ.hm);
  use(
    h,
    2.4,
    () =>
      P.q.lhat ? null : P.k_tallow ? "Take the Lamplighter's hat" : "Look at the Lamplighter's good hat",
    () => {
      if (!P.k_tallow) {
        SFX.page();
        return toast(
          'The card says: "Bro. Tallow. Will be back for it." Gus will not let it go while the man is alive.',
          6
        );
      }
      if (!wearNow('lhat')) return toast('Your pack is full.', 3);
      P.q.lhat = 1;
      SFX.pick(3);
      big("The Lamplighter's hat", 'He will not be back for it');
      gainXP(40);
      save();
    }
  );
  // your own iron cupboard, shut with three nails' worth of lock
  const d = (PRZ.cup = at('smi', 4.72, 0, 2.5, -PI / 2, B => {
    for (const s of [-1, 1]) B.box('iron', 0.07, 1.95, 0.42, s * 0.52, 0.98, 0.02, 0x4a4642, NC);
    B.box('iron', 1.11, 0.08, 0.42, 0, 1.96, 0.02, 0x4a4642, NC);
    B.box('iron', 1.11, 0.06, 0.42, 0, 0.03, 0.02, 0x4a4642, NC);
    B.box('plain', 1.0, 1.9, 0.02, 0, 0.98, -0.16, 0x120e0c, NC);
    B.cyl('iron', 0.012, 0.012, 0.9, 0, 1.74, 0.02, 0x8a8078, { rz: PI / 2, seg: 8 });
  }));
  PRZ.door = grp(B => {
    B.box('iron', 0.97, 1.86, 0.05, 0.485, 0, 0, 0x6a635c, NC);
    for (const y of [-0.8, 0.8]) B.box('iron', 0.97, 0.1, 0.075, 0.485, y, 0, 0x3a3632, NC);
    for (const x of [0.06, 0.91]) B.box('iron', 0.1, 1.86, 0.075, x, 0, 0, 0x3a3632, NC);
    for (let i = 0; i < 14; i++)
      B.geo('iron', SPH, i % 2 ? 0.91 : 0.06, -0.82 + ((i / 2) | 0) * 0.273, 0.04, 0x8a8078, {
        sx: 0.018,
        sy: 0.018,
        sz: 0.012
      });
    for (let i = 0; i < 3; i++)
      B.geo('gold', new T.TorusGeometry(0.062, 0.013, 8, 28), 0.485, 0.42 - i * 0.32, 0.03, 0xffffff);
    // the mark you put on everything: a sun with a nail through it
    B.geo('gold', new T.TorusGeometry(0.075, 0.008, 6, 28), 0.485, -0.56, 0.03, 0xffffff);
    B.box('gold', 0.012, 0.26, 0.012, 0.485, -0.56, 0.032, 0xffffff, NC);
  });
  PRZ.door.position.set(-0.485, 0.99, 0.23);
  d.add(PRZ.door);
  PRZ.nail = [0, 1, 2].map(i => {
    const n = grp(B => {
      B.cyl('gold', 0.05, 0.05, 0.03, 0, 0, 0, 0xffffff, { rx: PI / 2, seg: 6 });
      B.geo('glow', SPH, 0, 0, 0.012, 0xffb040, { sx: 0.02, sy: 0.02, sz: 0.012 });
    });
    n.position.set(0.485, 0.42 - i * 0.32, 0.035);
    PRZ.door.add(n);
    return n;
  });
  PRZ.apron = grp(B => {
    B.box('leather', 0.34, 0.5, 0.03, 0, -0.32, 0, 0x6a4024, NC);
    B.box('leather', 0.62, 0.66, 0.035, 0, -0.86, 0, 0x6a4024, NC);
    for (const s of [-1, 1]) B.box('leather', 0.025, 0.24, 0.012, s * 0.13, -0.02, 0, 0x3e2616, NC);
    B.box('leather', 0.3, 0.16, 0.012, 0, -0.78, 0.024, 0x55331d, NC);
    for (let i = 0; i < 4; i++)
      B.cyl('gold', 0.007, 0.004, 0.12, -0.09 + i * 0.06, -0.68, 0.03, 0xffffff, { seg: 6 });
  });
  PRZ.apron.position.set(0, 1.74, 0.03);
  d.add(PRZ.apron);
  B_col(d);
  use(
    { position: new V3(d.position.x, d.position.y + 1.1, d.position.z) },
    2.4,
    () =>
      P.q.apron
        ? null
        : P.q.cupb
          ? "Take the smith's apron"
          : P.nails > 2
            ? 'Open your iron cupboard'
            : 'Look at the iron cupboard',
    () => {
      if (!P.q.cupb) {
        if (P.nails < 3) {
          SFX.clang();
          return toast(
            'Your mark is on it. Three holes, each the width of a great nail. ' +
              (P.nails ? P.nails + ' of 3 filled.' : 'You made it so that you would have to mean it.'),
            6
          );
        }
        P.q.cupb = 1;
        SFX.creak(d.position);
        SFX.bell && SFX.bell(1);
        big('Your iron cupboard', 'Forty years, and the hinges are still good');
        return save();
      }
      if (!wearNow('apron')) return toast('Your pack is full.', 3);
      P.q.apron = 1;
      SFX.pick(4);
      big("The smith's apron", 'You made it for standing close to the sun');
      gainXP(80);
      save();
    }
  );
}
// solid, so nobody walks through the cupboard
function B_col(g) {
  const b = new Batch();
  b.x = g.position.x;
  b.y = g.position.y;
  b.z = g.position.z;
  b.a = g.rotation.y;
  b.col(0, 1, 0, 0.55, 1, 0.24, { sh: false });
}
function updPrizes(dt) {
  if (!PRZ.gun || !inTown(110)) return;
  PRZ.gm.visible = P.q.cobb !== 2;
  PRZ.hm.visible = !P.q.lhat;
  PRZ.apron.visible = !P.q.apron;
  PRZ.nail.forEach((n, i) => (n.visible = P.nails > i));
  const a = P.q.cupb ? -1.9 : 0;
  if (Math.abs(PRZ.door.rotation.y - a) > 0.002) PRZ.door.rotation.y = damp(PRZ.door.rotation.y, a, 1.8, dt);
}
