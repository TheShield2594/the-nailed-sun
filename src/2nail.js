/* ---------- the great nails, and the floor under the greatest ----------
   Forged by hand: square in the shank with the corners knocked off, dented all over, spread at the head where
   it was struck, and rusting where water runs. k is how thick, h how tall against the nail at the station */
const NLH = 13.9,
  // height, half width, and how round it is there: 0 square, 1 round
  NLP = [
    [0, 0.03, 0],
    [0.6, 0.09, 0],
    [6, 0.46, 0],
    [8, 0.57, 0],
    [12.05, 0.58, 0],
    [12.25, 0.7, 0.3],
    [12.45, 1.32, 0.8],
    [12.75, 1.56, 0.95],
    [13.15, 1.62, 0.95],
    [13.45, 1.45, 0.9],
    [13.72, 1.02, 0.95],
    [13.86, 0.55, 1],
    [13.9, 0, 1]
  ],
  NLB = [8.2, 11.8]; // the two gold bands
function nailAt(y) {
  let i = 1;
  while (i < NLP.length - 1 && NLP[i][0] < y) i++;
  const [a, b] = [NLP[i - 1], NLP[i]],
    t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1);
  return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
// dents that go round and meet themselves: two flat patterns, one seen from the front and one from the side
const nailN = (x, y, z, s) => (pn(x, y, 0, s) + pn(z + 31, y, 0, s + 40) - 1) * 0.75;
// how far out the surface is in one direction
function nailR(y, a, k, h, dent = 1) {
  const [w, o] = nailAt(y),
    p = lerp(6, 2, o),
    c = Math.abs(Math.cos(a)),
    s = Math.abs(Math.sin(a)),
    r = w / Math.pow(Math.pow(c, p) + Math.pow(s, p), 1 / p),
    x = Math.cos(a),
    z = Math.sin(a),
    // hammer marks are as big as a hammer, however big the nail
    d = nailN(x * 2.2 * k + 7, y * 1.1 * h, z * 2.2 * k, 61),
    e = nailN(x * 5 * k, y * 2.6 * h, z * 5 * k + 3, 62);
  return Math.max(0, r + (dent * Math.min(w, 0.5) * (0.2 * d + 0.1 * e)) / Math.sqrt(k));
}
function nailMesh(k = 1, h = 1, seg = 48) {
  const G = new T.Group(),
    ys = [],
    rows = Math.round(70 * Math.sqrt(h)),
    tile = Math.pow(k, 0.7);
  for (let i = 0; i <= rows; i++) ys.push((12.05 * i) / rows);
  for (const y of [
    12.15, 12.25, 12.35, 12.45, 12.6, 12.75, 12.95, 13.15, 13.3, 13.45, 13.6, 13.72, 13.8, 13.86, 13.9
  ])
    ys.push(y);
  const skin = (Y, out, col) => {
    const p = [],
      u = [],
      c = [],
      ix = [],
      N = seg + 1,
      q = new T.Color();
    Y.forEach((y, j) => {
      for (let i = 0; i <= seg; i++) {
        const a = ((i % seg) / seg) * TAU, // the last one is the first one again
          r = nailR(y, a, k, h, out ? 0.3 : 1) + out;
        p.push(Math.cos(a) * r * k, y * h, Math.sin(a) * r * k);
        u.push((i / seg) * Math.max(1, Math.round((3.4 * k) / tile)), (y * h) / (1.3 * tile));
        col(q, y, a);
        c.push(q.r, q.g, q.b);
        if (j && i) {
          const b = j * N + i;
          ix.push(b, b - 1 - N, b - 1, b, b - N, b - 1 - N);
        }
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    // no seam where it closes
    const n = g.attributes.normal;
    for (let j = 0; j < Y.length; j++) {
      const a = j * N,
        b = a + seg,
        x = n.getX(a) + n.getX(b),
        y = n.getY(a) + n.getY(b),
        z = n.getZ(a) + n.getZ(b),
        l = Math.hypot(x, y, z) || 1;
      n.setXYZ(a, x / l, y / l, z / l);
      n.setXYZ(b, x / l, y / l, z / l);
    }
    return g;
  };
  const iron = C(0x57525c),
    rust = C(0x7a3f22),
    worn = C(0xa8a4ac),
    m = new T.Mesh(
      skin(ys, 0, (q, y, a) => {
        const f = Math.abs(((a / (PI / 2)) % 1) - 0.5) * 2, // 0 on a corner, 1 in the middle of a side
          s = 0.5 + nailN(Math.cos(a) * 3 * k, y * 0.35 * h, Math.sin(a) * 3 * k, 63),
          // runs down from under the head, and creeps up from the sand
          w = 0.75 * ss(7, 12.2, y) + 0.8 * ss(5.5 / h, 3 / h, y - (3 / h) * 0.6) + 0.25;
        q.copy(iron).multiplyScalar(
          0.75 + 0.5 * (0.5 + nailN(Math.cos(a) * 6 * k, y * 1.4 * h, Math.sin(a) * 6 * k, 64))
        );
        q.lerp(rust, clamp(ss(0.46, 0.68, s) * w, 0, 0.9));
        q.lerp(worn, 0.55 * ss(0.3, 0, f) * ss(0.35, 0.6, s) * (y < 12 ? 1 : 0));
        if (y > 13.4) q.lerp(worn, 0.45 * ss(13.4, 13.8, y)); // where the hammer fell
      }),
      MAT.iron
    );
  m.castShadow = m.receiveShadow = true;
  G.add(m);
  for (const y of NLB) {
    const b = new T.Mesh(
      skin(
        [y - 0.09, y - 0.07, y + 0.07, y + 0.09].map(v => (v - y) / Math.max(1, h * 0.4) + y),
        0.035,
        q => q.setRGB(1, 1, 1)
      ),
      MAT.glow
    );
    G.add(b);
  }
  return G;
}
/* A sundial, laid in stone round the nail that stopped it: rings of slabs, gold in the joints of the hours */
function dialFloor(B, y) {
  B.cyl('rock', 14, 15, 0.42, 0, y - 0.25, 0, 0x4a3e3a, { seg: 40, uv: [22, 22] });
  const slab = (r0, r1, a0, a1, top, col) => {
      const p = [],
        n = [],
        u = [],
        ix = [],
        N = Math.max(2, Math.ceil((a1 - a0) * 6)),
        v = (r, a, h) => [Math.cos(a) * r, h, Math.sin(a) * r],
        quad = (a, b, c, d, nx, ny, nz) => {
          const o = p.length / 3;
          for (const q of [a, b, c, d]) {
            p.push(...q);
            n.push(nx, ny, nz);
            // laid flat over the ground, so it does not run toward the middle
            ny > 0.5 ? u.push(q[0] / 1.9, q[2] / 1.9) : u.push((q[0] + q[2]) / 1.9, q[1] / 1.9);
          }
          ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
        },
        bv = 0.035;
      for (let i = 0; i < N; i++) {
        const s = lerp(a0, a1, i / N),
          e = lerp(a0, a1, (i + 1) / N),
          m = (s + e) / 2,
          c = Math.cos(m),
          w = Math.sin(m);
        quad(v(r0 + bv, s, top), v(r0 + bv, e, top), v(r1 - bv, e, top), v(r1 - bv, s, top), 0, 1, 0);
        // worn edges, in and out
        quad(
          v(r1 - bv, s, top),
          v(r1 - bv, e, top),
          v(r1, e, top - 0.06),
          v(r1, s, top - 0.06),
          c * 0.6,
          0.8,
          w * 0.6
        );
        quad(
          v(r0, s, top - 0.06),
          v(r0, e, top - 0.06),
          v(r0 + bv, e, top),
          v(r0 + bv, s, top),
          -c * 0.6,
          0.8,
          -w * 0.6
        );
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      g.setIndex(ix);
      B.geo('stone', g, 0, 0, 0, col);
    },
    R = [2.2, 3.5, 5, 6.6, 8.4, 10.3, 12.2, 13.9],
    tone = [0xb09c8a, 0xa08a7a, 0xbca894, 0x94806f];
  for (let r = 0; r < R.length - 1; r++) {
    // the hours keep their joints all the way out; the slabs between them are shifted ring by ring
    const per = r < 2 ? 1 : r < 5 ? 2 : 3;
    for (let h = 0; h < 12; h++) {
      const cut = [0];
      for (let i = 1; i < per; i++) cut.push((i + (hsh(r * 12 + h, i) - 0.5) * 0.5) / per);
      cut.push(1);
      for (let i = 0; i < per; i++) {
        const g = 0.025 / R[r + 1],
          e = 0.05 / R[r];
        slab(
          R[r] + 0.03,
          R[r + 1] - 0.03,
          ((h + cut[i]) / 12) * TAU + (i ? g : e),
          ((h + cut[i + 1]) / 12) * TAU - (i < per - 1 ? g : e),
          y - hsh(r * 40 + h * 3 + i, 9) * 0.03,
          C(tone[(hsh(h * 7 + i, r) * 4) | 0])
            .multiplyScalar(1.15 + 0.35 * hsh(h + i * 5, r + 3))
            .getHex()
        );
      }
    }
  }
  // gold in the joints of the hours, longer at the quarters, and one ring
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * TAU,
      r1 = h % 3 ? 10.3 : 12.2,
      r0 = 2.3;
    B.box(
      'gold',
      r1 - r0,
      0.02,
      0.07,
      (Math.cos(a) * (r0 + r1)) / 2,
      y - 0.012,
      (Math.sin(a) * (r0 + r1)) / 2,
      0xffffff,
      {
        ry: -a,
        ...NC
      }
    );
  }
  B.geo('gold', new T.TorusGeometry(10.3, 0.035, 6, 96), 0, y - 0.02, 0, 0xffffff, { rx: PI / 2 });
}
