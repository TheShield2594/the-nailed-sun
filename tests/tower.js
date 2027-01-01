// The railway water tower: what holds it up, what brings it down, what is under it, and what is left
(async () => {
  const { p, ok, end } = await require('./lib/kit').kit({ t: 1, vp: { width: 320, height: 180 }, n: 5 });
  await p.evaluate(() => {
    const P = NS.P,
      W = NS.TWR;
    P.nails = 0;
    window.at = (dx, dz) => {
      P.p.set(W.x + dx, NS.H(W.x + dx, W.z + dz) + 0.1, W.z + dz);
      P.v.set(0, 0, 0);
    };
    window.fall = (x, z) => {
      for (let i = 0; i < 160 && W.st === 2; i++) NS.updTower(0.02);
    };
    window.leg = i => NS.legHit(W.leg[i], 1e4);
    window.foe = (u, v) => {
      const s = Math.sin(W.dir),
        c = Math.cos(W.dir);
      const e = NS.spawn('acolyte', W.x + s * u + c * v, W.z + c * u - s * v, {});
      return e;
    };
    NS.go(W.x + 14, null, W.z + 2, 0, 0, 205, 36);
    P.hp = P.max = 500;
  });
  const a = await p.evaluate(() => {
    const W = NS.TWR,
      r = {},
      ray = (x, z, y) => NS.rayCol(x - 6, y, z, 1, 0, 0, 12, 'so') >= 0;
    // where every piece really is, not where its parent says
    window.world = () => {
      W.g.updateMatrixWorld(true);
      return W.pcs.map(q =>
        q.o
          .getWorldPosition(new NS.T.Vector3())
          .toArray()
          .map(v => v.toFixed(2))
          .join()
      );
    };
    window.stood = world();
    r.solid = ray(W.x, W.z, W.y + 5.4);
    // one shot at a leg hurts it, one blast is one blow
    const L = W.leg[2],
      h0 = L.hp;
    L.sp[1].hit(20);
    r.shot = h0 - L.hp;
    const h1 = L.hp;
    for (const q of L.sp) q.hit(10, 1);
    r.blast = h1 - L.hp;
    leg(2);
    r.one = [W.st, W.leg.filter(q => q.on).length];
    for (let i = 0; i < 60; i++) NS.updTower(0.03);
    r.lean = [W.st, W.a];
    // the leg beside it goes too: down, toward the side with nothing under it
    leg(3);
    r.dir = W.dir;
    r.two = W.st;
    const under = foe(4, 0),
      beside = foe(4, 6);
    const P = NS.P;
    at(Math.sin(W.dir) * 4, Math.cos(W.dir) * 4);
    P.hp = 500;
    P.shieldT = 0;
    P.lastHit = -9;
    NS.pause(false);
    fall();
    NS.pause(true);
    r.st = W.st;
    r.me = 500 - P.hp;
    r.under = !!under.dead;
    r.beside = !!beside.dead;
    r.gone = !ray(W.x, W.z, W.y + 5.4);
    r.saved = P.q.twr;
    for (let i = 0; i < 90; i++) NS.updTower(0.03);
    r.low = Math.min(...W.pcs.map(q => q.o.position.y - NS.H(q.o.position.x, q.o.position.z)));
    r.high = Math.max(...W.pcs.map(q => q.o.position.y - NS.H(q.o.position.x, q.o.position.z)));
    r.far = Math.max(...W.pcs.map(q => Math.hypot(q.o.position.x - W.x, q.o.position.z - W.z)));
    // the wreck is in the way, and there is a way round it
    const s = Math.sin(W.dir),
      c = Math.cos(W.dir),
      A = [W.x + s * 5.2 + c * 5, W.z + c * 5.2 - s * 5],
      B = [W.x + s * 5.2 - c * 5, W.z + c * 5.2 + s * 5],
      way = NS.route(...A, ...B);
    r.blocked = NS.rayCol(A[0], W.y + 0.95, A[1], -c, 0, s, 10, 'so') >= 0;
    // walked along, no part of it may pass through the wreck
    r.through = 0;
    let from = A;
    for (const q of way || []) {
      const l = Math.hypot(q[0] - from[0], q[1] - from[1]) || 1;
      if (
        NS.rayCol(from[0], W.y + 0.95, from[1], (q[0] - from[0]) / l, 0, (q[1] - from[1]) / l, l, 'so') >= 0
      )
        r.through++;
      from = q;
    }
    // a ray exactly along an axis once went through everything
    r.axis = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ].map(([x, z]) => NS.rayCol(W.wr[0].x - x * 9, W.y + 0.95, W.wr[0].z - z * 9, x, 0, z, 9, 'so') > 0);
    r.way = way && way.length;
    r.end = way && way.length ? Math.hypot(way[way.length - 1][0] - B[0], way[way.length - 1][1] - B[1]) : 99;
    return r;
  });
  console.log(JSON.stringify(a));
  ok('it stands, and is solid', a.solid);
  ok('a leg can be shot, and a blast is one blow', a.shot === 20 && a.blast === 15, [a.shot, a.blast]);
  ok(
    'without one leg it leans',
    a.one[0] === 1 && a.one[1] === 3 && a.lean[0] === 1 && a.lean[1] > 0.06,
    a.lean
  );
  ok(
    'without two it comes down, away from the legs that are left',
    a.two === 2 && Math.abs(Math.sin(a.dir) + 1) < 0.01,
    a.dir
  );
  ok('whoever is under it is crushed, on both sides', a.under && !a.beside && a.me > 20, [
    a.under,
    a.beside,
    a.me
  ]);
  ok(
    'nothing is left standing, and nothing floats',
    a.st === 3 && a.gone && a.low > 0 && a.high < 4.2 && a.far < 11,
    a
  );
  ok('they find a way round the wreck', a.blocked && a.way > 1 && a.end < 2 && !a.through, [
    a.way,
    a.end,
    a.through
  ]);
  ok('rays along the axes hit it as well', a.axis.every(Boolean), a.axis);

  const b = await p.evaluate(() => {
    const W = NS.TWR,
      P = NS.P,
      r = {},
      pose = () => W.pcs.map(q => q.o.position.toArray().map(v => +v.toFixed(2)));
    // Tallow is dead: it stays down, and a saved game puts every piece back in its place
    P.k_tallow = 1;
    const was = pose();
    at(300, 0);
    NS.updTower(0.03);
    // not even dying puts it back up
    NS.respawn();
    NS.updTower(0.03);
    r.stays = W.st === 3 && P.q.twr > 0;
    NS.towerUp();
    r.up = [W.st, W.leg.every(L => L.on), W.col.every(c => !c.off), W.wr.every(c => c.off)];
    r.where = world().filter((q, i) => q !== stood[i]).length;
    P.q.twr = 271;
    NS.updTower(0.03);
    r.again = [W.st, JSON.stringify(pose()) === JSON.stringify(was)];
    // while he lives it is mended when you are not looking
    P.k_tallow = 0;
    at(10, 0);
    NS.updTower(0.03);
    r.near = W.st;
    at(300, 0);
    NS.updTower(0.03);
    r.mended = [W.st, P.q.twr, NS.WTK_().on];
    return r;
  });
  console.log(JSON.stringify(b));
  ok('once Tallow is dead the wreck stays', b.stays);
  ok(
    'it can be put back up whole, every piece where it was',
    b.up[0] === 0 && b.up.slice(1).every(Boolean) && !b.where,
    [b.up, b.where]
  );
  ok('a saved wreck comes back piece for piece', b.again[0] === 3 && b.again[1], b.again);
  ok(
    'while he lives they mend it, out of sight',
    b.near === 3 && !b.mended[0] && !b.mended[1] && b.mended[2],
    b
  );

  // on Tallow himself
  const c = await p.evaluate(() => {
    const W = NS.TWR,
      e = NS.spawn('tallow', W.x + 4, W.z, { boss: 1 }) || NS.boss;
    at(14, 4);
    e.p.set(W.x + 4, W.y, W.z);
    const h = e.hp;
    leg(0);
    leg(1);
    const d = W.dir;
    fall();
    const r = [d, (h - e.hp) / e.max, e.wet, e.stun, W.st];
    NS.removeE(e);
    return r;
  });
  ok('on Tallow it is a bath, and it hurts', c[1] > 0.1 && c[1] < 0.3 && c[2] > 5 && c[3] > 3, c);
  await end();
})();
