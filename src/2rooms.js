/* ---------- rooms: every door opens on somebody's life ---------- */
const SRL = [];
// a place to rummage. loot: {coin, tonic, ammo, item:n}
function srch(B, id, label, x, y, z, txt, loot = {}, fn) {
  const p = B ? B.w(x, y, z) : [x, y, z];
  SRL.push(id);
  const u = {
    x: p[0],
    y: p[1],
    z: p[2],
    r: 2.1,
    pr: 1,
    label: () => (P.sr[id] ? null : label),
    use() {
      P.sr[id] = 1;
      SFX.page();
      const at = new V3(p[0], p[1] + 0.35, p[2]),
        got = [];
      for (const k in loot) {
        const n = loot[k];
        if (k === 'coin') {
          P.coin += n;
          SFX.coin();
          got.push(n + ' coin');
        } else if (k === 'tonic') dropItem('tonic', at);
        else if (k === 'ammo') dropAmmo(at);
        else if (give(k, n, 1)) got.push(n + ' ' + ITEMS[k].n.toLowerCase());
        else dropMat(k, n, at);
      }
      if (txt)
        toast(txt + (got.length ? '  (+' + got.join(', +') + ')' : ''), Math.max(4, txt.length * 0.065));
      else if (got.length) toast('+' + got.join(', +'), 2.5);
      gainXP(3);
      fn && fn(at);
      save();
    }
  };
  USE.push(u);
  return u;
}
let ARTM = null,
  RUGM = null;
// eight small paintings, done quickly by someone who had seen a painting
function artTex() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d'),
    r = rng(31);
  for (let i = 0; i < 8; i++) {
    const X = (i % 4) * 256,
      Y = (i >> 2) * 256;
    g.save();
    g.beginPath();
    g.rect(X, Y, 256, 256);
    g.clip();
    g.translate(X, Y);
    const land = i > 3;
    if (land) {
      const G = g.createLinearGradient(0, 0, 0, 256),
        k = [
          ['#7f8f92', '#d9b07a', '#6a4a30'],
          ['#33424e', '#a9685a', '#2c241f'],
          ['#b7a988', '#e2cfa0', '#7a6a48'],
          ['#5b7076', '#b7b59a', '#4d5338']
        ][i - 4];
      G.addColorStop(0, k[0]);
      G.addColorStop(0.6, k[1]);
      G.addColorStop(0.62, k[2]);
      G.addColorStop(1, '#1c1510');
      g.fillStyle = G;
      g.fillRect(0, 0, 256, 256);
      for (let q = 0; q < 4; q++) {
        g.fillStyle = `rgba(${60 - q * 10},${48 - q * 8},${40 - q * 7},${0.45 + 0.15 * q})`;
        g.beginPath();
        g.moveTo(0, 170 + q * 16);
        let h = 0;
        for (let x = 0; x <= 256; x += 16) {
          h = h * 0.6 + (r() - 0.4) * 34;
          g.lineTo(x, 150 + q * 20 - Math.max(0, h));
        }
        g.lineTo(256, 256);
        g.lineTo(0, 256);
        g.fill();
      }
      if (i === 5) {
        g.strokeStyle = '#1a1410';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(130, 176);
        g.lineTo(130, 86);
        g.stroke();
        g.fillStyle = '#cfc2a4';
        g.beginPath();
        g.moveTo(133, 92);
        g.quadraticCurveTo(186, 120, 134, 160);
        g.fill();
        g.beginPath();
        g.moveTo(127, 98);
        g.quadraticCurveTo(88, 128, 126, 160);
        g.fill();
        g.fillStyle = '#241811';
        g.beginPath();
        g.moveTo(84, 172);
        g.quadraticCurveTo(130, 206, 182, 170);
        g.fill();
      } else if (i === 4) {
        g.fillStyle = 'rgba(255,226,160,.9)';
        g.beginPath();
        g.arc(182, 92, 15, 0, 7);
        g.fill();
      } else if (i === 7) {
        for (let q = 0; q < 7; q++) {
          const x = 30 + q * 32 + r() * 14;
          g.strokeStyle = '#2a2a1c';
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(x, 196);
          g.lineTo(x + 4, 120 + r() * 20);
          g.stroke();
          for (let k = 0; k < 26; k++) {
            g.fillStyle = `rgba(${50 + r() * 40},${62 + r() * 40},34,.6)`;
            g.beginPath();
            g.arc(x + (r() - 0.5) * 46, 118 + (r() - 0.5) * 46, 8, 0, 7);
            g.fill();
          }
        }
      }
    } else {
      g.fillStyle = ['#2b211a', '#33291e', '#241f20', '#3a2c20'][i];
      g.fillRect(0, 0, 256, 256);
      const gl = g.createRadialGradient(100, 90, 10, 128, 130, 170);
      gl.addColorStop(0, 'rgba(150,118,80,.55)');
      gl.addColorStop(1, 'rgba(20,14,10,.4)');
      g.fillStyle = gl;
      g.fillRect(0, 0, 256, 256);
      const f = i === 1 || i === 3,
        sk = ['#b98f6d', '#c9a081', '#a57a58', '#c59b7a'][i];
      g.fillStyle = f ? ['#3a4a4c', '#5a2a28'][i >> 1] : '#1c1816';
      g.beginPath();
      g.moveTo(24, 256);
      g.quadraticCurveTo(38, 186, 104, 172);
      g.lineTo(152, 172);
      g.quadraticCurveTo(220, 188, 232, 256);
      g.fill();
      g.fillStyle = f ? '#d9cfb8' : '#cfc6b2';
      g.beginPath();
      g.moveTo(104, 170);
      g.lineTo(128, f ? 196 : 226);
      g.lineTo(152, 170);
      g.fill();
      g.fillStyle = sk;
      g.fillRect(112, 142, 32, 34);
      if (f) {
        g.fillStyle = ['', '#3b2417', '', '#7a6a58'][i];
        g.beginPath();
        g.ellipse(128, 102, 45, 56, 0, 0, 7);
        g.fill();
      }
      g.fillStyle = sk;
      g.beginPath();
      g.ellipse(128, 112, 32, 43, 0, 0, 7);
      g.fill();
      const sh = g.createLinearGradient(96, 0, 164, 0);
      sh.addColorStop(0.35, 'rgba(0,0,0,0)');
      sh.addColorStop(1, 'rgba(40,18,8,.62)');
      g.fillStyle = sh;
      g.beginPath();
      g.ellipse(128, 112, 32, 43, 0, 0, 7);
      g.fill();
      g.fillStyle = ['#2a1a12', '#3b2417', '#8a8074', '#7a6a58'][i];
      g.beginPath();
      g.ellipse(128, 80, 36, f ? 24 : 19, 0, PI, TAU);
      g.fill();
      g.beginPath();
      g.ellipse(128, 80, 36, 8, 0, 0, PI);
      g.fill();
      if (!f) {
        g.beginPath();
        g.ellipse(128, 146, i ? 30 : 17, i ? 22 : 6, 0, 0, 7);
        g.fill();
      }
      for (const q of [-1, 1]) {
        g.fillStyle = 'rgba(20,10,6,.75)';
        g.beginPath();
        g.ellipse(128 + q * 13, 106, 5, 3, 0, 0, 7);
        g.fill();
        g.strokeStyle = 'rgba(30,16,10,.7)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(128 + q * 7, 98);
        g.lineTo(128 + q * 20, 97);
        g.stroke();
      }
      g.strokeStyle = 'rgba(60,26,16,.55)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(129, 108);
      g.lineTo(133, 124);
      g.lineTo(126, 126);
      g.stroke();
      g.beginPath();
      g.moveTo(118, 137);
      g.lineTo(138, 136);
      g.stroke();
    }
    for (let q = 0; q < 900; q++) {
      g.fillStyle = `rgba(${r() < 0.5 ? '255,226,176' : '16,8,4'},${r() * 0.09})`;
      g.fillRect(r() * 256, r() * 256, 4 + r() * 22, 1 + r() * 2);
    }
    for (let q = 0; q < 26; q++) {
      g.strokeStyle = 'rgba(12,7,4,.28)';
      g.lineWidth = 0.7;
      let x = r() * 256,
        y = r() * 256;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) g.lineTo((x += (r() - 0.5) * 36), (y += (r() - 0.5) * 36));
      g.stroke();
    }
    g.restore();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const pic = (B, k, x, y, z, a = 0, s = 1) => {
  if (!ARTM) {
    ARTM = 1;
    MAT.art = new T.MeshStandardMaterial({
      map: artTex(),
      vertexColors: true,
      roughness: 0.62,
      envMapIntensity: 0.7
    });
    MAT.art.grime = 0.35;
  }
  PW(
    B,
    ['fancy_picture_frame_01', 'hanging_picture_frame_01', 'hanging_picture_frame_02'][k],
    x,
    y,
    z,
    a,
    s,
    { sh: false }
  );
  const [w, h, Y, Z] = [
      [0.54, 0.4, 0.231, 0.004],
      [0.515, 0.762, 0.42, 0.006],
      [0.604, 0.354, 0.247, -0.003]
    ][k],
    id =
      k === 1 ? (hsh((x * 7) | 0, (z * 5) | 0) * 4) | 0 : 4 + ((hsh((x * 7) | 0, (z * 5 + k) | 0) * 4) | 0),
    g = new T.PlaneGeometry(w * s, h * s),
    u = g.attributes.uv,
    asp = w / h;
  for (let i = 0; i < 4; i++) {
    let U = u.getX(i),
      V = u.getY(i);
    if (asp < 1) U = 0.5 + (U - 0.5) * asp;
    else V = 0.5 + ((V - 0.5) / asp) * 1.1;
    u.setXY(i, ((id % 4) + U) / 4, 1 - ((id >> 2) + 1 - V) / 2);
  }
  B.at(x, y, z, a, () => B.geo('art', g, 0, Y * s, Z * s + 0.004));
};
// woven rugs: four patterns, all of them walked on
function rugTex() {
  const W = 384,
    Hh_ = 576,
    c = document.createElement('canvas');
  c.width = W * 4;
  c.height = Hh_;
  const g = c.getContext('2d'),
    r = rng(8);
  [
    ['#5a1c18', '#1e2a3a', '#b8945a', '#cdb48a'],
    ['#23343c', '#6a2a1e', '#b99a62', '#c9b896'],
    ['#6a4a28', '#2c1e18', '#a8482c', '#d0b482'],
    ['#4a2230', '#33403a', '#b08a50', '#c8ab84']
  ].forEach((k, q) => {
    g.save();
    g.translate(q * W, 0);
    g.fillStyle = k[0];
    g.fillRect(0, 0, W, Hh_);
    const B = (m, c, w) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.strokeRect(m, m, W - 2 * m, Hh_ - 2 * m);
    };
    B(12, k[1], 22);
    B(28, k[2], 5);
    B(50, k[1], 34);
    B(72, k[2], 5);
    const dia = (x, y, a, b, c, l) => {
      g.beginPath();
      g.moveTo(x, y - b);
      g.lineTo(x + a, y);
      g.lineTo(x, y + b);
      g.lineTo(x - a, y);
      g.closePath();
      if (l) {
        g.strokeStyle = c;
        g.lineWidth = l;
        g.stroke();
      } else {
        g.fillStyle = c;
        g.fill();
      }
    };
    for (let i = 0; i < 13; i++) {
      dia(50, 58 + i * 38.5, 9, 13, k[3]);
      dia(W - 50, 58 + i * 38.5, 9, 13, k[3]);
    }
    for (let i = 1; i < 8; i++) {
      dia(50 + i * 35.5, 50, 12, 9, k[3]);
      dia(50 + i * 35.5, Hh_ - 50, 12, 9, k[3]);
    }
    const cx = W / 2,
      cy = Hh_ / 2;
    if (q % 2) {
      for (const y of [-125, 0, 125]) {
        dia(cx, cy + y, 92, 60, k[1]);
        dia(cx, cy + y, 70, 44, k[2], 6);
        dia(cx, cy + y, 44, 28, k[3]);
        dia(cx, cy + y, 20, 14, k[0]);
      }
    } else {
      dia(cx, cy, 112, 190, k[1]);
      dia(cx, cy, 96, 164, k[2], 7);
      dia(cx, cy, 72, 122, k[0]);
      dia(cx, cy, 56, 96, k[3], 5);
      dia(cx, cy, 32, 54, k[2]);
      dia(cx, cy, 16, 28, k[1]);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          dia(cx + a * 86, cy + b * 170, 24, 34, k[1]);
          dia(cx + a * 86, cy + b * 170, 12, 18, k[2]);
        }
    }
    for (let y = 0; y < Hh_; y += 3) {
      g.fillStyle = `rgba(${y % 2 ? '0,0,0' : '255,230,190'},${0.05 + r() * 0.07})`;
      g.fillRect(0, y, W, 1.5);
    }
    for (let i = 0; i < 22; i++) {
      const x = r() * W,
        y = r() * Hh_,
        R = 30 + r() * 80,
        G = g.createRadialGradient(x, y, 0, x, y, R);
      G.addColorStop(0, `rgba(${r() < 0.6 ? '176,146,104' : '38,24,16'},${0.18 + r() * 0.24})`);
      G.addColorStop(1, 'rgba(120,90,60,0)');
      g.fillStyle = G;
      g.fillRect(x - R, y - R, 2 * R, 2 * R);
    }
    g.restore();
  });
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
let rugN = 0;
const rug = (B, x, y, z, w, d, a = 0, c = 0xffffff) => {
  if (!RUGM) {
    RUGM = 1;
    MAT.rugp = new T.MeshStandardMaterial({
      map: rugTex(),
      vertexColors: true,
      normalMap: AS.t.linen.nor,
      roughness: 1,
      envMapIntensity: 0.4
    });
    MAT.rugp.grime = 0.55;
  }
  const q = rugN++ % 4,
    tall = d >= w,
    g = new T.PlaneGeometry(1, 1, 10, 10).rotateX(-PI / 2),
    P_ = g.attributes.position,
    u = g.attributes.uv;
  for (let i = 0; i < P_.count; i++) {
    const U = u.getX(i),
      V = u.getY(i),
      E = Math.max(Math.abs(U - 0.5), Math.abs(V - 0.5)) * 2;
    P_.setY(
      i,
      0.01 +
        0.012 * Math.sin(U * 9 + q) * Math.sin(V * 7 + q * 2) * (E > 0.5 ? 1 : 0.3) +
        (E > 0.98 && hsh(i, q) < 0.3 ? 0.03 : 0)
    );
    u.setXY(i, (q + (tall ? U : V)) / 4, tall ? V : U);
  }
  g.computeVertexNormals();
  B.at(x, y, z, a, () => {
    B.geo('rugp', g, 0, 0.028, 0, c, { sx: w, sz: d });
    for (const s of [-1, 1])
      for (let i = 0; i < 14; i++)
        tall
          ? B.box(
              'cloth',
              0.012,
              0.004,
              0.09,
              (i / 13 - 0.5) * w * 0.96,
              0.03,
              s * (d / 2 + 0.04),
              0xb8a47c,
              { col: false, ry: (hsh(i, q) - 0.5) * 0.6 }
            )
          : B.box(
              'cloth',
              0.09,
              0.004,
              0.012,
              s * (w / 2 + 0.04),
              0.03,
              (i / 13 - 0.5) * d * 0.96,
              0xb8a47c,
              { col: false, ry: (hsh(i, q) - 0.5) * 0.6 }
            );
  });
};
/* swing doors: they give when anyone walks through, and flap to a stop */
const BATS = [];
function mkBat(B, x, y, z) {
  for (const s of [-1, 1]) {
    const g = new T.Group(),
      p = B.w(x + s * 0.655, y + 0.62, z);
    g.position.set(...p);
    g.rotation.y = B.a;
    const q = new T.Group();
    for (const [ge, m] of propParts(KT('bat'))) {
      const o = new T.Mesh(ge, m);
      o.position.x = -s * 0.327;
      o.scale.set(s * 1.14, 1.12, 1.1);
      if (s < 0) {
        o.material = m.clone();
        o.material.side = T.DoubleSide;
      }
      o.castShadow = o.receiveShadow = true;
      q.add(o);
    }
    g.add(q);
    scene.add(g);
    BATS.push({
      q,
      s,
      x: p[0],
      z: p[2],
      cx: B.w(x, y, z)[0],
      cz: B.w(x, y, z)[2],
      n: [Math.sin(B.a), Math.cos(B.a)],
      a: 0,
      v: 0
    });
  }
}
function updBats(dt) {
  for (const b of BATS) {
    const near = Math.hypot(P.p.x - b.cx, P.p.z - b.cz);
    if (near > 45) continue;
    let tg = 0;
    const hit = p => {
      const dx = p.x - b.cx,
        dz = p.z - b.cz,
        f = dx * b.n[0] + dz * b.n[1],
        l = Math.hypot(dx, dz);
      if (l < 1.05) {
        if (!b.side) b.side = f > 0 ? -1 : 1;
        tg = b.side * 1.35 * (1 - ss(0.75, 1.05, l));
      }
    };
    hit(P.p);
    for (const n of TF) if (n.g.visible) hit(n.p);
    for (const e of E) if (!e.dead) hit(e.p);
    if (!tg) b.side = 0;
    const w0 = Math.abs(b.v);
    b.v += ((tg - b.a) * (tg ? 95 : 34) - b.v * (tg ? 13 : 2.1)) * Math.min(dt, 0.04);
    b.a += b.v * Math.min(dt, 0.04);
    b.q.rotation.y = b.s * b.a;
    if (tg && !b.on && near < 14) {
      b.on = 1;
      SFX.creak({ x: b.cx, y: P.p.y, z: b.cz });
    }
    if (!tg) b.on = 0;
  }
}
const solid = (B, n, x, y, z, a, s, hx, hz, hy = 0.5) => {
  PW(B, n, x, y, z, a, s);
  B.col(x, y + hy, z, hx, hy, hz, { ry: a, sh: false });
};
function litter(B, w, d, y, seed, o = {}) {
  const r = rng(seed * 91 + 7),
    n = Math.round(w * d * 0.34 * (o.k || 1));
  for (let i = 0; i < n; i++) {
    const edge = r() < 0.6,
      sx = r() < 0.5 ? -1 : 1,
      sz = r() < 0.5 ? -1 : 1;
    let x = (r() - 0.5) * (w - 0.7),
      z = (r() - 0.5) * (d - 0.7);
    if (edge) {
      if (r() < 0.5) x = sx * (w / 2 - 0.25 - r() * 0.5);
      else z = sz * (d / 2 - 0.25 - r() * 0.5);
    }
    const k = r(),
      a = r() * TAU;
    if (k < 0.34)
      B.box(
        'bone',
        0.15 + r() * 0.09,
        0.003,
        0.21 + r() * 0.08,
        x,
        y + 0.024 + r() * 0.004,
        z,
        [0xcdbb90, 0xb8a578, 0xd8cba8][(r() * 3) | 0],
        { col: false, ry: a, rx: (r() - 0.5) * 0.08 }
      );
    else if (k < 0.52)
      B.box('wood', 0.07 + r() * 0.06, 0.025, 0.3 + r() * 0.7, x, y + 0.035, z, 0x7a6a58, {
        col: false,
        ry: a,
        rz: (r() - 0.5) * 0.1,
        rot: 0
      });
    else if (k < 0.7)
      PW(B, 'namaqualand_stones_01#' + ((r() * 5) | 0), x, y + 0.015, z, a, 0.8 + r() * 0.8, { sh: false });
    else if (k < 0.82)
      B.box('pane', 0.05 + r() * 0.08, 0.004, 0.04 + r() * 0.07, x, y + 0.024, z, 0xffffff, {
        col: false,
        ry: a
      });
    else
      B.geo('mound', moundG, x, y - 0.03, z, 0xb4a898, {
        sx: 0.25 + r() * 0.45,
        sy: 0.1 + r() * 0.14,
        sz: 0.25 + r() * 0.4,
        ry: a
      });
  }
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1]
  ])
    if (r() < 0.75)
      B.geo('mound', moundG, x * (w / 2 - 0.3), y - 0.04, z * (d / 2 - 0.3), 0xb8ac9c, {
        sx: 0.7 + r() * 0.6,
        sy: 0.35 + r() * 0.5,
        sz: 0.7 + r() * 0.6
      });
}
// boards, wallpaper or plaster on the inside faces, cut round the windows
function lining(B, o, w, d, fy, h, top, ops) {
  const L = o.lin,
    hw = w / 2 - 0.092,
    hd = d / 2 - 0.092,
    m = L.m || 'paper',
    c = L.c || 0xffffff,
    wc = L.w || 0x7a5a3e,
    ws = L.ws === undefined ? 0.95 : L.ws,
    put_ = (ax, f, p, q, y1, y2, mm, cc, t) => {
      if (q - p < 0.03 || y2 - y1 < 0.03) return;
      const u = (p + q) / 2,
        v = (y1 + y2) / 2;
      ax === 'x'
        ? B.box(mm, q - p, y2 - y1, t, u, fy + v, f, cc, {
            col: false,
            uv: L.uv || 0.45,
            rot: mm === 'wood' ? 0 : undefined
          })
        : B.box(mm, t, y2 - y1, q - p, f, fy + v, u, cc, {
            col: false,
            uv: L.uv || 0.45,
            rot: mm === 'wood' ? 0 : undefined
          });
    };
  for (const [ax, f, a, b, op, Y0 = 0.02, Y1 = top] of [
    ...(o.up
      ? [
          ['x', hd, -hw, hw, ops[0], 0.02, h],
          ['x', hd, -hw, hw, ops[3], h, top]
        ]
      : [['x', hd, -hw, hw, ops[0]]]),
    ['x', -hd, -hw, hw, ops[1]],
    ['z', -hw, -hd, hd, ops[2]],
    ['z', hw, -hd, hd, ops[2]]
  ]) {
    const s = -Math.sign(f);
    let k = a;
    const seg = (p, q, y1, y2) => {
      if (ws && y1 < ws) {
        put_(ax, f + s * 0.008, p, q, y1, Math.min(ws, y2), 'wood', wc, 0.03);
        if (y2 > ws) put_(ax, f, p, q, ws, y2, m, c, 0.02);
      } else put_(ax, f, p, q, y1, y2, m, c, 0.02);
    };
    for (const v of [...op].sort((p, q) => p.p - q.p)) {
      const l = v.p - v.w / 2 - 0.05,
        r = v.p + v.w / 2 + 0.05;
      seg(k, l, Y0, Y1);
      seg(l, r, Y0, (v.a || 0) - 0.05);
      seg(l, r, v.b + 0.05, Y1);
      k = r;
    }
    seg(k, b, Y0, Y1);
    if (ws && Y0 < ws) {
      let k = a;
      const rail = (p, q) => {
        if (q - p > 0.05)
          ax === 'x'
            ? B.box('wood', q - p, 0.07, 0.06, (p + q) / 2, fy + ws, f + s * 0.02, wc, { col: false, rot: 1 })
            : B.box('wood', 0.06, 0.07, q - p, f + s * 0.02, fy + ws, (p + q) / 2, wc, {
                col: false,
                rot: 1
              });
      };
      for (const v of [...op].sort((p, q) => p.p - q.p)) {
        rail(k, v.p - v.w / 2 - 0.05);
        k = v.p + v.w / 2 + 0.05;
      }
      rail(k, b);
    }
  }
}
/* furniture that did not come in a box */
Object.assign(F, {
  piano(B, x, y, z, a) {
    B.at(x, y, z, a, () => {
      const c = 0x4a2a1a;
      B.box('wood', 1.62, 1.28, 0.36, 0, 0.64, -0.18, c, { rot: 0 });
      B.box('wood', 1.62, 0.12, 0.36, 0, 0.66, 0.16, c, { col: false, rot: 1 });
      B.box('wood', 1.7, 0.05, 0.46, 0, 1.3, -0.16, c, { col: false, rot: 1 });
      for (const s of [-1, 1]) {
        B.box('wood', 0.09, 0.66, 0.4, s * 0.77, 0.33, 0.16, c, { col: false });
        B.box('wood', 0.09, 0.13, 0.38, s * 0.77, 0.76, 0.16, c, { col: false });
      }
      B.box('bone', 1.4, 0.022, 0.17, 0, 0.735, 0.235, 0xe8dcc0, { col: false });
      for (let i = 0; i < 51; i++) {
        if (i > 0)
          B.box('plain', 0.0025, 0.024, 0.17, -0.7 + (i * 1.4) / 51, 0.735, 0.236, 0x2a221a, { col: false });
        if ([0, 1, 3, 4, 5].includes(i % 7))
          B.box('plain', 0.014, 0.02, 0.1, -0.7 + ((i + 1) * 1.4) / 51, 0.755, 0.2, 0x120d0a, { col: false });
      }
      B.box('wood', 1.1, 0.3, 0.02, 0, 1.0, 0.02, 0x6a3e24, { col: false, rx: -0.1, rot: 1 });
      B.box('bone', 0.24, 0.32, 0.004, -0.13, 1.03, 0.045, 0xd8c8a0, { col: false, rx: -0.12 });
      B.box('bone', 0.24, 0.32, 0.004, 0.13, 1.03, 0.045, 0xd0bf96, { col: false, rx: -0.12 });
      for (const s of [-1, 1]) {
        B.box('gold', 0.02, 0.02, 0.1, s * 0.6, 1.12, 0.05, 0xffffff, { col: false });
        candle(B, s * 0.6, 1.13, 0.1, 0.8);
      }
      for (const s of [-0.08, 0.08]) B.box('gold', 0.05, 0.012, 0.12, s, 0.06, 0.1, 0xffffff, { col: false });
      PW(B, 'mantel_clock_01', 0.45, 1.325, -0.18, 0, 1);
    });
    B.at(x, y, z, a, () => PW(B, 'folding_wooden_stool', 0, 0, 0.82, 0.1, 1.05));
  },
  desk(B, x, y, z, a, w = 1.5, d = 0.7) {
    B.at(x, y, z, a, () => {
      const c = 0x6a4228;
      B.box('wood', w, 0.05, d, 0, 0.77, 0, c, { rot: 1 });
      B.col(0, 0.4, 0, w / 2, 0.4, d / 2, { sh: false });
      for (const s of [-1, 1]) {
        B.box('wood', 0.38, 0.72, d - 0.08, s * (w / 2 - 0.21), 0.37, 0, c, { col: false, rot: 1 });
        for (let i = 0; i < 3; i++) {
          B.box('wood', 0.33, 0.2, 0.02, s * (w / 2 - 0.21), 0.16 + i * 0.23, d / 2 - 0.03, 0x7d5032, {
            col: false,
            rot: 1
          });
          B.geo('gold', SPH, s * (w / 2 - 0.21), 0.16 + i * 0.23, d / 2 - 0.01, 0xffffff, { s: 0.016 });
        }
      }
      B.box('leather', w * 0.6, 0.006, d * 0.6, 0, 0.798, 0, 0x3a4a36, { col: false });
    });
  },
  bottles(B, x, y, z, n, w, d = 0.18) {
    for (let i = 0; i < n; i++)
      PW(
        B,
        'wine_bottles_01#' + ((BR() * 4) | 0),
        x + (BR() - 0.5) * w,
        y,
        z + (BR() - 0.5) * d,
        BR() * 6,
        0.82,
        { sh: false }
      );
  },
  crates(B, x, y, z, a) {
    B.at(x, y, z, a, () => {
      PW(B, 'old_military_crate', 0, 0, 0, 0, 0.8);
      PW(B, 'old_military_crate', 0.05, 0.24, 0.03, 0.08, 0.8);
      B.col(0, 0.25, 0, 0.72, 0.25, 0.4);
    });
  },
  cards(B, x, y, z) {
    for (let i = 0; i < 9; i++)
      B.box(
        'bone',
        0.062,
        0.0025,
        0.09,
        x + (hsh(i, (x * 9) | 0) - 0.5) * 0.6,
        y + 0.003 * i * 0.2,
        z + (hsh(i + 5, (z * 9) | 0) - 0.5) * 0.6,
        i % 3 ? 0xe8dcc4 : 0x8a2a20,
        { col: false, ry: hsh(i, 3) * 6 }
      );
    for (let i = 0; i < 7; i++)
      B.cyl(
        'gold',
        0.02,
        0.02,
        0.004 + 0.004 * (i % 3),
        x + (hsh(i, 7) - 0.5) * 0.3,
        y + 0.004,
        z + (hsh(i, 9) - 0.5) * 0.3,
        0xffffff,
        { seg: 12 }
      );
  }
});
const ROOM = {
  saloon(B, y) {
    for (let i = 0; i < 5; i++) PW(B, KT('bar'), -5.84 + i * 1.42, y, -3.6, 0, [1.003, 1, 1]);
    B.col(-3, y + 0.52, -3.6, 3.55, 0.52, 0.34);
    PW(B, KT('shelf'), -2.6, y, -6.12, 0, [1, 1.05, 1]);
    for (const s of [-1, 1]) PW(B, KT('shelfS'), -2.6 + s * 1.79, y, -6.12, 0, [1, 1.05, 1]);
    B.col(-2.6, y + 1, -6.12, 2.35, 1.05, 0.26);
    for (const h of [1.12, 1.52])
      B.box('wood', 2.1, 0.035, 0.2, -2.6, y + h, -6.14, 0x4a2e1e, { col: false, rot: 1 });
    for (const h of [0.7, 1.14, 1.54])
      for (let i = 0; i < 12; i++)
        if (hsh(i, (h * 50) | 0) > 0.18)
          PW(
            B,
            hsh(i, (h * 31) | 0) < 0.35
              ? KT('rd')
              : hsh(i, (h * 31) | 0) < 0.6
                ? KT('sq')
                : 'wine_bottles_01#' + (i % 4),
            -3.55 + i * 0.175,
            y + h,
            -6.1 + hsh(i, (h * 7) | 0) * 0.06,
            i,
            hsh(i, (h * 31) | 0) < 0.6 ? 1 : 0.8,
            { sh: false }
          );
    for (const s of [-1, 1])
      for (const h of [0.62, 1.01, 1.42])
        for (let i = 0; i < 4; i++)
          if (hsh(i + s * 3, (h * 20) | 0) > 0.3)
            PW(B, i % 2 ? KT('rd') : KT('sq'), -2.6 + s * 1.79 - 0.33 + i * 0.22, y + h * 1.05, -6.08, i, 1, {
              sh: false
            });
    for (const [x, k] of [
      [-5.9, 1],
      [-0.2, 1]
    ])
      (PW(B, KT('lamp'), x, y + 1.045, -3.55, k, 0.9),
        B.geo('glow', SPH, x, y + 1.3, -3.55, 0xffffff, { sx: 0.025, sy: 0.045, sz: 0.025 }));
    rug(B, -1.6, y, 1.6, 3.4, 2.4, 0.08);
    const T3 = [
      [-4.6, 1.2],
      [-0.8, 2.7],
      [2.6, -0.4]
    ];
    for (const [x, z] of T3) {
      F.table(B, x, y, z, 0.7);
      for (let i = 0; i < 3; i++)
        F.chair(B, x + Math.sin(i * 2.1 + x) * 1.05, y, z + Math.cos(i * 2.1 + x) * 1.05, i * 2.1 + x + PI);
    }
    F.cards(B, -0.8, y + 0.86, 2.7);
    F.bottles(B, -4.6, y + 0.86, 1.2, 3, 0.5, 0.5);
    PW(B, 'brass_goblets', 2.6, y + 0.86, -0.4, 0.6, 1);
    PW(B, 'brass_goblets', -4.4, y + 1.065, -3.5, 0.2, 1);
    PW(B, 'wooden_bowl_01', 0.1, y + 1.065, -3.6, 0, 1);
    PW(B, 'vintage_grandfather_clock_01', 6.6, y, -2, -PI / 2, 1);
    PW(B, 'barrel_stove', -6.6, y, 4.1, PI / 2, 1.05);
    B.cyl('iron', 0.07, 0.07, 2.7, -6.6, y + 2.2, 4.1, 0x6a5a4c);
    PW(B, 'ArmChair_01', -5.4, y, 5.2, 2.5, 1);
    PW(B, 'Rockingchair_01', -4.9, y, 3.7, -1.9, 1);
    F.piano(B, 3.6, y, -5.86, 0);
    PW(B, 'dartboard', -7.36, y + 1.75, 0.6, PI / 2, 1);
    for (let i = 0; i < 3; i++)
      B.cyl('gold', 0.004, 0.004, 0.1, -7.29, y + 1.68 + i * 0.08, 0.5 + i * 0.09, 0xffffff, {
        rz: PI / 2,
        seg: 6
      });
    pic(B, 1, 1.6, y + 1.5, -6.36, 0, 1);
    PW(B, KT('land'), 5.4, y + 1.55, -6.37, 0, 1.15, { sh: false });
    PW(B, KT('port'), -7.37, y + 1.45, 2.9, PI / 2, 1, { sh: false });
    PW(B, KT('want'), 1.75, y + 1.35, 6.37, PI, 1, { sh: false });
    PW(B, 'horse_head', -2.3, y + 2.35, -6.2, 0, 1.1);
    for (let i = 0; i < 5; i++) PW(B, KT('stool'), -5.6 + i * 1.28, y, -2.82 + hsh(i, 2) * 0.2, i, 1);
    PW(B, 'wooden_bucket_01', -6.8, y, -2.4, 1, 1);
    F.barrel(B, -6.9, y, -5.6);
    F.barrel(B, -6.2, y, -5.9);
    // upstairs: two rooms
    const u = y + 3.6;
    B.box('siding', 0.1, 2.7, 2.9, -0.4, u + 1.35, -5.0, 0x9a7a5a, {});
    B.box('siding', 0.1, 2.7, 2.9, -6.0, u + 1.35, -5.0, 0x9a7a5a, {});
    F.bed(B, -3.6, u, -5, 0);
    PW(B, 'ClassicNightstand_01', -2.7, u, -5.9, 0, 0.9);
    PW(B, 'throw_pillows_01', -3.7, u + 0.75, -5.6, 0.2, 0.6);
    rug(B, -2.3, u, -4.2, 1.6, 1.1, 0.1, 0xc8b8b8);
    PW(B, 'GothicBed_01', 2.6, u, -5.1, 0, 0.95);
    B.col(2.6, u + 0.4, -5.1, 0.72, 0.4, 1);
    PW(B, 'ornate_mirror_01', 4.6, u + 1.2, -6.36, 0, 1.1);
    PW(B, 'antique_ceramic_vase_01', 1.3, u, -6, 0, 1.1);
    rug(B, 0.9, u, -4, 1.7, 1.2, -0.1);
    pic(B, 1, -3.6, u + 1.4, -6.36, 0, 0.9);
    srch(
      B,
      'sal_till',
      'Look under the bar',
      -1.4,
      y + 0.7,
      -4.1,
      'A cash tin, a glass eye, and a list of who may not have any more.',
      { coin: 14, glass: 1 }
    );
    srch(
      B,
      'sal_card',
      'Look at the cards',
      -0.8,
      y + 1,
      2.7,
      'Four hands dealt. Three of them hold the same ace.',
      { coin: 7 }
    );
    srch(
      B,
      'sal_coat',
      'Go through the coats',
      -7,
      y + 1.2,
      -1.2,
      "Someone left their gloves. Someone left their gloves in the other someone's coat.",
      { cloth: 2 }
    );
    for (let i = 0; i < 3; i++) {
      B.geo('cloth', SPH, -7.25, y + 1.25, -1.5 + i * 0.42, [0x4a3a30, 0x5a2a22, 0x3a4038][i], {
        sx: 0.1,
        sy: 0.42,
        sz: 0.17
      });
      B.box('wood', 0.12, 0.04, 0.04, -7.3, y + 1.66, -1.5 + i * 0.42, 0x4a3020, { col: false });
    }
    srch(
      B,
      'sal_bed',
      'Lift the mattress',
      2.6,
      u + 0.5,
      -5,
      'A letter that starts "My dearest" four times and stops.',
      { coin: 9, cloth: 1 }
    );
    // the piano remembers a tune; the wall behind the bottles is listening
    const pb = mkBox(B, 'chest', 5.6, y, -5.9, 0, { id: 's_piano', tier: 2, item: null, hid: true });
    const pp = B.w(3.6, y + 0.9, -5.4);
    USE.push({
      x: pp[0],
      y: pp[1],
      z: pp[2],
      r: 2.3,
      pr: 0,
      label: () => 'Play the piano',
      use() {
        piano(pb, []);
      }
    });
  },
  store(B, y) {
    F.counter(B, 1.5, y, -1.5, 0, 5);
    F.shelf(B, -2, y, -4.6, 0, 3, 0, 't');
    F.shelf(B, 2, y, -4.6, 0, 3, 0, 't');
    F.barrel(B, 4.4, y, 2);
    F.barrel(B, 4.6, y, 2.9);
    PW(B, 'CashRegister_01', 2.8, y + 1.065, -1.5, 0, 0.62);
    PW(B, 'wooden_bucket_01', 3.8, y, 2.7, 1, 1);
    PW(B, 'wooden_display_shelves_01', -5.1, y, 1.9, PI / 2, 1);
    PW(B, 'painted_wooden_shelves', -5.15, y, 0.3, PI / 2, 1.4);
    PW(B, 'painted_wooden_cabinet', -5.0, y, -1.8, PI / 2, 1);
    B.col(-5.05, y + 0.6, 0, 0.3, 0.6, 2.6, { sh: false });
    PW(B, 'jug_01', -5.05, y + 1.18, -1.5, 1, 1);
    PW(B, 'ceramic_pot', -5.0, y + 1.18, -2.05, 0, 0.7);
    F.crates(B, -2.6, y, 1.4, 0.2);
    PW(B, 'throw_pillows_01', -2.6, y + 0.48, 1.4, 0.4, 0.7);
    PW(B, 'watering_can_metal_01', -1.4, y, 2.1, 0.7, 1.1);
    PW(B, 'wooden_axe', 5.36, y + 1.5, 0.6, -PI / 2, 1);
    PW(B, 'handsaw_wood', 5.38, y + 1.5, -0.2, 0, 1);
    PW(B, 'cross_pein_hammer', 5.38, y + 1.55, -0.8, -PI / 2, 1);
    PW(B, 'wooden_lantern_01', 0.2, y + 1.065, -1.5, 0, 0.8);
    PW(B, 'wooden_lantern_01', 0.55, y + 1.065, -1.6, 0.6, 0.8);
    for (let i = 0; i < 5; i++) {
      B.geo(
        'cloth',
        SPH,
        -0.2 + (i % 3) * 0.52,
        y + 0.2 + (i > 2 ? 0.3 : 0),
        3.9 - (i > 2 ? 0.1 : 0),
        0xb8a478,
        { sx: 0.31, sy: 0.19, sz: 0.24, ry: i }
      );
    }
    for (let i = 0; i < 6; i++)
      B.cyl(
        'cloth',
        0.055,
        0.055,
        0.8,
        -0.9 + (i % 2) * 0.12,
        y + 1.13 + (i >> 1) * 0.1,
        -1.5,
        [0x7a2a20, 0x2f5a5a, 0xb89040, 0x4a4a6a, 0x8a6a4a, 0x5a3a4a][i],
        { rz: PI / 2, seg: 12 }
      );
    for (let i = 0; i < 4; i++) {
      B.cyl('iron', 0.006, 0.006, 0.5, 1.4 + i * 0.5, y + 2.9, -2.6, 0x2a2420, { seg: 5 });
      PW(B, i % 2 ? 'brass_pan_01' : 'wooden_bucket_01', 1.4 + i * 0.5, y + 2.35, -2.6, i, i % 2 ? 1 : 0.55);
    }
    rug(B, 0, y, 3.4, 1.8, 1.1, 0);
    srch(B, 'st_till', 'Open the till', 2.8, y + 1.3, -1.4, 'It rings. Nobody comes.', { coin: 18 });
    srch(B, 'st_seed', 'Look through the seed drawers', -5, y + 1.3, 1.9, 'Beans, beans, a mouse, beans.', {
      sage: 2,
      cloth: 1
    });
    srch(
      B,
      'st_sack',
      'Feel inside the sacks',
      0.3,
      y + 0.5,
      3.8,
      'Flour. Sand. Mostly sand. A cartridge box, which is neither.',
      { powder: 3, ammo: 1 }
    );
    srch(
      B,
      'st_bolt',
      'Unroll the cloth',
      -0.7,
      y + 1.3,
      -1.4,
      'Forty years folded and the red is still red.',
      { cloth: 4 }
    );
  },
  bank(B, y) {
    F.counter(B, 0, y, -0.5, 0, 7);
    for (let i = 0; i < 13; i++)
      B.box('iron', 0.03, 1.2, 0.03, -3.4 + i * 0.56, y + 1.66, -0.4, 0x665544, { col: false });
    B.box('wood', 7, 0.08, 0.2, 0, y + 2.28, -0.4, 0x5d3c26, { col: false });
    F.lantern(B, 2, y + 1.06, -0.5);
    rug(B, 0, y, 2.6, 3.6, 2.2, 0, 0xc0a0a0);
    for (const s of [-1, 1]) PW(B, 'painted_wooden_bench', s * 3.9, y, 3.9, PI, 1);
    PW(B, 'marble_bust_01', -4.7, y + 1.05, 1.2, PI / 2, 1.1);
    B.cyl('stone', 0.2, 0.24, 1.05, -4.7, y + 0.52, 1.2, 0xd8ccb8, { seg: 20, col: 1 });
    PW(B, 'potted_plant_02', 4.5, y, 1.1, 1, 1);
    PW(B, 'vintage_telephone_wall_clock', -5.34, y + 1.7, -2, PI / 2, 1);
    F.desk(B, -3.2, y, -2.8, 0, 1.6, 0.75);
    PW(B, 'SchoolChair_01', -3.2, y, -3.6, 0, 1);
    PW(B, 'mantel_clock_01', -3.8, y + 0.8, -2.8, 0.2, 1);
    PW(B, 'magnifying_glass_01', -2.9, y + 0.81, -2.6, 0.6, 1, { rx: -PI / 2 });
    PW(B, 'drawer_cabinet', 0.2, y, -4.6, 0, 1);
    PW(B, 'vintage_cabinet_01', -1.4, y, -4.55, 0, 0.85);
    B.col(-0.8, y + 1, -4.6, 1.6, 1, 0.3, { sh: false });
    PW(B, KT('land'), 1.6, y + 1.7, -4.87, 0, 1.2, { sh: false });
    pic(B, 0, -3.2, y + 1.8, -4.86, 0, 1.2);
    for (let i = 0; i < 9; i++)
      B.geo(
        'cloth',
        SPH,
        1.9 + (i % 3) * 0.27,
        y + 0.12 + (i > 5 ? 0.2 : 0),
        -3.9 + (((i / 3) | 0) % 2) * 0.28,
        0xb09a70,
        { sx: 0.13, sy: 0.13, sz: 0.12 }
      );
    for (let i = 0; i < 8; i++)
      B.cyl(
        'gold',
        0.018,
        0.018,
        0.006,
        -1.2 + hsh(i, 1) * 2.6,
        y + 1.075,
        -0.5 + (hsh(i, 2) - 0.5) * 0.4,
        0xffffff,
        { seg: 12 }
      );
    srch(
      B,
      'bk_desk',
      "Read the manager's blotter",
      -3.2,
      y + 1,
      -2.8,
      '"The safe, for when I forget: the hour it stopped. The minutes past it. Then how many of us the sign says are left."',
      { coin: 5 },
      () => {
        P.q.safeC = 1;
      }
    );
    srch(
      B,
      'bk_dep',
      'Look through the deposit slips',
      0.2,
      y + 1.2,
      -4.4,
      'All stamped 4:10. The last one is for a mule.',
      { coin: 12 }
    );
    srch(
      B,
      'bk_bag',
      'Weigh the sacks',
      2.2,
      y + 0.4,
      -3.8,
      'Washers. Someone was here before you, and someone was here before them.',
      { scrap: 5 }
    );
  },
  telegraph(B, y) {
    F.counter(B, -1.4, y, -2.8, 0, 4);
    B.box('wood', 0.34, 0.03, 0.22, -1.4, y + 1.08, -2.75, 0x4a2a1a, { col: false });
    B.box('gold', 0.16, 0.03, 0.03, -1.4, y + 1.13, -2.75, 0xffffff, { col: false, rx: 0.06 });
    B.cyl('gold', 0.03, 0.03, 0.06, -1.31, y + 1.12, -2.75, 0xffffff, { seg: 14 });
    B.cyl('plain', 0.022, 0.022, 0.012, -1.52, y + 1.16, -2.75, 0x14100e, { seg: 14 });
    F.chair(B, -1.4, y, -1.9, PI);
    F.shelf(B, 3.2, y, -3.6, 0, 1.8, 0, 'b');
    // pigeonholes with forty years of undelivered words
    B.at(-4.3, y, -0.6, PI / 2, () => {
      B.box('wood', 2.2, 1.5, 0.05, 0, 1.5, -0.12, 0x6a4a30, { col: false });
      for (let i = 0; i <= 8; i++)
        B.box('wood', 0.025, 1.5, 0.26, -1.1 + i * 0.275, 1.5, 0, 0x7a5638, { col: false });
      for (let j = 0; j <= 6; j++)
        B.box('wood', 2.2, 0.025, 0.26, 0, 0.75 + j * 0.25, 0, 0x7a5638, { col: false, rot: 1 });
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 6; j++)
          if (hsh(i, j + 3) > 0.35)
            for (let k = 0; k < 1 + hsh(j, i) * 3; k++)
              B.box(
                'bone',
                0.2,
                0.006,
                0.2,
                -0.96 + i * 0.275,
                0.775 + j * 0.25 + k * 0.012,
                0.01,
                0xd8c8a0,
                { col: false, ry: (hsh(i + k, j) - 0.5) * 0.3 }
              );
    });
    PW(B, 'vintage_telephone_wall_clock', 4.36, y + 1.6, -1.6, -PI / 2, 1.1);
    PW(B, 'mantel_clock_01', -0.2, y + 1.065, -2.8, -0.2, 1);
    PW(B, 'standing_chalkboard_01', 2.6, y, 2.6, PI + 0.4, 1);
    PW(B, 'vintage_wooden_drawer_01', -3.2, y, 2.8, PI / 2 + 0.1, 0.8);
    B.col(-3.2, y + 0.4, 2.8, 0.4, 0.45, 0.7, { sh: false });
    PW(B, 'wooden_stool_01', 0.6, y, 0.8, 1, 1);
    rug(B, 0, y, 1.2, 2.6, 1.7, 0, 0xa8b0b8);
    pic(B, 1, 0.8, y + 1.5, -3.86, 0, 0.9);
    {
      let a = [-2.6, y + 0.05, -1.9];
      for (let i = 0; i < 34; i++) {
        const t = i * 0.42,
          b = [a[0] + Math.cos(t) * 0.13 + 0.028, a[1], a[2] + Math.sin(t) * 0.16 + 0.02];
        B.box('bone', 0.018, 0.002, 0.17, (a[0] + b[0]) / 2, y + 0.028, (a[2] + b[2]) / 2, 0xe0d0a8, {
          col: false,
          ry: Math.atan2(b[0] - a[0], b[2] - a[2])
        });
        a = b;
      }
    }
    srch(
      B,
      'tl_key',
      'Tap the key',
      -1.4,
      y + 1.2,
      -2.7,
      'You send HELLO. After a while something sends back 4 10 4 10 4 10.',
      {},
      () => {
        for (let i = 0; i < 9; i++)
          tone(1250, 0.05 + (i % 3 ? 0 : 0.09), 0.14, 'square', 1250, 1.4 + i * 0.19, false);
      }
    );
    srch(
      B,
      'tl_mail',
      'Go through the letters',
      -4.2,
      y + 1.5,
      -0.6,
      'Two hundred and twelve pigeonholes. One of them is yours. It says you owe for a gate.',
      { coin: 6, cloth: 1 },
      () => {
        dropMap(new V3());
      }
    );
    srch(
      B,
      'tl_tape',
      'Read the tape',
      -1.6,
      y + 0.5,
      -1.2,
      'STOP STOP STOP STOP. For once it is not punctuation.',
      { scrap: 2 }
    );
  },
  sheriff(B, y) {
    F.desk(B, -2.6, y, 1.6, PI, 1.7, 0.8);
    PW(B, 'BarberShopChair_01', -2.6, y, 0.4, 0, 0.001);
    F.chair(B, -2.6, y, 0.6, 0);
    for (let i = 0; i < 20; i++) {
      const x = -4.8 + i * 0.5;
      if (x > 1.2 && x < 2.6) continue;
      B.box('iron', 0.04, 3, 0.04, x, y + 1.5, -1.4, 0x4a443e, { col: false });
    }
    for (const h of [0.5, 2.2])
      (B.box('iron', 5.9, 0.06, 0.05, -1.9, y + h, -1.4, 0x4a443e, { col: false }),
        B.box('iron', 2.2, 0.06, 0.05, 3.8, y + h, -1.4, 0x4a443e, { col: false }));
    B.col(-1.9, y + 1.5, -1.4, 3.1, 1.5, 0.05, { sh: false });
    B.col(3.9, y + 1.5, -1.4, 1.1, 1.5, 0.05, { sh: false });
    F.bed(B, -3.8, y, -3.5, 0);
    // tally of days on the cell wall
    for (let i = 0; i < 60; i++) {
      const g = (i / 5) | 0,
        k = i % 5;
      B.box(
        'plain',
        0.012,
        k < 4 ? 0.16 : 0.2,
        0.004,
        -1.9 + (g % 6) * 0.34 + (k < 4 ? k * 0.05 : 0.075),
        y + 1.75 - ((g / 6) | 0) * 0.26,
        -4.885,
        0x3a2a1e,
        { col: false, rz: k < 4 ? 0 : 1.1 }
      );
    }
    for (const [x, h] of [
      [-3.8, 1.5],
      [-2.1, 1.35],
      [1.7, 1.45],
      [3.0, 1.6]
    ])
      PW(B, KT('want'), x, y + h, 4.87, PI, 1, { sh: false });
    for (let i = 0; i < 0; i++) {
      const x = -4.0 + i * 0.62,
        q = hsh(i, 4);
      B.box('bone', 0.42, 0.56, 0.008, x, y + 1.75 + (q - 0.5) * 0.3, 4.885, 0xcab88c, {
        col: false,
        rz: (q - 0.5) * 0.16,
        uv: 1
      });
      B.box('plain', 0.26, 0.24, 0.01, x, y + 1.8 + (q - 0.5) * 0.3, 4.878, 0x5a4632, {
        col: false,
        rz: (q - 0.5) * 0.16
      });
      B.box('plain', 0.3, 0.05, 0.01, x, y + 1.98 + (q - 0.5) * 0.3, 4.878, 0x3a2a1c, {
        col: false,
        rz: (q - 0.5) * 0.16
      });
    }
    PW(B, 'GothicCabinet_01', 4.15, y, 3.4, -PI / 2, 0.82);
    B.col(4.2, y + 1, 3.4, 0.42, 1, 0.72, { sh: false });
    PW(B, 'barrel_stove', 0.9, y, 3.9, PI, 0.95);
    B.cyl('iron', 0.07, 0.07, 2.7, 0.9, y + 2.2, 3.9, 0x6a5a4c);
    PW(B, 'wooden_bucket_01', -1.4, y, -4.4, 0, 1);
    PW(B, 'vintage_crutches_01', 4.6, y, -0.4, -1.3, 1, { rx: 0.1 });
    F.lantern(B, -3.2, y + 0.8, 1.6);
    PW(B, 'jug_01', -2.0, y + 0.8, 1.7, 1, 0.9);
    PW(B, 'ArmChair_01', 2.6, y, 4.0, PI + 0.5, 1);
    rug(B, -0.2, y, 1.6, 2.2, 1.5, 0.1, 0xb0a088);
    srch(B, 'sh_desk', 'Open the desk', -2.6, y + 1, 1.7, 'Three arrest warrants, all for the sun.', {
      coin: 8,
      ammo: 1
    });
    srch(
      B,
      'sh_wall',
      'Read the wanted posters',
      -2.4,
      y + 1.7,
      4.6,
      'WANTED: Brother Prior, for theft of Thursday. Reward: Friday.',
      {}
    );
    srch(
      B,
      'sh_cot',
      'Feel under the cot',
      -3.8,
      y + 0.5,
      -3.4,
      'A spoon, sharpened on one side. A hole, started. Four inches of hole.',
      { scrap: 3 }
    );
    const p = B.w(4.0, y + 1.2, 3.4);
    USE.push({
      x: p[0],
      y: p[1],
      z: p[2],
      r: 2.3,
      pr: 2,
      label: () =>
        P.sr.sh_gun
          ? null
          : P.q.dkey
            ? 'Unlock the gun cabinet'
            : 'Gun cabinet: locked. The deputy had the key',
      use() {
        if (!P.q.dkey) {
          tone(180, 0.1, 0.2, 'square', 120);
          toast('The deputy took a room at the hotel, they say, and did not take it for long.', 5);
          return;
        }
        P.sr.sh_gun = 1;
        SFX.creak({ x: p[0], y: p[1], z: p[2] });
        const at = new V3(p[0], p[1] + 0.2, p[2]);
        dropItem('gun', at, { gun: mkGun('repeater', P.lv + 1, 3, { sc: 1 }) });
        dropAmmo(at);
        dropAmmo(at);
        big("The deputy's cabinet", 'One left, and it has a scope');
        gainXP(40);
        save();
      }
    });
  },
  smith(B, y) {
    B.box('brick', 2.2, 1.1, 1.8, -3, y + 0.55, -3.2, 0x9a7a6a, {});
    B.box('glow', 1.4, 0.05, 1, -3, y + 1.11, -3.2, 0xff7030, { col: false });
    for (let i = 0; i < 16; i++)
      PW(
        B,
        'namaqualand_stones_01#' + (i % 5),
        -3.55 + hsh(i, 1) * 1.1,
        y + 1.12,
        -3.6 + hsh(i, 2) * 0.8,
        i,
        1.1,
        { sh: false, c: new T.Color(0.12, 0.08, 0.07) }
      );
    B.box('brick', 1.5, 2.6, 1, -3, y + 2.6, -3.6, 0x9a7a6a, { col: false });
    B.box('tin', 2.1, 0.06, 1.7, -3, y + 1.95, -3.1, 0x8a7a6a, { col: false, rx: 0.25 });
    B.cyl('wood', 0.3, 0.36, 0.6, -0.6, y + 0.3, -1.8, 0x6a4428, { col: 1 });
    B.box('iron', 0.7, 0.22, 0.24, -0.6, y + 0.74, -1.8, 0x777777, { col: false });
    B.box('iron', 0.4, 0.12, 0.18, -0.6, y + 0.62, -1.8, 0x666666, { col: false });
    B.geo('iron', new T.ConeGeometry(0.11, 0.4, 12), -0.15, y + 0.76, -1.8, 0x777777, { rz: -PI / 2 });
    PW(B, 'cross_pein_hammer', -0.7, y + 0.86, -1.8, 0.5, 1, { rz: PI / 2 });
    F.shelf(B, 3, y, -4.1, 0, 2.4, 3, 't');
    for (let i = 0; i < 5; i++)
      B.cyl('iron', 0.03, 0.05, 1.6, -4.7, y + 1.2, -1.4 + i * 0.35, 0x222222, { seg: 8, rz: 0.12 });
    F.desk(B, 3.9, y, -0.9, -PI / 2, 1.8, 0.7);
    PW(B, 'bench_vice_01', 3.8, y + 0.8, -1.4, -PI / 2, 1);
    PW(B, 'handsaw_wood', 4.8, y + 1.7, -0.6, 0, 1);
    for (let i = 0; i < 7; i++) {
      B.geo(
        'iron',
        new T.TorusGeometry(0.075, 0.014, 6, 18, 4.6),
        4.84,
        y + 1.4 + (i % 2) * 0.24,
        -2.2 + i * 0.22,
        0x6a625a,
        { ry: PI / 2, rx: 0, rz: -0.7 }
      );
    }
    for (let i = 0; i < 3; i++)
      B.geo(
        'wood',
        new T.TorusGeometry(0.55, 0.055, 8, 24),
        -4.6 + i * 0.1,
        y + 0.58,
        1.2 + i * 0.12,
        0x6a4e38,
        { ry: PI / 2 - 0.15 }
      );
    PW(B, 'wooden_bucket_01', -1.4, y, -2.7, 0, 1.1);
    PW(B, 'horse_head', 0, y + 2, -4.36, 0, 1.2);
    PW(B, 'wooden_axe', 1.0, y + 1.6, -4.36, 0, 1.1);
    F.crates(B, -3.4, y, 3.2, 0.1);
    srch(
      B,
      'sm_bench',
      'Clear your bench',
      3.9,
      y + 1,
      -1.1,
      'A gate hinge, half made. You remember the other half.',
      { scrap: 6, powder: 2 }
    );
    B.geo('leather', SPH, -4.72, y + 1.2, 0.4, 0x5a3a26, { sx: 0.05, sy: 0.5, sz: 0.24 });
    srch(B, 'sm_apron', 'Look in your old apron', -4.6, y + 1.2, 0.4, 'Nails. You always had nails.', {
      scrap: 3,
      coin: 4
    });
  },
  hotel(B, y) {
    F.counter(B, -4, y, -3, 0, 4);
    PW(B, 'vintage_grandfather_clock_01', 6.5, y, -1.4, -PI / 2, 1);
    PW(B, 'ornate_mirror_01', -6.83, y + 1.2, 2.6, PI / 2, 1.3);
    rug(B, 0, y, 2.4, 4.4, 3, 0, 0xd0b0a8);
    PW(B, 'Sofa_01', -3.8, y, 4.9, PI, 1.15);
    B.col(-3.8, y + 0.4, 4.9, 0.9, 0.4, 0.36, { sh: false });
    PW(B, 'ArmChair_01', -5.7, y, 3.8, PI / 2 + 0.3, 1);
    PW(B, 'small_wooden_table_01', -3.8, y, 3.6, 0, 1);
    PW(B, 'tea_set_01', -3.8, y + 0.53, 3.6, 0.1, 0.7);
    PW(B, 'potted_plant_02', -6.3, y, 5.2, 0, 1.1);
    PW(B, 'potted_plant_02', 2.2, y, 5.2, 2, 1);
    F.table(B, 1, y, 0.4);
    F.chair(B, 0.2, y, 0.6, PI / 2);
    F.chair(B, 1.8, y, 0.2, -PI / 2);
    PW(B, 'antique_ceramic_vase_01', 1, y + 0.86, 0.4, 0, 0.9);
    PW(B, 'scandinavian_masonry_heater', 4.6, y, -5.1, 0, 1);
    B.col(4.6, y + 1.1, -5.1, 0.6, 1.1, 0.66);
    // keys on the wall, less one
    B.box('wood', 1.9, 0.75, 0.04, -4, y + 1.75, -5.88, 0x6a4228, { col: false, rot: 1 });
    for (let i = 0; i < 10; i++) {
      const x = -4.76 + (i % 5) * 0.38,
        h = y + 1.93 - ((i / 5) | 0) * 0.34;
      B.cyl('gold', 0.01, 0.01, 0.05, x, h, -5.84, 0xffffff, { rx: PI / 2, seg: 8 });
      if (i !== 6) {
        B.geo('gold', new T.TorusGeometry(0.022, 0.005, 6, 14), x, h - 0.03, -5.82, 0xffffff);
        B.box('gold', 0.008, 0.09, 0.008, x, h - 0.095, -5.82, 0xffffff, { col: false });
        B.box('bone', 0.05, 0.08, 0.004, x + 0.03, h - 0.09, -5.815, 0xd8c8a0, { col: false });
      }
    }
    PW(B, 'CashRegister_01', -2.7, y + 1.065, -3, 0, 0.62);
    PW(B, 'mantel_clock_01', -5.3, y + 1.065, -3, 0.2, 1);
    F.crates(B, 0.4, y, -5.2, 0);
    // three rooms up
    const u = y + 3.6;
    for (const x of [-4.0, -1.2, 1.6]) B.box('siding', 0.1, 2.7, 2.6, x, u + 1.35, -4.7, 0xa8927a, {});
    F.bed(B, -5.7, u, -4.6, 0);
    F.bed(B, -2.8, u, -4.6, 0);
    PW(B, 'GothicBed_01', 0.2, u, -4.7, 0, 0.92);
    B.col(0.2, u + 0.4, -4.7, 0.7, 0.4, 1);
    PW(B, 'ornate_mirror_01', -6.83, u + 1.2, -3.4, PI / 2, 1);
    PW(B, 'wheelchair_01', -1.75, u, -3.7, 2.4, 1);
    PW(B, 'ClassicNightstand_01', 1.2, u, -5.6, 0, 0.9);
    PW(B, 'antique_ceramic_vase_01', 1.2, u + 0.63, -5.6, 0, 0.6);
    pic(B, 1, -2.8, u + 1.4, -5.86, 0, 0.9);
    pic(B, 0, 0.2, u + 1.8, -5.86, 0, 1);
    PW(B, KT('land'), -5.7, u + 1.55, -5.87, 0, 1, { sh: false });
    PW(B, 'vintage_day_bed', 4.2, u, -4.9, 0, 1);
    B.col(4.2, u + 0.4, -4.9, 0.95, 0.4, 0.4, { sh: false });
    rug(B, 3.6, u, -3.6, 2, 1.2, 0);
    srch(
      B,
      'ho_book',
      'Read the guest book',
      -3.6,
      y + 1.2,
      -2.9,
      'Room 7: Deputy A. Marsh. "One night." Room 7 again. "One night." It goes on for nine pages.',
      { coin: 4 }
    );
    srch(
      B,
      'ho_dep',
      "Go through the deputy's bag",
      0.2,
      u + 0.6,
      -3.7,
      'A clean shirt, a tin star, and a small iron key.',
      { cloth: 1 },
      () => {
        P.q.dkey = 1;
        setTimeout(() => toast("You have the key to the sheriff's gun cabinet", 5), 2600);
      }
    );
    PW(B, 'medical_box', 0.2, u + 0.02, -3.55, 0.3, 1);
    srch(
      B,
      'ho_pil',
      'Look in the pillowcase',
      -5.7,
      u + 0.8,
      -5.2,
      'Feathers, and what somebody did not trust to the bank.',
      { coin: 21 }
    );
    srch(
      B,
      'ho_tea',
      'Lift the teapot lid',
      -3.8,
      y + 0.8,
      3.6,
      'Still warm. You decide not to think about it.',
      { sage: 2, tonic: 1 }
    );
  },
  doctor(B, y) {
    PW(B, 'vintage_day_bed', -3.2, y, -3.4, 0, 1);
    B.col(-3.2, y + 0.4, -3.4, 0.95, 0.4, 0.42, { sh: false });
    B.box('cloth', 0.05, 2, 1.9, -1.9, y + 1.05, -3.3, 0xd8d0bc, { col: false });
    B.box('wood', 0.04, 0.04, 2, -1.9, y + 2.07, -3.3, 0x8a7a68, { col: false });
    F.shelf(B, 1.5, y, -4.1, 0, 3, 4);
    F.table(B, 2.6, y, 1);
    F.chair(B, 2.6, y, 2, PI);
    PW(B, 'wheelchair_01', -3.9, y, 1.4, 1.2, 1);
    PW(B, 'vintage_crutches_01', -4.75, y, -0.8, PI / 2, 1, { rx: -0.08 });
    F.desk(B, -1.2, y, 3.7, PI, 1.7, 0.7);
    PW(B, 'chemistry_set', -1.35, y + 0.8, 3.7, PI, 1);
    PW(B, 'vintage_microscope', -0.55, y + 0.8, 3.65, PI + 0.3, 1);
    PW(B, 'medical_box', 2.6, y + 0.86, 0.8, 0.3, 0.8);
    PW(B, 'magnifying_glass_01', 2.3, y + 0.87, 1.2, 0, 1, { rx: -PI / 2 });
    PW(B, 'painted_wooden_cabinet', 4.4, y, 0.8, -PI / 2, 1);
    B.col(4.5, y + 0.6, 0.8, 0.3, 0.6, 0.6, { sh: false });
    PW(B, 'vintage_microscope', 4.4, y + 1.18, 0.5, -PI / 2, 0.9);
    PW(B, 'marble_bust_01', 4.4, y + 1.18, 1.1, -PI / 2, 0.8);
    pic(B, 1, -3.2, y + 1.5, -4.36, 0, 1);
    pic(B, 2, -4.86, y + 1.7, 2.6, PI / 2, 1);
    B.box('bone', 0.75, 1.05, 0.01, 3.9, y + 1.7, -4.37, 0xe0d4b4, { col: false, uv: 1 });
    for (let j = 0; j < 6; j++)
      for (let i = 0; i <= j; i++)
        B.box(
          'plain',
          0.1 - 0.012 * j,
          0.1 - 0.012 * j,
          0.006,
          3.9 - j * 0.055 + i * 0.11,
          y + 2.1 - j * 0.14,
          -4.36,
          0x2a2018,
          { col: false }
        );
    rug(B, 0.6, y, 0.9, 2.4, 1.7, 0.05, 0x9aa8a0);
    srch(
      B,
      'dr_cab',
      'Open the medicine cabinet',
      4.3,
      y + 1,
      0.8,
      'Laudanum: empty. Salts: empty. Leeches: long gone, and you wish them well.',
      { bandage: 2, tonic: 1 }
    );
    srch(
      B,
      'dr_scope',
      'Look down the microscope',
      -0.55,
      y + 1.2,
      3.6,
      'A drop of the well water. Nothing in it is alive. It is all moving.',
      { glass: 2 }
    );
    srch(
      B,
      'dr_chart',
      'Read the patient charts',
      -3.2,
      y + 0.9,
      -3.2,
      'Every chart says the same: "Complains of daylight."',
      { cloth: 2, bandage: 1 }
    );
  },
  // the five homes
  h0(B, y) {
    PW(B, 'old_bed_frame', -2.75, y, -2.1, PI, 0.72);
    B.box('cloth', 0.62, 0.14, 1.3, -2.75, y + 0.45, -2.1, 0xb8ab90, { col: false, uv: 1.5 });
    B.box('cloth', 0.66, 0.07, 0.8, -2.75, y + 0.51, -1.85, 0x4a6a7a, { col: false, uv: 1.5 });
    B.col(-2.75, y + 0.3, -2.1, 0.35, 0.3, 0.75);
    F.bed(B, -0.4, y, -2.1, 0);
    PW(B, 'SchoolDesk_01', 1.8, y, 0.6, PI, 0.95);
    PW(B, 'SchoolChair_01', 1.8, y, 1.35, PI, 0.9);
    B.col(1.8, y + 0.4, 0.6, 0.36, 0.42, 0.3, { sh: false });
    PW(B, 'standing_chalkboard_01', 2.9, y, -0.6, -PI / 2 - 0.3, 0.95);
    rug(B, 0.1, y, 0.7, 2, 1.4, 0.2, 0xb8c8d0);
    // a wooden horse and a row of blocks
    for (let i = 0; i < 9; i++)
      B.box(
        'wood',
        0.09,
        0.09,
        0.09,
        -1.7 + (i % 5) * 0.115,
        y + 0.06 + (i > 4 ? 0.09 : 0),
        1.2 + hsh(i, 1) * 0.08,
        [0x9a3a2a, 0x3a6a6a, 0xb89040][i % 3],
        { col: false, ry: hsh(i, 3) }
      );
    B.box('wood', 0.36, 0.14, 0.12, -2.6, y + 0.32, 1.8, 0x8a5a34, { col: false });
    B.box('wood', 0.1, 0.26, 0.1, -2.42, y + 0.46, 1.8, 0x8a5a34, { col: false, rz: -0.4 });
    for (const s of [-1, 1]) {
      B.box('wood', 0.05, 0.22, 0.05, -2.6 + s * 0.13, y + 0.16, 1.8, 0x7a4e2c, { col: false });
      B.geo('wood', new T.TorusGeometry(0.34, 0.022, 6, 18, 1.7), -2.6, y + 0.36, 1.8 + s * 0.08, 0x6a4026, {
        rz: -PI / 2 - 0.85
      });
    }
    pic(B, 1, -1.6, y + 1.35, -3.16, 0, 0.8);
    srch(
      B,
      'h0_bk',
      'Look under the small bed',
      -2.75,
      y + 0.4,
      -1.6,
      'A box of best things: a tooth, a brass button, a drawing of the sun with a face. The face is crossed out.',
      { coin: 3, scrap: 2, sun: 1 }
    );
    srch(
      B,
      'h0_ch',
      'Read the chalkboard',
      2.7,
      y + 1.1,
      -0.5,
      'I will not look at it. I will not look at it. I will not look',
      {}
    );
  },
  h1(B, y) {
    F.bed(B, -2.7, y, -2, 0);
    PW(B, 'spinning_wheel_01', 1.8, y, 0.3, 0.8, 1.1);
    B.col(1.8, y + 0.5, 0.3, 0.3, 0.5, 0.5, { sh: false });
    PW(B, 'Rockingchair_01', 0.7, y, 1, 2.2, 1);
    PW(B, 'vintage_wooden_drawer_01', -3.1, y, 1.0, PI / 2, 0.8);
    B.col(-3.15, y + 0.45, 1, 0.4, 0.45, 0.7, { sh: false });
    rug(B, 0.6, y, 0.5, 2.4, 1.8, -0.1);
    B.cyl('wood', 0.02, 0.02, 1.25, 2.9, y + 0.62, -0.9, 0x6a4428, { seg: 8 });
    B.geo('cloth', SPH, 2.9, y + 1.38, -0.9, 0xb89a78, { sx: 0.2, sy: 0.3, sz: 0.14 });
    B.geo('cloth', new T.ConeGeometry(0.42, 0.9, 22, 1, true), 2.9, y + 0.72, -0.9, 0x7a3a44, { uv: [4, 2] });
    for (let i = 0; i < 8; i++)
      B.cyl(
        'cloth',
        0.05,
        0.05,
        0.7,
        -3.1,
        y + 0.95 + (i % 2) * 0.1,
        0.6 + i * 0.1,
        [0x7a2a20, 0x2f5a5a, 0xb89040, 0x6a5a7a][i % 4],
        { rx: 0, rz: PI / 2, seg: 12 }
      );
    B.geo('cloth', SPH, 0.2, y + 0.13, 1.6, 0xa87848, { sx: 0.12, sy: 0.11, sz: 0.12 });
    B.geo('cloth', SPH, 0.42, y + 0.1, 1.75, 0x5a7a72, { sx: 0.09, sy: 0.09, sz: 0.09 });
    pic(B, 0, -2.7, y + 1.7, -3.16, 0, 1);
    pic(B, 1, 0.4, y + 1.4, -3.16, 0, 1);
    srch(
      B,
      'h1_sew',
      'Go through the sewing box',
      0.3,
      y + 0.4,
      1.5,
      'Two hundred and twelve shrouds, by the tally. Two hundred and eleven crossed off.',
      { cloth: 5 }
    );
    srch(
      B,
      'h1_dr',
      'Feel inside the hem',
      2.9,
      y + 1,
      -0.9,
      'She sewed her savings in. Heavy dress. Slow dances.',
      { coin: 16 }
    );
  },
  h2(B, y) {
    PW(B, 'BarberShopChair_01', 0.4, y, -0.6, 0.5, 1);
    B.col(0.4, y + 0.6, -0.6, 0.38, 0.6, 0.5, { sh: false });
    PW(B, 'ornate_mirror_01', 0.2, y + 1.15, -3.16, 0, 1.3);
    F.desk(B, 0.2, y, -2.8, 0, 1.7, 0.5);
    F.bottles(B, 0.5, y + 0.8, -2.8, 5, 0.9, 0.2);
    PW(B, 'jug_01', -0.3, y + 0.8, -2.8, 0, 0.9);
    PW(B, 'wooden_bowl_01', -0.6, y + 0.8, -2.7, 0, 0.9);
    PW(B, 'vintage_day_bed', -2.6, y, -1.5, PI / 2, 0.95);
    B.col(-2.7, y + 0.4, -1.5, 0.4, 0.4, 0.9, { sh: false });
    F.chair(B, 2.9, y, 1.6, -PI / 2);
    F.chair(B, 2.9, y, 0.7, -PI / 2);
    for (let i = 0; i < 9; i++)
      B.cyl('cloth', 0.075, 0.075, 0.16, -3.35, y + 1.65, 2.0 - 0 * i, 0xa03828, { seg: 16 });
    B.cyl('bone', 0.08, 0.08, 0.9, 3.4, y + 1.75, -0.8, 0xe8dcc8, { seg: 18 });
    for (let i = 0; i < 9; i++)
      B.box('cloth', 0.17, 0.045, 0.17, 3.4, y + 1.36 + i * 0.1, -0.8, i % 2 ? 0xa02a22 : 0x2a4a6a, {
        col: false,
        rz: 0.3,
        ry: i * 0.5
      });
    for (let i = 0; i < 14; i++)
      B.geo('plain', SPH, 0.4 + (hsh(i, 1) - 0.5) * 1.2, y + 0.03, -0.4 + (hsh(i, 2) - 0.5) * 1.1, 0x3a2a1e, {
        sx: 0.05,
        sy: 0.012,
        sz: 0.04,
        ry: i
      });
    pic(B, 2, -1.6, y + 1.7, -3.16, 0, 1);
    srch(
      B,
      'h2_raz',
      'Open the razor case',
      0.2,
      y + 1.1,
      -2.6,
      'Six razors, all folded, all named after his sisters.',
      { scrap: 4, coin: 6 }
    );
    srch(B, 'h2_jar', 'Smell the bottles', 0.9, y + 1.1, -2.7, 'Bay rum. Bay rum. Not bay rum.', {
      resin: 3
    });
  },
  h3(B, y) {
    F.table(B, 0.6, y, -0.2, 0.95);
    for (let i = 0; i < 4; i++)
      F.chair(
        B,
        0.6 + Math.sin((i * PI) / 2 + 0.4) * 1.25,
        y,
        -0.2 + Math.cos((i * PI) / 2 + 0.4) * 1.25,
        (i * PI) / 2 + 0.4 + PI
      );
    PW(B, 'tea_set_01', 0.6, y + 0.86, -0.1, 0.2, 0.85);
    PW(B, 'wooden_bowl_01', 0.2, y + 0.86, -0.5, 0, 0.9);
    PW(B, 'vintage_cabinet_01', -2.2, y, -2.85, 0, 0.85);
    B.col(-2.2, y + 1, -2.85, 0.85, 1, 0.28, { sh: false });
    F.bed(B, -2.75, y, 0.6, 0);
    PW(B, 'barrel_stove', 3, y, 2.3, -PI / 2, 0.9);
    B.cyl('iron', 0.065, 0.065, 2.2, 3, y + 1.95, 2.3, 0x6a5a4c);
    PW(B, 'brass_pan_01', 3, y + 0.86, 2.2, 0, 1);
    rug(B, 0.6, y, -0.2, 3, 2.4, 0, 0xc8b0a0);
    pic(B, 0, 0.3, y + 1.7, -3.16, 0, 1);
    pic(B, 1, 3.56, y + 1.4, -1.9, -PI / 2, 0.9);
    PW(B, 'potted_plant_02', 3.2, y, -1, 0, 0.7);
    srch(
      B,
      'h3_tea',
      'Sit down for a moment',
      0.6,
      y + 1.1,
      -0.2,
      'The table is laid for five. You take the empty place. It is nice to be asked.',
      {},
      () => {
        heal(P.max);
        P.water = 100;
        toast('You feel rested', 2);
      }
    );
    srch(
      B,
      'h3_cab',
      'Look behind the good plates',
      -2.2,
      y + 1.2,
      -2.6,
      'The good plates are not very good. What is behind them is.',
      { coin: 18, tonic: 1 }
    );
  },
  h4(B, y) {
    // burned: somebody took the vow at home
    for (let i = 0; i < 7; i++)
      B.box(
        'wood',
        0.18,
        0.16,
        3 + hsh(i, 2) * 2,
        -2.4 + i * 0.8,
        y + 0.3 + hsh(i, 1) * 1.5,
        -0.2 + hsh(i, 5),
        0x1a1512,
        { col: false, rx: (hsh(i, 3) - 0.5) * 1.1, ry: (hsh(i, 4) - 0.5) * 1.6 }
      );
    B.box('plain', 5.6, 0.01, 4.6, 0, y + 0.026, -0.3, 0x120e0c, { col: false });
    for (let i = 0; i < 30; i++)
      PW(
        B,
        'namaqualand_stones_01#' + (i % 5),
        (hsh(i, 1) - 0.5) * 5.8,
        y + 0.03,
        (hsh(i, 2) - 0.5) * 4.6,
        i,
        1.3 + hsh(i, 3),
        { c: new T.Color(0.12, 0.1, 0.09) }
      );
    PW(B, 'old_bed_frame', -2.6, y, -1.9, PI + 0.1, 1);
    B.col(-2.6, y + 0.3, -1.9, 0.46, 0.3, 1);
    PW(B, 'barrel_stove', 2.8, y, 1.6, -PI / 2, 0.95);
    PW(B, 'wooden_picnic_table', 0.8, y - 0.2, 0.2, 0.5, 0.55, { rz: 0.16, c: new T.Color(0.13, 0.1, 0.09) });
    {
      const g = new T.TorusGeometry(1.05, 0.02, 6, 40);
      B.geo('gold', g, 0, y + 1.6, -3.16, 0xffffff);
      for (let i = 0; i < 12; i++)
        B.box(
          'gold',
          0.03,
          0.4,
          0.02,
          Math.sin((i * TAU) / 12) * 1.3,
          y + 1.6 + Math.cos((i * TAU) / 12) * 1.3,
          -3.16,
          0xffffff,
          { col: false, rz: (-i * TAU) / 12 }
        );
    }
    srch(
      B,
      'h4_ash',
      'Sift the ash',
      0.4,
      y + 0.4,
      0.2,
      'They held the lamp up to see the sun better. It is the kind of thing that catches on.',
      { sun: 2, scrap: 2 }
    );
    srch(B, 'h4_stv', 'Open the stove', 2.7, y + 0.7, 1.6, 'The only thing in here that did not burn.', {
      coin: 24,
      powder: 2
    });
  },
  farm(B, y) {
    F.table(B, 1, y, 0.4);
    F.chair(B, 1, y, 1.3, PI);
    F.chair(B, 1.9, y, 0.2, -PI / 2);
    F.bed(B, -3.4, y, -2, 0);
    PW(B, 'barrel_stove', -0.6, y, -2.9, 0, 1);
    B.cyl('iron', 0.07, 0.07, 2.2, -0.6, y + 2, -2.9, 0x6a5a4c);
    PW(B, 'painted_wooden_cabinet', 1.6, y, -3.05, 0, 1);
    B.col(1.6, y + 0.6, -3.05, 0.6, 0.6, 0.3, { sh: false });
    PW(B, 'ceramic_pot', 1.4, y + 1.18, -3, 0, 0.7);
    PW(B, 'jug_01', 2, y + 1.18, -3, 2, 1);
    PW(B, 'wooden_bowl_01', 0.8, y + 0.86, 0.7, 0, 1);
    PW(B, 'Ukulele_01', -4.36, y + 1.4, 0.9, PI / 2, 1);
    PW(B, 'Rockingchair_01', -3.2, y, 1.6, 2.4, 1);
    PW(B, 'wooden_axe', 4.36, y + 1.5, 1.4, -PI / 2, 1);
    PW(B, 'watering_can_metal_01', 3.9, y, 2.6, 1, 1);
    rug(B, -2.4, y, 0.9, 2, 1.4, 0.2);
    pic(B, 1, 3, y + 1.4, -3.36, 0, 0.9);
    srch(
      B,
      'fa_uke',
      'Pick up the ukulele',
      -4.2,
      y + 1.6,
      0.9,
      'Three strings. It knows one song, and so do you.',
      {},
      () => {
        [392, 330, 392, 440, 392, 330].forEach((f, i) => tone(f, 0.5, 0.13, 'triangle', f, i * 0.28));
      }
    );
    srch(
      B,
      'fa_pot',
      'Look in the crock',
      1.4,
      y + 1.3,
      -2.8,
      'Pickles. You would have to be braver than you are.',
      { coin: 11, sage: 2 }
    );
  },
  rail(B, y) {
    F.counter(B, -3, y, -1.4, 0, 4);
    for (const x of [2, 3.9])
      (PW(B, 'painted_wooden_bench', x, y, 1.4, 0, 1), PW(B, 'painted_wooden_bench', x, y, -0.4, PI, 1));
    PW(B, 'vintage_grandfather_clock_01', 0.4, y, -3.6, 0, 1);
    PW(B, 'standing_chalkboard_01', 4.8, y, 2.7, PI + 0.5, 1.05);
    PW(B, 'vintage_telephone_wall_clock', -6.34, y + 1.6, -1, PI / 2, 1.1);
    PW(B, 'CashRegister_01', -1.8, y + 1.065, -1.4, 0, 0.62);
    PW(B, 'drawer_cabinet', -3.6, y, -3.6, 0, 1);
    B.col(-3.6, y + 0.9, -3.6, 0.57, 0.9, 0.25, { sh: false });
    F.crates(B, 3.4, y, -3.1, 0);
    PW(B, 'wooden_lantern_01', 3.4, y + 0.48, -3.1, 0, 0.9);
    PW(B, 'medical_box', 4, y + 0.48, -3, 0.4, 0.8);
    rug(B, -3, y, 1.4, 2.4, 1.5, 0, 0xa8a0a0);
    for (let i = 0; i < 3; i++)
      B.box(
        'leather',
        0.7,
        0.42,
        0.26,
        5.6 - i * 0.12,
        y + 0.22,
        0.9 + i * 0.42,
        [0x6a4028, 0x4a3024, 0x7a5a34][i],
        { col: false, ry: 0.1 * i }
      );
    pic(B, 2, -5, y + 1.8, -3.86, 0, 1.2);
    srch(
      B,
      'ra_bag',
      'Open the lost luggage',
      5.4,
      y + 0.6,
      1.3,
      'Nightshirts, a hymnal, and a return ticket.',
      { cloth: 4, coin: 9 }
    );
    srch(
      B,
      'ra_tic',
      'Look in the ticket drawer',
      -3,
      y + 1.1,
      -1.9,
      'Every ticket is for the 4:15. You can see the problem.',
      { coin: 13 }
    );
  },
  glass(B, y) {
    F.counter(B, 1.6, y, -2.4, 0, 3);
    F.shelf(B, -2.4, y, -3, 0, 2.4, 4);
    B.box('mirror', 1, 1.7, 0.06, 3.9, y + 1, 1, 0xffffff, { ry: -1.2, col: false });
    for (let i = 0; i < 5; i++)
      B.box(
        'mirror',
        0.7 + hsh(i, 1) * 0.6,
        1 + hsh(i, 2) * 0.7,
        0.02,
        -3.9 + i * 0.05,
        y + 0.6,
        2.0 - i * 0.12,
        0xffffff,
        { ry: PI / 2 - 0.1, rz: 0.05, col: false }
      );
    F.desk(B, -0.2, y, 1.2, 0, 1.7, 0.8);
    PW(B, 'magnifying_glass_01', 0, y + 0.81, 1.2, 0, 1.1, { rx: -PI / 2 });
    PW(B, 'bench_vice_01', -0.8, y + 0.8, 1.2, 0, 0.9);
    PW(B, 'chemistry_set', 1.7, y + 1.065, -2.4, 0, 0.8);
    PW(B, 'vintage_microscope', 0.6, y + 1.065, -2.4, 0.4, 1);
    PW(B, 'SchoolChair_01', -0.2, y, 0.3, 0, 1);
    for (let i = 0; i < 22; i++)
      B.box(
        'mirror',
        0.05 + hsh(i, 1) * 0.12,
        0.006,
        0.04 + hsh(i, 2) * 0.1,
        (hsh(i, 3) - 0.5) * 7,
        y + 0.03,
        (hsh(i, 4) - 0.5) * 5,
        0xffffff,
        { ry: i, col: false }
      );
    pic(B, 0, 3.4, y + 1.7, -3.36, 0, 1);
    srch(B, 'gl_bench', 'Try the lens', -0.2, y + 1.1, 1.1, 'Through it, your hand is forty years younger.', {
      glass: 5
    });
    srch(
      B,
      'gl_mir',
      'Look in the mirror',
      3.7,
      y + 1.2,
      1,
      'You look well, considering. Behind you, for a moment, so does everyone.',
      { sun: 1 }
    );
  },
  bone(B, y) {
    F.bed(B, -2.8, y, -1.8, 0);
    F.counter(B, 1.8, y, -2.4, 0, 3);
    for (let i = 0; i < 8; i++) {
      B.geo(
        'bone',
        new T.CapsuleGeometry(0.03, 0.3 + hsh(i, 1) * 0.3, 4, 8),
        0.6 + i * 0.32,
        y + 1.1,
        -2.4 + (hsh(i, 2) - 0.5) * 0.3,
        0xe8dcc0,
        { rx: PI / 2, ry: hsh(i, 3) * 3 }
      );
    }
    PW(B, 'magnifying_glass_01', 2.6, y + 1.07, -2.2, 0.4, 1, { rx: -PI / 2 });
    PW(B, 'standing_chalkboard_01', -0.8, y, -2.5, 0.3, 1);
    PW(B, 'wooden_lantern_01', 3.1, y + 1.065, -2.4, 0, 0.8);
    PW(B, 'picke_dirty_01', -3.6, y + 0.9, 1.2, PI / 2, 1, { rz: 0.1 });
    F.crates(B, 2.6, y, 1.9, -0.1);
    B.geo('bone', SPH, 2.6, y + 0.72, 1.9, 0xe8dcc0, { sx: 0.3, sy: 0.22, sz: 0.42 });
    for (const s of [-1, 1])
      B.geo('plain', SPH, 2.6 + s * 0.17, y + 0.76, 2.16, 0x120c08, { sx: 0.08, sy: 0.08, sz: 0.1 });
    rug(B, -0.4, y, 0.4, 2, 1.4, 0, 0xb0a890);
    pic(B, 1, 0.6, y + 1.4, -3.1, 0, 0.9);
    srch(
      B,
      'bo_tag',
      'Read the bone labels',
      1.6,
      y + 1.3,
      -2.2,
      '"Rib. Rib. Rib. Not a rib. I am no longer sure this is a whale. I am no longer sure it is dead."',
      { bone: 6 }
    );
  },
  barn(B, y) {
    for (let i = 0; i < 16; i++)
      B.box(
        'shake',
        0.9,
        0.45,
        0.5,
        -3 + (i % 4) * 0.92,
        y + 0.23 + (i > 7 ? 0.45 : 0) + (i > 11 ? 0.45 : 0),
        -3.6 + (((i / 4) | 0) % 2) * 0.55,
        0xd8b860,
        { col: i < 8, ry: (hsh(i, 2) - 0.5) * 0.1, uv: 1.2 }
      );
    for (const s of [-1, 1])
      for (let i = 0; i < 2; i++) {
        B.box('wood', 2.4, 0.09, 0.09, s * 2.7, y + 0.6 + i * 0.55, 0.6, 0x7a5a40, { col: false, rot: 1 });
        B.box('wood', 0.12, 1.4, 0.12, s * 1.5, y + 0.7, 0.6, 0x7a5a40, { col: false });
      }
    PW(B, 'wooden_axe', 3.8, y + 1.6, 1.6, -PI / 2, 1.2);
    PW(B, 'handsaw_wood', 3.85, y + 1.6, 2.4, 0, 1.2);
    PW(B, 'wooden_bucket_01', 1, y, 2.6, 0, 1.1);
    PW(B, 'tree_stump_01', -2.6, y - 0.05, 2.8, 0, 0.5);
    PW(B, 'watering_can_metal_01', 0.4, y, 3.1, 1, 1.2);
    srch(
      B,
      'ba_hay',
      'Dig in the hay',
      -1.6,
      y + 1.3,
      -3,
      'Warm. Something slept here last night, and it was bigger than you.',
      { hide: 2, fruit: 2 }
    );
  }
};
const KEYN = ['D', 'E', 'F', 'G', 'A', 'B', 'C'],
  KEYF = [294, 330, 349, 392, 440, 494, 523],
  TUNE = 'DAFD';
function piano(bx, q) {
  choose(
    'The piano',
    q.length ? 'You have played: ' + q.join(' ') : 'Half the hammers still land.',
    [
      ...KEYN.map((k, i) => ({
        t: k,
        d: '',
        fn() {
          tone(KEYF[i], 1.3, 0.2, 'triangle', KEYF[i]);
          tone(KEYF[i] * 2, 0.7, 0.05, 'sine', KEYF[i] * 2);
          const n = [...q, k];
          if (n.length < 4) {
            piano(bx, n);
            return;
          }
          if (n.join('') === TUNE && !P.q.piano) {
            P.q.piano = 1;
            setTimeout(() => {
              SFX.boom(bx);
              reveal(bx);
              big('Something in the wall lets go', 'Behind the piano');
              gainXP(50);
              save();
            }, 700);
          } else if (n.join('') !== TUNE) toast('It is a tune, but it is not the tune', 2.5);
        }
      }))
    ],
    { close: 1, cls: 'row' }
  );
}
function dial(bx, q) {
  const O = [0, 4, 7, 10, 12, 31];
  choose(
    'Bank safe',
    q.length
      ? 'Turned to: ' + q.join(', ')
      : 'A brass dial. Three numbers.' +
          (P.q.safeC
            ? ' The hour, the minutes past it, and how many are left.'
            : ' Somebody will have written it down.'),
    O.map(n => ({
      t: '' + n,
      d: '',
      fn() {
        tone(900, 0.03, 0.14, 'square', 700, 0, false);
        tone(700, 0.03, 0.1, 'square', 500, 0.09, false);
        const k = [...q, n];
        if (k.length < 3) {
          dial(bx, k);
          return;
        }
        if (k.join() === '4,10,0') {
          P.q.safe = 1;
          SFX.clang();
          openBox(bx);
          dropItem('gun', new V3(bx.x, bx.y + 1.2, bx.z + 0.2), { gun: mkGun('longrifle', P.lv + 1, 3) });
          big('It opens', 'The sign was right');
          gainXP(60);
        } else {
          tone(140, 0.2, 0.25, 'square', 90);
          toast('Clunk. No.', 2);
        }
      }
    })),
    { close: 1, cls: 'row' }
  );
}
