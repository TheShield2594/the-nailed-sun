/* ---------- pictures with somebody talking over them ---------- */
let CUT = null,
  MOM = null;
const CEL = document.createElement('div');
CEL.id = 'cut';
CEL.innerHTML = '<div class="bk1"></div><b></b><i></i><p></p><s></s><u><span></span>Hold to skip</u>';
document.body.insertBefore(CEL, $('ov'));
const cSub = CEL.querySelector('p'),
  cBlk = CEL.querySelector('.bk1'),
  cHld = CEL.querySelector('u'),
  cBar = cHld.querySelector('span');
/* a shot: a,b where the camera goes from and to; la,lb what it looks at; f lens or [from,to]; T seconds, or as long as what is said; say: line ids; on(): once; up(k,dt): every frame; fi: fade in from black
   y values are above the ground unless abs is set. a,b,la,lb may be functions */
function cut(shots, o = {}) {
  if (CUT) {
    const t = CUT.o.then;
    CUT.o.then = () => {
      t && t();
      cut(shots, o);
    };
    return;
  }
  if (TST && !window.CUTS) {
    for (const s of shots) s.on && s.on();
    o.then && o.then();
    return;
  }
  if (ov && ov !== 'say') closeOv();
  if (ov === 'say') {
    sayQ = null;
    closeOv();
  }
  CUT = { s: shots, i: -1, t: 0, T: 0, o, hold: 0, hk: false, bl: o.bl ?? 1, end: 0, fv: cam.fov };
  ov = 'cut';
  inp.fire = inp.aim = false;
  inp.k = {};
  inp.sunB = false;
  if (SUN.held) SUN.held = false;
  P.black = 0;
  banner = null;
  clearHaz();
  for (const q of PR) scene.remove(q.m);
  PR.length = 0;
  vmShow(0);
  voStop();
  VO.sub = null;
  later_.length = 0;
  MUX = o.mus ?? MUX;
  CEL.className = 'on';
  cHld.firstChild.nextSibling.textContent = inp.touch
    ? 'Hold to skip'
    : inp.pad
      ? 'Hold A to skip'
      : `Hold ${kn('KeyE')} to skip`;
  nextShot();
}
const cv3 = (v, abs, o) => {
  const q = typeof v === 'function' ? v() : v;
  if (q.isVector3) return o.copy(q);
  return o.set(q[0], abs ? q[1] : groundY(q[0], q[2]) + q[1], q[2]);
};
function nextShot() {
  const C_ = CUT;
  C_.i++;
  const s = C_.s[C_.i];
  if (!s) {
    endCut();
    return;
  }
  C_.t = 0;
  C_.a = cv3(s.a, s.abs, new V3());
  C_.b = s.b ? cv3(s.b, s.abs, new V3()) : C_.a.clone();
  C_.la = cv3(s.la, s.abs, new V3());
  C_.lb = s.lb ? cv3(s.lb, s.abs, new V3()) : C_.la.clone();
  const S = s.say ? [].concat(s.say) : [];
  let t = s.lead ?? 0.35;
  C_.L = S.map(i => {
    const q = { i, t, who: LN[i][0], tx: LN[i][1], l: voLen(...LN[i]) };
    t += q.l + (s.gap ?? 0.4);
    return q;
  });
  C_.T = Math.max(s.T || 0, S.length ? t + (s.tail ?? 0.1) : 0) || 3;
  if (s.fi) {
    C_.bl = 1;
  } else if (C_.i) C_.bl = 0;
  C_.fi = s.fi || 0;
  cSub.textContent = '';
  s.on && s.on();
}
function updCut(dt) {
  const C_ = CUT;
  if (!C_) return;
  const s = C_.s[C_.i];
  C_.t += dt;
  if (C_.hk) {
    C_.hold += dt;
    if (C_.hold > 0.65) {
      endCut();
      return;
    }
  } else C_.hold = Math.max(0, C_.hold - dt * 2);
  cHld.style.opacity = C_.hold > 0 || (C_.i === 0 && C_.t < 4) ? 1 : 0;
  cBar.style.transform = `scaleX(${clamp(C_.hold / 0.65, 0, 1)})`;
  const k = clamp(C_.t / C_.T, 0, 1),
    e = s.lin ? k : k * k * (3 - 2 * k) * 0.65 + k * 0.35;
  if (C_.fi) C_.bl = clamp(1 - C_.t / C_.fi, 0, 1);
  else if (C_.i === 0 && C_.bl > 0) C_.bl = Math.max(0, C_.bl - dt * 1.2);
  const fo = s.fo ? clamp((C_.t - C_.T + s.fo) / s.fo, 0, 1) : 0;
  cBlk.style.opacity = Math.max(C_.bl, fo);
  if (s.fol) {
    C_.la = cv3(s.la, s.abs, C_.la);
    C_.lb.copy(C_.la);
  }
  const p = cam.position.copy(C_.a).lerp(C_.b, e),
    g = groundY(p.x, p.z);
  if (!UG && !s.abs) p.y = Math.max(p.y, g + 0.35);
  const n = s.shk ?? 0.012,
    t = TIME * 1.0;
  p.x += Math.sin(t * 0.9) * n;
  p.y += Math.sin(t * 1.3 + 1) * n;
  const L = _v3a.copy(C_.la).lerp(C_.lb, e);
  cam.up.set(0, 1, 0);
  cam.lookAt(L);
  cam.rotation.order = 'YXZ';
  if (s.roll) cam.rotateZ(s.roll);
  if (shake > 0) {
    const q = shake * shake * 0.03;
    cam.rotateX(rand(-q, q));
    cam.rotateY(rand(-q, q));
  }
  const f = Array.isArray(s.f) ? lerp(s.f[0], s.f[1], e) : s.f || 46;
  cam.fov = W < Hh ? Math.min(80, f * 1.45) : f;
  cam.updateProjectionMatrix();
  s.up && s.up(k, dt);
  let on = null;
  for (const q of C_.L) {
    if (!q.d && C_.t >= q.t) {
      q.d = 1;
      voSay(q.who, q.tx, { v: s.vv ?? 1 });
    }
    if (C_.t >= q.t && C_.t < q.t + q.l + 0.35) on = q;
  }
  const tx = on ? on.tx : '';
  if (cSub.dataset.t !== tx) {
    cSub.dataset.t = tx;
    cSub.textContent = tx;
  }
  if (C_.t >= C_.T) nextShot();
}
function endCut() {
  const C_ = CUT;
  if (!C_) return;
  for (let i = C_.i; i < C_.s.length; i++) {
    const s = C_.s[i];
    if (i > C_.i && s.on && s.must) s.on();
    s.off && s.off();
  }
  CUT = null;
  if (ov === 'cut') ov = null;
  CEL.className = '';
  cSub.textContent = '';
  cSub.dataset.t = '';
  if (voStop && C_.hold > 0.6) voStop();
  vmShow(1);
  cam.fov = baseFov();
  cam.updateProjectionMatrix();
  MUX = C_.o.keep || null;
  P.black = C_.o.black ?? 0.7;
  inp.fire = inp.aim = false;
  P.shieldT = Math.max(P.shieldT || 0, 1.5);
  hideMom();
  if (C_.o.then) C_.o.then();
}
addEventListener(
  'keydown',
  e => {
    if (CUT && ['KeyE', 'Space', 'Enter', 'Escape'].includes(kc(e.code))) {
      CUT.hk = true;
      e.preventDefault();
    }
  },
  true
);
addEventListener(
  'keyup',
  () => {
    if (CUT) CUT.hk = false;
  },
  true
);
for (const t of ['mousedown', 'touchstart'])
  addEventListener(
    t,
    () => {
      if (CUT && mode === 'play') CUT.hk = true;
    },
    { passive: true, capture: true }
  );
for (const t of ['mouseup', 'touchend', 'touchcancel'])
  addEventListener(
    t,
    () => {
      if (CUT) CUT.hk = false;
    },
    { passive: true, capture: true }
  );
/* Mother, when she is only being looked at */
function mom(x, y, z, yaw, s = 1.75) {
  if (!MOM) {
    const g = new T.Group(),
      per = new Person('meridian', { tint: 0xffffff });
    g.add(per.root);
    const cr = grp(B => {
      for (let i = 0; i < 21; i++) {
        const a = PI * (-0.08 + (1.16 * i) / 20),
          l = i % 2 ? 0.34 : 0.2;
        B.geo(
          'gold',
          new T.ConeGeometry(0.011, l, 6),
          Math.cos(a) * (0.2 + l / 2),
          Math.sin(a) * (0.2 + l / 2),
          0.02,
          0xffffff,
          { rz: a - PI / 2 }
        );
      }
    });
    cr.position.set(0, 1.7, 0.05);
    g.add(cr);
    per.mesh.forEach(m => {
      m.userData.nosky = 1;
      m.castShadow = true;
    });
    scene.add(g);
    MOM = { g, per };
  }
  MOM.g.visible = true;
  MOM.x = x;
  MOM.y = y;
  MOM.z = z;
  MOM.g.position.set(x, y, z);
  MOM.g.rotation.y = yaw;
  MOM.g.scale.setScalar(s);
  MOM.per.loco(0, 0.01, 'idle', 0, {});
  return MOM;
}
function hideMom() {
  if (MOM) MOM.g.visible = false;
}
/* a settler told where to stand and what to do, until the picture is over */
const pose_ = (id, x, z, yaw, an) => {
  const n = TF.find(q => q.id === id);
  if (n) n.cut = { x, z, yaw, an };
  return n;
};
const unpose = () => {
  for (const n of TF) n.cut = null;
};
const face = (x, z, X, Z) => Math.atan2(x - X, z - Z);
/* ---- the pictures themselves ---- */
const sunNow = (az, el) => {
  SUN.az = SUN.taz = az * D2R;
  SUN.el = SUN.tel = el * D2R;
};
function cutIntro(then) {
  const s = SITES.spire,
    N = NAILS;
  cut(
    [
      {
        fi: 2.4,
        abs: 1,
        a: [s.x + 2.3, s.h + 2.35, s.z + 8.3],
        b: [s.x + 1.25, s.h + 1.95, s.z + 7.0],
        la: [s.x + 0.1, s.h + 1.05, s.z + 6.2],
        lb: [s.x, s.h + 1.12, s.z + 5.9],
        f: [40, 30],
        say: 'i1',
        on() {
          sunNow(186, 42);
          mom(s.x + 1.2, s.h + 0.36, s.z + 9.6, PI);
        }
      },
      {
        T: 4.2,
        abs: 1,
        a: [s.x - 26, s.h + 3, s.z + 38],
        b: [s.x - 20, s.h + 6, s.z + 30],
        la: [s.x + 6, s.h + 30, s.z - 4],
        lb: [s.x + 14, s.h + 74, s.z + 20],
        f: [54, 48],
        on() {
          mom(s.x + 1.2, s.h + 0.36, s.z + 9, PI);
        }
      },
      {
        abs: 1,
        a: [s.x + 3.4, s.h + 1.9, s.z + 14.4],
        b: [s.x + 2.6, s.h + 2.5, s.z + 12.8],
        la: [s.x + 1.2, s.h + 2.5, s.z + 9],
        lb: [s.x + 1.2, s.h + 3.05, s.z + 9],
        f: [36, 30],
        say: 'i2'
      },
      {
        T: 3.2,
        a: [N[0].x + 9, 1.2, N[0].z + 9],
        b: [N[0].x + 7, 2.4, N[0].z + 11],
        la: [N[0].x, 2, N[0].z],
        lb: [N[0].x, 9, N[0].z],
        f: 50,
        say: 'i3',
        tail: -2.2
      },
      {
        T: 2.6,
        a: [N[1].x - 10, 1.4, N[1].z + 7],
        b: [N[1].x - 8, 2.2, N[1].z + 9],
        la: [N[1].x, 4, N[1].z],
        lb: [N[1].x, 8, N[1].z],
        f: 50
      },
      {
        a: [33.5, 3.2, -57.6],
        b: [31.2, 2.4, -59.4],
        la: [30.2, 0.2, -62.4],
        lb: [30.2, 0.1, -62.2],
        f: [46, 38],
        say: 'i4',
        on() {
          hideMom();
        }
      },
      { a: [-3.4, 0.6, 44], b: [-1.4, 1.0, 37], la: [2, 5, -20], f: [44, 40], say: 'i5' },
      {
        a: [30.1, 2.6, -60.4],
        b: [30.05, 0.5, -61.4],
        la: [30.05, 0, -61.65],
        lb: [30.05, 0, -61.62],
        f: 44,
        say: 'i6',
        fo: 1.6,
        shk: 0
      }
    ],
    {
      mus: 'title',
      then: () => {
        SUN.az = SUN.taz = SUN0.az;
        SUN.el = SUN.tel = SUN0.el;
        P.black = 2.2;
        big('You were buried face up', 'so as not to miss the view');
        SFX.bell(0.8);
        then && then();
      }
    }
  );
}
function cutSmithy(then) {
  const [x, , z] = [17.6, 0, 8.6];
  cut(
    [
      {
        T: 4,
        fi: 0.8,
        a: [21.6, 1.6, 11.9],
        b: [20.4, 1.5, 11.2],
        la: [17.6, 1.1, 8.4],
        f: [46, 40],
        say: 's1',
        on() {
          SFX.clang();
          after(1.2, SFX.clang);
          after(2.4, SFX.clang);
        }
      },
      { a: [19.4, 1.3, 10.2], b: [18.9, 1.25, 9.6], la: [x, 1.0, z], f: [36, 30], say: 's2' },
      { a: [21.8, 3, 6.6], b: [22.2, 3.1, 6.2], la: [x, 0.9, z + 0.8], f: [44, 48], say: 's3', fo: 0.8 }
    ],
    { mus: 'dread', then }
  );
}
function cutDoors(then) {
  const L = [
    ['gus', 0, 27.6],
    ['edda', -1.6, 28.2],
    ['wick', 1.7, 28.5],
    ['abel', -3.3, 29.2],
    ['mae', 3.4, 29.4],
    ['june', 4.8, 30.6],
    ['moss', -4.9, 30.4]
  ];
  cut(
    [
      {
        T: 3.4,
        fi: 0.6,
        a: [-9, 1.2, 30],
        b: [-7.4, 1.6, 33],
        la: [-16, 2, 24],
        lb: [-3, 1.4, 28],
        f: [48, 44],
        say: 'd1',
        on() {
          SFX.bell(0.4);
          sting('s_disc');
          P.p.set(0, H(0, 34.6) + 0.05, 34.6);
          P.yaw = 0;
          P.pitch = 0;
          for (const [id, X, Z] of L) pose_(id, X, Z, face(X, Z, 0, 35), id === 'gus' ? 'talk' : 'idle');
        }
      },
      {
        a: [0.6, 1.55, 31.6],
        b: [0.2, 1.6, 31.2],
        la: [-1.6, 1.45, 28.2],
        f: [32, 29],
        say: ['d2'],
        on() {
          pose_('gus', 0, 27.6, face(0, 27.6, 0, 35), 'idle');
          pose_('edda', -1.6, 28.2, face(-1.6, 28.2, 0, 34), 'ftalk');
        }
      },
      {
        a: [-0.6, 1.5, 31.2],
        b: [-0.3, 1.55, 31],
        la: [1.7, 1.55, 28.5],
        f: 32,
        say: ['d3'],
        on() {
          pose_('edda', -1.6, 28.2, face(-1.6, 28.2, 1.7, 28.5), 'fidle');
          pose_('wick', 1.7, 28.5, face(1.7, 28.5, -1.6, 28.2), 'talk');
        }
      },
      {
        a: [-1.2, 1.5, 32.2],
        b: [-1.6, 1.5, 31.8],
        la: [-3.3, 1.6, 29.2],
        f: [32, 28],
        say: ['d4'],
        on() {
          pose_('wick', 1.7, 28.5, face(1.7, 28.5, 0, 35), 'idle');
          pose_('abel', -3.3, 29.2, face(-3.3, 29.2, 0, 35), 'talk');
        }
      },
      {
        a: [1.4, 1.7, 33],
        b: [2.6, 2.6, 36],
        la: [0, 1.5, 27.8],
        f: [34, 46],
        say: ['d5'],
        on() {
          pose_('abel', -3.3, 29.2, face(-3.3, 29.2, 0, 35), 'idle');
          pose_('gus', 0, 27.6, face(0, 27.6, 0, 35), 'talk2');
        }
      }
    ],
    {
      mus: 'town',
      then: () => {
        unpose();
        then && then();
      }
    }
  );
}
function cutBrief(then) {
  const N = NAILS;
  cut(
    [
      {
        T: 4,
        a: [N[0].x + 26, 9, N[0].z + 20],
        b: [N[0].x + 18, 10, N[0].z + 24],
        la: [N[0].x, 5, N[0].z],
        f: [50, 44],
        say: 'g1',
        fi: 0.5
      },
      {
        T: 4,
        a: [N[1].x - 26, 8, N[1].z + 16],
        b: [N[1].x - 20, 9, N[1].z + 22],
        la: [N[1].x, 5, N[1].z],
        f: [50, 44],
        say: 'g2'
      },
      {
        T: 4,
        a: [N[2].x - 20, 14, N[2].z - 24],
        b: [N[2].x - 13, 12, N[2].z - 26],
        la: [N[2].x, 3, N[2].z],
        f: [52, 46],
        say: 'g3'
      },
      { a: [-7, 1.5, 30], b: [-6, 1.6, 31], la: [-14, 1.6, 27.6], f: 44, say: 'g4', fo: 0.5 }
    ],
    { mus: 'town', then }
  );
}
// a keeper sees you
function cutBoss(e, ids, then) {
  const hh = e.s * 1.62,
    A0 = Math.atan2(P.p.x - e.p.x, P.p.z - e.p.z),
    y0 = flr(e.p.x, e.p.z) + (e.fly || 0);
  let az = A0,
    bs = -1;
  // stand the camera where nothing is in the way of the face
  for (const o of [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4, 2, -2, 2.6, -2.6, PI]) {
    const a = A0 + o;
    let n = 0;
    for (const [f, u, y] of [
      [11, -5, 1.2],
      [10, -4, 1.4],
      [9, -3.4, 1.4],
      [3, 1.2, hh * 0.95],
      [7, 0.5, 0.9]
    ]) {
      const x = Math.sin(a) * f - Math.cos(a) * u,
        z = Math.cos(a) * f + Math.sin(a) * u,
        h = hh * 0.85 - y,
        l = Math.hypot(x, h, z);
      for (const w of [-0.3, 0.3]) {
        const c = rayCol(
          e.p.x + x + w * Math.cos(a),
          y0 + y,
          e.p.z + z - w * Math.sin(a),
          -x / l,
          h / l,
          -z / l,
          l - 0.8
        );
        if (c < 0 || c >= l - 0.8) n++;
      }
    }
    n += SUN.night < 0.5 ? 1.6 * (Math.sin(a + 0.4) * SUN.dir.x + Math.cos(a + 0.4) * SUN.dir.z) : 0;
    if (n > bs) {
      bs = n;
      az = a;
    }
  }
  const d = () => [Math.sin(az), Math.cos(az)],
    at = (f, s, y) => () => {
      const [x, z] = d();
      return new V3(e.p.x + x * f - z * s, flr(e.p.x, e.p.z) + (e.fly || 0) + y, e.p.z + z * f + x * s);
    };
  const fc = () => {
    e.yaw = e.cy = az + PI;
  };
  cut(
    [
      {
        T: 3,
        fi: 0.4,
        a: at(11, -5, 1.1),
        b: at(9, -3.4, 1.4),
        la: at(0, 0, hh * 0.7),
        fol: 1,
        f: [42, 38],
        say: ids[0],
        abs: 1,
        up: fc,
        on() {
          SFX.growl(0.3);
        }
      },
      {
        T: 2.4,
        a: at(3.1, 1.3, hh * 0.93),
        b: at(2.7, 0.7, hh * 0.97),
        la: at(0, 0, hh),
        fol: 1,
        f: [36, 31],
        say: ids[1],
        abs: 1,
        up: fc
      },
      {
        T: 2.3,
        a: at(6.2, 0.6, 0.7),
        b: at(7.2, 0.4, 0.9),
        la: at(0, 0, hh * 0.72),
        fol: 1,
        f: [48, 54],
        abs: 1,
        up: fc,
        on() {
          startAct(e, 'roar');
          SFX.bell(1);
          sting('s_hit');
        }
      }
    ],
    {
      mus: 'boss',
      keep: null,
      black: 0.35,
      then: () => {
        e.cy = null;
        e.ac = null;
        e.gap = 0.9;
        clearHaz();
        const x = Math.sin(A0),
          z = Math.cos(A0),
          l = Math.hypot(P.p.x - e.p.x, P.p.z - e.p.z);
        if (l < 9) {
          P.p.x = e.p.x + x * 11;
          P.p.z = e.p.z + z * 11;
          move(P.p, 0.36, 1.7, 0.6);
          P.p.y = Math.max(P.p.y, groundY(P.p.x, P.p.z));
        }
        P.yaw = Math.atan2(P.p.x - e.p.x, P.p.z - e.p.z);
        P.pitch = 0.04;
        then && then();
      }
    }
  );
}
// the nail comes out
function cutNail(n, then) {
  const k = P.nails;
  cut(
    [
      {
        T: 5.4,
        fi: 0.25,
        a: [n.x + 7.5, 1.0, n.z + 6],
        b: [n.x + 9.5, 1.5, n.z + 8],
        la: [n.x, 3, n.z],
        lb: [n.x, 13, n.z],
        f: [50, 58],
        on() {
          sting('s_nail', 1);
          shake = 1;
        },
        up(q, dt) {
          if (q > 0.52 && !n.cb) {
            n.cb = 1;
            shake = 1;
            SFX.boom();
            flashF = 0.4;
          }
        }
      },
      {
        T: k === 1 ? 0 : 3.4,
        a: [n.x + 16, 9, n.z + 22],
        b: [n.x + 15, 12, n.z + 26],
        la: () => {
          const s = SUN.dir;
          return [n.x + s.x * 90, 20 + s.y * 70, n.z + s.z * 90];
        },
        f: [56, 50],
        say: k === 1 ? ['n1', 'n2'] : undefined,
        fo: 0.5
      }
    ],
    { mus: 'dread', then }
  );
}
