/* ---------- the four ten ---------- */
let TRN = null; /* the line is laid down in 1core (TRKP): [x,z,height] every few metres */
const TRL = (() => {
    let s = 0;
    const L = [0];
    for (let i = 1; i < TRKP.length; i++) {
      s += Math.hypot(TRKP[i][0] - TRKP[i - 1][0], TRKP[i][1] - TRKP[i - 1][1]);
      L.push(s);
    }
    return L;
  })(),
  TRKL = TRL[TRL.length - 1];
function trkAt(s, o) {
  s = clamp(s, 0, TRKL - 0.01);
  let a = 0,
    b = TRL.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    TRL[m] <= s ? (a = m) : (b = m);
  }
  const t = (s - TRL[a]) / (TRL[b] - TRL[a]),
    p = TRKP[a],
    q = TRKP[b];
  return o.set(lerp(p[0], q[0], t), lerp(p[2], q[2], t) + 0.18, lerp(p[1], q[1], t));
}
const bridgeAt = (x, z, y) => y - H(x, z) > 1.4;
function railway() {
  const B = new Batch(),
    p = new V3(),
    q = new V3(),
    NC_ = { col: false };
  let k = 0;
  for (let s = 1; s < TRKL - 1; s += 0.82) {
    trkAt(s, p);
    trkAt(s + 0.2, q);
    const yaw = Math.atan2(q.x - p.x, q.z - p.z),
      rx = -Math.atan2(q.y - p.y, 0.2);
    B.at(p.x, 0, p.z, yaw, () =>
      B.box('wood', 2.5, 0.15, 0.26, 0, p.y - 0.1, 0, [0x6a5548, 0x5e4a3e, 0x74604e][k % 3], {
        ...NC_,
        rot: 1,
        rx
      })
    );
    k++;
  }
  for (const d of [-0.75, 0.75]) {
    let a = null;
    for (let s = 0; s < TRKL; s += 2.5) {
      const e = Math.min(TRKL - 0.1, s + 2.5);
      trkAt(s, p);
      trkAt(e, q);
      const l = Math.hypot(q.x - p.x, q.z - p.z),
        yaw = Math.atan2(q.x - p.x, q.z - p.z);
      B.at((p.x + q.x) / 2, 0, (p.z + q.z) / 2, yaw, () =>
        B.box('iron', 0.09, 0.14, l + 0.06, d, (p.y + q.y) / 2 + 0.04, 0, 0x9a8a7c, {
          ...NC_,
          rx: -Math.atan2(q.y - p.y, l)
        })
      );
    }
  }
  // legs, wherever the ground is not there to help
  let run = 0;
  for (let s = 2; s < TRKL; s += 5.2) {
    trkAt(s, p);
    trkAt(s + 0.5, q);
    const g = H(p.x, p.z);
    if (p.y - g < 1.2) continue;
    const yaw = Math.atan2(q.x - p.x, q.z - p.z),
      t = p.y - 0.35;
    B.at(p.x, 0, p.z, yaw, () => {
      const f = k => {
        const w = B.w(k, 0, 0);
        return H(w[0], w[2]) - 0.5;
      };
      B.box('wood', 4.1, 0.34, 0.34, 0, t, 0, 0x5f4632, NC_);
      for (const k of [-1, 1]) {
        const F_ = f(k * 2.2),
          h = t - F_;
        B.box('wood', 0.3, h * 1.02, 0.3, k * (1.35 + h * 0.05), F_ + h / 2, 0, 0x58402e, {
          ...NC_,
          rz: k * 0.1
        });
        const w = B.w(k * (1.35 + h * 0.05), F_ + h / 2, 0);
        addCol(w[0], F_ + h / 2, w[2], 0.18, h / 2, 0.2, yaw, { sh: true });
      }
      const h = t - Math.min(f(-2.2), f(2.2));
      for (let v = 2.4; v < h - 1; v += 2.8)
        B.box('wood', 2.8 + v * 0.2, 0.2, 0.12, 0, t - v, 0, 0x6a4e38, NC_);
      if (h > 3)
        for (const k of [-1, 1])
          B.box('wood', Math.hypot(3.4, Math.min(h, 5)), 0.15, 0.1, 0, t - Math.min(h, 5) / 2, 0, 0x6a4e38, {
            ...NC_,
            rz: k * Math.atan2(Math.min(h, 5), 3.4)
          });
    });
    for (const k of [-0.75, 0.75])
      B.at(p.x, 0, p.z, yaw, () => B.box('wood', 0.24, 0.34, 5.4, k, p.y - 0.32, 2.6, 0x5f4632, NC_));
  }
  B.done();
}
/* the consist: loco first. l: length, tops: [x half, z from, z to, y] in the car's own frame, +z the way it is going */
function mkTrain() {
  const cars = [],
    add = (k, l, g, tops, side) => {
      scene.add(g);
      g.traverse(m => {
        if (m.isMesh) {
          m.castShadow = m.receiveShadow = true;
          m.frustumCulled = false;
        }
      });
      cars.push({ k, l, g, tops, side, yaw: 0, rx: 0, p: new V3(), w: [] });
    };
  const wh = (B, zs) => {
    for (const z of zs)
      for (const s of [-1, 1]) {
        B.cyl('iron', 0.42, 0.42, 0.13, s * 0.78, 0.45, z, 0x4a423c, { rz: PI / 2, seg: 20 });
        B.cyl('iron', 0.1, 0.1, 0.2, s * 0.8, 0.45, z, 0x6a5a4c, { rz: PI / 2, seg: 12 });
      }
  };
  {
    const g = new T.Group();
    g.add(AS.g.loco.scene.clone());
    g.add(grp(B => B.geo('glow', SPH, 0, 2.72, 5.75, 0xffffff, { s: 0.1 })));
    add(
      'loco',
      14.4,
      g,
      [
        [1.3, -2.1, 1.3, 3.8],
        [1.2, -7.2, -2.2, 2.55],
        [0.95, 1.4, 7, 3.2]
      ],
      1.35
    );
  }
  {
    const g = new T.Group();
    g.add(
      grp(B => {
        wh(B, [-3.3, -2.4, 2.4, 3.3]);
        B.box('iron', 2.3, 0.2, 9.2, 0, 0.92, 0, 0x3a3430, NC);
        for (let i = 0; i < 24; i++)
          B.box('floor', 2.7, 0.1, 0.37, 0, 1.07, -4.5 + i * 0.39, [0x8a6c4e, 0x7a5e44, 0x9a7a58][i % 3], {
            ...NC,
            rot: 1
          });
        for (const [x, z, w, h, d, r] of [
          [-0.8, 2.6, 0.95, 0.9, 0.95, 0.1],
          [0.7, -1.2, 1.0, 0.95, 1.2, -0.1],
          [-0.85, -3.2, 0.9, 0.8, 0.9, 0.3],
          [-0.8, 3.55, 0.7, 0.6, 0.7, 0.4]
        ])
          B.box('wood', w, h, d, x, 1.12 + h / 2, z, 0x8a6848, { ...NC, ry: r });
        for (const s of [-1, 1])
          for (let i = 0; i < 5; i++)
            B.box('wood', 0.08, 0.55, 0.08, s * 1.3, 1.35, -4 + i * 2, 0x6a4e38, NC);
      })
    );
    prop(g, 'wooden_barrels_01#2', 0.8, 1.12, 3.0, 0, 1);
    add('flat', 9.4, g, [[1.4, -4.7, 4.7, 1.12]], 0);
  }
  for (let i = 0; i < 2; i++) {
    const g = new T.Group();
    const b = AS.g.boxcar.scene.clone();
    b.position.y = 1.02;
    g.add(b);
    g.add(
      grp(B => {
        wh(B, [-3.3, -2.4, 2.4, 3.3]);
        B.box('iron', 2.3, 0.2, 9.2, 0, 0.92, 0, 0x3a3430, NC);
        B.box('wood', 0.6, 0.06, 9.3, 0, 3.86, 0, 0x7a5e46, NC);
        if (i) B.box('wood', 1.0, 0.7, 1.0, 0.5, 4.2, -2.6, 0x7a5a40, NC);
      })
    );
    add('box', 9.5, g, [[1.42, -4.75, 4.75, 3.84]], 1.4);
  }
  return { cars, s: 0, v: 0, len: 14.4 + 9.4 + 19 + 1.8, ph: 0, T: 0, sm: 0 };
}
const _t1 = new V3(),
  _t2 = new V3();
function placeTrain(t) {
  let s = t.s;
  for (const c of t.cars) {
    const f = s - c.l * 0.18,
      b = s - c.l * 0.82;
    trkAt(f, _t1);
    trkAt(b, _t2);
    c.oy = c.yaw;
    c.p.lerpVectors(_t2, _t1, 0.5);
    c.yaw = Math.atan2(_t1.x - _t2.x, _t1.z - _t2.z);
    c.rx = -Math.atan2(_t1.y - _t2.y, Math.hypot(_t1.x - _t2.x, _t1.z - _t2.z));
    c.rl = Math.sin(t.s * 0.9 + c.l) * 0.012 * Math.min(1, t.v / 6);
    c.g.position.copy(c.p);
    c.g.position.y += Math.abs(Math.sin(t.s * 1.31 + c.l)) * 0.018 * Math.min(1, t.v / 5);
    c.g.rotation.set(c.rx, c.yaw, c.rl, 'YXZ');
    c.g.updateMatrixWorld(true);
    s -= c.l + 0.6;
  }
}
const carW = (c, x, y, z, o = new V3()) => o.set(x, y, z).applyMatrix4(c.g.matrixWorld);
const carL = (c, p, o = new V3()) => {
  const dx = p.x - c.p.x,
    dz = p.z - c.p.z,
    s = Math.sin(c.yaw),
    k = Math.cos(c.yaw);
  return o.set(dx * k - dz * s, p.y - c.p.y, dx * s + dz * k);
};
const topAt = (c, l) => {
  let y = -99;
  for (const [w, a, b, h] of c.tops)
    if (Math.abs(l.x) < w + 0.2 && l.z > a - 0.35 && l.z < b + 0.35)
      y = Math.max(y, h + Math.sin(-c.rx) * 0 - Math.tan(c.rx) * l.z);
  return y;
};
// carry whoever is standing on it, before they take their own step
function trnCarry() {
  const t = TRN;
  if (!t || !P.tr) return;
  const c = t.cars[P.tr.j],
    q = carW(c, P.tr.x, 0, P.tr.z, _t1);
  P.p.x = q.x;
  P.p.z = q.z;
  const d = angD(c.yaw, P.tr.yaw);
  P.yaw += d;
  P.tr.yaw = c.yaw;
  if (P.gnd) {
    const y = c.p.y + topAt(c, _t2.set(P.tr.x, 0, P.tr.z));
    if (y > -50 && Math.abs(y - P.p.y) < 1) P.p.y = y;
  }
}
function trnFloor(fl) {
  const t = TRN;
  if (!t) return fl;
  let on = null;
  for (let j = 0; j < t.cars.length; j++) {
    const c = t.cars[j],
      l = carL(c, P.p, _t2);
    if (Math.abs(l.z) > c.l / 2 + 0.5 || Math.abs(l.x) > 2.2) continue;
    const y = topAt(c, l);
    if (y > -50) {
      const Y = c.p.y + y;
      if (P.p.y >= Y - 0.62) {
        if (Y > fl) {
          fl = Y;
          on = [j, l.x, l.z, c.yaw];
        }
        continue;
      }
    }
    if (c.side && Math.abs(l.x) < c.side + 0.34 && P.p.y < c.p.y + 3 && P.p.y > c.p.y - 0.5) {
      const nx = (Math.sign(l.x) || 1) * (c.side + 0.35),
        dx = nx - l.x;
      P.p.x += dx * Math.cos(c.yaw);
      P.p.z -= dx * Math.sin(c.yaw);
    }
  }
  if (on && P.p.y <= fl + 0.5) {
    P.tr = { j: on[0], x: on[1], z: on[2], yaw: on[3] };
  } else if (P.tr) {
    if (P.p.y > fl + 0.02 && on) P.tr = { j: on[0], x: on[1], z: on[2], yaw: on[3] };
    else if (!on && P.gnd) P.tr = null;
    else {
      const c = t.cars[P.tr.j],
        l = carL(c, P.p, _t2);
      P.tr.x = l.x;
      P.tr.z = l.z;
    }
  }
  return fl;
}
/* somebody who came aboard, or rides beside */
function trnMan(t, j, x, z, o = {}) {
  const c = TRN.cars[j],
    w = carW(c, x, 3, z),
    e = spawn(t, w.x, w.z, { lv: P.lv, elite: o.el, grp: TRN.grp, hp: o.hp });
  TRN.grp.left++;
  e.st = 'fight';
  e.aw = 1;
  e.tj = j;
  e.tx = x;
  e.tz = z;
  e.tv0 = 0;
  e.in = o.from !== undefined ? 1.2 : 0;
  e.fr = o.from;
  e.hold = (q, dt) => {
    const C_ = TRN && TRN.cars[q.tj];
    if (!C_) {
      return;
    }
    if (q.in > 0) {
      q.in -= dt;
      const k = 1 - Math.max(0, q.in) / 1.2,
        a = carW(C_, q.fr * 4.2, 0.4, q.tz, _t1).clone(),
        b = carW(C_, q.tx, topAt(C_, _t2.set(q.tx, 0, q.tz)), q.tz, _t2);
      q.p.lerpVectors(a, b, k);
      q.p.y += Math.sin(k * PI) * 2.4;
    } else {
      // close in along the roof, hop the gap
      const me = P.tr;
      if (me) {
        const dir = me.j === q.tj ? Math.sign(me.z - q.tz) : me.j < q.tj ? 1 : -1,
          far = me.j === q.tj ? Math.abs(me.z - q.tz) : 9,
          melee = q.t === 'acolyte',
          stop = melee ? 1.5 : 6.5;
        if (far > stop && !(q.stun > 0) && !(q.aim > 0)) {
          q.tz += dir * dt * (melee ? 3.4 : 1.8);
          if (me.j === q.tj) q.tx += clamp(me.x - q.tx, -1, 1) * dt * 1.2;
        }
        const L = C_.l / 2 + 0.1;
        if (Math.abs(q.tz) > L) {
          const nj = q.tj - Math.sign(q.tz);
          if (TRN.cars[nj] && nj > 0) {
            q.tj = nj;
            q.tz = -Math.sign(q.tz) * (TRN.cars[nj].l / 2 - 0.1);
            q.tx *= 0.5;
          } else q.tz = Math.sign(q.tz) * L;
        }
        q.tx = clamp(q.tx, -1.1, 1.1);
      }
      const D = TRN.cars[q.tj],
        b = carW(D, q.tx, topAt(D, _t2.set(q.tx, 0, q.tz)), q.tz, _t2);
      q.p.copy(b);
    }
  };
  TRN.L.push(e);
  return e;
}
function trnRider(side, off, t = 'vigil') {
  const T_ = TRN,
    h = new Beast('horse', { s: 1, col: pick([0x3a2a20, 0x5a4030, 0x2a2422]) }),
    e = spawn(t, P.p.x, P.p.z + 40, { lv: P.lv, grp: T_.grp, hp: 0.7 });
  T_.grp.left++;
  e.st = 'fight';
  e.aw = 1;
  const q = { h, e, s: side, o: off - 46, w: off, x: 9, ph: rand(6) };
  h.g.visible = true;
  e.hold = (E_, dt) => {};
  T_.R.push(q);
  T_.L.push(e);
  return e;
}
function stepRiders(dt) {
  const t = TRN;
  for (let i = t.R.length - 1; i >= 0; i--) {
    const q = t.R[i],
      c = t.cars[1];
    q.o = damp(q.o, q.w, 0.55, dt);
    q.x = damp(q.x, 5.2 + Math.sin(TIME * 0.7 + q.ph) * 1.3, 1, dt);
    const s = clamp(t.s - 19 + q.o, 1, TRKL - 2);
    trkAt(s, _t1);
    trkAt(s + 1, _t2);
    const yaw = Math.atan2(_t2.x - _t1.x, _t2.z - _t1.z),
      x = _t1.x + Math.cos(yaw) * q.x * q.s,
      z = _t1.z - Math.sin(yaw) * q.x * q.s;
    if (q.e.dead) {
      q.o -= dt * 9;
      q.w = q.o;
      if ((q.dt = (q.dt || 0) + dt) > 5) {
        scene.remove(q.h.g);
        t.R.splice(i, 1);
        continue;
      }
    }
    const y = Math.max(H(x, z), bridgeAt(x, z, _t1.y) ? _t1.y - 2.5 : -99);
    if (bridgeAt(x, z, _t1.y) && !q.e.dead && _t1.y - H(x, z) > 3) {
      q.w -= dt * 22;
    } else if (!q.e.dead) q.w = Math.min(q.w + dt * 3, q.w0 ?? (q.w0 = q.w));
    q.h.g.position.set(x, y, z);
    q.h.g.rotation.set(0, yaw + PI, 0);
    q.h.pose(dt, TIME, { sp: Math.max(6, t.v + 2), look: 0 });
    if (!q.e.dead) {
      q.e.p.set(x, y + 0.62, z);
      q.e.low = 1;
    }
    if (Math.random() < dt * 14)
      part(x, y + 0.1, z, rand(-0.5, 0.5), rand(0.4, 1.4), rand(-0.5, 0.5), 1.4, 0.6, DUST, {
        a: 0.45,
        gr: 2
      });
  }
}
function trainStep() {
  if (TRN) return { c: 'The 4:10', t: TRN.t, at: null, sub: TRN.sub, bar: TRN.bar };
  if (!P.q.trk_) return { c: 'The 4:10', t: 'Talk to Wick about the road north', at: home_('wick') };
  return { c: 'The 4:10', t: 'Get aboard at Sorrow Junction', at: [-207.5, 8] };
}
function trainTalk() {
  sayL(['r1', 'r2', 'r3'], () => {
    P.q.trk_ = 1;
    P.trk = 'main';
    sting('s_new');
    banner = { a: 'The 4:10', b: 'Meet Wick at Sorrow Junction', t: 5 };
    save();
  });
}
let trnP = null;
function trainIdle(dt) {
  // she stands in the station with her fire lit until you come
  const show = !!P.q.trk_ && !P.q.train && !UG && d2(-210, 10) < 190;
  if (show && !TRN && !trnP) {
    trnP = mkTrain();
    trnP.s = 49;
    placeTrain(trnP);
    trnP.u = {
      x: -208.4,
      y: SITES.rail.h + 1.6,
      z: 13,
      r: 4.2,
      pr: 6,
      label: () => (P.q.trk_ && !P.q.train && !TRN ? 'Climb aboard the 4:10' : null),
      use: trainGo
    };
    USE.push(trnP.u);
  }
  if (trnP && !TRN) {
    for (const c of trnP.cars) c.g.visible = show;
    if (show && Math.random() < dt * 9) {
      const q = carW(trnP.cars[0], 0, 4.7, 5.3, _t1);
      part(q.x, q.y, q.z, rand(-0.2, 0.5), rand(1.4, 2.4), rand(-0.3, 0.3), 4, 0.7, [0.32, 0.3, 0.29], {
        a: 0.4,
        gr: 2.6
      });
    }
  }
}
function trainGo() {
  if (EVT) endEv();
  if (P.ride) dismount();
  TRN = trnP;
  Object.assign(TRN, {
    s: 49,
    v: 0,
    L: [],
    R: [],
    t: 'Hold on to the train',
    grp: { id: 'tr', left: 0, ms: 1 },
    st: 0,
    hp: 100
  });
  for (const e of [...E]) if (!e.boss) removeE(e);
  const c = () => TRN.cars[1];
  const D = TRN;
  cut(
    [
      {
        T: 3.6,
        fi: 0.5,
        a: [-203, 1.6, -14],
        b: [-202, 2.4, -10],
        la: () => carW(D.cars[0], 0, 2.6, 4, new V3()),
        f: [46, 42],
        on() {
          SFX.bell(0.4);
          noiseHit(2.4, 900, 0.5, 'highpass', 0.6, 1.6);
        },
        say: 'r4'
      },
      {
        T: 3,
        a: () => {
          const v = carW(D.cars[0], 3.2, 1.0, -1, new V3());
          return v;
        },
        abs: 1,
        b: () => carW(D.cars[0], 3.6, 1.2, 6, new V3()),
        la: () => carW(D.cars[0], 0, 1.2, 3, new V3()),
        f: [50, 56],
        up(k, dt) {
          D.v = lerp(0, 3, k);
          D.s += D.v * dt;
          placeTrain(D);
          trnFx(dt);
        },
        on() {
          for (let i = 0; i < 5; i++)
            after(i * 0.55, () => {
              noiseHit(0.5, 420, 0.5, 'lowpass', 0.8, 0.3);
            });
        }
      }
    ],
    {
      mus: 'chase',
      keep: 'chase',
      then() {
        P.tr = { j: 1, x: 0.2, z: 0, yaw: D.cars[1].yaw };
        const q = carW(D.cars[1], 0.2, 1.12, 0, new V3());
        P.p.copy(q);
        P.gnd = true;
        P.v.set(0, 0, 0);
        P.yaw = D.cars[1].yaw + PI;
        P.pitch = 0;
        banner = { a: 'The 4:10', b: 'It knows how to leave', t: 4 };
        for (const k in AMMO) P.ammo[k] = Math.max(P.ammo[k], (AMMO[k][2] * 0.6) | 0);
        D.st = 1;
        D.T = 0;
      }
    }
  );
}
function trnFx(dt) {
  const t = TRN || trnP,
    c = t.cars[0],
    q = carW(c, 0, 4.7, 5.3, _t1),
    n = Math.min(1, t.v / 8);
  if (Math.random() < dt * (14 + 30 * n))
    part(q.x, q.y, q.z, rand(-0.4, 0.4), rand(1.6, 3), rand(-0.4, 0.4), 4.2, 1.0, [0.22, 0.2, 0.19], {
      a: 0.5,
      gr: 3
    });
  if (n > 0.2 && Math.random() < dt * 22)
    part(q.x, q.y, q.z, rand(-1, 1), rand(2, 4), rand(-1, 1), 1.2, 0.05, FIRE, { add: 1 });
  for (const k of t.cars)
    if (n > 0.3 && Math.random() < dt * 7) {
      const w = carW(k, rand(-1, 1) > 0 ? 0.9 : -0.9, 0.1, rand(-3, 3), _t2);
      part(w.x, w.y, w.z, rand(-1, 1), rand(0.5, 2), rand(-1, 1), 0.5, 0.05, SPARK, { add: 1, g: 9 });
    }
  t.ph += t.v * dt;
  if (t.ph > 2.45) {
    t.ph -= 2.45;
    t.pn = !t.pn;
    const k = clamp(1.1 - Math.hypot(P.p.x - c.p.x, P.p.z - c.p.z) / 60, 0.15, 1);
    snAt(c.p, () => {
      noiseHit(0.1, t.pn ? 300 : 240, 0.3 * k, 'lowpass', 1, 0.6, false);
      noiseHit(0.16, 1300, 0.16 * k * n, 'bandpass', 0.7, 0.4, false);
    });
  }
}
const TREV = [
  // [how far along, what]
  [
    0.05,
    D => {
      speak('r5');
      trnRider(-1, 2);
      trnRider(-1, -6);
    }
  ],
  [
    0.17,
    D => {
      speak('r6');
    }
  ],
  [
    0.23,
    D => {
      trnRider(1, 3);
      trnRider(1, -5);
      trnRider(-1, 8);
    }
  ],
  [
    0.33,
    D => {
      speak('r7');
      trnMan('acolyte', 3, 0.4, -3);
      trnMan('acolyte', 3, -0.5, -1);
      trnMan('vigil', 3, 0.2, 2);
    }
  ],
  [
    0.46,
    D => {
      trnMan('acolyte', 2, 0.3, 2, { from: 1 });
      trnMan('acolyte', 2, -0.4, -2, { from: -1 });
      trnRider(1, 4);
    }
  ],
  [
    0.57,
    D => {
      trnRider(-1, 5);
      trnRider(-1, -3);
      trnMan('vigil', 3, 0.4, -2, { from: 1 });
      trnMan('acolyte', 3, 0.4, 1, { from: -1 });
    }
  ],
  [
    0.68,
    D => {
      const e = trnMan('acolyte', 3, 0, -2, { el: 'Brother Timetable', from: 1, hp: 0.55 });
      D.bo = e;
      big('Brother Timetable', 'He says that you are late');
      sting('s_hit');
    }
  ],
  [
    0.8,
    D => {
      trnRider(1, 3);
      trnMan('acolyte', 2, 0.4, 2, { from: 1 });
      trnMan('vigil', 3, -0.4, -3, { from: -1 });
    }
  ],
  [
    0.9,
    D => {
      speak('r8');
    }
  ]
];
function updTrain(dt) {
  trainIdle(dt);
  const D = TRN;
  if (!D || CUT || !D.st) return;
  D.T += dt;
  const A = alive(D.L),
    k = D.s / TRKL,
    hold = D.bo && !D.bo.dead && k > 0.77;
  const vmax = hold ? 0.9 : A.length > 5 ? 5.2 : k > 0.9 ? 10.5 : 7.6;
  D.v = damp(D.v, vmax, 0.45, dt);
  D.s = Math.min(TRKL - 1, D.s + D.v * dt);
  placeTrain(D);
  trnFx(dt);
  stepRiders(dt);
  D.sub = A.length ? A.length + (A.length === 1 ? ' of them' : ' of them') + ' left' : '';
  D.bar = { k: (k - 0.12) / 0.88, l: 'The First Nail', c: SUNC };
  const u = (D.s - 49) / (TRKL - 49);
  for (const e of TREV)
    if (!e.d && u >= e[0]) {
      e.d = 1;
      e[1](D);
    }
  D.t = hold
    ? 'Throw Brother Timetable off the train'
    : A.length
      ? 'Clear the train'
      : 'Hold on to the train';
  shake = Math.max(shake, 0.05 * Math.min(1, D.v / 8) + (bridgeAt(P.p.x, P.p.z, D.cars[1].p.y) ? 0.05 : 0));
  if (P.dead) return; // fell off
  if ((!P.tr && P.gnd && P.p.y < D.cars[1].p.y + 0.9) || P.p.y < D.cars[1].p.y - 3) {
    D.fl = (D.fl || 0) + dt;
    if (D.fl > 0.5) {
      D.fl = 0;
      P.black = 1.1;
      hurtP(12);
      const c = D.cars[1],
        q = carW(c, 0.3, 1.12, 0.3, _t1);
      P.p.copy(q);
      P.v.set(0, 0, 0);
      P.tr = { j: 1, x: 0.3, z: 0.3, yaw: c.yaw };
      P.gnd = true;
      toast('Wick hauls you back up by the coat', 3);
    }
  } else D.fl = 0;
  if (D.s >= TRKL - 9) trainEnd();
}
function trainReset() {
  const D = TRN;
  if (!D) return;
  for (const e of D.L) if (!e.dead && E.includes(e)) removeE(e);
  for (const q of D.R) scene.remove(q.h.g);
  for (const e of TREV) e.d = 0;
  D.L = [];
  D.R = [];
  D.s = Math.max(49, D.s - 60);
  const u = (D.s - 49) / (TRKL - 49);
  for (const e of TREV) if (e[0] < u - 0.02) e.d = 1;
  D.bo = null;
  D.v = 4;
  placeTrain(D);
  const c = D.cars[1],
    q = carW(c, 0.3, 1.12, 0.3, _t1);
  P.p.copy(q);
  P.v.set(0, 0, 0);
  P.tr = { j: 1, x: 0.3, z: 0.3, yaw: c.yaw };
  P.gnd = true;
}
function trainEnd() {
  const D = TRN;
  for (const e of D.L) if (!e.dead && E.includes(e)) removeE(e);
  for (const q of D.R) scene.remove(q.h.g);
  D.R = [];
  D.L = [];
  const f = carW(D.cars[0], 0, 0, 0, new V3());
  P.tr = null;
  cut(
    [
      {
        T: 3.4,
        a: () => {
          const v = carW(D.cars[0], 9, 2.4, 16, new V3());
          v.y = Math.max(v.y, H(v.x, v.z) + 1.4);
          return v;
        },
        abs: 1,
        la: () => carW(D.cars[0], 0, 2, 4, new V3()),
        fol: 1,
        f: [50, 40],
        on() {
          SFX.growl(0.8);
          noiseHit(3, 2600, 0.6, 'bandpass', 2, 0.4);
        },
        up(k, dt) {
          D.v = lerp(9, 0, Math.min(1, k * 1.25));
          D.s = Math.min(TRKL - 0.6, D.s + D.v * dt);
          placeTrain(D);
          trnFx(dt);
          shake = Math.max(shake, 0.5 * (1 - k));
          for (let i = 0; i < 4; i++) {
            const w = carW(D.cars[0], rand(-1, 1) > 0 ? 0.9 : -0.9, 0.1, rand(-4, 5), _t2);
            part(w.x, w.y, w.z, rand(-3, 3), rand(1, 4), rand(-3, 3), 0.7, 0.05, SPARK, { add: 1, g: 9 });
          }
        }
      },
      {
        T: 3.6,
        a: () => {
          const v = carW(D.cars[0], 6, 3, 8, new V3());
          v.y = Math.max(v.y, H(v.x, v.z) + 1.5);
          return v;
        },
        abs: 1,
        la: [SITES.spire.x, SITES.spire.h + 3, SITES.spire.z],
        lb: [SITES.spire.x, SITES.spire.h + 34, SITES.spire.z],
        f: [50, 58],
        say: 'r9',
        on() {
          SFX.boom(D.cars[0].p);
          SFX.bell(1);
          shake = 0.8;
          burst(carW(D.cars[0], 0, 1, 7, _t1), 80, 8, 2, 1.4, DUST, { up: 4, g: 6, a: 0.8, gr: 1.3 });
        },
        fo: 0.5
      }
    ],
    {
      mus: 'dread',
      then() {
        P.q.train = 1;
        const q = carW(D.cars[0], 5.5, 0, 4, new V3());
        const [x, z] = openAt(q.x, q.z, 1);
        P.p.set(x, H(x, z) + 0.1, z);
        P.v.set(0, 0, 0);
        P.yaw = Math.atan2(P.p.x - SITES.spire.x, P.p.z - SITES.spire.z);
        P.found.spire = [x, z];
        P.home = { x, z };
        for (const c of D.cars) {
          const w = [c.p.x, c.p.y + 1.9, c.p.z];
          addCol(...w, 1.35, c.k === 'flat' ? 0.2 : 1.9, c.l / 2, c.yaw);
        }
        TRN = null;
        trnP = null;
        sting('s_done');
        banner = { a: 'The First Nail', b: 'End of the line', t: 6 };
        gainXP(300 + P.lv * 25);
        omens++;
        for (let i = 0; i < 3; i++) dropAmmo(new V3(x, H(x, z) + 1.3, z));
        dropItem('tonic', new V3(x, H(x, z) + 1.3, z));
        save();
      }
    }
  );
}
