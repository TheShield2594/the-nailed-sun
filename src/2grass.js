/* ---------- dry grass, out to where it blurs ---------- */
// one mask decides both where it grows and how the ground under it is coloured
const gMask = (x, z) => {
  const m = fbm(x * 0.0125, z * 0.0125, 3, 0, 61),
    q = fbm(x * 0.055, z * 0.055, 2, 0, 62);
  return ss(0.4, 0.56, m * 0.74 + q * 0.26);
};
const gFree = (x, z) => {
  let f = ss(3.2, 8, roadD(x, z)[0]);
  for (const s of SL) {
    const d = Math.hypot(x - s.x, z - s.z),
      r = s === SITES.town ? 66 : s.r * 0.62;
    f *= ss(r * 0.8, r * 1.12, d);
    if (f <= 0) return 0;
  }
  for (const m of MESA) {
    const d = Math.hypot(x - m.x, z - m.z);
    if (d < m.a + 4) f *= m.id === 'table' ? ss(10, 16, d) : 0.55;
  }
  return f * ss(2, 5, wayD(x, z) + 1);
};
const GT_ = 24,
  GF = { m: new Map(), n: 0 };
let gG = [],
  gMt = null;
function bladeG(n, seg, w0, seed) {
  const p = [],
    nn = [],
    c = [],
    ix = [],
    r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU,
      l = 0.42 + r() * 0.55,
      d = 0.1 + r() * 0.36,
      w = w0 * (0.7 + r() * 0.6),
      x = (r() - 0.5) * 0.5,
      z = (r() - 0.5) * 0.5,
      ex = Math.cos(a) * d,
      ez = Math.sin(a) * d,
      fa = r() * TAU,
      px = Math.cos(fa) * w,
      pz = Math.sin(fa) * w,
      b = p.length / 3,
      tn = 0.75 + r() * 0.5,
      head = r() < 0.4;
    for (let k = 0; k <= seg; k++) {
      const t = k / seg,
        q = head && k === seg - 1 ? 1.7 : 1 - t * 0.85,
        y = l * (t - 0.18 * t * t);
      for (const s of k === seg ? [0] : [-1, 1]) {
        p.push(x + ex * t * t + px * s * q, y, z + ez * t * t + pz * s * q);
        nn.push(Math.cos(a) * 0.35, 0.88, Math.sin(a) * 0.35);
        const v = lerp(0.3, 1.18, Math.pow(t, 0.8)) * tn;
        c.push(v * 1.02, v * (0.98 - 0.1 * (1 - t)), v * (0.8 + 0.2 * t * 0.6));
      }
    }
    for (let k = 0; k < seg; k++) {
      const o = b + k * 2;
      if (k < seg - 1) ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
      else ix.push(o, o + 1, o + 2);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setIndex(ix);
  return g;
}
function grassInit() {
  gG = [bladeG(22, 3, 0.0125, 5), bladeG(13, 2, 0.026, 6), bladeG(8, 1, 0.06, 7)];
  gMt = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 1,
    envMapIntensity: 0.55
  });
  gMt.sway = 0.3;
}
function gTile(I, J) {
  const k = I + ',' + J;
  let t = GF.m.get(k);
  if (t !== undefined) return t;
  const r = rng((I * 7349 + J * 9151) | 0),
    A = [],
    C_ = [],
    x0 = I * GT_,
    z0 = J * GT_;
  const N = 1050,
    m = new T.Matrix4(),
    q = new T.Quaternion(),
    e = new T.Euler();
  for (let i = 0; i < N; i++) {
    const x = x0 + r() * GT_,
      z = z0 + r() * GT_,
      a = r(),
      b = r(),
      c = r();
    if (Math.hypot(x, z) > 352) continue;
    const d = gMask(x, z);
    if (a > d * 1.05 || a > gFree(x, z)) continue;
    const gx = H(x + 0.6, z) - H(x - 0.6, z),
      gz = H(x, z + 0.6) - H(x, z - 0.6);
    if (gx * gx + gz * gz > 0.9) continue;
    const y = H(x, z);
    if (roofAt(x, z) > y + 0.5) continue;
    const s = (0.62 + 0.75 * b) * (0.55 + 0.45 * d);
    m.compose(
      new V3(x, y - 0.03, z),
      q.setFromEuler(e.set(gz * 0.4, c * TAU, -gx * 0.4)),
      new V3(s * 1.15, s * (0.8 + 0.5 * c), s * 1.15)
    );
    A.push(...m.elements);
    const h = fbm(x * 0.03 + 9, z * 0.03, 2, 0, 63);
    C_.push(
      lerp(0.62, 0.86, h) * (0.8 + 0.35 * c),
      lerp(0.47, 0.6, h) * (0.8 + 0.35 * c),
      lerp(0.21, 0.27, h) * (0.8 + 0.35 * c)
    );
  }
  if (!A.length) {
    GF.m.set(k, null);
    return null;
  }
  const n = A.length / 16,
    M = [];
  const mat = new T.InstancedBufferAttribute(new Float32Array(A), 16),
    cl = new T.InstancedBufferAttribute(new Float32Array(C_), 3);
  for (let l = 0; l < 3; l++) {
    const o = new T.InstancedMesh(gG[l], gMt, 1);
    o.instanceMatrix = mat;
    o.instanceColor = cl;
    o.userData.n = [n, (n * 0.55) | 0, (n * 0.3) | 0][l];
    o.count = o.userData.n;
    o.boundingSphere = new T.Sphere(
      new V3(x0 + GT_ / 2, H(x0 + GT_ / 2, z0 + GT_ / 2), z0 + GT_ / 2),
      GT_ * 0.85
    );
    o.receiveShadow = l < 2;
    o.castShadow = l === 0;
    o.visible = false;
    o.userData.nosky = 1;
    o.matrixAutoUpdate = false;
    scene.add(o);
    M.push(o);
  }
  t = { M, x: x0 + GT_ / 2, z: z0 + GT_ / 2, l: -1 };
  GF.m.set(k, t);
  return t;
}
let gx_ = 1e9,
  gz_ = 1e9,
  gQ = [];
const GDIST = { low: TST ? 120 : 55, medium: 95, high: 140, ultra: 190 };
function updGrass() {
  if (!gMt) return;
  const c = cam.position;
  if (UG) {
    if (!GF.off) {
      GF.off = 1;
      for (const t of GF.m.values()) if (t) t.M.forEach(m => (m.visible = false));
      gx_ = 1e9;
    }
    return;
  }
  GF.off = 0;
  const D = GDIST[QN] || 120,
    mv = Math.hypot(c.x - gx_, c.z - gz_) > 4 || GF.q !== QN;
  if (mv) {
    gx_ = c.x;
    gz_ = c.z;
    GF.q = QN;
    const I = Math.floor(c.x / GT_),
      J = Math.floor(c.z / GT_),
      n = Math.ceil(D / GT_);
    gQ = [];
    const want = new Set();
    for (let i = -n; i <= n; i++)
      for (let j = -n; j <= n; j++) {
        const x = (I + i + 0.5) * GT_,
          z = (J + j + 0.5) * GT_,
          d = Math.hypot(x - c.x, z - c.z);
        if (d > D) continue;
        const k = I + i + ',' + (J + j);
        want.add(k);
        const t = GF.m.get(k);
        if (t === undefined) gQ.push([d, I + i, J + j]);
        else if (t) gLod(t, d);
      }
    for (const [k, t] of GF.m)
      if (t && t.l >= 0 && !want.has(k)) {
        t.l = -1;
        t.M.forEach(m => (m.visible = false));
      }
    gQ.sort((a, b) => a[0] - b[0]);
    if (GF.m.size > 420)
      for (const [k, t] of GF.m)
        if (!want.has(k)) {
          if (t) t.M.forEach(m => scene.remove(m));
          GF.m.delete(k);
        }
  }
  const t0 = performance.now();
  while (gQ.length && performance.now() - t0 < (GF.all ? 1e9 : 2.2)) {
    const [d, i, j] = gQ.shift(),
      t = gTile(i, j);
    if (t) gLod(t, d);
  }
}
function gLod(t, d) {
  const l = d < 30 ? 0 : d < 72 ? 1 : 2;
  if (t.l === l) return;
  t.l = l;
  const k = { low: 0.4, medium: 0.65, high: 1, ultra: 1 }[QN] || 1;
  t.M.forEach((m, i) => {
    m.visible = i === l;
    m.count = (m.userData.n * k) | 0;
  });
}
