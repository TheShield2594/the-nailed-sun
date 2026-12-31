/* ---------- up on the roofs of Vesper ---------- */
const RFS = [];
/* {k,x,z,hx,hz,y} */ const ROOFY = k => RFS.find(r => r.k === k);
function ladderAt(B, x, z, ux, uz, y0, y1) {
  const l = {
    ux,
    uz,
    rf: y1,
    bot: new V3(x + ux * 0.28, y0, z + uz * 0.28),
    top: new V3(x, y1, z),
    L: y1 - y0 + 0.2
  };
  l.at = d => new V3(x + ux * 0.28, y0 + Math.min(d, y1 - y0 + 0.15), z + uz * 0.28);
  LINE.push(l);
  const yaw = Math.atan2(ux, uz);
  B.at(x + ux * 0.16, 0, z + uz * 0.16, yaw, () => {
    for (const k of [-0.27, 0.27])
      B.box('wood', 0.07, y1 - y0 + 1, 0.07, k, (y0 + y1) / 2 + 0.5, 0, 0x8a6a4c, NCO);
    for (let y = y0 + 0.3; y < y1 + 0.8; y += 0.34) B.box('wood', 0.54, 0.045, 0.055, 0, y, 0, 0x9a7a58, NCO);
  });
  USE.push(
    {
      x: l.bot.x + ux * 0.4,
      y: y0 + 1.2,
      z: l.bot.z + uz * 0.4,
      r: 2.3,
      pr: 3,
      label: () => (P_ok() && P.p.y < y0 + 1.5 ? 'Climb the ladder' : null),
      use: () => climbOn(l, 0)
    },
    {
      x: x - ux * 0.5,
      y: y1 + 0.6,
      z: z - uz * 0.5,
      r: 2.1,
      pr: 3,
      label: () => (P_ok() && P.p.y > y1 - 1 ? 'Climb down the ladder' : null),
      use: () => climbOn(l, 1)
    }
  );
  return l;
}
function roofs() {
  const B = new Batch(),
    g = SITES.town.h,
    D = {
      sal: [15, 13, 6.6],
      dry: [11, 10, 3.6],
      bank: [11, 10, 3.6],
      tel: [9, 8, 3.6],
      doc: [10, 9, 3.6],
      hot: [14, 12, 6.6],
      smi: [10, 9, 3.6],
      she: [10, 10, 3.6]
    };
  for (const k in D) {
    const [w, d, t] = D[k],
      [x, z, a] = HOUSE[k],
      y = g + 0.28 + t + 0.24,
      hx = d / 2 + 0.1,
      hz = w / 2 + 0.12;
    /* every house on the street is turned a quarter */ addCol(x, y, z, hx, 0.12, hz, 0, { sh: false });
    RFS.push({ k, x, z, hx, hz, y: y + 0.12, s: Math.sign(x) });
    // a rail of junk along the street side is the false front itself; chimney, water butt, somebody's washing
    const Y = y + 0.12,
      s = Math.sign(x);
    B.box('brick', 0.8, 1.7, 0.8, x + s * 2.6, Y + 0.7, z - hz + 1.5, 0x9a6a56, {});
    B.box('brick', 0.96, 0.14, 0.96, x + s * 2.6, Y + 1.6, z - hz + 1.5, 0x8a5a48, NCO);
    if (k !== 'tel') F.barrel(B, x - s * 1.2, Y, z + hz - 1.2);
    if (k === 'dry' || k === 'she') {
      B.box('wood', 0.95, 0.75, 0.95, x - s * 0.6, Y + 0.37, z - 0.6, 0x7a5a40, { rot: 1 });
      B.box('wood', 0.7, 0.5, 0.7, x - s * 0.6, Y + 1.0, z - 0.5, 0x86644a, { ry: 0.3 });
    }
  }
  const pl = (x0, z0, y0, x1, z1, y1, w = 1.0) => {
    const dx = x1 - x0,
      dz = z1 - z0,
      l = Math.hypot(dx, dz),
      yaw = Math.atan2(dx, dz),
      rx = Math.atan2(y1 - y0, l),
      n = Math.max(1, Math.ceil(Math.abs(y1 - y0) / 0.28)),
      m = Math.max(n, Math.ceil(l / 1.4));
    for (const k of [-1, 0, 1])
      B.at((x0 + x1) / 2, 0, (z0 + z1) / 2, yaw, () =>
        B.box(
          'floor',
          w / 3 - 0.02,
          0.07,
          Math.hypot(l, y1 - y0) + 0.7,
          (k * w) / 3,
          (y0 + y1) / 2 + 0.02 + (k & 1) * 0.012,
          0,
          [0xa08060, 0x8a6c4e, 0xb0906c][k + 1],
          { ...NCO, rx: -rx }
        )
      );
    for (let i = 0; i < m; i++) {
      const t = (i + 0.5) / m;
      addCol(
        lerp(x0, x1, t),
        lerp(y0, y1, t) - 0.02,
        lerp(z0, z1, t),
        w / 2 + 0.08,
        0.07,
        l / m / 2 + 0.06,
        yaw,
        { sh: false }
      );
    }
  };
  const R_ = k => ROOFY(k),
    W1 = -19,
    E1 = 19.4;
  pl(W1, R_('tel').z + R_('tel').hz - 0.2, R_('tel').y, W1, R_('bank').z - R_('bank').hz + 0.2, R_('bank').y);
  pl(
    W1 - 0.6,
    R_('bank').z + R_('bank').hz - 0.2,
    R_('bank').y,
    W1 - 0.6,
    R_('dry').z - R_('dry').hz + 0.2,
    R_('dry').y
  );
  pl(
    W1 + 0.4,
    R_('dry').z + R_('dry').hz - 1.9,
    R_('dry').y,
    W1 + 0.4,
    R_('sal').z - R_('sal').hz + 0.25,
    R_('sal').y,
    1.1
  );
  pl(
    E1,
    R_('doc').z + R_('doc').hz - 1.9,
    R_('doc').y,
    E1,
    R_('hot').z - R_('hot').hz + 0.25,
    R_('hot').y,
    1.1
  );
  pl(
    E1,
    R_('hot').z + R_('hot').hz - 0.25,
    R_('hot').y,
    E1,
    R_('smi').z - R_('smi').hz + 1.9,
    R_('smi').y,
    1.1
  );
  pl(
    E1 - 0.4,
    R_('smi').z + R_('smi').hz - 0.2,
    R_('smi').y,
    E1 - 0.4,
    R_('she').z - R_('she').hz + 0.2,
    R_('she').y
  );
  // the old fire walk over the street, which nobody has ever trusted
  {
    const a = R_('bank'),
      b = R_('smi');
    pl(a.x + a.hx + 0.15, 0, a.y + 0.05, b.x - b.hx - 0.15, 3.2, b.y + 0.05, 1.15);
    for (const k of [-1, 1])
      wire(
        B,
        [a.x + a.hx, a.y + 1.05, k * 0.62],
        [b.x - b.hx, b.y + 1.05, 3.2 + k * 0.62],
        0.5,
        0.014,
        0x8a7a60
      );
  }
  // ladders up, round the back and down the sides
  {
    const t = R_('tel');
    ladderAt(B, t.x - t.hx, t.z, -1, 0, g, t.y);
    const y = R_('dry');
    ladderAt(B, y.x - y.hx, y.z - 2, -1, 0, g, y.y);
    const s = R_('she');
    ladderAt(B, s.x + s.hx, s.z + 1.5, 1, 0, g, s.y);
    const d = R_('doc');
    ladderAt(B, d.x, d.z - d.hz, 0, -1, g, d.y);
    const h = R_('hot');
    ladderAt(B, h.x + h.hx, h.z + 2, 1, 0, g, h.y);
  }
  // things left where only the birds would find them
  {
    const a = R_('sal'),
      b = R_('hot'),
      c = R_('she');
    mkBox(B, 'chest', a.x - 3.5, a.y, a.z + 4, PI / 2, { id: 'rf_s', tier: 2 });
    mkBox(B, 'crate', b.x + 2, b.y, b.z + 3.6, 0.4, { id: 'rf_h', tier: 1 });
    mkBox(B, 'crate', c.x + 2.4, c.y, c.z - 2.4, 1, { id: 'rf_e', tier: 1 });
    PW(B, 'Rockingchair_01', a.x - 2, a.y, a.z - 3.5, 2, 1);
    PW(B, 'wine_bottles_01#1', a.x - 1.5, a.y, a.z - 3.1, 0, 1);
    PW(B, 'wooden_stool_01', b.x - 2, b.y, b.z - 3, 0, 1);
    PW(B, 'Lantern_01', b.x - 1.6, b.y, b.z - 2.4, 0, 1.1);
    PW(B, 'vintage_day_bed', c.x + 1.6, c.y, c.z + 2.4, 0.3, 1);
  }
  B.done();
  // a line from the hotel to the store, for the washing, and for you
  {
    const a = R_('hot'),
      b = R_('dry'),
      A = new V3(a.x - a.hx + 0.4, a.y + 2.7, a.z + 3.6),
      E_ = new V3(b.x + b.hx - 0.4, b.y + 2.7, b.z),
      l = Math.hypot(E_.x - A.x, E_.z - A.z),
      ux = (E_.x - A.x) / l,
      uz = (E_.z - A.z) / l,
      at = (t, o) => {
        o.lerpVectors(A, E_, t);
        o.y -= 2.2 * t * (1 - t);
        return o;
      },
      B2 = new Batch(),
      cv = [];
    for (let i = 0; i <= 30; i++) cv.push(at(i / 30, new V3()));
    B2.geo('iron', new T.TubeGeometry(new T.CatmullRomCurve3(cv), 44, 0.02, 5), 0, 0, 0, 0x2a2628);
    for (const q of [A, E_]) {
      B2.box('wood', 0.18, 3.2, 0.18, q.x, q.y - 1.3, q.z, 0x5f4632, {});
      B2.box('wood', 0.14, 0.14, 1.4, q.x, q.y + 0.12, q.z, 0x58402e, NCO);
    }
    B2.done();
    const z = { at, l, ux, uz, nm: 'the Dry Goods', a: A, b: E_, rf: b.y };
    ZIP.push(z);
    USE.push({
      x: A.x + 0.5,
      y: A.y - 1.2,
      z: A.z,
      r: 2.3,
      pr: 3,
      label: () => (P_ok() && P.p.y > a.y - 0.6 ? 'Ride the line across the street' : null),
      use: () => zipOn(z)
    });
  }
}
/* somebody posted up there, who will not step off */
function roofMan(t, k, dx, dz, o = {}) {
  const r = ROOFY(k),
    x = r.x + dx,
    z = r.z + dz,
    e = spawn(t, x, z, { lv: o.lv || P.lv, y: r.y, grp: o.grp });
  e.p.y = r.y;
  e.post = [r.x, r.z, r.hx - 0.7, r.hz - 0.7];
  e.home.set(x, r.y, z);
  e.lk.copy(P.p);
  if (o.hot) {
    e.st = 'fight';
    e.aw = 1;
  }
  return e;
}
