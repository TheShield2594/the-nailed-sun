// Feet on slopes, planted feet that do not slide, falling bodies. Measured with and without.
(async () => {
  const { b, p, s, bad, ok, end } = await require('./lib/kit').kit({ vp: { width: 900, height: 500 } });
  await p.addStyleTag({ content: '#hud{opacity:0}' });
  const st = [];
  for (const on of [0, 1, 1, 1])
    st.push(
      await p.evaluate(on => {
        const N = NS,
          P = N.P,
          V = new N.T.Vector3(),
          F0 = (N.F0 = N.F0 || N.Person.prototype.feet);
        N.Person.prototype.feet = on ? F0 : function () {};
        P.guns = [];
        N.setGun();
        N.clr();
        N.go(-153, null, 147, 0, 0, 205, 36);
        const e = N.spawn('acolyte', -160, 144, { lv: 3 });
        e.st = 'fight';
        e.stun = 99;
        const q = () => {
          while (N.ov) N.closeOv();
          P.shieldT = 9;
          P.hp = P.max;
        };
        N.step(60, 0.02, q, 0);
        let g = 0,
          n = 0,
          hi = 0;
        N.step(
          120,
          0.02,
          () => {
            q();
            const q2 = ['L', 'R'].map(k => {
              const v = e.per.pos(k + '_Foot', V);
              return v.y - N.H(v.x, v.z) - e.per.ah * e.s;
            });
            g += Math.abs(Math.min(...q2));
            hi = Math.max(hi, ...q2);
            n++;
          },
          0
        );
        N.Person.prototype.feet = F0;
        return [+(g / n).toFixed(4), +hi.toFixed(3)];
      }, on)
    );
  ok(
    'standing on a slope: the lower sole within 3 cm of the ground (first pair: without; second numbers: highest heel)',
    st.slice(1).every(v => v[0] < 0.03),
    st
  );
  const sl = await p.evaluate(() => {
    const N = NS,
      V = new N.T.Vector3(),
      o = {};
    for (const on of [0, 1])
      for (const sp of [1.2, 3]) {
        const n = new N.Person('mae'),
          g = new N.T.Group();
        g.add(n.root);
        N.scene.add(g);
        let z = 30,
          s = 0,
          m = 0,
          l = {};
        for (let i = 0; i < 240; i++) {
          z -= sp * 0.02;
          const y = N.H(0, z);
          g.position.set(0, y, z);
          n.loco(sp, 0.02, 'idle', 0, {});
          g.updateMatrixWorld(true);
          if (on) n.feet(y, 0.02);
          n.root.updateMatrixWorld(true);
          if (i < 80) continue;
          for (const k of ['L', 'R']) {
            n.pos(k + '_Foot', V);
            const lo = V.y - N.H(V.x, V.z) - n.ah < 0.03;
            if (l[k] && lo && l[k].lo) {
              s += Math.abs(V.z - l[k].z);
              m++;
            }
            l[k] = { z: V.z, lo };
          }
        }
        o[(on ? 'on' : 'off') + sp] = +(s / m / 0.02).toFixed(3);
        N.scene.remove(g);
      }
    return o;
  });
  ok(
    'planted feet slide far less at a walk and a run, metres a second',
    sl['on1.2'] < sl['off1.2'] * 0.4 && sl.on3 < sl.off3 * 0.4,
    sl
  );
  const g = await p.evaluate(() => {
    const N = NS,
      P = N.P,
      o = [];
    for (let k = 0; k < 6; k++) {
      N.clr();
      N.go(0, null, 34, 0, 0, 205, 36);
      const b = N.COLS ? null : null;
      const e = N.spawn(['acolyte', 'vigil'][k % 2], -11.5 - (k % 3) * 0.6, 20 + k * 3, { lv: 3 });
      e.st = 'fight';
      N.step(
        6,
        0.02,
        () => {
          while (N.ov) N.closeOv();
          P.shieldT = 9;
        },
        0
      );
      N.dmgE(e, 9999, {});
      let bad = 0,
        n = 0,
        fin = 1;
      N.step(
        170,
        0.02,
        () => {
          P.shieldT = 9;
          const r = e.rag;
          if (!r) return;
          for (const q of r.p) if (!isFinite(q.x + q.y + q.z)) fin = 0;
          const f = N.V3 ? 0 : 0;
          n++;
        },
        0
      );
      const r = e.rag;
      if (r) {
        let u = 0;
        for (const q of r.p) if (q.y < N.H(q.x, q.z) - 0.02) u++;
        o.push([fin, u, +Math.max(...r.p.map(q => q.y - N.H(q.x, q.z))).toFixed(2)]);
      } else o.push(null);
    }
    return o;
  });
  ok(
    'falling bodies stay finite and above ground',
    g.every(q => q && q[0] && !q[1]),
    g
  );
  await end();
})();
