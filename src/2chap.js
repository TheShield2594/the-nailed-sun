/* ---------- Saint Below: a mission church the desert closed over. Adobe arcades, a timber roof that is mostly holding, sand coming in where it is not ---------- */
const CHN = { hw: 3.3, h: 7.6, ah: 3.9, ow: 9.7, z0: -13.6, z1: 17.2, bay: 3.9 };
// floor heights: the step up to the altar, and the choir loft over the door is a solid of its own
const chY = (x, z) => (z < -5.9 && Math.abs(x) < 3.25 ? (z < -7.2 ? 0.44 : 0.22) : 0);
// a slab of wall with a round-headed opening in it. w,h: the slab. a: half the opening. s: where the arch springs. b: sill
function archWall(w, h, a, s, t, b = 0) {
  const S = new T.Shape(),
    X = w / 2;
  S.moveTo(-X, 0);
  if (b > 0) {
    S.lineTo(X, 0);
    S.lineTo(X, h);
    S.lineTo(-X, h);
    S.closePath();
    const o = new T.Path();
    o.moveTo(-a, b);
    o.lineTo(a, b);
    o.lineTo(a, s);
    o.absarc(0, s, a, 0, PI, false);
    o.closePath();
    S.holes.push(o);
  } else {
    S.lineTo(-a, 0);
    S.lineTo(-a, s);
    S.absarc(0, s, a, PI, 0, true);
    S.lineTo(a, 0);
    S.lineTo(X, 0);
    S.lineTo(X, h);
    S.lineTo(-X, h);
    S.closePath();
  }
  const g = new T.ExtrudeGeometry(S, {
    depth: t,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelOffset: -0.05,
    bevelSegments: 2,
    curveSegments: 16
  });
  g.translate(0, 0, -t / 2);
  const U = g.attributes.uv,
    P_ = g.attributes.position,
    N = g.attributes.normal;
  for (let i = 0; i < U.count; i++) {
    const nz = Math.abs(N.getZ(i)),
      x = P_.getX(i),
      y = P_.getY(i),
      z = P_.getZ(i);
    nz > 0.5
      ? U.setXY(i, x * 0.36, y * 0.36)
      : Math.abs(N.getY(i)) > 0.6
        ? U.setXY(i, x * 0.36, z * 0.36)
        : U.setXY(i, z * 0.36, y * 0.36);
  }
  return g;
}
// a pew somebody made by hand, and somebody else has slept on
function pew(B, x, z, w, a = 0, o = {}) {
  B.at(x, 0, z, a, () => {
    const c = o.c || 0x6a4630,
      N = { col: false };
    B.box('wood', w, 0.055, 0.42, 0, 0.46, 0.02, c, { ...N, rot: 1, rx: -0.04 });
    B.box('wood', w, 0.52, 0.045, 0, 0.82, 0.27, c, { ...N, rot: 1, rx: 0.16 });
    B.box('wood', w + 0.06, 0.06, 0.09, 0, 1.1, 0.325, c, { ...N, rot: 1 });
    B.box('wood', w, 0.16, 0.04, 0, 0.34, 0.2, 0x5a3a28, { ...N, rot: 1 });
    for (const k of [-1, 1]) {
      const X = k * (w / 2 + 0.03);
      B.box('wood', 0.07, 0.56, 0.6, X, 0.28, 0.1, 0x5e3e2a, N);
      B.box('wood', 0.07, 0.6, 0.17, X, 0.82, 0.3, 0x5e3e2a, { ...N, rx: 0.1 });
      B.cyl('wood', 0.13, 0.13, 0.075, X, 1.13, 0.32, 0x6a4630, { rz: PI / 2, seg: 18 });
      B.cyl('wood', 0.06, 0.06, 0.085, X, 1.13, 0.32, 0x3a2418, { rz: PI / 2, seg: 12 });
      B.box('wood', 0.09, 0.07, 0.66, X, 0.035, 0.1, 0x4a3020, N);
    }
    if (w > 2.4) B.box('wood', 0.06, 0.44, 0.4, 0, 0.22, 0.05, 0x5e3e2a, N);
    if (!o.nc) B.col(0, 0.5, 0.12, w / 2 + 0.05, 0.5, 0.24, { sh: false });
    if (o.books)
      for (let i = 0; i < 3; i++)
        B.box(
          'leather',
          0.13,
          0.03,
          0.18,
          -w * 0.3 + i * w * 0.28,
          0.5 + (i % 2) * 0.0,
          0.02,
          [0x5a2018, 0x28382c, 0x6a4a20][i],
          { ...N, ry: i * 1.3 }
        );
  });
}
const SHF = [];
let shfM;
function shaft(x, y, z, r0, r1, h, tx = 0, tz = 0, k = 1) {
  shfM =
    shfM ||
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      uniforms: { t: { value: 0 }, k: { value: 1 } },
      vertexShader:
        'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'varying vec2 u;varying vec3 n,v;uniform float t,k;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float s(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float e=pow(abs(dot(normalize(n),normalize(v))),1.6);float st=.65+.35*s(vec2(u.x*26.,t*.05));float d=.75+.25*s(vec2(u.x*8.+t*.04,u.y*5.+t*.22));gl_FragColor=vec4(vec3(1.,.66,.30)*e*st*d*smoothstep(0.,.35,u.y)*(.35+.65*u.y)*.20*k,1.);}'
    });
  const m = new T.Mesh(
    new T.CylinderGeometry(r0, r1, h, 30, 1, true),
    k === 1 ? shfM : Object.assign(shfM.clone(), { uniforms: { t: shfM.uniforms.t, k: { value: k } } })
  );
  m.position.set(x, y - h / 2, z);
  m.rotation.set(tz, 0, tx);
  m.renderOrder = 5;
  m.userData.nosky = 1;
  scene.add(m);
  SHF.push(m);
  return m;
}
function chapel() {
  const B = new Batch();
  B.x = CX_;
  const { hw, h, ah, ow, z0, z1, bay } = CHN,
    N = { col: false },
    PL = 0xc4b4a0,
    PD = 0xa4947e,
    W1 = 0x6a4a34,
    W2 = 0x4e3626,
    R0 = rng(77);
  // floor: flags down the middle, boards in the aisles, all of it gritty
  B.box('stone', hw * 2 + 0.5, 0.3, z1 - z0, 0, -0.15, (z0 + z1) / 2, 0xa08a74, { uv: 0.34 });
  for (const k of [-1, 1])
    B.box('floor', ow - hw, 0.3, z1 - z0, (k * (ow + hw)) / 2, -0.17, (z0 + z1) / 2, 0x7a5c44, {
      rot: 1,
      uv: 0.34
    });
  B.box('stone', hw * 2 - 0.1, 0.22, 1.3, 0, 0.11, -6.55, 0xb09a80, { uv: 0.4 });
  B.box('stone', hw * 2 - 0.1, 0.44, 6.5, 0, 0.22, -10.4, 0xb09a80, { uv: 0.4 });
  // arcades
  const nb = 5,
    zs = [];
  for (let i = 0; i < nb; i++) zs.push(11.55 - i * bay);
  const aw = archWall(bay + 0.02, h, 1.28, 2.35, 0.62);
  for (const k of [-1, 1]) {
    zs.forEach((z, i) => {
      B.dim = 0.93;
      B.geo('adobe', aw, k * hw, 0, z, PL, { ry: PI / 2 });
      B.dim = 1;
      B.box('stone', 0.86, 0.34, 1.42, k * hw, 0.17, z + bay / 2, 0x9a8470, N);
      B.box('stone', 0.8, 0.17, 1.38, k * hw, 2.3, z + bay / 2, 0xa8927c, N);
      B.col(k * hw, h / 2, z + bay / 2, 0.36, h / 2, 0.68);
    });
    B.box('stone', 0.86, 0.34, 1.42, k * hw, 0.17, zs[4] - bay / 2, 0x9a8470, N);
    B.box('stone', 0.8, 0.17, 1.38, k * hw, 2.3, zs[4] - bay / 2, 0xa8927c, N);
    B.col(k * hw, h / 2, zs[4] - bay / 2, 0.36, h / 2, 0.68);
    B.col(k * hw, 5.9, 3.6, 0.31, 1.9, 10.2, {});
    // solid wall on to the altar, and the bit behind the loft
    B.box('adobe', 0.62, h, z1 - 13.5, k * hw, h / 2, (z1 + 13.5) / 2, PL, {
      inn: [0, 8],
      uv: 0.36,
      so: true
    });
    B.box('adobe', 0.62, h, -7.9 - z0 - 0.0, k * hw, h / 2, (z0 - 7.9) / 2, PL, { inn: [0, 8], uv: 0.36 });
    // moulding along the top of the arches
    B.box('stone', 0.78, 0.14, z1 - z0, k * hw, 4.35, (z0 + z1) / 2, 0xa8927c, N);
    B.box('stone', 0.84, 0.1, z1 - z0, k * hw, 4.47, (z0 + z1) / 2, 0xb8a28a, N);
  }
  // outer walls, with windows that look at nothing but sand
  const ww = archWall(bay + 0.02, ah + 0.5, 0.62, 2.25, 0.6, 1.05);
  for (const k of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const z = z1 - 1.95 - i * bay + 0.0,
        W = i > 0 && i < 7;
      if (z < z0) break;
      if (W) {
        B.dim = 0.8;
        B.geo('adobe', ww, k * ow, 0, z, PD, { ry: PI / 2 });
        B.dim = 1;
        B.geo('mound', new T.PlaneGeometry(1.4, 2.2), k * (ow + 0.2), 1.95, z, 0x8a6a4a, {
          ry: (-k * PI) / 2,
          uv: [1.2, 1.8]
        });
        if (!((i + (k > 0 ? 1 : 0)) % 3 === 0)) {
          for (let j = -1; j < 2; j++)
            B.box('wood', 0.05, 1.75, 0.05, k * (ow + 0.02), 1.95, z + j * 0.38, W2, N);
          for (const y of [1.55, 2.15]) B.box('wood', 0.05, 0.05, 1.2, k * (ow + 0.02), y, z, W2, N);
        }
      } else
        B.box('adobe', 0.6, ah + 0.5, bay, k * ow, (ah + 0.5) / 2, z, PD, { inn: [0, z], uv: 0.36, ...N });
    }
  for (const k of [-1, 1]) B.col(k * ow, 2.4, (z0 + z1) / 2, 0.32, 2.4, (z1 - z0) / 2);
  // ends
  B.box('adobe', ow * 2 + 0.6, h + 3, 0.6, 0, (h + 3) / 2, z1 + 0.3, PL, { inn: [0, 0], uv: 0.36 });
  for (const k of [-1, 1])
    B.box('adobe', ow - hw, ah + 0.5, 0.6, (k * (ow + hw)) / 2, (ah + 0.5) / 2, z0 + 3.6, PD, {
      inn: [0, 8],
      uv: 0.36
    });
  // the apse: a half drum with a painted half dome, gone black over the candles
  {
    const g = new T.CylinderGeometry(hw, hw, h, 30, 6, true, PI / 2, PI),
      n = g.attributes.normal;
    for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    const I = g.index.array;
    for (let i = 0; i < I.length; i += 3) {
      const t = I[i];
      I[i] = I[i + 1];
      I[i + 1] = t;
    }
    B.geo('adobe', g, 0, h / 2, z0 + 0.1, 0xb8a08a, { uv: [4, 3] });
    for (let i = 0; i < 9; i++) {
      const a = PI / 2 + (PI * (i + 0.5)) / 9;
      B.col(Math.sin(a) * (hw + 0.25), h / 2, z0 + 0.1 + Math.cos(a) * (hw + 0.25), 0.65, h / 2, 0.3, {
        ry: a
      });
    }
    for (let i = 0; i < 8; i++) {
      const a = PI / 2 + (PI * (i + 0.5)) / 8,
        x = Math.sin(a) * (hw - 0.1),
        z = z0 + 0.1 + Math.cos(a) * (hw - 0.1);
      B.cyl('stone', 0.11, 0.12, 4.2, x, 2.5, z, 0xb8a28a, { seg: 12 });
      B.box('stone', 0.36, 0.15, 0.36, x, 4.65, z, 0xb8a28a, { ...N, ry: a });
      B.box('stone', 0.36, 0.2, 0.36, x, 0.5, z, 0x9a8470, { ...N, ry: a });
    }
    B.box('gold', 5.9, 0.1, 0.1, 0, 4.9, z0 + 0.02, 0xffffff, N);
  }
  // roof: tie beams, king posts, rafters, boards. Two bays of it have come down
  const top = h + 2.7,
    slope = Math.atan2(2.7, hw + 0.3),
    rl = Math.hypot(2.7, hw + 0.3) + 0.1,
    gone = z => z > -1.2 && z < 2.9;
  for (let i = 0; i < 9; i++) {
    const z = z1 - 1.3 - i * 3.35;
    if (z < z0) break;
    const br = gone(z);
    if (!br || i % 2)
      B.box('wood', hw * 2 + 0.7, 0.3, 0.26, 0, h - 0.1, z, W1, { rot: 1, so: false, sh: false });
    B.box('wood', 0.2, 2.5, 0.2, 0, h + 1.25, z, W1, N);
    for (const k of [-1, 1]) {
      if (br && k > 0) continue;
      B.box('wood', rl, 0.24, 0.2, (k * (hw + 0.3)) / 2, h + 1.38, z, W1, { ...N, rz: -k * slope, rot: 1 });
      B.box('wood', 1.9, 0.15, 0.14, k * 0.85, h + 0.75, z, W2, { ...N, rz: k * 0.72, rot: 1 });
    }
  }
  for (const k of [-1, 1])
    for (let j = 0; j < 7; j++) {
      const f = (j + 0.5) / 7,
        x = k * (hw + 0.3) * (1 - f),
        y = h + 0.12 + 2.7 * f;
      for (let i = 0; i < 16; i++) {
        const z = z1 - 1 - i * 1.95;
        if (z < z0 - 0.5) break;
        if ((k > 0 && gone(z) && j < 6) || (k < 0 && gone(z) && j > 4)) continue;
        B.box('floor', 0.6, 0.05, 1.93, x, y + 0.1, z, [0x6a4c36, 0x5c4230, 0x74563e][(i * 3 + j) % 3], {
          ...N,
          rz: -k * slope,
          uv: 0.36
        });
      }
    }
  for (const k of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const z = z1 - 1.95 - i * bay;
      if (z < z0 + 3) break;
      B.box('wood', ow - hw + 0.2, 0.24, 0.22, (k * (ow + hw)) / 2, ah + 0.62, z + bay / 2, W1, {
        ...N,
        rz: -k * 0.1,
        rot: 1
      });
      for (let j = 0; j < 5; j++)
        B.box(
          'floor',
          1.34,
          0.05,
          bay - 0.02,
          k * (hw + 0.62 + j * 1.3),
          ah + 0.95 - j * 0.13,
          z,
          [0x5c4230, 0x6a4c36, 0x4e3828][(i + j) % 3],
          { ...N, rz: -k * 0.1, uv: 0.36 }
        );
    }
  // the dark over the hole, and the sand coming through it
  B.box('plain', 22, 0.1, 36, 0, top + 1.6, 2, 0x0a0705, N);
  const mm = new T.MeshStandardMaterial({
      map: MAT.mound.map,
      normalMap: MAT.mound.normalMap,
      color: 0xb09a80,
      roughness: 1,
      vertexColors: true
    }),
    mound = (x, z, s, hh, ry = 0, sx = 1.2) => {
      const m = new T.Mesh(moundG, mm);
      m.scale.set(s * sx, hh, s);
      m.rotation.y = ry;
      m.position.set(CX_ + x, -0.03, z);
      m.receiveShadow = true;
      m.castShadow = true;
      m.userData.nosky = 1;
      scene.add(m);
      const l = hh * 0.33;
      for (let i = 1; i <= 3; i++)
        B.col(x, l * (i - 0.5), z, s * sx * (0.92 - 0.24 * i), l / 2, s * (0.92 - 0.24 * i), {
          ry,
          sh: false
        });
    };
  mound(2.0, 0.9, 2.6, 2.0, 0.3);
  mound(8.6, 3.5, 2.2, 2.7);
  mound(-9.2, 11.4, 2.0, 2.4);
  mound(8.8, -4.4, 1.9, 2.0);
  mound(-8.9, -1.6, 1.5, 1.3);
  mound(-1.6, 15.9, 1.5, 0.9);
  mound(6.4, 14.2, 2.0, 1.4);
  // fallen timbers
  for (const [x, y, z, l, ry, rz] of [
    [2.3, 1.6, 1.4, 5.6, 0.5, 0.62],
    [1.2, 1.0, -0.6, 4.4, -0.4, 0.42],
    [3.1, 2.2, 2.4, 5.2, 1.2, -0.7]
  ])
    B.box('wood', l, 0.26, 0.22, x, y, z, W1, { ...N, ry, rz, rot: 1 });
  for (let i = 0; i < 16; i++)
    B.box(
      'floor',
      0.5 + R0() * 0.9,
      0.04,
      0.3,
      (R0() - 0.35) * 4,
      0.35 + R0() * 0.7,
      (R0() - 0.2) * 4.4,
      [0x6a4c36, 0x5c4230][i % 2],
      { ...N, ry: R0() * 6, rz: (R0() - 0.5) * 0.9, rx: (R0() - 0.5) * 0.5 }
    );
  // pews
  for (let i = 0; i < 7; i++) {
    const z = 12.1 - i * 1.62;
    for (const k of [-1, 1]) {
      if ((k > 0 && i > 5) || (k > 0 && i === 5)) continue;
      const j = hsh(i, k + 3) - 0.5;
      pew(
        B,
        k * (1.95 + (i === 3 && k < 0 ? 0.25 : 0)),
        z + j * 0.2,
        2.0,
        j * 0.1 + (i === 4 && k < 0 ? 0.28 : 0),
        { books: (i + k) % 3 === 0, c: [0x6a4630, 0x74503a, 0x5e3e2c][(i + (k > 0 ? 1 : 0)) % 3] }
      );
    }
  }
  for (const [x, z, a, w] of [
    [-6.4, 9.6, PI / 2 + 0.1, 2.2],
    [-6.6, 3.4, PI / 2 - 0.06, 2.2],
    [6.2, 9.4, -PI / 2, 2.2],
    [6.4, -1.4, -PI / 2 + 0.35, 2.2]
  ])
    pew(B, x, z, w, a, {});
  B.at(5.4, 0.55, 1.6, 0.5, () => {
    B.box('wood', 2, 0.05, 0.42, 0, 0, 0, 0x6a4630, { ...N, rz: 0.35, rx: 0.8 });
    B.box('wood', 2, 0.5, 0.05, 0, 0.18, 0.2, 0x6a4630, { ...N, rz: 0.35, rx: 1.1 });
  });
  // a runner down the middle, sanctuary rail, altar
  for (let i = 0; i < 5; i++) rug(B, 0, 0.012, 12.4 - i * 3.7, 1.5, 3.75, 0, 0xc08070);
  rug(B, 0, 0.452, -9.6, 3.4, 4, 0, 0xc89080);
  for (const k of [-1, 1]) {
    B.box('wood', 2.0, 0.09, 0.12, k * 2.15, 0.98, -5.75, W1, { rot: 1, sh: false });
    for (let i = 0; i < 7; i++)
      B.cyl('wood', 0.035, 0.05, 0.86, k * (1.25 + i * 0.3), 0.5, -5.75, 0x7a5640, { seg: 10 });
    B.box('wood', 0.14, 1.12, 0.14, k * 1.1, 0.56, -5.75, W2, N);
    B.geo('gold', SPH, k * 1.1, 1.2, -5.75, 0xffffff, { s: 0.075 });
  }
  const Y = 0.44;
  B.box('stone', 2.7, 1.0, 0.95, 0, Y + 0.5, -12.1, 0xb8a48e, { uv: 0.5 });
  B.box('stone', 3.0, 0.12, 1.15, 0, Y + 1.06, -12.1, 0xd0bca4, N);
  B.box('cloth', 1.1, 0.025, 1.2, 0, Y + 1.13, -12.1, 0x8a2a20, N);
  B.box('cloth', 1.1, 0.62, 0.02, 0, Y + 0.8, -11.51, 0x8a2a20, N);
  B.geo('gold', new T.TorusGeometry(0.17, 0.018, 8, 26), 0, Y + 0.82, -11.49, 0xffffff);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    B.box('gold', 0.014, 0.1, 0.01, Math.cos(a) * 0.24, Y + 0.82 + Math.sin(a) * 0.24, -11.49, 0xffffff, {
      ...N,
      rz: a - PI / 2
    });
  }
  // the sun they have nailed up where something gentler used to be
  {
    const z = z0 - hw + 0.95,
      y = 5.6;
    B.cyl('gold', 1.02, 1.02, 0.12, 0, y, z, 0xffffff, { rx: PI / 2, seg: 48 });
    B.geo('gold', new T.TorusGeometry(1.06, 0.075, 12, 56), 0, y, z + 0.07, 0xffe0a0);
    B.geo('gold', SPH, 0, y, z + 0.05, 0xffffff, { sx: 0.8, sy: 0.8, sz: 0.2 });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU,
        l = i % 2 ? 0.62 : 1.0;
      B.geo(
        'gold',
        new T.ConeGeometry(0.085, l, 4),
        Math.cos(a) * (1.12 + l / 2),
        y + Math.sin(a) * (1.12 + l / 2),
        z,
        0xffffff,
        { rz: a - PI / 2 }
      );
    }
    for (const [x, yy] of [
      [-0.29, 0.2],
      [0.29, 0.2]
    ])
      B.geo('plain', SPH, x, y + yy, z + 0.22, 0x120a04, { sx: 0.13, sy: 0.05, sz: 0.04 });
    B.box('plain', 0.42, 0.045, 0.05, 0, y - 0.28, z + 0.225, 0x120a04, N);
    for (const [x, yy] of [
      [0, 0],
      [-0.86, 0.5],
      [0.86, 0.5],
      [0, -0.95]
    ]) {
      B.cyl('iron', 0.05, 0.075, 0.55, x, y + yy, z + 0.35, 0x2a2624, { rx: PI / 2 + 0.1, seg: 10 });
      B.cyl('iron', 0.13, 0.11, 0.09, x, y + yy, z + 0.62, 0x322c2a, { rx: PI / 2 + 0.1, seg: 14 });
    }
    for (let i = 0; i < 5; i++)
      B.cyl('iron', 0.012, 0.012, 2.2, (i - 2) * 0.5, y + 2, z + 0.1, 0x2a2420, {
        seg: 5,
        rz: (i - 2) * -0.1
      });
  }
  PW(B, 'gothic_statue', -2.45, Y, -9.2, PI / 2, 1.05);
  PW(B, 'gothic_statue', 2.45, Y, -9.2, -PI / 2, 1.05);
  B.col(-2.45, 1.2, -9.2, 0.4, 1, 0.4);
  B.col(2.45, 1.2, -9.2, 0.4, 1, 0.4);
  // pulpit
  B.at(-2.55, 0, -4.4, 0.5, () => {
    B.cyl('wood', 0.16, 0.24, 1.3, 0, 0.65, 0, W2, { seg: 14, col: 1 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 8) * TAU + 0.4;
      B.box(
        'wood',
        0.5,
        0.95,
        0.05,
        Math.sin(a) * 0.62,
        1.8,
        Math.cos(a) * 0.62,
        i % 2 ? 0x6a4630 : 0x74503a,
        { ...N, ry: a }
      );
      B.box('wood', 0.54, 0.08, 0.12, Math.sin(a) * 0.65, 2.3, Math.cos(a) * 0.65, W1, { ...N, ry: a });
    }
    B.cyl('wood', 0.66, 0.5, 0.1, 0, 1.32, 0, W1, { seg: 8 });
    B.box('wood', 0.5, 0.04, 0.38, 0, 2.42, 0.55, W1, { ...N, rx: 0.35 });
    B.box('paper', 0.36, 0.03, 0.28, 0, 2.47, 0.56, 0xe8dcc0, { ...N, rx: 0.35 });
  });
  // confessional, font, cupboard, clutter in the aisles
  B.at(-8.7, 0, 5.6, PI / 2, () => {
    for (const x of [-1.3, -0.45, 0.45, 1.3]) B.box('wood', 0.08, 2.6, 0.95, x, 1.3, 0, W1, N);
    B.box('wood', 2.7, 0.1, 1.05, 0, 2.62, 0, W2, { ...N, rot: 1 });
    B.box('wood', 2.7, 2.6, 0.06, 0, 1.3, -0.45, 0x4a3020, N);
    for (const k of [-1, 1]) B.box('cloth', 0.78, 2.05, 0.04, k * 0.87, 1.5, 0.38, 0x6a1f1a, N);
    B.box('wood', 0.85, 2.0, 0.05, 0, 1.0, 0.42, 0x74503a, N);
    for (let i = 0; i < 7; i++) B.box('wood', 0.03, 0.5, 0.03, -0.3 + i * 0.1, 2.25, 0.42, W2, N);
    B.col(0, 1.3, 0, 1.35, 1.3, 0.5);
  });
  B.cyl('stone', 0.62, 0.42, 0.42, -6.2, 1.0, 13.4, 0xb8a28a, { seg: 24 });
  B.cyl('stone', 0.2, 0.34, 0.8, -6.2, 0.4, 13.4, 0xa8927c, { seg: 16 });
  B.cyl('mound', 0.52, 0.52, 0.05, -6.2, 1.2, 13.4, 0xb08a60, { seg: 20 });
  B.col(-6.2, 0.6, 13.4, 0.5, 0.6, 0.5);
  PW(B, 'GothicCabinet_01', 8.95, 0, 8.2, -PI / 2, 1);
  B.col(8.95, 1.1, 8.2, 0.35, 1.1, 0.6);
  PW(B, 'painted_wooden_bench', -8.9, 0, -6.9, PI / 2, 1);
  PW(B, 'vintage_grandfather_clock_01', 9.1, 0, 0.3, -PI / 2, 1);
  for (const [n, x, z, a, s] of [
    ['wooden_barrels_01#1', 8.6, 11.7, 1, 1],
    ['wicker_basket_01', -8.4, 8.6, 0.4, 1],
    ['wooden_ladder', -9.1, -3.6, PI / 2, 1],
    ['wooden_broom', 3.9, -5.2, 1, 1],
    ['brass_goblets', 0.55, -12.0, 0, 1.1],
    ['book_encyclopedia_set_01', 7.9, -7.2, 0.6, 1]
  ])
    PW(B, n, x, n === 'brass_goblets' ? Y + 1.14 : 0, z, a, s);
  // the choir loft, over the way in: up the sand or up the stair
  B.box('floor', hw * 2 - 0.6, 0.18, 4.1, 0, 3.35, 15.1, 0x6a4c36, { rot: 1, uv: 0.36 });
  for (const x of [-2.6, 2.6]) B.box('wood', 0.24, 3.3, 0.24, x, 1.65, 13.2, W1, {});
  B.box('wood', hw * 2 - 0.5, 0.3, 0.24, 0, 3.2, 13.15, W1, N);
  B.box('wood', hw * 2 - 0.6, 0.09, 0.12, 0, 4.35, 13.1, W1, { rot: 1, so: false, sh: false });
  for (let i = 0; i < 19; i++)
    B.cyl('wood', 0.03, 0.04, 0.85, -2.6 + i * 0.29, 3.88, 13.1, 0x7a5640, { seg: 8 });
  for (let i = 0; i < 10; i++) {
    B.box('wood', 0.95, 0.07, 0.36, 2.3, 0.34 * (i + 1) - 0.04, 9.75 + i * 0.34, 0x74503a, {
      rot: 1,
      so: false,
      sh: false
    });
    B.col(2.3, 0.17 * (i + 1) - 0.1, 9.75 + i * 0.34, 0.48, 0.17 * (i + 1), 0.17, { sh: false, so: false });
  }
  for (const k of [1.8, 2.8]) B.box('wood', 0.07, 0.24, 5.0, k, 1.82, 11.3, W2, { ...N, rx: -0.785 });
  // light
  for (const [x, z, n, r] of [
    [-1.25, -8.2, 16, 0.5],
    [1.25, -8.2, 16, 0.5],
    [0, -11.0, 18, 0.9],
    [-1.2, -12.1, 7, 0.4],
    [1.2, -12.1, 7, 0.4]
  ])
    shrine(B, x, z === -12.1 ? Y + 1.12 : chY(x, z), z, n, z === -12.1 ? 0.28 : r);
  shrine(B, -8.6, 0, -8.2, 18, 0.6);
  shrine(B, 7.2, 0, 6.9, 14, 0.6);
  for (const [z, y] of [
    [10.2, 4.9],
    [4.4, 5.2],
    [-3.6, 4.9]
  ]) {
    PW(B, 'lantern_chandelier_01', 0, y, z, 0.3, 1.7);
    B.cyl('iron', 0.015, 0.015, h - y - 0.2, 0, (h + y) / 2 + 0.4, z, 0x2a2420, { seg: 5 });
    LAMPS.push({ x: CX_, y, z, r: 16, i: 34, c: 0xffcf9c });
  }
  for (const k of [-1, 1])
    for (const z of [9.6, 1.8, -6]) {
      PW(B, 'vintage_oil_lamp', k * (hw + 0.42), 2.42, z, 0, 0.8);
      B.geo('glow', SPH, k * (hw + 0.42), 2.58, z, 0xffffff, { sx: 0.02, sy: 0.045, sz: 0.02 });
      LAMPS.push({ x: CX_ + k * (hw + 1.2), y: 2.8, z, r: 9, i: 15, c: 0xffb878 });
    }
  LAMPS.push(
    { x: CX_, y: 2.6, z: -9.6, r: 12, i: 62, c: 0xffb468 },
    { x: CX_, y: 6.8, z: -11.5, r: 12, i: 52, c: 0xffc070 },
    { x: CX_ - 8, y: 2.4, z: -7.4, r: 9, i: 30, c: 0xffa050 },
    { x: CX_ + 2.2, y: 7, z: 0.8, r: 14, i: 60, c: 0xffe0b0 }
  );
  shaft(CX_ + 2.4, top + 1.2, 0.7, 0.75, 1.9, top + 1.0, 0.05, 0.03);
  shaft(CX_, top + 1.2, 16.6, 0.5, 1.0, top + 0.6, 0, 0.02, 0.8);
  shaft(CX_ + 1.4, top + 0.6, 1.8, 0.22, 0.6, top + 0.4, 0.1, -0.05, 1.3);
  hang(B, -2.75, 6.9, -5.3, 0, 1.05, 3.6, 0);
  hang(B, 2.75, 6.9, -5.3, 0, 1.05, 3.6, 0);
  for (const k of [-1, 1])
    for (let i = 0; i < 3; i++)
      hang(B, k * (hw - 0.38), 6.9, 9.6 - i * bay * 1.0, (-k * PI) / 2, 0.8, 2.2, 0);
  for (const [x, z, s] of [
    [8.4, -3.8, 0.7],
    [-9.3, 10.6, 0.6],
    [1.5, -0.4, 0.45]
  ])
    crystal(CX_ + x, z === -0.4 ? 0.7 : 0.3, z, s, 7);
  // a drum, for keeping time in the hymns
  B.at(1.9, 0, -4.4, -0.6, () => {
    B.cyl('leather', 0.55, 0.55, 0.02, 0, 1.05, 0.215, 0xd8c0a0, { rx: PI / 2, seg: 30 });
    B.cyl('wood', 0.58, 0.58, 0.42, 0, 1.05, 0, 0x6a3a24, { rx: PI / 2, seg: 30 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      B.cyl('iron', 0.012, 0.012, 0.44, Math.cos(a) * 0.595, 1.05 + Math.sin(a) * 0.595, 0, 0x3a3230, {
        rx: PI / 2,
        seg: 5
      });
    }
    for (const k of [-1, 1]) B.box('wood', 0.08, 0.9, 0.3, k * 0.45, 0.4, 0, W2, { ...N, rz: k * -0.12 });
  });
  mkPage('chapel1', CX_ + 0.5, chY(0.5, -7.4) + 0.03, -7.4);
  mkBox(B, 'chest', -9.0, 0, -5.4, PI / 2, { id: 'u_c1', tier: 2, item: 'practice' });
  mkBox(B, 'coffin', 7.4, 0, -7.6, 0.3, { id: 'u_c2', tier: 1 });
  mkBox(B, 'crate', -1.8, 3.44, 16.2, 0.4, { id: 'u_c3', tier: 1 });
  // the way up
  for (const k of [-0.32, 0.32])
    B.box('wood', 0.09, 9.6, 0.09, k, 4.8, 16.72, 0x8a7058, { col: false, rx: 0.03 });
  for (let i = 0; i < 21; i++)
    B.box('wood', 0.64, 0.06, 0.06, 0, 0.3 + i * 0.44, 16.58 + i * 0.013, 0x8a7058, { col: false });
  B.box('floor', 1.6, 0.3, 1.3, 0, 3.35, 16.4, 0x1a120c, N);
  USE.push({
    x: CX_,
    y: 1.4,
    z: 16.3,
    r: 2.8,
    pr: 3,
    label: () => (P.p.y < 2 ? 'Climb back up the steeple' : null),
    use: upUG
  });
  B.done();
}
// sand that never stops falling
function updChapel(dt) {
  if (UG !== 'chapel') return;
  if (shfM) shfM.uniforms.t.value = TIME;
  if (Math.random() < dt * 55)
    part(
      CX_ + 2.4 + rand(-0.35, 0.35),
      9.6,
      0.7 + rand(-0.35, 0.35),
      rand(-0.1, 0.1),
      -1,
      rand(-0.1, 0.1),
      1.5,
      0.05,
      [0.9, 0.62, 0.36],
      { g: 7, a: 0.7 }
    );
  if (Math.random() < dt * 14)
    part(
      CX_ + rand(-3, 3),
      rand(1, 6),
      rand(-10, 13),
      rand(-0.06, 0.06),
      rand(-0.03, 0.05),
      rand(-0.06, 0.06),
      5,
      0.02,
      [1.2, 0.85, 0.5],
      { a: 0.5 }
    );
}
