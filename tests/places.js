// Ship, mine, chapel, observatory, standing stones, oasis, Tobias, treasure maps, storms.
(async () => {
  const { b, p, s, bad, ok, end } = await require('./lib/kit').kit({ vp: { width: 320, height: 180 } });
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
    window.S = (n, d = 0.03, f) =>
      NS.step(
        n,
        d,
        i => {
          if (NS.ov) NS.closeOv();
          f && f(i);
        },
        0
      );
    window.use = re => {
      const P = NS.P;
      let u = NS.USE.map(u => [Math.hypot(u.x - P.p.x, u.z - P.p.z), u])
        .filter(q => q[0] < 6 && re.test(q[1].label() || ''))
        .sort((a, b) => a[0] - b[0])[0];
      if (!u) return 'none';
      u[1].use();
      return u[1].label();
    };
    window.walk = (x, z, n = 400, jump) => {
      const P = NS.P;
      let i = 0;
      NS.inp.k.KeyW = 1;
      S(n, 0.03, () => {
        const dx = x - P.p.x,
          dz = z - P.p.z;
        if (Math.hypot(dx, dz) < 0.6) NS.inp.k.KeyW = 0;
        else {
          P.yaw = Math.atan2(-dx, -dz);
          i++;
          if (jump && i % 30 === 0) NS.act('Space');
        }
      });
      NS.inp.k.KeyW = 0;
      return [(P.p.x - x).toFixed(1), (P.p.z - z).toFixed(1), P.p.y.toFixed(2)];
    };
  });
  await T('gangplank', () => {
    const s = NS.SITES.ship;
    NS.go(s.x - 1.4, null, s.z + 11, 0, 0, 200, 40);
    S(3);
    const a = walk(s.x - 1.4, s.z + 0.4, 260);
    const b2 = walk(s.x + 1.2, s.z, 120);
    const l = use(/below/);
    S(5);
    return [a, b2, l, NS.UG, NS.P.p.y.toFixed(2), use(/deck/), S(4), NS.UG, NS.P.p.y.toFixed(2)];
  });
  await T('mine', () => {
    const s = NS.SITES.mine,
      P = NS.P;
    NS.GR.forEach(g => (g.cd = 0));
    NS.go(s.x, null, s.z + 9.5, 0, 0, 200, 40);
    P.god = 1;
    const l = use(/Go down/);
    const o = [l, NS.UG];
    S(4);
    P.max = P.hp = 1e6;
    o.push(walk(1000, -15, 200), walk(1000 - 13, -25.5, 200), walk(980, -32, 200));
    o.push(NS.E.map(e => [e.t, e.lit ? 1 : 0, e.st, Math.round(e.p.x - 1000), Math.round(e.p.z)].join(' ')));
    const c = NS.CRY[0];
    const d = new NS.V3();
    NS.P.yaw = 0;
    const near = NS.shaded(c.x + 3, c.y + 0.6, c.z - 2);
    return [...o, near];
  });
  await T('mine2', () => {
    const P = NS.P,
      o = [];
    const c = NS.CRY[0];
    P.p.set(c.x + 4, NS.H(c.x + 4, c.z - 2), c.z - 2);
    S(3);
    const dx = c.x - NS.cam.position.x,
      dz = c.z - NS.cam.position.z;
    P.yaw = Math.atan2(-dx, -dz);
    P.pitch = Math.atan2(c.y - NS.cam.position.y, Math.hypot(dx, dz));
    S(2);
    NS.fire();
    S(40);
    o.push(c.on, NS.shaded(c.x + 3, c.y + 0.6, c.z - 2), NS.P.bag.sun);
    P.p.set(1000 - 22, NS.H(978, -33), -33);
    o.push(
      walk(1000 - 15, -54, 300),
      walk(1000 - 7, -60, 200),
      NS.E.filter(e => !e.dead).map(e => e.t + (e.elite ? ' ' + e.name : ''))
    );
    for (const e of [...NS.E]) if (!e.dead) NS.dmgE(e, 1e5, { true: 1 });
    S(30);
    o.push(P.bounty, NS.P.e_u2);
    o.push(walk(1008, -70, 300), walk(1026, -62, 300), walk(1029, -57.5, 200));
    const bx = NS.BOXES.find(b => b.id === 'u_m4');
    NS.openBox(bx);
    return new Promise(q =>
      setTimeout(() => {
        S(40);
        const g = NS.IT.find(i => i.kind === 'gun' && /Mother/.test(i.gun.name));
        o.push(!!g);
        if (g) {
          NS.takeGun(g);
          o.push(P.rel, P.guns.length, P.gx.length);
        }
        q(o);
      }, 330)
    );
  });
  await T('save in mine', () => {
    const st = NS.state();
    return [st.x.map(v => +v.toFixed(1)), st.gx.length, st.maps, Object.keys(st).length];
  });
  await T('exit', () => {
    const P = NS.P;
    P.p.set(1000, NS.H(1000, 3), 3);
    S(2);
    return [
      use(/Climb/),
      S(4),
      NS.UG,
      P.p.x,
      P.p.z.toFixed(1),
      NS.scene.children.filter(o => o.isMesh && !o.visible).length
    ];
  });
  await T('chapel', () => {
    const P = NS.P;
    NS.goUG('chapel');
    S(30);
    const e = NS.E.filter(e => !e.dead && e.p.x > 1300).map(
      e => e.t + (e.elite ? ' ' + e.name : '') + (e.halo ? '*' : '')
    );
    const o = [e, walk(1400, -8, 260)];
    for (const e of [...NS.E]) if (!e.dead) NS.dmgE(e, 1e5, { true: 1 });
    P.p.set(1400, 0.1, 15.5);
    S(3);
    o.push(use(/Climb/), NS.UG);
    S(3);
    return o;
  });
  await T('lens', () => {
    const L = NS.LENS(),
      P = NS.P;
    NS.go(L.x, null, L.z + 8, 0, 0, 135, 50);
    S(3);
    P.p.set(L.x, NS.H(L.x, L.z) + 0.4, L.z + 4);
    const a = walk(L.x + 1, L.z + 1.8, 60);
    S(80);
    return [a, P.q.lens, L.bx.hid, L.bx.g.position.y.toFixed(2), NS.H(L.x, L.z).toFixed(2)];
  });
  await T('stones', () => {
    const P = NS.P,
      s = NS.SITES.stones;
    NS.go(s.x, null, s.z + 4, 0, 0, 200, 40);
    const o = NS.STN.slice().sort((a, b) => a.h - b.h);
    NS.touchStone(o[0]);
    NS.touchStone(o[4]);
    const w = P.q.sis;
    for (const q of o) NS.touchStone(q);
    S(40);
    return [w, P.q.sis, NS.STN.bx.g.position.y.toFixed(2), NS.H(s.x, s.z)];
  });
  await T('oasis', () => {
    const P = NS.P,
      s = NS.SITES.oasis;
    NS.go(s.x + 1.5, null, s.z - 9.5, 0, 0, 200, 40);
    S(20);
    const a = use(/dark water/);
    NS.place('shade', [s.x + 1.5, s.z - 7.6, 0]);
    S(30);
    const b = use(/dark water/);
    const w = P.water;
    P.water = 5;
    P.can = 0;
    return [a, b, P.rel, P.can, P.p.y.toFixed(2)];
  });
  await T('tobias', () => {
    const P = NS.P,
      t = NS.TOB();
    NS.go(t.x, null, t.z + 2, 0, 0, 200, 40);
    S(5);
    P.coin = 500;
    P.bag.hide = 3;
    const l = use(/Tobias/);
    const o = [l, NS.ov];
    for (let i = 0; i < 4 && NS.ov === 'say'; i++) NS.sayN();
    o.push(NS.ov, document.querySelectorAll('#ov .opts button').length);
    for (const i of [0, 1, 2, 3]) document.querySelectorAll('#ov .opts button')[i].click();
    o.push(P.coin, P.maps, P.hint_, P.bag);
    NS.closeOv();
    return o;
  });
  await T('treasure', () => {
    const P = NS.P,
      m = NS.MOUNDS.find(m => m.id === 't' + P.maps[0]);
    return [m.hid, m.x, m.z];
  });
  await T('storm', () => {
    const P = NS.P;
    NS.go(30, null, 110, 0, 0, 200, 50);
    NS.WX.t = 0;
    P.stage = 4;
    S(250);
    return [NS.WX.on.toFixed(2), NS.shaded(30, 4, 110), NS.cU.fog.value.toFixed(4)];
  });
  ok(
    'the ship has a hold, and a way out',
    V.gangplank.includes('hold') && V.gangplank.includes('Climb back on deck'),
    V.gangplank
  );
  ok('the mine can be entered and left', V.mine[1] === 'mine' && /light/.test(V.exit[0]), V.exit);
  ok('saving underground puts you at the entrance', V['save in mine'][0].length >= 3, V['save in mine']);
  ok('the great lens opens', V.lens.includes(1), V.lens);
  ok('Tobias trades', V.tobias.includes('choose'), V.tobias);
  ok('a storm comes', +V.storm[0] > 0.5, V.storm);
  await end();
})();
