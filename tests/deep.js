// Under the mine: every floor pays more, the way up is always there, dying leaves the haul below, a save brings you back
(async () => {
  const { p, ok, end } = await require('./lib/kit').kit({ t: 1, vp: { width: 320, height: 180 }, n: 5 });
  const a = await p.evaluate(() => {
    const P = NS.P,
      r = {},
      dig = n => {
        while (NS.DP.sm.length && n--) NS.DP.sm[0].u.use();
      },
      text = () => (document.querySelector('.sheet') || {}).innerText || '',
      room = () => NS.DP.sm.map(s => NS.caveD(s.u.x, s.u.y + 0.3, s.u.z));
    window.dig = dig;
    P.lv = 3;
    P.coin = 100;
    P.bag.sun = 0;
    NS.goUG('mine');
    // the cage says what is at stake before anybody goes
    const top = NS.USE.find(u => u.label() === 'Look into the cage');
    r.top = !!top && NS.caveD(top.x, top.y, top.z) > 1;
    top.use();
    r.ask = text();
    NS.closeOv();
    // what each floor pays, and who is there
    r.pay = [];
    for (let n = 1; n <= 9; n++) {
      NS.dpGo(n);
      // on foot from the cage to every seam, by way of the hall
      const h = NS.DH[(n - 1) % 2],
        way = h.far.map(([x, z]) =>
          [
            [h.in, h.at[0]],
            [h.at[0], [x, z]]
          ].every(([a, b]) => NS.route(1000 + a[0], a[1], 1000 + b[0], b[1]).ok)
        );
      const foes = NS.DP.foes.map(e => [
        e.lv,
        NS.caveD(e.p.x, e.p.y + 0.9, e.p.z),
        Math.hypot(e.p.x - P.p.x, e.p.z - P.p.z)
      ]);
      const c0 = P.dp.c;
      r.pay.push({
        n,
        room: Math.min(...room()),
        foes: foes.length,
        lv: foes[0][0],
        in: Math.min(...foes.map(q => q[1])),
        near: Math.min(...foes.map(q => q[2])),
        el: NS.DP.foes.filter(e => e.elite).length,
        stand: NS.caveD(P.p.x, P.p.y + 0.9, P.p.z),
        way: way.every(Boolean)
      });
      dig(9);
      r.pay[n - 1].c = P.dp.c - c0;
    }
    r.held = [P.coin, P.dp.c, P.dp.s, P.dp.g.length];
    r.hud = NS.goal();
    // the choice at the cage
    NS.USE.find(u => u.label() === 'Ring for the cage').use();
    r.cage = text();
    NS.closeOv();
    NS.dpUp();
    r.up = [P.coin, P.dp, P.q.dpb, NS.UG, P.p.x < 1050, NS.caveD(P.p.x, P.p.y + 0.9, P.p.z) > 1];
    r.guns = NS.IT.filter(i => i.kind === 'gun').map(i => i.gun.rar);
    r.left = [NS.DP.foes.length, NS.DP.sm.length];
    return r;
  });
  console.log(JSON.stringify(a));
  ok(
    'the cage says what is at stake',
    a.top && /If you die down there, it stays/.test(a.ask) && /60 coin/.test(a.ask),
    a.ask
  );
  ok(
    'every floor pays more',
    a.pay.every((q, i) => q.c === 40 + 20 * (i + 1)),
    a.pay.map(q => q.c)
  );
  ok(
    'and is guarded better',
    a.pay.every((q, i) => !i || (q.lv > a.pay[i - 1].lv && q.foes >= a.pay[i - 1].foes))
  );
  ok(
    'nobody and nothing is inside the rock',
    a.pay.every(q => q.room > 0.8 && q.in > 0.6 && q.stand > 1)
  );
  ok(
    'nobody waits at the cage',
    a.pay.every(q => q.near > 15),
    a.pay.map(q => q.near.toFixed(0))
  );
  ok(
    'there is somebody with a name on every third floor',
    a.pay.every(q => q.el === (q.n % 3 ? 0 : 1))
  );
  ok(
    'nothing is yours down there',
    a.held[0] === 100 && a.held[1] === 1260 && a.held[2] === 9 && a.held[3] === 3,
    a.held
  );
  ok('the screen says so', /Not yours yet: 1260 coin/.test(a.hud[3].sub), a.hud);
  ok(
    'the cage always goes up as well as down',
    /Up, out of here/.test(a.cage) && /Down to floor 10/.test(a.cage),
    a.cage
  );
  ok(
    'at the top it is yours',
    a.up[0] === 1360 && a.up[1] === null && a.up[2] === 9 && a.up[3] === 'mine' && a.up[4] && a.up[5],
    a.up
  );
  ok('with the guns at your feet', a.guns.length === 3 && a.guns.every(q => q >= 2), a.guns);
  ok('nobody is left behind', !a.left[0] && !a.left[1]);

  ok(
    'every seam can be walked to',
    a.pay.every(q => q.way),
    a.pay.map(q => q.way)
  );

  const b = await p.evaluate(() => {
    const P = NS.P,
      r = {};
    // die with a full bag and somebody standing over you
    NS.dpGo(1);
    dig(1);
    dig(1);
    NS.DP.foes[0].st = 'fight';
    const c = P.coin;
    r.c = P.dp.c;
    NS.die(NS.DP.foes[0].p);
    r.killer = !!P.killer;
    NS.respawn();
    r.after = [
      P.coin === c,
      P.dp,
      NS.UG,
      P.p.x < 600,
      NS.E.filter(e => e.p.x > 1060 && e.p.x < 1200).length,
      NS.DP.on
    ];
    // a save made down there
    NS.dpGo(4);
    P.dp.c = 77;
    dig(1);
    P.dp.g = [2];
    const s = NS.state();
    r.save = [s.x[0] < 600, s.dp];
    NS.dpUp();
    NS.IT.filter(i => i.kind === 'gun').forEach(i => (i.t = 0));
    P.q.dpb = 0;
    NS.load(JSON.parse(JSON.stringify(s)));
    NS.updDeep();
    r.back = [NS.UG, NS.DP.on, P.dp.n, P.dp.c, P.dp.m, NS.DP.sm.length, P.dp.g.length, P.p.x > 1060];
    // an old save knows nothing of it
    delete s.dp;
    NS.dpUp();
    NS.load(JSON.parse(JSON.stringify(s)));
    NS.updDeep();
    r.old = [NS.DP.on, P.dp || null];
    return r;
  });
  console.log(JSON.stringify(b));
  ok(
    'dying leaves the haul below, and your own coin alone',
    b.c > 0 && b.killer && b.after[0] && b.after[1] === null,
    b.after
  );
  ok(
    'and brings you out into the light',
    b.after[2] === null && b.after[3] && !b.after[4] && !b.after[5],
    b.after
  );
  ok(
    'a save puts you back on the same floor with the same bag',
    b.save[0] &&
      b.back[0] === 'mine' &&
      b.back[1] === 4 &&
      b.back[3] === b.save[1].c &&
      b.back[4] === 1 &&
      b.back[5] === 2 &&
      b.back[6] === 1 &&
      b.back[7],
    b.back
  );
  ok('an older save still loads', !b.old[0] && !b.old[1], b.old);
  await end();
})();
