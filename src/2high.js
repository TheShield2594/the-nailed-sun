/* ---------- getting up, getting down, and what is waiting at the top ---------- */
const wayD = (x, z) => {
  let m = 1e9;
  for (const R of RAMP) {
    segP(x, z, R._ || (R._ = R.slice(1)), _sp);
    m = Math.min(m, _sp[0] - R[0]);
  }
  return m;
};
const BRG = [],
  LINE = [],
  ZIP = [];
/* the ground, or the deck of a bridge if one is over it */
function groundY(x, z) {
  let y = H(x, z);
  for (const b of BRG) {
    const dx = x - b.x,
      dz = z - b.z,
      u = dx * b.ux + dz * b.uz,
      v = dx * b.uz - dz * b.ux;
    if (Math.abs(u) < b.l / 2 && Math.abs(v) < b.w / 2) {
      const q = lerp(b.y0, b.y1, u / b.l + 0.5);
      if (q > y - 0.6) y = Math.max(y, q);
    }
  }
  return y;
}
/* the way over a bridge for somebody at p who wants to be at q: along the middle, no weaving. null if no bridge is in it */
const _brw = [0, 0];
function bridgeWay(p, q) {
  for (const b of BRG) {
    const h = b.l / 2,
      u = (p.x - b.x) * b.ux + (p.z - b.z) * b.uz,
      v = (p.x - b.x) * b.uz - (p.z - b.z) * b.ux;
    if (Math.abs(u) > h + 8 || Math.abs(v) > 8 || p.y < Math.min(b.y0, b.y1) - 1.5) continue;
    const qu = (q.x - b.x) * b.ux + (q.z - b.z) * b.uz,
      s = Math.sign(qu - u);
    // already across, or he is on this side too
    if (Math.abs(qu - u) < 1.5 || u * s > h || qu * s < 1 - h) continue;
    const off = clamp(v / 1.1, -1, 1),
      on = Math.abs(v) < 1.3 ? 1 : u * s < -h ? 0.25 : 0.6;
    _brw[0] = b.ux * s * on - b.uz * off;
    _brw[1] = b.uz * s * on + b.ux * off;
    return _brw;
  }
  return null;
}
/* a cliff is a wall to anything that has to walk. p has already moved from ox,oz */
const _gr = [0, 0];
function grad(x, z, e = 0.7) {
  _gr[0] = (H(x + e, z) - H(x - e, z)) / (2 * e);
  _gr[1] = (H(x, z + e) - H(x, z - e)) / (2 * e);
  return Math.hypot(_gr[0], _gr[1]);
}
function cliffStop(p, ox, oz) {
  const h1 = H(p.x, p.z);
  if (p.x > 600 || p.y > h1 + 0.12) return false;
  const dx = p.x - ox,
    dz = p.z - oz,
    l = Math.hypot(dx, dz);
  if (l < 1e-5) return false;
  const h0 = H(ox, oz);
  if (h1 - h0 < l * 0.62) return false;
  const g = grad(p.x, p.z);
  if (g < 1.12) return false;
  const nx = _gr[0] / g,
    nz = _gr[1] / g,
    up = dx * nx + dz * nz;
  if (up <= 0) return false;
  p.x -= nx * up;
  p.z -= nz * up;
  if (H(p.x, p.z) - h0 > l * 1.05) {
    p.x = ox;
    p.z = oz;
  }
  return true;
}
/* walk a straight line over the ground and find where the cliff starts and stops */
function cliffLine(x0, z0, ux, uz, L, flip) {
  const st = 0.5,
    P = [];
  for (let d = 0; d <= L; d += st) P.push(H(x0 + ux * d, z0 + uz * d));
  let a = -1,
    b = -1;
  for (let i = 1; i < P.length; i++) {
    const s = (P[i - 1] - P[i]) / st;
    if (a < 0 && s > 1.05) a = Math.max(0, i - 2);
    if (a >= 0 && s > 0.8) b = Math.min(P.length - 1, i + 1);
  }
  return a < 0 || b - a < 2 ? null : [a * st, b * st];
}
function high() {
  let B = new Batch();
  // ---- bridges, wherever a road meets a dry river
  for (const k of ['rail', 'glass']) {
    const A = SITES.town,
      S = SITES[k],
      dx = S.x,
      dz = S.z,
      l = Math.hypot(dx, dz),
      C_ = [];
    for (let i = 0; i <= 600; i++) {
      const t = 0.3 + (i / 600) * 0.5,
        n = (pn(t * 7, (A.x + S.z) * 0.1, 0, 8) - 0.5) * 26 * Math.sin(t * PI);
      C_.push([dx * t - (dz / l) * n, dz * t + (dx / l) * n]);
    }
    let bi = -1,
      bd = 1e9;
    C_.forEach((c, i) => {
      const d = arrD(c[0], c[1])[0];
      if (d < bd) {
        bd = d;
        bi = i;
      }
    });
    if (bd > 8) continue;
    const rim = i => H(C_[i][0], C_[i][1]);
    let a = bi,
      b = bi;
    while (a > 30 && !(rim(a) > rim(a - 24) - 0.7 && rim(a) > rim(bi) + 4 && rim(a) > rim(a - 8) - 0.35)) a--;
    while (b < 570 && !(rim(b) > rim(b + 24) - 0.7 && rim(b) > rim(bi) + 4 && rim(b) > rim(b + 8) - 0.35))
      b++;
    a -= 5;
    b += 5;
    const p = C_[a],
      q = C_[b],
      X = q[0] - p[0],
      Z = q[1] - p[1],
      len = Math.hypot(X, Z),
      ux = X / len,
      uz = Z / len,
      y0 = rim(a) + 0.06,
      y1 = rim(b) + 0.06,
      w = 4.4,
      an = Math.atan2(-uz, ux),
      br = { x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, ux, uz, l: len, w, y0, y1, k };
    BRG.push(br);
    B.x = br.x;
    B.z = br.z;
    B.y = 0;
    B.a = an;
    const Y = u => lerp(y0, y1, u / len + 0.5),
      gy = (u, v) => {
        const w_ = B.w(u, 0, v);
        return H(w_[0], w_[2]);
      };
    for (let i = 0, n = Math.floor(len / 0.34); i < n; i++) {
      const u = -len / 2 + ((i + 0.5) * len) / n,
        h = hsh(i, k.length * 7),
        gap = h > 0.965 && i > 4 && i < n - 4;
      if (gap) continue;
      B.box(
        'floor',
        0.29,
        0.09,
        w + (h - 0.5) * 0.3,
        u,
        Y(u) - 0.045,
        (h - 0.5) * 0.1,
        [0x9a7a58, 0x86684a, 0xab8a66][(h * 3) | 0],
        { col: false, rot: 1, rx: (h - 0.5) * 0.02 }
      );
    }
    for (let u = -len / 2; u < len / 2 - 0.01; u += 2) {
      const e = Math.min(2, len / 2 - u);
      B.col(u + e / 2, Y(u + e / 2) - 0.2, 0, e / 2 + 0.02, 0.2, w / 2, { sh: true, wood: true });
    }
    for (const s of [-1, 1]) {
      for (let u = -len / 2; u < len / 2 - 1; u += 2.4) {
        const e = Math.min(2.4, len / 2 - u);
        B.box('wood', e + 0.1, 0.32, 0.2, u + e / 2, Y(u + e / 2) - 0.27, s * 1.75, 0x5a4230, {
          col: false,
          rz: Math.atan2(y1 - y0, len)
        });
        B.box('wood', 0.13, 1.12, 0.13, u + 0.1, Y(u) + 0.5, s * (w / 2 - 0.08), 0x6a4e38, { col: false });
        for (const h of [0.55, 0.98])
          B.box('wood', e + 0.12, 0.1, 0.06, u + e / 2, Y(u + e / 2) + h, s * (w / 2 - 0.08), 0x7a5c42, {
            col: false,
            rz: Math.atan2(y1 - y0, len) + (hsh((u * 3) | 0, (h * 9) | 0) - 0.5) * 0.02
          });
      }
      B.col(0, (y0 + y1) / 2 + 0.5, s * (w / 2 - 0.06), len / 2 - 0.3, 0.62, 0.05, { sh: false });
    }
    // the trestle under it
    const nb = Math.max(2, Math.round(len / 6.5));
    for (let i = 1; i < nb; i++) {
      const u = -len / 2 + (i * len) / nb,
        t = Y(u) - 0.42,
        f = [-1, 1].map(s => gy(u, s * 2.6) - 0.5),
        h = t - Math.min(...f);
      if (h < 1) continue;
      for (const s of [-1, 1]) {
        const F = gy(u, s * (1.4 + h * 0.13)) - 0.5,
          hh = t - F;
        B.box('wood', 0.27, hh * 1.012, 0.27, u, F + hh / 2, s * (1.45 + hh * 0.065), 0x58402e, {
          col: false,
          rx: -s * 0.13
        });
        B.col(u, F + hh / 2, s * (1.45 + hh * 0.065), 0.16, hh / 2, 0.18 + hh * 0.03, { sh: true });
      }
      B.box('wood', 0.3, 0.3, 4.5, u, t - 0.1, 0, 0x5f4632, { col: false });
      for (let v = 2.6; v < h - 1; v += 2.8) {
        const W_ = 3 + v * 0.26;
        B.box('wood', 0.12, 0.2, W_, u, t - v, 0, 0x6a4e38, { col: false });
      }
      if (i < nb - 1)
        for (const s of [-1, 1]) {
          const du = len / nb,
            dh = Math.min(3.4, h * 0.7),
            L = Math.hypot(du, dh);
          B.box('wood', L, 0.16, 0.1, u + du / 2, t - 0.3 - dh / 2, s * 1.7, 0x6a4e38, {
            col: false,
            rz: (i % 2 ? 1 : -1) * Math.atan2(dh, du)
          });
        }
    }
    B.a = 0;
    put('Lantern_01', p[0] + ux * 0.6 - uz * 2, y0 + 1.06, p[1] + uz * 0.6 + ux * 2, 0, 1.2);
    LAMPS.push({ x: p[0] + ux * 0.6 - uz * 2, y: y0 + 1.3, z: p[1] + uz * 0.6 + ux * 2, r: 4, w: 1 });
  }
  B.x = B.y = B.z = B.a = 0;
  // ---- ropes: the short way up a cliff
  const rope = (x, z, ux, uz, L, id) => {
    const c = cliffLine(x, z, ux, uz, L);
    if (!c) return null;
    const pt = d => new V3(x + ux * d, H(x + ux * d, z + uz * d), z + uz * d),
      top = pt(c[0] - 0.9),
      bot = pt(c[1] + 0.5),
      hh = top.y - bot.y;
    if (hh < 3.5) return null;
    // the rope hangs free of every hollow, so it only touches where the rock bulges
    const raw = [];
    for (let d = c[1] + 0.5; d >= c[0] - 0.9; d -= 0.25) raw.push([d, H(x + ux * d, z + uz * d)]);
    const hull = [];
    for (const q of raw) {
      while (hull.length > 1) {
        const [a, b] = hull.slice(-2);
        if ((b[1] - a[1]) * (a[0] - q[0]) <= (q[1] - a[1]) * (a[0] - b[0])) hull.pop();
        else break;
      }
      hull.push(q);
    }
    const P = hull.map(([d, y]) => new V3(x + ux * d, y + 0.16, z + uz * d));
    if (P.length < 2) return null;
    const len = [0];
    for (let i = 1; i < P.length; i++) len.push(len[i - 1] + P[i].distanceTo(P[i - 1]));
    const l = { P, len, L: len[len.length - 1], ux, uz, top, bot };
    LINE.push(l);
    const at = d => {
      let i = 1;
      while (i < P.length - 1 && len[i] < d) i++;
      const t = clamp((d - len[i - 1]) / (len[i] - len[i - 1] || 1), 0, 1);
      return P[i - 1].clone().lerp(P[i], t);
    };
    l.at = at;
    const sx = -uz * 0.19,
      sz = ux * 0.19;
    for (const s of [-1, 1]) {
      const cv = new T.CatmullRomCurve3(
        P.map(p => p.clone().add(new V3(sx * s, 0, sz * s))),
        false,
        'centripetal'
      );
      B.geo('cloth', new T.TubeGeometry(cv, Math.max(8, (l.L * 1.5) | 0), 0.017, 6), 0, 0, 0, 0x9a7c52);
      B.cyl(
        'wood',
        0.055,
        0.07,
        1.2,
        top.x - ux * 0.3 + sx * s * 1.7,
        top.y + 0.42,
        top.z - uz * 0.3 + sz * s * 1.7,
        0x6a4e38,
        { rx: 0, seg: 8 }
      );
    }
    const yaw = Math.atan2(-sz, sx);
    for (let d = 0.25; d < l.L; d += 0.36) {
      const p = at(d);
      B.cyl('wood', 0.021, 0.021, 0.4, p.x, p.y + 0.01, p.z, [0x8a6a48, 0x745638][((d * 9) | 0) % 2], {
        rz: PI / 2,
        ry: yaw,
        seg: 6
      });
    }
    const use = dn => () => climbOn(l, dn);
    USE.push(
      {
        x: bot.x,
        y: bot.y + 1.2,
        z: bot.z,
        r: 2.5,
        pr: 2,
        label: () => (P_ok() ? 'Climb the rope' : null),
        use: use(0)
      },
      {
        x: top.x,
        y: top.y + 0.7,
        z: top.z,
        r: 2.3,
        pr: 2,
        label: () => (P_ok() ? 'Climb down the rope' : null),
        use: use(1)
      }
    );
    return l;
  };
  const fromMesa = (m, a) => rope(m.x, m.z, Math.cos(a), Math.sin(a), 62);
  const M = k => MESA.find(m => m.id === k);
  const tryR = (m, a) => {
    for (const d of [0, 0.22, -0.22, 0.45, -0.45, 0.7, -0.7, 1, -1]) {
      const c = cliffLine(m.x, m.z, Math.cos(a + d), Math.sin(a + d), 62);
      if (!c) continue;
      const x = m.x + Math.cos(a + d) * c[0],
        z = m.z + Math.sin(a + d) * c[0],
        X = m.x + Math.cos(a + d) * c[1],
        Z = m.z + Math.sin(a + d) * c[1];
      if (wayD(x, z) < 2 || wayD(X, Z) < 2 || H(x, z) - H(X, Z) < 5) continue;
      const r = fromMesa(m, a + d);
      if (r) return r;
    }
    return null;
  };
  tryR(M('pulpit'), 2.6);
  tryR(M('anvil'), 0.4);
  tryR(M('loaf'), 2.4);
  tryR(M('table'), 1.2);
  tryR(M('hat'), -1.2);
  tryR(SITES.gallow, 1.9);
  tryR(SITES.obs, 1.3);
  tryR(SITES.stones, 2.4);
  tryR(SITES.spire, 0.62);
  tryR(SITES.spire, 2.5);
  // out of the dry rivers, up either bank
  for (const [A, t] of [
    [0, 0.3],
    [0, 0.52],
    [0, 0.8],
    [1, 0.34],
    [1, 0.62],
    [1, 0.84]
  ]) {
    const p = ARR[A].p,
      n = p.length - 1,
      i = Math.min(n - 1, (t * n) | 0),
      f = t * n - i,
      x = lerp(p[i][0], p[i + 1][0], f),
      z = lerp(p[i][1], p[i + 1][1], f),
      dx = p[i + 1][0] - p[i][0],
      dz = p[i + 1][1] - p[i][1],
      l = Math.hypot(dx, dz);
    for (const s of [1, -1]) {
      const ux = (-dz / l) * s,
        uz = (dx / l) * s;
      if (arrD(x + ux * 8, z + uz * 8)[3] > 0.05 || roadD(x + ux * 12, z + uz * 12)[0] < 9) continue;
      if (rope(x + ux * 26, z + uz * 26, -ux, -uz, 26)) break;
    }
  }
  // ---- lines strung between high places
  const post = (x, z, y, ux, uz) => {
    B.at(x, y, z, Math.atan2(-uz, ux), () => {
      for (const s of [-1, 1]) {
        B.box('wood', 0.2, 3.5, 0.2, 0, 1.55, s * 0.75, 0x5f4632, { rx: s * 0.1 });
        B.box('wood', 0.13, 2.4, 0.13, -0.75, 1.0, s * 0.85, 0x6a4e38, { col: false, rz: -0.62 });
      }
      B.box('wood', 0.24, 0.24, 2.1, 0, 3.18, 0, 0x58402e, { col: false });
      B.cyl('iron', 0.16, 0.16, 0.1, 0.02, 2.98, 0, 0x3a3436, { rx: PI / 2, seg: 18 });
      B.box('floor', 1.6, 0.1, 2, -0.35, 0.06, 0, 0x8a6a4c, { rot: 1 });
    });
  };
  const zip = (a, b, nm) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz),
      ux = dx / l,
      uz = dz / l,
      ya = H(...a),
      yb = H(...b),
      A = new V3(a[0] + ux * 0.1, ya + 3, a[1] + uz * 0.1),
      E_ = new V3(b[0] - ux * 0.1, yb + 3, b[1] - uz * 0.1);
    let sag = l * 0.035;
    const at = (t, o) => {
        o.lerpVectors(A, E_, t);
        o.y -= sag * 4 * t * (1 - t);
        return o;
      },
      v = new V3();
    for (let k = 0; k < 8; k++) {
      let ok = true;
      for (let i = 2; i < 39; i++) {
        at(i / 40, v);
        const g = Math.max(H(v.x, v.z), 0 * 1 - 99);
        if (v.y - 2.5 < g && i > 1 && i < 38) {
          ok = false;
          break;
        }
      }
      if (ok) break;
      sag *= 0.6;
      if (k > 4) {
        A.y += 0.8;
        E_.y += 0.4;
      }
    }
    post(a[0], a[1], ya, ux, uz);
    post(b[0], b[1], yb, -ux, -uz);
    const cv = [];
    for (let i = 0; i <= 40; i++) cv.push(at(i / 40, new V3()));
    B.geo('iron', new T.TubeGeometry(new T.CatmullRomCurve3(cv), 60, 0.02, 5), 0, 0, 0, 0x2a2628);
    const z = { at, l, ux, uz, nm, a: A, b: E_ };
    ZIP.push(z);
    USE.push({
      x: a[0] - ux * 0.2,
      y: ya + 1.5,
      z: a[1] - uz * 0.2,
      r: 2.6,
      pr: 3,
      label: () => (P_ok() ? 'Ride the line to ' + nm : null),
      use: () => zipOn(z)
    });
    return z;
  };
  const edge = (s, x, z, k = 0) => {
    const dx = x - s.x,
      dz = z - s.z,
      l = Math.hypot(dx, dz),
      ux = dx / l,
      uz = dz / l,
      c = cliffLine(s.x, s.z, ux, uz, 62),
      d = c ? Math.max(3, c[0] - 1.6) : (s.r || 16) * 0.85;
    return [s.x + ux * d, s.z + uz * d];
  };
  for (const [s, x, z, n] of [
    [SITES.obs, -206, -14, 'Sorrow Junction'],
    [SITES.gallow, 186, -72, 'the Glass Orchard'],
    [M('pulpit'), 62, -46, 'Vesper'],
    [M('anvil'), -44, -72, 'Vesper'],
    [M('table'), 146, 106, 'the wagons'],
    [M('loaf'), -122, 132, 'the homestead'],
    [SITES.stones, 132, -184, 'Gallows Rise'],
    [SITES.mine, 196, 72, null]
  ])
    if (n) zip(edge(s, x, z), [x, z], n);
  // ---- what is on top
  {
    const m = M('pulpit'),
      y = (x, z) => H(m.x + x, m.z + z);
    B.x = m.x;
    B.z = m.z;
    B.at(-13, 0, 3, 0.5, () => {
      B.y = H(B.x, B.z);
      B.box('wood', 2.2, 0.14, 2.2, 0, 1.5, 0, 0x7a5c42, { rot: 1 });
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ])
        B.box('wood', 0.18, 2.6, 0.18, a, 1.2, b, 0x5f4632, {});
      for (const [w, x, z, r] of [
        [2.2, 0, -1.05, 0],
        [2.2, 1.05, 0, PI / 2],
        [2.2, -1.05, 0, PI / 2]
      ])
        B.box('siding', w, 0.95, 0.08, x, 2.05, z, 0x9a7a5a, { ry: r });
      for (let i = 0; i < 4; i++)
        B.box('wood', 1, 0.12, 0.42, 0, 0.3 + i * 0.34, 2.4 - i * 0.38, 0x86684a, {});
    });
    B.y = 0;
    mkBox(B, 'chest', 4, y(4, -3), -3, 0.6, { id: 'h_pu', tier: 2 });
    PW(B, 'old_military_crate', -9, y(-9, 6), 6, 0.4, 0.9);
    F.barrel(B, 7, y(7, 4), 4);
    mkPage('high1', m.x + 2.5, y(2.5, 2) + 0.03, m.z + 2);
  }
  {
    const m = M('anvil'),
      y = (x, z) => H(m.x + x, m.z + z);
    B.x = m.x;
    B.z = m.z;
    put('boulder_01', m.x - 2, y(-2, -3) - 0.5, m.z - 3, 0.7, 2.6);
    addCol(m.x - 2, y(-2, -3) + 1, m.z - 3, 2.4, 1.6, 2);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU,
        r = 5 + hsh(i, 3) * 3,
        X = Math.cos(a) * r - 2,
        Z = Math.sin(a) * r - 3;
      B.cyl('iron', 0.05, 0.09, 2.4 + hsh(i, 8) * 2.6, X, y(X, Z) + 1, Z, 0x3a3436, {
        rx: (hsh(i, 1) - 0.5) * 0.3,
        rz: (hsh(i, 2) - 0.5) * 0.3,
        seg: 8
      });
    }
    mkBox(B, 'chest', 5, y(5, 6), 6, 2.2, { id: 'h_an', tier: 3 });
    mkPage('high2', m.x + 1.6, y(1.6, 1) + 0.03, m.z + 1);
  }
  {
    const m = M('loaf'),
      y = (x, z) => H(m.x + x, m.z + z);
    B.x = m.x;
    B.z = m.z;
    put('dead_quiver_trunk', m.x + 3, y(3, 2) - 0.1, m.z + 2, 1, 1.6);
    F.chair(B, -3, y(-3, 0), 0, 0.8);
    put('wooden_lantern_01', m.x - 3.6, y(-3.6, 0.5), m.z + 0.5, 0, 1);
    LAMPS.push({ x: m.x - 3.6, y: y(-3.6, 0.5) + 0.3, z: m.z + 0.5, r: 5, w: 1 });
    mkMound(m.x - 6, m.z + 1, { id: 'h_lo', tier: 3, cross: true });
    mkPage('high3', m.x - 2.4, y(-2.4, 0.7) + 0.03, m.z + 0.7);
  }
  {
    const m = M('table'),
      y = (x, z) => H(m.x + x, m.z + z);
    B.x = B.y = B.z = B.a = 0;
    B.at(m.x, 0, m.z, m.r, () => {
      const Y = H(m.x, m.z) + 0.05;
      B.y = 0;
      let bx = new T.Box3();
      for (const [g] of propParts('wooden_table_02')) {
        g.computeBoundingBox();
        bx.union(g.boundingBox);
      }
      const k = 1.15,
        tw = (bx.max.x - bx.min.x) * k,
        td = (bx.max.z - bx.min.z) * k,
        rt = td > tw,
        L = Math.max(tw, td) * 0.985,
        D = Math.min(tw, td),
        ty = Y + bx.max.y * k;
      for (let i = -2; i <= 2; i++) {
        PW(B, 'wooden_table_02', i * L, Y, 0, rt ? PI / 2 : 0, k);
        B.col(i * L, Y + (ty - Y) / 2, 0, L / 2, (ty - Y) / 2, D / 2);
      }
      const st = (L * 5) / 6;
      for (let i = 0; i < 12; i++) {
        const x = ((i % 6) - 2.5) * st,
          s = i < 6 ? -1 : 1;
        if (i !== 11) F.chair(B, x, Y, s * (D / 2 + 0.42), s > 0 ? 0 : PI);
        PW(B, 'brass_goblets#' + (i % 3), x + 0.22, ty, s * D * 0.26, i, 1);
        PW(B, 'wooden_bowl_01', x, ty, s * D * 0.3, i, 0.8);
      }
      PW(B, 'brass_candleholders', -L * 1.1, ty, 0, 0, 1);
      PW(B, 'brass_candleholders', L * 1.1, ty, 0, 1, 1);
      PW(B, 'large_iron_gate', 9.4, Y - 0.1, 0, PI / 2, 1);
    });
    LAMPS.push({ x: m.x, y: y(0, 0) + 1.7, z: m.z, r: 7, w: 1 });
    B.x = m.x;
    B.z = m.z;
    B.a = 0;
    mkBox(B, 'chest', -11, y(-11, 2), 2, 1.4, { id: 'h_ta', tier: 3 });
    mkPage('high4', m.x + 0.4, H(m.x, m.z) + 0.05 + tbY(), m.z);
  }
  {
    const m = M('hat'),
      y = (x, z) => H(m.x + x, m.z + z);
    B.x = m.x;
    B.z = m.z;
    put('stone_fire_pit', m.x, y(0, 0), m.z, 0, 1);
    LAMPS.push({ x: m.x, y: y(0, 0) + 0.5, z: m.z, r: 6, w: 1 });
    F.crates(B, 3, y(3, 2), 2, 0.6);
    mkBox(B, 'crate', -3, y(-3, 2), 2, 1, { id: 'h_ha', tier: 2 });
  }
  B.x = B.y = B.z = B.a = 0;
  // ---- buttresses standing against the cliffs, boulders along the rims, rubble at the foot
  const r = rng(515),
    red = () => new T.Color(0.74 + r() * 0.14, 0.7 + r() * 0.1, 0.62 + r() * 0.1),
    busy = (x, z, k) =>
      wayD(x, z) < k ||
      roadD(x, z)[0] < k + 2 ||
      LINE.some(
        l =>
          Math.hypot(l.top.x - x, l.top.z - z) < k + 3 ||
          Math.hypot(l.bot.x - x, l.bot.z - z) < k + 3 ||
          Math.hypot((l.top.x + l.bot.x) / 2 - x, (l.top.z + l.bot.z) / 2 - z) < k + 3
      ) ||
      BRG.some(b => {
        const u = (x - b.x) * b.ux + (z - b.z) * b.uz,
          v = (x - b.x) * b.uz - (z - b.z) * b.ux;
        return Math.abs(u) < b.l / 2 + 3 && Math.abs(v) < k + 3;
      }) ||
      ZIP.some(q => Math.hypot(q.a.x - x, q.a.z - z) < k + 3 || Math.hypot(q.b.x - x, q.b.z - z) < k + 3),
    D = { mesa_b: [9.9, 5.6, 8], mesa_c: [6.4, 4.8, 6], mesa_a: [20.4, 7.2, 9] },
    used = [];
  let n = 0,
    g = 0,
    lo0 = 0;
  while (n < (LOWQ ? 40 : 150) && g++ < 30000) {
    let x = (r() - 0.5) * 680,
      z = (r() - 0.5) * 680;
    const s = grad(x, z, 2.2);
    if (s < 1.3) continue;
    const nx = -_gr[0] / s,
      nz = -_gr[1] / s;
    let d = 0,
      u = 0;
    while (d < 16 && grad(x + nx * d, z + nz * d, 1) > 0.7) d += 0.6;
    while (u < 16 && grad(x - nx * u, z - nz * u, 1) > 0.7) u += 0.6;
    const fx = x + nx * d,
      fz = z + nz * d,
      lo = H(fx, fz),
      hi = H(x - nx * u, z - nz * u),
      h = hi - lo;
    if (h < 5 || busy(fx, fz, 5) || used.some(q => Math.hypot(q[0] - fx, q[1] - fz) < q[2] + 4)) continue;
    const k = r() < 0.45 ? 'mesa_b' : r() < 0.6 ? 'mesa_c' : 'mesa_a',
      q = D[k],
      sy = ((h * (0.55 + r() * 0.42)) / q[1]) * 1.15,
      sx = Math.min(sy * (0.8 + r() * 0.5), k === 'mesa_a' ? 1.1 : 1.9),
      sz = Math.min(1.5, sx),
      a = Math.atan2(nx, nz) + (r() - 0.5) * 0.5,
      cx = fx - nx * q[2] * sz * 0.22,
      cz = fz - nz * q[2] * sz * 0.22;
    {
      const c_ = Math.cos(a),
        s_ = Math.sin(a);
      let mn = lo;
      for (const [i, j] of [
        [-1, 1],
        [0, 1],
        [1, 1],
        [-1, 0],
        [1, 0]
      ]) {
        const X = i * q[0] * sx * 0.46,
          Z = j * q[2] * sz * 0.46;
        mn = Math.min(mn, H(cx + X * c_ + Z * s_, cz - X * s_ + Z * c_));
      }
      if (lo - mn > h * 0.45) continue;
      lo0 = mn;
    }
    put(k, cx, lo0 - sy * 0.5, cz, a, [sx, sy, sz], { c: red() });
    addCol(cx, lo + q[1] * sy * 0.35, cz, q[0] * sx * 0.33, q[1] * sy * 0.42, q[2] * sz * 0.33, a);
    used.push([fx, fz, q[0] * sx * 0.35]);
    n++;
  }
  n = g = 0;
  while (n < (LOWQ ? 60 : 300) && g++ < 60000) {
    const x = (r() - 0.5) * 690,
      z = (r() - 0.5) * 690,
      s = grad(x, z, 0.8);
    if (s > 0.5 || grad(x, z, 4) < 0.75 || busy(x, z, 2.2)) continue;
    const low = H(x - (_gr[0] / s) * 3, z - (_gr[1] / s) * 3) < H(x, z) - 1.5,
      sc = low ? 0.8 + r() * 1.5 : 0.5 + r() * 1.7;
    put('namaqualand_boulder_0' + (2 + ((r() * 5) | 0)), x, H(x, z) - 0.3 * sc, z, r() * 6, sc, { c: red() });
    if (sc > 1.2) addCol(x, H(x, z) + 0.3 * sc, z, 0.55 * sc, 0.5 * sc, 0.55 * sc, 0);
    n++;
  }
  n = g = 0;
  while (n < (LOWQ ? 60 : 360) && g++ < 60000) {
    const x = (r() - 0.5) * 690,
      z = (r() - 0.5) * 690,
      s = grad(x, z, 1.4);
    if (s < 0.35 || s > 0.85 || grad(x, z, 5) < 0.6 || busy(x, z, 1.2)) continue;
    put(
      r() < 0.55 ? 'sand_rocks_small_01' : 'namaqualand_boulder_0' + (4 + ((r() * 3) | 0)),
      x,
      H(x, z) - 0.12,
      z,
      r() * 6,
      0.35 + r() * 0.8,
      { c: red() }
    );
    n++;
  }
  B.done();
}
const tbY = () => {
  const b = new T.Box3();
  for (const [g] of propParts('wooden_table_02')) b.union(g.boundingBox);
  return b.max.y * 1.15 + 0.012;
};
const P_ok = () => !P.ride && !P.cl && !P.zp && !P.dead;
/* ---- on the rope ---- */
function climbOn(l, dn) {
  P.cl = { l, d: dn ? l.L - 0.05 : 0.05, dir: dn ? -1 : 1, s: 0 };
  P.v.set(0, 0, 0);
  P.slide = 0;
  P.crouch = false;
  VS_.rel = 0;
  inp.aim = false;
  SFX.step(true);
}
function updClimb(dt, z) {
  const c = P.cl,
    l = c.l;
  if (z < -0.3) c.dir = 1;
  else if (z > 0.3) c.dir = -1;
  c.v = damp(c.v || 0, c.dir * (P.sprint || inp.k.ShiftLeft ? 4.6 : 3.3), 6, dt);
  const o = c.d;
  c.d = clamp(c.d + c.v * dt, 0, l.L);
  c.s += Math.abs(c.d - o);
  if (c.s > 0.55) {
    c.s = 0;
    noiseHit(0.06, 700, 0.12, 'bandpass', 2, 0.7, false);
    P.ldv = (P.ldv || 0) - 0.25;
  }
  const p = l.at(c.d);
  P.p.set(p.x + l.ux * 0.34, p.y - 0.35, p.z + l.uz * 0.34);
  P.gnd = true;
  P.lg = TIME;
  P.v.set(0, c.v * 0.7, 0);
  if (c.d >= l.L - 0.01 && c.dir > 0) {
    P.cl = null;
    P.p.set(
      l.top.x - l.ux * 0.9,
      Math.max(groundY(l.top.x - l.ux * 0.9, l.top.z - l.uz * 0.9), l.rf ?? -99) + 0.05,
      l.top.z - l.uz * 0.9
    );
    P.v.set(-l.ux * 1.5, 0, -l.uz * 1.5);
    P.ldv = -1.2;
    SFX.step(false);
  } else if (c.d <= 0.01 && c.dir < 0) {
    P.cl = null;
    P.p.set(l.bot.x + l.ux * 0.5, H(l.bot.x + l.ux * 0.5, l.bot.z + l.uz * 0.5) + 0.05, l.bot.z + l.uz * 0.5);
    P.v.set(0, 0, 0);
    P.ldv = -1.2;
    SFX.step(false);
  }
}
/* ---- on the line ---- */
let zpS = null;
function zipOn(z) {
  P.zp = { z, t: 0.004, v: 3 };
  P.v.set(0, 0, 0);
  P.slide = 0;
  P.crouch = false;
  SFX.step(true);
  tone(900, 0.2, 0.05, 'triangle', 1300);
  if (!P.q.zip) {
    P.q.zip = 1;
    toast(inp.touch ? 'Jump to let go.' : kn('Space') + ' to let go. You can shoot from here.', 4);
  }
}
function updZip(dt) {
  const q = P.zp,
    z = q.z,
    a = z.at(q.t, _z1),
    b = z.at(Math.min(1, q.t + 0.01), _z2),
    sl = (a.y - b.y) / Math.max(0.01, Math.hypot(b.x - a.x, b.z - a.z));
  q.v = clamp(q.v + (sl * 17 - q.v * 0.16) * dt + (q.v < 5 ? 6 * dt : 0), 4.5, 21);
  if (q.t > 0.9) q.v = damp(q.v, 6, 2.6, dt);
  q.t += (q.v * dt) / z.l;
  q.w = (q.w || 0) + dt * q.v;
  if (q.w > 1.1) {
    q.w = 0;
    noiseHit(0.14, 1100 + q.v * 150, 0.05 + q.v * 0.008, 'bandpass', 4, 1, false);
  }
  z.at(Math.min(1, q.t), a);
  P.p.set(a.x, a.y - 2.42, a.z);
  P.v.set(z.ux * q.v, -sl * q.v, z.uz * q.v);
  P.gnd = false;
  shake = Math.max(shake, q.v * 0.0035);
  if (q.t >= 0.985) {
    P.zp = null;
    P.p.set(
      z.b.x - z.ux * 0.9,
      Math.max(groundY(z.b.x - z.ux * 0.9, z.b.z - z.uz * 0.9), z.rf ?? -99) + 0.2,
      z.b.z - z.uz * 0.9
    );
    P.v.set(z.ux * 2, 0, z.uz * 2);
    P.ldv = -2.4;
    SFX.step(true);
  }
}
const _z1 = new V3(),
  _z2 = new V3();
function letGo() {
  if (P.cl) {
    const l = P.cl.l;
    P.v.set(l.ux * 3.6, 3.2, l.uz * 3.6);
    P.cl = null;
    P.gnd = false;
    P.lg = -9;
    return true;
  }
  if (P.zp) {
    P.v.y = Math.max(P.v.y, -3);
    P.zp = null;
    P.gnd = false;
    P.lg = -9;
    return true;
  }
  return false;
}
/* ---- the view from up here ---- */
let mesaT = 0;
function updHigh(dt) {
  if (UG || (mesaT -= dt) > 0) return;
  mesaT = 0.5;
  for (const m of MESA) {
    const c = Math.cos(m.r),
      n = Math.sin(m.r),
      dx = P.p.x - m.x,
      dz = P.p.z - m.z;
    if (
      !P.q['m_' + m.id] &&
      P.p.y > m.h - 2.5 &&
      Math.hypot((dx * c - dz * n) / m.a, (dx * n + dz * c) / m.b) < 0.95
    ) {
      P.q['m_' + m.id] = 1;
      big(
        m.n,
        {
          pulpit: 'You can see all of Vesper from here',
          anvil: 'Something hits it every summer',
          loaf: 'She used to wait up here',
          table: 'Set for twelve',
          hat: 'It floated here'
        }[m.id]
      );
      gainXP(45);
      const L = Object.keys(SITES)
        .filter(k => !P.found[k] && !(P.hint_ || {})[k])
        .sort(
          (a, b) =>
            Math.hypot(SITES[a].x - m.x, SITES[a].z - m.z) - Math.hypot(SITES[b].x - m.x, SITES[b].z - m.z)
        )
        .slice(0, 3);
      if (L.length) {
        P.hint_ = P.hint_ || {};
        for (const k of L) P.hint_[k] = 1;
        setTimeout(
          () =>
            toast(
              'From up here you can make out ' +
                L.map(k => SITES[k].name)
                  .join(', ')
                  .replace(/, ([^,]*)$/, ' and $1') +
                '. Marked on your map.',
              7
            ),
          3200
        );
      }
      save();
    }
  }
}
