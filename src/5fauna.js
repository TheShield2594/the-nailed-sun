Object.assign(P, {
  bag: {},
  gx: [],
  eq: {},
  water: 100,
  fedT: 0,
  slots: 16,
  cans: 2,
  can: 2,
  thr: 'dyn',
  maps: [],
  lampOn: false,
  sr: {},
  psn: 0,
  bnd: 0,
  horse: null,
  rel: {},
  kinds: {}
});
/* ---------- animals ---------- */
const FA = [],
  SNK = [];
// hb: back height, len: half length, st: stride at a trot
const FAUNA = {
  deer: {
    n: 'deer',
    hp: 42,
    hb: 0.84,
    r: 0.22,
    hz: [0.7, 1.3],
    leg: 0.78,
    walk: 1.1,
    run: 11.5,
    scare: 24,
    drop: { meat: [2, 3], hide: [1, 2] },
    graze: 2.1,
    s: 1.08,
    skin: 'Skin the deer'
  },
  goat: {
    n: 'goat',
    hp: 38,
    hb: 0.64,
    r: 0.2,
    hz: [0.46, 0.96],
    leg: 0.55,
    walk: 0.9,
    run: 7,
    scare: 9,
    drop: { meat: [1, 2], hide: [1, 1], bone: [1, 1] },
    graze: 2.0,
    s: 0.98,
    skin: 'Skin the goat'
  },
  camel: {
    n: 'camel',
    hp: 150,
    hb: 1.5,
    r: 0.38,
    hz: [1.45, 1.98],
    leg: 1.3,
    walk: 1.2,
    run: 9.5,
    scare: 5,
    drop: { meat: [3, 4], hide: [3, 4], bone: [1, 2] },
    graze: 1.9,
    s: 1.08,
    skin: 'Skin the camel'
  },
  coyote: {
    n: 'coyote',
    hp: 46,
    hb: 0.5,
    r: 0.2,
    hz: [0.42, 0.74],
    leg: 0.42,
    walk: 1.3,
    run: 8.6,
    scare: 14,
    drop: { hide: [1, 1], bone: [1, 2] },
    graze: 1,
    s: 1.06,
    skin: 'Skin the coyote'
  },
  horse: {
    n: 'horse',
    hp: 1e9,
    hb: 1.2,
    r: 0.42,
    hz: [1.05, 1.9],
    leg: 1.1,
    walk: 1.5,
    run: 13,
    scare: 17,
    drop: {},
    graze: 1.75,
    s: 1
  }
};
FAUNA.dog = { ...FAUNA.coyote, n: 'dog' };
const LEGS = [
  ['L_', 1],
  ['R_', 1],
  ['L_', 0],
  ['R_', 0]
];
class Beast {
  constructor(t, o = {}) {
    const D = (this.D = FAUNA[t]);
    this.t = t;
    const s = T.skClone(AS.g[t].scene),
      b = (this.b = {});
    this.g = new T.Group();
    this.tilt = new T.Group();
    this.g.add(this.tilt);
    s.rotation.y = PI;
    s.scale.setScalar(D.s * (o.s || 1));
    this.tilt.add(s);
    this.rig = s;
    s.updateWorldMatrix(true, true);
    this.mesh = [];
    const q = new T.Quaternion(),
      ax = new V3();
    s.traverse(m => {
      if (m.isSkinnedMesh || m.isMesh) {
        m.castShadow = m.receiveShadow = true;
        m.frustumCulled = false;
        m.userData.nosky = 1;
        this.mesh.push(m);
        if (o.col) {
          m.material = m.material.clone();
          m.material.color.set(o.col);
        }
      } else {
        const n = m.name.replace(/^Bip01_/, '');
        b[n] = m;
        m.userData.r = m.quaternion.clone();
      }
    });
    // sideways and upright axes of the animal, seen from each bone's parent
    const inv = s.getWorldQuaternion(new T.Quaternion()).invert();
    for (const n in b) {
      b[n].parent.getWorldQuaternion(q).premultiply(inv).invert();
      b[n].userData.x = new V3(1, 0, 0).applyQuaternion(q);
      b[n].userData.y = new V3(0, 1, 0).applyQuaternion(q);
    }
    this.ph = Math.random();
    this.gz = 0;
    this.lk = 0;
    this.sp = 0;
    this.bl = 0;
    scene.add(this.g);
    this.g.updateMatrixWorld(true);
    bodyBall('b' + t, this.g, this.mesh, 1.45);
  }
  rx(n, a, yaw = 0) {
    const b = this.b[n];
    if (!b) return;
    _qa.setFromAxisAngle(b.userData.x, a);
    b.quaternion.copy(b.userData.r).premultiply(_qa);
    if (yaw) {
      _qb.setFromAxisAngle(b.userData.y, yaw);
      b.quaternion.premultiply(_qb);
    }
  }
  pose(dt, t, o = {}) {
    const D = this.D,
      v = (this.sp = damp(this.sp, o.sp || 0, 7, dt)),
      L = D.leg * D.s,
      wk = D.walk * 1.7,
      gal = ss(D.run * 0.42, D.run * 0.62, v),
      mv = ss(0.05, 0.5, v);
    const st = lerp(L * lerp(1.5, 2.5, ss(wk, D.run * 0.45, v)), L * 5, gal);
    this.ph = (this.ph + (v / st) * dt) % 1;
    const w = ss(wk, wk * 1.6, v),
      P0 = [
        [0, 0.5, 0.75, 0.25],
        [0, 0.5, 0.5, 0],
        [0.02, 0.14, 0.52, 0.62]
      ],
      duty = lerp(lerp(0.64, 0.5, w), 0.32, gal),
      A = Math.min(0.62, ((v * duty * st) / Math.max(0.3, v) / L) * 0.42) * mv;
    let bob = 0;
    for (let i = 0; i < 4; i++) {
      const [S, f] = LEGS[i];
      const k = f ? 2 + (i & 1) : i & 1;
      const p0 = lerp(lerp(P0[0][k], P0[1][k], w), P0[2][k], gal),
        p = (this.ph + p0 + 1) % 1;
      let sw,
        fl = 0;
      if (p < duty) {
        const u = p / duty;
        sw = lerp(-1, 1, u);
      } else {
        const u = (p - duty) / (1 - duty);
        sw = lerp(1, -1, u * u * (3 - 2 * u));
        fl = Math.sin(u * PI);
      }
      const a = sw * A,
        F = fl * mv * lerp(0.8, 1.35, gal),
        gr = o.crouch || 0;
      if (f) {
        this.rx(S + 'UpperArm', a * 0.85 - fl * 0.18 * mv + gr * 0.4);
        this.rx(S + 'Forearm', a * 0.25 - F * 0.35 - gr * 0.75);
        this.rx(S + 'Hand', F * 1.25 + gr * 0.4);
        this.rx(S + 'Finger0', F * 0.7 - (p < duty ? sw * 0.18 * mv : 0));
      } else {
        this.rx(S + 'Thigh', a * 0.9 - F * 0.32 - gr * 0.45);
        this.rx(S + 'Calf', F * 0.85 + a * 0.12 + gr * 0.9);
        this.rx(S + 'Foot', -F * 0.55 - gr * 0.5);
        this.rx(S + 'Toe0', F * 0.75);
      }
    }
    bob = Math.sin(this.ph * TAU * (gal > 0.5 ? 1 : 2)) * 0.022 * L * mv * (1 + gal * 1.8);
    const rock = Math.sin(this.ph * TAU + 0.7) * 0.075 * gal;
    this.rig.position.y = bob - (o.crouch || 0) * 0.12 * L;
    this.rig.rotation.x = -rock;
    this.gz = damp(this.gz, o.graze || 0, 2.2, dt);
    const g = this.gz * D.graze,
      n = Math.sin(t * 1.2 + this.ph * 0) * 0.02,
      nod = Math.sin(this.ph * TAU * 2) * 0.05 * mv * (1 - gal) + rock * 1.3,
      ly = (this.lk = damp(this.lk, clamp(o.look || 0, -1.1, 1.1), 4, dt)),
      up = o.alert ? -0.16 : 0;
    this.rx('Spine1', rock * 0.6);
    this.rx('Neck1', g * 0.42 + nod + up + gal * 0.22, ly * 0.3);
    this.rx('Neck2', g * 0.44 + n + up * 0.6 + gal * 0.12, ly * 0.35);
    this.rx(
      'Head',
      g * 0.16 + (this.gz > 0.7 ? Math.sin(t * 5.5 + this.g.position.x) * 0.05 : 0) - gal * 0.18 - up * 0.9,
      ly * 0.4
    );
    {
      const y = this.g.rotation.y,
        S = (this.ts = this.ts || { y, a: 0, v: 0, b: 0, w: 0, h: 0 }),
        h = Math.min(dt, 0.04),
        r = clamp(angD(y, S.y) / Math.max(dt, 0.004), -6, 6);
      S.y = y;
      S.v += ((-r * 0.17 - S.a) * 60 - S.v * 6) * h;
      S.a = clamp(S.a + S.v * h, -0.8, 0.8);
      const hv = (bob - S.h) / Math.max(dt, 0.004);
      S.h = bob;
      S.w += ((clamp(-hv * 0.22, -0.4, 0.4) - S.b) * 90 - S.w * 7) * h;
      S.b = clamp(S.b + S.w * h, -0.5, 0.5);
    }
    const TA = this.ts.a,
      TB = this.ts.b,
      sw2 =
        Math.sin(t * 1.7 + this.g.position.z) *
        (0.12 + 0.3 * (Math.sin(t * 0.31 + this.g.position.x) > 0.6 ? 1 : 0)),
      dr = this.t === 'horse' ? 1 : this.t === 'coyote' || this.t === 'dog' ? 0.0 : 0.15;
    this.rx('Tail', -dr * 0.62 + gal * 0.55 * (dr || 0.9) + TB * 0.3, sw2 * 0.4 + TA * 0.35);
    this.rx('Tail1', -dr * 0.5 + gal * 0.3 + TB * 0.5, sw2 * 0.5 + TA * 0.6);
    this.rx('Tail2', -dr * 0.16 + gal * 0.1 + TB * 0.7, sw2 * 0.6 + TA * 0.8);
    this.rx('Tail3', -dr * 0.05 + TB * 0.8, sw2 * 0.6 + TA * 0.9);
    const ef = (o.alert ? 0.0 : 0.25) + (Math.sin(t * 2.3 + this.g.position.x * 3) > 0.93 ? 0.5 : 0);
    this.rx('Ear_L', -ef * 0.5 + TB * 0.5);
    this.rx('Ear_R', -ef * 0.5 + (Math.sin(t * 1.9 + this.g.position.z) > 0.9 ? -0.3 : 0));
  }
}
const HERDS = [
  ['deer', 4, 62, 132],
  ['deer', 3, -96, 84],
  ['deer', 4, -60, -196],
  ['deer', 3, 205, -205],
  ['goat', 4, 96, 232],
  ['goat', 3, -196, -60],
  ['camel', 3, -104, 238],
  ['coyote', 3, 150, 30],
  ['coyote', 3, -168, 96],
  ['coyote', 3, 66, -214],
  ['coyote', 3, -240, 38],
  ['horse', 2, -140, 40],
  ['horse', 1, 96, -60],
  ['horse', 2, 190, 150]
];
/* vultures: they sit by the places where things end, and they watch you go past */
const VUL = [],
  VSP = [
    ['gallow', 0.5, 2.2],
    ['gallow', 0.62, 0.6],
    ['bone', 0.55, 4],
    ['wagon', 0.6, 1.2],
    ['well', 0.62, 3.4],
    ['farm', 0.7, 5.1],
    ['chapel', 0.75, 0.4],
    ['spire', 0.8, 2.7],
    ['ship', 0.75, 1.7]
  ];
function mkVul() {
  for (const [k, r, a0] of VSP) {
    const s = SITES[k];
    let p = null;
    for (let i = 0; i < 14 && !p; i++) {
      const a = a0 + i * 0.45,
        x = s.x + Math.cos(a) * s.r * r,
        z = s.z + Math.sin(a) * s.r * r;
      if (rayCol(x, H(x, z) + 20, z, 0, -1, 0, 20.3, 'so') < 0) p = [x, z];
    }
    if (!p) continue;
    const g = new T.Group(),
      m = T.skClone(AS.g.vulture.scene),
      b = {};
    m.rotation.y = PI;
    g.add(m);
    g.updateMatrixWorld(true);
    m.traverse(q => {
      if (q.isMesh) {
        q.castShadow = q.receiveShadow = true;
        q.frustumCulled = false;
      }
      if (/^(Neck1|Head)$/.test(q.name)) {
        b[q.name] = q;
        q.userData.r = q.quaternion.clone();
        const w = q.parent.getWorldQuaternion(new T.Quaternion()).invert();
        q.userData.y = new V3(0, 1, 0).applyQuaternion(w);
        q.userData.x = new V3(1, 0, 0).applyQuaternion(w);
      }
    });
    const f = mkBird(2.35, 0x6a5648);
    f.g.visible = false;
    scene.add(f.g);
    const y = H(...p);
    g.position.set(p[0], y - 0.025, p[1]);
    g.rotation.y = a0 * 1.7;
    g.visible = false;
    scene.add(g);
    VUL.push({
      g,
      b,
      f,
      x: p[0],
      y,
      z: p[1],
      yaw: a0 * 1.7,
      st: 'sit',
      t: rand(9),
      lk: 0,
      p: new V3(),
      v: new V3()
    });
  }
}
function updVul(dt, t) {
  for (const v of VUL) {
    const dx = P.p.x - v.x,
      dz = P.p.z - v.z,
      d = Math.hypot(dx, dz),
      n = !UG && d < 120;
    if (v.st === 'sit') {
      v.g.visible = n;
      if (!n) continue;
      v.t += dt;
      const w =
          d < 26
            ? clamp(angD(Math.atan2(-dx, -dz), v.yaw), -1.5, 1.5)
            : Math.sin(v.t * 0.37) * 0.8 * (Math.sin(v.t * 0.13) > 0 ? 1 : 0.2),
        dip = d < 26 ? 0.0 : ss(0.75, 0.95, Math.sin(v.t * 0.21)) * 0.5;
      v.lk = damp(v.lk, w, 3, dt);
      for (const [k, s] of [
        ['Neck1', 0.45],
        ['Head', 0.55]
      ]) {
        const q = v.b[k];
        if (q)
          q.quaternion
            .copy(q.userData.r)
            .premultiply(_qa.setFromAxisAngle(q.userData.x, -dip * s))
            .premultiply(_qb.setFromAxisAngle(q.userData.y, v.lk * s));
      }
      if ((d < 6.5 && !P.crouch) || d < 3.2 || (P.shotT && TIME - P.shotT < 0.2 && d < 34)) {
        v.st = 'fly';
        v.t = 0;
        v.g.children[0].visible = true;
        v.g.visible = false;
        v.p.set(v.x, v.y + 0.7, v.z);
        const a = Math.atan2(-dx, -dz) + rand(-0.5, 0.5);
        v.v.set(Math.sin(a) * 4, 3.2, Math.cos(a) * 4);
        v.f.g.visible = true;
        snAt(v.p, () => noiseHit(0.5, 420, vol3(v.p) * 0.4, 'lowpass', 1, 0.5));
        for (let i = 0; i < 8; i++)
          part(
            v.x + rand(-0.4, 0.4),
            v.y + 0.5,
            v.z + rand(-0.4, 0.4),
            rand(-1, 1),
            rand(0.4, 1.4),
            rand(-1, 1),
            1.6,
            0.05,
            [0.3, 0.26, 0.22],
            { g: 1.2 }
          );
      }
    } else {
      v.t += dt;
      v.v.y += (2.2 * (v.t < 6 ? 1 : 0.0) - v.v.y * 0.5) * dt;
      const h = Math.atan2(v.v.x, v.v.z) + dt * 0.22,
        sp = Math.min(9, Math.hypot(v.v.x, v.v.z) + dt * 1.4);
      v.v.x = Math.sin(h) * sp;
      v.v.z = Math.cos(h) * sp;
      v.p.addScaledVector(v.v, dt);
      v.f.g.position.copy(v.p);
      v.f.g.rotation.set(0, Math.atan2(-v.v.x, -v.v.z), 0.22);
      const fl = ss(9, 5, v.t) + 0.18;
      v.f.flap(Math.sin(v.t * 7.5) * 0.62 * fl + 0.1);
      if (v.t > 26) {
        v.f.g.visible = false;
        if (d > 70) {
          v.st = 'sit';
          v.t = 0;
        }
      }
    }
  }
}
/* one flying bird, in three pieces */
function mkBird(s = 1, col) {
  const g = new T.Group(),
    r = new T.Group(),
    W = {};
  r.rotation.y = PI;
  r.scale.setScalar(s);
  g.add(r);
  for (const c of AS.g.crow.scene.children) {
    if (c.name === 'sit') continue;
    const q = c.clone();
    q.traverse(m => {
      if (m.isMesh) {
        m.material = col ? birdM(col) : crowM();
        m.castShadow = true;
        m.userData.nosky = 1;
      }
    });
    r.add(q);
    W[c.name] = q;
  }
  return {
    g,
    flap: f => {
      W.wingL.rotation.z = f;
      W.wingR.rotation.z = -f;
    }
  };
}
let crM,
  brM = {};
const crowM = () => {
    if (!crM) {
      AS.g.crow.scene.traverse(m => {
        if (m.isMesh) crM = m.material;
      });
      crM.transparent = false;
      crM.depthWrite = true;
      crM.alphaTest = 0.45;
      crM.side = T.DoubleSide;
      crM.color.setScalar(1.5);
    }
    return crM;
  },
  birdM = c =>
    brM[c] ||
    (brM[c] = (() => {
      const m = crowM().clone();
      m.color.set(c).multiplyScalar(3.2);
      return m;
    })());
function fauna() {
  mkVul();
  for (const [t, n, x, z] of HERDS) {
    const h = { t, x, z, al: 0 };
    for (let i = 0; i < n; i++) mkBeast(t, x + rand(-6, 6), z + rand(-6, 6), h, i);
  }
  const s = SITES.tobias,
    h = { t: 'goat', x: s.x - 9, z: s.z + 5, al: 0, pen: 3.1 };
  for (let i = 0; i < 3; i++) mkBeast('goat', s.x - 9 + rand(-2, 2), s.z + 5 + rand(1, 2.5), h, i);
  const r = rng(55);
  let g = 0;
  while (SNK.length < 12 && g++ < 900) {
    const a = r() * TAU,
      d = 86 + r() * 215,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d;
    if (
      roadD(x, z)[0] < 5 ||
      SL.some(s => Math.hypot(x - s.x, z - s.z) < s.r * 0.7) ||
      rayCol(x, H(x, z) + 30, z, 0, -1, 0, 30.4, 'so') >= 0
    )
      continue;
    mkSnake(x, z);
  }
}
const HCOLS = [0xffffff, 0xb08868, 0xd8c0a0, 0x6a5448, 0xe8dccc];
function mkBeast(t, x, z, h, i) {
  const o = { s: rand(0.93, 1.06) };
  if (t === 'horse') o.col = HCOLS[(FA.length + i) % 5];
  else if (t !== 'camel') o.col = new T.Color().setScalar(rand(0.82, 1.08));
  const m = new Beast(t, o),
    a = {
      t,
      D: m.D,
      m,
      p: new V3(x, H(x, z), z),
      v: new V3(),
      yaw: rand(TAU),
      h,
      hp: m.D.hp,
      st: 'graze',
      tm: rand(1, 6),
      fear: 0,
      trust: 0,
      dead: 0,
      off: [rand(-5, 5), rand(-5, 5)],
      id: FA.length,
      far: true
    };
  m.g.visible = false;
  if (t === 'deer' && i % 4)
    for (const q of m.mesh) if (/antler/.test(q.name + q.parent.name)) q.visible = false;
  FA.push(a);
  USE.push(
    (a.u = {
      x,
      y: 0,
      z,
      r: 2.6,
      pr: 1,
      label: () => {
        if (a.dead > 1 && !a.cut) return a.D.skin || null;
        if (a.dead || P.ride) return null;
        if (a.t === 'horse') {
          if (a.mine) return 'Ride';
          return P.bag.fruit
            ? 'Offer cactus fruit'
            : a.p.distanceTo(P.p) < 3
              ? 'It would like some cactus fruit'
              : null;
        }
        return null;
      },
      use() {
        useBeast(a);
      }
    })
  );
  return a;
}
function useBeast(a) {
  if (a.dead) {
    a.cut = 1;
    if (a.leg) legSkin(a);
    noiseHit(0.3, 900, 0.3, 'bandpass', 1, 0.5, false);
    const c = P.eq.charm ? 1 : 0;
    for (const k in a.D.drop) {
      const [l, h] = a.D.drop[k],
        n = l + ((Math.random() * (h - l + 1)) | 0) + c;
      if (!give(k, n)) dropMat(k, n, a.p.clone().setY(a.p.y + 0.6));
    }
    gainXP(8);
    a.gone = 1.2;
    return;
  }
  if (a.mine) {
    mount(a);
    return;
  }
  if (!P.bag.fruit) {
    toast('It takes a long look at your empty hands', 2.5);
    return;
  }
  takeN('fruit');
  a.trust++;
  a.fear = 0;
  SFX.gulp();
  neigh(a.p, 0.5);
  if (a.trust >= 2) {
    for (const q of FA) if (q.mine) q.mine = false;
    a.mine = 1;
    a.name = pick(['Thursday', 'Biscuit', 'Sorrow', 'Second Try', 'Molasses', 'Ten Past']);
    P.horse = { n: a.name, c: a.id };
    saddle(a);
    big(a.name, `Your horse. ${kn('KeyZ')} calls it. ${kn('KeyE')} to ride`);
    gainXP(60);
    save();
  } else toast('It lets you stand beside it. One more.', 4);
}
function saddle(a) {
  if (a.sad) return;
  const g = grp(B => {
    const bl = new T.CylinderGeometry(0.33, 0.33, 0.66, 24, 1, true, -1.45, 2.9).rotateX(-PI / 2);
    B.geo('cloth', bl, 0, 0, 0, 0x7a2a1c, { sx: 1.02, sy: 1.02 });
    B.geo(
      'cloth',
      new T.CylinderGeometry(0.334, 0.334, 0.05, 24, 1, true, -1.45, 2.9).rotateX(-PI / 2),
      0,
      0,
      0.27,
      0xc8a050,
      { sx: 1.025, sy: 1.025 }
    );
    B.geo(
      'cloth',
      new T.CylinderGeometry(0.334, 0.334, 0.05, 24, 1, true, -1.45, 2.9).rotateX(-PI / 2),
      0,
      0,
      -0.27,
      0xc8a050,
      { sx: 1.025, sy: 1.025 }
    );
    const st = new T.SphereGeometry(1, 24, 14),
      p = st.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i),
        x = p.getX(i);
      p.setY(i, p.getY(i) * 0.5 + 0.55 * z * z * z * z * (z > 0 ? 1.25 : 1.1) - 0.35 * x * x);
    }
    st.computeVertexNormals();
    B.geo('leather', st, 0, 0.36, 0, 0x8a5a38, { sx: 0.21, sy: 0.12, sz: 0.3 });
    B.cyl('leather', 0.018, 0.026, 0.09, 0, 0.47, 0.255, 0x6a4028, { seg: 10, rx: 0.3 });
    B.geo('leather', SPH, 0, 0.52, 0.268, 0x6a4028, { sx: 0.036, sy: 0.02, sz: 0.036 });
    for (const s of [-1, 1]) {
      B.box('leather', 0.02, 0.42, 0.24, s * 0.335, 0.02, 0.02, 0x7a4e30, { col: false, rz: s * 0.12 });
      B.box('leather', 0.016, 0.4, 0.04, s * 0.37, -0.3, 0.04, 0x5a3a24, { col: false });
      B.geo('iron', new T.TorusGeometry(0.06, 0.011, 6, 16), s * 0.37, -0.54, 0.04, 0x8a8078, { ry: PI / 2 });
      B.geo('leather', SPH, s * 0.33, -0.02, -0.36, 0x7a4e30, { sx: 0.08, sy: 0.17, sz: 0.14 });
    }
  });
  g.position.set(0, 1.115, -0.13);
  g.rotation.y = PI;
  g.traverse(m => {
    if (m.isMesh) {
      m.castShadow = m.receiveShadow = true;
    }
  });
  a.m.rig.updateWorldMatrix(true, true);
  a.m.g.updateWorldMatrix(true, true);
  a.m.tilt.add(g);
  g.scale.setScalar(a.m.rig.scale.x);
  a.sad = g;
}
const neigh = (p, v = 1) => {
  const k = vol3(p) * v;
  if (!AC || k < 0.02) return;
  snAt(p, () => {
    for (let i = 0; i < 9; i++)
      tone(
        rand(620, 760) * (1 - 0.045 * i),
        0.13,
        k * 0.075 * (1 - i * 0.06),
        'sawtooth',
        560 - i * 22,
        i * 0.085
      );
    noiseHit(0.5, 1500, k * 0.12, 'bandpass', 2, 0.4);
  });
};
const hoof = (p, v = 1) => {
  const k = vol3(p) * v;
  if (k > 0.02 && !SFX.hoof(p, k)) {
    noiseHit(0.07, 340, k * 0.32, 'lowpass', 1.2, 0.5, false);
    noiseHit(0.05, 1300, k * 0.07, 'bandpass', 1, 0.6, false);
  }
};
const howl = p => {
    const k = vol3({ x: P.p.x + (p.x - P.p.x) * 0.4, z: P.p.z + (p.z - P.p.z) * 0.4 });
    snAt(p, () => {
      tone(390, 0.5, k * 0.07, 'triangle', 620);
      tone(620, 1.5, k * 0.09, 'triangle', 540, 0.42);
      tone(545, 0.9, k * 0.05, 'triangle', 400, 1.8);
    });
  },
  yip = (p, v = 1) => {
    const k = vol3(p) * v;
    snAt(p, () => {
      tone(900, 0.12, k * 0.16, 'triangle', 520);
      tone(760, 0.14, k * 0.12, 'triangle', 430, 0.13);
    });
  };
/* riding */
function mount(a) {
  if (P.ride) return;
  P.ride = a;
  P.crouch = false;
  P.slide = 0;
  P.p.copy(a.p);
  P.yaw = a.yaw;
  P.hy = a.yaw;
  P.v.set(0, 0, 0);
  SFX.swing();
  if (!P.q.rd) {
    P.q.rd = 1;
    toast(
      `${kn('ShiftLeft')} to gallop, ${kn('Space')} to jump, ${kn('KeyC')} to get down. You can shoot from the saddle.`,
      8
    );
  }
}
function dismount() {
  const a = P.ride;
  if (!a) return;
  P.ride = null;
  a.p.copy(P.p);
  a.yaw = P.hy;
  a.st = 'wait';
  a.tm = 60;
  const s = Math.sin(a.yaw),
    c = Math.cos(a.yaw);
  for (const k of [-1, 1]) {
    const x = P.p.x + k * c * 1.3,
      z = P.p.z - k * s * 1.3;
    if (rayCol(P.p.x, P.p.y + 1, P.p.z, k * c, 0, -k * s, 1.7, 'so') < 0) {
      P.p.x = x;
      P.p.z = z;
      break;
    }
  }
  P.p.y = Math.max(P.p.y, H(P.p.x, P.p.z) + 0.05);
  P.v.set(0, 0, 0);
  SFX.step(false);
}
function whistle() {
  if (P.ride) return;
  const a = FA.find(q => q.mine);
  if (!a) {
    toast('You have no horse. Wild ones like cactus fruit, if you come up slowly.', 4);
    return;
  }
  if (UG) {
    toast('It cannot follow you down here', 2);
    return;
  }
  tone(1500, 0.18, 0.12, 'sine', 2300);
  tone(2300, 0.4, 0.12, 'sine', 1500, 0.2);
  if (a.p.distanceTo(P.p) > 70) {
    const s = Math.sin(P.yaw),
      c = Math.cos(P.yaw);
    for (let i = 0; i < 12; i++) {
      const q = rand(-1, 1),
        d = rand(34, 46),
        x = P.p.x + s * d + c * q * 22,
        z = P.p.z + c * d - s * q * 22;
      if (Math.hypot(x, z) < 318 && rayCol(x, H(x, z) + 30, z, 0, -1, 0, 30.3, 'so') < 0) {
        a.p.set(x, H(x, z), z);
        break;
      }
    }
  }
  a.st = 'come';
  a.tm = 30;
  neigh(a.p, 0.8);
}
function rideMove(dt, k, x, z) {
  const a = P.ride,
    want =
      z < -0.2
        ? (P.sprint ? 13.6 : 6.8) * (P.q.b_moss ? 1.14 : 1) * (P.q.bridle ? 1.06 : 1)
        : z > 0.3
          ? -2.2
          : 0;
  P.rs = damp(P.rs || 0, want, want > (P.rs || 0) ? 1.5 : 2.6, dt);
  const lead = x * 0.9,
    tg = P.yaw - lead * 0.6,
    tr = lerp(2.9, 1.7, Math.min(1, Math.abs(P.rs) / 13));
  P.hy +=
    clamp(angD(tg, P.hy), -tr * dt, tr * dt) *
    (Math.abs(P.rs) > 0.4 || Math.abs(angD(tg, P.hy)) > 0.9 ? 1 : 0);
  const s = Math.sin(P.hy),
    c = Math.cos(P.hy);
  P.v.x = damp(P.v.x, -s * P.rs, P.gnd ? 7 : 1, dt);
  P.v.z = damp(P.v.z, -c * P.rs, P.gnd ? 7 : 1, dt);
}
function updRide(dt, t) {
  const a = P.ride;
  if (!a) return;
  const v = Math.hypot(P.v.x, P.v.z),
    D = a.D;
  a.p.copy(P.p);
  a.yaw = P.hy;
  const f = a.m,
    o = f.ph;
  place3(a, dt);
  f.pose(dt, t, { sp: P.gnd ? v : v * 0.3, alert: 1, look: clamp(angD(P.yaw, P.hy) * 0.3, -0.4, 0.4) });
  f.g.visible = true;
  if (P.gnd && v > 0.6) {
    const n = v > 7 ? 3 : 4;
    if (Math.floor(o * n) !== Math.floor(f.ph * n)) {
      hoof(P.p, v > 7 ? 1 : 0.6);
      if (v > 7) {
        shake = Math.max(shake, 0.05);
        for (let i = 0; i < 3; i++)
          part(
            P.p.x + rand(-0.3, 0.3),
            P.p.y + 0.1,
            P.p.z + rand(-0.3, 0.3),
            -P.v.x * 0.12 + rand(-0.6, 0.6),
            rand(0.6, 1.8),
            -P.v.z * 0.12 + rand(-0.6, 0.6),
            1.2,
            0.5,
            DUST,
            { a: 0.5, gr: 2.2 }
          );
      }
    }
  }
}
function place3(a, dt) {
  const g = a.m.g,
    s = Math.sin(a.yaw),
    c = Math.cos(a.yaw),
    l = 0.7 * a.D.hb;
  const y1 = H(a.p.x - s * l, a.p.z - c * l),
    y2 = H(a.p.x + s * l, a.p.z + c * l),
    fl = Math.abs(a.p.y - H(a.p.x, a.p.z)) < 0.5;
  a.pt = damp(a.pt || 0, fl ? Math.atan2(y1 - y2, 2 * l) : 0, 8, dt);
  g.position.copy(a.p);
  if (a === P.ride) g.position.add(_w.set(-s * 0.12, 0, -c * 0.12));
  g.rotation.set(a.pt, a.yaw, 0, 'YXZ');
}
/* minds of animals */
function scareF(p, r) {
  for (const a of FA)
    if (!a.dead && a !== P.ride && !a.mine && !a.h.pen) {
      const d = a.p.distanceTo(p);
      if (d < r) {
        if (a.t === 'coyote' && a.st === 'hunt') continue;
        a.fear = 1;
        a.st = 'flee';
        a.tm = rand(4, 7);
        a.fx = p.x;
        a.fz = p.z;
      }
    }
}
function hitA(a, o, d, max) {
  if (a.dead || a.far || a === P.ride) return null;
  const D = a.D,
    s = -Math.sin(a.yaw),
    c = -Math.cos(a.yaw),
    S = D.s;
  let b = null;
  for (const [f, y, r, h] of [
    [-0.45, D.hb, D.r, 0],
    [0, D.hb, D.r, 0],
    [0.4, D.hb + 0.04, D.r, 0],
    [a.m.gz > 0.5 ? D.hz[0] * 1.3 : D.hz[0], a.m.gz > 0.5 ? 0.25 * D.hz[1] : D.hz[1], D.r * 0.62, 1]
  ]) {
    const L = h ? 1 : D.hb,
      x = a.p.x + s * f * L * S,
      z = a.p.z + c * f * L * S,
      Y = a.p.y + y * S,
      ox = o.x - x,
      oy = o.y - Y,
      oz = o.z - z,
      q = ox * d.x + oy * d.y + oz * d.z,
      k = ox * ox + oy * oy + oz * oz - r * r * S * S,
      u = q * q - k;
    if (u > 0) {
      const t = -q - Math.sqrt(u);
      if (t > 0 && t < max && (!b || t < b.t)) b = { t, head: !!h };
    }
  }
  return b;
}
function dmgA(a, d, at, head) {
  if (a.dead || a.t === 'horse') {
    if (a.t === 'horse' && !a.mine) {
      a.fear = 1;
      a.trust = 0;
      a.st = 'flee';
      a.tm = 8;
      a.fx = P.p.x;
      a.fz = P.p.z;
      neigh(a.p);
    }
    return;
  }
  if (head) d *= 2;
  a.hp -= d;
  HM = 1;
  HMk = head ? 2 : 1;
  dmgNum(at || a.p.clone().setY(a.p.y + 1), d, head);
  burst(at || a.p, 6, 2, 0.5, 0.05, [0.3, 0.05, 0.035], { g: 9 });
  if (a.t === 'coyote') yip(a.p);
  else snAt(a.p, () => noiseHit(0.22, 700, vol3(a.p) * 0.18, 'bandpass', 3, 0.6));
  if (a.hp <= 0) {
    a.dead = 0.01;
    HMk = 3;
    a.fall = Math.random() < 0.5 ? -1 : 1;
    P.game = (P.game || 0) + 1;
    msBeast(a);
    scareF(a.p, 30);
    if (!P.q.sk) {
      P.q.sk = 1;
      toast('Use ' + kn('KeyE') + ' on it for meat and hide. Cook meat at a campfire.', 5);
    }
  } else if (a.t === 'coyote' && a.hp > 14) {
    for (const q of FA)
      if (q.h === a.h && !q.dead) {
        q.st = 'hunt';
        q.tm = 20;
      }
  } else {
    a.st = 'flee';
    a.tm = 9;
    a.fx = P.p.x;
    a.fz = P.p.z;
  }
  scareF(a.p, 16);
}
function blastF(p, r, d) {
  for (const a of FA)
    if (!a.dead && !a.far && a !== P.ride) {
      const q = a.p.distanceTo(p);
      if (q < r + 0.6) dmgA(a, d * (1 - (0.5 * q) / (r + 1)));
    }
  for (const s of SNK) if (!s.dead && Math.hypot(s.x - p.x, s.z - p.z) < r) killSnake(s);
}
const traceF = (o, d, mx) => {
  let b = hitStill(o, d, mx);
  for (const a of FA) {
    const x = hitA(a, o, d, b ? b.t : mx);
    if (x) b = { t: x.t, a, head: x.head };
  }
  for (const s of SNK)
    if (!s.dead && s.near) {
      const x = s.x - o.x,
        y = s.y + 0.14 - o.y,
        z = s.z - o.z,
        k = x * d.x + y * d.y + z * d.z;
      if (k > 0 && k < (b ? b.t : mx) + 0.3 && x * x + y * y + z * z - k * k < 0.1) b = { t: k - 0.2, s };
    }
  return b;
};
function hitF(h, D, at) {
  if (h.still) {
    woundStill(D, at || EVT.p.clone().setY(EVT.p.y + 1.2));
    return;
  }
  if (h.s) killSnake(h.s);
  else dmgA(h.a, D, at, h.head);
}
function updFauna(dt, t) {
  updRide(dt, t);
  const loud = Math.hypot(P.v.x, P.v.z),
    nt = SUN.night > 0.5;
  for (const a of FA) {
    if (a === P.ride) continue;
    const D = a.D,
      m = a.m,
      dx = P.p.x - a.p.x,
      dz = P.p.z - a.p.z,
      ds = Math.hypot(dx, dz);
    if (UG || ds > 150) {
      if (!a.far) {
        a.far = true;
        m.g.visible = false;
      }
      if (ds > 190) {
        if (a.dead) {
          if (TIME - a.dt > 600 || (a.cut && TIME - a.dt > 420)) {
            a.dead = 0;
            a.cut = 0;
            a.gone = 0;
            a.hp = D.hp;
            m.rig.rotation.z = 0;
            m.tilt.rotation.z = 0;
            m.tilt.position.y = 0;
            a.p.set(a.h.x + a.off[0], 0, a.h.z + a.off[1]);
          }
        } else if (!a.mine && a.p.distanceTo(_w.set(a.h.x, a.p.y, a.h.z)) > 45)
          a.p.set(a.h.x + a.off[0], 0, a.h.z + a.off[1]);
      }
      continue;
    }
    if (a.far) {
      a.far = false;
      m.g.visible = true;
      a.p.y = H(a.p.x, a.p.z);
      if (a.dead) m.g.visible = !a.gone || a.gone > 0;
    }
    const sh = ds < 48;
    if (sh !== a.shd) {
      a.shd = sh;
      m.mesh.forEach(q => (q.castShadow = sh));
    }
    a.u.x = a.p.x;
    a.u.y = a.p.y + (a.dead ? 0.3 : D.hb);
    a.u.z = a.p.z;
    if (a.dead) {
      if (a.dead <= 1.05) {
        a.dead += dt * 1.9;
        const k = Math.min(1, a.dead),
          e = k < 0.8 ? (k * k) / 0.64 : 1 - 0.05 * Math.sin(((k - 0.8) / 0.2) * PI);
        m.tilt.rotation.z = a.fall * e * 1.46;
        m.tilt.position.y = D.r * 0.62 * D.s * e;
        m.pose(dt, t, { sp: 0 });
        a.dt = TIME;
        if (a.dead > 1.05) {
          burst(a.p, 14, 2, 1, 0.4, DUST, { a: 0.5, gr: 2, up: 1 });
          for (const S of ['L_', 'R_']) {
            m.rx(S + 'UpperArm', rand(-0.3, 0.3));
            m.rx(S + 'Forearm', rand(0, 0.4));
            m.rx(S + 'Thigh', rand(-0.3, 0.3));
            m.rx(S + 'Calf', rand(0, 0.5));
          }
          m.rx('Neck1', 0.35);
          m.rx('Neck2', 0.2);
        }
        place3(a, dt);
      }
      if (a.gone > 0) {
        a.gone -= dt;
        m.tilt.position.y -= dt * 0.35;
        if (a.gone <= 0) m.g.visible = false;
      }
      continue;
    }
    a.tm -= dt;
    let sp = 0,
      ty = a.yaw,
      gr = 0,
      al = false,
      look = 0,
      cr = 0;
    const see = ds < D.scare * (P.crouch ? 0.45 : 1) * (loud > 7 || P.ride ? 1.35 : 1) * (nt ? 0.75 : 1);
    if (a.mine) {
      if (a.st === 'come') {
        if (ds > 4.2) {
          sp = ds > 14 ? 12 : 4.5;
          ty = Math.atan2(-dx, -dz);
        } else {
          a.st = 'wait';
          a.tm = 90;
        }
      } else if (a.st === 'follow');
      else {
        gr = Math.sin(t * 0.13 + a.id) > 0.2 && ds > 3 ? 1 : 0;
        if (ds < 9) {
          look = angD(Math.atan2(-dx, -dz), a.yaw);
        }
      }
    } else if (a.t === 'coyote') {
      const wk = P.hp < P.max * 0.45,
        hu = a.st === 'hunt';
      if (
        !hu &&
        a.st !== 'flee' &&
        ds < 34 &&
        mode === 'play' &&
        !P.dead &&
        (nt || wk) &&
        !P.ride &&
        a.tm < 0
      ) {
        for (const q of FA)
          if (q.h === a.h && !q.dead) {
            q.st = 'hunt';
            q.tm = 24;
          }
        yip(a.p);
        if (!P.q.coy) {
          P.q.coy = 1;
          toast('Coyotes. They come at night, or when they smell blood.', 5);
        }
      }
      if (hu) {
        if (a.tm < 0 || P.dead || ds > 60 || P.ride) {
          a.st = 'graze';
          a.tm = 14;
        } else {
          al = true;
          a.bt = (a.bt || 0) - dt;
          const n = FA.filter(q => q.h === a.h && !q.dead && q.st === 'hunt'),
            i = n.indexOf(a),
            turn = Math.floor(t / 2.6) % n.length === i;
          if (a.lg > 0) {
            a.lg -= dt;
            sp = 9;
            ty = a.yaw;
            if (ds < 1.25 && !a.bit) {
              a.bit = 1;
              hurtP(7 + P.lv * 1.1, a.p);
              noiseHit(0.12, 900, 0.35, 'bandpass', 2, 0.4);
            }
          } else if (turn && a.bt < 0) {
            sp = D.run * 0.85;
            ty = Math.atan2(-dx, -dz);
            if (ds < 3.4) {
              a.lg = 0.42;
              a.bit = 0;
              a.bt = 2.2;
              a.vy = 2.6;
              yip(a.p, 0.7);
            }
          } else {
            const w = Math.atan2(-dx, -dz),
              R = 7 + i * 1.2;
            sp = ds > R + 3 ? D.run * 0.7 : 3.2;
            ty = ds > R + 3 ? w : w + (i % 2 ? 1.35 : -1.35) + (ds < R - 1.5 ? (i % 2 ? 0.7 : -0.7) : 0);
            cr = 0.35;
          }
        }
      } else if (a.st === 'flee') {
        sp = D.run;
        ty = Math.atan2(a.p.x - a.fx, a.p.z - a.fz) + PI + Math.sin(t * 1.3 + a.id) * 0.3;
        if (a.tm < 0) {
          a.st = 'graze';
          a.tm = 8;
        }
      } else if (see && ds < D.scare) {
        al = true;
        look = angD(Math.atan2(-dx, -dz), a.yaw);
        if (ds < 8) {
          a.st = 'flee';
          a.fx = P.p.x;
          a.fz = P.p.z;
          a.tm = 3;
        }
      } else roam();
    } else {
      if (a.st === 'flee') {
        sp = D.run * (a.t === 'horse' ? 0.9 : 1);
        let w = Math.atan2(-(a.p.x - a.fx), -(a.p.z - a.fz)) + Math.sin(t * 0.9 + a.h.x) * 0.35;
        if (Math.hypot(a.p.x, a.p.z) > 300) w = Math.atan2(a.p.x, a.p.z);
        ty = w;
        if (a.tm < 0) {
          a.st = 'graze';
          a.tm = rand(4, 8);
          a.h.x = lerp(a.h.x, a.p.x, 0.4);
          a.h.z = lerp(a.h.z, a.p.z, 0.4);
        }
      } else if (!a.h.pen && see && !(a.t === 'horse' && (P.crouch || loud < 3) && ds > 1.5 && !P.ride)) {
        a.fear += dt * (ds < D.scare * 0.5 ? 3 : 0.8);
        al = true;
        look = angD(Math.atan2(-dx, -dz), a.yaw);
        if (a.fear > 1) {
          for (const q of FA)
            if (q.h === a.h && !q.dead && !q.mine) {
              q.st = 'flee';
              q.tm = rand(4, 7);
              q.fx = P.p.x;
              q.fz = P.p.z;
              q.fear = 0;
            }
          if (a.t === 'horse') {
            neigh(a.p);
            if (!P.q.hr) {
              P.q.hr = 1;
              toast('Wild horses. Come up slowly, crouched, with cactus fruit.', 6);
            }
          }
        }
      } else {
        a.fear = Math.max(0, a.fear - dt * 0.3);
        if ((ds < 11 && !a.h.pen) || (a.t === 'horse' && ds < 14)) {
          al = true;
          look = angD(Math.atan2(-dx, -dz), a.yaw);
        } else roam();
      }
    }
    function roam() {
      if (a.tm < 0) {
        a.st = a.st === 'walk' ? 'graze' : 'walk';
        a.tm = a.st === 'walk' ? rand(3, 7) : rand(6, 15);
        const R = a.h.pen || 9;
        a.gx = a.h.x + rand(-R, R) * (a.h.pen ? 0.7 : 1);
        a.gz = a.h.z + rand(-R, R) * (a.h.pen ? 0.7 : 1);
      }
      if (a.st === 'walk') {
        const X = a.gx - a.p.x,
          Z = a.gz - a.p.z;
        if (Math.hypot(X, Z) < 0.8) a.tm = -1;
        else {
          sp = D.walk;
          ty = Math.atan2(-X, -Z);
        }
      } else gr = a.t === 'coyote' ? 0.25 : Math.sin(t * 0.17 + a.id * 2) > -0.55 ? 1 : 0;
    }
    // move
    if (sp > 0.1 && !a.lg) {
      const q = rayCol(
        a.p.x,
        a.p.y + D.hb * 0.7,
        a.p.z,
        -Math.sin(a.yaw),
        0,
        -Math.cos(a.yaw),
        2.6 + sp * 0.25,
        'so'
      );
      if (q >= 0) {
        a.av = 0.6;
        a.as = a.as || (Math.random() < 0.5 ? -1 : 1);
      }
      if (a.av > 0) {
        a.av -= dt;
        ty = a.yaw + a.as * 1.3;
      } else a.as = 0;
    }
    const tr = (sp > 4 ? 3.4 : 1.9) * dt * (D.hb > 1 ? 0.8 : 1.2);
    a.yaw += clamp(angD(ty, a.yaw), -tr, tr);
    a.cs = damp(a.cs || 0, sp, sp > (a.cs || 0) ? 2.6 : 4, dt);
    const s = -Math.sin(a.yaw),
      c = -Math.cos(a.yaw);
    let nx = a.p.x + s * a.cs * dt,
      nz = a.p.z + c * a.cs * dt;
    const gx = H(nx + s * 0.8, nz + c * 0.8) - H(a.p.x, a.p.z);
    if (Math.abs(gx) > 0.95 && a.cs > 0.2) {
      a.yaw += dt * 2.4;
      nx = a.p.x;
      nz = a.p.z;
    }
    if (a.h.pen) {
      const X = nx - a.h.x,
        Z = nz - a.h.z,
        l = Math.hypot(X, Z);
      if (l > a.h.pen) {
        nx = a.h.x + (X / l) * a.h.pen;
        nz = a.h.z + (Z / l) * a.h.pen;
        a.tm = Math.min(a.tm, 0);
      }
    }
    if (ds < 1.4 && a.st === 'hunt') {
      const X = nx - P.p.x,
        Z = nz - P.p.z,
        l = Math.hypot(X, Z) || 1;
      if (l < 0.95) {
        nx = P.p.x + (X / l) * 0.95;
        nz = P.p.z + (Z / l) * 0.95;
      }
    }
    {
      const ox = a.p.x,
        oz = a.p.z;
      a.p.x = nx;
      a.p.z = nz;
      cliffStop(a.p, ox, oz);
    }
    const fl = ds < 70 && a.cs > 0.1 ? move(a.p, D.r * 1.2, D.hb * 1.4, 0.4) : H(a.p.x, a.p.z);
    a.vy = (a.vy || 0) - 12 * dt;
    a.p.y += a.vy * dt;
    if (a.p.y < fl || (fl - a.p.y > -0.35 && a.vy <= 0)) {
      a.p.y = a.p.y < fl - 1 ? fl : damp(a.p.y, fl, 14, dt);
      if (a.p.y < fl) a.p.y = fl;
      a.vy = 0;
    }
    place3(a, dt);
    const o = m.ph;
    m.pose(dt, t, { sp: a.cs, graze: gr, alert: al, look, crouch: cr });
    if (a.cs > 3 && ds < 45 && D.hb > 1 && Math.floor(o * 3) !== Math.floor(m.ph * 3)) hoof(a.p, 0.8);
    if (a.cs > 5 && Math.random() < dt * 9)
      part(a.p.x, a.p.y + 0.1, a.p.z, rand(-0.5, 0.5), rand(0.3, 1), rand(-0.5, 0.5), 1, 0.35 * D.hb, DUST, {
        a: 0.4,
        gr: 2
      });
  }
  if (!UG && nt && mode === 'play' && (hwT -= dt) < 0) {
    hwT = rand(16, 40);
    const c = FA.filter(a => a.t === 'coyote' && !a.dead).sort(
      (a, b) => a.p.distanceTo(P.p) - b.p.distanceTo(P.p)
    )[0];
    if (c) howl(c.p);
  }
  for (const s of SNK) updSnake(s, dt, t);
  updVul(dt, t);
}
let hwT = 12;
/* rattlesnakes: a tube drawn again every frame along a moving spine */
const SN = 46;
let snB;
function snBase() {
  let q;
  AS.g.snake.scene.traverse(m => {
    if (m.isMesh) q = m;
  });
  const g = q.geometry,
    p = g.attributes.position,
    N = g.attributes.normal,
    n = p.count,
    b = {
      g,
      m: q.material,
      n,
      u: new Float32Array(n),
      x: new Float32Array(n),
      y: new Float32Array(n),
      nx: new Float32Array(n),
      ny: new Float32Array(n),
      nz: new Float32Array(n)
    },
    lo = Array(SN + 1).fill(9),
    hi = Array(SN + 1).fill(-9);
  for (let i = 0; i < n; i++) {
    const u = clamp(-p.getZ(i), 0, 1),
      k = Math.round(u * SN);
    b.u[i] = u * SN;
    lo[k] = Math.min(lo[k], p.getY(i));
    hi[k] = Math.max(hi[k], p.getY(i));
  }
  for (let i = 0; i < n; i++) {
    const k = Math.round(b.u[i]);
    b.x[i] = p.getX(i) * 1.8;
    b.y[i] = (p.getY(i) - (lo[k] + hi[k]) / 2) * 1.8;
    b.nx[i] = N.getX(i);
    b.ny[i] = N.getY(i);
    b.nz[i] = -N.getZ(i);
  }
  b.m.roughness = 0.5;
  b.m.envMapIntensity = 0.9;
  return b;
}
function mkSnake(x, z) {
  snB = snB || snBase();
  const g = new T.BufferGeometry(),
    n = snB.n;
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('uv', snB.g.attributes.uv);
  g.setIndex(snB.g.index);
  const m = new T.Mesh(g, snB.m);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  m.visible = false;
  m.userData.nosky = 1;
  scene.add(m);
  const s = {
    x,
    z,
    y: H(x, z),
    hx: x,
    hz: z,
    m,
    g,
    st: 'coil',
    t: 0,
    ph: rand(9),
    yaw: rand(TAU),
    near: false,
    dead: 0,
    cd: 0,
    ln: 1.35
  };
  SNK.push(s);
  USE.push(
    (s.u = {
      x,
      y: s.y + 0.2,
      z,
      r: 2.2,
      pr: 1,
      label: () => (s.dead > 0 && !s.cut && s.near ? 'Milk the venom, take the skin' : null),
      use() {
        s.cut = 1;
        const a = give('venom', 1 + (P.eq.charm ? 1 : 0)),
          b = give('skin', 1);
        s.m.visible = false;
        s.dead = TIME;
        gainXP(6);
      }
    })
  );
  return s;
}
function killSnake(s) {
  if (s.dead) return;
  s.dead = TIME || 1;
  s.cut = 0;
  HM = 1;
  HMk = 3;
  burst(new V3(s.x, s.y + 0.15, s.z), 14, 2.4, 0.6, 0.04, [0.3, 0.05, 0.035], { g: 9 });
  noiseHit(0.12, 1600, 0.3, 'bandpass', 2, 0.4);
}
const sP = [...Array(SN + 1)].map(() => new V3()),
  sF = new Float32Array((SN + 2) * 12),
  _s1 = new V3(),
  _s2 = new V3(),
  _s3 = new V3();
function updSnake(s, dt, t) {
  const dx = P.p.x - s.x,
    dz = P.p.z - s.z,
    d = UG ? 999 : Math.hypot(dx, dz);
  if (s.dead && s.cut && TIME - s.dead > 600 && d > 80) {
    s.dead = 0;
    s.cut = 0;
  }
  const nr = d < 34 && !(s.dead && s.cut);
  if (nr !== s.near) {
    s.near = nr;
    s.m.visible = nr;
  }
  if (!nr) return;
  const dead = s.dead > 0,
    al = !dead && d < 7.5 && !P.dead && mode === 'play' && !P.ride;
  s.al = damp(s.al || 0, al ? 1 : 0, 5, dt);
  const want = Math.atan2(dx, dz);
  if (al) s.yaw += clamp(angD(want, s.yaw), -3 * dt, 3 * dt);
  s.cd -= dt;
  if (al) {
    const v = ss(8, 2, d);
    s.rt = (s.rt || 0) - dt;
    if (s.rt < 0) {
      s.rt = 0.075;
      snAt(s, () => noiseHit(0.07, 6200, v * 0.17, 'bandpass', 2.2, 0.9, false));
    }
    if (!P.q.snk) {
      P.q.snk = 1;
      toast('A rattlesnake. Give it room, or shoot it. Its venom is worth having.', 6);
    }
  }
  if (al && d < 1.95 && s.cd < 0) {
    s.sk = 0.34;
    s.cd = 1.7;
    s.bt = 0;
    noiseHit(0.12, 3000, 0.25, 'highpass', 1, 0.6);
  }
  if (s.sk > 0) {
    s.sk -= dt;
    if (s.sk < 0.2 && !s.bt) {
      s.bt = 1;
      if (d < 2.1 && Math.abs(P.p.y - s.y) < 0.8) {
        if (P.eq.boots) {
          SFX.tink(s);
          toast('It breaks a fang on your boots', 2);
        } else {
          hurtP(9, s);
          if (!(P.psn > 0)) toast('Poisoned. Antivenom stops it, or wait it out.', 4);
          P.psn = 9;
        }
      }
    }
  }
  // spine from the tail in the middle of the coil out to the head
  const sk = s.sk > 0 ? Math.sin((s.sk / 0.34) * PI) : 0,
    fx = Math.sin(s.yaw),
    fz = Math.cos(s.yaw),
    rx = fz,
    rz = -fx;
  for (let i = 0; i <= SN; i++) {
    const u = i / SN,
      b = 1 - u,
      p = sP[i];
    if (dead) {
      const k = (u - 0.5) * s.ln * 1.5;
      p.set(
        s.x + fx * k + rx * Math.sin(u * 9 + s.ph) * 0.12,
        0,
        s.z + fz * k + rz * Math.sin(u * 9 + s.ph) * 0.12
      );
      p.y = H(p.x, p.z) + 0.028;
      continue;
    }
    // u=0 is the head
    const cu = ss(0.2, 0.34, u),
      a = s.yaw + (u - 0.3) * 13.5,
      R = lerp(0.27, 0.085, (u - 0.3) / 0.7),
      lay = 0.03 + 0.075 * Math.max(0, (u - 0.62) / 0.38) * 1.0,
      cx = s.x + Math.sin(a) * R,
      cz = s.z + Math.cos(a) * R,
      h = u / 0.3,
      up = 0.1 + 0.17 * s.al,
      rch = 0.12 + 0.16 * s.al * Math.cos(t * 0.8) * 0.2 + sk * 1.05,
      hx =
        s.x +
        fx * lerp(rch + 0.12, 0.18, h) +
        rx * Math.sin(h * 4.6 + t * 1.4) * 0.085 * (1 - sk) * (0.35 + s.al * 0.65),
      hz =
        s.z +
        fz * lerp(rch + 0.12, 0.18, h) +
        rz * Math.sin(h * 4.6 + t * 1.4) * 0.085 * (1 - sk) * (0.35 + s.al * 0.65);
    p.x = lerp(hx, cx, cu);
    p.z = lerp(hz, cz, cu);
    p.y = s.y + lerp(lerp(up, 0.05, ss(0, 1, h)), lay, cu);
    if (u > 0.86) {
      const q = (u - 0.86) / 0.14;
      p.y += q * (0.05 + 0.11 * s.al);
      p.x += Math.sin(t * 95 + u * 20) * 0.012 * s.al * q;
      p.z += Math.cos(t * 88) * 0.01 * s.al * q;
    }
  }
  for (let i = 0; i <= SN; i++) {
    const p = sP[i];
    _s1
      .copy(sP[Math.min(SN, i + 1)])
      .sub(sP[Math.max(0, i - 1)])
      .normalize();
    _s2.set(0, 1, 0).addScaledVector(_s1, -_s1.y).normalize();
    _s3.crossVectors(_s1, _s2);
    sF.set([p.x, p.y, p.z, _s1.x, _s1.y, _s1.z, _s2.x, _s2.y, _s2.z, _s3.x, _s3.y, _s3.z], i * 12);
  }
  sF.copyWithin((SN + 1) * 12, SN * 12, (SN + 1) * 12);
  const P_ = s.g.attributes.position,
    N_ = s.g.attributes.normal,
    A = P_.array,
    C_ = N_.array,
    b = snB;
  for (let i = 0; i < b.n; i++) {
    const f = b.u[i],
      k = f | 0,
      w = f - k,
      o = k * 12,
      q = o + 12,
      x = b.x[i],
      y = b.y[i],
      a = b.nx[i],
      c = b.ny[i],
      e = b.nz[i],
      L = j => sF[o + j] + (sF[q + j] - sF[o + j]) * w;
    for (let j = 0; j < 3; j++) {
      const u = L(6 + j),
        r = L(9 + j);
      A[i * 3 + j] = L(j) + u * y + r * x;
      C_[i * 3 + j] = L(3 + j) * e + u * c + r * a;
    }
  }
  P_.needsUpdate = N_.needsUpdate = true;
}
