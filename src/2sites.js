/* ---------- places off the road ---------- */
// below ground lives far to the east of the county, where nobody walks
const MX = 1000,
  CX_ = 1400,
  SX_ = 1800;
let UG = null;
const ENTR = { mine: [250, 103.5], chapel: [-210, -209.5], hold: [-251.5, 150.4] },
  UGIN = { mine: [MX, 2.5, 0], chapel: [CX_, 15.4, 0], hold: [SX_, 5.6, 0] },
  UGN = {
    mine: ['The Lucky Thursday', 'Whatever they struck, it is still lit'],
    chapel: ['Saint Below', 'They are on verse four thousand and nine'],
    hold: ['The hold of the Patient Mercy', '']
  };
const MSEG = [
  [0, 5, 0, -16, 2.5, 3.3],
  [0, -16, -14, -26, 2.3, 3],
  [-20, -32, -23, -35, 8, 5.4],
  [0, -16, 13, -24, 2.3, 3],
  [18, -28, 20, -30, 5.4, 4.2],
  [-22, -35, -15, -54, 2.7, 3.3],
  [-7, -66, 7, -70, 13, 9.5],
  [8, -70, 26, -62, 2.4, 3],
  [27, -62, 31, -54, 5.6, 4.6],
  [31, -50, 20, -30, 2.1, 2.8]
];
// the two halls under the mine, see 9deep
const DSEG = [
  [100, -11, 100, -28, 3.2, 3.6],
  [92, -37, 108, -42, 10, 7],
  [84, -44, 79, -55, 3.6, 3.6],
  [115, -44, 121, -55, 3.6, 3.6],
  [79, -56, 121, -56, 2.9, 3.2],
  [165, -11, 165, -24, 3.2, 3.6],
  [165, -23, 156, -33, 2.8, 3.2],
  [165, -23, 176, -36, 2.8, 3.2],
  [155, -34, 151, -36, 7, 5.4],
  [176, -38, 179, -44, 7, 5.4],
  [154, -38, 161, -56, 2.8, 3.2],
  [177, -44, 170, -56, 2.8, 3.2],
  [161, -58, 170, -60, 8, 6.4]
];
const MCOL = [
  [-9, -72, 1],
  [4, -63, 1.2],
  [12, -75, 0.9],
  [-2, -75.5, 0.8],
  [-24, -31.5, 0.7]
];
const ugFloor = (x, z) =>
  x > 1200
    ? 0
    : -3.4 * ss(-12, -60, z) - 1.1 * ss(-26, -34, z) + 0.7 * (pn((x - MX) * 0.13, z * 0.13, 0, 41) - 0.5);
function caveD(x, y, z) {
  const X = x - MX,
    fy = y - ugFloor(x, z);
  let m = -99;
  for (const s of X > 60 ? DSEG : MSEG) {
    const dx = s[2] - s[0],
      dz = s[3] - s[1],
      t = clamp(((X - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz), 0, 1),
      q = Math.hypot((X - s[0] - dx * t) / s[4], (z - s[1] - dz * t) / s[4], Math.max(0, fy) / s[5]),
      v = (1 - q) * Math.min(s[4], s[5]);
    if (v > m) m = v;
  }
  for (const c of MCOL) {
    const v = Math.hypot(X - c[0], z - c[1]) - (c[2] + 0.1 * (fy - 2.4) * (fy - 2.4));
    if (v < m) m = v;
  }
  return (
    m +
    1.1 * (pn(X * 0.42 + y * 0.31, z * 0.42 - y * 0.27, 0, 31) - 0.5) +
    0.45 * (pn(X * 1.3 - y * 1.1, z * 1.3 + y * 0.9, 0, 32) - 0.5)
  );
}
function rayUG(ox, oy, oz, dx, dy, dz, max) {
  let t = 0;
  while (t < max) {
    const x = ox + dx * t,
      y = oy + dy * t,
      z = oz + dz * t,
      f = y - ugFloor(x, z),
      v = x > 1200 ? f : Math.min(f, caveD(x, y, z));
    if (v < 0.03) return t;
    t += clamp(v * 0.6, 0.06, 1.4);
  }
  return -1;
}
function pushUG(p, r) {
  for (let k = 0; k < 3; k++) {
    const y = p.y + 0.9,
      d = caveD(p.x, y, p.z);
    if (d >= r) return;
    const e = 0.25,
      gx = caveD(p.x + e, y, p.z) - caveD(p.x - e, y, p.z),
      gz = caveD(p.x, y, p.z + e) - caveD(p.x, y, p.z - e),
      l = Math.hypot(gx, gz) || 1;
    p.x += (gx / l) * (r - d);
    p.z += (gz / l) * (r - d);
  }
}
// sunstone that still gives light: it holds up their halos until somebody breaks it
const CRY = [];
function ugLit(x, y, z) {
  for (const c of CRY)
    if (c.on) {
      const dx = c.x - x,
        dy = c.y - y,
        dz = c.z - z,
        l = Math.hypot(dx, dy, dz);
      if (
        l < c.r &&
        (l < 0.8 ||
          (rayUG(x, y, z, dx / l, dy / l, dz / l, l - 0.7) < 0 &&
            rayCol(x, y, z, dx / l, dy / l, dz / l, l - 0.7, 'so') < 0))
      )
        return true;
    }
  return false;
}
function hitCry(o, d, mx) {
  for (const c of CRY)
    if (c.on) {
      const x = c.x - o.x,
        y = c.y - o.y,
        z = c.z - o.z,
        k = x * d.x + y * d.y + z * d.z;
      if (k > 0 && k < mx + 0.8 && x * x + y * y + z * z - k * k < 0.62) return c;
    }
  return null;
}
function breakCry(c) {
  if (!c.on) return;
  c.on = false;
  c.g.visible = false;
  c.l.i = 0;
  const p = new V3(c.x, c.y, c.z);
  SFX.halo(p);
  SFX.tink(p);
  SFX.boom(p);
  burst(p, 70, 8, 1.4, 0.12, GOLDP, { add: 1, g: 9 });
  dropMat('sun', 2, p);
  if (!P.q.cry) {
    P.q.cry = 1;
    toast('Sunstone. Break it and whoever it was lighting is left in the dark.', 7);
  }
}
let cryM;
function crystal(x, y, z, s = 1, r = 11) {
  cryM =
    cryM ||
    new T.MeshStandardMaterial({
      color: 0xffc060,
      emissive: 0xff9a20,
      emissiveIntensity: 2.6,
      roughness: 0.18,
      metalness: 0.1,
      flatShading: true
    });
  const g = new T.Group(),
    R0 = rng((x * 7 + z * 3) | 0);
  for (let i = 0; i < 7; i++) {
    const h = (i ? 0.35 + R0() * 0.5 : 1.05) * s,
      q = new T.Mesh(
        new T.CylinderGeometry(0.02, 0.11 * s * (i ? 0.7 + R0() * 0.4 : 1.3), h, 6).translate(0, h / 2, 0),
        cryM
      ),
      a = R0() * TAU;
    q.rotation.set(Math.cos(a) * (i ? 0.65 : 0.1), R0() * 3, Math.sin(a) * (i ? 0.65 : 0.1));
    q.userData.nosky = 1;
    g.add(q);
  }
  g.position.set(x, y, z);
  scene.add(g);
  const c = { x, y: y + 0.4 * s, z, r, on: true, g, l: { x, y: y + 0.9 * s, z, r: 14, i: 55, c: 0xffdc9c } };
  CRY.push(c);
  LAMPS.push(c.l);
  return c;
}
/* smooth caves: surface nets over the shape above */
function caveMesh(x0 = -34, x1 = 42, z0 = -89, z1 = 9) {
  const S = 0.62,
    y0 = -7,
    y1 = 7.5,
    nx = Math.ceil((x1 - x0) / S),
    ny = Math.ceil((y1 - y0) / S),
    nz = Math.ceil((z1 - z0) / S),
    N1 = nx + 1,
    N2 = N1 * (ny + 1),
    V = new Float32Array(N2 * (nz + 1));
  const f = (X, y, z) =>
    Math.min(caveD(X + MX, y, z), y - ugFloor(X + MX, z) + 0.1 * (pn(X * 1.1, z * 1.1, 0, 33) - 0.5));
  for (let k = 0; k <= nz; k++)
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) V[k * N2 + j * N1 + i] = f(x0 + i * S, y0 + j * S, z0 + k * S);
  const id = new Int32Array(N2 * (nz + 1)).fill(-1),
    p = [],
    n = [],
    c = [],
    ix = [],
    off = [0, 1, N1, N1 + 1, N2, N2 + 1, N2 + N1, N2 + N1 + 1];
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const q = k * N2 + j * N1 + i;
        let m = 0;
        for (let a = 0; a < 8; a++) if (V[q + off[a]] > 0) m |= 1 << a;
        if (m === 0 || m === 255) continue;
        let sx = 0,
          sy = 0,
          sz = 0,
          cn = 0;
        for (let a = 0; a < 8; a++)
          for (const b of [1, 2, 4])
            if (!(a & b)) {
              const u = V[q + off[a]],
                v = V[q + off[a | b]];
              if (u > 0 !== v > 0) {
                const t = u / (u - v);
                sx += (a & 1) + (b === 1 ? t : 0);
                sy += ((a >> 1) & 1) + (b === 2 ? t : 0);
                sz += ((a >> 2) & 1) + (b === 4 ? t : 0);
                cn++;
              }
            }
        const X = x0 + (i + sx / cn) * S,
          Y = y0 + (j + sy / cn) * S,
          Z = z0 + (k + sz / cn) * S,
          e = 0.18;
        let gx = f(X + e, Y, Z) - f(X - e, Y, Z),
          gy = f(X, Y + e, Z) - f(X, Y - e, Z),
          gz = f(X, Y, Z + e) - f(X, Y, Z - e);
        const l = Math.hypot(gx, gy, gz) || 1;
        id[q] = p.length / 3;
        p.push(X + MX, Y, Z);
        n.push(gx / l, gy / l, gz / l);
        const b = 0.55 + 0.45 * pn(X * 0.3, Z * 0.3 + Y * 0.4, 0, 34),
          o = ss(0.62, 0.72, pn(X * 0.5 + Y, Z * 0.5 - Y * 0.8, 0, 35));
        c.push(b * (0.8 + 0.5 * o), b * (0.8 + 0.22 * o), b * (0.84 - 0.25 * o));
      }
  for (let k = 1; k < nz; k++)
    for (let j = 1; j < ny; j++)
      for (let i = 1; i < nx; i++) {
        const q = k * N2 + j * N1 + i,
          u = V[q] > 0;
        const F = (b, A, B, C, D) => {
          if (u === V[q + b] > 0) return;
          const a = id[A],
            e = id[B],
            g = id[C],
            h = id[D];
          if (a < 0 || e < 0 || g < 0 || h < 0) return;
          u ? ix.push(a, g, e, a, h, g) : ix.push(a, e, g, a, g, h);
        };
        F(1, q, q - N1, q - N1 - N2, q - N2);
        F(N1, q, q - N2, q - N2 - 1, q - 1);
        F(N2, q, q - 1, q - 1 - N1, q - N1);
      }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  G.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  G.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  G.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  G.setIndex(ix);
  const old = MAT.cave,
    m = (MAT.cave =
      old ||
      new T.MeshStandardMaterial({
        map: AS.t.cliff.map,
        normalMap: AS.t.cliff.nor,
        vertexColors: true,
        roughness: 0.95,
        envMapIntensity: 0.5,
        side: T.DoubleSide
      }));
  if (!old)
    m.onBeforeCompile = q => {
      T.GHOOK.call(m, q);
      q.vertexShader = q.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW,vWn;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vWn=normal;');
      q.fragmentShader = q.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW,vWn;')
        .replace(
          '#include <map_fragment>',
          'vec3 tw=pow(abs(normalize(vWn)),vec3(4.));tw/=tw.x+tw.y+tw.z;vec3 qq=vW*.23;diffuseColor.rgb*=(texture2D(map,qq.zy).rgb*tw.x+texture2D(map,qq.xz).rgb*tw.y+texture2D(map,qq.xy).rgb*tw.z)*1.05;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.35,.5,.15))),.45);'
        )
        .replace(
          '#include <normal_fragment_maps>',
          '{vec3 Ng=normalize(vWn);vec3 nx=texture2D(normalMap,qq.zy).xyz*2.-1.,ny=texture2D(normalMap,qq.xz).xyz*2.-1.,nz=texture2D(normalMap,qq.xy).xyz*2.-1.;vec3 wn=normalize(Ng+1.3*(vec3(0.,nx.y,nx.x)*tw.x+vec3(ny.x,0.,ny.y)*tw.y+vec3(nz.xy,0.)*tw.z));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}'
        );
    };
  const M = new T.Mesh(G, m);
  M.receiveShadow = true;
  M.userData.nosky = 1;
  scene.add(M);
}
/* going down and coming back */
function goUG(k) {
  P.black = 1.3;
  SFX.creak(P.p);
  const u = UGIN[k];
  UG = k;
  P.p.set(u[0], 0, u[1]);
  P.p.y = H(u[0], u[1]) + 0.1;
  P.v.set(0, 0, 0);
  P.yaw = u[2];
  P.pitch = 0;
  hideUp();
  if (k !== 'hold') P.home = { x: ENTR[k][0], z: ENTR[k][1] };
  if (P.ride) dismount();
  big(...UGN[k]);
  if (!P.lampOn && P.lamp) P.lampOn = true;
  if (!P.q['u_' + k]) {
    P.q['u_' + k] = 1;
    gainXP(30);
  }
  setTimeout(save, 50);
}
function upUG() {
  if (!UG) return;
  const e = ENTR[UG];
  P.black = 1.3;
  SFX.creak(P.p);
  UG = null;
  P.p.set(e[0], H(...e) + 0.1, e[1]);
  const y = rayCol(e[0], P.p.y + 8, e[1], 0, -1, 0, 8.2, 'so');
  if (e === ENTR.hold && y >= 0) P.p.y += 8 - y + 0.05;
  P.v.set(0, 0, 0);
  hideUp();
  save();
}
let UGL = null,
  HID = [];
function hideUp() {
  if (!UGL) {
    UGL = [];
    const w = new V3();
    for (const o of scene.children) {
      let x = o.position.x,
        rr = 0;
      if (o.isMesh) {
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        const c = o.isInstancedMesh
          ? o.boundingSphere || o.geometry.boundingSphere
          : o.geometry.boundingSphere;
        rr = c.radius + Math.abs(c.center.z);
        x = c.center.x + (o.isInstancedMesh ? 0 : o.position.x);
      }
      if (x > 900 && x < 1900 && rr < 170) UGL.push(o);
    }
  }
  const S = new Set(UGL);
  for (const o of UGL) o.visible = !!UG && !o.userData.gone;
  for (const c of CRY) c.g.visible = !!UG && c.on;
  for (const b of BOXES) if (b.x > 600) b.g.visible = !!UG && !b.hid;
  for (const p of PAGES) if (p.x > 600) p.m.visible = !!UG && !p.got;
  for (const o of HID) o.visible = true;
  HID = [];
  if (UG)
    for (const o of scene.children)
      if (
        (o.isMesh || o.isInstancedMesh) &&
        o.visible &&
        !S.has(o) &&
        o !== chain &&
        !o.material.transparent
      ) {
        const b = o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere;
        if (
          b &&
          (b.radius > 2.5 || (b.center.x + o.position.x < 600 && b.radius > 1)) &&
          b.center.x + o.position.x < 600
        ) {
          HID.push(o);
          o.visible = false;
        }
      }
  if (DR.gr) {
    DR.gr.count = DR.st.count = 0;
    DR.ux = 1e9;
  }
}
/* ---------- building them ---------- */
let LENS = null,
  POOLW = null,
  STN = [],
  TOB = null,
  rockG;
const rockBlob = (s, sx, sy, sz) => {
  const g = new T.IcosahedronGeometry(1, 3),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      f =
        0.72 +
        0.34 * pn(x * 1.3 + s, y * 1.3 + z + s, 0, 51) +
        0.16 * pn(x * 3.4 + s, z * 3.4 + y * 2, 0, 52);
    p.setXYZ(i, x * f * sx, Math.max(-0.2, y) * f * sy, z * f * sz);
  }
  g.computeVertexNormals();
  smooth(g);
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) * 0.35 + p.getZ(i) * 0.3, p.getY(i) * 0.35);
  return g;
};
function palmG() {
  const B = new Batch(),
    pts = [...Array(9)].map((_, i) => {
      const t = i / 8;
      return new V3(Math.sin(t * 1.3) * 1.15, t * 6.4, 0.25 * Math.sin(t * 2));
    }),
    tr = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.16, 10),
    P0 = tr.attributes.position;
  for (let i = 0; i < P0.count; i++) {
    const y = P0.getY(i),
      k = 1.25 - 0.055 * y + 0.1 * ((y * 3.4) % 1);
    const c = pts[Math.min(8, Math.max(0, Math.round(y / 0.8)))];
    P0.setX(i, c.x + (P0.getX(i) - c.x) * k);
    P0.setZ(i, c.z + (P0.getZ(i) - c.z) * k);
  }
  tr.computeVertexNormals();
  B.geo('leaf', tr, 0, 0, 0, 0x7a6248);
  const top = pts[8],
    r = rng(5);
  const p = [],
    n = [],
    c = [],
    ix = [],
    q3 = (a, b, d, s) => {
      const k = p.length / 3;
      for (const v of [a, b, d]) p.push(v.x, v.y, v.z);
      for (let i = 0; i < 3; i++) {
        n.push(0.1, 0.95, 0.1);
        c.push(s[0], s[1], s[2]);
      }
      ix.push(k, k + 1, k + 2);
    };
  for (let f = 0; f < 17; f++) {
    const a = f * 2.4,
      up = f < 6 ? 0.95 : f < 12 ? 0.45 : -0.25,
      L = 2.5 + r() * 0.6,
      dead = f > 14,
      at = t =>
        new V3(
          top.x + Math.cos(a) * L * t * (1 - 0.12 * t),
          top.y + up * L * t * 0.62 - 1.45 * t * t * (1 + (0.45 - up) * 0.4),
          top.z + Math.sin(a) * L * t * (1 - 0.12 * t)
        ),
      sd = new V3(-Math.sin(a), 0, Math.cos(a));
    for (let i = 1; i < 21; i++) {
      const t = i / 21,
        o = at(t),
        d = at(Math.min(1, t + 0.02))
          .sub(o)
          .normalize(),
        l = 0.62 * Math.sin(Math.min(1, t * 1.15 + 0.12) * PI * 0.92) + 0.1,
        s = dead ? [0.42, 0.31, 0.16] : [0.2 + 0.1 * r(), 0.3 + 0.09 * r(), 0.1];
      for (const k of [-1, 1]) {
        const e = o
          .clone()
          .addScaledVector(sd, k * l * 0.86)
          .addScaledVector(d, l * 0.55);
        e.y -= l * 0.42;
        q3(o.clone().addScaledVector(d, -0.035), o.clone().addScaledVector(d, 0.035), e, s);
      }
    }
  }
  for (const [g, m] of [[p, 0]]) {
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    G.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    G.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    G.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
    G.setIndex(ix);
    const t = B.b.leaf,
      H0 = new T.BufferGeometry();
    H0.setAttribute('position', new T.Float32BufferAttribute(t.p, 3));
    H0.setAttribute('normal', new T.Float32BufferAttribute(t.n, 3));
    H0.setAttribute('color', new T.Float32BufferAttribute(t.c, 3));
    H0.setAttribute('uv', new T.Float32BufferAttribute(t.u, 2));
    H0.setIndex(t.i);
    return [H0, G];
  }
}
const grpAdd = (m, x, y, z, ry = 0) => {
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  return m;
};
function sites2() {
  let B;
  const mk = k => {
    const s = SITES[k];
    B = new Batch();
    B.x = s.x;
    B.y = s.h;
    B.z = s.z;
    return s;
  };
  /* OASIS */
  {
    const s = mk('oasis'),
      wm = new T.MeshStandardMaterial({
        color: 0x12343a,
        roughness: 0.07,
        metalness: 0.25,
        normalMap: AS.t.ripple.nor,
        normalScale: new T.Vector2(0.16, 0.16),
        envMapIntensity: 1.5,
        transparent: true,
        opacity: 0.86
      });
    const nm = (wm.normalMap = AS.t.ripple.nor.clone());
    nm.repeat.set(5, 5);
    nm.needsUpdate = true;
    const w = new T.Mesh(new T.CircleGeometry(11.6, 64).rotateX(-PI / 2), wm);
    w.position.set(s.x, s.h - 0.62, s.z);
    w.receiveShadow = true;
    scene.add(w);
    POOLW = w;
    const [tg, lg] = palmG(),
      pm = new T.MeshStandardMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        roughness: 0.8,
        envMapIntensity: 0.7
      });
    pm.sway = 0.02;
    const Lp = [],
      r = rng(12);
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU + r() * 0.4,
        d = 12.5 + r() * 5;
      Lp.push([s.x + Math.cos(a) * d, s.z + Math.sin(a) * d, r() * TAU, 0.8 + r() * 0.45]);
    }
    for (const g of [tg, lg]) {
      const I = new T.InstancedMesh(g, pm, Lp.length),
        M = new T.Matrix4();
      Lp.forEach(([x, z, a, k], i) => {
        M.compose(new V3(x, H(x, z) - 0.1, z), new T.Quaternion().setFromAxisAngle(UPV, a), new V3(k, k, k));
        I.setMatrixAt(i, M);
        if (g === tg) addCol(x, H(x, z) + 2, z, 0.17, 2.2, 0.17);
      });
      I.castShadow = I.receiveShadow = true;
      I.frustumCulled = false;
      if (g === lg) I.userData.nosky = 0;
      scene.add(I);
    }
    const tu = tuft();
    for (const [n, r0, r1, sc, col] of [
      [260, 10.2, 13, 1.15, 0x6f8a3a],
      [190, 12.5, 20, 0.8, 0x8a8a44]
    ]) {
      const m = new T.MeshStandardMaterial({
        color: col,
        vertexColors: true,
        side: T.DoubleSide,
        roughness: 1
      });
      m.sway = 0.12;
      const I = new T.InstancedMesh(tu, m, n),
        M = new T.Matrix4();
      for (let i = 0; i < n; i++) {
        const a = r() * TAU,
          d = lerp(r0, r1, r()),
          x = s.x + Math.cos(a) * d,
          z = s.z + Math.sin(a) * d,
          k = sc * (0.7 + r() * 0.8);
        M.compose(
          new V3(x, H(x, z) - 0.03, z),
          new T.Quaternion().setFromAxisAngle(UPV, r() * 6),
          new V3(k, k * (1 + r() * 0.5), k)
        );
        I.setMatrixAt(i, M);
      }
      I.receiveShadow = true;
      I.castShadow = n > 200;
      I.computeBoundingSphere();
      scene.add(I);
      CULL.push(I);
    }
    for (let i = 0; i < 7; i++) {
      const a = r() * TAU,
        d = 11 + r() * 2;
      put(
        'namaqualand_boulder_0' + (4 + (i % 3)),
        s.x + Math.cos(a) * d,
        H(s.x + Math.cos(a) * d, s.z + Math.sin(a) * d) - 0.1,
        s.z + Math.sin(a) * d,
        r() * 6,
        0.5 + r() * 0.6
      );
    }
    for (let i = 0; i < 8; i++) {
      const a = r() * TAU,
        d = 14 + r() * 5,
        x = s.x + Math.cos(a) * d,
        z = s.z + Math.sin(a) * d;
      put('shrub_02#' + (i % 3), x, H(x, z) - 0.05, z, r() * 6, 0.8 + r() * 0.5);
    }
    for (let i = 0; i < 4; i++) {
      const a = 0.6 + (i * PI) / 2,
        x = s.x + Math.cos(a) * 10.9,
        z = s.z + Math.sin(a) * 10.9;
      USE.push({
        x,
        y: s.h - 0.1,
        z,
        r: 3.4,
        pr: 0,
        label: () => 'Drink and fill your canteens',
        use: fillUp
      });
    }
    {
      const x = s.x - 14,
        z = s.z + 7,
        y = H(x, z);
      put('stone_fire_pit', x, y, z, 0, 0.8);
      put('painted_wooden_bench', x + 2, H(x + 2, z), z + 0.6, -1.4, 1);
      mkPage('oasis1', x + 1.1, H(x + 1.1, z - 1) + 0.02, z - 1);
      mkBox(null, 'crate', x - 1.8, H(x - 1.8, z + 1), z + 1, 0.8, { id: 's_oa', tier: 1 });
    }
    const mx = s.x + 1.5,
      mz = s.z - 7.6;
    OAS.x = mx;
    OAS.z = mz;
    OAS.y = s.h - 0.9;
    USE.push({
      x: mx,
      y: s.h - 0.7,
      z: mz,
      r: 3.6,
      pr: 3,
      label: () => (!P.rel.midnight && OAS.dk ? 'Reach into the dark water' : null),
      use() {
        if (P.rel.midnight) return;
        P.rel.midnight = 1;
        SFX.gulp();
        dropItem('gun', new V3(P.p.x, P.p.y + 1.4, P.p.z), { gun: relic('midnight', P.lv + 1) });
        big('Midnight Special', 'It likes you, it thinks');
        save();
      }
    });
    B.done();
  }
  /* SHIP */
  {
    const s = mk('ship'),
      y = s.h - 1.5;
    put('dutch_ship_medium', s.x, y, s.z, 0, 1, { rx: 0.045, rz: 0.03 });
    const dk = y + 3.72;
    B.col(-2.6, 2.05, 0, 5, 0.17, 2.45);
    B.col(-9.2, 3.55, 0, 1.9, 0.2, 1.9);
    B.col(3.7, 3.45, 0, 1.5, 0.2, 2.1);
    B.col(6.8, 2.75, 0, 1.9, 0.2, 1.1);
    for (const k of [-1, 1]) {
      B.col(-7.2, 1, k * 2.45, 3.2, 1.75, 0.3);
      B.col(-1.1, 1, k * 2.5, 2.6, k > 0 ? 1.05 : 1.75, 0.3);
      B.col(3.6, 1.3, k * 2.35, 2.1, 2.4, 0.3);
      B.col(-9.6, 2.2, k * 1.75, 1.7, 2.4, 0.3);
      B.col(7.2, 1.2, k * 1.1, 1.8, 1.9, 0.35, { ry: k * 0.28 });
      if (k < 0) B.col(-1.1, 2.4, k * 2.55, 2.6, 0.5, 0.12);
    }
    B.col(-11, 2, 0, 0.25, 2.6, 1.6);
    B.col(8.9, 1.5, 0, 0.8, 2.2, 0.5);
    B.col(-5.6, 2.9, 0, 0.12, 1.4, 1.4, { sh: false });
    for (const x of [-4, 1.6, -8.6]) B.col(x, 8, 0, 0.2, 8, 0.2);
    // the gangplank
    for (let i = 0; i < 9; i++)
      B.col(-1.4, 0.14 + i * 0.255, 8.2 - i * 0.58, 0.62, 0.14 + i * 0.02, 0.31, { sh: false });
    B.at(-1.4, 0, 0, 0, () => {
      B.box('wood', 1.2, 0.09, 6.1, 0, 1.22, 5.75, 0x8a7058, { col: false, rx: 0.418, rot: 0 });
      for (let i = 0; i < 9; i++)
        B.box('wood', 1.2, 0.05, 0.07, 0, 0.12 + i * 0.262, 8.25 - i * 0.59, 0x6a5440, {
          col: false,
          rx: 0.418
        });
    });
    const r = rng(4);
    for (let i = 0; i < 9; i++) {
      const a = r() * TAU,
        x = s.x + Math.cos(a) * (12 + r() * 9),
        z = s.z + Math.sin(a) * (7 + r() * 10);
      if (Math.abs(x - s.x + 1.4) < 2 && z > s.z) continue;
      put('wooden_barrels_01#' + (1 + (i % 4)), x, H(x, z) - 0.05, z, r() * 6, 1);
    }
    for (const [x, z, a] of [
      [9, 9, 0.7],
      [-13, 7, 2.4]
    ]) {
      put('cannon_01', s.x + x, H(s.x + x, s.z + z) - 0.04, s.z + z, a, 1.1);
      B.col(x, 0.4, z, 0.5, 0.4, 0.9, { ry: a });
    }
    mkBox(B, 'crate', -3.4, 2.24, 1.1, 0.4, { id: 's_sh1', tier: 1 });
    mkBox(B, 'chest', -9.6, 3.76, 0, PI / 2, { id: 's_sh2', tier: 2 });
    USE.push({
      x: s.x + 3.5,
      y: s.h + 2.9,
      z: s.z,
      r: 2.6,
      pr: 2,
      label: () => 'Go below',
      use() {
        goUG('hold');
      }
    });
    ENTR.hold = [s.x + 1, s.z + 0.6];
    B.box('wood', 0.12, 1.35, 1, 2.1, 2.95, 0, 0x4a3626, { col: false });
    B.box('iron', 0.05, 0.08, 0.3, 2.03, 2.95, 0.3, 0xffffff, { col: false });
    B.col(2.35, 3, 0, 0.2, 0.8, 1.8, { sh: false });
    B.done();
  }
  /* MINE HEAD */
  {
    const s = mk('mine');
    B.at(0, 0, 0, 0, () => {
      for (const [x, z, a, k] of [
        [-4.6, 2, 0.4, 1.5],
        [4.8, 2.2, -0.15, 1.6],
        [0, -1.5, 0, 2]
      ]) {
        put('mesa_a', s.x + x, s.h - 1.2, s.z + z - 4.2, a, k * 0.75, { c: new T.Color(0.74, 0.6, 0.5) });
        B.col(x, 2.2, z - 3, k * 4.6 * (x ? 0.72 : 1), 3.6, x ? 1.9 : 1.6, { ry: a });
      }
      PW(B, 'minegate', 0, -0.08, 6.2, 0, 1);
      for (const k of [-1, 1]) {
        B.col(k * 2.05, 2.6, 6.2, 0.42, 2.6, 0.45);
        B.col(k * 3.1, 1.1, 6.4, 1, 1.2, 1);
      }
      B.box('plain', 3.7, 4.3, 0.1, 0, 2, 5.35, 0x030202, { col: false });
      B.col(0, 1.9, 5.2, 2, 2.2, 0.2);
      sign(B, 'LUCKY THURSDAY', 2.9, 0.5, 0, 4.28, 6.75);
      for (let i = 0; i < 20; i++)
        B.box('wood', 1.5, 0.1, 0.2, 0, 0.02, 6.4 + i * 0.72, 0x5a4636, { col: false, rot: 1 });
      for (const q of [-0.42, 0.42]) B.box('iron', 0.06, 0.1, 14.4, q, 0.1, 13.2, 0x7a6a5a, { col: false });
      // the cart
      PW(B, 'minecart', 0, 0.12, 12.6, 0, 1);
      B.col(0, 0.65, 12.6, 0.55, 0.6, 0.95);
      B.at(0, 0.12, 12.6, 0, () => B.geo('rock', rockBlob(3, 0.42, 0.3, 0.62), 0, 1.0, 0, 0x6a5a50));
      PW(B, 'minecart', 4.2, 0.05, 14.6, 1.1, 1, { rz: 1.35 });
      B.col(4.2, 0.5, 14.6, 0.8, 0.5, 0.8);
      // headframe
      B.at(-9.5, 0, 10, 0.3, () => {
        for (const x of [-1, 1])
          for (const z of [-1, 1])
            B.box('wood', 0.24, 9.2, 0.24, x * 1.35, 4.5, z * 1.35, 0x7a6048, {
              col: false,
              rz: x * 0.12,
              rx: -z * 0.12
            });
        for (const y of [1.8, 4.4, 7])
          for (const k of [-1, 1]) {
            const w = 3.8 - y * 0.27;
            B.box('wood', w, 0.16, 0.16, 0, y, (k * w) / 2.15, 0x6a5038, { col: false, rot: 1 });
            B.box('wood', 0.16, 0.16, w, (k * w) / 2.15, y, 0, 0x6a5038, { col: false });
          }
        B.geo('iron', new T.TorusGeometry(0.95, 0.07, 8, 30), 0, 9.4, 0, 0x5a4a40);
        for (let i = 0; i < 4; i++)
          B.box('iron', 0.05, 1.85, 0.05, 0, 9.4, 0, 0x5a4a40, { col: false, rz: (i * PI) / 4 });
        B.cyl('iron', 0.012, 0.012, 9, 0.9, 4.8, 0, 0x2a2420, { seg: 5 });
        B.box('wood', 2.6, 0.7, 2.6, 0, 0.25, 0, 0x5a4636, {});
      });
    });
    B.at(11, 0, 8, -0.9, () =>
      house(B, {
        w: 6,
        d: 5.5,
        h: 2.9,
        gable: 1.6,
        col: 0x8a7058,
        fw: [2],
        sw: [0],
        fill(y) {
          F.bed(B, -2, y, -1.2, 0);
          F.table(B, 1.4, y, -0.6, 0.5);
          F.chair(B, 1.4, y, 0.3, PI);
          mkBox(B, 'crate', 2.2, y, -1.9, 0.3, { id: 's_mi0', tier: 1, dim: 0.9 });
          F.lantern(B, 1.4, y + 0.82, -0.6);
        }
      })
    );
    PW(B, 'picke_dirty_01', 2.5, 0.06, 8.5, 0.6, 1, { rx: PI / 2 - 0.05 });
    PW(B, 'wooden_barrels_01#2', -3.4, 0, 8.4, 1);
    USE.push({
      x: s.x,
      y: s.h + 1.5,
      z: s.z + 6.4,
      r: 2.8,
      pr: 3,
      label: () => 'Go down into the mine',
      use() {
        goUG('mine');
      }
    });
    ENTR.mine = [s.x, s.z + 8.6];
    B.done();
  }
  /* OBSERVATORY */
  {
    const s = mk('obs'),
      N = 22,
      R0 = 5.4,
      az = 135 * D2R,
      el = 50 * D2R;
    B.cyl('rock', 7, 7.4, 0.5, 0, 0.05, 0, 0x9a8a78, { seg: 44, uv: [12, 1] });
    for (let i = 0; i < 4; i++) B.col(0, 0.05, 0, 6.6, 0.25, 2.8, { ry: (i * PI) / 4, sh: false });
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU,
        door = i === 0;
      const X = Math.sin(a) * R0,
        Z = Math.cos(a) * R0,
        w = (TAU * R0) / N + 0.06;
      if (door) {
        B.box('adobe', w, 1.3, 0.5, X, 4.15, Z, 0xc9b498, { ry: a });
        continue;
      }
      B.box('adobe', w, 4.5, 0.5, X, 2.55, Z, 0xc9b498, { ry: a, inn: [0, 0] });
      if (i % 4 === 2)
        B.box('rock', 0.4, 4.6, 0.75, X * 1.03, 2.4, Z * 1.03, 0xb09a80, { ry: a, col: false });
    }
    B.cyl('rock', 5.95, 5.95, 0.4, 0, 4.95, 0, 0xb09a80, { seg: 44, open: true, uv: [12, 1] });
    {
      const g = new T.SphereGeometry(5.7, 60, 18, 0, TAU - 0.36, 0, PI / 2);
      g.rotateY(-(PI / 2 - az) + PI + 0.18 + PI);
      const M = new T.Mesh(
        g,
        MAT.tin2 ||
          (MAT.tin2 = new T.MeshStandardMaterial({
            color: 0x9a6a48,
            map: AS.t.tin.map,
            normalMap: AS.t.tin.nor,
            metalness: 0.5,
            roughness: 0.75,
            side: T.DoubleSide,
            envMapIntensity: 0.8
          }))
      );
      M.position.set(s.x, s.h + 5, s.z);
      M.castShadow = M.receiveShadow = true;
      scene.add(M);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        if (Math.abs(angD(a, PI - az)) < 0.35) continue;
        for (let k = 0; k < 3; k++) {
          const e = (((k + 0.5) / 3) * PI) / 2;
          B.col(
            Math.sin(a) * Math.cos(e) * 5.7,
            5 + Math.sin(e) * 5.7,
            Math.cos(a) * Math.cos(e) * 5.7,
            1.35 * Math.cos(e) + 0.2,
            1.1 - k * 0.25,
            0.35 + k * 0.5,
            { ry: a, so: true }
          );
        }
      }
    }
    // the telescope looks where the sun should be
    {
      const d = dirOf(az, el, new V3()),
        g = grp(C_ => {
          C_.cyl('gold', 0.34, 0.26, 3.4, 0, 0.4, 0, 0xe0b070, { seg: 30 });
          C_.cyl('gold', 0.39, 0.39, 0.22, 0, 2.05, 0, 0xffffff, { seg: 30 });
          for (const y of [-0.9, 0, 0.9])
            C_.cyl('iron', 0.36, 0.36, 0.08, 0, 0.4 + y, 0, 0x4a3a30, { seg: 30 });
          C_.cyl('gold', 0.12, 0.16, 0.6, 0, -1.55, 0, 0xffffff, { seg: 20 });
          C_.cyl('mirror', 0.31, 0.31, 0.02, 0, 2.13, 0, 0xbfe0e8, { seg: 30 });
        });
      g.quaternion.setFromUnitVectors(UPV, d);
      g.position.set(s.x, s.h + 2.7, s.z);
      g.traverse(m => {
        if (m.isMesh) m.castShadow = m.receiveShadow = true;
      });
      scene.add(g);
      B.cyl('iron', 0.16, 0.22, 2.4, 0, 1.4, 0, 0x3a322c, { seg: 14, col: 1 });
      B.cyl('iron', 0.7, 0.8, 0.14, 0, 0.37, 0, 0x3a322c, { seg: 24 });
      for (let i = 0; i < 3; i++)
        B.box('iron', 0.1, 0.1, 1.5, Math.sin(i * 2.1) * 0.6, 0.4, Math.cos(i * 2.1) * 0.6, 0x3a322c, {
          col: false,
          ry: i * 2.1
        });
      const beam = new T.Mesh(
        new T.CylinderGeometry(0.3, 0.3, 30, 20, 1, true).translate(0, 15, 0),
        new T.MeshBasicMaterial({
          color: new T.Color(2.4, 1.7, 0.7),
          transparent: true,
          opacity: 0.3,
          blending: T.AdditiveBlending,
          depthWrite: false,
          side: T.DoubleSide
        })
      );
      beam.quaternion.copy(g.quaternion);
      beam.position.copy(g.position).addScaledVector(d, 2);
      beam.visible = false;
      scene.add(beam);
      const bx = mkBox(B, 'safe', -3.1, -0.4, -2.6, 0.85, {
        id: 's_ob',
        tier: 2,
        item: 'blindeye',
        hid: true
      });
      LENS = { d, beam, bx, x: s.x, z: s.z, t: 0 };
    }
    F.shelf(B, 3.4, 0.3, -2.8, -0.9, 1.6);
    F.table(B, 2.6, 0.3, 1.6, 0.55);
    mkPage('obs1', s.x + 2.6, s.h + 1.14, s.z + 1.6);
    mkBox(B, 'drawer', -3.6, 0.3, 1.4, 1.95, { id: 's_ob2', tier: 1 });
    F.lantern(B, 2.9, 1.12, 1.8);
    PW(B, 'book_encyclopedia_set_01', 2.2, 1.11, 1.4, 0.7, 0.8);
    LAMPS.push({ x: s.x, y: s.h + 3.4, z: s.z, r: 9 });
    B.done();
  }
  /* NINE SISTERS */
  {
    const s = mk('stones'),
      ord = [4, 0, 7, 2, 8, 5, 1, 6, 3];
    ord.forEach((h, i) => {
      const a = (i / 9) * TAU,
        x = Math.sin(a) * 8.6,
        z = Math.cos(a) * 8.6,
        ht = 1.9 + h * 0.42;
      // its own material, because each of them can light up
      const m = triRock(0.34, 1.5, 0.3);
      m.color.setRGB(0.66, 0.6, 0.54);
      m.emissive.set(0x40c0b0);
      m.emissiveIntensity = 0;
      m.dust = 0.4;
      const M = grpAdd(
        new T.Mesh(propParts('menhir#' + (i % 3))[0][0], m),
        s.x + x,
        H(s.x + x, s.z + z) - 0.1,
        s.z + z,
        a + (i % 2) * PI
      );
      M.scale.set(1.05, ht + 0.1, 0.95);
      M.rotation.z = (hsh(i, 3) - 0.5) * 0.12;
      B.col(x, ht / 2, z, 0.42, ht / 2, 0.32, { ry: a });
      const q = { h, m, M, x: s.x + x, z: s.z + z, gl: 0 };
      STN.push(q);
      USE.push({
        x: q.x,
        y: s.h + 1.4,
        z: q.z,
        r: 2.3,
        pr: 0,
        label: () => (P.q.sis ? null : 'Lay a hand on the stone'),
        use() {
          touchStone(q);
        }
      });
    });
    B.cyl('rock', 2.4, 2.6, 0.3, 0, 0.08, 0, 0x9a8a7a, { seg: 9, uv: [4, 1] });
    B.col(0, 0.08, 0, 2, 0.15, 2, { sh: false });
    for (let i = 0; i < 9; i++) candle(B, Math.cos(i * 0.7) * 1.9, 0.23, Math.sin(i * 0.7) * 1.9);
    STN.bx = mkBox(B, 'coffin', 0, -0.46, 0, 0.4, { id: 's_st', tier: 2, item: 'sisters', hid: true });
    mkPage('stones1', s.x + 11, H(s.x + 11, s.z + 2) + 0.02, s.z + 2);
    B.done();
  }
  /* TOBIAS */
  {
    const s = mk('tobias');
    B.at(0, 0, -2, 0.25, () => {
      house(B, {
        w: 7.5,
        d: 6.5,
        h: 3,
        gable: 1.9,
        col: 0x9aa08a,
        porch: 1,
        fw: [-2.4, 2.4],
        sw: [0],
        fill(y) {
          F.bed(B, -2.7, y, -1.6, 0);
          F.table(B, 1.6, y, -0.4, 0.55);
          F.chair(B, 1.6, y, 0.5, PI);
          F.shelf(B, 1.6, y, -2.9, 0, 2.6);
          PW(B, 'barrel_stove', -0.4, y, -2.4, 0.2, 0.95);
          F.lantern(B, 1.6, y + 0.82, -0.4);
          mkPage('tobias1', ...B.w(1.2, y + 0.85, -0.1));
          mkBox(B, 'drawer', 3.1, y, 1.4, -PI / 2, { id: 's_to', tier: 1, dim: 0.9 });
        }
      });
      PW(B, 'Rockingchair_01', -2.6, 0.24, 4.4, 0.4, 1);
      const p = B.w(2.7, 0.24, 4.6);
      TOBP.push(...p, B.a);
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      if (i === 3) continue;
      B.box('wood', 0.13, 1.15, 0.13, -9 + Math.cos(a) * 4.4, 0.5, 5 + Math.sin(a) * 4.4, 0x8a7a68, {
        col: false
      });
      B.box(
        'wood',
        2.3,
        0.09,
        0.07,
        -9 + Math.cos(a + 0.26) * 4.25,
        0.85,
        5 + Math.sin(a + 0.26) * 4.25,
        0x8a7a68,
        { ry: -a - 0.26 + PI / 2, col: false }
      );
      B.box(
        'wood',
        2.3,
        0.09,
        0.07,
        -9 + Math.cos(a + 0.26) * 4.25,
        0.45,
        5 + Math.sin(a + 0.26) * 4.25,
        0x8a7a68,
        { ry: -a - 0.26 + PI / 2, col: false }
      );
    }
    B.box('wood', 2.2, 0.5, 0.8, -9, 0.25, 5, 0x7a6048, {});
    B.box('plain', 2, 0.02, 0.62, -9, 0.505, 5, 0x14343a, { col: false });
    USE.push({
      x: s.x - 9,
      y: s.h + 0.5,
      z: s.z + 5,
      r: 2.6,
      pr: 0,
      label: () => 'Drink and fill your canteens',
      use: fillUp
    });
    for (let i = 0; i < 5; i++) F.barrel(B, 5.4 + (i % 2) * 0.7, 0, -1 + i * 0.7);
    wire(B, [s.x + 4.4 - B.x, 3, 1.5], [9.5, 2.6, 3.5], 0.25, 0.01, 0x8a7a60);
    B.cyl('wood', 0.06, 0.07, 2.8, 9.5, 1.35, 3.5, 0x8a7058, { col: 1 });
    for (let i = 0; i < 4; i++)
      B.geo(
        'cloth',
        new T.PlaneGeometry(0.7, 0.9, 4, 6),
        5.6 + i * 1.05,
        2.25 - (i === 1 || i === 2 ? 0.1 : 0),
        2 + i * 0.42,
        [0x9a6a48, 0xc8b89a, 0x7a4a38, 0xb09a70][i],
        { ry: -0.38 }
      );
    put('hatchet', s.x + 6.2, s.h + 0.62, s.z + 6, 0.4, 1.6, { rz: 0.5 });
    B.cyl('wood', 0.34, 0.38, 0.62, 6.2, 0.3, 6, 0x8a6a4c, { seg: 16, col: 1 });
    for (let i = 0; i < 9; i++)
      B.cyl('wood', 0.08, 0.09, 0.6, 7 + hsh(i, 2), 0.09 + 0.15 * (i % 3), 5.2 + hsh(i, 5) * 1.4, 0x8a6a4c, {
        rx: PI / 2,
        ry: hsh(i, 8) * 3,
        seg: 8
      });
    B.done();
  }
  /* THE STEEPLE */
  {
    const s = mk('chapel');
    B.at(0, -1.6, 0, 0.12, () => {
      B.dim = 0.92;
      for (const [x, z, w, d] of [
        [-2, 0, 0.24, 4.2],
        [2, 0, 0.24, 4.2],
        [0, -2, 4, 0.24]
      ])
        B.box('siding', w, 6.4, d, x, 3.2, z, 0xd8ccb8, { inn: [0, 0] });
      for (const x of [-1.45, 1.45]) B.box('siding', 1.1, 6.4, 0.24, x, 3.2, 2, 0xd8ccb8, { inn: [0, 0] });
      B.box('siding', 1.9, 2.4, 0.24, 0, 5.2, 2, 0xd8ccb8, { inn: [0, 0] });
      B.dim = 1;
      for (const x of [-2, 2])
        for (const z of [-2, 2]) B.box('wood', 0.3, 6.6, 0.3, x, 3.3, z, 0x9a8a78, { col: false });
      B.box('wood', 4.7, 0.26, 4.7, 0, 6.5, 0, 0x8a7862, { rot: 1 });
      B.geo('shake', new T.ConeGeometry(3.1, 6.4, 4, 1), 0, 9.8, 0, 0x7a6458, { ry: PI / 4, uv: [8, 5] });
      B.col(0, 8.3, 0, 1.6, 1.6, 1.6);
      B.box('gold', 0.1, 1.8, 0.1, 0, 13.6, 0, 0xffffff, { col: false });
      B.geo('gold', new T.TorusGeometry(0.36, 0.05, 8, 26), 0, 14, 0, 0xffffff);
      B.box('plain', 1.5, 0.06, 1.5, 0, 1.72, -0.4, 0x050302, { col: false });
      for (const x of [-0.35, 0.35]) B.box('wood', 0.07, 1.1, 0.07, x, 2.1, 0.3, 0x8a7058, { col: false });
      B.box('wood', 0.8, 0.06, 0.06, 0, 2.45, 0.3, 0x8a7058, { col: false });
    });
    for (const [x, z, k] of [
      [-3, 1.5, 1.7],
      [2.8, -1.6, 2],
      [-1, -3, 1.6]
    ])
      put('namaqualand_boulder_04', s.x + x, s.h - 0.5, s.z + z, k * 3, k * 0.3);
    USE.push({
      x: s.x,
      y: s.h + 0.8,
      z: s.z - 0.2,
      r: 3.2,
      pr: 3,
      label: () => 'Climb down through the steeple',
      use() {
        goUG('chapel');
      }
    });
    ENTR.chapel = [s.x + 0.3, s.z + 5.4];
    B.done();
  }
  below();
}
const OAS = { dk: false },
  TOBP = [];
function below() {
  caveMesh();
  let B = new Batch();
  B.x = MX;
  const fl = (x, z) => ugFloor(MX + x, z);
  // timber sets hold the passages open
  const set = (x, z, a, w = 1.75, h = 2.45) =>
    B.at(x, fl(x, z), z, a, () => {
      for (const k of [-1, 1]) B.box('wood', 0.24, h, 0.24, k * w, h / 2, 0, 0x6a5038, { rz: k * 0.05 });
      B.box('wood', w * 2 + 0.6, 0.26, 0.28, 0, h + 0.08, 0, 0x5a4430, { rot: 1, col: false });
    });
  for (let i = 0; i < 5; i++) set(0, 1.5 - i * 4, 0);
  set(-5, -19.6, 0.95, 1.6, 2.3);
  set(-10, -23.2, 0.95, 1.6, 2.3);
  set(5, -19, -0.95, 1.6, 2.3);
  set(9.4, -21.7, -0.95, 1.6, 2.3);
  set(-20.4, -41, -0.3, 1.8, 2.5);
  set(-17.6, -47.6, -0.3, 1.8, 2.5);
  set(16, -66.6, -1.15, 1.6, 2.3);
  set(27.6, -44, 0.5, 1.4, 2.1);
  set(24, -37, 0.5, 1.4, 2.1);
  for (let i = 0; i < 26; i++) {
    const z = 4 - i * 0.8;
    B.box('wood', 1.3, 0.08, 0.18, 0, fl(0, z) + 0.03, z, 0x4a3a2c, { col: false, rot: 1 });
  }
  for (let i = 0; i < 21; i++) {
    const z = 4 - i;
    for (const q of [-0.38, 0.38])
      B.box('iron', 0.05, 0.08, 1.04, q, (fl(0, z) + fl(0, z - 1)) / 2 + 0.11, z - 0.5, 0x8a7a6c, {
        col: false,
        rx: Math.atan2(fl(0, z) - fl(0, z - 1), 1) * -1
      });
  }
  const lan = (x, z, y = 2) => {
    const Y = fl(x, z);
    PW(B, 'vintage_oil_lamp', x, Y + y, z, 0, 0.8);
    B.geo('glow', SPH, x, Y + y + 0.16, z, 0xffffff, { sx: 0.02, sy: 0.045, sz: 0.02 });
    LAMPS.push({ x: MX + x, y: Y + y + 0.35, z, r: 12, i: 34, c: 0xffd2a0 });
  };
  B.box('wood', 0.5, 2, 0.4, 1.7, 1, -3, 0x5a4430, {});
  lan(1.7, -3, 2);
  B.box('wood', 0.5, 0.9, 0.5, -1.3, fl(-1.3, -14) + 0.45, -14, 0x5a4430, {});
  lan(-1.3, -14, 0.9);
  B.box('wood', 0.6, 0.8, 0.6, -16.5, fl(-16.5, -29) + 0.4, -29, 0x5a4430, {});
  lan(-16.5, -29, 0.8);
  B.box('wood', 0.6, 0.8, 0.6, 17, fl(17, -26) + 0.4, -26, 0x5a4430, {});
  lan(17, -26, 0.8);
  B.box('wood', 0.6, 0.8, 0.6, 29, fl(29, -57) + 0.4, -57, 0x5a4430, {});
  lan(29, -57, 0.8);
  PW(B, 'minecart', 0, fl(0, -9) + 0.12, -9, 0, 1);
  B.col(0, fl(0, -9) + 0.7, -9, 0.55, 0.6, 0.95);
  PW(B, 'minecart', -1.5, fl(-1.5, -17) + 0.1, -17.4, 0.9, 1, { rz: 0.2 });
  B.col(-1.5, fl(-1.5, -17) + 0.6, -17.4, 0.7, 0.6, 0.7);
  // the crew's table
  B.at(-22, fl(-22, -33), -33, 0.4, () => {
    F.table(B, 0, 0, 0, 0.7);
    for (let i = 0; i < 4; i++) F.chair(B, Math.sin(i * 1.6) * 1.1, 0, Math.cos(i * 1.6) * 1.1, i * 1.6 + PI);
    PW(B, 'wine_bottles_01#1', 0.2, 0.86, 0.1, 0, 0.9);
    PW(B, 'brass_pot_01', -0.2, 0.85, -0.2, 1, 0.6);
  });
  mkPage('mine1', MX - 22.3, fl(-22, -33) + 0.86, -32.9);
  mkBox(null, 'crate', MX - 25.5, fl(-25.5, -37), -37, 0.8, { id: 'u_m1', tier: 1 });
  mkBox(null, 'crate', MX + 20.6, fl(20.6, -31), -31, 0.2, { id: 'u_m2', tier: 1 });
  mkBox(null, 'chest', MX + 17.4, fl(17.4, -31.4), -31.4, 0.3, { id: 'u_m3', tier: 2 });
  mkBox(null, 'chest', MX + 31, fl(31, -56), -56, -2.5, { id: 'u_m4', tier: 2, item: 'motherlode' });
  mkBox(null, 'safe', MX + 26, fl(26, -58.6), -58.6, 0.7, { id: 'u_m5', tier: 2 });
  for (const [x, z, k] of [
    [-26, -31, 2],
    [-17, -36, 1],
    [14, -28, 4],
    [-15, -70, 2],
    [12, -64, 1],
    [25, -61, 3]
  ])
    PW(B, 'wooden_barrels_01#' + k, x, fl(x, z), z, x, 1);
  for (const [x, z] of [
    [-2, -62],
    [3, -73],
    [15, -27.6],
    [-24, -36.6]
  ])
    PW(B, 'picke_dirty_01', x, fl(x, z) + 0.05, z, x, 1, { rx: PI / 2 - 0.05 });
  // the bright thing
  for (const [x, z, s, r] of [
    [-24.5, -29, 1, 11],
    [21.6, -26.6, 0.9, 9],
    [-13, -62, 1.4, 13],
    [0, -76, 1.8, 15],
    [12, -70, 1.2, 12],
    [29.5, -60.5, 0.9, 8]
  ])
    crystal(MX + x, fl(x, z) - 0.05, z, s, r);
  const r = rng(9);
  for (let i = 0; i < 40; i++) {
    const x = (r() - 0.5) * 66 + 3,
      z = -r() * 78;
    const d = caveD(MX + x, fl(x, z) + 0.4, z);
    if (d < 0.3 || d > 1.5) continue;
    PW(B, 'namaqualand_boulder_0' + (4 + (i % 3)), x, fl(x, z) - 0.1, z, r() * 6, 0.16 + r() * 0.3);
  }
  USE.push({ x: MX, y: 1.4, z: 4.4, r: 2.8, pr: 3, label: () => 'Climb back up to the light', use: upUG });
  for (const k of [-0.3, 0.3]) B.box('wood', 0.08, 4, 0.08, k, 2, 4.9, 0x8a7058, { col: false, rx: -0.12 });
  for (let i = 0; i < 9; i++)
    B.box('wood', 0.6, 0.06, 0.06, 0, 0.35 + i * 0.4, 4.72 + i * 0.045, 0x8a7058, { col: false });
  B.done();
  chapel();
  /* THE HOLD */
  B = new Batch();
  B.x = SX_;
  const hw = 3.6,
    hl = 7.5;
  B.box('floor', hw * 2, 0.3, hl * 2, 0, -0.15, 0, 0x7a5c42, { rot: 1 });
  B.box('floor', hw * 2, 0.2, hl * 2, 0, 3, 0, 0x6a4e38, { rot: 1 });
  for (const k of [-1, 1]) {
    B.box('siding', 0.4, 3.4, hl * 2, k * hw, 1.5, 0, 0x7a5a40, { inn: [0, 0] });
    B.box('siding', hw * 2, 3.4, 0.4, 0, 1.5, k * hl, 0x7a5a40, { inn: [0, 0] });
    for (let i = 0; i < 7; i++) {
      const z = -6.3 + i * 2.1;
      B.box('wood', 0.3, 3, 0.26, k * (hw - 0.28), 1.5, z, 0x5a4030, {});
      B.box('wood', 0.7, 0.7, 0.22, k * (hw - 0.5), 2.6, z, 0x5a4030, { col: false, rz: PI / 4 });
    }
  }
  for (let i = 0; i < 7; i++)
    B.box('wood', hw * 2, 0.3, 0.28, 0, 2.8, -6.3 + i * 2.1, 0x5a4030, { col: false, rot: 1 });
  for (const [x, z] of [
    [-2.6, -5],
    [-2.6, -4.2],
    [-1.9, -4.7],
    [2.6, 1],
    [2.6, 1.9],
    [2, 4],
    [-2.7, 2]
  ])
    F.barrel(B, x, 0, z);
  for (const [x, z, a] of [
    [2.5, -3, 0.1],
    [-2.5, -1, 0.5]
  ])
    mkBox(B, 'crate', x, 0, z, a, { id: 'u_h' + z, tier: 1 });
  mkBox(B, 'chest', 0, 0, -6.2, 0, { id: 'u_h', tier: 2, item: 'fathom' });
  F.table(B, 1.8, 0, -5.4, 0.5);
  mkPage('ship1', SX_ + 1.8, 0.86, -5.4);
  F.lantern(B, 1.5, 0.83, -5.6);
  LAMPS.push(
    { x: SX_, y: 2.2, z: -4.6, r: 9, i: 26, c: 0xffd2a0 },
    { x: SX_, y: 2.2, z: 3.4, r: 9, i: 20, c: 0xffd2a0 }
  );
  PW(B, 'Lantern_01', 0.4, 0, 3.6, 1, 1.1);
  B.geo('glow', SPH, 0.4, 0.15, 3.6, 0xffffff, { sx: 0.018, sy: 0.034, sz: 0.018 });
  for (const k of [-0.32, 0.32])
    B.box('wood', 0.08, 3.4, 0.08, k, 1.6, 6.9, 0x8a7058, { col: false, rx: 0.12 });
  for (let i = 0; i < 7; i++)
    B.box('wood', 0.64, 0.06, 0.06, 0, 0.3 + i * 0.42, 6.75 + i * 0.05, 0x8a7058, { col: false });
  USE.push({ x: SX_, y: 1.4, z: 6.6, r: 2.6, pr: 3, label: () => 'Climb back on deck', use: upUG });
  B.done();
}
/* the sisters' tune */
let tune = [];
const PENTA = [523, 440, 392, 330, 294, 262, 220, 196, 165];
function touchStone(q) {
  tone(PENTA[q.h], 1.8, 0.28, 'sine');
  tone(PENTA[q.h] * 1.5, 1.4, 0.07, 'triangle', 0, 0.02);
  q.gl = 1;
  burst(new V3(q.x, H(q.x, q.z) + 1.8, q.z), 14, 1.6, 1, 0.08, [1, 3, 2.8], { add: 1, up: 1 });
  if (q.h === tune.length) {
    tune.push(q.h);
    if (tune.length === 9) {
      P.q.sis = 1;
      for (const s of STN) s.gl = 4;
      PENTA.forEach((f, i) => tone(f, 3, 0.12, 'sine', 0, 0.4 + i * 0.09));
      reveal(STN.bx);
      big('Nine sisters', 'They had only been waiting to be asked in order');
      gainXP(120);
      save();
    }
  } else {
    const w = tune.length > 1;
    tune = q.h === 0 ? [0] : [];
    if (w && !tune.length)
      setTimeout(() => {
        tone(110, 0.9, 0.2, 'sawtooth', 80);
        toast('They fall quiet. From the smallest, then each one taller.', 4);
      }, 300);
  }
}
let tobTalk = 0;
function mkTob() {
  const g = new T.Group(),
    per = new Person('man'),
    body = per.mesh.reduce((a, b) =>
      b.geometry.attributes.position.count > a.geometry.attributes.position.count ? b : a
    ),
    head = per.mesh.reduce((a, b) =>
      new T.Box3().setFromBufferAttribute(b.geometry.attributes.position).max.y >
      new T.Box3().setFromBufferAttribute(a.geometry.attributes.position).max.y
        ? b
        : a
    );
  for (const [ge] of folkGear('man', body, head)) {
    const s = new T.SkinnedMesh(ge, clothMat(0xc8a880));
    s.bind(body.skeleton, body.bindMatrix);
    s.frustumCulled = false;
    s.castShadow = s.receiveShadow = true;
    body.parent.add(s);
    per.mesh.push(s);
  }
  g.add(per.root);
  g.position.set(TOBP[0], TOBP[1], TOBP[2]);
  g.rotation.y = TOBP[3] + PI;
  scene.add(g);
  TOB = { g, per, x: TOBP[0], z: TOBP[2], a: TOBP[3] + PI };
  USE.push({
    x: TOBP[0],
    y: TOBP[1] + 1.3,
    z: TOBP[2],
    r: 3.6,
    pr: 3,
    label: () => 'Talk to Tobias',
    use() {
      if (msTalk('tobias')) return;
      const j = msJob('tobias');
      if (j.length && P.q.tob) {
        msAsk(j[0]);
        return;
      }
      say(
        'Tobias',
        P.q.tob
          ? [
              pick([
                'Mind the goats.',
                'Still standing. Both of us, I mean.',
                'You bring anything? I buy anything.'
              ])
            ]
          : [
              'Well. You are walking about, and you are not on fire. That puts you ahead of most.',
              'I went out for a mule the day it stopped. Never did find the mule. By the time I came back I thought better of coming back.',
              'I trade. I also know where things are, which is worth more.'
            ],
        () => {
          P.q.tob = 1;
          tobShop();
        }
      );
    }
  });
}
function tobShop() {
  const sell = {};
  let v = 0;
  const PR_ = { hide: 9, bone: 4, venom: 14, skin: 12, glass: 4, meat: 4, scrap: 2, cloth: 2 };
  for (const k in PR_)
    if (P.bag[k]) {
      v += PR_[k] * P.bag[k];
      sell[k] = P.bag[k];
    }
  const pay = (c, f) => () => {
      P.coin -= c;
      SFX.coin();
      f();
      save();
      tobShop();
    },
    un = ['mine', 'chapel', 'ship', 'obs', 'stones', 'oasis'].filter(k => !P.found[k] && !P.hint_?.[k]),
    nx = TMAPS.map((_, i) => i).find(i => !P.maps.includes(i));
  choose(
    'Tobias',
    `You have ${P.coin} coin.`,
    [
      {
        t: 'Sell hides, bones and oddments',
        d: v
          ? Object.keys(sell)
              .map(k => sell[k] + ' ' + ITEMS[k].n.toLowerCase())
              .join(', ')
          : 'You have none on you.',
        tag: v ? '+' + v + ' coin' : '',
        dis: !v,
        fn: () => {
          for (const k in sell) delete P.bag[k];
          P.coin += v;
          SFX.coin();
          save();
          tobShop();
        }
      },
      {
        t: 'A place worth seeing',
        d: un.length ? 'He will mark one on your map.' : 'He has told you all he knows.',
        tag: un.length ? '30 coin' : '',
        dis: !un.length || P.coin < 30,
        fn: pay(30, () => {
          const k = un[0];
          (P.hint_ = P.hint_ || {})[k] = 1;
          toast(SITES[k].name + ' is marked on your map', 5);
        })
      },
      {
        t: 'A treasure map',
        d: nx === undefined ? 'He has no more.' : 'He will not say where he got it.',
        tag: nx === undefined ? '' : '60 coin',
        dis: nx === undefined || P.coin < 60,
        fn: pay(60, () => giveMap(nx))
      },
      {
        t: 'Powder and scrap',
        d: '4 black powder, 8 scrap iron.',
        tag: '20 coin',
        dis: P.coin < 20 || !room('powder', 4),
        fn: pay(20, () => {
          give('powder', 4, 1);
          give('scrap', 8, 1);
        })
      },
      {
        t: 'Oil, glass and cloth',
        d: '2 lamp oil, 3 glass, 4 cloth.',
        tag: '20 coin',
        dis: P.coin < 20 || !room('glass', 3),
        fn: pay(20, () => {
          give('resin', 2, 1);
          give('glass', 3, 1);
          give('cloth', 4, 1);
        })
      }
    ],
    { close: 1 }
  );
}
/* ---------- each frame ---------- */
function updSites(dt, t) {
  if (POOLW) {
    POOLW.material.normalMap.offset.set(t * 0.012, t * 0.02);
    const n = Math.hypot(P.p.x - OAS.x, P.p.z - OAS.z);
    OAS.tk = (OAS.tk || 0) - dt;
    if (OAS.tk < 0) {
      OAS.tk = 0.4;
      OAS.dk =
        n < 60 && (SUN.night > 0.5 || shaded(OAS.x, OAS.y + 0.6, OAS.z) || inDusk(OAS.x, OAS.y + 0.6, OAS.z));
    }
    if (OAS.dk && !P.rel.midnight && n < 50 && Math.random() < dt * 16)
      part(
        OAS.x + rand(-0.5, 0.5),
        OAS.y + 0.35,
        OAS.z + rand(-0.5, 0.5),
        0,
        rand(0.2, 0.7),
        0,
        1.6,
        0.07,
        [0.6, 1.2, 3.4],
        { add: 1 }
      );
  }
  if (LENS && !P.q.lens && !UG) {
    const n = Math.hypot(P.p.x - LENS.x, P.p.z - LENS.z);
    if (n < 40) {
      const a = LENS.d.angleTo(SUN.dir),
        on = a < 0.085 && SUN.night < 0.4;
      LENS.beam.visible = a < 0.2;
      LENS.beam.material.opacity = 0.05 + 0.4 * ss(0.2, 0.06, a);
      if (on) {
        LENS.t += dt;
        if (Math.random() < dt * 60)
          part(
            LENS.x + rand(-0.4, 0.4),
            H(LENS.x, LENS.z) + 1.2,
            LENS.z + rand(-0.4, 0.4),
            rand(-1, 1),
            rand(0, 2),
            rand(-1, 1),
            0.8,
            0.06,
            GOLDP,
            { add: 1 }
          );
        if (LENS.t > 1.4) {
          P.q.lens = 1;
          reveal(LENS.bx);
          SFX.bell(0.6);
          big('The eye opens', 'Something in the floor was waiting for that');
          gainXP(100);
          save();
        }
      } else LENS.t = 0;
    } else LENS.beam.visible = false;
  }
  for (const q of STN)
    if (q.gl > 0) {
      q.gl -= dt;
      q.m.emissiveIntensity = Math.min(1, q.gl) * 0.9;
    }
  if (TOB) {
    const d = Math.hypot(P.p.x - TOB.x, P.p.z - TOB.z);
    TOB.g.visible = !UG && d < 120;
    if (TOB.g.visible) {
      const a = d < 7 ? Math.atan2(P.p.x - TOB.x, P.p.z - TOB.z) + PI : TOB.a;
      TOB.g.rotation.y += angD(a, TOB.g.rotation.y) * Math.min(1, dt * 3);
      TOB.per.loco(0, dt, ov === 'say' && d < 5 ? 'talk' : 'idle', 0, { stroll: 1 });
    }
  }
  if (UG) {
    for (const c of CRY)
      if (c.on && Math.random() < dt * 3)
        part(
          c.x + rand(-0.4, 0.4),
          c.y + rand(-0.2, 0.5),
          c.z + rand(-0.4, 0.4),
          0,
          rand(0.1, 0.4),
          0,
          1.6,
          0.04,
          GOLDP,
          { add: 1 }
        );
  }
  for (const k in ENTR);
  updNodes(dt, t);
}
/* ---------- things that grow and things that were dropped ---------- */
const FRG = new T.SphereGeometry(1, 7, 5);
const NODES = [];
let NDN = {};
const NK = {
  cactus: { n: 'Pick cactus fruit', g: [['fruit', 2]] },
  sage: { n: 'Cut sage', g: [['sage', 2]] },
  bones: { n: 'Take the bones', g: [['bone', 2]] },
  heap: {
    n: 'Pick through the scrap',
    g: [
      ['scrap', 4],
      ['powder', 1]
    ]
  },
  wood: { n: 'Gather wood', g: [['wood', 3]] },
  glow: { n: 'Prise out the sunstone', g: [['sun', 1]] }
};
function nodes() {
  const r = rng(77),
    mkI = (g, m, n, o = {}) => {
      const I = new T.InstancedMesh(g, m, n);
      I.castShadow = o.cs !== false;
      I.receiveShadow = true;
      I.frustumCulled = false;
      I.userData.nosky = 1;
      scene.add(I);
      return I;
    },
    ext = (k, b) => {
      const g = b.b[k],
        G = new T.BufferGeometry();
      for (const [n, a, z] of [
        ['position', 'p', 3],
        ['normal', 'n', 3],
        ['uv', 'u', 2],
        ['color', 'c', 3]
      ])
        G.setAttribute(n, new T.Float32BufferAttribute(g[a], z));
      G.setIndex(g.i);
      return G;
    };
  // prickly pear
  const pad = () => {
      const g = new T.SphereGeometry(1, 11, 8),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        p.setX(i, p.getX(i) * (0.82 + 0.2 * y));
      }
      g.computeVertexNormals();
      return g;
    },
    A = new Batch(),
    Fr = new Batch(),
    pg = pad(),
    grow = (x, y, z, s, ry, rz, d) => {
      A.geo(
        'leaf',
        pg,
        x + Math.sin(-rz) * s * 0.9 * Math.cos(ry),
        y + s * 0.85 * Math.cos(rz),
        z - Math.sin(-rz) * s * 0.9 * Math.sin(ry),
        [0x5f6b45, 0x6a7450, 0x586344][d % 3],
        { sx: s * 0.72, sy: s, sz: s * 0.17, ry, rz }
      );
      const tx = x + Math.sin(-rz) * s * 1.75 * Math.cos(ry),
        ty = y + s * 1.72 * Math.cos(rz),
        tz = z - Math.sin(-rz) * s * 1.75 * Math.sin(ry);
      if (d < 2)
        for (let i = 0; i < 2 + (d === 0); i++)
          grow(
            tx,
            ty - s * 0.12,
            tz,
            s * (0.66 + r() * 0.14),
            ry + (r() - 0.5) * 1.4,
            rz + (i - (d === 0 ? 1 : 0.5)) * (0.62 + r() * 0.2),
            d + 1
          );
      else
        for (let i = 0; i < 3; i++) {
          const a = (i - 1) * 0.5;
          Fr.geo(
            'leaf',
            FRG,
            tx + Math.cos(ry) * a * s * 0.7,
            ty + 0.02 - Math.abs(a) * s * 0.25,
            tz - Math.sin(ry) * a * s * 0.7,
            0x5e1c28,
            { sx: 0.032, sy: 0.05, sz: 0.032 }
          );
        }
    };
  for (let i = 0; i < 3; i++)
    grow((r() - 0.5) * 0.6, -0.05, (r() - 0.5) * 0.6, 0.2 + r() * 0.05, r() * 3, (r() - 0.5) * 0.4, 0);
  const hB = new Batch();
  hB.box('iron', 0.8, 0.03, 0.6, 0, 0.1, 0, 0x7a5a48, { col: false, rz: 0.12, rx: 0.1 });
  for (let i = 0; i < 7; i++)
    hB.box(
      'iron',
      0.5 + r() * 0.5,
      0.035,
      0.06,
      (r() - 0.5) * 0.6,
      0.08 + r() * 0.16,
      (r() - 0.5) * 0.6,
      0x6a5a50,
      { col: false, ry: r() * 3, rz: (r() - 0.5) * 0.6 }
    );
  hB.geo('iron', new T.TorusGeometry(0.36, 0.035, 7, 24), 0.15, 0.2, 0.1, 0x7a4a38, { rx: 1.2, ry: 0.5 });
  hB.cyl('iron', 0.14, 0.16, 0.3, -0.35, 0.14, 0.2, 0x5a5450, { seg: 14, rx: 1.4 });
  const bB = new Batch();
  for (let i = 0; i < 6; i++)
    bB.geo('bone', new T.TorusGeometry(0.3, 0.02, 6, 14, PI * 0.9), -0.4 + i * 0.15, 0.0, 0, 0xe0d4b8, {
      ry: PI / 2,
      s: 1 - Math.abs(i - 2.5) * 0.09
    });
  bB.cyl('bone', 0.03, 0.03, 1, -0.05, 0.28, 0, 0xe0d4b8, { rz: PI / 2, seg: 7 });
  bB.geo('bone', SPH, 0.62, 0.1, 0.05, 0xe8dcc0, { sx: 0.17, sy: 0.09, sz: 0.1 });
  bB.geo('bone', SPH, 0.52, 0.13, 0.05, 0xe8dcc0, { s: 0.1 });
  for (const k of [-1, 1])
    bB.geo('bone', new T.TorusGeometry(0.16, 0.018, 6, 10, PI * 0.6), 0.47, 0.17, 0.05 + k * 0.12, 0xd8caa8, {
      ry: k * 0.5 + PI / 2,
      rz: 0.6
    });
  const wB = new Batch();
  for (let i = 0; i < 8; i++)
    wB.cyl(
      'wood',
      0.02 + r() * 0.03,
      0.03 + r() * 0.04,
      0.8 + r() * 0.7,
      (r() - 0.5) * 0.3,
      0.06 + r() * 0.2,
      (r() - 0.5) * 0.3,
      0x9a8468,
      { rx: PI / 2 + (r() - 0.5) * 0.35, ry: (r() - 0.5) * 1.3, seg: 7 }
    );
  const gB = new Batch();
  for (let i = 0; i < 6; i++)
    gB.geo(
      'gold',
      new T.CylinderGeometry(0.008, 0.05, 0.22 + r() * 0.16, 6),
      (r() - 0.5) * 0.13,
      0.09,
      (r() - 0.5) * 0.13,
      0xffffff,
      { rx: (r() - 0.5) * 1.1, rz: (r() - 0.5) * 1.1 }
    );
  const gm = new T.MeshStandardMaterial({
    color: 0xffc060,
    emissive: 0xff9a20,
    emissiveIntensity: 1.1,
    roughness: 0.2,
    flatShading: true
  });
  const sg = propParts('shrub_02#2'),
    IM = {
      cactus: [mkI(ext('leaf', A), MAT.leaf, 26), mkI(ext('leaf', Fr), MAT.leaf, 26)],
      sage: sg.map(([g, m]) => mkI(g, m, 24)),
      bones: [mkI(ext('bone', bB), MAT.bone, 20)],
      heap: [mkI(ext('iron', hB), MAT.iron, 22)],
      wood: [mkI(ext('wood', wB), MAT.wood, 24)],
      glow: [mkI(ext('gold', gB), gm, 14)]
    },
    cnt = { cactus: 26, sage: 24, bones: 20, heap: 22, wood: 24, glow: 14 };
  for (const k in cnt) {
    let n = 0,
      g = 0;
    while (n < cnt[k] && g++ < 2500) {
      const near = n < 5 && k !== 'glow',
        a = r() * TAU,
        d = near ? 84 + r() * 34 : 95 + r() * 215,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d;
      if (
        roadD(x, z)[0] < 4 ||
        wayD(x, z) < 1 ||
        SL.some(s => Math.hypot(x - s.x, z - s.z) < s.r * (s.x || s.z ? 0.55 : 0.94)) ||
        NODES.some(q => Math.hypot(q.x - x, q.z - z) < 13) ||
        Math.hypot(H(x + 1, z) - H(x - 1, z), H(x, z + 1) - H(x, z - 1)) > 1.2 ||
        rayCol(x, H(x, z) + 30, z, 0, -1, 0, 30.5, 'so') >= 0
      )
        continue;
      NODES.push({ k, i: n, x, z, y: H(x, z), a: r() * TAU, s: 0.85 + r() * 0.4, back: 0 });
      n++;
    }
  }
  for (const k in cnt) {
    const L = NODES.filter(q => q.k === k);
    L.forEach(q => (q.m = IM[k].map(() => new T.Matrix4())));
    NDN[k] = nearInst(IM[k], L, k === 'sage' || k === 'wood' ? 120 : 150);
  }
  for (const q of NODES) {
    q.on = null;
    setNode(q, true);
    const N = NK[q.k];
    USE.push({
      x: q.x,
      y: q.y + 0.5,
      z: q.z,
      r: 2.3,
      pr: -1,
      label: () => (q.on ? N.n : null),
      use() {
        const b = P.eq.charm ? 1 : 0;
        let any = 0;
        for (const [k, n] of N.g) if (give(k, n + b)) any = 1;
        if (!any) return;
        q.back = TIME + rand(420, 640);
        setNode(q, false);
        noiseHit(0.12, 1800, 0.2, 'bandpass', 1, 0.5, false);
        gainXP(2);
        if (q.k === 'cactus' && !P.eq.boots && Math.random() < 0.2) hurtP(3);
      }
    });
  }
  for (const k in NDN) nearFill(NDN[k], 0, 0, 1e9);
  NDN.go = 1;
}
function setNode(q, on) {
  if (q.on === on) return;
  q.on = on;
  const c = q.k === 'cactus';
  q.m.forEach((M, j) => {
    const s = on || (c && j < 1) ? q.s * (c ? 1.25 : 1) : q.k === 'sage' ? q.s * 0.3 : 0;
    M.compose(new V3(q.x, q.y - 0.03, q.z), new T.Quaternion().setFromAxisAngle(UPV, q.a), new V3(s, s, s));
  });
  if (NDN.go) nearNow(NDN[q.k]);
}
let ndT = 0;
function updNodes(dt, t) {
  ndT -= dt;
  if (ndT < 0) {
    ndT = 1;
    for (const q of NODES) if (!q.on && q.back < TIME) setNode(q, true);
  }
  for (const q of NODES)
    if (q.k === 'glow' && q.on && Math.random() < dt * 1.6 && Math.hypot(q.x - P.p.x, q.z - P.p.z) < 60)
      part(q.x + rand(-0.1, 0.1), q.y + 0.2, q.z + rand(-0.1, 0.1), 0, 0.5, 0, 1.1, 0.05, GOLDP, { add: 1 });
}
