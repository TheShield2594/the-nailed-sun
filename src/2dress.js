/* ---------- dressing: cloth, wire, candles, the dead on poles, and the small stuff underfoot ---------- */
const DR = {};
function bannerTex(k) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const g = c.getContext('2d');
  const base = ['#7a1710', '#c9a25a', '#20262b'][k],
    ink = ['#e0a93c', '#6d160f', '#d9a441'][k];
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 1024);
  g.fillStyle = ink;
  g.fillRect(22, 0, 10, 1024);
  g.fillRect(480, 0, 10, 1024);
  const cx = 256,
    cy = 400;
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24,
      l = i % 2 ? 205 : 158;
    g.beginPath();
    g.moveTo(cx + Math.cos(a - 0.055) * 116, cy + Math.sin(a - 0.055) * 116);
    g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l);
    g.lineTo(cx + Math.cos(a + 0.055) * 116, cy + Math.sin(a + 0.055) * 116);
    g.fill();
  }
  g.beginPath();
  g.arc(cx, cy, 100, 0, TAU);
  g.fill();
  g.fillStyle = base;
  g.beginPath();
  g.arc(cx, cy, 76, 0, TAU);
  g.fill();
  g.fillStyle = ink;
  // the nail, straight down through the sun
  g.beginPath();
  g.moveTo(cx - 46, cy - 34);
  g.lineTo(cx + 46, cy - 34);
  g.lineTo(cx + 40, cy - 12);
  g.lineTo(cx + 15, cy - 6);
  g.lineTo(cx + 9, cy + 330);
  g.lineTo(cx, cy + 410);
  g.lineTo(cx - 9, cy + 330);
  g.lineTo(cx - 15, cy - 6);
  g.lineTo(cx - 40, cy - 12);
  g.fill();
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${Math.random() < 0.5 ? '30,14,8' : '214,178,128'},${Math.random() * 0.09})`;
    g.beginPath();
    g.ellipse(Math.random() * 512, Math.random() * 1024, Math.random() * 40, Math.random() * 70, 0, 0, 7);
    g.fill();
  }
  const gr = g.createLinearGradient(0, 620, 0, 1024);
  gr.addColorStop(0, 'rgba(150,110,70,0)');
  gr.addColorStop(1, 'rgba(150,110,70,.55)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 1024);
  // torn hem and moth holes
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.moveTo(0, 1024);
  let y = 985;
  for (let x = 0; x <= 512; x += 16) {
    y = clamp(y + rand(-34, 34), 900, 1016);
    g.lineTo(x, y);
  }
  g.lineTo(512, 1024);
  g.fill();
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.ellipse(rand(40, 470), rand(560, 930), rand(3, 13), rand(4, 22), rand(3), 0, 7);
    g.fill();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function mkBanners() {
  const L = (DR.ban = DR.ban || []);
  const g = new T.PlaneGeometry(1, 1, 14, 26).translate(0, -0.5, 0);
  for (let k = 0; k < 3; k++) {
    const l = L.filter(b => b.k === k);
    if (!l.length) continue;
    const m = new T.MeshStandardMaterial({
      map: bannerTex(k),
      normalMap: AS.t.linen.nor,
      normalScale: new T.Vector2(0.8, 0.8),
      alphaTest: 0.5,
      side: T.DoubleSide,
      roughness: 0.95,
      envMapIntensity: 0.9
    });
    const wave = `float hh=-position.y;float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.4;float gu=.55+.45*sin(gT*.55+ph);float am=hh*(.05+.17*gu);float sx=length(instanceMatrix[0].xyz);
#define WV(px,py) (am*(sin(px*5.+py*4.5-gT*2.6+ph)+.45*sin(px*11.-py*8.+gT*4.1+ph*2.)))`;
    m.onBeforeCompile = q => {
      T.GHOOK.call(m, q);
      q.vertexShader = q.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float gT;')
        .replace(
          '#include <beginnormal_vertex>',
          wave +
            '\nfloat w0=WV(position.x,position.y),w1=WV((position.x+.02),position.y),w2=WV(position.x,(position.y+.02));vec3 objectNormal=normalize(vec3(-(w1-w0)*50.,-(w2-w0)*50./3.,1.));'
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\ntransformed.z+=WV(position.x,position.y)+hh*hh*.10*gu;'
        );
    };
    m.defines = { ...m.defines, BANNER: 1 };
    const I = new T.InstancedMesh(g, m, l.length),
      M = new T.Matrix4();
    l.forEach((b, i) => {
      M.compose(
        new V3(b.x, b.y, b.z),
        new T.Quaternion().setFromAxisAngle(new V3(0, 1, 0), b.a),
        new V3(b.w, b.h, 1)
      );
      I.setMatrixAt(i, M);
    });
    I.castShadow = I.receiveShadow = true;
    I.frustumCulled = false;
    I.userData.nosky = 1;
    I.customDepthMaterial = (() => {
      const d = new T.MeshDepthMaterial({
        depthPacking: T.RGBADepthPacking,
        map: m.map,
        alphaTest: 0.5,
        side: T.DoubleSide
      });
      d.onBeforeCompile = q => {
        q.uniforms.gT = GU.gT;
        q.vertexShader = q.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float gT;')
          .replace(
            '#include <begin_vertex>',
            wave + '\n#include <begin_vertex>\ntransformed.z+=WV(position.x,position.y)+hh*hh*.10*gu;'
          );
      };
      return d;
    })();
    scene.add(I);
  }
}
const hang = (B, x, y, z, a, w, h, k = 0) => {
  const p = B.w(x, y, z);
  (DR.ban = DR.ban || []).push({ x: p[0], y: p[1], z: p[2], a: B.a + a, w, h, k });
};
// a line that sags between two points
function wire(B, a, b, sag, r = 0.012, col = 0x1c1714) {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    pts.push(new V3(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)));
  }
  B.geo('plain', new T.TubeGeometry(new T.CatmullRomCurve3(pts), 14, r, 4), 0, 0, 0, col);
  return t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)];
}
function candle(B, x, y, z, s = 1, n = 0) {
  if (n) {
    PW(B, 'brass_candleholders#' + (n - 1), x, y, z, hsh((x * 9) | 0, (z * 9) | 0) * 6, s);
    if (n === 3) B.geo('glow', SPH, x, y + 0.385 * s, z, 0xffffff, { sx: 0.008, sy: 0.022, sz: 0.008 });
    return;
  }
  const h = 0.05 + 0.14 * hsh((x * 31) | 0, (z * 29) | 0);
  B.cyl('bone', 0.018, 0.024, h, x, y + h / 2, z, 0xe8d8b4, { seg: 9 });
  B.cyl('bone', 0.03, 0.045, 0.012, x, y + 0.006, z, 0xe0cfa8, { seg: 9 });
  B.geo('glow', SPH, x, y + h + 0.022, z, 0xffffff, { sx: 0.0075, sy: 0.02, sz: 0.0075 });
}
const shrine = (B, x, y, z, n = 16, r = 0.9) => {
  for (let i = 0; i < n; i++) {
    const a = hsh(i, (x * 7) | 0) * TAU,
      d = r * Math.sqrt(hsh(i + 3, (z * 5) | 0));
    candle(B, x + Math.cos(a) * d, y, z + Math.sin(a) * d);
  }
};
// robes hung on a cross, arms wide, mask still on
function effigy(x, z, yaw, s = 1, y = H(x, z)) {
  const g = new T.Group(),
    per = new Person('cult', {
      robe: [0x6a4a34, 0x54403a, 0x7a5a3c][Math.abs(x | 0) % 3],
      cape: 0x3c3028,
      gear: gearFor('acolyte', Math.abs(z | 0) % 3),
      mask: MASKS().bronze
    });
  per.mix.stopAllAction();
  g.add(per.root);
  per.root.position.y = 1.05;
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  g.scale.setScalar(s);
  scene.add(g);
  g.updateMatrixWorld(true);
  const b = per.b,
    f = new V3(-Math.sin(yaw), 0, -Math.cos(yaw)),
    r = new V3(Math.cos(yaw), 0, -Math.sin(yaw)),
    d = (a, u, c) =>
      new V3()
        .addScaledVector(r, a)
        .addScaledVector(f, c)
        .add(new V3(0, u, 0))
        .normalize();
  for (const [S, k] of [
    ['R', 1],
    ['L', -1]
  ]) {
    point(b[S + '_UpperArm'], b[S + '_Forearm'], d(k, 0.16, 0));
    b[S + '_UpperArm'].updateWorldMatrix(false, true);
    point(b[S + '_Forearm'], b[S + '_Hand'], d(k, 0.05 + 0.1 * k, 0.05));
    point(b[S + '_Thigh'], b[S + '_Calf'], d(0.04 * k, -1, 0.05));
    b[S + '_Thigh'].updateWorldMatrix(false, true);
    point(b[S + '_Calf'], b[S + '_Foot'], d(0, -1, -0.12));
  }
  point(b.Neck, b.Head, d(0.25, 0.8, 0.75));
  g.updateMatrixWorld(true);
  per.mesh.forEach(m => (m.userData.nosky = 1));
  g.traverse(o => (o.matrixAutoUpdate = false));
  DR.eff = DR.eff || [];
  DR.eff.push(g);
  const B = new Batch();
  B.at(x, y, z, yaw, () => {
    B.box('wood', 0.16 * s, 3.5 * s, 0.16 * s, 0, 1.6 * s, 0.22 * s, 0x7a6048, { col: false });
    B.box('wood', 1.9 * s, 0.12 * s, 0.12 * s, 0, 2.5 * s, 0.2 * s, 0x7a6048, {
      col: false,
      rot: 1,
      rz: 0.03
    });
    B.col(0, 1.5 * s, 0.15 * s, 0.2, 1.5 * s, 0.2, { so: true, sh: false });
    for (let i = 0; i < 20; i++) {
      const a = (i * TAU) / 20;
      B.box(
        'gold',
        0.02,
        0.3 * s,
        0.012,
        Math.cos(a) * 0.5 * s,
        2.92 * s + Math.sin(a) * 0.5 * s,
        0.3 * s,
        0xffffff,
        { col: false, rz: a + PI / 2 }
      );
    }
    B.geo('gold', new T.TorusGeometry(0.36 * s, 0.02, 8, 40), 0, 2.92 * s, 0.3 * s, 0xffffff);
    shrine(B, 0, 0.0, -0.55, 14, 0.75);
  });
  B.done();
}
function pole(B, x, z, yaw, h = 7.4) {
  const y = H(x, z);
  const S = B.a;
  B.at(x, y, z, yaw, () => {
    B.cyl('wood', 0.09, 0.14, h + 0.6, 0, h / 2 - 0.3, 0, 0x8a7058, { seg: 10 });
    for (const [u, w] of [
      [h - 0.45, 2],
      [h - 1.15, 1.5]
    ]) {
      B.box('wood', w, 0.1, 0.12, 0, u, 0.1, 0x7a6048, { col: false, rot: 1 });
      for (const k of [-0.9, -0.45, 0.45, 0.9])
        if (Math.abs(k) < w / 2) B.cyl('glass', 0.028, 0.04, 0.12, k, u + 0.11, 0.1, 0x6fa89a, { seg: 9 });
    }
    B.col(0, h / 2, 0, 0.13, h / 2, 0.13);
  });
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return [-0.9, -0.45, 0.45, 0.9].map(k => [x + k * c + 0.1 * s, y + h - 0.28, z - k * s + 0.1 * c]);
}
function line(B, pts) {
  let prev = null;
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i],
      q = pts[Math.min(i + 1, pts.length - 1)],
      p = pts[Math.max(i - 1, 0)],
      yaw = Math.atan2(q[0] - p[0], q[1] - p[1]);
    const c = pole(B, x, z, yaw, 7 + hsh(i, x | 0) * 0.6);
    if (prev)
      c.forEach((e, k) => {
        if (hsh(i * 3 + k, 7) > 0.16) wire(B, prev[k], e, 0.7 + hsh(i, k) * 0.5);
        else {
          wire(
            B,
            prev[k],
            [prev[k][0] + rand(-0.6, 0.6), H(prev[k][0], prev[k][2]) + 0.05, prev[k][2] + rand(-0.6, 0.6)],
            0.0
          );
        }
      });
    prev = c;
  }
}
function dress() {
  const B = new Batch(),
    r = rng(77);
  const tm = n => {
    if (TST) console.warn('dress', n, Math.round(performance.now()));
  };
  tm(0);
  // wires from the depot to the telegraph office, and south down the wash road
  const run = (x0, z0, x1, z1, n) =>
    [...Array(n)].map((_, i) => [lerp(x0, x1, i / (n - 1)), lerp(z0, z1, i / (n - 1))]);
  line(B, run(-31, -34, -186, 8, 7));
  line(B, [
    [11.4, 52],
    [14, 80],
    [20, 108],
    [27, 136],
    [33, 162]
  ]);
  line(B, [
    [-10.6, -39],
    [-11, -62],
    [-14, -92],
    [-13, -122]
  ]);
  B.x = B.y = B.z = B.a = 0;
  const ty = 2;
  // across the street: rope, lanterns, rags of bunting
  for (const [z, h] of [
    [16.5, 5.6],
    [-1.5, 5.2],
    [-19, 5.4],
    [31, 5.8]
  ]) {
    const f = wire(B, [-12.6, h, z], [12.4, h + 0.3, z + 1.2], 0.9, 0.014, 0x3a2c20);
    for (let i = 1; i < 7; i++) {
      const p = f(i / 7);
      PW(B, 'Lantern_01', p[0], p[1] - 0.4, p[2], i, 1.15);
      B.cyl('plain', 0.006, 0.006, 0.12, p[0], p[1] - 0.05, p[2], 0x3a2c20, { seg: 5 });
      B.geo('glow', SPH, p[0], p[1] - 0.24, p[2], 0xffffff, { sx: 0.018, sy: 0.034, sz: 0.018 });
    }
    for (let i = 0; i < 22; i++) {
      if (hsh(i, z | 0) < 0.3) continue;
      const p = f((i + 0.5) / 22);
      hang(B, p[0], p[1], p[2], 0, 0.34, 0.5 + 0.2 * hsh(i, 3), i % 3);
    }
  }
  tm(1);
  // the cult has hung its colours on everything
  for (const k of [-1, 1]) hang(B, k * 3.7, 6.6, -49.72, 0, 1.5, 4.6, 0);
  hang(B, 0, 14.6, -50.2, 0, 1.8, 3.4, 0);
  hang(B, -13.3, 7.8, 19.2, PI / 2, 1.3, 3.6, 0);
  hang(B, -13.3, 7.8, 28.8, PI / 2, 1.3, 3.6, 0);
  hang(B, 13.7, 7.6, -3.2, -PI / 2, 1.3, 3.6, 1);
  hang(B, 13.7, 7.6, -12.8, -PI / 2, 1.3, 3.6, 1);
  hang(B, -13.8, 5.8, -11, PI / 2, 1.5, 3, 2);
  for (const [x, z, a] of [
    [-9.4, 64, 0.1],
    [-4.6, 64, -0.1],
    [-24, 60, 0.3],
    [26, 58, -0.4]
  ]) {
    const y = H(x, z);
    B.cyl('wood', 0.05, 0.07, 6, x, y + 2.8, z, 0x7a6048, { seg: 8, col: 1 });
    B.box('wood', 1.5, 0.07, 0.07, x, y + 5.5, z + 0.08, 0x7a6048, { col: false, ry: a });
    B.geo('gold', SPH, x, y + 5.95, z, 0xffffff, { s: 0.11 });
    hang(B, x, y + 5.45, z + 0.14, a, 1.25, 3.8, 0);
  }
  {
    const s = SITES.spire;
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + (i * PI) / 2,
        x = s.x + Math.cos(a) * 22,
        z = s.z + Math.sin(a) * 22;
      hang(
        B,
        x - Math.cos(a) * 1.55,
        s.h + 12.5,
        z - Math.sin(a) * 1.55,
        Math.atan2(-Math.cos(a), -Math.sin(a)),
        1.7,
        7.5,
        i % 2
      );
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.2;
      shrine(B, s.x + Math.cos(a) * 12.6, s.h + 0.36, s.z + Math.sin(a) * 12.6, 10, 0.7);
    }
  }
  {
    const s = SITES.rail;
    for (const q of [-1, 1]) hang(B, s.x - 12.75, s.h + 5.4, s.z - 6 + q * 4.6, PI / 2, 1.2, 2.9, 1);
  }
  {
    const s = SITES.glass;
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.4;
      hang(
        B,
        s.x + Math.cos(a) * 3.55,
        s.h + 12.4,
        s.z + Math.sin(a) * 3.55,
        Math.atan2(Math.cos(a), Math.sin(a)),
        1.6,
        7,
        0
      );
    }
  }
  {
    const s = SITES.gallow;
    hang(B, s.x - 3.5, s.h + 1.9, s.z + 2.55, 0, 2.2, 1.7, 0);
    hang(B, s.x + 2, s.h + 1.9, s.z + 2.55, 0, 2.2, 1.7, 0);
  }
  tm(2);
  // warnings by the road
  for (const [x, z, a, s] of [
    [-13, 76, PI, 1.05],
    [7, 70, PI, 1],
    [-70, 14, -1.4, 1],
    [74, -4, 1.5, 1.05],
    [22, 120, PI, 1],
    [-6, -110, 0, 1.1],
    [6, -150, 0, 1],
    [-168, 16, -1.5, 1],
    [168, -20, 1.4, 1],
    [108, -150, 2, 1]
  ])
    effigy(x, z, a, s);
  tm(3);
  // clutter, by hand
  const at = (n, x, z, a = 0, s = 1, o = {}) => {
    const y = H(x, z);
    put(n, x, y + (o.y || 0), z, a, s, o);
  };
  for (const [x, z, a] of [
    [-12.4, 12.4, 1],
    [12.9, 30.6, 2],
    [-27, -16, 4],
    [27, -17, 1],
    [33, 30, 3],
    [-36, 34, 2]
  ]) {
    at('wooden_barrels_01#3', x, z, a);
    at('wooden_barrels_01#2', x + 0.8, z + 0.5, a + 2);
    at('wooden_barrels_01#4', x - 0.6, z + 0.7, a + 4);
  }
  for (const [x, z, a] of [
    [14.2, -15, 0],
    [-13.8, 29, 2],
    [-14, -23, 1]
  ])
    at('wicker_basket_01', x, z, a, 1.2, { y: 0.2 });
  at('wooden_ladder', -27.5, 8, 1.2, 1.25);
  at('wooden_broom', -13.9, 3.2, 0.3, 1, { y: 0.22, rx: -0.18 });
  at('picke_dirty_01', 26, 7, 1, 1, { y: 0.05, rx: PI / 2 - 0.05 });
  {
    const s = SITES.rail,
      q = (x, z) => [s.x + x, s.z + z];
    for (const [x, z, a, k] of [
      [-10.6, -3, 0.3, 0],
      [-10.4, -2.2, 0.7, 1],
      [-10.7, -8.6, 1.8, 0],
      [4, -16, 2, 1],
      [2.6, 10, 0.8, 0]
    ]) {
      const [X, Z] = q(x, z);
      put('vintage_suitcase#' + k, X, s.h + (x < -9 ? 0.23 : 0.0), Z, a, 1);
    }
    at('picke_dirty_01', ...q(11, 2), 2, 1, { y: 0.05, rx: PI / 2 - 0.05 });
  }
  {
    const s = SITES.bone;
    for (let i = 0; i < 4; i++)
      at('picke_dirty_01', s.x + [16, 18, -16, -19][i], s.z + [-6, 5, 8, -14][i], i * 2, 1, {
        y: i % 2 ? 0.95 : 0.04,
        rx: i % 2 ? PI - 0.25 : PI / 2 - 0.05
      });
    shrine(B, s.x, s.h, s.z - 34.5, 30, 2.2);
  }
  {
    const s = SITES.farm;
    at('wooden_ladder', s.x + 8, s.z + 2, 2, 1.25);
    at('wooden_barrels_01#2', s.x + 5, s.z + 6, 1);
  }
  const red = () => new T.Color(0.98, 0.87, 0.77).multiplyScalar(0.6 + r() * 0.22);
  // the street itself, with a day's work left lying in it
  for (const [n, x, z, a, s, o] of [
    ['wooden_picnic_table', -13.6, 37.5, 0.2, 0.8],
    ['old_military_crate', -12.4, 1.6, 1.4, 0.8],
    ['old_military_crate', -12.5, 1.55, 1.5, 0.8, { y: 0.24 }],
    ['wooden_crate_01', 12.8, 19.4, 0.4, 1.15],
    ['wooden_crate_01', 13.0, 19.9, 1.2, 1.0, { y: 0.42 }],
    ['tree_stump_01', 12.6, 2.6, 1, 0.55],
    ['wooden_axe', 12.5, 2.75, 0.6, 1.2, { y: 0.42, rz: 0.6 }],
    ['wine_barrel_01', -12.2, -6.2, 1, 1],
    ['wine_barrel_01', -12.9, -5.6, 2, 1],
    ['wooden_bucket_01', -11.2, -5.4, 1, 1.1],
    ['painted_wooden_bench', -12.2, -34.6, PI / 2, 1],
    ['Rockingchair_01', 12.6, -27.8, -1.8, 1],
    ['ceramic_pot', 12.2, -20.7, 0, 1],
    ['potted_plant_02', -12.6, -16.4, 1, 0.9],
    ['jug_01', -13.4, 37.9, 1, 1.2, { y: 0.6 }],
    ['brass_pan_01', -13.9, 37.2, 2, 1, { y: 0.6 }],
    ['folding_wooden_stool', -11.9, 36.6, 1, 1],
    ['wooden_bowl_01', -13.2, 37.1, 0, 1, { y: 0.6 }],
    ['watering_can_metal_01', 11.8, 29.2, 2, 1.3],
    ['vintage_suitcase#0', -11.6, -31.4, 0.4, 1],
    ['wooden_ladder', 14.4, 14.6, 1.6, 1.25]
  ])
    at(n, x, z, a, s, o || {});
  for (const [x, z, h] of [
    [-13.6, 37.5, 0.75],
    [-12.4, 1.6, 0.5],
    [12.8, 19.4, 0.6],
    [-12.5, -5.9, 0.9]
  ])
    addCol(x, H(x, z) + h / 2, z, 0.7, h / 2, 0.6, 0, { wood: true });
  {
    const hb = (x, z, a, k = 0) => {
      const y = H(x, z);
      B.geo('shake', new T.BoxGeometry(1.15, 0.52, 0.62, 3, 2, 2), x, y + 0.25 + k * 0.52, z, 0xd6b25c, {
        ry: a,
        uv: [1.6, 1]
      });
      if (!k) addCol(x, y + 0.3, z, 0.55, 0.3, 0.33, a, { wood: true });
    };
    hb(26.4, 11.6, 0.3);
    hb(27.7, 11.9, 0.5);
    hb(27.1, 11.7, 0.4, 1);
    hb(30.2, 2.6, 1.2);
    hb(12.2, -3.8, 1.5);
    hb(12.3, -5, 1.6);
    hb(12.2, -4.4, 1.4, 1);
  }
  {
    const R0 = rng(404);
    for (let i = 0; i < 230; i++) {
      const sd = R0() < 0.5 ? -1 : 1,
        x = R0() < 0.72 ? sd * (7.5 + R0() * 5.5) : (R0() - 0.5) * 13,
        z = -46 + R0() * 112,
        k = R0(),
        a = R0() * TAU,
        y = H(x, z);
      if (k < 0.42)
        put('namaqualand_stones_01#' + ((R0() * 5) | 0), x, y - 0.01, z, a, 0.9 + R0() * 1.5, { sh: false });
      else if (k < 0.66)
        B.box(
          'wood',
          0.06 + R0() * 0.1,
          0.025,
          0.35 + R0() * 1.1,
          x,
          y + 0.025,
          z,
          [0x8a7a66, 0x6a5a4a, 0xa08c70][i % 3],
          { col: false, ry: a, rz: (R0() - 0.5) * 0.12 }
        );
      else if (k < 0.78)
        B.box('bone', 0.2, 0.003, 0.28, x, y + 0.02, z, 0xd8c9a2, {
          col: false,
          ry: a,
          rx: (R0() - 0.5) * 0.14
        });
      else if (k < 0.88)
        B.cyl('iron', 0.02 + R0() * 0.03, 0.02 + R0() * 0.03, 0.02, x, y + 0.015, z, 0x5a4a3c, { seg: 8 });
      else
        B.box('shake', 0.3 + R0() * 0.5, 0.02, 0.25 + R0() * 0.4, x, y + 0.012, z, 0xc8a858, {
          col: false,
          ry: a
        });
    }
  }
  // saguaros, in ones and twos
  {
    const R0 = rng(1430);
    let k = 0,
      g = 0;
    while (k < 44 && g++ < 1500) {
      const a = R0() * TAU,
        d = 62 + R0() * 225,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d;
      if (
        roadD(x, z)[0] < 7 ||
        wayD(x, z) < 3 ||
        grad(x, z, 2) > 0.8 ||
        SL.some(s => Math.hypot(x - s.x, z - s.z) < s.r * (s.r > 80 ? 0.72 : 0.95)) ||
        Math.hypot(x - 92, z - 66) < 9 ||
        Math.hypot(x + 118, z + 66) < 9 ||
        rayCol(x, H(x, z) + 30, z, 0, -1, 0, 30.4, 'so') >= 0
      )
        continue;
      const s = R0() < 0.25 ? 0.45 + R0() * 0.25 : 0.8 + R0() * 0.55;
      put('saguaro', x, H(x, z) - 0.12, z, R0() * 6, [s, s * (0.92 + R0() * 0.2), s], {
        rz: (R0() - 0.5) * 0.06,
        c: new T.Color().setScalar(0.78 + R0() * 0.26)
      });
      addCol(x, H(x, z) + 2.4 * s, z, 0.24 * s, 2.6 * s, 0.24 * s, 0, {});
      k++;
    }
  }
  // how far the ground falls within r metres
  const drop = (x, z, r) => {
    let m = 0;
    for (let i = 0; i < 16; i++) {
      const k = i % 2 ? 1 : 0.6;
      m = Math.min(
        m,
        H(x + Math.cos((i / 16) * TAU) * r * k, z + Math.sin((i / 16) * TAU) * r * k) - H(x, z)
      );
    }
    return m;
  };
  // a stone arch across the south road, and pillars standing about in the open like people waiting
  {
    let X = 24,
      bd = 9e9;
    for (let q = -30; q < 80; q += 0.5) {
      const k = roadD(q, 128)[0];
      if (k < bd) {
        bd = k;
        X = q;
      }
    }
    let X2 = X;
    bd = 9e9;
    for (let q = -30; q < 80; q += 0.5) {
      const k = roadD(q, 136)[0];
      if (k < bd) {
        bd = k;
        X2 = q;
      }
    }
    const a = Math.atan2(X2 - X, 8),
      s = 1.4,
      y = H(X, 128) - 0.5,
      c = Math.cos(a),
      n = Math.sin(a);
    put('arch_a', X, y, 128, a, s, { c: red() });
    for (const [lx, hw] of [
      [-8, 3.9],
      [7.9, 3.9]
    ])
      for (const [h, k] of [
        [2, 1],
        [6, 0.86]
      ])
        addCol(X + lx * s * c, y + h * s, 128 - lx * s * n, hw * s * k, 2.4 * s, 3.2 * s * k, a);
    addCol(X, y + 10.6 * s, 128, 8 * s, 1.2 * s, 2.2 * s, a);
  }
  {
    const R0 = rng(77);
    let k = 0,
      g = 0;
    while (k < 9 && g++ < 400) {
      const a = R0() * TAU,
        d = 105 + R0() * 165,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d;
      if (
        roadD(x, z)[0] < 13 ||
        wayD(x, z) < 12 ||
        arrD(x, z)[0] < 16 ||
        grad(x, z, 3) > 0.55 ||
        SL.some(s => Math.hypot(x - s.x, z - s.z) < s.r + 12) ||
        Math.hypot(x - 92, z - 66) < 30 ||
        Math.hypot(x + 118, z + 66) < 30
      )
        continue;
      for (let i = 0; i < 3 + ((R0() * 3) | 0); i++) {
        const X = x + (R0() - 0.5) * 22,
          Z = z + (R0() - 0.5) * 22;
        if (roadD(X, Z)[0] < 9) continue;
        const n = R0() < 0.55 ? 'hoodoo_a' : 'hoodoo_b',
          s = 0.8 + R0() * 1.1;
        const ry = R0() * 6,
          sy = s * (0.9 + R0() * 0.5),
          c = red(); // drawn even if it is not used, or everything after it would move
        if (drop(X, Z, 3.4 * s) < -2 * sy) continue; // half over an edge
        put(n, X, H(X, Z) - 0.35, Z, ry, [s, sy, s], { c });
        addCol(X, H(X, Z) + 2.6 * s, Z, 1.45 * s, 3 * s, 1.45 * s);
      }
      k++;
    }
  }
  // scanned cliff faces set into the high ground
  const cl = (n, x, z, a, s, dy = 0, c = null, cw = 1) => {
    if (wayD(x, z) < 11 || arrD(x, z)[0] < 15 || MESA.some(m => Math.hypot(m.x - x, m.z - z) < m.a + 4))
      return;
    const D = { mesa_b: [9.9, 5.6, 8], mesa_a: [20.4, 7.2, 9], mesa_c: [6.4, 4.8, 6] }[n],
      cs = Math.cos(a),
      sn = Math.sin(a);
    let y = H(x, z);
    const y9 = y;
    for (const [i, j] of [
      [-1, 1],
      [0, 1],
      [1, 1],
      [-1, 0],
      [1, 0],
      [-1, -1],
      [1, -1]
    ]) {
      const X = i * D[0] * s * 0.44,
        Z = j * D[2] * s * 0.44;
      y = Math.min(y, H(x + X * cs + Z * sn, z - X * sn + Z * cs));
    }
    y = Math.max(y, y9 - D[1] * s * 0.45) + dy * 0.5;
    // its foot goes 3 m down and out. Where the ground falls further than that it would hang over the edge
    for (let i = 0; i < 16; i++) {
      const X = Math.cos((i / 16) * TAU) * D[0] * s * 0.58,
        Z = Math.sin((i / 16) * TAU) * D[2] * s * 0.66;
      if (H(x + X * cs + Z * sn, z - X * sn + Z * cs) < y - 2.8 * s) return;
    }
    put(n, x, y, z, a, s, { c });
    addCol(x, y + D[1] * s * 0.44, z, D[0] * s * 0.27, D[1] * s * 0.44, D[2] * s * 0.36, a);
    for (const k of [-1, 1])
      addCol(
        x + cs * k * D[0] * s * 0.33,
        y + D[1] * s * 0.34,
        z - sn * k * D[0] * s * 0.33,
        D[0] * s * 0.1,
        D[1] * s * 0.34,
        D[2] * s * 0.27,
        a
      );
  };
  {
    const s = SITES.bone;
    for (const k of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const z = s.z - 62 + i * 24 + r() * 6,
          x = s.x + Math.sin(z * 0.03) * 5 + k * (45.5 + r() * 3);
        cl(
          i % 3 === 1 ? 'mesa_b' : 'mesa_a',
          x,
          z,
          (k > 0 ? -PI / 2 : PI / 2) + (r() - 0.5) * 0.3,
          (i % 3 === 1 ? 2.4 : 1.5) + r() * 0.5,
          -2.4,
          red()
        );
      }
  }
  {
    const s = SITES.spire;
    for (let i = 0; i < 9; i++) {
      const a = -0.35 * PI + (i / 9) * TAU * 0.98;
      if (Math.abs(Math.cos(a)) < 0.32 && Math.sin(a) > 0) continue;
      const d = 56 + r() * 8;
      cl(
        i % 2 ? 'mesa_a' : 'mesa_b',
        s.x + Math.cos(a) * d,
        s.z + Math.sin(a) * d,
        -a - PI / 2,
        (i % 2 ? 1.25 : 2) + r() * 0.6,
        -1.6,
        red()
      );
    }
  }
  for (const [k, n] of [
    ['rail', 4],
    ['glass', 5],
    ['gallow', 3],
    ['well', 3],
    ['wagon', 3],
    ['farm', 2]
  ]) {
    const s = SITES[k];
    for (let i = 0; i < n; i++) {
      let a,
        x,
        z,
        t = 0;
      do {
        a = r() * TAU;
        const d = s.r + 10 + r() * 12;
        x = s.x + Math.cos(a) * d;
        z = s.z + Math.sin(a) * d;
      } while (t++ < 20 && roadD(x, z)[0] < 16);
      cl(
        r() < 0.45 ? 'mesa_a' : r() < 0.5 ? 'mesa_c' : 'mesa_b',
        x,
        z,
        -a - PI / 2 + (r() - 0.5) * 0.6,
        1.1 + r() * 0.7,
        -1.3,
        red()
      );
      for (let j = 0; j < 3; j++) {
        const X = x + (r() - 0.5) * 11,
          Z = z + (r() - 0.5) * 11;
        at('namaqualand_boulder_0' + (4 + ((r() * 3) | 0)), X, Z, r() * 6, 0.6 + r() * 1.2, {
          y: -0.15,
          c: red()
        });
      }
    }
  }
  tm(4);
  let c = 0,
    t = 0;
  while (c < 26 && t++ < 900) {
    const x = (r() - 0.5) * 640,
      z = (r() - 0.5) * 640;
    if (roadD(x, z)[0] < 24 || SL.some(s => Math.hypot(x - s.x, z - s.z) < s.r + 16)) continue;
    const gx = H(x + 3, z) - H(x - 3, z),
      gz = H(x, z + 3) - H(x, z - 3),
      g = Math.hypot(gx, gz);
    if (g < 2.6 || g > 5) continue;
    const a = Math.atan2(-gx, -gz);
    cl(r() < 0.6 ? 'mesa_a' : 'mesa_b', x, z, a, 1 + r() * 0.8, -1.8, red());
    c++;
  }
  tm(5);
  mkBanners();
  B.done();
  tm(6);
}
/* ---------- underfoot: grass and stones that follow you, always the same ones in the same place ---------- */
let SKT = null;
const roofAt = (x, z) => {
  if (x > 600) return 99;
  if (!SKT) return -99;
  const n = SKT.n,
    i = clamp((((x + 380) / 760) * n) | 0, 0, n - 1),
    j = clamp((((z + 380) / 760) * n) | 0, 0, n - 1);
  return SKT.a[(j * n + i) * 4];
};
function mkUnder() {
  const p = [],
    nn = [],
    c = [],
    ix = [],
    r = rng(3);
  for (let i = 0; i < 13; i++) {
    const a = r() * TAU,
      l = 0.16 + r() * 0.26,
      d = 0.05 + r() * 0.2,
      w = 0.0035 + r() * 0.003,
      b = p.length / 3,
      x = Math.cos(a) * 0.03 * r(),
      z = Math.sin(a) * 0.03 * r(),
      ex = Math.cos(a) * d,
      ez = Math.sin(a) * d,
      px = -Math.sin(a) * w,
      pz = Math.cos(a) * w;
    p.push(
      x - px,
      0,
      z - pz,
      x + px,
      0,
      z + pz,
      x + ex * 0.35 - px * 0.8,
      l * 0.62,
      z + ez * 0.35 - pz * 0.8,
      x + ex * 0.35 + px * 0.8,
      l * 0.62,
      z + ez * 0.35 + pz * 0.8,
      x + ex,
      l * (0.8 + r() * 0.2),
      z + ez
    );
    for (let k = 0; k < 5; k++) {
      nn.push(Math.cos(a) * 0.25, 0.92, Math.sin(a) * 0.25);
      const s = k < 2 ? 0.4 : k < 4 ? 0.85 : 1.1;
      c.push(s, s, s);
    }
    ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setIndex(ix);
  const gm = new T.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 1,
    envMapIntensity: 0.7
  });
  gm.sway = 0.35;
  const s = new T.IcosahedronGeometry(1, 1),
    q = s.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const v = new V3().fromBufferAttribute(q, i),
      f = 0.72 + 0.5 * hsh((v.x * 50) | 0, (v.z * 50) | 0, (v.y * 50) | 0);
    q.setXYZ(i, v.x * f, v.y * f * 0.62, v.z * f);
  }
  s.computeVertexNormals();
  const u = s.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.4, u.getY(i) * 0.4);
  const sm = new T.MeshStandardMaterial({
    map: AS.t.rock.map,
    normalMap: AS.t.rock.nor,
    roughness: 1,
    envMapIntensity: 0.7
  });
  sm.dust = 0.6;
  DR.gr = new T.InstancedMesh(g, gm, 2600);
  DR.st = new T.InstancedMesh(s, sm, 1700);
  for (const m of [DR.gr, DR.st]) {
    m.frustumCulled = false;
    m.receiveShadow = true;
    m.castShadow = true;
    m.count = 0;
    scene.add(m);
  }
  DR.ux = 1e9;
  // your own footprints
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 128;
  const x = cv.getContext('2d');
  x.fillStyle = '#000';
  x.filter = 'blur(3px)';
  x.beginPath();
  x.ellipse(32, 42, 17, 32, 0, 0, 7);
  x.fill();
  x.beginPath();
  x.ellipse(32, 100, 13, 17, 0, 0, 7);
  x.fill();
  const ft = new T.CanvasTexture(cv);
  DR.fp = new T.InstancedMesh(
    new T.PlaneGeometry(0.13, 0.33).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
      map: ft,
      color: 0x24160c,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    }),
    160
  );
  DR.fp.frustumCulled = false;
  DR.fp.count = 0;
  DR.fi = 0;
  scene.add(DR.fp);
  // dust that only shows where the light catches it
  const n = 1400,
    pp = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) pp[i] = Math.random();
  const pg = new T.BufferGeometry();
  pg.setAttribute('position', new T.BufferAttribute(pp, 3));
  const pm = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: {
      cp: vU.cp,
      n: vU.n,
      nM: vU.nM,
      lc: vU.lc,
      t: GU.gT,
      h: PM.uniforms.h,
      sk: GU.gSky,
      sr: GU.gSkyR
    },
    vertexShader: `#include <packing>
uniform vec3 cp,lc;uniform sampler2D n,sk;uniform vec4 sr;uniform mat4 nM;uniform float t,h;varying vec3 c;void main(){vec3 d=vec3(t*.10+sin(t*.5+position.y*30.)*.16,sin(t*.4+position.x*40.)*.2-t*.02,t*.05+cos(t*.45+position.x*20.)*.16);vec3 b=vec3(9.,5.,9.);vec3 w=mod(position*b+d-cp+b*.5,b)-b*.5+cp;vec3 s=(nM*vec4(w,1.)).xyz;float l=step(s.z-.0006,unpackRGBAToDepth(texture2D(n,s.xy)));float in_=smoothstep(.4,1.,texture2D(sk,(w.xz-sr.xy)/sr.z).r-w.y);vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;float z=-m.z;gl_PointSize=clamp(.0055*h/z,1.,7.);float tw=.6+.4*sin(t*2.+position.z*60.);c=lc*l*(.03+.10*in_)*tw*smoothstep(.35,1.1,z)*(1.-smoothstep(3.,4.5,z));}`,
    fragmentShader:
      'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(1.-smoothstep(.2,1.,r)),1.);}'
  });
  DR.mo = new T.Points(pg, pm);
  DR.mo.frustumCulled = false;
  scene.add(DR.mo);
}
const _um = new T.Matrix4(),
  _uq = new T.Quaternion(),
  _ue = new T.Euler(),
  _us = new V3(),
  _up = new V3(),
  _uc = new T.Color();
function updUnder() {
  if (!DR.gr || UG) return;
  const px = cam.position.x,
    pz = cam.position.z;
  if (Math.hypot(px - DR.ux, pz - DR.uz) < 2.2) return;
  DR.ux = px;
  DR.uz = pz;
  let a = 0,
    b = 0;
  const S = 1.05,
    N = 27,
    ci = Math.round(px / S),
    cj = Math.round(pz / S);
  for (let i = -N; i <= N; i++)
    for (let j = -N; j <= N; j++) {
      const d = Math.hypot(i, j) / N;
      if (d > 1) continue;
      const I = ci + i,
        J = cj + j,
        h0 = hsh(I, J, 21),
        x = (I + h0 - 0.5) * S,
        z = (J + hsh(I, J, 22) - 0.5) * S,
        m = fbm(x * 0.09, z * 0.09, 2, 0, 90),
        rd = roadD(x, z)[0],
        y = H(x, z);
      const f = 1 - ss(0.72, 1, d);
      if (roofAt(x, z) > y + 0.7) continue;
      if (b < 1700 && hsh(I, J, 23) < 0.34 + 0.5 * ss(7, 1, rd)) {
        const s = (0.012 + 0.05 * Math.pow(hsh(I, J, 24), 4)) * f * (1 + 0.5 * ss(7, 1, rd));
        if (s > 0.006) {
          _um.compose(
            _up.set(x, y + s * 0.1, z),
            _uq.setFromEuler(_ue.set(h0 * 3, h0 * 9, 0)),
            _us.set(s * 1.3, s, s)
          );
          DR.st.setMatrixAt(b, _um);
          DR.st.setColorAt(b++, _uc.setRGB(1.1, 0.88, 0.68).multiplyScalar(0.7 + h0 * 0.6));
        }
      }
      if (a < 2600 && rd > 2.6 && m > 0.47 && hsh(I, J, 25) < (m - 0.45) * 4.6) {
        const s = (0.7 + hsh(I, J, 26) * 1.1) * f;
        if (s > 0.1) {
          _um.compose(
            _up.set(x + 0.3, y - 0.01, z + 0.2),
            _uq.setFromEuler(_ue.set(0, h0 * 6.3, 0)),
            _us.set(s, s, s)
          );
          DR.gr.setMatrixAt(a, _um);
          DR.gr.setColorAt(a++, _uc.setRGB(0.62, 0.46, 0.24).multiplyScalar(0.7 + hsh(I, J, 27) * 0.6));
        }
      }
    }
  DR.gr.count = a;
  DR.st.count = b;
  for (const m of [DR.gr, DR.st]) {
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor.needsUpdate = true;
  }
}
function footprint(x, z, yaw, side) {
  if (!DR.fp) return;
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  x += c * 0.11 * side;
  z -= s * 0.11 * side;
  _um.compose(_up.set(x, H(x, z) + 0.012, z), _uq.setFromEuler(_ue.set(0, yaw, 0)), _us.set(1, 1, 1));
  DR.fp.setMatrixAt(DR.fi, _um);
  DR.fi = (DR.fi + 1) % 160;
  DR.fp.count = Math.min(160, DR.fp.count + 1);
  DR.fp.instanceMatrix.needsUpdate = true;
}
