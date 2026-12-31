// Fights on the mesas, over a bridge, and against a cliff.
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
        f && f(i);
        NS.P.black = 0;
        NS.P.hp = NS.P.max;
        NS.P.shieldT = 9;
        NS.frame(0.035);
      }
      NS.pause(true);
      NS.R.render = r;
    };
  });
  await T('summit fights', () => {
    const P = NS.P,
      o = [];
    P.stage = 5;
    for (const [id, k] of [
      ['hp', 'pulpit'],
      ['ha', 'anvil'],
      ['ht', 'table'],
      ['hh', 'hat']
    ]) {
      const g = NS.GR.find(g => g.id === id),
        m = NS.MESA.find(m => m.id === k);
      g.cd = 0;
      P.p.set(m.x + 50, NS.H(m.x + 50, m.z), m.z);
      S(40);
      const n = NS.E.filter(e => e.grp === g).length;
      P.p.set(m.x + 2, NS.H(m.x + 2, m.z) + 0.1, m.z);
      S(220, () => {
        P.p.set(m.x + 2, NS.H(m.x + 2, m.z) + 0.05, m.z);
      });
      const L = NS.E.filter(e => e.grp === g && !e.dead);
      o.push([id, n, L.length, L.filter(e => e.p.y > m.h - 4).length, !!P.q['m_' + k]]);
      while (NS.E.length) NS.removeE(NS.E[0]);
      while (NS.ov) NS.closeOv();
    }
    return o;
  });
  await T('bridge chase', () => {
    const P = NS.P,
      o = [];
    for (const b of NS.BRG)
      for (let q = 0; q < 4; q++) {
        const L = b.l / 2 + 6;
        P.p.set(b.x - b.ux * L, NS.groundY(b.x - b.ux * L, b.z - b.uz * L) + 0.1, b.z - b.uz * L);
        const at = P.p.clone(),
          e = NS.spawn('acolyte', b.x + b.ux * L, b.z + b.uz * L, { lv: 1 });
        let mn = 99;
        S(300, () => {
          P.p.copy(at);
          e.st = 'fight';
          e.see = true;
          e.lk.copy(P.p);
          mn = Math.min(mn, e.p.y);
        });
        o.push([
          +Math.hypot(e.p.x - P.p.x, e.p.z - P.p.z).toFixed(1),
          +(mn - Math.min(b.y0, b.y1)).toFixed(1)
        ]);
        NS.removeE(e);
      }
    return o;
  });
  await T('cliff chase', () => {
    const P = NS.P,
      m = NS.MESA[0],
      o = [];
    for (const a of [0, 2, 4]) {
      const x = m.x + Math.cos(a) * 48,
        z = m.z + Math.sin(a) * 48;
      P.p.set(m.x, NS.H(m.x, m.z) + 0.1, m.z);
      const e = NS.spawn('acolyte', x, z, { lv: 1 });
      let bad = 0,
        py = e.p.y;
      S(240, () => {
        e.st = 'fight';
        e.see = true;
        e.lk.copy(P.p);
        if (e.p.y - py > 0.35) bad++;
        py = e.p.y;
      });
      o.push([(e.p.y - m.h).toFixed(1), bad]);
      NS.removeE(e);
    }
    return o;
  });
  await T('old save', () => {
    const s = NS.state();
    delete s.hv;
    s.x = [-250, 9, -118, 0];
    NS.load ? 0 : 0;
    return [s.x];
  });
  await T('horse cliff', () => {
    const P = NS.P,
      h = NS.FA.find(a => a.t === 'horse');
    if (!h) return 'none';
    const m = NS.MESA[0];
    P.p.set(m.x - 40, NS.H(m.x - 40, m.z) + 0.1, m.z);
    h.p.copy(P.p);
    NS.mount(h);
    let mx = -99;
    S(200, () => {
      P.yaw = -Math.PI / 2;
      NS.inp.k.KeyW = 1;
      mx = Math.max(mx, P.p.y);
    });
    NS.inp.k.KeyW = 0;
    const r = [!!P.ride, (mx - m.h).toFixed(1)];
    if (P.ride) NS.dismount();
    return r;
  });
  ok(
    'camps on the summits stay up there',
    V['summit fights'].every(q => q[3] >= 1),
    V['summit fights']
  );
  ok(
    'they follow you over a bridge and do not walk off it',
    V['bridge chase'].every(q => q[0] < 4 && q[1] > -1.5),
    V['bridge chase']
  );
  ok(
    'nobody jumps up a cliff: they go round by the ramp or stay below',
    V['cliff chase'].every(q => q[1] === 0),
    V['cliff chase']
  );
  ok('neither can a horse', +V['horse cliff'][1] < -1, V['horse cliff']);
  await end();
})();
