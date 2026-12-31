// Heights: ramps, ropes, lines and bridges all work, and nobody cheats up the cliffs. Slow: about four minutes.
(async () => {
  const { b, p, bad, ok, end } = await require('./lib/kit').kit({ vp: { width: 320, height: 180 } });
  const V = {},
    T = async (n, f) => {
      try {
        V[n] = await p.evaluate(f);
        console.log(n, JSON.stringify(V[n]));
      } catch (e) {
        ok(n + ' runs', false, e.message);
      }
    };
  await p.evaluate(() => {
    window.S = (n, f) => {
      const r = NS.R.render;
      NS.R.render = () => {};
      NS.pause(false);
      for (let i = 0; i < n; i++) {
        if (f && f(i) === false) break;
        NS.P.black = 0;
        NS.P.shieldT = 9;
        NS.P.hp = NS.P.max;
        if (NS.ov) {
          window.LOV = NS.ov + ':' + document.getElementById('ov').textContent.slice(0, 90);
          window.LN = (window.LN || 0) + 1;
          NS.closeOv();
        }
        NS.frame(0.04);
      }
      NS.pause(true);
      NS.R.render = r;
    };
    window.WALK = (pts, run, tol = 2) => {
      const P = NS.P,
        k = NS.inp.k;
      NS.clr && NS.clr();
      P.p.set(pts[0][0], NS.groundY(pts[0][0], pts[0][1]) + 0.1, pts[0][1]);
      P.v.set(0, 0, 0);
      let i = 1,
        t = 0;
      S(2600, () => {
        while (NS.E.length) NS.removeE(NS.E[0]);
        const q = pts[i],
          dx = q[0] - P.p.x,
          dz = q[1] - P.p.z,
          l = Math.hypot(dx, dz);
        if (l < tol) {
          i++;
          if (i >= pts.length) return false;
        }
        P.yaw = Math.atan2(-dx, -dz);
        k.KeyW = 1;
        k.ShiftLeft = run ? 1 : 0;
        t++;
      });
      k.KeyW = k.ShiftLeft = 0;
      return [i >= pts.length, +P.p.x.toFixed(0), +P.p.z.toFixed(0), +P.p.y.toFixed(1), t];
    };
  });
  await T('ramps', () => {
    const P0 = NS.P;
    return NS.RAMP.map(R => {
      const r = WALK(R.slice(1), 1);
      return r[0]
        ? 'ok ' + r[4]
        : [
            r,
            !!P0.vt,
            P0.gnd,
            P0.v.x,
            P0.v.z,
            P0.water,
            NS.mode,
            window.LOV,
            window.LN,
            NS.SUN.held,
            P0.slide,
            P0.crouch
          ];
    });
  });
  await T('bridges', () =>
    NS.BRG.map(b => {
      const L = b.l / 2 + 5,
        a = [
          [b.x - b.ux * L, b.z - b.uz * L],
          [b.x + b.ux * L, b.z + b.uz * L]
        ],
        r = WALK(a, 1);
      return [r[0], r[3], b.y1];
    })
  );
  await T('roads', () =>
    ['rail', 'glass', 'bone', 'spire'].map(k => {
      const s = NS.SITES[k],
        pt = [];
      for (let i = 0; i <= 40; i++) {
        const t = (k === 'spire' ? 0.36 : 0.2) + (i / 40) * (k === 'spire' ? 0.5 : 0.62),
          l = Math.hypot(s.x, s.z);
        let bx = 0,
          bz = 0,
          bd = 1e9;
        for (let o = -30; o <= 30; o += 0.5) {
          const x = s.x * t - (s.z / l) * o,
            z = s.z * t + (s.x / l) * o,
            d = NS.roadD(x, z)[0];
          if (d < bd) {
            bd = d;
            bx = x;
            bz = z;
          }
        }
        pt.push([bx, bz]);
      }
      const r = WALK(pt, 1, 3);
      return r[0] ? 'ok' : r;
    })
  );
  await T('ropes', () =>
    NS.LINE.map(l => {
      const P = NS.P;
      NS.climbOn(l, 0);
      P.p.set(l.bot.x, l.bot.y, l.bot.z);
      let t = 0;
      S(600, () => {
        t++;
        return !!P.cl;
      });
      S(4);
      const up = Math.abs(P.p.y - l.top.y) < 1.6;
      NS.climbOn(l, 1);
      S(600, () => !!P.cl);
      S(4);
      return up && Math.abs(P.p.y - l.bot.y) < 1.6 ? 'ok' + t : [up, P.p.y - l.top.y, P.p.y - l.bot.y];
    })
  );
  await T('lines', () =>
    NS.ZIP.map(z => {
      const P = NS.P;
      P.p.copy(z.a);
      NS.zipOn(z);
      let t = 0,
        mn = 9,
        hv = 0;
      S(900, () => {
        t++;
        if (P.zp) {
          mn = Math.min(mn, P.p.y - NS.H(P.p.x, P.p.z));
          hv = Math.max(hv, P.zp.v);
        }
        return !!P.zp;
      });
      S(12);
      return [
        (t * 0.04).toFixed(1) + 's',
        mn.toFixed(1),
        hv.toFixed(0),
        P.gnd || Math.abs(P.p.y - NS.groundY(P.p.x, P.p.z)) < 1.9
      ];
    })
  );
  await T('cheat', () => {
    const P = NS.P,
      k = NS.inp.k,
      o = [],
      all = [];
    let n = 0;
    for (const m of NS.MESA)
      for (let a = 0; a < 6; a++) {
        const an = (a / 6) * 6.283 + 0.3,
          x = m.x + Math.cos(an) * 62,
          z = m.z + Math.sin(an) * 62;
        P.p.set(x, NS.H(x, z) + 0.1, z);
        P.v.set(0, 0, 0);
        // steep: the most height won in one go on ground as steep as a cliff
        let best = -99,
          run = 0,
          steep = 0,
          py = P.p.y;
        S(260, i => {
          run = NS.grad(P.p.x, P.p.z) > 1.2 ? run + P.p.y - py : 0;
          steep = Math.max(steep, run);
          py = P.p.y;
          while (NS.E.length) NS.removeE(NS.E[0]);
          P.yaw = Math.atan2(-(m.x - P.p.x), -(m.z - P.p.z));
          k.KeyW = 1;
          k.ShiftLeft = 1;
          if (i % 9 === 0) NS.jump();
          best = Math.max(best, P.p.y);
          return Math.hypot(P.p.x - m.x, P.p.z - m.z) > 4;
        });
        k.KeyW = k.ShiftLeft = 0;
        n++;
        all.push(+steep.toFixed(1));
        if (best > m.h - 1.5) o.push([m.id, a, +steep.toFixed(1)]);
      }
    return [n, o, Math.max(...all)];
  });
  await T('fall', () => {
    const P = NS.P;
    const r = [];
    for (const h of [4, 7, 12, 20]) {
      P.p.set(0, 2 + h, 40);
      P.v.set(0, 0, 0);
      P.gnd = false;
      const rr = NS.R.render;
      NS.R.render = () => {};
      NS.pause(false);
      P.hp = P.max = 100;
      P.shieldT = 0;
      P.lastHit = -99;
      for (let i = 0; i < 80; i++) NS.frame(0.03);
      NS.pause(true);
      NS.R.render = rr;
      r.push(Math.round(P.hp));
    }
    return r;
  });
  await T('camps', () =>
    NS.GR.filter(g => g.x < 600 && !g.proc)
      .map(g => [g.id, +NS.grad(g.x, g.z, 2).toFixed(2)])
      .filter(g => g[1] > 0.45)
  );
  await T('things', () => {
    const f = (L, n) =>
      L.filter(q => q.x < 600 && NS.grad(q.x, q.z, 1) > 0.9).map(q => [n, q.id, q.x | 0, q.z | 0]);
    return [f(NS.MOUNDS, 'mound'), f(NS.NODES, 'node').length, NS.PAGES.length];
  });
  ok(
    'every ramp can be walked to the top',
    V.ramps.every(q => /^ok/.test(q)),
    V.ramps
  );
  ok(
    'both bridges hold',
    V.bridges.every(q => q[0] === true),
    V.bridges
  );
  ok(
    'the roads are walkable',
    V.roads.every(q => q === 'ok'),
    V.roads
  );
  ok(
    'every rope can be climbed',
    V.ropes.every(q => /^ok/.test(q)),
    V.ropes
  );
  ok(
    'every line lands you at the far end',
    V.lines.every(q => q[3] === true),
    V.lines
  );
  // hills run up against four of the five, and those can be walked. The cliffs themselves cannot
  ok(
    'whoever reaches a top without the path walked up a hill',
    V.cheat[0] === 30 && V.cheat[1].every(q => q[2] < 2),
    V.cheat
  );
  ok('nobody climbs a cliff by jumping at it', V.cheat[2] < 7, V.cheat[2]);
  ok('nothing to dig or pick up is stuck on a cliff', V.things[0].length === 0, V.things);
  await end();
})();
