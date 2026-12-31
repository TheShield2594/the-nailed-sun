/* ---------- the four keepers: wind-ups you can read, ground that warns you, and rooms that can be turned on them ---------- */
const flr = (x, z) => {
  const s = SITES.spire;
  return H(x, z) + (Math.hypot(x - s.x, z - s.z) < 15 ? 0.36 : 0);
};
/* marks on the ground */
const HZ = [],
  WV = [],
  LQ = [],
  later = (t, f) => LQ.push({ t, f });
let hzM = null;
function hzMat(col) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    uniforms: { k: { value: 0 }, c: { value: new V3(...col) }, a: { value: 1 }, t: { value: 0 } },
    vertexShader:
      'attribute vec2 e;varying vec2 v;varying vec3 w;void main(){v=e;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;varying vec3 w;uniform float k,a,t;uniform vec3 c;void main(){float ed=smoothstep(.90,.97,v.y)*(1.-smoothstep(.985,1.,v.y));ed+=smoothstep(.93,.98,v.x)*.0;float fill=1.-smoothstep(k-.05,k,v.y);float lead=smoothstep(k-.10,k,v.y)*fill;float g=.5+.5*sin(w.x*5.+w.z*4.+t*6.);float al=clamp(ed*.95+fill*(.34+.12*g)+lead*.45+.10,0.,.96);gl_FragColor=vec4(c*(.42+ed*1.1+lead*.7),al*a);}`
  });
}
function hzGeo(o) {
  const p = [],
    e = [],
    ix = [],
    v = (x, z, a, b) => {
      p.push(x, flr(x, z) + 0.09, z);
      e.push(a, b);
    };
  if (o.k === 'line') {
    const N = Math.max(6, Math.round(o.len / 1.1)),
      M = 6,
      c = Math.cos(o.yaw),
      s = Math.sin(o.yaw);
    for (let i = 0; i <= N; i++)
      for (let j = 0; j <= M; j++) {
        const u = (j / M) * 2 - 1,
          f = (i / N) * o.len;
        v(o.x - s * f + (c * u * o.w) / 2, o.z - c * f - (s * u * o.w) / 2, i / N, Math.abs(u));
        if (i < N && j < M) {
          const q = i * (M + 1) + j;
          ix.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1);
        }
      }
  } else {
    const A = o.k === 'cone' ? 24 : 44,
      R = 9,
      a0 = o.k === 'cone' ? o.yaw - o.arc / 2 : 0,
      ar = o.k === 'cone' ? o.arc : TAU;
    for (let i = 0; i <= A; i++)
      for (let j = 0; j <= R; j++) {
        const a = a0 + (ar * i) / A,
          r = (o.r * j) / R;
        v(o.x - Math.sin(a) * r, o.z - Math.cos(a) * r, Math.abs((i / A) * 2 - 1), j / R);
        if (i < A && j < R) {
          const q = i * (R + 1) + j;
          ix.push(q, q + 1, q + R + 1, q + 1, q + R + 2, q + R + 1);
        }
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('e', new T.Float32BufferAttribute(e, 2));
  g.setIndex(ix);
  return g;
}
const HC = {
  fire: [2.6, 0.85, 0.18],
  glass: [0.16, 1.5, 2.1],
  bone: [2.2, 0.22, 0.14],
  sun: [2.8, 1.8, 0.45]
};
// a warning, then what it warned of. o: the boss it belongs to; stun or shade him and it never lands
function hazard(o) {
  const m = new T.Mesh(hzGeo(o), hzMat(o.col));
  m.frustumCulled = false;
  m.renderOrder = 2;
  m.userData.nosky = 1;
  scene.add(m);
  HZ.push({ ...o, m, l: o.t, T: o.t });
  return o;
}
const inHz = (o, x, z) => {
  const dx = x - o.x,
    dz = z - o.z;
  if (o.k === 'line') {
    const c = Math.cos(o.yaw),
      s = Math.sin(o.yaw),
      f = -dx * s - dz * c,
      u = dx * c - dz * s;
    return f > -0.3 && f < o.len + 0.3 && Math.abs(u) < o.w / 2 + 0.25;
  }
  const d = Math.hypot(dx, dz);
  if (d > o.r + 0.25) return false;
  return o.k !== 'cone' || d < 0.8 || Math.abs(angD(Math.atan2(-dx, -dz), o.yaw)) < o.arc / 2 + 0.08;
};
const clearOf = (x, z) => los(new V3(x, flr(x, z) + 1.2, z), pc);
function shove(x, z, f, up = 0) {
  const dx = P.p.x - x,
    dz = P.p.z - z,
    l = Math.hypot(dx, dz) || 1;
  P.v.x += (dx / l) * f;
  P.v.z += (dz / l) * f;
  if (up) {
    P.v.y = Math.max(P.v.y, up);
    P.gnd = false;
  }
}
// a ring that runs out along the ground: jump it
function wave(x, z, o) {
  const g = new T.TorusGeometry(1, 0.02, 6, 72).rotateX(PI / 2),
    m = new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        color: new T.Color(...o.col).multiplyScalar(1.4),
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
  m.frustumCulled = false;
  m.userData.nosky = 1;
  scene.add(m);
  WV.push({ x, z, r: o.r0 || 1, m, v: o.v || 10, R: o.R || 22, dmg: o.dmg, col: o.col, hit: false, o: o.o });
}
function updHaz(dt) {
  for (let i = LQ.length - 1; i >= 0; i--) if ((LQ[i].t -= dt) <= 0) LQ.splice(i, 1)[0].f();
  for (let i = HZ.length - 1; i >= 0; i--) {
    const q = HZ[i];
    if (q.o && (q.o.dead || (q.o.stun > 0.05 && !q.sure))) {
      scene.remove(q.m);
      q.m.geometry.dispose();
      q.m.material.dispose();
      HZ.splice(i, 1);
      continue;
    }
    q.l -= dt;
    const u = q.m.material.uniforms;
    u.t.value = TIME;
    if (q.l > 0) {
      u.k.value = 1 - q.l / q.T;
      u.a.value = Math.min(1, (q.T - q.l) * 8);
    } else {
      if (!q.done) {
        q.done = 1;
        q.fire && q.fire(q);
        if (
          q.dmg &&
          inHz(q, P.p.x, P.p.z) &&
          P.p.y - flr(P.p.x, P.p.z) < (q.high || 1.7) &&
          clearOf(q.src ? q.src.x : q.x, q.src ? q.src.z : q.z)
        ) {
          hurtP(q.dmg, new V3(q.x, P.p.y, q.z));
          q.push && shove(q.x, q.z, q.push, q.up);
        }
      }
      u.k.value = 1.2;
      u.a.value = Math.max(0, 1 + q.l * 4.5);
      if (q.l < -0.22) {
        scene.remove(q.m);
        q.m.geometry.dispose();
        q.m.material.dispose();
        HZ.splice(i, 1);
      }
    }
  }
  for (let i = WV.length - 1; i >= 0; i--) {
    const q = WV[i];
    q.r += q.v * dt;
    const k = q.r / q.R,
      y = flr(q.x, q.z) + 0.16;
    q.m.position.set(q.x, y, q.z);
    q.m.scale.set(q.r, 1 + 6 * (1 - k), q.r);
    q.m.material.opacity = Math.min(1, (1 - k) * 2);
    for (let n = 0; n < Math.min(9, 4 + q.r * 0.4); n++) {
      const a = rand(TAU),
        x = q.x + Math.cos(a) * q.r,
        z = q.z + Math.sin(a) * q.r;
      part(
        x,
        flr(x, z) + 0.12,
        z,
        Math.cos(a) * 2,
        rand(1.4, 3.2),
        Math.sin(a) * 2,
        0.42,
        0.34,
        n % 3 ? DUST : q.col.map(c => c * 1.3),
        { a: 0.6, gr: 1.2, add: !(n % 3) }
      );
    }
    const d = Math.hypot(P.p.x - q.x, P.p.z - q.z);
    if (!q.hit && Math.abs(d - q.r) < 0.55 && P.p.y - flr(P.p.x, P.p.z) < 0.42 && clearOf(q.x, q.z)) {
      q.hit = true;
      hurtP(q.dmg, new V3(q.x, P.p.y, q.z));
      shove(q.x, q.z, 5, 3.2);
    }
    if (q.r > q.R) {
      scene.remove(q.m);
      q.m.geometry.dispose();
      q.m.material.dispose();
      WV.splice(i, 1);
    }
  }
  updSpk(dt);
  updArena(dt);
}
function clearHaz() {
  for (const q of HZ) scene.remove(q.m);
  for (const q of WV) scene.remove(q.m);
  HZ.length = WV.length = LQ.length = 0;
  SPK.forEach(s => (s.t = -1));
}
/* bone that comes up through the sand */
const SPK = [];
let spkI = null;
function spike(x, z, s = 1, lean = 0, yaw = 0) {
  if (!spkI) {
    const g = new T.ConeGeometry(0.22, 2.1, 7, 5);
    const P_ = g.attributes.position;
    for (let i = 0; i < P_.count; i++) {
      const y = P_.getY(i);
      P_.setX(i, P_.getX(i) + 0.16 * (y / 2.1 + 0.5) ** 2);
    }
    g.translate(0, 1.05, 0);
    g.computeVertexNormals();
    {
      const c = [];
      for (let i = 0; i < P_.count; i++) {
        const k = 0.55 + 0.45 * clamp(P_.getY(i) / 1.4, 0, 1);
        c.push(0.93 * k, 0.84 * k, 0.66 * k);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    }
    spkI = new T.InstancedMesh(g, MAT.bone, 90);
    spkI.setColorAt(0, new T.Color(1, 1, 1));
    spkI.castShadow = spkI.receiveShadow = true;
    spkI.frustumCulled = false;
    scene.add(spkI);
  }
  let q = SPK.find(k => k.t < 0);
  if (!q) {
    if (SPK.length >= 90) return;
    SPK.push((q = {}));
  }
  Object.assign(q, {
    x,
    z,
    s: s * rand(0.8, 1.2),
    lean: lean + rand(-0.2, 0.2),
    yaw: yaw + rand(-0.4, 0.4),
    t: 1.9
  });
  burst(new V3(x, flr(x, z) + 0.1, z), 7, 3, 0.8, 0.35, DUST, { g: 7, a: 0.7, up: 3 });
}
function updSpk(dt) {
  if (!spkI) return;
  let n = 0;
  const M = new T.Matrix4(),
    Q = new T.Quaternion(),
    E_ = new T.Euler();
  for (const q of SPK) {
    if (q.t < 0) continue;
    q.t -= dt;
    const u = q.t > 1.75 ? 1 - (q.t - 1.75) / 0.15 : q.t < 0.5 ? Math.max(0, q.t / 0.5) : 1;
    E_.set(q.lean, q.yaw, 0, 'YXZ');
    M.compose(
      new V3(q.x, flr(q.x, q.z) - 2.1 * q.s * (1 - u) - 0.08, q.z),
      Q.setFromEuler(E_),
      new V3(q.s, q.s, q.s)
    );
    spkI.setMatrixAt(n++, M);
  }
  spkI.count = n;
  spkI.instanceMatrix.needsUpdate = true;
}
/* the rooms: oil lamps round the station, standing mirrors in the orchard */
const TGT = [];
let arT = 0;
function arenas() {
  const spot = (s, ox, oz, n, R, f) => {
    for (let i = 0; i < n; i++)
      for (const dr of [0, 2.5, -2.5, 5]) {
        const a = (i / n) * TAU + 0.35,
          x = s.x + ox + Math.cos(a) * (R + dr),
          z = s.z + oz + Math.sin(a) * (R + dr);
        let bad = false;
        for (let k = 0; k < 9; k++) {
          const b = (k * TAU) / 8,
            q = k < 8 ? 1.1 : 0,
            X = x + Math.cos(b) * q,
            Z = z + Math.sin(b) * q;
          if (
            rayCol(X, H(X, Z) + 12, Z, 0, -1, 0, 11.7, 'so') >= 0 ||
            rayCol(X, H(X, Z) + 0.9, Z, Math.cos(b), 0, Math.sin(b), 0.8, 'so') >= 0
          )
            bad = true;
        }
        if (!bad) {
          f(x, H(x, z), z, a);
          break;
        }
      }
  };
  const c = ARENA.tallow;
  spot(c, 0, 0, 7, 12.5, (x, y, z, a) => {
    const g = grp(B => {
      B.cyl('wood', 0.075, 0.1, 3.4, 0, 1.6, 0, 0x6a5138, { seg: 9 });
      B.box('wood', 0.9, 0.08, 0.08, 0.32, 3.15, 0, 0x6a5138, NC);
      B.cyl('tin', 0.3, 0.34, 0.62, 0, 0.31, 0, 0x7a4a30, { seg: 18 });
      B.cyl('iron', 0.35, 0.35, 0.04, 0, 0.6, 0, 0x4a3a30, { seg: 18 });
      B.cyl('iron', 0.008, 0.008, 0.25, 0.68, 3.0, 0, 0x333333);
    });
    const l = AS.g.Lantern_01.scene.clone();
    l.scale.setScalar(1.9);
    l.position.set(0.68, 2.25, 0);
    g.add(l);
    const w = new T.Mesh(SPH, new T.MeshBasicMaterial({ color: C(0xffb050).multiplyScalar(7) }));
    w.scale.set(0.07, 0.12, 0.07);
    w.position.set(0.68, 2.52, 0);
    g.add(w);
    g.position.set(x, y, z);
    g.rotation.y = -a + PI;
    g.traverse(m => {
      if (m.isMesh) {
        m.castShadow = m.receiveShadow = true;
      }
    });
    scene.add(g);
    const cl = addCol(x, y + 1.6, z, 0.16, 1.7, 0.16);
    const q = {
      k: 'lamp',
      g,
      w,
      x,
      y,
      z,
      cl,
      r: 0.75,
      p: new V3(x + Math.cos(a) * -0.68, y + 2.5, z + Math.sin(a) * -0.68),
      p2: new V3(x, y + 0.4, z),
      hp: 1,
      on: true
    };
    TGT.push(q);
  });
  spot(ARENA.vitrine, 0, 0, 7, 14.5, (x, y, z, a) => {
    const g = grp(B => {
      B.box('mirror', 1.5, 3, 0.05, 0, 1.75, 0.04, 0xeaf6fa, NC);
      for (const s of [-1, 1]) B.box('gold', 0.12, 3.3, 0.14, s * 0.8, 1.75, 0, 0xffffff, NC);
      for (const u of [0.18, 3.32]) B.box('gold', 1.72, 0.12, 0.14, 0, u, 0, 0xffffff, NC);
      B.box('wood', 1.6, 3.1, 0.05, 0, 1.75, -0.04, 0x3a2a20, NC);
      for (let i = 0; i < 9; i++) {
        const b = (PI * i) / 8;
        B.geo(
          'gold',
          new T.ConeGeometry(0.04, i % 2 ? 0.5 : 0.3, 6),
          Math.cos(b) * 0.62,
          3.4 + Math.sin(b) * 0.35,
          0,
          0xffffff,
          { rz: b - PI / 2 }
        );
      }
      for (const s of [-1, 1]) B.box('wood', 0.1, 0.1, 1.1, s * 0.6, 0.05, 0, 0x4a3426, NC);
    });
    g.position.set(x, y, z);
    g.rotation.y = Math.atan2(ARENA.vitrine.x - x, ARENA.vitrine.z - z);
    g.traverse(m => {
      if (m.isMesh) m.castShadow = m.receiveShadow = true;
    });
    scene.add(g);
    const cl = addCol(x, y + 1.75, z, 0.85, 1.75, 0.1, g.rotation.y);
    TGT.push({ k: 'mirror', g, x, y, z, cl, r: 1.15, p: new V3(x, y + 1.8, z), hp: 3, on: true });
  });
}
let ARENA = {
  tallow: { x: -197, z: 48 },
  vitrine: { x: 208, z: -35 },
  marrow: { x: 40, z: 245 },
  meridian: { x: 0, z: -262 }
};
function resetArena(t) {
  for (const q of TGT) {
    if (t && (t === 'tallow') !== (q.k === 'lamp')) continue;
    q.on = true;
    q.hp = q.k === 'lamp' ? 1 : 3;
    q.g.visible = true;
    if (q.w) q.w.visible = true;
    q.cl.off = false;
  }
}
function hitTgt(q, D) {
  if (!q.on) return;
  q.hp -= 1;
  HM = 1;
  HMk = 1;
  if (q.k === 'mirror') {
    SFX.tink(q.p);
    burst(q.p, 10, 4, 0.5, 0.06, [1.6, 2.2, 2.4], { add: 1, g: 8 });
    if (q.hp > 0) return;
    q.on = false;
    q.g.visible = false;
    q.cl.off = true;
    SFX.halo(q.p);
    SFX.glass(q.p);
    burst(q.p, 70, 6, 1.2, 0.1, [1.6, 2.2, 2.4], { add: 1, g: 10 });
    for (let i = HZ.length - 1; i >= 0; i--) if (HZ[i].mir === q) ((HZ[i].l = -9), (HZ[i].done = 1));
    if (BOSS && BOSS.t === 'vitrine' && !BOSS.fake) {
      dmgE(BOSS, BOSS.max * 0.025, { true: 1 });
      BOSS.stun = Math.max(BOSS.stun || 0, 0.9);
    }
  } else {
    q.on = false;
    q.w.visible = false;
    explode(new V3(q.x, q.y + 1, q.z), 4.6, 34, { both: 1, fire: 1 });
    const b = BOSS;
    if (b && b.t === 'tallow' && Math.hypot(b.p.x - q.x, b.p.z - q.z) < 6.2) {
      dmgE(b, b.max * 0.075, { true: 1 });
      b.burn = 2;
      b.bd = 0;
      b.stun = 2.6;
      SFX.growl(0.8);
      if (!P.q.oil) {
        P.q.oil = 1;
        toast('Burned by his own oil');
      }
    }
  }
}
function updArena(dt) {
  const b = BOSS;
  if (!b || b.dead) return;
  arT -= dt;
  const c = b.p;
  if (arT < 0) {
    arT = 0.05;
    const a = rand(TAU),
      r = rand(4, 22),
      x = c.x + Math.cos(a) * r,
      z = c.z + Math.sin(a) * r,
      y = flr(x, z);
    if (b.t === 'tallow')
      part(x, y + rand(0.2, 3), z, rand(-0.4, 0.8), rand(0.6, 1.8), rand(-0.4, 0.4), 2.4, 0.05, FIRE, {
        add: 1
      });
    else if (b.t === 'vitrine')
      part(
        x,
        y + rand(0.5, 5),
        z,
        rand(-0.3, 0.3),
        rand(-0.4, 0.2),
        rand(-0.3, 0.3),
        2.6,
        0.06,
        [1.2, 2, 2.3],
        { add: 1 }
      );
    else if (b.t === 'marrow') {
      part(x, y + 0.2, z, -(z - c.z) * 0.35, rand(0.3, 1.4), (x - c.x) * 0.35, 1.8, 0.9, DUST, {
        a: 0.28,
        gr: 1.3
      });
    } else part(x, y + rand(0, 4), z, 0, rand(0.8, 2.4), 0, 2, 0.07, GOLDP, { add: 1 });
  }
  if (b.fT !== undefined) {
    b.fT -= dt;
    if (b.fT < 0) {
      b.fT = undefined;
      toast(
        {
          tallow: 'His lamp posts are full of oil. Shoot one when he is beside it.',
          vitrine: 'Her beams run from mirror to mirror. Break the mirrors.',
          marrow: 'He dives under hot sand. Lay a shadow over him and it throws him out.',
          meridian: 'A shadow at the right moment breaks any blow she has started.'
        }[b.t],
        6
      );
    }
  }
}
/* choreography. directions are the boss's own: right, up, forward. R/L: upper arm then forearm, S: spine, W: weapon, d: how far the knees bend */
const REST = { w: 0 },
  K_ = (t, o) => ({ t, w: 1, ...o });
const UPR = { R: [0.35, 1, -0.15, -0.1, 1, -0.35], L: [-0.15, 1, 0.15, 0.35, 0.8, -0.2] },
  DWN = { R: [0.05, -0.55, 1, -0.1, -0.45, 1], L: [-0.05, -0.6, 0.9, 0.2, -0.4, 1] };
const yawOf = e => e.yaw,
  ahead = (e, d) => [e.p.x - Math.sin(e.yaw) * d, e.p.z - Math.cos(e.yaw) * d];
const BACT = {
  roar: {
    T: 2.1,
    face: 9,
    k: [
      K_(0, REST),
      K_(0.45, {
        R: [0.7, -0.4, 0.5, 0.3, 0.3, 1],
        L: [-0.7, -0.4, 0.5, -0.3, 0.3, 1],
        S: [0, 1, 0.55],
        W: [0, 1, 0],
        d: 0.35
      }),
      K_(0.85, {
        R: [1, 0.35, -0.15, 0.7, 0.9, -0.1],
        L: [-1, 0.35, -0.15, -0.7, 0.9, -0.1],
        S: [0, 1, -0.35],
        W: [0.3, 1, -0.1],
        d: 0
      }),
      K_(1.6, {
        R: [1, 0.35, -0.15, 0.7, 0.9, -0.1],
        L: [-1, 0.35, -0.15, -0.7, 0.9, -0.1],
        S: [0, 1, -0.35],
        W: [0.3, 1, -0.1],
        d: 0
      }),
      K_(2.1, REST)
    ],
    ev: [
      [
        0.85,
        e => {
          SFX.growl(1);
          SFX.bell(0.6);
          shake = Math.max(shake, 0.7);
          const c = HC[HCOL[e.t]];
          burst(
            mzl(e, 1.2, 0),
            60,
            9,
            1,
            0.14,
            c.map(v => v * 1.6),
            { add: 1, d: 2 }
          );
          if (e.rg) wave(e.p.x, e.p.z, { v: 9, R: 20, dmg: e.D.dmg * 0.6 * e.dm, col: c, o: e });
        }
      ]
    ]
  },
  slam: {
    T: 2.15,
    face: 0.8,
    k: [
      K_(0, REST),
      K_(0.35, { ...UPR, S: [0.1, 1, -0.3], W: [0, 0.8, -0.6], d: 0.1 }),
      K_(0.92, { ...UPR, S: [0.1, 1, -0.45], W: [0, 0.5, -0.85], d: 0.2 }),
      K_(1.05, { ...DWN, S: [0, 0.75, 0.8], W: [0, -0.15, 1], d: 0.75 }),
      K_(1.55, { ...DWN, S: [0, 0.8, 0.7], W: [0, -0.15, 1], d: 0.7 }),
      K_(2.15, REST)
    ],
    ev: [
      [
        0.18,
        e => {
          const [x, z] = ahead(e, 3.2);
          SFX.growl(0.4);
          e.hzz = hazard({
            k: 'disc',
            x,
            z,
            r: 3.7,
            t: 0.87,
            dmg: e.D.dmg * 1.5 * e.dm,
            push: 9,
            up: 4,
            col: HC.fire,
            o: e,
            src: e.p,
            fire: q => {
              SFX.boom(e.p);
              shake = 1;
              const c = new V3(q.x, flr(q.x, q.z) + 0.2, q.z);
              burst(c, 60, 9, 1.3, 0.8, DUST, { d: 1.8, a: 0.7, gr: 1.3, up: 4 });
              burst(c, 40, 8, 0.8, 0.2, FIRE, { add: 1, up: 4, g: 8 });
              flash(c.setY(c.y + 1.4), 120, 0xff8030, 0.35);
              wave(q.x, q.z, { r0: 2.5, v: 10.5, R: 23, dmg: e.D.dmg * 0.8 * e.dm, col: HC.fire, o: e });
              if (e.rg) POOLS.push({ p: new V3(q.x, flr(q.x, q.z) + 0.05, q.z), t: 5, r: 3 });
            }
          });
        }
      ]
    ]
  },
  sweep: {
    T: 1.5,
    face: 0.45,
    mv: 0.35,
    k: [
      K_(0, REST),
      K_(0.5, {
        R: [1, 0.1, -0.7, 0.9, 0.25, -0.6],
        L: [0.4, -0.2, 0.8, 0.9, 0, 0.3],
        S: [0.35, 1, -0.1],
        W: [0.9, 0.25, -0.7],
        d: 0.25,
        tw: -0.7
      }),
      K_(0.62, {
        R: [1, 0.1, -0.7, 0.9, 0.25, -0.6],
        L: [0.4, -0.2, 0.8, 0.9, 0, 0.3],
        S: [0.35, 1, -0.1],
        W: [0.9, 0.25, -0.7],
        d: 0.3,
        tw: -0.8
      }),
      K_(0.84, {
        R: [-0.5, -0.2, 1, -0.9, 0, 0.6],
        L: [-0.9, -0.2, 0.3, -0.5, 0, 0.8],
        S: [-0.35, 0.95, 0.3],
        W: [-0.95, 0.05, 0.5],
        d: 0.4,
        tw: 0.8
      }),
      K_(1.1, {
        R: [-0.5, -0.2, 1, -0.9, 0, 0.6],
        L: [-0.9, -0.2, 0.3, -0.5, 0, 0.8],
        S: [-0.35, 0.95, 0.3],
        W: [-0.95, 0.05, 0.5],
        d: 0.3,
        tw: 0.8
      }),
      K_(1.5, REST)
    ],
    ev: [
      [
        0.08,
        e => {
          hazard({
            k: 'cone',
            x: e.p.x,
            z: e.p.z,
            yaw: e.yaw,
            arc: 2.5,
            r: e.t === 'tallow' ? 5.8 : 5.2,
            t: 0.64,
            dmg: e.D.dmg * 1.1 * e.dm,
            push: 7,
            up: 2.5,
            col: HC[HCOL[e.t]],
            o: e,
            src: e.p,
            fire: () => {
              SFX.swing();
              noiseHit(0.3, 500, 0.5, 'bandpass', 0.8, 0.4);
              for (let i = 0; i < 26; i++) {
                const a = e.yaw + (i / 25 - 0.5) * 2.4,
                  r = rand(3, 5.4);
                part(
                  e.p.x - Math.sin(a) * r,
                  e.p.y + rand(0.6, 1.6),
                  e.p.z - Math.cos(a) * r,
                  -Math.sin(a) * 3,
                  1,
                  -Math.cos(a) * 3,
                  0.5,
                  0.3,
                  e.t === 'tallow' ? FIRE : DUST,
                  { add: e.t === 'tallow', a: 0.7 }
                );
              }
            }
          });
        }
      ],
      [0.56, e => SFX.swing()]
    ]
  },
  lob: {
    T: 1.25,
    face: 0.7,
    k: [
      K_(0, REST),
      K_(0.4, {
        R: [0.6, 0.7, -0.7, 0.2, 1, -0.6],
        L: [-0.4, -0.1, 1, -0.1, 0.2, 1],
        S: [0.15, 1, -0.25],
        W: [0.2, 1, -0.6],
        d: 0.15
      }),
      K_(0.55, {
        R: [0.1, 0.25, 1, -0.1, -0.1, 1],
        L: [-0.5, -0.6, 0.2, -0.3, -0.2, 0.8],
        S: [-0.1, 1, 0.4],
        W: [-0.1, 0.3, 1],
        d: 0.3
      }),
      K_(0.8, {
        R: [0.1, 0.1, 1, -0.1, -0.3, 1],
        L: [-0.5, -0.6, 0.2, -0.3, -0.2, 0.8],
        S: [-0.1, 1, 0.35],
        W: [-0.1, 0.3, 1],
        d: 0.25
      }),
      K_(1.25, REST)
    ],
    ev: [
      [
        0.52,
        e => {
          const m = mzl(e, 1.7, 0.7),
            ds = Math.hypot(P.p.x - e.p.x, P.p.z - e.p.z);
          SFX.swing();
          for (let i = 0; i < (e.rg ? 5 : 3); i++) {
            const T0 = 0.9 + ds * 0.018,
              tx = P.p.x + P.v.x * T0 * 0.7 + rand(-3.5, 3.5) * (i ? 1 : 0),
              tz = P.p.z + P.v.z * T0 * 0.7 + rand(-3.5, 3.5) * (i ? 1 : 0);
            hazard({ k: 'disc', x: tx, z: tz, r: 2.6, t: T0, col: HC.fire, sure: 1 });
            shoot(m, new V3((tx - m.x) / T0, (P.p.y - m.y) / T0 + 9 * T0, (tz - m.z) / T0), {
              from: 'E',
              g: 18,
              dmg: e.D.dmg * e.dm,
              boom: 3,
              fire: 1,
              col: FIRE,
              r: 0.18,
              len: 1,
              trail: 1,
              life: 4
            });
          }
        }
      ]
    ]
  },
  lines: {
    T: 2,
    face: 0.6,
    k: [
      K_(0, REST),
      K_(0.5, {
        R: [0.3, 0.9, 0.2, 0, 1, 0.1],
        L: [-0.8, 0.1, 0.5, -0.5, 0.4, 0.8],
        S: [0, 1, -0.2],
        W: [0, 1, 0]
      }),
      K_(1.02, {
        R: [0.3, 0.95, 0.1, 0, 1, 0],
        L: [-0.8, 0.1, 0.5, -0.5, 0.4, 0.8],
        S: [0, 1, -0.25],
        W: [0, 1, 0]
      }),
      K_(1.14, {
        R: [0.15, -0.3, 0.9, 0, -0.6, 0.9],
        L: [-0.8, -0.2, 0.5, -0.4, 0, 0.9],
        S: [0, 0.9, 0.45],
        W: [0, 1, 0.1],
        d: 0.5
      }),
      K_(1.6, {
        R: [0.15, -0.3, 0.9, 0, -0.6, 0.9],
        L: [-0.8, -0.2, 0.5, -0.4, 0, 0.9],
        S: [0, 0.9, 0.4],
        W: [0, 1, 0.1],
        d: 0.45
      }),
      K_(2, REST)
    ],
    ev: [
      [
        0.15,
        e => {
          const n = e.t === 'marrow' ? (e.rg ? 3 : 1) : 3,
            y0 = Math.atan2(-(P.p.x - e.p.x), -(P.p.z - e.p.z)),
            bone = e.t === 'marrow';
          for (let i = 0; i < n; i++) {
            const yaw = y0 + (i - (n - 1) / 2) * 0.42;
            hazard({
              k: 'line',
              x: e.p.x - Math.sin(yaw) * 1.6,
              z: e.p.z - Math.cos(yaw) * 1.6,
              yaw,
              len: 22,
              w: 2,
              t: 0.98,
              dmg: e.D.dmg * (bone ? 1.1 : 0.7) * e.dm,
              push: 2,
              up: bone ? 7 : 2,
              col: bone ? HC.bone : HC.fire,
              o: e,
              fire: q => {
                SFX.boom(e.p);
                shake = Math.max(shake, 0.5);
                for (let k = 1; k < 13; k++) {
                  const X = q.x - Math.sin(yaw) * k * 1.75,
                    Z = q.z - Math.cos(yaw) * k * 1.75;
                  later(k * 0.022, () => {
                    if (bone) {
                      spike(X + rand(-0.4, 0.4), Z + rand(-0.4, 0.4), 1.1, -0.25, yaw);
                      spike(X + rand(-0.8, 0.8), Z + rand(-0.8, 0.8), 0.7, -0.2, yaw);
                    } else if (k % 2) POOLS.push({ p: new V3(X, flr(X, Z) + 0.05, Z), t: 3.4, r: 1.1 });
                  });
                }
              }
            });
          }
        }
      ]
    ]
  },
  fan: {
    T: 1.15,
    face: 0.6,
    mv: 0.5,
    k: [
      K_(0, REST),
      K_(0.38, {
        R: [-0.3, 0.2, 0.9, -1, 0.35, 0.1],
        L: [-0.8, -0.2, 0.3, -0.5, 0.3, 0.9],
        S: [-0.3, 1, -0.1],
        W: [-1, 0.4, 0.1],
        tw: 0.5
      }),
      K_(0.55, {
        R: [0.9, 0.15, 0.7, 1, 0.2, 0.4],
        L: [-0.8, -0.4, -0.2, -0.6, 0.1, 0.4],
        S: [0.25, 1, 0.2],
        W: [1, 0.25, 0.4],
        tw: -0.5
      }),
      K_(0.8, {
        R: [0.9, 0.15, 0.6, 1, 0.2, 0.3],
        L: [-0.8, -0.4, -0.2, -0.6, 0.1, 0.4],
        S: [0.25, 1, 0.15],
        W: [1, 0.25, 0.4],
        tw: -0.4
      }),
      K_(1.15, REST)
    ],
    ev: [
      [
        0.48,
        e => {
          const m = mzl(e, 1.4, 0.6),
            n = e.rg ? 11 : 7,
            v0 = aimP(m, 27, 0, 0.5);
          SFX.swing();
          for (let i = 0; i < n; i++) {
            const v = v0.clone().applyAxisAngle(new V3(0, 1, 0), (i - (n - 1) / 2) * 0.085);
            v.y += rand(-0.6, 0.6);
            shoot(m, v, { from: 'E', dmg: e.D.dmg * 0.6 * e.dm, col: [1.8, 3, 3.2], r: 0.07, len: 6 });
          }
          SFX.tink(e.p);
        }
      ]
    ]
  },
  beams: {
    T: 2.5,
    face: 9,
    k: [
      K_(0, REST),
      K_(0.5, {
        R: [1, 0.5, 0.2, 0.6, 1, 0.2],
        L: [-1, 0.5, 0.2, -0.6, 1, 0.2],
        S: [0, 1, -0.25],
        W: [0.4, 1, 0]
      }),
      K_(1.35, {
        R: [0.9, 0.7, 0.2, 0.4, 1, 0.2],
        L: [-0.9, 0.7, 0.2, -0.4, 1, 0.2],
        S: [0, 1, -0.35],
        W: [0.2, 1, 0]
      }),
      K_(1.5, {
        R: [0.9, 0, 0.5, 1, 0.1, 0.3],
        L: [-0.9, 0, 0.5, -1, 0.1, 0.3],
        S: [0, 1, 0.2],
        W: [1, 0.1, 0.3]
      }),
      K_(2, {
        R: [0.9, 0, 0.5, 1, 0.1, 0.3],
        L: [-0.9, 0, 0.5, -1, 0.1, 0.3],
        S: [0, 1, 0.15],
        W: [1, 0.1, 0.3]
      }),
      K_(2.5, REST)
    ],
    ev: [
      [
        0.1,
        e => {
          const M = TGT.filter(q => q.k === 'mirror' && q.on);
          if (M.length < 2) {
            return;
          }
          M.sort(() => Math.random() - 0.5);
          const n = Math.min(M.length - 1, e.rg ? 5 : 3);
          tone(880, 1.2, 0.12, 'sine', 1760);
          for (let i = 0; i < n; i++) {
            const a = M[i],
              b = M[i + 1],
              yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z)),
              len = Math.hypot(b.x - a.x, b.z - a.z);
            hazard({
              k: 'line',
              x: a.x,
              z: a.z,
              yaw,
              len,
              w: 1.3,
              t: 1.4,
              dmg: e.D.dmg * 1.5 * e.dm,
              high: 1.7,
              push: 3,
              col: HC.glass,
              o: e,
              mir: a,
              src: a,
              fire: () => {
                const p = a.p.clone(),
                  q = b.p.clone();
                p.y -= 0.7;
                q.y -= 0.7;
                tracer(p, q, [3, 6, 7], 0.16, 0.55);
                tracer(p, q, [1, 3, 4], 0.6, 0.45);
                SFX.halo(P.p);
                SFX.lance && noiseHit(0.6, 4200, 0.35, 'bandpass', 0.8, 0.3);
                burst(q, 16, 4, 0.6, 0.08, [1.6, 2.4, 2.6], { add: 1 });
              }
            });
          }
        }
      ]
    ]
  },
  rain: {
    T: 1.9,
    face: 9,
    mv: 0.4,
    k: [
      K_(0, REST),
      K_(0.45, {
        R: [0.4, 1, 0.1, 0.1, 1, 0.1],
        L: [-0.4, 1, 0.1, -0.1, 1, 0.1],
        S: [0, 1, -0.3],
        W: [0, 1, 0]
      }),
      K_(0.95, {
        R: [0.4, 1, 0.1, 0.1, 1, 0.1],
        L: [-0.4, 1, 0.1, -0.1, 1, 0.1],
        S: [0, 1, -0.35],
        W: [0, 1, 0]
      }),
      K_(1.1, {
        R: [0.4, -0.1, 0.9, 0.2, -0.7, 0.7],
        L: [-0.4, -0.1, 0.9, -0.2, -0.7, 0.7],
        S: [0, 1, 0.35],
        W: [0.2, -0.6, 0.7],
        d: 0.3
      }),
      K_(1.5, {
        R: [0.4, -0.1, 0.9, 0.2, -0.7, 0.7],
        L: [-0.4, -0.1, 0.9, -0.2, -0.7, 0.7],
        S: [0, 1, 0.3],
        W: [0.2, -0.6, 0.7],
        d: 0.3
      }),
      K_(1.9, REST)
    ],
    ev: [
      [
        0.25,
        e => {
          const sun = e.t === 'meridian',
            n = (sun ? 5 : 6) + (e.rg || e.ph === 3 ? 3 : 0);
          for (let i = 0; i < n; i++) {
            const a = rand(TAU),
              r = i ? rand(1.5, 7.5) : 0,
              x = P.p.x + P.v.x * 0.6 + Math.cos(a) * r,
              z = P.p.z + P.v.z * 0.6 + Math.sin(a) * r;
            hazard({
              k: 'disc',
              x,
              z,
              r: sun ? 2.2 : 1.8,
              t: 1 + i * 0.14,
              dmg: e.D.dmg * (sun ? 1 : 1.1) * e.dm,
              col: sun ? HC.sun : HC.glass,
              o: e,
              push: 3,
              fire: q => {
                const p = new V3(q.x, flr(q.x, q.z) + 0.1, q.z);
                if (sun) {
                  tracer(p.clone().setY(p.y + 60), p, [6, 4, 1.4], 0.9, 0.35);
                  flash(p.clone().setY(p.y + 1.5), 80, 0xffc060, 0.25);
                  burst(p, 20, 6, 0.7, 0.12, GOLDP, { add: 1, up: 4 });
                  noiseHit(0.35, 2400, 0.3, 'bandpass', 0.7, 0.2);
                } else {
                  tracer(p.clone().setY(p.y + 16), p, [2, 4, 4.6], 0.1, 0.18);
                  burst(p, 22, 5, 0.7, 0.09, [1.6, 2.4, 2.6], { add: 1, up: 3, g: 9 });
                  SFX.tink(p);
                }
              }
            });
          }
        }
      ]
    ]
  },
  dash: {
    T: 1.7,
    face: 0.5,
    k: [
      K_(0, REST),
      K_(0.45, {
        R: [0.9, -0.1, -0.7, 0.8, 0.2, -0.8],
        L: [-0.3, -0.2, 1, 0.2, 0.1, 1],
        S: [0.15, 0.9, 0.45],
        W: [0.5, 0.2, -1],
        d: 0.6
      }),
      K_(0.72, {
        R: [0.9, -0.1, -0.7, 0.8, 0.2, -0.8],
        L: [-0.3, -0.2, 1, 0.2, 0.1, 1],
        S: [0.15, 0.9, 0.5],
        W: [0.5, 0.2, -1],
        d: 0.7
      }),
      K_(0.85, {
        R: [-0.2, 0, 1, -0.6, 0, 1],
        L: [-0.9, -0.1, -0.4, -0.8, 0, -0.5],
        S: [-0.1, 0.85, 0.6],
        W: [-0.3, 0.05, 1],
        d: 0.4
      }),
      K_(1.15, {
        R: [-0.6, 0, 0.9, -1, 0, 0.4],
        L: [-0.9, -0.1, -0.4, -0.8, 0, -0.5],
        S: [-0.2, 0.9, 0.4],
        W: [-1, 0.1, 0.4],
        d: 0.3
      }),
      K_(1.7, REST)
    ],
    ev: [
      [
        0.06,
        e => {
          const yaw = Math.atan2(-(P.p.x - e.p.x), -(P.p.z - e.p.z)),
            L = clamp(Math.hypot(P.p.x - e.p.x, P.p.z - e.p.z) + 4, 8, 17);
          e.dy = yaw;
          e.dL = L;
          hazard({
            k: 'line',
            x: e.p.x,
            z: e.p.z,
            yaw,
            len: L,
            w: 2.3,
            t: 0.7,
            dmg: 0,
            col: HC[HCOL[e.t]],
            o: e
          });
        }
      ],
      [
        0.76,
        e => {
          e.dsh = 0.34;
          e.dhit = 0;
          SFX.swing();
          SFX.blink && noiseHit(0.4, 900, 0.4, 'bandpass', 1, 3);
        }
      ]
    ]
  },
  leap: {
    T: 2.6,
    face: 0.4,
    k: [
      K_(0, REST),
      K_(0.5, {
        R: [0.8, -0.7, -0.4, 0.6, -0.3, -0.8],
        L: [-0.8, -0.7, -0.4, -0.6, -0.3, -0.8],
        S: [0, 0.8, 0.7],
        W: [0.4, 0.2, -1],
        d: 1
      }),
      K_(0.72, { ...UPR, S: [0, 1, -0.3], W: [0, 0.7, -0.7], d: 0 }),
      K_(1.5, { ...UPR, S: [0, 1, -0.35], W: [0, 0.6, -0.8], d: 0 }),
      K_(1.66, { ...DWN, S: [0, 0.7, 0.85], W: [0, -0.3, 1], d: 1 }),
      K_(2.1, { ...DWN, S: [0, 0.75, 0.75], W: [0, -0.3, 1], d: 0.9 }),
      K_(2.6, REST)
    ],
    ev: [
      [
        0.5,
        e => {
          const x = P.p.x + P.v.x * 0.6,
            z = P.p.z + P.v.z * 0.6;
          e.lx0 = e.p.x;
          e.lz0 = e.p.z;
          e.lx = x;
          e.lz = z;
          e.lp = 0;
          SFX.growl(0.7);
          burst(e.p, 30, 6, 1, 0.7, DUST, { d: 2, a: 0.6, gr: 1.3, up: 3 });
          hazard({
            k: 'disc',
            x,
            z,
            r: 4.2,
            t: 1.1,
            dmg: e.D.dmg * 1.5 * e.dm,
            push: 9,
            up: 5,
            col: HC.bone,
            o: e,
            sure: 1,
            fire: q => {
              SFX.boom(e.p);
              shake = 1;
              const c = new V3(q.x, flr(q.x, q.z) + 0.2, q.z);
              burst(c, 80, 10, 1.5, 1, DUST, { d: 1.7, a: 0.75, gr: 1.4, up: 5 });
              wave(q.x, q.z, { r0: 3, v: 10, R: 20, dmg: e.D.dmg * 0.7 * e.dm, col: HC.bone, o: e });
              for (let i = 0; i < 12; i++) {
                const a = (i / 12) * TAU;
                spike(q.x + Math.cos(a) * 4.4, q.z + Math.sin(a) * 4.4, 0.95, 0.35, -a - PI / 2);
              }
            }
          });
        }
      ]
    ]
  },
  spit: {
    T: 1.1,
    face: 0.55,
    mv: 0.5,
    k: [
      K_(0, REST),
      K_(0.36, {
        R: [0.9, 0.5, -0.6, 0.6, 0.8, -0.6],
        L: [-0.4, -0.2, 1, 0, 0, 1],
        S: [0.2, 1, -0.3],
        W: [0.5, 0.6, -0.8]
      }),
      K_(0.5, {
        R: [-0.2, 0.1, 1, -0.6, 0, 1],
        L: [-0.8, -0.4, 0, -0.5, -0.1, 0.6],
        S: [-0.15, 0.95, 0.4],
        W: [-0.6, 0.1, 1],
        d: 0.2
      }),
      K_(0.75, {
        R: [-0.2, 0, 1, -0.6, -0.1, 1],
        L: [-0.8, -0.4, 0, -0.5, -0.1, 0.6],
        S: [-0.15, 0.95, 0.35],
        W: [-0.6, 0.1, 1],
        d: 0.2
      }),
      K_(1.1, REST)
    ],
    ev: [
      [
        0.46,
        e => {
          SFX.swing();
          const m = mzl(e, 1.4, 0.6),
            n = e.rg ? 4 : 2;
          for (let i = -n; i <= n; i++)
            shoot(m, aimP(m, 30, 0.03, 0.5).applyAxisAngle(new V3(0, 1, 0), i * 0.08), {
              from: 'E',
              dmg: 9 * e.dm,
              col: [1.6, 1.4, 1],
              r: 0.08,
              len: 6
            });
        }
      ]
    ]
  },
  orbs: {
    T: 1.3,
    face: 9,
    mv: 1,
    k: [
      K_(0, REST),
      K_(0.45, {
        R: [0.6, 0.8, -0.3, 0.2, 1, -0.3],
        L: [-0.6, 0.8, -0.3, -0.2, 1, -0.3],
        S: [0, 1, -0.25],
        W: [0, 1, 0]
      }),
      K_(0.6, {
        R: [0.3, 0.1, 1, 0.1, 0.1, 1],
        L: [-0.3, 0.1, 1, -0.1, 0.1, 1],
        S: [0, 1, 0.25],
        W: [0, 1, 0.3]
      }),
      K_(0.9, {
        R: [0.3, 0.1, 1, 0.1, 0.1, 1],
        L: [-0.3, 0.1, 1, -0.1, 0.1, 1],
        S: [0, 1, 0.2],
        W: [0, 1, 0.3]
      }),
      K_(1.3, REST)
    ],
    ev: [
      [
        0.52,
        e => {
          const m = mzl(e, 1.4, 0.5);
          SFX.lance && tone(520, 0.5, 0.15, 'triangle', 900);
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
      ]
    ]
  },
  lances: {
    T: 2,
    face: 0.7,
    k: [
      K_(0, REST),
      K_(0.5, {
        R: [0.2, 1, 0.1, 0, 1, 0.1],
        L: [-1, 0.1, 0.2, -0.9, 0.4, 0.2],
        S: [0, 1, -0.3],
        W: [0, 1, 0]
      }),
      K_(1.0, {
        R: [0.2, 1, 0.1, 0, 1, 0.1],
        L: [-1, 0.1, 0.2, -0.9, 0.4, 0.2],
        S: [0, 1, -0.35],
        W: [0, 1, 0]
      }),
      K_(1.12, {
        R: [0.1, 0, 1, 0, -0.1, 1],
        L: [-1, -0.1, 0.2, -0.9, 0.1, 0.2],
        S: [0, 1, 0.35],
        W: [0, 0, 1]
      }),
      K_(1.5, {
        R: [0.1, 0, 1, 0, -0.1, 1],
        L: [-1, -0.1, 0.2, -0.9, 0.1, 0.2],
        S: [0, 1, 0.3],
        W: [0, 0, 1]
      }),
      K_(2, REST)
    ],
    ev: [
      [
        0.1,
        e => {
          const n = e.ph === 3 ? 7 : 5,
            y0 = Math.atan2(-(P.p.x - e.p.x), -(P.p.z - e.p.z));
          tone(300, 1, 0.14, 'sawtooth', 900);
          for (let i = 0; i < n; i++) {
            const yaw = y0 + (i - (n - 1) / 2) * (e.ph === 3 ? TAU / n : 0.36);
            hazard({
              k: 'line',
              x: e.p.x,
              z: e.p.z,
              yaw,
              len: 26,
              w: 1.7,
              t: 1.02,
              dmg: e.D.dmg * 1.2 * e.dm,
              push: 4,
              col: HC.sun,
              o: e,
              src: e.p,
              fire: q => {
                const a = new V3(e.p.x, flr(e.p.x, e.p.z) + 1.2, e.p.z),
                  b = new V3(q.x - Math.sin(yaw) * 26, 0, q.z - Math.cos(yaw) * 26);
                b.y = flr(b.x, b.z) + 0.8;
                tracer(a, b, [7, 4.6, 1.4], 0.5, 0.4);
                if (!i) SFX.boom(e.p);
              }
            });
          }
          shake = Math.max(shake, 0.2);
        }
      ]
    ]
  },
  nova: {
    T: 3.4,
    face: 9,
    k: [
      K_(0, REST),
      K_(0.8, {
        R: [0.5, -0.4, 0.6, -0.4, 0.3, 0.6],
        L: [-0.5, -0.4, 0.6, 0.4, 0.3, 0.6],
        S: [0, 0.9, 0.6],
        W: [0, 1, 0.2],
        d: 0.5
      }),
      K_(1.3, {
        R: [0.5, -0.4, 0.6, -0.5, 0.3, 0.5],
        L: [-0.5, -0.4, 0.6, 0.5, 0.3, 0.5],
        S: [0, 0.85, 0.7],
        W: [0, 1, 0.2],
        d: 0.6
      }),
      K_(1.45, {
        R: [1, 0.4, -0.1, 1, 0.6, 0],
        L: [-1, 0.4, -0.1, -1, 0.6, 0],
        S: [0, 1, -0.5],
        W: [0.6, 1, 0],
        d: 0
      }),
      K_(2.7, {
        R: [1, 0.4, -0.1, 1, 0.6, 0],
        L: [-1, 0.4, -0.1, -1, 0.6, 0],
        S: [0, 1, -0.45],
        W: [0.6, 1, 0],
        d: 0
      }),
      K_(3.4, REST)
    ],
    ev: [
      [
        0.05,
        e => {
          toast('Jump the rings', 2.2);
          tone(110, 1.4, 0.3, 'sawtooth', 440);
        }
      ],
      ...[1.45, 1.95, 2.45].map(t => [
        t,
        e => {
          SFX.bell(0.4);
          SFX.boom(e.p);
          shake = Math.max(shake, 0.6);
          flash(mzl(e, 1.4, 0), 160, 0xffc060, 0.4);
          wave(e.p.x, e.p.z, { v: 11, R: 27, dmg: e.D.dmg * 0.8 * e.dm, col: HC.sun, o: e });
        }
      ])
    ]
  }
};
const HCOL = { tallow: 'fire', vitrine: 'glass', marrow: 'bone', meridian: 'sun' };
function startAct(e, n) {
  e.ac = { n, t: 0, i: 0 };
  e.la = n;
}
function stepAct(e, dt) {
  const a = e.ac,
    A = BACT[a.n];
  a.t += dt;
  while (a.i < A.ev.length && A.ev[a.i][0] <= a.t) A.ev[a.i++][1](e);
  if (a.t >= A.T) {
    e.ac = null;
    e.gap = e.rg || e.ph === 3 ? rand(0.45, 1) : rand(0.9, 1.7);
  }
  return A;
}
const lerpA = (a, b, k) => (a && b ? a.map((v, i) => lerp(v, b[i], k)) : a || b);
function poseOf(e) {
  const a = e.ac,
    K = BACT[a.n].k;
  let i = 0;
  while (i < K.length - 2 && K[i + 1].t <= a.t) i++;
  const A = K[i],
    B = K[i + 1],
    q = clamp((a.t - A.t) / (B.t - A.t), 0, 1),
    k = q * q * (3 - 2 * q),
    o = { w: lerp(A.w, B.w, k), d: lerp(A.d || 0, B.d || 0, k), tw: lerp(A.tw || 0, B.tw || 0, k) };
  for (const n of ['R', 'L', 'S', 'W']) o[n] = lerpA(A[n], B[n], k);
  return o;
}
// choose the next blow: something that suits the distance, never the same one twice running
let MOREE = null;
function chooseAct(e, L) {
  if (MOREE) L = chooseMore(e, L, MOREE[1]);
  const n = L.filter(q => q[0] !== e.la);
  let s = 0;
  for (const q of n) s += q[1];
  let r = Math.random() * s;
  for (const q of n) if ((r -= q[1]) <= 0) return q[0];
  return L[0][0];
}
const BOSSM = {
  tallow(e, dt, ds, nx, nz) {
    if ((e.wv || 0) < (e.hp / e.max < 0.7 ? 1 : 0) + (e.hp / e.max < 0.35 ? 1 : 0) && !e.ac) {
      e.wv = (e.wv || 0) + 1;
      toast('He calls the lamps');
      for (let i = 0; i < 3; i++) {
        const a = rand(TAU);
        const q = spawn('martyr', e.p.x + Math.cos(a) * 14, e.p.z + Math.sin(a) * 14, { lv: e.lv });
        q.st = 'fight';
        q.lk.copy(P.p);
      }
      if (e.wv === 1)
        for (const q of TGT)
          if (q.k === 'lamp' && !q.on && Math.random() < 0.6) {
            q.on = true;
            q.hp = 1;
            q.w.visible = true;
          }
    }
    return {
      pick: () =>
        chooseAct(
          e,
          ds < 6
            ? [
                ['sweep', 3],
                ['slam', 3]
              ]
            : ds < 13
              ? [
                  ['slam', 3],
                  ['lob', 2],
                  ['lines', e.rg ? 3 : 1]
                ]
              : [
                  ['lob', 3],
                  ['lines', 2]
                ]
        ),
      mv: ds > 3.4 ? [nx, nz, ds > 16 ? 1.5 : 1] : [0, 0]
    };
  },
  vitrine(e, dt, ds, nx, nz, t) {
    const keep = e.cd;
    e.cd = 9;
    const m = OLD.vitrine(e, dt, ds, nx, nz, t);
    m[4] = '';
    const M = TGT.filter(q => q.k === 'mirror' && q.on).length;
    return {
      pick: () =>
        chooseAct(
          e,
          ds < 7
            ? [
                ['dash', 3],
                ['sweep', 2],
                ['fan', 1]
              ]
            : [
                ['fan', 3],
                ['rain', 2],
                ['dash', ds < 14 ? 2 : 0],
                ['beams', M > 1 ? 2.6 : 0]
              ]
        ),
      mv: m
    };
  },
  marrow(e, dt, ds, nx, nz, t) {
    if (e.under) return { mv: OLD.marrow(e, dt, ds, nx, nz) || [0, 0] };
    e.cd = 9;
    const m =
      e.gap > 0 || e.dv > 0.2
        ? ((e.dv -= dt), ds > 3 ? [nx, nz] : [0, 0])
        : OLD.marrow(e, dt, ds, nx, nz) || [0, 0];
    if (e.under) return { mv: [0, 0] };
    return {
      pick: () =>
        chooseAct(
          e,
          ds < 5.5
            ? [
                ['sweep', 4],
                ['slam', 2],
                ['leap', 1]
              ]
            : [
                ['leap', 2.4],
                ['lines', 2.4],
                ['spit', 1.6],
                ['dash', ds < 15 ? 2 : 0]
              ]
        ),
      mv: m
    };
  },
  meridian(e, dt, ds, nx, nz, t) {
    if ((e.ph || 1) !== 2) e.cd = 9;
    const m = OLD.meridian(e, dt, ds, nx, nz, t);
    if (e.ph === 2) {
      e.ac = null;
      return { mv: m };
    }
    m[4] = '';
    return {
      pick: () =>
        chooseAct(
          e,
          e.ph === 3
            ? [
                ['nova', 2.2],
                ['lances', 2.4],
                ['rain', 2],
                ['orbs', 1.5]
              ]
            : [
                ['orbs', 2.4],
                ['rain', 2],
                ['lances', 2]
              ]
        ),
      mv: m
    };
  }
};
const OLD = { vitrine: MIND.vitrine, marrow: MIND.marrow, meridian: MIND.meridian };
for (const n in BOSSM)
  MIND[n] = (e, dt, ds, nx, nz, t) => {
    if (e.fake) return OLD.vitrine(e, dt, ds, nx, nz, t);
    if (!e.rg && e.hp / e.max < 0.5 && n !== 'meridian' && !e.ac && !e.under) {
      e.rg = 1;
      startAct(e, 'roar');
      speak({ tallow: 'b3', vitrine: 'v3', marrow: 'm3' }[n], { p: e.p, r: 70 });
      toast(
        {
          tallow: 'The oil in him has caught',
          vitrine: 'She is coming apart, and does not mind',
          marrow: 'The Deacon remembers the sea'
        }[n]
      );
    }
    // a rush or a leap carries him; nothing else moves him meanwhile
    if (e.dsh > 0) {
      e.dsh -= dt;
      const s = e.dL / 0.34;
      e.v.set(0, 0, 0);
      if (!e.dhit && ds < 2 * Math.max(1, e.s * 0.7) && Math.abs(P.p.y - e.p.y) < 1.6) {
        e.dhit = 1;
        hurtP(e.D.dmg * 1.4 * e.dm, e.p);
        shove(e.p.x, e.p.z, 8, 3.5);
      }
      for (let i = 0; i < 4; i++)
        part(
          e.p.x + rand(-0.6, 0.6),
          e.p.y + rand(0.2, 2),
          e.p.z + rand(-0.6, 0.6),
          0,
          0.4,
          0,
          0.5,
          0.4,
          n === 'vitrine' ? [1, 1.8, 2] : DUST,
          { add: n === 'vitrine', a: 0.6 }
        );
      if (e.ac) stepAct(e, dt);
      const k = e.p.x - Math.sin(e.dy) * s * dt,
        l = e.p.z - Math.cos(e.dy) * s * dt,
        hitw = rayCol(e.p.x, e.p.y + 1, e.p.z, -Math.sin(e.dy), 0, -Math.cos(e.dy), s * dt + 0.7, 'so') >= 0;
      if (hitw) {
        e.dsh = 0;
      } else {
        e.p.x = k;
        e.p.z = l;
      }
      return [0, 0, 1, e.dy];
    }
    if (e.ac && e.ac.n === 'leap' && e.lp !== undefined) {
      e.lp += dt / 1.1;
      const k = Math.min(1, e.lp);
      e.p.x = lerp(e.lx0, e.lx, k);
      e.p.z = lerp(e.lz0, e.lz, k);
      e.fly = Math.sin(k * PI) * 6.5 + 0.001;
      e.lf = 1;
      if (k >= 1) {
        e.lp = undefined;
        e.fly = 0;
        e.lf = 0;
      }
      stepAct(e, dt);
      return [0, 0, 1, Math.atan2(-(e.lx - e.lx0), -(e.lz - e.lz0))];
    }
    if (e.ac) {
      const A = stepAct(e, dt),
        tr = e.ac && e.ac.t < A.face;
      let mv = [0, 0, 1];
      if (A.mv) {
        const o = BOSSM[n](e, dt, ds, nx, nz, t).mv;
        mv = [o[0], o[1], (o[2] || 1) * A.mv];
      } else if (n === 'meridian' && e.ph !== 2) mv = [0, 0, 1];
      mv[3] = tr ? undefined : e.yaw;
      if (e.ac && !tr) e.lock = 1;
      return mv;
    }
    const o = BOSSM[n](e, dt, ds, nx, nz, t);
    if (!o.pick) return o.mv;
    e.gap = (e.gap ?? 1.2) - dt;
    if (e.gap <= 0 && e.see !== false && ds < 44 && !P.dead) {
      MOREE = [e, ds];
      startAct(e, o.pick());
      MOREE = null;
    }
    return o.mv;
  };
