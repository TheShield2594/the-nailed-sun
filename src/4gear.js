/* ---------- what each of them wears: fitted to the robe by ray, then skinned to the same bones ---------- */
let GR_ = null;
const GEAR = {};
function gearRig() {
  if (GR_) return GR_;
  const s = AS.g.cult.scene,
    tri = [],
    V = [];
  let bones = null;
  s.traverse(m => {
    if (!m.isSkinnedMesh) return;
    const n = m.material.name;
    if (!bones) bones = m.skeleton.bones.map(b => b.name.replace('Bip01_', ''));
    if (n !== 'cloth' && n !== 'cape' && n !== 'gold' && n !== 'leather') return;
    const P = m.geometry.attributes.position,
      I = m.geometry.index,
      J = m.geometry.attributes.skinIndex,
      W = m.geometry.attributes.skinWeight,
      g = k => [P.getX(k), P.getY(k), P.getZ(k)];
    if (n === 'cloth' || n === 'cape')
      for (let k = 0; k < P.count; k++)
        V.push([
          ...g(k),
          [J.getX(k), J.getY(k), J.getZ(k), J.getW(k)],
          [W.getX(k), W.getY(k), W.getZ(k), W.getW(k)]
        ]);
    for (let k = 0; k < I.count; k += 3) {
      const a = g(I.getX(k)),
        b = g(I.getX(k + 1)),
        c = g(I.getX(k + 2));
      if (Math.max(Math.abs(a[0]), Math.abs(b[0]), Math.abs(c[0])) > 0.36) continue;
      tri.push([a, b, c]);
    }
  });
  return (GR_ = { tri, V, bones });
}
// distance travelled by a ray from o along d before it touches cloth
function gearRay(o, d) {
  let best = 1e9;
  for (const [a, b, c] of gearRig().tri) {
    const e1x = b[0] - a[0],
      e1y = b[1] - a[1],
      e1z = b[2] - a[2],
      e2x = c[0] - a[0],
      e2y = c[1] - a[1],
      e2z = c[2] - a[2],
      px = d[1] * e2z - d[2] * e2y,
      py = d[2] * e2x - d[0] * e2z,
      pz = d[0] * e2y - d[1] * e2x,
      det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-10) continue;
    const q = 1 / det,
      tx = o[0] - a[0],
      ty = o[1] - a[1],
      tz = o[2] - a[2],
      u = (tx * px + ty * py + tz * pz) * q;
    if (u < 0 || u > 1) continue;
    const qx = ty * e1z - tz * e1y,
      qy = tz * e1x - tx * e1z,
      qz = tx * e1y - ty * e1x,
      v = (d[0] * qx + d[1] * qy + d[2] * qz) * q;
    if (v < 0 || u + v > 1) continue;
    const t = (e2x * qx + e2y * qy + e2z * qz) * q;
    if (t > 1e-4 && t < best) best = t;
  }
  return best;
}
class Gear {
  constructor() {
    this.m = {};
  }
  b(k) {
    return this.m[k] || (this.m[k] = { p: [], n: [], u: [], c: [], i: [], j: [], w: [] });
  }
  near(x, y, z) {
    let b = 1e9,
      r = null;
    for (const v of gearRig().V) {
      const d = (v[0] - x) ** 2 + (v[1] - y) ** 2 + (v[2] - z) ** 2;
      if (d < b) {
        b = d;
        r = v;
      }
    }
    return r;
  }
  bone(n) {
    return [0, 0, 0, [Math.max(0, gearRig().bones.indexOf(n)), 0, 0, 0], [1, 0, 0, 0]];
  }
  geo(k, g, pos, col, o = {}) {
    const q = this.b(k),
      K = C(col),
      P = g.attributes.position,
      N = g.attributes.normal,
      U = g.attributes.uv,
      s = q.p.length / 3,
      M = new T.Matrix4().compose(
        new V3(...pos),
        o.q || new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')),
        new V3(...(o.s || [1, 1, 1]))
      ),
      nm = new T.Matrix3().getNormalMatrix(M),
      v = new V3(),
      r = o.bone ? this.bone(o.bone) : this.near(...pos);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      q.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      q.n.push(v.x, v.y, v.z);
      q.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
      q.c.push(K.r, K.g, K.b);
      q.j.push(...r[3]);
      q.w.push(...r[4]);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) q.i.push(s + g.index.getX(i));
    else for (let i = 0; i < P.count; i++) q.i.push(s + i);
  }
  // a strip of material laid along a path; each step is [point, outward, across]
  strip(k, path, w, col, o = {}) {
    const q = this.b(k),
      K = C(col),
      s = q.p.length / 3,
      n = path.length,
      th = o.th || 0.006;
    let L = 0;
    path.forEach(([p, out, ac], i) => {
      if (i) L += p.distanceTo(path[i - 1][0]);
      const ww = typeof w === 'function' ? w(i / (n - 1)) : w,
        r = this.near(p.x, p.y, p.z);
      for (const [a, h, nx] of [
        [-1, 0, -1],
        [-0.86, 1, 0],
        [0.86, 1, 0],
        [1, 0, 1]
      ]) {
        q.p.push(
          p.x + (ac.x * a * ww) / 2 + out.x * th * h,
          p.y + (ac.y * a * ww) / 2 + out.y * th * h,
          p.z + (ac.z * a * ww) / 2 + out.z * th * h
        );
        const N = out
          .clone()
          .addScaledVector(ac, nx * 0.8)
          .normalize();
        q.n.push(N.x, N.y, N.z);
        q.u.push(((a + 1) / 2) * ww * 4, L * 4);
        const e = h ? 1 : 0.55;
        q.c.push(K.r * e, K.g * e, K.b * e);
        q.j.push(...r[3]);
        q.w.push(...r[4]);
      }
      if (i < n - 1)
        for (let a = 0; a < 3; a++) {
          const z = s + i * 4 + a;
          q.i.push(z, z + 1, z + 4, z + 1, z + 5, z + 4, z, z + 4, z + 1, z + 1, z + 4, z + 5);
        }
    });
  }
  // the loop a strap makes round the body, in the plane through c with normal n
  loop(c, n, N = 56, off = 0.007, a0 = 0, a1 = TAU) {
    const nn = new V3(...n).normalize(),
      x = new V3(0, 0, 1).addScaledVector(nn, -nn.z).normalize(),
      y = new V3().crossVectors(nn, x),
      full = a1 - a0 > 6.2,
      R = [];
    for (let i = 0; i <= N; i++) {
      const a = a0 + ((a1 - a0) * i) / N,
        d = x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a)),
        o = new V3(...c).addScaledVector(d, 0.75);
      const t = gearRay([o.x, o.y, o.z], [-d.x, -d.y, -d.z]);
      R.push([t < 0.75 ? 0.75 - t : null, d]);
    }
    let last = 0.2;
    for (const r of R)
      if (r[0] === null) r[0] = last;
      else last = r[0];
    const sm = R.map((r, i) => {
      let s = 0,
        m = 0;
      for (let k = -3; k <= 3; k++) {
        const j = full ? (i + k + N) % N : clamp(i + k, 0, N);
        s += R[j][0];
        m = Math.max(m, R[j][0]);
      }
      return (s / 7) * 0.45 + m * 0.55;
    });
    return R.map(([, d], i) => [
      new V3(...c).addScaledVector(d, sm[full && i === N ? 0 : i] + off),
      d.clone(),
      nn.clone()
    ]);
  }
  front(x, y, off = 0.008, back = false) {
    const s = back ? -1 : 1,
      t = gearRay([x, y, s * 0.9], [0, 0, -s]);
    return new V3(x, y, t < 0.9 ? s * (0.9 - t + off) : s * 0.16);
  }
  top(x, z, off = 0) {
    const t = gearRay([x, 2.3, z], [0, -1, 0]);
    return new V3(x, t < 1.2 ? 2.3 - t + off : 1.45, z);
  }
  stole(x, y0, y1, w, col, trim) {
    const n = 26,
      p = [];
    for (let i = 0; i <= n; i++) {
      const y = lerp(y0, y1, i / n),
        k = x * (1 + (0.25 * i) / n);
      p.push([this.front(k, y, 0.012), new V3(0, 0, 1), new V3(1, 0, 0)]);
    }
    for (let k = 0; k < 2; k++)
      for (let i = 1; i < n; i++) p[i][0].z = (p[i - 1][0].z + p[i][0].z * 2 + p[i + 1][0].z) / 4;
    this.strip('rough', p, w, col, { th: 0.004 });
    for (const s of [-1, 1])
      this.strip(
        'metal',
        p.map(([a, b, c]) => [a.clone().add(new V3(s * w * 0.42, 0, 0.003)), b, c]),
        0.008,
        trim,
        { th: 0.003 }
      );
    for (let i = 3; i < n; i += 4) {
      const a = p[i][0];
      this.geo('metal', new T.TorusGeometry(w * 0.2, 0.0035, 5, 18), [a.x, a.y, a.z + 0.006], trim);
      for (let j = 0; j < 8; j++) {
        const g = (j * TAU) / 8;
        this.geo(
          'metal',
          new T.ConeGeometry(0.0035, w * 0.13, 4),
          [a.x + Math.cos(g) * w * 0.29, a.y + Math.sin(g) * w * 0.29, a.z + 0.006],
          trim,
          { rz: g - PI / 2 }
        );
      }
    }
  }
  candle(x, z, h, r = 0.017) {
    const t = this.top(x, z, -0.006);
    this.geo('rough', new T.CylinderGeometry(r * 0.9, r * 1.15, h, 9), [t.x, t.y + h / 2, t.z], 0xe6d6b0);
    this.geo('rough', new T.SphereGeometry(r * 1.9, 9, 6), [t.x, t.y, t.z], 0xe0cfa6, { s: [1, 0.5, 1] });
    this.geo('glow', new T.SphereGeometry(1, 8, 6), [t.x, t.y + h + 0.02, t.z], 0xffffff, {
      s: [0.007, 0.02, 0.007]
    });
  }
  done() {
    const o = [];
    gearMats();
    for (const k in this.m) {
      const q = this.m[k],
        g = new T.BufferGeometry();
      for (const [n, a, z] of [
        ['position', 'p', 3],
        ['normal', 'n', 3],
        ['uv', 'u', 2],
        ['color', 'c', 3]
      ])
        g.setAttribute(n, new T.Float32BufferAttribute(q[a], z));
      g.setAttribute('skinIndex', new T.Uint16BufferAttribute(q.j, 4));
      g.setAttribute('skinWeight', new T.Float32BufferAttribute(q.w, 4));
      g.setIndex(q.i);
      o.push([g, GMT[k]]);
    }
    return o;
  }
}
let GMT = null;
function gearMats() {
  if (GMT) return GMT;
  const L = AS.t.leather,
    X = AS.t.metal;
  GMT = {
    rough: new T.MeshStandardMaterial({
      vertexColors: true,
      map: L.map,
      normalMap: L.nor,
      normalScale: new T.Vector2(1.1, 1.1),
      roughness: 0.78,
      envMapIntensity: 0.8,
      side: T.DoubleSide
    }),
    metal: new T.MeshStandardMaterial({
      vertexColors: true,
      metalness: 1,
      roughness: 0.4,
      normalMap: X.nor,
      normalScale: new T.Vector2(0.4, 0.4),
      envMapIntensity: 1.2,
      side: T.DoubleSide
    }),
    mirror: new T.MeshStandardMaterial({
      vertexColors: true,
      metalness: 1,
      roughness: 0.1,
      envMapIntensity: 1.6
    }),
    bone: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, map: AS.t.adobe.map }),
    glow: new T.MeshBasicMaterial({ color: C(0xffa040).multiplyScalar(5) })
  };
  GMT.rough.dust = 0.35;
  return GMT;
}
const toQ = (a, b) =>
  new T.Quaternion().setFromUnitVectors(
    new V3(0, 1, 0),
    new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
  );
function gearFor(t, v) {
  const key = t + v;
  if (GEAR[key]) return GEAR[key];
  const G = new Gear(),
    ir = 0x6a6058,
    br = 0xb8863c,
    go = 0xffc05a,
    le = [0x5a3a24, 0x43291a, 0x6d4a2e][v % 3];
  const strap = (sd, w = 0.052, c = le) => {
    const p = G.loop([0, 1.24, 0.0], [sd * 0.7, 0.71, 0]);
    G.strip('rough', p, w, c, { th: 0.007 });
    return p;
  };
  const cart = (p, a, b, n) => {
    for (let i = 0; i < n; i++) {
      const u = lerp(a, b, i / (n - 1)) * (p.length - 1),
        k = u | 0,
        [P0, d, nn] = p[k],
        [P1] = p[Math.min(k + 1, p.length - 1)],
        P = P0.clone()
          .lerp(P1, u - k)
          .addScaledVector(d, 0.013);
      const e = [P.x + nn.x * 0.02, P.y + nn.y * 0.02, P.z + nn.z * 0.02];
      G.geo('metal', new T.CylinderGeometry(0.0062, 0.0068, 0.05, 8), [P.x, P.y, P.z], br, {
        q: toQ([P.x, P.y, P.z], e)
      });
      G.geo(
        'metal',
        new T.ConeGeometry(0.0058, 0.018, 8),
        [P.x + nn.x * 0.034, P.y + nn.y * 0.034, P.z + nn.z * 0.034],
        0x9a6a4a,
        { q: toQ([P.x, P.y, P.z], e) }
      );
    }
  };
  const pouch = (x, y, c = le) => {
    const p = G.front(x, y, 0.02);
    G.geo('rough', new T.BoxGeometry(0.085, 0.09, 0.045, 2, 2, 2), [p.x, p.y, p.z], c);
    G.geo(
      'rough',
      new T.BoxGeometry(0.092, 0.045, 0.052),
      [p.x, p.y + 0.028, p.z + 0.001],
      C(c).multiplyScalar(0.75).getHex()
    );
    G.geo('metal', new T.SphereGeometry(0.007, 8, 6), [p.x, p.y + 0.01, p.z + 0.027], br);
  };
  const nails = n => {
    const N = [
      [-0.032, 1.7],
      [0.034, 1.692],
      [0.0, 1.752],
      [-0.045, 1.645],
      [0.03, 1.628]
    ];
    for (let i = 0; i < n; i++) {
      const [x, y] = N[i],
        p = G.front(x, y, 0);
      G.geo('metal', new T.CylinderGeometry(0.0042, 0.0036, 0.05, 7), [x, y, p.z + 0.016], 0x3a3430, {
        rx: PI / 2 + 0.2,
        rz: x * 3,
        bone: 'Head'
      });
      G.geo('metal', new T.CylinderGeometry(0.011, 0.012, 0.005, 9), [x, y + 0.004, p.z + 0.041], 0x4a423c, {
        rx: PI / 2 + 0.2,
        rz: x * 3,
        bone: 'Head'
      });
    }
  };
  const spikes = (n, r, l, col, y = 1.7, z = 0.02, a0 = -0.1, a1 = PI + 0.1) => {
    for (let i = 0; i < n; i++) {
      const a = lerp(a0, a1, i / (n - 1)),
        L = l * (i % 2 ? 1 : 0.62);
      G.geo(
        'metal',
        new T.ConeGeometry(0.0075, L, 6),
        [Math.cos(a) * (r + L / 2), y + Math.sin(a) * (r + L / 2), z],
        col,
        { rz: a - PI / 2, bone: 'Head' }
      );
    }
    G.geo('metal', new T.TorusGeometry(r, 0.0065, 7, 40, a1 - a0), [0, y, z], col, { rz: a0, bone: 'Head' });
  };
  const paul = (k, col, n = 4) => {
    for (const s of [-1, 1])
      for (let i = 0; i < n; i++) {
        const x = s * (0.13 + i * 0.036),
          p = G.top(x, 0.005, 0.012);
        G.geo(
          k,
          new T.SphereGeometry(0.088 - 0.004 * i, 18, 8, 0, TAU, 0, 1.15),
          [p.x, p.y - 0.055, p.z],
          col,
          { rz: -s * (0.35 + i * 0.28), s: [0.8, 1, 1.12] }
        );
        G.geo(
          'metal',
          new T.TorusGeometry(0.079 - 0.004 * i, 0.004, 5, 30),
          [p.x + s * 0.008, p.y - 0.02, p.z],
          br,
          { rx: PI / 2, rz: 0, s: [0.8, 1.12, 1] }
        );
      }
  };
  if (t === 'acolyte') {
    const p = strap(v % 2 ? 1 : -1);
    for (let i = 0; i < 5; i++) {
      const [P, d, nn] =
          p[
            Math.round((0.04 + 0.026 * i) * 56) + (v % 2 ? 0 : 46) > 56
              ? 50
              : Math.round((0.02 + 0.03 * i) * 56)
          ],
        q = P.clone().addScaledVector(d, 0.014);
      G.geo('metal', new T.CylinderGeometry(0.006, 0.001, 0.12, 7), [q.x, q.y - 0.02, q.z], 0x4a4440);
      G.geo('metal', new T.CylinderGeometry(0.013, 0.013, 0.007, 9), [q.x, q.y + 0.042, q.z], 0x5a524c);
    }
    pouch(v % 2 ? 0.13 : -0.13, 1.0);
    const c = G.loop([0, 1.495, 0.01], [0, 0.93, -0.36], 40, 0.003);
    G.strip('rough', c, 0.012, 0x2e2018, { th: 0.006 });
    const f = G.front(0, 1.36, 0.014);
    G.geo('metal', new T.TorusGeometry(0.036, 0.005, 7, 26), [0, f.y, f.z], go);
    G.geo('metal', new T.CylinderGeometry(0.007, 0.001, 0.13, 7), [0, f.y - 0.03, f.z + 0.006], 0x3a3430);
    if (v === 1) nails(3);
    if (v === 2) spikes(9, 0.165, 0.085, ir);
  }
  if (t === 'vigil') {
    cart(strap(1, 0.056), 0.7, 1, 15);
    const p = strap(-1, 0.056);
    cart(p, 0.0, 0.3, 15);
    cart(p, 0.72, 1, 12);
    pouch(0.14, 0.98);
    pouch(-0.14, 0.98);
    // a wide hat over the hood
    const pr = [
        [0, 0.135],
        [0.07, 0.137],
        [0.115, 0.125],
        [0.135, 0.1],
        [0.142, 0.05],
        [0.147, 0.012],
        [0.16, 0.002],
        [0.24, -0.008],
        [0.31, -0.012],
        [0.335, -0.004],
        [0.336, -0.01],
        [0.3, -0.022],
        [0.15, -0.014]
      ].map(([a, b]) => new T.Vector2(a, b)),
      h = new T.LatheGeometry(pr, 44),
      P = h.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        z = P.getZ(i),
        r = Math.hypot(x, z),
        a = Math.atan2(z, x);
      if (r > 0.15)
        P.setY(
          i,
          P.getY(i) +
            (r - 0.15) * (0.2 * Math.cos(a * 2) * (v ? 1 : -0.4) - 0.16 + 0.1 * Math.sin(a * 3 + v * 2))
        );
      else if (P.getY(i) > 0.09) P.setY(i, P.getY(i) - 0.035 * Math.exp(-((z / 0.035) ** 2)));
    }
    h.computeVertexNormals();
    G.geo('rough', h, [0, 1.785, 0.0], [0x3a2c22, 0x4e4234, 0x2a2422][v], {
      rx: -0.05,
      s: [1.06, 1.05, 1.16],
      bone: 'Head'
    });
    G.geo('rough', new T.CylinderGeometry(0.15, 0.156, 0.026, 40, 1, true), [0, 1.812, 0], 0x1c1410, {
      rx: -0.05,
      s: [1.03, 1, 1.13],
      bone: 'Head'
    });
    G.geo('metal', new T.TorusGeometry(0.02, 0.004, 6, 20), [0, 1.825, 0.172], go, { bone: 'Head' });
  }
  if (t === 'martyr') {
    const p = G.loop([0, 1.2, 0], [0, 1, 0]);
    G.strip('rough', p, 0.028, le, { th: 0.006 });
    const q = G.loop([0, 1.115, 0], [0, 1, 0]);
    G.strip('rough', q, 0.028, le, { th: 0.006 });
    for (let i = 0; i < 14; i++) {
      const k = Math.round(((i / 14) * 0.62 + 0.69) * 56) % 56,
        P = p[k][0].clone().add(q[k][0]).multiplyScalar(0.5).addScaledVector(p[k][1], 0.018);
      G.geo(
        'rough',
        new T.CylinderGeometry(0.0165, 0.0165, 0.17, 10),
        [P.x, P.y, P.z],
        [0xb8402a, 0xa83420, 0xc44e34][i % 3]
      );
      G.geo('rough', new T.CylinderGeometry(0.0168, 0.0168, 0.012, 10), [P.x, P.y + 0.07, P.z], 0xd8c8a0);
      G.geo('rough', new T.CylinderGeometry(0.002, 0.002, 0.05, 4), [P.x, P.y + 0.105, P.z], 0xe8dcc0, {
        rx: 0.4,
        rz: ((i % 3) - 1) * 0.5
      });
    }
    for (const [x, z, h] of [
      [0.15, 0, 0.07],
      [0.185, 0.03, 0.045],
      [0.12, -0.04, 0.09],
      [-0.15, 0.01, 0.055],
      [-0.19, -0.02, 0.08],
      [-0.13, 0.045, 0.04]
    ])
      G.candle(x, z, h);
    if (v === 1) nails(5);
    if (v === 2)
      for (let i = 0; i < 5; i++) {
        const a = (i - 2) * 0.42;
        const x = Math.sin(a) * 0.1,
          z = Math.cos(a) * 0.03;
        G.geo(
          'rough',
          new T.CylinderGeometry(0.011, 0.014, 0.06, 8),
          [x, 1.868 - 0.35 * x * x * 10 * 0.1, z],
          0xe6d6b0,
          { bone: 'Head' }
        );
        G.geo('glow', new T.SphereGeometry(1, 8, 6), [x, 1.915 - 0.035 * x * x * 10, z], 0xffffff, {
          s: [0.006, 0.018, 0.006],
          bone: 'Head'
        });
      }
  }
  if (t === 'choir') {
    for (const s of [-1, 1]) G.stole(s * 0.075, 1.33, 0.3, 0.075, [0x7a1c14, 0x23404a, 0x4a2a5a][v], go);
    spikes(17, 0.185, 0.19, go, 1.67, -0.05, -0.35, PI + 0.35);
    const p = G.loop([0, 1.42, 0.01], [0, 0.93, -0.36], 48, 0.012);
    G.strip('metal', p, 0.05, go, { th: 0.008 });
    for (let i = 0; i < 48; i += 3)
      G.geo(
        'metal',
        new T.SphereGeometry(0.009, 8, 6),
        p[i][0].clone().addScaledVector(p[i][1], 0.012).toArray(),
        0xffe0a0
      );
  }
  if (t === 'glass') {
    paul('mirror', 0xdfeef0, 4);
    G.strip('metal', G.loop([0, 1.05, 0], [0, 1, 0], 56, 0.016), 0.1, 0x8a8078, { th: 0.008 });
    for (let i = 0; i < 11; i++) {
      const x = ((i % 4) - 1.5) * 0.062 + (i > 7 ? 0.03 : 0),
        y = 1.38 - ((i / 4) | 0) * 0.085,
        p = G.front(x, y, 0.012);
      G.geo('mirror', new T.CylinderGeometry(0.0, 0.036, 0.1, 4), [p.x, p.y - 0.01, p.z], 0xe8f4f6, {
        rz: PI + (hsh(i, v) - 0.5) * 0.6,
        s: [1, 1, 0.22]
      });
    }
    if (v) spikes(7, 0.16, 0.13, 0xcfd8da);
  }
  if (t === 'tallow') {
    for (let i = 0; i < 22; i++) {
      const s = i % 2 ? 1 : -1,
        x = s * (0.09 + 0.13 * hsh(i, 3)),
        z = (hsh(i, 5) - 0.5) * 0.13;
      G.candle(x, z, 0.03 + 0.1 * hsh(i, 7), 0.013 + 0.008 * hsh(i, 9));
    }
    const n = 16,
      a = [];
    for (let i = 0; i <= n; i++)
      a.push([G.front(0, lerp(1.32, 0.34, i / n), 0.018), new V3(0, 0, 1), new V3(1, 0, 0)]);
    for (let k = 0; k < 3; k++)
      for (let i = 1; i < n; i++) a[i][0].z = (a[i - 1][0].z + 2 * a[i][0].z + a[i + 1][0].z) / 4;
    G.strip('rough', a, u => 0.17 + 0.13 * ss(0.05, 0.35, u), 0x4a2e1c, { th: 0.006 });
    G.strip('rough', G.loop([0, 1.06, 0], [0, 1, 0], 56, 0.022), 0.05, 0x2e1c12, { th: 0.008 });
    for (let i = 0; i < 5; i++) {
      const p = G.front(-0.12 + i * 0.06, 0.96, 0.03);
      G.geo('metal', new T.TorusGeometry(0.022, 0.004, 6, 18), [p.x, p.y, p.z], br);
      G.geo('metal', new T.BoxGeometry(0.007, 0.07, 0.005), [p.x, p.y - 0.055, p.z], br);
    }
  }
  if (t === 'vitrine') {
    paul('mirror', 0xe8f6fa, 3);
    for (let i = 0; i < 15; i++) {
      const a = lerp(-0.5, PI + 0.5, i / 14),
        L = 0.2 + 0.16 * hsh(i, 2);
      G.geo(
        'mirror',
        new T.CylinderGeometry(0.0, 0.03, L, 4),
        [Math.cos(a) * (0.17 + L / 2), 1.62 + Math.sin(a) * (0.17 + L / 2), -0.1],
        0xeafcff,
        { rz: a - PI / 2, s: [1, 1, 0.25], bone: 'Spine2' }
      );
    }
    for (let i = 0; i < 26; i++) {
      const x = (hsh(i, 4) - 0.5) * 0.34,
        y = 0.25 + 0.95 * hsh(i, 6),
        p = G.front(x, y, 0.008, i % 3 === 0);
      G.geo('mirror', new T.CylinderGeometry(0, 0.022, 0.075, 4), [p.x, p.y, p.z], 0xe8f6fa, {
        rz: hsh(i, 8) * 6,
        s: [1, 1, 0.2]
      });
    }
  }
  if (t === 'marrow') {
    for (let i = 0; i < 6; i++) {
      const y = 1.385 - i * 0.052;
      for (const s of [-1, 1]) {
        const p = G.loop(
          [0, y, 0],
          [s * 0.16, 1, -0.26],
          26,
          0.018,
          s > 0 ? 0.13 : -0.13 - 2.5,
          s > 0 ? 2.63 : -0.13
        );
        G.strip('bone', p, 0.024, 0xe2d4b2, { th: 0.018 });
      }
    }
    for (let i = 0; i < 9; i++) {
      const p = G.front(0, 1.4 - i * 0.042, 0.022);
      G.geo('bone', new T.SphereGeometry(0.021, 9, 7), [0, p.y, p.z], 0xdccda8, { s: [1, 0.8, 0.8] });
      const q = G.front(0, 1.47 - i * 0.055, 0.02, true);
      G.geo('bone', new T.ConeGeometry(0.017, 0.085, 7), [0, q.y, q.z - 0.02], 0xdccda8, { rx: -1.9 });
    }
    for (const s of [-1, 1]) {
      let P = new V3(s * 0.1, 1.8, 0.02),
        d = new V3(s * 0.9, 0.35, -0.1).normalize();
      for (let i = 0; i < 12; i++) {
        const l = 0.052,
          q = P.clone().addScaledVector(d, l),
          m = P.clone().add(q).multiplyScalar(0.5);
        G.geo(
          'bone',
          new T.CylinderGeometry(0.031 * (1 - i / 12.5), 0.031 * (1 - (i - 1) / 12.5), l * 1.15, 9),
          m.toArray(),
          i % 2 ? 0xcdbb94 : 0xe0d2ae,
          { q: toQ(P.toArray(), q.toArray()), bone: 'Head' }
        );
        P = q;
        d.add(new V3(-s * 0.05, 0.16, 0.1)).normalize();
      }
    }
  }
  if (t === 'meridian') {
    for (const s of [-1, 1]) G.stole(s * 0.085, 1.33, 0.24, 0.1, 0xf0e2c0, go);
    spikes(27, 0.23, 0.36, go, 1.62, -0.09, -0.5, PI + 0.5);
    spikes(21, 0.19, 0.15, 0xffe0a0, 1.66, -0.06, -0.3, PI + 0.3);
    paul('metal', go, 4);
    const p = G.loop([0, 1.41, 0.01], [0, 0.93, -0.36], 48, 0.014);
    G.strip('metal', p, 0.085, go, { th: 0.01 });
    G.strip('metal', G.loop([0, 1.05, 0], [0, 1, 0], 56, 0.018), 0.075, go, { th: 0.01 });
  }
  if (v >= 10) paul('metal', go, 3);
  return (GEAR[key] = G.done());
}
const MASKS = () =>
  MASKS.l ||
  (MASKS.l = (() => {
    const X = AS.t.metal,
      m = o =>
        new T.MeshStandardMaterial({
          normalMap: X.nor,
          normalScale: new T.Vector2(0.5, 0.5),
          envMapIntensity: 1.15,
          ...o
        });
    return {
      gold: null,
      bronze: m({ color: 0xa87a44, metalness: 1, roughness: 0.46 }),
      iron: m({ color: 0x4c4a4c, metalness: 1, roughness: 0.5 }),
      plaster: m({
        color: 0xd2c4a8,
        metalness: 0,
        roughness: 0.82,
        map: AS.t.adobe.map,
        normalMap: AS.t.adobe.nor
      }),
      copper: m({ color: 0x6f9a86, metalness: 0.55, roughness: 0.6 })
    };
  })());
