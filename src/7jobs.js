/* ---------- other people's business ---------- */
const openAt = (x, z, R = 1.4, ok) => {
  for (let k = 0; k < 40; k++) {
    const a = k * 2.4,
      r = k * 0.9,
      X = x + Math.cos(a) * r,
      Z = z + Math.sin(a) * r;
    if (
      grad(X, Z, 2) < 0.45 &&
      ![0, 1.6, 3.1, 4.7].some(
        q => rayCol(X + Math.cos(q) * R, H(X, Z) + 14, Z + Math.sin(q) * R, 0, -1, 0, 13.7, 'so') >= 0
      ) &&
      (!ok || ok(X, Z))
    )
      return [X, Z];
  }
  return [x, z];
};
const gleam = (x, y, z, dt, k = 1) => {
  if (Math.random() < dt * 14 * k && d2(x, z) < 90)
    part(x + rand(-0.3, 0.3), y + rand(0, 0.5), z + rand(-0.3, 0.3), 0, rand(0.5, 1.6), 0, 1.6, 0.08, GOLDP, {
      add: 1
    });
};
const home_ = id => {
  const n = TF.find(q => q.id === id);
  return n ? [n.p.x, n.p.z] : [0, 20];
};
const ghostAt = k => (GHOSTPOS[k] ? [GHOSTPOS[k][0], GHOSTPOS[k][2]] : [0, 0]);
const pay = (c, x = '') => {
  P.coin += c;
  SFX.coin();
  return '+' + c + ' coin' + (x ? ', ' + x : '');
};
/* a shape with a face on it, for people who like to be looked at */
function sunIdol(B, x, y, z, s = 1) {
  B.at(x, y, z, 0, () => {
    B.cyl('stone', 1.15 * s, 1.4 * s, 0.5 * s, 0, 0.25 * s, 0, 0xa89078, { seg: 9 });
    B.cyl('stone', 0.8 * s, 0.95 * s, 0.5 * s, 0, 0.7 * s, 0, 0xb8a088, { seg: 9 });
    B.cyl('gold', 0.2 * s, 0.34 * s, 1.2 * s, 0, 1.5 * s, 0, 0xffffff, { seg: 14 });
    for (const k of [-1, 1]) {
      B.cyl('gold', 0.95 * s, 0.95 * s, 0.1 * s, 0, 2.9 * s, k * 0.05 * s, 0xffffff, { rx: PI / 2, seg: 44 });
      B.geo('gold', SPH, 0, 2.9 * s, k * 0.1 * s, 0xffffff, { sx: 0.74 * s, sy: 0.74 * s, sz: 0.2 * s });
      for (const e of [-1, 1])
        B.geo('plain', SPH, e * 0.27 * s, 3.08 * s, k * 0.27 * s, 0x120a04, {
          sx: 0.12 * s,
          sy: 0.045 * s,
          sz: 0.04 * s
        });
      B.box('plain', 0.4 * s, 0.045 * s, 0.05 * s, 0, 2.62 * s, k * 0.28 * s, 0x120a04, NC);
    }
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU,
        l = (i % 2 ? 0.5 : 0.85) * s;
      B.geo(
        'gold',
        new T.ConeGeometry(0.08 * s, l, 4),
        Math.cos(a) * (1.0 * s + l / 2),
        2.9 * s + Math.sin(a) * (1.0 * s + l / 2),
        0,
        0xffffff,
        { rz: a - PI / 2 }
      );
    }
  });
}
function mkIdol(r, x, z, cb) {
  const y = H(x, z),
    g = rFx(
      r,
      grp(B => sunIdol(B, 0, 0, 0))
    );
  g.position.set(x, y, z);
  g.rotation.y = rand(TAU);
  g.traverse(m => {
    if (m.isMesh) m.castShadow = m.receiveShadow = true;
  });
  const c = addCol(x, y + 1.6, z, 0.8, 1.6, 0.8),
    q = {
      p: new V3(x, y + 2.4, z),
      r: 1.35,
      on: true,
      x,
      z,
      hit(D, ex) {
        if (!q.on) return;
        if (!ex) {
          SFX.tink(q.p);
          if (!q.w) {
            q.w = 1;
            toast('Bullets only polish it. Dynamite, or anything else that explodes.', 4);
          }
          return;
        }
        q.on = false;
        g.visible = false;
        c.off = true;
        SFX.boom(q.p);
        SFX.clang();
        burst(q.p, 120, 10, 1.8, 0.16, GOLDP, { add: 1, g: 10 });
        dropCoins(q.p.clone(), 24 + P.lv * 5);
        cb && cb(q);
      }
    };
  SHT.push(q);
  (r.tg = r.tg || []).push(q);
  (r.end = r.end || []).push(() => {
    c.off = true;
  });
  return q;
}
/* people out in the open, who are not good at it */
function mkWalker(r, kind, col, x, z) {
  const a = mkAlive(kind, col),
    w = { ...a, p: new V3(x, groundY(x, z), z), yaw: 0, hp: 100, dead: 0, spd: 0 };
  a.g.visible = true;
  a.g.position.copy(w.p);
  (r.end = r.end || []).push(() => scene.remove(a.g));
  return w;
}
function stepWalker(w, dt, x, z, sp, an) {
  if (w.dead) {
    w.dead += dt;
    w.g.rotation.x = damp(w.g.rotation.x, -1.45, 5, dt);
    w.g.position.y = w.p.y + 0.12;
    return 0;
  }
  const dx = x - w.p.x,
    dz = z - w.p.z,
    l = Math.hypot(dx, dz);
  const v = l > 0.5 ? sp : 0;
  w.spd = damp(w.spd, v, 5, dt);
  if (l > 0.2) {
    w.yaw += clamp(angD(Math.atan2(-dx, -dz), w.yaw), -4 * dt, 4 * dt);
    w.p.x += (dx / l) * Math.min(l, w.spd * dt);
    w.p.z += (dz / l) * Math.min(l, w.spd * dt);
  }
  w.p.y = damp(w.p.y, groundY(w.p.x, w.p.z), 14, dt);
  w.g.position.copy(w.p);
  w.g.rotation.y = w.yaw;
  w.per.loco(w.spd, dt, an || (w.fem ? 'fidle' : 'idle'), 0, { fem: w.fem });
  return l;
}
function preyHurt(w, d) {
  if (w.dead) return;
  if (w.ward) {
    w.hp -= d * 0.42;
    burst(w.p.clone().setY(w.p.y + rand(0.4, 1.6)), 7, 3, 0.7, 0.2, FIRE, { add: 1, up: 2 });
    snAt(w.p, () => noiseHit(0.2, 600, vol3(w.p) * 0.3, 'lowpass', 1, 0.4));
    if (w.hp <= 0) {
      w.dead = 1;
      toast(w.name + ' is lost for the night', 4);
      SFX.bell(0.4);
    }
    return;
  }
  w.hp -= d;
  SFX.pain(w.p, { t: '', s: 1 });
  burst(w.p.clone().setY(w.p.y + 1.2), 10, 3, 0.5, 0.05, [0.3, 0.05, 0.035], { g: 9 });
  if (w.hp <= 0) {
    w.dead = 0.01;
    w.cb && w.cb(w);
  }
}
Object.assign(MS, {
  /* Gus */
  barrel: {
    n: 'The last barrel',
    b: 'For Gus',
    by: 'gus',
    need: () => P.q.brief,
    ask: ['ga1', 'ga2'],
    d: 'Fetch the last barrel in the county from the Last Wagons, and get it home with something left in it.',
    pay: '120 coin and the good glass',
    xp: 170,
    steps: [
      {
        t: 'Find the barrel at the Last Wagons',
        at: (m, r) => r.b || [SITES.wagon.x, SITES.wagon.z],
        r: 0,
        on(m, r) {
          const s = SITES.wagon,
            [x, z] = openAt(s.x - 4, s.z + 3),
            y = H(x, z);
          r.b = [x, z];
          const g = rFx(r, new T.Group());
          prop(g, 'wine_barrel_01', x, y, z, 0.4, 0.72);
          rUse(r, {
            x,
            y: y + 0.7,
            z,
            r: 2.8,
            pr: 5,
            label: () => 'Pick up the last barrel',
            use() {
              r.got = 1;
              SFX.pick(2);
            }
          });
        },
        up: (m, r, dt) => {
          gleam(r.b[0], H(...r.b) + 0.6, r.b[1], dt);
          return r.got ? true : undefined;
        }
      },
      {
        t: (m, r) => 'Carry it home to the Last Call',
        back: 0,
        at: () => [-12, 24],
        on(m, r) {
          r.lk = 100;
          P.carry = 1;
          (r.end = r.end || []).push(() => {
            P.carry = 0;
          });
          r.hurt = d => {
            r.lk -= d * 1.1;
            for (let i = 0; i < 8; i++)
              part(
                P.p.x + rand(-0.3, 0.3),
                P.p.y + 1,
                P.p.z + rand(-0.3, 0.3),
                rand(-1, 1),
                1,
                rand(-1, 1),
                0.8,
                0.06,
                [0.6, 0.3, 0.08],
                { g: 9 }
              );
          };
          toast('It is on your back. Ride if you have a horse. Every hit you take spills some.', 7);
          const dx = -P.p.x,
            dz = 20 - P.p.z,
            l = Math.hypot(dx, dz);
          r.w1 = [P.p.x + (dx / l) * 42, P.p.z + (dz / l) * 42];
          r.w2 = [P.p.x + (dx / l) * 88, P.p.z + (dz / l) * 88];
        },
        up(m, r, dt) {
          r.bar = { k: r.lk / 100, l: 'Whiskey', c: '#e0a050' };
          if (!r.a && d2(...r.w1) < 30) {
            r.a = 1;
            msCrew(['acolyte', 'vigil', 'acolyte'], ...openAt(...r.w1), 4, { hot: 1 });
          }
          if (!r.b2 && d2(...r.w2) < 32) {
            r.b2 = 1;
            msCrew(['vigil', 'martyr', 'acolyte', 'vigil'], ...openAt(...r.w2), 5, { hot: 1 });
          }
          if (r.lk <= 0)
            return 'The barrel is empty. There is another one behind it, at the wagons. Do not tell Gus.';
          if (P.dead) return 'You dropped it. It rolled back to the wagons, somehow.';
          if (d2(-13, 24) < 9) return true;
        },
        done(m, r) {
          m.lk = r.lk;
        }
      },
      { t: 'Give Gus his barrel', to: 'gus', at: () => home_('gus'), l: () => ['ga3'] }
    ],
    rw: m => {
      P.max += 10;
      heal(99);
      return pay(80 + Math.round(m.lk || 30) + P.lv * 10, '+10 health');
    }
  },
  /* Abel */
  shot: {
    n: 'Straight shot',
    b: 'For Abel',
    by: 'abel',
    need: () => P.q.brief,
    ask: ['ab1'],
    d: 'Twenty plates in forty five seconds. Twelve will do. All of them will be talked about.',
    pay: 'Work on your gun, free',
    xp: 120,
    steps: [
      { t: 'Go to the lot east of the livery', at: () => [47, -4], r: 4 },
      {
        t: (m, r) => (r.go ? 'Hit the plates' : 'Shoot the first plate to start the clock'),
        at: () => null,
        back: 0,
        on(m, r) {
          r.tm = 45;
          r.hit = 0;
          r.T = [];
          const y = H(47, -4);
          const mk = i => {
            let x,
              z,
              k = 0;
            do {
              x = 57 + rand(0, 24);
              z = -4 + rand(-1, 1) * (x - 44) * 0.75;
              k++;
            } while (
              k < 20 &&
              (rayCol(x, H(x, z) + 12, z, 0, -1, 0, 11.6, 'so') >= 0 ||
                r.T.some(q => Math.hypot(q.x - x, q.z - z) < 3))
            );
            const h = rand(0.7, 3.4),
              Y = H(x, z),
              g = rFx(
                r,
                grp(B => {
                  B.cyl('wood', 0.05, 0.07, h, 0, h / 2, 0, 0x6a5040, { seg: 8 });
                  B.cyl('bone', 0.27, 0.27, 0.03, 0, h + 0.24, 0, 0xf2ece0, { rx: PI / 2, seg: 30 });
                  B.cyl('bone', 0.17, 0.17, 0.034, 0, h + 0.24, 0, 0xa83020, { rx: PI / 2, seg: 26 });
                  B.cyl('bone', 0.08, 0.08, 0.038, 0, h + 0.24, 0, 0xf2ece0, { rx: PI / 2, seg: 20 });
                })
              );
            g.position.set(x, Y, z);
            g.rotation.y = Math.atan2(47 - x, -4 - z);
            const mv = i > 12 ? rand(1.2, 2.6) : 0,
              q = {
                x,
                z,
                g,
                on: false,
                p: new V3(x, Y + h + 0.24, z),
                r: 0.36,
                mv,
                ph: rand(6),
                hit() {
                  if (!q.on) return;
                  q.on = false;
                  q.g.visible = false;
                  r.hit++;
                  r.go = 1;
                  SFX.halo(q.p);
                  SFX.tink();
                  burst(q.p, 16, 4, 0.7, 0.05, [2.4, 2.3, 2], { g: 9 });
                  HM = 1;
                  HMk = 2;
                  r.pop();
                }
              };
            q.g.visible = false;
            r.T.push(q);
            SHT.push(q);
            (r.tg = r.tg || []).push(q);
          };
          for (let i = 0; i < 20; i++) mk(i);
          r.pop = () => {
            const L = r.T.filter(q => !q.sh);
            for (let i = 0; i < 2 && r.T.filter(q => q.on).length < 3 && L[i]; i++) {
              const q = L[i];
              q.sh = 1;
              q.on = true;
              q.g.visible = true;
            }
          };
          r.pop();
        },
        up(m, r, dt) {
          for (const q of r.T)
            if (q.on && q.mv) {
              const o = Math.sin(TIME * 1.7 + q.ph) * q.mv;
              q.g.position.z = q.z + o;
              q.p.z = q.z + o;
            }
          if (!r.go) {
            if (d2(47, -4) > 26) return 'Come back to the lot when you are ready.';
            return;
          }
          r.tm -= dt;
          r.clock = r.tm;
          r.sub = r.hit + ' of 20';
          for (const k in AMMO) P.ammo[k] = Math.max(P.ammo[k], 12);
          if (r.hit >= 20) return true;
          if (r.tm <= 0) {
            if (r.hit >= 12) return true;
            speak('ab3');
            return r.hit + ' plates. Twelve will do. Go again.';
          }
        },
        done(m, r) {
          m.sc = r.hit;
          P.q.shotb = Math.max(P.q.shotb || 0, r.hit);
        }
      },
      {
        t: 'See what Abel has to say about it',
        to: 'abel',
        at: () => home_('abel'),
        l: m => [m.sc >= 20 ? 'ab4' : 'ab2']
      }
    ],
    rw: m => {
      const g = gun();
      if (g) g.up = Math.min(6, g.up + (m.sc >= 20 ? 2 : 1));
      SFX.clang();
      return (
        (g ? g.name : 'Your gun') + ' worked' + (m.sc >= 20 ? ' twice' : '') + ', and ' + pay(40 + P.lv * 6)
      );
    }
  },
  /* Edda */
  quiet: {
    n: 'Quiet work',
    b: 'For Edda',
    by: 'edda',
    need: () => P.q.b_edda || P.nails > 0,
    ask: ['ed1', 'ed2'],
    d: 'Three people are tied to posts at the Dry Baptistry. Cut them loose. If the faithful notice you, they will hurry it along.',
    pay: '100 coin, bandages, and three neighbours who owe you',
    xp: 200,
    steps: [
      { t: 'Get close to the Dry Baptistry, quietly', at: () => [SITES.well.x, SITES.well.z], r: 62 },
      {
        t: (m, r) =>
          r.al ? 'Cut them loose before it is too late' : 'Cut the captives loose. Do not be seen',
        at: (m, r) => {
          const q = (r.C || []).filter(c => !c.f).sort((a, b) => d2(a.x, a.z) - d2(b.x, b.z))[0];
          return q ? [q.x, q.z] : null;
        },
        back: 0,
        on(m, r) {
          const s = SITES.well;
          r.n = 0;
          r.C = [
            ['man', 0x5a4a38, 'edx', 0.4, 15],
            ['clara', 0x6a5a7a, 'edy', 2.5, 17],
            ['pim', 0x4a5a4a, 'edz', 4.4, 15]
          ].map(([k, c, l, a, R]) => {
            const [x, z] = openAt(s.x + Math.cos(a) * R, s.z + Math.sin(a) * R, 1),
              y = H(x, z),
              w = mkWalker(r, k, c, x + 0.42, z);
            w.g.rotation.y = PI / 2;
            const po = rFx(
              r,
              grp(B => {
                B.cyl('wood', 0.1, 0.13, 3, 0, 1.4, 0, 0x6a4a30, { seg: 10 });
                B.geo('gold', new T.TorusGeometry(0.42, 0.03, 8, 30), 0, 3.1, 0, 0xffffff);
                for (let i = 0; i < 12; i++)
                  B.box(
                    'gold',
                    0.025,
                    0.26,
                    0.02,
                    Math.sin((i * TAU) / 12) * 0.58,
                    3.1 + Math.cos((i * TAU) / 12) * 0.58,
                    0,
                    0xffffff,
                    { ...NCO, rz: (-i * TAU) / 12 }
                  );
              })
            );
            po.position.set(x, y, z);
            const q = { x, z, w, f: 0 };
            rUse(r, {
              x: x + 0.4,
              y: y + 0.8,
              z,
              r: 2.7,
              pr: 5,
              label: () => (q.f ? null : 'Cut them loose'),
              use() {
                q.f = 1;
                r.n++;
                SFX.swing();
                speak(l, { p: { x, z } });
                w.go = 1;
              }
            });
            return q;
          });
          const L = msCrew(['acolyte', 'vigil', 'choir', 'acolyte', 'vigil', 'acolyte'], s.x, s.z, 11);
          r.L = L;
        },
        up(m, r, dt) {
          for (const q of r.C) {
            if (!q.f) q.w.per.loco(0, dt, 'sit2', 0, { fem: q.w.fem });
            else stepWalker(q.w, dt, s_(q.x, SITES.well.x), s_(q.z, SITES.well.z), 4.2);
          }
          r.sub = r.n + ' of 3 free';
          const hot =
            alive(r.L).some(e => e.st === 'fight') ||
            E.some(
              e => !e.dead && e.st === 'fight' && Math.hypot(e.p.x - SITES.well.x, e.p.z - SITES.well.z) < 50
            );
          if (hot && !r.al && r.n < 3) {
            r.al = 1;
            r.tm = 42;
            SFX.bell(1);
            toast('They have seen you, and they are hurrying it along.', 5);
          }
          if (r.al && r.n < 3) {
            if (!alive(r.L).length) {
              r.al = 2;
              r.clock = null;
            } else if (r.al === 1) {
              r.tm -= dt;
              r.clock = r.tm;
              if (r.tm <= 0)
                return 'Too slow. They have moved the posts, and they will start again. Try not to be heard.';
            }
          }
          if (r.n >= 3) return true;
        }
      },
      { t: 'Tell Edda they are on their way', to: 'edda', at: () => home_('edda'), l: () => ['ed3'] }
    ],
    rw() {
      give('bandage', 3, 1);
      give('anti', 1, 1);
      return pay(100 + P.lv * 8, 'three bandages');
    }
  },
  /* Wick */
  wire: {
    n: 'The wire',
    b: 'For Wick',
    by: 'wick',
    need: () => P.nails > 0 || P.q.b_wick,
    ask: ['wi1', 'wi2'],
    d: 'Put three telegraph poles back up on the Orchard road, and keep them up. The hum brings company.',
    pay: '90 coin, two sunstones, and news',
    xp: 210,
    steps: [0, 1, 2]
      .map(i => ({
        t: (m, r) =>
          r.up_
            ? 'Hold the pole'
            : ['Raise the first pole', 'Raise the second pole', 'Raise the last pole'][i],
        at: (m, r) => r.at,
        r: 0,
        on(m, r) {
          r.at = wirePole(i);
          wireShow(i);
          const [x, z] = r.at,
            y = H(x, z);
          r.pw = 0;
          rUse(r, {
            x,
            y: y + 1.1,
            z,
            r: 3.2,
            pr: 5,
            hold: 1.6,
            label: () => (r.up_ ? null : 'Hold to raise the pole'),
            use() {
              r.up_ = 1;
              P.q['wp_' + i] = 1;
              SFX.clang();
              sting('s_hit', 0.6);
              tone(110, 3, 0.12, 'sawtooth', 112);
              const L =
                i === 2
                  ? ['vigil', 'acolyte', 'glass', 'acolyte', 'martyr', 'vigil']
                  : i
                    ? ['acolyte', 'vigil', 'martyr', 'acolyte', 'vigil']
                    : ['acolyte', 'acolyte', 'vigil', 'martyr'];
              r.L = msCrew(L, ...openAt(x + rand(-1, 1) * 30 + (i % 2 ? 24 : -24), z + 30), 4, { hot: 1 });
              r.t0 = 0;
            }
          });
        },
        up(m, r, dt) {
          wireAnim(dt);
          if (!r.up_) return;
          r.t0 += dt;
          r.sub = alive(r.L).length + ' left';
          if (Math.random() < dt * 8) {
            const [x, z] = r.at;
            part(
              x + rand(-1, 1),
              H(x, z) + 6.6,
              z + rand(-1, 1),
              rand(-0.5, 0.5),
              rand(-0.5, 0.5),
              rand(-0.5, 0.5),
              0.35,
              0.05,
              [2, 3, 5],
              { add: 1 }
            );
          }
          if (P.dead) return 'They pulled it down again.';
          if (r.t0 > 1.5 && !alive(r.L).length) return true;
        },
        back: i
      }))
      .concat([
        {
          t: 'Go and listen at the telegraph office',
          at: () => [-18, -27],
          r: 5,
          on() {
            wireAnim(1);
          },
          done() {
            speak('wi3');
            SFX.bell(0.3);
            for (let k = 0; k < 12; k++)
              tone(1240, k % 3 ? 0.05 : 0.14, 0.06, 'square', 1240, 0.4 + k * 0.17, false);
          }
        }
      ]),
    rw() {
      give('sun', 2, 1);
      P.q.wired = 1;
      return pay(90 + P.lv * 8, 'two sunstones');
    }
  },
  /* Moss */
  race: {
    n: 'The quarter mile',
    b: 'For Moss',
    by: 'moss',
    need: () => (!!P.horse || FA.some(a => a.mine)) && P.q.brief,
    ask: ['mo1'],
    d: 'Eleven poles with red rags on, all the way round the town, on a horse, against the clock.',
    pay: 'Up to 150 coin',
    xp: 130,
    steps: [
      {
        t: 'Ride to the first pole',
        at: () => PATH[2],
        r: 0,
        up(m, r, dt) {
          raceShow(m, r, 0);
          if (d2(...PATH[2]) < 9) {
            if (!P.ride) {
              if (!r.tl) {
                r.tl = 1;
                toast(`On a horse, he said. ${kn('KeyZ')} calls yours.`, 4);
              }
              return;
            }
            return true;
          }
        }
      },
      {
        t: 'Round the poles',
        back: 0,
        at: (m, r) => PATH[(3 + (r.i || 0)) % PATH.length],
        on(m, r) {
          r.i = 0;
          r.tm = 0;
          raceShow(m, r, 1);
          SFX.bell(0.8);
          MUX = 'chase';
          (r.end = r.end || []).push(() => {
            if (MUX === 'chase') MUX = null;
          });
        },
        up(m, r, dt) {
          r.tm += dt;
          r.clock = r.tm;
          r.up1 = 1;
          raceShow(m, r, 1);
          const q = PATH[(3 + r.i) % PATH.length];
          r.sub = 'Pole ' + (r.i + 1) + ' of 11';
          if (d2(...q) < 10) {
            r.i++;
            SFX.tink();
            SFX.pick(2);
            if (r.i >= 11) return true;
          }
          if (!P.ride) {
            r.of = (r.of || 0) + dt;
            if (r.of > 7) return 'You got down. That is not the same thing at all.';
          } else r.of = 0;
          if (r.tm > 150) return 'He has stopped counting. Go again.';
        },
        done(m, r) {
          m.tm = r.tm;
          P.q.raceb = Math.min(P.q.raceb || 999, r.tm);
        }
      },
      { t: 'Ride back to Moss', to: 'moss', at: () => home_('moss'), l: m => [m.tm < 88 ? 'mo2' : 'mo3'] }
    ],
    rw(m) {
      const g = m.tm < 74 ? 2 : m.tm < 88 ? 1 : 0;
      if (g > 1) P.q.bridle = 1;
      return (
        Math.round(m.tm) +
        ' seconds. ' +
        ['Bronze', 'Silver', 'Gold'][g] +
        '. ' +
        pay([50, 95, 150][g], g > 1 ? 'and your horse never tires' : '')
      );
    }
  },
  /* Mae */
  feast: {
    n: 'A proper supper',
    b: 'For Mae',
    by: 'mae',
    need: () => P.q.brief,
    ask: ['ma1'],
    d: 'Three cuts of meat, and one rattlesnake. Deer and goats are out past the edge of town. The snake will find you.',
    pay: '+15 health, for keeps',
    xp: 150,
    steps: [
      {
        t: (m, r) =>
          'Hunt for Mae: ' +
          Math.min(3, P.bag.meat || 0) +
          ' of 3 meat, ' +
          (m.v ? 'and a snake' : 'no snake yet'),
        at: () => {
          let b = null,
            bd = 170;
          for (const a of FA)
            if (!a.dead && !a.mine && !a.leg && /deer|goat/.test(a.t)) {
              const d = a.p.distanceTo(P.p);
              if (d < bd) {
                bd = d;
                b = a;
              }
            }
          return b ? [b.p.x, b.p.z] : null;
        },
        r: 0,
        up(m, r) {
          if (r.sn === undefined) r.sn = SNK.filter(s => s.dead).length;
          if (SNK.filter(s => s.dead).length > r.sn) m.v = 1;
          if (m.v && (P.bag.meat || 0) >= 3) return true;
        }
      },
      {
        t: 'Take it all to Mae',
        to: 'mae',
        at: () => home_('mae'),
        ok: () => (P.bag.meat || 0) >= 3,
        l: () => ['ma2']
      }
    ],
    rw() {
      takeN('meat', 3);
      P.max += 15;
      heal(999);
      P.fedT = 1200;
      P.q.feast = 1;
      for (const n of TF) n.ch = 5;
      return '+15 health, for keeps';
    }
  },
  /* June */
  bees: {
    n: 'High mail',
    b: 'For June',
    by: 'june',
    need: () => P.q.b_june || P.nails > 0,
    ask: ['ju1'],
    d: 'Scatter seed on top of all five mesas. There are ramps, ropes and lines, and it is a long way down.',
    pay: 'An omen, and bees',
    xp: 230,
    steps: [
      {
        t: m => 'Scatter seed on the mesa tops: ' + (m.k || []).length + ' of 5',
        r: 0,
        at: (m, r) => {
          let b = null,
            bd = 1e9;
          for (const q of MESA)
            if (!(m.k || []).includes(q.id)) {
              const d = d2(q.x, q.z);
              if (d < bd) {
                bd = d;
                b = q;
              }
            }
          return b ? [b.x, b.z] : null;
        },
        on(m, r) {
          m.k = m.k || [];
          for (const q of MESA) {
            const [x, z] = openAt(q.x + 3, q.z - 2, 0.8, (X, Z) => Math.abs(H(X, Z) - H(q.x, q.z)) < 1.6),
              y = H(x, z);
            if (m.k.includes(q.id)) {
              flowerBed(x, z);
              continue;
            }
            rUse(r, {
              x,
              y: y + 0.4,
              z,
              r: 3.2,
              pr: 4,
              label: () => (m.k.includes(q.id) ? null : 'Scatter seed'),
              use() {
                m.k.push(q.id);
                SFX.dig();
                flowerBed(x, z);
                burst(new V3(x, y + 0.4, z), 30, 2.4, 1.2, 0.05, [0.8, 0.7, 0.3], { g: 4 });
                toast(q.n + '. ' + m.k.length + ' of 5', 3);
                SFX.pick(2);
                save();
              }
            });
            (r.g = r.g || []).push([x, y, z, q.id]);
          }
        },
        up(m, r, dt) {
          for (const g of r.g || []) if (!m.k.includes(g[3])) gleam(g[0], g[1] + 0.1, g[2], dt, 0.6);
          if (m.k.length >= 5) return true;
        }
      },
      { t: 'Tell June they are planted', to: 'june', at: () => home_('june'), l: () => ['ju2'] }
    ],
    rw() {
      omens++;
      give('fruit', 4, 1);
      P.q.bees = 1;
      return 'An omen, and there will be bees by Friday';
    }
  },
  /* Tobias */
  over: {
    n: 'Overwatch',
    b: 'For Tobias',
    by: 'tobias',
    need: () => P.nails > 0,
    ask: ['to1', 'to2'],
    d: 'Four people are walking in across the flat with nothing but their coats. Keep the robes off them until they reach the house.',
    pay: 'A long rifle worth having',
    xp: 260,
    steps: [
      { t: "Stand on the rise by Tobias's fence", at: () => [SITES.tobias.x - 6, SITES.tobias.z + 8], r: 9 },
      {
        t: (m, r) => 'Protect the walkers',
        at: (m, r) => {
          const w = (r.W || []).find(w => !w.dead);
          return w ? [w.p.x, w.p.z] : null;
        },
        back: 0,
        on(m, r) {
          const s = SITES.tobias;
          let best = null,
            bv = 1e9;
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * TAU,
              X = s.x + Math.cos(a) * 96,
              Z = s.z + Math.sin(a) * 96;
            if (Math.hypot(X, Z) > 318 || Math.hypot(X, Z) < 80) continue;
            let v = Math.abs(angD(a, PI * 0.62)) * 0.12;
            for (let k = 1; k < 16; k++) {
              const x = lerp(s.x, X, k / 16),
                z = lerp(s.z, Z, k / 16);
              v += grad(x, z, 3);
              if (arrD(x, z)[0] < 12) v += 2;
              if (rayCol(x, H(x, z) + 1, z, Math.cos(a), 0, Math.sin(a), 6, 'so') >= 0) v += 1.5;
            }
            if (v < bv) {
              bv = v;
              best = [X, Z, a];
            }
          }
          r.A = best;
          const [X, Z] = best;
          r.W = [
            ['man', 0x5a4a3a],
            ['woman', 0x7a4a4a],
            ['tom', 0x4a5a5a],
            ['clara', 0x8a7a6a]
          ].map(([k, c], i) => {
            const w = mkWalker(r, k, c, X + (i % 2) * 1.6, Z + (i >> 1) * 1.8);
            w.o = [(i % 2) * 1.6 - 0.8, (i >> 1) * 1.9];
            w.cb = () => {
              toast('One of them is down', 3);
              SFX.bell(0.4);
            };
            return w;
          });
          r.wv = 0;
          r.wt = 3;
          if (!P.guns.some(g => g.t === 'longrifle')) {
            dropItem('gun', new V3(P.p.x, P.p.y + 1.3, P.p.z), { gun: mkGun('longrifle', P.lv, 1) });
            toast('Tobias leans a long rifle on the fence for you', 5);
          }
          P.ammo.long = Math.max(P.ammo.long, 28);
          MUX = 'siege';
          (r.end = r.end || []).push(() => {
            if (MUX === 'siege') MUX = null;
            for (const e of [...E]) if (e.prey) removeE(e);
          });
        },
        up(m, r, dt) {
          const s = SITES.tobias,
            W = r.W.filter(w => !w.dead),
            near = E.some(e => !e.dead && e.prey && W.some(w => w.p.distanceTo(e.p) < 13));
          const gx = s.x,
            gz = s.z + 4;
          let ld = 1e9;
          for (const w of r.W) {
            const l = stepWalker(w, dt, gx + w.o[0] * 1, gz + w.o[1], near ? 2.9 : 1.45);
            if (!w.dead) ld = Math.min(ld, l);
            w.hp = Math.min(100, w.hp + dt * 3);
          }
          r.sub = W.length + ' of 4 standing';
          r.bar = { k: clamp(1 - ld / 96, 0, 1), l: 'The road in', c: '#7fe0d6' };
          r.wt -= dt;
          if (r.wt < 0 && r.wv < 6 && ld > 14) {
            r.wv++;
            r.wt = 11.5 - r.wv * 0.6;
            const c = W[0] || r.W[0],
              a = r.A[2] + (r.wv % 2 ? 1 : -1) * rand(1.1, 1.9),
              L = [
                ['acolyte', 'acolyte'],
                ['acolyte', 'martyr', 'acolyte'],
                ['acolyte', 'acolyte', 'acolyte'],
                ['martyr', 'acolyte', 'acolyte'],
                ['acolyte', 'acolyte', 'acolyte', 'martyr'],
                ['acolyte', 'acolyte', 'martyr', 'acolyte', 'acolyte']
              ][r.wv - 1];
            for (const e of msCrew(L, ...openAt(c.p.x + Math.cos(a) * 42, c.p.z + Math.sin(a) * 42), 2.4, {
              hot: 1
            }))
              e.prey = pick(W.length ? W : r.W);
          }
          for (const e of E) if (e.prey && e.prey.dead) e.prey = pick(W.length ? W : [null]);
          if (W.length < 3) {
            speak('to4');
            return 'Two down is two too many.';
          }
          if (P.dead) return 'You were not there. Again.';
          if (ld < 2.5 && W.every(w => Math.hypot(w.p.x - gx, w.p.z - gz) < 7)) return true;
        },
        done(m, r) {
          speak('to3');
        }
      }
    ],
    rw() {
      dropItem('gun', new V3(P.p.x, P.p.y + 1.4, P.p.z), {
        gun: mkGun('longrifle', P.lv + 2, 3, {
          name: 'Good Neighbour',
          f: 'He cut four notches in it, and then rubbed them out. They lived.'
        })
      });
      return pay(110 + P.lv * 8);
    }
  },
  /* Ruth */
  courier: {
    n: 'The courier',
    b: 'For Ruth Calloway',
    by: 'ruth',
    need: () => P.nails > 0,
    ask: ['ru1', 'ru2'],
    d: 'A rider carries letters round the town between the nails. He never stops. Catch him, on something with four legs.',
    pay: 'An omen',
    xp: 240,
    steps: [
      {
        t: (m, r) => 'Run down the courier',
        at: (m, r) => (r.p ? [r.p.x, r.p.z] : null),
        r: 0,
        on(m, r) {
          let k = 0,
            bd = 0;
          PATH.forEach((q, i) => {
            const d = d2(...q);
            if (d > bd) {
              bd = d;
              k = i;
            }
          });
          const h = (r.h = new Beast('horse', { s: 1.04, col: 0x2a2220 }));
          h.g.visible = true;
          (r.end = r.end || []).push(() => {
            scene.remove(h.g);
            if (r.e && !r.e.dead) removeE(r.e);
            if (MUX === 'chase') MUX = null;
          });
          r.p = new V3(PATH[k][0], 0, PATH[k][1]);
          r.k = (k + 1) % PATH.length;
          r.yaw = 0;
          r.sp = 8;
          r.ft = 4;
          const e = (r.e = spawn('acolyte', r.p.x, r.p.z, {
            elite: 'The Courier!',
            lv: P.lv,
            grp: { id: 'ms', left: 1, ms: 1 },
            hp: 0.42
          }));
          e.st = 'fight';
          e.aw = 1;
          e.hold = () => {};
        },
        up(m, r, dt) {
          const e = r.e,
            p = r.p,
            q = PATH[r.k],
            dx = q[0] - p.x,
            dz = q[1] - p.z,
            l = Math.hypot(dx, dz),
            d = p.distanceTo(P.p);
          if (!e || e.dead) {
            if (!r.dr) {
              r.dr = 1;
              r.bg = [p.x, p.z];
              MUX = null;
              const y = H(p.x, p.z),
                b = rFx(r, new T.Group());
              prop(b, 'vintage_suitcase', p.x + 1, y, p.z, 1, 0.8);
              rUse(r, {
                x: p.x + 1,
                y: y + 0.3,
                z: p.z,
                r: 3,
                pr: 5,
                label: () => 'Take the letters',
                use() {
                  r.tk = 1;
                }
              });
              toast('He drops the bag', 3);
            }
            r.h.g.position.x -= Math.sin(r.yaw) * 9 * dt;
            r.h.g.position.z -= Math.cos(r.yaw) * 9 * dt;
            r.h.g.position.y = H(r.h.g.position.x, r.h.g.position.z);
            r.h.pose(dt, TIME, { sp: 9, look: 0 });
            gleam(r.bg[0] + 1, H(...r.bg) + 0.2, r.bg[1], dt);
            return r.tk ? true : undefined;
          }
          if (l < 6) r.k = (r.k + 1) % PATH.length;
          const w = d < 70 ? 11.4 : 8;
          r.sp = damp(r.sp, w, 1.4, dt);
          const ty = Math.atan2(-dx, -dz);
          r.yaw += clamp(angD(ty, r.yaw), -1.9 * dt, 1.9 * dt);
          p.x -= Math.sin(r.yaw) * r.sp * dt;
          p.z -= Math.cos(r.yaw) * r.sp * dt;
          p.y = H(p.x, p.z);
          r.h.g.position.copy(p);
          r.h.g.rotation.set(0, r.yaw, 0);
          r.h.pose(dt, TIME, { sp: r.sp, look: 0 });
          e.p.set(p.x + Math.sin(r.yaw) * 0.12, p.y + 0.62, p.z + Math.cos(r.yaw) * 0.12);
          e.yaw = r.yaw;
          e.low = 1;
          e.ridden = 1;
          MUX = d < 80 ? 'chase' : null;
          if (d < 34 && (r.ft -= dt) < 0) {
            r.ft = rand(2.2, 3.6);
            const X = p.x + Math.sin(r.yaw) * 7,
              Z = p.z + Math.cos(r.yaw) * 7;
            SFX.swing();
            hazard({
              k: 'disc',
              x: X,
              z: Z,
              r: 2.8,
              t: 0.75,
              col: HC.fire,
              sure: 1,
              dmg: 14 + P.lv,
              fire: q => {
                explode(new V3(q.x, H(q.x, q.z) + 0.4, q.z), 2.6, 0, {});
                POOLS.push({ p: new V3(q.x, H(q.x, q.z) + 0.05, q.z), t: 4, r: 1.8 });
              }
            });
          }
          r.sub = Math.round(d) + ' m ahead';
        }
      },
      { t: 'Take the letters to Ruth, after dark', to: 'ruth', at: () => ghostAt('ruth'), l: () => ['ru3'] }
    ],
    rw() {
      omens++;
      return 'An omen, and eleven thousand letters';
    }
  },
  /* Cobb */
  faces: {
    n: 'Faces of gold',
    b: 'For Sheriff Cobb',
    by: 'cobb',
    need: () => P.nails > 0,
    ask: ['co1'],
    d: 'Four golden idols, out where the roads cross. Bullets do nothing to them. He gives you four sticks of dynamite, which do.',
    pay: '160 coin, and what is inside them',
    xp: 240,
    steps: [
      {
        t: m => 'Blow up the golden idols: ' + (m.k || []).length + ' of 4',
        r: 0,
        at: (m, r) => {
          const L = (r.I || []).filter(q => q.on).sort((a, b) => d2(a.x, a.z) - d2(b.x, b.z));
          return L[0] ? [L[0].x, L[0].z] : null;
        },
        on(m, r) {
          m.k = m.k || [];
          if (!m.dy) {
            m.dy = 1;
            give('dyn', 4, 1);
            P.thr = 'dyn';
          }
          r.I = [
            [-104, 18],
            [106, -12],
            [26, 112],
            [4, -134]
          ].map(([x, z], i) => {
            const [X, Z] = openAt(x, z, 1.8);
            if (m.k.includes(i)) return { on: false };
            return mkIdol(r, X, Z, () => {
              m.k.push(i);
              toast('Evidence: ' + m.k.length + ' of 4', 3);
              save();
            });
          });
        },
        up(m, r, dt) {
          for (const q of r.I)
            if (q.on && !q.c && d2(q.x, q.z) < 80) {
              q.c = 1;
              msCrew(
                pick([
                  ['acolyte', 'vigil', 'acolyte'],
                  ['vigil', 'martyr', 'acolyte'],
                  ['choir', 'acolyte', 'vigil']
                ]),
                q.x,
                q.z,
                5
              );
            }
          if (m.k.length >= 4) return true;
          if (!(P.bag.dyn > 0) && (r.gd = (r.gd || 0) + dt) > 40) {
            r.gd = 0;
            give('dyn', 1);
            toast('There is one more stick in your coat', 3);
          }
        }
      },
      { t: 'Tell Cobb, after dark', to: 'cobb', at: () => ghostAt('cobb'), l: () => ['co2'] }
    ],
    rw() {
      return pay(160 + P.lv * 10);
    }
  },
  /* Odile */
  closing: {
    n: 'Closing time',
    b: 'For Odile',
    by: 'odile',
    need: () => P.nails > 0,
    ask: ['od1'],
    d: 'Five of her regulars are still out walking. Find them, after dark, and tell them last orders.',
    pay: 'An omen, and the good bottle',
    xp: 180,
    steps: [
      {
        t: m =>
          SUN.night > 0.5
            ? 'Tell the regulars it is last orders: ' + (m.k || []).length + ' of 5'
            : 'Bring the sun down. They only walk at night',
        r: 0,
        at: (m, r) => {
          if (SUN.night < 0.5) return null;
          const L = (r.G || []).filter(q => !m.k.includes(q.i)).sort((a, b) => d2(a.x, a.z) - d2(b.x, b.z));
          return L[0] ? [L[0].x, L[0].z] : null;
        },
        on(m, r) {
          m.k = m.k || [];
          r.G = [
            [-5, -38, 'man', 'odx'],
            [27, -20, 'woman', 'ody'],
            [-34, 20, 'tom', 'odz'],
            [30, 44, 'pim', 'ody'],
            [4, 62, 'clara', 'odz']
          ].map(([x, z, k, l], i) => {
            const [X, Z] = openAt(x, z, 0.6),
              y = H(X, Z),
              g = rFx(r, mkFolk(k));
            g.position.set(X, y, Z);
            g.rotation.y = i * 2;
            const q = { i, x: X, z: Z, g, y };
            rUse(r, {
              x: X,
              y: y + 1.3,
              z: Z,
              r: 3.4,
              pr: 5,
              label: () => (SUN.night > 0.5 && !m.k.includes(i) ? 'Last orders' : null),
              use() {
                m.k.push(i);
                speak(l, { p: q });
                q.lv = 2.6;
                save();
              }
            });
            return q;
          });
        },
        up(m, r, dt) {
          for (const q of r.G) {
            const on = SUN.night > 0.02 && (!m.k.includes(q.i) || q.lv > 0);
            if (q.lv > 0) q.lv -= dt;
            q.g.visible = on;
            if (on) {
              q.g.position.y = q.y + Math.sin(TIME * 1.2 + q.x) * 0.04 + (q.lv > 0 ? (2.6 - q.lv) * 0.6 : 0);
              gStep(q.g, 0, dt);
              if (q.lv > 0 && Math.random() < dt * 30)
                part(
                  q.x + rand(-0.4, 0.4),
                  q.y + rand(0, 2),
                  q.z + rand(-0.4, 0.4),
                  0,
                  1,
                  0,
                  1.4,
                  0.07,
                  [0.5, 2, 2.2],
                  { add: 1 }
                );
              const a = Math.atan2(P.p.x - q.x, P.p.z - q.z) + PI;
              if (d2(q.x, q.z) < 8) q.g.rotation.y += angD(a, q.g.rotation.y) * Math.min(1, dt * 3);
            }
          }
          if (m.k.length >= 5 && !r.G.some(q => q.lv > 0)) return true;
        }
      },
      { t: 'Tell Odile that is everybody', to: 'odile', at: () => ghostAt('odile'), l: () => ['od2'] }
    ],
    rw() {
      omens++;
      P.max += 10;
      heal(99);
      P.q.closed = 1;
      return 'An omen, and +10 health';
    }
  }
});
const s_ = (a, b) => a + Math.sign(a - b || 1) * 60;
/* telegraph poles on the Orchard road */
const WPO = [];
function wirePole(i) {
  const t = [0.44, 0.58, 0.72][i],
    A = SITES.town,
    B = SITES.glass,
    x = lerp(A.x, B.x, t),
    z = lerp(A.z, B.z, t);
  if (!WPO[i]) {
    let q = [x, z + 9];
    for (let k = 0; k < 30; k++) {
      const X = x + Math.cos(k * 2.4) * (5 + k * 0.5),
        Z = z + Math.sin(k * 2.4) * (5 + k * 0.5);
      if (roadD(X, Z)[0] > 5 && grad(X, Z, 2) < 0.4) {
        q = [X, Z];
        break;
      }
    }
    WPO[i] = { at: openAt(q[0], q[1], 0.8), g: null, k: P.q['wp_' + i] ? 1 : 0 };
  }
  return WPO[i].at;
}
function wireShow(n) {
  for (let i = 0; i <= n; i++) {
    wirePole(i);
    const q = WPO[i];
    if (q.g) continue;
    const [x, z] = q.at,
      g = (q.g = grp(B => {
        B.cyl('wood', 0.09, 0.15, 7.4, 0, 3.7, 0, 0x7a6048, { seg: 12 });
        for (const [y, w] of [
          [6.9, 1.9],
          [6.3, 1.4]
        ]) {
          B.box('wood', w, 0.12, 0.12, 0, y, 0, 0x6a5038, { ...NCO, rot: 1 });
          for (const k of [-1, 1]) {
            B.cyl('glass', 0.04, 0.055, 0.13, k * w * 0.44, y + 0.13, 0, 0x5fa89a, { seg: 12 });
            B.cyl('glass', 0.04, 0.055, 0.13, k * w * 0.2, y + 0.13, 0, 0x5fa89a, { seg: 12 });
          }
        }
        for (const k of [-1, 1])
          B.box('wood', 0.05, 0.95, 0.05, k * 0.32, 6.55, 0.07, 0x6a5038, { ...NCO, rz: k * 0.8 });
      }));
    g.position.set(x, H(x, z) - 0.35, z);
    g.rotation.order = 'YXZ';
    g.rotation.y = Math.atan2(SITES.glass.x - SITES.town.x, SITES.glass.z - SITES.town.z) + PI / 2;
    g.traverse(m => {
      if (m.isMesh) m.castShadow = m.receiveShadow = true;
    });
    scene.add(g);
    g.rotation.x = q.k ? 0 : 1.38;
  }
}
function wireAnim(dt) {
  WPO.forEach((q, i) => {
    if (!q || !q.g) return;
    if (P.q['wp_' + i]) {
      q.g.rotation.x = damp(q.g.rotation.x, 0, 3, dt);
      if (!q.w && q.g.rotation.x < 0.05) {
        q.w = 1;
        q.g.rotation.x = 0;
        const a = q.g.position,
          pr = WPO[i - 1],
          b =
            pr && pr.g
              ? pr.g.position
              : new V3(
                  lerp(SITES.town.x, SITES.glass.x, 0.3),
                  a.y - 1,
                  lerp(SITES.town.z, SITES.glass.z, 0.3)
                );
        for (const k of [-0.8, 0.8]) {
          const A = new V3(a.x, a.y + 7.05, a.z + k),
            B_ = new V3(b.x, b.y + (pr && pr.g ? 7.05 : 5.2), b.z + k),
            M = A.clone().lerp(B_, 0.5);
          M.y -= 1.5;
          const m = new T.Mesh(
            new T.TubeGeometry(new T.QuadraticBezierCurve3(A, M, B_), 24, 0.014, 4),
            MAT.plain.clone()
          );
          m.material.color.set(0x1a1614);
          m.material.vertexColors = false;
          scene.add(m);
        }
      }
    }
  });
}
// red rags on poles
let RAC = null;
function raceShow(m, r, on) {
  if (!r.rg) {
    r.rg = 1;
    RAC = PATH.map(([x, z], i) => {
      const g = grp(B => {
        B.cyl('wood', 0.05, 0.07, 4.2, 0, 2.1, 0, 0x8a7058, { seg: 8 });
        const f = new T.PlaneGeometry(1.3, 0.6, 8, 3).translate(0.68, 0, 0),
          p = f.attributes.position;
        for (let k = 0; k < p.count; k++) p.setZ(k, 0.14 * Math.sin(p.getX(k) * 5));
        f.computeVertexNormals();
        B.geo('cloth', f, 0, 3.8, 0, 0xb02a1c);
      });
      const [X, Z] = [x, z];
      g.position.set(X, H(X, Z), Z);
      g.rotation.y = i;
      rFx(r, g);
      return g;
    });
  }
  for (let i = 0; i < RAC.length; i++) RAC[i].rotation.y = i + Math.sin(TIME * 2 + i) * 0.25;
  const q = PATH[on ? (3 + (r.i || 0)) % PATH.length : 2];
  if (Math.random() < 0.5) {
    const a = rand(TAU);
    part(
      q[0] + Math.cos(a) * 3,
      H(q[0] + Math.cos(a) * 3, q[1] + Math.sin(a) * 3) + rand(0, 3),
      q[1] + Math.sin(a) * 3,
      0,
      1.4,
      0,
      1.1,
      0.12,
      [3, 0.7, 0.3],
      { add: 1 }
    );
  }
}
const FLB = [];
function flowerBed(x, z) {
  if (FLB.some(q => Math.hypot(q[0] - x, q[1] - z) < 1)) return;
  FLB.push([x, z]);
  const g = grp(B => {
    for (let i = 0; i < 54; i++) {
      const a = hsh(i, 3) * TAU,
        r = 2.1 * Math.sqrt(hsh(i, 7)),
        X = Math.cos(a) * r,
        Z = Math.sin(a) * r,
        h = 0.18 + hsh(i, 9) * 0.3,
        y = H(x + X, z + Z) - H(x, z),
        c = [0xe8b030, 0xd85a30, 0xf0e0c0, 0x9a5ac0][i % 4];
      B.cyl('leaf', 0.005, 0.008, h, X, y + h / 2, Z, 0x5a7a30, { seg: 4 });
      for (let j = 0; j < 5; j++) {
        const b = (j * TAU) / 5,
          q = new T.CircleGeometry(0.035, 6);
        B.geo('leaf', q, X + Math.cos(b) * 0.035, y + h + 0.01, Z + Math.sin(b) * 0.035, c, {
          rx: -PI / 2 + 0.3
        });
      }
      B.geo('leaf', SPH, X, y + h + 0.015, Z, 0x6a4a10, { s: 0.018 });
      if (i % 2)
        B.geo('leaf', new T.PlaneGeometry(0.05, 0.14).translate(0, 0.07, 0), X, y + 0.02, Z, 0x6a8a38, {
          ry: a,
          rx: 0.9
        });
    }
  });
  g.position.set(x, H(x, z), z);
  scene.add(g);
}
/* ---------- the board outside the Last Call ---------- */
const BRDP = [-9.4, 30.8];
let BRDM = null;
const TWI = {
  dark: ['in the dark', 'They must fall in shade, or at night'],
  spade: ['by hand', 'Finish two of them with the shovel'],
  head: ['cleanly', 'Three of them through the mask'],
  quick: ['quickly', 'Seventy seconds, from the first shot'],
  hide: ['unseen', 'Do not let them see you before the first one falls']
};
function boardInit() {
  const [x, z] = BRDP,
    y = H(x, z);
  const g = grp(B => {
    for (const k of [-1, 1]) B.box('wood', 0.12, 2.5, 0.12, k * 0.95, 1.2, 0, 0x6a5038, NCO);
    B.box('wood', 2.1, 1.25, 0.07, 0, 1.62, 0, 0x7a5a40, { ...NCO, rot: 1 });
    B.box('shake', 2.4, 0.07, 0.5, 0, 2.52, 0.06, 0x8a7058, { ...NCO, rx: 0.2 });
    for (let i = 0; i < 9; i++)
      B.box(
        'paper',
        0.34 + hsh(i, 2) * 0.12,
        0.42 + hsh(i, 5) * 0.1,
        0.008,
        -0.72 + (i % 5) * 0.36,
        1.9 - ((i / 5) | 0) * 0.52 + hsh(i, 4) * 0.06,
        0.045 + i * 0.001,
        [0xe8dcc0, 0xd8c8a0, 0xf0e6d0][i % 3],
        { ...NCO, rz: (hsh(i, 6) - 0.5) * 0.2 }
      );
  });
  g.position.set(x, y, z);
  g.rotation.y = PI / 2;
  g.traverse(m => {
    if (m.isMesh) m.castShadow = m.receiveShadow = true;
  });
  scene.add(g);
  BRDM = g;
  addCol(x, y + 1.2, z, 0.1, 1.2, 1, 0, { so: false });
  sign({ w: (X, Y, Z) => [x + Z, y + Y, z - X], a: PI / 2 }, 'PAID WORK', 1.5, 0.32, 0, 2.38, 0.13);
  USE.push({
    x: x + 0.3,
    y: y + 1.5,
    z,
    r: 3,
    pr: 4,
    label: () => (freeT() && P.q.brief ? 'Read the board' : null),
    use: boardOpen
  });
}
function boardFill() {
  const n = P.bn || 0,
    R = rng(n * 17 + 3 + (P.bs = (P.bs || 0) + 1)),
    pk = a => a[(R() * a.length) | 0],
    L = [],
    camp = ['w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'hp', 'ha', 'ht', 'hh'].filter(i =>
      GR.some(g => g.id === i)
    ),
    lv = 1 + (n >> 2);
  const T_ = ['clear', 'hunt', 'idol', 'fetch', 'free'].sort(() => R() - 0.5);
  for (const k of T_.slice(0, 3)) {
    const base = 45 + P.lv * 9;
    if (k === 'clear') {
      const g = GR.find(q => q.id === pk(camp)),
        tw = n > 0 || R() < 0.5 ? pk(Object.keys(TWI)) : null;
      L.push({
        k,
        x: Math.round(g.x),
        z: Math.round(g.z),
        tw,
        pay: Math.round(base * (tw ? 1.6 : 1.15)),
        t: 'Move them on' + (tw ? ', ' + TWI[tw][0] : ''),
        d:
          'A camp of the faithful, ' +
          Math.round(Math.hypot(g.x, g.z)) +
          ' metres out.' +
          (tw ? ' ' + TWI[tw][1] + '.' : '')
      });
    } else if (k === 'hunt') {
      const [a, c, t] = pk([
        ['coyote', 3, 'coyotes'],
        ['deer', 2, 'deer'],
        ['goat', 2, 'goats']
      ]);
      L.push({
        k,
        a,
        c,
        pay: Math.round(base * 0.9),
        t: c + ' ' + t,
        d: 'Somebody wants the meat, and somebody else wants the quiet.'
      });
    } else if (k === 'idol') {
      const a = R() * TAU,
        r = 110 + R() * 70;
      L.push({
        k,
        x: Math.round(Math.cos(a) * r),
        z: Math.round(Math.sin(a) * r),
        pay: Math.round(base * 1.5),
        t: 'One ugly statue',
        d: 'Gold, twelve feet tall, smiling. A stick of dynamite is included.'
      });
    } else if (k === 'fetch') {
      const s = pk(['farm', 'wagon', 'well', 'oasis', 'ship', 'gallow', 'obs', 'stones', 'tobias']);
      L.push({
        k,
        s,
        pay: Math.round(base * 1.2),
        t: 'A parcel, never collected',
        d: 'It has been waiting at ' + SITES[s].name + ' since Thursday.'
      });
    } else {
      const g = GR.find(q => q.id === pk(camp));
      L.push({
        k,
        x: Math.round(g.x),
        z: Math.round(g.z),
        pay: Math.round(base * 1.4),
        t: "Somebody's uncle",
        d: 'They have him tied to a post. He is said to be very annoying, and dearly loved.'
      });
    }
  }
  P.bd = L;
}
function boardOpen() {
  if (!P.bd || !P.bd.length) boardFill();
  const c = msOn('board') ? P.ms.board : null,
    o = P.bd.map((q, i) => ({
      t: q.t,
      d: q.d,
      tag: q.pay + ' coin',
      dis: !!c,
      fn() {
        const b = P.bd.splice(i, 1)[0];
        P.ms.board = { s: 0, n: 0, q: b };
        RT.board = {};
        P.trk = 'board';
        sting('s_new');
        banner = { a: b.t, b: b.pay + ' coin', t: 4.5 };
        if (b.k === 'idol') give('dyn', 1);
        save();
      }
    }));
  if (c)
    o.push({
      t: 'Give up on: ' + c.q.t,
      d: 'No hard feelings. Some, perhaps.',
      fn() {
        msDrop('board');
      }
    });
  else
    o.push({
      t: 'Tear these down and read the next three',
      d: 'Somebody keeps putting them up.',
      fn() {
        boardFill();
        boardOpen();
      }
    });
  choose(
    'Paid work',
    (P.bn ? P.bn + (P.bn === 1 ? ' job' : ' jobs') + ' done. ' : '') +
      (c ? 'One at a time.' : 'Every third job, there is something extra in the envelope.'),
    o,
    { close: 1 }
  );
}
MS.board = {
  get n() {
    const m = P.ms.board;
    return m && m.q ? m.q.t : 'Paid work';
  },
  b: 'Paid work',
  xp: 110,
  steps: [
    {
      r: 0,
      t(m, r) {
        const q = m.q;
        return q.k === 'clear'
          ? 'Clear the camp' + (q.tw ? '. ' + TWI[q.tw][1] : '')
          : q.k === 'hunt'
            ? `Hunt ${{ coyote: 'coyotes', deer: 'deer', goat: 'goats' }[q.a]}: ${m.n} of ${q.c}`
            : q.k === 'idol'
              ? 'Blow up the statue'
              : q.k === 'fetch'
                ? 'Find the parcel at ' + SITES[q.s].name
                : 'Cut the captive loose';
      },
      at(m, r) {
        const q = m.q;
        if (r.at) return r.at;
        if (q.k === 'hunt') {
          let b = null,
            bd = 190;
          for (const a of FA)
            if (!a.dead && !a.mine && !a.leg && a.t === q.a) {
              const d = a.p.distanceTo(P.p);
              if (d < bd) {
                bd = d;
                b = a;
              }
            }
          return b ? [b.p.x, b.p.z] : null;
        }
        if (q.k === 'fetch') return [SITES[q.s].x, SITES[q.s].z];
        return [q.x, q.z];
      },
      on(m, r) {
        const q = m.q;
        if (q.k === 'hunt') {
          r.beast = a => {
            if (a.t === q.a) {
              m.n++;
              SFX.pick(1);
              save();
            }
          };
          return;
        }
        if (q.k === 'fetch') {
          const s = SITES[q.s],
            [x, z] = openAt(s.x + 6, s.z + s.r * 0.42),
            y = H(x, z);
          r.at = [x, z];
          const g = rFx(r, new T.Group());
          prop(g, 'wicker_basket_01', x, y, z, 1, 1.1);
          prop(g, 'vintage_suitcase', x + 0.7, y, z + 0.1, 0.4, 0.8);
          rUse(r, {
            x,
            y: y + 0.4,
            z,
            r: 2.8,
            pr: 5,
            label: () => 'Pick up the parcel',
            use() {
              r.ok = 1;
              SFX.pick(2);
            }
          });
          return;
        }
        const [x, z] = openAt(q.x, q.z, 1.6);
        r.at = [x, z];
        if (q.k === 'idol')
          mkIdol(r, x, z, () => {
            r.ok = 1;
          });
        if (q.k === 'free') {
          const w = mkWalker(r, 'pim', 0x5a5a44, x + 0.42, z),
            y = H(x, z),
            po = rFx(
              r,
              grp(B => B.cyl('wood', 0.1, 0.13, 3, 0, 1.4, 0, 0x6a4a30, { seg: 10 }))
            );
          po.position.set(x, y, z);
          w.g.rotation.y = PI / 2;
          r.w = w;
          rUse(r, {
            x: x + 0.4,
            y: y + 0.8,
            z,
            r: 2.8,
            pr: 5,
            label: () => (r.fr ? null : alive(r.L).length ? null : 'Cut him loose'),
            use() {
              r.fr = 1;
              r.ft = 4;
              speak(pick(['edx', 'edy', 'edz']), { p: { x, z } });
            }
          });
        }
      },
      up(m, r, dt) {
        const q = m.q;
        if (q.k === 'hunt') return m.n >= q.c ? true : undefined;
        if (r.at) gleam(r.at[0], H(...r.at) + 0.3, r.at[1], dt, 0.7);
        if (q.k === 'fetch') {
          if (!r.c && d2(...r.at) < 40) {
            r.c = 1;
            msCrew(['vigil', 'acolyte'], ...r.at, 7);
          }
          return r.ok ? true : undefined;
        }
        if (!r.c && d2(...r.at) < 82) {
          r.c = 1;
          const n = P.bn || 0;
          r.L = msCrew(
            pick([
              ['acolyte', 'vigil', 'acolyte'],
              ['vigil', 'martyr', 'acolyte'],
              ['choir', 'acolyte', 'vigil'],
              ['glass', 'acolyte', 'acolyte']
            ]).concat(n > 2 ? ['vigil'] : [], n > 5 ? ['glass'] : []),
            ...r.at,
            5,
            {
              el:
                n % 4 === 3
                  ? pick(['Brother', 'Sister']) + ' ' + pick(['Amen', 'Hush', 'Tally', 'Brand', 'Welcome'])
                  : null
            }
          );
          r.k0 = 0;
          r.sp = 0;
          r.hd = 0;
        }
        if (q.k === 'idol') return r.ok ? true : undefined;
        if (q.k === 'free') {
          if (r.w) {
            if (r.fr) {
              stepWalker(r.w, dt, r.at[0] * 0.4, r.at[1] * 0.4, 3.4);
              r.ft -= dt;
              if (r.ft < 0) return true;
            } else r.w.per.loco(0, dt, 'sit2', 0, {});
          }
          return;
        }
        if (!r.c) return;
        const A = alive(r.L);
        r.sub = A.length + ' left';
        if (q.tw === 'quick' && (r.go || A.some(e => e.st === 'fight'))) {
          r.go = 1;
          r.tm = (r.tm ?? 70) - dt;
          r.clock = r.tm;
          if (r.tm < 0) return 'Too slow. More of them have come. Try it again.';
        }
        if (q.tw === 'spade') r.sub += ', ' + r.sp + ' of 2 by shovel';
        if (q.tw === 'head') r.sub += ', ' + r.hd + ' of 3 through the mask';
        if (q.tw === 'hide' && !r.k0 && A.some(e => e.st === 'fight'))
          return 'They saw you coming. Back off, and try again when they have settled.';
        if (!A.length) {
          if ((q.tw === 'spade' && r.sp < 2) || (q.tw === 'head' && r.hd < 3) || (q.tw === 'dark' && r.lt))
            return {
              spade: 'Not enough of them by hand. There will be more along.',
              head: 'Messy. There will be more along.',
              dark: 'One of them fell in the light, and is getting up again.'
            }[q.tw];
          return true;
        }
      }
    }
  ],
  rw(m) {
    P.bn = (P.bn || 0) + 1;
    P.q.bnx = 1;
    let x = '';
    if (P.bn % 3 === 0) {
      dropItem('gun', new V3(P.p.x, P.p.y + 1.4, P.p.z), { gun: rollGun(2.2 + P.bn * 0.1, P.lv + 1) });
      x = 'and something in the envelope';
    } else for (let i = 0; i < 3; i++) give(pick(['scrap', 'cloth', 'powder', 'wood', 'glass']), 2, 1);
    return pay(m.q.pay, x);
  }
};
let bdT = 0;
function updBoard() {}
/* what the rest of the game tells us */
function msKill(e, o) {
  for (const id in RT) {
    const r = RT[id];
    if (!r || !r.L || !r.L.includes(e)) continue;
    r.k0 = 1;
    if (o && o.kick && !o.gun) r.sp = (r.sp || 0) + 1;
    if (o && o.head) r.hd = (r.hd || 0) + 1;
    if (!(shaded(e.p.x, e.p.y + 1.2, e.p.z) || SUN.night > 0.5)) r.lt = 1;
  }
}
const msBeast = a => {
    for (const id in RT) if (RT[id] && RT[id].beast) RT[id].beast(a);
  },
  msHurt = d => {
    for (const id in RT) if (RT[id] && RT[id].hurt) RT[id].hurt(d);
  };
