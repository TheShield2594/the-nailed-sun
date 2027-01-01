/* ---------- mesh helpers ---------- */
function grp(f) {
  const b = new Batch(),
    tmp = [],
    s0 = scene.add;
  scene.add = m => tmp.push(m);
  f(b);
  b.done();
  scene.add = s0;
  const g = new T.Group();
  tmp.forEach(m => {
    m.matrixAutoUpdate = true;
    g.add(m);
  });
  return g;
}
const NC = { col: false },
  capG = (r, l) => {
    const k = 'c' + r + l;
    return _cy[k] || (_cy[k] = new T.CapsuleGeometry(r, l, 6, 12));
  };
function limb(B, m, r, a, b, col) {
  const A = new V3(...a),
    D = new V3(...b).sub(A),
    l = D.length(),
    q = new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), D.clone().normalize()),
    e = new T.Euler().setFromQuaternion(q, 'YXZ'),
    c = A.addScaledVector(D, 0.5);
  B.geo(m, capG(r, l), c.x, c.y, c.z, col, { rx: e.x, ry: e.y, rz: e.z });
}
/* ---------- gun models: grip at origin, barrel down -z ---------- */
const GM = {};
function stock(B, L, wd) {
  const s = new T.Shape();
  s.moveTo(-0.01, 0.062);
  s.quadraticCurveTo(L * 0.3, 0.034, L * 0.42, 0.03);
  s.lineTo(L, 0.018);
  s.quadraticCurveTo(L + 0.008, -0.04, L - 0.004, -0.098);
  s.quadraticCurveTo(L * 0.6, -0.052, L * 0.36, -0.012);
  s.quadraticCurveTo(L * 0.2, 0.002, -0.01, 0.016);
  const g = new T.ExtrudeGeometry(s, {
      depth: 0.018,
      bevelEnabled: true,
      bevelSize: 0.009,
      bevelThickness: 0.01,
      bevelSegments: 5,
      curveSegments: 12
    }),
    u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i) * 3, u.getX(i) * 3);
  B.geo('wood', g, 0.009, 0, 0.02, wd, { ry: -PI / 2 });
  B.box('iron', 0.03, 0.112, 0.008, 0, -0.04, L + 0.032, 0x3c3a3c, NC);
}
const GACC = [0x6d6a66, 0x4f9a84, 0x4a78c8, 0xc0508a, 0xffb850];
const LRS = 0.105,
  LRY = PI / 2,
  LRX = [0, -0.065, -0.22];
const MUZ = {
  flintlock: [0.07, -1.04],
  revolver: [0.065, -0.185],
  shotgun: [0.032, -0.6],
  repeater: [0.068, -0.6],
  longrifle: [0.06, -0.84],
  chopper: [0.095, -0.53]
};
/* ---------- particles ---------- */
const PN = 2200,
  PPos = new Float32Array(PN * 3),
  PCol = new Float32Array(PN * 4),
  PSz = new Float32Array(PN),
  PD = [];
let pi = 0;
for (let i = 0; i < PN; i++) PD.push({ l: 0, m: 1, vx: 0, vy: 0, vz: 0, g: 0, d: 0, s: 0, gr: 0, a: 1 });
const PG = new T.BufferGeometry();
PG.setAttribute('position', new T.BufferAttribute(PPos, 3));
PG.setAttribute('col', new T.BufferAttribute(PCol, 4));
PG.setAttribute('sz', new T.BufferAttribute(PSz, 1));
const PM = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: T.CustomBlending,
  blendSrc: T.OneFactor,
  blendDst: T.OneMinusSrcAlphaFactor,
  uniforms: { h: { value: 800 } },
  vertexShader: `attribute vec4 col;attribute float sz;uniform float h;varying vec4 c;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(sz*h/max(.1,-m.z),h*.6);if(sz<=0.)gl_Position=vec4(9.);}`,
  fragmentShader: `varying vec4 c;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;float a=smoothstep(1.,.1,r);a*=a;gl_FragColor=vec4(c.rgb*a,abs(c.a)*a*step(0.,c.a));}`
});
const PP = new T.Points(PG, PM);
PP.frustumCulled = false;
scene.add(PP);
// kind: glow parts are additive (alpha<0), dust parts are lit by the sky
function part(x, y, z, vx, vy, vz, life, size, col, o = {}) {
  const i = (pi = (pi + 1) % PN),
    d = PD[i];
  d.l = d.m = life;
  d.vx = vx;
  d.vy = vy;
  d.vz = vz;
  d.g = o.g || 0;
  d.d = o.d || 0;
  d.s = size;
  d.gr = o.gr || 0;
  d.a = o.a || 1;
  d.add = !!o.add;
  PPos[i * 3] = x;
  PPos[i * 3 + 1] = y;
  PPos[i * 3 + 2] = z;
  d.c = col;
}
function burst(p, n, sp, life, size, col, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = rand(TAU),
      u = rand(-1, 1),
      r = Math.sqrt(1 - u * u),
      s = sp * rand(0.3, 1);
    part(
      p.x,
      p.y,
      p.z,
      Math.cos(a) * r * s,
      u * s + (o.up || 0),
      Math.sin(a) * r * s,
      life * rand(0.5, 1),
      size * rand(0.6, 1.3),
      col,
      o
    );
  }
}
const DUST = [0.62, 0.43, 0.26],
  SPARK = [5, 2.8, 0.8],
  FIRE = [5, 1.6, 0.35],
  ASH = [0.16, 0.13, 0.12],
  GOLDP = [4, 2.6, 0.7],
  BLUE = [0.5, 1.4, 1.7];
function updParts(dt) {
  const L = 0.18 + 0.82 * ss(-0.05, 0.4, SUN.dir.y);
  for (let i = 0; i < PN; i++) {
    const d = PD[i];
    if (d.l <= 0) {
      PSz[i] = 0;
      continue;
    }
    d.l -= dt;
    const k = Math.max(0, d.l / d.m);
    d.vy -= d.g * dt;
    const f = Math.exp(-d.d * dt);
    d.vx *= f;
    d.vy *= f;
    d.vz *= f;
    PPos[i * 3] += d.vx * dt;
    PPos[i * 3 + 1] += d.vy * dt;
    PPos[i * 3 + 2] += d.vz * dt;
    if (d.g > 0) {
      const h = H(PPos[i * 3], PPos[i * 3 + 2]) + 0.02;
      if (PPos[i * 3 + 1] < h) {
        PPos[i * 3 + 1] = h;
        d.vy *= -0.3;
        d.vx *= 0.5;
        d.vz *= 0.5;
      }
    }
    PSz[i] = d.l > 0 ? d.s * (1 + d.gr * (1 - k)) : 0;
    const a = d.a * Math.min(1, k * 2),
      q = d.add ? a : a * L;
    PCol[i * 4] = d.c[0] * q;
    PCol[i * 4 + 1] = d.c[1] * q;
    PCol[i * 4 + 2] = d.c[2] * q;
    PCol[i * 4 + 3] = d.add ? -1e-4 : a;
  }
  PG.attributes.position.needsUpdate = PG.attributes.col.needsUpdate = PG.attributes.sz.needsUpdate = true;
}
/* tracers + beams: stretched additive boxes */
const TR = [];
const trG = new T.CylinderGeometry(1, 1, 1, 6, 1, true).rotateX(PI / 2);
function tracer(a, b, col, w = 0.012, life = 0.09) {
  let t = TR.find(t => t.l <= 0);
  if (!t) {
    t = {
      m: new T.Mesh(
        trG,
        new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false })
      ),
      l: 0
    };
    t.m.frustumCulled = false;
    scene.add(t.m);
    TR.push(t);
  }
  t.l = t.L = life;
  t.w = w;
  t.m.visible = true;
  t.m.position.copy(a).lerp(b, 0.5);
  t.m.lookAt(b);
  t.m.scale.set(w, w, a.distanceTo(b));
  t.c = col;
  t.m.material.color.setRGB(...col);
}
function updTr(dt) {
  for (const t of TR)
    if (t.l > 0) {
      t.l -= dt;
      const k = Math.max(0, t.l / t.L);
      t.m.scale.x = t.m.scale.y = t.w * k;
      t.m.visible = t.l > 0;
    }
}
const DEC = [];
let di = 0;
const decG = new T.CircleGeometry(1, 14);
function decal(p, n, s = 0.045, col = 0x120c08) {
  let m = DEC[di];
  if (!m) {
    m = new T.Mesh(
      decG,
      new T.MeshStandardMaterial({
        color: col,
        roughness: 1,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
      })
    );
    scene.add(m);
    DEC[di] = m;
  }
  di = (di + 1) % 60;
  m.material.color.set(col);
  m.position.copy(p).addScaledVector(n, 0.006);
  m.lookAt(p.clone().add(n));
  m.scale.setScalar(s);
}
const FL = [...Array(3)].map(() => {
  const l = new T.PointLight(0xffa040, 0, 16, 2);
  scene.add(l);
  l.userData.t = 0;
  return l;
});
let fli = 0;
function flash(p, pow = 30, col = 0xffa040, t = 0.07) {
  const l = FL[(fli = (fli + 1) % 3)];
  l.position.copy(p);
  l.color.set(col);
  l.userData.p = pow;
  l.userData.t = l.userData.T = t;
}
/* ---------- enemies ---------- */
const E = [],
  EM = {};
let haloMat, ghostMat;
const ET = {
  acolyte: { n: 'Acolyte', hp: 48, sp: 4.9, s: 1, xp: 12, col: 0xa63a22, dmg: 14 },
  vigil: { n: 'Vigil', hp: 44, sp: 3.6, s: 1.03, xp: 15, col: 0x47525a, dmg: 12, gun: 1 },
  martyr: { n: 'Martyr', hp: 30, sp: 6.2, s: 0.95, xp: 14, col: 0xd8cdb4, dmg: 34 },
  glass: { n: 'Mirror-bearer', hp: 95, sp: 2.7, s: 1.12, xp: 26, col: 0x4f6a6e, dmg: 9 },
  choir: { n: 'Cantor', hp: 70, sp: 2.8, s: 1.1, xp: 28, col: 0xf0e6d0, dmg: 10 },
  hollow: { n: 'Hollow', hp: 38, sp: 7.6, s: 1, xp: 10, col: 0xa8a498, dmg: 11 },
  tallow: {
    n: 'Brother Tallow, the Lamplighter',
    hp: 950,
    sp: 3.6,
    s: 2,
    xp: 240,
    col: 0x8d4a1c,
    dmg: 22,
    boss: 1
  },
  vitrine: {
    n: 'Sister Vitrine, the Many',
    hp: 900,
    sp: 4.4,
    s: 1.4,
    xp: 280,
    col: 0x5f8488,
    dmg: 15,
    boss: 1
  },
  marrow: { n: 'Deacon Marrow', hp: 1150, sp: 6.6, s: 1.8, xp: 320, col: 0x7a2a20, dmg: 24, boss: 1 },
  meridian: { n: 'Mother Meridian', hp: 1700, sp: 3, s: 1.75, xp: 600, col: 0xf2e4c0, dmg: 20, boss: 1 }
};
const LOOK = {
  acolyte: { robe: 0x8a2a1a, cape: 0x5a4a3a },
  vigil: { robe: 0x3a444c, cape: 0x6a5a46 },
  martyr: { robe: 0xb8a888, cape: 0x7a2a1c },
  glass: { robe: 0x3f6468, cape: 0x8a8070 },
  choir: { robe: 0xd8ccb0, cape: 0xb08a4a },
  tallow: { robe: 0x7a4218, cape: 0x3a2a1e },
  vitrine: { robe: 0x4a7278, cape: 0xc8d0d0 },
  marrow: { robe: 0x5a1c14, cape: 0x2a1e18 },
  meridian: { robe: 0xe8dcc0, cape: 0xd0a048 }
};
let haloG, mirM;
const toolM = (n, s = 1) => {
  const q = AS.g[n].scene.clone(),
    g = new T.Group();
  q.scale.setScalar(s);
  g.add(q);
  return g;
};
function tool(t) {
  const g = new T.Group(); // local frame: handle at the origin, business end along +y
  if (t === 'acolyte') {
    g.add(toolM('machete', 1.05));
  } else if (t === 'vigil') {
    const m = AS.g.bolt_action_rifle_7_62.scene.clone();
    m.rotation.set(0, 0, PI / 2);
    m.position.set(0.06, 0.27, 0);
    const q = new T.Group();
    q.add(m);
    g.add(q);
    g.userData.gun = 1;
  } else if (t === 'martyr') {
    const l = toolM('Lantern_01', 1.15);
    l.position.y = -0.36;
    g.add(l);
    const w = new T.Mesh(SPH, MAT.glow);
    w.scale.set(0.03, 0.05, 0.03);
    w.position.y = -0.22;
    g.add(w);
  } else if (t === 'choir' || t === 'meridian')
    g.add(
      grp(B => {
        B.cyl('gold', 0.012, 0.014, 1.7, 0, 0.25, 0, 0xffffff);
        B.geo('gold', new T.TorusGeometry(0.15, 0.014, 8, 36), 0, 1.24, 0, 0xffffff);
        for (let i = 0; i < 12; i++) {
          const a = (i * TAU) / 12;
          B.geo(
            'gold',
            new T.ConeGeometry(0.011, 0.1, 6),
            Math.cos(a) * 0.21,
            1.24 + Math.sin(a) * 0.21,
            0,
            0xffffff,
            { rz: a - PI / 2 }
          );
        }
      })
    );
  else if (t === 'tallow')
    g.add(
      grp(B => {
        B.cyl('wood', 0.022, 0.026, 1.9, 0, 0.35, 0, 0x7a5a40);
        limb(B, 'iron', 0.008, [0, 1.28, 0], [0, 1.2, -0.24], 0x9a8a7a);
        B.box('iron', 0.17, 0.02, 0.17, 0, 1.12, -0.24, 0x9a7a40, NC);
        B.box('iron', 0.17, 0.02, 0.17, 0, 0.86, -0.24, 0x9a7a40, NC);
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            B.box('iron', 0.012, 0.26, 0.012, a * 0.075, 0.99, -0.24 + b * 0.075, 0x9a7a40, NC);
        B.geo('glow', SPH, 0, 0.98, -0.24, 0xffffff, { sx: 0.05, sy: 0.09, sz: 0.05 });
      })
    );
  else if (t === 'marrow')
    g.add(
      grp(B => {
        limb(B, 'bone', 0.032, [0, -0.35, 0], [0, 1.05, -0.15], 0xe8dcc0);
        for (let i = 0; i < 7; i++)
          B.geo('bone', new T.ConeGeometry(0.028, 0.2, 7), 0, 0.4 + i * 0.1, -0.12 - i * 0.012, 0xe8dcc0, {
            rx: -1.9
          });
      })
    );
  else if (t === 'vitrine')
    g.add(
      grp(B => {
        for (let i = 0; i < 5; i++)
          B.box(
            'mirror',
            0.05,
            0.55 - Math.abs(i - 2) * 0.08,
            0.01,
            -0.08 + i * 0.04,
            0.28,
            -0.02 * Math.abs(i - 2),
            0xdff6f8,
            { ...NC, rz: (2 - i) * 0.14 }
          );
      })
    );
  return g;
}
function spawn(t, x, z, o = {}) {
  const D = ET[t],
    g = new T.Group(),
    s = D.s * (o.elite ? 1.14 : 1) * (D.boss ? 1 : rand(0.95, 1.06)),
    hol = t === 'hollow',
    L = LOOK[t] || {};
  mirM =
    mirM ||
    new T.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.12, envMapIntensity: 1.5 });
  const gv = D.boss ? 0 : (Math.random() * 3) | 0,
    jit = c => {
      const q = C(c),
        h = {};
      q.getHSL(h);
      return new T.Color()
        .setHSL(
          (h.h + rand(-0.012, 0.012) + 1) % 1,
          clamp(h.s * rand(0.7, 1.05), 0, 1),
          clamp(h.l * rand(0.72, 1.12), 0, 1)
        )
        .getHex();
    },
    MK = MASKS(),
    mk = {
      acolyte: ['gold', 'bronze', 'copper', 'bronze'],
      vigil: ['iron', 'iron', 'bronze'],
      martyr: ['plaster', 'plaster', 'copper'],
      choir: ['gold'],
      glass: ['iron', 'bronze']
    }[t];
  const KN0 = hol
      ? 'hollow'
      : t === 'marrow'
        ? 'priest'
        : t === 'meridian' || t === 'vitrine' || t === 'tallow'
          ? t
          : o.elite && t === 'choir'
            ? 'vesper'
            : o.nem || (o.elite && t === 'acolyte' && !D.boss && o.elite.length % 2)
              ? 'crimson'
              : o.elite && !D.boss
                ? 'knight'
                : t === 'vigil' && Math.random() < 0.4
                  ? 'marksman'
                  : !D.boss && (t === 'vigil' || t === 'acolyte') && Math.random() < 0.42
                    ? 'plague'
                    : 'cult',
    KN = AS.g[KN0] ? KN0 : 'cult'; // the special ones may still be on their way (HAUL)
  const per = new Person(
    KN,
    KN === 'knight'
      ? { tint: 0xf0e6da }
      : KN === 'priest'
        ? { tint: 0xffffff }
        : KN === 'crimson' || KN === 'marksman' || KN === 'vesper' || (D.boss && KN === t)
          ? { tint: 0xffffff }
          : KN === 'plague'
            ? { tint: pick([0xffffff, 0xe8d0b8, 0xd8c8b8]) }
            : hol
              ? { tint: 0x8f8d86 }
              : {
                  ...L,
                  robe: o.elite ? 0x2a1c30 : D.boss ? L.robe : jit(L.robe),
                  cape: D.boss ? L.cape : jit(L.cape),
                  trim: { martyr: 0x5a1810, vigil: 0x8a7a5a }[t],
                  gear: gearFor(t, o.elite ? gv + 10 : gv),
                  mask:
                    (!o.elite && mk && MK[pick(mk)]) ||
                    (t === 'vitrine'
                      ? mirM
                      : t === 'marrow'
                        ? MAT.bone1 ||
                          (MAT.bone1 = new T.MeshStandardMaterial({ color: 0xe0d4b8, roughness: 0.8 }))
                        : null)
                }
  );
  if (!D.boss) {
    const w = rand(0.94, 1.09);
    per.root.scale.set(w, 1, w);
  }
  g.add(per.root);
  const e = {
    t,
    D,
    g,
    s,
    per,
    p: new V3(x, 0, z),
    v: new V3(),
    yaw: o.yaw ?? rand(TAU),
    lv: o.lv || P.lv,
    boss: !!D.boss,
    elite: o.elite,
    name: o.elite || D.n,
    grp: o.grp,
    st: 'idle',
    tm: 0,
    cd: rand(1, 2.5),
    lit: true,
    halo: 1,
    flash: 0,
    burn: 0,
    slow: 0,
    dead: 0,
    atk: 0,
    home: new V3(x, 0, z),
    fake: !!o.fake,
    side: Math.random() < 0.5 ? -1 : 1,
    step: rand(9),
    aw: 0,
    see: false,
    lst: rand(0.15),
    lk: new V3(),
    un: 0,
    look: rand(6),
    wd: new V3(0, 1, 0),
    sty: Math.random() < 0.5 ? 1 : 0
  };
  e.bow = KN === 'marksman';
  e.tool = t !== 'hollow' && t !== 'glass' && !e.bow && KN !== 'crimson' && KN !== 'vesper' ? tool(t) : null;
  if (e.tool) {
    g.add(e.tool);
    e.tool.traverse(m => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
        m.frustumCulled = false;
      }
    });
  }
  if (t === 'glass') {
    e.shield = grp(B => {
      B.cyl('gold', 0.56, 0.56, 0.02, 0, 0, 0.012, 0xffffff, { rx: PI / 2, seg: 56 });
      B.cyl('mirror', 0.52, 0.52, 0.03, 0, 0, -0.006, 0xffffff, { rx: PI / 2, seg: 56 });
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU;
        B.geo(
          'gold',
          new T.ConeGeometry(0.03, 0.15, 6),
          Math.cos(a) * 0.62,
          Math.sin(a) * 0.62,
          0,
          0xffffff,
          { rz: a - PI / 2 }
        );
      }
    });
    g.add(e.shield);
    e.sh = 70 * (1 + 0.1 * (e.lv - 1));
  }
  if ((o.elite && KN !== 'crimson') || t === 'meridian' || t === 'tallow' || t === 'marrow') {
    e.crown = grp(B => {
      const n = t === 'meridian' ? 21 : 13;
      for (let i = 0; i < n; i++) {
        const a = PI * (-0.08 + (1.16 * i) / (n - 1)),
          l = t === 'meridian' ? (i % 2 ? 0.34 : 0.2) : i % 2 ? 0.2 : 0.12;
        B.geo(
          t === 'marrow' ? 'bone' : 'gold',
          new T.ConeGeometry(0.011, l, 6),
          Math.cos(a) * (0.2 + l / 2),
          Math.sin(a) * (0.2 + l / 2),
          0.02,
          0xffffff,
          { rz: a - PI / 2 }
        );
      }
    });
    g.add(e.crown);
  }
  if (o.fake) per.mesh.forEach(m => (m.castShadow = false));
  e.mats = per.own.filter(m => m.emissive);
  if (!hol) {
    haloG =
      haloG ||
      grp(B => {
        B.geo('glow', new T.TorusGeometry(0.31, 0.006, 6, 72), 0, 0, 0, 0xffffff);
        B.geo('glow', new T.TorusGeometry(0.345, 0.0025, 5, 72), 0, 0, 0, 0xffffff);
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * TAU,
            l = i % 3 ? 0.045 : 0.12;
          B.box(
            'glow',
            0.0045,
            l,
            0.004,
            Math.cos(a) * (0.36 + l / 2),
            Math.sin(a) * (0.36 + l / 2),
            0,
            0xffffff,
            { ...NC, rz: a - PI / 2 }
          );
        }
      });
    haloMat = haloMat || new T.MeshBasicMaterial({ color: C(0xffb040).multiplyScalar(4) });
    e.hm = haloG.clone();
    e.hm.traverse(m => {
      if (m.isMesh) {
        m.material = haloMat;
        m.castShadow = false;
      }
    });
    g.add(e.hm);
  } else {
    e.eye = [0, 1].map(() => {
      const m = new T.Mesh(SPH, new T.MeshBasicMaterial({ color: new T.Color(0.6, 4, 5) }));
      m.scale.setScalar(0.011);
      g.add(m);
      return m;
    });
  }
  g.scale.setScalar(s);
  const mul = 1 + 0.17 * (e.lv - 1);
  e.hp = e.max = D.hp * mul * (o.elite ? 4.2 : 1) * (o.hp || 1);
  if (o.fake) e.hp = e.max = 1;
  e.dm = (1 + 0.075 * (e.lv - 1)) * (o.elite ? 1.25 : 1);
  e.p.y = o.y ?? H(x, z);
  g.position.copy(e.p);
  scene.add(g);
  E.push(e);
  return e;
}
function removeE(e) {
  scene.remove(e.g);
  e.per.dispose();
  const i = E.indexOf(e);
  if (i >= 0) E.splice(i, 1);
}
const _r1 = new V3(),
  _r2 = new V3();
function hitE(e, o, d, max) {
  // ray against head sphere and a body cylinder
  if (e.dead || e.under) return null;
  const s = e.s,
    hx = e.p.x + Math.sin(e.yaw) * 0,
    hy = e.p.y + (e.fly || 0) + 1.67 * s,
    hz = e.p.z,
    R = 0.25 * s;
  let best = null;
  {
    const ox = o.x - hx,
      oy = o.y - hy,
      oz = o.z - hz,
      b = ox * d.x + oy * d.y + oz * d.z,
      c = ox * ox + oy * oy + oz * oz - R * R,
      q = b * b - c;
    if (q > 0) {
      const t = -b - Math.sqrt(q);
      if (t > 0 && t < max) best = { t, head: true };
    }
  }
  {
    const ox = o.x - e.p.x,
      oz = o.z - e.p.z,
      a = d.x * d.x + d.z * d.z,
      b = ox * d.x + oz * d.z,
      r = 0.38 * s,
      c = ox * ox + oz * oz - r * r,
      q = b * b - a * c;
    if (q > 0 && a > 1e-6) {
      const t = (-b - Math.sqrt(q)) / a,
        y = o.y + d.y * t - e.p.y - (e.fly || 0);
      if (t > 0 && t < max && y > 0.02 && y < 1.48 * s && (!best || t < best.t)) best = { t, head: false };
    }
  }
  return best;
}
// not fighting yet, and looking the other way. They pray facing the sun, so that is along their shadow
const fromBehind = e =>
  !e.boss &&
  !e.fake &&
  e.st !== 'fight' &&
  Math.abs(angD(Math.atan2(e.p.x - P.p.x, e.p.z - P.p.z), e.yaw)) > 1.75;
function dmgE(e, d, o = {}) {
  if (e.dead || e.under) return 0;
  // every pellet of the same shot counts, not only the first
  const bk = (o.gun || o.spade) && (e.bkt === TIME || fromBehind(e));
  if (bk) {
    e.bkt = TIME;
    d *= o.spade ? 3 : 2;
  }
  // a shovel from behind that ends it wakes nobody
  if (!(bk && o.spade && d >= e.hp)) {
    e.aw = 1;
    e.lk.copy(P.p);
    alertE(e, true);
  } else o.hush = 1;
  if (o.at) e.hit = o.at.clone();
  e.hd = o.d || o.kick || null;
  const p = _r1.set(e.p.x, e.p.y + (e.fly || 0) + 1.1 * e.s, e.p.z);
  if (e.fake) {
    e.hp = 0;
    killE(e, o);
    return 0;
  }
  let im = 1;
  if (e.halo > 0.5 && !o.sun && !o.true && !(o.gun && o.gun.a.includes('blind'))) {
    im = e.t === 'meridian' ? (e.ph === 3 ? 0.55 : 0) : 0.3;
  }
  if (e.inv) im = 0;
  if (o.head) d *= 1.75 * (1 + 0.35 * (P.om.dead || 0));
  if (o.gun) {
    if (o.gun.a.includes('eclipse') && !e.lit) d *= 1.45;
    if (o.gun.a.includes('zenith') && SUN.dir.y > 0.64) d *= 1.4;
  }
  d *= im;
  e.hp -= d;
  e.flash = 1;
  if (im === 1 && !e.boss && o.gun && d > e.max * 0.3 && !e.fake) {
    const q = _r2.copy(e.p).sub(P.p).setY(0).normalize();
    e.v.addScaledVector(q, o.head ? 4.2 : 2.6);
    if (d > e.max * 0.45 && !e.elite) e.stun = Math.max(e.stun || 0, 0.45);
  }
  if (im === 1 && !(e.fl > 0.35)) {
    e.fl = 1;
    e.fs = Math.random() < 0.5 ? -1 : 1;
    if (e.hp > 0 && e.t !== 'hollow' && TIME - (e.pt || 0) > 1.1) {
      e.pt = TIME;
      SFX.pain(e.p, e);
    }
  }
  if (o.kick && !e.boss) {
    e.v.x += o.kick.x;
    e.v.z += o.kick.z;
  }
  dmgNum(o.at || p, d, o.head, im < 1);
  if (bk && e.bkw !== TIME) {
    e.bkw = TIME;
    dmgNum(_r2.set(e.p.x, e.p.y + 2.1 * e.s, e.p.z), 0, 0, 0, 'From behind');
    if (!P.q.bk) {
      P.q.bk = 1;
      toast('From behind, a gun does double and the shovel does triple. The shovel wakes nobody.', 7);
    }
  }
  if (!o.quiet) SFX.hit(o.head && im === 1);
  if (im < 1) SFX.tink(e.p);
  if (o.gun && o.gun.a.includes('thirst')) heal(d * 0.06);
  HM = 1;
  HMk = o.head ? 2 : 1;
  if (e.hp <= 0) killE(e, o);
  return d;
}
function killE(e, o = {}) {
  if (e.dead) return;
  e.dead = 0.001;
  e.st = 'dead';
  const c = _r2.set(e.p.x, e.p.y + (e.fly || 0) + 1.1 * e.s, e.p.z).clone();
  e.deadSp = rand(0.8, 1.3);
  if (e.fake) {
    removeE(e);
    burst(c, 40, 6, 0.9, 0.09, [1.4, 1.9, 2], { g: 14, add: 1 });
    SFX.halo(e.p);
    SFX.glass(e.p);
    return;
  }
  SFX.die(e.p, e);
  burst(c, 26, 3.6, 1.1, 0.16, e.t === 'hollow' ? BLUE : GOLDP, { add: 1, d: 2, up: 1 });
  burst(c, 16, 2, 1.6, 0.7, DUST, { d: 2, a: 0.4, gr: 1.5 });
  HM = 1;
  HMk = 3;
  P.kills++;
  styleKill(e, o);
  gainXP(e.D.xp * (e.elite ? 5 : 1) * (1 + 0.08 * (e.lv - 1)));
  if (o.gun) {
    if (o.gun.a.includes('vulture'))
      o.gun.mag = Math.min(GT[o.gun.t].mag, o.gun.mag + Math.ceil(GT[o.gun.t].mag / 3));
    if (o.gun.a.includes('grave') && !o.chain)
      setTimeout(() => explode(c, 3.6, gunD(o.gun) * 1.3, { own: 1, chain: 1 }), 60);
  }
  if (e.t === 'martyr' && !o.selfd) setTimeout(() => explode(c, 4, 45 * e.dm, { own: 1, both: 1 }), 120);
  msKill(e, o);
  dropLoot(c, e);
  if (e.grp) e.grp.left--;
  questKill(e);
  if (e.boss) bossDead(e);
}
// one of them has you: friends who can see him, or are right beside him, join in
function alertE(e) {
  if (e.st === 'fight') return;
  const was = e.st;
  e.st = 'fight';
  e.aw = 1;
  e.un = 0;
  e.cd = Math.max(e.cd, rand(0.5, 1.4));
  if (!e.lk.x) e.lk.copy(P.p);
  if (was !== 'search') snAt(e.p, () => tone(330, 0.25, vol3(e.p) * 0.12, 'triangle', 440));
  for (const q of E)
    if (q !== e && !q.dead && q.st !== 'fight' && q.grp === e.grp && q.p.distanceTo(e.p) < 13) {
      q.aw = Math.max(q.aw, 0.72);
      q.lk.copy(e.lk);
      q.st = 'search';
      q.un = 0;
    }
}
// a noise pulls them toward it, it does not tell them where you are
function noise_(p, r) {
  scareF(p, r);
  for (const e of E) {
    if (e.dead || e.st === 'fight' || e.boss) continue;
    const d = e.p.distanceTo(p);
    if (d > r) continue;
    e.aw = Math.max(e.aw, d < r * 0.4 ? 0.75 : 0.5);
    e.lk.copy(p).add(new V3(rand(-4, 4), 0, rand(-4, 4)));
    e.st = 'search';
    e.un = 0;
  }
}
const chest = (e, v) => v.set(e.p.x, e.p.y + (e.fly || 0) + 1.25 * e.s, e.p.z);
/* projectiles */
const PR = [];
const prG = new T.SphereGeometry(1, 12, 8);
function shoot(p, v, o) {
  const m = new T.Mesh(prG, new T.MeshBasicMaterial({ color: new T.Color(...(o.col || SPARK)) }));
  m.scale.set(o.r || 0.05, o.r || 0.05, (o.r || 0.05) * (o.len || 5));
  m.position.copy(p);
  scene.add(m);
  PR.push({ m, p: p.clone(), v: v.clone(), l: o.life || 3, ...o });
}
function updProj(dt) {
  for (let i = PR.length - 1; i >= 0; i--) {
    const q = PR[i];
    q.l -= dt;
    if (q.g) q.v.y -= q.g * dt;
    if (q.home) {
      let b = null,
        bd = 28;
      for (const e of E)
        if (!e.dead && !e.under && !e.fake) {
          const d = e.p.distanceTo(q.p);
          if (d < bd) {
            bd = d;
            b = e;
          }
        }
      if (b) {
        _r1
          .set(b.p.x, b.p.y + (b.fly || 0) + 1.2 * b.s, b.p.z)
          .sub(q.p)
          .normalize()
          .multiplyScalar(24);
        q.v.lerp(_r1, 1 - Math.exp(-6 * dt));
        q.v.x += Math.sin(q.l * 30) * 1.4;
        q.v.y += Math.cos(q.l * 26) * 1.4;
      }
    }
    const L = q.v.length(),
      st = L * dt,
      d = _r2.copy(q.v).multiplyScalar(1 / L);
    let end = false;
    const h = ray(q.p, d, st);
    if (q.from === 'E') {
      const a = _r1.set(P.p.x, P.p.y + 1.1, P.p.z).sub(q.p),
        k = clamp(a.dot(d), 0, st);
      a.addScaledVector(d, -k);
      if (Math.abs(a.y) < 0.95 && Math.hypot(a.x, a.z) < (q.hr || 0.42)) {
        if (q.boom) end = true;
        else {
          hurtP(q.dmg, q.p);
          end = true;
        }
      }
    } else
      for (const e of E) {
        const x = hitE(e, q.p, d, st + 0.3);
        if (x) {
          dmgE(e, q.dmg, { gun: q.gun, quiet: true, true: q.true });
          end = true;
          break;
        }
      }
    if (!end && h) {
      end = true;
      q.p.addScaledVector(d, h.t);
      if (!q.boom) {
        burst(q.p, 5, 2, 0.4, 0.05, q.col || SPARK, { add: 1, g: 6 });
      }
    } else q.p.addScaledVector(q.v, dt);
    if ((end || q.l <= 0) && q.boom) {
      explode(q.p, q.boom, q.dmg, { enemy: 1, fire: q.fire });
    }
    q.m.position.copy(q.p);
    q.m.lookAt(_r1.copy(q.p).add(q.v));
    if (q.trail && Math.random() < dt * 70)
      part(q.p.x, q.p.y, q.p.z, 0, 0.4, 0, 0.5, 0.12, q.col || FIRE, { add: 1, a: 0.5 });
    if (end || q.l <= 0) {
      scene.remove(q.m);
      q.m.material.dispose();
      PR.splice(i, 1);
    }
  }
}
const POOLS = [];
function explode(p, r, d, o = {}) {
  SFX.boom(p);
  flash(p, 90, 0xff9040, 0.2);
  burst(p, 34, 9, 0.6, 0.35, FIRE, { add: 1, d: 3 });
  burst(p, 26, 5, 1.8, 1.3, DUST, { d: 2.4, a: 0.5, gr: 2, up: 2 });
  burst(p, 20, 9, 1, 0.05, SPARK, { add: 1, g: 12 });
  const pd = Math.hypot(p.x - P.p.x, p.y - P.p.y - 1, p.z - P.p.z);
  shake = Math.max(shake, clamp(1.3 - pd / 22, 0, 1));
  const pu = p.clone();
  pu.y = Math.max(pu.y, H(p.x, p.z) + 0.5);
  if ((o.enemy || o.both) && pd < r + 0.5 && los(pu, pc)) hurtP(d * (1 - (0.6 * pd) / (r + 0.5)), p, 1);
  if (!o.enemy)
    for (const e of [...E]) {
      const k = e.p.distanceTo(p);
      if (k < r + e.s * 0.4 && los(pu, chest(e, new V3())))
        dmgE(e, d * (1 - (0.5 * k) / (r + 1)), {
          chain: o.chain,
          sun: o.sun,
          quiet: true,
          kick: _r1.copy(e.p).sub(p).setY(0).normalize().multiplyScalar(6).clone()
        });
    }
  if (!o.enemy) blastF(p, r, d);
  bkBlast(p, r);
  for (const s of [...SHT]) if (s.on && s.p.distanceTo(p) < r + s.r) s.hit(Math.max(d, 30), 1);
  if (o.fire) POOLS.push({ p: p.clone().setY(H(p.x, p.z) + 0.05), t: 6, r: 2 });
}
function updPools(dt) {
  for (let i = POOLS.length - 1; i >= 0; i--) {
    const q = POOLS[i];
    q.t -= dt;
    if (q.t <= 0) {
      POOLS.splice(i, 1);
      continue;
    }
    for (let k = 0; k < 3; k++)
      if (Math.random() < dt * 34) {
        const a = rand(TAU),
          r = rand(q.r);
        part(q.p.x + Math.cos(a) * r, q.p.y, q.p.z + Math.sin(a) * r, 0, rand(1, 2.4), 0, 0.6, 0.42, FIRE, {
          add: 1,
          a: 0.55
        });
      }
    if (q.mine) {
      q.m = (q.m || 0) - dt;
      if (q.m <= 0) {
        q.m = 0.5;
        for (const e of [...E])
          if (
            !e.dead &&
            !e.under &&
            Math.hypot(e.p.x - q.p.x, e.p.z - q.p.z) < q.r + 0.3 &&
            Math.abs(e.p.y - q.p.y) < 1.5
          ) {
            e.burn = Math.max(e.burn || 0, 1);
            dmgE(e, q.mine, { quiet: true, chain: 1 });
          }
        for (const a of FA) if (!a.dead && !a.far && a.p.distanceTo(q.p) < q.r + 0.4) dmgA(a, q.mine);
      }
    }
    if (Math.hypot(P.p.x - q.p.x, P.p.z - q.p.z) < q.r && Math.abs(P.p.y - q.p.y) < 1) {
      q.h = (q.h || 0) - dt;
      if (q.h <= 0) {
        q.h = 0.4;
        hurtP(5, q.p, 1);
      }
    }
  }
}
/* ---------- minds ---------- */
const pc = new V3();
let choirNear = 0,
  meleeN = 0,
  shootN = 0;
const _d = new V3(),
  _f = new V3(),
  _rt = new V3(),
  _w = new V3();
const angD = (a, b) => ((((a - b + PI) % TAU) + TAU) % TAU) - PI;
function die3(e) {
  const v = new V3(e.v.x * 0.5, 1.2, e.v.z * 0.5).add(_w.set(e.mvx || 0, 0, e.mvz || 0).multiplyScalar(0.6)),
    h = e.hit || chest(e, new V3()),
    d = e.hd ? e.hd.clone().normalize() : _d.copy(e.p).sub(P.p).setY(0).normalize().clone();
  let fl = H(e.p.x, e.p.z);
  const q = rayCol(e.p.x, e.p.y + 1, e.p.z, 0, -1, 0, 2, 'so');
  if (q >= 0) fl = Math.max(fl, e.p.y + 1 - q);
  if (e.fly) fl = H(e.p.x, e.p.z);
  e.rag = new Ragdoll(
    e.per,
    e.g,
    v,
    h,
    d.multiplyScalar(e.boss ? 3 : e.hd ? 7 : 4).add(new V3(0, 1.2, 0)),
    fl
  );
  if (e.hm) e.hm.visible = false;
  if (e.crown) e.g.remove(e.crown);
  if (e.mantle) e.g.remove(e.mantle);
  if (e.shield) {
    e.g.remove(e.shield);
  }
  if (e.eye) e.eye.forEach(m => e.g.remove(m));
  if (e.tool) {
    e.g.attach(e.tool);
    e.tv = new V3(rand(-1, 1), 2, rand(-1, 1));
    e.tl = 0;
  }
}
// finding a way round: a search over one-metre squares, opened doors included, then the corners pulled tight
let rtN = 0;
const RT_ = { s: new Map() };
function clearW(ax, az, bx, bz, w = 0) {
  const dx = bx - ax,
    dz = bz - az,
    l = Math.hypot(dx, dz);
  if (l < 0.01) return true;
  const ux = dx / l,
    uz = dz / l,
    ya = groundY(ax, az),
    yb = groundY(bx, bz),
    y = Math.max(ya, yb) + 0.95;
  if (Math.abs(ya - yb) > l * 1.05) return false;
  if (!w) return rayCol(ax, y, az, ux, 0, uz, l, 'so') < 0;
  // the middle as well: a shoulder that starts inside a wall does not feel it
  for (const s of [0, -w, w]) if (rayCol(ax - uz * s, y, az + ux * s, ux, 0, uz, l, 'so') >= 0) return false;
  return true;
}
function route(x0, z0, x1, z1) {
  const near = [];
  for (const d of DOORS)
    if (!d.c.off && !d.lock && Math.hypot(d.x - x0, d.z - z0) < 50) {
      d.c.off = true;
      near.push(d);
    }
  const S = 81,
    O = 40,
    ox = x0 - O,
    oz = z0 - O,
    cl = v => clamp(Math.round(v), 1, S - 2),
    tx = cl(x1 - ox),
    tz = cl(z1 - oz),
    g = new Float32Array(S * S).fill(1e9),
    from = new Int32Array(S * S).fill(-1),
    done = new Uint8Array(S * S),
    st = O * S + O,
    en = tz * S + tx,
    h = i => {
      const a = Math.abs((i % S) - tx),
        b = Math.abs(((i / S) | 0) - tz);
      return Math.max(a, b) + 0.414 * Math.min(a, b);
    };
  let open = [[h(st), st]];
  g[st] = 0;
  let n = 0,
    best = st,
    bh = h(st),
    ok = false;
  while (open.length && n++ < 1500) {
    const [, c] = open[0],
      last = open.pop();
    if (open.length) {
      let i = 0;
      open[0] = last;
      for (;;) {
        let m = i,
          l = 2 * i + 1;
        if (l < open.length && open[l][0] < open[m][0]) m = l;
        if (l + 1 < open.length && open[l + 1][0] < open[m][0]) m = l + 1;
        if (m === i) break;
        [open[i], open[m]] = [open[m], open[i]];
        i = m;
      }
    }
    if (done[c]) continue;
    done[c] = 1;
    const hh = h(c);
    if (hh < bh) {
      bh = hh;
      best = c;
    }
    if (c === en) {
      ok = true;
      break;
    }
    const cx = c % S,
      cz = (c / S) | 0;
    if (cx < 1 || cz < 1 || cx > S - 2 || cz > S - 2) continue;
    for (let q = 0; q < 8; q++) {
      const dx = [1, -1, 0, 0, 1, 1, -1, -1][q],
        dz = [0, 0, 1, -1, 1, -1, 1, -1][q],
        k = (cz + dz) * S + cx + dx;
      if (done[k]) continue;
      const ng = g[c] + (q > 3 ? 1.414 : 1);
      if (ng >= g[k] || !clearW(ox + cx, oz + cz, ox + cx + dx, oz + cz + dz)) continue;
      g[k] = ng;
      from[k] = c;
      open.push([ng + h(k) * 1.05, k]);
      let i = open.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (open[p][0] <= open[i][0]) break;
        [open[i], open[p]] = [open[p], open[i]];
        i = p;
      }
    }
  }
  let R = null;
  if (best !== st) {
    R = [];
    for (let c = ok ? en : best; c >= 0 && c !== st; c = from[c])
      R.unshift([ox + (c % S), oz + ((c / S) | 0)]);
    if (ok) R.push([x1, z1]);
    const out = [];
    let p = [x0, z0],
      i = 0;
    while (i < R.length) {
      let j = i;
      for (let k = Math.min(R.length - 1, i + 14); k > i; k--)
        if (clearW(p[0], p[1], R[k][0], R[k][1], 0.38)) {
          j = k;
          break;
        }
      out.push(R[j]);
      p = R[j];
      i = j + 1;
    }
    R = out;
    R.ok = ok;
  }
  for (const q of near) q.c.off = false;
  return R;
}
function updE(dt, t) {
  rtN = 0;
  choirNear = 0;
  pc.set(P.p.x, P.p.y + (P.crouch || P.slide > 0 ? 0.85 : 1.35), P.p.z);
  const dark = SUN.night > 0.5 || P.shade,
    loudMove = Math.hypot(P.v.x, P.v.z);
  meleeN = shootN = 0;
  for (const e of E)
    if (!e.dead && e.st === 'fight' && e.tok) {
      e.tok === 'm' ? meleeN++ : shootN++;
    }
  for (const e of [...E]) {
    if (e.dead) {
      e.dead += dt;
      if (!e.rag) die3(e);
      e.rag.step(dt);
      if (e.tool && e.tl < 1.2) {
        e.tl += dt;
        e.tv.y -= 14 * dt;
        const w = e.tool.getWorldPosition(_a);
        const g = H(w.x, w.z) + 0.06;
        if (w.y <= Math.max(g, e.rag.fl + 0.05) && e.tv.y < 0) {
          e.tv.set(0, 0, 0);
          e.tl = 9;
        } else {
          e.tool.position.addScaledVector(
            _b.copy(e.tv).applyQuaternion(_qa.copy(e.g.quaternion).invert()),
            dt / e.s
          );
          e.tool.rotation.x += dt * 5;
        }
      }
      const T0 = e.boss ? 9 : 6.5;
      if (e.dead > T0) {
        e.g.position.y -= dt * 0.35 * e.s;
        if (Math.random() < dt * 30) {
          const q = pick(e.rag.p);
          part(
            q.x + rand(-0.2, 0.2),
            H(q.x, q.z) + 0.1,
            q.z + rand(-0.2, 0.2),
            rand(-0.2, 0.2),
            rand(0.3, 1.1),
            rand(-0.2, 0.2),
            1.5,
            0.07,
            GOLDP,
            { add: 1 }
          );
        }
      }
      if (e.dead > T0 + 2.6) removeE(e);
      continue;
    }
    const dx = P.p.x - e.p.x,
      dz = P.p.z - e.p.z,
      ds = Math.hypot(dx, dz) || 0.01,
      D = e.D;
    if (ds > 150 && !e.boss) {
      if (e.grp && !e.grp.proc) continue;
    }
    const far = ds > 46;
    if (far !== e.far) {
      e.far = far;
      e.per.mesh.forEach(m => (m.castShadow = !far && !e.fake));
    }
    // light
    e.lt = (e.lt || rand(0.15)) - dt;
    if (e.lt < 0) {
      e.lt = 0.12;
      e.lit = !shaded(e.p.x, e.p.y + (e.fly || 0) + 1.15 * e.s, e.p.z);
      let sung = false;
      if (!e.lit && SUN.night < 0.5 && e.t !== 'choir' && !e.boss)
        for (const c of E)
          if (c.t === 'choir' && !c.dead && c.p.distanceTo(e.p) < 11) {
            sung = true;
            break;
          }
      e.sung = sung;
      const on = e.t === 'hollow' ? 0 : e.t === 'meridian' && e.ph === 3 ? 1 : e.lit || sung ? 1 : 0;
      if (e.halo && !on && e.hm) {
        SFX.halo(e.p);
        burst(_r1.set(e.p.x, e.p.y + (e.fly || 0) + 1.7 * e.s, e.p.z), 14, 3, 0.7, 0.05, GOLDP, {
          add: 1,
          g: 7
        });
        e.stun = e.boss ? 0.3 : 0.7;
        if (e.st === 'idle') {
          e.aw = Math.max(e.aw, 0.3);
        }
      }
      e.halo = on;
    }
    if (e.t === 'hollow' && e.lit) {
      e.burn = Math.max(e.burn, 0.3);
      e.hp -= 70 * dt;
      if (Math.random() < dt * 30)
        part(e.p.x, e.p.y + rand(1.5), e.p.z, 0, 1.5, 0, 0.6, 0.3, FIRE, { add: 1 });
      if (e.hp <= 0) {
        killE(e);
        continue;
      }
    }
    if (e.burn > 0) {
      e.burn -= dt;
      e.bt = (e.bt || 0) - dt;
      if (Math.random() < dt * 24)
        part(
          e.p.x + rand(-0.2, 0.2),
          e.p.y + (e.fly || 0) + rand(1.6) * e.s,
          e.p.z + rand(-0.2, 0.2),
          0,
          1.6,
          0,
          0.5,
          0.26,
          FIRE,
          { add: 1, a: 0.7 }
        );
      if (e.bt < 0 && e.bd) {
        e.bt = 0.4;
        dmgE(e, e.bd, { quiet: true, chain: 1 });
        if (e.dead) continue;
      }
    }
    if (e.flash > 0) {
      e.flash -= dt * 8;
      const f = Math.max(0, e.flash);
      for (const m of e.mats) m.emissive.setRGB(f * 0.35, f * 0.12, f * 0.05);
    }
    if (e.stun > 0) {
      e.stun -= dt;
      if (e.boss && e.ac && e.stun > 0.05 && e.ac.n !== 'roar' && e.lp === undefined && !(e.dsh > 0)) {
        e.ac = null;
        e.gap = rand(0.7, 1.2);
        dmgNum(_r1.set(e.p.x, e.p.y + 2.1 * e.s, e.p.z), 0, 0, 0, 'Broken');
      }
    }
    // sight: a clear line, inside the cone, inside the range. Walls block everything.
    e.lst -= dt;
    if (e.lst < 0) {
      e.lst = ds < 30 ? 0.12 : 0.3;
      e.see =
        ds < 70 &&
        (los(
          chest(e, _w)
            .clone()
            .setY(_w.y + 0.3 * e.s),
          pc
        ) ||
          los(chest(e, _w).clone(), pc));
    }
    const ang = Math.abs(angD(Math.atan2(-dx, -dz), e.yaw)),
      fight = e.st === 'fight';
    e.ang = ang;
    if (!fight) {
      let R = e.boss ? 26 : dark ? 13 : 23;
      if (SUN.night > 0.5 && e.t !== 'hollow') R *= 0.7;
      if (P.crouch) R *= 0.6;
      if (!UG) R *= 1 - 0.5 * WX.on;
      const k = ang < 0.75 ? 1 : ang < 1.5 ? 0.5 : 0.16;
      R *= k;
      R = Math.max(R, P.crouch ? 1.6 : loudMove > 6 ? 6.5 : 3);
      let up = 0;
      if (e.see && ds < R && !P.dead && !CUT)
        up = (e.t === 'hollow' ? 3 : lerp(2.6, 0.42, ds / R)) * (P.stage < 2 ? 0.6 : 1);
      if (e.boss && ds < 24 && !CUT) up = Math.max(up, 1.1);
      if (up > 0) {
        e.aw = Math.min(1, e.aw + up * dt);
        e.lk.copy(P.p);
        if (e.aw > 0.4 && e.st === 'idle') {
          e.st = 'search';
          e.un = 0;
          snAt(e.p, () => tone(240, 0.18, vol3(e.p) * 0.1, 'triangle', 300));
        }
        if (e.aw >= 1) {
          alertE(e);
          if (e.boss) bossStart(e);
        }
      } else if (e.st === 'search') e.aw = Math.max(0.05, e.aw - dt * 0.09);
      else e.aw = Math.max(0, e.aw - dt * 0.22);
    } else if (e.see) {
      e.lk.copy(P.p);
      e.un = 0;
    } else {
      e.un += dt;
      if (e.un > 7 && !e.boss && !e.nem && e.t !== 'hollow') {
        e.st = 'search';
        e.aw = 0.7;
        e.un = 0;
        e.tok = null;
      }
    }
    if (!fight) e.tok = null;
    const hurt = e.hp < e.max * 0.35 && !e.boss && e.t !== 'hollow';
    let mx = 0,
      mz = 0,
      want = e.yaw,
      sp = D.sp * (e.slow > 0 ? 0.5 : 1) * (hurt ? 0.78 : 1);
    if (e.slow > 0) e.slow -= dt;
    let pose = '';
    const goTo = (x, z, stop = 1.2) => {
      let gx = x - e.p.x,
        gz = z - e.p.z,
        l = Math.hypot(gx, gz);
      // straight line blocked: head for the door that shortens the way
      e.nv = (e.nv || 0) - dt;
      if (e.nv < 0) {
        e.nv = 0.7;
        e.door = null;
        _w.set(x, e.p.y + 1, z);
        if (l > 2.5 && !los(chest(e, _a).clone(), _w.clone())) {
          let bd = 60;
          for (const d of DOORS) {
            const c = Math.hypot(d.x - e.p.x, d.z - e.p.z) + Math.hypot(d.x - x, d.z - z);
            if (Math.hypot(d.x - e.p.x, d.z - e.p.z) > 1 && c < bd && c < l + 16) {
              bd = c;
              e.door = d;
            }
          }
        }
      }
      if (e.door) {
        const d = e.door,
          px = Math.sin(d.base),
          pz = Math.cos(d.base),
          sd = Math.sign((e.p.x - d.x) * px + (e.p.z - d.z) * pz) || 1,
          al = Math.abs((e.p.x - d.x) * pz - (e.p.z - d.z) * px),
          dd = Math.hypot(d.x - e.p.x, d.z - e.p.z);
        const o = al > 0.35 && dd > 1 ? 1.5 * sd : -1.2 * sd;
        gx = d.x + px * o - e.p.x;
        gz = d.z + pz * o - e.p.z;
        l = Math.hypot(gx, gz);
        stop = 0;
        if (dd < 1.9 && !d.t) {
          d.t = -sd;
          d.c.off = true;
          SFX.creak(d);
        }
        if ((dd < 0.9 && o * sd < 0) || l < 0.3) e.nv = 0;
      }
      // no door will do it: work out the way round
      if ((!UG || UG === 'chapel') && !e.fly) {
        e.rn = (e.rn || 0) - dt;
        if (l > 2 && e.rn < 0 && rtN < 1) {
          rtN++;
          e.rn = rand(1.1, 1.7);
          e.rt = clearW(e.p.x, e.p.z, x, z, 0.3) ? null : route(e.p.x, e.p.z, x, z);
        }
        const R = e.rt;
        if (R) {
          while (R.length && Math.hypot(R[0][0] - e.p.x, R[0][1] - e.p.z) < 0.55) R.shift();
          if (R.length) {
            gx = R[0][0] - e.p.x;
            gz = R[0][1] - e.p.z;
            l = Math.hypot(gx, gz);
            stop = 0;
            for (const d of DOORS)
              if (!d.t && !d.lock) {
                const k = Math.hypot(d.x - e.p.x, d.z - e.p.z);
                if (k < 1.7 && (d.x - e.p.x) * gx + (d.z - e.p.z) * gz > 0) {
                  d.t = (e.p.x - d.x) * Math.sin(d.base) + (e.p.z - d.z) * Math.cos(d.base) > 0 ? 1 : -1;
                  d.c.off = true;
                  SFX.creak(d);
                }
              }
          } else e.rt = null;
        }
      }
      if (l < stop + 0.05) return false;
      mx = gx / l;
      mz = gz / l;
      want = Math.atan2(-mx, -mz);
      return true;
    };
    if (e.st === 'idle') {
      if (e.grp && e.grp.proc) {
        const q = e.grp.proc,
          tx = q.x + e.off.x - e.p.x,
          tz = q.z + e.off.z - e.p.z,
          l = Math.hypot(tx, tz);
        if (l > 0.4) {
          mx = (tx / l) * Math.min(1, l * 0.4);
          mz = (tz / l) * Math.min(1, l * 0.4);
          sp = 2;
          want = Math.atan2(-mx, -mz);
        }
      } else if (e.home && Math.hypot(e.home.x - e.p.x, e.home.z - e.p.z) > 2 && !e.boss) {
        sp = 1.2;
        goTo(e.home.x, e.home.z);
      } else if (SUN.dir.y > -0.02 && e.t !== 'hollow') {
        want = Math.atan2(-SUN.dir.x, -SUN.dir.z);
        pose = 'pray';
      } else pose = 'sleep';
    } else if (e.st === 'search') {
      e.un += dt;
      if (e.stun > 0) pose = 'stun';
      else if (e.un < 1.1) {
        want = Math.atan2(-(e.lk.x - e.p.x), -(e.lk.z - e.p.z));
        pose = 'wary';
      } else {
        sp = e.aw > 0.6 ? 2.6 : 1.3;
        if (!goTo(e.lk.x, e.lk.z, 1.6)) {
          pose = 'wary';
          want = e.yaw + Math.sin(t * 0.9 + e.step) * 0.9 * dt * 3;
          e.un += dt * 0.8;
        } else pose = 'wary';
      }
      if (e.un > (e.aw > 0.5 ? 13 : 8)) {
        e.st = 'idle';
        e.aw = 0;
        e.un = 0;
      }
    } else if (e.stun > 0) pose = 'stun';
    else if (CUT) {
      if (e.ac) stepAct(e, dt);
      want = e.cy ?? Math.atan2(-dx, -dz);
    } else if (e.hold) {
      if (e.ridden) want = e.yaw;
      else {
        want = Math.atan2(-dx, -dz);
        const r = MIND[e.t](e, dt, ds, dx / ds, dz / ds, t);
        pose = (r && r[4]) || '';
      }
    } else if (e.prey && !e.prey.dead) {
      const q = e.prey.p,
        X = q.x - e.p.x,
        Z = q.z - e.p.z,
        l = Math.hypot(X, Z);
      e.un = 0;
      if (ds < 9) {
        e.prey = null;
      } else if (l > 1.5) {
        goTo(q.x, q.z, 1.2);
        sp *= 1.05;
      } else {
        want = Math.atan2(-X, -Z);
        e.pcd = (e.pcd ?? 0.4) - dt;
        if (e.pcd < 0) {
          e.pcd = 1.2;
          e.atk = 1;
          SFX.swing();
          if (e.t === 'martyr') {
            explode(e.p.clone().setY(e.p.y + 1), 2.4, 0, {});
            preyHurt(e.prey, 55);
            killE(e, { selfd: 1 });
            continue;
          }
          preyHurt(e.prey, 17);
        }
      }
    } else if (e.dg > 0) {
      e.dg -= dt;
      mx = e.dgx;
      mz = e.dgz;
      sp = 8.2;
      want = Math.atan2(-dx, -dz);
    }
    // riflemen break the line of sight, wait a moment, then come back out
    else if (e.cvT > 0) {
      e.cvT -= dt;
      const cx = e.cvx - e.p.x,
        cz = e.cvz - e.p.z,
        l = Math.hypot(cx, cz);
      if (l > 0.5) {
        mx = cx / l;
        mz = cz / l;
        sp = 5.6 * (hurt ? 0.75 : 1);
        want = l > 3 ? Math.atan2(-mx, -mz) : Math.atan2(-dx, -dz);
      } else {
        want = Math.atan2(-dx, -dz);
        e.low = 1;
        pose = 'wary';
        if (e.cvT > 1.8) e.cvT = rand(0.9, 1.8);
      }
      e.un = 0;
      if (e.cvT <= 0) e.lk.copy(P.p);
    } else if (!e.see && !e.boss && !e.under && !e.fake) {
      e.cd = Math.max(e.cd - dt, 0.35);
      e.aim = 0;
      e.swing = 0;
      e.fuse = 0;
      e.tok = null;
      sp *= 0.62;
      if (!goTo(e.lk.x, e.lk.z, 1)) {
        pose = 'wary';
        want = e.yaw + dt * 2 * e.side;
      }
    } else if (e.stk > 0 && !e.boss && !e.under && !e.fake && !e.fly) {
      e.stk -= dt;
      e.rn = Math.min(e.rn || 0, 0.2);
      if (!goTo(P.p.x, P.p.z, 1.6)) e.stk = 0;
    } else {
      want = Math.atan2(-dx, -dz);
      agile(e, dt, ds, dx / ds, dz / ds);
      const r = MIND[e.t](e, dt, ds, dx / ds, dz / ds, t);
      if (r) {
        mx = r[0];
        mz = r[1];
        if (r[2]) sp *= r[2];
        if (r[3] !== undefined) want = r[3];
        pose = r[4] || '';
      }
    }
    if (!e.under && !e.fly)
      for (const o of E)
        if (o !== e && !o.dead) {
          const ax = e.p.x - o.p.x,
            az = e.p.z - o.p.z,
            l = Math.hypot(ax, az);
          if (l < 1.1 * (e.s + o.s) * 0.5 && l > 0.01) {
            mx += (ax / l) * 0.6;
            mz += (az / l) * 0.6;
          }
        }
    if (e.wk > 0) {
      e.wk -= dt;
      const a = mx;
      mx = mz * e.side + mx * 0.2;
      mz = -a * e.side + mz * 0.2;
    }
    if (e.st === 'fight' && !UG && !e.boss && !e.fly && !e.ghost && ds > 2.5 && Math.hypot(mx, mz) > 0.15) {
      const w = bridgeWay(e.p, P.p);
      if (w) {
        const l = Math.hypot(w[0], w[1]) || 1;
        mx = w[0] / l;
        mz = w[1] / l;
      }
    }
    e.v.x *= Math.exp(-5 * dt);
    e.v.z *= Math.exp(-5 * dt);
    // people take a moment to get going
    {
      const q = e.dg > 0 ? 22 : Math.hypot(mx, mz) < 0.1 ? 9 : e.boss ? 4.5 : 6;
      e.mvx = damp(e.mvx || 0, mx * sp, q, dt);
      e.mvz = damp(e.mvz || 0, mz * sp, q, dt);
    }
    const vx = e.mvx + e.v.x,
      vz = e.mvz + e.v.z,
      ox = e.p.x,
      oz = e.p.z;
    e.p.x += vx * dt;
    e.p.z += vz * dt;
    if (!e.fly && !e.under && !e.ghost && !e.boss && !(e.grp && e.grp.proc)) cliffStop(e.p, ox, oz);
    let fl;
    if (e.under || e.ghost) {
      fl = H(e.p.x, e.p.z);
    } else fl = move(e.p, 0.42 * Math.min(e.s, 1.3), 1.7 * e.s, 0.6);
    const mv = Math.hypot(e.p.x - ox, e.p.z - oz),
      ex = Math.hypot(vx, vz) * dt;
    if (ex > 0.01 && mv < ex * 0.35) {
      e.bk = (e.bk || 0) + dt;
      if (e.bk > 0.3) {
        if (e.st === 'fight' && e.see && ds > 3 && !UG && !(e.stk > 0)) {
          e.stk = 2.6;
          e.rn = 0;
        } else e.wk = rand(0.4, 1.1);
        e.side *= -1;
        e.bk = 0;
      }
    } else e.bk = 0;
    e.vy = (e.vy || 0) - 22 * dt;
    e.p.y += e.vy * dt;
    if (e.p.y <= fl) {
      e.p.y = damp(e.p.y, fl, 18, dt);
      if (e.p.y < fl - 0.4) e.p.y = fl;
      e.vy = 0;
    }
    const y0 = e.yaw;
    {
      const d = angD(want, e.yaw),
        mr = (e.st === 'idle' ? 1.6 : e.st === 'search' ? 3.2 : e.boss ? 4.2 : 6.5) * dt;
      e.yaw += clamp(d * (1 - Math.exp(-(e.st === 'idle' ? 2 : e.st === 'search' ? 3.5 : 9) * dt)), -mr, mr);
    }
    e.tr = damp(e.tr || 0, (e.yaw - y0) / Math.max(dt, 1e-4), 8, dt);
    if ((e.t === 'choir' || e.t === 'meridian') && !e.lf)
      e.fly = damp(e.fly || 0, e.st === 'idle' ? 0.25 : (e.flyT ?? 0.7), 2, dt);
    if (e.hold) {
      e.p.x = ox;
      e.p.z = oz;
      e.vy = 0;
      e.hold(e, dt);
    } else if (e.post) {
      const q = e.post;
      if (Math.abs(e.p.x - q[0]) > q[2] || Math.abs(e.p.z - q[1]) > q[3]) {
        e.p.x = ox;
        e.p.z = oz;
      }
    }
    // body
    const g = e.g,
      per = e.per,
      B = per.b,
      spd = mv / Math.max(dt, 1e-4) / e.s;
    e.sm = damp(e.sm || 0, e.fly > 0.2 ? 0 : spd, 10, dt);
    {
      // weight: lean into a run, bank through a turn, rock back when stopping
      const c = Math.cos(e.yaw),
        s = Math.sin(e.yaw),
        ax = (vx - (e.lvx || 0)) / Math.max(dt, 0.004),
        az = (vz - (e.lvz || 0)) / Math.max(dt, 0.004);
      e.lvx = vx;
      e.lvz = vz;
      const fwd = -(ax * s + az * c),
        sd = ax * c - az * s,
        go = clamp(e.sm / 6, 0, 1),
        fl_ = e.fly > 0.2 ? 0.3 : 1;
      e.lnx = damp(e.lnx || 0, clamp(-fwd * 0.011 - go * 0.1 * Math.cos(e.ma || 0), -0.28, 0.2) * fl_, 7, dt);
      e.lnz = damp(e.lnz || 0, clamp(-sd * 0.012 + (e.tr || 0) * go * 0.045, -0.26, 0.26) * fl_, 7, dt);
      const mvv = Math.hypot(e.mvx, e.mvz);
      if (mvv > 0.25) e.ma = angD(Math.atan2(-e.mvx, -e.mvz), e.yaw);
    }
    g.rotation.order = 'YXZ';
    g.rotation.set(e.lnx, e.yaw, e.lnz);
    g.position.set(e.p.x, e.p.y + (e.fly || 0) + (e.fly ? Math.sin(t * 1.7 + e.step) * 0.06 : 0), e.p.z);
    g.visible = !e.under;
    if (e.under) continue;
    if (ds > 60 && (e.fr = (e.fr || 0) + 1) % 3) continue;
    const adt = ds > 60 ? dt * 3 : dt;
    per.loco(
      e.sm < 0.15 && Math.abs(e.tr) > 1.1 && !e.fly ? 0.75 : e.sm,
      adt,
      e.t === 'hollow'
        ? 'drunk'
        : e.st === 'fight' && e.sty
          ? 'angry'
          : pose === 'wary' || e.st === 'fight'
            ? 'idle'
            : 'look',
      e.fly > 0.2 ? 0 : e.ma || 0,
      { limp: hurt, stroll: e.st === 'idle' && e.sty }
    );
    e.crc = damp(e.crc || 0, e.low ? 1 : 0, 8, adt);
    e.low = 0;
    g.updateMatrixWorld(true);
    const f = _f.set(-Math.sin(e.yaw), 0, -Math.cos(e.yaw)),
      rt = _rt.set(Math.cos(e.yaw), 0, -Math.sin(e.yaw)),
      dir = (x, y, z) => _d.set(rt.x * x + f.x * z, y, rt.z * x + f.z * z).normalize();
    e.pw = e.pw || {};
    const ps = (k, on, sp = 9) => (e.pw[k] = damp(e.pw[k] || 0, on ? 1 : 0, sp, adt)),
      arm = (S, a, b, w) => {
        if (w < 0.02) return;
        point(B[S + '_UpperArm'], B[S + '_Forearm'], a.clone(), w);
        point(B[S + '_Forearm'], B[S + '_Hand'], b.clone(), w);
        B[S + '_UpperArm'].updateWorldMatrix(false, true);
      };
    const D3 = (x, y, z) => dir(x, y, z).clone(),
      wPray = ps('pray', pose === 'pray', 3),
      wAim = ps('aim', pose === 'aim' || e.aim > 0),
      wCast = ps('cast', pose === 'cast', 5),
      wHold = ps('hold', pose === 'hold' || e.t === 'glass', 7),
      wStun = ps('stun', pose === 'stun', 14),
      wSleep = ps('sleep', pose === 'sleep', 3),
      wWary = ps('wary', (pose === 'wary' || e.st === 'fight') && !!e.tool && e.t !== 'martyr', 6);
    const sw = Math.sin(t * 1.1 + e.step) * 0.06;
    if (e.t === 'hollow') {
      const r = 0.5 + 0.5 * Math.min(1, e.sm / 3);
      point(B.Spine, B.Neck, D3(0.05 * Math.sin(t * 3 + e.step), 1, 0.55 * r), 0.8);
      B.Spine.updateWorldMatrix(false, true);
      arm('R', D3(0.25, -0.25 + sw, 1), D3(-0.1, -0.1 + sw * 2, 1), r);
      arm('L', D3(-0.25, -0.35 - sw, 1), D3(0.1, 0.05 - sw * 2, 1), r);
    }
    if (e.crc > 0.03 && !e.fly) {
      const k = e.crc;
      g.position.y -= 0.34 * k * e.s;
      g.updateMatrixWorld(true);
      for (const S of ['L', 'R']) {
        const sg = S === 'L' ? -1 : 1;
        point(B[S + '_Thigh'], B[S + '_Calf'], D3(sg * 0.25, -0.55, 0.8), k * 0.9);
        B[S + '_Thigh'].updateWorldMatrix(false, true);
        point(B[S + '_Calf'], B[S + '_Foot'], D3(sg * 0.05, -1, -0.55), k * 0.9);
        B[S + '_Calf'].updateWorldMatrix(false, true);
      }
      point(B.Spine, B.Neck, D3(0, 1, 0.45), k * 0.8);
      B.Spine.updateWorldMatrix(false, true);
    }
    if (wWary > 0.02 && wAim < 0.5) {
      if (e.t === 'vigil') {
        arm('R', D3(0.45, -1, 0.25), D3(-0.35, 0.05, 1), wWary * 0.9);
        arm('L', D3(-0.35, -0.8, 0.55), D3(0.5, 0.35, 0.8), wWary * 0.9);
      } else arm('R', D3(0.35, -1, 0.15), D3(0.05, 0.25, 1), wWary * 0.75);
    }
    if (wPray > 0.02 && per.kind !== 'crimson') {
      arm('R', D3(0.55, 0.75 + sw, 0.35), D3(-0.05, 1, 0.15 + sw), wPray);
      arm('L', D3(-0.55, 0.75 - sw, 0.35), D3(0.05, 1, 0.15 - sw), wPray);
      point(B.Neck, B.Head, D3(0, 1, -0.55), wPray * 0.8);
    }
    if (wAim > 0.02) {
      _w.copy(pc).sub(per.pos('R_UpperArm', _a)).normalize();
      const uy = _w.y;
      arm('R', D3(0.55, -0.45 + uy, 0.7), D3(-0.45, 0.12 + uy, 1), wAim);
      arm('L', D3(-0.12, -0.38 + uy, 1), D3(0.42, 0.12 + uy, 1), wAim);
    }
    if (wHold > 0.02) {
      arm('R', D3(0.3, -0.7, 0.7), D3(-0.35, 0.25, 1), wHold);
      arm('L', D3(-0.3, -0.7, 0.7), D3(0.35, 0.25, 1), wHold);
    }
    if (wCast > 0.02) {
      arm('R', D3(0.8, 0.45 + sw, 0.4), D3(0.35, 0.8, 0.5 + sw), wCast);
      arm('L', D3(-0.8, 0.35 - sw, 0.4), D3(-0.4, 0.6, 0.7), wCast);
    }
    if (e.t === 'martyr') arm('L', D3(-0.3, 0.3, 1), D3(0, 0.25, 1), 0.9);
    if (wStun > 0.02) {
      point(B.Spine, B.Neck, D3(0.1, 1, -0.35), wStun * 0.7);
      B.Spine.updateWorldMatrix(false, true);
      arm('R', D3(0.7, -0.1, 0.5), D3(-0.4, 0.9, 0.4), wStun);
      arm('L', D3(-0.7, 0, 0.5), D3(0.4, 0.9, 0.5), wStun);
    }
    if (wSleep > 0.02) point(B.Neck, B.Head, D3(0, 1, 0.8), wSleep * 0.8);
    if (e.fl > 0) {
      e.fl -= adt * 3.4;
      const k = Math.max(0, e.fl),
        w = Math.sin(Math.min(1, k * 1.3) * PI * 0.5) * (e.boss ? 0.3 : 0.9);
      point(B.Spine, B.Neck, D3(e.fs * 0.45, 1, -0.5), w);
      B.Spine.updateWorldMatrix(false, true);
      point(B.Neck, B.Head, D3(-e.fs * 0.5, 1, 0.35), w * 0.8);
    }
    if (e.atk > 0) {
      e.atk -= adt * (e.atkS || 2.4);
      const k = clamp(1 - e.atk, 0, 1),
        a = k < 0.42 ? ss(0, 0.42, k) : 1 - ss(0.42, 0.7, k) * 1.6,
        w = Math.min(1, k * 8, (1 - k) * 5 + 0.1);
      const up = D3(0.55, 0.9, -0.25),
        dn = D3(-0.55, -0.35, 0.9),
        q = up.lerp(dn, clamp((k - 0.4) / 0.25, 0, 1));
      arm('R', q, q.clone().addScaledVector(k < 0.5 ? D3(0.2, 0.6, -0.7) : D3(-0.4, -0.3, 0.7), 0.8), w);
      point(B.Spine, B.Neck, D3(k < 0.45 ? 0.12 : -0.14, 1, k < 0.45 ? -0.12 : 0.42), w * 0.7);
      B.Spine.updateWorldMatrix(false, true);
    }
    if (e.ac) {
      const q = poseOf(e),
        w = q.w;
      if (w > 0.02) {
        if (q.d > 0.02 && !(e.fly > 0.2)) {
          g.position.y -= 0.3 * q.d * e.s;
          g.updateMatrixWorld(true);
          for (const S of ['L', 'R']) {
            const sg = S === 'L' ? -1 : 1,
              fr = S === 'L' ? 0.75 : -0.15;
            point(B[S + '_Thigh'], B[S + '_Calf'], D3(sg * 0.3, -0.9, fr * q.d + 0.12), w * 0.9);
            B[S + '_Thigh'].updateWorldMatrix(false, true);
            point(
              B[S + '_Calf'],
              B[S + '_Foot'],
              D3(sg * 0.05, -1, S === 'L' ? -0.15 : -0.75 * q.d),
              w * 0.9
            );
            B[S + '_Calf'].updateWorldMatrix(false, true);
          }
        }
        if (Math.abs(q.tw) > 0.02) per.twist(q.tw * w);
        if (q.S) {
          point(B.Spine, B.Neck, D3(...q.S), w * 0.85);
          B.Spine.updateWorldMatrix(false, true);
          point(B.Neck, B.Head, D3(0, 1, 0.25), w * 0.6);
        }
        for (const S of ['R', 'L'])
          if (q[S]) {
            const a = q[S];
            arm(S, D3(a[0], a[1], a[2]), D3(a[3], a[4], a[5]), w);
          }
        e.tw_ = q.W ? D3(...q.W) : null;
        e.tww = w;
      }
    } else e.tww = 0;
    if (e.fly > 0.2) {
      for (const S of ['L', 'R'])
        (point(B[S + '_Thigh'], B[S + '_Calf'], D3(S === 'L' ? -0.05 : 0.05, -1, 0.08), 0.9),
          point(B[S + '_Calf'], B[S + '_Foot'], D3(0, -1, -0.3), 0.9),
          point(B[S + '_Foot'], B[S + '_Foot'].children[0] || B[S + '_Foot'], D3(0, -1, 0), 0));
    }
    if (ds < 26 && !(e.fly > 0.05) && !e.ghost) per.feet(e.p.y, adt);
    else per.feetOff();
    // things carried: placed from the hands
    const inv = _qa.copy(g.quaternion).invert(),
      hp = per.pos('Head', _a);
    g.worldToLocal(hp);
    if (e.hm) {
      e.hm.visible = !!e.halo;
      e.hm.position.set(hp.x, hp.y + 0.11, hp.z + 0.17);
      e.hm.rotation.z += adt * (e.sung ? -1.4 : 0.25);
      e.hm.scale.setScalar(e.sung ? 0.85 : 1);
    }
    if (e.mantle) {
      per.pos('Neck', _c);
      g.worldToLocal(_c);
      e.mantle.position.set(_c.x, _c.y - 0.04, _c.z);
      const s2 = per.pos('Spine', new V3());
      g.worldToLocal(s2);
      e.mantle.rotation.set(
        clamp(Math.atan2(_c.z - s2.z, _c.y - s2.y), -0.9, 0.9),
        0,
        clamp(-Math.atan2(_c.x - s2.x, _c.y - s2.y), -0.6, 0.6)
      );
    }
    if (e.crown) {
      e.crown.position.set(hp.x, hp.y + 0.1, hp.z + 0.02);
    }
    if (e.eye) {
      B.Head.getWorldQuaternion(_qb);
      e.eye.forEach((m, i) => {
        point0.set(0, 0, 0);
        per.pos('Head', point0);
        _c.copy(f)
          .multiplyScalar(0.112)
          .addScaledVector(rt, i ? 0.033 : -0.033);
        point0.addScaledVector(_c, e.s);
        point0.y += 0.085 * e.s;
        g.worldToLocal(point0);
        m.position.copy(point0);
      });
    }
    if (e.tool || e.shield) {
      const h = per.pos('R_Hand', new V3()),
        fo = per.pos('R_Forearm', new V3()),
        fd = new V3().subVectors(h, fo).normalize();
      h.addScaledVector(fd, 0.075 * e.s);
      if (e.tool) {
        let u;
        if (e.t === 'vigil') {
          const l = per.pos('L_Hand', new V3());
          u = wAim > 0.4 ? _w.copy(pc).sub(h).normalize().clone() : new V3().subVectors(l, h).normalize();
        } else if (e.t === 'martyr') {
          per.pos('L_Hand', h);
          u = new V3(0, 1, 0);
        } else if (e.t === 'acolyte' || e.t === 'vitrine')
          u = fd
            .clone()
            .multiplyScalar(e.atk > 0 ? 1 : 0.75)
            .add(new V3(0, e.atk > 0 ? 0.25 : 0.7, 0))
            .normalize();
        else u = new V3(f.x * 0.12, 1, f.z * 0.12).normalize();
        if (e.tww > 0.02 && e.tw_) u.lerp(e.tw_, e.tww).normalize();
        e.wd.lerp(u, 1 - Math.exp(-22 * adt)).normalize();
        const z = new V3().crossVectors(rt, e.wd).normalize(),
          x = new V3().crossVectors(e.wd, z);
        _qb.setFromRotationMatrix(_m.makeBasis(x, e.wd, z)).premultiply(inv);
        e.tool.quaternion.copy(_qb);
        e.tool.position.copy(g.worldToLocal(h));
        e.tool.scale.setScalar(1);
      }
      if (e.shield) {
        const l = per
          .pos('L_Hand', _w)
          .add(h)
          .multiplyScalar(0.5)
          .addScaledVector(f, 0.12 * e.s);
        if (pose === 'pray') l.y += 0.25;
        e.shield.position.copy(g.worldToLocal(l));
        e.shield.rotation.set(pose === 'pray' ? -0.5 : 0, 0, e.step);
      }
    }
    if (e.t === 'choir' && ds < 45) choirNear = Math.max(choirNear, 1 - ds / 45);
    if (e.boss && e.st === 'fight') choirNear = Math.max(choirNear, 0.6);
  }
}
const point0 = new V3();
// quick feet: slip a shot that is lined up on them, or run for something solid
function agile(e, dt, ds, nx, nz) {
  e.dgc = (e.dgc ?? rand(1, 3)) - dt;
  e.cvc = (e.cvc ?? rand(2, 5)) - dt;
  if (e.boss || e.fake || e.fly > 0.2 || e.swing > 0 || e.aim > 0 || e.fuse > 0) return;
  const t = e.t;
  if ((t === 'acolyte' || t === 'vigil' || t === 'martyr' || e.elite) && e.dgc < 0 && ds > 4.5 && ds < 34) {
    const fx = -Math.sin(P.yaw) * Math.cos(P.pitch),
      fz = -Math.cos(P.yaw) * Math.cos(P.pitch),
      on = -nx * fx - nz * fz > Math.cos(Math.min(0.12, 0.9 / ds));
    e.aimd = on ? (e.aimd || 0) + dt * (inp.aim ? 1.6 : 1) : 0;
    const shot = P.shot !== e.sho;
    e.sho = P.shot;
    if (on && (e.aimd > 0.55 || shot) && Math.random() < (e.elite ? 0.75 : 0.42)) {
      for (const s of Math.random() < 0.5 ? [1, -1] : [-1, 1]) {
        const x = -nz * s,
          z = nx * s;
        if (rayCol(e.p.x, e.p.y + 0.8, e.p.z, x, 0, z, 2.6, 'so') < 0) {
          e.dg = 0.3;
          e.dgx = x * 0.96 - nx * 0.15;
          e.dgz = z * 0.96 - nz * 0.15;
          e.dgc = rand(2.6, 5);
          e.aimd = 0;
          burst(new V3(e.p.x, e.p.y + 0.1, e.p.z), 8, 1.6, 0.7, 0.35, DUST, { d: 2, a: 0.5, gr: 1.3 });
          break;
        }
      }
      if (!(e.dg > 0)) e.dgc = 1;
    } else if (shot || e.aimd > 0.55) {
      e.aimd = 0;
      e.dgc = rand(0.5, 1.4);
    }
  }
  if (t === 'vigil' && e.cvc < 0 && (e.cd > 0.8 || e.hp < e.max * 0.6)) {
    e.cvc = rand(4, 8);
    let b = null,
      bs = 1e9;
    const c = chest(e, new V3());
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU + e.step,
        d = 2.5 + (i % 4) * 3.2,
        x = e.p.x + Math.cos(a) * d,
        z = e.p.z + Math.sin(a) * d;
      const y = e.p.y + 1.1;
      if (Math.abs(H(x, z) - H(e.p.x, e.p.z)) > 1.2) continue;
      if (!los(c.clone(), _w.set(x, y, z).clone())) continue;
      if (los(new V3(x, y, z), pc)) continue;
      const q = d + Math.hypot(P.p.x - x, P.p.z - z) * 0.12;
      if (q < bs) {
        bs = q;
        b = [x, z];
      }
    }
    if (b) {
      e.cvx = b[0];
      e.cvz = b[1];
      e.cvT = 4;
    }
  }
}
// only two swing and two shoot at a time; the rest circle and wait their turn
function token(e, k) {
  if (e.tok === k) return true;
  if (k === 'm' ? meleeN >= 2 : shootN >= 2) return false;
  e.tok = k;
  k === 'm' ? meleeN++ : shootN++;
  return true;
}
function melee(e, ds, r, dmg, dt) {
  if (e.swing > 0) {
    e.swing -= dt;
    if (e.swing <= 0) {
      if (ds < r + 0.55 && Math.abs(P.p.y - e.p.y) < 2.2 * e.s && e.ang < 1 && los(chest(e, _w).clone(), pc))
        hurtP(dmg * e.dm, e.p);
      if (!e.boss) e.tok = null;
    }
  } else if (ds < r && e.cd <= 0 && e.see) {
    e.atk = 1;
    e.atkS = 1.55;
    e.swing = 0.38;
    if (!e.boss && ds > 1.2) {
      e.v.x += ((P.p.x - e.p.x) / ds) * 3.2;
      e.v.z += ((P.p.z - e.p.z) / ds) * 3.2;
    }
    e.cd = rand(1.5, 2.4);
    SFX.swing();
  }
}
function orbit(e, dt, ds, nx, nz, a, b) {
  e.sd = (e.sd || 0) - dt;
  if (e.sd < 0) {
    e.sd = rand(1.2, 3);
    e.side = pick([-1, 1, 0]);
  }
  let f = ds > b ? 1 : ds < a ? -1 : 0;
  return [nx * f - nz * e.side * 0.6, nz * f + nx * e.side * 0.6, ds > b ? 1 : 0.42];
}
// the muzzle, pulled back if a wall is in the way
const mzl = (e, h = 1.35, f = 0.7) => {
  const c = chest(e, new V3());
  c.y = e.p.y + (e.fly || 0) + h * e.s;
  const X = -Math.sin(e.yaw),
    Z = -Math.cos(e.yaw),
    d = f * e.s,
    k = rayCol(c.x, c.y, c.z, X, 0, Z, d + 0.1, 'so');
  const q = k >= 0 ? Math.max(0, k - 0.1) : d;
  c.x += X * q;
  c.z += Z * q;
  return c;
};
const aimP = (o, sp, sprd, lead = 0.6) => {
  const d = o.distanceTo(pc),
    t = d / sp;
  return new V3(P.p.x + P.v.x * t * lead, pc.y - 0.15, P.p.z + P.v.z * t * lead)
    .sub(o)
    .normalize()
    .add(new V3(rand(-sprd, sprd), rand(-sprd, sprd), rand(-sprd, sprd)))
    .normalize()
    .multiplyScalar(sp);
};
const MIND = {
  acolyte(e, dt, ds, nx, nz) {
    e.cd -= dt;
    if (ds < 12 && !token(e, 'm')) {
      const o = orbit(e, dt, ds, nx, nz, 5.5, 8.5);
      return o;
    }
    melee(e, ds, 1.7, e.D.dmg, dt);
    if (e.lunge > 0) {
      e.lunge -= dt;
      return [nx, nz, 1.5];
    }
    if (ds < 7 && ds > 3 && e.cd < 0 && Math.random() < dt * 1.8) {
      e.lunge = 0.5;
      SFX.swing();
    }
    if (e.swing > 0 || ds < 1.3) return [0, 0];
    const z = Math.sin(e.step * 0.7 + e.side) * 0.45 * ss(4, 14, ds);
    return [nx - nz * z, nz + nx * z];
  },
  vigil(e, dt, ds, nx, nz) {
    e.cd -= dt;
    if (e.aim > 0) {
      e.aim -= dt;
      if (Math.random() < dt * 40 && !e.bow) {
        const m = mzl(e, 1.38, 1.05);
        part(m.x, m.y, m.z, 0, 0, 0, 0.08, 0.16 * (1 - e.aim), GOLDP, { add: 1 });
      }
      if (e.aim <= 0) {
        const m = mzl(e, 1.38, 1.05);
        if (los(m, pc)) {
          if (e.bow) {
            shoot(m, aimP(m, 40, 0.012 + 0.02 * SUN.night, 0.8), {
              from: 'E',
              dmg: e.D.dmg * 1.35 * e.dm,
              col: [0.55, 0.4, 0.26],
              r: 0.022,
              len: 26
            });
            snAt(e.p, () => {
              noiseHit(0.09, 900, vol3(e.p) * 0.5, 'bandpass', 3, 0.5);
              tone(190, 0.16, vol3(e.p) * 0.22, 'triangle', 80);
            });
          } else {
            shoot(m, aimP(m, 58, 0.018 + 0.02 * SUN.night), {
              from: 'E',
              dmg: e.D.dmg * e.dm,
              col: [5, 3, 1],
              r: 0.045,
              len: 9
            });
            flash(m, 14);
            SFX.gun('repeater', e.p);
          }
        }
        e.cd = rand(1.8, 3.4);
        e.tok = null;
      }
      return [0, 0, 1, undefined, 'aim'];
    }
    if (e.cd < 0 && ds < 48) {
      if (token(e, 's')) {
        e.aim = 1.05;
        return [0, 0, 1, undefined, 'aim'];
      }
    }
    const o = orbit(e, dt, ds, nx, nz, 11, 27);
    return o;
  },
  martyr(e, dt, ds, nx, nz) {
    if (e.fuse > 0) {
      e.fuse -= dt;
      if (e.fuse <= 0) {
        const c = new V3(e.p.x, e.p.y + 1, e.p.z);
        e.hp = 0;
        killE(e, { selfd: 1 });
        explode(c, 4, e.D.dmg * e.dm * (e.lit ? 1 : 0.55), { enemy: 1 });
      }
      return [nx * 0.3, nz * 0.3, 1, undefined, 'cast'];
    }
    if (ds < 2.6) {
      e.fuse = 0.55;
      snAt(e.p, () => tone(900, 0.5, 0.25, 'square', 2200));
    }
    if (Math.random() < dt * 8) snAt(e.p, () => tone(700, 0.03, vol3(e.p) * 0.06, 'square'));
    return [nx, nz];
  },
  glass(e, dt, ds, nx, nz) {
    e.cd -= dt;
    const face = mzl(e, 1.05, 0.6);
    if (e.shield && e.lit && !P.shade && ds < 42 && e.cd < 0 && los(face, pc)) {
      e.ch = (e.ch || 0) + dt;
      if (e.ch > 0.9) {
        tracer(face, _r1.set(pc.x + rand(-0.05, 0.05), pc.y - 0.35, pc.z), [6, 4, 1.6], 0.05, 0.06);
        tracer(face, _r2.copy(face).addScaledVector(SUN.dir, 30), [2, 1.4, 0.6], 0.08, 0.06);
        if ((e.bm = (e.bm || 0) - dt) < 0) {
          e.bm = 0.25;
          hurtP(e.D.dmg * 0.5 * e.dm, e.p);
        }
        if (e.ch > 3.2) {
          e.ch = 0;
          e.cd = 2.4;
        }
      } else if (Math.random() < dt * 40)
        part(face.x, face.y, face.z, rand(-1, 1), rand(-1, 1), rand(-1, 1), 0.3, 0.1, GOLDP, { add: 1 });
      return [0, 0, 1, undefined, 'hold'];
    }
    e.ch = Math.max(0, (e.ch || 0) - dt);
    melee(e, ds, 2, 16, dt);
    return ds > 1.6 ? [nx, nz, ds < 9 ? 1.35 : 1, undefined, 'hold'] : [0, 0, 1, undefined, 'hold'];
  },
  choir(e, dt, ds, nx, nz) {
    e.cd -= dt;
    e.flyT = 1.1;
    if (e.cd < 0 && ds < 36) {
      e.cd = rand(2.6, 4);
      const m = mzl(e, 1.9, 0.4);
      for (let i = -1; i < 2; i++) {
        const v = aimP(m, 13, 0, 0.4);
        v.applyAxisAngle(new V3(0, 1, 0), i * 0.18);
        shoot(m, v, {
          from: 'E',
          dmg: e.D.dmg * e.dm,
          col: [5, 3.4, 1.2],
          r: 0.14,
          len: 1,
          trail: 1,
          life: 4
        });
      }
      snAt(e.p, () => tone(440, 0.8, vol3(e.p) * 0.2, 'triangle', 660));
    }
    const o = orbit(e, dt, ds, nx, nz, 14, 24);
    o[4] = 'cast';
    return o;
  },
  hollow(e, dt, ds, nx, nz) {
    e.cd -= dt;
    if (ds < 9 && !token(e, 'm')) return orbit(e, dt, ds, nx, nz, 4, 7);
    melee(e, ds, 1.8, e.D.dmg, dt);
    if (ds < 1.2) return [0, 0];
    const z = Math.sin(e.step * 0.9) * 0.6 * ss(3, 12, ds);
    return [nx - nz * z, nz + nx * z];
  },
  tallow(e, dt, ds, nx, nz) {
    e.cd -= dt;
    const ph = e.hp / e.max;
    if ((e.wv || 0) < (ph < 0.7 ? 1 : 0) + (ph < 0.35 ? 1 : 0)) {
      e.wv = (e.wv || 0) + 1;
      SFX.growl();
      toast('He calls the lamps');
      for (let i = 0; i < 4; i++) {
        const a = rand(TAU);
        const q = spawn('martyr', e.p.x + Math.cos(a) * 14, e.p.z + Math.sin(a) * 14, { lv: e.lv });
        q.st = 'fight';
        q.lk.copy(P.p);
      }
    }
    melee(e, ds, 3.2, e.D.dmg, dt);
    if (e.cd < 0 && ds > 5) {
      e.cd = ph < 0.5 ? 1.5 : 2.3;
      e.atk = 1;
      e.atkS = 2;
      const m = mzl(e, 1.7, 0.5);
      for (let i = 0; i < (ph < 0.5 ? 4 : 3); i++) {
        const T0 = 0.9 + ds * 0.018,
          tx = P.p.x + P.v.x * T0 * 0.7 + rand(-3, 3) * (i ? 1 : 0),
          tz = P.p.z + P.v.z * T0 * 0.7 + rand(-3, 3) * (i ? 1 : 0);
        shoot(m, new V3((tx - m.x) / T0, (P.p.y - m.y) / T0 + (9 * T0) / 1, (tz - m.z) / T0), {
          from: 'E',
          g: 18,
          dmg: e.D.dmg * e.dm,
          boom: 3,
          fire: 1,
          col: FIRE,
          r: 0.16,
          len: 1,
          trail: 1,
          life: 4
        });
      }
    }
    return ds > 2.6 ? [nx, nz, ds > 18 ? 1.5 : 1] : [0, 0];
  },
  vitrine(e, dt, ds, nx, nz, t) {
    e.cd -= dt;
    if (e.fake) {
      if (e.cd < 0) {
        e.cd = rand(2, 4);
        const m = mzl(e);
        shoot(m, aimP(m, 24, 0.05), { from: 'E', dmg: 5 * e.dm, col: [1.6, 2.6, 2.8], r: 0.06, len: 6 });
      }
      const o = orbit(e, dt, ds, nx, nz, 9, 20);
      o[4] = 'hold';
      return o;
    }
    const ph = e.hp / e.max;
    e.tp = (e.tp ?? 0) - dt;
    if (e.tp < 0) {
      e.tp = ph < 0.5 ? 9 : 13;
      const s = SITES.glass;
      SFX.halo(e.p);
      burst(mzl(e, 1, 0), 40, 7, 0.8, 0.1, [1.4, 2, 2.2], { add: 1, g: 8 });
      for (const q of [...E]) if (q.fake) killE(q);
      const a0 = rand(TAU),
        n = ph < 0.5 ? 6 : 4;
      const R = Math.min(19, 16);
      for (let i = 0; i <= n; i++) {
        const a = a0 + (i * TAU) / (n + 1),
          x = s.x + Math.cos(a) * R,
          z = s.z + Math.sin(a) * R;
        if (i === 0) {
          e.p.set(x, H(x, z), z);
        } else {
          const q = spawn('vitrine', x, z, { fake: 1, lv: e.lv });
          q.st = 'fight';
          q.aw = 1;
          q.lk.copy(P.p);
          q.cd = rand(1, 3);
        }
      }
      toast('Only one of her casts a shadow');
    }
    if (e.cd < 0 && ds < 50) {
      e.cd = ph < 0.5 ? 1.5 : 2.2;
      e.atk = 1;
      e.atkS = 2.4;
      const m = mzl(e, 1.4, 0.6),
        n = ph < 0.5 ? 9 : 6;
      const v0 = aimP(m, 27, 0, 0.5);
      for (let i = 0; i < n; i++) {
        const v = v0.clone().applyAxisAngle(new V3(0, 1, 0), (i - (n - 1) / 2) * 0.085);
        v.y += rand(-0.6, 0.6);
        shoot(m, v, { from: 'E', dmg: e.D.dmg * 0.6 * e.dm, col: [1.8, 3, 3.2], r: 0.07, len: 6 });
      }
      SFX.tink(e.p);
    }
    const o = orbit(e, dt, ds, nx, nz, 9, 19);
    o[4] = 'hold';
    o[2] = 1.1;
    return o;
  },
  marrow(e, dt, ds, nx, nz) {
    e.cd -= dt;
    const ph = e.hp / e.max;
    if (e.under) {
      e.ut -= dt;
      if (Math.random() < dt * 60)
        burst(
          new V3(e.p.x + rand(-0.6, 0.6), H(e.p.x, e.p.z) + 0.1, e.p.z + rand(-0.6, 0.6)),
          2,
          2,
          0.9,
          0.6,
          DUST,
          { d: 2, a: 0.7, gr: 1, up: 2 }
        );
      shake = Math.max(shake, clamp(0.5 - ds / 50, 0, 0.3));
      if (shaded(e.p.x, H(e.p.x, e.p.z) + 0.4, e.p.z)) {
        e.under = false;
        e.stun = 2.6;
        e.cd = 2;
        toast('The cold sand spits him out');
        SFX.growl();
        return;
      }
      if (e.ut < 0 || ds < 1) {
        e.under = false;
        e.cd = 1;
        e.vy = 11;
        e.p.y = H(e.p.x, e.p.z) + 0.5;
        SFX.boom(e.p);
        SFX.growl();
        shake = 1;
        burst(e.p, 70, 9, 1.5, 1, DUST, { d: 1.6, a: 0.7, gr: 1.3, up: 5 });
        if (ds < 4.5) hurtP(e.D.dmg * 1.35 * e.dm, e.p);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU;
          shoot(new V3(e.p.x, e.p.y + 1, e.p.z), new V3(Math.cos(a) * 17, 1.4, Math.sin(a) * 17), {
            from: 'E',
            g: 3,
            dmg: 9 * e.dm,
            col: [1.6, 1.4, 1],
            r: 0.08,
            len: 5
          });
        }
      }
      return [nx, nz, 1.7];
    }
    melee(e, ds, 3, e.D.dmg, dt);
    e.dv = (e.dv ?? 4) - dt;
    if (e.dv < 0 && e.lit && SUN.night < 0.5) {
      e.dv = ph < 0.5 ? 6 : 9;
      e.under = true;
      e.ut = 2.6;
      SFX.growl();
      return;
    }
    if (e.cd < 0 && ds > 7 && ds < 40) {
      e.cd = 2;
      e.atk = 1;
      const m = mzl(e, 1.4, 0.6);
      for (let i = -2; i < 3; i++)
        shoot(m, aimP(m, 30, 0.03, 0.5).applyAxisAngle(new V3(0, 1, 0), i * 0.08), {
          from: 'E',
          dmg: 9 * e.dm,
          col: [1.6, 1.4, 1],
          r: 0.08,
          len: 6
        });
    }
    return ds > 2.2 ? [nx, nz] : [0, 0];
  },
  meridian(e, dt, ds, nx, nz, t) {
    const s = SITES.spire,
      ph = e.hp / e.max;
    e.cd -= dt;
    e.ph = e.ph || 1;
    if (e.ph === 1 && ph < 0.62) {
      e.ph = 2;
      e.inv = true;
      SUN.lock = true;
      SUN.held = false;
      SUN.taz = SUN.az;
      SUN.tel = 87 * D2R;
      SFX.bell(1);
      toast('She takes the sun from your hand. Break the four gold caps.');
      after(0.8, () => speak('q3'));
      sealsUp();
    }
    if (e.ph === 2) {
      e.flyT = 9;
      const c = [(s.x - e.p.x) * 0.2, (s.z + 10 - e.p.z) * 0.2];
      if (!SEALS.some(q => q.hp > 0)) {
        e.ph = 3;
        e.inv = false;
        SUN.lock = false;
        SFX.bell(1);
        SFX.boom(e.p);
        shake = 1;
        SUN.tel = -16 * D2R;
        SUN.nightT = 1e9;
        toast('The chain breaks. Night comes down.');
        after(1.4, () => speak('q4'));
        e.stun = 2;
        e.flyT = 1.2;
      } else {
        if (e.cd < 0) {
          e.cd = 2.6;
          e.mk = new V3(P.p.x + P.v.x * 0.5, 0, P.p.z + P.v.z * 0.5);
          e.mkT = 1.1;
        }
      }
      if (e.mk) {
        e.mkT -= dt;
        const y = H(e.mk.x, e.mk.z);
        for (let i = 0; i < 3; i++) {
          const a = rand(TAU);
          part(e.mk.x + Math.cos(a) * 2.6, y + 0.1, e.mk.z + Math.sin(a) * 2.6, 0, 1, 0, 0.35, 0.14, GOLDP, {
            add: 1
          });
        }
        if (e.mkT <= 0) {
          const p = new V3(e.mk.x, y, e.mk.z);
          tracer(p.clone().addScaledVector(SUN.dir, 90), p, [7, 5, 2], 1.7, 0.5);
          explode(p, 3.1, 24 * e.dm, { enemy: 1 });
          e.mk = null;
        }
      }
      return [...c, 1, undefined, 'cast'];
    }
    if (e.ph === 3) {
      e.flyT = 1.3;
      if (e.cd < 0) {
        e.cd = ph < 0.3 ? 1.3 : 1.9;
        e.atk = 1;
        const m = mzl(e, 1.4, 0.5),
          n = 16;
        if (Math.random() < 0.5)
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU + t;
            shoot(m, new V3(Math.cos(a) * 11, -0.6, Math.sin(a) * 11), {
              from: 'E',
              dmg: 12 * e.dm,
              col: [5, 3, 1],
              r: 0.17,
              len: 1,
              trail: 1,
              life: 4
            });
          }
        else
          for (let i = 0; i < 5; i++)
            setTimeout(() => {
              if (!e.dead) {
                const m = mzl(e, 1.4, 0.5);
                shoot(m, aimP(m, 30, 0.02, 0.5), {
                  from: 'E',
                  dmg: 12 * e.dm,
                  col: [5, 3, 1],
                  r: 0.12,
                  len: 3,
                  trail: 1
                });
              }
            }, i * 130);
      }
      if ((e.hw = (e.hw ?? 4) - dt) < 0 && E.length < 9) {
        e.hw = 11;
        for (let i = 0; i < 2; i++) {
          const a = rand(TAU);
          spawn('hollow', s.x + Math.cos(a) * 22, s.z + Math.sin(a) * 22, { lv: e.lv }).st = 'fight';
        }
      }
      const o = orbit(e, dt, ds, nx, nz, 6, 16);
      o[2] = 1.4;
      o[4] = 'cast';
      return o;
    }
    // phase one: she drifts between the obelisks, untouchable while lit
    e.flyT = 2.2;
    e.wp = e.wp || 0;
    const a = (e.wp * PI) / 2 + PI / 4 + 0.4,
      tx = s.x + Math.cos(a) * 17 - e.p.x,
      tz = s.z + Math.sin(a) * 17 - e.p.z,
      l = Math.hypot(tx, tz);
    if (l < 1.5) e.wp = (e.wp + 1) % 4;
    if (e.cd < 0) {
      e.cd = 2;
      e.atk = 1;
      const m = mzl(e, 1.4, 0.5);
      for (let i = -1; i < 2; i++)
        shoot(m, aimP(m, 21, 0.01, 0.5).applyAxisAngle(new V3(0, 1, 0), i * 0.14), {
          from: 'E',
          dmg: e.D.dmg * 0.6 * e.dm,
          col: [5, 3.4, 1.2],
          r: 0.15,
          len: 2,
          trail: 1
        });
    }
    return [tx / l, tz / l, 0.8, undefined, 'cast'];
  }
};
const SEALS = [];
function sealsUp() {
  SEALS.length = 0;
  const s = SITES.spire;
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + (i * PI) / 2,
      x = s.x + Math.cos(a) * 22,
      z = s.z + Math.sin(a) * 22,
      m = new T.Mesh(
        new T.OctahedronGeometry(1.35),
        new T.MeshBasicMaterial({ color: new T.Color(6, 3.6, 1) })
      );
    m.position.set(x, s.h + 18.2, z);
    scene.add(m);
    SEALS.push({ m, hp: 150 * (1 + 0.1 * (P.lv - 1)), p: m.position });
  }
}
