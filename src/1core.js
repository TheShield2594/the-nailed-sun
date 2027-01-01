'use strict';
const T = THREE,
  V3 = T.Vector3,
  PI = Math.PI,
  TAU = PI * 2,
  D2R = PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, t) => a + (b - a) * t,
  ss = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a)),
  pick = a => a[(Math.random() * a.length) | 0];
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
function rng(s) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const $ = id => document.getElementById(id);
const C = h => new T.Color(h);
/* ---------- noise ---------- */
const PERM = new Float32Array(65536);
{
  const r = rng(77);
  for (let i = 0; i < 65536; i++) PERM[i] = r();
}
const hsh = (x, y, s = 0) =>
  PERM[((Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653)) >>> 7) & 65535];
function pn(x, y, p, s) {
  let ix = Math.floor(x),
    iy = Math.floor(y),
    fx = x - ix,
    fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  let x1 = ix + 1,
    y1 = iy + 1;
  if (p) {
    ix = ((ix % p) + p) % p;
    iy = ((iy % p) + p) % p;
    x1 = ((x1 % p) + p) % p;
    y1 = ((y1 % p) + p) % p;
  }
  const a = hsh(ix, iy, s),
    b = hsh(x1, iy, s),
    c = hsh(ix, y1, s),
    d = hsh(x1, y1, s);
  return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
}
function fbm(x, y, o = 4, p = 0, s = 0) {
  let v = 0,
    a = 0.5,
    t = 0;
  for (let i = 0; i < o; i++) {
    v += a * pn(x, y, p, s + i);
    t += a;
    x *= 2;
    y *= 2;
    p *= 2;
    a *= 0.5;
  }
  return v / t;
}
/* ---------- sites + terrain ---------- */
/* h: height of the place, m: how far its edge takes to fall away, k: 1 = it stands on a cliff */
const SITES = {
  town: { x: 0, z: 0, r: 88, h: 2, m: 44, name: 'Vesper' },
  rail: { x: -205, z: 30, r: 48, h: 7, m: 34, name: 'Sorrow Junction' },
  glass: { x: 208, z: -35, r: 52, h: 9, m: 44, name: 'The Glass Orchard' },
  bone: { x: 40, z: 222, r: 40, h: -16, m: 46, name: 'Leviathan Wash' },
  spire: { x: 0, z: -262, r: 46, h: 31, m: 40, k: 1, name: 'The First Nail' },
  farm: { x: -112, z: 148, r: 22, h: -2, m: 36, name: 'Anselm Homestead' },
  wagon: { x: 140, z: 120, r: 20, h: 4, m: 36, name: 'The Last Wagons' },
  gallow: { x: 128, z: -168, r: 20, h: 33, m: 34, k: 1, name: 'Gallows Rise' },
  well: { x: -135, z: -140, r: 22, h: -6, m: 34, name: 'The Dry Baptistry' },
  oasis: { x: -70, z: 262, r: 26, h: -14, m: 40, name: 'Mercy Pool' },
  ship: { x: -255, z: 150, r: 24, h: -5, m: 40, name: 'The Patient Mercy' },
  mine: { x: 250, z: 95, r: 20, h: 20, m: 44, name: 'Lucky Thursday Mine' },
  obs: { x: -250, z: -120, r: 18, h: 46, m: 40, k: 1, name: 'The Blind Eye' },
  tobias: { x: 230, z: 190, r: 16, h: 9, m: 36, name: "Tobias's place" },
  stones: { x: 175, z: -235, r: 19, h: 38, m: 36, k: 1, name: 'The Nine Sisters' },
  chapel: { x: -210, z: -215, r: 16, h: 17, m: 40, name: 'Saint Below' }
};
const SL = Object.values(SITES);
/* flat-topped rock with nothing on it but a reason to climb: centre, radii, turn, height of the top */
const MESA = [
  { id: 'pulpit', x: 96, z: -94, a: 25, b: 17, r: 0.25, h: 25, n: 'The Pulpit' },
  { id: 'anvil', x: -76, z: -134, a: 20, b: 27, r: -0.2, h: 29, n: 'The Anvil' },
  { id: 'loaf', x: -160, z: 92, a: 18, b: 14, r: 0.3, h: 22, n: "The Widow's Loaf" },
  { id: 'table', x: 176, z: 56, a: 23, b: 17, r: -0.35, h: 31, n: "Judge's Table" },
  { id: 'hat', x: -160, z: 232, a: 20, b: 14, r: 0.1, h: 10, n: 'The Drowned Hat' }
];
/* ways up: [x,z,height] all the way along, half width */
const RAMP = [
  [2.6, [-212, -66, 9], [-205, -110, 24], [-221, -146, 36], [-250, -153, 43], [-251, -134, 46]],
  [2.6, [98, -134, 11], [96, -174, 21], [118, -203, 30], [131, -184, 33]],
  [2.6, [204, -190, 14], [213, -233, 26], [192, -266, 35], [179, -250, 38]],
  [2.2, [54, -88, 6], [58, -114, 14], [88, -124, 23], [94, -107, 25]],
  [2.2, [-34, -112, 7], [-34, -158, 18], [-66, -177, 27], [-74, -156, 29]],
  [2.2, [-134, 112, 0], [-129, 86, 8], [-150, 64, 16], [-177, 74, 20], [-168, 87, 22]],
  [2.2, [147, 92, 5], [141, 54, 16], [161, 24, 26], [183, 30, 30], [179, 44, 31]],
  [2.2, [-128, 212, -9], [-133, 248, 0], [-158, 258, 8], [-160, 242, 10]]
];
/* the line the 4:10 runs on: out of the junction, over the gorge, round behind the hills and up to the First Nail */
const TRKP = (() => {
  const K = [
      [-210.3, 56, 7.05],
      [-210.3, 30, 7.05],
      [-210.3, 0, 7.05],
      [-209.6, -22, 7.1],
      [-204, -46, 7.9],
      [-196.5, -68, 8.8],
      [-186, -100, 10.4],
      [-176, -132, 11.8],
      [-164, -164, 13.4],
      [-144, -194, 16.2],
      [-112, -217, 20.2],
      [-76, -233, 25],
      [-48, -244.5, 29.6],
      [-36, -250, 31],
      [-26, -255, 31.1]
    ],
    O = [];
  for (let i = 1; i < K.length - 2; i++) {
    const [a, b, c, d] = [K[i - 1], K[i], K[i + 1], K[i + 2]],
      n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3);
    for (let k = 0; k < n; k++) {
      const t = k / n,
        q = [0, 1, 2].map(
          j =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
        );
      O.push(q);
    }
  }
  O.push(K[K.length - 2]);
  return O;
})();
RAMP.push([2.4, ...TRKP.filter(p => p[1] > -25)], [2.4, ...TRKP.filter(p => p[1] < -65)]);
/* the two dry rivers: [x,z,bed height]. They meet in the wash. soft: places where the bank has fallen in and you can walk down */
const ARR = [
  {
    p: [
      [-345, -98, 6],
      [-270, -46, 2],
      [-205, -46, 0],
      [-152, -22, -3],
      [-116, 24, -6],
      [-99, 70, -8],
      [-62, 114, -10],
      [-14, 146, -12],
      [24, 168, -14],
      [40, 192, -16]
    ],
    w: 6,
    soft: [
      [-178, -36],
      [-84, 88],
      [-8, 148],
      [-268, -45]
    ]
  },
  {
    p: [
      [345, -140, 8],
      [262, -112, 4],
      [166, -82, 1],
      [122, -22, -3],
      [113, 42, -6],
      [86, 100, -9],
      [62, 146, -12],
      [44, 190, -16]
    ],
    w: 6,
    soft: [
      [214, -100],
      [116, 18],
      [74, 124]
    ]
  }
];
function segP(px, pz, P, h2) {
  let bd = 1e9,
    bh = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i],
      b = P[i + 1],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      t = clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz), 0, 1),
      d = Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t);
    if (d < bd) {
      bd = d;
      bh = lerp(a[2], b[2], t);
    }
  }
  h2[0] = bd;
  h2[1] = bh;
  return h2;
}
const _sp = [0, 0];
/* the side of a mesa: a sheer band, then a skirt of everything that has fallen off it */
const crag = t =>
  t >= 1 ? 0 : 1 - (0.6 * ss(0, 0.24, t) + 0.4 * Math.pow(clamp((t - 0.14) / 0.86, 0, 1), 0.62));
function rawH(x, z) {
  const wx = x + 30 * pn(x * 0.011, z * 0.011, 0, 3),
    wz = z + 30 * pn(x * 0.011 + 9, z * 0.011, 0, 4);
  let r = 1 - Math.abs(2 * pn(wx * 0.0085, wz * 0.016, 0, 1) - 1);
  r = r * r;
  let r2 = 1 - Math.abs(2 * pn(wx * 0.021 + 5, wz * 0.034, 0, 2) - 1);
  // the whole county leans: high country to the north, the old sea bed to the south
  return r * 17 + r2 * 3 + pn(x * 0.0045, z * 0.0045, 0, 6) * 15 - 10 - clamp(z, -330, 330) * 0.04;
}
const roadPts = [
  ['town', 'rail'],
  ['town', 'glass'],
  ['town', 'bone'],
  ['town', 'spire']
];
function segD(px, pz, a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    t = clamp(((px - a.x) * dx + (pz - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
  const n = (pn(t * 7, a.x * 0.1 + b.z * 0.1, 0, 8) - 0.5) * 26 * Math.sin(t * PI);
  const l = Math.hypot(dx, dz);
  return [Math.hypot(px - a.x - dx * t + (dz / l) * n, pz - a.z - dz * t - (dx / l) * n), t];
}
function roadD(x, z) {
  let m = 1e9,
    h = 0;
  for (const [a, b] of roadPts) {
    const A = SITES[a],
      B = SITES[b],
      [d, t] = segD(x, z, A, B);
    if (d < m) {
      const L = Math.hypot(A.x - B.x, A.z - B.z),
        k = clamp((t * L - A.r) / (L - A.r - B.r), 0, 1);
      m = d;
      h = lerp(A.h, B.h, k);
    }
  }
  return [m, h];
}
function arrD(x, z) {
  let d = 1e9,
    h = 0,
    w = 6,
    sf = 0;
  for (const A of ARR) {
    segP(x, z, A.p, _sp);
    if (_sp[0] < d) {
      d = _sp[0];
      h = _sp[1];
      w = A.w;
    }
    for (const q of A.soft) sf = Math.max(sf, ss(24, 7, Math.hypot(x - q[0], z - q[1])));
  }
  return [d, h, w, sf];
}
function genH(x, z) {
  let h = rawH(x, z);
  const [rd, rh] = roadD(x, z);
  h = lerp(h, rh + (h - rh) * 0.22, ss(26, 5, rd));
  const jag = (pn(x * 0.085, z * 0.085, 0, 21) - 0.5) * 9 + (pn(x * 0.23, z * 0.23, 0, 22) - 0.5) * 3;
  // canyon walls round the bone wash
  {
    const b = SITES.bone,
      dx = Math.abs(x - b.x - Math.sin(z * 0.03) * 5),
      dz = Math.abs(z - b.z);
    const w = ss(36, 48, dx) * ss(150, 86, dx) * ss(95, 60, dz);
    h = lerp(h, 11 + 9 * pn(x * 0.05, z * 0.05, 0, 9), w);
  }
  for (const s of SL) {
    const d = Math.hypot(x - s.x, z - s.z);
    if (d < s.r + s.m) {
      if (s.k && s.h > h) {
        const t = clamp((d - s.r - 2 + jag * 0.7 * ss(s.r, s.r + 6, d)) / s.m, 0, 1);
        h += (s.h - h) * (d < s.r ? 1 : crag(t));
      } else h = lerp(h, s.h, ss(s.r + s.m, s.r, d));
    }
  }
  for (const m of MESA) {
    const c = Math.cos(m.r),
      n = Math.sin(m.r),
      dx = x - m.x,
      dz = z - m.z,
      e = Math.hypot((dx * c - dz * n) / m.a, (dx * n + dz * c) / m.b),
      d = (e - 1) * Math.min(m.a, m.b) + jag;
    if (d < 30 && m.h > h)
      h += (m.h + (pn(x * 0.09, z * 0.09, 0, 23) - 0.5) * 1.3 - h) * crag(clamp(d / 30, 0, 1));
  }
  // the dry rivers cut through everything but the places themselves
  {
    const [d, bh, w, sf] = arrD(x, z);
    if (d < 46) {
      let g = 1;
      for (const s of SL)
        if (s !== SITES.bone) g = Math.min(g, ss(s.r + 3, s.r + 14, Math.hypot(x - s.x, z - s.z)));
      const mg = lerp(6.5, 30, sf),
        e = d - w + jag * 0.45 * (1 - sf);
      const bed = bh + (pn(x * 0.1, z * 0.1, 0, 24) - 0.5) * 0.9;
      if (h > bed)
        h = lerp(
          h,
          bed,
          g *
            (sf > 0.02
              ? ss(mg, 0, e)
              : 1 - ss(0, 0.72, clamp(e / mg, 0, 1)) * 0.86 - 0.14 * clamp(e / mg, 0, 1))
        );
    }
  }
  // the ways up are cut last, so nothing blocks them
  for (const R of RAMP) {
    segP(x, z, R._ || (R._ = R.slice(1)), _sp);
    const d = _sp[0];
    if (d < R[0] + 5.5) h = lerp(h, _sp[1], ss(R[0] + 5.5, R[0], d));
  }
  if (x < -10 && x > -226 && z < 64 && z > -266) {
    segP(x, z, TRKP, _sp);
    if (_sp[0] < 13) h = Math.min(h, _sp[1] - 0.02 + Math.max(0, _sp[0] - 2.6) * 1.25);
  }
  {
    const s = SITES.oasis,
      d = Math.hypot(x - s.x, z - s.z);
    if (d < 16) h -= 1.7 * ss(13.5, 6, d);
  }
  const R = Math.hypot(x, z);
  h += ss(330, 420, R) * 14;
  return h;
}
const TN = 400,
  TS = 760,
  TC = TS / TN,
  HG = new Float32Array((TN + 1) * (TN + 1));
for (let j = 0; j <= TN; j++)
  for (let i = 0; i <= TN; i++) HG[j * (TN + 1) + i] = genH(i * TC - TS / 2, j * TC - TS / 2);
function H(x, z) {
  if (x > 600) return ugFloor(x, z);
  let u = (x + TS / 2) / TC,
    v = (z + TS / 2) / TC;
  if (u < 0 || v < 0 || u >= TN || v >= TN) return genH(x, z);
  const i = u | 0,
    j = v | 0;
  u -= i;
  v -= j;
  const k = j * (TN + 1) + i,
    a = HG[k],
    b = HG[k + 1],
    c = HG[k + TN + 1],
    d = HG[k + TN + 2];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
/* ---------- renderer ---------- */
const cv = $('cv');
let R;
try {
  R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  $('load').textContent =
    'This game needs WebGL 2, which this browser has switched off. Turn on hardware acceleration and reload.';
  throw e;
}
cv.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  gfxLost();
});
R.shadowMap.enabled = true;
R.shadowMap.type = T.PCFSoftShadowMap;
R.shadowMap.autoUpdate = false;
R.toneMapping = T.NoToneMapping;
R.info.autoReset = false;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(72, 1, 0.05, 3200);
scene.add(cam);
const sunL = new T.DirectionalLight(0xffffff, 4);
scene.add(sunL, sunL.target);
sunL.castShadow = true;
const TST = location.hash.startsWith('#lowtest'),
  LOWQ = location.hash === '#lowtest';
// quality tiers: shadow size, volumetric steps, render scale cap
const QT = {
  low: { sm: 1024, fs: 1024, vol: 0, cap: 0.8, gi: 0 },
  medium: { sm: 2048, fs: 1536, vol: 12, cap: 1, gi: 1 },
  high: { sm: 3072, fs: 2048, vol: 20, cap: 1.35, gi: 1 },
  ultra: { sm: 4096, fs: 3072, vol: 32, cap: 2, gi: 1 }
};
// what to start on when nobody has chosen: phones low, tablets and built-in graphics medium, the rest high
function pickQ(d) {
  const g = (d.gpu || '').toLowerCase();
  if (/swiftshader|llvmpipe|softpipe|basic render/.test(g)) return 'low';
  if (d.touch && d.side < 620) return 'low';
  if (d.mem && d.mem <= 4) return 'low';
  if (d.touch) return 'medium';
  if (/mali|adreno|powervr|videocore/.test(g)) return 'low';
  if (/\b(hd|uhd) graphics|gma |radeon r[2-7] graphics|vega \d+ graphics/.test(g)) return 'low';
  if (
    /iris|\bxe\b|radeon\(?t?m?\)? ?(\d{3}m|graphics)|radeon vega|custom gpu|intel/.test(g) &&
    !/arc/.test(g)
  )
    return 'medium';
  return 'high';
}
const DEV = {
  gpu: '',
  touch: matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches,
  side: Math.min(screen.width || 9e3, screen.height || 9e3),
  mem: navigator.deviceMemory || 0
};
try {
  const c = R.getContext(),
    x = c.getExtension('WEBGL_debug_renderer_info');
  DEV.gpu = String(c.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : c.RENDERER) || '');
} catch (e) {}
let QN = null;
try {
  QN = localStorage.getItem('nailed-sun-q');
} catch (e) {}
if (!QT[QN]) QN = TST ? 'high' : pickQ(DEV);
if (LOWQ) QN = 'low';
let Q = QT[QN];
const NR = 30,
  FR = 235,
  farL = new T.DirectionalLight(0xffffff, 0);
scene.add(farL, farL.target);
farL.castShadow = true;
sunL.shadow.mapSize.set(Q.sm, Q.sm);
farL.shadow.mapSize.set(Q.fs, Q.fs);
for (const [l, r] of [
  [sunL, NR],
  [farL, FR]
]) {
  const c = l.shadow.camera;
  c.left = c.bottom = -r;
  c.right = c.top = r;
  c.near = 1;
  c.far = r === NR ? 420 : 760;
  l.shadow.autoUpdate = false;
}
sunL.shadow.normalBias = 0.028;
sunL.shadow.bias = -0.00022;
farL.shadow.normalBias = 0.32;
farL.shadow.bias = -0.0008;
const hemi = new T.HemisphereLight(0xffffff, 0xc08050, 0.25);
scene.add(hemi);
/* ---------- sun state ---------- */
// where it hangs when nobody has touched it: late afternoon, long shadows. Keep this more than 0.16 radians from
// every answer in PUZ (5game.js), or the steeple's secret sparkles before anybody has moved the sun
const SUN0 = { az: 188 * D2R, el: 28 * D2R };
const SUN = {
  az: SUN0.az,
  el: SUN0.el,
  taz: SUN0.az,
  tel: SUN0.el,
  dir: new V3(),
  light: new V3(0, 1, 0),
  night: 0,
  held: false,
  lock: false,
  nightT: 0,
  rest: 0
};
function dirOf(az, el, o) {
  const c = Math.cos(el);
  return o.set(Math.sin(az) * c, Math.sin(el), -Math.cos(az) * c);
}
/* ---------- sky ---------- */
const SKYFN = `uniform vec3 uS,uZ,uHz,uG;uniform float uN,uSunOn,uT;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p=p*2.03+7.1;a*=.5;}return v;}
vec3 haze(vec3 d){float m=max(dot(normalize(vec3(d.x,max(d.y,0.),d.z)),uS),0.);return mix(uHz,uZ,.0)+uG*(pow(m,5.)*.45+pow(m,40.)*.5);}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHz,uZ,1.-exp(-y*3.6));float m=max(dot(d,uS),0.);
 c+=uG*(pow(m,5.)*.45*exp(-y*1.2)+pow(m,40.)*.5+pow(m,300.)*1.6);return c;}`;
const skyU = {
  uS: { value: SUN.dir },
  uZ: { value: C(0) },
  uHz: { value: C(0) },
  uG: { value: C(0) },
  uN: { value: 0 },
  uSunOn: { value: 1 },
  uT: { value: 0 },
  uMoon: { value: new V3(0, 1, 0) },
  uGr: { value: C(0) },
  uCl: { value: null }
};
const skyMat = new T.ShaderMaterial({
  side: T.BackSide,
  depthWrite: false,
  uniforms: skyU,
  vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:
    SKYFN +
    `uniform sampler2D uCl;uniform vec3 uMoon,uGr;varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=sky(d);
 float y=max(d.y,.0);
 vec4 K=vec4(0.,0.,0.,1.);if(d.y>0.){K=vec4(0.);{vec2 cu=vec2(atan(d.z,d.x)/6.2831853+.5,sqrt(y)),px=1./vec2(textureSize(uCl,0));K=texture2D(uCl,cu)*.28+(texture2D(uCl,cu+px*vec2(1.2,.4))+texture2D(uCl,cu+px*vec2(-1.2,-.4))+texture2D(uCl,cu+px*vec2(.4,-1.2))+texture2D(uCl,cu+px*vec2(-.4,1.2)))*.125+(texture2D(uCl,cu+px*vec2(2.1,2.1))+texture2D(uCl,cu+px*vec2(-2.1,-2.1))+texture2D(uCl,cu+px*vec2(2.1,-2.1))+texture2D(uCl,cu+px*vec2(-2.1,2.1)))*.055;}}
 if(d.y>0.005){
  if(uN>.01){vec2 q=vec2(atan(d.z,d.x)*60.,d.y*70.);vec2 i=floor(q);float r=h21(i);vec2 o=fract(q)-.5-(vec2(h21(i+3.),h21(i+9.))-.5)*.7;float st=(1.-smoothstep(0.,.075,length(o)))*step(.86,r)*(.4+.6*sin(uT*2.+r*90.)*.5+.3);
   float mw=pow(fb(d.xz*3.+d.y*2.),3.)*1.*(1.-smoothstep(0.,.5,abs(dot(d,normalize(vec3(.6,.35,-.7))))));c+=uN*(vec3(.8,.95,1.)*st*2.2+vec3(.18,.26,.42)*mw*1.6)*smoothstep(.0,.25,d.y);
   float mm=dot(d,uMoon);float disc=smoothstep(.9990,.99915,mm);c+=uN*(disc*vec3(1.9,2.,2.1)*(.7+.3*fb(d.xy*60.))+vec3(.25,.35,.5)*pow(max(mm,0.),200.));}}
 c=c*K.a+K.rgb;
 float s=dot(d,uS);float disc=smoothstep(.99935,.9995,s);vec3 sp=vec3(0.);
 if(s>.98){/* the nail through the sun */vec3 rt=normalize(cross(vec3(0,1,0),uS)),up=cross(uS,rt);vec2 k=vec2(dot(d,rt),dot(d,up))*30.;float nail=1.-smoothstep(.13,.17,length(k));float ring=(1.-smoothstep(0.,.05,abs(length(k)-.27)))*.6;disc*=1.-nail*.97;disc*=1.-ring;
  float a=atan(k.y,k.x);float ray=pow(.5+.5*sin(a*12.),6.)*(1.-smoothstep(1.,3.2,length(k)))*smoothstep(.9,1.1,length(k));sp+=uG*ray*.9;}
 c+=uSunOn*(disc*vec3(34.,26.,14.)*(.10+.90*K.a*K.a)+sp*(.3+.7*K.a))*smoothstep(-.06,.0,d.y);
 if(uSunOn<.5)c=mix(c,uGr,1.-smoothstep(-.12,0.,d.y));gl_FragColor=vec4(c,1.);}`
});
const skyMesh = new T.Mesh(new T.SphereGeometry(1000, 48, 32), skyMat);
skyMesh.frustumCulled = false;
skyMesh.renderOrder = -10;
scene.add(skyMesh);
const envScene = new T.Scene();
{
  const m = new T.Mesh(new T.SphereGeometry(10, 32, 16), skyMat);
  m.frustumCulled = false;
  envScene.add(m);
}
const pmrem = new T.PMREMGenerator(R);
let envRT = null,
  envKey = null,
  envT = 0;
// palette keyed on sin(elevation): zenith, horizon, glow, light colour, light power, env ground, exposure
const PAL = [
  [
    -0.3,
    [0.006, 0.012, 0.034],
    [0.03, 0.055, 0.085],
    [0.0, 0.0, 0.0],
    [0.45, 0.62, 1],
    0.95,
    [0.012, 0.016, 0.026],
    1.55
  ],
  [
    -0.06,
    [0.02, 0.03, 0.08],
    [0.3, 0.1, 0.09],
    [0.55, 0.16, 0.05],
    [0.5, 0.5, 0.9],
    0.02,
    [0.05, 0.03, 0.04],
    1.5
  ],
  [
    0.02,
    [0.06, 0.09, 0.19],
    [0.8, 0.32, 0.15],
    [1.7, 0.55, 0.14],
    [1, 0.38, 0.14],
    1.6,
    [0.2, 0.1, 0.07],
    1.25
  ],
  [
    0.16,
    [0.075, 0.17, 0.31],
    [0.92, 0.58, 0.36],
    [1.5, 0.72, 0.28],
    [1, 0.62, 0.32],
    4.4,
    [0.4, 0.24, 0.14],
    1.0
  ],
  [
    0.45,
    [0.055, 0.19, 0.4],
    [0.72, 0.7, 0.62],
    [0.95, 0.68, 0.36],
    [1, 0.84, 0.62],
    5.6,
    [0.52, 0.36, 0.23],
    0.86
  ],
  [
    1,
    [0.045, 0.18, 0.42],
    [0.7, 0.74, 0.72],
    [0.8, 0.66, 0.42],
    [1, 0.92, 0.78],
    6.2,
    [0.56, 0.41, 0.27],
    0.78
  ]
];
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function palAt(s) {
  let i = 0;
  while (i < PAL.length - 2 && s > PAL[i + 1][0]) i++;
  const a = PAL[i],
    b = PAL[i + 1],
    t = clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
  return [
    mix3(a[1], b[1], t),
    mix3(a[2], b[2], t),
    mix3(a[3], b[3], t),
    mix3(a[4], b[4], t),
    lerp(a[5], b[5], t),
    mix3(a[6], b[6], t),
    lerp(a[7], b[7], t)
  ];
}
let exposure = 1;
function updSky(force) {
  dirOf(SUN.az, SUN.el, SUN.dir);
  const s = SUN.dir.y,
    p = palAt(s);
  skyU.uZ.value.setRGB(...p[0]);
  skyU.uHz.value.setRGB(...p[1]);
  skyU.uG.value.setRGB(...p[2]);
  SUN.night = ss(-0.02, -0.16, s);
  skyU.uN.value = SUN.night;
  const mo = skyU.uMoon.value.set(-SUN.dir.x, 0.75, -SUN.dir.z).normalize();
  if (s < -0.055) SUN.light.copy(mo);
  else (SUN.light.copy(SUN.dir), (SUN.light.y = Math.max(SUN.light.y, 0.035)), SUN.light.normalize());
  sunL.color.setRGB(...p[3]);
  sunL.intensity = p[4];
  farL.color.copy(sunL.color);
  farL.intensity = 1e-6;
  GU.gInd.value.setRGB(...p[5]).multiplyScalar(0.1 + 0.05 * (1 - SUN.night));
  exposure = p[6];
  hemi.color.setRGB(...p[1]);
  hemi.groundColor.setRGB(...p[5]);
  hemi.intensity = 0.12;
  if (force) updClouds(1);
  const key = SUN.el * 30 + SUN.az * 8;
  if (force || envKey === null || (Math.abs(key - envKey) > 1.2 && performance.now() - envT > 260)) {
    envKey = key;
    envT = performance.now();
    skyU.uGr.value.setRGB(...p[5]);
    skyU.uSunOn.value = 0;
    const n = pmrem.fromScene(envScene, 0.03, 0.1, 30);
    skyU.uSunOn.value = 1;
    scene.environment = n.texture;
    if (envRT) envRT.dispose();
    envRT = n;
  }
}
/* ---------- post ---------- */
const fsG = new T.PlaneGeometry(2, 2),
  fsC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  fsS = new T.Scene(),
  fsM = new T.Mesh(fsG);
fsM.frustumCulled = false;
fsS.add(fsM);
const FV = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const fmat = (u, f) =>
  new T.ShaderMaterial({
    uniforms: u,
    vertexShader: FV,
    fragmentShader: f,
    depthTest: false,
    depthWrite: false
  });
const HF = { type: T.HalfFloatType, depthBuffer: false };
let rtM,
  rtB = [],
  rtR,
  rtA,
  rtA2,
  W = 1,
  Hh = 1,
  scl = 1;
const mPre = fmat(
  { t: { value: null }, px: { value: new T.Vector2() } },
  `varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=texture2D(t,v+o*px).rgb;if(!(s.r>=0.&&s.g>=0.&&s.b>=0.))s=vec3(0.);s=min(s,vec3(30.));c+=s/(1.+max(s.r,max(s.g,s.b))*.12);}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.,2.4,l),1.);}`
);
const mDn = fmat(
  { t: { value: null }, px: { value: new T.Vector2() } },
  `varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px*vec2(1,1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,-1)).rgb;gl_FragColor=vec4(c/8.,1.);}`
);
const mUp = fmat(
  { t: { value: null }, px: { value: new T.Vector2() } },
  `varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);c+=texture2D(t,v+px*vec2(-2,0)).rgb+texture2D(t,v+px*vec2(2,0)).rgb+texture2D(t,v+px*vec2(0,2)).rgb+texture2D(t,v+px*vec2(0,-2)).rgb;c+=2.*(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb);gl_FragColor=vec4(c/12.*.85,1.);}`
);
mUp.blending = T.AdditiveBlending;
mUp.transparent = true;
const mRay = fmat(
  { d: { value: null }, sp: { value: new T.Vector2() }, on: { value: 0 }, asp: { value: 1 } },
  `varying vec2 v;uniform sampler2D d;uniform vec2 sp;uniform float on,asp;void main(){if(on<.01){gl_FragColor=vec4(0.);return;}vec2 st=(sp-v)/28.*.85,p=v+st*fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);float a=0.,w=1.;for(int i=0;i<28;i++){float s=step(.99999,texture2D(d,p).r);vec2 q=(p-sp)*vec2(asp,1.);a+=s*w*exp(-dot(q,q)*5.);w*=.965;p+=st;}gl_FragColor=vec4(vec3(a/17.*on),1.);}`
);
const NOISE = `float ign(vec2 p,float f){return fract(52.9829189*fract(dot(p+5.588238*mod(f,32.),vec2(.06711056,.00583715))));}`;
// contact shadow and one bounce of coloured light, gathered from what is on screen
const mAO = fmat(
  {
    t: { value: null },
    d: { value: null },
    iP: { value: new T.Matrix4() },
    P: { value: new T.Matrix4() },
    px: { value: new T.Vector2() },
    fr: { value: 0 }
  },
  NOISE +
    `varying vec2 v;uniform sampler2D t,d;uniform mat4 iP,P;uniform vec2 px;uniform float fr;
vec3 vp(vec2 u){vec4 p=iP*vec4(u*2.-1.,texture2D(d,u).r*2.-1.,1.);return p.xyz/p.w;}
void main(){float z=texture2D(d,v).r;if(z>.99999){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 p=vp(v),r1=vp(v+vec2(px.x,0.)),r2=vp(v-vec2(px.x,0.)),u1=vp(v+vec2(0.,px.y)),u2=vp(v-vec2(0.,px.y));vec3 dx=abs(r1.z-p.z)<abs(r2.z-p.z)?r1-p:p-r2,dy=abs(u1.z-p.z)<abs(u2.z-p.z)?u1-p:p-u2;vec3 n=normalize(cross(dx,dy));
 float ds=-p.z;if(ds<.85){gl_FragColor=vec4(0.,0.,0.,1.);return;}float rn=ign(gl_FragCoord.xy,fr)*6.2832,rj=ign(gl_FragCoord.yx+17.,fr),o=0.;vec3 gi=vec3(0.);float R=mix(.35,1.9,clamp((ds-.8)/7.,0.,1.));float sr=min(R*P[1][1]*.5/ds,.22);
 for(int i=0;i<14;i++){float f=(float(i)+rj)/14.,a=rn+float(i)*2.39996;vec2 u=v+vec2(cos(a)*P[0][0]/P[1][1],sin(a))*sr*(.06+.94*f);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;vec3 q=vp(u)-p;float l=length(q);float c=max(0.,dot(q,n)/(l+1e-4)-.06-.004*ds);
  o+=c*smoothstep(R*.75,R*.08,l);gi+=min(texture2D(t,u).rgb,vec3(6.))*c*smoothstep(R*1.6,R*.2,l);}
 gl_FragColor=vec4(gi/14.*1.5,clamp(1.-o/14.*1.75,0.,1.));}`
);
const mBl = fmat(
  { t: { value: null }, d: { value: null }, px: { value: new T.Vector2() } },
  `varying vec2 v;uniform sampler2D t,d;uniform vec2 px;float lz(vec2 u){float z=texture2D(d,u).r;return .05*3200./(3200.-z*(3200.-.05));}void main(){float z0=lz(v),w=0.;vec4 s=vec4(0.);for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 u=v+vec2(x,y)*px;float k=exp(-abs(lz(u)-z0)/(z0*.03+.02));s+=texture2D(t,u)*k;w+=k;}gl_FragColor=s/w;}`
);
// light hanging in the dust: march the view ray through both shadow maps
const vU = {
  d: { value: null },
  n: { value: null },
  f: { value: null },
  nM: { value: new T.Matrix4() },
  fM: { value: new T.Matrix4() },
  iP: { value: new T.Matrix4() },
  iV: { value: new T.Matrix4() },
  cp: { value: new V3() },
  ld: { value: new V3() },
  lc: { value: C(0) },
  fr: { value: 0 },
  tm: { value: 0 },
  den: { value: 1 },
  sk: GU.gSky,
  sr: GU.gSkyR
};
const mVol = fmat(
  vU,
  `#include <packing>
` +
    NOISE +
    `varying vec2 v;uniform sampler2D d,n,f,sk;uniform vec4 sr;uniform mat4 nM,fM,iP,iV;uniform vec3 cp,ld,lc;uniform float fr,tm,den;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5);}float n3(vec3 p){vec3 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),q.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),q.x),q.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),q.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),q.x),q.y),q.z);}
float lit(vec3 w){vec3 c=(nM*vec4(w,1.)).xyz;vec2 e=abs(c.xy-.5);if(max(e.x,e.y)<.48)return step(c.z-.0006,unpackRGBAToDepth(texture2D(n,c.xy)));c=(fM*vec4(w,1.)).xyz;e=abs(c.xy-.5);if(max(e.x,e.y)<.49)return step(c.z-.001,unpackRGBAToDepth(texture2D(f,c.xy)));return 1.;}
void main(){float z=texture2D(d,v).r;vec4 p=iP*vec4(v*2.-1.,z*2.-1.,1.);p/=p.w;float dist=length(p.xyz);vec3 dir=(iV*vec4(p.xyz/dist,0.)).xyz;float mx=min(dist,95.);float j=ign(gl_FragCoord.xy,fr),T=1.,g=.62,mu=dot(dir,ld);float ph=mix((1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.08,.08,.35);vec3 s=vec3(0.);float gust=0.,pt=0.;
 for(int i=0;i<STEPS;i++){float a=(float(i)+j)/float(STEPS);float t=mx*a*a;float dt=max(t-pt,0.);pt=t;vec3 w=cp+dir*t;vec4 tp=texture2D(sk,(w.xz-sr.xy)/sr.z);float in_=smoothstep(.4,1.2,tp.r-w.y);float hg=max(0.,w.y-tp.g);
  float dn=.0032*exp(-hg*.10)*(1.-in_)+in_*.017*(.55+.9*n3(w*1.5+vec3(tm*.12,-tm*.05,0.)));float low=exp(-hg*1.5);if(low>.04){float q=n3(vec3(w.x*.16-tm*.95,hg*.7,w.z*.42-tm*.22));float st=smoothstep(.60,.92,q);dn+=low*st*.05*(1.-in_);}
  dn*=den;float l=lit(w);s+=T*dn*dt*(lc*ph*l+lc*.012);T*=exp(-dn*dt);}
 gl_FragColor=vec4(s,T);}`
);
mVol.defines = { STEPS: Math.max(4, Q.vol) };
// everything lit and hazed, before the frames are blended together
const cU = {
  tOn: { value: 0 },
  tCol: { value: new V3() },
  ao: { value: null },
  t: { value: null },
  d: { value: null },
  r: { value: null },
  vo: { value: null },
  iP: { value: new T.Matrix4() },
  iV: { value: new T.Matrix4() },
  cp: { value: new V3() },
  fog: { value: 0.00118 },
  volOn: { value: 1 },
  ...skyU,
  ex: { value: 1 },
  hurt: { value: 0 },
  sunG: { value: 0 },
  shade: { value: 0 },
  flash: { value: 0 }
};
const mCmp = fmat(
  cU,
  SKYFN +
    `varying vec2 v;uniform sampler2D t,d,r,ao,vo;uniform mat4 iP,iV;uniform vec3 cp,tCol;uniform float fog,volOn,tOn;
void main(){vec3 c=texture2D(t,v).rgb;/* the title lettering is drawn as a red flag no light can reach, so the haze leaves it alone */float tl=0.;if(tOn>.5){tl=clamp((c.r-60.)/900.,0.,1.);if(c.r>60.)c=vec3(c.g*1.15,c.g,c.b)/max(1.-tl,.06);}if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec3(0.);float z=texture2D(d,v).r;
 vec4 o=texture2D(ao,v);float lm=dot(c,vec3(.3,.59,.11));c*=mix(vec3(1.),mix(vec3(o.a),pow(vec3(max(o.a,.02)),vec3(.70,.88,1.)),.7),mix(1.,.5,smoothstep(.3,2.2,lm)));vec3 ch=c/(max(c.r,max(c.g,c.b))+.04);c+=o.rgb*mix(vec3(.38),ch,.65)*.55;
 if(z<.999995){vec4 p=iP*vec4(v*2.-1.,z*2.-1.,1.);p/=p.w;float dist=length(p.xyz);vec3 dir=(iV*vec4(p.xyz/dist,0.)).xyz;float wy=cp.y+dir.y*dist;
  float dens=fog*(1.+1.5*exp(-max(wy,0.)*.07));float f=1.-exp(-pow(dist*dens,1.35));c=mix(c,haze(dir)*.94,clamp(f,0.,1.)*.84);}
 if(volOn>.5){vec4 q=texture2D(vo,v);c=c*q.a+q.rgb;}
 vec3 ry=uG*texture2D(r,v).r*.34;c+=ry;if(tl>0.)c=mix(c,tCol+ry*.42+(volOn>.5?texture2D(vo,v).rgb*.16:vec3(0.)),tl);gl_FragColor=vec4(min(c,vec3(60.)),1.);}`
);
// temporal resolve: this frame, jittered, against the last ones, reprojected and clipped to what is plausible
const tU = {
  t: { value: null },
  h: { value: null },
  d: { value: null },
  iPV: { value: new T.Matrix4() },
  pPV: { value: new T.Matrix4() },
  px: { value: new T.Vector2() },
  jit: { value: new T.Vector2() },
  rst: { value: 1 },
  cp: { value: new V3() }
};
const mTAA = fmat(
  tU,
  `varying vec2 v;uniform sampler2D t,h,d;uniform mat4 iPV,pPV;uniform vec2 px,jit;uniform float rst;uniform vec3 cp;
vec3 tn(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 ut(vec3 c){return c/max(1e-4,1.-max(c.r,max(c.g,c.b)));}
vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 iy(vec3 c){return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);}
vec3 hist(vec2 u){vec2 s=1./px,p=u*s,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=w2/w;vec2 a=(c-1.)*px,b=(c+2.)*px,m=(c+o)*px;vec3 r=texture2D(h,vec2(m.x,a.y)).rgb*w.x*w0.y+texture2D(h,vec2(a.x,m.y)).rgb*w0.x*w.y+texture2D(h,m).rgb*w.x*w.y+texture2D(h,vec2(b.x,m.y)).rgb*w3.x*w.y+texture2D(h,vec2(m.x,b.y)).rgb*w.x*w3.y;float k=w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y;return max(r/k,0.);}
void main(){vec2 vj=v;vec3 m1=vec3(0.),m2=vec3(0.),c0=vec3(0.);float zb=1.;vec2 zo=vec2(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 o=vec2(x,y)*px;vec3 c=yc(tn(texture2D(t,v+o).rgb));m1+=c;m2+=c*c;if(x==0&&y==0)c0=c;float z=texture2D(d,v+o).r;if(z<zb){zb=z;zo=o;}}
 m1/=9.;m2=sqrt(max(m2/9.-m1*m1,0.));vec4 w=iPV*vec4((v+zo)*2.-1.,zb*2.-1.,1.);w/=w.w;vec4 q=pPV*w;vec2 u=q.xy/q.w*.5+.5-zo;bool own=distance(w.xyz,cp)<1.15;if(own)u=v;
 if(rst>.5||u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=vec4(ut(iy(c0)),1.);return;}
 vec3 hc=yc(tn(hist(u)));float g=own?.9:1.15;vec3 e=m2*g+.0015,dv=hc-m1;vec3 r=abs(dv/e);float mx=max(r.x,max(r.y,r.z));if(mx>1.)hc=m1+dv/mx;float a=mix(.075,.22,clamp((mx-1.)*.35,0.,1.));if(own)a=max(a,.2);vec3 o=iy(mix(hc,c0,a));gl_FragColor=vec4(max(ut(clamp(o,0.,.985)),0.),1.);}`
);
// the eye adapts: average brightness, eased over time, kept in a single texel
const mEye = fmat(
  { t: { value: null }, p: { value: null }, k: { value: 1 } },
  `varying vec2 v;uniform sampler2D t,p;uniform float k;void main(){float s=0.,w=0.;for(int x=0;x<10;x++)for(int y=0;y<8;y++){vec2 u=(vec2(x,y)+.5)/vec2(10.,8.);float q=1.-.7*length(u-.5);vec3 c=min(texture2D(t,u).rgb,vec3(8.));s+=log(dot(c,vec3(.3,.59,.11))+.004)*q;w+=q;}float a=exp(s/w),b=texture2D(p,vec2(.5)).r;if(!(b>0.))b=a;gl_FragColor=vec4(mix(b,a,k),0.,0.,1.);}`
);
const mDof = fmat(
  {
    t: { value: null },
    d: { value: null },
    px: { value: new T.Vector2() },
    am: { value: 0 },
    all: { value: 0 }
  },
  `varying vec2 v;uniform sampler2D t,d;uniform vec2 px;uniform float am,all;float coc(vec2 u){float z=texture2D(d,u).r,l=.05*3200./(3200.-z*(3200.-.05));return max(all,am*.75*smoothstep(.36,.12,l));}void main(){float c0=coc(v);vec3 s=texture2D(t,v).rgb;float w=1.;for(int i=0;i<28;i++){float r=sqrt((float(i)+.5)/28.)*11.,a=float(i)*2.39996;vec2 u=v+vec2(cos(a),sin(a))*r*px;float c=coc(u);float k=smoothstep(r-2.,r+1.,max(c,c0*.6)*11.);s+=min(texture2D(t,u).rgb,vec3(9.))*k;w+=k;}gl_FragColor=vec4(s/w,smoothstep(.03,.35,max(c0,(w-1.)/28.*1.5*max(am,all))));}`
);
const oU = {
  t: { value: null },
  b: { value: null },
  e: { value: null },
  df: { value: null },
  d: { value: null },
  px: { value: new T.Vector2() },
  ex: cU.ex,
  hurt: cU.hurt,
  sunG: cU.sunG,
  flash: cU.flash,
  uT: skyU.uT,
  uG: skyU.uG,
  dofOn: { value: 0 },
  heat: { value: 0 },
  sp: mRay.uniforms.sp,
  flr: mRay.uniforms.on,
  asp: mRay.uniforms.asp,
  nite: skyU.uN,
  sc: { value: 0 },
  scM: { value: 2 },
  scO: { value: new T.Vector2() }
};
const mOut = fmat(
  oU,
  `varying vec2 v;uniform sampler2D t,b,e,df,d;uniform vec2 px,sp;uniform vec3 uG;uniform float ex,hurt,sunG,flash,uT,dofOn,heat,flr,asp,nite,sc,scM;uniform vec2 scO;const float SR=.265;
float bx2(vec2 p,vec2 c,vec2 h,float r){vec2 d=abs(p-c)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// AgX, fitted: bright things go pale instead of going neon
vec3 agx(vec3 c){c=mat3(.842479,.0423282,.0423756,.0784336,.878469,.0784336,.0792237,.0791661,.879143)*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;return 15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;}
vec3 agxo(vec3 c){c=mat3(1.19688,-.0528968,-.0529716,-.0980209,1.1519,-.0980434,-.0990297,-.0989612,1.15107)*c;return pow(max(c,0.),vec3(2.2));}
void main(){vec2 u=v;if(heat>.01){float z=texture2D(d,v).r,l=.05*3200./(3200.-z*(3200.-.05));float k=heat*smoothstep(45.,240.,l)*(z>.99999?.0:1.);u+=k*vec2(sin(v.y*420.+uT*7.)+sin(v.y*233.-uT*5.3),cos(v.x*160.+v.y*310.+uT*6.))*px*.55;}
 vec2 lp=(v-.5-scO)*vec2(asp,1.);float lr=length(lp);bool lens=sc>.02&&lr<SR;if(lens){float q=lr/SR;u=.5+scO*.4+(lp/vec2(asp,1.))/mix(1.,scM,sc)*(1.+.10*q*q);}
 vec2 c0=v-.5;float rr=dot(c0,c0);vec2 ca=c0*rr*(.0035+sunG*.02+hurt*.02);vec3 m=texture2D(t,u).rgb;vec3 c=vec3(texture2D(t,u-ca).r,m.g,texture2D(t,u+ca).b);
 // contrast-adaptive sharpening
 {vec3 n=texture2D(t,u+vec2(0.,px.y)).rgb,s=texture2D(t,u-vec2(0.,px.y)).rgb,w=texture2D(t,u-vec2(px.x,0.)).rgb,ea=texture2D(t,u+vec2(px.x,0.)).rgb;vec3 mn=min(m,min(min(n,s),min(w,ea))),mx=max(m,max(max(n,s),max(w,ea)));vec3 am=sqrt(clamp(min(mn,2.-min(mx,vec3(2.)))/max(mx,1e-3),0.,1.));vec3 k=-am*.155;c=mix(c,(c+(n+s+w+ea)*k)/(1.+4.*k),step(max(mx.r,max(mx.g,mx.b)),12.));c=max(c,0.);}
 if(dofOn>.01&&!lens){vec4 q=texture2D(df,v);c=mix(c,q.rgb,q.a);}
 vec3 bl=texture2D(b,v).rgb;c+=bl*.085;
 // sun in the lens
 if(flr>.02){vec2 q=(v-sp)*vec2(asp,1.);float dd=length(q);float on=flr*step(0.,sp.x)*step(sp.x,1.);c+=uG*on*(.10*exp(-dd*5.)+.035*exp(-abs(q.y)*70.)*exp(-abs(q.x)*2.4));for(int i=0;i<4;i++){float f=.35+float(i)*.42;vec2 g=(v-(.5-(sp-.5)*f))*vec2(asp,1.);float r=.025+.03*float(i);c+=uG*on*.012*smoothstep(r,r*.82,length(g))*(i==1?vec3(.6,1.,1.1):vec3(1.2,.8,.5));}}
 float av=texture2D(e,vec2(.5)).r*ex;float ae=clamp(pow(.27/max(av,.012),.5),.62,mix(2.4,1.35,nite));c*=ex*ae*1.42;
 c=mix(c,c*vec3(1.12,1.0,.82),sunG*.6);c*=1.-rr*(.62+sunG);
 c=agx(c);{float l=dot(c,vec3(.2126,.7152,.0722));vec3 sl=mix(vec3(1.02,1.0,.975),vec3(.93,.99,1.05),1.-smoothstep(.10,.55,l));c=pow(max(c*sl,0.),vec3(1.50))*1.05;l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.16);}c=agxo(c);
 float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(.36,.02,.01)*(.4+l),hurt*smoothstep(.08,.5,rr));c=mix(c,vec3(1.,.95,.85),flash);
 c=pow(max(c,0.),vec3(1./2.2));
 if(sc>.02){float q=lr/SR;if(lens){float sh=length(lp-scO*vec2(asp,1.)*2.6);c*=1.-smoothstep(SR*.72,SR*1.02,sh)*.96;c+=vec3(.05,.16,.17)*smoothstep(.80,1.,q)*.35;float hw=px.y*.9;float ln=max(1.-smoothstep(hw,hw*2.,abs(lp.x)),1.-smoothstep(hw,hw*2.,abs(lp.y)));float th=step(SR*.42,lr)*max(1.-smoothstep(px.y*3.2,px.y*4.4,abs(lp.x))*1.-step(0.,lp.y)*.0,1.-smoothstep(px.y*3.2,px.y*4.4,abs(lp.y)));float tk=0.;for(int i=1;i<5;i++){float y=-float(i)*SR*.085;tk=max(tk,(1.-smoothstep(px.y,px.y*2.2,abs(lp.y-y)))*step(abs(lp.x),SR*.03));}c=mix(c,vec3(.015,.012,.01),clamp(max(ln*.9,max(th,tk)),0.,1.)*.92);}
  float bd=min(abs(lr-SR*1.115)-SR*.115,min(bx2(lp,vec2(SR*1.30,0.),vec2(SR*.17,SR*.20),.012),bx2(lp,vec2(0.,SR*1.29),vec2(SR*.21,SR*.16),.012)));bd=min(bd,bx2(lp,vec2(0.,-SR*1.30),vec2(SR*.30,SR*.22),.02));bd=min(bd,bx2(lp,vec2(0.,-SR*2.),vec2(SR*.46,SR*.6),.05));float e=lens?1.-smoothstep(-.002,.002,abs(lr-SR*1.115)-SR*.115):1.-smoothstep(-.010,.010,bd);if(e>0.){float an=atan(lp.y,lp.x),rim=smoothstep(SR*1.03,SR*1.10,lr)*(1.-smoothstep(SR*1.10,SR*1.23,lr));vec3 b=vec3(.042,.038,.036)+vec3(.30,.27,.23)*rim*(.12+.88*pow(.5+.5*sin(an+.6),3.));b+=vec3(.05,.045,.04)*smoothstep(-.03,.0,bd)*step(lr,SR*9.)*(.5+.5*sin(lp.y*9.));if(lr>SR*1.23)b=vec3(.05,.045,.042)*(1.+1.6*smoothstep(-.022,-.004,bd)*step(0.,lp.y+SR*1.1)+.4*step(.5,fract(lp.x/SR*17.))*step(SR*1.1,abs(lp.y)));c=mix(c,b,e*smoothstep(.55,.95,sc));}}
 c+=(h21(v*917.+fract(uT)*31.)-.5)*.016;gl_FragColor=vec4(c,1.);}`
);
let rtC,
  rtH = [],
  rtV,
  rtV2,
  rtD,
  rtE = [0, 1].map(
    () => new T.WebGLRenderTarget(1, 1, { ...HF, minFilter: T.NearestFilter, magFilter: T.NearestFilter })
  ),
  hi = 0,
  frN = 0,
  hReset = 1;
function resize() {
  W = innerWidth || 800;
  Hh = innerHeight || 600;
  const pr = Math.min(devicePixelRatio || 1, Q.cap) * scl;
  R.setPixelRatio(1);
  const w = Math.max(2, (W * pr) | 0),
    h = Math.max(2, (Hh * pr) | 0);
  R.setSize(w, h, false);
  cam.aspect = W / Hh;
  cam.updateProjectionMatrix();
  if (rtM) {
    rtM.depthTexture.dispose();
    [rtM, rtR, rtA, rtA2, rtC, rtV, rtV2, rtD, ...rtB, ...rtH].forEach(r => r.dispose());
  }
  const mk = (k, o = {}) =>
    new T.WebGLRenderTarget(Math.max(1, (w * k) | 0), Math.max(1, (h * k) | 0), { ...HF, ...o });
  rtA = mk(0.5);
  rtA2 = mk(0.5);
  rtV = mk(0.5);
  rtV2 = mk(0.5);
  rtD = mk(0.5);
  rtC = mk(1);
  rtH = [mk(1), mk(1)];
  rtR = mk(0.25);
  rtM = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: QN === 'ultra' ? 4 : 0 });
  rtM.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
  rtB = [];
  for (let i = 1; i <= 6; i++) rtB.push(mk(1 / 2 ** i));
  hReset = 1;
}
function setQ(n, auto) {
  if (!QT[n]) return;
  QN = n;
  Q = QT[n];
  if (!auto)
    try {
      localStorage.setItem('nailed-sun-q', n);
    } catch (e) {}
  for (const [l, z] of [
    [sunL, Q.sm],
    [farL, Q.fs]
  ]) {
    l.shadow.mapSize.set(z, z);
    if (l.shadow.map) {
      l.shadow.map.dispose();
      l.shadow.map = null;
    }
  }
  mVol.defines.STEPS = Math.max(4, Q.vol);
  mVol.needsUpdate = true;
  farKey = null;
  scl = 1;
  resize();
}
function pass(m, t) {
  fsM.material = m;
  R.setRenderTarget(t);
  R.render(fsS, fsC);
}
const _v = new V3(),
  pPV = new T.Matrix4(),
  cPV = new T.Matrix4(),
  _pi = new T.Matrix4();
let farKey = null,
  farN = 0;
const FARX = new V3(1e9, 0, 0),
  FARD = new V3();
const halt = (i, b) => {
  let f = 1,
    r = 0;
  while (i > 0) {
    f /= b;
    r += f * (i % b);
    i = (i / b) | 0;
  }
  return r;
};
// aim both cascades; the wide one is only redrawn when the sun or you have really moved
function aimSun() {
  const c = cam.position,
    L = SUN.light;
  const snap = (l, r, ox, oz) => {
    const tx = ((2 * r) / l.shadow.mapSize.x) * 4;
    l.target.position.set(
      Math.round((c.x + ox) / tx) * tx,
      Math.round(c.y / tx) * tx,
      Math.round((c.z + oz) / tx) * tx
    );
    l.position.copy(l.target.position).addScaledVector(L, r === NR ? 230 : 400);
  };
  const f = cam.getWorldDirection(_v),
    l = Math.hypot(f.x, f.z) || 1;
  const fx = f.x / l,
    fz = f.z / l;
  snap(sunL, NR, fx * 17, fz * 17);
  sunL.shadow.needsUpdate = true;
  farN++;
  if (
    !farL.shadow.map ||
    farKey === null ||
    (FARD.angleTo(L) > 0.0035 && farN > 2) ||
    Math.hypot(c.x - FARX.x, c.z - FARX.z) > 32
  ) {
    farN = 0;
    farKey = 1;
    FARD.copy(L);
    FARX.copy(c);
    snap(farL, FR, fx * 70, fz * 70);
    farL.shadow.needsUpdate = true;
  }
  R.shadowMap.needsUpdate = true;
}
/* The wide shadow is coarse: one dot of it covers about 23 cm. So it is drawn from coarse shapes, and what is
   too small to show in it is left out. A coarse shape is the same corners with fewer triangles: corners that
   share a little cube become one. Only the list of triangles is new, so it costs next to no memory */
const FARL = { on: 1, list: [], t: -1e9, geo: new Map(), todo: [], job: null },
  FCELL = 0.16,
  FSMALL = 0.45;
// made a little at a time, see farStep
function* coarse(g, cell, done) {
  const p = g.attributes.position,
    ix = g.index,
    n = ix ? ix.count : p.count,
    at = new Map(),
    to = new Uint32Array(p.count),
    out = [],
    seen = new Set(),
    N = p.count,
    exact = N < 200000; // three corner numbers in one, as long as they fit
  for (let i = 0; i < N; i++) {
    const k =
        (Math.round(p.getX(i) / cell) + 32768) * 4294967296 +
        (Math.round(p.getY(i) / cell) + 32768) * 65536 +
        (Math.round(p.getZ(i) / cell) + 32768),
      h = at.get(k);
    if (h === undefined) at.set(k, i);
    to[i] = h === undefined ? i : h;
    if (i % 1500 === 1499) yield;
  }
  for (let i = 0; i < n; i += 3) {
    if (i % 4500 === 4497) yield;
    const a = to[ix ? ix.getX(i) : i],
      b = to[ix ? ix.getX(i + 1) : i + 1],
      c = to[ix ? ix.getX(i + 2) : i + 2];
    if (a === b || b === c || a === c) continue;
    // the same triangle twice, turned either way, casts one shadow
    if (exact) {
      const lo = Math.min(a, b, c),
        hi = Math.max(a, b, c),
        k = (lo * N + (a + b + c - lo - hi)) * N + hi;
      if (seen.has(k)) continue;
      seen.add(k);
    }
    out.push(a, b, c);
  }
  if (out.length > n * 0.75 || !out.length) return done(null);
  const q = new T.BufferGeometry();
  for (const k in g.attributes) q.setAttribute(k, g.attributes[k]);
  q.setIndex(N > 65535 ? new T.Uint32BufferAttribute(out, 1) : new T.Uint16BufferAttribute(out, 1));
  if (!g.boundingSphere) g.computeBoundingSphere();
  q.boundingSphere = g.boundingSphere;
  q.boundingBox = g.boundingBox;
  done(q);
}
const farOk = g =>
  (g.index ? g.index.count : g.attributes.position.count) >= 900 &&
  g.groups.length < 2 &&
  g.drawRange.count === Infinity &&
  !g.attributes.position.isInterleavedBufferAttribute;
// what the wide shadow leaves out, and what it draws from a coarse shape
function farList() {
  const m4 = new T.Matrix4(),
    use = new Set(),
    L = [];
  scene.traverse(m => {
    if (!m.isMesh || !m.castShadow) return;
    // whoever walks would leave a shadow behind: this one is only redrawn when the sun or you have moved
    if (m.isSkinnedMesh) return void L.push({ m, off: 1 });
    const g = m.userData.full || m.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    let s = m.matrixWorld.getMaxScaleOnAxis();
    if (m.isInstancedMesh) {
      let k = 0;
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, m4);
        k = Math.max(k, m4.getMaxScaleOnAxis());
      }
      s *= k;
    }
    if (!(s > 0)) return;
    const r = g.boundingSphere.radius;
    if (r * s < FSMALL) return void L.push({ m, off: 1 });
    if (!farOk(g)) return;
    // sizes in steps, so that things of nearly the same size share one coarse shape
    const step = Math.pow(1.5, Math.ceil(Math.log(s) / Math.log(1.5) - 0.01)),
      cell = m.isInstancedMesh ? clamp(r * step * 0.05, FCELL, 1.2) : FCELL,
      k = g.uuid + step.toFixed(3);
    if (!FARL.geo.has(k)) {
      FARL.geo.set(k, null);
      FARL.todo.push(() => coarse(g, cell / step, q => FARL.geo.set(k, q)));
    }
    L.push({ m, k });
    use.add(k);
  });
  // gone from the world: let its shape go. The corners belong to the original, so they are taken out first
  for (const [k, q] of FARL.geo)
    if (!use.has(k)) {
      FARL.geo.delete(k);
      if (!q) continue;
      for (const n in q.attributes) q.deleteAttribute(n);
      q.dispose();
    }
  FARL.list = L;
  FARL.t = performance.now();
}
// two thousandths of a second a frame, until everything has its coarse shape
function farStep(ms = 2) {
  const t = performance.now();
  while (performance.now() - t < ms) {
    if (!FARL.job) {
      const f = FARL.todo.shift();
      if (!f) return;
      FARL.job = f();
    }
    if (FARL.job.next().done) FARL.job = null;
  }
}
/* People, animals and props a long way off are drawn from coarse shapes too, bones and all. How coarse depends on how
   many dots of the screen a metre of them covers, so a big screen or a scope brings the full shape back sooner */
const THIN = { on: 1, geo: new Map(), t: 0, n: [0, 0, 0] },
  THINQ = [
    [28, 0.018],
    [11, 0.04]
  ]; // below so many dots a metre: corners closer than this part of the body's height become one
function thinGeo(g, l, tall) {
  const k = g.uuid + l + tall.toFixed(2);
  if (!THIN.geo.has(k)) {
    THIN.geo.set(k, null);
    if (farOk(g)) FARL.todo.push(() => coarse(g, tall * THINQ[l - 1][1], q => THIN.geo.set(k, q)));
  }
  return THIN.geo.get(k);
}
function thin(now) {
  if (now - THIN.t < 250) return;
  THIN.t = now;
  // the lens of the long scope enlarges the finished picture on top of what the camera does
  const dots =
    (R.domElement.height / (2 * Math.tan((cam.fov * PI) / 360))) * (oU.sc.value > 0 ? oU.scM.value : 1);
  THIN.n = [0, 0, 0];
  const lvl = (q, b) =>
      !THIN.on || q >= THINQ[0][0] * (b > 0 ? 1.12 : 1) ? 0 : q < THINQ[1][0] * (b > 1 ? 1.12 : 1) ? 2 : 1,
    set = (m, l, tall) => {
      const u = m.userData,
        w = l ? thinGeo(u.full, l, tall) || (l > 1 && thinGeo(u.full, 1, tall)) || u.full : u.full;
      u.lod = l;
      if (m.geometry !== w) m.geometry = w;
    };
  // props come in tiles: the nearest one decides for its tile
  for (const m of CULL) {
    const u = m.userData;
    if (u.pts === null || !m.visible) continue;
    if (!u.pts) {
      if (!farOk(m.geometry) || m.material.alphaTest > 0 || m.material.transparent) {
        u.pts = null;
        continue;
      }
      const g = (u.full = m.geometry),
        M = new T.Matrix4();
      if (!g.boundingSphere) g.computeBoundingSphere();
      u.pts = [];
      let k = 0;
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, M);
        const a = M.getMaxScaleOnAxis();
        k = Math.max(k, a);
        u.pts.push(M.elements[12], M.elements[13], M.elements[14], g.boundingSphere.radius * a);
      }
      // a corner may move as far as on a person: two metres, in the size of the biggest one here
      u.tall = 2 / Math.pow(1.5, Math.ceil(Math.log(k) / Math.log(1.5) - 0.01));
    }
    let d = 1e9;
    for (let i = 0; i < u.pts.length; i += 4)
      d = Math.min(
        d,
        Math.hypot(u.pts[i] - cam.position.x, u.pts[i + 1] - cam.position.y, u.pts[i + 2] - cam.position.z) -
          u.pts[i + 3]
      );
    set(m, lvl(dots / Math.max(d, 1), u.lod || 0), u.tall);
  }
  scene.traverseVisible(m => {
    if (!m.isSkinnedMesh) return;
    const u = m.userData;
    u.full = u.full || m.geometry;
    const e = m.matrixWorld.elements,
      q = dots / (Math.hypot(e[12] - cam.position.x, e[13] - cam.position.y, e[14] - cam.position.z) || 1),
      b = u.lod || 0;
    const l = lvl(q, b);
    // the whole body sets the size, so that a hat is thinned like the head under it
    if (l && !u.tall) {
      const h = new T.Box3();
      m.parent.traverse(o => {
        if (!o.isSkinnedMesh) return;
        const g = o.userData.full || o.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        h.union(g.boundingBox);
      });
      const z = h.getSize(new T.Vector3());
      u.tall = Math.max(z.x, z.y, z.z);
    }
    set(m, l, u.tall);
    THIN.n[l]++;
  });
}
{
  const sm = R.shadowMap,
    all = sm.render;
  sm.render = function (ls, sc, c) {
    if (!FARL.on || sc !== scene || !ls.includes(farL) || !farL.shadow.needsUpdate || !sm.needsUpdate)
      return all.call(sm, ls, sc, c);
    if (performance.now() - FARL.t > 5000) farList();
    const L = FARL.list;
    for (const o of L) {
      o.g = o.k && FARL.geo.get(o.k);
      o.was = o.off ? o.m.castShadow : o.m.geometry;
      if (o.off) o.m.castShadow = false;
      else if (o.g) o.m.geometry = o.g;
    }
    all.call(sm, [farL], sc, c);
    for (const o of L) {
      if (o.off) o.m.castShadow = o.was;
      else o.m.geometry = o.was;
    }
    sm.needsUpdate = true;
    all.call(
      sm,
      ls.filter(l => l !== farL),
      sc,
      c
    );
  };
}
function draw() {
  farStep();
  thin(performance.now());
  R.info.reset();
  frN++;
  updClouds(0);
  GU.gT.value = skyU.uT.value;
  GU.gFr.value = frN;
  const w = rtM.width,
    h = rtM.height;
  const n = (frN % 8) + 1,
    jx = halt(n, 2) - 0.5,
    jy = halt(n, 3) - 0.5,
    P0 = cam.projectionMatrix.clone(),
    I0 = cam.projectionMatrixInverse.clone();
  cPV.multiplyMatrices(P0, cam.matrixWorldInverse);
  cam.projectionMatrix.elements[8] += (jx * 2) / w;
  cam.projectionMatrix.elements[9] += (jy * 2) / h;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  const PJ = cam.projectionMatrix,
    IJ = cam.projectionMatrixInverse;
  R.setRenderTarget(rtM);
  R.clear();
  R.render(scene, cam);
  R.autoClear = false;
  const z = rtM.depthTexture;
  {
    const u = mAO.uniforms;
    u.t.value = rtM.texture;
    u.d.value = z;
    u.iP.value.copy(IJ);
    u.P.value.copy(PJ);
    u.px.value.set(1 / w, 1 / h);
    u.fr.value = frN;
    pass(mAO, rtA);
    mBl.uniforms.t.value = rtA.texture;
    mBl.uniforms.d.value = z;
    mBl.uniforms.px.value.set(1 / rtA.width, 1 / rtA.height);
    pass(mBl, rtA2);
  }
  const vol = Q.vol > 0 && sunL.shadow.map && farL.shadow.map;
  if (vol) {
    vU.d.value = z;
    vU.n.value = sunL.shadow.map.texture;
    vU.f.value = farL.shadow.map.texture;
    vU.nM.value.copy(sunL.shadow.matrix);
    vU.fM.value.copy(farL.shadow.matrix);
    vU.iP.value.copy(IJ);
    vU.iV.value.copy(cam.matrixWorld);
    vU.cp.value.copy(cam.position);
    vU.ld.value.copy(SUN.light);
    vU.lc.value.copy(sunL.color).multiplyScalar(sunL.intensity);
    vU.fr.value = frN;
    vU.tm.value = skyU.uT.value;
    pass(mVol, rtV);
    mBl.uniforms.t.value = rtV.texture;
    mBl.uniforms.px.value.set(1 / rtV.width, 1 / rtV.height);
    pass(mBl, rtV2);
  }
  _v.copy(cam.position).addScaledVector(SUN.dir, 900).applyMatrix4(cPV);
  const fwd = cam.getWorldDirection(new V3()).dot(SUN.dir);
  mRay.uniforms.d.value = z;
  mRay.uniforms.sp.value.set(_v.x * 0.5 + 0.5, _v.y * 0.5 + 0.5);
  mRay.uniforms.asp.value = W / Hh;
  mRay.uniforms.on.value = ss(0.15, 0.6, fwd) * ss(-0.08, 0.02, SUN.dir.y);
  pass(mRay, rtR);
  cU.t.value = rtM.texture;
  cU.d.value = z;
  cU.ao.value = rtA2.texture;
  cU.r.value = rtR.texture;
  cU.vo.value = rtV2.texture;
  cU.volOn.value = vol ? 1 : 0;
  cU.iP.value.copy(IJ);
  cU.iV.value.copy(cam.matrixWorld);
  cU.cp.value.copy(cam.position);
  cU.ex.value = exposure;
  pass(mCmp, rtC);
  tU.t.value = rtC.texture;
  tU.h.value = rtH[hi].texture;
  tU.d.value = z;
  tU.iPV.value.multiplyMatrices(cam.matrixWorld, I0);
  tU.pPV.value.copy(pPV);
  tU.px.value.set(1 / w, 1 / h);
  tU.rst.value = hReset;
  tU.cp.value.copy(cam.position);
  hi ^= 1;
  pass(mTAA, rtH[hi]);
  pPV.copy(cPV);
  const img = rtH[hi].texture;
  mEye.uniforms.t.value = img;
  mEye.uniforms.p.value = rtE[0].texture;
  mEye.uniforms.k.value = hReset ? 1 : 0.045;
  pass(mEye, rtE[1]);
  rtE.reverse();
  hReset = 0;
  mPre.uniforms.t.value = img;
  mPre.uniforms.px.value.set(0.5 / rtB[0].width, 0.5 / rtB[0].height);
  pass(mPre, rtB[0]);
  for (let i = 1; i < 6; i++) {
    mDn.uniforms.t.value = rtB[i - 1].texture;
    mDn.uniforms.px.value.set(1 / rtB[i - 1].width, 1 / rtB[i - 1].height);
    pass(mDn, rtB[i]);
  }
  for (let i = 5; i > 0; i--) {
    mUp.uniforms.t.value = rtB[i].texture;
    mUp.uniforms.px.value.set(1 / rtB[i].width, 1 / rtB[i].height);
    pass(mUp, rtB[i - 1]);
  }
  if (oU.dofOn.value > 0.01) {
    const u = mDof.uniforms;
    u.t.value = img;
    u.d.value = z;
    u.px.value.set(1 / w, 1 / h);
    pass(mDof, rtD);
  }
  oU.t.value = img;
  oU.b.value = rtB[0].texture;
  oU.e.value = rtE[0].texture;
  oU.df.value = rtD.texture;
  oU.d.value = z;
  oU.px.value.set(1 / w, 1 / h);
  oU.heat.value = ss(0.2, 0.7, SUN.dir.y);
  pass(mOut, null);
  R.autoClear = true;
  cam.projectionMatrix.copy(P0);
  cam.projectionMatrixInverse.copy(I0);
}
// one look straight down on the finished world: roofs in r, ground in g
// spots: [x, z, radius]. Bakes only those places again, for things that arrived after the first bake
function bakeSky(spots) {
  const n = LOWQ ? 512 : 2048,
    rt = new T.WebGLRenderTarget(n, n, {
      type: T.FloatType,
      format: T.RGBAFormat,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter
    }),
    oc = new T.OrthographicCamera(-380, 380, 380, -380, 1, 400);
  oc.position.set(0, 200, 0);
  oc.up.set(0, 0, 1);
  oc.lookAt(0, 0, 0);
  oc.updateMatrixWorld();
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `varying float y;void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(y,0.,0.,1.);}'
  });
  const hid = [];
  scene.traverse(o => {
    if (
      o.visible &&
      (o === skyMesh ||
        o.isPoints ||
        o.isSkinnedMesh ||
        (o.material && (o.material.transparent || o.userData.nosky)))
    ) {
      hid.push(o);
      o.visible = false;
    }
  });
  scene.overrideMaterial = m;
  const e = R.shadowMap.enabled;
  R.shadowMap.enabled = false;
  R.setRenderTarget(rt);
  R.setClearColor(0, 1);
  R.clear();
  R.render(scene, oc);
  R.shadowMap.enabled = e;
  scene.overrideMaterial = null;
  hid.forEach(o => (o.visible = true));
  if (spots) {
    const at = v => clamp(Math.floor(((v + 380) / 760) * n), 0, n - 1),
      hf = GU.gSky.value.image.data;
    for (const [x, z, r] of spots) {
      const i0 = at(x - r),
        j0 = at(z - r),
        w = at(x + r) - i0 + 1,
        h = at(z + r) - j0 + 1,
        q = new Float32Array(w * h * 4);
      R.readRenderTargetPixels(rt, n - i0 - w, j0, w, h, q);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const k = ((j0 + j) * n + i0 + i) * 4;
          // never lower: whatever is far from the player is hidden just now, but it is still there
          SKT.a[k] = Math.max(SKT.a[k], q[(j * w + w - 1 - i) * 4]);
          hf[k] = T.DataUtils.toHalfFloat(SKT.a[k]);
        }
    }
    rt.dispose();
    m.dispose();
    GU.gSky.value.needsUpdate = true;
    R.setRenderTarget(null);
    return;
  }
  const px = new Float32Array(n * n * 4);
  R.readRenderTargetPixels(rt, 0, 0, n, n, px);
  rt.dispose();
  const out = new Float32Array(n * n * 4);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = (j * n + i) * 4;
      // the camera looks down with +z up on screen, so x runs right to left
      const src = (j * n + (n - 1 - i)) * 4,
        x = ((i + 0.5) / n) * 760 - 380,
        z = ((j + 0.5) / n) * 760 - 380;
      out[k] = px[src];
      out[k + 1] = H(x, z);
      out[k + 3] = 1;
    }
  const hf = new Uint16Array(n * n * 4);
  for (let i = 0; i < hf.length; i++) hf[i] = T.DataUtils.toHalfFloat(out[i]);
  const t = new T.DataTexture(hf, n, n, T.RGBAFormat, T.HalfFloatType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  GU.gSky.value = t;
  SKT = { a: out, n };
  GU.gSkyOn.value = 1;
  R.setRenderTarget(null);
}
/* ---------- colliders ---------- */
const CELL = 12,
  GRID = new Map();
let STAMP = 0;
const COL = [];
function addCol(x, y, z, hx, hy, hz, yaw = 0, o = {}) {
  const c = {
    x,
    y,
    z,
    hx,
    hy,
    hz,
    c: Math.cos(yaw),
    s: Math.sin(yaw),
    so: o.so !== false,
    sh: o.sh !== false,
    off: false,
    st: 0,
    wood: !!o.wood,
    m: o.m,
    ref: o.ref
  };
  const ex = Math.abs(hx * c.c) + Math.abs(hz * c.s),
    ez = Math.abs(hx * c.s) + Math.abs(hz * c.c);
  for (let i = Math.floor((x - ex) / CELL); i <= Math.floor((x + ex) / CELL); i++)
    for (let j = Math.floor((z - ez) / CELL); j <= Math.floor((z + ez) / CELL); j++) {
      const k = i * 4096 + j;
      let a = GRID.get(k);
      if (!a) GRID.set(k, (a = []));
      a.push(c);
    }
  COL.push(c);
  return c;
}
const HIT = { t: 0, nx: 0, ny: 0, nz: 0, c: null };
function rayCol(ox, oy, oz, dx, dy, dz, max, flag) {
  // 2D DDA through the grid, slab test against yawed boxes
  STAMP++;
  let i = Math.floor(ox / CELL),
    j = Math.floor(oz / CELL);
  const sx = dx > 0 ? 1 : -1,
    sz = dz > 0 ? 1 : -1,
    // a ray straight along one axis never reaches the next line of the other
    tdx = dx ? Math.abs(CELL / dx) : Infinity,
    tdz = dz ? Math.abs(CELL / dz) : Infinity;
  let tx = dx ? ((dx > 0 ? (i + 1) * CELL : i * CELL) - ox) / dx : Infinity,
    tz = dz ? ((dz > 0 ? (j + 1) * CELL : j * CELL) - oz) / dz : Infinity,
    te = 0,
    best = max;
  HIT.c = null;
  for (let n = 0; n < 80; n++) {
    const a = GRID.get(i * 4096 + j);
    if (a)
      for (const c of a) {
        if (c.st === STAMP || c.off || !c[flag]) continue;
        c.st = STAMP;
        const px = ox - c.x,
          py = oy - c.y,
          pz = oz - c.z,
          lx = px * c.c - pz * c.s,
          lz = px * c.s + pz * c.c,
          ex = dx * c.c - dz * c.s,
          ez = dx * c.s + dz * c.c;
        let t0 = 0,
          t1 = best,
          ax = -1,
          sg = 0;
        let ok = true;
        for (let q = 0; q < 3; q++) {
          const o = q === 0 ? lx : q === 1 ? py : lz,
            d = q === 0 ? ex : q === 1 ? dy : ez,
            h = q === 0 ? c.hx : q === 1 ? c.hy : c.hz;
          if (Math.abs(d) < 1e-8) {
            if (Math.abs(o) > h) {
              ok = false;
              break;
            }
            continue;
          }
          let a0 = (-h - o) / d,
            a1 = (h - o) / d,
            s = -1;
          if (a0 > a1) {
            const m = a0;
            a0 = a1;
            a1 = m;
            s = 1;
          }
          if (a0 > t0) {
            t0 = a0;
            ax = q;
            sg = s;
          }
          if (a1 < t1) t1 = a1;
          if (t0 > t1) {
            ok = false;
            break;
          }
        }
        if (ok && ax >= 0 && t0 < best) {
          best = t0;
          HIT.c = c;
          if (ax === 1) {
            HIT.nx = 0;
            HIT.ny = sg;
            HIT.nz = 0;
          } else {
            const a = ax === 0 ? sg : 0,
              b = ax === 2 ? sg : 0;
            HIT.nx = a * c.c + b * c.s;
            HIT.nz = -a * c.s + b * c.c;
            HIT.ny = 0;
          }
        }
      }
    te = Math.min(tx, tz);
    if (te > best) break;
    if (tx < tz) {
      i += sx;
      tx += tdx;
    } else {
      j += sz;
      tz += tdz;
    }
  }
  HIT.t = best;
  return HIT.c ? best : -1;
}
function rayGround(ox, oy, oz, dx, dy, dz, max) {
  if (ox > 600) return rayUG(ox, oy, oz, dx, dy, dz, max);
  let t = 0,
    st = 0.6;
  while (t < max) {
    const x = ox + dx * t,
      z = oz + dz * t,
      y = oy + dy * t;
    if (y > 45 && dy > 0) return -1;
    const g = y - H(x, z);
    if (g < 0) {
      let a = Math.max(0, t - st),
        b = t;
      for (let i = 0; i < 8; i++) {
        const m = (a + b) / 2;
        oy + dy * m < H(ox + dx * m, oz + dz * m) ? (b = m) : (a = m);
      }
      return b;
    }
    st = clamp(g * 0.45, 0.35, 7);
    t += st;
  }
  return -1;
}
function ray(o, d, max) {
  const a = rayCol(o.x, o.y, o.z, d.x, d.y, d.z, max, 'so'),
    c = HIT.c,
    nx = HIT.nx,
    ny = HIT.ny,
    nz = HIT.nz,
    b = rayGround(o.x, o.y, o.z, d.x, d.y, d.z, a < 0 ? max : a);
  if (b >= 0) return { t: b, g: true, n: new V3(0, 1, 0) };
  if (a >= 0) return { t: a, c, n: new V3(nx, ny, nz) };
  return null;
}
function shaded(x, y, z) {
  if (x > 600) return !ugLit(x, y, z);
  if (WX.on > 0.6 || (SHD.length && inDusk(x, y, z))) return true;
  if (SUN.dir.y < 0.0) return true;
  const d = SUN.dir;
  if (rayCol(x, y, z, d.x, d.y, d.z, 170, 'sh') >= 0) return true;
  return rayGround(x, y + 0.1, z, d.x, d.y, d.z, 120) >= 0;
}
function los(a, b) {
  const d = _l.copy(b).sub(a),
    l = d.length();
  d.multiplyScalar(1 / l);
  return (
    rayCol(a.x, a.y, a.z, d.x, d.y, d.z, l - 0.3, 'so') < 0 &&
    rayGround(a.x, a.y, a.z, d.x, d.y, d.z, l - 0.3) < 0
  );
}
const _l = new V3();
// circle vs boxes; p is feet position. returns floor height
function move(p, r, h, step) {
  let fl = H(p.x, p.z);
  for (let it = 0; it < 2; it++) {
    STAMP++;
    for (let i = Math.floor((p.x - r) / CELL); i <= Math.floor((p.x + r) / CELL); i++)
      for (let j = Math.floor((p.z - r) / CELL); j <= Math.floor((p.z + r) / CELL); j++) {
        const a = GRID.get(i * 4096 + j);
        if (!a) continue;
        for (const c of a) {
          if (c.off || !c.so || c.st === STAMP) continue;
          c.st = STAMP;
          const top = c.y + c.hy,
            bot = c.y - c.hy;
          if (bot > p.y + h) continue;
          const dx = p.x - c.x,
            dz = p.z - c.z,
            lx = dx * c.c - dz * c.s,
            lz = dx * c.s + dz * c.c,
            qx = clamp(lx, -c.hx, c.hx),
            qz = clamp(lz, -c.hz, c.hz);
          let ex = lx - qx,
            ez = lz - qz;
          const d2 = ex * ex + ez * ez;
          if (d2 > r * r) continue;
          if (top <= p.y + step) {
            if (d2 < r * r * 0.5 && top > fl) fl = top;
            continue;
          }
          if (d2 > 1e-9) {
            const d = Math.sqrt(d2),
              k = (r - d) / d;
            ex *= k;
            ez *= k;
          } else {
            const px = c.hx - Math.abs(lx),
              pz = c.hz - Math.abs(lz);
            if (px < pz) {
              ex = (px + r) * Math.sign(lx || 1);
              ez = 0;
            } else {
              ex = 0;
              ez = (pz + r) * Math.sign(lz || 1);
            }
          }
          p.x += ex * c.c + ez * c.s;
          p.z += -ex * c.s + ez * c.c;
        }
      }
  }
  if (p.x > 600 && p.x < 1200) pushUG(p, r);
  return fl;
}
