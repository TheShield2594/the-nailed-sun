/* ---------- guns with working parts: every reload is done by hand, every shot moves something ---------- */
const GPRE = { revolver: 'r_', shotgun: 's_', repeater: 'p_', chopper: 'c_' };
let engrT = null;
function engr() {
  if (engrT) return engrT;
  const S = 512,
    c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#808080';
  x.fillRect(0, 0, S, S);
  x.lineCap = 'round';
  const r = rng(41);
  const scroll = (X, Y, R, d, n) => {
    for (const [col, w, o] of [
      ['#d8d8d8', R * 0.2, 1.2],
      ['#202020', R * 0.11, 0]
    ]) {
      x.strokeStyle = col;
      x.lineWidth = w;
      x.beginPath();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60,
          a = d * u * TAU * 1.6 + n,
          q = R * (1 - u * 0.88);
        x[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q + o, Y + Math.sin(a) * q + o);
      }
      x.stroke();
      for (let i = 0; i < 7; i++) {
        const u = i / 9,
          a = d * u * TAU * 1.6 + n,
          q = R * (1 - u * 0.88);
        x.beginPath();
        x.moveTo(X + Math.cos(a) * q + o, Y + Math.sin(a) * q + o);
        x.quadraticCurveTo(
          X + Math.cos(a + 0.3 * d) * q * 1.25 + o,
          Y + Math.sin(a + 0.3 * d) * q * 1.25 + o,
          X + Math.cos(a + 0.55 * d) * q * 1.18 + o,
          Y + Math.sin(a + 0.55 * d) * q * 1.18 + o
        );
        x.stroke();
      }
    }
  };
  const G = 9;
  for (let i = 0; i < G; i++)
    for (let j = 0; j < G; j++)
      scroll(
        (((i + 0.5 + (j % 2) * 0.5) * S) / G) % S,
        ((j + 0.5) * S) / G,
        (S / G) * 0.43,
        (i + j) % 2 ? 1 : -1,
        r() * TAU
      );
  engrT = new T.CanvasTexture(c);
  engrT.wrapS = engrT.wrapT = T.RepeatWrapping;
  engrT.repeat.set(1.6, 1.6);
  engrT.anisotropy = 8;
  return engrT;
}
function gunMats(rar) {
  const X = AS.t.metal,
    F = AS.t.floor,
    S = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
  return {
    steel: S({
      color: 0x4b4a49,
      metalness: 1,
      roughness: 0.44,
      normalMap: X.nor,
      normalScale: new T.Vector2(0.2, 0.2),
      envMapIntensity: 0.85
    }),
    dark: S({ color: 0x26262a, metalness: 0.9, roughness: 0.5 }),
    accent: S({
      color: GACC[rar],
      metalness: 1,
      roughness: rar > 2 ? 0.25 : 0.36,
      normalMap: X.nor,
      normalScale: new T.Vector2(0.25, 0.25),
      bumpMap: rar > 0 ? engr() : null,
      bumpScale: [0, 0.5, 0.8, 1.1, 1.5][rar],
      envMapIntensity: 1.3
    }),
    walnut: S({
      color: rar > 2 ? 0x8a4a30 : 0xc07a48,
      map: F.map,
      normalMap: F.nor,
      normalScale: new T.Vector2(0.35, 0.35),
      roughness: 0.4,
      envMapIntensity: 1.1
    }),
    paper: S({ color: 0x9c2f20, roughness: 0.62 }),
    black: new T.MeshBasicMaterial({ color: 0x040404 })
  };
}
let XM = null;
const GN = {};
function gNode(n) {
  if (!GN[n])
    AS.g.guns.scene.traverse(m => {
      if (!GN[m.name]) GN[m.name] = m;
    });
  return GN[n];
}
function gClone(n, mt) {
  const o = gNode(n).clone();
  o.traverse(m => {
    if (m.isMesh) m.material = mt[m.material.name] || mt.steel;
  });
  return o;
}
function gunModel(t, rar) {
  const k = t + rar;
  if (!GM[k]) {
    const g = (GM[k] = new T.Group()),
      mt = gunMats(rar);
    if (t === 'longrifle') {
      const m = AS.g.bolt_action_rifle_7_62.scene.clone();
      m.rotation.y = LRY;
      m.position.set(LRX[0], LRX[1], LRX[2]);
      g.add(m);
    } else if (t === 'repeater' || t === 'shotgun') {
      const S = AS.g[t === 'repeater' ? 'henry' : 'coach'].scene,
        tn = new Map(),
        tint = o => {
          o.traverse(m => {
            if (m.isMesh && rar > 1) {
              let q = tn.get(m.material);
              if (!q) {
                tn.set(m.material, (q = m.material.clone()));
                q.color = new T.Color(GACC[rar]).lerp(
                  new T.Color(1, 1, 1),
                  /bullets|pat/.test(q.name) ? 1 : 0.42
                );
              }
              m.material = q;
            }
          });
          return o;
        };
      for (const c of S.children) g.add(tint(c.clone()));
      if (t === 'shotgun') {
        const b = g.getObjectByName('s_bar'),
          q = gClone('s_shells', mt);
        q.position.set(0, 0.0346, -0.0866).sub(b.position);
        q.scale.setScalar(0.62);
        b.add(q);
        for (const n of ['s_ham0', 's_ham1']) {
          const o = new T.Object3D();
          o.name = n;
          g.add(o);
        }
      }
    } else if (t === 'flintlock') {
      const m = AS.g.flintlock.scene.clone();
      m.traverse(o => {
        if (o.isMesh && rar > 1 && /Details/.test(o.material.name)) {
          o.material = o.material.clone();
          o.material.color = new T.Color(GACC[rar]).lerp(new T.Color(1, 1, 1), 0.35);
        }
      });
      g.add(m);
    } else if (t === 'revolver') {
      const S = AS.g.rev38.scene,
        cl = n => S.getObjectByName(n).clone(),
        O = { r_shells: gClone('r_shells', mt) };
      let am = null;
      g.add(cl('rev38'));
      for (const n of ['r_crane', 'r_cyl', 'r_ham', 'r_trg']) {
        O[n] = cl(n);
        if (rar > 0 && n === 'r_cyl')
          O[n].traverse(o => {
            if (o.isMesh) {
              o.material = am || (am = o.material.clone());
              am.color.set(GACC[rar]);
              am.envMapIntensity = 1.5;
            }
          });
        g.add(O[n]);
      }
      O.r_shells.position.set(0, 0.05, -0.0315);
      O.r_shells.scale.setScalar(0.9);
      g.add(O.r_shells);
      const c = new T.Group();
      c.name = 'crane';
      c.position.copy(O.r_crane.position);
      g.add(c);
      for (const n of ['r_crane', 'r_cyl', 'r_shells']) {
        O[n].position.sub(c.position);
        c.add(O[n]);
      }
    } else if (t === 'chopper') {
      const tn = new Map();
      for (const c of AS.g.ppsh.scene.children) {
        const q = c.clone();
        q.traverse(m => {
          if (m.isMesh && rar > 1) {
            let a = tn.get(m.material);
            if (!a) {
              tn.set(m.material, (a = m.material.clone()));
              a.color = new T.Color(GACC[rar]).lerp(new T.Color(1, 1, 1), 0.5);
            }
            m.material = a;
          }
        });
        g.add(q);
      }
    } else {
      g.add(gClone(t, mt));
      const p = GPRE[t],
        N = [];
      AS.g.guns.scene.children.forEach(m => {
        if (m.name.startsWith(p)) N.push(m.name);
      });
      const O = {};
      for (const n of N) {
        O[n] = gClone(n, mt);
        g.add(O[n]);
      }
      const nest = (a, b) => {
        O[b].position.sub(O[a].position);
        O[a].add(O[b]);
      };
      if (t === 'shotgun') nest('s_bar', 's_shells');
    }
    g.traverse(o => {
      o.userData.p0 = o.position.toArray();
    });
  }
  return GM[k].clone();
}
/* what falls on the ground */
const JK = [];
function junk(o, p, v, life = 6, r = 0.012, snd = 0) {
  o.traverse(m => {
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  o.position.copy(p);
  o.rotation.set(rand(TAU), rand(TAU), rand(TAU));
  scene.add(o);
  JK.push({ o, v: v.clone(), w: new V3(rand(-18, 18), rand(-18, 18), rand(-18, 18)), l: life, r, snd, n: 0 });
  if (JK.length > 46) {
    scene.remove(JK[0].o);
    JK.shift();
  }
}
function updJunk(dt) {
  for (let i = JK.length - 1; i >= 0; i--) {
    const q = JK[i],
      p = q.o.position;
    q.l -= dt;
    if (q.l <= 0) {
      scene.remove(q.o);
      JK.splice(i, 1);
      continue;
    }
    if (q.rest) {
      if (q.l < 0.5) p.y -= dt * 0.1;
      continue;
    }
    q.v.y -= 11 * dt;
    const st = q.v.length() * dt;
    let fl = H(p.x, p.z) + q.r;
    const h = rayCol(p.x, p.y + 0.05, p.z, 0, -1, 0, st + 0.3, 'so');
    if (h >= 0) fl = Math.max(fl, p.y + 0.05 - h + q.r);
    p.addScaledVector(q.v, dt);
    q.o.rotation.x += q.w.x * dt;
    q.o.rotation.y += q.w.y * dt;
    q.o.rotation.z += q.w.z * dt;
    if (p.y < fl) {
      p.y = fl;
      if (q.snd && q.n < 3) {
        const k = vol3(p) * (0.1 - 0.03 * q.n);
        snAt(p, () =>
          q.snd === 1
            ? tone(rand(3600, 4700), 0.07, k, 'sine', 3300, 0, false)
            : noiseHit(0.05, 1500, k * 1.4, 'bandpass', 2, 0.7, false)
        );
      }
      q.n++;
      q.v.y *= -0.32;
      q.v.x *= 0.55;
      q.v.z *= 0.55;
      q.w.multiplyScalar(0.5);
      if (q.n > 3 || Math.abs(q.v.y) < 0.35) {
        q.rest = 1;
        q.o.rotation.x = q.big ? PI / 2 - 0.15 : 0;
        q.o.rotation.z = 0;
      }
    }
  }
}
const xm = () => XM || (XM = gunMats(0));
function eject(k, at, n = 1, o = {}) {
  const w = at.clone().applyMatrix4(vmGun.matrixWorld),
    x = new V3().setFromMatrixColumn(cam.matrixWorld, 0),
    y = new V3().setFromMatrixColumn(cam.matrixWorld, 1),
    z = new V3().setFromMatrixColumn(cam.matrixWorld, 2);
  for (let i = 0; i < n; i++) {
    const v = new V3()
      .addScaledVector(x, (o.x ?? 1.7) * rand(0.75, 1.25) + rand(-0.2, 0.2))
      .addScaledVector(y, (o.y ?? 1.7) * rand(0.8, 1.2))
      .addScaledVector(z, (o.z ?? 0.5) + rand(-0.2, 0.3))
      .add(_w.set(P.v.x * 0.8, 0, P.v.z * 0.8));
    junk(
      gClone(k, xm()),
      w.clone().add(_w.set(rand(-0.012, 0.012), rand(-0.012, 0.012), rand(-0.012, 0.012))),
      v,
      7,
      k === 'x_shell' ? 0.012 : 0.007,
      k === 'x_shell' ? 2 : 1
    );
  }
}
/* the flash at the muzzle: a flat star, different every time */
let MF = null;
function mkFlash() {
  const S = 256,
    c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d'),
    r = rng(9);
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.46);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,225,160,.75)');
  g.addColorStop(0.5, 'rgba(255,140,50,.18)');
  g.addColorStop(1, 'rgba(255,90,20,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 11; i++) {
    const a = r() * TAU,
      l = S * (0.24 + 0.24 * r()),
      w = S * (0.02 + 0.03 * r());
    x.save();
    x.translate(S / 2, S / 2);
    x.rotate(a);
    const q = x.createLinearGradient(0, 0, l, 0);
    q.addColorStop(0, 'rgba(255,235,190,.95)');
    q.addColorStop(0.6, 'rgba(255,150,60,.5)');
    q.addColorStop(1, 'rgba(255,90,20,0)');
    x.fillStyle = q;
    x.beginPath();
    x.moveTo(0, -w);
    x.quadraticCurveTo(l * 0.5, -w * 1.3, l, 0);
    x.quadraticCurveTo(l * 0.5, w * 1.3, 0, w);
    x.fill();
    x.restore();
  }
  const s = document.createElement('canvas');
  s.width = S;
  s.height = S / 2;
  const y = s.getContext('2d');
  for (let i = 0; i < 5; i++) {
    const h = S * (0.05 + 0.13 * r()),
      l = S * (0.55 + 0.42 * r()),
      q = y.createLinearGradient(0, 0, l, 0);
    q.addColorStop(0, 'rgba(255,240,200,.8)');
    q.addColorStop(0.35, 'rgba(255,160,70,.45)');
    q.addColorStop(1, 'rgba(255,90,20,0)');
    y.fillStyle = q;
    y.beginPath();
    y.moveTo(0, S / 4);
    y.quadraticCurveTo(l * 0.3, S / 4 - h, l, S / 4 + (r() - 0.5) * S * 0.12);
    y.quadraticCurveTo(l * 0.3, S / 4 + h, 0, S / 4);
    y.fill();
  }
  const M = t =>
      new T.MeshBasicMaterial({
        map: t,
        color: new T.Color(7, 5.4, 3.6),
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide
      }),
    a = M(new T.CanvasTexture(c)),
    b = M(new T.CanvasTexture(s));
  MF = new T.Group();
  const f = new T.Mesh(new T.PlaneGeometry(1, 1), a);
  MF.add(f);
  for (let i = 0; i < 3; i++) {
    const p = new T.Mesh(new T.PlaneGeometry(1.3, 0.62).translate(0.65, 0, 0).rotateY(PI / 2), b);
    p.rotation.z = (i * PI) / 3;
    MF.add(p);
  }
  MF.t = 0;
  MF.visible = false;
  MF.traverse(m => {
    m.frustumCulled = false;
    m.renderOrder = 6;
  });
}
const FLS = { revolver: 0.2, shotgun: 0.42, repeater: 0.27, chopper: 0.2, longrifle: 0.36, flintlock: 0.55 };
/* keyed motion */
const kf = (K, k) => {
  let i = 0;
  while (i < K.length - 2 && K[i + 1][0] <= k) i++;
  const a = K[i],
    b = K[i + 1],
    u = clamp((k - a[0]) / (b[0] - a[0]), 0, 1),
    q = u * u * (3 - 2 * u);
  return Array.isArray(a[1]) ? a[1].map((v, n) => lerp(v, b[1][n], q)) : lerp(a[1], b[1], q);
};
const Z6 = [0, 0, 0, 0, 0, 0],
  AWAY = [-0.16, -0.36, 0.05, 0.4, -0.4, 0.2];
const clk = n => {
  const C = [
    ['s_load0', 0.49, 0.2, 0.55],
    ['s_load0', 0.93, 0.14, 0.55],
    ['s_load1', 1.19, 0.29, 0.42],
    ['s_rack', 0.08, 0.4, 0.4],
    FAM.s_shin ? ['s_shin', 0.002, 0.26, 0.6] : ['s_shell', 3.63, 0.26, 0.6],
    ['s_latch', 0.06, 0.3, 0.35]
  ][n];
  if (!smp(anyOf(C[0]), C[3], { abs: C[1], dur: C[2], rev: 0 })) {
    noiseHit(0.05, 2400 + n * 300, 0.2, 'bandpass', 4, 0.8, false);
    tone(900 + n * 150, 0.04, 0.06, 'square', 600, 0.02, false);
  }
};
// a left-hand key written as the point the fingers hold, turned into where the wrist goes
const GP = (x, y, z, a = 0.45, b = -0.6, c = 0.5) => {
  const v = new V3(0, -0.008, 0.036).applyEuler(new T.Euler(a, b, c));
  return [x - v.x, y - v.y, z - v.z, a, b, c];
};
const part_ = n => vmGun.getObjectByName(n);
// B: where the gun sits [x,y,z, pitch,yaw,roll]; L: the left hand; ev: things that happen once
const RLD = {
  revolver: {
    B: [
      [0, Z6],
      [0.13, [-0.05, 0.045, 0.02, 0.42, 0.3, 0.42]],
      [0.23, [-0.05, 0.075, 0.03, 0.95, 0.25, 0.4]],
      [0.34, [-0.05, 0.07, 0.03, 0.98, 0.25, 0.42]],
      [0.46, [-0.055, 0.05, 0.02, 0.16, 0.34, 0.5]],
      [0.7, [-0.055, 0.045, 0.02, 0.12, 0.34, 0.5]],
      [0.8, [-0.03, 0.03, 0, 0.26, 0.05, -0.1]],
      [1, Z6]
    ],
    L: [
      [0, AWAY],
      [0.34, AWAY],
      [0.5, GP(-0.045, 0.035, 0.125)],
      [0.62, GP(-0.042, 0.042, 0.03)],
      [0.67, GP(-0.044, 0.04, 0.034)],
      [0.8, AWAY],
      [1, AWAY]
    ],
    ev: [
      [0.12, () => clk(0)],
      [
        0.27,
        () => {
          clk(5);
          eject('x_case', new V3(-0.035, 0.04, 0.0), 6, { x: -0.15, y: -0.3, z: 0.5 });
        }
      ],
      [0.62, () => clk(1)],
      [0.77, () => clk(2)]
    ],
    f(k) {
      const c = part_('crane'),
        o = k < 0.5 ? ss(0.1, 0.18, k) : 1 - ss(0.72, 0.77, k),
        p = c.userData.p0;
      c.position.set(p[0] - 0.013 * o, p[1], p[2]);
      c.rotation.z = 1.45 * o;
      const s = part_('r_shells'),
        q = s.userData.p0;
      const out = ss(0.23, 0.27, k) * 0.022;
      s.visible = k < 0.275 || k > 0.44;
      s.position.set(q[0], q[1], q[2] + (k < 0.3 ? out : lerp(0.1, 0, ss(0.5, 0.62, k))));
    }
  },
  shotgun: {
    B: [
      [0, Z6],
      [0.12, [-0.05, 0.03, 0.03, 0.1, 0.1, 0.12]],
      [0.24, [-0.075, 0.055, 0.05, 0.36, 0.16, 0.22]],
      [0.4, [-0.075, 0.055, 0.05, 0.34, 0.16, 0.22]],
      [0.64, [-0.075, 0.05, 0.05, 0.3, 0.16, 0.2]],
      [0.76, [-0.03, 0.0, 0.0, -0.1, 0.04, -0.06]],
      [0.84, [-0.01, 0.02, 0.02, 0.1, 0, 0]],
      [1, Z6]
    ],
    L: [
      [0, null],
      [0.16, null],
      [0.32, [-0.12, -0.3, 0.1, 0.5, -0.5, 0.4]],
      [0.4, GP(-0.06, 0.0, 0.06, 0.6)],
      [0.5, GP(-0.046, 0.126, 0.066, 0.6)],
      [0.6, GP(-0.042, 0.086, 0.002, 0.6)],
      [0.65, GP(-0.04, 0.11, 0.03, 0.6)],
      [0.74, null],
      [1, null]
    ],
    ev: [
      [0.14, () => clk(0)],
      [
        0.27,
        () => {
          clk(5);
          eject('x_shell', new V3(0, 0.1, 0.02), 2, { x: 0.3, y: 1.5, z: 1.5 });
        }
      ],
      [0.585, () => clk(4)],
      [
        0.755,
        () => {
          clk(2);
          shake = Math.max(shake, 0.05);
        }
      ]
    ],
    f(k) {
      const b = part_('s_bar'),
        o = k < 0.5 ? ss(0.13, 0.23, k) : 1 - ss(0.7, 0.755, k);
      b.rotation.x = -0.66 * o;
      part_('s_lev').rotation.y = -0.5 * (ss(0.08, 0.13, k) * (1 - ss(0.76, 0.8, k)));
      for (const n of ['s_ham0', 's_ham1']) part_(n).rotation.x = 0.45 * ss(0.12, 0.2, k);
      const s = part_('s_shells'),
        q = s.userData.p0;
      s.visible = k < 0.275 || k > 0.38;
      s.position.set(
        q[0],
        q[1] + (k > 0.38 && k < 0.5 ? -0.16 * (1 - ss(0.38, 0.5, k)) : 0),
        q[2] + (k < 0.3 ? ss(0.22, 0.27, k) * 0.03 : lerp(0.085, 0, ss(0.5, 0.6, k)))
      );
    }
  },
  repeater: {
    B: [
      [0, Z6],
      [0.12, [-0.07, 0.035, 0.02, 0.14, -0.38, -0.42]],
      [0.76, [-0.07, 0.035, 0.02, 0.12, -0.38, -0.42]],
      [0.88, [-0.02, 0.02, 0.0, 0.16, -0.05, -0.05]],
      [1, Z6]
    ],
    n: 4,
    L: null,
    ev: [
      [0.255, () => clk(1)],
      [0.405, () => clk(1)],
      [0.555, () => clk(1)],
      [0.705, () => clk(1)],
      [0.86, () => clk(3)]
    ],
    hand(k) {
      const u = (k - 0.13) / 0.15,
        i = Math.floor(u),
        v = u - i;
      if (u < 0 || i > 3) return null;
      const a = GP(-0.1, -0.09, 0.1),
        b = GP(-0.036, 0.05, 0.045),
        c = GP(-0.028, 0.052, -0.01);
      return kf(
        [
          [0, a],
          [0.58, b],
          [0.82, c],
          [1, a]
        ],
        v
      );
    },
    f(k) {
      const l = ss(0.8, 0.87, k) * (1 - ss(0.88, 0.95, k));
      levr(l);
      const u = (k - 0.13) / 0.15,
        i = Math.floor(u),
        v = u - i,
        r = VG.rnd;
      r.visible = u >= 0 && i < 4 && v > 0.05 && v < 0.86;
      if (r.visible) {
        const h = kf(
          [
            [0, [-0.1, -0.09, 0.1]],
            [0.58, [-0.036, 0.05, 0.045]],
            [0.82, [-0.028, 0.052, -0.01]],
            [1, [-0.1, -0.09, 0.1]]
          ],
          v
        );
        r.position.set(h[0] + 0.01, h[1] + 0.008, h[2] - 0.04);
        r.rotation.set(0, 0, 0);
      }
    }
  },
  chopper: {
    B: [
      [0, Z6],
      [0.12, [-0.05, 0.05, 0.02, 0.3, 0.3, 0.3]],
      [0.62, [-0.05, 0.05, 0.02, 0.26, 0.3, 0.28]],
      [0.74, [-0.02, 0.02, 0.0, 0.05, 0.05, 0.0]],
      [1, Z6]
    ],
    L: [
      [0, null],
      [0.1, null],
      [0.2, GP(-0.034, -0.012, -0.062)],
      [0.36, GP(-0.16, -0.25, 0.0)],
      [0.42, GP(-0.165, -0.27, 0.0)],
      [0.58, GP(-0.034, -0.012, -0.062)],
      [0.64, GP(-0.034, -0.012, -0.062)],
      [0.78, null],
      [1, null]
    ],
    ev: [
      [0.22, () => clk(0)],
      [0.59, () => clk(2)],
      [0.8, () => clk(3)],
      [0.88, () => clk(1)]
    ],
    f(k) {
      const d = part_('c_drum'),
        q = d.userData.p0,
        o = k < 0.4 ? ss(0.21, 0.37, k) : 1 - ss(0.42, 0.585, k);
      d.position.set(q[0] - 0.13 * o, q[1] - 0.24 * o, q[2] + 0.06 * o);
      d.rotation.set(0, 0, o * 0.7);
      const b = part_('c_bolt'),
        z = b.userData.p0;
      b.position.z = z[2] + 0.055 * ss(0.8, 0.86, k) * (1 - ss(0.88, 0.92, k));
    }
  },
  longrifle: {
    B: [
      [0, Z6],
      [0.12, [-0.06, 0.02, 0.02, 0.1, 0.08, 0.14]],
      [0.72, [-0.06, 0.02, 0.02, 0.08, 0.08, 0.14]],
      [0.86, [-0.02, 0.01, 0, 0.02, 0, -0.05]],
      [1, Z6]
    ],
    n: 3,
    L: null,
    ev: [
      [0.13, () => clk(3)],
      [0.36, () => clk(1)],
      [0.53, () => clk(1)],
      [0.7, () => clk(1)],
      [0.83, () => clk(2)]
    ],
    hand(k) {
      const u = (k - 0.22) / 0.17,
        i = Math.floor(u),
        v = u - i;
      if (u < 0 || i > 2) return null;
      const a = GP(-0.12, -0.05, 0.05, 0.5, -0.7, 0.4),
        b = GP(-0.028, 0.118, -0.035, 0.5, -0.7, 0.4),
        c = GP(-0.018, 0.092, -0.045, 0.5, -0.7, 0.4);
      return kf(
        [
          [0, a],
          [0.6, b],
          [0.84, c],
          [1, a]
        ],
        v
      );
    },
    f(k) {
      boltr(k < 0.5 ? ss(0.08, 0.18, k) : 1 - ss(0.76, 0.84, k));
      const u = (k - 0.22) / 0.17,
        i = Math.floor(u),
        v = u - i,
        r = VG.rndL;
      r.visible = u >= 0 && i < 3 && v > 0.05 && v < 0.88;
      if (r.visible) {
        const h = kf(
          [
            [0, [-0.12, -0.05, 0.05]],
            [0.6, [-0.028, 0.118, -0.035]],
            [0.84, [-0.018, 0.092, -0.045]],
            [1, [-0.12, -0.05, 0.05]]
          ],
          v
        );
        r.position.set(h[0] + 0.014, h[1] + 0.004, h[2] - 0.034);
        r.rotation.set(0, 0, 0);
      }
    }
  }
};
// one ball, one ramrod, no hurry
RLD.flintlock = {
  B: [
    [0, Z6],
    [0.1, [-0.1, 0.06, 0.1, 0.95, 0.2, 0.35]],
    [0.78, [-0.1, 0.05, 0.1, 0.9, 0.2, 0.32]],
    [0.9, [-0.04, 0.03, 0.03, 0.22, 0.08, 0.1]],
    [1, Z6]
  ],
  L: [
    [0, null],
    [0.1, null],
    [0.18, GP(-0.02, 0.16, -0.02, 0.6)],
    [0.28, GP(-0.02, 0.13, -0.02, 0.6)],
    [0.36, GP(-0.03, 0.1, -0.46, 0.6)],
    [0.46, GP(-0.03, 0.12, -0.62, 0.6)],
    [0.54, GP(-0.03, 0.1, -0.42, 0.6)],
    [0.62, GP(-0.03, 0.12, -0.62, 0.6)],
    [0.7, GP(-0.03, 0.1, -0.42, 0.6)],
    [0.84, null],
    [1, null]
  ],
  ev: [
    [0.2, () => clk(1)],
    [0.44, () => clk(3)],
    [0.52, () => clk(1)],
    [0.6, () => clk(3)],
    [0.68, () => clk(1)],
    [0.9, () => clk(2)]
  ],
  f() {}
};
const SUPP = {
  repeater: [0, 0.036, -0.245],
  shotgun: [0, 0.026, -0.215],
  flintlock: [0, 0.052, -0.34],
  longrifle: [0, 0.048, -0.3],
  chopper: [0, 0.03, -0.135]
};
const HNDO = {
  repeater: [-0.034, 0.03, 0.016, 0.1],
  shotgun: [-0.046, 0.022, 0.02, 0.12],
  flintlock: [-0.03, 0.02, 0.014, 0.08],
  longrifle: [-0.026, 0.01, 0.01, 0.06],
  chopper: [-0.034, 0.03, 0.016, 0.1]
};
function levr(o) {
  const l = part_('p_lev');
  if (!l) return;
  l.rotation.x = 0.95 * o;
  const b = part_('p_bolt'),
    q = b.userData.p0;
  b.position.z = q[2] + 0.052 * o;
  part_('p_ham').rotation.x = 0.75 * Math.max(o, 0.0);
  VS_.hl = o;
}
function boltr(o) {
  const b = part_('bolt');
  if (!b) return;
  const up = clamp(o * 2.2, 0, 1),
    bk = clamp(o * 2.2 - 1.1, 0, 1.1) / 1.1;
  b.position.set(-0.085 * bk, 0.151 * (1 - Math.cos(up * 0.95)) + -0.007 * -Math.sin(up * 0.95) * 0, 0);
  b.rotation.x = -up * 0.95;
  const y = 0.151,
    z = -0.007,
    a = -up * 0.95;
  b.position.y = y - (y * Math.cos(a) - z * Math.sin(a));
  b.position.z = z - (y * Math.sin(a) + z * Math.cos(a));
  VS_.hb = [up, bk];
}
/* once a frame: parts, hands, flash, smoke */
function animGun(dt) {
  const s = VS_;
  if (!VG.rnd) {
    VG.rnd = gClone('x_round', xm());
    VG.rndL = gClone('x_long', xm());
    for (const o of [VG.rnd, VG.rndL]) {
      o.traverse(m => {
        m.frustumCulled = false;
        m.receiveShadow = true;
      });
      VG.add(o);
    }
    mkFlash();
  }
  VG.rnd.visible = VG.rndL.visible = false;
  const t = vmT,
    R = RLD[t],
    hand = VG.hand,
    off = VG.off;
  s.sh = (s.sh ?? 9) + dt;
  s.hl = 0;
  s.hb = null;
  s.kr = damp(s.kr || 0, 0, 9, dt);
  if (!vmGun || !gun()) return;
  const k = s.rel > 0 ? 1 - s.rel / s.relT : 0;
  if (s.rel > 0) {
    for (const [a, f] of R.ev) if ((s.pk ?? 0) < a && k >= a) f();
    s.pk = k;
  } else s.pk = 0;
  // the action, between shots
  if (t === 'revolver') {
    const c = part_('r_cyl'),
      sh = part_('r_shells'),
      u = ss(0.06, 0.26, s.sh);
    s.cy = damp(s.cy || 0, s.cyT || 0, 16, dt);
    c.rotation.z = sh.rotation.z = s.cy;
    part_('r_ham').rotation.x = s.sh < 0.05 ? 0 : 0.72 * u;
    part_('r_trg').rotation.x = -0.35 * (1 - ss(0.04, 0.2, s.sh));
  }
  if (t === 'shotgun') {
    part_('s_ham0').rotation.x = s.sd ? 0.0 : 0.45 * ss(0.3, 0.5, s.sh);
    part_('s_ham1').rotation.x = !s.sd ? 0.0 : 0.45 * ss(0.3, 0.5, s.sh);
    part_('s_bar').rotation.x = 0;
    part_('s_lev').rotation.y = 0;
    const q = part_('s_shells');
    q.visible = true;
    q.position.fromArray(q.userData.p0);
  }
  if (t === 'revolver' && !s.rel) {
    const c = part_('crane');
    c.rotation.z = 0;
    c.position.fromArray(c.userData.p0);
    const q = part_('r_shells');
    q.visible = true;
    q.position.fromArray(q.userData.p0);
  }
  if (t === 'repeater') {
    const o = ss(0.07, 0.19, s.sh) * (1 - ss(0.21, 0.35, s.sh));
    levr(o);
    if (!s.rel) part_('p_ham').rotation.x = s.sh < 0.07 ? 0 : Math.max(0.75 * o, 0.75);
    if (s.sh > 0.18 && s.sh < 9 && !s.ejd) {
      s.ejd = 1;
      eject('x_case', new V3(0, 0.09, 0.0), 1, { x: 1.3, y: 2.1, z: 0.5 });
      clk(3);
    }
  }
  if (t === 'longrifle') {
    const o = s.sh < 9 ? ss(0.24, 0.5, s.sh) * (1 - ss(0.56, 0.84, s.sh)) : 0;
    boltr(o);
    if (s.sh > 0.48 && s.sh < 9 && !s.ejd) {
      s.ejd = 1;
      eject('x_long', new V3(0.02, 0.1, 0.0), 1, { x: 1.9, y: 1.6, z: 0.4 });
    }
    if (s.sh > 0.26 && !s.b1) {
      s.b1 = 1;
      clk(3);
    }
    s.act = o;
  }
  if (t === 'chopper') {
    s.spin = damp(s.spin || 0, inp.fire && gun().mag > 0 && !s.rel ? 22 : 0, s.spin > 3 ? 3 : 9, dt);
    s.ca = (s.ca || 0) + s.spin * dt;
    {
      const b = part_('c_bolt'),
        q = b.userData.p0;
      b.position.z = q[2] + (s.sh < 0.09 ? 0.05 * Math.sin(clamp(s.sh / 0.09, 0, 1) * PI) : 0);
      part_('c_trg').rotation.x = inp.fire ? -0.3 : 0;
    }
    const d = part_('c_drum');
    if (!s.rel) {
      d.position.fromArray(d.userData.p0);
      d.rotation.set(0, 0, 0);
    }
  }
  if (s.rel > 0) R.f(k);
  // right hand rides the lever or the bolt
  {
    let x = 0,
      y = 0,
      z = 0,
      rx = 0;
    if (s.hl) {
      y = -0.03 * s.hl;
      z = -0.028 * s.hl;
      rx = 0.5 * s.hl;
    }
    if (s.hb && s.hb[0] > 0.01) {
      const [u, b] = s.hb;
      x = 0.03 * u;
      y = 0.052 * u;
      z = -0.03 * u + 0.085 * b;
      rx = -0.25 * u;
    }
    const a = s.aim || 0,
      o = HNDO[t] || [0, 0, 0, 0];
    hand.position.set(x + 0.004 * a, y + o[0] - (0.01 + o[2]) * a, z + o[1] + 0.012 * a);
    hand.rotation.x = rx + (t === 'revolver' ? 0.1 : 0.2) * a + o[3];
    hand.rotation.y = -0.1 * a;
  }
  // left hand
  const o = OFFH[t];
  let L = null;
  if (s.rel > 0) {
    L = R.hand
      ? R.hand(k)
      : R.L.some(q => q[1] === null)
        ? kf(
            R.L.map(([a, b]) => [a, b || o]),
            k
          )
        : kf(R.L, k);
    if (!L && o) {
      const e = R.hand && k > 0.5 ? 1 : 0;
      L = o;
      if (R.hand) {
        const a = R.hand(e ? 0.7299 : 0.2201);
        L = kf(
          [
            [0, o],
            [1, [-0.13, -0.2, 0.02, 0.5, -0.6, 0.4]]
          ],
          k < 0.5 ? ss(0, 0.12, k) : 1 - ss(0.78, 0.93, k)
        );
      }
    }
  } else L = o || null;
  off.visible = !!L && !SUN.held;
  if (L) {
    if (!s.LH) s.LH = [...L];
    for (let i = 0; i < 6; i++) s.LH[i] = damp(s.LH[i], L[i], s.rel > 0 ? 26 : 20, dt);
    off.position.set(s.LH[0], s.LH[1], s.LH[2]);
    off.rotation.set(s.LH[3], s.LH[4], s.LH[5]);
  } else s.LH = null;
  // long guns rest in an open palm; the closed hand is for working the action
  {
    const u = SUPP[t],
      q = VG.sup;
    q.visible = !!u && !(s.rel > 0) && !SUN.held;
    if (q.visible) {
      off.visible = false;
      const a = s.aim || 0,
        r = s.hl || 0;
      q.position.set(
        u[0],
        u[1] - 0.03 * (1 - ss(0, 0.35, (s.pr = Math.min(1, (s.pr || 0) + dt * 2.6)))),
        u[2] + 0.02 * (s.kr || 0)
      );
      q.rotation.set((u[3] || 0) + 0.03 * r, (u[4] || 0) - 0.1 * a, 0);
    } else s.pr = 0;
  }
  // flash and the smoke that follows
  if (MF.parent !== vmGun) {
    vmGun.add(MF);
    MF.position.set(0, ...MUZ[t]);
  }
  if (MF.t > 0) {
    MF.t -= dt;
    MF.visible = MF.t > 0;
  }
  s.heat = Math.max(0, (s.heat || 0) - dt * 0.55);
  if (s.heat > 0.05 && s.sh > 0.09 && Math.random() < dt * 46 * Math.min(1, s.heat)) {
    mzl0.getWorldPosition(_v);
    part(
      _v.x,
      _v.y,
      _v.z,
      rand(-0.05, 0.05) + P.v.x * 0.3,
      rand(0.22, 0.5),
      rand(-0.05, 0.05) + P.v.z * 0.3,
      rand(0.7, 1.3),
      0.022,
      [0.55, 0.52, 0.48],
      { a: 0.16 * Math.min(1, s.heat), gr: 5, d: 0.6 }
    );
  }
}
function relPose() {
  const s = VS_;
  if (!(s.rel > 0) || !RLD[vmT]) return Z6;
  return kf(RLD[vmT].B, 1 - s.rel / s.relT);
}
function shotFx(t) {
  const s = VS_;
  s.sh = 0;
  s.ejd = 0;
  s.b1 = 0;
  s.cyT = (s.cyT || 0) + PI / 3;
  s.sd = !s.sd;
  s.heat = Math.min(2.2, (s.heat || 0) + (t === 'chopper' ? 0.12 : t === 'shotgun' ? 1.1 : 0.5));
  s.kr = rand(-1, 1) * GT[t].kick * 1.7 + (t === 'revolver' ? -0.03 : 0);
  if (!MF) mkFlash();
  MF.t = 0.042;
  MF.visible = true;
  const z = FLS[t] * rand(0.8, 1.25) * (1 - s.aim * 0.45);
  MF.scale.set(z, z, z * rand(0.7, 1.3));
  MF.rotation.z = rand(TAU);
  if (t === 'chopper') eject('x_case', new V3(0.045, 0.06, 0.0), 1, { x: 2.4, y: 1, z: 0.3 });
}
/* ---------- what bullets do to things ---------- */
const HOLE = [];
let hoi = 0,
  HT = null;
function holeTex(kind) {
  const S = 128,
    c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d'),
    r = rng(kind.length * 7 + 3),
    m = S / 2;
  if (kind === 'wood') {
    for (let i = 0; i < 26; i++) {
      const a = (r() < 0.5 ? 0 : PI) + (r() - 0.5) * 0.5,
        l = S * (0.16 + 0.32 * r()),
        w = 2 + 5 * r();
      x.fillStyle = r() < 0.5 ? 'rgba(226,178,116,.95)' : 'rgba(120,74,38,.9)';
      x.beginPath();
      x.moveTo(m + (r() - 0.5) * 10, m - w);
      x.lineTo(m + Math.cos(a) * l, m + Math.sin(a) * l + (r() - 0.5) * 14);
      x.lineTo(m + (r() - 0.5) * 10, m + w);
      x.fill();
    }
  } else if (kind === 'stone') {
    for (let i = 0; i < 34; i++) {
      const a = r() * TAU,
        q = S * (0.08 + 0.24 * r());
      x.fillStyle = r() < 0.5 ? 'rgba(236,214,178,.55)' : 'rgba(120,92,64,.5)';
      x.beginPath();
      x.arc(m + Math.cos(a) * q, m + Math.sin(a) * q, 3 + 8 * r(), 0, TAU);
      x.fill();
    }
    x.strokeStyle = 'rgba(50,34,22,.75)';
    for (let i = 0; i < 7; i++) {
      const a = r() * TAU;
      x.lineWidth = 1 + 1.5 * r();
      x.beginPath();
      x.moveTo(m, m);
      x.lineTo(m + Math.cos(a) * S * 0.2, m + Math.sin(a) * S * 0.2);
      x.lineTo(
        m + Math.cos(a + 0.3 * (r() - 0.5)) * S * 0.44,
        m + Math.sin(a + 0.3 * (r() - 0.5)) * S * 0.44
      );
      x.stroke();
    }
  } else {
    const g = x.createRadialGradient(m, m, S * 0.08, m, m, S * 0.3);
    g.addColorStop(0, 'rgba(30,26,24,.9)');
    g.addColorStop(0.45, 'rgba(236,230,220,.95)');
    g.addColorStop(1, 'rgba(120,110,100,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, S, S);
  }
  const g = x.createRadialGradient(m, m, 0, m, m, S * 0.15);
  g.addColorStop(0, 'rgba(6,4,3,1)');
  g.addColorStop(0.7, 'rgba(10,7,5,.96)');
  g.addColorStop(1, 'rgba(14,9,6,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const SURF = {
  wood: 'wood',
  siding: 'wood',
  floor: 'wood',
  iron: 'metal',
  tin: 'metal',
  gold: 'metal',
  mirror: 'metal'
};
function hole(p, n, kind) {
  if (!HT) {
    HT = {};
    for (const k of ['wood', 'stone', 'metal'])
      HT[k] = new T.MeshStandardMaterial({
        map: holeTex(k),
        transparent: true,
        depthWrite: false,
        roughness: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4
      });
    HT.g = new T.PlaneGeometry(2, 2);
  }
  let m = HOLE[hoi];
  if (!m) {
    m = HOLE[hoi] = new T.Mesh(HT.g, HT[kind]);
    m.receiveShadow = true;
    m.renderOrder = 1;
    scene.add(m);
  }
  hoi = (hoi + 1) % 90;
  m.material = HT[kind];
  m.position.copy(p).addScaledVector(n, 0.007);
  m.lookAt(_w.copy(p).add(n));
  if (kind !== 'wood') m.rotateZ(rand(TAU));
  m.scale.setScalar(kind === 'wood' ? rand(0.075, 0.11) : rand(0.055, 0.085));
}
function impact(p, n, c, D) {
  const kind = c && c.wood ? 'wood' : SURF[c && c.m] || 'stone',
    go = (q, sp, l, s, col, o) => {
      for (let i = 0; i < q; i++) {
        const v = new V3(rand(-1, 1), rand(-1, 1), rand(-1, 1))
          .normalize()
          .multiplyScalar(0.7)
          .add(n)
          .multiplyScalar(sp * rand(0.35, 1));
        part(p.x, p.y, p.z, v.x, v.y + (o.up || 0), v.z, l * rand(0.6, 1.2), s * rand(0.6, 1.4), col, o);
      }
    };
  hole(p, n, kind);
  if (kind === 'wood') {
    go(9, 3.4, 0.9, 0.028, [0.62, 0.42, 0.24], { g: 9 });
    go(5, 1.1, 1, 0.16, [0.52, 0.38, 0.25], { a: 0.34, gr: 2.2, d: 2 });
    snAt(p, () => noiseHit(0.07, 900, vol3(p) * 0.24, 'bandpass', 1.4, 0.6));
  } else if (kind === 'metal') {
    go(12, 6.5, 0.42, 0.022, [8, 5, 1.8], { add: 1, g: 9 });
    go(1, 0.1, 0.09, 0.28, [6, 4, 1.6], { add: 1 });
    snAt(p, () => tone(rand(2100, 3400), 0.22, vol3(p) * 0.1, 'triangle', rand(900, 1500)));
  } else {
    go(9, 3.2, 0.9, 0.035, [0.66, 0.52, 0.36], { g: 10 });
    go(6, 1.4, 1.2, 0.22, [0.6, 0.47, 0.33], { a: 0.42, gr: 2.4, d: 2 });
    snAt(p, () => noiseHit(0.08, 1700, vol3(p) * 0.2, 'bandpass', 1, 0.6));
  }
}
/* a clean shot to the head takes the mask off */
let maskG = null;
function maskOff(e, d) {
  if (e.boss || !e.per) return;
  if (!maskG) {
    AS.g.cult.scene.traverse(m => {
      if (m.isSkinnedMesh && m.material.name === 'gold') maskG = { src: m.geometry };
    });
    if (!maskG) return;
    const s = maskG.src,
      g = new T.BufferGeometry();
    for (const n of ['position', 'normal', 'uv'])
      if (s.attributes[n]) g.setAttribute(n, s.attributes[n].clone());
    g.setIndex(s.index);
    g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new V3());
    g.translate(-c.x, -c.y, -c.z);
    maskG.g = g;
  }
  const m = e.per.mesh.find(q => q.geometry === maskG.src);
  if (!m || !m.visible) return;
  m.visible = false;
  const o = new T.Mesh(maskG.g, m.material);
  o.scale.setScalar(e.s);
  const p = chest(e, new V3());
  p.y += 0.5 * e.s;
  const v = d
    .clone()
    .setY(0)
    .normalize()
    .multiplyScalar(rand(2.4, 4))
    .add(new V3(rand(-0.8, 0.8), rand(2.6, 3.8), rand(-0.8, 0.8)));
  junk(o, p, v, 16, 0.045, 2);
  JK[JK.length - 1].big = 1;
  burst(p, 14, 4, 0.6, 0.05, GOLDP, { add: 1, g: 9 });
  SFX.tink(p);
}
