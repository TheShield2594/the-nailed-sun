// Down the mine and back, a walk through all of it, and a save with a horse, a camp and a map.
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
    window.walk = (x, z, n = 400, jump) => {
      const P = NS.P;
      let i = 0;
      NS.inp.k.KeyW = 1;
      S(n, 0.03, () => {
        const dx = x - P.p.x,
          dz = z - P.p.z;
        if (Math.hypot(dx, dz) < 0.6) NS.inp.k.KeyW = 0;
        else P.yaw = Math.atan2(-dx, -dz);
      });
      NS.inp.k.KeyW = 0;
      return [(P.p.x - x).toFixed(1), (P.p.z - z).toFixed(1), P.p.y.toFixed(2)];
    };
  });
  await T('vis', () => {
    NS.go(250, null, 104, 0, 0, 200, 40);
    S(20);
    const v = () => new Set(NS.scene.children.filter(o => o.visible));
    const a = v();
    NS.goUG('mine');
    S(20);
    const u = v().size;
    NS.upUG();
    S(20);
    const c = v();
    return [
      a.size,
      u,
      c.size,
      [...a]
        .filter(o => !c.has(o))
        .map(o => o.type + (o.isInstancedMesh ? o.count : ''))
        .slice(0, 8),
      [...c]
        .filter(o => !a.has(o))
        .map(o => o.type + (o.isInstancedMesh ? o.count : '') + Math.round(o.position.x))
        .slice(0, 8)
    ];
  });
  await T('routes', () => {
    const P = NS.P,
      o = [];
    NS.goUG('mine');
    NS.clr();
    const go = (x, z) => {
      P.p.set(1000 + x, NS.H(1000 + x, z), z);
      P.v.set(0, 0, 0);
    };
    go(8, -70);
    o.push(
      walk(1016, -66.4, 200),
      walk(1026, -62, 200),
      walk(1031, -50, 200),
      walk(1020, -30, 300),
      walk(1013, -24, 200),
      walk(1000, -16, 200),
      walk(1000, 3, 200)
    );
    return o;
  });
  await T('save/load', () => {
    NS.upUG();
    S(5);
    NS.clr();
    const P = NS.P;
    P.bag = { scrap: 3, fruit: 3 };
    const a = NS.FA.find(q => q.t === 'horse');
    a.trust = 2;
    a.p.copy(P.p);
    NS.useBeast(a);
    NS.place('camp', [30, 110, 0]);
    NS.giveMap(1);
    P.q.lens = 1;
    const s = NS.state();
    localStorage.setItem('nailed-sun-1', JSON.stringify(s));
    return [s.horse, s.sets, s.maps, s.rev.length, s.bag];
  });
  await p.evaluate(() => {
    document.addEventListener('visibilitychange', e => e.stopImmediatePropagation(), true);
  });
  await p.goto('about:blank');
  await p.goto('http://x/#lowtest2');
  await p.waitForFunction(() => !document.getElementById('title').hidden, null, { timeout: 80000 });
  await require('./lib/browser').all(p);
  await T('loaded', () => {
    document.getElementById('cont').click();
    const P = NS.P;
    for (let i = 0; i < 20; i++) NS.frame(0.03);
    const a = NS.FA.find(q => q.mine);
    return [
      NS.mode,
      P.horse,
      a && a.name,
      a && !!a.sad,
      NS.SETS.length,
      P.bag,
      P.maps,
      NS.MOUNDS.find(m => m.id === 't1').hid,
      NS.LENS().bx.hid
    ];
  });
  ok(
    'coming up from the mine brings the world back',
    V.vis[2] >= V.vis[0] - 5 && V.vis[1] < V.vis[0],
    V.vis.slice(0, 3)
  );
  ok(
    'the mine can be walked from end to end',
    V.routes.slice(0, 6).every(q => Math.abs(q[0]) < 1.5 && Math.abs(q[1]) < 1.5),
    V.routes
  );
  ok(
    'horse, camp, pack and maps survive a reload',
    V.loaded[0] === 'play' &&
      V.loaded[2] === V['save/load'][0].n &&
      V.loaded[3] &&
      V.loaded[4] === 1 &&
      V.loaded[5].scrap === 3 &&
      V.loaded[6].includes(1),
    V.loaded
  );
  await end();
})();
