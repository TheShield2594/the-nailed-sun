/* ---------- feet on the ground, cloth and tails that follow late ---------- */
// what is really under a point: earth, bridge, or the top of anything solid no higher than a knee above "from"
function footGround(x, z, from) {
  let g = groundY(x, z);
  const a = GRID.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL));
  if (a)
    for (const c of a) {
      if (c.off || !c.so) continue;
      const t = c.y + c.hy;
      if (t <= g || t > from + 0.42) continue;
      const dx = x - c.x,
        dz = z - c.z;
      if (Math.abs(dx * c.c - dz * c.s) <= c.hx + 0.03 && Math.abs(dx * c.s + dz * c.c) <= c.hz + 0.03) g = t;
    }
  return g;
}
const FTv = [0, 1, 2, 3, 4, 5, 6].map(() => new V3()),
  FTq = [0, 1, 2].map(() => new T.Quaternion());
// base: the height the body stands at. Each foot finds its own ground, stays where it lands, and the hips sink to let the lower one reach.
Person.prototype.feet = function (base, dt, w = 1) {
  const b = this.b,
    m = this.root.parent.matrixWorld.elements,
    s = Math.hypot(m[0], m[1], m[2]),
    F = (this.ft = this.ft || { o: 0, L: { d: 0, k: 0, x: 0, z: 0 }, R: { d: 0, k: 0, x: 0, z: 0 } }),
    o0 = F.o;
  let lo = 0,
    mv = 0,
    hm = 9;
  for (const S of ['L', 'R']) {
    const f = F[S],
      A = this.pos(S + '_Foot', (f.A = f.A || new V3()));
    A.y -= o0;
    const hh = (A.y - base) / s - this.ah,
      p = (f.p = 1 - ss(0.03, 0.13, hh));
    hm = Math.min(hm, hh);
    // a foot that is still travelling is not planted, however low it swings
    const va = f.ax === undefined ? 0 : Math.min(9, Math.hypot(A.x - f.ax, A.z - f.az) / Math.max(dt, 0.004)),
      sp = this.spd || 0;
    f.ax = A.x;
    f.az = A.z;
    f.va = damp(f.va || 0, va, 30, dt);
    if (!f.l && p > 0.8 && f.k < 0.04 && f.va < 0.25 + sp * 0.4 && !(sp > 3.7)) {
      f.l = 1;
      f.x = A.x;
      f.z = A.z;
    }
    const r = Math.hypot(f.x - A.x, f.z - A.z);
    if (f.l && (p < 0.35 || r > 0.27 * s || f.va > 0.4 + sp * 0.75)) f.l = 0;
    f.k = r > 0.6 * s ? 0 : damp(f.k, f.l ? 1 : 0, f.l ? 24 : 12, dt);
    let d = footGround(lerp(A.x, f.x, f.k), lerp(A.z, f.z, f.k), base) - base;
    if (Math.abs(d) > 0.46 * s) d = 0;
    f.d = damp(f.d, d, 16, dt);
    lo = Math.min(lo, f.d);
    mv = Math.max(mv, Math.abs(f.d), r * f.k);
  }
  // some standing poses float a little: let the lower sole touch
  F.s = damp(F.s || 0, this.spd < 0.3 ? clamp(hm, -0.07, 0.07) * s : 0, 6, dt);
  const sk = F.s;
  lo -= sk;
  F.o = damp(F.o, lo * w, 12, dt);
  if (Math.abs(F.o) < 0.004 && lo > -0.004) F.o = 0;
  if (F.o !== o0) {
    this.root.position.y = F.o / s;
    this.root.updateMatrixWorld(true);
  }
  if (mv < 0.008 && !F.o) return;
  const [Hp, Kn, D, pl, k2, tg, nn] = FTv;
  for (const S of ['L', 'R']) {
    const f = F[S],
      th = b[S + '_Thigh'],
      cf = b[S + '_Calf'],
      ft = b[S + '_Foot'],
      A = f.A;
    this.pos(S + '_Thigh', Hp);
    this.pos(S + '_Calf', Kn);
    let a = Hp.distanceTo(Kn),
      c = Math.hypot(Kn.x - A.x, Kn.y - A.y - F.o, Kn.z - A.z);
    tg.set(lerp(A.x, f.x, f.k), A.y + f.d - sk, lerp(A.z, f.z, f.k));
    D.subVectors(tg, Hp);
    const l0 = D.length() || 1e-4;
    D.multiplyScalar(1 / l0);
    ft.getWorldQuaternion(FTq[0]);
    // bodies are stretched to be stout or thin, so a bone is longer one way than another: aim, measure, aim again
    for (let i = 0; i < 3; i++) {
      if (i) {
        a = Hp.distanceTo(this.pos(S + '_Calf', Kn));
        c = Kn.distanceTo(this.pos(S + '_Foot', k2));
      }
      const L = clamp(l0, Math.abs(a - c) + 0.12 * s, (a + c) * 0.998);
      // the knee keeps bending the way it already bends, and never backwards
      pl.subVectors(Kn, Hp);
      pl.addScaledVector(D, -pl.dot(D));
      const fx = -Math.sin(this.root.parent.rotation.y),
        fz = -Math.cos(this.root.parent.rotation.y);
      if (pl.x * fx + pl.z * fz < 0.01 * s) {
        pl.x += fx * 0.06 * s;
        pl.z += fz * 0.06 * s;
        pl.addScaledVector(D, -pl.dot(D));
      }
      pl.normalize();
      const co = clamp((a * a + L * L - c * c) / (2 * a * L), -1, 1);
      k2.copy(Hp)
        .addScaledVector(D, a * co)
        .addScaledVector(pl, a * Math.sqrt(1 - co * co));
      tg.copy(Hp).addScaledVector(D, L);
      point(th, cf, pl.subVectors(k2, Hp), w);
      th.updateWorldMatrix(false, true);
      this.pos(S + '_Calf', Kn);
      point(cf, ft, pl.subVectors(tg, Kn), w);
      cf.updateWorldMatrix(false, true);
      if (w < 1 || this.pos(S + '_Foot', k2).distanceTo(tg) < 0.004) break;
    }
    // the sole keeps its angle, plus the slope under it
    const e = 0.13 * s,
      g0 = groundY(tg.x, tg.z);
    nn.set(0, 1, 0);
    if (Math.abs(g0 - base - f.d) < 0.12)
      nn.set(g0 - groundY(tg.x + e, tg.z), e, g0 - groundY(tg.x, tg.z + e)).normalize();
    if (nn.y < 0.8) nn.set(0, 1, 0);
    FTq[1].setFromUnitVectors(UPV, nn);
    FTq[2].identity().slerp(FTq[1], f.p * w);
    FTq[0].premultiply(FTq[2]);
    ft.parent.getWorldQuaternion(FTq[1]).invert();
    ft.quaternion.copy(FTq[1].multiply(FTq[0]));
    ft.updateWorldMatrix(false, true);
  }
};
Person.prototype.feetOff = function () {
  const F = this.ft;
  if (F && F.o) {
    F.o = 0;
    this.root.position.y = 0;
  }
};
// long skirts and coats on the modelled people: the same late swing as the robes, softer
const DRESS = {
    mae: 1,
    clara: 1,
    edda: 1,
    odile: 1,
    ruth: 1,
    june: 1,
    woman: 1,
    meridian: 1,
    vitrine: 0.8,
    tallow: 0.6
  },
  DRESSV = `
float sw=smoothstep(1.0,.12,position.y)*smoothstep(.0,.09,position.y)*step(abs(position.x),.46)*uDr;float sph=atan(position.x,position.z);float sfl=sin(sph*5.+position.y*7.-gT*(2.6+uSw.y*7.)+uSd*9.)*.6+sin(sph*9.-position.y*11.+gT*3.9+uSd*5.)*.4;
transformed.xz+=(uSw.xz*(sw*sw*.8+.12*sw)+normalize(position.xz+1e-4)*sfl*sw*(.002+.022*uSw.y));transformed.y+=dot(uSw.xz,uSw.xz)*sw*.5;`;
function dressHook(q) {
  T.GHOOK.call(this, q);
  dressV(this.userData.U, q);
}
function dressV(U, q) {
  Object.assign(q.uniforms, U);
  const h = /uniform float gT;/.test(q.vertexShader);
  q.vertexShader = q.vertexShader
    .replace(
      '#include <common>',
      '#include <common>\nuniform vec3 uSw;uniform float uSd,uDr;' +
        (h ? '' : '\n#ifndef HGT\nuniform float gT;\n#endif')
    )
    .replace('#include <skinning_vertex>', DRESSV + '\n#include <skinning_vertex>');
}
function dressUp(per, m, k) {
  per.sw = per.sw || { u: { value: new V3() }, vx: 0, vz: 0 };
  const U = { uSw: per.sw.u, uSd: { value: Math.random() }, gT: GU.gT, uDr: { value: k } },
    c = per.own.includes(m.material) ? m.material : m.material.clone();
  if (!per.own.includes(c)) per.own.push(c);
  c.userData.U = U;
  c.onBeforeCompile = dressHook;
  c.needsUpdate = true;
  const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: c.side });
  d.onBeforeCompile = q => dressV(U, q);
  d.customProgramCacheKey = () => 'dr';
  c.userData.dep = d;
  m.material = c;
  m.customDepthMaterial = d;
}
/* Faces. The modelled heads have no eyelids, so one is painted over each eye when they blink.
   Where the eyes are in the model at rest: [x, y] of each, in metres, and the skin just below them */
const EYES = {
    gus: [-0.0375, 1.6226, 0.036, 1.6214, 0xbd877a],
    abel: [-0.0375, 1.6995, 0.036, 1.6995, 0xb98b7b],
    edda: [-0.03, 1.563, 0.0285, 1.5645, 0x9f7c71],
    wick: [-0.03, 1.6319, 0.0345, 1.6316, 0xb88479],
    moss: [-0.0351, 1.7596, 0.0306, 1.7596, 0x8f5746],
    mae: [-0.0315, 1.539, 0.033, 1.5414, 0xc6907c],
    june: [-0.036, 1.5976, 0.0375, 1.5955, 0xa77455]
  },
  LIDF = `#include <map_fragment>
if(uLid.x>0.&&vLid.z>0.){float s=vLid.x<0.?0.:1.;vec2 d=(vLid.xy-mix(uEye.xy,uEye.zw,s))/vec2(.0148,.0074);
float e=1.1-1.55*uLid.x,i=1.-smoothstep(.55,1.05,length(d)),l=(d.y+.25*d.x*d.x-e)/.2,c=smoothstep(.8,1.,uLid.x);
diffuseColor.rgb=mix(diffuseColor.rgb,uSkin*(.74+.08*d.y),i*max(c,smoothstep(-.1,.1,d.y-e)));diffuseColor.rgb*=1.-.62*i*exp(-l*l);}`;
function faceHook(q) {
  if (this.userData.U) dressHook.call(this, q);
  else T.GHOOK.call(this, q);
  Object.assign(q.uniforms, this.userData.F);
  q.vertexShader = q.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vLid;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLid=position;');
  q.fragmentShader = q.fragmentShader
    .replace(
      '#include <common>',
      '#include <common>\nvarying vec3 vLid;uniform vec4 uEye;uniform vec3 uSkin;uniform vec2 uLid;'
    )
    .replace('#include <map_fragment>', LIDF);
}
function faceUp(per, kind) {
  const [a, b, c, d, k] = EYES[kind];
  per.lid = { v: new T.Vector2(0, 0), t: rand(0.5, 4) };
  for (const m of per.mesh) {
    const q = per.own.includes(m.material) ? m.material : m.material.clone();
    if (!per.own.includes(q)) per.own.push(q);
    q.userData.F = {
      uEye: { value: new T.Vector4(a, b, c, d) },
      uSkin: { value: new T.Color(k) },
      uLid: { value: per.lid.v }
    };
    q.onBeforeCompile = faceHook;
    q.customProgramCacheKey = () => (q.userData.U ? 'face1' : 'face0');
    q.needsUpdate = true;
    m.material = q;
  }
}
// a blink takes a sixth of a second, and now and then there are two
Person.prototype.blink = function (dt, shut) {
  const l = this.lid;
  if (!l) return;
  l.t -= dt;
  if (l.t < -0.17) l.t = Math.random() < 0.15 ? 0.12 : rand(1.8, 6);
  const k = l.t < 0 ? 1 - Math.abs(l.t / 0.085 + 1) : 0;
  l.v.x = shut ? damp(l.v.x, 1, 6, dt) : clamp(k * 1.25, 0, 1);
};
// turn the head: a to the left, b upwards. The neck takes a third of it
Person.prototype.headTo = function (a, b) {
  const B = this.b,
    y = this.root.parent ? this.root.parent.rotation.y : 0;
  if (!B.Neck || !B.Head) return;
  B.Neck.parent.updateWorldMatrix(true, false);
  for (const [n, k] of [
    ['Neck', 0.35],
    ['Head', 0.65]
  ]) {
    const q = B[n],
      s = (q.userData.hd = q.userData.hd || { was: new T.Quaternion(), out: new T.Quaternion() });
    // a clip that holds still does not write the bone again, so the last turn would still be in it
    if (q.quaternion.equals(s.out)) q.quaternion.copy(s.was);
    else s.was.copy(q.quaternion);
    q.parent.updateWorldMatrix(false, false);
    q.parent.getWorldQuaternion(_qa);
    _qb.copy(_qa).invert();
    _qc.setFromAxisAngle(UPV, a * k);
    HDq.setFromAxisAngle(HDv.set(Math.cos(y), 0, -Math.sin(y)), b * k);
    q.quaternion.premultiply(_qa).premultiply(HDq).premultiply(_qc).premultiply(_qb);
    s.out.copy(q.quaternion);
    q.updateMatrix();
    q.updateWorldMatrix(false, false);
  }
};
const HDq = new T.Quaternion(),
  HDv = new V3();
