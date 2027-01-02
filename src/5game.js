/* ---------- player + state ---------- */
const P = {
  p: new V3(30, 2, -61.6),
  v: new V3(),
  yaw: PI * 0.38,
  pitch: 0.05,
  hp: 100,
  max: 100,
  xp: 0,
  lv: 1,
  coin: 0,
  tonic: 1,
  guns: [],
  cur: 0,
  ammo: { shell: 0, rifle: 0, belt: 0, long: 0 },
  om: {},
  kills: 0,
  shade: false,
  slide: 0,
  crouch: false,
  gnd: true,
  glove: false,
  shovel: false,
  nails: 0,
  pages: [],
  stage: 0,
  q: {},
  marbles: 0,
  bounty: 0,
  found: {},
  relics: [],
  deaths: 0,
  won: 0,
  time: 0,
  digs: 0,
  grip: 8,
  lastHit: -99,
  lance: 0,
  step: 0,
  second: 0,
  home: null,
  moved: 0
};
const OPT = { fov: 74, inv: 0, shk: 1, spd: 0, ts: 1, keys: {} };
/* Keys. The code only knows the keys the game was made with: KeyQ is "the sun", whatever is printed on the key.
   OPT.keys says which of those a real key stands for. Two keys always trade places, so none is ever lost. */
const kc = c => (Object.hasOwn(OPT.keys, c) ? OPT.keys[c] : c),
  keyOf = c => Object.keys(OPT.keys).find(k => OPT.keys[k] === c) || c,
  KEYNAME = {
    ShiftLeft: 'Shift',
    ShiftRight: 'Right Shift',
    ControlLeft: 'Ctrl',
    ControlRight: 'Right Ctrl',
    AltLeft: 'Alt',
    AltRight: 'Right Alt',
    CapsLock: 'Caps Lock',
    Backspace: 'Backspace',
    Semicolon: ';',
    Quote: "'",
    Comma: ',',
    Period: '.',
    Slash: '/',
    Backslash: '\\',
    IntlBackslash: '<',
    BracketLeft: '[',
    BracketRight: ']',
    Minus: '-',
    Equal: '=',
    Backquote: '`'
  },
  // what to call the key for something. kn('KeyQ') is "Q" until somebody moves the sun to another key
  kn = c => {
    const k = keyOf(c);
    return KEYNAME[k] || k.replace(/^Key/, '').replace(/^Numpad/, 'Numpad ');
  },
  // these stay where they are: a way out, the gun numbers, and the arrows
  KEYFIX = /^(Escape|Enter|Digit\d|Arrow\w+|F\d+|Meta\w*|ContextMenu|PrintScreen|)$/;
function setKey(c, real) {
  if (KEYFIX.test(real)) return false;
  const old = keyOf(c),
    was = kc(real),
    q = { ...OPT.keys, [old]: was, [real]: c };
  for (const k in q) if (q[k] === k) delete q[k];
  OPT.keys = q;
  return true;
}
// from the settings: only if every key that lost its place got another
function goodKeys(q) {
  if (!q || typeof q !== 'object') return {};
  const a = Object.keys(q),
    b = Object.values(q);
  return b.every(v => typeof v === 'string') &&
    [...a, ...b].every(k => /^[A-Z]\w+$/.test(k) && !KEYFIX.test(k)) &&
    a.slice().sort().join() === b.slice().sort().join()
    ? { ...q }
    : {};
}
let shake = 0,
  HM = 0,
  HMk = 0,
  hurtF = 0,
  flashF = 0,
  mode = 'title',
  ov = null,
  TIME = 0,
  slow = 1,
  omens = 0,
  banner = null,
  toasts = [],
  nums = [],
  inp = {
    k: {},
    fire: false,
    aim: false,
    mx: 0,
    my: 0,
    jx: 0,
    jy: 0,
    pad: false,
    touch: matchMedia('(pointer:coarse)').matches
  },
  sens = 1,
  vol = 0.75;
const gripMax = () => 8 * (1 + 0.5 * (P.om.iron || 0)),
  maxNight = () => (P.nails >= 3 ? 1e9 : 100);
const toast = (s, t = 4.5) => {
    if (toasts.length && toasts[toasts.length - 1].s === s) return;
    toasts.push({ s, t, T: t });
    if (toasts.length > 3) toasts.shift();
  },
  big = (a, b) => (banner = { a, b, t: 5 });
const dmgNum = (p, d, h, im, w) => {
  if (d < 0.5 && !im && !w) return;
  nums.push({
    p: p.clone(),
    d: w ? w : im && d < 1 ? 'lit' : Math.max(1, Math.round(d)),
    h,
    im,
    t: 0.8,
    x: rand(-14, 14)
  });
  if (nums.length > 40) nums.shift();
};
const xpNeed = () => 70 + 45 * P.lv;
function gainXP(n) {
  P.xp += n;
  while (P.xp >= xpNeed()) {
    P.xp -= xpNeed();
    P.lv++;
    omens++;
    P.hp = Math.min(P.max, P.hp + 40);
    SFX.level();
    toast('Level ' + P.lv + '. An omen is waiting.');
  }
}
const heal = n => (P.hp = Math.min(P.max, P.hp + n));
function hurtP(d, src, fire) {
  if (mode !== 'play' || P.dead || (ov && ov !== 'say')) return;
  if (SUN.night > 0.5 && P.om.moon) d *= 0.7;
  d *= (P.shieldT > 0 ? 0.3 : 1) * 0.8 * (TIME - P.lastHit < 0.45 ? 0.35 : 1);
  d *= wornK(fire);
  P.hp -= d;
  P.lastHit = TIME;
  stAdd('hurt');
  msHurt(d);
  hurtF = Math.min(1, hurtF + 0.25 + d / 50);
  shake = Math.max(shake, Math.min(0.6, d / 45));
  SFX.hurt();
  if (src) P.hd = { a: Math.atan2(src.x - P.p.x, src.z - P.p.z), t: 1.2 };
  if (P.hp <= 0) {
    if (P.om.second && TIME - P.second > 120) {
      P.second = TIME;
      P.hp = P.max * 0.4;
      P.shieldT = 2.5;
      SFX.bell(0.6);
      toast('Second wind');
      return;
    }
    die(src);
  }
}
function die(src) {
  P.dead = 1.0;
  sting('s_dead');
  voStop();
  P.deaths++;
  SFX.bell(0.9);
  let k = null,
    b = 1e9;
  for (const e of E)
    if (!e.dead && !e.fake && e.st !== 'idle') {
      const d = src ? e.p.distanceTo(src) : e.p.distanceTo(P.p);
      if (d < b) {
        b = d;
        k = e;
      }
    }
  P.killer = k;
  P.nm = null;
  banner = null;
  if (BOSS && !BOSS.dead) {
    const q = BOSS.hp / BOSS.max,
      b = P.q['nb_' + BOSS.t];
    P.nm = { n: BOSS.D.n.split(',')[0], k: q, b: b !== undefined && q < b, f: b === undefined };
    if (b === undefined || q < b) P.q['nb_' + BOSS.t] = +q.toFixed(3);
  }
}
const FN = [
    'Ash',
    'Tamar',
    'Hollis',
    'Bright',
    'Lamb',
    'Orrin',
    'Vesna',
    'Cinder',
    'Marl',
    'Osk',
    'Dove',
    'Pell'
  ],
  FT = [
    'who buried you again',
    'the Unblinking',
    'of the Long Noon',
    'who wears your hat',
    'the Well-Lit',
    'who said a few words'
  ];
function respawn() {
  const k = dpLost() ? null : P.killer;
  P.dead = 0;
  for (const e of [...E]) {
    if (e.boss) {
      if (e.grp) {
        e.grp.up = false;
        e.grp.left = 0;
      }
      removeE(e);
    } else if (e.t === 'hollow' || e.fake) removeE(e);
  }
  for (const s of SEALS) scene.remove(s.m);
  SEALS.length = 0;
  if (SUN.lock && !SG_) {
    SUN.lock = false;
    SUN.tel = SUN0.el;
  }
  BOSS = null;
  clearHaz();
  resetArena();
  // he will want his water tower again. Without him the wreck stays where it fell
  if (!P.k_tallow) towerUp();
  PR.forEach(q => scene.remove(q.m));
  PR.length = 0;
  POOLS.length = 0;
  if (k && !k.boss && !k.dead && E.includes(k) && k.t !== 'hollow' && !TRN && !SG_ && !k.hold) {
    const lost = Math.floor(P.coin / 2);
    P.coin -= lost;
    if (k === NEM) {
      NEM.coin += lost;
      NEM.hp = NEM.max;
      toast(NEM.nm + ' has buried you twice now, and has ' + NEM.coin + ' of your coin.', 8);
    } else {
      const old = NEM && !NEM.dead ? NEM.coin : 0;
      if (NEM && !NEM.dead && E.includes(NEM)) removeE(NEM);
      const nm = (Math.random() < 0.5 ? 'Brother ' : 'Sister ') + pick(FN) + ', ' + pick(FT),
        x = k.p.x,
        z = k.p.z,
        t = k.t,
        y = k.p.y;
      if (k.grp) k.grp.left--;
      removeE(k);
      nemMake(nm, x, y, z, P.lv, lost + old);
      toast(
        nm +
          ' took ' +
          lost +
          ' coin off your body, and a suit of red iron with it.' +
          (old ? ' The ' + old + ' you lost before, as well.' : '') +
          ' The map shows where.',
        8
      );
    }
  }
  UG = null;
  hideUp();
  P.ride = null;
  P.psn = 0;
  P.water = Math.max(P.water, 55);
  const h = P.home || { x: 30, z: -61.6 };
  P.p.set(h.x, H(h.x, h.z) + 0.1, h.z);
  P.v.set(0, 0, 0);
  P.hp = P.max;
  P.shieldT = 3;
  big(
    'The sand gives you back',
    P.nm
      ? P.nm.n + ' had ' + Math.max(1, Math.ceil(P.nm.k * 100)) + '% left' + (P.nm.b ? '. Your best yet' : '')
      : P.deaths === 1
        ? 'It has done this before'
        : ''
  );
  P.nm = null;
  if (TRN) trainReset();
}
let NEM = null,
  BOSS = null,
  SLOWT = 0;
/* ---------- first-person hands ---------- */
const VM = new T.Group();
cam.add(VM);
const VG = new T.Group(),
  VS = new T.Group(),
  VL = new T.Group();
VM.add(VG, VS, VL);
let vmGun = null,
  vmT = null;
const mzl0 = new T.Object3D();
const VS_ = {
  kick: 0,
  bob: 0,
  sway: new T.Vector2(),
  aim: 0,
  rel: 0,
  relT: 0,
  cool: 0,
  sw: 0,
  dig: 0,
  swap: 0,
  glove: 0,
  wall: 0
};
function hands() {
  const L = AS.t.linen,
    sl = new T.MeshStandardMaterial({
      color: 0x45423a,
      map: L.map,
      normalMap: L.nor,
      normalScale: new T.Vector2(1.3, 1.3),
      roughness: 0.95,
      envMapIntensity: 0.7
    }),
    le = new T.MeshStandardMaterial({
      color: 0x5a4028,
      map: AS.t.leather.map,
      normalMap: AS.t.leather.nor,
      normalScale: new T.Vector2(1.6, 1.6),
      roughness: 0.88,
      envMapIntensity: 0.6
    }),
    pl = new T.MeshStandardMaterial({
      color: 0xffb850,
      metalness: 1,
      roughness: 0.34,
      normalMap: AS.t.metal.nor,
      normalScale: new T.Vector2(0.35, 0.35),
      envMapIntensity: 1.25
    });
  const R_ = new T.Group(),
    src = [...AS.g.hands.scene.children];
  VL.mor = [];
  for (const o of src) {
    o.traverse(m => {
      if (!m.isMesh) return;
      const n = m.material.name;
      m.material = n === 'plate' ? pl : n === 'sleeve' ? sl : le;
      if (m.morphTargetInfluences) VL.mor.push(m);
    });
    if (!o.name.startsWith('right')) VL.add(o);
  }
  {
    const A = AS.g.arm.scene.clone();
    A.traverse(m => {
      if (m.isMesh) {
        m.material.envMapIntensity = 0.55;
        m.material.normalScale && m.material.normalScale.set(1.2, 1.2);
      }
    });
    R_.add(A);
  }
  VG.add(R_);
  VG.hand = R_;
  const sp = AS.g.rusted_spade_01.scene.clone(),
    q = new T.Group();
  sp.rotation.set(PI, 0, 0);
  sp.position.y = 0.56;
  q.add(sp);
  VS.add(q);
  const h2 = R_.clone();
  h2.position.set(0, 0.2, 0.02);
  h2.rotation.set(-0.5, 0, 0.1);
  VS.add(h2);
  const h3 = R_.clone();
  h3.position.set(0, -0.16, 0.02);
  h3.rotation.set(-0.4, -0.5, 0.1);
  VS.add(h3);
  VS.visible = false;
  const h4 = R_.clone();
  h4.scale.x = -1;
  VG.add(h4);
  VG.off = h4;
  {
    const A = AS.g.hold.scene.clone();
    A.traverse(m => {
      if (m.isMesh) {
        m.material.envMapIntensity = 0.55;
        m.material.normalScale && m.material.normalScale.set(1.2, 1.2);
      }
    });
    const q = new T.Group();
    q.add(A);
    VG.add(q);
    VG.sup = q;
  }
  VM.lamp = new T.PointLight(0xffdcb0, 0, 30, 1.5);
  VM.lamp.position.set(0.35, 0.95, 0.75);
  cam.add(VM.lamp);
  VL.visible = false;
  VM.gl = new T.PointLight(0xffc060, 0, 1.4, 1.6);
  VM.gl.position.set(-0.1, 0.06, -0.24);
  VM.add(VM.gl);
  VM.traverse(m => {
    if (m.isMesh) {
      m.castShadow = false;
      m.receiveShadow = true;
      m.frustumCulled = false;
    }
  });
}
const gun = () => P.guns[P.cur];
// front bead and rear notch, set exactly on the line you aim along
/* f: how far the bead sits under the aim point, z: where, p: top of the metal it stands on, r: rear notch z and base (only where the gun has none of its own) */
const IRN = {
  flintlock: { f: 0.003, z: -0.9, p: 0.082, r: [-0.26, 0.08] },
  revolver: { f: 0.003, z: -0.176, p: 0.085 },
  shotgun: { f: 0.0035, z: -0.574, p: 0.047 },
  repeater: { f: 0.0035, z: -0.578, p: 0.085 },
  chopper: { f: 0.002, z: -0.442, p: 0 }
};
let ironM = null;
function irons(g) {
  if (g.t === 'longrifle') return;
  ironM = ironM || {
    b: new T.MeshStandardMaterial({
      color: 0xffc870,
      emissive: 0xff9a30,
      emissiveIntensity: 1.5,
      roughness: 0.4
    }),
    d: new T.MeshStandardMaterial({ color: 0x1b1a1c, metalness: 0.7, roughness: 0.5 }),
    br: new T.MeshStandardMaterial({ color: 0xd09a50, metalness: 1, roughness: 0.32, envMapIntensity: 1.2 })
  };
  const y = SIGHT[g.t],
    z = MUZ[g.t][1],
    q = new T.Group(),
    A = (G, m, x, Y, Z, rx = 0) => {
      const o = new T.Mesh(G, m);
      o.position.set(x, Y, Z);
      o.rotation.x = rx;
      o.frustumCulled = false;
      o.receiveShadow = true;
      q.add(o);
      return o;
    };
  if (g.sc) {
    A(new T.CylinderGeometry(0.0165, 0.0165, 0.24, 22), ironM.br, 0, y + 0.012, -0.17, PI / 2);
    A(new T.CylinderGeometry(0.023, 0.0185, 0.05, 22), ironM.br, 0, y + 0.012, -0.305, PI / 2);
    A(new T.CylinderGeometry(0.0185, 0.022, 0.05, 22), ironM.br, 0, y + 0.012, -0.035, PI / 2);
    for (const Z of [-0.1, -0.24]) A(new T.BoxGeometry(0.012, 0.03, 0.02), ironM.d, 0, y - 0.008, Z);
    vmGun.add(q);
    return;
  }
  const I = IRN[g.t];
  if (I.p > 0) A(new T.BoxGeometry(0.0034, y - I.f - I.p, 0.009), ironM.d, 0, (y - I.f + I.p) / 2, I.z);
  A(new T.SphereGeometry(0.0036, 14, 10), ironM.b, 0, y - I.f, I.z);
  if (I.r)
    for (const k of [-1, 1]) {
      const h = y - 0.002 - I.r[1];
      A(new T.BoxGeometry(0.008, h, 0.005), ironM.d, k * 0.0092, I.r[1] + h / 2, I.r[0]);
    }
  vmGun.add(q);
}
function setGun() {
  if (vmGun) VG.remove(vmGun);
  const g = gun();
  if (!g) {
    VG.visible = false;
    return;
  }
  VG.visible = true;
  vmGun = gunModel(g.t, g.rar);
  vmGun.traverse(m => {
    if (m.isMesh) {
      m.castShadow = false;
      m.receiveShadow = true;
      m.frustumCulled = false;
    }
  });
  VG.add(vmGun);
  irons(g);
  vmGun.add(mzl0);
  mzl0.position.set(0, ...MUZ[g.t]);
  vmT = g.t;
  VS_.swap = 1;
  VS_.rel = 0;
}
function swapTo(i) {
  if (i === P.cur || !P.guns[i]) return;
  P.cur = i;
  setGun();
  SFX.reload(1, gun() && gun().t);
}
const OFFH = {
  flintlock: [0.05, 0.025, -0.36, 0.7, -0.5, 0.2],
  shotgun: [0.045, 0.025, -0.3, 0.7, -0.5, 0.2],
  repeater: [0.05, 0.025, -0.3, 0.7, -0.5, 0.2],
  longrifle: [0.05, 0.025, -0.32, 0.7, -0.5, 0.2],
  chopper: [0.045, 0.01, -0.26, 0.7, -0.5, 0.2]
};
const scoped = () => {
  const g = gun();
  return !!g && (g.t === 'longrifle' || !!g.sc);
};
const SIGHT = {
  flintlock: 0.0935,
  revolver: 0.0945,
  shotgun: 0.0575,
  repeater: 0.0955,
  longrifle: LRS,
  chopper: 0.1315
};
function updVM(dt) {
  const s = VS_,
    g = gun();
  s.kick = damp(s.kick, 0, 11, dt);
  s.aim = damp(s.aim, inp.aim && !s.rel && !SUN.held && !(s.dig > 0) && g ? 1 : 0, 14, dt);
  s.swap = Math.max(0, s.swap - dt * 3.6);
  const sp = Math.hypot(P.v.x, P.v.z);
  if (P.gnd && !(P.slide > 0)) s.bob += (sp * dt * PI) / (P.sprint ? 2.6 : 1.95);
  {
    const c = Math.cos(P.yaw),
      n = Math.sin(P.yaw),
      lx = P.v.x * c - P.v.z * n,
      lz = P.v.x * n + P.v.z * c,
      q = 1 - s.aim * 0.8;
    s.ix = damp(s.ix || 0, clamp(-lx * 0.0034, -0.03, 0.03) * q, 6, dt);
    s.iz = damp(s.iz || 0, clamp(-lz * 0.0028, -0.02, 0.024) * q, 6, dt);
    s.iy = damp(s.iy || 0, (P.gnd ? 0 : clamp(P.v.y * 0.006, -0.05, 0.035)) * q, 8, dt);
  }
  s.sway.x = damp(s.sway.x, clamp(-inp.mx * 0.0016, -0.05, 0.05), 9, dt);
  s.sway.y = damp(s.sway.y, clamp(inp.my * 0.0016, -0.05, 0.05), 9, dt);
  const b = Math.min(1, sp / 7) * (1 - s.aim * 0.85),
    bx = Math.cos(s.bob) * 0.011 * b,
    by = -Math.abs(Math.sin(s.bob)) * 0.013 * b;
  const rp = relPose();
  const w = camDist();
  s.wall = damp(s.wall, w < 0.95 ? (0.95 - w) * 1.1 : 0, 12, dt);
  const dig = s.dig > 0 ? 1 : 0;
  s.lower = damp(s.lower || 0, dig ? 1 : P.vt ? 0.75 : 0, P.vt ? 14 : 16, dt);
  const hx = lerp(0.15, 0, s.aim),
    hy = lerp(-0.155, -SIGHT[vmT || 'revolver'], s.aim),
    hz = lerp(-0.4, vmT === 'revolver' ? -0.47 : -0.3, s.aim);
  const run = P.sprint && !s.aim && s.cool <= 0 && !s.rel ? 1 : 0;
  s.run = damp(s.run || 0, run, 8, dt);
  VG.position.set(
    hx + bx + s.sway.x + s.ix + rp[0],
    hy +
      by +
      s.sway.y +
      s.iy +
      Math.sin(TIME * 1.55) * 0.0016 * (1 - s.aim * 0.75) +
      (P.lo || 0) * 0.1 +
      rp[1] -
      s.swap * 0.25 -
      s.lower * 0.4 -
      s.run * 0.03,
    hz + s.kick * 1.1 + s.wall * 0.6 + s.iz + rp[2]
  );
  VG.rotation.set(
    s.kick * 2.4 + rp[3] - s.swap * 0.8 + s.wall * 1.2 - s.run * 0.35,
    s.sway.x * 1.5 + rp[4] + s.run * 0.55 + (s.act || 0) * 0.05,
    -s.sway.x * 2 + rp[5] + (s.kr || 0) + (s.act || 0) * 0.1 + bx - s.ix * 3 + (P.slide > 0 ? 0.22 : 0)
  );
  VG.visible = !!g && s.lower < 0.9 && !(scoped() && s.aim > 0.62);
  if (vmT === 'longrifle') {
    VG.position.z -= 0.1;
    VG.position.y -= 0.03;
  }
  if (vmT === 'flintlock') {
    VG.position.z -= 0.04 * (1 - s.aim);
    VG.position.y -= 0.015 * (1 - s.aim);
  }
  animGun(dt);
  if (s.dig > 0) {
    s.dig = Math.max(0, s.dig - dt * 2.1);
    const k = 1 - s.dig;
    VS.visible = true;
    const a =
      k < 0.35
        ? lerp(-0.3, 0.95, ss(0, 0.35, k))
        : k < 0.55
          ? lerp(0.95, -1.15, ss(0.35, 0.55, k))
          : lerp(-1.15, -0.3, ss(0.55, 1, k));
    VS.position.set(0.12, -0.2 + (k > 0.4 && k < 0.7 ? -0.12 : 0), -0.62);
    VS.rotation.set(-a - 0.25, 0.25, 0.28);
  } else VS.visible = false;
  s.glove = damp(s.glove, SUN.held ? 1 : 0, 12, dt);
  VL.visible = s.glove > 0.02;
  VM.gl.intensity = s.glove * 0.5;
  if (VL.visible) {
    const k = s.glove;
    VL.position.set(-0.17 - (1 - k) * 0.1, -0.13 - (1 - k) * 0.35 + Math.sin(TIME * 23) * 0.0012, -0.42);
    VL.rotation.set(-0.12 - (1 - k), 0.18, 0.1);
    const c = ss(0.5, 1, k);
    for (const m of VL.mor) m.morphTargetInfluences[0] = c * 0.92;
    if (Math.random() < (dt * 60) / slow) {
      _v.set(-0.16, -0.03, -0.46).applyMatrix4(cam.matrixWorld);
      part(_v.x, _v.y, _v.z, rand(-0.3, 0.3), rand(-0.1, 0.5), rand(-0.3, 0.3), 0.35, 0.02, GOLDP, {
        add: 1
      });
    }
  }
  cam.fov = damp(
    cam.fov,
    (baseFov() / (g ? lerp(1, scoped() ? 1.75 : GT[g.t].zoom, s.aim) : 1)) *
      (1 + s.run * 0.06 + (P.slide > 0 ? 0.05 : 0)),
    16,
    dt
  );
  cam.updateProjectionMatrix();
}
const baseFov = () => (W < Hh ? 88 : OPT.fov);
let _cd = 9,
  _cdT = 0;
function camDist() {
  if (--_cdT < 0) {
    _cdT = 4;
    const d = cam.getWorldDirection(new V3()),
      a = rayCol(cam.position.x, cam.position.y, cam.position.z, d.x, d.y, d.z, 2, 'so');
    _cd = a < 0 ? 9 : a;
  }
  return _cd;
}
/* ---------- shooting ---------- */
function camDir(sp = 0) {
  const d = cam.getWorldDirection(new V3());
  if (sp) {
    const a = rand(TAU),
      r = sp * Math.sqrt(Math.random()),
      x = new V3().setFromMatrixColumn(cam.matrixWorld, 0),
      y = new V3().setFromMatrixColumn(cam.matrixWorld, 1);
    d.addScaledVector(x, Math.cos(a) * r)
      .addScaledVector(y, Math.sin(a) * r)
      .normalize();
  }
  return d;
}
function assist(d) {
  if (!(inp.touch || inp.pad)) return d;
  let b = null,
    bd = inp.touch ? 0.09 : 0.06;
  for (const e of E) {
    if (e.dead || e.under) continue;
    const v = new V3(e.p.x, e.p.y + (e.fly || 0) + 1.15 * e.s, e.p.z).sub(cam.position),
      l = v.length();
    if (l > 60) continue;
    v.multiplyScalar(1 / l);
    const a = v.angleTo(d);
    if (a < bd) {
      bd = a;
      b = v;
    }
  }
  return b ? d.lerp(b, 0.8).normalize() : d;
}
function fire() {
  const g = gun();
  if (!g || P.cl || VS_.cool > 0 || VS_.rel > 0 || SUN.held || VS_.dig > 0 || VS_.swap > 0.3) return;
  if (g.mag > 0) P.shotT = TIME;
  const t = GT[g.t];
  if (g.mag <= 0) {
    SFX.dry();
    VS_.cool = 0.25;
    reload();
    return;
  }
  const last = g.mag === 1;
  g.mag--;
  VS_.cool = 1 / (t.r * (1 + 0.12 * (P.om.fan || 0)));
  VS_.kick = Math.min(0.16, VS_.kick + t.kick);
  P.pitch += t.kick * 0.32 * (inp.aim ? 0.7 : 1);
  P.yaw += rand(-0.3, 0.3) * t.kick * 0.35;
  shake = Math.max(shake, t.kick * 2.2);
  SFX.gun(g.t);
  P.shot = (P.shot || 0) + 1;
  P.rc = (P.rc || 0) + t.kick * 0.32 * (inp.aim ? 0.7 : 1) * 0.72;
  shotFx(g.t);
  cam.updateMatrixWorld();
  mzl0.getWorldPosition(_v);
  const m = _v.clone();
  flash(m, 26);
  const fd = camDir();
  for (let i = 0; i < 5; i++)
    part(
      m.x,
      m.y,
      m.z,
      fd.x * rand(5, 12) + rand(-1.4, 1.4),
      fd.y * 8 + rand(-1, 1.6),
      fd.z * rand(5, 12) + rand(-1.4, 1.4),
      rand(0.06, 0.16),
      0.016,
      [8, 5, 1.8],
      { add: 1, g: 4 }
    );
  for (let i = 0; i < 4; i++)
    part(
      m.x,
      m.y,
      m.z,
      fd.x * rand(1, 3) + rand(-0.3, 0.3),
      rand(0.2, 0.8),
      fd.z * rand(1, 3) + rand(-0.3, 0.3),
      0.7,
      0.09,
      [0.5, 0.45, 0.4],
      { d: 3, a: 0.28, gr: 3 }
    );
  const sp = t.sp * lerp(1, 0.35, VS_.aim) * (1 + Math.hypot(P.v.x, P.v.z) * 0.05),
    n = t.pel || 1,
    D =
      gunD(g) * (1 + 0.1 * (P.om.powder || 0)) * (P.om.widow && TIME - P.lastHit < 4 ? 1.6 : 1) * giftMul(g),
    hitM = new Map();
  const base = assist(camDir());
  for (let i = 0; i < n; i++) {
    const d = n > 1 || sp ? camDirFrom(base, sp) : base;
    trace(cam.position.clone(), d, g, D, t, m, hitM, last);
  }
  for (const [e, h] of hitM) onHit(e, h, g, D * n);
  if (g.a.includes('hornet') && P.shot % 4 === 0)
    for (let i = 0; i < 3; i++)
      shoot(m, camDirFrom(base, 0.35).multiplyScalar(17), {
        from: 'P',
        dmg: D * (t.pel || 1) * 0.45,
        home: 1,
        col: [5, 3.6, 0.6],
        r: 0.045,
        len: 2.5,
        life: 3,
        trail: 1,
        gun: null
      });
  if (g.t === 'flintlock') {
    for (let i = 0; i < 26; i++)
      part(
        m.x,
        m.y,
        m.z,
        fd.x * rand(1, 7) + rand(-0.6, 0.6),
        fd.y * 4 + rand(-0.2, 0.9),
        fd.z * rand(1, 7) + rand(-0.6, 0.6),
        rand(1.4, 3.2),
        rand(0.16, 0.34),
        [0.62, 0.6, 0.56],
        { d: 2.6, a: 0.42, gr: 3.4 }
      );
    P.v.x -= fd.x * 2.2;
    P.v.z -= fd.z * 2.2;
  }
  noise_(P.p, g.t === 'longrifle' || g.t === 'flintlock' || g.t === 'shotgun' ? 42 : 30);
  if (g.mag === 0)
    setTimeout(() => {
      if (gun() === g && g.mag === 0 && !VS_.rel) reload();
    }, 260);
}
const ps_ = () => P.shade || SUN.night > 0.5;
function camDirFrom(b, sp) {
  const x = new V3().setFromMatrixColumn(cam.matrixWorld, 0),
    y = new V3().setFromMatrixColumn(cam.matrixWorld, 1),
    a = rand(TAU),
    r = sp * Math.sqrt(Math.random());
  return b
    .clone()
    .addScaledVector(x, Math.cos(a) * r)
    .addScaledVector(y, Math.sin(a) * r)
    .normalize();
}
function trace(o, d, g, D, t, m, hitM, last) {
  const h = ray(o, d, 240),
    mx = h ? h.t : 240;
  let hs = [];
  for (const e of E) {
    const x = hitE(e, o, d, mx);
    if (x) hs.push([x, e]);
  }
  hs.sort((a, b) => a[0].t - b[0].t);
  let end = o.clone().addScaledVector(d, mx),
    stop = false;
  if (BOSS)
    for (const s of TGT)
      if (s.on && (s.k === 'lamp') === (BOSS.t === 'tallow'))
        for (const p of [s.p, s.p2])
          if (p) {
            const v = p.clone().sub(o),
              k = v.dot(d);
            if (k > 0 && k < mx + 1.2 && v.addScaledVector(d, -k).length() < s.r) {
              hitTgt(s, D);
              end = p.clone();
              hs = [];
              stop = true;
              break;
            }
          }
  for (const s of SEALS)
    if (s.hp > 0) {
      const v = s.p.clone().sub(o),
        k = v.dot(d);
      if (k > 0 && k < mx + 3 && v.addScaledVector(d, -k).length() < 1.6) {
        s.hp -= D;
        HM = 1;
        HMk = 1;
        dmgNum(s.p, D);
        SFX.tink();
        burst(s.p, 8, 5, 0.5, 0.12, GOLDP, { add: 1, g: 8 });
        if (s.hp <= 0) {
          scene.remove(s.m);
          SFX.boom(s.p);
          burst(s.p, 60, 10, 1.2, 0.2, GOLDP, { add: 1, g: 9 });
          SFX.clang();
        }
        end = s.p.clone();
        hs = [];
        stop = true;
        break;
      }
    }
  {
    const lim = hs[0] ? hs[0][0].t : mx,
      cr = CRY.length && UG ? hitCry(o, d, lim) : null;
    if (cr && !stop) {
      breakCry(cr);
      HM = 1;
      HMk = 1;
      end = new V3(cr.x, cr.y, cr.z);
      hs = [];
      stop = true;
    } else if (
      !stop &&
      (() => {
        const q = hitSht(o, d, lim) || bkRay(o, d, lim);
        if (!q) return false;
        q.s.hit(D);
        end = o.clone().addScaledVector(d, q.t);
        hs = [];
        stop = true;
        return true;
      })()
    ) {
    } else if (!stop) {
      const f = traceF(o, d, lim);
      if (f) {
        const at = o.clone().addScaledVector(d, f.t);
        hitF(f, D * (t.fall ? clamp(1.25 - f.t / 26, 0.25, 1) : 1), at);
        end = at;
        if (!g.a.includes('pierce')) {
          hs = [];
          stop = true;
        }
      }
    }
  }
  for (const [x, e] of hs) {
    const at = o.clone().addScaledVector(d, x.t);
    end = at;
    if (e.shield && !x.head) {
      const f = -(d.x * -Math.sin(e.yaw) + d.z * -Math.cos(e.yaw));
      if (f > 0.3) {
        if (e.halo) {
          if (!P.hint) {
            P.hint = 1;
            toast(
              'Your shot bounced off his mirror. Put him in shade with the sun, or get close and use the shovel.',
              9
            );
          }
          SFX.tink(e.p);
          burst(at, 6, 4, 0.3, 0.05, SPARK, { add: 1 });
          dmgNum(at, 0, 0, 1);
          const rf = d.clone().reflect(new V3(-Math.sin(e.yaw), 0, -Math.cos(e.yaw)));
          tracer(at, at.clone().addScaledVector(rf, 25), [3, 2, 1]);
        } else {
          e.sh -= D;
          dmgNum(at, D);
          SFX.tink(e.p);
          HM = 1;
          HMk = 1;
          if (e.sh <= 0) {
            e.g.remove(e.shield);
            e.shield = null;
            burst(at, 50, 7, 1, 0.1, [1.6, 2.2, 2.4], { add: 1, g: 10 });
            SFX.halo(e.p);
            SFX.glass(e.p);
            e.stun = 1.2;
          }
        }
        alertE(e, true);
        stop = true;
        break;
      }
    }
    const fo = t.fall ? clamp(1.25 - x.t / 26, 0.25, 1) : 1;
    dmgE(e, D * fo, {
      head: x.head,
      gun: g,
      at,
      d,
      kick: t.pel
        ? d.clone().setY(0).multiplyScalar(1.1)
        : g.t === 'longrifle' || g.t === 'flintlock'
          ? d
              .clone()
              .setY(0)
              .multiplyScalar(g.t === 'flintlock' ? 7 : 4)
          : null,
      quiet: hitM.has(e)
    });
    hitM.set(e, { at, head: x.head, d });
    burst(at, 4, 2.4, 0.4, 0.06, e.halo ? GOLDP : SPARK, { add: 1, g: 7 });
    if (!e.halo) {
      const q = e.t === 'hollow' ? BLUE : [0.3, 0.05, 0.035];
      for (let i = 0; i < 7; i++)
        part(
          at.x,
          at.y,
          at.z,
          d.x * rand(1.5, 5) + rand(-1, 1),
          d.y * 3 + rand(-0.4, 1.6),
          d.z * rand(1.5, 5) + rand(-1, 1),
          rand(0.35, 0.7),
          rand(0.03, 0.06),
          q,
          { g: 9, a: 0.95 }
        );
      part(at.x, at.y, at.z, -d.x * 0.8, 0.3, -d.z * 0.8, 0.6, 0.2, [0.46, 0.38, 0.3], {
        a: 0.42,
        gr: 2.2,
        d: 2
      });
    }
    if (x.head && e.dead && e.t !== 'hollow') {
      maskOff(e, d);
      SLOWT = Math.max(SLOWT, 0.07);
    }
    if (!g.a.includes('pierce')) {
      stop = true;
      break;
    }
  }
  if (!stop && h) {
    end = o.clone().addScaledVector(d, h.t);
    if (h.g) {
      burst(end, 6, 2.4, 0.9, 0.2, DUST, { g: 5, a: 0.7, up: 1.6, gr: 1 });
      for (let q = 0; q < 6; q++)
        part(end.x, end.y, end.z, rand(-0.5, 0.5), rand(2.4, 5), rand(-0.5, 0.5), 0.7, 0.09, DUST, {
          g: 9,
          a: 0.8,
          gr: 1.4
        });
    } else impact(end, h.n, h.c, D);
  }
  if (g.a.includes('nova') && last) explode(end.clone().addScaledVector(d, -0.3), 4.6, D * 3.2, { own: 1 });
  tracer(m, end, [4, 2.6, 1.1], 0.011);
}
function onHit(e, h, g, D) {
  giftHit(e, g);
  if (g.a.includes('cinder') && !e.dead) {
    e.burn = 2.6;
    e.bd = D * 0.13;
  }
  if (g.a.includes('lode') && !e.boss && !e.dead) {
    const v = P.p.clone().sub(e.p).setY(0).normalize();
    e.v.addScaledVector(v, 11);
  }
  if (g.a.includes('echo'))
    setTimeout(() => {
      if (!e.dead && E.includes(e)) {
        dmgE(e, D * 0.55, { at: h.at });
        burst(h.at, 10, 3, 0.5, 0.09, BLUE, { add: 1 });
        tone(330, 0.4, 0.12, 'sine', 165);
      }
    }, 480);
  if (g.a.includes('ricochet')) {
    let b = null,
      bd = 15;
    for (const q of E)
      if (q !== e && !q.dead && !q.under) {
        const d = q.p.distanceTo(e.p);
        if (d < bd) {
          bd = d;
          b = q;
        }
      }
    if (b) {
      const c = new V3(b.p.x, b.p.y + (b.fly || 0) + 1.15 * b.s, b.p.z);
      tracer(h.at, c, [2, 4, 4], 0.012, 0.14);
      dmgE(b, D * 0.7, { at: c, gun: g });
      SFX.tink(b.p);
    }
  }
}
function reload() {
  const g = gun();
  if (!g || VS_.rel > 0 || SUN.held) return;
  const t = GT[g.t];
  if (g.mag >= t.mag) return;
  if (t.ammo && P.ammo[t.ammo] <= 0) {
    if (!VS_.noA || TIME - VS_.noA > 2) {
      VS_.noA = TIME;
      toast('Out of ' + AMMO[t.ammo][0]);
      SFX.dry();
    }
    if (g.mag <= 0) {
      const i = P.guns.findIndex(q => q.mag > 0 || !GT[q.t].ammo || P.ammo[GT[q.t].ammo] > 0);
      if (i >= 0) swapTo(i);
    }
    return;
  }
  VS_.rel = VS_.relT = t.rel * Math.pow(0.78, P.om.hands || 0);
  VS_.pk = 0;
  VS_.sh = 9;
}
function updGun(dt) {
  if (DU) {
    VS_.cool = Math.max(VS_.cool, 0.4);
  }
  if (VS_.cool > 0) VS_.cool -= dt;
  if (VS_.rel > 0) {
    VS_.rel -= dt;
    if (VS_.rel <= 0) {
      VS_.rel = 0;
      const g = gun(),
        t = GT[g.t],
        n = t.mag - g.mag;
      if (t.ammo) {
        const k = Math.min(n, P.ammo[t.ammo]);
        g.mag += k;
        P.ammo[t.ammo] -= k;
      } else g.mag = t.mag;
    }
  }
  if (P.rc > 0) {
    const q = P.rc * (1 - Math.exp(-7 * dt));
    if (VS_.sh > 0.05 || 1) {
      P.rc -= q;
      P.pitch -= q;
    }
    if (P.rc < 1e-4) P.rc = 0;
  }
  const g = gun();
  if (inp.fire && g && !ov) {
    if (GT[g.t].auto || !inp.fd) {
      fire();
      inp.fd = true;
    }
  } else if (!inp.fire) inp.fd = false;
}
/* ---------- shovel ---------- */
function dig() {
  if (!P.shovel || VS_.dig > 0 || SUN.held) return;
  VS_.dig = 1;
  VS_.rel = 0;
  SFX.swing();
  const f = new V3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
  setTimeout(() => {
    if (ov) return;
    let hit = false,
      loud = false;
    for (const e of E) {
      if (e.dead || e.under) continue;
      const v = _r1.copy(e.p).sub(P.p);
      v.y = 0;
      const l = v.length();
      if (
        l < 2.9 + e.s * 0.3 &&
        v.normalize().dot(f) > 0.45 &&
        Math.abs(e.p.y - P.p.y) < 2.5 &&
        los(pc, chest(e, new V3()))
      ) {
        const o = { kick: f.clone().multiplyScalar(9), true: !e.boss, spade: 1 };
        dmgE(e, (34 + 6 * P.lv) * (P.om.reaper ? 3 : 1), o);
        hit = true;
        if (!o.hush) loud = true;
      }
    }
    for (const a of FA)
      if (
        !a.dead &&
        !a.far &&
        a !== P.ride &&
        !a.mine &&
        a.p.distanceTo(P.p) < 2.6 + a.D.r &&
        _r1.copy(a.p).sub(P.p).setY(0).normalize().dot(f) > 0.4
      ) {
        dmgA(a, 34 + 6 * P.lv);
        hit = loud = true;
      }
    for (const s of SNK)
      if (
        !s.dead &&
        s.near &&
        Math.hypot(s.x - P.p.x, s.z - P.p.z) < 2.7 &&
        (s.x - P.p.x) * f.x + (s.z - P.p.z) * f.z > 0
      ) {
        killSnake(s);
        hit = loud = true;
      }
    for (const c of CRY)
      if (c.on && Math.hypot(c.x - P.p.x, c.z - P.p.z) < 2.6) {
        breakCry(c);
        hit = loud = true;
      }
    if (bkSwing(P.p.x, P.p.z, f) || twSwing(P.p.x, P.p.z, f)) hit = loud = true;
    if (hit) {
      if (loud) SFX.clang();
      shake = Math.max(shake, 0.2);
      if (P.om.reaper) heal(12);
      return;
    }
    const M = MOUNDS.find(m => !m.done && !m.hid && Math.hypot(m.x - P.p.x, m.z - P.p.z) < 3);
    const x = M ? M.x : P.p.x + f.x * 1.3,
      z = M ? M.z : P.p.z + f.z * 1.3,
      y = H(x, z);
    if (!M && Math.abs(P.p.y - H(P.p.x, P.p.z)) > 0.15) {
      SFX.clang();
      return;
    }
    SFX.dig();
    burst(new V3(x, y + 0.2, z), 26, 3.6, 1.1, 0.2, DUST, { g: 9, a: 0.85, up: 2.6 });
    shake = Math.max(shake, 0.12);
    if (M) {
      M.n++;
      M.m.scale.y = 0.34 * (1 - M.n * 0.3);
      if (M.n >= (P.om.mole ? 2 : 3)) {
        M.done = true;
        M.g.visible = false;
        const b = M.bx;
        b.hid = false;
        b.g.visible = true;
        b.c.off = false;
        b.rise = 0.85;
        SFX.boom(b);
        tone(196, 0.8, 0.2, 'triangle', 392);
        toast('Something solid');
        P.digs++;
        gainXP(15);
      }
    } else {
      decal(new V3(x, y + 0.01, z), new V3(0, 1, 0), 0.5, 0x6a4426);
      const D = P.dl || (P.dl = []);
      if (!D.some(q => Math.hypot(q[0] - x, q[1] - z) < 7)) {
        D.push([x, z]);
        if (D.length > 30) D.shift();
        if (Math.random() < 0.24) {
          toast('A handful of buried coin');
          dropCoins(new V3(x, y + 0.3, z), 4 + P.lv * 2);
        } else if (Math.random() < 0.1) {
          dropItem('tonic', new V3(x, y + 0.4, z));
          toast('Someone hid a tonic here');
        }
      }
    }
  }, 190);
}
/* ---------- loot ---------- */
const IT = [];
let beamG,
  beamM = {},
  coinG;
function dropItem(kind, p, o = {}) {
  let m;
  if (kind === 'coin') {
    coinG =
      coinG ||
      grp(B => {
        B.cyl('gold', 0.075, 0.075, 0.018, 0, 0, 0, 0xffffff, { rx: PI / 2, seg: 22 });
        B.geo('gold', new T.TorusGeometry(0.075, 0.01, 6, 22), 0, 0, 0, 0xffffff);
      });
    m = coinG.clone();
  } else if (kind === 'ammo') {
    m = (GM.am =
      GM.am ||
      grp(B => {
        B.box('wood', 0.26, 0.15, 0.16, 0, 0.08, 0, 0x7a4a2c, { ...NC, rot: 1 });
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 2; j++)
            B.cyl('gold', 0.018, 0.018, 0.07, -0.08 + i * 0.053, 0.18, -0.03 + j * 0.06, 0xffffff);
      })).clone();
  } else if (kind === 'tonic') {
    m = (GM.to =
      GM.to ||
      grp(B => {
        B.cyl('glass', 0.055, 0.06, 0.17, 0, 0.09, 0, 0x2f8a78, { seg: 18 });
        B.cyl('glass', 0.022, 0.05, 0.05, 0, 0.2, 0, 0x2f8a78, { seg: 18 });
        B.cyl('wood', 0.022, 0.022, 0.04, 0, 0.245, 0, 0xb08a5c);
        B.cyl('bone', 0.0575, 0.061, 0.08, 0, 0.09, 0, 0xe8dcc0, { seg: 18 });
      })).clone();
  } else if (kind === 'gun') {
    const g = o.gun,
      c = C(RAR[g.rar][1]);
    m = new T.Group();
    const q = gunModel(g.t, g.rar);
    q.scale.setScalar(1.5);
    q.rotation.z = 0.15;
    q.position.y = 0.55;
    m.add(q);
    beamG = beamG || new T.CylinderGeometry(0.035, 0.12, 1, 16, 1, true).translate(0, 0.5, 0);
    const bm =
      beamM[g.rar] ||
      (beamM[g.rar] = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        uniforms: { c: { value: c } },
        vertexShader:
          'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying float y;uniform vec3 c;void main(){gl_FragColor=vec4(c*(1.-y)*(1.-y)*1.1,1.);}'
      }));
    const b = new T.Mesh(beamG, bm),
      bg = gunBeam(g.rar);
    b.scale.set(BMW[g.rar], BMH[g.rar], BMW[g.rar]);
    bg.add(b);
    m.add(bg);
    m.gun = q;
    m.bm = bg;
  } else if (kind === 'mat') m = o.mesh.clone();
  m.traverse(q => {
    if (q.isMesh) q.castShadow = kind === 'gun' ? !q.material.isShaderMaterial : false;
  });
  scene.add(m);
  const a = rand(TAU),
    s = kind === 'gun' ? rand(1, 2) : rand(1.5, 3.6),
    i = {
      kind,
      m,
      p: p.clone(),
      v: o.still ? new V3() : new V3(Math.cos(a) * s, rand(3, 5.5), Math.sin(a) * s),
      t: 0,
      ...o
    };
  IT.push(i);
  if (kind === 'gun') {
    i.use = {
      x: p.x,
      y: p.y + 0.5,
      z: p.z,
      r: 2.5,
      pr: 1,
      item: i,
      label: () => 'Take ' + i.gun.name,
      use() {
        takeGun(i);
      }
    };
    USE.push(i.use);
    if (i.gun.rar >= 3) SFX.pick(i.gun.rar);
  }
  return i;
}
const dropCoins = (p, n) => {
  const k = Math.min(9, Math.ceil(n / 4));
  for (let i = 0; i < k; i++) dropItem('coin', p, { n: Math.max(1, Math.round(n / k)) });
};
function rollR(b) {
  const w = [Math.max(4, 46 - b * 20), 34, 13 + b * 9, 4 + b * 5];
  let r = rand(w.reduce((a, b) => a + b));
  for (let i = 0; i < 4; i++) {
    r -= w[i];
    if (r < 0) return i;
  }
  return 0;
}
const rollGun = (b, lv) =>
  mkGun(
    pick([
      'revolver',
      'shotgun',
      'shotgun',
      'repeater',
      'repeater',
      'chopper',
      'chopper',
      'longrifle',
      'flintlock'
    ]),
    Math.max(1, (lv || P.lv) + (Math.random() < 0.25 ? 1 : 0)),
    rollR(b)
  );
function dropAmmo(p) {
  const own = P.guns.map(g => GT[g.t].ammo).filter(Boolean),
    k = own.length && Math.random() < 0.8 ? pick(own) : pick(Object.keys(AMMO));
  dropItem('ammo', p, { k, n: AMMO[k][1] });
}
function dropLoot(p, e) {
  dropMats(e, p);
  if (e.t === 'hollow') {
    if (Math.random() < 0.35) dropCoins(p, 3 + P.lv);
    return;
  }
  dropCoins(p, rand(3, 8) * (1 + 0.15 * e.lv) * (e.elite || e.boss ? 6 : 1) + (e.coin || 0));
  if (Math.random() < 0.5) dropAmmo(p);
  if (Math.random() < 0.08) dropItem('tonic', p);
  if (e.boss) return;
  if (e.elite) {
    dropItem('gun', p, { gun: rollGun(2.4) });
    dropAmmo(p);
    dropItem('tonic', p);
  } else if (Math.random() < 0.1) dropItem('gun', p, { gun: rollGun(0.4) });
}
function openBox(b) {
  if (b.open) return;
  b.open = true;
  SFX.creak(b);
  const p = new V3(b.x + Math.sin(b.yaw) * 0.3, b.y + 1, b.z + Math.cos(b.yaw) * 0.3),
    T_ = b.tier;
  P.opened.add(b.id);
  setTimeout(() => {
    SFX.pick(Math.min(4, T_));
    dropCoins(p, rand(8, 16) * (1 + T_) * (1 + 0.12 * P.lv));
    dropAmmo(p);
    if (T_) dropAmmo(p);
    for (let i = 0; i < 1 + T_; i++)
      dropMat(
        pick(['scrap', 'scrap', 'cloth', 'powder', 'glass', 'resin', 'wood', 'bone']),
        1 + ((Math.random() * 2) | 0),
        p
      );
    if (T_ > 1) dropMat('sun', 1, p);
    if (T_ > 1 && P.maps.length < 5 && Math.random() < 0.22) dropMap(p);
    if (Math.random() < 0.16) dropMat('bandage', 1, p);
    if (Math.random() < 0.3) dropItem('tonic', p);
    if (b.item) dropItem('gun', p, { gun: relic(b.item, P.lv + 1) });
    else if (!P.first) {
      P.first = 1;
      dropItem('gun', p, { gun: mkGun('shotgun', 1, 1) });
    } else if (Math.random() < [0.34, 0.72, 1][T_] || (P.om.mole && b.id[0] === 'm'))
      dropItem('gun', p, { gun: rollGun(T_ * 1.1) });
    gainXP(6 + 6 * T_);
  }, 260);
}
function takeGun(i) {
  const g = i.gun;
  if (g.rar > 3) for (const k in RELICS) if (RELICS[k].name === g.name) P.rel[k] = 1;
  SFX.pick(g.rar);
  USE.splice(USE.indexOf(i.use), 1);
  scene.remove(i.m);
  IT.splice(IT.indexOf(i), 1);
  const t = GT[g.t];
  if (t.ammo && !i.old) P.ammo[t.ammo] = Math.min(AMMO[t.ammo][2], P.ammo[t.ammo] + AMMO[t.ammo][1]);
  if (P.guns.length < 3) {
    P.guns.push(g);
    P.cur = P.guns.length - 1;
  } else if (slotsUsed() < P.slots) {
    P.gx.push(gun());
    toast(gun().name + ' goes in your pack (I)', 3);
    P.guns[P.cur] = g;
  } else {
    const o = gun();
    P.guns[P.cur] = g;
    dropItem('gun', new V3(P.p.x, P.p.y + 1, P.p.z), { gun: o, old: 1 });
  }
  setGun();
  save();
}
function updItems(dt, t) {
  for (let n = IT.length - 1; n >= 0; n--) {
    const i = IT[n];
    i.t += dt;
    const d = _r1.set(P.p.x, P.p.y + 0.9, P.p.z).sub(i.p),
      l = d.length();
    if (i.kind !== 'gun' && i.t > (i.hold || 0.45) && l < 4.2 && (i.kind !== 'mat' || room(i.id, i.n))) {
      i.p.addScaledVector(d, Math.min(1, dt * (14 / Math.max(0.5, l))));
      if (l < 0.75) {
        if (i.kind === 'coin') {
          P.coin += i.n * (P.om.coin ? 2 : 1);
          if (P.om.coin) heal(1.5);
          SFX.coin();
        } else if (i.kind === 'mat') {
          give(i.id, i.n);
          noiseHit(0.09, 1500, 0.16, 'bandpass', 1, 0.5, false);
        } else if (i.kind === 'ammo') {
          P.ammo[i.k] = Math.min(AMMO[i.k][2], P.ammo[i.k] + i.n);
          SFX.reload(2);
          toast('+' + i.n + ' ' + AMMO[i.k][0], 1.8);
        } else {
          if (P.tonic >= 5) heal(40);
          else P.tonic++;
          SFX.gulp();
          toast('Tonic', 1.8);
        }
        scene.remove(i.m);
        IT.splice(n, 1);
        continue;
      }
    } else if (!i.rest) {
      i.v.y -= 14 * dt;
      const o = i.p.clone();
      i.p.addScaledVector(i.v, dt);
      const h = rayCol(
        o.x,
        o.y,
        o.z,
        ...Object.values(_r2.copy(i.v).normalize()),
        i.v.length() * dt + 0.08,
        'so'
      );
      if (h >= 0) {
        if (HIT.ny > 0.5) {
          i.p.y = o.y;
          i.v.y *= -0.3;
          i.v.x *= 0.5;
          i.v.z *= 0.5;
          if (Math.abs(i.v.y) < 0.8) i.rest = 1;
        } else {
          i.p.copy(o);
          i.v.x *= -0.3;
          i.v.z *= -0.3;
        }
      }
      const g = H(i.p.x, i.p.z) + 0.07;
      if (i.p.y < g) {
        i.p.y = g;
        i.v.y *= -0.35;
        i.v.x *= 0.5;
        i.v.z *= 0.5;
        if (Math.abs(i.v.y) < 0.7) i.rest = 1;
      }
    }
    i.m.position.copy(i.p);
    if (i.kind === 'gun') {
      i.m.gun.rotation.y = t * 1.1;
      if ((i.m.bm.visible = l > 3.2)) beamT(i, t);
      if (i.rest && !i.ld) {
        i.ld = 1;
        gunLand(i.gun.rar, i.p);
      }
      i.use.x = i.p.x;
      i.use.y = i.p.y + 0.5;
      i.use.z = i.p.z;
    } else {
      i.m.rotation.y = t * 2.2 + n;
      if (i.kind === 'coin') i.m.position.y += 0.06;
    }
    if (i.t > 140 && (i.kind !== 'gun' || i.gun.rar < 2) && l > 40) {
      scene.remove(i.m);
      if (i.use) USE.splice(USE.indexOf(i.use), 1);
      IT.splice(n, 1);
    }
  }
  for (const b of BOXES)
    if (b.rise > 0) {
      b.rise -= dt * 1.1;
      b.g.position.y = b.y + 0.85 - Math.max(0, b.rise) - 0.15;
      if (Math.random() < dt * 50)
        burst(new V3(b.x, H(b.x, b.z) + 0.1, b.z), 2, 2, 0.6, 0.25, DUST, { g: 8, a: 0.7, up: 1.5 });
      if (b.rise <= 0) {
        b.y += 0.7;
      }
    }
}
/* ---------- the sun in your hand ---------- */
function updSun(dt, rdt) {
  const cap = gripMax();
  if (SUN.rest > 0) SUN.rest -= dt;
  const want = (inp.k.KeyQ || inp.sunB) && P.glove && !UG && !SUN.lock && !ov && !P.dead && mode === 'play';
  if (want && !SUN.held && P.grip > 1) {
    SUN.held = true;
    SUN.tel = SUN.el;
    SUN.taz = SUN.az;
    VS_.rel = 0;
    if (!P.moved) P.moved = 0.01;
  }
  if (SUN.held && (!want || P.grip <= 0)) {
    SUN.held = false;
    if (SUN.tel < 5 * D2R) {
      if (P.nails > 0 && (SUN.rest <= 0 || P.nails >= 3)) {
        SUN.tel = -15 * D2R;
        SUN.nightT = maxNight();
        if (!P.q.dusk) {
          P.q.dusk = 1;
          big('Nightfall', 'The first in forty years');
        }
        SFX.bell(0.8);
      } else SUN.tel = 7 * D2R;
    }
  }
  if (SUN.held) {
    P.grip -= rdt;
    const mx = inp.mx * 0.0036,
      my = inp.my * 0.003;
    SUN.taz += mx;
    SUN.tel -= my;
    P.moved += Math.abs(mx) + Math.abs(my);
    const lo = P.nails > 0 && (SUN.rest <= 0 || P.nails >= 3) ? -15 * D2R : 7 * D2R;
    if (SUN.tel < lo) {
      SUN.tel = lo;
      if (P.nails === 0 && !P.q.lo && inp.my > 4) {
        P.q.lo = 1;
        toast('The chain holds it above the horizon. Pull a nail and it will go lower.');
      }
    }
    SUN.tel = Math.min(SUN.tel, 80 * D2R);
    if (SUN.tel > -4 * D2R && SUN.el < -4 * D2R && inp.my < 0) SUN.tel = Math.max(SUN.tel, 10 * D2R);
    shake = Math.max(shake, 0.05 + Math.min(0.12, (Math.abs(mx) + Math.abs(my)) * 1.4));
  } else P.grip = Math.min(cap, P.grip + rdt * 1.9);
  if (SUN.night > 0.5 && SUN.nightT > 0 && SUN.nightT < 1e8 && !SUN.held) {
    SUN.nightT -= dt;
    if (SUN.nightT < 12 && !SUN.warn) {
      SUN.warn = 1;
      toast('The chain is hauling the sun back up');
    }
    if (SUN.nightT <= 0) {
      SUN.tel = 22 * D2R;
      SUN.rest = 20;
      SUN.warn = 0;
      SFX.bell(0.6);
      shake = 0.4;
    }
  } else if (SUN.night < 0.2) SUN.warn = 0;
  const oe = SUN.el,
    oa = SUN.az,
    k = SUN.held ? 9 : 2.2;
  SUN.el = damp(SUN.el, SUN.tel, k, rdt);
  SUN.az = damp(SUN.az, SUN.taz, k, rdt);
  const sp = (Math.abs(SUN.el - oe) + Math.abs(SUN.az - oa)) / Math.max(rdt, 1e-3);
  updSky();
  cU.sunG.value = damp(cU.sunG.value, SUN.held ? 1 : 0, 9, rdt);
  if (AC) {
    const n = AC.currentTime;
    SFX.sun.gain.setTargetAtTime(SUN.held ? 0.1 + Math.min(0.22, sp * 0.25) : 0, n, 0.08);
    SFX.sunF.frequency.setTargetAtTime(180 + Math.min(1800, sp * 1300), n, 0.06);
    SFX.choir.gain.setTargetAtTime(choirNear * 0.16 * (SUN.night > 0.5 ? 0.4 : 1), n, 0.4);
    {
      const inn = roofAt(cam.position.x, cam.position.z) > cam.position.y + 0.3;
      SFX.windF.frequency.setTargetAtTime(inn ? 520 : 9000, n, 0.35);
      SFX.nite.gain.setTargetAtTime(SUN.night > 0.4 ? (inn ? 0.03 : 0.085) : 0, n, 0.8);
    }
    SFX.wind.gain.setTargetAtTime(
      UG ? 0 : 0.4 * WX.on + 0.05 + 0.03 * SUN.night + (Math.hypot(P.p.x, P.p.z) > 300 ? 0.12 : 0),
      n,
      0.6
    );
  }
}
function lance() {
  if ((P.nails < 3 && !P.won) || P.lance > 0 || SUN.dir.y < 0.05 || SUN.held) {
    if (P.nails >= 3 && SUN.dir.y < 0.05) toast('No sun to throw');
    return;
  }
  const d = camDir(),
    h = ray(cam.position, d, 140);
  let p = h ? cam.position.clone().addScaledVector(d, h.t) : null;
  for (const e of E) {
    const x = hitE(e, cam.position, d, h ? h.t : 140);
    if (x) p = cam.position.clone().addScaledVector(d, x.t);
  }
  if (!p) return;
  P.lance = 16 * (P.om.lance ? 0.5 : 1);
  SFX.lance();
  const top = p.clone().addScaledVector(SUN.dir, 320);
  tracer(top, p, [9, 6, 2.4], 1.5, 0.7);
  tracer(top, p, [14, 12, 9], 0.5, 0.6);
  setTimeout(() => {
    explode(p, 6, 130 * (1 + 0.12 * (P.lv - 1)), { own: 1, sun: 1 });
    for (const e of E)
      if (!e.dead && e.p.distanceTo(p) < 7) {
        e.burn = 3;
        e.bd = 8 * (1 + 0.1 * P.lv);
      }
    flashF = 0.35;
  }, 130);
}
function stepT() {
  if (P.nails < 2) return null;
  const d = camDir(),
    R = P.om.step ? 44 : 30;
  let t = R;
  const a = rayCol(cam.position.x, cam.position.y, cam.position.z, d.x, d.y, d.z, R, 'so'),
    ny = HIT.ny,
    g = rayGround(cam.position.x, cam.position.y, cam.position.z, d.x, d.y, d.z, a < 0 ? R : a);
  let p = null;
  if (g >= 0) p = cam.position.clone().addScaledVector(d, g);
  else if (a >= 0) {
    p = cam.position.clone().addScaledVector(d, ny > 0.5 ? a : Math.max(0, a - 0.6));
    if (ny < 0.5) {
      const q = rayCol(p.x, p.y, p.z, 0, -1, 0, 30, 'so'),
        gy = H(p.x, p.z);
      p.y = q >= 0 ? Math.max(gy, p.y - q) : gy;
    }
  }
  if (!p) return null;
  return { p, ok: shaded(p.x, p.y + 0.25, p.z) };
}
function shadowstep() {
  if (P.nails < 2 || P.step > 0 || SUN.held) return;
  const s = stepT();
  if (!s) {
    SFX.dry();
    return;
  }
  if (!s.ok) {
    SFX.dry();
    toast('That ground is lit. Step only into shade.', 2);
    return;
  }
  const o = P.p.clone();
  burst(o.clone().setY(o.y + 1), 40, 3, 0.9, 0.4, [0.03, 0.025, 0.05], { d: 2, a: 0.9 });
  P.p.copy(s.p);
  P.p.y += 0.05;
  P.v.set(0, 0, 0);
  move(P.p, 0.36, 1.7, 0.5);
  P.step = 4;
  SFX.blink();
  flashF = 0.0;
  hurtF = 0;
  burst(P.p.clone().setY(P.p.y + 1), 30, 3, 0.7, 0.35, [0.03, 0.025, 0.05], { d: 2, a: 0.8 });
  if (P.om.step) explode(o.setY(o.y + 0.6), 4.5, 60 * (1 + 0.12 * P.lv), { own: 1 });
}
/* ---------- nails, bosses, quests ---------- */
function pullNail(n) {
  n.out = true;
  n.t = 0;
  P.nails++;
  P['n' + n.i] = 1;
  SFX.bell(1);
  SFX.growl();
  shake = 1;
  n.c.off = true;
  setTimeout(() => SFX.boom(), 500);
  const T_ = [
    ['The sun hangs looser', 'Drag it below the horizon and night will fall'],
    ['Shade lets you in', `Press ${kn('KeyV')} to step into any shadow you can see`],
    ['The sun answers you', `Press ${kn('KeyG')} to throw a lance of sunlight`]
  ][P.nails - 1];
  {
    const k = P.nails;
    cutNail(n, () => {
      big(...T_);
      if (k === 1) toast('In the dark their light goes out. But the dark has its own.', 8);
      if (k === 2) after(5, () => toast('Something is wrong in Vesper. Gus will want you.', 7));
      if (k === 3)
        after(5, () =>
          toast('The First Nail is loose, and the road north is full of them. Talk to Wick.', 8)
        );
    });
  }
  SUN.taz += 0.5;
  gainXP(120);
  save();
}
const bossStart = e => {
  if (e.fake) return;
  BOSS = e;
  clearHaz();
  resetArena(e.t);
  e.fT = 7;
  e.gap = 0.6;
  startAct(e, 'roar');
  SLOWT = 1.1;
  sabBoss(e);
  if (!P.q['bi_' + e.t]) {
    P.q['bi_' + e.t] = 1;
    cutBoss(
      e,
      { tallow: ['b1', 'b2'], vitrine: ['v1', 'v2'], marrow: ['m1', 'm2'], meridian: ['q1', 'q2'] }[e.t]
    );
  }
  big(
    e.D.n,
    {
      tallow: 'Fire, thrown by a man afraid of the dark',
      vitrine: 'Only one of her casts a shadow',
      marrow: 'He swims where the sand is hot',
      meridian: 'Nothing can hurt you in the sun'
    }[e.t]
  );
  SFX.bell(1);
  SFX.growl(0.4);
};
function bossDead(e) {
  BOSS = null;
  clearHaz();
  resetArena(e.t);
  SLOWT = 1.5;
  shake = 1;
  burst(
    new V3(e.p.x, e.p.y + 1.4 * e.s, e.p.z),
    120,
    11,
    1.8,
    0.2,
    HC[HCOL[e.t]].map(v => v * 1.6),
    { add: 1, d: 1.2 }
  );
  flash(new V3(e.p.x, e.p.y + 2, e.p.z), 220, 0xffd090, 0.6);
  SFX.bell(1);
  big(e.D.n.split(',')[0] + ' is at rest', '');
  const p = new V3(e.p.x, e.p.y + 1, e.p.z);
  for (let i = 0; i < 2; i++) dropAmmo(p);
  dropItem('tonic', p);
  dropItem('tonic', p);
  for (const q of [...E]) if (q.fake) removeE(q);
  P['k_' + e.t] = 1;
  after(1.1, () => speak({ tallow: 'b4', vitrine: 'v4', marrow: 'm4', meridian: 'q5' }[e.t]));
  if (e.t === 'meridian') after(6.5, () => speak('q6'));
  after(0.4, () => sting('s_done', 0.8));
  if (e.t === 'meridian') {
    P.stage = 9;
    SUN.lock = false;
    SUN.nightT = 1e9;
    toast('Go to the bed at the foot of the nail.', 10);
    dropItem('gun', p, { gun: relic('collection', P.lv + 1) });
    mkPage('wren', SITES.spire.x + 0.9, SITES.spire.h + 0.36, SITES.spire.z + 6.2);
    save();
    return;
  }
  dropItem('gun', p, {
    gun: relic({ tallow: 'lastlight', vitrine: 'goodbye', marrow: 'sermon' }[e.t], P.lv + 1)
  });
  const y = H(e.p.x + 1, e.p.z);
  mkPage(e.t, e.p.x + 1, y, e.p.z);
  for (const n of NAILS) if ({ tallow: 0, vitrine: 1, marrow: 2 }[e.t] === n.i) n.ready = true;
  save();
}
function questKill(e) {
  if (e.nem) {
    toast('You take back what is yours: ' + (e.coin || 0) + ' coin');
    if (NEM === e) NEM = null;
  }
  if (e.elite && !e.nem && e.grp && e.grp.nb) {
    P['e_' + e.grp.id] = 1;
    omens++;
    toast(e.name + ' is at rest. An omen for your trouble.', 5);
  } else if (e.elite && !e.nem && e.grp && e.grp.el) {
    P.bounty++;
    P['e_' + e.grp.id] = 1;
    toast(e.name + " is struck off the sheriff's list (" + P.bounty + ' of 4)', 6);
  }
}
function takePage(pg) {
  pg.got = true;
  pg.m.visible = false;
  SFX.page();
  if (!P.pages.includes(pg.id)) {
    P.pages.push(pg.id);
    gainXP(18);
  }
  if (pg.id === 'smith1' && P.stage < 3) P.stage = 3;
  if (pg.id === 'ruth1' && P.stage < 4) P.stage = 4;
  showNote(pg.id);
  save();
}
/* cult camps */
const GR = [];
// goes up with every step of the story. A cleared camp stays empty until it does
const storyStep = () =>
  P.stage + P.nails + [P.q.free, P.q.siege, P.q.train, P.won].reduce((a, v) => a + (v ? 1 : 0), 0);
const G = (id, x, z, ts, o = {}) => GR.push({ id, x, z, ts, left: 0, up: false, cd: 0, R: o.R || 95, ...o });
function groups() {
  G('cem', 13, -54, ['acolyte', 'acolyte', 'acolyte'], { r: 2.6, once: 1, lv: 1, R: 60 });
  const T2 = () => P.stage >= 2;
  G('st1', 0, 30, ['acolyte', 'acolyte', 'vigil'], { r: 5, need: T2, R: 70, once: 1 });
  G('st2', -2, -10, ['vigil', 'acolyte', 'acolyte'], { r: 5, need: T2, R: 70, once: 1 });
  const T3 = () => P.stage >= 2 && !P.q.free;
  G('st3', 36, 34, ['acolyte', 'martyr'], { r: 4, need: T3, R: 60 });
  G('st4', -40, 28, ['vigil', 'acolyte'], { r: 4, lv: 2, need: T3, R: 60 });
  G('ch', 0, -40, ['choir', 'acolyte'], { r: 3, lv: 2, need: () => P.stage >= 4 && !P.q.free, R: 60 });
  G('ra', -184, 18, ['vigil', 'acolyte', 'acolyte', 'martyr', 'vigil'], { r: 9, lv: 3 });
  G('rb', -212, -4, ['martyr', 'martyr', 'acolyte', 'choir'], { r: 9, lv: 3 });
  G('rB', -197, 50, ['tallow'], { r: 1, boss: 1, lv: 3 });
  G('ga', 186, -22, ['glass', 'acolyte', 'vigil', 'acolyte'], { r: 8, lv: 4 });
  G('gb', 222, -54, ['glass', 'vigil', 'choir', 'acolyte', 'glass'], { r: 9, lv: 4 });
  G('gB', 208, -22, ['vitrine'], { r: 1, boss: 1, lv: 5 });
  G('ba', 40, 186, ['acolyte', 'martyr', 'vigil', 'acolyte', 'vigil'], { r: 8, lv: 5 });
  G('bb', 30, 222, ['choir', 'glass', 'acolyte', 'martyr', 'acolyte'], { r: 9, lv: 5 });
  G('bB', 40, 250, ['marrow'], { r: 1, boss: 1, lv: 6 });
  G('sa', 0, -226, ['glass', 'vigil', 'vigil', 'acolyte', 'martyr', 'martyr'], { r: 12, lv: 7 });
  G('sb', 14, -238, ['choir', 'glass', 'glass', 'acolyte', 'acolyte', 'vigil'], { r: 12, lv: 7 });
  G('sB', 0, -250, ['meridian'], { r: 1, boss: 1, lv: 8, need: () => P.nails >= 3 && !P.k_meridian });
  G('e1', -108, 154, ['acolyte', 'martyr', 'vigil', 'acolyte'], {
    r: 8,
    lv: 3,
    el: 'Brother Halm, the Gold Collector'
  });
  G('e2', 140, 122, ['vigil', 'vigil', 'acolyte', 'martyr'], {
    r: 6,
    lv: 4,
    el: 'Sister Oriel, the Last to Turn Back'
  });
  G('e3', 128, -160, ['acolyte', 'glass', 'vigil', 'acolyte'], { r: 8, lv: 5, el: 'The Kind Hangman' });
  G('e4', -135, -134, ['choir', 'martyr', 'martyr', 'glass'], {
    r: 7,
    lv: 4,
    el: 'Father Lumen, who Fills the Font'
  });
  G('mi', 250, 112, ['vigil', 'acolyte', 'martyr'], { r: 6, lv: 4 });
  G('sh', -254, 164, ['acolyte', 'vigil', 'glass', 'acolyte'], { r: 7, lv: 4 });
  G('ob', -250, -106, ['glass', 'choir', 'acolyte'], { r: 5, lv: 5 });
  G('cs', -206, -198, ['acolyte', 'martyr', 'acolyte'], { r: 5, lv: 4 });
  G('u1', MX - 20, -32, ['acolyte', 'vigil', 'martyr'], { r: 4, lv: 4, near: 1, R: 33 });
  G('u2', MX + 1, -66, ['vigil', 'acolyte', 'acolyte', 'choir'], {
    r: 7,
    lv: 5,
    near: 1,
    R: 36,
    nb: 1,
    el: 'Harlan, who Stayed Down'
  });
  G('u3', MX + 28, -56, ['glass', 'acolyte'], { r: 3, lv: 5, near: 1, R: 24 });
  G('c1', CX_, 1, ['acolyte', 'choir', 'acolyte', 'martyr'], { r: 1.6, lv: 4, near: 1, R: 60 });
  G('c2', CX_ - 6.8, -3.4, ['vigil', 'acolyte'], {
    r: 3,
    lv: 5,
    near: 1,
    R: 60,
    nb: 1,
    el: 'Brother Osk, at the Crank'
  });
  const R = rng(31);
  for (let i = 0; i < 9; i++) {
    let x,
      z,
      n = 0;
    do {
      const a = R() * TAU,
        d = 100 + R() * 170;
      x = Math.cos(a) * d;
      z = Math.sin(a) * d;
    } while (
      n++ < 200 &&
      (SL.some(s => Math.hypot(x - s.x, z - s.z) < s.r + 20) ||
        grad(x, z, 4) > 0.4 ||
        arrD(x, z)[0] < 18 ||
        wayD(x, z) < 4 ||
        MESA.some(m => Math.hypot(m.x - x, m.z - z) < 44))
    );
    const s = [
      ['acolyte', 'acolyte', 'vigil'],
      ['martyr', 'martyr', 'acolyte'],
      ['vigil', 'vigil'],
      ['glass', 'acolyte'],
      ['choir', 'acolyte', 'vigil']
    ][i % 5];
    G('w' + i, x, z, s, { r: 4, lv: 2 + (i % 5) });
  }
  G('hp', 94, -95, ['vigil', 'vigil', 'acolyte'], { r: 6, lv: 2, R: 80 });
  G('ha', -74, -132, ['martyr', 'choir', 'vigil', 'martyr'], { r: 7, lv: 3, R: 80 });
  G('ht', 178, 58, ['vigil', 'glass', 'acolyte', 'vigil'], { r: 6, lv: 4, R: 80 });
  G('hh', -160, 232, ['vigil', 'acolyte', 'acolyte'], { r: 5, lv: 4, R: 80 });
  G('proc', 0, 40, ['acolyte', 'vigil', 'choir', 'acolyte', 'glass'], {
    r: 2,
    lv: 3,
    need: () => P.stage >= 4,
    proc: { x: -6, z: 84, t: 0, leg: 1 }
  });
}
let relq;
const PATH = [
  [-6, 84],
  [38, 96],
  [78, 62],
  [92, 8],
  [78, -44],
  [30, -92],
  [-26, -94],
  [-72, -74],
  [-94, -30],
  [-78, 30],
  [-52, 78]
];
function updGroups(dt) {
  if (TRN || CUT) return;
  for (const g of GR) {
    if (SG_ && Math.hypot(g.x, g.z) < 140) continue;
    if (g.proc) {
      const q = g.proc,
        a = PATH[(q.leg + 1) % PATH.length],
        dx = a[0] - q.x,
        dz = a[1] - q.z,
        l = Math.hypot(dx, dz);
      const fight = E.some(e => e.grp === g && !e.dead && e.st !== 'idle');
      if (!fight && (!g.up || g.left > 0)) {
        q.x += (dx / l) * 1.7 * dt;
        q.z += (dz / l) * 1.7 * dt;
      }
      if (l < 3) q.leg = (q.leg + 1) % PATH.length;
      g.x = q.x;
      g.z = q.z;
      if (relq) relq.visible = g.up;
      if (g.up && relq) {
        relq.position.set(q.x, H(q.x, q.z) + (g.left > 0 ? 0.95 + Math.sin(TIME * 4) * 0.03 : 0.05), q.z);
        relq.rotation.y = Math.atan2(dx, dz);
      }
      if (g.up && g.left <= 0 && !g.paid) {
        g.paid = 1;
        toast('The reliquary falls open');
        SFX.boom(q);
        const p = new V3(q.x, H(q.x, q.z) + 1.4, q.z);
        dropCoins(p, 60 + 12 * P.lv);
        dropItem('gun', p, { gun: rollGun(2.6) });
        dropItem('gun', p, { gun: rollGun(1.5) });
        dropItem('tonic', p);
        dropAmmo(p);
      }
    }
    const d = Math.hypot(g.x - P.p.x, g.z - P.p.z);
    if (!g.up) {
      g.cd -= dt;
      if (d > g.R) g.here = false;
      // back in a camp that is still empty counts as standing in it
      else if (P.q['cg_' + g.id] === storyStep()) g.here = true;
      if (
        !g.here &&
        P.q['cg_' + g.id] !== storyStep() &&
        d < g.R &&
        (d > 34 || g.once || g.boss || g.near) &&
        g.cd <= 0 &&
        !(g.boss && P['k_' + g.ts[0]]) &&
        !(g.once && P['o_' + g.id]) &&
        (!g.need || g.need()) &&
        E.length < 26 &&
        (HAUL.done || !(g.boss || g.el))
      ) {
        g.up = true;
        g.left = 0;
        g.paid = 0;
        const el = g.el && !P['e_' + g.id];
        const ts = el ? [...g.ts, pick(['vigil', 'acolyte'])] : g.ts;
        ts.forEach((t, i) => {
          const a = (i / ts.length) * TAU + 0.4,
            r = g.boss ? 0 : g.r * (0.55 + 0.45 * hsh(i, g.x | 0));
          const e = spawn(t, g.x + Math.cos(a) * r, g.z + Math.sin(a) * r, {
            grp: g,
            lv: Math.max(g.lv || 1, Math.min(P.lv, (g.lv || 1) + 5)),
            elite: el && i === ts.length - 1 ? g.el : null
          });
          if (g.proc) e.off = new V3(Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6);
          g.left++;
          move(e.p, 0.4, 1.7, 0.6);
          e.p.y = H(e.p.x, e.p.z);
          e.home.copy(e.p);
          e.lk.copy(e.p);
        });
      }
    } else if (g.left <= 0) {
      g.up = false;
      g.cd = g.proc ? 300 : 0;
      if (g.once) P['o_' + g.id] = 1;
      else if (!g.proc && !g.boss) {
        P.q['cg_' + g.id] = storyStep();
        g.here = true; // and never while you stand in it
        if (!P.q.cgt) {
          P.q.cgt = 1;
          toast('Nobody left here. They will not come back until something changes.', 6);
        }
      }
    } else if (d > g.R + 70 && !g.boss && !g.proc) {
      for (const e of [...E]) if (e.grp === g && !e.nem) removeE(e);
      g.up = false;
      g.cd = 0;
      g.left = 0;
    } else if (g.proc && d > 190) {
      for (const e of [...E]) if (e.grp === g) removeE(e);
      g.up = false;
      g.cd = 0;
      g.left = 0;
    } else if (g.boss && d > 120) {
      for (const e of [...E]) if (e.grp === g || e.fake) removeE(e);
      if (BOSS && BOSS.grp === g) BOSS = null;
      g.up = false;
      g.left = 0;
      if (SUN.lock) {
        SUN.lock = false;
        SUN.tel = SUN0.el;
        for (const s of SEALS) scene.remove(s.m);
        SEALS.length = 0;
      }
    }
  }
  if (
    !P.q.snh &&
    P.crouch &&
    P.stage >= 2 &&
    SUN.dir.y > 0 &&
    E.some(e => e.st === 'idle' && e.p.distanceTo(P.p) < 30)
  ) {
    P.q.snh = 1;
    toast('They pray facing the sun. Come up along their shadows.', 6);
  }
  // hollows, only in the dark and only away from the town's own dead
  if (SUN.night > 0.7 && !UG && Math.hypot(P.p.x, P.p.z) > 96 && !BOSS) {
    hT -= dt;
    if (hT < 0) {
      hT = rand(4, 8);
      if (E.filter(e => e.t === 'hollow' && !e.dead).length < 5) {
        const a = rand(TAU),
          x = P.p.x + Math.cos(a) * 24,
          z = P.p.z + Math.sin(a) * 24;
        const e = spawn('hollow', x, z, { lv: P.lv });
        e.st = 'fight';
        e.aw = 1;
        e.lk.copy(P.p);
        burst(new V3(x, H(x, z) + 0.2, z), 30, 4, 1.2, 0.6, DUST, { up: 3, g: 6, a: 0.7 });
        SFX.growl(0.15);
        if (!P.q.hol) {
          P.q.hol = 1;
          toast('Hollows. Bring the sun up and they burn.', 7);
        }
      }
    }
  }
}
let hT = 6;
/* shadow puzzles */
const PUZ = [
  { k: 'steeple', az: 200, el: 33, item: 'queen' },
  { k: 'tower', az: 90, el: 25, item: 'waltz' },
  { k: 'mill', az: 225, el: 30, item: 'sunset' },
  { k: 'baptist', az: 0, el: 21, item: 'goodbye' }
];
function puzzles() {
  for (const p of PUZ) {
    const s = SHADOWP.find(q => q.k === p.k),
      d = dirOf(p.az * D2R, p.el * D2R, new V3());
    p.tip = s.tip;
    const t = rayGround(s.tip.x, s.tip.y, s.tip.z, -d.x, -d.y, -d.z, 160);
    p.x = s.tip.x - d.x * t;
    p.z = s.tip.z - d.z * t;
    p.M = mkMound(p.x, p.z, {
      id: 'p_' + p.k,
      hid: 1,
      tier: 2,
      item: p.item,
      cross: false,
      a: 0,
      kind: p.k === 'steeple' ? 'coffin' : 'chest'
    });
  }
  const R = rng(99);
  let n = 0,
    g = 0;
  while (n < 17 && g++ < 900) {
    const a = R() * TAU,
      d = 70 + R() * 235,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d;
    if (
      SL.some(s => Math.hypot(x - s.x, z - s.z) < s.r * 0.8) ||
      Math.abs(H(x + 1.5, z) - H(x - 1.5, z)) + Math.abs(H(x, z + 1.5) - H(x, z - 1.5)) > 1.1 ||
      MOUNDS.some(m => Math.hypot(m.x - x, m.z - z) < 38) ||
      rayCol(x, H(x, z) + 30, z, 0, -1, 0, 40, 'so') >= 0
    )
      continue;
    mkMound(x, z, { id: 'd' + n, tier: n % 3 === 0 ? 2 : 1, kind: n % 4 === 3 ? 'coffin' : 'chest' });
    n++;
  }
  mkMound(38, -70, { id: 'dt', tier: 1 });
  mkMound(-30, 44, { id: 'du', tier: 1 });
}
function updPuz(dt) {
  pzT -= dt;
  if (pzT > 0 || SUN.night > 0.4) return;
  pzT = 0.2;
  for (const p of PUZ) {
    if (!p.M.hid || p.M.done) continue;
    const v = _r1
        .copy(p.tip)
        .sub(_r2.set(p.x, p.M.y, p.z))
        .normalize(),
      a = v.angleTo(SUN.dir),
      near = Math.hypot(p.x - P.p.x, p.z - P.p.z) < 75;
    if (near && a < 0.16)
      for (let i = 0; i < 6; i++) {
        const q = rand(TAU),
          r = 1 + a * 30;
        part(p.x + Math.cos(q) * r, p.M.y + 0.1, p.z + Math.sin(q) * r, 0, 0.8, 0, 0.9, 0.12, GOLDP, {
          add: 1
        });
      }
    if (near && a < 0.062) {
      p.M.hid = false;
      p.M.g.visible = true;
      SFX.bell(0.5);
      SFX.pick(3);
      toast('The shadow has found something. Dig where it points.', 7);
      burst(new V3(p.x, p.M.y + 0.3, p.z), 60, 4, 2, 0.14, GOLDP, { add: 1, up: 2 });
    }
  }
}
let pzT = 0;
/* ghosts of Vesper */
const GH = [],
  WAN = [],
  MARB = [];
function ghosts() {
  const s = SITES.town;
  const add = (id, n, p, yaw, h, k, use) => {
    const g = mkFolk(id);
    g.position.set(p[0], p[1], p[2]);
    g.rotation.y = yaw;
    const q = { id, g, x: p[0], y: p[1], z: p[2] };
    GH.push(q);
    USE.push({
      x: p[0],
      y: p[1] + 1.3,
      z: p[2],
      r: 4,
      pr: 2,
      label: () => (SUN.night > 0.5 ? 'Talk to ' + n : null),
      use() {
        if (msTalk(id, n)) return;
        const j = msJob(id);
        if (j.length && P.q['gj_' + id]) {
          P.q['gj_' + id] = 0;
          msAsk(j[0]);
          return;
        }
        P.q['gj_' + id] = 1;
        use(n);
      }
    });
  };
  add('odile', 'Odile', GHOSTPOS.odile, -PI / 2, 0, 1, n =>
    say(
      n,
      P.q.od
        ? ['Evening. I never get tired of saying that.']
        : [
            'Look at that. A customer, and a window with nothing in it but dark.',
            'I have been wanting to say this for forty years. First round is on the house.'
          ],
      () => {
        if (!P.q.od) {
          P.q.od = 1;
          P.tonic = Math.min(5, P.tonic + 2);
          SFX.gulp();
        }
        shop();
      }
    )
  );
  add('cobb', 'Sheriff Cobb', GHOSTPOS.cobb, PI / 2, 1, 0, n => {
    if (P.q.cobb === 2) return say(n, ['Nothing left on the list but her.']);
    if (P.bounty >= 4) {
      P.q.cobb = 2;
      return say(
        n,
        [
          'All four. I would shake your hand if I had the one.',
          'This was going to be my retirement. Take it.'
        ],
        () => {
          dropItem('gun', new V3(P.p.x, P.p.y + 1.4, P.p.z), { gun: relic('collection', P.lv + 2) });
          dropCoins(P.p.clone().setY(P.p.y + 1.4), 160);
          gainXP(200);
        }
      );
    }
    P.q.cobb = 1;
    say(n, [
      'Four names on my warrant sheet besides hers. The Collector at the Anselm place, south-west. The one who minds the last wagons, south-east. The hangman, north-east. And Lumen, out at the dry font, north-west.',
      'You strike them off, I have something in the drawer for you. ' + P.bounty + ' of 4 so far.'
    ]);
  });
  add('ruth', 'Ruth Calloway', GHOSTPOS.ruth, PI / 2, 0, 1, n => {
    const k = P.pages.length;
    if (P.q.ruth === 2) return say(n, ['It is a good story now. It has an end in it.']);
    if (k >= 14) {
      P.q.ruth = 2;
      return say(
        n,
        [k + ' pages. That is near enough to a history.', 'Someone ought to be paid for this. Here.'],
        () => {
          omens++;
          gainXP(150);
          dropItem('gun', new V3(P.p.x, P.p.y + 1.4, P.p.z), { gun: relic('queen', P.lv + 1) });
        }
      );
    }
    P.q.ruth = 1;
    say(n, [
      'People wrote things down, near the end. It was the only way to tell one minute from the next.',
      'Bring me fourteen pages and I will make it worth the walk. You have ' + k + '.'
    ]);
  });
  add('clara', 'Clara Anselm', [8, s.h, -45], 2.4, 0, 1, n => {
    const got = PUZ[0].M.bx.open;
    if (P.q.clara === 2) return say(n, ['He did notice. In the end he noticed.']);
    if (got) {
      P.q.clara = 2;
      return say(
        n,
        [
          'That is my ring. That is his terrible handwriting on the box.',
          'Keep the gun. I only wanted to know that he had looked up.'
        ],
        () => {
          P.max += 20;
          heal(999);
          toast("Clara's blessing: +20 health");
          gainXP(120);
        }
      );
    }
    P.q.clara = 1;
    say(n, [
      'My husband hid my ring where the steeple points. He says he wrote it in a letter, and left the letter at our farm, because he was never once practical.',
      'Stand the sun in the south, he would have said. A touch to the west, a third of the way up. Out behind the church.'
    ]);
  });
  add('pim', 'Old Pim', [-6, s.h, 47], 0.4, 1, 0, n => {
    if (P.q.pim === 2) return say(n, ['Best of three?']);
    if (P.marbles >= 5) {
      P.q.pim = 2;
      return say(
        n,
        ['Five! And not a chip on them. I told them I had lost my marbles, and they laughed.'],
        () => {
          P.om.spurs = (P.om.spurs || 0) + 1;
          P.tonic = 5;
          dropCoins(P.p.clone().setY(P.p.y + 1.4), 120);
          toast("Pim's boots: you move faster");
          gainXP(120);
        }
      );
    }
    P.q.pim = 1;
    say(n, [
      'Five glass marbles, county champions. They only shine at night, and we have been a bit short of that.',
      'I dropped them round the town. ' + P.marbles + ' so far. Keep them clean.'
    ]);
  });
  for (let i = 0; i < 7; i++) {
    const g = mkFolk(['tom', 'woman', 'man', 'ruth', 'pim', 'clara', 'tom'][i]);
    g.scale.setScalar(rand(0.94, 1.05));
    WAN.push({ g, x: rand(-7, 7), z: rand(-40, 60), d: i % 2 ? 1 : -1, s: rand(0.5, 0.9) });
  }
  const mg = new T.SphereGeometry(0.09, 20, 14);
  [
    [-9.5, 2.12, 33],
    [26, 2.12, 13],
    [-30, 2.12, -22],
    [13.4, 2.12, -17],
    [3.2, 3.05, -33.2]
  ].forEach((p, i) => {
    const m = new T.Mesh(
      mg,
      new T.MeshBasicMaterial({
        color: new T.Color(
          ...[
            [0.5, 3, 3.4],
            [3.4, 1, 2],
            [1, 3, 1.2],
            [3.4, 2.2, 0.6],
            [1.6, 1.2, 4]
          ][i]
        )
      })
    );
    m.position.set(...p);
    m.visible = false;
    scene.add(m);
    MARB.push({ m, i });
  });
}
function updGhosts(dt, t) {
  const o = SUN.night;
  gU.o.value = o;
  gU.t.value = t;
  const near = Math.hypot(P.p.x, P.p.z) < 130,
    v = o > 0.02 && near;
  for (const q of GH) {
    q.g.visible = v;
    if (v) {
      const a = Math.atan2(P.p.x - q.x, P.p.z - q.z) + PI;
      if (Math.hypot(P.p.x - q.x, P.p.z - q.z) < 7) {
        const d = ((((a - q.g.rotation.y + PI) % TAU) + TAU) % TAU) - PI;
        q.g.rotation.y += d * Math.min(1, dt * 3);
      }
      q.g.position.y = q.y + Math.sin(t * 1.2 + q.x) * 0.03;
      gStep(q.g, 0, dt, ov === 'say' && Math.hypot(P.p.x - q.x, P.p.z - q.z) < 5);
    }
  }
  for (const w of WAN) {
    w.g.visible = v;
    if (v) {
      w.z += w.d * w.s * dt;
      if (w.z > 66 || w.z < -44) w.d *= -1;
      w.g.position.set(w.x + Math.sin(w.z * 0.2) * 1.2, 2 + Math.sin(t + w.x) * 0.05, w.z);
      w.g.rotation.y = w.d > 0 ? PI : 0;
      gStep(w.g, w.s, dt);
    }
  }
  for (const m of MARB) {
    const got = P['mb' + m.i];
    m.m.visible = v && !got;
    if (m.m.visible) {
      if (Math.random() < dt * 5)
        part(
          m.m.position.x,
          m.m.position.y,
          m.m.position.z,
          rand(-0.2, 0.2),
          rand(0.3, 0.9),
          rand(-0.2, 0.2),
          1.4,
          0.07,
          [m.m.material.color.r, m.m.material.color.g, m.m.material.color.b],
          { add: 1 }
        );
      if (
        _r1
          .copy(P.p)
          .setY(P.p.y + 0.8)
          .distanceTo(m.m.position) < 1.7
      ) {
        P['mb' + m.i] = 1;
        P.marbles++;
        SFX.pick(2);
        toast('Marble ' + P.marbles + ' of 5');
      }
    }
  }
  MAT.win.opacity = o * 0.55;
  MAT.win.color.setRGB(0.5 * o, 1.6 * o, 1.7 * o);
}
/* the long thing past the last dunes */
let wyrm,
  wy = 0;
function mkWyrm() {
  wyrm = grp(B => {
    const pr = [];
    for (let i = 0; i <= 40; i++) {
      const y = i * 0.8;
      pr.push(new T.Vector2(3.6 + 0.35 * Math.sin(i * 1.9) + (i > 36 ? (i - 36) * 0.5 : 0), y));
    }
    B.geo('rock', new T.LatheGeometry(pr, 30), 0, -32, 0, 0x8a5a44, { uv: [6, 10] });
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU + r * 0.2;
        B.geo(
          'bone',
          new T.ConeGeometry(0.35, 2.6 - r * 0.5, 7),
          Math.cos(a) * (4.8 - r * 1.2),
          0.2 - r * 1.6,
          Math.sin(a) * (4.8 - r * 1.2),
          0xf0e4c8,
          { rz: Math.cos(a) * 0.7, rx: -Math.sin(a) * 0.7 }
        );
      }
  });
  wyrm.visible = false;
  scene.add(wyrm);
}
function updWyrm(dt) {
  if (UG) return;
  const r = Math.hypot(P.p.x, P.p.z);
  if (wy > 0) {
    wy += dt;
    const k = wy;
    wyrm.position.y = wyrm.userData.y - 14 + Math.min(1, k / 0.5) * 22;
    wyrm.rotation.y += dt;
    shake = 1;
    P.p.y = Math.max(P.p.y, wyrm.position.y - 1);
    P.v.set(0, 0, 0);
    if (k > 1.15) {
      wy = 0;
      wyrm.visible = false;
      const f = 290 / r;
      P.p.x *= f;
      P.p.z *= f;
      P.p.y = H(P.p.x, P.p.z) + 0.1;
      P.hp = Math.max(10, P.hp * 0.5);
      P.black = 1.6;
      big('It lets you turn back', 'Do not go past the last dunes');
    }
    return;
  }
  if (r > 322 && mode === 'play') {
    shake = Math.max(shake, ss(322, 350, r) * 0.5);
    if (Math.random() < dt * 30) {
      const a = TIME * 1.4,
        x = P.p.x + Math.cos(a) * 16,
        z = P.p.z + Math.sin(a) * 16;
      burst(new V3(x, H(x, z) + 0.4, z), 5, 4, 1.4, 1.5, DUST, { up: 4, g: 5, a: 0.7, gr: 1 });
    }
    if (!P.q.wy || TIME - P.q.wy > 25) {
      P.q.wy = TIME;
      toast('Something moves under the dunes. Turn back.');
      SFX.growl();
    }
    if (r > 350) {
      wy = 0.01;
      wyrm.visible = true;
      wyrm.userData.y = H(P.p.x, P.p.z);
      wyrm.position.set(P.p.x, wyrm.userData.y - 14, P.p.z);
      SFX.growl(1);
      SFX.boom();
    }
  }
}
/* ---------- objective ---------- */
function startItems() {
  const g = new T.Group();
  AS.g.hands.scene.children
    .filter(o => /^left_(glove|plate|cuff|rim)/.test(o.name))
    .forEach(o => {
      const c = o.clone();
      c.traverse(m => {
        if (m.isMesh) {
          m.material =
            m.material.name === 'plate'
              ? new T.MeshStandardMaterial({
                  color: 0xffb850,
                  metalness: 1,
                  roughness: 0.34,
                  envMapIntensity: 1.3
                })
              : new T.MeshStandardMaterial({ color: 0x4a2c1a, roughness: 0.7 });
          m.castShadow = true;
          if (m.morphTargetInfluences) m.morphTargetInfluences[0] = 0.45;
        }
      });
      g.add(c);
    });
  g.position.set(30.25, 3.53, -63.14);
  g.rotation.set(-PI / 2 + 0.08, 0, 0.9);
  g.scale.setScalar(1.05);
  scene.add(g);
  USE.push({
    x: 30.3,
    y: 3.5,
    z: -63.1,
    r: 2.8,
    pr: 3,
    label: () => (P.glove ? null : 'Take the gauntlet'),
    use() {
      P.glove = true;
      g.visible = false;
      SFX.pick(4);
      big("The Smith's gauntlet", `Hold ${kn('KeyQ')} to take hold of the sun`);
    }
  });
  const sh = new T.Group();
  {
    const q = AS.g.rusted_spade_01.scene.clone();
    q.position.y = -0.16;
    q.traverse(m => (m.castShadow = true));
    sh.add(q);
  }
  sh.position.set(31.5, 1.95, -61.5);
  sh.rotation.set(0.12, 0.4, 0.1);
  scene.add(sh);
  USE.push({
    x: 31.5,
    y: 2.8,
    z: -61.5,
    r: 2.6,
    pr: 3,
    label: () => (P.shovel ? null : 'Take the shovel'),
    use() {
      P.shovel = true;
      sh.visible = false;
      SFX.clang();
      toast(`Press ${kn('KeyF')} to dig, or to hit someone. Vultures circle over buried things.`, 8);
    }
  });
  const an = [19 - 3.2 * 0, 0];
  /* anvil */ {
    const c = Math.cos(-PI / 2),
      s = Math.sin(-PI / 2),
      lx = -0.6,
      lz = -1.8;
    USE.push({
      x: 19 + lx * c + lz * s,
      y: 3.1,
      z: 9 - lx * s + lz * c,
      r: 2.4,
      pr: 1,
      label: () => 'Work the anvil',
      use: forge
    });
  }
  USE.push({
    x: 0,
    y: SITES.spire.h + 1.2,
    z: SITES.spire.z + 6.6,
    r: 3.2,
    pr: 4,
    label: () => (P.stage === 9 && !P.won ? 'Kneel by the bed' : null),
    use: finale
  });
  start0 = () => {
    g.visible = !P.glove;
    sh.visible = !P.shovel;
  };
}
let start0;
